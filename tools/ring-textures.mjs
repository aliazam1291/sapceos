/*
 * Bakes the pictures the home page hangs on its rings (content/rings.ts) to
 * 640 x 424 WebP in public/rings/.   node tools/ring-textures.mjs
 */
import { mkdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const from = {
  missions: ["intouch", "d3-advanced-visuals", "handwritten-text-recognition", "puj-obstruction-detection", "carbon-footprint-calculator"].map((n) => `missions/${n}.jpg`),
  notes: ["quick-commerce-drip-pricing", "uber-driver-retention", "flipkart-product-discovery", "linear-vs-jira", "apple-ecosystem-fragmentation", "ai-code-assistant-adoption-paradox"].map((n) => `notes/${n}.jpg`),
  writing: ["agentic-checkout-upi", "prototype-first-prd-second", "prd-for-an-ai-feature"].map((n) => `writing/${n}.jpg`),
  ventures: ["ventures/dumbmoney.png"],
  previews: ["previews/watchsense.webp"],
  studio: ["sunder-masala-case.webp", "wolf-casa-site.webp", "leanmultiverse-logo-and-branding.png", "tedx-srmist-web-design-app-design.png", "talent-connect-logo-brand-identity-visua.png", "rois-logo-clothing-brand.png", "web3-nft-marketplace-ui-multi-page-figma.png", "dark-health-dashboard-ui.png", "vivo-mood-board-ui-inspiration-design-mo.png"].map((n) => `studio/${n}`),
};
await mkdir("public/rings", { recursive: true });
await Promise.all(
  Object.values(from).flat().map((f) =>
    sharp(`public/${f}`)
      .resize(640, 424, { fit: "cover", position: /previews|site|ventures/.test(f) ? "top" : "centre" })
      .webp({ quality: 78 })
      .toFile(`public/rings/${path.parse(f).name}.webp`),
  ),
);
for (const n of ["ali-masked", "ali-astronaut"]) await sharp(`public/images/${n}.webp`).resize({ width: 560 }).webp({ quality: 82, alphaQuality: 90 }).toFile(`public/rings/${n}.webp`);
