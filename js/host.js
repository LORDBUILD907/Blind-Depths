const debug=new URLSearchParams(location.search).has('debug');
const saved=JSON.parse(sessionStorage.getItem('bd-host')||'null');
const code=saved?.code||Array.from({length:4},()=>'ABCDEFGHJKLMNPQRSTUVWXYZ'[Math.random()*24|0]).join('');
const seats=saved?.seats||[]; // {token,name,color,bot,conn}
let status='connecting';
const online=s=>s.bot||!!s.conn;
const save=()=>sessionStorage.setItem('bd-host',JSON.stringify({code,seats:seats.map(({conn,...s})=>s)}));
// Each phone gets only its own view
function sync(){save();seats.forEach((s,i)=>s.conn?.send({t:'state',phase:'lobby',seat:i+1,name:s.name,color:s.color}));render()}
const freeColor=want=>seats.some(s=>s.color===want)?COLORS.findIndex((_,i)=>!seats.some(s=>s.color===i)):want;
function remove(s){s.conn?.send({t:'kicked'});seats.splice(seats.indexOf(s),1);sync()}

Net.host(code,{
  onStatus:k=>{status=k;render()},
  onDrop:c=>{const s=seats.find(s=>s.conn===c);if(s){s.conn=null;sync()}},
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
    else if(m.t==='wave'){const n=document.querySelectorAll('.seat')[seats.indexOf(s)];n.classList.remove('wave');void n.offsetWidth;n.classList.add('wave')}
    else if(m.t==='leave')remove(s);
  }
});

function render(){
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
  const bar=el('div',{className:'row'},el('button',{textContent:T('start'),disabled:true}),el('span',{className:'box',textContent:`${T(status)}. ${T('crew')}: ${seats.length}/10`}));
  if(debug)bar.append(
    el('button',{textContent:T('addBot'),onclick(){if(seats.length<10){const n=Math.random().toString(36).slice(2,6);seats.push({token:'bot-'+n,name:'Bot '+n,color:freeColor(0),bot:true});sync()}}}),
    el('button',{textContent:T('delBot'),onclick(){const b=seats.findLast(s=>s.bot);if(b)remove(b)}}));
  const head=el('header',{className:'row box'},el('h1',{textContent:T('title')}),el('button',{textContent:lang==='en'?'Español':'English',onclick(){toggleLang();render()}}));
  document.getElementById('app').replaceChildren(head,el('div',{className:'cols'},join,crew),bar);
}
render();
