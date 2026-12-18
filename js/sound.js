// Synthesized sounds for the shared screen
(()=>{
let ac,p={},alarm=0;
document.addEventListener('pointerdown',()=>{ac??=new AudioContext();ac.resume()});
function tone(f,dur,{type='sine',vol=.25,at=0,to=f}={}){
  const o=ac.createOscillator(),v=ac.createGain(),t=ac.currentTime+at;o.type=type;
  o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(to,t+dur);
  v.gain.setValueAtTime(vol,t);v.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(v).connect(ac.destination);o.start(t);o.stop(t+dur);
}
setInterval(()=>{
  if(!G){p={};return}
  const n={g:G,hit:G.hit,hand:G.hand>0,shots:G.shots.length,ev:G.ev?.k,over:G.over,sweep:G.sweep};
  if(ac&&p.g===G){
    if(n.hit!==p.hit){tone(120,.6,{type:'sawtooth',vol:.5,to:30});tone(900,.3,{type:'square',vol:.1,to:100})}
    if(n.hand&&!p.hand){tone(880,.4);tone(1175,.5,{at:.2})}
    if(n.shots>p.shots)tone(200,.7,{type:'sawtooth',to:1200,vol:.15});
    if(n.ev&&n.ev!==p.ev)for(let i=0;i<4;i++)tone(n.ev==='kraken'?70:500,.35,{type:'square',at:i*.3,to:n.ev==='kraken'?45:250,vol:.2});
    if(n.over&&!p.over)(n.over==='won'?[523,659,784,1047]:[392,330,262,131]).forEach((f,i)=>tone(f,.45,{type:'triangle',at:i*.25,vol:.35}));
    if(!n.over){
      if(n.sweep!==p.sweep)tone(1400,.5,{vol:.05,to:1300});
      if(G.water>70&&Date.now()>alarm){alarm=Date.now()+1400;tone(600,.6,{type:'square',to:400,vol:.15})}
    }
  }
  p=n;
},100);
})();
