'use strict';
// PeerJS handles discovery and WebRTC negotiation only. Stable IDs and reconnect proofs
// go over the accepted, ordered data channel; signaling never sees a character ID.
if(typeof window!=='undefined')window.Net26=(()=>{
 const ROOM='tdyx-world26-',VISITOR='tdyx-v26-guest-',LABEL='tdyx-world26';
 const ID=/^[0-9a-f]{24}$/,KEY=/^[0-9a-f]{48}$/,MAX=65536,GRACE=90000;
 const STORE='tdyx.net26.resume',LIFE=86400000;
 const mem=new Map();
 const hex=bytes=>Array.from(bytes,n=>n.toString(16).padStart(2,'0')).join('');
 const random=n=>hex(crypto.getRandomValues(new Uint8Array(n)));
 function cache(){
  try{
   const a=JSON.parse(localStorage.getItem(STORE)||'[]');
   if(Array.isArray(a))for(const v of a.slice(-128)){
    if(typeof v?.scope!=='string'||!ID.test(v.who)&&v.who!=='host'||!Number.isFinite(v.at)||v.at>Date.now()+10000||!(v.ban||KEY.test(v.key)))continue;
    const k=v.scope+':'+v.who;
    if((mem.get(k)?.at||0)<v.at)mem.set(k,v)
   }
  }catch{}
  for(const [k,v] of mem)if(Date.now()-v.at>LIFE)mem.delete(k);
  return Array.from(mem.values()).sort((a,b)=>a.at-b.at).slice(-128)
 }
 function open({host,code,id,onJoin=()=>{},onDrop=()=>{},onData=()=>{},onNote=()=>{}}){
  const encoder=new TextEncoder(),bytes=x=>encoder.encode(x),now=()=>performance.now();
  const active=new Map(),pending=new Set(),seats=new Map(),retiring=new Set();
  let stopped=false,paused=false,banned=false,peer=null,scope='',watch;
  let registration=0,nextSignal=0,nextCall=0,signalTries=0,callTries=0,lastNote='';
  const note=text=>{if(!stopped&&text!==lastNote){lastNote=text;onNote(text)}};
  const backoff=n=>Math.min(12000,900*2**Math.min(4,n)+Math.random()*240);
  const known=who=>mem.get(scope+':'+who);
  function remember(who,key,ban=false,tentative=false){
   const v={who,scope,key,ban,tentative,at:Date.now()};
   mem.set(scope+':'+who,v);
   try{localStorage.setItem(STORE,JSON.stringify(cache()))}catch{}
  }
  async function proof(secret,user,nonce){
   const key=await crypto.subtle.importKey('raw',bytes(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);
   const sign=async side=>hex(new Uint8Array(await crypto.subtle.sign('HMAC',key,bytes([LABEL,code,user,nonce,side].join('|')))));
   return Promise.all([sign('client'),sign('server')])
  }
  function occupied(){
   const ids=new Set(active.keys());
   for(const r of pending)if(r.id)ids.add(r.id);
   for(const [who,t] of seats)if(t>now())ids.add(who);
   return ids
  }
  function later(){
   if(!host&&!paused&&!stopped){
    nextCall=now()+backoff(callTries++);note('正在重连房主…')
   }
  }
  function remove(r,voluntary=false,delay=false){
   if(r.done)return;
   r.done=true;pending.delete(r);clearTimeout(r.retry);
   r.queue.length=0;
   if(r.dc)r.dc.removeEventListener('bufferedamountlow',r.pump);
   const live=active.get(r.id)===r;
   if(live){
    active.delete(r.id);
    if(host&&!voluntary)seats.set(r.id,now()+GRACE)
   }
   const dispose=()=>{retiring.delete(r);r.conn.close()};
   if(delay&&!stopped){retiring.add(r);r.retire=setTimeout(dispose,350)}else dispose();
   if(stopped)return;
   later();
   if(live)onDrop(r.id,voluntary)
  }
  function write(r,frame){
   if(r.done||r.dc?.readyState!=='open'){remove(r);return false}
   try{r.dc.send(frame);r.sent=now();return true}catch{remove(r);return false}
  }
  function refuse(r,reason){
   if(r.done)return;
   if(r.dc?.readyState==='open')write(r,'!'+reason);
   remove(r,true,true)
  }
  function pump(r){
   clearTimeout(r.retry);
   if(r.done)return;
   while(r.queue.length&&r.dc.bufferedAmount<MAX){
    const v=r.queue.shift();r.bytes-=v.size;
    if(!write(r,v.frame))return;
    r.stall=0
   }
   if(r.queue.length){
    if(!r.stall)r.stall=now();
    r.retry=setTimeout(r.pump,60)
   }
  }
  function send(who,obj,volatile=false){
   const r=active.get(who);
   if(!r||r.done||stopped||!obj||typeof obj!=='object')return false;
   let frame;try{frame=JSON.stringify(obj)}catch{return false}
   if(!frame||!['{','['].includes(frame[0])||frame.length>MAX)return false;
   const size=bytes(frame).length;
   if(size>MAX)return false;
   if(!r.queue.length&&r.dc.bufferedAmount<MAX)return write(r,frame);
   // Compact latest state independently for roster, position and combat snapshots.
   const stream=volatile?(Array.isArray(obj)&&typeof obj[0]==='string'?obj[0].slice(0,48):''):null;
   if(volatile){
    const i=r.queue.findIndex(q=>q.stream===stream);
    if(i!==-1)r.bytes-=r.queue.splice(i,1)[0].size
   }
   if(r.bytes+size>1048576||r.queue.length>=512){
    if(!volatile)remove(r);
    return false
   }
   r.queue.push({frame,size,stream});r.bytes+=size;
   if(r.queue.length===1)pump(r);
   return !r.done
  }
  function joined(r){
   if(r.done||stopped)return;
   if(host&&known(r.id)?.ban)return refuse(r,'kick');
   if(active.has(r.id))return refuse(r,'busy');
   remember(r.id,r.key);
   seats.delete(r.id);pending.delete(r);active.set(r.id,r);
   r.phase='live';r.seen=now();callTries=0;
   note(host?'队友已加入 · '+(1+active.size)+'/4':'已连接房主');
   if(!r.done)onJoin(r.id)
  }
  // First use pins a per-room secret. Subsequent sessions prove ownership with
  // distinct client/server responses to a fresh nonce, never by replaying a player ID.
  async function handshake(r,f){
   if(host&&r.phase==='id'&&f[0]==='I'){
    const who=f.slice(1);
    if(!ID.test(who)||who===id)return refuse(r,'invalid');
    const old=known(who);
    if(old?.ban)return refuse(r,'kick');
    if(active.has(who)||[...pending].some(a=>a!==r&&a.id===who))return refuse(r,'busy');
    if(!(seats.get(who)>now())&&occupied().size>=3)return refuse(r,'full');
    r.id=who;r.phase='verify';r.key=old?.key||random(24);
    const nonce=random(16);
    [r.client,r.server]=await proof(r.key,who,nonce);
    if(!r.done){r.phase='reply';write(r,'H'+nonce+(old?'':r.key))}
    return
   }
   if(!host&&r.phase==='hello'&&/^H[0-9a-f]{32}(?:[0-9a-f]{48})?$/.test(f)){
    const old=known('host'),fresh=f.slice(33);
    if(fresh&&old&&!old.tentative&&old.key!==fresh||!fresh&&!old)return deny(r,'invalid');
    r.key=fresh||old.key;r.phase='verify';
    [r.client,r.server]=await proof(r.key,id,f.slice(1,33));
    if(!r.done){
     // The reply or its acknowledgement may be lost. Keep a tentative first-use
     // key until both sides have proved possession, then pin it in joined().
     if(fresh&&(!old||old.tentative))remember('host',r.key,false,true);
     r.phase='answer';write(r,'R'+r.client)
    }
    return
   }
   if(host&&r.phase==='reply'&&f==='R'+r.client){
    if(!known(r.id))remember(r.id,r.key);
    r.phase='ack';write(r,'W'+r.server);return
   }
   if(!host&&r.phase==='answer'&&f==='W'+r.server){
    if(write(r,'A'))joined(r);return
   }
   if(host&&r.phase==='ack'&&f==='A'){joined(r);return}
   refuse(r,'invalid')
  }
  function deny(r,why){
   if(why==='busy'){remove(r);return}
   banned=why==='kick';paused=true;
   remove(r);
   if(paused)peer?.destroy();
   note(banned?'已被移出队伍':why==='full'?'队伍已满，请稍后重试':'身份验证失败，请核对房间')
  }
  function incoming(r,f){
   if(stopped||r.done)return;
   const time=now(),elapsed=Math.max(0,time-r.refill);
   r.refill=time;
   if(typeof f!=='string'||!f||f.length>MAX||r.phase!=='live'&&f.length>128)return remove(r);
   const n=bytes(f).length;
   r.rate=Math.min(160,r.rate+elapsed*.16)-1;
   r.limit=Math.min(MAX*32,r.limit+elapsed*MAX*.032)-n;
   if(n>MAX||r.rate<0||r.limit<0)return remove(r);
   r.seen=time;
   if(!host&&f[0]==='!')return deny(r,f.slice(1));
   if(r.phase!=='live'){
    handshake(r,f).catch(()=>remove(r));return
   }
   if(active.get(r.id)!==r)return remove(r);
   if(f==='P')return;
   if(f==='L'&&host)return remove(r,true);
   if(f[0]!=='{'&&f[0]!=='[')return remove(r);
   let obj;try{obj=JSON.parse(f)}catch{return remove(r)}
   // The sender is the admitted channel. Payload fields cannot choose the sender.
   onData(r.id,obj)
  }
  function attach(c){
   if(stopped||pending.size+retiring.size>=8||c.label!==LABEL||c.serialization!=='raw'||!c.reliable||
      (host?!/^tdyx-v26-guest-[0-9a-f]{24}$/.test(c.peer):c.peer!==ROOM+code)){
    c.close();return
   }
   const t=now(),r={conn:c,id:host?'':'host',phase:'new',queue:[],bytes:0,stall:0,created:t,seen:t,sent:t,refill:t,rate:160,limit:MAX*32};
   r.pump=()=>pump(r);pending.add(r);
   c.on('close',()=>remove(r));c.on('error',()=>remove(r));
   c.on('data',f=>incoming(r,f));
   c.on('open',()=>{
    if(r.done||r.phase!=='new')return;
    const d=r.dc=c.dataChannel;
    if(!d.ordered||d.maxRetransmits!=null||d.maxPacketLifeTime!=null)return remove(r);
    d.bufferedAmountLowThreshold=16384;
    d.addEventListener('bufferedamountlow',r.pump);
    r.phase=host?'id':'hello';
    if(!host)write(r,'I'+id)
   })
  }
  function signalDown(){
   registration=0;
   if(stopped||paused)return;
   nextSignal=now()+backoff(signalTries++);
   note('信令已断开，正在重新注册…')
  }
  function register(){
   registration=now()+20000;
   try{
    if(peer?.disconnected&&!peer.destroyed){peer.reconnect();return}
    const p=peer=new window.Peer(host?ROOM+code:VISITOR+random(12),{secure:true,debug:0});
    const current=()=>!stopped&&p===peer;
    p.on('open',()=>{
     if(!current())return;
     registration=0;signalTries=0;
     note(host?'房间已创建，等待队友':active.size?'已恢复公网信令':'正在连接房主…')
    });
    p.on('connection',c=>{if(!current()||!host)c.close();else attach(c)});
    p.on('call',m=>m.close());
    p.on('close',()=>{if(current()){peer=null;signalDown()}});
    p.on('disconnected',()=>{if(current())signalDown()});
    p.on('error',e=>{
     if(!current())return;
     if(e.type==='peer-unavailable'&&!host){
      for(const r of pending)remove(r);
      note('房主暂未上线，正在重试…')
     }else if(e.type==='unavailable-id')note('房间码已占用，正在重试…')
    })
   }catch{signalDown()}
  }
  function tick(){
   if(stopped||paused||!scope)return;
   const t=now();
   for(const [who,until] of seats)if(t>=until)seats.delete(who);
   for(const r of pending)if(t-r.created>20000)remove(r);
   for(const r of active.values()){
    if(t-r.seen>15000||r.stall&&t-r.stall>15000)remove(r);
    else if(t-r.sent>2800&&!r.queue.length&&r.dc.bufferedAmount<MAX)write(r,'P')
   }
   if(registration){
    if(t>=registration){
     if(peer&&!peer.destroyed)peer.disconnect();
     signalDown()
    }
    return
   }
   if(!peer||peer.destroyed||peer.disconnected){
    if(t>=nextSignal)register();
    return
   }
   if(!host&&peer.open&&!active.size&&!pending.size&&t>=nextCall){
    try{
     const c=peer.connect(ROOM+code,{label:LABEL,reliable:true,serialization:'raw'});
     if(c)attach(c);else later()
    }catch{later()}
   }
  }
  function kick(who){
   if(!host||stopped||!scope||!ID.test(who)||who===id)return false;
   if(!known(who)&&!active.has(who)&&!seats.has(who))return false;
   remember(who,'',true);seats.delete(who);
   for(const r of [...pending,...active.values()])if(r.id===who)refuse(r,'kick');
   return true
  }
  function retry(){
   if(stopped||banned||!scope)return false;
   paused=false;callTries=signalTries=nextSignal=nextCall=0;
   tick();return true
  }
  function close(){
   if(stopped)return;
   stopped=true;clearInterval(watch);
   for(const r of [...pending,...active.values()]){
    if(!host&&r.phase==='live')write(r,'L');
    remove(r,true)
   }
   for(const r of retiring){clearTimeout(r.retire);r.conn.close()}
   retiring.clear();seats.clear();peer?.destroy();peer=null
  }
  async function boot(){
   if(stopped)return;
   if(typeof host!=='boolean'||typeof code!=='string'||!/^[0-9A-F]{12}$/.test(code)||typeof id!=='string'||!ID.test(id)){
    note('房间码或联机身份无效');return
   }
   if(typeof window.Peer!=='function'||!window.crypto?.subtle||typeof RTCPeerConnection==='undefined'){
    note('当前环境不支持安全直连');return
   }
   scope=hex(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes([ROOM,host,code,id].join('|')))));
   if(stopped)return;
   cache();watch=setInterval(tick,350);note('正在注册公网信令…');tick()
  }
  queueMicrotask(()=>boot().catch(()=>note('无法建立联机身份')));
  return {send,close,kick,retry,connected:who=>active.has(who),peers:()=>[...active.keys()]}
 }
 return Object.freeze({open})
})();
