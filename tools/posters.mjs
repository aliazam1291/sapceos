/*
 * Draws the posters for work that has no picture of its own: a title and one
 * bold drawing of the idea. They hang on the rings (content/rings.ts), head the
 * inner pages and sit on the tool cards.
 *   node tools/posters.mjs http://localhost:3211      (any running copy, for its fonts)
 * Writes public/posters/<id>.webp, 1200 x 796. Then run tools/ring-textures.mjs.
 * Drawings show the idea only. A number appears only if the site already has it.
 */
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright";
import sharp from "sharp";

const tone = {
  blue: { bg: "#2f4dff", fg: "#ffffff", soft: "#6f86ff", pop: "#ff6a2b", deep: "#1b31c9" },
  white: { bg: "#eef0fb", fg: "#0a1030", soft: "#c3cbee", pop: "#2f4dff", deep: "#ffffff" },
  navy: { bg: "#10173a", fg: "#ffffff", soft: "#34407e", pop: "#6f86ff", deep: "#090d22" },
  orange: { bg: "#ff6a2b", fg: "#0a0d18", soft: "#ff9a6c", pop: "#ffffff", deep: "#d94d12" },
};
const range = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
const rect = (x, y, w, h, fill, r = 14, more = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${more}/>`;
const dot = (x, y, r, fill, more = "") => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${more}/>`;
const line = (d, c, w = 14, more = "") => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
const text = (x, y, s, size, fill, more = "") => `<text x="${x}" y="${y}" font-size="${size}" font-weight="600" letter-spacing="${-size * 0.045}" fill="${fill}" ${more}>${s}</text>`;
const sheet = (x, y, w, h, c, ink, n, r = 0) => `<g transform="rotate(${r} ${x + w / 2} ${y + h / 2})">${rect(x, y, w, h, c, 20)}${rect(x + 36, y + 40, w * 0.5, 26, ink, 8)}${range(n, (i) => rect(x + 36, y + 104 + i * 42, (w - 72) * [1, 0.86, 0.94, 0.6, 0.9, 0.75, 0.5][i % 7], 14, ink, 7, 'opacity=".32"'))}</g>`;

// The drawing sits in 1200 x 796; the title keeps the top 250 or so.
const posters = [
  // Products
  ["mappls-shop", "blue", "Mappls Shop", "Self-serve billing", (t) => text(50, 715, "4×", 430, t.fg) + rect(700, 610, 180, 106, t.soft, 16) + rect(910, 292, 180, 424, t.pop, 16)],
  ["intouch", "navy", "Mappls Intouch", "Operations app", (t) => text(58, 700, "10,000+", 196, t.fg) + range(50, (i) => dot(690 + (i % 10) * 46, 262 + Math.floor(i / 10) * 54, 15, i < 10 ? t.pop : t.soft))],
  ["indane-yatra-mitra", "white", "Indane Yatra Mitra", "Role-based app", (t) => text(54, 690, "4.5", 380, t.fg) + range(5, (i) => `<g transform="translate(${690 + i * 92} 600)"><path d="M0-42 12-14 42-12 19 8 26 38 0 22-26 38-19 8-42-12-12-14Z" fill="${i < 4 ? t.pop : `url(#half)`}"/></g>`) + text(652, 706, "on Google Play", 42, t.fg, 'style="letter-spacing:-1px"') + `<linearGradient id="half"><stop offset=".5" stop-color="${t.pop}"/><stop offset=".5" stop-color="${t.soft}"/></linearGradient>`],
  ["d3-advanced-visuals", "white", "D3 Advanced Visuals", "Built on my own", (t) => `<g transform="translate(820 500)">${range(36, (i) => { const a = (i / 36) * Math.PI * 2, r = 130 + 130 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.6)); return line(`M${Math.cos(a) * 104} ${Math.sin(a) * 104}L${Math.cos(a) * r} ${Math.sin(a) * r}`, i % 3 ? t.pop : "#ff6a2b", 15); })}${dot(0, 0, 66, t.fg)}</g>`],
  ["handwritten-text-recognition", "navy", "Handwritten Text Recognition", "Built on my own", (t) => line("M90 610C150 440 220 430 205 540S130 690 190 650 270 480 310 500 270 640 320 640 390 520 420 530 390 640 440 640 500 420 540 400 480 640 530 645 620 560 660 560", t.fg, 20) + line("M700 560H790M760 528l34 32-34 32", t.pop, 12) + rect(850, 480, 270, 160, t.pop, 20) + text(886, 594, "text", 100, t.deep)],
  ["puj-obstruction-detection", "blue", "PUJ Obstruction Detection", "Built on my own", (t) => `<g transform="translate(820 510)">${[250, 196, 142, 88].map((r, i) => dot(0, 0, r, i % 2 ? t.deep : t.soft, 'opacity=".75"')).join("")}${dot(74, -44, 26, t.pop)}${line("M4-114h-26v26M144-114h26v26M4 26h-26V0M144 26h26V0", t.fg, 10)}</g>`],
  ["carbon-footprint-calculator", "orange", "Carbon Footprint Calculator", "Built on my own", (t) => dot(440, 590, 128, t.fg) + dot(690, 530, 92, t.pop) + dot(880, 600, 62, t.deep) + dot(1000, 500, 40, t.fg) + dot(1086, 590, 24, t.pop) + dot(1130, 500, 13, t.fg)],

  // Case studies
  ["quick-commerce-drip-pricing", "blue", "Drip pricing in quick commerce", "Case study", (t) => range(6, (i) => { const h = 110 + i * 62; return rect(92 + i * 172, 720 - h, 146, h, i === 5 ? t.pop : i % 2 ? t.soft : t.fg, 14); }) + range(5, (i) => `<path d="M${337 + i * 172} ${470 - i * 62 + 40}c0 0 -17 24 -17 36a17 17 0 0 0 34 0c0-12-17-36-17-36z" fill="${t.fg}"/>`)],
  ["uber-driver-retention", "white", "Uber Driver Retention", "Case study", (t) => `<g transform="translate(700 510)">${range(26, (i) => { const a = (i / 30) * Math.PI * 2 + 0.55; return dot(Math.cos(a) * 190, Math.sin(a) * 190, 20, t.fg); })}${range(5, (i) => dot(226 + i * 52, -6 - i * i * 7, 20 - i * 2.4, t.pop))}</g>`],
  ["flipkart-product-discovery", "orange", "Flipkart Product Discovery", "Case study", (t) => range(18, (i) => rect(92 + (i % 6) * 176, 310 + Math.floor(i / 6) * 144, 148, 116, i === 9 ? t.pop : t.soft, 14)) + dot(694, 512, 122, "none", `stroke="${t.fg}" stroke-width="26"`) + line("M786 606l104 104", t.fg, 34)],
  ["linear-vs-jira", "navy", "Linear vs Jira", "Case study", (t) => line("M90 330H1110", t.pop, 26) + line("M90 560C230 380 330 740 430 580S330 440 470 500 560 720 660 600 560 430 720 470 760 700 860 620 800 450 930 500 980 660 1110 560", t.fg, 18)],
  ["apple-ecosystem-fragmentation", "white", "Apple Ecosystem Fragmentation", "Case study", (t) => [[420, 320, 170, 170, -7, t.fg], [640, 290, 220, 140, 5, t.pop], [430, 540, 250, 150, 6, t.soft], [730, 480, 130, 220, -5, t.fg], [920, 350, 150, 150, 11, "#ff6a2b"], [920, 570, 190, 120, -9, t.pop]].map(([x, y, w, h, r, c]) => rect(x, y, w, h, c, 26, `transform="rotate(${r} ${x + w / 2} ${y + h / 2})"`)).join("")],
  ["ai-code-assistant-adoption-paradox", "blue", "The AI Code Assistant Adoption Paradox", "Case study", (t) => line("M500 380c-60 0-60 40-60 80s-10 70-50 70c40 0 50 30 50 70s0 80 60 80M900 380c60 0 60 40 60 80s10 70 50 70c-40 0-50 30-50 70s0 80-60 80", t.fg, 30) + text(640, 640, "?", 300, t.pop)],
  ["agentic-checkout-upi", "navy", "When the AI pays", "Case study", (t) => line("M250 540H950", t.soft, 14) + [["Mandate", 250, t.fg, t.deep], ["Meter", 600, t.pop, t.deep], ["Mend", 950, "#ff6a2b", t.deep]].map(([w, x, c, k], i) => dot(x, 520, 112, c) + text(x, 560, i + 1, 120, k, 'text-anchor="middle"') + text(x, 706, w, 48, t.fg, 'text-anchor="middle" style="letter-spacing:-1px"')).join("")],
  ["prototype-first-prd-second", "orange", "Prototype first, PRD second", "Case study", (t) => rect(360, 300, 250, 470, t.fg, 40) + rect(380, 322, 210, 430, t.pop, 26) + rect(404, 350, 162, 130, t.bg, 16) + rect(404, 500, 162, 54, t.fg, 27) + rect(404, 574, 74, 74, t.soft, 14) + rect(492, 574, 74, 74, t.soft, 14) + sheet(760, 330, 300, 420, t.pop, t.fg, 6, 6)],
  ["prd-for-an-ai-feature", "white", "A PRD for a feature that can be wrong", "Essay", (t) => rect(90, 430, 1020, 180, t.soft, 24) + [520, 470, 560, 500, 540, 480, 330, 530, 500, 560, 490].map((y, i) => dot(150 + i * 90, y, 22, i === 6 ? "#ff6a2b" : t.fg)).join("") + line("M690 380v46", "#ff6a2b", 8, 'stroke-dasharray="2 18"')],

  // Free tools
  ["impact-effort-matrix", "blue", "Impact effort matrix", "Free tool", (t) => rect(520, 260, 290, 226, t.fg, 18) + rect(826, 260, 290, 226, t.soft, 18) + rect(520, 502, 290, 226, t.soft, 18) + rect(826, 502, 290, 226, t.deep, 18) + [[580, 330, t.pop], [690, 400, t.bg], [930, 370, t.fg], [660, 610, t.fg], [1010, 640, t.soft]].map(([x, y, c]) => rect(x - 48, y - 24, 96, 48, c, 10)).join("")],
  ["prd-generator", "white", "PRD generator", "Free tool", (t) => sheet(600, 280, 330, 480, t.soft, t.fg, 7, -7) + sheet(740, 260, 340, 500, t.pop, "#ffffff", 8, 5)],
  ["meeting-cost-calculator", "navy", "Meeting cost calculator", "Free tool", (t) => dot(860, 500, 232, t.soft) + `<path d="M860 500V268A232 232 0 0 1 1061 616Z" fill="${t.pop}"/>` + line("M860 500V340M860 500l104 60", t.fg, 24) + dot(860, 500, 26, t.fg)],
  ["color-contrast-checker", "orange", "Colour contrast checker", "Free tool", (t) => rect(480, 290, 320, 430, t.fg, 24) + rect(800, 290, 320, 430, t.pop, 24) + rect(770, 290, 60, 430, t.fg, 0) + rect(800, 290, 60, 430, t.pop, 0) + text(526, 590, "Aa", 200, t.pop) + text(846, 590, "Aa", 200, t.fg)],
  ["rice-score-calculator", "blue", "RICE score calculator", "Free tool", (t) => [["R", 560, t.fg], ["I", 400, t.soft], ["C", 480, t.soft], ["E", 180, t.pop]].map(([l, w, c], i) => text(430, 366 + i * 116, l, 96, t.fg) + rect(530, 286 + i * 116, w, 92, c, 16)).join("")],
  ["user-story-generator", "white", "User story generator", "Free tool", (t) => [["As a", 300, t.fg, "#fff"], ["I want", 470, t.pop, "#fff"], ["so that", 620, "#ff6a2b", t.fg]].map(([w, n, c, k], i) => rect(1110 - n, 290 + i * 150, n, 126, c, 63) + text(1160 - n, 372 + i * 150, w, 72, k)).join("")],
  ["claude-md-generator", "navy", "CLAUDE.md generator", "Free tool", (t) => rect(470, 290, 640, 440, t.deep, 24) + text(510, 392, "# CLAUDE.md", 72, t.fg) + [["## Commands", 300], ["", 480], ["## Rules", 0], ["", 420], ["", 340]].map(([w, n], i) => (w ? text(510, 470 + i * 52, w, 40, t.pop, 'style="letter-spacing:0"') : rect(510, 448 + i * 52, n, 16, t.soft, 8))).join("")],
  ["sprint-capacity-calculator", "orange", "Sprint capacity calculator", "Free tool", (t) => range(20, (i) => rect(468 + (i % 5) * 132, 296 + Math.floor(i / 5) * 112, 112, 94, [3, 7, 8, 14].includes(i) ? t.soft : i % 5 === 2 ? t.pop : t.fg, 16))],
  ["claude-skill-generator", "white", "Claude skill generator", "Free tool", (t) => text(450, 640, "/skill", 280, t.fg) + rect(1076, 420, 18, 240, t.pop, 4)],
  ["claude-mcp-config-generator", "blue", "MCP config generator", "Free tool", (t) => line("M640 500H820M820 500C900 500 880 340 980 340M820 500H980M820 500C900 500 880 660 980 660", t.fg, 16) + rect(470, 410, 190, 180, t.pop, 30) + [[340, "#ff6a2b"], [500, t.fg], [660, t.soft]].map(([y, c]) => rect(980, y - 58, 130, 116, c, 24)).join("")],
  ["claude-skills-library", "navy", "Claude skills library", "Free tool", (t) => range(72, (i) => rect(500 + (i % 12) * 52, 400 + Math.floor(i / 12) * 54, 40, 42, i % 7 === 2 ? "#ff6a2b" : i % 3 ? t.soft : t.pop, 9))],
];

await mkdir("public/posters", { recursive: true });
const b = await chromium.launch({ channel: "chrome" });
const page = await b.newPage({ viewport: { width: 1200, height: 796 } });
await page.goto(`${process.argv[2]}/faq`);
await page.waitForTimeout(2500);
const font = await page.evaluate(() => getComputedStyle(document.body).fontFamily);
for (const [id, tint, title, kind, art] of posters) {
  const t = tone[tint];
  await page.evaluate(
    ([t, title, kind, art, font]) => {
      document.body.innerHTML = `<div id="p" style="position:fixed;inset:0;z-index:9999;overflow:hidden;background:${t.bg};color:${t.fg};font-family:${font}">
        <svg viewBox="0 0 1200 796" style="position:absolute;inset:0;width:100%;height:100%;overflow:hidden">${art}</svg>
        <p style="position:absolute;left:60px;top:46px;margin:0;font-size:32px;font-weight:500">${kind}</p>
        <h1 style="position:absolute;left:58px;top:94px;margin:0;max-width:900px;font-size:${title.length > 26 ? 78 : 92}px;line-height:.96;font-weight:600;letter-spacing:-.045em;text-wrap:balance;color:inherit">${title}</h1></div>`;
    },
    [t, title, kind, art(t), font],
  );
  await sharp(await page.screenshot()).webp({ quality: 88 }).toFile(`public/posters/${id}.webp`);
}
await b.close();
console.log(posters.length, "posters");
