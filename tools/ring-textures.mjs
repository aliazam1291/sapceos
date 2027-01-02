/*
 * Bakes the pictures the home page hangs on its rings (content/rings.ts) to
 * 800 x 530 WebP in public/rings/.   node tools/ring-textures.mjs
 */
import { mkdir, readdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const from = {
  // Shot by tools/covers3d.mjs.
  posters: (await readdir("public/posters")).map((n) => `posters/${n}`),
  studio: ["sunder-masala-case.webp", "wolf-casa-site.webp", "leanmultiverse-logo-and-branding.png", "tedx-srmist-web-design-app-design.png", "talent-connect-logo-brand-identity-visua.png", "rois-logo-clothing-brand.png", "web3-nft-marketplace-ui-multi-page-figma.png", "dark-health-dashboard-ui.png", "vivo-mood-board-ui-inspiration-design-mo.png"].map((n) => `studio/${n}`),
};
await mkdir("public/rings", { recursive: true });
await Promise.all(
  Object.values(from).flat().map(async (f) =>
    // Marks are shown whole: fitted to the height, their edges carried out to the sides.
    (/rois|lean|talent/.test(f)
      ? sharp(await sharp(`public/${f}`).resize({ height: 530 }).toBuffer()).extend({ left: 61, right: 62, extendWith: "mirror" })
      : sharp(`public/${f}`).resize(800, 530, { fit: "cover", position: /site/.test(f) ? "top" : "centre" })
    )
      .webp({ quality: 78 })
      .toFile(`public/rings/${path.parse(f).name}.webp`),
  ),
);
