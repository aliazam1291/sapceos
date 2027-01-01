/*
 * Bakes the studio lights the glossy home-page objects reflect into
 * public/play/studio.webp. Blurring them in the visitor's browser froze the
 * page for 1.6 s. Values are stored as sqrt(v / 8); play/parts.tsx reads them.
 *   node tools/studio-env.mjs
 */
import { readFile } from "node:fs/promises";
import { chromium } from "playwright";
import sharp from "sharp";

const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage();
await page.route("http://bake.test/**", async (r) => {
  const name = new URL(r.request().url()).pathname.slice(1);
  if (!name) return r.fulfill({ contentType: "text/html", body: '<script type="importmap">{"imports":{"three":"/three.module.js"}}</script>' });
  return r.fulfill({ contentType: "text/javascript", body: await readFile(`node_modules/three/build/${name}`) });
});
await page.goto("http://bake.test/");
const { width, height, bytes } = await page.evaluate(async () => {
  const THREE = await import("three");
  const gl = new THREE.WebGLRenderer();
  const scene = new THREE.Scene();
  const add = (geo, color, k, position, rotation, scale) => {
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k), side: THREE.DoubleSide }));
    m.position.set(...position);
    m.rotation.set(...rotation);
    m.scale.set(...scale);
    scene.add(m);
  };
  const rect = new THREE.PlaneGeometry(1, 1);
  add(new THREE.SphereGeometry(40), "#07080c", 1, [0, 0, 0], [0, 0, 0], [1, 1, 1]);
  add(rect, "#fff", 5, [0, 6, 4], [-Math.PI / 2.6, 0, 0], [9, 3, 1]);
  add(rect, "#4cc9ff", 4, [-7, 1, 1], [0, Math.PI / 2, 0], [6, 5, 1]);
  add(rect, "#9a6bff", 4, [7, 0, 1], [0, -Math.PI / 2, 0], [6, 5, 1]);
  add(rect, "#fff", 1.2, [0, 0, 9], [0, Math.PI, 0], [3, 5, 1]);
  const target = new THREE.PMREMGenerator(gl).fromScene(scene, 0, 0.1, 100, { size: 128 });
  const { width, height } = target;
  const half = new Uint16Array(width * height * 4);
  gl.readRenderTargetPixels(target, 0, 0, width, height, half);
  const bytes = [];
  for (let i = 0; i < half.length; i++) if (i % 4 !== 3) bytes.push(Math.round(Math.min(1, Math.sqrt(THREE.DataUtils.fromHalfFloat(half[i]) / 8)) * 255));
  return { width, height, bytes };
});
await sharp(Buffer.from(bytes), { raw: { width, height, channels: 3 } }).webp({ lossless: true }).toFile("public/play/studio.webp");
console.log(width, height);
await browser.close();
