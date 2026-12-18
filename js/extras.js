// Host-only: special events and Mutiny, layered over Game
(()=>{
const base={...Game},EVENTS=['fog','ink','mute','kraken'];
const rnd=n=>Math.random()*n|0,humans=G=>G.seats.filter(s=>!s.bot&&s.conn);
const brigged=(G,t)=>G.brig?.token===t&&G.t<G.brig.end;
const openVote=(G,end)=>G.vote={end,left:end?30:15,votes:new Map()};
const tally=G=>{const n=G.seats.map(()=>0);G.vote.votes.forEach(i=>n[i]++);return n};
function closeVote(G){
  const n=tally(G),max=Math.max(...n);
  if(G.vote.end){
    const win={sunk:'saboteurs',won:'crewWins',time:'nobody'}[G.over];
    G.result={win,sabo:G.seats.filter(s=>G.sabo.has(s.token)).map(s=>s.name),votes:G.seats.map((s,i)=>`${s.name}: ${n[i]}`).filter((_,i)=>n[i])};
  }else if(max>1&&n.filter(v=>v===max).length===1){
    G.brig={token:G.seats[n.indexOf(max)].token,end:G.t+20};G.turn=G.ballast=0;
  }
  G.vote=null;
}
Game.force=G=>{G.ev=null;G.nextEv=G.t};
Game.start=(seats,mutiny)=>{
  const G=base.start(seats);
  Object.assign(G,{seats,ev:null,last:'',nextEv:20,mutiny:!!mutiny&&seats.length>=4,sabo:new Set()});
  if(G.mutiny){const pool=[...seats].sort((a,b)=>!!a.bot-!!b.bot||Math.random()-.5);
    pool.slice(0,seats.length>=8?2:1).forEach(s=>G.sabo.add(s.token))}
  return G;
};
Game.tick=(G,seats,dt)=>{
  if(G.vote){
    G.vote.left-=dt;
    if(G.vote.end)seats.forEach((s,i)=>{if(s.bot&&!G.vote.votes.has(s.token))G.vote.votes.set(s.token,(i+1+rnd(seats.length-1))%seats.length)});
    const all=(G.vote.end?seats.filter(s=>s.bot||s.conn):humans(G)).every(s=>G.vote.votes.has(s.token));
    if(G.vote.left<=0||all)closeVote(G);
    return;
  }
  if(G.over){if(G.mutiny&&!G.result)openVote(G,true);return}
  if(G.hand>0)return base.tick(G,seats,dt);
  if(!G.ev&&G.t>=G.nextEv){
    const k=EVENTS.filter(e=>e!==G.last)[rnd(3)],who=humans(G);
    G.last=k;G.ev={k,end:G.t+(k==='kraken'?15:14),who:(who[rnd(who.length)]||seats[rnd(seats.length)]).token,taps:new Map(),ink:[],start:G.t};
  }
  const e=G.ev,{x,y,sweep}=G;
  base.tick(G,seats,dt);
  if(!e)return;
  if(e.k==='ink'&&(!e.ink.length||G.sweep!==sweep))e.ink=Array.from({length:12},()=>({x:rnd(400)-200,y:rnd(400)-200,k:Math.random()<.5?'m':'e'}));
  let free=false;
  if(e.k==='kraken'){
    G.x=x;G.y=y;G.water=Math.min(99,G.water+.4*dt);
    free=G.t-e.start>3&&humans(G).every(s=>G.t-(e.taps.get(s.token)??-9)<1);
    if(!free&&G.t>=e.end){G.water=Math.min(100,G.water+10);G.hit=G.t}
  }
  if(free||G.t>=e.end){G.ev=null;G.nextEv=G.t+20+rnd(20)}
};
Game.input=(G,token,k,v)=>{
  if(k==='vote'){const i=G.seats[v]?.token;if(G.vote&&i&&i!==token&&!G.vote.votes.has(token))G.vote.votes.set(token,v);return}
  if(k==='tap')G.ev?.taps.set(token,G.t);
  if(G.vote||(brigged(G,token)&&k!=='tap'))return;
  if(k==='emergency'){if(G.mutiny&&!G.used&&!G.over){G.used=true;openVote(G,false)}return}
  base.input(G,token,k,v);
};
Game.view=(G,s)=>{
  const m=base.view(G,s),e=G.ev;
  if(e&&!G.over){
    m.event=e.k;
    if(e.k==='fog'&&m.seen)m.seen=[];
    if(e.k==='ink'&&m.blips)m.blips=[...m.blips,...e.ink];
    m.mute=e.k==='mute'&&e.who===s.token;
  }
  if(brigged(G,s.token))m.brig=Math.ceil(G.brig.end-G.t);
  if(G.mutiny){
    m.mutiny=true;m.sabo=G.sabo.has(s.token);m.used=!!G.used;m.result=G.result;
    if(G.vote)m.vote={done:G.vote.votes.has(s.token),list:G.seats.map((p,i)=>({i,name:p.name,me:p===s})).filter(p=>!p.me)};
  }
  return m;
};
})();
// Seats can change mid-match (bots or late phones)
Game.join=(G,s)=>{if(!G.roles.has(s.token)){G.roles.set(s.token,[]);G.order.push(s.token)}};
Game.leave=(G,t)=>{ // its roles move to an idle seat so nothing is left uncontrolled
  const r=G.roles.get(t)||[];G.order=G.order.filter(o=>o!==t);G.roles.delete(t);
  if(r.length&&G.order.length){const to=G.order.find(o=>!G.roles.get(o)?.length)??G.order[0];G.roles.set(to,[...(G.roles.get(to)||[]),...r])}
};
