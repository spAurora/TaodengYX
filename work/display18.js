'use strict';
const Display18=(()=>{
 const sizes=[960,1280,1600,1920,2560,3840];
 const effectKeys=['effects27','allyEffects27'],levels=['原版','精简','华丽'],defaults=[2,1],effectsByRole=defaults.slice();
 let res=1280,win=0;
 function effects(remote=false){return effectsByRole[remote?1:0]}
 function setEffect(role,index){
  effectsByRole[role]=index;
  if(!putLocal(slotKey+effectKeys[role],String(index)))toast('特效已调整，本次设置未能保存')
 }
 function effectControls(role,x){
  const tint=role?mint:gold;
  box(x,491,461,62,'#0d2033',role?'#507e79':'#8b785d',8);
  brush(role?'队友特效':'技能特效',x+62,522,23,tint);
  for(let i=0;i<levels.length;i++){
   const left=x+120+i*113,active=effectsByRole[role]===i;
   btn(left,501,104,42,levels[i],()=>setEffect(role,i),active?(role?'jade':'gold'):'normal',18);
   if(active)jewel(left+17,522,4.5,role?mint:'#804321')
  }
 }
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
  Render23.init();
  for(const [i,key] of effectKeys.entries()){
   const saved=getLocal(slotKey+key);
   effectsByRole[i]=/^[012]$/.test(saved)?Number(saved):defaults[i]
  }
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
  Render23.controls();
  rule(176,381,927);
  const r=canvas.getBoundingClientRect();
  const hint=isNative?(fs?'退出全屏后可调整窗口大小':'可拖动边框调整窗口，过大时自动缩小')+'　·　':'';
  row(402,isNative?'窗口大小':'画面大小',hint+'实际显示约 '+Math.round(r.width*devicePixelRatio)+' × '+Math.round(r.height*devicePixelRatio)+(fs?'　·　全屏':''));
  if(isNative){
   for(let j=0;j<6;j++){
    const n=[0,960,1280,1600,1920,2560][j];
    btn(172+j*158,432,145,46,label(n),()=>windowSize(n),fs?'off':n===win?'jade':'normal',15)
   }
  }else{
   box(172,432,936,46,'#0d2633','#50727e',8);
   center('网页版随浏览器窗口缩放。可在这里切换全屏，或用独立窗口指定宽高。',640,455,17,mint)
  }
  effectControls(0,172);effectControls(1,647);
  btn(172,567,280,52,fs?'退出全屏':'进入全屏',full,'jade',18);
  btn(486,567,286,52,'恢复默认',()=>{
   Render23.set('auto');pixel(1280);
   defaults.forEach((value,i)=>setEffect(i,value));
   if(native()){putLocal(slotKey+'window','0');win=0;if(!fs)windowSize(0)}
  },'normal',18);
  btn(807,567,300,52,'完成',closeMenu,'gold',19)
 }
 return {panel,restore,effects,scale:()=>res/1280}
})();
