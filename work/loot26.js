// 桃灯夜行 · 同图共享击杀。击杀消息只描述是哪只怪物，绝不接受远端给出的经验、货币、物品或任务进度。
window.Loot26=(()=>{
 'use strict';
 const int=(n,lo,hi)=>Number.isSafeInteger(n)&&n>=lo&&n<=hi;
 const pos=(n,lo,hi)=>Number.isFinite(n)&&n>=lo&&n<=hi;
 const flags=['elite','boss','summon','guard','bounty','keeper','raidGuard'];
 const bits=m=>flags.reduce((a,k,i)=>a|(m[k]?1<<i:0),0);
 const completed=new WeakSet();
 const idMax=2147483647;
 let scope=null,delivery=null;
 function reset(){scope=null;delivery=null}
 function get(f){
  if(scope?.scene!==sc||scope.leader!==f.leader||scope.epoch!==f.epoch||scope.key!==f.key)
   scope={scene:sc,leader:f.leader,epoch:f.epoch,key:f.key,ids:new Set()};
  return scope.ids
 }
 function pack(f,m,id){
  return {epoch:f.epoch,key:f.key,id,room:sc.room,zone:sc.zone,branch:sc.branch||0,
   floor:sc.room===5?sc.floor:0,z:m.zone,i:m.idx,x:m.x,y:m.y,home:m.home,gy:m.gy,limit:m.limit,
   flags:bits(m),seal:m.sealBit||0,ridge:m.ridge??-1,site:m.site??-1,tower:m.seal20??-1,
   farm:m.farm20?.level||0,sign:m.farm20?.sign??-1}
 }
 function replaying(){return !!delivery}
 function begin(m){
  // Only this synchronous call is allowed to run the original loot routine on a follower.
  if(delivery){
   if(delivery.mob!==m||delivery.claimed)return false;
   delivery.claimed=true;return true
  }
  const f=Online26.field();
  if(!f)return !completed.has(m);
  if(f.leader!==f.me||!m||m.dummy||m.hp>0||completed.has(m))return false;
  const id=Swarm26.id(m),seen=get(f);
  completed.add(m);
  if(int(id,1,idMax)){
   if(seen.has(id))return false;
   seen.add(id);
   Online26.broadcast('loot',pack(f,m,id))
  }
  return true
 }
 // A late packet cannot settle a previous floor, a prior instance of this map, or a different save.
 function valid(f,from,d){
  if(!d||typeof d!=='object'||!f||f.me===f.leader||f.leader!==from||d.epoch!==f.epoch||d.key!==f.key||
     !sc||!s||!p||sc.owner!==s||sc.room===16||sc.room===4||sc.room!==d.room||sc.zone!==d.zone||
     (sc.branch||0)!==d.branch||(sc.room===5?sc.floor:0)!==d.floor)return false;
  if(!int(d.id,1,idMax)||!int(d.i,0,2)||!int(d.z,0,11)||!int(d.flags,0,127)||
     !pos(d.x,-200,sc.width+200)||!pos(d.home,-200,sc.width+200)||!pos(d.gy,-50000,G+400)||
     !pos(d.y,-50000,G+400)||!pos(d.limit,-20,sc.width)||
     !int(d.seal,0,2)||!int(d.site,-1,2)||!int(d.ridge,-1,2)||!int(d.tower,-1,2)||
     !int(d.farm,0,3)||!int(d.sign,-1,5))return false;
  const elite=d.flags&1,boss=d.flags&2,summon=d.flags&4,street=sc.room<3;
  // 双影会武最后一位来自另一章。其他地图的怪物图鉴都在本章内。
  if(d.z!==sc.zone&&!(sc.room===9&&boss&&d.z===(sc.zone+5)%12))return false;
  if(boss&&(![3,5,9,14,15].includes(sc.room)||d.flags!==2||d.i!==0||sc.done))return false;
  if(summon&&(d.flags!==4||d.farm||d.seal||d.tower>=0||d.ridge>=0))return false;
  if(d.seal&&(!street||!elite||!sc.rec))return false;
  if((d.flags&8)&&(!street||!sc.ward))return false;
  if((d.flags&16)&&(!elite||(!street&&!Climb.hidden(sc.room))))return false;
  if((d.flags&32)&&(!elite||d.ridge!==2))return false;
  if((d.flags&64)&&!sc.raid)return false;
  if((d.ridge<0)!==(d.site<0)||d.ridge>=0&&!sc.fells?.sites[d.site])return false;
  if(d.tower>=0&&(!sc.realm20?.towers[d.tower]||boss))return false;
  if(d.farm&&(!street&&!Climb.hidden(sc.room)||d.flags>1||d.ridge>=0||d.seal||!!elite!==(d.sign>=0)))return false;
  if(!d.farm&&d.sign!==-1)return false;
  if(sc.room===14&&!sc.raid||sc.room===15&&!sc.realm20)return false;
  return true
 }
 function receive(from,d){
  const f=Online26.field();
  if(delivery||!valid(f,from,d))return false;
  const ids=get(f);
  if(ids.has(d.id))return false;
  // A summoned enemy can be born and killed between two swarm frames. In that case
  // use the small validated record as a dead actor without spawning a second enemy.
  const echo=Swarm26.mob(d.id,true);
  if(echo&&(completed.has(echo)||echo.dummy||echo.idx!==d.i||echo.zone!==d.z||bits(echo)!==d.flags||
     (echo.sealBit||0)!==d.seal||(echo.seal20??-1)!==d.tower||(echo.ridge??-1)!==d.ridge||
     (echo.site??-1)!==d.site||(echo.farm20?.level||0)!==d.farm||(echo.farm20?.sign??-1)!==d.sign))return false;
  const m=echo||{};
  ids.add(d.id);completed.add(m);
  Object.assign(m,{x:d.x,y:d.y,home:d.home,gy:d.gy,limit:d.limit,idx:d.i,zone:d.z,
   lv:sc.lv,hp:0,sealBit:d.seal,ridge:d.ridge<0?undefined:d.ridge,site:d.site<0?undefined:d.site,
   seal20:d.tower<0?undefined:d.tower});
  flags.forEach((k,i)=>m[k]=!!(d.flags&(1<<i)));
  if(d.farm)m.farm20={level:d.farm,sign:d.sign,wait:0,warn:null};
  // These systems intentionally compare object identity on kill.
  if(m.boss&&sc.raid)sc.raid.boss=m;
  if(m.boss&&sc.realm20)sc.realm20.boss=m;
  if(m.keeper)sc.fells.keeper=m;
  delivery={mob:m,claimed:false};
  try{
   burst(m.x,m.y-46,m.boss?'#ffca4a':'#abffdc',m.boss?42:16,244);
   if(!m.boss)sound(m.elite?'elite':'mob');
   loot(m);
   return true
  }finally{delivery=null}
 }
 return Object.freeze({begin,receive,reset,replaying})
})();
