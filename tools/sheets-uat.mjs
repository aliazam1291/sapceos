// The reader's walk: every home section (or a route's first screens) as
// viewport stills, desktop and phone, stitched per form into one sheet.
//   BASE=https://aliazamkazmi.vercel.app OUT=dir node tools/sheets-uat.mjs / /hire
import { chromium } from 'playwright';
import fs from 'node:fs';
const BASE = process.env.BASE ?? 'http://localhost:3210';
const OUT = process.env.OUT ?? 'tools/shots/walk';
fs.mkdirSync(OUT, { recursive: true });
const routes = process.argv.slice(2).length ? process.argv.slice(2) : ['/'];
const b = await chromium.launch({ channel: 'chrome', headless: true });
const forms = [['desk', { width: 1440, height: 900 }], ['phone', { width: 390, height: 844 }]];
await Promise.all(forms.map(async ([form, viewport]) => {
  const ctx = await b.newContext({ viewport, hasTouch: form === 'phone', isMobile: form === 'phone' });
  for (const r of routes) {
    const p = await ctx.newPage();
    await p.goto(BASE + r, { waitUntil: 'load' });
    await p.waitForTimeout(5000);
    const H = await p.evaluate(() => document.documentElement.scrollHeight);
    const secs = await p.evaluate(() => [...document.querySelectorAll('main section, footer')].map((s) => ({ id: s.id || s.tagName, y: Math.round(s.getBoundingClientRect().top + scrollY), h: s.offsetHeight })));
    console.log(form, r, 'H', H, 'screens', (H / viewport.height).toFixed(1), JSON.stringify(secs));
    const n = Math.min(Number(process.env.N ?? 12), Math.ceil(H / viewport.height));
    for (let i = 0; i < n; i++) {
      await p.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), i * viewport.height);
      await p.waitForTimeout(1800);
      await p.screenshot({ path: `${OUT}/${form}${r.replace(/\//g, '_')}_${String(i).padStart(2, '0')}.png` });
    }
    await p.close();
  }
}));
await b.close();
