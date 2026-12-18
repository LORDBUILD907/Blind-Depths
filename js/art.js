// Shared screen: a hand-built cardboard submarine. Replaces drawSub.
drawSub=function(){
  const c=document.getElementById('sea');if(c.width!==2000){c.width=2000;c.height=1120}
  const g=c.getContext('2d'),now=performance.now()/1000,dark=theme==='dark';g.setTransform(2,0,0,2,0,0);
  const INK='#140d09',CARD=dark?'#8a6339':'#c89b62',FLUTE=dark?'#755230':'#b0854f',ROOM=dark?'#3b2a1a':'#e6c48e',NOTE=dark?'#d9c498':'#f7e8c6';
  const red=G.t-G.hit<2||G.water>70,ev=G.over?null:G.ev?.k;
  const j=i=>Math.sin(i*91.7)*3;
  const paint=(fill,w=6,col=INK)=>{if(fill){g.fillStyle=fill;g.fill()}if(w){g.lineWidth=w;g.strokeStyle=col;g.lineJoin=g.lineCap='round';g.stroke()}};
  const poly=(p,fill,w,col)=>{g.beginPath();p.forEach(([x,y],i)=>g[i?'lineTo':'moveTo'](x+j(i+x),y+j(i+y)));g.closePath();paint(fill,w,col)};
  const rect=(x,y,w,h,fill,lw)=>poly([[x,y],[x+w/2,y-2],[x+w,y],[x+w,y+h],[x+w/2,y+h+2],[x,y+h]],fill,lw);
  const circ=(x,y,r,fill,w)=>{g.beginPath();g.arc(x,y,r,0,7);paint(fill,w)};
  const line=(d,w,col)=>{g.lineWidth=w;g.strokeStyle=col;g.lineCap='round';g.stroke(new Path2D(d))};
  const text=(s,x,y,size,col=INK,max)=>{g.fillStyle=col;g.font=size+'px "Permanent Marker",cursive';g.textAlign='center';g.fillText(s,x,y,max)};
  const tape=(x,y,a)=>{g.save();g.translate(x,y);g.rotate(a);g.fillStyle='#efe3b5b0';g.fillRect(-32,-11,64,22);g.restore()};
  const fish=(x,y,s,col)=>{g.save();g.translate(x,y);g.scale(s,1);poly([[-14,0],[-27,-11],[-27,11]],col,3);g.beginPath();g.ellipse(0,0,18,11,0,0,7);paint(col,3);circ(8,-3,5,'#fff',2);circ(9+Math.sin(now*5),-3,2,INK,0);g.restore()};
  g.clearRect(0,0,1000,560);
  for(let i=0;i<22;i++)circ((i*173)%1000+Math.sin(now+i)*8,560-(now*(14+i%5*7)+i*97)%580,3+i%4*2,'#9fd8e022',2);
  g.save();if(G.t-G.hit<.6)g.translate(Math.sin(now*70)*9,Math.cos(now*55)*6);
  // tail, propeller, tower
  const spin=Math.cos(now*(1+G.speed*5));
  poly([[905,250],[975,190],[960,300],[975,420],[905,370]],FLUTE);
  for(const d of[-1,1]){g.beginPath();g.ellipse(968,310+d*38*spin,15,36*Math.abs(spin)+4,0,0,7);paint('#d7352a')}circ(968,310,13,'#8b8f94');
  rect(440,42,130,80,FLUTE);circ(475,80,15,'#9fd8e0');circ(530,80,15,'#9fd8e0');line('M545 45V20H590',20,INK);line('M545 45V20H586',10,'#8b8f94');
  const hull=new Path2D('M45 310C45 150 170 96 330 94L690 90C850 96 945 175 945 310C945 455 830 528 660 530L320 534C150 525 45 450 45 310Z');
  g.save();g.translate(8,10);g.fillStyle='#0007';g.fill(hull);g.restore();
  g.fillStyle=CARD;g.fill(hull);
  g.save();g.clip(hull);for(let x=20;x<1000;x+=17)line(`M${x} 80L${x-14} 550`,3,FLUTE);g.restore();
  g.lineWidth=11;g.strokeStyle=INK;g.stroke(hull);
  // cutaway room
  const room=new Path2D('M90 310C92 185 190 135 340 134L680 130C825 138 902 205 902 312C900 430 805 488 655 490L330 494C180 486 92 420 90 310Z');
  g.fillStyle=ROOM;g.fill(room);g.save();g.clip(room);
  line('M70 168H930',17,INK);line('M70 168H930',9,'#8b8f94');for(const x of[345,665]){line(`M${x} 130V500`,6,FLUTE);circ(x,168,15,'#d7352a',4);line(`M${x-14} 168H${x+14}M${x} 154V182`,4,INK)}
  [210,790].forEach((x,i)=>{circ(x,215,38,'#8b8f94');circ(x,215,28,'#10414f');fish(x+Math.sin(now*.8+i*3)*11,218,i?-.75:.75,i?'#f08a24':'#e3609f')});
  g.save();g.translate(505,203);g.rotate(-.04);rect(-105,-24,210,48,NOTE,4);text(T('sign'),0,7,21,INK,195);tape(-95,-24,-.7);tape(95,-24,.7);g.restore();
  G.leaks.slice(0,8).forEach((_,i)=>{const x=150+i*101,y=265+(i%2)*170;line(`M${x-24} ${y-12}l18 12l8-17l8 23l16-6`,6,INK);
    for(let k=0;k<7;k++){const p=(now*1.7+k/7)%1;circ(x+p*55+k*3,y+p*p*75,7-p*4,'#9fdcff',2)}});
  // crew (labels are drawn after the water so they stay readable)
  const labels=[],k=seats.length>5?.78:1;
  seats.forEach((s,i)=>{
    const roles=G.roles.get(s.token)||[],r=roles[0],x=180+(i%5)*160,y=(k<1?292:345)+(i/5|0)*135+Math.sin(now*(red?11:2.5)+i*2)*(red?4:2),col=COLORS[s.color];
    g.save();g.translate(x,y);g.scale(k,k);g.translate(-x,-y);
    for(const d of[-1,1])line(`M${x+d*24} ${y+10}Q${x+d*46} ${y+12} ${x+d*(red?44:36)} ${red?y-32+Math.sin(now*14+d)*6:y+34}`,9,INK);
    g.save();g.translate(x-45,y-66);g.scale(.9,.9);paintBean(g,col,lookOf(s.look,i),red);g.restore();
    if(r){circ(x,y+30,15,NOTE,3);g.save();g.translate(x-10,y+20);g.scale(.2,.2);g.lineWidth=10;g.strokeStyle=INK;g.stroke(new Path2D(ART[r]));g.restore()}
    g.restore();
    labels.push(()=>{g.save();g.translate(x,y+62*k);g.rotate(j(i)*.012);rect(-68,-15,136,31,NOTE,3);text(s.name,0,10,26,INK,126);g.restore();
      g.lineWidth=5;g.strokeStyle=INK;g.font='21px "Permanent Marker",cursive';g.textAlign='center';const t=roles.map(T).join(' + '),ry=y-68*k;g.strokeText(t,x,ry,152);text(t,x,ry,21,'#ffe9bd',152)});
  });
  // water and the duck
  const level=500-G.water*3.7;
  g.beginPath();g.moveTo(0,600);for(let x=0;x<=1000;x+=20)g.lineTo(x,level+Math.sin(x/38+now*3)*6);g.lineTo(1000,600);paint('#2a86c480',5,'#bfe9ff');
  const dx=500+Math.sin(now*.35)*330,dy=level+Math.sin(dx/38+now*3)*6-8;
  g.beginPath();g.ellipse(dx,dy,25,15,0,0,7);paint('#f5cf2f',4);circ(dx+16,dy-19,13,'#f5cf2f',4);poly([[dx+27,dy-21],[dx+43,dy-17],[dx+27,dy-13]],'#f08a24',3);circ(dx+20,dy-23,3,INK,0);
  labels.forEach(d=>d());g.restore();
  g.lineWidth=7;g.strokeStyle=INK;g.stroke(room);
  for(let x=130;x<900;x+=70)for(const y of[111,512])circ(x,y,6,'#8b8f94',3);
  tape(105,190,-.9);tape(880,440,-.8);tape(360,515,.1);
  g.restore();
  // events
  if(ev==='kraken')for(let i=0;i<4;i++){const s=i%2?1000:0,d=i%2?-1:1,y=130+i*105,w=Math.sin(now*4+i)*35,p=`M${s} ${y}C${s+d*80} ${y-90+w} ${s+d*120} ${y+80} ${s+d*170} ${y+w}`;line(p,42,INK);line(p,30,'#8e4a9e')}
  if(ev==='ink')for(let i=0;i<9;i++)circ((i*263)%960+20,(i*149)%480+50,20+i%4*13,'#090512d8',0);
  if(ev==='fog'){g.fillStyle='#dfe9ee55';g.fillRect(0,0,1000,560)}
  // alarm, clock, water tag
  if(red){g.save();g.translate(345,62);g.rotate(now*5);g.fillStyle='#ff302055';for(const d of[0,3.14]){g.beginPath();g.moveTo(0,0);g.arc(0,0,170,d-.25,d+.25);g.fill()}g.restore()}
  g.beginPath();g.arc(345,66,27,3.14,0);paint(red?'#ff3020':'#6b1b16');rect(312,66,66,15,'#8b8f94',5);
  const left=Math.max(0,Math.ceil(G.time-G.t));
  rect(25,18,215,72,NOTE);text(`${left/60|0}:${String(left%60).padStart(2,'0')}`,132,73,55);tape(35,20,-.6);
  rect(720,18,255,72,NOTE);text(`${T('water')} ${G.water|0}%`,847,68,39,G.water>70?'#b3170d':INK,230);tape(965,20,.6);
  const lines=[],name=t=>seats.find(s=>s.token===t)?.name;
  if(G.result)lines.push(T(G.result.win),`${T('wereSabo')}: ${G.result.sabo.join(', ')}`,`${T('votes')}: ${G.result.votes.join(', ')||'—'}`);
  else if(G.vote)lines.push(`${T('whoVote')} ${Math.ceil(G.vote.left)}`);
  else if(G.over){if(!G.mutiny)lines.push(T(G.over),`${T('score')}: ${G.score}`)}
  else{if(G.hand>0)lines.push(`${T('next')}… ${Math.ceil(G.hand)}`);if(G.t<G.silent)lines.push(T('quiet'));
    if(ev)lines.push(T(ev)+(ev==='mute'?` ${name(G.ev.who)}`:''));if(G.brig&&G.t<G.brig.end)lines.push(`${name(G.brig.token)}: ${T('brig')}`)}
  lines.forEach((l,i)=>{g.save();g.translate(500,128+i*78);g.rotate(i%2?.012:-.012);rect(-405,-34,810,68,NOTE);text(l,0,15,42,INK,780);tape(-400,-30,-.7);tape(400,-30,.7);g.restore()});
  const q=T('quips');text(q[(G.t/12|0)%q.length],500,555,21,'#cfe6ea',900);
};
