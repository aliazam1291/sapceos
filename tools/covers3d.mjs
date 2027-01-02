/*
 * Shoots the covers: small 3D sets, one idea each, for work that has no picture
 * of its own. They hang on the rings (content/rings.ts), head the inner pages
 * and sit on the tool and writing cards.   node tools/covers3d.mjs [id ...]
 * Writes public/covers/<id>.webp, 1200 x 796, and public/share/<id>.jpg. Then run tools/ring-textures.mjs.
 * The sets are in src/components/covers/scenes.ts (the site plays with them live), the lights in studio.ts. A number
 * appears only if the site already has it.
 */
import { mkdir, readFile } from "node:fs/promises";
import { build } from "esbuild";
import { chromium } from "playwright";
import sharp from "sharp";

const only = process.argv.slice(2);
const js = (await build({ stdin: { contents: `import { covers } from "../../src/components/covers/scenes"; import { shoot } from "./studio"; Object.assign(window, { covers, shoot });`, resolveDir: "tools/covers3d", loader: "ts" }, bundle: true, write: false, format: "iife" })).outputFiles[0].text;
const font = (await readFile("node_modules/next/dist/next-devtools/server/font/geist-latin.woff2")).toString("base64");
const html = `<!doctype html><style>@font-face{font-family:G;src:url(data:font/woff2;base64,${font});font-weight:100 900}
  body{margin:0;background:#050818;width:1200px;height:796px;position:relative;font-family:G;overflow:hidden}canvas{position:absolute;inset:0}
  div{position:absolute;left:52px;top:42px;width:820px;z-index:1}p{margin:0 0 10px;font-size:27px;font-weight:500;opacity:.8}h1{margin:0;font-size:68px;line-height:1;font-weight:600;letter-spacing:-.045em;text-wrap:balance}</style><div><p></p><h1></h1></div>`;
await mkdir("public/share", { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
const files = { "/ventures/dumbmoney.png": "public/ventures/dumbmoney.png", "/previews/watchsense.webp": "public/previews/watchsense.webp" };
const studio = async () => {
  const page = await browser.newPage({ viewport: { width: 1200, height: 796 } });
  page.on("pageerror", (e) => console.log(e.message));
  await page.route("http://covers.test/**", async (r) => {
    const f = files[new URL(r.request().url()).pathname];
    return f ? r.fulfill({ body: await readFile(f), contentType: "image/webp" }) : r.fulfill({ body: html, contentType: "text/html" });
  });
  await page.goto(`http://covers.test/?n=${process.env.SAMPLES ?? 64}`);
  await page.addScriptTag({ content: js });
  return page;
};
// Two at a time: kind to a laptop.
const first = await studio(), todo = (await first.evaluate(() => window.covers.map((c) => c.id))).filter((id) => !only.length || only.includes(id));
const work = async (page) => {
  for (let id; (id = todo.shift()); ) {
    await page.evaluate(async (id) => {
      const c = window.covers.find((x) => x.id === id);
      document.querySelector("div").style.color = c.ink;
      document.querySelector("p").textContent = c.kind;
      document.querySelector("h1").textContent = c.title;
      document.body.append(window.shoot(await c.shot()));
      await document.fonts.ready;
    }, id);
    await sharp(await page.screenshot()).webp({ quality: 86 }).toFile(`public/covers/${id}.webp`);
    // The same picture, 1200 x 630, for link previews: the middle, with the title brought into it.
    await page.addStyleTag({ content: "body.share div{top:116px}body.share h1{font-size:58px}" });
    await page.evaluate(() => document.body.classList.add("share"));
    await sharp(await page.screenshot({ clip: { x: 0, y: 83, width: 1200, height: 630 } })).jpeg({ quality: 84, mozjpeg: true }).toFile(`public/share/${id}.jpg`);
    await page.evaluate(() => document.body.classList.remove("share"));
  }
};
await Promise.all([work(first), work(await studio())]);
await browser.close();
