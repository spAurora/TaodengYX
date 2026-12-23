"""Offline integration of personal drops over a simulated four-player transport.
Run with --bundled for the packaged HTML. Test contexts never touch a real save.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
import re,base64,sys
P=Path(__file__).resolve().parent
def source(pg):
    modules=re.search(r"names='(.*?)'",(P/'build.py').read_text('utf8'))[1].split()
    atlas=','.join('"data:image/png;base64,'+base64.b64encode((P/f'art{i}.png').read_bytes()).decode()+'"' for i in range(10))
    scripts=[(P/(name+'.js')).read_text('utf-8-sig') for name in modules]
    js='\n'.join('<script>\n'+script+'\n</script>' for script in scripts)
    page=(P/'shell.html').read_text('utf8').replace('/*ATLAS*/',atlas).replace('<!--MODULES-->',js)
    pg.route('**/shell.html',lambda r:r.fulfill(body=page,content_type='text/html; charset=utf-8'))
    pg.goto((P/'shell.html').as_uri())
checks="""()=>{
 const check=(x,why)=>{if(!x)throw Error(why)},out=[];
 let me='A',key='0-0',epoch='9137a4a2b68b70f71acbd315',party=true;
 const players=['A','B','C','D'].map(id=>({id})),packets=[],mirrors=new Map(),swarm=window.Swarm26;
 window.Online26={...window.Online26,
   field:()=>party?{me,key,epoch,peers:players,leader:'A'}:null,
   broadcast:(tag,data)=>{check(me==='A'&&tag==='loot','rebroadcast');packets.push(JSON.parse(JSON.stringify(data)))}
 };
 window.Swarm26={...swarm,mob:(id,removed)=>mirrors.get(id)||swarm.mob(id,removed)};
 enabled=screenShake=false;
 function fresh(who,r=0,z=0,branch=0){
  party=false;me=who;mirrors.clear();Loot26.reset();begin(me.charCodeAt(0)-65);back();
  s.clear=r===3?3:0;
  enter(z,r,branch);fog=0;notices=[];s.bounty18={wins:Array(72).fill(0),active:[{id:0,step:0,n:0}]};
  party=true;key=Route26.place().key
 }
 function kill(m){
  m.hp=0;
  const n=s.kills,before=packets.length;
  loot(m);loot(m);
  check(s.kills===n+1&&packets.length===before+1,'leader duplicates');
  return packets.at(-1)
 }
 const deliver=(pkt,m)=>{
   if(m)mirrors.set(pkt.id,m);
   const k=s.kills,n=s.haul.queue.length;
   check(Loot26.receive('A',pkt),'rejected '+JSON.stringify(pkt));
   check(s.kills===k+1&&!Loot26.replaying()&&(!m||m.hp===0),'no credit');
   check(!Loot26.receive('A',pkt)&&s.kills===k+1,'duplicate');
   if(!(pkt.flags&4))check(s.haul.queue.length===n+1,'private loot')
 };
 fresh('A');
 const firstState=JSON.parse(JSON.stringify(swarm.pack()));
 const base=kill(sc.mobs.find(m=>!m.elite&&m.ridge==null&&m.idx===0));
 const nextState=JSON.parse(JSON.stringify(swarm.pack()));
 const rare=kill(addMob(480,G,1,true));
 const spirit=kill(addMob(440,G,2,false,false,0,true));
 check(!('item' in rare||'gold' in rare||'xp' in rare),'private prize transmitted');
 const own=d=>d.haul.queue.at(-1).item;
 const items=[own(s)];
 for(const who of ['B','C','D']){
  fresh(who);
  const kills=s.kills,n=s.haul.queue.length;
  for(const bad of [null,[],{...base,id:0},{...base,id:1.5},{...base,z:6},{...base,flags:2},
    {...base,flags:-1},{...base,key:'0-1'},{...base,epoch:'x'},{...base,tower:2},
    {...base,x:1e9},{...base,y:NaN},{...base,home:'3'},{...base,i:4},{...base,branch:1}]){
    check(!Loot26.receive('A',bad),'malformed packet')
  }
  check(!Loot26.receive('D',base),'untrusted source');
  check(s.kills===kills&&n===s.haul.queue.length,'invalid reward');
  check(swarm.apply(firstState),'initial snapshot');
  const m=swarm.mob(base.id);
  check(!!m,'missing mirror');
  loot(m);check(s.kills===kills,'unconfirmed local kill');
  if(who==='C')check(swarm.apply(nextState)&&!swarm.mob(base.id)&&swarm.mob(base.id,true)===m,'retired mirror');
  check(!Loot26.receive('A',{...base,flags:17}),'altered elite');
  deliver(base);check(m.hp===0,'mirror not removed');
  check(s.bounty18.active[0].n===1&&sc.down===1&&s.seen[0]===1,'quest');
  deliver({...rare,gold:1e9,item:{q:79}});
  check(own(s)&&own(s).q<=4&&s.haul.queue.at(-1).gold<1000,'spoofed prize');
  items.push(own(s));
  const orbs=sc.orbs.length;
  deliver(spirit);
  check(sc.orbs.length>orbs&&s.haul.queue.length===2,'summon rules');
  s.haul.pet=true;p.x=1350;
  const picked=s.haul.picked;Haul.tick(7);
  check(!s.haul.queue.length&&s.haul.picked===picked+2,'pet pickup');
  check(!Loot26.receive('A',base)&&s.kills===3,'late duplicate')
 }
 check(new Set(items.map(it=>JSON.stringify(it))).size>1,'cloned equipment');
 out.push('4 players, independent rolls, bounty, summon souls and fox collection');
 fresh('A',3);const chief=kill(sc.mobs.find(m=>m.boss));
 check(sc.done&&s.clear===4,'leader boss');
 fresh('B',3);deliver(chief,sc.mobs.find(m=>m.boss));
 check(sc.done&&s.clear===4&&own(s)?.q>=3,'story boss');
 fresh('A',5);const floor=kill(sc.mobs.find(m=>m.boss));
 fresh('B',5);check(!Loot26.receive('A',{...floor,floor:2}),'other floor');deliver(floor);
 check(s.tower===1,'tower boss');
 fresh('A',14);
 const guard=kill(sc.mobs.find(m=>m.raidGuard));
 const boss=sc.raid.boss=addMob(610,G,0,false,true);sc.raid.phase=2;const raid=kill(boss);
 fresh('B',14);
 const previous=sc.raid.guards;
 deliver(guard,sc.mobs.find(m=>m.raidGuard&&m.idx===guard.i));
 check(sc.raid.guards===previous-1,'raid guard');
 sc.raid.phase=2;deliver(raid);check(sc.done&&sc.raid.phase===3,'raid boss');
 fresh('A',15);const seal=kill(sc.mobs.find(m=>m.seal20===0));
 const nb=sc.realm20.boss=addMob(615,G,0,false,true);const realm=kill(nb);
 fresh('B',15);const remaining=sc.realm20.towers[0].alive;
 deliver(seal);check(sc.realm20.towers[0].alive===remaining-1,'seal tower');
 deliver(realm);check(sc.done&&sc.realm20.boss.counted20,'realm completion');
 out.push('story and tower bosses, raid guard and boss, realm seal and boss');
 const samples=[];
 for(const [z,r,b=0] of [[0,2],[0,0,1],[1,0,1],[2,1,2],[2,12],[7,13],[11,2],[1,10]]){
  fresh('A',r,z,b);
  const chosen=sc.mobs.find(m=>m.guard)||sc.mobs.find(m=>m.sealBit)||sc.mobs.find(m=>!m.summon);
  if(!chosen)continue;
  const before=swarm.pack(),item=kill(chosen);
  fresh('C',r,z,b);
  check(swarm.apply(before),'map mirror '+key);
  check(!Loot26.receive('A',{...item,key:key+'.other'}),'field mismatch');
  deliver(item);if(item.seal)check(sc.rec.elite&item.seal,'seal progress');
  samples.push(key)
 }
 check(samples.length>=7,'too few samples');
 out.push('additional map snapshots '+samples.join(', '));
 fresh('A',9);const shadow=addMob(511,G,0,false,true);shadow.zone=5;
 const other=kill(shadow);fresh('B',9);deliver(other);
 check(sc.down===1&&s.seen[23]===1,'cross-zone shadow boss');
 fresh('C',2);check(!Loot26.receive('A',base),'cross-map reward');
 fresh('C',0);epoch='f'.repeat(24);check(!Loot26.receive('A',base),'old session');
 party=false;const s0=s.kills;loot(sc.mobs[0]);check(s.kills===s0+1,'single player');
 out.push('patrol boss, malformed packets, old instance, solo mode');
 return out
}"""
with sync_playwright() as pw:
    b=pw.chromium.launch(channel='msedge',headless=True,args=['--mute-audio'])
    pg=b.new_page(offline=True,viewport={'width':1280,'height':720})
    errors=[]
    pg.on('pageerror',lambda e:errors.append(str(e)))
    pg.add_init_script("window.requestAnimationFrame=()=>0;let seedLoot26=42;Math.random=()=>((seedLoot26=Math.imul(seedLoot26,1664525)+1013904223>>>0)/4294967296)")
    if '--bundled' in sys.argv:pg.goto((P.parent/'outputs'/'桃灯夜行.html').as_uri())
    else:source(pg)
    assert not errors,errors
    pg.wait_for_selector('#splash',state='detached',timeout=15000)
    print(pg.evaluate(checks))
    assert not errors,errors
    b.close()
