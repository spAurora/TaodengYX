// 桃灯夜行 · 同图战斗。发招者保留装备、连击和自身恢复的计算，只有地图领队能扣怪血和结算。
'use strict';
window.Strike26=(()=>{
 const {abs,min,max,round}=Math;
 const effects=['none','burn','bind','stun','freeze','pierce','slow','shatter','drain','heal'];
 const int=(v,a,b)=>Number.isSafeInteger(v)&&v>=a&&v<=b;
 const point=o=>o&&Number.isFinite(o.x)&&Number.isFinite(o.y)&&o.x>=0&&o.x<=sc.width&&o.y>=-20000&&o.y<=G+400;
 const field=()=>window.Online26?.field?.()||null;
 const peers=new Map(),books=new Map();
 let pending=null,serial=0;
 function reset(){pending=null;peers.clear()}
 function target(m){
  const f=field();
  if(!f||f.me!==f.leader)return p;
  let best=p,dist=s.hp>0?abs(m.x-p.x)+abs(m.y-p.y)*1.8:Infinity;
  for(const ally of f.peers){
   if(ally.id===f.me||ally.busy||!(ally.hp>0)||!point(ally))continue;
   const dy=abs(ally.y-m.y);
   if(!m.boss&&dy>130)continue;
   const score=abs(ally.x-m.x)+dy*1.8;
   if(score<dist){best=ally;dist=score}
  }
  return best
 }
 function begin(m,dot){
  const f=field();
  if(!f||m.dummy)return null;
  const guest=f.me!==f.leader;
  // Burning damage ticks exactly once in the owner's AI.
  if(guest&&dot)return false;
  const id=Swarm26.id(m);
  if(!int(id,1,2147483647))return guest?false:null;
  return {f,guest,id,slow:m.slow||0,stun:m.stun||0,fracture:m.fracture||0,
   mark:m.brand23||0,fire:m.fire||0,burn:m.burn||0}
 }
 function send(f,by,hits){
  const msg={by,n:++serial,epoch:f.epoch,hits};
  if(f.me===f.leader)Online26.broadcast('fight',msg);
  else Online26.send(f.leader,'fight',msg)
 }
 // Packet order is per sender, not per target. A wave is sent in batches of up to 32 contacts.
 function enqueue(f,row){
  if(!pending){
   const queue=pending={epoch:f.epoch,me:f.me,leader:f.leader,scene:sc,rows:[]};
   queueMicrotask(()=>{
    if(queue!==pending)return;
    pending=null;
    const now=field();
    if(!now||now.epoch!==queue.epoch||now.me!==queue.me||now.leader!==queue.leader||queue.scene!==sc)return;
    for(let i=0;i<queue.rows.length;i+=32)send(now,now.me,queue.rows.slice(i,i+32))
   })
  }
  if(pending.scene===sc&&pending.epoch===f.epoch&&pending.rows.length<512)pending.rows.push(row)
 }
 function record(before,m,value,effect,dir,dot,source,crit,strong,cast){
  const f=before.f;
  const changed=k=>m[k]>before[k]?min(4000,round(m[k]*1000)):0;
  const fire=effect==='burn'||m.burn>before.burn||m.fire>before.fire?round((m.fire||0)*100):0;
  const mark=m.brand23>before.mark?m.inscriber23:'';
  const pull=cast?.tech23.shape==='pull'?round(cast.cx):null;
  const thunder=cast?.element==='thunder'?1:0;
  // Keep the signed direction even on a stationary hit. Grade 3 denotes a burn tick.
  enqueue(f,[before.id,value,source,effects.indexOf(effect),dot?3:strong?2:crit?1:0,dir,
   changed('fracture'),changed('slow'),changed('stun'),fire,mark,pull,thunder])
 }
 function valid(row){
  if(!Array.isArray(row)||row.length!==13)return false;
  const [id,n,k,fx,grade,d,armor,slow,stun,fire,mark,pull,thunder]=row;
  return int(id,1,2147483647)&&int(n,1,5000000)&&(int(k,-1,20)||int(k,25,29))&&
   int(fx,0,effects.length-1)&&int(grade,0,3)&&int(d,-1,1)&&int(armor,0,4000)&&int(slow,0,4000)&&
   int(stun,0,2500)&&int(fire,0,20000000)&&typeof mark==='string'&&mark.length<=16&&
   (pull===null||int(pull,-600,sc.width+600))&&int(thunder,0,1)
 }
 // The receiver knows legal unlocks, effects and branches, without trusting a supplied skill name.
 function known(actor,k,fx,mark,pull,thunder){
  if(k===-1)return !fx&&!mark&&pull===null&&!thunder;
  if(!books.has(actor.job)){
   const byId=Array.from({length:30},()=>[]);
   for(const tier of [1,2])for(const path of [1,2]){
    const d={job:actor.job,tier,lineage:{path,r:[0,0,0]}};
    for(const a of Codex17.list(d).concat(School.list(d)))byId[a.id].push(Tech23.decorate(a,d.job))
   }
   books.set(actor.job,byId)
  }
  // Automatic second-promotion attacks also report source 1.
  if(k===1&&actor.lv>=28&&!mark&&pull===null&&!thunder)return true;
  return books.get(actor.job)[k].some(a=>a.unlock<=actor.lv&&a.effect===effects[fx]&&
   (!mark||mark===Tech23.markKey(a.name)&&a.tech23.gain==='mark')&&(pull===null||a.tech23.shape==='pull')&&
   (!thunder||a.element==='thunder'))
 }
 function bucket(now,visit){return {time:now,left:384,targets:new Map(),last:0,visit}}
 function accept(b,actor,m,row,now){
  const [id,n,k,fx,grade,dir,,,,fire,mark,pull,thunder]=row;
  if(!m||m.hp<=0||m.dummy||grade===3||!dir||!point(actor)||!(actor.hp>0)||!int(actor.lv,1,60))return false;
  const atk=max(24,min(actor.atk||40+actor.lv*10,280+50*actor.lv));
  const close=k===0&&(actor.job===0||actor.job===3);
  if(!Number.isFinite(atk)||n>atk*(k===0?18:96)||fire>atk*800||abs(actor.x-m.x)>(close?620:1900)||
     abs(actor.y-m.y)>(close?550:1100)||pull!==null&&abs(pull-m.x)>600)return false;
  // No player-supplied text is rendered or persisted. Only a known move may sign a brand.
  if(!known(actor,k,fx,mark,pull,thunder))return false;
  if(b.left<1)return false;
  let item=b.targets.get(id);
  if(!item){item={at:now,left:32,power:255};b.targets.set(id,item)}
  const elapsed=max(0,now-item.at);
  item.left=min(32,item.left+elapsed*27);
  item.power=min(255,item.power+elapsed*123);
  item.at=now;
  if(item.left<1||item.power<n/atk)return false;
  item.left--;item.power-=n/atk;b.left--;
  return true
 }
 function apply(m,row){
  const [,v,,fx,,dir,armor,slow,stun,heat,mark,pull,thunder]=row;
  if(thunder&&m.chill>0){m.chill=0;if(!m.boss)m.stun=0;burst(m.x,m.y-39,'#b2efff',9,170);float(m.x,m.y-125,'碎冰',mint,18)}
  if(pull!==null&&!m.elite&&!m.boss){
   const span=m.limit>0?m.limit:sc.width,home=m.home??m.x;
   m.x=clamp(m.x+(pull-m.x)*.47,max(38,home-span),min(sc.width-38,home+span))
  }
  m.hp-=v;
  contact26(m,heat*.05,effects[fx],dir,false);
  if(armor)m.fracture=max(m.fracture||0,armor/1000);
  if(slow)m.slow=max(m.slow||0,slow/1000);
  if(stun&&!m.boss){m.stun=max(m.stun||0,stun/1000);m.attack=0}
  if(heat){m.fire=heat/100;m.burn=1.6;m.burnCd=.4}
  if(mark){m.brand23=s.play+4;m.inscriber23=mark}
 }
 function receive(from,msg){
  const f=field();
  if(!sc||!s||!p||!f||!msg||msg.epoch!==f.epoch||from===f.me||!int(msg.n,1,Number.MAX_SAFE_INTEGER)||
     !Array.isArray(msg.hits)||!int(msg.hits.length,1,32))return false;
  const owner=f.me===f.leader;
  if(owner?from!==msg.by:from!==f.leader||msg.by===f.me)return false;
  const actor=f.peers.find(a=>a.id===msg.by),sender=f.peers.find(a=>a.id===from);
  if(!actor||!sender||!int(actor.job,0,3))return false;
  for(const row of msg.hits)if(!valid(row))return false;
  const now=performance.now()/1000;
  let b=peers.get(from);
  if(!b||b.visit!==sender.visit){b=bucket(now,sender.visit);peers.set(from,b)}
  if(msg.n<=b.last)return false;
  b.last=msg.n;b.left=min(384,b.left+max(0,now-b.time)*270);b.time=now;
  if(b.targets.size>96)for(const [id,e] of b.targets)if(now-e.at>3)b.targets.delete(id);
  const accepted=[],room=sc;
  for(const row of msg.hits){
   if(sc!==room)break;
   const [id,n,k,fx,grade,dir]=row,m=Swarm26.mob(id,!owner);
   if(!m)continue;
   if(owner){
    if(!accept(b,actor,m,row,now)||Feast.block(m,false))continue;
    apply(m,row)
   }
   impact26(m,n,effects[fx],dir,grade===3,k,actor.job,grade===1||grade===2,grade===2,true);
   accepted.push(row);
   if(owner&&m.hp<=0)finishStrike26(m)
  }
  // Observers render only. The original sender has already predicted this feedback.
  if(owner&&accepted.length&&room===sc&&field()?.epoch===f.epoch)send(f,msg.by,accepted);
  return accepted.length>0
 }
 return {begin,record,receive,target,reset}
})();
