'use strict';
const Wish18=(()=>{
 const parts=['兵器','衣袍','轻靴','玉佩'],mods=['攻击','气血','防御','暴击'];
 const make=()=>({slot:-1,stat:0,bar:0,total:0,goods:[],gifts:Array(12).fill(0)});
 const info=d=>d.wish18??=make();
 const int=(x,n)=>Number.isInteger(x)&&x>=0&&x<=n;
 function valid(d){
  const a=d.wish18;
  return a===undefined||!!a&&int(a.slot+1,4)&&typeof a.slot==='number'&&int(a.stat,3)&&int(a.bar,59)&&int(a.total,1e9)&&
   Array.isArray(a.goods)&&a.goods.length<=12&&a.goods.length<=a.total&&a.goods.every(v=>Array.isArray(v)&&v.length===4&&int(v[0],3)&&int(v[1],3)&&int(v[2],60)&&v[2]>0&&[3,4].includes(v[3]))&&
   Array.isArray(a.gifts)&&a.gifts.length===12&&a.gifts.every((g,z)=>int(g,15)&&(!g||((d.after||0)&(1<<z))))
 }
 function kill(d,m){
  const a=d.wish18;if(!a||a.slot<0||a.goods.length>=12)return;
  a.bar+=m.boss?(sc.raid?.night?24:15):m.elite?5:1;
  if(a.bar<60)return;
  a.bar-=60;a.total++;
  const q=a.total%3?3:4;
  a.goods.push([a.slot,a.stat,Math.min(60,Math.max(1,m.lv)),q]);
  if(enabled)Chime18.win("quest");
  toast('祈签应验 · '+(q===4?'绝品':'玄品')+parts[a.slot]+'　Home 领取',gold);save()
 }
 function take(a){
  if(!a.goods.length||s.gear.bag.length>=80){toast('请先腾出一个行囊位置');return}
  const [slot,stat,level,q]=a.goods[0];
  const item=Gear.roll(level,q);item.slot=slot;item.bonus=stat;item.lock=true;
  a.goods.shift();const name=Gear.take(s,item);save();toast(name+' · 已锁定',mint);if(enabled)Chime18.win('quest')
 }
 function panel(){
  const a=info(s),n=a.goods.length,next=a.goods[0];
  frame('祈签寻宝','击败妖怪，积满六十点愿力。原有掉落照常结算。');
  box(166,146,491,481,'#102938','#648486');
  brush('一　选定部位',190,181,24,gold,'left');
  for(let i=0;i<4;i++){
   let x=187+i*115;
   Gear.icon(c,x+50,244,65,Gear.art(s,{slot:i}),4);
   btn(x,292,101,41,parts[i],()=>{a.slot=i;save()},a.slot===i?'gold':'normal',17)
  }
  rule(190,360,440);brush('二　指定基础词条',190,393,24,gold,'left');
  for(let i=0;i<4;i++)btn(187+i*115,421,101,41,mods[i],()=>{a.stat=i;save()},a.stat===i?'jade':'normal',17);
  txt('换目标保留愿力，旧签不变。上图按角色等级预览。',190,501,16,cream);
  txt('附加词条随机。装备等级取最后击败的怪物等级。',190,530,16,muted);
  btn(188,562,205,42,'暂停积攒',()=>{a.slot=-1;save()},a.slot<0?'off':'normal',16);
  btn(426,562,205,42,'查看百器谱',()=>openPanel('armory'),'normal',16);
  box(673,146,439,481,'#1b2738','#a88d64');
  const nextTier=a.total%3===2?'绝品':'玄品';
  brush(a.slot<0?'签筒未启':parts[a.slot]+' · '+mods[a.stat],698,186,29,gold,'left');
  txt('下一签 '+nextTier,1085,186,17,mint,'right');
  bar(699,226,384,17,a.bar/60,'#ffdd85','#bd7242');
  txt('愿力  '+a.bar+' / 60',699,264,17,cream);txt('累计 '+a.total+' 签',1084,264,16,muted,'right');
  txt('小妖 +1　精英 +5　首领 +15　夜战首领 +24',695,309,16,mint);
  txt('召唤物不计。每第三签必出绝品。',695,340,16,cream);
  rule(696,371,386);
  txt('签匣　'+n+' / 12',697,404,20,gold,'left',true);
  txt(n>=12?'已满，先领取再继续':'领取时自动锁定',1084,404,15,muted,'right');
  if(n){
   txt((next[3]===4?'绝品':'玄品')+' '+parts[next[0]]+'　'+next[2]+' 级　·　'+mods[next[1]],697,458,21,cream,'left',true);
   txt('按先后顺序领取，满包时留在签匣。',697,502,16,muted)
  }else{
   txt('暂无应验的签',697,460,21,cream);txt('选定部位后就可以出发了。',697,502,16,muted)
  }
  btn(697,555,385,48,n?'领取最早一签':'查看掉落地点',()=>n?take(a):openPanel('forage'),n?'gold':'jade',18)
 }
 function hud(){
  const a=s.wish18;
  if(!a||a.slot<0||sc.room===4||menu)return;
  btn(28,515,234,32,'Home　'+parts[a.slot]+' '+a.bar+'/60'+(a.goods.length?'　待领 '+a.goods.length:''),()=>openPanel('wish18'),a.goods.length?'gold':'normal',15)
 }
 function setup(){
  if(sc.room<6||sc.room>9||!((s.after||0)&(1<<sc.zone)))return;
  const bit=1<<(sc.room-6);
  if((s.wish18?.gifts[sc.zone]||0)&bit)return;
  sc.present={x:clamp(p.x+157,80,sc.width-75),y:G,bit}
 }
 function pickup(){
  const g=sc.present;if(!g||Math.abs(p.x-g.x)>50||Math.abs(p.y-g.y)>72)return;
  const a=info(s),z=sc.zone;
  if(!(a.gifts[z]&g.bit)){
   a.gifts[z]|=g.bit;s.pots+=2;
   float(g.x,g.y-115,BOOK[z].npc+' · 金疮药 +2',mint,17);sound('pot');save()
  }
  sc.present=null
 }
 function draw(){
  const g=sc.present;if(!g)return;
  const y=g.y-32+3*Math.sin(live*3);
  shadow(g.x,g.y,19);Gear.icon(c,g.x,y,48,'pot');
  banner(BOOK[sc.zone].npc+'的回礼',g.x,y-51,mint,16)
 }
 return {valid,kill,panel,hud,setup,pickup,draw}
})();
