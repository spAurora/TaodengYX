'use strict';
// 地图身份来自关卡生成参数。入口校验与本角色的路线、存档相同，不接受网络给出的关卡、进度或奖励对象。
window.Route26=(()=>{
 const finite=(v,min,max)=>Number.isFinite(v)&&v>=min&&v<=max;
 const int=(v,max=1e9,min=0)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
 const key=(z,r,b,m)=>[z,r,b,m].join('.');
 const road=r=>r<3||r===12||r===13;
 function label(z,r,b,m){
  if(r<=4)return World.name(z,r,b);
  if(r===5)return '百鬼楼·'+m+'层';
  if(r<=9)return BOOK[z].name+'·'+circuits[r-6];
  if(r===10)return ['竹栈道','竹栈送药','守住山门'][m];
  if(r===11)return BOOK[z].name+'·矿道';
  if(r<=13)return Climb.title(z,r);
  if(r===14)return (m?'夜战·':'')+Raid.name(z);
  if(r===15)return Realm20.name(z,m);
  return '演武·'+['单体','群怪','首领'][m%3]+(m>=6?'残血':'')+(m%6>=3?'无限':'')
 }
 function place(){
  if(!sc||!s)return null;
  const z=sc.zone,r=sc.room,b=sc.branch||0;
  const m=r===5?sc.floor:r===10?sc.bamboo.mode:r===14?+sc.raid.night:r===15?sc.realm20.d:r===16?sc.drill.k:0;
  return {z,r,b,m,key:key(z,r,b,m),label:label(z,r,b,m)}
 }
 function valid(o){
  if(!o||typeof o!=='object'||Array.isArray(o)||Object.keys(o).length!==6)return false;
  const {z,r,b,m}=o;
  if(!int(z,11)||!int(r,16)||!int(b,2)||b&&r!==b-1||r===10&&z!==1)return false;
  if(!int(m,r===5?100:r===16?11:r===14?1:r===10||r===15?2:0))return false;
  if(r===5&&(!m||z!==((m-1)*7+3)%12))return false;
  return o.key===key(z,r,b,m)&&o.label===label(z,r,b,m)
 }
 function refusal({z,r,b,m}){
  if(r===5)return s.clear<4?'点亮第一盏引魂灯后再登楼':m!==s.tower+1?'百鬼楼只能跟到自己下一层':'';
  if(s.clear<4*z)return '先通关上一章，抵达'+BOOK[z].name;
  if(r<4&&s.clear<z*4+r)return '先完成前一段正街或背街';
  if(Climb.hidden(r)&&!(s.climb?.marks?.[2*z+r-12]>=8))return '请先从镇上高台亲自发现'+Climb.title(z,r);
  return ''
 }
 // 落在队友脚下最近的本地平台，避免把错位的空中坐标写进存档。
 function land(v){
  const x=clamp(v.x,32,sc.width-32),y=clamp(v.y,G-(sc.climb?.peak||440)-360,G);
  let foot=null,score=Infinity;
  for(const q of sc.ground22||sc.platforms){
   const dx=Math.max(0,q.x-x,x-q.x-q.w),dy=q.y-y;
   if(dx>36||dy< -16||dy>320)continue;
   const d=Math.abs(dy)+dx*2;
   if(d<score){foot=q;score=d}
  }
  if(G-y<score)foot=null;
  p.x=foot?clamp(x,foot.x+3,foot.x+foot.w-3):x;p.y=foot?.y??G;
  p.fx=p.x-62;p.fy=p.y;p.air=p.run=p.dash=false;p.dashLedge=null;
  p.vy=p.jumps=p.drop=p.dashTm=p.buffer=p.jumpBuffer=p.stride=0;p.hang=.1;
  if(sc.bamboo)sc.bamboo.ride=null;
  sc.anchor=G-p.y;sc.cam=clamp(p.x-608,0,Math.max(0,sc.width-W));sc.lift=sc.climb?Math.max(0,434-p.y):0;
  if(sc.climb)sc.rest=foot?sc.platforms.indexOf(foot)+1:0;
  if(sc.fells)sc.fells.at=foot?.terrace?foot.index:null;
  keys={};clicks=[];save()
 }
 function follow(o,v){
  const no=msg=>{toast(msg);return false};
  if(!p||!s||!sc||sc.owner!==s||screen!=='game'||s.hp<=0)return no('请先返回游戏或复活');
  if(!valid(o)||!v||!finite(v.x,0,60000)||!finite(v.y,-20000,G+64)||v.place&&v.place.key!==o.key)return no('队友正在换图，请稍候');
  if(v.hp<=0)return no('等待队友复活后再跟队');
  if(place().key!==o.key){
   const why=refusal(o);if(why)return no(why);
   const {z,r,b,m}=o;
   if(r===5)tower();
   else if(r===10)Bamboo.start(m);
   else if(r===14){Raid.init().mode=m;s.hp=st.hp;s.mp=st.mp;enter(z,r)}
   else if(r===15){Realm20.init(s).mode=m;enter(z,r)}
   else if(r===16)Dojo20.start(z,m);
   else if(r<=4)World.goto(z,r,b);
   else enter(z,r);
   if(place()?.key!==o.key)return no('暂时不能进入该场景')
  }else if(menu)back();
  land(v);toast('已跟至 '+o.label);return true
 }
 const field=()=>window.Online26?.field()||null;
 function guest(){const f=field();return !!f&&f.me!==f.leader}
 function others(test){
  const f=field();return !!f&&f.me===f.leader&&f.peers.some(a=>a.id!==f.me&&a.hp>0&&!a.busy&&test(a))
 }
 const close=(a,x,y,dx,dy)=>Math.abs(a.x-x)<dx&&Math.abs(a.y-y)<dy;
 const near=(x,y,dx,dy)=>others(a=>close(a,x,y,dx,dy));
 const above=y=>others(a=>a.y<=y);
 let state,serial=0;
 function reset(){state=null}
 function sync(f){
  if(!state||state.scene!==sc||state.epoch!==f?.epoch||state.leader!==f?.leader)
   state={scene:sc,leader:f?.leader,epoch:f?.epoch,last:0,active:false,lit:0,seen:new Map()};
  return state
 }
 const hidden=()=>Climb.hidden(sc.room);
 const lights=()=>hidden()?sc.climb.points.filter(a=>a.bit):sc.lamps;
 function light(i){
  const v=lights()[i];if(!v)return;
  if(v.bit){Climb.light(v);return}
  if(v.open)return;
  v.open=true;sound('lamp');burst(v.x,v.y-74,'#ffd263',14);
  if(!sc.done&&goalMet())clearField();save()
 }
 // 仅提交机关编号，领队重新核对实际位置和本场状态。箱子、矿脉、拾物、NPC 仍走个人入口。
 function interact(o){
  const f=field();if(!f||!o)return false;
  const a=sync(f),r=sc.room;
  let kind='',i=-1;
  if(road(r)){
   i=lights().findIndex(q=>close(p,q.x,q.y,q.bit?85:72,q.bit?12:88)&&
     (q.bit?q.label===o.label:!q.open&&o.label===(sc.road?'拾'+sc.relic:'点灯')));
   if(i<0)return false;
   kind='light';if(f.leader===f.me){a.lit|=1<<i;return false}
  }else if(f.me===f.leader)return false;
  else if(r===14&&sc.raid.phase===1&&sc.zone!==4){
   i=sc.raid.points.findIndex(q=>!q.done&&close(p,q.x,q.y,75,62));kind='raid'
  }else if(r===15&&o.label.startsWith('揭开')){
   i=sc.realm20.towers.findIndex(q=>!q.open&&close(p,q.x,q.y,101,17));kind='seal'
  }else if(r===10&&o.label==='交药'){kind='medicine';i=0}
  else if(r===10&&o.label==='鸣铃定妖'){
   i=Bamboo.bells.findIndex(x=>close(p,x,300,99,29));kind='bell'
  }
  if(i<0)return false;
  Online26.send(f.leader,'route',{key:f.key,epoch:f.epoch,seq:++serial,kind,i,x:Math.round(p.x),y:Math.round(p.y)});
  return true
 }
 function accept(d,v){
  const f=field();
  if(!f||!d||!v||f.leader!==f.me||f.epoch!==d.epoch||f.key!==d.key||place().key!==d.key||
     v.id===f.me||!f.peers.some(a=>a.id===v.id)||!(v.hp>0)||!int(d.seq,Number.MAX_SAFE_INTEGER,1)||
     !int(d.i,5)||!finite(d.x,0,sc.width)||!finite(d.y,-20000,G)||!close(v,d.x,d.y,192,160))return false;
  const a=sync(f),i=d.i,r=sc.room;
  if((a.seen.get(v.id)||0)>=d.seq)return false;
  a.seen.set(v.id,d.seq);
  if(d.kind==='light'&&road(r)){
   const q=lights()[i];if(!q||!close(d,q.x,q.y,q.bit?86:73,q.bit?13:89))return false;
   a.lit|=1<<i;light(i);return true
  }
  if(sc.done)return false;
  if(d.kind==='raid'&&r===14&&[0,1,2,3,5,10,11].includes(sc.zone)){
   const b=sc.raid,q=b.points[i];
   if(!q||q.done||b.phase!==1||!close(d,q.x,q.y,76,63))return false;
   Raid.act(b,sc.zone,i);return true
  }
  if(d.kind==='seal'&&r===15){
   const b=sc.realm20,q=b.towers[i];
   if(!q||q.open||q.alive||b.route[b.n]!==i||!close(d,q.x,q.y,102,18))return false;
   Realm20.unseal(b,q,'灯台尚未解封');return true
  }
  if(r===10&&d.kind==='medicine'&&sc.bamboo.mode===1&&sc.bamboo.depart!==null&&
     sc.elapsed-sc.bamboo.depart<32&&close(d,sc.gate,G,220,30)){Bamboo.finish(sc.bamboo,true);return true}
  if(r===10&&d.kind==='bell'&&sc.bamboo.mode===2&&close(d,Bamboo.bells[i],300,100,30)){
   Bamboo.useBell(sc.bamboo,i,true);return true
  }
  return false
 }
 function tick(dt){if(sc.bamboo)Bamboo.tick(dt,true)}


 // A compact allow-list for transient scene state. Never merge network objects into sc or s.
 const round=n=>Math.round(n*1000)/1000;
 const bits=(list,k)=>list.reduce((n,q,i)=>n|(q[k]?1<<i:0),0);
 function pack(){
  const a=sync(field()),r=sc.room,b=sc.bamboo,q=sc.raid,h=sc.realm20,g=sc.farm20;
  const d={key:place().key,seq:++serial,t:round(sc.elapsed),done:!!sc.done};
  if(road(r)){
   d.lit=a.lit;d.high=!!sc.fells?.awakened;d.wild=sc.wildKills;d.next=sc.untilNext;
   if(g)d.hunt=[g.mode,g.wave,round(g.left),round(g.limit),round(g.ready),round(g.active)]
  }
  if(sc.patrol)d.watch=[bits(sc.pages,'got'),sc.wave,sc.protect,round(sc.next),round(sc.trap),
   round(sc.kidX||0),sc.group||0,!!sc.spawned,sc.down,!!sc.patrolWon];
  if(b)d.bamboo=[b.depart===null?null:round(b.depart),b.wave,b.spawn,round(b.next),b.pause,b.cleared,
    round(b.lock),!!b.won,sc.down,b.restock.map(t=>[t.x,t.i,round(t.at)])];
  if(q)d.raid=[q.phase,q.guards,q.n,round(q.clock),round(q.sec),q.bag,round(q.heat),q.turn,q.mask,
    q.guardWave,q.flagTime,round(q.fire||0),round(q.deadline||0),round(q.next||0),
    q.tones?.slice()||null,q.faces?.slice()||null,q.points.map(o=>[o.x,o.y,o.done])];
  if(h)d.trial=[h.n,round(h.clock),round(h.next),h.cycle,h.angered,h.towers.map(o=>o.alive)];
  return d
 }
 const arr=(a,n)=>Array.isArray(a)&&a.length===n;
 const bool=x=>typeof x==='boolean';
 const timer=x=>finite(x,-1e7,1e7);
 const triple=a=>arr(a,3)&&a.every(v=>int(v,2));
 function check(d){
  if(!d||d.key!==place().key||!int(d.seq,Number.MAX_SAFE_INTEGER,1)||!finite(d.t,0,1e7)||!bool(d.done))return false;
  if(road(sc.room)){
   if(!int(d.lit,7)||!bool(d.high)||!int(d.wild)||!int(d.next,1e9,1))return false;
   if(d.hunt!=null){
    const f=d.hunt;
    if(!arr(f,6)||!int(f[0],3,1)||!int(f[1])||!finite(f[2],0,19)||!finite(f[3],9,19)||
      !finite(f[4],-1,4)||!timer(f[5]))return false
   }
  }
  if(sc.patrol){
   const w=d.watch;
   if(!arr(w,10)||!int(w[0],4095)||!int(w[1],5)||!finite(w[2],0,100)||!timer(w[3])||!timer(w[4])||
     !finite(w[5],0,sc.width)||!int(w[6],6)||!bool(w[7])||!int(w[8],100)||!bool(w[9]))return false;
   if(d.done&&w[9]&&![w[0]===4095&&w[8]===12,w[5]>=sc.gate&&w[2]>0,w[1]===5&&w[2]>0,w[8]===2][sc.room-6])return false
  }
  if(sc.bamboo){
   const b=d.bamboo;
   if(!arr(b,10)||b[0]!==null&&!finite(b[0],0,d.t)||!int(b[1],4)||!int(b[2],4)||!timer(b[3])||
     !bool(b[4])||!int(b[5])||!finite(b[6],0,6)||!bool(b[7])||!int(b[8])||!Array.isArray(b[9])||b[9].length>18||
     !b[9].every(q=>arr(q,3)&&int(q[0],8640)&&int(q[1],2)&&timer(q[2])))return false;
   if(!d.done&&sc.bamboo.mode===2&&(b[1]===4||!b[4]&&b[2]>=(b[1]===3?4:3)))return false;
   if(d.done&&(sc.bamboo.mode===0||b[7]&&(sc.bamboo.mode===2?b[1]!==4:b[0]===null||d.t-b[0]>32)))return false
  }
  if(sc.raid){
   const q=d.raid,z=sc.zone;
   if(!arr(q,17)||!int(q[0],3)||!int(q[1],8)||!int(q[2],[3,3,2,3,0,0,4,0,2,5,3,0][z])||
    !finite(q[3],0,1e7)||!finite(q[4],0,1e7)||!bool(q[5])||!finite(q[6],0,6)||!int(q[7])||!int(q[8],7)||
    !int(q[9],2)||!int(q[10],35,20)||!finite(q[11],0,1800)||!timer(q[12])||!timer(q[13])||
    !(q[14]===null||triple(q[14]))||!(q[15]===null||triple(q[15]))||
    !arr(q[16],q[0]===1?[3,3,3,3,1,3,4,0,2,5,3,3][z]:0)||
    !q[16].every(o=>arr(o,3)&&int(o[0],1900)&&int(o[1],G)&&bool(o[2])))return false;
   if(q[0]===1&&(z===5&&!q[14]||z===10&&!q[15])||q[0]===2&&!sc.raid.boss||d.done!==(q[0]===3))return false
  }
  if(sc.realm20){
   const q=d.trial;
   if(!arr(q,6)||!int(q[0],3)||!finite(q[1],0,1e7)||!timer(q[2])||!int(q[3])||!bool(q[4])||
    !arr(q[5],3)||!q[5].every(v=>int(v,4))||q[0]===3&&!sc.realm20.boss&&!d.done)return false
  }
  return true
 }
 function apply(d){
  const f=field();
  if(!f||f.me===f.leader||!sc||sc.owner!==s||f.key!==d?.key||!check(d))return false;
  const state=sync(f),r=sc.room;
  if(d.seq<=state.last)return false;
  state.last=d.seq;
  if(road(r)){
   state.lit|=d.lit;
   for(let i=0;i<3;i++)if(d.lit&(1<<i))light(i);
   if(sc.fells)sc.fells.awakened=d.high;
   sc.wildKills=d.wild;sc.untilNext=d.next;
   // Kill streaks and the best streak in the save count only this player's own credited kills.
   if(d.hunt){
    const [mode,wave,left,limit,ready,active]=d.hunt;
    sc.farm20={mode,wave,left,limit,ready,active,n:sc.farm20?.n||0,live:sc.mobs.filter(m=>m.farm20&&m.hp>0)}
   }else sc.farm20=null
  }
  if(!sc.patrol&&!sc.bamboo&&!sc.raid&&!sc.realm20&&r!==3&&r!==5)return true;
  if(sc.done)return true;
  sc.elapsed=d.t;
  let win=false;
  if(sc.patrol){
   const w=d.watch;
   sc.pages.forEach((a,i)=>a.got=!!(w[0]&(1<<i)));
   [,sc.wave,sc.protect,sc.next,sc.trap,sc.kidX,sc.group,sc.spawned,sc.down,win]=w
  }
  if(sc.bamboo){
   const b=sc.bamboo;
   [b.depart,b.wave,b.spawn,b.next,b.pause,b.cleared,,win,sc.down]=d.bamboo;
   if(b.mode===2)b.lock=d.bamboo[6];
   b.restock=d.bamboo[9].map(([x,i,at])=>({x,i,at}))
  }
  if(sc.raid){
   const a=sc.raid,q=d.raid;
   [a.phase,a.guards,a.n,a.clock,a.sec,a.bag,a.heat,a.turn,a.mask,a.guardWave,a.flagTime,a.fire,a.deadline,a.next]=q;
   a.tones=q[14]?.slice();a.faces=q[15]?.slice();
   a.points=q[16].map(([x,y,done])=>({x,y,done}))
  }
  if(sc.realm20){
   const h=sc.realm20,q=d.trial;
   [h.n,h.clock,h.next,h.cycle,h.angered]=q;
   h.towers.forEach((a,i)=>{a.alive=q[5][i];a.open=h.route.indexOf(i)<h.n})
  }
  if(!d.done){state.active=true;return true}
  // A player arriving in an already finished instance has not participated. Boss rewards are only from Loot26.
  if(state.active&&s.hp>0&&(sc.patrol||sc.bamboo)){
   if(menu)return true;
   if(sc.patrol)patrolResult(win,'本次夜巡未能完成。');
   else Bamboo.finish(sc.bamboo,win);
  }else if(!sc.done){
   // World.saveHere() permanently unlocks a story boss gate on sc.done. Only a local kill may do this.
   if(r!==3)sc.done=true;
   if(!state.late){state.late=true;toast('本场已结束，请与队友重新入场')}
  }
  return true
 }
 return {place,valid,follow,near,above,guest,tick,interact,accept,pack,apply,reset}
})();
