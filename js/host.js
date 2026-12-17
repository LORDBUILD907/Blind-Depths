const debug=new URLSearchParams(location.search).has('debug');
const saved=JSON.parse(sessionStorage.getItem('bd-host')||'null');
const code=saved?.code||Array.from({length:4},()=>'ABCDEFGHJKLMNPQRSTUVWXYZ'[Math.random()*24|0]).join('');
const seats=saved?.seats||[]; // {token,name,color,bot,conn}
let status='connecting',G=null;
const online=s=>s.bot||!!s.conn;
const save=()=>sessionStorage.setItem('bd-host',JSON.stringify({code,seats:seats.map(({conn,...s})=>s)}));
// Each phone gets only its own view
function sync(){save();seats.forEach((s,i)=>s.conn?.send(G?Game.view(G,s):{t:'state',phase:'lobby',seat:i+1,name:s.name,color:s.color}));render()}
function loop(){
  let last=performance.now();
  const id=setInterval(()=>{
    if(!G)return clearInterval(id);
    const now=performance.now();Game.tick(G,seats,Math.min(.2,(now-last)/1000));last=now;
    seats.forEach(s=>s.conn?.send(Game.view(G,s)));drawSub();
    if(G.over)clearInterval(id);
  },100);
}
function drawSub(){
  const c=document.getElementById('sea'),g=c.getContext('2d'),red=G.t-G.hit<2||G.water>70;
  const text=(s,x,y,size,col='#1c1410')=>{g.fillStyle=col;g.font=size+'px "Permanent Marker",cursive';g.textAlign='center';g.fillText(s,x,y)};
  const hull=()=>{g.beginPath();g.roundRect(30,90,940,440,200)};
  g.clearRect(0,0,1000,560);hull();g.fillStyle='#c89b62';g.fill();
  g.save();g.clip();g.fillStyle='#2f8fd0bb';g.fillRect(0,530-G.water*4.4,1000,600);g.restore();
  hull();g.lineWidth=14;g.strokeStyle='#1c1410';g.stroke();
  G.leaks.forEach((_,i)=>text('💦',180+i*130%660,170+i%2*60,60));
  seats.forEach((s,i)=>{const x=150+(i%5)*175,y=300+(i/5|0)*130;g.beginPath();g.arc(x,y,34,0,7);g.fillStyle=COLORS[s.color];g.fill();g.lineWidth=6;g.stroke();
    text(s.name,x,y+62,24);text((G.roles.get(s.token)||[]).map(T).join(' + '),x,y-46,20)});
  g.beginPath();g.arc(500,60,32,0,7);g.fillStyle=red&&(G.t*4|0)%2?'#ff2010':'#6b1b16';g.fill();g.stroke();
  const left=Math.max(0,Math.ceil(G.time-G.t));
  text(`${left/60|0}:${String(left%60).padStart(2,'0')}`,120,70,56,'#f3dfba');
  text(`${T('water')} ${G.water|0}%`,850,70,44,'#f3dfba');
  if(G.t<G.silent)text(T('quiet'),500,210,54,'#d7352a');
  if(G.over)text(T(G.over),500,230,80,'#d7352a');
}
const freeColor=want=>seats.some(s=>s.color===want)?COLORS.findIndex((_,i)=>!seats.some(s=>s.color===i)):want;
function remove(s){s.conn?.send({t:'kicked'});seats.splice(seats.indexOf(s),1);sync()}

Net.host(code,{
  onStatus:k=>{status=k;render()},
  onDrop:c=>{const s=seats.find(s=>s.conn===c);if(s){if(G?.roles.get(s.token)?.includes('helm'))G.turn=0;s.conn=null;sync()}},
  onMessage(c,m){
    let s=seats.find(s=>s.conn===c);
    if(m.t==='join'){
      const token=String(m.token);s=seats.find(s=>s.token===token);
      if(!s){
        if(seats.length>=10)return c.send({t:'full'});
        s={token,name:String(m.name).slice(0,12),color:freeColor(Number(m.color)%10||0)};seats.push(s);
      }
      s.conn=c;sync();
    }else if(!s)return;
    else if(m.t==='wave'){const n=document.querySelectorAll('.seat')[seats.indexOf(s)];if(n){n.classList.remove('wave');void n.offsetWidth;n.classList.add('wave')}}
    else if(m.t==='in'){if(G)Game.input(G,s.token,m.k,m.v)}
    else if(m.t==='leave')remove(s);
  }
});

function render(){
  if(G){
    const bar=el('div',{className:'row'},el('button',{textContent:T('lobby'),onclick(){G=null;sync()}}),el('button',{textContent:lang==='en'?'Español':'English',onclick(){toggleLang();render()}}));
    if(debug)bar.append(el('button',{textContent:T('turnRoles'),onclick(){const r=G.order.map(t=>G.roles.get(t));r.push(r.shift());G.order.forEach((t,i)=>G.roles.set(t,r[i]));G.turn=0}}));
    document.getElementById('app').replaceChildren(el('canvas',{id:'sea',width:1000,height:560}),bar);
    return drawSub();
  }
  const url=new URL('play.html?room='+code,location.href).href;
  const qr=qrcode(0,'M');qr.addData(url);qr.make();
  const join=el('section',{className:'box join'},el('p',{textContent:T('scan')}),el('div',{innerHTML:qr.createSvgTag({scalable:true})}),el('div',{className:'code mark',textContent:code}));
  const crew=el('section',{className:'box crew'});
  for(let i=0;i<10;i++){
    const s=seats[i];
    if(!s){crew.append(el('div',{className:'seat off'},el('span',{textContent:T('empty')})));continue}
    const dot=el('i',{className:'dot'});dot.style.background=COLORS[s.color];
    crew.append(el('div',{className:'seat'+(online(s)?'':' off')},dot,el('span',{textContent:s.name+(online(s)?'':` (${T('offline')})`)}),el('button',{textContent:'×',onclick:()=>remove(s)})));
  }
  const bar=el('div',{className:'row'},el('button',{textContent:T('start'),disabled:seats.length<2,onclick(){G=Game.start(seats);sync();loop()}}),el('span',{className:'box',textContent:`${T(status)}. ${T('crew')}: ${seats.length}/10`}));
  if(debug)bar.append(
    el('button',{textContent:T('addBot'),onclick(){if(seats.length<10){const n=Math.random().toString(36).slice(2,6);seats.push({token:'bot-'+n,name:'Bot '+n,color:freeColor(0),bot:true});sync()}}}),
    el('button',{textContent:T('delBot'),onclick(){const b=seats.findLast(s=>s.bot);if(b)remove(b)}}));
  const head=el('header',{className:'row box'},el('h1',{textContent:T('title')}),el('button',{textContent:lang==='en'?'Español':'English',onclick(){toggleLang();render()}}));
  document.getElementById('app').replaceChildren(head,el('div',{className:'cols'},join,crew),bar);
}
render();
