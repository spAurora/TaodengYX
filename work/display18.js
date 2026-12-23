'use strict';
const Display18=(()=>{
 const sizes=[960,1280,1600,1920,2560,3840];
 let res=1280,win=0;
 const native=()=>!!window.chrome?.webview?.postMessage;
 const label=n=>n?n+' × '+n*9/16:'适应屏幕';
 function pixel(n){
  res=n;if(canvas.width!==n||canvas.height!==n*9/16){canvas.width=n;canvas.height=n*9/16;}mouse.x=mouse.y=-1;
  putLocal(slotKey+'pixels',String(n))
 }
 function windowSize(n){
  if(!native()||document.fullscreenElement)return;
  win=n;putLocal(slotKey+'window',String(n));window.chrome.webview.postMessage('resize:'+n)
 }
 function restore(){
  const r=Number(getLocal(slotKey+'pixels')),size=Number(getLocal(slotKey+'window'));
  if(sizes.includes(r)&&r!==res)pixel(r);
  if(native()&&sizes.includes(size))windowSize(size)
 }
 function panel(){
  const isNative=native(),fs=!!document.fullscreenElement;
  frame('画面设置','保持 16 ∶ 9　·　设置保存在本机');
  function row(y,head,detail){
   brush(head,173,y,25,gold,'left');txt(detail,1105,y,16,muted,'right')
  }
  row(161,'渲染分辨率','当前 '+label(res)+'　·　提高分辨率可让文字与特效更清晰');
  for(let i=0;i<sizes.length;i++){
   const n=sizes[i];
   btn(173+(i%3)*318,192+Math.floor(i/3)*61,298,49,label(n),()=>pixel(n),n===res?'gold':'normal',18)
  }
  btn(173,314,228,39,Frame22.stable()?'稳帧模式　开':'稳帧模式　关',Frame22.toggle,Frame22.stable()?'jade':'normal',17);
  txt('移动时闪黑建议开启。高分辨率下较慢时可降低分辨率或关闭。',418,333,16,cream);
  rule(176,366,927);
  const r=canvas.getBoundingClientRect();
  row(402,isNative?'窗口大小':'画面大小','实际显示约 '+Math.round(r.width*devicePixelRatio)+' × '+Math.round(r.height*devicePixelRatio)+(fs?'　·　全屏':''));
  if(isNative){
   for(let j=0;j<6;j++){
    const n=[0,960,1280,1600,1920,2560][j];
    btn(172+j*158,432,145,46,label(n),()=>windowSize(n),fs?'off':n===win?'jade':'normal',15)
   }
   txt(fs?'退出全屏后可调整窗口大小。':'窗口会自动缩小至当前桌面可用范围内。也可以直接拖动窗口边框。',175,512,17,mint)
  }else{
   box(171,431,941,85,'#0d2633','#50727e',8);
   center('网页版随浏览器窗口缩放。可在这里切换全屏，或用独立窗口指定宽高。',640,474,18,mint)
  }
  btn(172,567,280,52,fs?'退出全屏':'进入全屏',full,'jade',18);
  btn(486,567,286,52,'恢复默认',()=>{pixel(1280);if(native()){putLocal(slotKey+'window','0');win=0;if(!fs)windowSize(0)}},'normal',18);
  btn(807,567,300,52,'完成',closeMenu,'gold',19)
 }
 return {panel,restore,scale:()=>res/1280}
})();
