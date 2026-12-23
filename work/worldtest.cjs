// Run with node work/sim.cjs 0 48 or 0,1,2,3 48; default simulates a keyboard-only casual.
const fs=require('fs'),vm=require('vm'),path=require('path');
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
const names=read('build.py').match(/names=['"]([^'"]+)/)[1].split(/\s+/);
for(const n of ['lore','letters','gear','skills','spirit','honor','fishing','souls'])if(!names.includes(n)&&fs.existsSync(path.join(__dirname,n+'.js')))names.unshift(n);
const scripts=names.filter(n=>!['wind','sound','resonance'].includes(n)).map(n=>new vm.Script(read(n+'.js'),{filename:n+'.js'}));
const [jobList='0,1,2,3',count='48',seed='73',strategy='simple']=process.argv.slice(2);
async function simulate(hero){
 const nil=()=>{},events={},data={},math=Object.create(Math);
 let state=+seed;
 math.random=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
 const stub=new Proxy(nil,{get:(_,name)=>name==='measureText'?v=>({width:String(v).length*18}):String(name).startsWith('create')?()=>stub:nil});
 const can={getContext:()=>stub,addEventListener:nil,remove:nil,focus:nil,style:{},click:nil};
 const ctx=vm.createContext({Math:math,console,setInterval:nil,setTimeout:nil,SFX:stub,Wind:stub,ready:{then(fn){fn();return {catch:nil}}},requestAnimationFrame:nil,Path2D:class{},images:[],document:{addEventListener:nil,querySelector:()=>can,createElement:()=>({...can})},localStorage:{getItem:k=>data[k],setItem:(k,v)=>data[k]=v},addEventListener:(k,f)=>events[k]=f,events,hero,count:+count,strategy,Blob,URL:{createObjectURL(blob){ctx.exported=blob;return 'blob:mock'},revokeObjectURL:nil}});
 ctx.window=ctx;
 ctx.performance=performance;
 ctx.images=Array.from({length:10},()=>({width:1254,height:1254,naturalWidth:1254,naturalHeight:1254}));
 for (const script of scripts)script.runInContext(ctx);
 await vm.runInContext('('+runner.toString()+')()',ctx,{timeout:180000});
}
async function runner(){
 enabled=false;
 const check=(a,msg)=>{if(!a)throw Error(msg+' '+JSON.stringify([s?.pos,sc?.key,sc?.branch,screen,menu,s?.clear,p?.x]))};
 const close=()=>{if(menu==='talk')back()};
 const trip=(tag)=>{
  const g=sc.ports.find(v=>v.tag===tag);check(g,'missing '+tag);p.x=g.x;p.y=G;
  const was=sc;interact();check(was!==sc&&sc.zone===g.z&&sc.branch===g.b&&sc.room===g.r,'trip '+tag);
  check(validHero(s),'invalid after '+tag);close();
 };
 const reload=()=>{save();const pending=(s.haul?.queue||[]).reduce((n,a)=>n+a.gold,0);let before=JSON.stringify([sc.key,Math.round(p.x),s.clear,s.gold+pending,s.vessels,s.world.records[sc.key]]);
  goTitle();primary();close();check(before===JSON.stringify([sc.key,p.x,s.clear,s.gold,s.vessels,s.world.records[sc.key]]),'reload')};
 const kill=m=>hit(m,1e8,'none',1);
 const touch=a=>{p.x=a.x;p.y=a.y;interact()};
 const opened=new Set();
 begin(1);back();let copy=JSON.parse(JSON.stringify(s));delete copy.world;delete copy.vessels;
 check(!validHero(copy),'missing 2.0 world rejected');check(!validHero({...s,v:1}),'v1 rejected');
 copy=JSON.parse(JSON.stringify(s));copy.gear.slots[0].rank=5;check(validHero(copy),'current +5 save');loadSlot(1,copy);check(s.gear.slots[0].rank===5&&s.vessels.active===0&&validHero(s),'current reload');
 begin(1);back();trip('东');trip('左');trip('西');trip('岔');trip('岔');trip('左');
 for(let z=0;z<12;z++){
  check(sc.zone===z&&sc.room===4,'bad village');opened.add(sc.key);
  trip('西');
  for(let b=1;b<=2;b++){
    const k=sc.key;opened.add(sc.key);check(sc.branch===b&&sc.road,'side path');
    const block=sc.ports.find(v=>v.tag==='右');touch({x:block.x,y:G});check(k===sc.key,'locked gate');
    p.x=sc.post;World.tickPost();check(sc.rec.post,'stone');
    if(sc.lamps.length){touch(sc.lamps[0]);reload();check(sc.lamps[0].open,'lit');for(const a of sc.lamps.slice(1))touch(a)}
    if(sc.ward){kill(sc.mobs.find(v=>v.elite&&v.guard));reload();check(sc.mobs.filter(v=>v.guard).length===7&&!sc.mobs.some(v=>v.guard&&v.elite),'ward reset')}
    else if(sc.road.rule===1){kill(sc.mobs.find(v=>v.sealBit===1));reload();check(sc.mobs.filter(v=>v.sealBit).length===1,'double spawn')}
    touch(sc.chest);check(sc.rec.box&&s.side[z]===0,'side chest');
    const wards=s.vessels.wards;
    for(const m of sc.mobs.filter(v=>sc.ward?v.guard:v.sealBit))kill(m);
    check(menu==='talk'&&sc.done&&s.vessels.wards===wards+1&&s.clear===4*z+b,'quest completion');close();
    reload();check(sc.rec.done&&sc.chest.open,'persisted');
    trip('右');
  }
  check(sc.room===2&&!sc.branch,'join');trip('岔');check(sc.branch===2,'return');trip('右');
  trip('左');
  check(sc.room===1&&!sc.branch,'return to street');trip('左');
  for(let r=0;r<3;r++){
    check(sc.room===r&&sc.zone===z,'wrong area');opened.add(sc.key);
    for(const a of sc.lamps)touch(a);
    if(r===2){
      check(sc.shrine,'hidden altar');touch(sc.shrine);check(menu==='shrine','prompt');
      clicks=[];Shrine.panel();clicks[Shrine.answers[z]].fn();check(Shrine.lit(z)&&Shrine.pairs(s)===z+1,'ritual');back()
    }
    touch(sc.chest);check(s.side[z]===1,'chest');
    for(const m of sc.mobs.filter(v=>r===2?v.sealBit:!v.elite).slice(0,r===2?2:sc.goal))kill(m);
    check(sc.done,'complete street');reload();trip('右')
  }
  opened.add(sc.key);kill(sc.mobs.find(v=>v.boss));check(s.clear===4*z+4,'boss');
  if(sc.result){check(!menu,'automatic boss menu');p.x=sc.width/2;interact();check(menu==='talk','boss recap');closeMenu()}
  sc.delay=0;trip('右');
  check(sc.room===4,'next hub');trip('返');trip('右');
 }
 check(opened.size===84&&s.riddles===4095&&Object.keys(s.chests).length===36&&validHero(s),'world count');reload();
 console.log('PASS scenes',opened.size,'24 stories, 12 riddles, 60 chests, forward/reverse, v1 rejected, v2 +5 save, 12 bosses, reload');
 const bad=JSON.parse(JSON.stringify(s));bad.world.branch=17;check(!validHero(bad),'bad branch');
 bad.world.branch=0;bad.vessels.charge[0]=2;check(!validHero(bad),'bad container');
 begin(0);back();travel(0);p.x=444;let got=0;
 for(let n=1;n<=4;n++){
  const enemy=sc.mobs[n-1];enemy.x=p.x+25;kill(enemy);
  if(n===1||n===4)check(sc.orbs.some(v=>v.k===3),'purple pity');
  for(let j=0;j<80;j++)Souls.tick(sc,p,s,st,1/90,true)
 }
 check(s.vessels.full[0]&&s.ore>0,'filled');const amt=s.vessels.full[0];
 Vessels.upgrade(s,0,0);stats();move(.01);check(p.rank===1&&s.vessels.full[0]===amt-1&&validHero(s),'first upgrade');
 console.log('PASS 4 kills, soul pull, auto refill, full container consumed, +1 weapon, invalid saves rejected');
}

simulate(0).catch(err=>{console.error(err);process.exitCode=1})
