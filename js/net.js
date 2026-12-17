// All networking lives here (PeerJS public broker)
const Net=(()=>{
const PREFIX='blinddepths-v1-';
function host(code,{onMessage,onDrop,onStatus}){
  let peer;const conns=new Set();
  const drop=c=>{if(conns.delete(c)){c.close();onDrop(c)}};
  function open(){
    peer=new Peer(PREFIX+code);
    peer.on('open',()=>onStatus('hostReady'));
    peer.on('connection',c=>{
      c.on('data',d=>{if(!d)return;c.seen=Date.now();conns.add(c);
        if(d.t==='ping')c.send({t:'pong'});else onMessage(c,d)});
      c.on('close',()=>drop(c));
    });
    peer.on('disconnected',()=>setTimeout(()=>{if(!peer.destroyed&&peer.disconnected)peer.reconnect()},2000));
    peer.on('error',e=>{onStatus('netError');
      // after a host reload the broker may hold the old id for a moment
      if(e.type==='unavailable-id'||peer.destroyed){peer.destroy();setTimeout(open,3000)}});
  }
  open();
  setInterval(()=>conns.forEach(c=>{if(Date.now()-c.seen>7000)drop(c)}),2000);
}
function join(code,{hello,onMessage,onStatus}){
  let peer,conn,seen,gen=0,stopped=false,timer;
  function connect(){
    const g=++gen;timer=null;seen=Date.now();conn=null;
    peer?.destroy();peer=new Peer();
    peer.on('open',()=>{if(g!==gen)return;
      conn=peer.connect(PREFIX+code,{reliable:true});
      conn.on('open',()=>{seen=Date.now();conn.send(hello());onStatus('online')});
      conn.on('data',d=>{if(g!==gen)return;seen=Date.now();if(d.t!=='pong')onMessage(d)});
      conn.on('close',()=>{if(g===gen)retry()});
    });
    peer.on('error',()=>{if(g===gen)retry()});
  }
  function retry(){if(stopped||timer)return;onStatus('netError');timer=setTimeout(connect,2000)}
  const beat=setInterval(()=>{if(timer)return;
    if(Date.now()-seen>8000)retry();else if(conn?.open)conn.send({t:'ping'})},2000);
  connect();
  return{send:m=>{if(conn?.open)conn.send(m)},
    stop(){stopped=true;gen++;clearInterval(beat);clearTimeout(timer);peer.destroy()}};
}
return{host,join};
})();
