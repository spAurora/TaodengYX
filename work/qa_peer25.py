"""Live PeerJS Cloud test. Uses temporary random rooms and synthetic data, never a player profile."""
from pathlib import Path
import argparse,hashlib,secrets
from playwright.sync_api import sync_playwright
P=Path(__file__).resolve().parent
ap=argparse.ArgumentParser()
ap.add_argument('--source',action='store_true',help='test the two embedded classic scripts without a build')
ap.add_argument('--game',type=Path,default=P.parent/'outputs'/'桃灯夜行.html')
args=ap.parse_args()
library=(P/'peerlib25.js').read_text('utf8')
lic=(P/'peerlib25.LICENSE').read_text('utf8')
original=library[library.index('(()=>{'):library.rindex('\n}\n')]
assert hashlib.sha256(original.encode()).hexdigest()=='7604d8c31bec4f134b0d15c2d80b1d095ea18af005354f439f14291fcd7b4168'
assert lic in library and hashlib.sha256(lic.encode()).hexdigest()=='8fbe7e0f775a02b7f98ce0547c211d0ace498b3982e844e6b3238abf95a4bd47'
source='<meta charset="utf-8"><script>\n'+library+'\n</script><script>\n'+(P/'peer25.js').read_text('utf8')+'\n</script>'
INIT="""()=>{
 const q=window.test25={events:[],opens:0,closes:[],input:[],links:[],created:0};
 const Native=window.Peer;
 window.Peer=class extends Native{
  constructor(...params){
   super(...params);q.peer=this;q.created++;
   this.on('connection',c=>q.links.push(c))
  }
  connect(...params){let c=super.connect(...params);q.links.push(c);return c}
 };
 window.start25=(host,code)=>{q.handle=Peer25.open(host,code,
  ()=>q.opens++,msg=>q.input.push(msg),text=>q.events.push(text),why=>q.closes.push(why))}
}"""
TRAFFIC="""([type,interval,n])=>{
 const q=test25;
 let i=0;
 q.timer=setInterval(()=>{
  let s='["'+type+'",'+i+',"桃灯';
  if(type==='state')s+='.'.repeat(12800-new TextEncoder().encode(s).length-2);
  if(!q.handle.send(s+'"]'))q.failed=true;
  if(++i===n){clearInterval(q.timer);q.finished=true}
 },interval)
}"""
TIMERS="""async()=>{
 const orig=window.Peer,timeout=window.setTimeout;let waiting=[],stopCount=0;
 class Fake{
  constructor(){this.handlers={};Fake.last=this}
  on(k,f){this.handlers[k]=f}
  destroy(){stopCount++}
 }
 try{
  window.Peer=Fake;
  window.setTimeout=(f,ms)=>{waiting.push([f,ms]);return timeout(f,ms)};
  let ended=[];
  const noop=()=>{},run=host=>Peer25.open(host,'010203040506',noop,noop,noop,r=>ended.push(r));
  const guest=run(false);await Promise.resolve();
  const join=waiting.find(v=>v[1]===30000);if(!join)return false;
  join[0]();guest.close();
  const host=run(true);await Promise.resolve();
  const start=Fake.last;
  if(!start)return false;
  start.handlers.open();
  const room=waiting.find(v=>v[1]===300000);if(!room)return false;
  room[0]();host.close();return stopCount===2&&ended.length===2
 }finally{window.Peer=orig;window.setTimeout=timeout}
}"""
def wait(pg,condition):
 pg.wait_for_function('test25.closes.length>0||('+condition+')',timeout=36000,polling=30)
 assert pg.evaluate('Boolean('+condition+')'),pg.evaluate('[test25.events,test25.closes]')
def capture(pg):
 return pg.evaluate('test25.input.splice(0)')
