// 山脚步道。关卡、攀登路线、峰顶猎场完成后才向数组末端追加。
;(()=>{
 'use strict';
 const {abs,min,max,round,floor}=Math;
 const mid=a=>a.x+a.w/2;
 const gap=(a,b)=>max(a.x-b.x-b.w,b.x-a.x-a.w);
 // 兼容异闻点尚未公开坐标的旧模块，数值按每地两条背街排列。
 const oldMarks=[939,13003,10641,7273,18240,2916,7830,14665,6291,14938,6887,2914,
   15389,11644,6318,17242,9193,5874,948,13974,17955,6885,10836,3300];
 const gold=['#ffd69b','#bee597','#ffd26a','#95edce','#cbb8ff','#93ecee','#f9c981','#d4f7ff','#ffb87d','#ffe3a1','#7de9d6','#ffad7d'];
 function setup(){
  if(sc.room>3||sc.footholds)return;
  const src=sc.platforms,old=src.slice(),deck=sc.footholds=[],arena=sc.room===3;
  const base=old.filter(a=>!a.highway&&a.y>G-160).sort((a,b)=>a.x-b.x);
  const height=G-408,local=old.filter(a=>a.y>=height-135);
  const route=(sc.climb?.routes||[]).flat().filter(a=>a.y>=height-136);
  const cleared=[];
  function reserve(x,y,padY,padX){if(x>0)cleared.push({x,y,padY,padX})}
  for(const a of sc.ports)reserve(a.x,G,410,121);
  for(const a of [...sc.lamps,sc.chest,sc.shrine,sc.ward])if(a)reserve(a.x,a.y,187,84);
  reserve(sc.post,G,246,85);
  if(sc.branch===1)for(const k of [.113,.239,.421])reserve(round(sc.width*k),G,207,184);
  if(sc.branch)reserve(window.Traces?.point?.()??oldMarks[sc.zone*2+sc.branch-1],G,224,113);
  const id=sc.zone*23+sc.room*7+sc.branch*47;
  function free(a){
   if(a.x<255||a.x+a.w>sc.width-255)return false;
   for(const v of cleared)if(abs(mid(a)-v.x)<a.w*.5+v.padX&&abs(v.y-a.y)<v.padY)return false;
   for(const v of route)if(abs(v.y-a.y)<183&&gap(v,a)<68)return false;
   for(const v of local){
    const dy=abs(v.y-a.y),dx=gap(a,v);
    if(dy<96&&dx<25||dy<116&&dx< -28)return false
   }
   return true
  }
  // 平台的支点永远是已存在且低一层的板。输出仅含坐标和外观索引，
  // 不改原关卡的怪物、奖励和驿碑，也不占用升降台的 route / step 编号。
  function place(center,h,w,band,variants){
   for(const [offset,dh,dw] of variants){
    const a={x:round(center+offset-(w+dw)*.5),w:w+dw,y:G-h-dh,foot:band};
    if(a.w<126||!free(a))continue;
    if(band>1){
     let best=null,cost=Infinity;
     for(const v of local){
      const rise=v.y-a.y;
      if(rise<96||rise>148||gap(a,v)>83)continue;
      const weight=abs(mid(a)-mid(v))+max(0,rise-128);
      if(weight<cost){best=v;cost=weight}
     }
     if(!best)continue;
     a.base=src.indexOf(best)
    }
    src.push(a);local.push(a);deck.push(a);return a
   }
  }
  for(let i=1;i<base.length;i++){
   const first=base[i-1],second=base[i],k=(id+i*17)%11;
   const left=first.x+first.w,right=second.x,span=right-left;
   const center=(left+right)*.5;
   if(arena&&i%2===0){
    place(center,241,172,2,[[0,0,0]]);continue
   }
   if(span<176)continue;
   const width=min(190,2*floor((span-50)*.5)),h=arena?108:99+k%4*5;
   place(center,h,width,1,[[0,0,0],[-25,0,-50],[25,0,-50]])
  }
  if(arena)return;
  for(let i=1;i<base.length;i++){
   const a=base[i-1],b=base[i],k=(id+i*17)%11;
   // 中层顺着已有檐口留出的空隙错开，避免把三层铺成整齐的天花板。
   const center=(a.x+a.w+b.x)*.5,side=k%2===0?1:-1;
   const x=center+(side>0?43:-20);
   place(x,232+k%4*6,164+k%3*12,2,[
    [0,0,0],[side*47,1,-12],[-side*47,1,-12],[side*94,-2,-22],
    [-side*94,-2,-22],[side*151,6,-26],[-side*151,6,-26]
   ])
  }
  for(let i=1;i<base.length-1;i++){
   const k=(i+id)%7;
   if(k===1||k===4||k===5)continue;
   const h=363+k%3*7,x=mid(base[i])+(k%2?-125:163);
   place(x,h,168,3,[[0,0,0],[68,3,-16],[-68,-7,-12]])
  }
 }
 // 碰撞表面由地形画布绘制。踏板铜扣静止，和天路的风铃、引导箭头区分开。
 function draw(c,room){
  if(!room.footholds?.length||room.lift>561)return;
  const color=gold[room.zone];
  c.save();
  for(const a of room.footholds){
   const x=mid(a),y=a.y;
   if(x<room.cam-37||x>room.cam+1317||y+room.lift>720)continue;
   c.save();c.translate(round(x),y);
   c.fillStyle='#192c32';c.fillRect(-18,4,36,8);
   c.fillStyle=color;c.fillRect(-17,5,34,1);c.fillRect(-17,10,34,1);
   for(let i=0;i<a.foot;i++){
    c.save();c.translate(8*(i-(a.foot-1)/2),8);c.rotate(Math.PI/4);
    c.fillRect(-2,-2,4,4);c.restore()
   }
   c.restore()
  }
  c.restore()
 }
 window.Footholds={setup,draw}
})();
