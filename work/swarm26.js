// 桃灯夜行 · 同图怪物。完整帧不依赖上一帧；逐项解码成功后才提交到本地场景。
;(()=>{
'use strict';
const {round,min,max,abs,sign}=Math, IDMAX=2147483647;
const flags=['elite','boss','run','air','aggro','rage','summon','guard','keeper','bounty','dummy','raidGuard','raidHard','phase2'];
const cs=v=>round((v||0)*100),pt=v=>round((v||0)*10),pos=v=>max(0,cs(v));
let scene,refs,liveIds,retired,struck,priorShots,counter,serial,last,clock,lag,following;
function reset(){
 scene=typeof sc==='undefined'?null:sc;
 refs=new WeakMap();liveIds=new Map();retired=new Map();struck=new Map();priorShots=[];
 counter=serial=last=clock=lag=0;following=false
}
function bind(){if(scene!==sc)reset()}
function remember(o,i){refs.set(o,i);counter=max(i,counter);return i}
function id(o){
 if(!o||typeof o!=='object')return 0;
 bind();return refs.get(o)||remember(o,counter+1)
}
function mob(i,removed=false){
 bind();
 if(!Number.isSafeInteger(i)||i<=0)return null;
 const m=liveIds.get(i);
 if(m&&m.hp>0&&sc.mobs.includes(m))return m;
 return sc.mobs.find(o=>refs.get(o)===i&&o.hp>0)||(removed?(m||retired.get(i)?.m||null):null)
}
function baseName(m){return m.boss?BOOK[m.zone].boss:(m.elite?'精英·':'')+BOOK[m.zone].mobs[m.idx]}
function packArt(a){
 return [a.k,a.r?1:0,cs(a.t),cs(a.first),cs(a.end),
  a.events.map(o=>[pt(o.u),pt(o.v),pt(o.w),pt(o.lo),pt(o.h),cs(o.at),cs(o.dur),pt(o.last)]),
  a.gaps.map(o=>[pt(o.u),pt(o.v),pt(o.w),cs(o.at),cs(o.dur)]),
  a.moves.map(o=>[pt(o.u),pt(o.v),cs(o.at),cs(o.dur),pt(o.jump)])]
}
function packMob(m){
 const bits=flags.reduce((n,k,i)=>m[k]?n|(1<<i):n,0);
 const row=[id(m),bits,m.zone,m.idx,m.lv,pt(m.x),pt(m.y),pt(m.home),round(m.max),Math.ceil(m.hp),pt(m.limit),cs(m.phase),m.dir,cs(max(-1,m.cd)),m.seq,m.mode];
 if(m.attack>0)row.push([0,round(m.attack*1000),cs(m.wind),pt(m.target),pt(m.ty),pt(m.pre)]);
 if(m.hurtTm>0||m.slow>0||m.stun>0||m.chill>0||m.fracture>0||m.burn>0||m.brand23>s.play||abs(m.knock)>.05||m.ritual>0){
  row.push([1,pos(m.hurtTm),pos(m.slow),pos(m.stun),pos(m.chill),pos(m.fracture),pos(m.burn),pos(m.burnCd),
   cs(m.fire),pos(m.brand23-s.play),m.brand23>s.play?m.inscriber23||'':'',pt(m.knock),cs(m.ritual)])
 }
 if(m.ridge!=null||m.sealBit||m.seal20!=null||m.roadblock||m.bx!=null||m.fury23||m.gy!==m.y||m.name!==baseName(m))
  row.push([2,m.ridge??-1,m.site??-1,m.sealBit||0,m.seal20??-1,m.roadblock?.x??0,pt(m.bx),pt(m.speed),m.fury23||0,pt(m.gy),m.name===baseName(m)?'':m.name]);
 if(m.art23)row.push([3,...packArt(m.art23)]);
 if(m.farm20){
  const q=m.farm20,w=q.warn;
  row.push([4,q.level,q.sign,cs(q.wait),w?[pos(w.left),cs(w.dur),w.rings.map(v=>v.map(pt))]:0])
 }
 return row
}
function trap(u){return u?[id(u),u.kind,pt(u.x),pt(u.y),u.r,cs(u.end),cs(u.span)]:0}
function pack(){
 bind();const w=sc.raid?.cast,r=sc.realm20;
 const a=sc.mobs.filter(m=>m.hp>0);
 liveIds=new Map(a.map(m=>[id(m),m]));
 return [26,sc.zone,sc.room,sc.branch||0,sc.width,++serial,a.map(packMob),
  sc.shots.filter(b=>b.job===5&&b.life>0).map(b=>[id(b),pt(b.x),pt(b.y),pt(b.vx),pt(b.vy),b.r,b.i,cs(b.life),pt(b.damage),b.color==='#ff5036'?1:0]),
  sc.marks.map(m=>[id(m),pt(m.x),pt(m.y),m.r,cs(m.age),cs(m.dur),pt(m.dmg),m.hit?1:0]),
  (sc.hazards||[]).map(h=>[id(h),pt(h.x),pt(h.y),h.r,cs(h.t)]),
  w?[id(w),w.kind,pt(w.x),cs(w.time),cs(w.duration),w.hit?1:0]:0,trap(r?.trap),trap(r?.flash),
  sc.returns.map(o=>[pt(o.x),pt(o.y),o.idx,pt(o.w),pos(o.at-sc.elapsed),o.ridge??-1,o.site??-1])]
}
// The wire format is a bounded array of primitive tuples. No network supplied property names,
// methods, unbounded paths, colors, damage callbacks, loot metadata, or actor references.
function check(v){if(!v)throw Error('invalid swarm')}
function num(x,lo,hi){check(Number.isSafeInteger(x)&&x>=lo&&x<=hi);return x}
const array=(a,n,l=n)=>{check(Array.isArray(a)&&a.length>=n&&a.length<=l);for(let i=0;i<a.length;i++)check(i in a);return a};
const list=(a,n,fn)=>array(a,0,n).map(fn);
const flag=v=>!!num(v,0,1),coord=v=>num(v,-200000,600000)/10,tm=(v,b=6000)=>num(v,0,b)/100;
const xval=v=>num(v,-10000,pt(sc.width+1000))/10,yval=v=>num(v,-200000,18000)/10;
function label(s){check(typeof s==='string'&&s.length<=30&&/^[\u3400-\u9fff0-9· 　]*$/.test(s));return s}
function unpackArt(z,o,m){
 array(o,9);
 check(m.boss&&m.mode===6&&(sc.room===3||sc.room===5));
 const k=num(o[1],0,2),r=flag(o[2]),t=tm(o[3],500),first=tm(o[4],220),end=tm(o[5],480);
 check(t<=end+.25&&first>.65&&first<=end);
 const events=list(o[6],16,e=>{
  array(e,8);
  return {u:coord(e[0]),v:coord(e[1]),w:num(e[2],10,8600)/10,lo:coord(e[3]),h:num(e[4],1,4800)/10,
   at:tm(e[5],450),dur:num(e[6],1,300)/100,last:coord(e[7])}
 });
 check(events.length);
 const gaps=list(o[7],3,g=>{
  array(g,5);return {u:coord(g[0]),v:coord(g[1]),w:num(g[2],1,2200)/10,at:tm(g[3],450),dur:num(g[4],1,300)/100}
 });
 const moves=list(o[8],4,g=>{
  array(g,5);return {u:xval(g[0]),v:xval(g[1]),at:tm(g[2],450),dur:num(g[3],1,150)/100,jump:num(g[4],-900,2400)/10}
 });
 return {z,k,r,t,first,end,events,gaps,moves,hit:false,dmg:power(m)*(k===2?1.14:.96)}
}
function unpackMob(a,uid){
 array(a,16,21);
 const i=uid(a[0]),bits=num(a[1],0,(1<<flags.length)-1),zone=num(a[2],0,11),idx=num(a[3],0,2);
 check(zone===sc.zone||(sc.room===9&&zone===(sc.zone+5)%12));
 const m={zone,idx,lv:num(a[4],1,100),x:xval(a[5]),y:yval(a[6]),home:xval(a[7]),max:num(a[8],1,1e9),hp:num(a[9],1,a[8]),
  limit:num(a[10],-200,200000)/10,phase:tm(a[11],700),dir:num(a[12],-1,1),cd:num(a[13],-100,3000)/100,
  seq:num(a[14],0,1e7),mode:num(a[15],0,6),remote26:true,attack:0,wind:0,pre:0,target:0,ty:0,
  hurt:false,hurtTm:0,stun:0,slow:0,chill:0,fracture:0,burn:0,burnCd:0,fire:0,brand23:0,inscriber23:'',knock:0,ritual:0,
  ridge:undefined,site:undefined,sealBit:0,seal20:undefined,bx:undefined,speed:0,roadblock:undefined,fury23:0,art23:null,farm20:null};
 check(m.dir!==0);m.gy=m.y;
 flags.forEach((k,j)=>m[k]=!!(bits&(1<<j)));
 check(!m.dummy||sc.room===16);
 check(!m.boss||[3,5,9,14,15,16].includes(sc.room));
 if(!m.dummy)check(m.max<2000000);
 check(!m.boss||(!m.elite&&!m.summon&&idx===0));
 check(!m.raidGuard||sc.room===14);
 check(!m.guard||!!sc.ward);
 check(!m.keeper||!!sc.fells);
 check(m.max<=1e9&&((m.lv===sc.lv)||[5,14,15,16].includes(sc.room)));
 m.kind=m.boss?zone:mobTypes[zone][idx];m.name=baseName(m);
 let prev=-1;
 for(let j=16;j<a.length;j++){
  const o=array(a[j],2,13),tag=num(o[0],0,4);
  check(tag>prev);prev=tag;
  switch(tag){
   case 0:
    array(o,6);m.attack=num(o[1],0,1000)/1000;m.wind=tm(o[2],500);m.target=xval(o[3]);m.ty=yval(o[4]);m.pre=xval(o[5]);
    check(m.wind>0||sc.room===7||sc.room===8);break;
   case 1:
    array(o,13);m.hurtTm=tm(o[1],100);m.hurt=m.hurtTm>0;m.slow=tm(o[2]);m.stun=tm(o[3]);m.chill=tm(o[4]);m.fracture=tm(o[5]);
    m.burn=tm(o[6]);m.burnCd=tm(o[7]);m.fire=num(o[8],0,1e10)/100;m.brand23=o[9]===0?0:s.play+tm(o[9]);m.inscriber23=label(o[10]);
    m.knock=num(o[11],-10000,10000)/10;m.ritual=tm(o[12],131);break;
   case 2:
    array(o,11);m.ridge=num(o[1],-1,2);if(m.ridge<0)m.ridge=undefined;
    m.site=num(o[2],-1,2);if(m.site<0)m.site=undefined;
    m.sealBit=num(o[3],0,2);m.seal20=num(o[4],-1,2);if(m.seal20<0)m.seal20=undefined;
    if(num(o[5],0,sc.width))m.roadblock={x:o[5],i:idx};
    if(num(o[6],0,pt(sc.width)))m.bx=o[6]/10;
    m.speed=num(o[7],0,2500)/10;m.fury23=num(o[8],0,1e7);m.gy=yval(o[9]);m.name=label(o[10])||m.name;break;
   case 3:m.art23=unpackArt(zone,o,m);break;
   case 4:{
    array(o,5);
    const k=m.farm20={level:num(o[1],1,3),sign:num(o[2],-1,5),wait:num(o[3],-1000,3000)/100,warn:null};
    if(o[4]!==0){
     const w=array(o[4],3);
     k.warn={left:tm(w[0],200),dur:num(w[1],10,200)/100,rings:list(w[2],4,r=>{
      array(r,3,5);return r.map((n,j)=>j===0?xval(n):j===1?yval(n):num(n,0,6000)/10)
     })}
    }
    break
   }
  }
 }
 check((m.ridge==null)===(m.site==null)&&(!m.keeper||m.ridge===2));
 check(m.ridge==null||!!sc.fells);
 check(m.seal20==null||!!sc.realm20);
 check(!m.roadblock&&!m.bx||sc.room===10);
 check(!m.farm20||sc.room<3||sc.room===12||sc.room===13);
 return [i,m]
}
function decode(packet){
 const a=array(packet,14);
 check(a[0]===26&&a[1]===sc.zone&&a[2]===sc.room&&a[3]===(sc.branch||0)&&a[4]===sc.width);
 const seq=num(a[5],last+1,IDMAX);
 const ids=new Set();
 function uid(i){num(i,1,IDMAX);check(!ids.has(i));ids.add(i);return i}
 const rows=list(a[6],400,o=>unpackMob(o,uid));
 for(const [i,m] of rows){
  const was=liveIds.get(i);
  if(was)check(was.zone===m.zone&&was.idx===m.idx&&!!was.boss===m.boss&&!!was.elite===m.elite&&!!was.dummy===m.dummy)
 }
 check(rows.filter(([,o])=>o.boss).length<=1);
 const dmg=x=>min(num(x,0,30000)/10,(15+2.75*sc.lv)*4.5);
 const shots=list(a[7],96,b=>{
  array(b,10);const r=num(b[5],1,22),i=num(b[6],1,4);
  check((i===1&&(r===10||r===15))||(i===4&&r===22));
  return [uid(b[0]),{job:5,i,r,x:num(b[1],-21000,pt(sc.width+2100))/10,y:yval(b[2]),vx:num(b[3],-5600,5600)/10,vy:num(b[4],-5600,5600)/10,
   life:tm(b[7],361),damage:dmg(b[8]),color:i===4?'#ff7448':flag(b[9])?'#ff5036':'#ff9152',effect:'none',used:new Set(),remote26:true}]
 });
 const marks=list(a[8],32,b=>{
  array(b,8);return [uid(b[0]),{x:xval(b[1]),y:yval(b[2]),r:num(b[3],1,110),age:tm(b[4],300),dur:num(b[5],10,200)/100,dmg:dmg(b[6]),hit:flag(b[7]),remote26:true}]
 });
 const hazards=list(a[9],16,b=>{
  array(b,5);return [uid(b[0]),{x:xval(b[1]),y:yval(b[2]),r:num(b[3],1,99),t:tm(b[4],101)}]
 });
 let cast=null;
 if(a[10]!==0){
  check(sc.room===14&&sc.raid);
  const b=array(a[10],6);
  cast=[uid(b[0]),{kind:num(b[1],0,3),x:xval(b[2]),time:tm(b[3],131),duration:num(b[4],15,340)/100,hit:flag(b[5])}]
 }
 function readTrap(b){
  if(b===0)return null;
  check(sc.room===15&&sc.realm20);array(b,7);
  return [uid(b[0]),{kind:num(b[1],0,3),x:xval(b[2]),y:yval(b[3]),r:num(b[4],1,132),end:tm(b[5],1e9),span:num(b[6],10,200)/100}]
 }
 const trap=readTrap(a[11]),flash=readTrap(a[12]);
 const returns=list(a[13],400,b=>{
  array(b,7);
  return {x:xval(b[0]),y:yval(b[1]),idx:num(b[2],0,2),w:num(b[3],0,200000)/10,at:sc.elapsed+tm(b[4],3500),
   ridge:num(b[5],-1,2)<0?undefined:b[5],site:num(b[6],-1,2)<0?undefined:b[6]}
 });
 return {seq,rows,shots,marks,hazards,cast,trap,flash,returns}
}
function attach(pair){
 if(!pair)return null;
 const [i,o]=pair;remember(o,i);return o
}
function apply(packet){
 if(!sc||!s)return false;
 bind();
 let a;
 try{a=decode(packet)}catch{return false}
 const old=liveIds,now=new Map();
 for(const [i,m] of a.rows){
  const o=old.get(i)||{};
  if(m.art23&&o.art23&&o.seq===m.seq){
   m.art23.hit=o.art23.hit;m.art23.cue=o.art23.cue
  }
  if(o.seq!==m.seq||o.attack===0||!m.attack)o.sweep26=false;
  // 用上两帧位移平滑走路；短时预测绝不触发寻敌或生成新攻击。
  o.v26=following&&m.run&&!m.attack&&o.netX26!=null?max(-190,min(190,(m.x-o.netX26)*10/max(1,a.seq-last))):0;
  o.netX26=m.x;
  if(o.attack>.65&&m.attack<o.attack&&m.attack<.2&&(sc.room===7||sc.room===8))o.guard26=true;
  if(m.farm20?.warn&&o.farm20?.warn&&o.farm20.warn.left<=0)m.farm20.warn.left=0;
  if(o.x!=null&&m.attack>=.66&&m.mode===2)o.prev26=o.x;
  Object.assign(o,m);remember(o,i);now.set(i,o);retired.delete(i)
 }
 for(const [i,m] of old)if(!now.has(i)){m.hp=0;retired.set(i,{m,until:clock+2})}
 while(retired.size>800)retired.delete(retired.keys().next().value);
 liveIds=now;sc.mobs=Array.from(now.values());sc.returns=a.returns;
 for(const b of priorShots)if(b.life<=0)struck.set(id(b),clock+4);
 priorShots=a.shots.filter(([i])=>!struck.has(i)).map(attach);
 sc.shots=sc.shots.filter(b=>b.job!==5).concat(priorShots);
 sc.marks=a.marks.map(attach);
 if(sc.patrol)sc.hazards=a.hazards.map(attach);
 const boss=sc.mobs.find(m=>m.boss)||null;
 if(sc.raid){sc.raid.boss=boss;sc.raid.cast=attach(a.cast)}
 if(sc.realm20){
  const r=sc.realm20;
  r.boss=boss||(r.n===3?r.boss:null);
  r.trap=attach(a.trap);r.flash=attach(a.flash)
 }
 if(sc.fells)sc.fells.keeper=sc.mobs.find(m=>m.keeper)||null;
 if(sc.farm20)sc.farm20.live=sc.mobs.filter(m=>m.farm20);
 following=true;last=a.seq;lag=0;
 return true
}
// 仅在两次完整帧之间短时推进已发出的攻击，不寻敌、不起手、不刷怪。
function once(o){
 const k=id(o);
 if(struck.has(k))return false;
 struck.set(k,clock+5);return true
}
function incoming(m,dt){
 if(m.hp<=0)return;
 if(m.hurtTm>0){m.hurtTm=max(0,m.hurtTm-dt);m.hurt=m.hurtTm>0}
 const w=m.farm20?.warn;
 if(w&&w.left>0&&(w.left-=dt)<=0){
  for(const [x,y,r,hole=0,h=93] of w.rings){
   const dx=abs(p.x-x);
   if(dx<r&&dx>=hole&&abs(p.y-y)<h)injure(power(m)*1.08,p.x>x?1:-1)
  }
 }
 if(m.stun>0||m.dummy)return;
 if(m.v26&&lag<.12){
  m.x=max(25,min(sc.width-25,m.x+m.v26*dt));
  if(m.limit>0)m.x=max(m.home-m.limit,min(m.home+m.limit,m.x))
 }
 if(m.art23){Boss23.step(m,dt);return}
 if(sc.room===7||sc.room===8){
  if(m.guard26){
   m.guard26=false;
   const x=sc.room===7?sc.kidX:sc.width/2;
   if(abs(p.x-x)<95&&p.y>G-90)injure(power(m),m.dir)
  }
  return
 }
 if(!m.attack||!m.wind)return;
 m.attack=min(1,m.attack+dt/m.wind);
 if(m.attack<.66)return;
 if(m.mode===5&&!m.sweep26){
  m.sweep26=true;
  if(abs(m.x-p.x)<92&&abs(m.y-p.y)<76&&(p.x-m.x)*m.dir>-24)injure(power(m),m.dir)
 }
 if(m.mode===2&&!m.sweep26){
  const old=m.prev26??m.x;
  m.x=max(44,min(sc.width-44,m.pre+m.dir*(m.boss?390:180)*min(1,(m.attack-.66)*3.7)));
  const reach=m.boss?89:61;
  if(p.x>min(old,m.x)-reach&&p.x<max(old,m.x)+reach&&abs(m.y-p.y)<(m.boss?110:73)&&p.ifr<=0&&p.dashTm<=0){
   m.sweep26=true;injure(power(m),m.dir)
  }
  m.prev26=m.x
 }
}
function rituals(dt){
 if(sc.patrol)for(const h of sc.hazards){
  h.t=min(1,h.t+.7*dt);
  if(h.t>.6&&h.t<.9&&abs(p.x-h.x)<h.r+12&&abs(p.y-h.y)<83&&once(h))injure(st.hp*.27+st.def,1)
 }
 const a=sc.raid,c=a?.cast;
 if(c){
  c.time=min(1.3,c.time+dt/c.duration);
  if(c.time>=1&&!struck.has(id(c))){
   once(c);c.hit=true;
   const x=abs(p.x-c.x),y=p.y;
   const bad=[y>=185&&(x<=89||(a.phase!==1&&abs(x-304)<=89)),y>=G-80,y>=180&&y<=G-74,y>=180&&x>=146];
   if(bad[c.kind])injure(a.boss?power(a.boss)*(a.night?1.22:1.04):(11+sc.lv*1.42)*(s.hard?1.4:1),p.x>c.x?1:-1)
  }
 }
 const r=sc.realm20,u=r?.flash;
 if(u&&once(u)&&p.ifr<=0&&p.dashTm<=0){
  if([p.y>G-76,abs(p.x-u.x)<u.r,p.y<G-65,abs(p.y-u.y)<66][u.kind]){
   r.hits++;injure((18+sc.lv*2.6)*[.95,1.32,1.72][r.d],p.dir)
  }
 }
}
function tick(dt){
 if(!sc||scene!==sc||!following||menu||!Number.isFinite(dt)||dt<=0)return;
 clock+=dt;
 for(const [i,r] of retired)if(clock>r.until)retired.delete(i);
 for(const [i,end] of struck)if(clock>end)struck.delete(i);
 dt=min(dt,.19-lag);if(dt<=0)return;lag+=dt;
 for(const m of sc.mobs)incoming(m,dt);
 for(const b of sc.shots)if(b.remote26&&b.life>0){
  b.life-=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;
  if(abs(b.x-p.x)<22+b.r&&abs(b.y-p.y+42)<38+b.r&&once(b)){
   injure(b.damage,sign(b.vx));b.life=0
  }
 }
 for(const a of sc.marks)if(a.remote26){
  a.age+=dt;
  if(a.age>=a.dur&&once(a)){
   a.hit=true;burst(a.x,a.y-35,'#ff563c',15,205);
   if(abs(p.x-a.x)<a.r&&abs(p.y-a.y)<110)injure(a.dmg,p.x>a.x?1:-1)
  }
 }
 rituals(dt)
}
function takeover(){
 if(!sc)return;
 bind();serial=max(serial,last);following=false;
 for(const m of sc.mobs){delete m.remote26;delete m.netX26;delete m.v26;delete m.prev26;delete m.guard26;delete m.sweep26}
 for(const b of sc.shots)delete b.remote26;
 for(const a of sc.marks)delete a.remote26
}
reset();
window.Swarm26=Object.freeze({pack,apply,tick,takeover,id,mob,reset});
})();
