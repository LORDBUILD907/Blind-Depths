// Phone panels, one per role. Built once, then updated, so held buttons survive.
const Views=(()=>{
let audio;function beep(f,at){audio??=new AudioContext();audio.resume();const o=audio.createOscillator(),v=audio.createGain(),t=audio.currentTime+at;o.frequency.value=f;v.gain.setValueAtTime(.4,t);v.gain.exponentialRampToValueAtTime(.001,t+.2);o.connect(v).connect(audio.destination);o.start(t);o.stop(t+.2)}
let built='',state,send,sweepAt=0,lastSweep;
function panel(role){
  const box=el('section',{className:'box panel'},el('h2',{},icon(role),T(role)),el('small',{textContent:T(role+'Tip')}));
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
    const sub=(x,y)=>{g.fillStyle='#fff';g.beginPath();g.moveTo(x,y-15);g.lineTo(x+10,y+9);g.lineTo(x-10,y+9);g.fill()};
    if(role==='captain'){
      const b=btn('',()=>send('silence'));box.append(b);
      update=()=>{
        b.disabled=state.wait>0;b.textContent=T('silence')+(state.wait?` (${state.wait})`:'');
        g.clearRect(0,0,400,400);g.save();g.translate(200,390);g.scale(1.1,1.1);
        g.beginPath();g.moveTo(0,0);g.arc(0,0,state.sight,-Math.PI/2-.61,-Math.PI/2+.61);g.closePath();g.fillStyle='#5fb3b3';g.fill();g.clip();
        for(const o of state.seen){dot(o.x,o.y,o.r,o.w===2?'#4c9a3c':o.w?'#7b4a24':'#1c1410');if(o.w===1){g.strokeStyle='#f3dfba';g.lineWidth=4;g.strokeRect(o.x-18,o.y-6,36,12)}}
        g.restore();g.strokeStyle='#b8862f';g.lineWidth=18;g.strokeRect(9,9,382,382);g.fillStyle='#e6c475';for(const[x,y]of[[10,10],[390,10],[10,390],[390,390]]){g.beginPath();g.arc(x,y,7,0,7);g.fill()}sub(200,390);if(!state.seen.length&&state.event!=='fog'){g.fillStyle='#888';g.font='bold 26px sans-serif';g.textAlign='center';g.fillText(T('clear'),200,60)}
      };
    }else{
      const draw=()=>{
        if(!c.isConnected)return;requestAnimationFrame(draw);
        g.clearRect(0,0,400,400);dot(200,200,198,'#0c2a18');
        g.strokeStyle='#6f64';g.lineWidth=2;for(const r of[65,130,196]){g.beginPath();g.arc(200,200,r,0,7);g.stroke()}g.strokeStyle='#6f6';g.lineWidth=4;const a=(performance.now()-sweepAt)/3000*6.283-1.571;
        g.beginPath();g.moveTo(200,200);g.lineTo(200+198*Math.cos(a),200+198*Math.sin(a));g.stroke();
        for(const p of state.blips){const x=200+p.x*.6,y=200+p.y*.6;
          if(p.k==='m'){dot(x,y,8,'#f5cf2f')}else if(p.k==='t'){dot(x,y,5,'#fff')}else{g.fillStyle='#ff5040';g.fillRect(x-9,y-9,18,18)}}
        sub(200,200);g.fillStyle='#cfc';g.font='bold 24px sans-serif';g.textAlign='center';
        [[12,200,26],[3,382,208],[6,200,392],[9,18,208]].forEach(([n,x,y])=>g.fillText(n,x,y));
      };
      requestAnimationFrame(draw);
    }
  }
  const canvas=(w,h)=>{const c=el('canvas',{width:w,height:h,className:'dim'});box.append(c);return[c,c.getContext('2d')]};
  if(role==='depth'){
    const [,g]=canvas(400,400);
    box.append(el('div',{className:'pad'},btn(T('blow')+' ▲',()=>send('ballast',-1),()=>send('ballast',0)),btn(T('fill')+' ▼',()=>send('ballast',1),()=>send('ballast',0))));
    update=()=>{const y=d=>20+d*3.6;g.fillStyle='#2f8fd0';g.fillRect(0,0,400,400);g.fillStyle='#1c1410';g.fillRect(0,y(state.bed),400,400);
      g.fillStyle='#f5cf2f';g.fillRect(150,y(state.depth)-12,100,24);g.fillStyle='#fff';g.font='bold 32px sans-serif';g.fillText(state.depth+' m',265,y(state.depth)+10)};
  }
  if(role==='torpedo'){
    const [c,g]=canvas(400,400),b=btn('',()=>send('fire'));box.append(b);
    c.onpointerdown=e=>{const r=c.getBoundingClientRect();send('aim',Math.atan2(e.clientX-r.left-r.width/2,r.top+r.height/2-e.clientY))};
    update=()=>{g.clearRect(0,0,400,400);g.fillStyle='#f3dfba';g.beginPath();g.arc(200,200,195,0,7);g.fill();
      g.fillStyle='#1c1410';g.font='bold 30px sans-serif';g.textAlign='center';
      for(let i=1;i<=12;i++)g.fillText(i,200+165*Math.sin(i*Math.PI/6),210-165*Math.cos(i*Math.PI/6));
      g.lineWidth=14;g.beginPath();g.moveTo(200,200);g.lineTo(200+130*Math.sin(state.aim),200-130*Math.cos(state.aim));g.stroke();
      b.disabled=state.wait>0;b.textContent=T('fire')+(state.wait?` (${state.wait})`:'')};
  }
  if(role==='repair'){
    const area=el('div',{className:'fix'});box.append(area);let active=false,game=0;
    const done=()=>{send('fix');active=false};
    const play=()=>{active=true;
      if(game++%2===0){let next=1; // tap the nails in order
        area.replaceChildren(...[1,2,3,4,5,6].sort(()=>Math.random()-.5).map(n=>el('button',{textContent:n,onpointerdown(){if(n===next){this.disabled=true;if(next++===6)done()}}})));
      }else{ // stop the needle in the middle
        const bar=el('progress',{max:100}),t0=performance.now();let v=0;
        const run=()=>{if(!bar.isConnected)return;v=50+50*Math.sin((performance.now()-t0)/250);bar.value=v;requestAnimationFrame(run)};
        area.replaceChildren(el('p',{textContent:T('middle')}),bar,btn(T('patch'),()=>{if(v>35&&v<65)done()}));requestAnimationFrame(run);
      }
    };
    const count=el('p');box.append(count);
    update=()=>{count.textContent=`${T('leaks')}: ${state.leaks}`;if(!state.leaks){active=false;area.replaceChildren(el('p',{textContent:T('noLeaks')}))}else if(!active)play()};
  }
  if(role==='electric'){
    const label=el('p'),s=el('input',{type:'range',min:0,max:100,value:state.power,oninput(){send('power',+this.value)}});box.append(label,s);
    update=()=>label.textContent=`${T('periscope')} ${state.power}% · ${T('radar')} ${100-state.power}%`;
  }
  if(role==='navigator'){
    const [,g]=canvas(200,600);
    update=()=>{g.fillStyle='#e8cf9a';g.fillRect(0,0,200,600);g.fillStyle='#5a3a1c';g.font='bold 30px serif';g.textAlign='center';
      g.fillText('✖',100,25);g.fillText('⚓',100,590);
      for(const w of state.map.walls){const y=w.y/6,x=w.gap/3;g.fillRect(0,y,x-27,7);g.fillRect(x+27,y,200,7)}
      for(const c of state.map.currents)g.fillText(c.dir>0?'≋→':'←≋',100,c.y/6)};
  }
  if(role==='sonar'){
    const list=el('div',{className:'fix'});box.append(list);let seen;
    update=()=>{if(seen===state.sweep)return;seen=state.sweep;list.replaceChildren(...state.contacts.map(k=>el('button',{textContent:T('clock')+' '+k.c,onpointerdown(){beep(320,0);beep(k.fake?520:320,.22)}})))};
  }
  return{box,update};
}
let panels=[],bar;
function show(m,link){
  state=m;send=(k,v)=>link.send({t:'in',k,v});
  if(m.sweep!==lastSweep){lastSweep=m.sweep;sweepAt=performance.now()}
  const key=lang+m.roles+m.over+m.hand+Party.key(m);
  if(key!==built){
    built=key;send('turn',0);send('ballast',0); // a rebuilt screen can't stay held
    const special=Party.screen(m,send);
    panels=special||m.over||m.hand?[]:m.roles.map(panel);bar=special?null:Party.bar(m,send);
    const msg=m.over?`${T(m.over)} ${T('score')}: ${m.score}`:m.hand?`${T('next')}: ${m.roles.map(T).join(' + ')||'—'} (${m.hand})`:m.roles.length?'':T('watch');
    document.getElementById('app').replaceChildren(...(special?[special]:[...panels.map(p=>p.box),...bar.nodes]),...(msg&&!special?[el('div',{className:'box center',textContent:msg})]:[]));
  }
  document.body.classList.toggle('quiet',m.silent);
  panels.forEach(p=>p.update());bar?.update(m);
}
document.addEventListener('pointerdown',()=>{if(built&&(state?.silent||state?.event==='kraken'))send('tap')},true);
return{show,reset(){built='';document.body.classList.remove('quiet')}};
})();
