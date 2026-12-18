// Phone screens for events and Mutiny
const Party={
  resultText:r=>`${T(r.win)} ${T('wereSabo')}: ${r.sabo.join(', ')}. ${T('votes')}: ${r.votes.join(', ')||'—'}`,
  key:m=>[m.vote?.done,!!m.vote,!!m.brig,m.event==='kraken',!!m.result,m.used].join(),
  screen(m,send){
    const box=(...k)=>el('div',{className:'box panel'},...k),h=t=>el('h2',{textContent:t});
    if(m.result)return box(el('p',{textContent:Party.resultText(m.result)}));
    if(m.vote)return box(h(T(m.vote.done?'voted':'whoVote')),...(m.vote.done?[]:m.vote.list.map(p=>el('button',{textContent:p.name,onclick:()=>send('vote',p.i)}))));
    if(m.brig&&!m.over)return box(h(T('brig')));
    if(m.event==='kraken')return box(h(T('kraken')),el('button',{className:'big mark',textContent:T('tapNow')}));
  },
  bar(m,send){
    const note=el('div',{className:'box center note'}),out=[note];
    if(m.mutiny&&!m.over){
      const side=el('button',{textContent:T('peek'),onpointerdown(){this.textContent=T(state.sabo?'youSabo':'youCrew')}});
      const state=m;side.onpointerup=side.onpointerleave=side.onpointercancel=()=>side.textContent=T('peek');
      let sure=false;const call=el('button',{textContent:T('emergency'),disabled:m.used,onclick(){if(sure)send('emergency');else{sure=true;this.textContent=T('sure')}}});
      out.push(el('div',{className:'row'},side,call));
    }
    return{nodes:out,update(m){const t=m.mute?T('youMute'):m.event==='fog'&&m.roles.includes('captain')?T('fog'):m.event==='ink'&&m.roles.includes('radar')?T('ink'):'';note.textContent=t;note.hidden=!t}};
  }
};
