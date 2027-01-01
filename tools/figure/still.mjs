/*
 * Photographs the standing figure into public/figure/ali.webp, which holds his
 * place while he loads and stays for visitors without 3D.
 *   node tools/figure/still.mjs http://localhost:3210/about
 */
import { chromium } from "playwright";
import sharp from "sharp";

const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage({ viewport: { width: 1440, height: 1300 }, deviceScaleFactor: 1.5 });
await page.goto(process.argv[2] ?? "http://localhost:3210/about");
await page.waitForSelector("[data-ali][data-play]", { timeout: 40000 });
await page.waitForTimeout(3000);
const box = await page.locator("[data-ali][data-play]").boundingBox();
await page.addStyleTag({ content: `*,*::before,*::after{background:transparent!important;border-color:transparent!important;box-shadow:none!important;transition:none!important}
  body *{visibility:hidden!important} [data-ali] canvas{visibility:visible!important}` });
await sharp(await page.screenshot({ omitBackground: true, clip: box })).resize({ width: 720, height: 960, fit: "fill" }).webp({ quality: 82, alphaQuality: 90 }).toFile("public/figure/ali.webp");
await browser.close();
