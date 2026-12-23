from playwright.sync_api import sync_playwright
from pathlib import Path
import sys, json
D=Path(__file__).resolve().parent
base=D.parent/'outputs'
url=(base/'桃灯夜行.html').as_uri()
with sync_playwright() as pw:
 for channel in ('msedge','chrome'):
  b=pw.chromium.launch(channel=channel,headless=True)
  ctx=b.new_context(viewport={'width':1280,'height':720},offline=True)
  p=ctx.new_page();errors=[]
  p.on('pageerror',lambda err: errors.append(str(err)))
  p.set_default_timeout(15000)
  p.add_init_script("""window.observe=[];window.addEventListener('keydown',e=>{window.observe.push(e)},true)""")
  p.goto(url)
  p.wait_for_function("typeof sc!=='undefined'&&typeof t!=='undefined'&&t>0")
  ev=p.evaluate
  k=p.keyboard
  for i in range(3):k.press("Enter")
  ev("""()=>{travel(0);window.testLog=[];window.actionLog=[];let orig=fire;fire=(i)=>{let r=orig(i);if(r)actionLog.push(i);return r};for(let tp of ['keydown','keyup'])window.addEventListener(tp,e=>testLog.push([e.type,e.code,e.defaultPrevented,e.ctrlKey,menu]));s.level=20;stats(); s.hp=st.hp; s.mp=st.mp; p.x=310; Souls.drop(sc,sc.mobs[0]); sc.orbs[0].k=0;}""")
  k.down("ControlLeft");k.down("j");p.wait_for_function('actionLog.includes(0)&&s.soul>0');k.down("k");p.wait_for_function('actionLog.includes(1)');k.up('j');k.up('k')
  k.down('Shift'); k.press('j');k.press('k');k.up('Shift')
  k.up('ControlLeft')
  p.wait_for_timeout(160)
  print(channel,'game',ev('[screen,menu,s.soul,actionLog,sc.elapsed]'), 'events',ev('observe.map(e=>[e.code,e.defaultPrevented])'),flush=True)
  if not errors:
   assert ev('observe.slice(3).every(e=>e.defaultPrevented)')
  ev('observe=[]')
  ev('testLog=[];openPanel("pause")')
  k.down('ControlRight');k.press('j');k.press('k');k.up('ControlRight')
  print(channel,'pause',ev('observe.map(e=>[e.code,e.defaultPrevented])'),flush=True)
  if not errors:
   assert ev('observe.length===3&&observe.every(e=>e.defaultPrevented)&&menu==="pause"')
  ev('testLog=[];back()')
  k.down('ControlRight')
  for key in ['w','s','a','d','i','u','l','h','j','k','o','7','8','9','Space','ArrowUp','Shift','j','k']:
   k.press(key)
  k.up('ControlRight')
  print(channel,'game ctrl without cancellation',ev('observe.filter(e=>!e.defaultPrevented).map(e=>e.code)'), 'errors',errors[:3],flush=True)
  assert not errors
  if not errors:
   assert ev('observe.length>15&&observe.every(e=>e.defaultPrevented)')
   assert ev('s.soul>0&&actionLog.includes(0)&&actionLog.includes(1)')
   assert len(ctx.pages)==1 and p.url==url and not p.is_closed()
   assert ev('!absorbing()')
   k.down('ControlLeft'); k.down('j'); k.down('j'); k.down('k'); k.down('k')
   assert ev('absorbing()&&keys.KeyK&&keys.KeyJ&&observe.slice(-4).every(e=>e.defaultPrevented)')
   k.up('k');k.up('j')
   assert ev('!window.dispatchEvent(new Event("beforeunload",{cancelable:true}))')
   k.up('ControlLeft')
   assert ev('window.dispatchEvent(new Event("beforeunload",{cancelable:true}))')
   p.mouse.click(130,133);p.wait_for_timeout(100)
   assert ev('autoSoul&&absorbing()')
   p.mouse.click(130,133);p.wait_for_timeout(80)
   assert ev('!autoSoul&&!absorbing()')
   k.down('ControlRight');k.down('k')
   ev('window.dispatchEvent(new Event("blur"))')
   assert ev('!absorbing()&&!keys.KeyK&&menu==="pause"')
   k.up('k');k.up('ControlRight');k.press('Escape')
   assert ev('validHero(s)&&!menu')
   print('held/repeat/release, exit guard, auto soul, blur passed',flush=True)
  b.close()
