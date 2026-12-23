"""Offline checks for resolution switching, cache eviction, controls and combat projection."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import base64,sys
P=Path(__file__).resolve().parent
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='msedge',headless=True,args=['--mute-audio'])
 pg=b.new_page(offline=True,viewport={'width':1280,'height':720})
 errors=[];pg.on("pageerror",lambda e:errors.append(str(e)))
 pg.add_init_script('window.requestAnimationFrame=()=>0')
 pg.goto((P.parent/'outputs'/'桃灯夜行.html').as_uri())
 pg.wait_for_selector('#splash',state='detached')
 ev=pg.evaluate
 ev("""()=>{begin(2);back();enabled=false;s.clear=48;s.level=48;stats();enter(0,0);back();render();openPanel('display18');render()}""")
 def click(x,y):
  pg.mouse.click(x,y);ev("render()")
 click(880,272)
 click(807,321)
 click(1011,323)
 assert ev("canvas.width===3840&&Render23.info().worldWidth===1280&&Render23.info().shown")
 if '--photo' in sys.argv:
  (P/'display23.jpg').write_bytes(base64.b64decode(ev("""()=>{
   const out=document.createElement('canvas');out.width=1440;out.height=810;
   out.getContext('2d').drawImage(canvas,0,0,1440,810);
   return out.toDataURL('image/jpeg',.96).split(',')[1]
  }""")))
 click(614,326);assert ev("Render23.info().worldWidth===3840&&Render23.info().mode==='native'")
 click(470,328);assert ev("Render23.info().mode==='auto'")
 click(760,327);ev('back();render();render()')
 # Hit zones use the original logical coordinates even on a warm cache.
 for x,panel in [(49,'bag'),(953,'journal'),(1111,'map'),(1220,'pause'),(1094,'atlas23')]:
  click(x,94 if panel=='atlas23' else 667)
  assert ev('menu')==panel,(x,ev('menu'))
  ev('back();mouse.x=-1;mouse.y=-1;render();render()')
 print(ev("""()=>{
  const captured=new Set(),make=document.createElement.bind(document);
  document.createElement=(tag,...rest)=>{const r=make(tag,...rest);if(tag==='canvas')captured.add(r);return r};
  Render23.set('speed');render();const before=JSON.stringify(s);
  for(const r of captured)r.dispatchEvent(new Event('contextlost',{cancelable:true}));
  render();
  if(before!==JSON.stringify(s))throw Error('render mutated save');
  const preserved=Frame22.held();
  for(let n=0;n<26;n++){
    p.x+=9;p.ifr=3;live+=.03;sc.cam+=9;
    if(n%7===0)Spell.switchTo((Spell.page()+1)%3);
    render();
    const stat=Render23.info();
    if((stat.bytes>33554432)||stat.worldWidth!==1280||canvas.width!==3840)throw Error('cache size/scale')
  }
  if(Frame22.held()!==preserved)throw Error('unexpected held frame');
  const target=sc.mobs[0];target.brand23=s.play+4;target.x=p.x+115;target.y=p.y;
  render();target.brand23=0;
  return Render23.info()
 }"""))
 pg.reload();pg.wait_for_selector('#splash',state='detached')
 ev("render()")
 assert ev("Render23.info().shown&&Render23.info().mode==='speed'&&canvas.width===3840")
 assert not errors,errors
 print('PASS 4K modes, pointer coordinates, scene loss, cache budget, persisted settings')
 b.close()
