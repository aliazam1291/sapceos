/*
 * Photographs the home page's 3D scenes and the game's into public/play/, for the moment
 * before they load and for visitors who never get them.
 *   node tools/play-stills.mjs http://localhost:3210/
 */
import { chromium } from "playwright";
import sharp from "sharp";

const url = process.argv[2] ?? "http://localhost:3210/";
const browser = await chromium.launch({ channel: "chrome" });
const hide = `*,*::before,*::after{background:transparent!important;border-color:transparent!important;box-shadow:none!important;transition:none!important}
  body *{visibility:hidden!important} canvas{visibility:visible!important;opacity:1!important}`;

async function open(width, height) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1.5 });
  await page.goto(url, { waitUntil: "load" });
  await page.waitForSelector("section[data-play]", { timeout: 30000 });
  return page;
}
const save = (png, name, width) => sharp(png).resize({ width }).webp({ quality: 80, alphaQuality: 85 }).toFile(`public/play/${name}.webp`);

await Promise.all(
  [["hero", 1440, 900, 1600], ["hero-phone", 375, 812, 640]].map(async ([name, w, h, out]) => {
    const page = await open(w, h);
    await page.waitForTimeout(4500);
    const box = await page.locator("[data-stage]").boundingBox();
    await page.addStyleTag({ content: hide });
    await save(await page.screenshot({ omitBackground: true, clip: { ...box, height: Math.min(box.height, h - box.y) } }), name, out);
    // The road, sorted, as it stands at the first sign.
    await page.reload();
    await page.waitForSelector("section[data-play]");
    await page.locator("[data-road]").evaluate((e) => e.scrollIntoView());
    await page.waitForSelector("[data-road][data-play]", { timeout: 40000 });
    await page.waitForTimeout(9500);
    const road = await page.locator("[data-road] canvas").boundingBox();
    await page.addStyleTag({ content: hide });
    await save(await page.screenshot({ clip: road }), name.replace("hero", "road"), out);
    // The game's first view.
    await page.goto(new URL("/fly", url).href);
    await page.waitForSelector("[data-play] > [data-stage]", { timeout: 40000 });
    await page.waitForTimeout(3000);
    const sky = await page.locator("[data-stage]").boundingBox();
    await page.addStyleTag({ content: hide });
    await save(await page.screenshot({ clip: sky }), name.replace("hero", "fly"), out);
  }),
);
await browser.close();
