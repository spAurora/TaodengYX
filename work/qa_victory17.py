from pathlib import Path
from playwright.sync_api import sync_playwright
from base64 import b64decode
P=Path(__file__).resolve().parent
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='msedge',headless=True,args=['--mute-audio'])
 pg=b.new_page(offline=True,viewport={'width':1280,'height':720})
 err=[]
 pg.on('pageerror',lambda e:err.append(str(e)))
 pg.goto((P.parent/'outputs/桃灯夜行.html').as_uri())
 pg.wait_for_function("typeof t!=='undefined'&&t>0")
 ev=pg.evaluate
 ev("window.requestAnimationFrame=()=>{}")
 pg.wait_for_timeout(100)
 def shot(name):
  stream=ev("()=>{render();return canvas.toDataURL('image/jpeg',.94).split(',')[1]}")
  (P/(name+'17.jpg')).write_bytes(b64decode(stream))
 def check(expr):
  assert ev(expr),(expr,ev("[menu,sc.room,sc.done,sc.drops.length,p.x,p.y,sc.down,sc.mobs.length,sc.result?.title]"),err)
 ev("""begin(1);back();enabled=false;live=3;s.clear=3;s.level=4;stats();openPanel('haul');render();back();s.haul.pet=false;
 window.simulate=(sec)=>{for(let i=0;i<Math.round(sec*100);i++){t+=.01;tick(.01)}};
 window.strikeBoss=()=>{const m=sc.mobs.find(v=>v.boss&&v.hp>0);m.x=p.x+275;m.y=G;hit(m,1e8,'',1);simulate(.05)};void 0;""")
 for room,after in [(3,4),(5,5),(9,4),(14,4)]:
  ev('if(menu)back();enter(0,'+str(room)+');p.ifr=100;')
  if room==9:
   ev("simulate(2);strikeBoss();simulate(2.6)")
  if room==14:
   ev("""()=>{for(const m of sc.mobs)if(m.raidGuard)hit(m,1e8,'',1);
    simulate(.3);for(const o of sc.raid.points){p.x=o.x;p.y=o.y;approach().fn();simulate(.2)}p.x=400;p.y=G}""")
  ev("strikeBoss();simulate(6);render()")
  check("!!sc.result&&!menu&&sc.drops.length>0&&sc.done&&validHero(s)")
  if room==3:shot('looting')
  pg.keyboard.press('f')
  check("menu==='talk'&&dialog.alt==='留在原地'&&sc.drops.length>0")
  check("""()=>{render();const a=canvas.toDataURL();for(let i=0;i<6;i++){simulate(.7);render();if(canvas.toDataURL()!==a)return false}return true}""")
  if room==3:shot('victory')
  pg.mouse.click(746,600)
  check(f"!menu&&sc.room==={room}&&sc.drops.length>0")
  ev("p.x=sc.drops[0].x;p.y=sc.drops[0].base;simulate(.12);render()")
  check("!menu&&sc.drops.length===0||!menu&&sc.room===14")
  pg.keyboard.press('f')
  check("menu==='talk'")
  pg.keyboard.press('Escape')
  check('!menu&&!!sc.result')
  pg.keyboard.press('f')
  pg.keyboard.press('Enter')
  check(f"sc.room==={after}&&!sc.result&&validHero(s)")
  print('stay, pickup, 6 identical frames, reopen, leave',room,after)
 ev('if(menu)back();enter(0,3);s.haul.pet=true;strikeBoss();simulate(4)')
 check('!menu&&sc.drops.length===0&&!!sc.result')
 assert not err,err
 print('pet pickup OK')
 b.close()


