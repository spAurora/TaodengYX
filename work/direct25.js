'use strict';
// Manual WebRTC exchange. No signal server, voice, video, clipboard reads or persistent identifiers.
window.Direct25=(()=>{
 function open(host,invitation,share,onOpen,onMessage,onStatus,onClose){
  if(typeof RTCPeerConnection==='undefined')throw Error('当前运行环境不支持直连，请改用中继');
  const pc=new RTCPeerConnection({iceServers:[{urls:'stun:stun.l.google.com:19302'}]});
  let dc=null,closed=false,timer,gatherTimer,disconnectTimer;
  function parse(str,type){
   const raw=str.trim(),prefix=type==='offer'?'TD25A-':'TD25B-';
   if(!raw.startsWith(prefix)||raw.length>24000)throw Error('请粘贴正确的'+(type==='offer'?'邀请':'回信'));
   const sdp=atob(raw.slice(6));
   if(!sdp.startsWith('v=0')||!/^m=application /m.test(sdp)||/^m=(?!application )/m.test(sdp))throw Error('连接内容无效');
   return {type,sdp}
  }
  function close(){
   if(closed)return;closed=true;
   clearTimeout(timer);clearTimeout(gatherTimer);clearTimeout(disconnectTimer);
   try{dc?.close()}catch{}pc.close()
  }
  function fail(reason){if(closed)return;close();onClose(reason)}
  function deadline(ms){clearTimeout(timer);timer=setTimeout(()=>fail('直连等待超时，请重试或使用中继'),ms)}
  function attach(channel){
   if(dc||closed||channel.label!=='td25'){channel.close();return}
   dc=channel;
   dc.onopen=()=>{if(!closed){clearTimeout(timer);onOpen()}};
   dc.onmessage=e=>{if(!closed&&typeof e.data==='string'&&e.data.length<32768)onMessage(e.data)};
   dc.onerror=dc.onclose=()=>fail('直连已断开')
  }
  pc.onconnectionstatechange=()=>{
   clearTimeout(disconnectTimer);
   if(pc.connectionState==='failed')fail('两端网络无法直连，请改用中继');
   if(pc.connectionState==='disconnected')disconnectTimer=setTimeout(()=>fail('连接已断开'),7000)
  };
  async function publish(){
   try{
    if(host)attach(pc.createDataChannel('td25'));
    else{pc.ondatachannel=e=>attach(e.channel);await pc.setRemoteDescription(parse(invitation,'offer'))}
    if(closed)return;
    await pc.setLocalDescription(host?await pc.createOffer():await pc.createAnswer());
    let published=false;
    function offer(){
     if(closed||published)return;
     if(!/^a=candidate:/m.test(pc.localDescription.sdp)){fail('未获取到直连地址，请检查网络或改用中继');return}
     published=true;clearTimeout(gatherTimer);deadline(300000);
     share((host?'TD25A-':'TD25B-')+btoa(pc.localDescription.sdp))
    }
    if(closed)return;
    pc.onicegatheringstatechange=()=>{if(pc.iceGatheringState==='complete')offer()};
    if(pc.iceGatheringState==='complete')offer();
    else gatherTimer=setTimeout(offer,6500)
   }catch{fail('无法生成直连信息，请检查邀请内容和网络')}
  }
  deadline(15000);queueMicrotask(publish);
  return {close,send(text){
   if(closed||dc?.readyState!=='open'||text.length>=32768)return false;
   if(dc.bufferedAmount>256000&&(text.startsWith('["state"')||text.startsWith('["move"')))return false;
   if(dc.bufferedAmount>1048576){fail('网络拥堵，直连已中止');return false}
   try{dc.send(text);return true}catch{fail('直连发送失败');return false}
  },async answer(str){
   if(!host||closed)return;
   try{await pc.setRemoteDescription(parse(str,'answer'));if(!closed&&!pc.currentRemoteDescription)onStatus('正在直连');if(!closed&&dc?.readyState!=='open')deadline(28000)}
   catch{if(!closed)onStatus('回信格式有误，请重新粘贴好友的回信')}
  }}
 }
 return {open}
})();
