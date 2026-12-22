// The pictures that hold the galaxy's, the black hole's and the design
// tunnel's places until their
// canvases have drawn (components/space/SceneStill.tsx). Opens the home page
// in real Chrome, waits for each scene, hides everything else and writes
// public/stills/{galaxy,hole}-{phone,desk}.webp. Re-run after changing either
// scene's opening pose, camera or lights.
//   BASE=http://localhost:3210 node tools/scene-stills.mjs
import { chromium } from 'playwright';
import sharp from 'sharp';
import fs from 'node:fs';
const BASE = process.env.BASE ?? 'http://localhost:3210';
fs.mkdirSync('public/stills', { recursive: true });
const b = await chromium.launch({ channel: 'chrome' });
const sizes = { phone: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 1.5, isMobile: true, hasTouch: true }, desk: { viewport: { width: 1440, height: 900 } } };
await Promise.all(
  Object.entries(sizes).map(async ([size, opts]) => {
    for (const [name, id] of [['galaxy', 'arrival'], ['hole', 'debrief'], ['vortex', 'studio']]) {
      // ONLY=hole-desk takes one of the four.
      if (process.env.ONLY && process.env.ONLY !== `${name}-${size}`) continue;
      const p = await (await b.newContext(opts)).newPage();
      await p.goto(BASE + '/', { waitUntil: 'load' });
      // Twice: the flight pins itself after load and moves what is below it.
      const go = () => p.evaluate((x) => document.getElementById(x).scrollIntoView({ behavior: "instant" }), id);
      await go();
      await p.waitForTimeout(2500);
      await go();
      await p.waitForFunction((x) => document.querySelector(`#${x} canvas`), id);
      if (name === 'vortex') {
        // The tunnel at the top of its pin, once it has drawn.
        await p.waitForSelector('#studio [data-ready] canvas', { timeout: 40000 });
        await p.evaluate(() => {
          const stage = document.querySelector('#studio [data-ready]');
          const pin = stage.parentElement.getBoundingClientRect();
          window.scrollTo({ top: scrollY + pin.top - (parseFloat(getComputedStyle(stage).top) || 0), behavior: 'instant' });
        });
      }
      await p.waitForTimeout(name === 'vortex' ? 4000 : 9000);
      await p.evaluate((x) => {
        const canvas = document.querySelector(`#${x} canvas`);
        const style = document.createElement('style');
        // The section's own mask and frame are applied again on the page.
        style.textContent = `*{mask-image:none!important;-webkit-mask-image:none!important;clip-path:none!important;visibility:hidden!important}
          html,body{background:#060606!important} #${x} canvas[data-shot]{visibility:visible!important}`;
        canvas.setAttribute('data-shot', '');
        document.head.append(style);
      }, id);
      await p.waitForTimeout(500);
      const box = await p.evaluate((x) => { const r = document.querySelector(`#${x} canvas`).getBoundingClientRect(); return { x: Math.max(0, r.x), y: Math.max(0, r.y), width: Math.min(r.width, innerWidth), height: Math.min(r.height, innerHeight - Math.max(0, r.y)) }; }, id);
      const png = await p.screenshot({ clip: box });
      const out = `public/stills/${name}-${size}.webp`;
      const info = await sharp(png).webp({ quality: 74 }).toFile(out);
      console.log(out, info.width, info.height, Math.round(info.size / 1024) + ' KB');
      await p.context().close();
    }
  }),
);
// The wireframe figures of the inner pages (PageForm), as phones show them.
const forms = { probe: '/decisions', station: '/faq', crystal: '/flight-data', satellite: '/mission-history', truss: '/writing' };
if (!process.env.ONLY || process.env.ONLY === 'forms') {
  await Promise.all(
    Object.entries(forms).map(async ([form, route]) => {
      const p = await (await b.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2 })).newPage();
      await p.goto(BASE + route, { waitUntil: 'load' });
      await p.waitForSelector('[data-pageform] canvas');
      await p.waitForTimeout(3500);
      await p.addStyleTag({ content: '*,*::before,*::after{visibility:hidden!important;background:transparent!important;mask-image:none!important;-webkit-mask-image:none!important} [data-pageform] canvas{visibility:visible!important}' });
      await p.waitForTimeout(300);
      // A clip, not the element: its wrapper is hidden, and a hidden element cannot be shot.
      const clip = await p.evaluate(() => { const r = document.querySelector('[data-pageform] canvas').getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; });
      const png = await p.screenshot({ clip, omitBackground: true });
      const info = await sharp(png).resize({ width: 288 }).webp({ quality: 80 }).toFile(`public/stills/form-${form}.webp`);
      console.log(form, info.width, info.height, Math.round(info.size / 1024) + ' KB');
    }),
  );
}
await b.close();
