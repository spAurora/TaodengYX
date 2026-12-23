from pathlib import Path
from playwright.sync_api import sync_playwright
P=Path(__file__).parent
O=P.parent/'outputs'
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='msedge',headless=True,args=['--mute-audio'])
 pg=b.new_page(offline=True,viewport={'width':1280,'height':720})
 errs=[]
 pg.on('pageerror',lambda e:errs.append(str(e)))
 pg.on('request',lambda r:errs.append(r.url[:90]) if r.url.startswith('http') else None)
 pg.goto((O/'百妖动作图鉴.html').as_uri())
 pg.click('#next');pg.click('#elite');pg.click('#play')
 print(pg.evaluate("document.querySelector('#play').textContent"),errs)
 pg.goto((O/'桃灯原声集.html').as_uri())
 pg.click('#play')
 pg.wait_for_function("Score.playing")
 i=pg.evaluate("Score.current")
 pg.click('#next')
 pg.wait_for_function("Score.playing&&Score.current!=="+str(i))
 for r in (12,13,14,0):
  pg.click(f'[data-r="{r}"]')
  pg.wait_for_function(f'Score.arrangement==={r}&&Score.current<12&&Score.playing')
 pg.click('#play')
 pg.wait_for_function("!Score.playing")
 print('PASS offline album and animated atlas',errs)
 pg.goto((O/'攻略研究与单机设计手册.html').as_uri())
 print('loaded images',pg.evaluate("""async ()=>{let a=[...document.querySelectorAll('section img')];await Promise.all(a.map(i=>{i.loading='eager';return i.decode()}));return a.length}"""))
 assert not errs,errs
 b.close()

