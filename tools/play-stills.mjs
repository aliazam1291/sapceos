/*
 * Photographs the first view of the game and the road into public/play, where
 * the pictures hold the place while the 3D loads and stay without it.
 *   node tools/play-stills.mjs http://localhost:3210 [fly|road]
 */
import { chromium } from "playwright";
import sharp from "sharp";

const [base = "http://localhost:3210", only] = process.argv.slice(2);
const browser = await chromium.launch({ channel: "chrome" });
for (const [name, path, stage] of [["fly", "/fly", "[data-play] > [data-stage]"], ["road", "/", "[data-road] div:has(> picture)"]]) {
  if (only && only !== name) continue;
  for (const phone of [false, true]) {
    const page = await browser.newPage({ viewport: phone ? { width: 390, height: 844 } : { width: 1440, height: 900 }, deviceScaleFactor: phone ? 2 : 1.25, isMobile: phone, hasTouch: phone });
    await page.goto(base + path);
    const box = page.locator(stage.replace("[data-play] ", "div ")).first();
    await box.scrollIntoViewIfNeeded();
    await page.waitForSelector(name === "fly" ? stage : "[data-road][data-play]", { timeout: 45000 });
    if (name === "road") await page.locator("[data-road]").getByRole("button", { name: "Sorted" }).click();
    await page.waitForTimeout(name === "road" ? 7000 : 3000);
    const clip = await box.boundingBox();
    await page.addStyleTag({ content: "body *{visibility:hidden!important} canvas{visibility:visible!important}" });
    await sharp(await page.screenshot({ clip })).resize({ width: phone ? 640 : 1600 }).webp({ quality: 78 }).toFile(`public/play/${name}${phone ? "-phone" : ""}.webp`);
    await page.close();
    console.log(name, phone ? "phone" : "desktop");
  }
}
await browser.close();
