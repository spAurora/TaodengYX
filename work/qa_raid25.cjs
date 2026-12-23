'use strict';
// node work/qa_raid25.cjs. No DOM, canvas, account, socket, or save is provided to the world.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const src=name=>fs.readFileSync(path.join(__dirname,name+'.js'),'utf8');
const ctx={window:{}};
vm.runInNewContext(src('raid25'),ctx);
const raid=ctx.window.Raid25;
assert.deepEqual(Object.keys(ctx.window),['Raid25']);
assert.throws(()=>raid.create(-1,0,0));assert.throws(()=>raid.create(0,0,3));
const network={window:{}};
vm.runInNewContext(src('party25'),network);
const safe=network.window.Party25.safe;
// Deliver packets only after both clients have clicked. A cancellation in flight
// must return both peers to the lobby without consuming the next match.
{
 const peers=[],packets=[];
 network.performance=performance;network.Raid25=raid;
 network.Peer25={open(host,code,paired,receive){
  peers.push({paired,receive});
  return {send:msg=>packets.push(()=>peers[host?1:0].receive(msg))}
 }};
 const create=host=>network.window.Party25.create({host,mode:0,jobId:1,zone:1,notify(){}});
 const flush=()=>{while(packets.length)packets.shift()()};
 const h=create(true),g=create(false);
 peers.forEach(p=>p.paired());flush();g.prepare();flush();
 h.begin();g.prepare();g.role(2);flush();
 for(const p of [h,g]){assert.equal(p.phase,'lobby');assert.equal(p.ready,false)}
 g.prepare();flush();h.begin();flush();
 for(const p of [h,g]){assert.equal(p.phase,'game');assert.equal(p.state().players[1].job,2)}
}
const skillBits=32704,button=i=>1<<i;
for(let job=0;job<4;job++){
 for(const field of ['names','icons','cost','cool'])assert.equal(raid[field][job].length,9);
 for(let k=0;k<=8;k++){
   assert.ok(raid.names[job][k].length>=2&&raid.names[job][k].length<=(k===8?4:3));
  const w=raid.create(job,(job+1)%4,0);
  w.step(.54,1,0);
  w.step(.05,button(6+k),0);
  const q=w.snap();
  assert(q.players[0].cd[k]>0&&q.fx.some(v=>v.owner===0&&v.kind===k),'key '+job+' / '+k);
  assert.equal(q.players[0].skill,k)
 }
}
{
 // Stand beside each other and fire the very same arrow at the same marked guard.
 const explode=ally=>{
  const w=raid.create(2,2,0);
  w.step(.75,0,1);w.step(.1,button(9),0);w.step(.35,0,0);
  assert(w.snap().mobs.some(m=>m.mark>0));
  w.step(.1,ally?0:button(6),ally?button(6):0);w.step(.85,0,0);
  const s=w.snap();
  assert.equal(s.mobs.some(m=>m.mark>0),!ally);
  return s.players[0].dmg+s.players[1].dmg
 };
 assert.equal(explode(true)-explode(false),95,'only a partner can detonate a mark');
 for(let job=0;job<4;job++){
  const w=raid.create(job,job,0);
  w.step(.2,button(10),0);
  const s=w.snap();
  if(job===1)assert(s.zones.some(o=>o.kind===4&&o.live));
  else assert(s.players.every(p=>job===3?p.guard>0:p.buff>0))
 }
}
{
 const w=raid.create(2,1,0),before=w.snap();
 const json=JSON.stringify(before);
 before.players[0].hp=0;before.players[0].cd.fill(9);before.mobs.length=0;before.platforms[1].x=777;
 assert.equal(JSON.stringify(w.snap()),json,'snapshot aliases private world');
 w.step(.05,4,16);w.step(.35,0,0);
 assert(w.snap().players[1].y<w.snap().players[0].y-105,'high jump');
 w.step(.77,0,0);
 assert.equal(w.snap().players[1].y,287,'land on centre');
 w.step(.23,0,8);assert(w.snap().players[1].y>300);
 w.step(.05,32,0);assert(w.snap().players[0].dash&&w.snap().players[0].dashCd>1.2);
 const a=raid.create(0,3,1),b=raid.create(0,3,1);
 for(let i=0;i<360;i++){
  const m=(i%19===0?16:0)|skillBits;
  a.step(.05,m,skillBits);
  for(let j=0;j<3;j++)b.step(1/60,m,skillBits)
 }
 assert.equal(JSON.stringify(a.snap()),JSON.stringify(b.snap()),'packet cadence affected outcome')
}
{
 const w=raid.create(1,3,0);
 w.step(28,0,0);assert(w.snap().players[0].down);
 w.step(.7,0,1|button(15)|button(16));
 const q=w.snap();assert(q.players[1].help&&q.players[0].revive>0);
 assert.equal(q.players[1].pot,2);assert(q.players[1].potCd>10);
 w.step(.15,0,0);assert(w.snap().players[0].revive<q.players[0].revive);
 w.step(1.7,0,button(15));
 assert.equal(w.snap().players[1].saves,1);assert(w.snap().players[0].hp>0&&w.snap().players[0].ifr>0);
 const idle=raid.create(1,1,0);idle.step(60,0,0);
 assert.equal(idle.snap().done,2);
 const wait=raid.create(1,1,0);wait.step(.1,16,16);
 for(let i=0;i<1800;i++){
  const masks=wait.snap().players.map(p=>button(10)|(p.hp<p.max*.55?button(16):0));
  wait.step(.1,...masks)
 }
 assert.equal(wait.snap().done,2);assert.equal(wait.snap().t,180);assert.equal(wait.snap().msg,'时间已到')
}
let peak=0,count=0,start=180,end=0,actors=0;
const special=new Set(),bosses=new Set();
function mask(s,i){
 const p=s.players[i],ally=s.players[1-i];
 if(p.down)return 0;
 const nearest=s.mobs.slice().sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x))[0];
 const dx=ally.down?ally.x-p.x:nearest?nearest.x-p.x:0;
 const reach=ally.down?64:p.job===1||p.job===2?295:92;
 const movement=Math.abs(dx)>reach?(dx<0?1:2):0;
 return movement|(ally.down?button(15):skillBits)|(p.hp<p.max*.53?button(16):0)
}
for(let zone=0;zone<3;zone++){
 const times=[];
 for(let j=0;j<4;j++)for(let k=0;k<4;k++){
  const w=raid.create(j,k,zone),waves=new Set(),aggro=new Set();
  let s=w.snap(),total=0,prior=0,rage=false;
  const ids=new Set();
  for(let n=0;n<2800&&!s.done;n++){
   w.step(1/15,mask(s,0),mask(s,1));s=w.snap();count++;
   const str=JSON.stringify(s);
   peak=Math.max(peak,Buffer.byteLength(str));
   assert(!str.includes('null'),'non-finite snapshot value');
   if(!(n%6)||s.done)assert(safe(s),'frame rejected by network');
   assert(s.players.every(a=>a.hp>=0&&a.hp<=a.max&&a.mp>=0&&a.mp<=a.maxmp&&a.x>=26&&a.x<=1254));
   waves.add(s.wave);
   assert(s.mobs.filter(a=>a.boss).length<=1);
   for(const a of s.mobs){
    if(!ids.has(a.id)){ids.add(a.id);total+=a.max}
    if(a.boss){
     if(a.attack)aggro.add(a.target);
     bosses.add(a.zone);rage||=a.rage;
     if(prior)assert(a.hp<=prior,'boss healed');
     prior=a.hp
    }
   }
   for(const h of s.zones)special.add(zone+':'+h.kind+':'+h.live)
  }
  assert.equal(s.done,1,'party '+[zone,j,k]);assert.equal(waves.size,3);
  assert.equal(aggro.size,2,'aggro never switched '+[zone,j,k]);assert(rage);
  assert.equal(s.players[0].dmg+s.players[1].dmg,total,'unaccounted enemy damage');
  assert.equal(s.players[0].kills+s.players[1].kills,10);
  assert(s.players.every(a=>a.dmg>0));
  start=Math.min(start,s.t);end=Math.max(end,s.t);times.push(s.t);actors++;
  const done=JSON.stringify(s);w.step(4,skillBits,skillBits);assert.equal(JSON.stringify(w.snap()),done)
 }
 console.log(raid.maps[zone],times.length,Math.min(...times),Math.max(...times))
}
assert.equal(bosses.size,3);assert.equal(actors,48);assert(peak<=12000);
for(const key of ['0:0:false','0:3:true','1:1:false','1:2:false','2:2:false','2:3:true'])assert(special.has(key),key);
assert(start>=45&&end<180);
console.log('PASS', {actors,count,start,end,peak});
