'use strict';
// PeerJS only negotiates the data channel. No room is advertised until open() is called.
if(typeof window!=='undefined')window.Peer25=(()=>{
 const ROOM='tdyx-v25-room-',GUEST='tdyx-v25-guest-',LABEL='tdyx-data-v25';
 const WAIT=300000,CONNECT=30000,MAX=65535,HIGH=49152,LOW=16384;
 const guestId=()=>GUEST+Array.from(crypto.getRandomValues(new Uint8Array(12)),b=>b.toString(16).padStart(2,'0')).join('');
 const reasons={
  'peer-unavailable':'未找到房间，请检查房间码',
  'unavailable-id':'房间码已占用，请重新建房',
  'browser-incompatible':'此环境不支持 WebRTC',
  'webrtc':'直连失败，可改用中继',
  'network':'信令网络已断开',
  'socket-error':'无法连接公网信令服务',
  'socket-closed':'公网信令连接已关闭'
 };
 function open(host,code,onOpen,onMessage,onStatus,onClose){
  let peer=null,link=null,dc=null,closed=false,active=false,phase='start';
  let deadline,watchdog,retry,seen=0,sent=0,blocked=0,queued=0,roomEnd=0;
  const rejected=new Map(),queue=[],encoder=new TextEncoder();
  const size=str=>str.length>MAX?str.length:encoder.encode(str).length;
  function close(reason){
   if(closed)return;
   closed=true;active=false;
   clearTimeout(deadline);clearTimeout(retry);clearInterval(watchdog);
   for(const t of rejected.values())clearTimeout(t);
   rejected.clear();queue.length=0;queued=0;
   if(dc)dc.removeEventListener('bufferedamountlow',pump);
   if(peer)peer.destroy();
   if(reason)onClose(reason)
  }
  const fail=()=>close('直连已断开，请重新联机');
  function alarm(ms,reason){
   clearTimeout(deadline);
   deadline=setTimeout(()=>close(reason),ms)
  }
  function write(frame){
   if(closed)return false;
   if(dc?.readyState!=='open'){fail();return false}
   try{dc.send(frame);sent=Date.now();return true}
   catch{fail();return false}
  }
  function pump(){
   clearTimeout(retry);
   if(closed||!active)return;
   while(queue.length&&dc.bufferedAmount<HIGH){
    const item=queue.shift();queued-=item.bytes;
    if(!write(item.frame))return;
    blocked=0
   }
   if(!queue.length){blocked=0;return}
   if(!blocked)blocked=Date.now();
   retry=setTimeout(pump,60)
  }
  function send(str){
   if(!active||typeof str!=='string')return false;
   const bytes=size(str)+1;
   if(bytes>MAX+1){close('联机消息过大');return false}
   const frame='D'+str;
   if(!queue.length&&dc.bufferedAmount<HIGH)return write(frame);
   // Only replace unsent snapshots / motion. All other packets keep FIFO order.
   const kind=str.startsWith('["state"')?1:str.startsWith('["move"')?2:0;
   if(kind){
    const i=queue.findIndex(item=>item.kind===kind);
    if(i!==-1)queued-=queue.splice(i,1)[0].bytes
   }
   if(queued+bytes>1048576||queue.length>=512){close('网络拥堵，联机已中止');return false}
   queue.push({frame,kind,bytes});queued+=bytes;
   if(queue.length===1)pump();
   return !closed
  }
  function joined(){
   clearTimeout(deadline);
   active=true;phase='active';seen=Date.now();
   watchdog=setInterval(()=>{
    const now=Date.now();
    if(now-seen>CONNECT||blocked&&now-blocked>CONNECT){close('联机超时，已断开');return}
    if(now-sent>=4000&&!queue.length&&dc.bufferedAmount<HIGH)write('P')
   },2000);
   onStatus('双人直连已建立');
   if(!closed)onOpen()
  }
  function data(frame){
   if(closed)return;
   if(typeof frame!=='string'||frame.length>MAX+1||size(frame)>MAX+1){close('联机消息格式异常');return}
   if(active){
    seen=Date.now();
    if(frame==='P')return;
    if(frame[0]!=='D'){close('联机协议不匹配');return}
    onMessage(frame.slice(1));return
   }
   // Ordered channel: the host must admit the guest before either side sends game data.
   if(!host&&frame==='full'){close('房间已满');return}
   if(host&&phase==='join'&&frame==='join'){phase='ack';write('accept');return}
   if(host&&phase==='ack'&&frame==='ack'){joined();return}
   if(!host&&phase==='accept'&&frame==='accept'){if(write('ack'))joined();return}
   close('联机协议不匹配')
  }
  function refuse(other){
   if(closed||rejected.size>=4){other.close();return}
   const release=()=>{
    clearTimeout(rejected.get(other));rejected.delete(other);other.close()
   };
   rejected.set(other,setTimeout(release,8000));
   other.on('error',release);
   other.on('close',()=>{clearTimeout(rejected.get(other));rejected.delete(other)});
   other.on('open',()=>{
    clearTimeout(rejected.get(other));
    try{other.dataChannel.send('full')}catch{release();return}
    rejected.set(other,setTimeout(release,600))
   })
  }
  function attach(conn){
   link=conn;phase='opening';
   if(host)alarm(Math.min(CONNECT,roomEnd-Date.now()),'队友连接超时');
   onStatus('正在建立双人直连');
   conn.on('error',fail);
   conn.on('close',()=>close('队友已离开'));
   conn.on('data',data);
   conn.on('open',()=>{
    if(closed||phase!=='opening')return;
    dc=conn.dataChannel;
    if(!dc.ordered||dc.maxPacketLifeTime!=null||dc.maxRetransmits!=null){close('需要可靠有序的数据通道');return}
    dc.bufferedAmountLowThreshold=LOW;
    dc.addEventListener('bufferedamountlow',pump);
    phase=host?'join':'accept';
    if(!host)write('join')
   })
  }
  function begin(){
   if(closed)return;
   if(typeof host!=='boolean'||typeof code!=='string'||!/^[0-9A-F]{12}$/.test(code)){close('房间码格式无效');return}
   if(typeof window.Peer!=='function'||typeof RTCPeerConnection==='undefined'){close('此环境不支持 WebRTC');return}
   alarm(CONNECT,'公网连接超时，可改用中继');
   onStatus('正在连接公网信令服务');
   if(closed)return;
   try{
    peer=new window.Peer(host?ROOM+code:guestId(),{secure:true,debug:0});
    peer.on('error',err=>{
     if(!active)close(reasons[err.type]||'公网联机失败，可改用中继')
    });
    peer.on('disconnected',()=>{
     // An established WebRTC channel does not require a live signaling socket.
     if(!active)close('公网信令已断开')
    });
    peer.on('close',()=>close('公网连接已关闭'));
    peer.on('call',call=>call.close());
    peer.on('connection',conn=>{
     if(!host||!conn.peer.startsWith(GUEST)||conn.label!==LABEL||conn.serialization!=='raw'||!conn.reliable){
      conn.close();return
     }
     if(link||closed){refuse(conn);return}
     attach(conn)
    });
    peer.on('open',()=>{
     if(closed)return;
     if(host){
      roomEnd=Date.now()+WAIT;alarm(WAIT,'等候超过 5 分钟，房间已关闭');
      onStatus('房间已创建，等待队友')
     }else{
      try{
       const conn=peer.connect(ROOM+code,{label:LABEL,reliable:true,serialization:'raw'});
       if(conn)attach(conn);else fail()
      }catch{fail()}
     }
    })
   }catch{close('无法启动 WebRTC 联机')}
  }
  queueMicrotask(begin);
  return {send,close:()=>close()}
 }
 return Object.freeze({open})
})();
