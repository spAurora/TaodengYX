;(()=>{
 'use strict';
 const {abs,sin,cos,min,max,floor,ceil}=Math;
 const ore=['赤铜','水晶','星髓'],tool=['短柄镐','青铜镐','寒晶镐','陨星镐'];
 const edges=['#ffaf5b','#65ecf3','#e8b1ff'],dark=['#8d3827','#125b83','#6c3da3'];
 const gem=['桃心玉','竹节石','稻金珀','菱花玉','流萤石','潮音珠','风蚀玛瑙','六瓣冰晶','赤炉丹砂','云母片','鬼火萤石','月牙璧'];
 const shades=['#ff94a3','#6bc398','#f5b057','#ffa7cc','#b59afe','#63dbda','#cf8449','#b4deff','#eb6c54','#a6b8ea','#80e0bc','#f5778d'];
 const upgrades=[[6,2,0],[14,7,4],[32,18,8]];
 const orders=[
  [[3,0,0],'金疮药',2,'pots'],[[0,3,0],'锻石',3,'ore'],
  [[0,0,1],'铜钱',45,'gold'],[[8,6,4],'护封符',1,'wards']
 ];
 const cap=9999,delay=90;
 let previous,zone=0;
 const init=d=>d.mine??={pick:0,stock:[0,0,0],album:0,until:{}};
 const int=(v,n)=>Number.isInteger(v)&&v>=0&&v<=n;
 const opened=d=>min(11,floor(d.clear/4));
 function valid(d){
  if(!d)return false;
  const a=d.mine;if(a===undefined)return true;
  const obj=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
  return obj(a)&&int(a.pick,3)&&int(a.album,(2<<opened(d))-1)&&Array.isArray(a.stock)&&a.stock.length===3&&
   ore.every((_,i)=>int(a.stock[i],cap))&&obj(a.until)&&Object.entries(a.until).every(([k,n])=>
    String(+k)===k&&int(+k,(opened(d)+1)*24-1)&&Number.isFinite(n)&&n>=0&&n<=d.play+delay+.01)
 }
 const title=()=>BOOK[sc.zone].name+' · 矿道';
 const goal=()=>tool[init(s).pick]+'　F 对准金心　9 冶炼';
 function nodes(z){
  const a=[];
  for(let i=0;i<16;i++)a.push({x:480+611*i,y:G,kind:[0,1,0,0,1,2,0,1][(i+z)%8]});
  for(let i=0;i<8;i++)a.push({x:785+1222*i,y:G-134-((i+z)%3)*38,kind:i%3===1?1:2});
  return a.map((v,i)=>({...v,id:z*24+i}))
 }
 function setup(){
  const a=init(s);
  for(const k in a.until)if(a.until[k]<=s.play)delete a.until[k];
  sc.width=10240;sc.gate=10115;sc.patrol=false;sc.post=0;sc.lamps=[];sc.mobs=[];
  sc.veins=nodes(sc.zone);
  sc.platforms=sc.veins.slice(16).map(v=>({x:v.x-158,y:v.y,w:316}));
  toast('走到矿脉旁，游标进入金色区域时按 F。按 Alt+9 加工矿料。',gold)
 }
 const wait=(a,v)=>max(0,ceil((a.until[v.id]||0)-s.play));
 const close=v=>!p.air&&abs(v.x-p.x)<106&&abs(v.y-p.y)<26;
 const needle=v=>abs(((sc.elapsed*.63+v.id*.317)%2)-1);
 const radius=a=>.145+a.pick*.032;
 function hit(scene,v){
  if(scene!==sc||menu||!close(v)||s.hp<=0)return;
  const a=init(s),i=v.kind,before=a.stock[i];
  if(wait(a,v))return;
  if(before>=cap){toast('矿袋已满，按 Alt+9 冶炼。');return}
  const error=abs(needle(v)-.5),score=error<radius(a)*.4?2:error<radius(a)?1:0;
  const qty=1+score+(a.pick>=2?1:0)+(a.pick===3&&score===2?1:0);
  a.stock[i]=min(cap,before+qty);a.until[v.id]=s.play+delay;
  let extra='';
  if(i===2&&!(a.album&(1<<sc.zone))){
   const bonus=min(1e12-s.ore,3);
   a.album|=1<<sc.zone;extra='　·　发现'+gem[sc.zone]+'　锻石 +'+bonus;
   s.ore+=bonus
  }
  burst(v.x,v.y-30,edges[i],20,190);sound(score===2?'lamp':'coin');
  sc.lastPick={x:v.x,y:v.y,at:sc.elapsed};
  toast(['敲下','击中玉纹','正中金心'][score]+'　'+ore[i]+' +'+(a.stock[i]-before)+extra,edges[i]);save()
 }
 function near(){
  if(sc?.room!==11||!sc.veins||s.hp<=0)return null;
  const v=sc.veins.find(close);
  if(!v)return null;
  const scene=sc,n=wait(init(s),v);
  return n?{label:'冶炼 · '+n+' 秒再生',fn:()=>openPanel('mine')}:{label:'开采'+ore[v.kind],fn:()=>hit(scene,v)}
 }
 const afford=(a,price)=>price&&price.every((v,i)=>a.stock[i]>=v);
 const cost=price=>price.map((n,i)=>n?ore[i]+n:'').filter(Boolean).join('　');
 function make(i,rank){
  const a=init(s);
  if(i===-1&&a.pick!==rank)return;
  const price=i===-1?upgrades[a.pick]:orders[i][0];
  if(!afford(a,price))return;
  let msg;
  if(i===-1)msg='换上了'+tool[++a.pick];
  else{
   const [,name,n,key]=orders[i],bag=key==='wards'?Vessels.init(s):s;
   if(bag[key]>1e12-n){toast('行囊已满');return}
   bag[key]+=n;msg=name+' +'+n
  }
  price.forEach((v,j)=>a.stock[j]-=v);sound('coin');toast(msg,mint)
 }
 function panel(){
  if(sc!==previous){previous=sc;zone=min(sc.zone,opened(s))}
  const a=init(s),z=zone,nodesHere=nodes(z),used=nodesHere.filter(v=>wait(a,v)).length;
  const progress=a.album.toString(2).split('1').length-1,own=!!(a.album&(1<<z));
  frame('星砂矿道','矿石图录　'+progress+' / 12　·　靠近矿脉按 F　·　洞内存档再读会回到当地村镇');
  chapterTabs(zone,j=>zone=j);
  box(164,198,948,131,'#0c2636','#6c8794');
  c.save();c.beginPath();c.roundRect(166,200,944,127,7);c.clip();
  panorama(z,166,200,944,127,.45,true);
  rect(166,200,944,127,grad(0,200,327,'#0e193680','#091728f9'));
  crystal(228,311,2,1.14,t,shades[z]);c.restore();
  brush(BOOK[z].name+' · '+gem[z],298,231,27,cream,'left',4);
  txt(own?'已珍藏':'首次采到本地星髓可收藏，另赠锻石 3 块。',302,267,16,own?mint:gold,'left',true,sans,3);
  txt('可采 '+(24-used)+' / 24　·　准星入玉纹多得 1 份，入金心多得 2 份。',302,299,16,cream);
  btn(891,233,192,59,sc.room===11&&sc.zone===z?'继续采矿':'进入矿道',()=>{
   if(z>opened(s))return;
   if(sc.room===11&&sc.zone===z)closeMenu();else enter(z,11)
  },'gold',19);
  for(let j=0;j<3;j++){
   const x=164+j*320;
   box(x,342,308,62,'#0c2535','#4c7780');crystal(x+47,395,j,.6,t);
   txt(ore[j],x+100,374,20,edges[j],'left',true);txt('× '+a.stock[j],x+276,374,21,cream,'right',true)
  }
  const lv=a.pick,price=upgrades[lv];
  box(164,418,360,205,'#152d3e','#997c59');
  pick(212,466,.82,-.68);brush(tool[lv],253,455,25,gold,'left');
  for(let i=0;i<4;i++)jewel(430+i*20,455,8,i<=lv?gold:'#4b5966');
  const benefits=['下一阶扩大玉纹和金心','下一阶每次多采 1 份','下一阶正中金心再多 1 份','正中金心一次可采 5 份'];
  center(benefits[lv],344,499,17,mint);
  center(price?cost(price):'矿镐已升至最高阶',344,534,16,cream);
  btn(187,557,314,47,price?'打造'+tool[lv+1]:'陨星镐 · 已满阶',()=>make(-1,lv),afford(a,price)?'gold':'off',17);
  for(let i=0;i<4;i++){
   const [price,name,n]=orders[i],y=418+i*53;
   box(538,y,574,46,'#11293a','#3f6271',6);
   txt(cost(price),554,y+23,16,cream);txt(name+' × '+n,801,y+23,17,gold,'left',true);
   btn(988,y+5,115,36,'冶炼',()=>make(i),afford(a,price)?'jade':'off',16)
  }
 }
 function shape(points,color,edge){
  c.beginPath();
  for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
  c.closePath();c.fillStyle=color;c.fill();if(edge){c.strokeStyle=edge;c.lineWidth=1.5;c.stroke()}
 }
 function lamp(x,y,r,tint){
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,tint+'88');g.addColorStop(1,tint+'00');rect(x-r,y-r,2*r,2*r,g)
 }
 function crystal(x,y,k,size,u,tint){
  const a=tint||edges[k],b=dark[k];
  c.save();c.translate(x,y);c.scale(size,size);lamp(0,-34,76,a);
  for(let j=0;j<5;j++){
   const side=[-1,1,0,-.6,.6][j],h=[51,63,82,44,34][j];
   c.save();c.translate(side*19,0);c.rotate(side*.53);
   shape([-11,-2,-12,-h+20,1,-h,12,-h+17,11,-4,0,0],b,'#0e182c');
   shape([1,-h,12,-h+17,2,-h+25,-12,-h+20],'#ffffdc');
   shape([1,-h,12,-h+17,2,-h+25],a);
   shape([-12,-h+20,2,-h+25,1,-6,-10,-5],grad(0,-h,-3,a,b));
   line(2,-h+24,1,-11,a,1.7);c.restore()
  }
  ellipse(0,-3,44,6,'#111d35');jewel(10,-77,4+sin(u*4+x)*2,'#fffcd4');c.restore()
 }
 function pick(x,y,size,angle){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(size,size);
  box(-5,-27,10,70,'#bf753b','#342137',4);
  shape([-37,-10,-27,-25,-9,-33,15,-32,32,-23,39,-9,17,-18,-10,-19],'#ace2f1','#273042');
  shape([-35,-12,-9,-25,17,-23,38,-10,16,-17,-10,-19],'#5e8baa');
  box(-8,-34,16,21,'#d29a44','#412833',3);jewel(0,-23,6,'#ffebae');c.restore()
 }
 function back(ctx,scene,u){
  const tint=shades[scene.zone];
  rect(-12,-12,W+24,G+24,grad(0,0,G,'#10122b','#316575'));
  for(let i=0;i<3;i++){
   const dx=scene.cam*(.12+i*.15);
   for(let j=floor(dx/210)-1;j<=(dx+W)/210+1;j++){
    const x=j*210-dx,h=215+67*cos(j*2.2+i*5);
    if(!i)lamp(x,325,186,tint);
    shape([x-127,0,x-88,h*.5,x-63,h,x-42,h*.7,x-25,h*.85,x-9,h*1.26,x+8,h*.8,x+30,h,x+73,h*.6,x+129,0],['#265064','#1b364f','#101c33'][i]);
    shape([x-119,G,x-44,G-h*.37,x+11,G-h*.76,x+22,G-h*.32,x+66,G-h*.49,x+126,G],['#254862','#17324b','#10243d'][i]);
    if(i===1&&j%2===0)crystal(x,G-48,scene.zone%3,.75,u,tint)
   }
  }
  // 远处的运矿索道。矿斗的吊轮始终贴着同一根斜索。
  const base=352+28*sin(scene.zone*4)+scene.cam*.01;
  line(-30,base+1,W+30,base-39,'#132637',4);
  for(let k=0;k<4;k++){
   const x=((k*500-scene.cam*.42+u*24+6000)%2000)-160,y=base-x*.03;
   if(x< -50||x>W+50)continue;
   ellipse(x,y,6,6,'#19263a');ellipse(x,y,2,2,'#aac1ce');
   for(const side of [-1,1])line(x,y+4,x+side*24,y+47,'#132637',3);
   if(k%2){shape([x-26,y+46,x-15,y+33,x-4,y+38,x+6,y+29,x+24,y+47],tint)}
   shape([x-35,y+46,x+35,y+46,x+25,y+70,x-25,y+70],'#233544','#131d2e');
   line(x-28,y+54,x+28,y+54,'#436074',2)
  }
  for(let j=floor(scene.cam/560)-1;j<(scene.cam+W)/560+1;j++){
   const x=j*560-scene.cam+215;
   box(x-14,141,28,G-140,'#412d32','#221e34',3);
   line(x-8,177,x-8,G,'#865043',3);
   for(let side of [-1,1]){line(x,282,x+side*108,156,'#251f2d',22);line(x,282,x+side*108,156,'#633e38',13)}
   box(x-282,136,566,26,'#643e38','#1b1c33',2);
   for(let i=0;i<4;i++)line(x-270+15*i,140+i*6,x+270-15*i,140+i*6,i%2?'#432b30':'#855342',1);
   for(let k of [-1,1]){
    box(x-16,210+90*k,32,24,'#3b3b49','#172033',2);
    for(let side of [-1,1])ellipse(x+8*side,210+90*k+12,3,3,'#b6a890')
   }
   for(let i=0;i<3;i++)line(x-7+7*i,331+11*i,x-7+6*i,G-31*i,'#34212c',2);
   const lx=x+122,ly=254+sin(u+j)*2;
   line(lx,157,lx,ly,'#341d2c',3);lamp(lx,ly,133,'#ffab47');
   box(lx-13,ly-19,26,38,'#ffac44','#78392c',10);ellipse(lx,ly,8,16,'#ffed9f');
   for(let k of [-1,1])box(lx-12,ly+k*16-3,24,7,'#7c3523','#361f26',2)
  }
  for(let i=0;i<32;i++)ellipse((i*347+12*sin(i+u))%W,524-(i*83+u*13)%345,1.5,1.5,'#ffe4b89c')
 }
 function draw(ctx,scene,u){
  const a=init(s);
  for(const v of scene.veins){
   const {x,y,kind:i}=v;
   if(x<scene.cam-180||x>scene.cam+W+180)continue;
   const n=wait(a,v);shadow(x,y,52);
   if(n){
    for(let j=-2;j<=2;j++)ellipse(x+j*14,y-6,12,7+3*cos(j*2),'#414759');
    if(!close(v))center(n+' 秒',x,y-37,15,muted,true,3);
    continue
   }
   crystal(x,y,i,1,u);
   if(!close(v)){banner(ore[i],x,y-105,edges[i],15);continue}
   const half=182*radius(a),cy=y-160;
   box(x-97,cy-12,194,24,'#0b192d','#ffdf84',6);
   rect(x-half,cy-8,2*half,16,'#40aa94');rect(x-half*.4,cy-8,.8*half,16,'#ffca52');
   const cursor=x+182*(needle(v)-.5);
   line(cursor,cy-12,cursor,cy+12,'white',3);jewel(cursor,cy-15,6,'#fffada');
   pick(x+68,y-47,.6,-.5+.1*cos(u*4))
  }
  if(scene.lastPick){
   const v=scene.lastPick,u=(scene.elapsed-v.at)/.43;
   if(u<1)pick(v.x+20,v.y-84+42*sin(u*3),1,-.4-1.9*sin(u*3))
  }
 }
 window.Mine={open(z){previous=sc;zone=min(z,opened(s));openPanel("mine")},setup,draw,back,near,panel,valid,title,goal}
})();
