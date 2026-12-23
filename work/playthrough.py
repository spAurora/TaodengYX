from pathlib import Path
from playwright.sync_api import sync_playwright
P=Path(__file__).parent;O=P.parent/'outputs'
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='msedge',headless=True);page=b.new_page(offline=True,viewport={'width':1280,'height':720});errors=[]
 page.on('pageerror',lambda err:errors.append(str(err)))
 page.goto((O/'桃灯夜行.html').as_uri())
 page.wait_for_function("typeof t!=='undefined'&&t>0")
 k=page.keyboard;ev=page.evaluate;wait=page.wait_for_function
 for _ in range(3):k.press('Enter')
 assert ev("sc.room===4&&!menu&&s.level===1")
 k.press('m');wait("menu==='map'&&clicks.some(a=>a.x===337&&a.y===339)")
 page.mouse.click(413,361);print(ev('[sc.room,menu,clicks.length]'),errors,flush=True)
 wait("sc.room===0&&!menu")
 k.down('ControlLeft');k.down('d');k.down('j')
 wait("s.vessels.full[0]>=1",timeout=60000)
 k.up('j');k.up('d');k.up('ControlLeft')
 ev('render()')
 print('before',ev('[sc.elapsed,s.kills,s.vessels.full,s.gold,s.ore,s.hp]'),flush=True)
 k.press('6');wait("menu==='shop'");ev("render()")
 page.mouse.click(622,590)
 assert ev("s.gear.slots[0].rank===1")
 k.press('Escape')
 wait('p.rank===1')
 print('after',ev('[s.vessels.full,s.gold,s.ore,s.gear.slots[0].rank,validHero(s)]'),flush=True)
 k.press('Escape')
 wait("menu==='pause'");ev('render()')
 page.mouse.click(775,492)
 wait("menu==='music'");ev('render()')
 page.mouse.click(960,590);wait("!menu")
 k.press('t');assert ev('sc.room===4&&sc.zone===0')
 k.press('m');ev("render()");page.mouse.click(407,461)
 wait("menu==='talk'&&sc.branch===1")
 k.press('Enter');k.press('ArrowUp');wait('p.air&&sc.branch===1');wait('!p.air');k.press('f');wait("sc.room===4&&!sc.branch")
 print('PASS new game / M to bridge / Ctrl + JD / U first weapon / Esc music / west side trip / back',errors,flush=True)
 assert not errors
 b.close()

