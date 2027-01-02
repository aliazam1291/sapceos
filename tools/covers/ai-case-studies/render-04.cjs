/*
 * Case study 04 covers (2026-12-16): the AI scribe piece. Portrait 1200x1500 for LinkedIn and
 * wide 1200x630 for the site, drawn as SVG and rendered with @resvg/resvg-js:
 *   FONT_DIR=<dir with Inter Tight, Instrument Serif and JetBrains Mono TTFs> OUT_DIR=<dir> node render-04.cjs
 * The wide PNG is converted to public/writing/ai-scribe-indian-hospitals.jpg.
 */
const fs=require('fs');const {Resvg}=require('@resvg/resvg-js');
const F=fs.readdirSync(process.env.FONT_DIR).filter(f=>f.endsWith('.ttf')&&!f.startsWith('noto')).map(f=>process.env.FONT_DIR+'/'+f).concat(['/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf','/usr/share/fonts/opentype/inter/Inter-SemiBold.otf','/usr/share/fonts/opentype/inter/Inter-Bold.otf','/usr/share/fonts/opentype/inter/Inter-Regular.otf']);
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;');
const T=(x,y,s,o={})=>`<text x="${x}" y="${y}" font-family="${o.f||'Inter Tight'}, Inter" font-size="${o.s||20}" font-weight="${o.w||400}" ${o.i?'font-style="italic"':''} fill="${o.c||'#fff'}" ${o.ls!=null?`letter-spacing="${o.ls}"`:''} ${o.a?`text-anchor="${o.a}"`:''} ${o.op?`opacity="${o.op}"`:''}>${o.raw?s:esc(s)}</text>`;
const M=(x,y,s,o={})=>T(x,y,s.toUpperCase(),Object.assign({f:'JetBrains Mono, Inter',w:500,ls:1.2},o));
const shadow=(id,dy,b,op,col='#000')=>`<filter id="${id}" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="${dy}" stdDeviation="${b}" flood-color="${col}" flood-opacity="${op}"/></filter>`;
const pill=(x,y,w,label,c)=>`<rect x="${x}" y="${y}" width="${w}" height="48" rx="24" fill="none" stroke="${c}" stroke-width="1.5"/>${M(x+w/2,y+31,label,{s:18,c,a:'middle'})}`;
const bg='#0A2621',bg2='#0E3A31',mint='#7BF5C4',peach='#FFB38A',paper='#F3F7F2',ink='#0A2621';
const defs=`<radialGradient id="g1" cx="88%" cy="18%" r="55%"><stop offset="0" stop-color="${mint}" stop-opacity=".22"/><stop offset="1" stop-color="${mint}" stop-opacity="0"/></radialGradient>
<radialGradient id="g2" cx="5%" cy="80%" r="55%"><stop offset="0" stop-color="${peach}" stop-opacity=".16"/><stop offset="1" stop-color="${peach}" stop-opacity="0"/></radialGradient>
<linearGradient id="bgl" x1="0" y1="0" x2=".4" y2="1"><stop offset="0" stop-color="${bg2}"/><stop offset="1" stop-color="${bg}"/></linearGradient>
<pattern id="hatch" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="14" stroke="${ink}" stroke-opacity=".12" stroke-width="5"/></pattern>
${shadow('sh',36,46,.45)}${shadow('sm',18,26,.35,mint)}`;
// the clinical note card, drawn at origin 0,0, about 640 x 560
function note(){
 const heard=(y,label,w)=>`<rect x="40" y="${y}" width="560" height="66" rx="14" fill="${mint}" fill-opacity=".22"/><rect x="40" y="${y}" width="6" height="66" rx="3" fill="#13A77A"/>${M(64,y+26,label,{s:15,c:'#0B6B4F'})}<rect x="64" y="${y+40}" width="${w}" height="10" rx="5" fill="${ink}" fill-opacity=".55"/>${M(584,y+26,'from audio',{s:13,c:'#0B6B4F',a:'end'})}`;
 const silent=(y,label)=>`<rect x="40" y="${y}" width="560" height="66" rx="14" fill="url(#hatch)" stroke="${ink}" stroke-opacity=".25" stroke-dasharray="6 6"/>${M(64,y+26,label,{s:15,c:ink,op:.75})}${M(584,y+26,'not spoken',{s:13,c:'#C2512A',a:'end'})}<rect x="64" y="${y+40}" width="180" height="10" rx="5" fill="${ink}" fill-opacity=".12"/>`;
 return `<g filter="url(#sh)"><rect width="640" height="560" rx="30" fill="${paper}"/></g>
 ${M(40,58,'OPD note · draft',{s:17,c:ink})}${T(600,58,'13 sections',{s:20,w:600,c:ink,a:'end',op:.6})}
 <line x1="40" y1="82" x2="600" y2="82" stroke="${ink}" stroke-opacity=".12"/>
 ${heard(104,'Complaints',380)}${heard(184,'History',300)}${silent(264,'Examination')}${silent(344,'Outside reports')}${heard(424,'Advice',250)}
 ${M(40,532,'Review, fix, code it',{s:14,c:ink,op:.55})}`;}
