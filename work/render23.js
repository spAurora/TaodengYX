'use strict';
// Rendering policy and bounded, disposable raster surfaces. Physics, hit tests,
// cameras and pointer coordinates always stay in the 1280x720 logical space.
const Render23=(()=>{
 const modes=['auto','native','speed'],pool=new Map(),limit=32*1024*1024;
 let mode='auto',bytes=0,scene=null,width=0,scale=1,layer=null,worldWidth=0;
 let samples=0,sum=0,slow=0,quick=0,last=0,fps=0,shown=false,rate=0;
 function reset(){
  samples=sum=slow=quick=worldWidth=0;layer=null;pool.clear();bytes=0
 }
 function set(value){
  mode=modes.includes(value)?value:'auto';
  putLocal(slotKey+'mode23',mode);reset()
 }
 function init(){
  const current=getLocal(slotKey+'mode23');
  if(modes.includes(current))mode=current;
  shown=getLocal(slotKey+'fps23')==='1'
 }
 function prepare(){
  if(width!==canvas.width){
   reset();width=canvas.width;rate=0
  }
  if(scene!==sc){scene=sc;samples=sum=slow=quick=0}
  scale=Display18.scale();
  if(!worldWidth)worldWidth=mode==='speed'?Math.min(1280,width):width
 }
 function finish(start){
  const now=typeof performance==='undefined'?0:performance.now();
  if(last&&now>last&&now-last<500){
   rate=rate ? .9*rate+.1*(now-last) : now-last;fps=Math.round(1000/rate)
  }
  last=now;
  if(mode!=='auto'||width<=1280||screen!=='game'||menu)return;
  // Include rasterisation and presentation delays. A single scene transition
  // or garbage collection pause must not change the level of detail.
  sum+=Math.min(80,Math.max(now-start,rate>22?rate-3:0));
  if(++samples<20)return;
  const avg=sum/samples;
  slow=avg>21?slow+1:0;quick=avg<14?quick+1:0;
  const levels=[1280,1600,1920,2560,3840],i=levels.indexOf(worldWidth);
  if(slow>=2&&i>0){
   worldWidth=levels[Math.max(0,i-(avg>30?2:1))];slow=quick=0
  }else if(quick>=9&&i>=0&&worldWidth<width){
   worldWidth=Math.min(width,levels[i+1]);quick=slow=0
  }
  samples=sum=0
 }
 function meter(){
  if(!shown)return;
  box(958,538,302,29,'#09192eec','#587a88',6);
  center((fps||'…')+' FPS    场景 '+worldWidth+'    界面 '+width,1109,552,14,mint,true)
 }
 function scenePass(draw){
  if(!worldWidth||worldWidth>=width||!c.canvas?.ownerDocument){draw();return}
  const dst=c,oldScale=scale;
  if(!layer||layer.canvas.width!==worldWidth||layer.isContextLost?.()){
   const surface=document.createElement('canvas');
   surface.width=worldWidth;surface.height=worldWidth*9/16;
   layer=surface.getContext('2d',{alpha:false,willReadFrequently:Frame22.stable()})
  }
  if(!layer||layer.isContextLost?.()){draw();return}
  try{
   c=layer;scale=worldWidth/1280;c.save();c.setTransform(scale,0,0,scale,0,0);
   c.fillStyle='#071621';c.fillRect(0,0,W,H);c.lineCap='round';draw();
  }finally{layer.restore();c=dst;scale=oldScale}
  if(layer.isContextLost?.()){layer=null;draw();return}
  c.drawImage(layer.canvas,0,0,W,H)
 }
 // The sentinel is outside the copied rectangle. Cached artwork never owns
 // game state. Eviction, resize and device loss regenerate it from paths.
 function tile(key,x,y,w,h,draw,keepClicks=false){
  if(!c.canvas?.ownerDocument){draw();return}
  const dst=c,pw=Math.ceil(w*scale),ph=Math.ceil(h*scale);
  key=scale+'|'+key;
  let row=pool.get(key);
  if(row){
   pool.delete(key);bytes-=row.bytes;
   if(row.pen.isContextLost?.()||!Raster21.intact(row.im))row=null
  }
  if(!row){
   const im=document.createElement('canvas');im.width=pw+2;im.height=ph+2;
   const pen=im.getContext('2d',{willReadFrequently:true});
   if(!pen||pen.isContextLost?.()){draw();return}
   const at=clicks.length;
   pen.setTransform(scale,0,0,scale,1-x*scale,1-y*scale);
   pen.lineCap='round';pen.lineJoin=dst.lineJoin;
   try{c=pen;draw()}finally{c=dst}
   if(pen.isContextLost?.())throw new DOMException('Tile lost','InvalidStateError');
   row={im,pen,buttons:keepClicks?clicks.slice(at):null,bytes:im.width*im.height*4};
   Raster21.mark(im)
  }else if(keepClicks)clicks.push(...row.buttons);
  bytes+=row.bytes;pool.set(key,row);
  while(bytes>limit&&pool.size){
   const k=pool.keys().next().value;bytes-=pool.get(k).bytes;pool.delete(k)
  }
  dst.drawImage(row.im,1,1,pw,ph,x,y,pw/scale,ph/scale)
 }
 function appearance(){
  return [p.job,p.look,p.tier,p.awake,p.ranks,p.items20?.map(a=>a?.level),s.costume20?.mask,JSON.stringify(p.style)].join('/')
 }
 function portrait(draw){tile('face'+appearance(),26,24,86,86,draw)}
 function shortcuts(){
  if(inside(10,617,1260,90)){Deck.shortcuts();return}
  const key=[Arts.points(s)>0,sc.zone,s.side[sc.zone],After.done(s,sc.zone)].join('/');
  tile('left'+key,10,617,350,90,()=>Deck.shortcuts(0,4),true);
  tile('right'+key,920,617,351,90,()=>Deck.shortcuts(4,8),true)
 }
 function character(){
  const direct=()=>drawHero(c,p.x,p.y,p,live,1.09);
  if(mode==='native'||p.air||p.hurt||p.dash||p.attack||p.awake||p.ranks?.some(q=>q>0)){direct();return}
  const speed=p.run?[15,17.6,16.4,13.5][p.job]:[3.4,2.8,3.4,4.8][p.job];
  const frames=p.run?16:24,step=Math.PI*2/frames/speed;
  const i=Math.floor(live/step)%frames;
  tile('walk'+[appearance(),p.dir,p.run,p.combo,p.skill,i].join('/'),p.x-120,p.y-162,240,194,()=>drawHero(c,p.x,p.y,p,i*step,1.09))
 }
 function creature(m){
  const size=m.elite?1.32:1;
  if(mode==='native'||m.boss||m.elite||m.attack||m.rage||m.hurt||m.air||m.bounty){
   drawMob(c,m.x,m.y,m,live,size);return
  }
  const loop=2*Math.PI/(m.run?drawMob.gait(m.kind):3.8),frames=m.run?14:18;
  const i=Math.floor((live+(m.phase||0))*frames/loop)%frames;
  const key=['mob',m.zone,m.kind,m.run,m.hp<m.max*.37,i].join('/');
  c.save();c.translate(m.x,m.y);c.scale(m.dir<0?-1:1,1);
  // Resolve c at paint time; the tile renderer draws into its own context.
  tile(key,-89,-142,178,174,()=>drawMob(c,0,0,{...m,dir:1,phase:0},i*loop/frames,1));
  c.restore()
 }
 function fox(){
  const dir=p.scent?p.foxDir||1:p.dir;
  if(mode==='native'){drawFox(c,p.fx,p.fy,dir,live,1);return}
  const j=Math.floor(live*9*18/(Math.PI*2))%18;
  c.save();c.translate(p.fx,p.fy);c.scale(dir,1);
  tile('fox'+j,-65,-75,130,92,()=>drawFox(c,0,0,1,j*Math.PI*2/162,1));c.restore()
 }
 function controls(){
  btn(173,307,214,38,Frame22.stable()?'稳帧模式　开':'稳帧模式　关',()=>{Frame22.toggle();reset()},Frame22.stable()?'jade':'normal',16);
  for(const [i,value] of modes.entries()){
   btn(398+i*171,307,162,38,['自动平衡','原生画质','流畅优先'][i],()=>set(value),value===mode?'gold':'normal',16)
  }
  btn(912,307,196,38,'帧率显示　'+(shown?'开':'关'),()=>{shown=!shown;putLocal(slotKey+'fps23',shown?'1':'0')},shown?'jade':'normal',16);
  const desc=mode==='auto'?'持续掉帧时自动降低场景分辨率，界面保持清晰。':mode==='speed'?'场景最高 1280 × 720，界面使用所选分辨率。':'场景和界面均使用所选分辨率，完整绘制每帧动作。';
  txt(desc+'　稳帧模式可拦截黑帧。',175,364,15,cream)
 }
 return {init,set,prepare,finish,scenePass,portrait,shortcuts,tile,creature,character,fox,meter,controls,
  info:()=>({mode,bytes,items:pool.size,worldWidth,width,fps,shown})}
})();
