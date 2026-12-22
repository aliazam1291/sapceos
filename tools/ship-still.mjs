// The phone's docked ship (MobileShell) as a still of the real model: opens a
// desktop page, hides everything but the companion's canvas, waits for the
// ship to settle and writes public/icons/ship-docked.webp. Re-run after
// changing ShipModel or the ship's lights.
//   BASE=http://localhost:3210 node tools/ship-still.mjs
import { chromium } from 'playwright';
import sharp from 'sharp';
const b = await chromium.launch({ channel: 'chrome', headless: true });
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
await p.goto((process.env.BASE ?? 'http://localhost:3210') + '/writing', { waitUntil: 'load' });
await p.waitForTimeout(9000);
await p.evaluate(() => {
  const layer = [...document.querySelectorAll('[class*="Companion"][class*="layer"]')][0];
  for (const el of document.body.children) if (el !== layer && !el.contains(layer)) el.style.display = 'none';
  const lamp = layer.querySelector('[class*="light"]');
  if (lamp) lamp.style.display = 'none';
  document.documentElement.style.background = document.body.style.background = 'transparent';
  const s = document.createElement('style');
  s.textContent = 'html::before,html::after,body::before,body::after{display:none!important}';
  document.head.append(s);
});
await p.waitForTimeout(600);
const png = await p.screenshot({ omitBackground: true });
await b.close();
const cut = await sharp(png).trim({ threshold: 12 }).toBuffer({ resolveWithObject: true });
console.log('ship', cut.info.width, cut.info.height);
await sharp(cut.data).resize({ width: 216 }).webp({ quality: 88 }).toFile('public/icons/ship-docked.webp');
