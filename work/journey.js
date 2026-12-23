'use strict';
const Journey=(()=>{
 function points(){
  const cam=sc.cam,visible=x=>x>cam-144&&x<cam+W+144;
  for(let citizen of sc.citizens){
   let {x,label,id,kind}=citizen;if(!visible(x))continue;
   shadow(x,G);drawNPC(c,x,G,id,live,1.13);
   banner(label,x,G-135,gold,16);
   if((kind==='task'||kind==='arts'&&s.level>=12&&!s.tier||kind==='seal'&&Vessels.hud(s).full)&&Math.abs(x-p.x)>112)
    center(kind==='task'&&s.side[sc.zone]===2?'✓':'！',x,G-172+Math.sin(3*t)*4,28,'#ffdd51',true,4)
  }
  for(let g of sc.ports){
   if(!visible(g.x))continue;
   const ready=World.ready(g),side=g.tag==='岔'||g.tag==='返';
   FX.gate(c,g.x,G,ready,live);
   banner((g.tag==='左'?'← ':g.tag==='右'?'→ ':g.tag+' · ')+g.label,g.x,G-180,ready?side?'#e8b7ff':mint:'#f6cda9')
  }
  if(sc.post&&visible(sc.post)){
   const x=sc.post,y=G-88,active=sc.rec.post;
   shadow(x,G);box(x-34,y+74,68,14,'#384550','#9b947b',5);
   box(x-23,y,46,79,grad(x,y,y+80,'#386060','#1d2934'),'#bea471',7);
   for(let i=0;i<2;i++)brush('驿碑'[i],x,y+23+i*29,25,active?mint:gold);
   jewel(x,y-13+Math.sin(live*2)*4,8,active?mint:'#ffcc78')
  }
  if(sc.ward&&visible(sc.ward.x)){
   FX.lamp(c,sc.ward.x,G,sc.done,live);banner(sc.done?'灯火如初':'除掉围灯妖',sc.ward.x,G-162,gold)
  }
 }
 function meter(){
   const h=Vessels.hud(s);
   box(26,152,316,32,'#0c1c2cee','#ad8bc3',8);
   txt('2  '+h.label,38,168,15,'#ebcaff','left',true);
   bar(113,158,110,19,h.pct/100,'#e4a0ff','#8733d1');
   center(h.pct+'%',168,168,13,cream,true,2);
   txt('满器 '+h.full,328,168,15,h.full?gold:muted,'right',false,sans,0,96);
   if(hot(26,152,316,32,()=>openPanel('seal')))banner('紫魂充满封印物  ·  U 强化装备',186,207,'#e6c3ff',15)
 }
 function radar(){
   const at=x=>977+x/sc.width*259;
   line(977,98,1236,98,'#739696',3);
   rect(at(sc.cam),93,259*W/sc.width,10,'#bbede244');
   for(let v of sc.citizens)jewel(at(v.x),98,4,v.kind==='seal'?'#efabff':gold);
   for(let v of sc.ports)jewel(at(v.x),98,5,!World.ready(v)?'#8a8b90':v.tag==='矿'?gold:v.tag==='渡'?'#8bc9ff':'岔街巷'.includes(v.tag)?'#e59aff':mint);
   if(sc.shrine)jewel(at(sc.shrine.x),98,6,Shrine.lit(sc.zone)?mint:"#7fc7ff");
   if(sc.post)jewel(at(sc.post),98,5,sc.rec.post?mint:'#c4b999');
   if(sc.room===11)for(let a of sc.platforms)line(at(a.x),100,at(a.x+a.w),100,'#efd996',2);
   if(sc.ward)jewel(at(sc.ward.x),98,6,sc.done?mint:'#ffad57');
   for(let v of sc.lamps)jewel(at(v.x),98,5,v.open?mint:'#ffad57');
   for(let v of sc.mobs)if((v.elite||v.guard||v.boss)&&v.hp>0)jewel(at(v.x),98,4,'#ff7969');
   if(sc.chest&&!sc.chest.open)jewel(at(sc.chest.x),98,5,gold);
   ellipse(at(p.x),98,6,6,'#08202d');ellipse(at(p.x),98,4.5,4.5,'white')
 }
 function map(){
   const z=atlas,d=BOOK[z],book=s.world.records,completed=Object.entries(book).filter(([id,a])=>id>=48&&id<72&&a.done).length;
   frame('十二境舆图','引魂灯 '+Math.floor(s.clear/4)+' / 12　　 怪谈 '+completed+' / 24　　 灯谜 '+Shrine.count(s)+' / 12');
   btn(373,83,105,34,'. 登高图',()=>openPanel('climb'),'jade',16);
   for(let i=0;i<12;i++){
    let x=162+i%6*160,y=138+Math.floor(i/6)*70,sel=i===z,active=i*4<=maxStage(),hv=hot(x,y,151,63,()=>atlas=i);
    c.save();box(x,y,151,63,'#143745',null,8);c.clip();panorama(i,x,y,151,63);
    rect(x,y,151,63,grad(x,y,y+63,active?'#0312190c':'#00151c8a',active?'#011720dc':'#051627f7'));
    center((i===sc.zone?'◆ ':'')+BOOK[i].name,x+75,y+42,19,active?cream:'#9fb2b7',true,4);
    if(i*4+4<=s.clear)jewel(x+136,y+13,6,mint);
    c.restore();box(x,y,151,63,null,sel||hv?'#ffd786':'#577b7e',8);if(sel)box(x+3,y+3,145,57,null,gold,6)
   }
   brush('第'+nums[z]+'章  '+d.title,169,301,25,gold,'left');
   txt('紫线为岔路　·　矿洞连接正街一、三段　·　背街渡口通邻境',1106,300,15,muted,'right');
   const X=[232,410,587,764,941],y=362,y2=464;
   const road=(x,y,x2,y2)=>{line(x,y,x2,y2,'#875984',5);line(x,y,x2,y2,'#f2b9f2',1)};
   road(X[2],y,X[1],y2);road(X[2],y,X[2],y2);road(X[0],y,X[1],y2);road(X[1],y,X[1],y2);road(X[1],y2,X[2],y2);road(X[2],y2,X[3],y);
   line(232,y,1068,y,'#709f90',6);line(232,y,1068,y,'#d7d4a3',1);
   function node(x,Y,r,b=0){
    const id=World.key(z,r,b),a=book[id],here=sc.room<=4&&sc.key===id;
    const ok=!!a||z*4<=s.clear&&(r===4||b===1||!b&&r+z*4<=s.clear);
    const title=World.name(z,r,b),active=a?.post,done=a?.done;
    btn(x-73,Y-23,146,46,title,()=>World.goto(z,r,b,active?'post':''),!ok?'off':here?'gold':done||r===4?'jade':'normal',17);
    center(!ok?'未通行':here?'你在这里':r===4?(z?'驿村':'主城'):(done?'已通行':'可探索')+(active?' · 有驿碑':''),x,Y+39,14,here?gold:active?mint:muted,false,4);
    if(active&&!here&&ok)btn(x+46,Y-34,37,22,'入口',()=>World.goto(z,r,b),'jade',12)
   }
   node(X[0],y,4);for(let i=0;i<4;i++)node(X[i+1],y,i);
   node(X[1],y2,0,1);node(X[2],y2,1,2);
   const to=(z+1)%12;center('→',1073,y,28,gold);
   btn(678,443,130,43,'9 矿洞',()=>Mine.open(z),z*4>s.clear?'off':'jade',16);
   btn(816,443,117,43,'远航渡',()=>openPanel('ferry'),'normal',16);
   btn(940,443,166,43,'下站  ·  '+BOOK[to].name,()=>World.goto(to,4),s.clear<z*4+4?'off':'jade');
   txt('东门走正街，西门通两则怪谈。'+d.maps[2]+'高台有灯谜'+(Shrine.lit(z)?'（已解）':'（蓝色标记）')+'。',166,537,16,cream);
   txt('灯谜气血 +'+8*Shrine.count(s)+'　谜与怪谈攻击 +'+2*Shrine.pairs(s),1103,537,15,mint,'right');
   rule(164,560,946);
   btn(165,578,202,45,'回桃花津  ·  T',()=>village(0));
   btn(380,578,209,45,sc.branch?'重读本篇怪谈':'追踪主线',()=>sc.branch?World.story(sc.done):travel(maxStage()),'jade');
   btn(601,578,224,45,'选看夜巡委托',()=>{openPanel('patrol');patrolZ=z},z*4>s.clear?'off':'normal');
   btn(837,578,274,45,s.clear<4?'首盏灯亮后开启百鬼楼':s.tower>=100?'百鬼楼已通关':'百鬼楼 · 第 '+(s.tower+1)+' 层',tower,s.clear<4||s.tower>=100?'off':'gold',17)
 }
 return {map,radar,points,meter}
})();
