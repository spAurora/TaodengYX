from playwright.sync_api import sync_playwright
from pathlib import Path
P=Path(__file__).parent
O=P.parent/'outputs'
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='msedge',headless=True)
 ctx=b.new_context(viewport={'width':1280,'height':720},offline=True)
 page=ctx.new_page();errors=[]
 page.on('pageerror',lambda err: errors.append(str(err)))
 page.goto((O/'桃灯夜行.html').as_uri())
 page.wait_for_function("typeof t!=='undefined'&&t>0")
 ev=page.evaluate
 ev("begin(0);back()")
 def show(tag,snippet=''):
  ev(snippet+';fog=0;notices=[];render()')
  page.screenshot(path=str(P/(tag+'.jpg')),quality=92)
  print(tag,ev('[sc.zone,sc.room,sc.width,p.x,validHero(s)]'),errors,flush=True)
 show('gatehouse')
 show('mapnew','openPanel("map")')
 show('musicnew','back();openPanel("music")')
 show('smith','back();p.x=3749;sc.cam=3109')
 show('fieldnew','travel(0);p.x=sc.width*.36-184;sc.cam=p.x-570;s.gear.slots[0].rank=3;stats();tick(0.01)')
 show('sealnew','openPanel("seal")')
 show('recast','Vessels.feed(s,5);openPanel("shop")')
 show('roadnew','World.goto(0,0,1);back();p.x=1491;sc.cam=p.x-525')
 show('vnew','s.clear=48;village(7)')
 show('vboss','World.goto(6,3);s.gear.slots[0].rank=7;stats();tick(0.01)')
 assert not errors,errors
 b.close()

