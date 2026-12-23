// 桃灯夜行 · 并肩守灯。只接收两个职业编号、主题与按键。房主按固定时步结算。
;(()=>{
'use strict';
const maps=['青篁禅院','碧潮龙宫','红月宴殿'];
const keys=['J','K','L','U','I','O','7','8','9'];
// 名称、图标编号、内力、冷却、可瞄准距离。按职业和快捷键索引，不依赖单机招式或角色数据。
const book=[
 [['斜月斩',0,0,.34,180],['穿竹剑',1,9,1.7,325],['回澜汲血',2,16,4,234],['刻月印',7,12,4,425],['双锋齐鸣',22,25,16,0],['飞剑护友',5,14,8,0],['剑幕截流',10,19,10,0],['断碑斩',11,20,6,251],['天河剑阵',3,33,13,527]],
 [['朱砂符',0,0,.39,607],['焚心火',1,11,1.9,630],['定魂霜',4,17,4.8,575],['雷篆',5,12,4,610],['甘露阵',22,24,12,0],['霜影退',8,13,8,0],['清心咒',23,15,12,0],['连环雷',3,20,6,610],['九天焚印',20,34,13,615]],
 [['穿林箭',0,0,.32,720],['并翎',1,10,1.8,725],['绊足藤',9,16,4.8,665],['猎星印',6,12,4,745],['并肩疾射',21,23,16,0],['燕返',12,10,6,700],['拦天网',8,18,9,0],['破军狙',18,22,6,781],['流星雨',3,31,12,713]],
 [['探云手',0,0,.29,161],['狮子吼',1,9,2.4,266],['擒风手',5,14,3.9,379],['碎岩印',4,12,4,258],['铁壁同心',21,22,15,0],['追星肘',6,10,5,352],['金钟罩',16,17,11,0],['五响拳',19,20,5.6,197],['伏虎撼山',3,32,12,408]]
];
const column=i=>book.map(row=>row.map(a=>a[i]));
const names=column(0),icons=column(1),cost=column(2),cool=column(3);
const {abs,min,max,hypot,round,sign,sin,cos}=Math,cap=(x,l,h)=>min(h,max(l,x)),unit=x=>cap(x,0,1);
const G=576,limit=180,dt=1/60,sec=x=>round(x*100)/100,binary=(m,k)=>(m&(1<<k))!==0;
function create(job0,job1,zone){
 if(![job0,job1].every(j=>Number.isInteger(j)&&j>=0&&j<=3)||!Number.isInteger(zone)||zone<0||zone>2)throw RangeError('职业或主题无效');
 const chapter=[1,5,11][zone],species=[[1,4,3],[5,3,11],[11,8,10]][zone];
 const platforms=[
  [[84,437,248],[948,437,248],[495,287,290]],
  [[53,417,308],[919,417,308],[536,305,208]],
  [[118,435,239],[923,435,239],[444,300,392]]
 ][zone].map(([x,y,w])=>({x,y,w}));
 let t=0,carry=0,wave=0,wait=0,next=0,done=0,uid=0,msg='',until=0;
 let mobs=[],shots=[],zones=[],fx=[],sparks=[],tasks=[];
 const players=[job0,job1].map((job,i)=>{
  const health=[1420,1180,1250,1620][job];
  return {i,job,x:526+i*228,y:G,vx:0,vy:0,dir:i?-1:1,hp:health,max:health,mp:125,maxmp:125,
   cd:Array(9).fill(0),pot:3,potCd:0,dashCd:0,dash:0,air:false,jumps:0,drop:0,run:false,lock:0,taunt:0,
   skill:0,castDir:1,anim:0,guard:0,buff:0,haste:0,ifr:1,hurtTm:0,revive:0,help:false,last:0,queue:0,cursor:0,dmg:0,kills:0,saves:0,pending:0,buffer:0}
 });
 const alive=o=>o.hp>0,other=p=>players[1-p.i],dist=(a,b)=>hypot(a.x-b.x,a.y-b.y);
 const later=(delay,run)=>tasks.push({at:t+delay,run});
 function tell(s,d=2.6){msg=s;until=t+d}
 function decay(o,fields){for(const k of fields)o[k]=max(0,o[k]-dt)}
 function event(owner,kind,x,y,X,Y,dir,life=.46){
  fx.push({id:++uid,x,y,X,Y,owner,kind,dir,born:t,life});if(fx.length>12)fx.shift()
 }
 function spark(a,v,side){
  sparks.push({id:++uid,x:a.x,y:a.y,v,side,born:t});if(sparks.length>14)sparks.shift()
 }
 function heal(p,v){
  if(alive(p))p.hp=min(p.max,p.hp+round(v))
 }
 function hurt(p,v){
  if(!alive(p)||p.ifr>0||done)return;
  v=min(p.hp,max(1,round(v*(p.guard>0?.5:1)*(p.job===3?.91:1))));
  p.hp-=v;p.ifr=.54;p.hurtTm=.21;spark(p,v,-1);
  if(!alive(p)){
   p.anim=p.dash=p.revive=p.vx=p.vy=0;p.help=p.run=false;p.y=G;p.air=false;
   tell('靠近倒下的同伴，按住 F 救助',4)
  }
 }
 function revive(p,q,assisted=true){
  q.hp=round(q.max*.42);q.mp=max(q.mp,50);q.revive=0;q.ifr=2.3;q.lock=q.dash=q.hurtTm=0;q.jumps=0;
  event(2,4,p.x,p.y,q.x,q.y,p.dir,.85);if(assisted)p.saves++;tell('同伴归阵，暂时免伤',1.7)
 }
 function hit(p,m,base,tag=''){
  if(!alive(m)||done)return;
  let amount=base*(p.buff>0?1.21:1)*(m.break>0?1.13:1);
  if(m.mark>0&&m.source!==p.i){
   const giver=players[m.source];m.mark=0;amount+=95;
   for(const a of players)if(alive(a)){a.mp=min(a.maxmp,a.mp+6);heal(a,28)}
   event(2,3,giver.x,giver.y,m.x,m.y,sign(m.x-giver.x)||1)
  }
  if(tag==='mark'){m.mark=5;m.source=p.i}
  if(tag==='armor')m.break=3.4;
  if(tag==='freeze'||tag==='root'){m.slow=3.4;if(!m.boss)m.stun=tag==='root'?1.45:1.9}
  if(tag==='stun'&&!m.boss)m.stun=.84;
  const v=min(m.hp,round(amount));
  m.hp-=v;m.hurtTm=.115;m.hate[p.i]+=v;p.dmg+=v;spark(m,v,p.i);
  if(!m.hp)p.kills++
 }
 function spawn(x,idx,elite,boss=false){
  const base=boss?[35200,39400,43700][zone]:(wave===1?2100:2440)*(elite?1.68:1)*(1+zone*.10);
  const hp=round(base),id=++uid;
  mobs.push({id,x,y:G,boss,elite,idx,zone:chapter,kind:boss?chapter:species[idx],hp,max:hp,dir:x>640?-1:1,run:false,
   rage:false,mode:0,target:x>640?1:0,aim:640,ty:G,cd:boss?1.25:.67+idx*.19,wind:0,release:0,len:0,seq:0,
   hurtTm:0,slow:0,stun:0,break:0,mark:0,hate:[0,0],phase:(id*1.71)%6})
 }
 function begin(){
  wave++;wait=0;next=0;shots=[];zones=[];tasks=[];
  if(wave===3){
   spawn(1030,0,false,true);
   tell(['竹笠禅师 · 竹阵合拢时走进青光','镇海蟹将 · 海潮来时登上高台','鬼面将军 · 血契降下时靠拢分伤'][zone],3)
  }else{
   for(const [x,i,strong] of [[55,2,0],[253,0,0],[1027,1,0],[1225,2,0]])spawn(x,i,!!strong);
   if(wave===2)spawn(640,1,true);
   tell(wave===1?'U 刻印，同伴命中可回血回气':'精英领队 · 留意两侧飞弹')
  }
 }
 function zoneAt(x,y,w,h,delay,span,kind,dmg=0,extra={}){
  const a={x,y,w,h,start:t+delay,warn:delay,span,kind,dmg,used:0,...extra};
  zones.push(a);return a
 }
 function bullet(owner,kind,x,y,vx,vy,r,dmg,pierce=false,tag='',blast=0){
  if(shots.length>=34)shots.shift();
  shots.push({x,y,vx,vy,r,dmg,owner,kind,tag,pierce,blast,used:new Set(),life:2.4})
 }
 function shoot(p,k,m,damage,offset=0,pierce=false,tag='',blast=0){
  const x=p.x,y=p.y-45,dx=m.x-x,dy=m.y-(m.boss?73:36)-y;
  const speed=p.job===2?896:660,r=p.job===2?9:13,n=max(1,hypot(dx,dy));
  bullet(p.i,k,x,y+offset,dx/n*speed,dy/n*speed,r,damage,pierce,tag,blast)
 }
 function targets(x,y,r,h=156){
  return mobs.filter(a=>alive(a)&&abs(a.x-x)<=r+(a.boss?36:0)&&abs(a.y-y)<=h+(a.boss?42:0))
 }
 function swing(p,r,v,tag='',h=168){
  for(const m of targets(p.x,p.y,r,h))hit(p,m,v,tag)
 }
 function cross(p,m,distMax,v,tag){
  const x=p.x,d=p.dir;p.x=cap(x+d*min(distMax,abs(m.x-x)+58),27,1253);p.ifr=max(p.ifr,.22);
  for(const a of targets((x+p.x)/2,p.y,abs(p.x-x)/2+46,205))hit(p,a,v,tag)
 }
 function protect(seconds){
  for(const a of players)if(alive(a))a.guard=max(seconds,a.guard)
 }
 function parry(p,r){
  shots=shots.filter(b=>b.owner>=0||hypot(b.x-p.x,b.y-p.y+45)>r)
 }
 // 两人携带同一套按键，U 的印记只能由另一人引爆，I 总是团队支援。
 function cast(p,k){
  const j=p.job,[,,mana,cd,r]=book[j][k],q=other(p);
  if(p.cd[k]>0||p.mp<mana)return false;
  const pool=targets(p.x,p.y,r,j===1||j===2?403:188).sort((a,b)=>dist(a,p)-dist(b,p));
  const m=pool[0];
  if(r&&!m)return false;
  if(m)p.dir=sign(m.x-p.x)||p.dir;
  p.skill=k;p.cd[k]=cd;p.castDir=p.dir;p.lock=(k?.32:cd-.012)*(p.haste>0?.76:1);
  p.anim=.32;p.mp=min(p.maxmp,p.mp-mana+(k===0?5:0));
  const x=m?.x??(alive(q)?q.x:p.x),y=m?.y??(alive(q)?q.y:p.y);
  event(p.i,k,p.x,p.y,x,y,p.dir,k===8?.78:.4);
  if(k===0){
   if(j===1||j===2)shoot(p,k,m,j===1?68:51,0,j===2);
   else for(const a of pool)if((a.x-p.x)*p.dir>=-52)hit(p,a,j===0?60:52);
  }else if(k===3){
   for(const a of pool.slice(0,j===1?3:j===0?2:1))hit(p,a,j===2?108:96,'mark')
  }else if(k===4){
   if(j===0)for(const a of players)a.buff=6;
   if(j===1)zoneAt(p.x,p.y,520,180,0,5,4,0,{pulse:t});
   if(j===2)for(const a of players)a.haste=6.2;
   if(j===3)protect(6)
  }else if(j===0){
   if(k===1)cross(p,m,314,152,'armor');
   if(k===2){swing(p,r,201);heal(p,98)}
   if(k===5){p.x=q.x;p.y=q.y;p.vy=0;p.air=q.air;p.jumps=q.jumps;p.ifr=1.15;protect(2);swing(p,161,105)}
   if(k===6){parry(p,457);protect(3.2);swing(p,190,120)}
   if(k===7)for(const a of pool)hit(p,a,a.hp<a.max*.37?468:314,'armor');
   if(k===8)for(let i=0;i<4;i++)later(.08+i*.21,()=>{for(const a of targets(x,y,247,309))hit(p,a,146,'stun')})
  }else if(j===1){
   if(k===1)shoot(p,k,m,186,0,false,'',142);
   if(k===2)for(const a of targets(x,y,201,223))hit(p,a,174,'freeze');
   if(k===5){p.x=cap(p.x-163*p.dir,30,1250);p.ifr=1.15;parry(p,159);swing(p,194,93,'freeze')}
   if(k===6)for(const a of players)if(alive(a)){a.mp=min(a.maxmp,a.mp+42);heal(a,96)}
   if(k===7)for(let i=0;i<4;i++){
    const a=pool[i%pool.length];later(i*.105,()=>hit(p,a,87,'stun'))
   }
   if(k===8)for(let i=0;i<3;i++)later(.20+i*.3,()=>{for(const a of targets(x,y,283,330))hit(p,a,193,'armor')})
  }else if(j===2){
   if(k===1)for(const d of [-1,1])shoot(p,k,m,81,10*d,true);
   if(k===2)shoot(p,k,m,154,0,false,'root',161);
   if(k===5){shoot(p,k,m,118,0,true);p.x=cap(p.x-p.dir*146,28,1252);p.ifr=.64}
   if(k===6){parry(p,650);protect(2.2);swing(p,297,142,'root')}
   if(k===7)shoot(p,k,m,abs(p.x-x)>332?431:320,0,true,'armor');
   if(k===8)for(let i=0;i<6;i++)later(i*.13,()=>{for(const a of targets(x,y,223,289))hit(p,a,91)})
  }else{
   if(k===1){p.taunt=1.95;p.guard=max(p.guard,1.8);swing(p,r,171,'stun')}
   if(k===2)for(const a of pool){if(!a.boss)a.x=p.x+58*sign(a.x-p.x);hit(p,a,141,'root')}
   if(k===5)cross(p,m,317,172,'stun');
   if(k===6){p.taunt=4.2;p.guard=4.2;parry(p,258);heal(p,121);swing(p,201,105)}
   if(k===7)for(let i=0;i<5;i++)later(.09*i,()=>{if(alive(p))swing(p,214,76,'armor')});
   if(k===8){swing(p,r,282,'stun',273);later(.43,()=>{if(alive(p))swing(p,r,315,'armor',273)});heal(p,156)}
  }
  return true
 }
 function input(p,mask){
  const q=other(p),edge=p.queue;p.queue=0;
  if(!alive(p)){p.run=p.help=false;decay(p,['hurtTm','ifr']);return}
  decay(p,['potCd','dashCd','dash','lock','anim','ifr','hurtTm','guard','buff','haste','drop','taunt']);
  for(let i=0;i<9;i++)p.cd[i]=max(0,p.cd[i]-dt);
  p.mp=min(p.maxmp,p.mp+dt*7.8);
  const tap=(edge>>7)&255;
  if(tap){p.pending=tap;p.buffer=.38}
  p.buffer-=dt;
  if(p.buffer<=0)p.pending=0;
  if(binary(mask,16)&&p.potCd<=0&&p.pot>0&&p.hp<p.max){
   p.pot--;p.potCd=12;heal(p,p.max*.43);p.mp=min(p.maxmp,p.mp+49)
  }
  const d=Number(binary(mask,1))-Number(binary(mask,0));
  if(d&&!p.dash)p.dir=d;
  if(binary(edge,5)&&!p.dashCd){p.dash=.162;p.dashCd=1.82;p.ifr=max(p.ifr,.34)}
  const high=binary(edge,4),jump=binary(edge,2)||high;
  if(binary(mask,3)&&!p.air&&p.y<G){
   p.drop=.16;p.air=true;p.y+=5;p.jumps=1
  }else if(jump&&p.jumps<2){
   p.vy=high&&!p.air?-1170:p.jumps?-752:-835;p.air=true;p.jumps++
  }
  p.run=!!d&&!p.dash;p.vx=p.dash?p.dir*913:d*308;
  p.x=cap(p.x+p.vx*dt,26,1254);
  const old=p.y;
  p.vy=min(1190,p.vy+2010*dt);p.y+=p.vy*dt;
  let floor=G;
  if(!p.drop&&p.vy>=0)for(const b of platforms)
   if(old<=b.y+.1&&p.x>=b.x-5&&p.x<=b.x+b.w+5)floor=min(floor,b.y);
  if(p.vy>=0&&p.y>=floor){p.y=floor;p.vy=p.jumps=0;p.air=false}
  else{p.air=true;p.jumps=max(1,p.jumps)}
  p.help=!alive(q)&&binary(mask,15)&&dist(p,q)<=120;
  if(!alive(q)){
   q.revive=unit(q.revive+dt*(p.help?1/1.6:-.49));
   if(q.revive>=1-1e-7){revive(p,q);p.help=false}
  }
  if(p.help||p.lock||wait>0||!mobs.length)return;
  // 长按多键循环，主动技优先；只按 J 时不会自行放技能。
  for(let i=0;i<8;i++){
   const k=(p.cursor+i)%8+1;
   if(binary(p.pending,k-1)&&cast(p,k)){p.cursor=k%8;p.pending=0;return}
  }
  for(let i=0;i<8;i++){
   const k=(p.cursor+i)%8+1;
   if(binary(mask,6+k)&&cast(p,k)){p.cursor=k%8;return}
  }
  if(binary(mask,6))cast(p,0)
 }
 function choose(m){
  if(!alive(players[0]))return 1;
  if(!alive(players[1]))return 0;
  const weight=p=>m.hate[p.i]*.27-dist(p,m)*.60+(p.taunt>0?1080:0)+
   (m.boss&&p.i!==m.target?295:0)+(m.boss?0:((m.id+p.i)%2)*128);
  return weight(players[1])>weight(players[0])?1:0
 }
 function fan(m,n,speed,spread,v,angle=0){
  const y=m.y-(m.boss?76:41),dir=Math.atan2(m.ty-39-y,m.aim-m.x)+angle;
  for(let j=0;j<n;j++){
   const a=dir+(j-(n-1)/2)*spread;
   bullet(-1,m.mode,m.x,y,cos(a)*speed,sin(a)*speed,m.boss?14:10,v)
  }
 }
 function bossPlan(m){
  const r=m.rage,turn=m.seq++%4,focus=players[m.target],x=focus.x,signX=x<m.x?-1:1;
  const v=[138,146,150][zone]*(r?1.1:1);
  m.len=r?.97:1.12;
  if(zone===0){
   if(turn===0){
    m.mode=0;tell('足下生竹 · 走出脚底红印',1.8);
    for(const p of players)if(alive(p)){
     zoneAt(p.x,G,134,420,m.len,.16,0,v);
     if(r)zoneAt(p.x+(p.x>640?-202:202),G,99,420,m.len+.26,.16,0,v)
    }
   }else if(turn===1){
    m.mode=4;tell('暮钟三叠 · 依次跳过地面钟波',3.4);
    for(let j=0;j<3;j++)zoneAt(640,G,1280,76,m.len+j*.91,.14,1,v*.72)
   }else if(turn===2){
    m.mode=3;m.len=1.83;
    const center=cap((players[0].x+players[1].x)/2,230,1050),radius=r?116:147;
    zoneAt(center,G,2*radius,399,0,m.len,3);
    zoneAt((center-radius)/2,G,center-radius,423,m.len,.2,0,v*1.24);
    zoneAt((1280+center+radius)/2,G,1280-center-radius,423,m.len,.2,0,v*1.24);
    tell('竹林合围 · 两人进入青色空隙',2.18)
   }else{m.mode=1;tell('散叶飞针 · 越过扇形弹幕',1.8)}
  }else if(zone===1){
   if(turn===0){
    m.mode=4;m.len=1.62;
    zoneAt(640,G,1280,153,m.len,.48,1,v*1.19);
    tell('海水倒灌 · 大跳或登上高台',2.18)
   }else if(turn===1){
    m.mode=2;
    zoneAt((x+m.x)/2,G,abs(x-m.x)+167,102,m.len,.3,1,v);
    m.rush=cap(x+signX*73,70,1210);tell('双钳横剪 · 跳过冲锋',1.57)
   }else if(turn===2){
    m.mode=0;
    for(let j=0;j<6;j++){
     const pos=signX>0?113+j*211:1167-j*211;
     zoneAt(pos,G,210,420,m.len+.27*j,.24,2,v*.94)
    }
    tell(signX>0?'潮雷向右 · 穿过已劈落的雷柱':'潮雷向左 · 穿过已劈落的雷柱',2.9)
   }else{m.mode=1;tell('回潮 · 先避水珠，再跳低浪',2.4)}
  }else{
   if(turn===0){
    m.mode=3;m.len=1.95;
    const px=cap((x+other(focus).x)/2,145,1135);
    zoneAt(px,G,277,413,0,m.len,3,0,{pact:true});
    tell('同心血契 · 两人共入青阵可回血',m.len+.17)
   }else if(turn===1){
    m.mode=0;
    for(const p of players)if(alive(p))zoneAt(p.x,G,162,415,m.len,.25,2,v);
    zoneAt(640,G,1280,99,m.len+1,.22,1,v);
    tell('红月追斩 · 先横移，再跳刀光',2.57)
   }else if(turn===2){
    m.mode=2;
    const mid=cap(x,184,1096);
    for(const d of [-1,1]){
     zoneAt(mid+d*181,G,163,425,m.len,.2,0,v);
     if(r)zoneAt(mid+d*393,G,140,425,m.len,.24,0,v)
    }
    zoneAt(mid,G,194,425,m.len+.92,.24,0,v*1.2);
    tell('换位斩 · 躲开两侧后离开中心',2.5)
   }else{m.mode=1;tell('鬼面连弩 · 闪身穿过两轮飞刃',2)}
  }
 }
 function attack(m){
  event(-1,m.mode,m.x,m.y,m.aim,m.ty,m.dir);
  if(m.boss){
   if(m.mode===1){
    fan(m,m.rage?9:7,333,.23,99);
    if(zone===1)zoneAt(640,G,1280,76,.88,.2,1,132);
    if(zone===2)later(.54,()=>{if(alive(m))fan(m,m.rage?8:6,384,.24,112,.09)})
   }else if(m.rush!=null){m.x=m.rush;m.rush=null}
  }else if(m.mode===1)fan(m,m.elite?3:1,303,.29,m.elite?84:64);
  else for(const p of players)if(abs(p.x-m.x)<109&&abs(p.y-m.y)<88)hurt(p,m.elite?114:75)
 }
 function enemy(m){
  if(!alive(m))return;
  decay(m,['cd','release','hurtTm','slow','stun','break','mark']);
  for(let i=0;i<2;i++)m.hate[i]*=.991;
  if(m.boss&&!m.rage&&m.hp<=m.max*.5){m.rage=true;if(t>=until)tell('首领狂怒 · 出招加快',1.6)}
  if(m.stun>0){m.run=false;m.wind=0;return}
  if(m.wind>0){
   m.wind+=dt;
   if(m.wind>=m.len){attack(m);m.wind=0;m.release=.29;m.cd=m.boss?(m.rage?1.53:1.95):m.idx===2?2.4:1.78}
   return
  }
  const i=choose(m),p=players[i];
  const dx=p.x-m.x,d=abs(dx);
  m.dir=sign(dx)||m.dir;
  const ranged=m.idx===2||m.boss,reach=m.boss?560:ranged?464:83;
  m.run=d>(ranged?reach*.59:58);
  if(m.run)m.x=cap(m.x+m.dir*(m.boss?151:m.elite?166:119)*dt*(m.slow?.47:1),40,1240);
  if(m.cd<=0&&d<reach&&(ranged||abs(p.y-m.y)<99)){
   m.target=i;m.aim=p.x;m.ty=p.y;m.run=false;m.wind=.001;
   if(m.boss)bossPlan(m);
   else{m.mode=ranged?1:5;m.len=ranged?.79:.54}
  }else if(!m.boss)m.target=i
 }
 function project(){
  for(const b of shots){
   b.life-=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;
   if(b.x<-22||b.x>1302||b.y>645||b.y<-85)b.life=0;
   if(b.life<=0)continue;
   if(b.owner===-1){
    for(const p of players)if(alive(p)&&!p.dash&&abs(b.x-p.x)<b.r+20&&abs(b.y-p.y+42)<b.r+37){
     hurt(p,b.dmg);b.life=0;break
    }
   }else for(const m of mobs){
    if(!alive(m)||b.used.has(m.id)||abs(b.x-m.x)>b.r+(m.boss?55:25)||abs(b.y-m.y+(m.boss?72:35))>b.r+(m.boss?68:34))continue;
    if(b.blast)for(const a of targets(m.x,m.y,b.blast,160))hit(players[b.owner],a,b.dmg,b.tag);
    else hit(players[b.owner],m,b.dmg,b.tag);
    b.used.add(m.id);if(!b.pierce){b.life=0;break}
   }
  }
  shots=shots.filter(b=>b.life>0)
 }
 function danger(){
  for(const a of zones){
   if(t<a.start)continue;
   const within=p=>alive(p)&&abs(p.x-a.x)<=a.w/2&&p.y<=a.y+2&&p.y>a.y-a.h;
   if(a.pact&&t>=a.start+a.span){
    if(players.every(within)){for(const p of players)heal(p,97);tell('血契已破 · 气血回复',1.2)}
    else for(const p of players)hurt(p,205)
   }else if(a.kind===4&&t>=a.pulse){
    for(const p of players)if(within(p))heal(p,64);
    a.pulse+=1
   }else if(a.kind<=2)for(const p of players){
    if((a.used&(1<<p.i))||!within(p))continue;
    a.used|=1<<p.i;hurt(p,a.dmg)
   }
  }
  zones=zones.filter(a=>t<a.start+a.span)
 }
 function finish(code){
  done=code;msg=done===1?'守灯成功':t>=limit?'时间已到':'两人均已倒下';
  if(done===1)mobs=[];
  shots=[];zones=[];tasks=[];wait=0
 }
 function frame(a,b){
  t=min(limit,t+dt);if(t>=until)msg='';
  fx=fx.filter(o=>t<o.born+o.life);sparks=sparks.filter(o=>t<o.born+.55);
  if(next){wait=next-t;if(wait<=0)begin()}
  input(players[0],a);input(players[1],b);
  const due=tasks.filter(o=>o.at<=t);tasks=tasks.filter(o=>o.at>t);
  for(const q of due)q.run();
  for(const m of mobs)enemy(m);
  project();if(mobs.some(alive))danger();
  mobs=mobs.filter(alive);
  if(!players.some(alive)){finish(2);return}
  if(!mobs.length&&!next){
   if(wave===3){finish(1);return}
   wait=2.5;next=t+wait;shots=[];tasks=[];zones=[];
   for(const p of players){if(alive(p)){heal(p,p.max*.19);p.mp=p.maxmp}else revive(other(p),p,false)}
   tell(wave===1?'下一波 · 精英领队':'守灯首领即将现身',wait)
  }
  if(t>=limit-1e-7){t=limit;finish(2)}
 }
 function step(seconds,left,right){
  if(done||!Number.isFinite(seconds)||seconds<=0)return;
  left=(left|0)&131071;right=(right|0)&131071;
  for(const p of players){
   const mask=p.i?right:left;
   p.queue|=mask&~p.last;p.last=mask
  }
  carry+=min(seconds,limit);
  while(carry+1e-9>=dt&&!done){carry-=dt;frame(left,right)}
 }
 function snap(){
  return {done,zone,t:sec(t),wave,wait:sec(wait),limit,msg,
   platforms:platforms.map(a=>({...a})),
   players:players.map(p=>({job:p.job,x:round(p.x),y:round(p.y),vx:round(p.vx),vy:round(p.vy),dir:p.dir,castDir:p.castDir,
    run:p.run,dash:p.dash>0,air:p.air,down:!alive(p),help:p.help,attack:p.anim>0?sec(1-p.anim/.32):0,skill:p.skill,
    hp:p.hp,max:p.max,mp:round(p.mp),maxmp:p.maxmp,cd:p.cd.map(sec),pot:p.pot,potCd:sec(p.potCd),dashCd:sec(p.dashCd),
    hurt:p.hurtTm>0,hurtTm:sec(p.hurtTm),ifr:sec(p.ifr),guard:sec(p.guard),buff:sec(max(p.buff,p.haste)),
    revive:sec(p.revive),dmg:p.dmg,kills:p.kills,saves:p.saves})),
   mobs:mobs.map(m=>({id:m.id,x:round(m.x),y:round(m.y),hp:m.hp,max:m.max,boss:m.boss,elite:m.elite,zone:m.zone,kind:m.kind,
    dir:m.dir,run:m.run,attack:m.wind?sec(.66*m.wind/m.len):m.release>0?sec(1-.34*m.release/.29):0,mode:m.mode,rage:m.rage,hurt:m.hurtTm>0,hurtTm:sec(m.hurtTm),
    slow:sec(m.slow),stun:sec(m.stun),mark:sec(m.mark),target:m.target,aim:round(m.aim),ty:round(m.ty),phase:sec(m.phase)})),
   shots:shots.map(b=>({x:round(b.x),y:round(b.y),vx:round(b.vx),vy:round(b.vy),owner:b.owner,kind:b.kind,r:b.r})),
   zones:zones.map(a=>({x:round(a.x),y:round(a.y),w:round(a.w),h:round(a.h),kind:a.kind,live:t>=a.start,
    t:sec(unit(t>=a.start?(t-a.start)/a.span:1-(a.start-t)/a.warn))})),
   fx:fx.map(a=>({id:a.id,owner:a.owner,kind:a.kind,x:round(a.x),y:round(a.y),X:round(a.X),Y:round(a.Y),dir:a.dir,t:sec(unit((t-a.born)/a.life))})),
   sparks:sparks.map(a=>({id:a.id,x:round(a.x),y:round(a.y),side:a.side,v:a.v,t:sec(unit((t-a.born)/.55))}))}
 }
 begin();
 return Object.freeze({step,snap})
}
window.Raid25=Object.freeze({create,maps,keys,names,icons,cost,cool});
})();
