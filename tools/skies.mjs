/*
 * Photographs the journey's sky from the places in src/content/skies.ts into public/skies/, one behind
 * each inner page's title (components/world/LiveSky.tsx).   node tools/skies.mjs [name]
 */
import { mkdir } from "node:fs/promises";
import { build } from "esbuild";
import { chromium } from "playwright";
import sharp from "sharp";

const code = `
import * as THREE from "three";
import { skies, standing } from "./src/content/skies";
import { peakGeometry, peakMaterial, skyMaterial } from "./src/components/fly/sky";
const gl = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
gl.setSize(2560, 1280); document.body.append(gl.domElement);
const sky = skyMaterial(72), rock = peakMaterial(), peak = peakGeometry();
window.skies = Object.keys(skies);
window.shoot = (name) => {
  const s = skies[name];
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(s.fov, 2, 0.1, 1200);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(10, 48, 32), sky); dome.frustumCulled = false; dome.renderOrder = -1; scene.add(dome);
  sky.uniforms.uSpace.value = s.space; sky.uniforms.uWay.value = s.way;
  for (const [x, z, k, turn] of standing(s)) {
    const m = new THREE.Mesh(peak, rock);
    m.position.set(x, -25, z); m.scale.set(k, k * 0.85, k); m.rotation.y = turn; scene.add(m);
  }
  cam.position.set(0, 2.6, 0); cam.rotation.set(s.pitch, s.yaw, 0, "YXZ"); cam.updateMatrixWorld();
  sky.uniforms.uSide.value.set(0, 2.6);
  gl.render(scene, cam);
};
document.title = "ready";`;
const out = await build({ stdin: { contents: code, resolveDir: process.cwd(), loader: "ts" }, bundle: true, write: false, format: "iife" });
await mkdir("public/skies", { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage({ viewport: { width: 2560, height: 1280 } });
page.on("pageerror", (e) => console.log(e.message));
page.on("console", (m) => m.type() === "error" && console.log(m.text().slice(0, 600)));
await page.setContent("<style>body{margin:0}canvas{display:block}</style><body></body>");
await page.addScriptTag({ content: out.outputFiles[0].text });
await page.waitForFunction(() => document.title === "ready");
for (const name of (await page.evaluate(() => window.skies)).filter((n) => !process.argv[2] || n === process.argv[2])) {
  await page.evaluate((n) => window.shoot(n), name);
  const png = await page.screenshot();
  await sharp(png).resize({ width: 1920 }).webp({ quality: 78 }).toFile(`public/skies/${name}.webp`);
}
await browser.close();
