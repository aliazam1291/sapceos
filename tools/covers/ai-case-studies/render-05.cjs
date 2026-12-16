/*
 * Case study 05 covers (2026-12-16): the AI ads piece. Portrait 1200x1500 for LinkedIn and
 * wide 1200x630 for the site, drawn as SVG and rendered with @resvg/resvg-js:
 *   FONT_DIR=<dir with Inter Tight, Instrument Serif and JetBrains Mono TTFs> OUT_DIR=<dir> node render-05.cjs
 * The wide PNG is converted to public/writing/ai-ads-human-made.jpg. The pre-test card is an
 * illustration with no figures on it; the three quoted words are reactions reported in the press.
 */
const fs=require('fs');const {Resvg}=require('@resvg/resvg-js');
const F=fs.readdirSync(process.env.FONT_DIR).filter(f=>f.endsWith('.ttf')&&!f.startsWith('noto')).map(f=>process.env.FONT_DIR+'/'+f).concat(['/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf','/usr/share/fonts/opentype/inter/Inter-SemiBold.otf','/usr/share/fonts/opentype/inter/Inter-Bold.otf','/usr/share/fonts/opentype/inter/Inter-Regular.otf']);
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;');
const T=(x,y,s,o={})=>`<text x="${x}" y="${y}" font-family="${o.f||'Inter Tight'}, Inter" font-size="${o.s||20}" font-weight="${o.w||400}" ${o.i?'font-style="italic"':''} fill="${o.c||'#fff'}" ${o.ls!=null?`letter-spacing="${o.ls}"`:''} ${o.a?`text-anchor="${o.a}"`:''} ${o.op?`opacity="${o.op}"`:''}>${o.raw?s:esc(s)}</text>`;
const M=(x,y,s,o={})=>T(x,y,s.toUpperCase(),Object.assign({f:'JetBrains Mono, Inter',w:500,ls:1.2},o));
const shadow=(id,dy,b,op,col='#000')=>`<filter id="${id}" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="${dy}" stdDeviation="${b}" flood-color="${col}" flood-opacity="${op}"/></filter>`;
const pill=(x,y,w,label,c)=>`<rect x="${x}" y="${y}" width="${w}" height="48" rx="24" fill="none" stroke="${c}" stroke-width="1.5"/>${M(x+w/2,y+31,label,{s:18,c,a:'middle'})}`;
const bg='#170C28',bg2='#2A1646',mint='#FFD36E',peach='#FF8A70',paper='#FBF6EE',ink='#170C28';
const defs=`<radialGradient id="g1" cx="88%" cy="18%" r="55%"><stop offset="0" stop-color="${mint}" stop-opacity=".22"/><stop offset="1" stop-color="${mint}" stop-opacity="0"/></radialGradient>
<radialGradient id="g2" cx="5%" cy="80%" r="55%"><stop offset="0" stop-color="${peach}" stop-opacity=".16"/><stop offset="1" stop-color="${peach}" stop-opacity="0"/></radialGradient>
<linearGradient id="bgl" x1="0" y1="0" x2=".4" y2="1"><stop offset="0" stop-color="${bg2}"/><stop offset="1" stop-color="${bg}"/></linearGradient>
<pattern id="hatch" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="14" stroke="${ink}" stroke-opacity=".12" stroke-width="5"/></pattern>
${shadow('sh',36,46,.45)}${shadow('sm',18,26,.35,mint)}${shadow('bs',14,18,.45)}`;

// pre-test report card, about 640 x 520
function report(){
 const bar=(y,label,v)=>`${M(40,y,label,{s:15,c:ink,op:.7})}<rect x="40" y="${y+14}" width="560" height="16" rx="8" fill="${ink}" fill-opacity=".08"/><rect x="40" y="${y+14}" width="${560*v}" height="16" rx="8" fill="#2BA36B"/>`;
 return `<g filter="url(#sh)"><rect width="640" height="520" rx="30" fill="${paper}"/></g>
 ${M(40,58,'Ad pre-test · holiday spot',{s:17,c:ink})}
 <line x1="40" y1="82" x2="600" y2="82" stroke="${ink}" stroke-opacity=".12"/>
 ${bar(122,'Brand recall',.92)}${bar(192,'Association',.88)}${bar(262,'Intent to buy',.84)}
 <rect x="40" y="330" width="560" height="140" rx="20" fill="#2BA36B" fill-opacity=".14"/>
 <circle cx="104" cy="400" r="34" fill="#2BA36B"/><path d="M88 400 l11 12 l22 -24" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
 ${T(160,392,'Top tested',{s:40,w:800,c:ink})}${M(160,428,'Ready to launch',{s:15,c:'#1E7A50'})}`;}
