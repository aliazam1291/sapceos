/*
 * The AI case-study covers (2026-12-14; the maps piece was removed on 2026-12-16), 1200x630, drawn as SVG and
 * rendered with @resvg/resvg-js (not a dependency of the site):
 *   FONT_DIR=<dir with Inter Tight, Instrument Serif and JetBrains Mono TTFs> node render.cjs
 * The Inter OTFs supply the rupee sign and the curly quotes. The PNGs are
 * converted to the JPGs in public/writing/.
 */
const fs=require('fs');const {Resvg}=require('@resvg/resvg-js');
const F=fs.readdirSync(process.env.FONT_DIR).filter(f=>f.endsWith('.ttf')&&!f.startsWith('noto')).map(f=>process.env.FONT_DIR+'/'+f).concat(['/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf','/usr/share/fonts/opentype/inter/Inter-SemiBold.otf','/usr/share/fonts/opentype/inter/Inter-Bold.otf','/usr/share/fonts/opentype/inter/Inter-Regular.otf']);
const W=1200,H=630;
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;');
const T=(x,y,s,o={})=>`<text x="${x}" y="${y}" font-family="${o.f||'Inter Tight'}, Inter" font-size="${o.s||20}" font-weight="${o.w||400}" ${o.i?'font-style="italic"':''} fill="${o.c||'#fff'}" ${o.ls!=null?`letter-spacing="${o.ls}"`:''} ${o.a?`text-anchor="${o.a}"`:''} ${o.op?`opacity="${o.op}"`:''}>${o.raw?s:esc(s)}</text>`;
const M=(x,y,s,o={})=>T(x,y,s.toUpperCase(),Object.assign({f:'JetBrains Mono, Inter',w:500,ls:1.2},o));
const shadow=(id,dy,b,op,col='#000')=>`<filter id="${id}" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="${dy}" stdDeviation="${b}" flood-color="${col}" flood-opacity="${op}"/></filter>`;
const byline=(c,read)=>`<line x1="64" y1="538" x2="1136" y2="538" stroke="${c}" stroke-opacity=".15"/>${T(64,584,'Ali Azam Kazmi',{w:700,s:22,c})}${M(260,583,'Associate Project Owner',{s:15,c,op:.65})}${M(1136,583,read,{s:15,c,a:'end'})}`;
const place=(x,y,s,inner)=>`<g transform="translate(${x} ${y}) scale(${s})">${inner}</g>`;

