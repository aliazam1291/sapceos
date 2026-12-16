/**
 * Renders public/toolkit/<logo>.webp: the toolkit's five 3D logos as still
 * images, from the real scene (src/components/space/ToolLogosScene.tsx) in
 * its opening pose. ToolShelf shows them until the live canvas has drawn, so
 * they must match its first frame: re-run this after changing a logo, the
 * lights, or OPENING.
 *
 *   BUILD_DIR=.next-prod next start -p 3210   (a build with the change in it)
 *   node tools/toolkit-stills.mjs
 */
import { mkdirSync } from "node:fs";
import { chromium } from "playwright";
import sharp from "sharp";

const BASE = process.env.BASE ?? "http://localhost:3210";
const LOGOS = ["react", "react-native", "node", "figma", "illustrator"];
// Three times the shelf's size on a desktop (815 × 230), so one unit is 0.62
// of a column, as it is on the page.
const COL = 489;
const H = 690;

const browser = await chromium.launch({ channel: process.env.CHROME ? "chrome" : undefined, headless: true });
// Reduced motion is the scene's own "draw once, in the opening pose" mode.
const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" })).newPage();
await page.addInitScript(() => {
  const get = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (type, opts) {
    return get.call(this, type, String(type).startsWith("webgl") ? { ...opts, preserveDrawingBuffer: true } : opts);
  };
});
await page.goto(BASE, { waitUntil: "load" });
await page.addStyleTag({ content: `#toolkit [class*="stage"] { width: ${COL * LOGOS.length}px !important; height: ${H}px !important; }` });
await page.evaluate(() => document.querySelector("#toolkit").scrollIntoView({ block: "center", behavior: "instant" }));
await page.waitForSelector("#toolkit [data-live] canvas", { timeout: 60000 });
await page.waitForTimeout(1500);
const { url, w, h } = await page.evaluate(() => {
  const c = document.querySelector("#toolkit canvas");
  return { url: c.toDataURL("image/png"), w: c.width, h: c.height };
});
await browser.close();

const strip = Buffer.from(url.split(",")[1], "base64");
const s = w / (COL * LOGOS.length);
console.log(`canvas ${w} × ${h} (×${s.toFixed(2)})`);
mkdirSync("public/toolkit", { recursive: true });
const side = Math.floor(COL * s);
for (const [i, logo] of LOGOS.entries()) {
  const out = await sharp(strip)
    .extract({ left: Math.round(i * COL * s), top: Math.round((h - side) / 2), width: side, height: side })
    .resize(360, 360)
    .webp({ quality: 82, alphaQuality: 90 })
    .toFile(`public/toolkit/${logo}.webp`);
  console.log(`${logo}.webp ${(out.size / 1024).toFixed(1)} KB`);
}
