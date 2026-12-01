// Render a drawn field-note cover (tools/covers/<slug>.html) to
// public/notes/<slug>.jpg at 1440×810, the size the other covers use.
// Usage: node tools/covers/render-cover.mjs <slug>
import { chromium } from "playwright";
import { fileURLToPath, pathToFileURL } from "node:url";
import path from "node:path";

const slug = process.argv[2];
if (!slug) throw new Error("usage: node tools/covers/render-cover.mjs <slug>");
const here = path.dirname(fileURLToPath(import.meta.url));
const src = pathToFileURL(path.join(here, `${slug}.html`)).href;
const out = path.join(here, "..", "..", "public", "notes", `${slug}.jpg`);

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 810 } });
await page.goto(src);
await page.screenshot({ path: out, type: "jpeg", quality: 88 });
await browser.close();
console.log("wrote", out);
