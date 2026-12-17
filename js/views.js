// Phone panels, one per role. Built once, then updated, so held buttons survive.
const Views=(()=>{
let built='',state,send,sweepAt=0,lastSweep;
function panel(role){
  const box=el('section',{className:'box panel'},el('h2',{textContent:T(role)}),el('small',{textContent:T(role+'Tip')}));
  let update=()=>{};
  const btn=(text,down,up)=>{const b=el('button',{textContent:text,onpointerdown(e){b.setPointerCapture(e.pointerId);down()}});if(up)b.onpointerup=b.onpointercancel=b.onlostpointercapture=up;return b};
  if(role==='helm')box.append(el('div',{className:'pad'},btn('◀',()=>send('turn',-1),()=>send('turn',0)),btn('▶',()=>send('turn',1),()=>send('turn',0))));
  if(role==='engine'){
    const bs=[0,1,2,3].map(v=>btn(T('speeds')[v],()=>send('speed',v)));
    box.append(el('div',{className:'pad'},...bs));
    update=()=>bs.forEach((b,i)=>b.className=i===state.speed?'on':'');
  }
  if(role==='captain'||role==='radar'){
    const c=el('canvas',{width:400,height:400});box.append(c);
    const g=c.getContext('2d'),dot=(x,y,r,f)=>{g.fillStyle=f;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
    const sub=(x,y)=>dot(x,y,9,'#f5cf2f');
    if(role==='captain'){
      const b=btn('',()=>send('silence'));box.append(b);
      update=()=>{
        b.disabled=state.wait>0;b.textContent=T('silence')+(state.wait?` (${state.wait})`:'');
        g.clearRect(0,0,400,400);g.save();g.translate(200,380);g.scale(1.5,1.5);
        g.beginPath();g.moveTo(0,0);g.arc(0,0,230,-Math.PI/2-.61,-Math.PI/2+.61);g.closePath();g.fillStyle='#5fb3b3';g.fill();g.clip();
        for(const o of state.seen){dot(o.x,o.y,o.r,o.w===2?'#4c9a3c':o.w?'#7b4a24':'#1c1410');if(o.w===1){g.strokeStyle='#f3dfba';g.lineWidth=4;g.strokeRect(o.x-18,o.y-6,36,12)}}
        g.restore();sub(200,380);
      };
    }else{
      const draw=()=>{
        if(!c.isConnected)return;requestAnimationFrame(draw);
        g.clearRect(0,0,400,400);dot(200,200,198,'#0c2a18');
        g.strokeStyle='#6f6';g.lineWidth=3;const a=(performance.now()-sweepAt)/3000*6.283-1.571;
        g.beginPath();g.moveTo(200,200);g.lineTo(200+198*Math.cos(a),200+198*Math.sin(a));g.stroke();
        for(const p of state.blips){const x=200+p.x*.6,y=200+p.y*.6;
          if(p.k==='m'){dot(x,y,8,'#f5cf2f')}else{g.fillStyle='#ff5040';g.fillRect(x-9,y-9,18,18)}}
        sub(200,200);
      };
      requestAnimationFrame(draw);
    }
  }
  return{box,update};
}
let panels=[];
function show(m,link){
  state=m;send=(k,v)=>link.send({t:'in',k,v});
  if(m.sweep!==lastSweep){lastSweep=m.sweep;sweepAt=performance.now()}
  const key=lang+m.roles+m.over;
  if(key!==built){
    built=key;
    panels=m.over?[]:m.roles.map(panel);
    const msg=m.over?T(m.over):m.roles.length?'':T('watch');
    document.getElementById('app').replaceChildren(...panels.map(p=>p.box),...(msg?[el('div',{className:'box center',textContent:msg})]:[]));
  }
  document.body.classList.toggle('quiet',m.silent);
  panels.forEach(p=>p.update());
}
document.addEventListener('pointerdown',()=>{if(built&&state?.silent)send('tap')},true);
return{show,reset(){built='';document.body.classList.remove('quiet')}};
})();
