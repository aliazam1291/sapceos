// Renders tools/covers/writing/<slug>.html to public/writing/<slug>.jpg at
// 1200×630: the share-card shape, also shown at the top of the piece.
// Usage: node tools/covers/render-writing.mjs            (every cover)
//        node tools/covers/render-writing.mjs <slug> ... (some)
import { chromium } from "playwright";
import { mkdirSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const src = join(here, "writing");
const out = join(here, "..", "..", "public", "writing");
mkdirSync(out, { recursive: true });

const slugs = process.argv.slice(2).length
  ? process.argv.slice(2)
  : readdirSync(src).filter((f) => f.endsWith(".html")).map((f) => f.slice(0, -5));

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
for (const slug of slugs) {
  await page.goto(pathToFileURL(join(src, `${slug}.html`)).href);
  await page.screenshot({ path: join(out, `${slug}.jpg`), type: "jpeg", quality: 88 });
  console.log("wrote", `public/writing/${slug}.jpg`);
}
await browser.close();
