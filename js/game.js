// Host-only simulation. view() is the ONLY thing a phone ever receives.
const Game=(()=>{
const SPEED=[0,14,28,45],CONE=.61,RANGE=330,ROLES=['captain','radar','helm','engine','depth','torpedo','repair','electric','navigator','sonar'];
const rnd=(a,b)=>a+Math.random()*(b-a),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),pick=a=>a[Math.random()*a.length|0];
const bed=y=>75+18*Math.sin(y/170); // seabed depth, 0 = surface
function start(seats){
  const n=seats.length,plan=n===2?[['captain','engine'],['radar','helm']]:n===3?[['captain'],['radar'],['helm','engine']]:ROLES.slice(0,n).map(r=>[r]);
  const rocks=[],mines=[],enemies=[],chart=[];
  for(let y=25;y<3600;y+=50)rocks.push({x:-10,y,r:30},{x:610,y,r:30});
  for(const y of[2900,2200,1500,800]){
    const [mined,safe,solid]=[100,300,500].sort(()=>Math.random()-.5);
    for(let x=20;x<600;x+=40)if(Math.abs(x-mined)>=80&&Math.abs(x-safe)>=80)rocks.push({x,y,r:28});
    mines.push({x:mined-30,y},{x:mined+30,y},{x:rnd(80,520),y:y+rnd(280,420)});
    rocks.push({x:safe+(safe<300?90:-90),y:y+170,r:34,w:1});
    enemies.push({x:rnd(60,540),y:y-rnd(200,450),a:rnd(0,6)});
    chart.push({y,gap:safe,solid,mined});
  }
  const lie=pick(chart);lie.gap=pick([lie.solid,lie.mined]);
  const currents=[2550,1850,1150].map(y=>({y,dir:pick([-1,1])})),bad=pick(currents);
  return{roles:new Map(seats.map((s,i)=>[s.token,plan[i]||[]])),order:seats.map(s=>s.token),has:new Set(plan.flat()),
    x:300,y:3450,h:0,turn:0,speed:0,water:0,leaks:[],time:n>=7?480:300,t:0,safe:0,hit:-9,hand:3,next:60,
    silent:0,quietAt:0,loud:0,sweep:0,blips:[],rocks,mines,enemies,over:null,score:0,
    depth:40,vz:0,ballast:0,scrape:0,aim:0,reload:0,shots:[],power:50,botAt:0,currents,
    map:{walls:chart.map(c=>({y:c.y,gap:c.gap})),currents:currents.map(c=>({y:c.y,dir:c===bad?-c.dir:c.dir}))},
    decoys:plan.flat().includes('sonar')?Array.from({length:12},(_,i)=>({x:rnd(60,540),y:300+i*270,k:pick(['m','e'])})):[]};
}
const rel=(G,o)=>{const dx=o.x-G.x,dy=o.y-G.y,c=Math.cos(G.h),s=Math.sin(G.h);return{x:Math.round(dx*c+dy*s),y:Math.round(dy*c-dx*s),r:o.r,w:o.w}};
function damage(G,amount,leaks){G.water+=amount;G.hit=G.t;G.safe=G.t+2;while(leaks--)G.leaks.push(G.t+20)}
function fire(G){if(G.t<G.reload)return;G.reload=G.t+6;G.loud=Math.max(G.loud,G.t+2);G.shots.push({x:G.x,y:G.y,a:G.h+G.aim,end:G.t+3})}
function input(G,token,k,v){
  const has=r=>G.roles.get(token)?.includes(r);
  if(k==='tap'){if(G.t<G.silent)G.loud=G.t+4;return}
  if(G.hand>0||G.over)return;
  if(k==='turn'&&has('helm'))G.turn=Math.sign(v)||0;
  if(k==='speed'&&has('engine'))G.speed=[0,1,2,3].includes(v)?v:0;
  if(k==='silence'&&has('captain')&&G.t>=G.quietAt){G.silent=G.t+8;G.quietAt=G.t+30}
  if(k==='ballast'&&has('depth'))G.ballast=Math.sign(v)||0;
  if(k==='aim'&&has('torpedo'))G.aim=Number(v)||0;
  if(k==='fire'&&has('torpedo'))fire(G);
  if(k==='fix'&&has('repair'))G.leaks.shift();
  if(k==='power'&&has('electric'))G.power=Math.max(0,Math.min(100,Number(v)||0));
}
function tick(G,seats,dt){
  if(G.over)return;
  if(G.hand>0){G.hand-=dt;return}
  G.t+=dt;
  if(G.t>=G.next){ // roles move one seat along
    G.next=G.t+60;G.hand=3;G.turn=G.ballast=G.silent=0;
    const r=G.order.map(t=>G.roles.get(t));r.unshift(r.pop());G.order.forEach((t,i)=>G.roles.set(t,r[i]));return;
  }
  const botAct=G.t>=G.botAt;if(botAct)G.botAt=G.t+10;
  for(const s of seats.filter(s=>s.bot)){
    const r=G.roles.get(s.token)||[];
    if(r.includes('engine'))G.speed=G.t<G.silent?1:2;
    if(r.includes('helm')){
      const blocked=a=>G.rocks.some(o=>dist(o,{x:G.x+Math.sin(a)*90,y:G.y-Math.cos(a)*90})<o.r+20);
      const d=([0,.6,-.6,1.2,-1.2].find(a=>!blocked(a))??1.6)-G.h;G.turn=Math.abs(d)<.1?0:Math.sign(d);
    }
    if(r.includes('depth'))G.ballast=Math.sign(45-G.depth-G.vz*3);
    if(r.includes('repair')&&botAct)G.leaks.shift();
    if(r.includes('torpedo')){const e=G.enemies.find(e=>dist(e,G)<150);if(e){G.aim=Math.atan2(e.x-G.x,G.y-e.y)-G.h;fire(G)}}
  }
  if(!G.has.has('torpedo')&&botAct){const e=G.enemies.findIndex(e=>dist(e,G)<70);if(e>=0)G.enemies.splice(e,1)}
  G.h=Math.atan2(Math.sin(G.h+G.turn*.6*dt),Math.cos(G.h+G.turn*.6*dt));
  const v=SPEED[G.speed]*dt,cur=G.currents.find(c=>Math.abs(c.y-G.y)<130);
  G.x+=Math.sin(G.h)*v+(cur?cur.dir*6*dt:0);G.y=Math.min(3580,G.y-Math.cos(G.h)*v);
  const rock=G.rocks.find(o=>dist(o,G)<o.r+18);
  if(rock){const d=dist(rock,G)||1,push=rock.r+40;G.x=rock.x+(G.x-rock.x)/d*push;G.y=rock.y+(G.y-rock.y)/d*push;if(G.t>G.safe)damage(G,6,1)}
  G.mines=G.mines.filter(m=>{if(dist(m,G)>30)return true;damage(G,18,2);return false});
  if(G.has.has('depth')){
    G.vz=(G.vz+(G.ballast*8+.4)*dt)*(1-.5*dt);G.depth+=G.vz*dt;
    if(G.depth<0){G.depth=0;G.vz=0;G.loud=Math.max(G.loud,G.t+1)}
    if(G.depth>bed(G.y)){G.depth=bed(G.y)-6;G.vz=-2;if(G.t>G.scrape){G.scrape=G.t+3;damage(G,5,1)}}
  }
  const hearing=G.t<G.loud?900:G.t<G.silent?0:G.speed*130;
  G.enemies=G.enemies.filter(e=>{
    const hunt=dist(e,G)<hearing;
    e.a=hunt?Math.atan2(G.y-e.y,G.x-e.x):e.a+rnd(-1,1)*dt;
    e.x=Math.max(40,Math.min(560,e.x+Math.cos(e.a)*(hunt?24:10)*dt));e.y+=Math.sin(e.a)*(hunt?24:10)*dt;
    if(dist(e,G)>30)return true;damage(G,15,1);return false});
  G.shots=G.shots.filter(p=>{
    p.x+=Math.sin(p.a)*100*dt;p.y-=Math.cos(p.a)*100*dt;
    for(const list of[G.enemies,G.mines]){const i=list.findIndex(o=>dist(o,p)<28);if(i>=0){list.splice(i,1);return false}}
    return G.t<p.end&&!G.rocks.some(o=>dist(o,p)<o.r)});
  if(!G.has.has('repair'))G.leaks=G.leaks.filter(end=>end>G.t);
  G.water=Math.min(100,G.water+G.leaks.length*.3*dt);
  if(G.t>=G.sweep){G.sweep=G.t+1.5+(G.has.has('electric')?G.power:50)*.035;
    const near=(list,k)=>list.map(o=>({...rel(G,o),k:k||o.k,fake:list===G.decoys})).filter(b=>Math.hypot(b.x,b.y)<RANGE);
    G.blips=[...near(G.mines,'m'),...near(G.enemies,'e'),...near(G.decoys),...near(G.shots,'t')].sort((a,b)=>a.x-b.x)}
  if(G.water>=100)G.over='sunk';
  else if(dist(G,{x:300,y:90})<60)G.over='won';
  else if(G.t>=G.time)G.over='time';
  if(G.over)G.score=Math.round((3450-G.y)/3+(G.over==='won'?1000+(G.time-G.t)*5+(100-G.water)*5:0));
}
function view(G,s){
  const roles=G.roles.get(s.token)||[],has=r=>roles.includes(r);
  const m={t:'state',phase:'game',name:s.name,color:s.color,roles,over:G.over,score:G.score,hand:Math.ceil(Math.max(0,G.hand)),silent:G.t<G.silent};
  if(has('captain')){
    m.wait=Math.max(0,Math.ceil(G.quietAt-G.t));m.sight=130+2*G.power;
    m.seen=[...G.rocks,{x:300,y:90,r:60,w:2}].filter(o=>{const p=rel(G,o),d=Math.hypot(p.x,p.y);return d<m.sight+o.r&&Math.abs(Math.atan2(p.x,-p.y))<CONE+Math.atan(o.r/(d||1))}).map(o=>rel(G,o));
  }
  if(has('radar')){m.blips=G.blips.map(({x,y,k})=>({x,y,k}));m.sweep=G.sweep}
  if(has('sonar')){m.contacts=G.blips.filter(b=>b.k!=='t').map(b=>({c:(Math.round(Math.atan2(b.x,-b.y)/(Math.PI/6))+12)%12||12,fake:b.fake}));m.sweep=G.sweep}
  if(has('engine'))m.speed=G.speed;
  if(has('depth')){m.depth=Math.round(G.depth);m.bed=Math.round(bed(G.y))}
  if(has('torpedo')){m.aim=G.aim;m.wait=Math.max(0,Math.ceil(G.reload-G.t))}
  if(has('repair'))m.leaks=G.leaks.length;
  if(has('electric'))m.power=G.power;
  if(has('navigator'))m.map=G.map;
  return m;
}
return{start,tick,input,view};
})();
