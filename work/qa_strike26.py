"""Four independent offline worlds. Only the transport is replaced by in-memory message delivery."""
from pathlib import Path
import sys,re,base64
from playwright.sync_api import sync_playwright
P=Path(__file__).resolve().parent
def source(pg):
 names=re.search(r"names='(.*?)'",(P/'build.py').read_text('utf8'))[1].split()
 source=(P/'shell.html').read_text('utf8').replace('/*ATLAS*/',','.join('"data:image/png;base64,'+base64.b64encode((P/f'art{i}.png').read_bytes()).decode()+'"' for i in range(10)))
 source=source.replace('<!--MODULES-->','\n'.join('<script>\n'+(P/(n+'.js')).read_text('utf-8-sig')+'\n</script>' for n in names))
 pg.route('**/shell.html',lambda r:r.fulfill(body=source,content_type='text/html; charset=utf-8'));pg.goto((P/'shell.html').as_uri())



INIT=r"""j=>{
 enabled=false;screenShake=false;slot=j;begin(j);back();s.level=48;stats();enter(0,0);
 p.x=[2450,538,465,535][j];p.y=G;p.dir=1;p.ifr=0;fog=0;s.hp=st.hp;s.mp=st.mp;
 sc.mobs=[];sc.marks=[];sc.shots=[];sc.floats=[];sc.fx=[];sc.cam=0;
 const ids=[0,1,2,3].map(n=>String(n+1).repeat(24));
 window.room26={me:ids[j],leader:ids[0],epoch:'f'.repeat(24),key:'team:0',
   peers:ids.map((id,i)=>({id,x:[2450,538,465,535][i],y:G,job:i,hp:1200,max:1200,lv:48,atk:320}))};
 window.out26=[];window.ident26=ids;
 window.Online26={...window.Online26,field:()=>room26,
  send:(id,k,data)=>{out26.push([id,k,structuredClone(data)]);return true},
  broadcast:(k,data)=>{out26.push(['all',k,structuredClone(data)]);return true}};
 Strike26.reset();Swarm26.reset();
 window.fight26=()=>out26.splice(0).filter(e=>e[1]==='fight').map(e=>e[2]);
 if(!j){
  const m=addMob(638,G);m.hp=m.max=90000;m.dir=-1;m.cd=0;
  Swarm26.id(m)
 }
 return sc.width
}"""
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='msedge',headless=True,args=['--mute-audio'])
 errs=[]
 pages=[]
 for j in range(4):
  pg=b.new_page(offline=True,viewport={'width':1280,'height':720})
  pg.on('pageerror',lambda ex:errs.append(str(ex)))
  pg.add_init_script('window.requestAnimationFrame=()=>0;window.setInterval=()=>0')
  if '--source' in sys.argv:source(pg)
  else:pg.goto((P.parent/'outputs'/'桃灯夜行.html').as_uri())
  pg.wait_for_selector('#splash',state='detached',timeout=18000)
  assert pg.evaluate(INIT,j)>2600
  pages.append(pg)
 h,g,a,z=[p.evaluate for p in pages]
 def send(client,who,data):return client('([n,msg])=>Strike26.receive(ident26[n],msg)',[who,data])
 def sync():
  packet=h('Swarm26.pack()')
  for ev in [g,a,z]:assert ev('d=>Swarm26.apply(d)',packet)
 sync()
 # Two frost hits and a brand use the caster's own spell. No follower HP writes.
 assert g("fire(4)&&!!(projectiles(.68),sc.mobs[0].chill>0&&p.chain===2&&sc.mobs[0].hp===90000)")
 freeze=g("fight26()[0]");assert len(freeze['hits'])==2
 assert send(h,1,freeze)
 total=sum(v[1] for v in freeze['hits'])
 assert h("sc.mobs[0].hp")==90000-total
 assert h("p.chain===0&&sc.mobs[0].chill>0&&sc.mobs[0].brand23>s.play")
 assert not send(h,1,freeze)
 echo=h('fight26()[0]')
 assert not send(g,0,echo)
 assert send(a,0,echo) and send(z,0,echo)
 assert a("sc.mobs[0].hp===90000&&sc.floats.length>0&&p.chain===0")
 assert not send(a,0,echo)
 sync()
 assert a("sc.mobs[0].chill>0&&sc.mobs[0].brand23>s.play")
 assert g("s.play+=1;p.attack=0;fire(5)")
 g("for(let n=0;n<180;n++)projectiles(.01)")
 shocks=g("fight26()");assert len(shocks)>0
 for shot in shocks:assert send(h,1,shot)
 assert h("!sc.mobs[0].chill&&sc.floats.some(v=>v.msg==='碎冰')")
 h("fight26()");sync()
 # Each other class attacks on a different peer. The leader does not siphon their life.
 for n,ev in [(2,a),(3,z)]:
  assert ev("p.x=540;p.attack=0;s.play+=2;fire(0)")
  ev("projectiles(.09);for(let i=0;i<90;i++)projectiles(.01)")
  packet=ev("fight26()[0]");assert packet
  assert send(h,n,packet)
  assert not send(h,n,packet)
 assert h("p.chain===0");h("fight26()")
 # Malformed, replayed, cross-epoch, wrong-sender and implausible-distance packets.
 hp=h("sc.mobs[0].hp")
 test=h("""m=>{
  const bad=[{...m,n:0},{...m,epoch:'b'.repeat(24)},{...m,hits:Array(33).fill(m.hits[0])}];
  for(const [k,val] of [[0,0],[1,1e12],[1,NaN],[1,-1],[2,24],[3,-1],[4,8],[5,-3],[6,1e6],[10,'bad'],[11,99999]]){
    const item=structuredClone(m);item.hits[0][k]=val;item.n+=100+k;bad.push(item)
  }
  return !bad.some(q=>Strike26.receive(ident26[3],q))
 }""",packet);assert test
 assert not send(h,1,packet)
 h("room26.peers[3].x=3000");assert not send(h,3,{**packet,'n':700})
 assert h("sc.mobs[0].hp")==hp
 h("room26.peers[3].x=535")
 # Monster targets the closer guest. Its local melee box must not hurt the distant leader.
 assert h("""()=>{
  const m=sc.mobs[0];m.stun=m.chill=m.attack=m.cd=m.knock=0;m.x=585;m.mode=0;m.seq=0;
  const hp=s.hp;ai(m,.01);m.attack=.65;
  return m.target===538&&m.dir===-1&&m.mode===5&&s.hp===hp
 }""")
 sync()
 assert g("p.ifr=0;Swarm26.tick(.05);s.hp<st.hp")
 assert h("ai(sc.mobs[0],.05);s.hp===st.hp")
 assert h("""()=>{
  const m=addMob(587,G,0,false,true);m.dir=-1;
  Boss23.start(m,Strike26.target(m));sc.mobs.pop();
  return m.target===538&&m.art23.events[0].u===538
 }""")
 # DOT ticks stay with the leader; leech belongs to the caster.
 assert g("p.ifr=0;!hit(sc.mobs[0],20,'none',0,true)")
 assert g("hit(sc.mobs[0],75,'burn',1,false,1)")
 assert send(h,1,g('fight26()[0]'))
 assert h("sc.mobs[0].fire>0&&sc.mobs[0].burn>0")
 h("fight26()");sync()
 assert a("s.hp=st.hp*.5;hit(sc.mobs[0],122,'drain',1,false,12)&&s.hp>st.hp*.5")
 h("s.hp=st.hp*.5")
 assert send(h,2,a('fight26()[0]'));assert h("s.hp===st.hp*.5")
 # 40 direct contacts must split and the per-target rate limiter throttles a burst.
 g("for(let i=0;i<40;i++)hit(sc.mobs[0],2,'none',1,false,0)")
 packets=g('fight26()');assert [len(q['hits']) for q in packets]==[32,8]
 for q in packets:send(h,1,q)
 assert h("fight26().reduce((n,q)=>n+q.hits.filter(r=>r[1]===2).length,0)")<40
 # A follower cannot kill or pay rewards. A second identical packet cannot kill twice.
 h("sc.mobs[0].hp=1;fight26()");sync()
 assert a("hit(sc.mobs[0],60,'none',1,false,0)&&sc.mobs[0].hp===1&&s.kills===0")
 kill=a("fight26()[0]")
 assert send(h,2,kill) and not send(h,2,kill)
 assert h("s.kills===1&&sc.mobs[0].hp<=0")
 # A map change invalidates an unsent batch.
 z("hit(sc.mobs[0],20,'none',1,false,0);Strike26.reset()")
 assert not z('fight26().length')
 assert not errs,errs
 b.close()
 print('PASS 4 worlds: ice, shatter, relay, targeting, enemy damage, rate limits, single kill, reset')
