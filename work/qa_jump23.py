"""Ctrl+Up, portals, jump charges and fox pursuit in an isolated offline Edge profile."""
from pathlib import Path
from base64 import b64encode,b64decode
import re,sys
from playwright.sync_api import sync_playwright
P=Path(__file__).resolve().parent
def load(pg):
 if '--source' in sys.argv:
  modules=re.search("names='([^']+)'",(P/'build.py').read_text('utf-8'))[1].split()
  html=(P/'shell.html').read_text('utf-8-sig').replace('/*ATLAS*/',','.join('"data:image/png;base64,'+b64encode((P/('art%d.png'%i)).read_bytes()).decode()+'"' for i in range(10)))
  html=html.replace('<!--MODULES-->','\n'.join('<script>\n'+(P/(n+'.js')).read_text('utf-8-sig')+'\n</script>' for n in modules))
  pg.route('**/shell.html',lambda r:r.fulfill(body=html,content_type='text/html; charset=utf-8'))
  pg.goto((P/'shell.html').as_uri())
 else:pg.goto((P.parent/'outputs'/'桃灯夜行.html').as_uri())
 pg.wait_for_selector('#splash',state='detached',timeout=12000)
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='msedge',headless=True,args=['--mute-audio'])
 pg=b.new_page(offline=True,viewport={'width':1280,'height':720})
 err=[]
 pg.on('pageerror',lambda e:err.append(str(e)))
 pg.add_init_script('window.requestAnimationFrame=()=>0')
 try:
  load(pg)
  ev=pg.evaluate
  def check(js):
   assert ev(js),(js,ev('[p.y,p.vy,p.jumps,p.air,p.hang,p.jumpBuffer,menu,sc.room]'))
  key=pg.keyboard
  ev("""()=>{enabled=false;begin(2);back();autoSoul=false;
    window.step23=(n)=>{for(let i=0;i<n;i++){live+=.01;t+=.01;move(.01);Haul.tick(.01)}};
    window.field23=(x=530,r=0)=>{enter(0,r);back();p.x=x;p.fx=x-69;sc.cam=0;p.ifr=5;fog=0};
    field23();render()}""")
  key.down('ControlLeft');key.press('ArrowUp')
  ev('step23(26);render()')
  check('p.jump23&&p.jumps===1&&p.air&&absorbing()')
  if '--photo' in sys.argv:
   (P/'jump23.jpg').write_bytes(b64decode(ev("canvas.toDataURL('image/jpeg',.95).split(',')[1]")))
  ev('step23(32)');check('G-p.y>330&&G-p.y<342')
  key.press('k');ev('step23(1)');check('p.attack&&s.mp<st.mp&&absorbing()')
  key.press('ArrowUp');ev('step23(1)');check('p.jumps===2&&p.vy===-738')
  for _ in range(6):key.press('ArrowUp')
  ev('step23(2)');check('p.jumps===2&&p.vy===-698')
  key.up('ControlLeft')
  ev('step23(155)');check('!p.air&&p.jumps===0&&!absorbing()')
  ev('field23(120)');key.down('ControlRight');key.down('ArrowUp')
  ev('step23(1)');check('sc.room===0&&p.vy===-1150&&!menu')
  for _ in range(6):key.down('ArrowUp')
  ev('step23(140)');check('sc.room===0&&!p.air&&!menu')
  key.up('ArrowUp');key.up('ControlRight');key.press('ArrowUp')
  check('sc.room===4')
  ev('field23();autoSoul=true');key.press('ArrowUp');ev('step23(41)')
  check('G-p.y>166&&G-p.y<174&&p.jumps===1')
  key.press('Space');ev('step23(1)');check('p.jumps===2&&p.vy===-738')
  ev('field23();sc.ground22=[{x:425,w:220,y:G-245}]')
  key.press('Control+ArrowUp');ev('step23(105)');check('!p.air&&p.y===G-245')
  key.down('ArrowDown');key.press('Space');ev('step23(4)');key.up('ArrowDown')
  check('p.air&&p.y>G-245&&p.drop>0')
  ev('step23(70)');check('p.y===G&&!p.air')
  ev('field23(530,3);p.y=438;sc.ground22=[{x:425,w:220,y:438}]')
  key.press('Control+ArrowUp');ev('step23(58)');key.press('Space')
  check('(()=>{for(let j=0;j<160;j++){step23(1);if(p.y+sc.lift<120)return false}return !p.air&&p.y===438})()')
  print('PASS high jump, repeat, skill, soul, left/right Ctrl, portal, platform, fixed arena')
  ev('field23(300);p.fx=200;autoSoul=false;window.drop23=x=>Haul.toss({x,y:G,zone:0,idx:0,lv:1},10,0,0,-1);drop23(1020)')
  check("""(()=>{for(let i=0;i<100;i++){let old=p.fx;step23(1);if(p.fx-old>3.401)return false}
    return s.haul.picked===0&&p.fx>400&&p.fx<500})()""")
  ev('step23(170)');check('s.haul.picked===1&&!sc.drops.length')
  check("""(()=>{let old=p.fx;step23(1);return Math.abs(p.fx-old)<9.1})()""")
  ev('step23(200);drop23(4600);step23(345)')
  check('s.haul.picked===2&&!sc.drops.length&&!s.haul.queue.length')
  ev('s.haul.pet=false;drop23(900);step23(750)')
  check('s.haul.picked===2&&s.haul.queue.length===1')
  ev('s.haul.pet=true;drop23(980);window.cash23=s.gold;save();goTitle();loadSlot(0);back()')
  check('s.haul.picked===4&&s.gold===cash23+20&&!s.haul.queue.length&&validHero(s)')
  ev('field23(350);keys.KeyD=true;step23(600)')
  check('p.x-p.fx<350&&p.x-p.fx>0')
  ev('field23(500);p.fx=690;drop23(700);step23(50)')
  check('sc.drops.length===1')
  ev('step23(8)');check('!sc.drops.length')
  check("""(()=>{
   for(let priority=0;priority<3;priority++){
    field23(520);p.fx=500;s.looter20.priority=priority;
    drop23(835);drop23(300);Haul.toss({x:950,y:G,zone:0,idx:0,lv:1},10,1,0,4);
    const picked=s.haul.picked;
    step23(46);
    if(Math.sign(p.fx-500)!==(priority===0?-1:1))return false;
    step23(640);
    if(sc.drops.length||s.haul.picked!==picked+3)return false
   }
   return validHero(s)
  })()""")
  print('PASS measured pickup speed, pursuit, recall, escrow, sprint')
 finally:
  if err:print(err[:5])
  b.close()
 assert not err,err
