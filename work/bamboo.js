/* 青篁坞 · 三层竹栈道。三种玩法共用一套地形。 */
;(() => {
 'use strict';
 const ROAD=8640, END=8390, MID=438, TOP=300, LIMIT=32;
 const cables=[[1140,3160],[4230,6580]], bells=[811,2315,3840,5510,7030,7945];
 const merchants=[550,3530,6920];
 const middle=[[328,1215],[1640,2090],[2450,2870],[3350,4320],[4810,5160],[5700,6270],[6790,8400]];
 const high=[[604,2020],[2110,3470],[3560,4930],[5020,6480],[6570,8400]];
 const raids=[[0,0,0],[1,0,1],[2,1,0],[0,2,1,0]];
 const names=['竹栈道','竹栈送药','守住山门'], tiers=['下层','中层','上层'];
 const {sin,cos,abs,min,max,round,floor,ceil,PI}=Math;
 const ink='#14242a',brass='#d7a85c',golden='#ffe295',aqua='#8ef2dd',pale='#fff1cc';
 let choice=0;
 const fresh=()=>({paw:0,delivery:[0,0],defense:[0,0]});
 const book=()=>s.bamboo??=fresh();
 function valid(d){
  const a=d?.bamboo;
  if(a===undefined)return true;
  const pair=v=>Array.isArray(v)&&v.length===2&&v.every(n=>Number.isSafeInteger(n)&&n>=0&&n<=1e10)&&((v[0]===0)===(v[1]===0));
  return !!a&&typeof a==='object'&&!Array.isArray(a)&&Number.isInteger(a.paw)&&a.paw>=0&&a.paw<64&&pair(a.delivery)&&pair(a.defense)&&a.delivery[1]<=LIMIT*100;
 }
 const title=()=>names[sc?.bamboo?.mode??choice];
 const elapsed=b=>max(0,sc.elapsed-(b.depart??sc.elapsed));
 const cents=n=>(n/100).toFixed(2)+' 秒';
 const price=b=>12-min(6,b.cleared);
 const west=(seconds,i)=>sin(seconds*1.01-i*1.85-.48)>0;
 const vendorX=(a,t)=>a+sin(t*.69+a*.72)*36;
 function start(i){
  if(s.clear<4){toast('点亮桃花津的引魂灯后再来。');return}
  choice=i;enter(1,10);
 }
 function setup(){
  book();
  sc.width=ROAD;sc.gate=END;sc.zone=1;sc.ports=[];sc.platforms=[];sc.patrol=false;
  sc.lv=6;sc.goal=choice===2?raids.length:1;sc.mobs=[];sc.lamps=[];sc.post=0;
  const b=sc.bamboo={mode:choice,depart:choice===1?null:0,ride:null,wind:0,lock:0,wave:0,spawn:0,
    next:1.75,pause:false,cleared:0,restock:[],heard:-1,won:false};
  for(const [segs,y] of [[middle,MID],[high,TOP]])for(const [x,end] of segs){
    // Keep the top run contiguous while limiting the span of each painted beam.
    const n=ceil((end-x)/380);
    for(let j=0;j<n;j++){
      const a=x+round(j*(end-x)/n),right=x+round((j+1)*(end-x)/n);
      sc.platforms.push({x:a,y,w:right-a});
    }
  }
  p.x=choice===2?END-457:177;p.fx=p.x-57;p.y=p.fy=G;p.hang=.1;p.dir=choice===2?-1:1;
  sc.cam=clamp(p.x-526,0,ROAD-W);
  if(choice===2){
    toast('看红箭头换层，别让一只妖越过山门。',golden);
  }else{
    const xs=[915,1495,1833,2290,2490,2700,3010,3830,4580,4890,5190,5640,5910,6240,6630,7350,7660,8010];
    for(let i=0;i<xs.length;i++)blocker(xs[i],i%3);
    b.routes=xs.map((x,i)=>[x,i%3]);
    toast(choice===1?'已背好药包，越过白线开始计时。':'下层退妖减药价，棚顶按 F 乘索。',aqua);
  }
 }
 function blocker(x,i){
  const m=addMob(x,G,i,false,false,0);m.roadblock={x,i};m.home=x;
 }
 function recordRoad(b){
  // Roadblock enemies are the only normal enemies in this room. loot()
  // increments sc.down before removing them, including pet and burn kills.
  while(b.cleared<sc.down){
    const n=++b.cleared;
    if(n<=6)float(p.x,p.y-116,'药价 '+price(b)+' 文',aqua,16);
    if(n%3===0){s.ore++;float(p.x,p.y-147,'锻石 +1',golden,17)}
  }
  if(b.mode!==0)return;
  for(let j=b.restock.length-1;j>=0;j--){
    const r=b.restock[j];
    if(sc.elapsed>r.at&&abs(p.x-r.x)>280){blocker(r.x,r.i);b.restock.splice(j,1)}
  }
  for(const [x,i] of b.routes){
    if(!sc.mobs.some(m=>m.roadblock?.x===x)&&!b.restock.some(q=>q.x===x))b.restock.push({x,i,at:sc.elapsed+26});
  }
 }
 function buy(b){
  const n=price(b);
  if(s.gold<n){toast('还差 '+(n-s.gold)+' 铜钱。');return}
  s.gold-=n;s.pots++;sound('coin');float(p.x,p.y-110,'金疮药 +1',aqua);save()
 }
 function finish(b,win){
  if(sc.done||menu||s.hp<=0)return;
  sc.done=true;b.won=win;
  const retryRun=()=>{s.hp=st.hp;s.mp=st.mp;start(b.mode)};
  if(!win){
    sound('lose');
    const tip=b.mode===1?'药汤凉了。试试跳上两座竹棚，在棚顶按 F 乘索。':'有妖溜过了山门。铃亮时按 F，可以定住整队山妖。';
    say(b.mode===1?'来迟一步':'山门失守',[tip,'本次打怪获得的物品和经验会保留。'],'再试一次',retryRun,'回青篁坞');
  }else{
    const row=b.mode===1?book().delivery:book().defense;
    const tm=max(1,round(elapsed(b)*100)),first=row[0]===0,record=first||tm<row[1];
    row[0]++;row[1]=record?tm:row[1];
    const cash=first?240:60,ore=first?5:1,gear=first?Gear.drop(s,8,3):'';
    s.gold+=cash;s.ore+=ore;
    awardExp(first?72:22);sound('win');
    const line=b.mode===1?'茶婆婆：药还烫手呢。你听，山里的咳嗽声停了。':'守门人：算上我身后的影子，进门的还是只有咱俩。';
    say(b.mode===1?'一碗热药':'一妖未漏',[line,(record?'新纪录　':'本次　')+cents(tm)+'　·　最快 '+cents(row[1])+'　·　通关 '+row[0]+' 次',
      cash+' 铜钱、'+ore+' 块锻石、'+(first?72:22)+' 经验'+(gear?'，另得 '+gear:'')+'。'],'再跑一趟',retryRun,'回青篁坞');
  }
  dialog.altFn=()=>village(1);save();
 }
 function raid(b,dt){
  if(b.pause&&!sc.mobs.some(a=>a.hp>0)){
    b.wave++;b.spawn=0;b.pause=false;
    if(b.wave>=raids.length){finish(b,true);return}
    b.next=1.65;sound('gate');s.hp=min(st.hp,s.hp+st.hp*.16);
  }
  if(!b.pause&&(b.next-=dt)<=0){
    const lane=raids[b.wave][b.spawn],x=END-1052;
    const m=addMob(x,[G,MID,TOP][lane],(b.wave+b.spawn)%2,false,false,0);
    m.bx=x;m.speed=81+5*b.wave;m.aggro=true;
    m.name=['闯门狸','偷灯菇'][m.idx];
    m.hp=m.max=round(m.max*.81);
    burst(x,m.y-42,'#ffac74',10);sound('warn');
    b.spawn++;b.pause=b.spawn>=raids[b.wave].length;b.next=2.8-.12*b.wave;
  }
  for(const m of sc.mobs){
    if(m.hp<=0||m.bx===undefined)continue;
    // Keep the engine's attack, stun, burn and ice timers. Their objective is
    // the gate, so a swordsman can intercept them but cannot kite them away.
    if(m.stun<=0)m.bx+=(m.speed*(m.slow>0?.48:1)*(m.attack?.16:1)+min(0,m.knock||0))*dt;
    m.x=m.home=m.bx;
    if(!m.attack){m.dir=1;m.run=m.stun<=0}
    if(m.bx>=END-21){finish(b,false);return}
  }
 }
 function ride(b,dt){
  const a=b.ride,u=min(1,(a.age+=dt)/a.dur);
  p.x=a.x+(a.end-a.x)*u;p.y=MID+(G-MID)*u+76*u*(1-u);
  p.ifr=.8;p.stun=.05;p.run=p.dash=false;p.dir=1;
  p.dashTm=p.vy=p.buffer=p.jumpBuffer=0;p.air=true;
  if(u>=1){
    p.y=G;p.stun=0;p.ifr=.26;p.jumps=0;p.air=false;p.hang=.1;b.ride=null;
    burst(p.x,p.y,'#ace9b1',13);sound('land')
  }
 }
 function useBell(b,i,remote=false){
  if(!west(sc.elapsed,i)){toast('等竹叶朝左飘、铃发光时再按 F。');return}
  if(b.lock>0){toast('风铃还在回响。');return}
  b.lock=6;if(!remote)book().paw|=1<<i;
  if(b.mode===2){
    for(const m of sc.mobs){m.stun=max(3.2,m.stun);m.attack=0}
    toast('铃声镇妖　·　定身 3.2 秒',aqua)
  }else{b.wind=5;toast('借风疾行　·　持续 5 秒',aqua)}
  sound('chest');burst(bells[i],TOP-68,aqua,20);save();
 }
 function tick(dt,guest=false){
  const b=sc.bamboo;if(!b||sc.done||menu||s.hp<=0)return;
  b.wind=max(0,b.wind-dt);b.lock=max(0,b.lock-dt);
  if(!guest&&b.mode===2){raid(b,dt);if(sc.done)return}
  else if(!guest){
    recordRoad(b);
    if(b.mode===1){
      if(b.depart===null&&(p.x>=282||window.Route26?.near(5000,G,4719,700)))b.depart=sc.elapsed;
      if(elapsed(b)>=LIMIT){finish(b,false);return}
    }
  }
  if(b.ride){ride(b,dt);return}
  if(!p.air&&p.y===TOP){
    if(p.run&&!p.attack&&p.stun<=0&&b.mode!==2)p.x=clamp(p.x+p.dir*st.speed*dt*(b.wind>0?1.02:.43),30,ROAD-32);
    const i=bells.findIndex(x=>abs(x-p.x)<104);
    if(i>=0&&west(sc.elapsed,i)&&b.heard!==i){sound('coin');b.heard=i}
    if(i<0||!west(sc.elapsed,i))b.heard=-1;
  }
 }
 function near(){
  const b=sc.bamboo;if(!b||b.ride||sc.done||s.hp<=0)return null;
  const at=(x,y,dist=84)=>abs(x-p.x)<dist&&abs(y-p.y)<29&&!p.air;
  for(let j=0;j<bells.length;j++)if(at(bells[j],TOP,99)){
    const text=b.lock>0?'回响 '+ceil(b.lock)+' 秒':west(sc.elapsed,j)?b.mode===2?'鸣铃定妖':'逆风借力':'等叶片向左';
    return {label:text,fn:()=>useBell(b,j)}
  }
  if(b.mode===2)return null;
  if(at(181,G,88))return {label:'竹栈试炼',fn:()=>openPanel('bamboo')};
  if(at(END,G,219))return b.mode===1?{label:'交药',fn:()=>finish(b,true)}:{label:'回青篁坞',fn:()=>village(1)};
  for(const [x,end] of cables)if(at(x,MID,115))return {label:'乘索去后山',fn:()=>{
    b.ride={x,end,age:0,dur:(end-x)/1080};p.ifr=.24;p.stun=.07;sound('dash');ride(b,0);
  }};
  for(const a of merchants)if(at(vendorX(a,sc.elapsed),G))return {label:'买金疮药 '+price(b)+' 文',fn:()=>buy(b)};
  return null;
 }
 function goal(){
  const b=sc.bamboo;if(!b)return '青篁坞竹栈道';
  if(b.mode===2)return '守门 '+min(4,b.wave+1)+'/4　已拦 '+sc.down+' 只';
  if(b.mode===1)return b.depart===null?'带药向右走　出线计时':(p.x>=END-218?'下层 F 交药':'送药至山门')+' · '+max(0,LIMIT-elapsed(b)).toFixed(1)+' 秒';
  return '退妖 '+b.cleared+'　金疮药 '+price(b)+' 文';
 }
 function paw(x,y,col){
  ellipse(x,y+2,4.8,3.8,col);
  for(let i=-1;i<=1;i++)ellipse(x+5*i,y-4+abs(i)*2,1.9,2.4,col);
 }
 function panel(){
  const data=s.bamboo??fresh(),open=s.clear>=4,count=bells.filter((x,i)=>data.paw&(1<<i)).length;
  frame('青篁坞　·　竹栈道','空格起跳　　S ＋ 空格下落　　F 交互');
  box(162,140,956,185,'#0d2932','#6d8773',6);
  const scale=x=>541+x*.0604;
  for(let i=0;i<3;i++){
    const y=283-i*51,col=[pale,golden,aqua][i];
    brush(tiers[i],190,y,22,col,'left');
    txt(['退妖得锻石，挑担人卖药减价','登竹棚，按 F 滑到后山','铃亮时按 F 借风，跑得更快'][i],258,y,17,'#e6e3c8');
    const segments=[[[0,ROAD]],middle,high][i];
    for(const [x,end] of segments)line(scale(x),y,scale(end),y,col,3);
  }
  for(const [a,end] of cables){
    const x=scale(a),z=scale(end);
    line(x,229,z,280,brass,2);line(z-12,281,z,280,brass,2);line(z-9,271,z,280,brass,2);
    box(x-10,233,20,12,'#563520',brass,1);jewel(x,229,6,golden);
  }
  for(const x of merchants)jewel(scale(x),283,6,'#ffa977');
  bells.forEach((x,i)=>{
    const saved=data.paw&(1<<i);ellipse(scale(x),181,10,10,ink);
    if(saved)paw(scale(x),181,aqua);else jewel(scale(x),181,5,'#819997');
  });
  center('药铺',scale(0),302,15,golden);center('山门',scale(END),302,15,golden);
  txt('已响风铃　'+count+' / 6',1061,155,14,aqua,'right');
  for(let j=0;j<2;j++){
    const x=162+485*j,row=j?data.defense:data.delivery,col=j?golden:aqua;
    box(x,339,471,214,j?'#302e2b':'#133338',j?'#977950':'#487c73',7);
    brush(names[j+1],x+24,370,29,col,'left');
    txt(j?'四波山妖':'限时 32 秒',x+446,370,17,col,'right',true);
    rule(x+24,393,422,j?'#7c663f':'#4c776f');
    txt(j?'红箭头预告来路，赶在山妖过门前拦下它们。':'走出白线开始计时，赶到最右侧山门。',x+24,420,17,pale);
    txt(j?'三层都要守。上层鸣铃可定身群妖。':'两处滑索可抄近路，落到下层按 F 交药。',x+24,449,17,pale);
    txt(row[0]?'最快  '+cents(row[1])+'　·　通关 '+row[0]+' 次':'尚未通关',x+24,508,16,col);
    btn(x+290,486,156,44,row[0]?'再次挑战':'开始挑战',()=>start(j+1),open?(j?'gold':'jade'):'off');
  }
  txt(open?'每项首次通关可领玄品装备、240 铜钱、5 块锻石和 72 经验。':'点亮桃花津的引魂灯后开放。',168,596,17,pale);
  btn(866,573,250,48,'自由逛栈道',()=>start(0),open?'jade':'off',20);
 }
 function halo(x,y,r,color){
  const v=c.createRadialGradient(x,y,0,x,y,r);
  v.addColorStop(0,color+'bb');v.addColorStop(.42,color+'3d');v.addColorStop(1,color+'00');
  rect(x-r,y-r,r*2,r*2,v);
 }
 function path(fill,edge,...p){
  c.beginPath();c.moveTo(p[0],p[1]);for(let j=2;j<p.length;j+=2)c.lineTo(p[j],p[j+1]);
  c.closePath();c.fillStyle=fill;c.fill();
  if(edge){c.strokeStyle=edge;c.lineWidth=1;c.stroke()}
 }
 function reed(x,bottom,h,w=10){
  const left=x-w/2,y=bottom-h;
  box(left,y,w,h,'#375446',ink,1);
  rect(left+1,y+1,w*.33,h-2,'#7f945e');rect(left+2,y+1,1,h-2,'#b6b577');
  for(let t=y+8;t<bottom-4;t+=39){
    rect(left-1,t,w+2,3,ink);rect(left-1,t-1,w+2,2,'#a0a361');
  }
 }
 function binding(x,y){
  for(let j=0;j<4;j++)line(x-7,y-4+j*2,x+7,y-2+j*2,j%2?'#92602f':'#e4b267',1.9);
 }
 function roof(x,y,w){
  const half=w/2;
  for(let side of [-1,1])reed(x+side*(half-14),G-4,G-y-1,12);
  line(x-half+10,y+52,x-half+65,y+4,'#4d3e23',8);
  line(x+half-10,y+52,x+half-65,y+4,'#4d3e23',8);
  box(x-half-6,y,w+12,15,'#433227',ink,2);
  for(let j=0;j<2;j++){
    const a=y-4+10*j;
    path(j?'#947444':'#aa8c49',ink,x-half,a-4,x+half,a-4,x+half+11,a+7,x-half-11,a+7);
    for(let k=-half;k<half;k+=5){
      const end=x+k+k/half*9;
      line(x+k,a-4,end,a+7+2*sin(k*3),k%2?'#634625':'#c4a564',2);
      line(x+k+1,a-4,end+1,a+4,'#dfbc6c',.9)
    }
  }
  for(let side of [-1,1])binding(x+side*(half-14),y+14)
 }
 function store(){
  const x=99,y=413;
  box(38,y,123,160,'#33291e',ink,4);
  for(let i=0;i<5;i++)for(let j=0;j<4;j++){
    const a=39+i*24,h=459+j*20;
    box(a,h,24,19,'#835635','#37261d',1);rect(a,h,23,2,'#b47e47');ellipse(a+11,h+9,3,2,brass);
  }
  roof(x,y,160);
  box(x-40,y+10,80,35,'#263634',brass,3);brush('药 铺',x,y+28,23,golden);
  box(x-74,G-38,148,34,'#683b23',ink,1);
  box(x-76,G-42,152,8,'#b57841',ink,1);
  for(let j=0;j<4;j++){
    const a=49+j*24;
    ellipse(a,525,10,11,j%2?'#bdc2a3':'#85a096');
    box(a-7,511,14,6,'#853c2b',ink,1);
    jewel(a,525,5,'#b4422b');
  }
  halo(31,464,55,'#ffb554');
  line(31,428,31,499,brass,2);
  ellipse(31,462,15,23,'#d65724');ellipse(31,462,10,23,'#ffad41');
  for(const a of [438,483])box(22,a,18,5,'#3e2c22',brass,1)
 }
 function merchant(x,seconds){
  const y=G+sin(seconds*3+x*.02)*1.5-2;
  ellipse(x,G-3,52,6,'#0a1b28a6');
  for(const side of [-1,1]){
    const a=x+side*47;
    for(const edge of [-1,1])line(a,y-57,a+edge*16,y-27,'#ceaa63',1.6);
    path('#975931',ink,a-18,y-28,a+18,y-28,a+14,y-6,a-14,y-6);
    for(let j=-2;j<=2;j++)line(a+j*6,y-28,a+j*5,y-8,'#cd8845',2);
    for(let j=0;j<5;j++)line(a-16+j*.4,y-25+j*4,a+16-j*.4,y-25+j*4,j%2?'#603422':'#c78d52',1.7);
    for(let j=-3;j<=3;j++){
      c.save();c.translate(a+j*3,y-26);c.rotate(j*.34);
      ellipse(0,-6,3,8,j%2?'#92b65c':'#409164');c.restore()
    }
    ellipse(a+3,y-35,7,7,'#fbc57b');rect(a-1,y-44,9,4,'#cf553e');
    box(a-19,y-31,38,6,'#eebc6a','#463022',2);
    line(x,y-50,a+side*7,y-58,'#372518',6);line(x,y-51,a+side*7,y-59,'#d5aa56',3);
  }
  drawNPC(c,x,y,2,seconds,.83);
  if(abs(p.x-x)>92||p.air||p.y!==G)center('挑药郎',x,G-94,15,golden,true,4)
 }
 function bell(x,i,b,t){
  const y=TOP-2,on=west(sc.elapsed,i),usable=on&&!b.lock;
  const color=on?aqua:'#d9a560',dir=on?-1:1;
  reed(x-47,y,109,10);line(x-45,y-64,x-13,y-96,'#635334',7);
  box(x-58,y-102,81,9,'#675528',ink,2);
  line(x-54,y-100,x+19,y-100,'#d3ba6c',2);binding(x-46,y-98);
  for(let j=0;j<4;j++){
    const q=(t*(.64+.071*j)+j*.72)%1;
    c.save();c.translate(x+dir*(q*154-77),y-88+15*j+5*sin(t*4+j*6));
    c.rotate(dir*(.38+sin(t*3+j)*.32));c.globalAlpha=sin(q*PI)*.94;
    ellipse(0,0,7,1.9,on?aqua:'#aec86d');c.restore()
  }
  if(usable)halo(x,y-57,57+6*sin(t*4),'#5af8d6');
  c.save();c.translate(x,y-98);c.rotate(-dir*(.13+.11*sin(t*4.3-i)));
  line(0,0,0,82,brass,2);jewel(0,13,5,'#cf493a');
  path(on?'#4abca9':'#9a6337',ink,-16,49,-11,43,-9,27,-6,23,6,23,9,27,11,43,16,49);
  box(-16,46,32,6,color,ink,1);line(-6,27,-9,43,on?'#cfedd5':golden,3);jewel(2,36,5,color);
  ellipse(0,55,4,4,'#e76c42');rect(-4,59,8,23,'#bc4030');rect(-2,61,2,20,'#f9a566');
  c.restore();
  if(book().paw&(1<<i))paw(x-31,y-81,aqua);
 }
 function cable(sx,end,b,t){
  const y=MID-99,dy=G-MID,dist=end-sx;
  for(const [col,w,d] of [[ink,5,0],['#ba8952',3,-.7],['#edd591',1,-1.8]]){
    c.beginPath();c.moveTo(sx,y+d);c.quadraticCurveTo(sx+dist/2,y+dy/2+38+d,end,y+dy+d);
    c.strokeStyle=col;c.lineWidth=w;c.stroke()
  }
  for(let j=1;j<10;j++){
    const u=j/10,x=sx+u*dist,a=y+dy*u+76*u*(1-u);
    path(j%2?'#d2703c':'#c7a451',ink,x-6,a,x+6,a+1,x+2-sin(t*2+j)*6,a+14)
  }
  if(sx>sc.cam-140){
    roof(sx-20,MID+18,152);reed(sx-8,MID-3,107);binding(sx-8,y);
    if(b.mode!==2&&!b.ride&&abs(p.x-sx)>=115)banner('靠近滑轮按 F 乘索',sx+(p.x<sx?106:-106),388,golden,16);
  }
  if(end<sc.cam+W+76){
    reed(end,G-4,109);binding(end,G-99);line(end,G-75,end-31,G-7,'#76502c',5)
  }
  const riding=b.ride?.x===sx,x=riding?min(end,p.x+43):sx,u=(x-sx)/dist,a=y+dy*u+76*u*(1-u);
  halo(x,a,24,'#ffbb4e');ellipse(x,a,11,11,ink);ellipse(x,a,8,8,'#cd8c37');ellipse(x,a,4,4,pale);
  if(riding){
    const h=p.y-46;
    line(x,a+5,p.x+27,h,ink,6);line(x,a+5,p.x+27,h,brass,3);
    line(p.x+20,h,p.x+38,h,ink,7);line(p.x+20,h-1,p.x+38,h-1,golden,3);
  }else{
    line(x,a+5,x,a+24,brass,3);line(x-12,a+24,x+12,a+24,ink,7);line(x-11,a+23,x+11,a+23,golden,3)
  }
 }
 function gate(b,t){
  const x=END,y=TOP-4,guard=b.mode===2;
  for(let i=0;i<3;i++)reed(x+12*i,G,305,13);
  for(let j=0;j<3;j++)for(let i=-1;i<3;i++)binding(x+12*j,y+16+i*88);
  box(x-52,y-44,133,12,'#644625',ink,2);line(x-51,y-42,x+79,y-42,'#b0ae62',2);
  box(x-31,y-52,86,36,'#2e3532',brass,3);brush('山 门',x+12,y-34,22,golden);
  for(let j=0;j<3;j++){
    const f=x+33,a=y+j*138;
    path('#983d30',brass,f,a-22,f+64,a-33+3*sin(t*4+j),f+48,a-7,f+64,a+9,f,a+17);
    jewel(f+21,a-4,9,golden);
  }
  if(guard){
    c.globalAlpha=.59+.2*sin(t*6);
    rect(x-25,TOP-82,8,G-TOP+82,'#f84428');line(x-21,TOP-82,x-21,G,pale,2);c.globalAlpha=1;
    banner('不可越线',x+11,214,'#ffb08c');
  }else{
    halo(x+74,G-36,59,'#ffe383');
    drawNPC(c,x+74,G-2,2,t,1);center('茶婆婆',x+74,G-101,16,golden,true,4)
  }
 }
 function draw(ctx,scene,time){
  const b=scene.bamboo;if(!b)return;
  const start=scene.cam,right=start+W,visible=x=>x>start-145&&x<right+145;
  ctx.save();
  if(start<250){
    store();
    if(b.mode===1){
      rect(280,G-105,4,105,grad(0,G-105,G,'#fffbdd00','#fffef3'));ellipse(282,G-3,14,3,'#fef5d7');
      center('起点',282,G-87,14,pale,true,4)
    }
  }
  if(b.mode!==2)for(const a of merchants){const x=vendorX(a,scene.elapsed);if(visible(x))merchant(x,time)}
  for(const [a,end] of cables)if(end>start-80&&a<right+152)cable(a,end,b,time);
  for(let i=0;i<bells.length;i++)if(visible(bells[i]))bell(bells[i],i,b,time);
  if(visible(END))gate(b,time);
  let hint='',col=aqua;
  if(b.mode===2){
    const lane=raids[b.wave]?.[b.spawn],arrow=clamp(END-1052,start+45,right-128);
    if(lane!==undefined){
      const y=[G,MID,TOP][lane]-56+5*sin(time*6);
      for(let j=0;j<3;j++){
        const x=arrow+j*15;
        path(j%2?'#ff653a':'#ffc378','#652d2b',x-9,y-11,x+1,y-11,x+11,y,x+1,y+11,x-9,y+11,x,y)
      }
      hint='下一只　'+tiers[lane]+'　'+max(0,b.next).toFixed(1)+' 秒';col='#ffb382'
    }else if(!scene.done)hint='拦住剩余 '+scene.mobs.length+' 只山妖'
  }else if(b.ride){hint='沿索下山　→';col=golden}
  else if(p.x>7580){hint=b.mode===1?'落到下层，按 F 交药':'下层山门可回村';col=golden}
  else if(p.y===TOP&&!p.air)hint=b.wind?'借风疾行　'+b.wind.toFixed(1)+' 秒':'上层疾行　·　逆风时摇铃';
  else if(p.x<4430)hint='跳上中层竹棚　·　按 F 乘索';
  if(hint&&!menu)banner(hint,start+640,101,col,16);
  ctx.restore()
 }
 window.Bamboo={panel,setup,tick,draw,goal,near,valid,title,start,finish,bells,useBell};
})();
