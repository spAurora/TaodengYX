"""End-to-end four-player test. --cloud connects to PeerJS using disposable browser profiles.
Without --cloud, use the same protocol on independent pages via a local broadcast channel."""
from pathlib import Path
import argparse
from playwright.sync_api import sync_playwright
P=Path(__file__).resolve().parent
ap=argparse.ArgumentParser()
ap.add_argument('--game',type=Path,default=P.parent/'outputs'/'桃灯夜行.html')
ap.add_argument('--cloud',action='store_true')
ap.add_argument('--photo',action='store_true')
ap.add_argument('--interrupt',action='store_true',help='Drop a committed trade receipt and disconnect its recipient')
opt=ap.parse_args()
boot="""j=>{
 const C=window.Peer;
 window.links=[];
 window.Peer=class extends C{connect(...args){const c=super.connect(...args);links.push(c);return c}};
 enabled=false;slot=0;look=j;aliasBox.value=['青竹','阿梨','木弦','行雨'][j];begin(j);back();
 s.gear.bag=[Gear.rollSlot(10+j,4,j)];s.level=18;stats();save();
 window.team=()=>Online26.info();
 window.me=()=>team().me;
 window.status26=()=>[menu,s.alias,team().status,team().peers.map(m=>[m.name,m.online,m.here,m.lead]),sc.room,s.kills,s.clear,Online26.stall(),notices.map(n=>n.str)];
 window.bag26=()=>s.gear.bag.map(a=>a.level);
 window.valid26=()=>validHero(Hub20.read(getLocal(saveKey(0))));
 window.ok26=()=>!Online26.stall()&&team().connected&&team().peers.filter(a=>a.online).length===4;
 window.at26=id=>Online26.follow(id)
}"""
mock="""()=>{
 window.mock26=o=>{
 const {id,host,onJoin,onDrop,onData,onNote}=o;
 const bus=window.bus;
 const live=new Set();
 const out=(k,data)=>bus.postMessage({to:k,from:host?'host':id,data});
 const send=(k,data)=>{if(!live.has(k))return false;out(k,data);return true};
 bus.onmessage=e=>{
  const {to,from,data}=e.data;
  if(to!==(host?'host':id))return;
  if(data==='open'){live.add(from);if(host)out(from,'open');onJoin(from)}
  else if(data==='close'){live.delete(from);onDrop(from)}
  else if(live.has(from))onData(from,data)
 };
 const close=()=>{for(const k of live)out(k,'close');live.clear()};
 const retry=()=>{if(!host)out('host','open')};
 window.testBreak=()=>{close();onDrop('host');setTimeout(retry,500)};
 queueMicrotask(()=>{if(host)onNote('房间已创建，等待队友');else retry()});
 return {send,close,retry,connected:id=>live.has(id),peers:()=>[...live],kick:id=>out(id,'close')}
 }
 window.Net26={open:mock26}
}"""
def run(pw):
 browsers=[];pages=[];errs=[]
 def ev(j,js,*args):return pages[j].evaluate(js,*args)
 def wait(j,js,time=12000):
  try:pages[j].wait_for_function(js,timeout=time,polling=45)
  except Exception:
   print('Timeout',j,js,flush=True);raise
 def click(j,x,y):
  ev(j,'render()');pages[j].mouse.click(x,y)
 def key(j,k):pages[j].keyboard.press(k)
 def image(j,n):
  if opt.photo:
   ev(j,'render()');pages[j].screenshot(path=str(P/(n+'.jpg')),type='jpeg',quality=94)
 def status():
  for j in range(len(pages)):print(ev(j,'status26()'))
 try:
  def browser():
   b=pw.chromium.launch(channel='msedge',headless=True,args=['--mute-audio','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows'])
   browsers.append(b);return b
  for j in range(4):
   b=browser() if opt.cloud or not j else browsers[0]
   if opt.cloud:pg=b.new_page(viewport={'width':1280,'height':720})
   else:
    if j==0:ctx=b.new_context(offline=True,viewport={'width':1280,'height':720})
    pg=ctx.new_page()
    pg.add_init_script("Object.defineProperty(window,'localStorage',{value:sessionStorage})")
   pages.append(pg);pg.on('pageerror',lambda e:errs.append(str(e)[:320]))
   pg.goto(opt.game.resolve().as_uri());pg.wait_for_selector('#splash',state='detached')
   pg.evaluate(boot,j)
   key(j,'F10');wait(j,"menu==='crew26'")
  if not opt.cloud:
   for k,pg in enumerate(pages):
    pg.evaluate("window.bus=new BroadcastChannel('trial26')");pg.evaluate(mock)
  if opt.interrupt:
   ev(2,"""()=>{const factory=Net26.open;
   window.Net26={open:o=>factory({...o,onData:(id,q)=>{
    if(!window.interrupted&&q[0]==='event'&&q[2]==='trade'&&q[3]?.op==='done'){
     window.interrupted=true;
     if(window.testBreak)testBreak();else links.find(a=>a.open).dataChannel.close();
     return
    }
    o.onData(id,q)
   }})}}""")
  click(0,936,241)
  wait(0,"team().connected&&team().code.length===12",38000)
  code=ev(0,'team().code')
  for j in range(1,4):
   pages[j].fill('#crew-code',code);key(j,'Enter')
  for j in range(4):wait(j,'ok26()',42000)
  assert not errs,errs
  ids=[ev(j,'me()') for j in range(4)]
  print('Four online',flush=True)
  for j in range(4):key(j,'Escape')
  # Two guests exchange items, routed through a third party. No refit in the other two saves.
  key(1,'F10');ev(1,'id=>Online26.trade(id)',ids[2]);wait(2,"menu==='trade26'")
  click(2,758,474);pages[1].wait_for_timeout(350)
  for j in (1,2):click(j,193,183)
  pages[1].wait_for_timeout(350)
  for j in (1,2):click(j,790,660)
  pages[1].wait_for_timeout(350);image(1,'exchange26')
  for j in (1,2):click(j,1060,659)
  if opt.interrupt:
   wait(2,'window.interrupted===true')
   wait(2,"ok26()&&!s.trade26.wait&&bag26()[0]===11",45000)
   wait(1,'!s.trade26.pending.length')
   print('PASS dropped commit, automatic reconnect and receipt recovery',flush=True)
  for j in (1,2):wait(j,"menu!=='trade26'")
  for j,n in enumerate([10,12,11,13]):
   assert ev(j,'bag26()')==[n] and ev(j,'valid26()')
  print('PASS guest-to-guest exchange, authoritative local saves',flush=True)
  # The host stays in town. A guest owns the instance and the others follow.
  ev(1,"travel(0);p.x=500;back()")
  wait(0,"team().peers.find(m=>m.job===1).place.r===0")
  for j in [2,3]:
   wait(j,"team().peers.find(m=>m.job===1).place.r===0")
   key(j,'F10');ev(j,'at26',ids[1])
  for j in [1,2,3]:wait(j,"ok26()&&Online26.field()?.peers.length===3&&sc.room===0")
  wait(0,"ok26()&&!Online26.field()")
  assert ev(1,"Online26.field().leader===me()")
  # Feed a deterministic training encounter through the real monster sync and combat routines.
  ev(1,"""()=>{sc.mobs=[];p.x=600;p.y=G;p.dir=1;p.ifr=50;
    for(let n=0;n<8;n++){let m=addMob(840+n*128,G,n%3,n===7);m.hp=m.max=50;m.stun=30}
    sc.cam=0}""")
  for j in [2,3]:wait(j,"sc.mobs.length===8&&sc.mobs.every(m=>m.hp===50)")
  ev(2,"p.x=670;p.y=G;p.dir=1;p.ifr=50")
  ev(3,"p.x=350;p.y=G;p.dir=1;p.ifr=50")
  wait(1,"Online26.field().peers.find(a=>a.job===2).x===670")
  pages[2].wait_for_timeout(410)
  pages[2].keyboard.down('j')
  wait(1,"s.kills>0")
  pages[2].keyboard.up('j')
  for j in [1,2,3]:wait(j,'s.kills>0')
  image(2,'party26')
  assert ev(0,'s.kills===0')
  ev(1,"()=>{for(const m of [...sc.mobs])if(m.hp>0)hit(m,1000,'none',1,false,0)}")
  for j in [1,2,3]:wait(j,'s.kills===8&&s.clear===1&&valid26()')
  print('PASS mixed maps, guest attack, personal loot and shared gate',flush=True)
  # Drop one member. Do not recreate the role or offer the previous eight kills again.
  ev(2,'links.find(a=>a.open).dataChannel.close()' if opt.cloud else 'testBreak()')
  wait(0,"team().peers.some(a=>a.job===2&&!a.online)",18000)
  for j in range(4):wait(j,'ok26()',44000)
  assert ev(2,'s.kills===8&&s.clear===1&&valid26()')
  # Leader takes a different map, moves back, and meets the new map owner.
  ev(1,'travel(1);back()')
  for j in [2,3]:wait(j,"Online26.field()?.peers.length===2&&ok26()")
  for j in [2,3]:ev(j,'at26',ids[1])
  for j in [1,2,3]:wait(j,"ok26()&&Online26.field()?.peers.length===3&&sc.room===1")
  ev(1,"p.ifr=50")
  ev(2,"p.ifr=50")
  ev(3,"p.ifr=50")
  for i in range(3):
   ev(3,"i=>{let l=sc.lamps[i];p.x=l.x;p.y=l.y;}",i)
   wait(1,f"Math.abs(Online26.field().peers.find(a=>a.job===3).x-sc.lamps[{i}].x)<3")
   wait(3,"approach()?.label==='点灯'");key(3,'f')
   for j in [1,2,3]:wait(j,f'sc.lamps[{i}].open')
  print('PASS reconnect, no duplicate credit, leadership handoff and shared lamps',flush=True)
  # Fixture: each of three separate saves already unlocked the chapter boss.
  for j in [1,2,3]:ev(j,"s.clear=3;travel(3);back();p.ifr=50")
  for j in [1,2,3]:wait(j,"ok26()&&Online26.field()?.peers.length===3&&sc.room===3")
  owner=ids.index(ev(1,"Online26.field().leader"))
  ev(owner,"()=>{const m=sc.mobs.find(m=>m.boss);m.hp=30;m.stun=10;m.x=850}")
  attacker=next(j for j in (2,3,1) if j!=owner)
  wait(attacker,"sc.mobs.some(m=>m.boss&&m.hp===30)")
  ev(attacker,"p.x=763;p.y=G;p.dir=1")
  wait(owner,f"Math.abs(Online26.field().peers.find(a=>a.job==={attacker}).x-763)<8")
  pages[attacker].keyboard.down('j')
  for j in [1,2,3]:wait(j,"s.clear===4&&sc.done&&s.seen[3]===1")
  pages[attacker].keyboard.up('j')
  assert ev(0,"s.clear===0&&!s.seen[3]")
  print('PASS remote boss kill, personal chapter unlock and no off-map rewards',flush=True)
  for j in [1,2,3]:ev(j,"village(0)")
  for j in range(4):wait(j,"ok26()&&Online26.field()?.peers.length===4&&sc.room===4")
  for j in range(4):ev(j,"j=>{p.x=228+j*162;p.y=G;p.dir=j>=2?-1:1;sc.cam=0}",j)
  wait(0,"Online26.field().peers.every(a=>a.x===228+a.job*162)")
  pages[0].wait_for_timeout(400);image(0,'gather26')
  ev(0,"Online26.leave()")
  for j in [1,2,3]:wait(j,'!Online26.active()')
  for j in (1,2,3,0):
   ev(j,"Online26.leave();goTitle();loadSlot(0);back()")
   assert ev(j,f"valid26()&&s.job==={j}&&!Online26.active()")
  assert not errs,errs
  print('PASS team of four, independent reload, no browser errors',flush=True)
 except Exception:
  print('Browser exceptions',errs[:4]);status();raise
 finally:
  for b in browsers:b.close()
with sync_playwright() as pw:run(pw)
