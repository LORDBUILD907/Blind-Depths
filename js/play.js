const q=new URLSearchParams(location.search);
const key=k=>'bd-'+k+(q.get('p')||''); // ?p=2 lets one browser act as another player
const token=localStorage.getItem(key('token'))||Math.random().toString(36).slice(2)+Date.now();
localStorage.setItem(key('token'),token);
let room=(q.get('room')||localStorage.getItem(key('room'))||'').toUpperCase();
let name=localStorage.getItem(key('name'))||'',color=0,link,me,status='',notice='';

function board(){
  localStorage.setItem(key('room'),room);localStorage.setItem(key('name'),name);
  notice='';status='connecting';
  link=Net.join(room,{
    hello:()=>({t:'join',token,name,color}),
    onStatus:k=>{status=k;render()},
    onMessage(m){
      if(m.t==='state'){me=m;color=m.color}
      else quit(m.t==='full'?'full':'');
      render();
    }
  });
  render();
}
function quit(why){link.stop();link=me=null;localStorage.removeItem(key('room'));notice=why}

function render(){
  if(link&&me?.phase==='game'&&status==='online')return Views.show(me,link);
  Views.reset();
  const app=document.getElementById('app');
  const top=el('div',{className:'row'},el('h2',{className:'box',textContent:T('title')}),el('button',{textContent:lang==='en'?'ES':'EN',onclick(){toggleLang();render()}}));
  if(!link){
    const n=el('input',{placeholder:T('name'),value:name,maxLength:12,oninput(){name=this.value}});
    const r=el('input',{placeholder:T('code'),value:room,maxLength:4,oninput(){room=this.value.toUpperCase()}});
    const cs=el('div',{className:'colors'},...COLORS.map((c,i)=>{const b=el('button',{className:i===color?'sel':'',ariaLabel:'color '+(i+1),onclick(){color=i;render()}});b.style.background=c;return b}));
    app.replaceChildren(top,n,r,cs,el('button',{textContent:T('join'),onclick(){name=name.trim();if(!name||room.length!==4){notice='missing';return render()}board()}}),el('p',{className:notice?'box':'',textContent:notice?T(notice):''}));
    return;
  }
  const info=el('div',{className:'box center'},el('h2',{textContent:me?me.name:name}),el('p',{textContent:me&&status==='online'?T('aboard'):T(status)}));
  if(me)info.style.background=COLORS[me.color];
  app.replaceChildren(top,info,
    el('button',{className:'big mark',textContent:T('wave'),disabled:status!=='online',onclick(){link.send({t:'wave'});navigator.vibrate?.(40)}}),
    el('button',{textContent:T('leave'),onclick(){link.send({t:'leave'});setTimeout(()=>{if(link){quit('');render()}},300)}}));
}
if(q.get('room')&&q.get('room').toUpperCase()!==localStorage.getItem(key('room')))render();
else if(room&&name)board();else render();
