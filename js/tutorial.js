// 5 second, skippable card the first time this phone gets each role
(()=>{
const seen=new Set(),show=Views.show;let card,timer;
const close=()=>{clearTimeout(timer);card?.remove();card=null};
Views.show=(m,link)=>{
  show(m,link);
  if(m.over){seen.clear();return close()}
  const fresh=m.roles.filter(r=>!seen.has(r));
  if(!fresh.length||m.brig||m.vote||m.event==='kraken')return;
  fresh.forEach(r=>seen.add(r));close();
  card=el('div',{className:'tut',onclick:close},...fresh.flatMap(r=>[icon(r),el('h2',{textContent:T(r)}),el('p',{textContent:T(r+'Tip')})]),el('small',{textContent:T('skip')}),el('i'));
  document.body.append(card);timer=setTimeout(close,5000);
};
const reset=Views.reset;Views.reset=()=>{reset();close()};
})();
