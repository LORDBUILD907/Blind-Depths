// Hand-drawn assets: one marker path per icon (100x100), used on canvas and as SVG
const ART={
captain:'M32 92V28Q32 12 50 12H82V36H56V92Z M70 17V31',radar:'M50 8a42 42 0 1 0 .1 0Z M50 28a22 22 0 1 0 .1 0Z M50 50L81 22',
helm:'M50 22a28 28 0 1 0 .1 0Z M50 5V95 M5 50H95 M18 18L82 82 M82 18L18 82',engine:'M50 50C18 12 72-4 50 50C96 30 98 82 50 50C36 104-6 70 50 50Z',
depth:'M50 8a10 10 0 1 0 .1 0Z M50 28V88 M30 42H70 M12 60Q18 90 50 90Q82 90 88 60',torpedo:'M8 50Q22 28 72 36Q90 50 72 64Q22 72 8 50Z M74 38L94 20V44 M74 62L94 80V56',
repair:'M64 10a22 22 0 0 0-22 30L12 72L28 88L58 58A22 22 0 0 0 90 34L74 46L58 40L54 24Z',electric:'M58 5L20 56H46L36 95L82 40H54Z',
navigator:'M8 22L36 10L64 22L92 10V78L64 90L36 78L8 90Z M36 10V78 M64 22V90',sonar:'M18 68V48a32 32 0 0 1 64 0V68 M10 58H28V90H10Z M72 58H90V90H72Z',
sun:'M50 30a20 20 0 1 0 .1 0Z M50 4V18 M50 82V96 M4 50H18 M82 50H96 M18 18L27 27 M73 73L82 82 M82 18L73 27 M27 73L18 82',
moon:'M62 8A44 44 0 1 0 92 66A36 36 0 0 1 62 8Z'};
function icon(name){const s=document.createElement('span');s.className='icon';
  s.innerHTML=`<svg viewBox="-8 -8 116 116"><path d="${ART[name]}"/></svg>`;return s}
// A crew member: color + a cosmetic look {hat,face,outfit}. Drawn as SVG (menus) and canvas (big screen).
const L=(d,fill='none',w=5,stroke)=>({d,fill,w,stroke});
const O=(cx,cy,r)=>`M${cx-r} ${cy}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0-${2*r} 0`,DK='#140d09';
const HATS=[[],[L('M26 34h48l-6-18H32Z','#f4f4f4')],[L('M24 34l8-20h36l8 20Z','#f5cf2f')],
 [L('M24 34h52V24q-26-16-52 0Z','#1d3557'),L(O(50,22,6),'#f5cf2f',3)],
 [L('M20 50C16 8 84 8 80 50'),L(O(20,50,8),'#d7352a'),L(O(80,50,8),'#d7352a')],
 [L('M50-6L28 34h44Z','#e3609f'),L(O(50,-6,6),'#fff',4)],
 [L('M28 34V20q-10-6 0-14q8-10 22-4q14-6 22 4q10 8 0 14V34Z','#fff')],
 [L('M26 34l-2-22l14 12l12-18l12 18l14-12l-2 22Z','#f5cf2f')],
 [L('M34 34a16 12 0 1 0 32 0Z','#f5cf2f'),L(O(63,22,9),'#f5cf2f'),L('M70 22l9 3-9 3Z','#f08a24',3)]];
const FACES=[
 [L(O(39,66,8),'#fff'),L(O(61,66,8),'#fff'),L(O(41,67,3.5),DK,0),L(O(63,67,3.5),DK,0),L('M40 86q10 9 20 0',undefined,4)],
 [L('M31 66h16',undefined,5),L('M53 66h16',undefined,5),L(O(50,89,6),'#c0504d',4)],
 [L('M26 58h48v14H26Z',DK),L('M32 62h8',undefined,3,'#fff'),L('M40 86q10 9 20 0',undefined,4)],
 [L(O(39,66,10),'#fff'),L(O(61,66,10),'#fff'),L(O(39,66,2.5),DK,0),L(O(61,66,2.5),DK,0),L(O(50,89,6),DK,3)],
 [L(O(38,66,7),'#fff'),L(O(62,66,7),'#fff'),L(O(40,67,3),DK,0),L(O(60,67,3),DK,0),L('M26 52L46 58',undefined,5),L('M74 52L54 58',undefined,5),L('M40 91q10-7 20 0',undefined,4)],
 [L(O(39,66,10),'#fff'),L(O(63,67,6),'#fff'),L(O(41,67,4),DK,0),L(O(64,68,2.5),DK,0),L('M38 85q12 12 24 0',undefined,4),L('M48 91a5 7 0 0 0 10 0Z','#e3609f',3)]];
const OUTFITS=[[],[L('M24 104H76','none',6,'#f4f4f4'),L('M23 114H77','none',6,'#f4f4f4')],
 [L('M50 102l-13-8v16Z','#d7352a',4),L('M50 102l13-8v16Z','#d7352a',4)],
 [L('M33 100V124M67 100V124','none',6,'#2f5f9e'),L('M40 110h20v14H40Z','#2f5f9e',4)],
 [L('M24 100q26 12 52 0v10q-26 12-52 0Z','#d7352a'),L('M60 108l6 16h-10Z','#d7352a')],
 [L('M24 100h52L79 124H21Z','#f08a24'),L('M50 100V124','none',5,'#f4f4f4')],
 [L('M36 100L50 124L64 100Z','#f4f4f4',4),L('M50 104l-9-5v10Z M50 104l9-5v10Z',DK,2)]];
const LOOKS={hat:HATS,face:FACES,outfit:OUTFITS};
const mod=(v,n,d)=>{v=Number.isFinite(+v)&&v!=null?Math.floor(+v):d;return((v%n)+n)%n};
const lookOf=(l,i=0)=>({hat:mod(l?.hat,HATS.length,i),face:mod(l?.face,FACES.length,i),outfit:mod(l?.outfit,OUTFITS.length,i)});
const randomLook=()=>({hat:Math.random()*HATS.length|0,face:Math.random()*FACES.length|0,outfit:Math.random()*OUTFITS.length|0});
const BODY='M22 124C12 22 88 22 78 124Z';
const svgLayers=ls=>ls.map(l=>`<path d="${l.d}" fill="${l.fill}" stroke="${l.w?(l.stroke||DK):'none'}" stroke-width="${l.w}" stroke-linejoin="round" stroke-linecap="round"/>`).join('');
function bean(color,look){
  look=lookOf(look);
  return `<svg class="bean" viewBox="0 0 100 126"><path d="${BODY}" fill="${color}" stroke="${DK}" stroke-width="5" stroke-linejoin="round"/>${svgLayers(OUTFITS[look.outfit])}${svgLayers(FACES[look.face])}<g transform="translate(0 12)">${svgLayers(HATS[look.hat])}</g></svg>`;
}
function paintBean(g,color,look,panic){ // same drawing on canvas; panic swaps in the shocked face
  const draw=ls=>ls.forEach(l=>{const p=new Path2D(l.d);if(l.fill!=='none'){g.fillStyle=l.fill;g.fill(p)}if(l.w){g.lineWidth=l.w;g.strokeStyle=l.stroke||DK;g.lineJoin=g.lineCap='round';g.stroke(p)}});
  const b=new Path2D(BODY);g.fillStyle=color;g.fill(b);g.lineWidth=5;g.strokeStyle=DK;g.lineJoin='round';g.stroke(b);
  draw(OUTFITS[look.outfit]);draw(FACES[panic?3:look.face]);g.save();g.translate(0,12);draw(HATS[look.hat]);g.restore();
}
