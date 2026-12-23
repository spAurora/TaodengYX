'use strict';
const Climb=(()=>{
 const sky='纸鸢天街 竹海听风 白鹭禾仓 百帆灯楼 天萤伞阵 悬潮鲸脊 鹰愁栈道 琉璃雪阁 祝融天索 云中别院 风筝鬼市 红莲飞刹'.split(' ');
 const cave='镜井下街 竹根迷窟 稻人地窖 沉舟暗港 荧菌深庭 龙蜕长廊 沙底王陵 冰封旧驿 地肺熔宫 山腹棋局 白骨当铺 逆悬钟塔'.split(' ');
 const hidden=r=>r===12||r===13;
 const title=(z=sc.zone,r=sc.room)=>(r===12?sky:cave)[z];
 const id=(z,r)=>z*2+r-12;
 const count=n=>(n&1)+((n>>1)&1)+((n>>2)&1);
 const int=(n,k)=>Number.isInteger(n)&&n>=0&&n<=k;
 function valid(d){
  const a=d.climb;if(a===undefined)return true;
  if(!a||!Array.isArray(a.marks)||a.marks.length!==24||!a.marks.every((n,i)=>int(n,15)&&(!n||n>=8&&4*(i>>1)<=d.clear)))return false;
  let u=a.rest;return u===null||Array.isArray(u)&&u.length===4&&int(u[3],7000)&&int(u[0],11)&&hidden(u[1])&&int(u[2],510)&&d.pos[1]===4&&u[0]===d.pos[0]&&a.marks[id(u[0],u[1])]>=8
 }
 function state(){return s.climb??={marks:Array(24).fill(0),rest:null}}
 function saveHere(){
  Fells.saveHere();const a=state();a.rest=hidden(sc.room)?[sc.zone,sc.room,sc.rest||0,Math.round(p.x)]:null
 }
 let page=0;
 function setup(land){
  const {zone:z,room:r,branch:b,width:w}=sc;
  sc.lift=0;
  if(r===3||r>4&&!hidden(r))return;
  let routes=[],points=[],peak=0;
  sc.climb={routes,points,peak:0};
  const slot=id(z,r),night=r===13,street=r<3,town=r===4;
  const put=(x,h,len,theme,route,step)=>{
   const a={x:Math.round(x-len/2),w:len,y:G-h,highway:true,theme,route,step};sc.platforms.push(a);peak=Math.max(peak,h);return a
  };
  const mark=(a,label,to,tag='',need=0,bit=0)=>points.push({x:a.x+a.w/2,y:a.y,label,to,tag,need,bit});
  if(hidden(r)){
   state().marks[slot]|=8;sc.platforms=[];sc.lv=z*4+(night?3:2);
   const height=1344+((z+night*2)%4)*48;
   const stops=[422,Math.round(w*(.48+(z%3)*.02)),w-422];
   const structure=[[0,1,2,3,4,3,2,1,2,3,4],[0,1,2,1,0,-1,-2,-1,0,1,2],[0,1,2,3,2,1,2,3,4,5,4],[0,1,2,3,4,5,6,5,4,3,2]];
   for(let i=0;i<3;i++){
    let list=[],direction=i===2||i===1&&z%2?-1:1,base=stops[i];
    routes.push(list);
    const pattern=structure[i===1?1:[0,2,3][(i+z+night)%3]];
    for(let j=0;j<=10;j++){
      const x=base+direction*pattern[j]*(148+(z+i)%4*6),h=Math.round((height-80)*j/10)+(j>=6?80:0);
      let a=put(x,h, j===10?288:j===5||j===8?256:j===0?208:162+((j+i+z)%4)*14,night?3:2,i,j);list.push(a);
      if(!j){sc.platforms.pop();a.highway=false}
      if(j===3||j===7||j===9&&i===1)addMob(x,a.y,(j+z+i)%3,j===9,false,a.w);
    }
    mark(list[8],'引燃第'+['一','二','三'][i]+'盏',null,'灯',0,1<<i);
    if(i===0)mark(list[5],title(z,25-r),[z,25-r,0,'link0'],'换');
    if(i===2)mark(list[5],title(z,25-r),[z,25-r,0,'link2'],'换');
   }
   const top=routes.map(v=>v[10]);
   for(let i=0;i<2;i++){
    let x=top[i].x+144,span=top[i+1].x+144-x,n=Math.ceil(span/278);
    for(let k=1;k<n;k++){
     let at=x+span*k/n,h=height-((k+z)%3)*31,a=put(at,h,218+(k%2)*18,night?3:2,3,k);
     if(k%3===1)addMob(at,a.y,(k+z+i)%3,false,false,a.w)
    }
   }
   for(let i=0;i<3;i++){
    const g=routes[i][0],R=i===1?4:i===0?0:1,B=i===1?0:i===0?1:2;
    mark(g,World.name(z,R,B),[z,R,B,night!==(B===2)?'summit2':'summit'],'归',z*4+(B===2?1:0));
   }
   mark(top[1],'进入戏台副本',[z,14],'战');
   for(let i of [0,2]){
    let Z=(z+(i?1:11))%12;
    mark(top[i],title(Z,r),[Z,r,0,i?'west':'east'],i?'东':'西',z===0&&!i||z===11&&i?48:Z*4)
   }
   for(let x=810;x<w-520;x+=346)if(stops.every(t=>Math.abs(t-x)>252))addMob(x,G,(z+Math.floor(x/346))%3);
  }else{
   const start=town?[z?1746:3385,z?3760:7290]:[540,Math.round(w*.57),Math.round(w*.855)];
   for(let i=0;i<start.length;i++){
    let list=[],x=start[i],h=0;
    routes.push(list);
    const dir=i?-1:1,theme=town?(i?1:0):[1,0,0,1,3,2,0,1,3,2,0,2][z];
    if(street){
     let low=sc.platforms.filter(a=>!a.highway&&a.y>G-160).sort((a,b)=>Math.abs(a.x+a.w/2-x)-Math.abs(b.x+b.w/2-x))[0];
     x=Math.round(low.x+low.w/2);list.push(low);
     const around=sc.platforms.filter(a=>!a.highway&&a.y<low.y&&Math.abs(a.x+a.w/2-x)<210).sort((a,b)=>b.y-a.y);
     for(let a of around)if(list.at(-1).y-a.y>60)list.push(a);
     let last=list.at(-1);h=G-last.y;x=Math.round(last.x+last.w/2);
    }
    const n=town?8:8+(z+r+b+i)%3,pattern=[[1,1,1,-1,-1,1,1,1,1],[1,1,-1,-1,-1,1,1,1,1],[1,1,1,1,1,-1,-1,-1,1]][(z+i+b+r+2)%3];
    for(let j=list.length;j<n;j++){
      if(j)x+=pattern[j-1]*dir*(148+(j+z)%3*9);
      x=clamp(x,190,w-190);h+=!town&&j<=2?150:124+((j+z+i)%4)*6;
      list.push(put(x,h,j===n-1?272:j%3===1?210:174,theme,i,j))
    }
    const R=(i+Number(b===2||!b&&r===1))%2+12;
    if(i===2)mark(list.at(-1),'进入戏台副本',[z,14],'战');
    else mark(list.at(-1),title(z,R),[z,R,0,town?'bank1':i?'bank2':'bank0'],R===12?'天':'地');
    if(street){
     const head=list.at(-1),span=i===1?-1:1,h0=G-head.y;
     for(let k=1;k<=7;k++){
       const cx=head.x+head.w/2+span*(k*256+Math.sin(k+z)*14);
       const ledge=put(cx,h0+Math.round(89*Math.sin(k*1.24+z+r+b)),k%2?210:244,theme,3,k);
       if(k%2===1||k===6)addMob(cx,ledge.y,Hunt.target(z),false,false,ledge.w)
     }
    }
   }
  }
  sc.climb.peak=peak;
  const targets={west:routes[0].at(-1),east:routes.at(-1).at(-1),bank0:routes[0][0],bank1:routes[1][0],bank2:routes.at(-1)[0],link0:routes[0][5],link2:routes.at(-1)[5],summit:routes[0].at(-1),summit2:routes[1].at(-1),foot:routes[0][0],foot2:routes[1][0]};
  const a=typeof land==='string'&&land.startsWith('rest:')?sc.platforms[+land.slice(5)-1]:targets[land];
  if(a){
   p.x=a.x+a.w/2;p.y=land==='foot'||land==='foot2'?G:a.y;p.fy=p.y;p.fx=p.x-69;
   sc.cam=clamp(p.x-610,0,w-W);sc.lift=Math.max(0,434-p.y);sc.rest=p.y<G?sc.platforms.indexOf(a)+1:0
  }
 }
 function follow(dt){
  if(!sc.climb)return;
  if(!p.air){
   sc.anchor=G-p.y;
   if(hidden(sc.room))sc.rest=sc.platforms.findIndex(a=>a.y===p.y&&p.x>a.x-7&&p.x<a.x+a.w+7)+1
  }
  const target=Math.max(0,Math.min(434-p.y,Math.max((sc.anchor||0)-142,306-p.y)));
  sc.lift=clamp(sc.lift+(target-sc.lift)*(1-Math.exp(-dt*10)),0,Math.max(0,576-p.y));
  if(sc.lift<.15)sc.lift=0
 }
 function near(){
  const a=sc.climb?.points.find(v=>Math.abs(v.x-p.x)<85&&Math.abs(v.y-p.y)<12&&!p.air);
  if(!a)return;
  const k=id(sc.zone,sc.room);
  if(a.bit){
   if(state().marks[k]&a.bit)return;
   return {label:a.label,fn:()=>light(a)}
  }
  return {label:s.clear<a.need?'前路未开':a.label,fn:()=>{
   if(s.clear<a.need){toast(a.need===48?'点亮十二盏引魂灯后首尾相通':a.need%4?'先通第一段正街或第一条背街':'先完成前一章的引魂灯');return}
   World.goto(...a.to)
  }}
 }
 function light(a){
    const k=id(sc.zone,sc.room);
    if(state().marks[k]&a.bit)return;
    state().marks[k]|=a.bit;
    const done=count(state().marks[k])===3;
    Temper.grant(s,done?5:2,'dust');
    if(done)Temper.grant(s,1,k%4,1+Math.floor(sc.zone/4));
    burst(a.x,a.y-65,'#ffdc77',36,218);sound(done?'win':'lamp');
    toast(done?'三灯齐明　·　宝石一枚，洗炼砂 +5':'山灯初明　·　洗炼砂 +2',gold);save()
 }
 function goal(){return '山灯 '+count(state().marks[id(sc.zone,sc.room)])+'/3　·　上层过境　中峰入戏'}

 function draw(){
  if(!sc.climb)return;
  for(const v of sc.climb.points){
   const {x,y,bit,tag}=v;
   if(x<sc.cam-115||x>sc.cam+1395||y+sc.lift<-10||y+sc.lift>868)continue;
   if(bit){
    const lit=!!(state().marks[id(sc.zone,sc.room)]&bit);
    FX.lamp(c,x,y,lit,live);if(!lit&&Math.abs(x-p.x)>85)banner('山灯',x,y-129,gold,14);continue
   }
   let tint=s.clear<v.need?'#a7959f':tag==='战'?'#ffad80':tag==='换'||tag==='地'?'#d7acff':'#8ef6e6';
   c.save();c.translate(x,y);
   let halo=c.createRadialGradient(0,-53,4,0,-53,89);
   halo.addColorStop(0,tint+'99');halo.addColorStop(1,tint+'00');ellipse(0,-53,84,88,halo);
   c.strokeStyle=tint;c.lineWidth=2;c.beginPath();c.ellipse(0,-49,33,49,0,0,Math.PI*2);c.stroke();
   for(let d of [-1,1]){
    for(let [w,h,col] of [[6,99,'#242333'],[2,98,'#c09867']])rect(43*d-w/2,-h,w,h,col);
    line(d*51,-105,d*51,-79,'#dfad60',1);ellipse(d*51,-84,6,10,'#ee6746');line(d*51,-77,d*51,-71,gold,2);
    line(0,-105,d*50,-97,'#603336',10);line(0,-108,d*49,-100,'#f2b571',2);line(d*48,-100,d*61,-108,'#392737',5)
   }
   for(let j=0;j<9;j++)jewel(31*Math.sin(j*2.6+live),-((j*31+live*33)%100),2+(j%3),tint);
   jewel(0,-95,20,'#39293a');brush(tag,0,-95,19,tint,'center',2);
   if(Math.abs(p.x-x)>85||Math.abs(p.y-y)>12)banner(v.label,0,-136,tint,15);
   c.restore()
  }
 }
 function hud(){
  if(Fells.hud())return;
  if(!sc.climb)return;
  const at=G-p.y;
  if(at>210||hidden(sc.room)){
   const y=sc.room===4?169:100;
   let hint=hidden(sc.room)?at<300?'沿灯牌上跳　·　地面可返程':at<825?'高台连跳两次　·　紫门换境':'再往上有猎场　·　; 巡猎':'沿踏板金纹向上　·　F 过门';
   if(near())hint=hidden(sc.room)?'紫门换境　·　中峰入戏':'S + 空格下穿　·　. 登高图';
   if(hot(443,y-14,394,28,()=>openPanel('climb')))hint='点击查看登高图';
   banner('高 '+Math.round(at/10)+' 丈　·　'+hint,640,y,mint,15)
  }else if(sc.room===4&&sc.climb.routes.some(v=>Math.abs(v[0].x+v[0].w/2-p.x)<264)&&!approach()){
   banner('空格跳上屋檐　·　高处有秘境',640,208,mint,15)
  }
 }
 function panel(){
  const a=state(),z=page;
  frame('登高图','十二地　·　双层秘境　　　山灯 '+a.marks.reduce((n,v)=>n+count(v),0)+' / 72');
  for(let j=0;j<12;j++){
   const ready=s.clear>=j*4;
   btn(162+j%2*123,146+Math.floor(j/2)*65,115,53,BOOK[j].name,()=>page=j,ready?z===j?'gold':'normal':'off',17)
  }
  box(427,143,688,374,'#0a1c28','#856e56',10);
  brush(BOOK[z].name+' · 登高路',465,177,25,gold,'left');
  txt('上层两头通邻境，中间可闯戏台',1085,177,16,mint,'right');
  for(let i=0;i<2;i++){
    let y=212+i*104,n=a.marks[z*2+i],r=12+i;
    const color=i?'#d3acff':mint;
    box(450,y,643,91,i?'#30253c':'#163d46','#826951',7);
    txt(title(z,r),468,y+26,21,color,'left',true);
    txt(i?'地宫　·　从第二道树冠向上':'云路　·　从第一道屋脊向上',468,y+62,15,cream);
    for(let j=0;j<3;j++)jewel(766+j*26,y+24,10,n&(1<<j)?gold:'#786765');
    txt('山灯 '+count(n)+' / 3',750,y+62,15,muted);
    btn(863,y+21,105,48,'去起跳点',()=>enter(z,4,0,i?'foot2':'foot'),'jade',16);
    btn(978,y+21,99,48,n?'重访':'未探明',()=>enter(z,r,0,'bank0'),n?'gold':'off',16)
  }
  txt('点一盏得洗炼砂，点齐三盏再得宝石。紫门连通两境。',460,445,17,cream);
  txt('街巷入口、过半与近尾处登高。向两侧跳，能找到追猎目标。',460,480,17,muted);
  rule(169,535,936);
  txt('空格起跳，快到最高点时再按一次能跳得更高。按住 S 再跳可以下穿踏板。',173,562,17,cream);
  btn(169,586,222,44,';  三峰巡猎',()=>Fells.open(z),'gold');
  btn(408,586,222,44,'/  挑战副本',()=>openPanel('raid'),'jade');
  btn(647,586,222,44,'[  玉工坊',()=>openPanel('temper'));
  btn(886,586,222,44,']  寻珍簿',()=>openPanel('hunt'))
 }
 return {hidden,title,valid,setup,saveHere,follow,near,draw,hud,panel,goal,light,reset:()=>page=sc.zone}
})();
