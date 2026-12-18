const saved=JSON.parse(sessionStorage.getItem('bd-host')||'null');
const code=saved?.code||Array.from({length:4},()=>'ABCDEFGHJKLMNPQRSTUVWXYZ'[Math.random()*24|0]).join('');
const seats=saved?.seats||[]; // {token,name,color,bot,conn}
let status='connecting',G=null,mutiny=false,loopId;
const online=s=>s.bot||!!s.conn;
const BOTS=['Kelp','Barnacle','Squid','Bubbles','Anchovy','Pearl','Soggy','Moby','Krill','Nemo'];
const save=()=>sessionStorage.setItem('bd-host',JSON.stringify({code,seats:seats.map(({conn,...s})=>s)}));
// Each phone gets only its own view
function sync(){save();const crew=seats.map(({name,color,look},i)=>({name,color,look:lookOf(look,i)}));
  seats.forEach((s,i)=>s.conn?.send(G?Game.view(G,s):{t:'state',phase:'lobby',seat:i+1,name:s.name,color:s.color,look:lookOf(s.look,i),crew}));render()}
const freeColor=want=>seats.some(s=>s.color===want)?COLORS.findIndex((_,i)=>!seats.some(s=>s.color===i)):want;
function remove(s){if(G?.vote)return;s.conn?.send({t:'kicked'});if(G)Game.leave(G,s.token);seats.splice(seats.indexOf(s),1);sync()}
function addBot(){
  if(seats.length>=10)return;
  const s={token:'bot-'+Math.random().toString(36).slice(2),name:BOTS.find(n=>!seats.some(p=>p.name===n))||'Bot',color:freeColor(Math.random()*10|0),look:randomLook(),bot:true};
  seats.push(s);if(G)Game.join(G,s);sync();
}
function delBot(){const b=seats.findLast(s=>s.bot);if(b)remove(b)}

Net.host(code,{
  onStatus:k=>{status=k;render()},
  onDrop:c=>{const s=seats.find(s=>s.conn===c);if(s){if(G?.roles.get(s.token)?.includes('helm'))G.turn=0;s.conn=null;sync()}},
  onMessage(c,m){
    let s=seats.find(s=>s.conn===c);
    if(m.t==='join'){
      const token=String(m.token);s=seats.find(s=>s.token===token);
      if(!s){
        if(seats.length>=10)return c.send({t:'full'});
        s={token,name:String(m.name).slice(0,12),color:freeColor(Number(m.color)%10||0),look:lookOf(m.look,seats.length)};seats.push(s);if(G)Game.join(G,s);
      }
      s.conn=c;sync();
    }else if(!s)return;
    else if(m.t==='wave'){const n=document.querySelectorAll('.bunk')[seats.indexOf(s)];if(n){n.classList.remove('wave');void n.offsetWidth;n.classList.add('wave')}}
    else if(m.t==='in'){if(G)Game.input(G,s.token,m.k,m.v)}
    else if(m.t==='leave')remove(s);
  }
});

function loop(){
  clearInterval(loopId);let last=performance.now();
  loopId=setInterval(()=>{
    if(!G)return clearInterval(loopId);
    const now=performance.now();Game.tick(G,seats,Math.min(.2,(now-last)/1000));last=now;
    seats.forEach(s=>s.conn?.send(Game.view(G,s)));drawSub();
  },100);
}
const langBtn=()=>el('button',{textContent:lang==='en'?'Español':'English',onclick(){toggleLang();render()}});
const app=()=>document.getElementById('app');
const botBtns=()=>[el('button',{textContent:T('delBot'),disabled:!seats.some(s=>s.bot),onclick:delBot}),el('button',{textContent:T('addBot'),disabled:seats.length>=10,onclick:addBot})];

function render(){
  if(G){
    app().replaceChildren(el('canvas',{id:'sea',width:1000,height:560}),el('div',{className:'row'},themeButton(render),langBtn(),...botBtns(),el('button',{textContent:T('lobby'),onclick(){G=null;sync()}})));
    return drawSub();
  }
  const url=new URL('play.html?room='+code,location.href).href;
  const qr=qrcode(0,'M');qr.addData(url);qr.make();
  const ticket=el('section',{className:'ticket'},el('small',{textContent:T('scan')}),el('div',{className:'qr',innerHTML:qr.createSvgTag({scalable:true})}),el('div',{className:'code mark',textContent:code}),el('small',{textContent:T('howto')}));
  const bunks=el('section',{className:'bunks'});
  for(let i=0;i<10;i++){
    const s=seats[i];
    if(!s){bunks.append(el('div',{className:'bunk empty'},el('b',{textContent:T('empty')})));continue}
    bunks.append(el('div',{className:'bunk'+(online(s)?'':' off')},el('span',{innerHTML:bean(COLORS[s.color],lookOf(s.look,i))}),el('b',{textContent:s.name}),el('button',{className:'x',textContent:'×',onclick:()=>remove(s)})));
  }
  const canMutiny=seats.length>=4;
  const seg=el('div',{className:'seg'},el('button',{className:!mutiny||!canMutiny?'on':'',textContent:T('crewMode'),onclick(){mutiny=false;render()}}),el('button',{className:mutiny&&canMutiny?'on':'',disabled:!canMutiny,textContent:T('mutinyMode'),title:T('mutinyNeed'),onclick(){mutiny=true;render()}}));
  const bar=el('div',{className:'bar'},seg,...botBtns(),el('span',{style:'flex:1'}),el('button',{className:'dive',textContent:T('start'),disabled:seats.length<2,onclick(){G=Game.start(seats,mutiny);sync();loop()}}));
  const top=el('header',{className:'top'},el('div',{className:'logo'},el('span',{innerHTML:bean('#f5cf2f',{hat:3,face:0,outfit:1})}),el('div',{},el('h1',{textContent:T('title')}),el('div',{className:'tag',textContent:T('tagline')}))),
    el('div',{className:'row'},el('span',{className:'chip',textContent:`${T(status)} · ${T('crew')} ${seats.length}/10`}),themeButton(render),langBtn()));
  app().replaceChildren(top,el('div',{className:'main'},ticket,bunks),bar);
}
if(!document.querySelector('.bub'))for(let i=0;i<9;i++){const b=el('i',{className:'bub'});b.style.cssText=`left:${i*11+Math.random()*8}%;width:${16+i%4*12}px;height:${16+i%4*12}px;animation-duration:${11+i*2}s;animation-delay:-${i*3}s`;document.body.append(b)}
render();
addEventListener('beforeunload',e=>{if(G&&!G.over)e.preventDefault()}); // don't lose a match by accident
