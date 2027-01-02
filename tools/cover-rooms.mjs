/*
 * Bakes what the live covers reflect, one small picture for each colour of room
 * (components/covers/parts.ts), into public/play/room-<tone>.webp. Blurring them
 * in the visitor's browser froze the page for over a second. Values are stored
 * as sqrt(v / 12); lib/bakedRoom.ts reads them.   node tools/cover-rooms.mjs
 */
import { build } from "esbuild";
import { chromium } from "playwright";
import sharp from "sharp";

const js = (await build({ stdin: { contents: `import { light, room } from "./parts"; import * as THREE from "three"; Object.assign(window, { light, room, THREE });`, resolveDir: "src/components/covers", loader: "ts" }, bundle: true, write: false, format: "iife" })).outputFiles[0].text;
const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage();
await page.addScriptTag({ content: js });
for (const tone of await page.evaluate(() => Object.keys(window.light))) {
  const { width, height, bytes } = await page.evaluate((tone) => {
    const { THREE } = window, gl = new THREE.WebGLRenderer(), t = window.room(gl, tone, 128), { width, height } = t, half = new Uint16Array(width * height * 4), bytes = [];
    gl.readRenderTargetPixels(t, 0, 0, width, height, half);
    for (let i = 0; i < half.length; i++) if (i % 4 !== 3) bytes.push(Math.round(Math.min(1, Math.sqrt(THREE.DataUtils.fromHalfFloat(half[i]) / 12)) * 255));
    gl.dispose();
    return { width, height, bytes };
  }, tone);
  const f = await sharp(Buffer.from(bytes), { raw: { width, height, channels: 3 } }).webp({ lossless: true }).toFile(`public/play/room-${tone}.webp`);
  console.log(tone, width, height, `${Math.round(f.size / 1024)} KB`);
}
await browser.close();