function w1(){const lime='#C6FF3D';let g='';for(let x=0;x<=W;x+=40)g+=`<line x1="${x}" y1="0" x2="${x}" y2="${H}"/>`;for(let y=0;y<=H;y+=40)g+=`<line x1="0" y1="${y}" x2="${W}" y2="${y}"/>`;
const row=(y,k,v)=>`${T(140,y,k,{s:27,c:'#F4F4F0',op:.55})}${T(656,y,v,{s:27,w:600,c:'#F4F4F0',a:'end'})}<line x1="136" y1="${y+22}" x2="660" y2="${y+22}" stroke="#fff" stroke-opacity=".1"/>`;
const vis=`<g filter="url(#sh)"><rect x="96" y="190" width="604" height="430" rx="36" fill="#1A1A20" fill-opacity=".9" stroke="#fff" stroke-opacity=".16"/></g>
<circle cx="146" cy="244" r="7" fill="${lime}"/>${M(164,251,'Agent mandate',{s:19,c:lime})}
${row(320,'Scope','Renewals only')}${row(394,'Cap','₹5,000 / month')}${row(468,'Expires','31 Mar')}
${T(140,540,'Used this month',{s:21,c:'#F4F4F0',op:.7})}${T(656,540,'₹1,240 of ₹5,000',{s:21,c:'#F4F4F0',op:.85,a:'end'})}
<rect x="140" y="562" width="516" height="14" rx="7" fill="#fff" fill-opacity=".1"/><rect x="140" y="562" width="129" height="14" rx="7" fill="url(#bar)"/>
<g transform="rotate(-2.5 800 710)" filter="url(#sl)"><rect x="520" y="650" width="580" height="116" rx="26" fill="${lime}"/>
<rect x="548" y="680" width="58" height="58" rx="16" fill="#09090C"/><path d="M563 709 l10 10 l20 -20" stroke="${lime}" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
${T(628,702,'Agent paid ₹499 on UPI',{s:28,w:700,c:'#09090C'})}${T(628,738,'Subscription renewal · within your mandate',{s:20,c:'#09090C',op:.7})}</g>`;
return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs>
<radialGradient id="g1" cx="88%" cy="20%" r="55%"><stop offset="0" stop-color="${lime}" stop-opacity=".28"/><stop offset="1" stop-color="${lime}" stop-opacity="0"/></radialGradient>
<radialGradient id="g2" cx="5%" cy="95%" r="60%"><stop offset="0" stop-color="#7C5CFF" stop-opacity=".38"/><stop offset="1" stop-color="#7C5CFF" stop-opacity="0"/></radialGradient>
<radialGradient id="gm" cx="70%" cy="40%" r="60%"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#000"/></radialGradient><mask id="mk"><rect width="${W}" height="${H}" fill="url(#gm)"/></mask>
<linearGradient id="bar" x1="0" x2="1"><stop offset="0" stop-color="${lime}"/><stop offset="1" stop-color="#7CFFB2"/></linearGradient>
${shadow('sh',40,50,.55)}${shadow('sl',24,40,.35,lime)}</defs>
<rect width="${W}" height="${H}" fill="#09090C"/><rect width="${W}" height="${H}" fill="url(#g1)"/><rect width="${W}" height="${H}" fill="url(#g2)"/>
<g stroke="#fff" stroke-opacity=".06" mask="url(#mk)">${g}</g>
<text x="1240" y="560" font-family="Inter" font-weight="800" font-size="620" fill="none" stroke="${lime}" stroke-opacity=".2" stroke-width="2" text-anchor="end">₹</text>
${M(64,76,'Case study 01 · Agentic AI × Payments',{s:16,c:'#F4F4F0'})}
${place(600,-10,.56,vis)}
${T(60,268,'When the AI',{s:84,w:800,ls:-2,c:'#F4F4F0'})}
${T(58,392,'pays.',{f:'Instrument Serif',i:1,s:140,ls:-2,c:lime})}
${T(64,456,'Designing agentic checkout on UPI:',{s:24,c:'#F4F4F0',op:.8})}${T(64,490,'Mandate, Meter, Mend.',{s:24,c:'#F4F4F0',op:.8})}
${byline('#F4F4F0','6 min read')}</svg>`}

function w3(){const ink='#141210',or='#FF5A1F';let dots='';for(let y=14;y<H;y+=24)for(let x=14;x<W;x+=24)dots+=`<circle cx="${x}" cy="${y}" r="1.3"/>`;
const line=(y,dark)=>`<rect x="866" y="${y}" width="248" height="64" rx="14" fill="#F2ECE1"/><rect x="880" y="${y+15}" width="34" height="34" rx="10" fill="${dark?ink:or}"/><rect x="926" y="${y+26}" width="170" height="12" rx="6" fill="${ink}" fill-opacity=".18"/>`;
const stat=(x,y,w,n,l)=>`<rect x="${x}" y="${y}" width="${w}" height="60" rx="30" fill="${ink}"/>${T(x+24,y+40,n,{s:27,w:800,c:'#FF7A3D'})}${M(x+24+n.length*16+14,y+38,l,{s:18,c:'#F2ECE1'})}`;
const vis=`<g transform="rotate(-1.5 400 370)" filter="url(#sh)"><rect x="84" y="180" width="650" height="370" rx="24" fill="${ink}"/>
<circle cx="116" cy="214" r="8" fill="${or}"/><circle cx="142" cy="214" r="8" fill="#3A3631"/><circle cx="168" cy="214" r="8" fill="#3A3631"/><line x1="84" y1="242" x2="734" y2="242" stroke="#fff" stroke-opacity=".08"/>
${T(116,296,'// intent first, then the prompt',{f:'JetBrains Mono',s:23,c:'#8C857A'})}
<text x="116" y="346" font-family="JetBrains Mono" font-size="23" fill="#EDE6D8"><tspan fill="#FF8A57">user</tspan>: shopper at checkout</text>
<text x="116" y="396" font-family="JetBrains Mono" font-size="23" fill="#EDE6D8"><tspan fill="#FF8A57">problem</tspan>: “why did my payment fail?”</text>
<text x="116" y="446" font-family="JetBrains Mono" font-size="23" fill="#EDE6D8"><tspan fill="#FF8A57">metric</tspan>: time to first answer</text>
${T(116,506,'› build the riskiest flow only',{f:'JetBrains Mono',s:23,c:'#B7E36A'})}</g>
<g transform="rotate(4 990 590)" filter="url(#sh)"><rect x="840" y="300" width="300" height="580" rx="46" fill="#fff" stroke="${ink}" stroke-width="10"/>
<rect x="866" y="340" width="150" height="22" rx="8" fill="${ink}"/>${line(390,0)}${line(468,1)}${line(546,0)}${line(624,1)}<rect x="866" y="720" width="248" height="58" rx="29" fill="${or}"/></g>
<g transform="rotate(-6 760 700)" filter="url(#ss)"><rect x="600" y="630" width="320" height="140" fill="#FFE14D"/>
${T(626,690,'“I’m the navigator;',{f:'Instrument Serif',i:1,s:36,c:ink})}${T(626,734,'AI is the intern.”',{f:'Instrument Serif',i:1,s:36,c:ink})}</g>
${stat(84,800,470,'43.8%','build mostly with AI code')}${stat(84,876,470,'1.4%','trust it with no oversight')}`;
return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs>
<radialGradient id="bl" cx="40%" cy="40%" r="60%"><stop offset="0" stop-color="#FF8A4D"/><stop offset=".65" stop-color="#FF4E1F"/><stop offset="1" stop-color="#FF4E1F"/></radialGradient>
<filter id="blur"><feGaussianBlur stdDeviation="6"/></filter>
${shadow('sh',36,44,.32,ink)}${shadow('ss',16,18,.22,ink)}</defs>
<rect width="${W}" height="${H}" fill="#F2ECE1"/><circle cx="1080" cy="110" r="300" fill="url(#bl)" filter="url(#blur)"/>
<g fill="${ink}" fill-opacity=".13">${dots}</g>
${M(64,76,'Case study 03 · AI × Product practice',{s:16,c:ink})}
${place(596,4,.5,vis)}
${T(58,236,'Prototype first,',{s:76,w:800,ls:-2,c:ink})}
${T(56,352,'PRD second.',{f:'Instrument Serif',i:1,s:116,ls:-2,c:'#FF4E1F'})}
${T(64,422,'What vibe coding actually changes',{s:24,c:ink,op:.75})}${T(64,456,'for product teams.',{s:24,c:ink,op:.75})}
${byline(ink,'5 min read')}</svg>`}

const out=__dirname+'/';
[['wide-01-agentic-upi',w1],['wide-03-vibe-coding',w3]].forEach(([n,f])=>{const svg=f();fs.writeFileSync(out+n+'.svg',svg);
const r=new Resvg(svg,{font:{fontFiles:F,loadSystemFonts:false,defaultFontFamily:'Inter'},fitTo:{mode:'width',value:1200}});fs.writeFileSync(out+n+'.png',r.render().asPng());console.log(n)});
