'use strict';
// One process, in-memory rooms only. No accounts, persistence, game state parsing or request logging.
const http=require('node:http');
const net=require('node:net');
const {performance}=require('node:perf_hooks');
const {WebSocketServer,WebSocket}=require('./vendor/ws');

const PROTOCOL='taodeng-duo.v1',MAX=32*1024,QUEUE=512*1024;
const OPEN=WebSocket.OPEN;
function throttle(limit,perSecond,clock){
 let value=limit,at=clock();
 return size=>{
  const t=clock();
  value=Math.min(limit,value+(t-at)*perSecond/1000);at=t;
  if(value<size)return false;
  value-=size;return true
 }
}
function createRelay(options={}){
 const now=options.clock||(()=>performance.now());
 const rooms=new Map(),retired=new Map(),clients=new Set(),peers=new Map();
 const capacity=options.capacity??64,proxy=!!options.proxy;
 const request=http.createServer({headersTimeout:8000,requestTimeout:10000,maxHeaderSize:8192},(req,res)=>{
  const ok=req.method==='GET'&&req.url==='/healthz';
  res.writeHead(ok?200:404,{'Content-Type':'text/plain','Cache-Control':'no-store','Connection':'close'});
  res.end(ok?'ok\n':'not found\n')
 });
 request.maxConnections=capacity*3+64;
 const wss=new WebSocketServer({noServer:true,clientTracking:false,perMessageDeflate:false,
  maxPayload:MAX,maxFragments:64,closeTimeout:1800,autoPong:false});
 let stopping=false;
 function close(w,code){
  if(w&&w.readyState===OPEN)w.close(code)
 }
 // Detach both sides atomically. A late close from an old connection cannot touch another room.
 function end(w,code){
  const r=w.room;
  if(r){
   w.room=null;
   if(rooms.get(r.key)===r){
    rooms.delete(r.key);
    retired.set(r.key,now()+60000);
    const other=r.owner===w?r.guest:r.owner;
    if(other){other.room=null;close(other,[4008,4009,4013].includes(code)?code:4007)}
   }
  }
  close(w,code)
 }
 function join(w,buf){
  if(buf.length!==14)return end(w,4002);
  const msg=buf.toString('utf8');
  if(!/^[HJ]:[A-F0-9]{12}$/.test(msg))return end(w,4002);
  const key=msg.slice(2),r=rooms.get(key),t=now();
  if(msg[0]==='H'){
   if(r||retired.get(key)>t)return end(w,4003);
   if(rooms.size>=capacity||retired.size>=capacity*32+128)return end(w,4011);
   w.room={key,owner:w,guest:null,created:t};
   rooms.set(key,w.room);
   w.send('W');return
  }
  if(!r||r.owner.readyState!==OPEN)return end(w,4004);
  if(r.guest)return end(w,4005);
  if(t-r.created>=600000){end(r.owner,4008);return end(w,4004)}
  r.guest=w;w.room=r;r.started=t;
  r.owner.lastData=w.lastData=t;
  r.owner.send('R');w.send('R')
 }
 function connect(w,peer){
  clients.add(w);peer.count++;
  const frames=throttle(100,60,now),bytes=throttle(1536*1024,896*1024,now);
  w.attached=now();w.lastPong=w.attached;
  w.on('pong',()=>{if(!frames(1))return end(w,4006);w.lastPong=now()});
  w.on('ping',payload=>{
   if(!frames(1))return end(w,4006);
   if(w.readyState===OPEN)w.pong(payload)
  });
  w.on('error',()=>end(w,4002));
  w.on('close',()=>{
   end(w,4007);clients.delete(w);
   peer.count--;peer.seen=now()
  });
  w.on('message',(data,binary)=>{
   if(w.readyState!==OPEN)return;
   if(binary)return end(w,4002);
   if(!frames(1)||!bytes(data.length))return end(w,4006);
   if(!w.room)return join(w,data);
   const r=w.room;
   if(!r.guest)return end(w,4002);
   const target=w===r.owner?r.guest:r.owner;
   if(target.readyState!==OPEN)return end(w,4007);
   if(target.bufferedAmount+data.length>QUEUE)return end(w,4010);
   w.lastData=now();
   // ws validated UTF-8 and the reassembled message size. Preserve bytes exactly.
   target.send(data,{binary:false,compress:false})
  })
 }
 request.on('upgrade',(req,socket,head)=>{
  const reject=()=>socket.destroy();
  socket.on('error',reject);
  let ip=socket.remoteAddress;
  if(proxy){
   if(ip!=='127.0.0.1'&&ip!=='::1')return reject();
   ip=req.headers['x-forwarded-for'];
   if(typeof ip!=='string'||!net.isIP(ip))return reject()
  }
  const origin=req.headers.origin;
  if(stopping||req.method!=='GET'||!['/','/relay'].includes(req.url)||
    typeof ip!=='string'||(origin!==undefined&&!['null','file://'].includes(origin))||
    req.headers['sec-websocket-protocol']!==PROTOCOL||clients.size>=capacity*2+32)return reject();
  let peer=peers.get(ip);
  if(!peer){
   if(peers.size>=4096)return reject();
   peer={count:0,allow:throttle(24,.5,now)};
   peers.set(ip,peer)
  }
  peer.seen=now();
  if(peer.count>=12||!peer.allow(1))return reject();
  wss.handleUpgrade(req,socket,head,w=>{
   socket.removeListener('error',reject);
   connect(w,peer)
  })
 });
 function sweep(){
  const t=now();
  for(const [key,until] of retired)if(until<=t)retired.delete(key);
  for(const [ip,peer] of peers)if(!peer.count&&t-peer.seen>=60000)peers.delete(ip);
  for(const w of clients){
   if(w.readyState!==OPEN)continue;
   const r=w.room;
   if(!r&&t-w.attached>=8000){end(w,4001);continue}
   if(r&&!r.guest&&t-r.created>=600000){end(w,4008);continue}
   if(r&&r.guest&&t-r.started>=14400000){end(w,4009);continue}
   if(t-w.lastPong>=60000||(r?.guest&&t-Math.max(r.owner.lastData,r.guest.lastData)>=90000)){
    end(w,4012);continue
   }
   if(t-(w.pingAt??w.attached)>=20000){w.pingAt=t;w.ping()}
  }
 }
 const timer=setInterval(sweep,1000);timer.unref();
 const stop=()=>{
  if(stopping)return;
  stopping=true;clearInterval(timer);
  for(const w of clients)end(w,4013);
  wss.close();request.close();request.closeIdleConnections()
 };
 return {request,stop,sweep}
}
if(require.main===module){
 const port=Number(process.env.PORT||8787);
 if(!Number.isInteger(port)||port<1||port>65535)throw Error('PORT must be 1..65535');
 const relay=createRelay({proxy:process.env.RELAY_PROXY==='1'});
 relay.request.listen(port,'127.0.0.1',()=>console.log('桃灯双人中继 ws://127.0.0.1:'+port+'/relay'));
 process.once('SIGINT',relay.stop);process.once('SIGTERM',relay.stop)
}
module.exports={createRelay};
