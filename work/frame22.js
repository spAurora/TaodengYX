'use strict';
// The visible canvas is only a presentation surface. Never clear it before a scene is complete.
const Frame22=(()=>{
 let front,back,stage,stable=true,invalid=false,paused=false,started=false;
 let errors=0,kept=0;
 function renew(){
  const next=document.createElement('canvas');
  next.width=canvas.width;next.height=canvas.height;
  const pen=next.getContext('2d',{alpha:false,willReadFrequently:stable});
  if(!pen)throw Error('Cannot create game display');
  stage=next;back=pen;invalid=false;
  next.addEventListener?.('contextlost',e=>{
   e.preventDefault?.();
   if(stage===next)invalid=true
  })
 }
 function attach(){
  stable=getLocal(slotKey+'stable22')!=='0';
  front=canvas.getContext('2d',{alpha:false,willReadFrequently:true});
  canvas.addEventListener('contextlost',e=>{paused=true;keys={};
   // Let the browser restore the front 2D context. Keep the finished scene
   // visible over the discarded surface while simulation is paused.
   if(started&&stage&&!invalid&&!back.isContextLost?.()&&canvas.parentNode){
    stage.style.cssText='position:fixed;inset:0;margin:auto;pointer-events:none';
    canvas.after(stage)
   }});
  canvas.addEventListener('contextrestored',()=>{
   paused=false;
   if(started&&stage&&!invalid&&!back.isContextLost?.())front.drawImage(stage,0,0);
   stage?.remove?.()
  });
  renew();return back
 }
 function toggle(){
  stable=!stable;putLocal(slotKey+'stable22',stable?'1':'0');invalid=true
 }
 function blocked(){
  return paused||front.isContextLost?.()===true
 }
 function healthy(){
  if(invalid||back.isContextLost?.())return false;
  if(!stable||screen!=='game'||menu||!back.getImageData||!stage.ownerDocument)return true;
  // A narrow strip across the always visible mana readout. When fully black,
  // also check the portrait / HP bar before treating it as a discarded bitmap.
  const k=stage.width/1280;
  const lit=(x,y,w)=>{
   const pixels=back.getImageData(Math.round(x*k),Math.round(y*k),Math.ceil(w*k),1).data;
   for(let j=0;j<pixels.length;j+=4)if(pixels[j]+pixels[j+1]+pixels[j+2]>160)return true;
   return false
  };
  return lit(125,84,200)||lit(33,63,280)
 }
 function paint(fn){
  if(blocked())return;
  const startedAt=typeof performance==='undefined'?0:performance.now();
  Render23.prepare();
  const oldHot=clicks;
  try{
   if(invalid||back.isContextLost?.()||stage.width!==canvas.width||stage.height!==canvas.height){
    renew();c=back
   }
   fn();
   if(!healthy()){
    invalid=true;clicks=oldHot;kept++;return
   }
   front.drawImage(stage,0,0);started=true;errors=0;Render23.finish(startedAt)
  }catch(e){
   clicks=oldHot;invalid=true;kept++;
   if(!['InvalidStateError','OperationError','AbortError'].includes(e?.name))throw e;
   if(++errors===1)console.warn('画面资源暂不可用，保留上一帧。',e.message);
   if(errors===2)stable=true
  }
 }
 return {attach,paint,blocked,toggle,stable:()=>stable,held:()=>kept}
})();