function wave(){let b='';for(let i=0;i<26;i++){const h=8+Math.abs(Math.sin(i*1.7)*26+Math.sin(i*.6)*14);b+=`<rect x="${92+i*11}" y="${44-h/2}" width="6" height="${h}" rx="3" fill="${ink}"/>`}
 return `<g filter="url(#sm)"><rect width="520" height="88" rx="44" fill="${mint}"/></g><circle cx="48" cy="44" r="14" fill="#E2483D"/>${b}${M(488,50,'Code-mixed',{s:16,c:ink,a:'end'})}`;}
const stat=(x,y,w,n,l)=>`<rect x="${x}" y="${y}" width="${w}" height="60" rx="30" fill="#fff" fill-opacity=".08" stroke="#fff" stroke-opacity=".18"/>${T(x+26,y+40,n,{s:27,w:800,c:mint})}${M(x+26+n.length*16+16,y+38,l,{s:17,c:paper})}`;

function portrait(){const W=1200,H=1500;let grid='';for(let x=0;x<=W;x+=60)grid+=`<line x1="${x}" y1="0" x2="${x}" y2="${H}"/>`;for(let y=0;y<=H;y+=60)grid+=`<line x1="0" y1="${y}" x2="${W}" y2="${y}"/>`;
return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs>${defs}</defs>
<rect width="${W}" height="${H}" fill="url(#bgl)"/><rect width="${W}" height="${H}" fill="url(#g1)"/><rect width="${W}" height="${H}" fill="url(#g2)"/>
<g stroke="#fff" stroke-opacity=".045">${grid}</g>
<path d="M1200 300 h-120 l-30 -70 l-46 160 l-40 -120 l-26 30 h-160" fill="none" stroke="${mint}" stroke-opacity=".35" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>
${M(72,96,'Case study 04 · AI × Healthcare',{s:20,c:paper})}${pill(888,64,240,'n = 8,818 visits',paper)}
<g transform="translate(96 190) rotate(-2 320 280)">${note()}</g>
<g transform="translate(620 690) rotate(3 260 44)">${wave()}</g>
${stat(84,812,470,'8,818','consultations recorded')}${stat(84,888,470,'7 of 15','interviewed stopped')}
${T(66,1060,'What the AI scribe',{s:112,w:800,ls:-3,c:paper})}
${T(62,1210,'couldn’t hear.',{f:'Instrument Serif',i:1,s:186,ls:-3,c:peach})}
${T(72,1278,'Lessons from two Indian hospitals, and how to measure the job.',{s:31,c:paper,op:.8})}
<line x1="72" y1="1330" x2="1128" y2="1330" stroke="#fff" stroke-opacity=".15"/>
${T(72,1392,'Ali Azam Kazmi',{w:700,s:28,c:paper})}${M(72,1432,'Associate Project Owner',{s:19,c:paper,op:.65})}${M(1128,1432,'6 min read',{s:19,c:paper,a:'end'})}</svg>`}

function wide(){const W=1200,H=630;let grid='';for(let x=0;x<=W;x+=40)grid+=`<line x1="${x}" y1="0" x2="${x}" y2="${H}"/>`;for(let y=0;y<=H;y+=40)grid+=`<line x1="0" y1="${y}" x2="${W}" y2="${y}"/>`;
return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs>${defs}</defs>
<rect width="${W}" height="${H}" fill="url(#bgl)"/><rect width="${W}" height="${H}" fill="url(#g1)"/><rect width="${W}" height="${H}" fill="url(#g2)"/>
<g stroke="#fff" stroke-opacity=".045">${grid}</g>
${M(64,76,'Case study 04 · AI × Healthcare',{s:16,c:paper})}
<g transform="translate(700 70) scale(.72) rotate(-2 320 280)">${note()}</g>
<g transform="translate(756 430) scale(.62) rotate(3 260 44)">${wave()}</g>
${T(58,214,'What the AI scribe',{s:68,w:800,ls:-2,c:paper})}
${T(56,322,'couldn’t hear.',{f:'Instrument Serif',i:1,s:112,ls:-2,c:peach})}
${T(64,394,'8,818 consultations in two Indian hospitals,',{s:24,c:paper,op:.8})}${T(64,428,'and how to measure the job, not the note.',{s:24,c:paper,op:.8})}
<line x1="64" y1="538" x2="1136" y2="538" stroke="${paper}" stroke-opacity=".15"/>${T(64,584,'Ali Azam Kazmi',{w:700,s:22,c:paper})}${M(260,583,'Associate Project Owner',{s:15,c:paper,op:.65})}${M(1136,583,'6 min read',{s:15,c:paper,a:'end'})}</svg>`}

const out=process.env.OUT_DIR||'./';
[['cover-04-ai-scribe',portrait],['wide-04-ai-scribe',wide]].forEach(([n,f])=>{const svg=f();fs.writeFileSync(out+n+'.svg',svg);
const r=new Resvg(svg,{font:{fontFiles:F,loadSystemFonts:false,defaultFontFamily:'Inter'},fitTo:{mode:'width',value:1200}});fs.writeFileSync(out+n+'.png',r.render().asPng());console.log(n)});