// comment bubble
const bub=(txt,w,c)=>`<g filter="url(#bs)"><rect width="${w}" height="76" rx="38" fill="${c}"/></g><circle cx="38" cy="38" r="18" fill="${ink}" fill-opacity=".85"/>${T(76,50,txt,{s:32,w:700,c:ink})}`;
const stat=(x,y,w,n,l)=>`<rect x="${x}" y="${y}" width="${w}" height="60" rx="30" fill="#fff" fill-opacity=".08" stroke="#fff" stroke-opacity=".18"/>${T(x+26,y+40,n,{s:27,w:800,c:mint})}${M(x+26+n.length*16+18,y+38,l,{s:17,c:paper})}`;

function portrait(){const W=1200,H=1500;let grid='';for(let x=0;x<=W;x+=60)grid+=`<line x1="${x}" y1="0" x2="${x}" y2="${H}"/>`;for(let y=0;y<=H;y+=60)grid+=`<line x1="0" y1="${y}" x2="${W}" y2="${y}"/>`;
return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs>${defs}</defs>
<rect width="${W}" height="${H}" fill="url(#bgl)"/><rect width="${W}" height="${H}" fill="url(#g1)"/><rect width="${W}" height="${H}" fill="url(#g2)"/>
<g stroke="#fff" stroke-opacity=".045">${grid}</g>
${M(72,96,'Case study 05 · AI × Marketing',{s:20,c:paper})}${pill(888,64,240,'22 markets',paper)}
<g transform="translate(96 180) rotate(-2 320 260)">${report()}</g>
<g transform="translate(760 250) rotate(4 120 38)">${bub('“cheap”',250,peach)}</g>
<g transform="translate(700 420) rotate(-3 140 38)">${bub('“uncanny”',300,mint)}</g>
<g transform="translate(790 590) rotate(3 120 38)">${bub('“lazy”',220,peach)}</g>
${stat(84,800,560,'42%','say uncanny AI ads hurt')}${stat(84,876,560,'40,000+','likes for a no-AI pledge')}
${T(66,1060,'The ad that tested well',{s:100,w:800,ls:-3,c:paper})}
${T(62,1210,'and still lost.',{f:'Instrument Serif',i:1,s:186,ls:-3,c:peach})}
${T(72,1278,'What Coca-Cola, Aerie and Polaroid show about AI in ads.',{s:31,c:paper,op:.8})}
<line x1="72" y1="1330" x2="1128" y2="1330" stroke="#fff" stroke-opacity=".15"/>
${T(72,1392,'Ali Azam Kazmi',{w:700,s:28,c:paper})}${M(72,1432,'Associate Project Owner',{s:19,c:paper,op:.65})}${M(1128,1432,'6 min read',{s:19,c:paper,a:'end'})}</svg>`}

function wide(){const W=1200,H=630;let grid='';for(let x=0;x<=W;x+=40)grid+=`<line x1="${x}" y1="0" x2="${x}" y2="${H}"/>`;for(let y=0;y<=H;y+=40)grid+=`<line x1="0" y1="${y}" x2="${W}" y2="${y}"/>`;
return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs>${defs}</defs>
<rect width="${W}" height="${H}" fill="url(#bgl)"/><rect width="${W}" height="${H}" fill="url(#g1)"/><rect width="${W}" height="${H}" fill="url(#g2)"/>
<g stroke="#fff" stroke-opacity=".045">${grid}</g>
${M(64,76,'Case study 05 · AI × Marketing',{s:16,c:paper})}
<g transform="translate(690 80) scale(.72) rotate(-2 320 260)">${report()}</g>
<g transform="translate(985 96) scale(.7) rotate(4 120 38)">${bub('“cheap”',250,peach)}</g>
<g transform="translate(975 232) scale(.7) rotate(-3 140 38)">${bub('“uncanny”',300,mint)}</g>
<g transform="translate(1000 468) scale(.7) rotate(3 120 38)">${bub('“lazy”',220,peach)}</g>
${T(58,214,'The ad that tested well',{s:58,w:800,ls:-2,c:paper})}
${T(56,322,'and still lost.',{f:'Instrument Serif',i:1,s:112,ls:-2,c:peach})}
${T(64,394,'Coca-Cola, Aerie and Polaroid on AI in ads,',{s:24,c:paper,op:.8})}${T(64,428,'and how to score the signal, not just the ad.',{s:24,c:paper,op:.8})}
<line x1="64" y1="538" x2="1136" y2="538" stroke="${paper}" stroke-opacity=".15"/>${T(64,584,'Ali Azam Kazmi',{w:700,s:22,c:paper})}${M(260,583,'Associate Project Owner',{s:15,c:paper,op:.65})}${M(1136,583,'6 min read',{s:15,c:paper,a:'end'})}</svg>`}

const out=process.env.OUT_DIR+'/';
[['cover-05-ai-ads',portrait],['wide-05-ai-ads',wide]].forEach(([n,f])=>{const svg=f();fs.writeFileSync(out+n+'.svg',svg);
const r=new Resvg(svg,{font:{fontFiles:F,loadSystemFonts:false,defaultFontFamily:'Inter'},fitTo:{mode:'width',value:1200}});fs.writeFileSync(out+n+'.png',r.render().asPng());console.log(n)});
