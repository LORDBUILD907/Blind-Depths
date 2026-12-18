const q=new URLSearchParams(location.search);
const key=k=>'bd-'+k+(q.get('p')||''); // ?p=2 lets one browser act as another player
const token=localStorage.getItem(key('token'))||Math.random().toString(36).slice(2)+Date.now();
localStorage.setItem(key('token'),token);
const urlRoom=(q.get('room')||'').toUpperCase(),stored=localStorage.getItem(key('room'))||'';
let room=urlRoom||stored,name=localStorage.getItem(key('name'))||'',color=+localStorage.getItem(key('color'))||0,look=lookOf(JSON.parse(localStorage.getItem(key('look'))||'null')||randomLook()),link,me,status='',notice='';

function board(){
  ['room','name','color'].forEach(k=>localStorage.setItem(key(k),{room,name,color}[k]));localStorage.setItem(key('look'),JSON.stringify(look));
  notice='';status='connecting';
  link=Net.join(room,{
    hello:()=>({t:'join',token,name,color,look}),
    onStatus:k=>{status=k;render()},
    onMessage(m){if(m.t==='state'){me=m;color=m.color}else quit(m.t==='full'?'full':'');render()}
  });
  render();
}
function quit(why){link?.stop();link=me=null;localStorage.removeItem(key('room'));notice=why}
const hero=(c,l,cls='hero')=>el('div',{className:cls,innerHTML:bean(COLORS[c],l)});

function render(){
  if(link&&me?.phase==='game'&&status==='online')return Views.show(me,link);
  Views.reset();
  const top=el('div',{className:'row'},el('h2',{className:'box',textContent:T('title')}),el('span',{className:'row'},themeButton(render),el('button',{textContent:lang==='en'?'ES':'EN',onclick(){toggleLang();render()}})));
  const app=document.getElementById('app');
  if(!link){
    const n=el('input',{placeholder:T('name'),value:name,maxLength:12,oninput(){name=this.value;}});
    const r=urlRoom?el('div',{className:'chip center'},`${T('room')} ${urlRoom}`):el('input',{placeholder:T('code'),value:room,maxLength:4,oninput(){room=this.value.toUpperCase()}});
    const pick=(label,k)=>el('div',{className:'pick'},el('small',{textContent:T(label)}),el('div',{className:'row'},...[-1,1].map(d=>el('button',{textContent:d<0?'◀':'▶',onclick(){const n=LOOKS[k].length;look[k]=(look[k]+d+n)%n;render()}}))));
    const picks=el('div',{className:'picks'},pick('hat','hat'),pick('face','face'),pick('clothes','outfit'),el('div',{className:'pick'},el('small',{textContent:T('random')}),el('button',{textContent:'↻',onclick(){look=randomLook();render()}})));
    const cs=el('div',{className:'colors'},...COLORS.map((c,i)=>{const b=el('button',{className:i===color?'sel':'',ariaLabel:'color '+(i+1),onclick(){color=i;render()}});b.style.background=c;return b}));
    app.replaceChildren(top,hero(color,look),n,r,picks,cs,el('button',{className:'dive',textContent:T('join'),onclick(){name=name.trim();room=room.trim();if(!name||room.length!==4){notice='missing';return render()}board()}}),el('p',{className:'center',textContent:notice?T(notice):''}));
    return;
  }
  const on=me&&status==='online';
  const crew=el('div',{className:'crewgrid'},...(me?.crew||[]).map((p,i)=>el('div',{className:'mini'},hero(p.color,p.look,'m'),el('span',{textContent:p.name}))));
  app.replaceChildren(top,hero(me?me.color:color,me?.look||look,'hero tall'),
    el('div',{className:'center'},el('h2',{textContent:me?me.name:name}),el('div',{className:'chip '+(on?'ok':''),textContent:on?T('waiting'):T(status)})),
    crew,
    el('button',{className:'big mark',textContent:T('wave'),disabled:!on,onclick(){link.send({t:'wave'});navigator.vibrate?.(40)}}),
    el('button',{textContent:T('leave'),onclick(){link.send({t:'leave'});setTimeout(()=>{if(link){quit('');render()}},300)}}));
}
if(room&&name&&(!urlRoom||urlRoom===stored))board();else render();
