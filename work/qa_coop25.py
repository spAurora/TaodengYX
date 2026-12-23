"""Two full, independent Edge clients, connected through the actual title screen.
Default uses a loopback relay. --cloud deliberately contacts PeerJS. --direct tests SDP exchange.
--finish plays a full fight in real time and checks matching results and a second round.
"""
from pathlib import Path
import sys,os,subprocess,base64,argparse
from playwright.sync_api import sync_playwright
P=Path(__file__).resolve().parent
args=argparse.ArgumentParser()
args.add_argument('--game',type=Path,default=P.parent/'outputs'/'桃灯夜行.html')
for flag in ('cloud','direct','photo','finish'):args.add_argument('--'+flag,action='store_true')
opt=args.parse_args()
mode=0 if opt.cloud else 1 if opt.direct else 2
server=None
if mode==2:
 server=subprocess.Popen(['node','-e',"""const r=require('./server').createRelay();
 r.request.listen(0,'127.0.0.1',()=>console.log(r.request.address().port));
 process.stdin.on('end',r.stop);process.stdin.resume()"""],cwd=P/'relay25',stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True,creationflags=subprocess.CREATE_NO_WINDOW if os.name=='nt' else 0)
 address='ws://127.0.0.1:'+server.stdout.readline().strip()+'/relay'
try:
 with sync_playwright() as pw:
  errors=[];browsers=[];pages=[]
  def client():
   b=pw.chromium.launch(channel='msedge',headless=True,args=['--mute-audio','--disable-background-timer-throttling','--disable-renderer-backgrounding'])
   browsers.append(b)
   p=b.new_page(viewport={'width':1280,'height':720})
   p.on('pageerror',lambda err:errors.append(str(err)))
   pages.append(p);p.goto(opt.game.resolve().as_uri());p.wait_for_selector('#splash',state='detached')
   p.evaluate("""()=>{
    const create=Party25.create;Party25.create=o=>window.q=create(o);
    const draw=Team25.draw;
    window.show=()=>{render();return canvas.toDataURL('image/jpeg',.96).split(',')[1]};
    window.summary=()=>[menu,window.q?.phase,window.q?.state()?.t,window.q?.note,document.querySelector('#duo-entry').style.display]
   }""")
   return p
  def wait(p,expr,timeout=16000):
   p.wait_for_function(expr,polling=40,timeout=timeout)
  def photo(p,name):
   if opt.photo:p.screenshot(path=str(P/(name+'.jpg')),type='jpeg',quality=96)
  def click(p,x,y):
   p.evaluate('render()');p.mouse.click(x,y);p.evaluate('render()')
  def value(p):return p.locator('#duo-share').input_value()
  try:
   a=client();b=client();assert not errors,errors
   a.evaluate("slot=0;begin(1);back();openPanel('pause');render()")
   a.keyboard.press('F9');click(b,290,618)
   for p in [a,b]:wait(p,"Coop25.active()&&menu==='coop25'")
   saved=a.evaluate("getLocal(saveKey(0))")
   photo(a,'lobby25')
   for p in [a,b]:
    click(p,812+mode*135,161)
    if mode==2:p.fill('#duo-url',address)
   click(a,361,456);click(b,465,239)
   click(a,919,291)
   if mode==1:wait(a,"document.querySelector('#duo-share').value.startsWith('TD25A-')")
   else:wait(a,"window.q?.note?.includes('等待队友')",35000)
   wait(a,"document.querySelector('#duo-share').value.length>10")
   b.fill('#duo-entry',value(a));click(b,903,462)
   if mode==1:
    wait(b,"document.querySelector('#duo-share').value.startsWith('TD25B-')")
    a.fill('#duo-entry',value(b));click(a,939,385)
   for p in (a,b):wait(p,"window.q?.phase==='lobby'",38000)
   assert a.evaluate('q.me===1&&q.other===2&&q.zone===1')
   assert b.evaluate('q.me===2&&q.other===1&&q.zone===1')
   click(b,944,451);wait(a,'q.ready');click(a,932,448)
   for p in (a,b):wait(p,"q.phase==='game'&&q.state()?.t>.22")
   b.keyboard.down('Control');b.keyboard.down('w')
   wait(a,'q.state().players[1].y<380',4000)
   b.keyboard.up('w');b.keyboard.up('Control')
   for p in (a,b):
    for key in ['j','k','l','u','i','9']:p.keyboard.down(key)
   for p in (a,b):wait(p,'q.state()?.players.every(a=>a.dmg>0)')
   photo(b,'duo25')
   for p in (a,b):print(p.evaluate('[q.phase,q.ping,q.state().t,q.state().players.map(x=>[x.job,x.dmg])]'),flush=True)
   if opt.finish:
    for p in (a,b):
     p.keyboard.down('s')
     for key in ['o','7','8']:p.keyboard.down(key)
     p.evaluate("""()=>{const base=q.step;q.step=(dt,mask)=>{
      const state=q.state(),i=q.host?0:1;
      if(state&&q.phase==='game'){
       const a=state.players[i],b=state.players[1-i];
       const m=state.mobs.slice().sort((v,w)=>Math.abs(v.x-a.x)-Math.abs(w.x-a.x))[0];
       const d=(b.down?b.x:m?.x??a.x)-a.x;
       if(Math.abs(d)>(b.down?65:245))mask|=d>0?2:1;
       if(b.down)mask|=1<<15;
       if(a.hp<a.max*.55)mask|=1<<16;
      }
      base(dt,mask)
     }}""")
    for p in (a,b):wait(p,"q.phase==='result'",225000)
    assert a.evaluate('JSON.stringify(q.state())')==b.evaluate('JSON.stringify(q.state())')
    print('Both results',a.evaluate('[q.result.done,q.result.t,q.result.wave]'))
    click(a,490,509);wait(b,"q.phase==='lobby'")
    click(b,939,451);wait(a,'q.ready');click(a,932,448)
    wait(b,"q.phase==='game'&&q.state()?.t>.22")
   b.keyboard.press('Escape');click(b,746,399)
   wait(a,"window.q.phase==='closed'")
   a.keyboard.press('Escape')
   wait(a,"menu==='pause'")
   assert a.evaluate('getLocal(saveKey(0))')==saved,'changed single-player save'
   assert b.evaluate("s===null&&getLocal(saveKey(0))===null")
   assert not errors,errors
   print('PASS', ['Public signaling','Manual direct','Local WebSocket relay'][mode], 'lobby, picks, combat, Ctrl+W, exit and save isolation')
  except Exception:
   print('Errors',errors[:6])
   for i,p in enumerate(pages):
    print(p.evaluate("window.summary?.()"))
   raise
  finally:
   for b in browsers:b.close()
finally:
 if server:
  server.stdin.close()
  try:server.wait(timeout=5)
  except subprocess.TimeoutExpired:server.terminate();server.wait(timeout=5)
