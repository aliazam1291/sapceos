/*
 * Photographs the game's jet from above into public/play/jet-top.webp, for the
 * flight down the home page and the strip that ends every other page.
 *   node tools/jet-top.mjs
 */
import { build } from "esbuild";
import { chromium } from "playwright";
import sharp from "sharp";

const code = `
import * as THREE from "three";
import { flameGeometry, flameMaterial, jetGeometry, jetMaterial } from "./src/components/fly/jet";
const gl = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
gl.setSize(1000, 1600); document.body.append(gl.domElement);
const scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(-2.9, 2.9, 4.64, -4.64, 0.1, 50);
const jet = new THREE.Group(); scene.add(jet);
jet.add(new THREE.Mesh(jetGeometry(), jetMaterial("#aeb6c4", "#2f5dff")));
const flame = new THREE.Mesh(flameGeometry(), flameMaterial("#8a8cff")); flame.position.z = 3.1; flame.scale.z = 1.4; jet.add(flame);
cam.position.set(0, 20, 0.35); cam.up.set(0, 0, -1); cam.lookAt(0, 0, 0.35);
gl.render(scene, cam); document.title = "done";`;
const out = await build({ stdin: { contents: code, resolveDir: process.cwd(), loader: "ts" }, bundle: true, write: false, format: "iife" });
const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage({ viewport: { width: 1000, height: 1600 } });
page.on("pageerror", (e) => console.log(e.message));
await page.setContent("<style>body{margin:0;background:transparent}canvas{display:block}</style><body></body>");
await page.addScriptTag({ content: out.outputFiles[0].text });
await page.waitForFunction(() => document.title === "done");
await sharp(await page.screenshot({ omitBackground: true })).modulate({ saturation: 0.3, brightness: 1.7 }).resize({ width: 400 }).webp({ quality: 86, alphaQuality: 95 }).toFile("public/play/jet-top.webp");
await browser.close();