with sync_playwright() as pw:
 browsers=[];pages=[];errors=[]
 try:
  for i in range(3):
   b=pw.chromium.launch(channel='msedge',headless=True,args=['--mute-audio'])
   browsers.append(b)
   pg=b.new_page(viewport={'width':1280,'height':720});pages.append(pg)
   pg.on('pageerror',lambda e:errors.append(str(e)))
   pg.add_init_script("""window.mediaCalls=0;window.requestAnimationFrame=()=>0;
    for(const k of ['getUserMedia','getDisplayMedia'])if(navigator.mediaDevices?.[k]){
     navigator.mediaDevices[k]=()=>{mediaCalls++;throw Error('media access')}
    }""")
   if args.source:
    pg.route('**/shell.html',lambda r:r.fulfill(body=source,content_type='text/html;charset=utf-8'))
    pg.goto((P/'shell.html').as_uri())
   else:
    pg.goto(args.game.resolve().as_uri());pg.wait_for_selector('#splash',state='detached')
   pg.evaluate(INIT)
  h,g,x=pages
  print('PASS pinned library, Edge',browsers[0].version,'x3',flush=True)
  assert x.evaluate(TIMERS)
  x.evaluate("start25(true,'bad')")
  wait(x,'test25.closes.length===1')
  assert x.evaluate("test25.created===0")
  x.evaluate('test25.closes=[]')
  code=secrets.token_hex(6).upper()
  h.evaluate('code=>start25(true,code)',code)
  wait(h,'test25.events.some(m=>m.includes("已创建"))')
  assert h.evaluate("!test25.opens&&!test25.handle.send('early')")
  g.evaluate('code=>start25(false,code)',code)
  for pg in [h,g]:
   wait(pg,'test25.opens===1')
   assert pg.evaluate("""()=>{let c=test25.links[0],d=c.dataChannel;
    return c.serialization==='raw'&&d.ordered&&d.maxRetransmits===null&&d.maxPacketLifeTime===null&&
     !c.peerConnection.getSenders().length&&!c.peerConnection.getReceivers().length}""")
  print('PASS 30s / 5min deadlines, PeerJS Cloud rendezvous, reliable ordered data-only WebRTC',flush=True)
  x.evaluate('code=>start25(false,code)',code)
  wait(x,"test25.closes[0]==='房间已满'")
  assert x.evaluate('!test25.opens&&!test25.input.length&&test25.peer.destroyed')
  h.evaluate(TRAFFIC,['state',50,40]);g.evaluate(TRAFFIC,['move',33,60])
  wait(h,'test25.input.length===60');wait(g,'test25.input.length===40')
  states=capture(g);moves=capture(h)
  assert all(len(m.encode())==12800 and m.startswith('["state",'+str(i)+',"桃灯') and m.endswith('"]') for i,m in enumerate(states))
  assert moves==['["move",'+str(i)+',"桃灯"]' for i in range(60)]
  assert all(pg.evaluate('!test25.failed&&test25.opens===1&&!test25.closes.length') for pg in [h,g])
  print('PASS third player refused, 40 x 12800 byte snapshots at 20 Hz, 60 x move at ~30 Hz',flush=True)
  assert h.evaluate("""()=>{
   const q=test25,d=q.links[0].dataChannel;
   Object.defineProperty(d,'bufferedAmount',{value:999999,configurable:true});
   const send=q.handle.send;
   for(let i=0;i<60;i++){
    if(!send('["state",'+i+']')||!send('["move",'+i+']')||!send('item-'+i))return false
   }
   delete d.bufferedAmount;d.dispatchEvent(new Event('bufferedamountlow'));return true
  }""")
  wait(g,'test25.input.length===62')
  assert capture(g)==['item-'+str(i) for i in range(59)]+['["state",59]','["move",59]','item-59']
  g.evaluate("test25.handle.close();test25.handle.close()")
  wait(h,'test25.closes.length===1')
  assert all(pg.evaluate('!mediaCalls&&test25.peer.destroyed&&!test25.handle.send("late")') for pg in pages)
  assert g.evaluate("!test25.closes.length")
  print('PASS congestion coalesced only state/move, all 60 ordered events, idempotent cleanup, zero media requests')
  assert not errors,errors
 finally:
  for pg in pages:
   try:pg.evaluate('window.test25?.handle?.close()')
   except Exception:pass
  for b in browsers:b.close()
