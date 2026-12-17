// Host-only simulation. view() is the ONLY thing a phone ever receives.
const Game=(()=>{
const SPEED=[0,14,28,45],CONE=.61,SIGHT=230,RANGE=330;
const rnd=(a,b)=>a+Math.random()*(b-a),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function start(seats){
  const n=seats.length,plan=n===2?[['captain','engine'],['radar','helm']]:n===3?[['captain'],['radar'],['helm','engine']]:[['captain'],['radar'],['helm'],['engine']];
  const rocks=[],mines=[],enemies=[];
  for(let y=25;y<3600;y+=50)rocks.push({x:-10,y,r:30},{x:610,y,r:30});
  for(const y of[2900,2200,1500,800]){
    // one gap is mined (looks open to the Captain), one is safe, one is solid (looks open to Radar)
    const [mined,safe]=[100,300,500].sort(()=>Math.random()-.5);
    for(let x=20;x<600;x+=40)if(Math.abs(x-mined)>=80&&Math.abs(x-safe)>=80)rocks.push({x,y,r:28});
    mines.push({x:mined-30,y},{x:mined+30,y},{x:rnd(80,520),y:y+rnd(280,420)});
    rocks.push({x:safe+(safe<300?90:-90),y:y+170,r:34,w:1});
    enemies.push({x:rnd(60,540),y:y-rnd(200,450),a:rnd(0,6)});
  }
  return{roles:new Map(seats.map((s,i)=>[s.token,plan[i]||[]])),order:seats.map(s=>s.token),
    x:300,y:3450,h:0,turn:0,speed:0,water:0,leaks:[],time:n>=7?480:300,t:0,safe:0,hit:-9,
    silent:0,quietAt:0,loud:0,sweep:0,blips:[],rocks,mines,enemies,over:null};
}
const rel=(G,o)=>{const dx=o.x-G.x,dy=o.y-G.y,c=Math.cos(G.h),s=Math.sin(G.h);return{x:Math.round(dx*c+dy*s),y:Math.round(dy*c-dx*s),r:o.r,w:o.w}};
function damage(G,amount,leaks){G.water+=amount;G.hit=G.t;G.safe=G.t+2;while(leaks--)G.leaks.push(G.t+25)}
function input(G,token,k,v){
  const has=r=>G.roles.get(token)?.includes(r);
  if(k==='turn'&&has('helm'))G.turn=Math.sign(v)||0;
  if(k==='speed'&&has('engine'))G.speed=[0,1,2,3].includes(v)?v:0;
  if(k==='silence'&&has('captain')&&G.t>=G.quietAt){G.silent=G.t+8;G.quietAt=G.t+30}
  else if(k==='tap'&&G.t<G.silent)G.loud=G.t+4;
}
function tick(G,seats,dt){
  if(G.over)return;
  G.t+=dt;
  // weak automation for bot seats
  for(const s of seats.filter(s=>s.bot)){
    const r=G.roles.get(s.token)||[];
    if(r.includes('engine'))G.speed=G.t<G.silent?1:2;
    if(r.includes('helm')){
      const blocked=a=>G.rocks.some(o=>dist(o,{x:G.x+Math.sin(a)*90,y:G.y-Math.cos(a)*90})<o.r+20);
      const want=[0,.6,-.6,1.2,-1.2].find(a=>!blocked(a))??1.6;
      const d=want-G.h;G.turn=Math.abs(d)<.1?0:Math.sign(d);
    }
  }
  G.h=Math.atan2(Math.sin(G.h+G.turn*.6*dt),Math.cos(G.h+G.turn*.6*dt));
  const v=SPEED[G.speed]*dt;G.x+=Math.sin(G.h)*v;G.y=Math.min(3580,G.y-Math.cos(G.h)*v);
  const rock=G.rocks.find(o=>dist(o,G)<o.r+18);
  if(rock){const d=dist(rock,G)||1,push=rock.r+40;G.x=rock.x+(G.x-rock.x)/d*push;G.y=rock.y+(G.y-rock.y)/d*push;if(G.t>G.safe)damage(G,6,1)}
  G.mines=G.mines.filter(m=>{if(dist(m,G)>30)return true;damage(G,18,2);return false});
  const hearing=G.t<G.loud?900:G.t<G.silent?0:G.speed*130;
  G.enemies=G.enemies.filter(e=>{
    const hunt=dist(e,G)<hearing;
    e.a=hunt?Math.atan2(G.y-e.y,G.x-e.x):e.a+rnd(-1,1)*dt;
    e.x=Math.max(40,Math.min(560,e.x+Math.cos(e.a)*(hunt?24:10)*dt));e.y+=Math.sin(e.a)*(hunt?24:10)*dt;
    if(dist(e,G)>30)return true;damage(G,15,1);return false});
  G.leaks=G.leaks.filter(end=>end>G.t);
  G.water=Math.min(100,G.water+G.leaks.length*.4*dt);
  if(G.t>=G.sweep){G.sweep=G.t+3;
    G.blips=[...G.mines.map(o=>({...rel(G,o),k:'m'})),...G.enemies.map(o=>({...rel(G,o),k:'e'}))].filter(b=>Math.hypot(b.x,b.y)<RANGE)}
  if(G.water>=100)G.over='sunk';
  else if(dist(G,{x:300,y:90})<60)G.over='won';
  else if(G.t>=G.time)G.over='time';
}
function view(G,s){
  const roles=G.roles.get(s.token)||[];
  const m={t:'state',phase:'game',name:s.name,color:s.color,roles,over:G.over,silent:G.t<G.silent};
  if(roles.includes('captain')){
    m.wait=Math.max(0,Math.ceil(G.quietAt-G.t));
    m.seen=[...G.rocks,{x:300,y:90,r:60,w:2}].filter(o=>{const p=rel(G,o),d=Math.hypot(p.x,p.y);return d<SIGHT+o.r&&Math.abs(Math.atan2(p.x,-p.y))<CONE+Math.atan(o.r/(d||1))}).map(o=>rel(G,o));
  }
  if(roles.includes('radar')){m.blips=G.blips;m.sweep=G.sweep}
  if(roles.includes('engine'))m.speed=G.speed;
  return m;
}
return{start,tick,input,view};
})();
