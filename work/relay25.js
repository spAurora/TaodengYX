'use strict';
// Relay protocol: a single client role/code frame, optional W (waiting), then R (paired).
// Once paired, messages are opaque text, even if the game itself sends "W" or "R".
window.Relay25=(()=>{
 const MAX=32768,QUEUE=524288;
 const issues={
  1009:'中继消息过大',4001:'中继握手超时',4002:'中继协议不匹配',
  4003:'房间码已占用，请新建',4004:'房间不存在或已过期',4005:'房间已有两人',
  4006:'中继消息过于频繁',4007:'对方已离开房间',4008:'等待超时，请重新建房',
  4009:'房间时限已到',4010:'网络拥堵，请重新连接',4011:'中继繁忙，请稍后再试',
  4012:'连接长时间无响应',4013:'中继正在关闭'
 };
 function address(value){
  if(typeof value!=='string')return null;
  const raw=value.trim();
  if(!/^wss?:\/\/[^/]/i.test(raw)||/[\s\\?#@]/.test(raw)||raw.length>512)return null;
  let uri;try{uri=new URL(raw)}catch{return null}
  if(uri.username||uri.password||!['/','/relay'].includes(uri.pathname))return null;
  if(uri.protocol==='wss:'||/^ws:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?(?:\/|$)/i.test(raw))return uri.href;
  return null
 }
 function open(url,host,code,onOpen,onMessage,onStatus,onClose){
  const bytes=new TextEncoder();
  let ws,timer,paired=false,ended=false;
  function stop(reason){
   if(ended)return;
   ended=true;clearTimeout(timer);
   if(ws){
    ws.onopen=ws.onmessage=ws.onclose=ws.onerror=null;
    if(ws.readyState<2)ws.close()
   }
   if(reason)onClose(reason)
  }
  const client={
   send(str){
    if(!paired||ended||ws.readyState!==1||typeof str!=='string')return false;
    const size=str.length>MAX?str.length:bytes.encode(str).byteLength;
    if(size>MAX){stop(issues[1009]);return false}
    if(ws.bufferedAmount+size>QUEUE){stop(issues[4010]);return false}
    try{ws.send(str);return true}catch{stop('中继发送失败');return false}
   },
   close(){stop()}
  };
  // Keep callback timing consistent even for an invalid URL or a blocked constructor.
  queueMicrotask(()=>{
   if(ended)return;
   const target=address(url);
   if(!target)return stop('请填写 wss://域名/relay，本机可用 ws://127.0.0.1:8787/relay');
   if(typeof host!=='boolean'||typeof code!=='string'||!/^[0-9A-F]{12}$/.test(code))return stop('请输入十二位大写房间码');
   try{ws=new WebSocket(target,'taodeng-duo.v1')}catch{return stop('无法连接中继，请检查地址')}
   timer=setTimeout(()=>stop('中继无响应，请检查地址'),12000);
   ws.onopen=()=>{
    if(ws.protocol!=='taodeng-duo.v1')return stop(issues[4002]);
    ws.send((host?'H:':'J:')+code)
   };
   ws.onmessage=ev=>{
    const v=ev.data;
    if(ended)return;
    if(typeof v!=='string')return stop(issues[4002]);
    if(v.length>MAX||bytes.encode(v).byteLength>MAX)return stop(issues[1009]);
    if(paired){onMessage(v);return}
    clearTimeout(timer);
    if(v==='W'&&host){
     timer=setTimeout(()=>stop(issues[4008]),605000);
     onStatus('中继房间已创建，等待队友');return
    }
    if(v!=='R')return stop(issues[4002]);
    paired=true;onOpen()
   };
   ws.onerror=()=>{ /* The subsequent close event carries the protocol status. */ };
   ws.onclose=ev=>stop(issues[ev.code]||(paired?'中继连接已断开':'中继连接失败，请检查地址或证书'));
   onStatus('正在连接双人中继')
  });
  return client
 }
 return {open}
})();
