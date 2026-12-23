"""Four separate Edge processes, live public signaling, synthetic users only. --source for isolated scripts."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import secrets,argparse
P=Path(__file__).resolve().parent
ap=argparse.ArgumentParser()
ap.add_argument('--source',action='store_true')
ap.add_argument('--game',type=Path,default=P.parent/'outputs'/'桃灯夜行.html')
ap.add_argument('--heartbeat',action='store_true',help='simulate a silent channel for 15 seconds')
args=ap.parse_args()
source='<meta charset="utf-8">'+''.join('<script>\n'+(P/(n+'.js')).read_text('utf8')+'\n</script>' for n in ('peerlib25','net26'))
ids=[secrets.token_hex(12) for _ in range(5)]
code=secrets.token_hex(6).upper()
setup="""()=>{
 const P=window.Peer;
 window.q={peers:[],links:[],data:[],notes:[],joins:[],drops:[]};
 window.Peer=class extends P{
  constructor(...args){
   super(...args);q.peers.push(this);q.peer=this;
   this.on('connection',c=>{
    q.links.push(c);
    c.on('open',()=>{
     if(!q.interruptFirstAck)return;
     const dc=c.dataChannel,send=dc.send.bind(dc);
     dc.send=frame=>{
      if(frame.startsWith('W')&&q.interruptFirstAck){q.interruptFirstAck=false;dc.close();return}
      send(frame)
     }
    })
   })
  }
  connect(...args){const c=super.connect(...args);q.links.push(c);return c}
 };
 window.dial=([host,code,id])=>{
  q.net?.close();q.notes=[];
  q.net=Net26.open({host,code,id,onJoin:id=>q.joins.push(id),onData:(id,obj)=>q.data.push([id,obj]),
    onDrop:id=>q.drops.push(id),onNote:s=>q.notes.push(s)})
 };
 window.liveChannel26=()=>q.links.find(c=>c.open).dataChannel
}"""
def wait(pg,cond,timeout=42000):
 try:pg.wait_for_function(cond,polling=50,timeout=timeout)
 except Exception:
  print('status',pg.evaluate('[q.notes,q.net.peers().length,q.joins.length,q.drops.length]'))
  raise
def start(pg,i):
 pg.evaluate('args=>dial(args)',[i==0,code,ids[i]])
def take(pg):
 return pg.evaluate('q.data.splice(0)')
def note(pg,substring):
 wait(pg,"q.notes.some(s=>s.includes('"+substring+"'))")
def inspect(frame):
 if any(v in str(frame) for v in ids):errors.append('persistent player id sent through signaling')
def page(b):
 pg=b.new_page()
 pages.append(pg)
 pg.add_init_script("""window.requestAnimationFrame=()=>0;window.media=0;
    if(navigator.mediaDevices)navigator.mediaDevices.getUserMedia=()=>{media++;throw Error('media request')}""")
 pg.on('pageerror',lambda e:errors.append(str(e)))
 pg.on('websocket',lambda ws:ws.on('framesent',inspect))
 if args.source:
  pg.route('**/shell.html',lambda r:r.fulfill(body=source,content_type='text/html;charset=utf-8'))
  pg.goto((P/'shell.html').as_uri())
 else:
  pg.goto(args.game.resolve().as_uri())
  pg.wait_for_selector('#splash',state='detached')
 pg.evaluate(setup)
 return pg
with sync_playwright() as pw:
 browsers=[];pages=[];errors=[]
 try:
  for i in range(4):
   b=pw.chromium.launch(headless=True,channel='msedge',args=['--mute-audio'])
   browsers.append(b);pg=page(b);start(pg,i)
   if not i:note(pg,'房间已创建')
  h,a,b,c=pages
  wait(h,'q.net.peers().length===3')
  assert set(h.evaluate('q.net.peers()'))==set(ids[1:4])
  for g in [a,b,c]:
   wait(g,"q.net.connected('host')")
   assert g.evaluate("q.net.peers().join()==='host'&&liveChannel26().ordered&&liveChannel26().maxRetransmits===null")
  print('PASS four live endpoints',browsers[0].version,flush=True)
  assert h.evaluate("id=>q.net.send(id,{msg:'独享'})",ids[2])
  wait(b,'q.data.length===1')
  assert take(b)==[['host',{'msg':'独享'}]]
  assert not take(a) and not take(c)
  assert a.evaluate("id=>!q.net.send(id,{msg:0})&&q.net.send('host',{id})",ids[2])
  wait(h,'q.data.length===1');assert take(h)==[[ids[1],{'id':ids[2]}]]
  assert b.evaluate("""()=>{
   const obj={v:'桃灯'},n=65536-new TextEncoder().encode(JSON.stringify(obj)).length;
   obj.v+='x'.repeat(n);
   return q.net.send('host',obj)&&!q.net.send('host',{v:obj.v+'x'})
  }""")
  wait(h,'q.data.length===1')
  assert h.evaluate("new TextEncoder().encode(JSON.stringify(q.data.shift()[1])).length===65536")
  assert c.evaluate("""()=>{
   const d=liveChannel26();Object.defineProperty(d,'bufferedAmount',{value:131072,configurable:true});
   for(let i=0;i<40;i++){
    if(!q.net.send('host',{state:i},true)||!q.net.send('host',{trade:i}))return false
   }
   q.net.send('host',['list',1],true);q.net.send('host',['world',2],true);q.net.send('host',['list',3],true);
   delete d.bufferedAmount;d.dispatchEvent(new Event('bufferedamountlow'));return true
  }""")
  wait(h,'q.data.length===43')
  assert [v for uid,v in take(h) if uid==ids[3]]==[{'trade':v} for v in range(39)]+[{'state':39},{'trade':39},['world',2],['list',3]]
  print('PASS directed sends, connection-bound sender, UTF-8 limit, reliable FIFO and volatile coalescing',flush=True)
  a.evaluate("liveChannel26().close()")
  wait(a,"q.drops.length===1&&q.joins.length===2&&q.net.connected('host')")
  wait(h,'q.joins.length===4&&q.net.peers().length===3')
  assert h.evaluate("q.drops.splice(0)")==[ids[1]]
  assert not b.evaluate("q.drops.length") and not c.evaluate('q.drops.length')
  print('PASS automatic guest reconnect without disturbing two other guests',flush=True)
  # Suppress automatic dialing only for this manual reconnect test.
  a.evaluate('liveChannel26().close();q.net.close()')
  wait(h,'q.net.peers().length===2')
  x=page(browsers[-1])
  start(x,4);note(x,'队伍已满')
  start(x,1);note(x,'身份验证失败')
  assert not x.evaluate("q.joins.length")
  a.reload();a.evaluate(setup);start(a,1)
  wait(a,"q.net.connected('host')");wait(h,'q.net.peers().length===3')
  print('PASS 90s reserved seat, duplicate identity refused, page reload and manual rejoin',flush=True)
  h.evaluate("q.before=q.notes.length;q.peer.disconnect()")
  wait(h,"q.peer.open&&q.notes.slice(q.before).some(n=>n.includes('已创建'))")
  wait(h,'q.net.peers().length===3')
  h.evaluate('q.before=q.peers.length;q.peer.destroy()')
  wait(h,'q.peers.length>q.before&&q.peer.open&&q.net.peers().length===3')
  for g in [a,b,c]:wait(g,"q.net.connected('host')")
  print('PASS signaling reconnect and host re-registration on original room',flush=True)
  assert h.evaluate('id=>q.net.kick(id)',ids[1])
  note(a,'已被移出队伍')
  assert not a.evaluate('q.net.retry()')
  start(a,1);note(a,'已被移出队伍')
  wait(h,'q.net.peers().length===2')
  h.evaluate('q.interruptFirstAck=true')
  start(x,4);wait(x,"q.net.connected('host')");wait(h,'q.net.peers().length===3&&!q.interruptFirstAck')
  print('PASS kick persists, replacement slot available even after interrupted first admission',flush=True)
  if args.heartbeat:
   b.evaluate("q.before=q.joins.length;liveChannel26().send=()=>{}")
   wait(b,"q.joins.length>q.before&&q.net.connected('host')",50000)
   wait(h,'q.net.peers().length===3')
   print('PASS missing heartbeats result in automatic rejoin',flush=True)
  for pg in reversed(pages):
   assert pg.evaluate('q.net.close();q.net.close();!media&&q.net.peers().length===0&&q.peers.every(p=>p.destroyed)')
  assert not errors,errors
  print('PASS no media requests, no fixed id in signaling, idempotent cleanup',flush=True)
 finally:
  for pg in pages:
   try:pg.evaluate('window.q?.net?.close()')
   except Exception:pass
  for b in browsers:b.close()
