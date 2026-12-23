"""Real battle renderers in local Edge. --image emits the skill viewer screenshot."""
from pathlib import Path
import base64,sys,re
from playwright.sync_api import sync_playwright
P=Path(__file__).parent.resolve()
def source(pg):
 names=re.search(r"names='(.*?)'",(P/'build.py').read_text('utf8'))[1].split()
 if 'preview21' not in names:names.append('preview21')
 if 'tree24' not in names:names.insert(names.index('main'),'tree24')
 def js(n):
  data=(P/(n+'.js')).read_text('utf-8-sig')
  if n=='main' and 'Preview21.close()' not in data:data=data.replace('function closeMenu(){',"function closeMenu(){if(menu==='preview21')return Preview21.close();")
  if n=='menus' and 'Preview21.panel()' not in data:data=data.replace("else if(menu==='hub20')","else if(menu==='preview21')Preview21.panel();else if(menu==='hub20')")
  return data
 src=(P/'shell.html').read_text('utf8').replace('/*ATLAS*/',','.join('"'+'data:image/png;base64,'+base64.b64encode((P/f'art{i}.png').read_bytes()).decode()+'"' for i in range(10)))
 src=src.replace('<!--MODULES-->','\n'.join('<script>\n'+js(n)+'\n</script>' for n in names))
 pg.route('**/shell.html',lambda r:r.fulfill(body=src,content_type='text/html; charset=utf-8'));pg.goto((P/'shell.html').as_uri())
with sync_playwright() as pw:
 browser=pw.chromium.launch(headless=True,channel='msedge',args=['--mute-audio'])
 pg=browser.new_page(offline=True,viewport={'width':1280,'height':720})
 errors=[]
 pg.on('pageerror',lambda e:errors.append(str(e)))
 pg.add_init_script("window.requestAnimationFrame=()=>{};window.setInterval=()=>{}")
 if '--source' in sys.argv:source(pg)
 else:pg.goto((P.parent/'outputs'/'桃灯夜行.html').as_uri())
 pg.wait_for_selector('#splash',state='detached',timeout=12000)
 ev=pg.evaluate
 ev("slot=1;begin(1);back();enabled=false;fog=0;notices=[];render()")
 def key(k):
  pg.keyboard.press(k);ev('render()')
 def click(x,y):
  pg.mouse.click(x,y);ev('render()')
 def shot(name):
  if '--image' not in sys.argv:return
  data=ev("canvas.toDataURL('image/jpeg',.96).split(',')[1]")
  (P/name).write_bytes(base64.b64decode(data))
 key('c');click(1140,96)
 assert ev("menu==='preview21'"),errors
 ev("t+=.655;render()")

 click(872,67)
 assert ev("menu==='preview21'")
 click(756,530)
 assert ev("menu==='preview21'")
 click(1203,634)
 pg.mouse.move(10,10)
 ev('t+=.71;render()')
 shot("schoolpreview.jpg")
 click(872,67)
 key('Escape')
 assert ev("menu==='arts'"),errors
 key('Quote')
 click(959,457)
 assert ev("menu==='preview21'"),errors
 key('Escape')
 assert ev("menu==='folio'"),errors
 ev("back();openPanel('arts');render()")
 click(290,96);click(695,307);click(1142,95)
 assert ev("menu==='preview21'"),errors
 def frame():return ev("canvas.toDataURL('image/jpeg',.2)")
 click(127,540)
 still=frame()
 ev("t+=.26;render()")
 assert frame()==still,'pause'
 click(127,540)
 ev("t+=.27;render()")
 assert frame()!=still,'continue'
 click(766,545)
 assert ev('menu')=='preview21'
 click(322,466)
 still=frame();ev("t+=.06;render()")
 assert frame()==still,'seek'
 click(281,538);click(465,541);click(612,541)
 ev("t+=8;render()")
 still=frame();ev("t+=.06;render()")
 assert frame()==still,'one shot'
 key('Escape')
 print(ev("""()=>{
  let total=0,frames=0;
  const state=()=>JSON.stringify([s,p,sc],(k,x)=>k==='saved'?undefined:x);
  const step=(dt)=>{t+=dt;clicks=[];Preview21.panel();frames++};
  for(let j=0;j<4;j++){
    slot=j;begin(j);back();travel(0);back();openPanel('arts');render();
    const k=state();
    for(const a of Spell.list()){
      const info=Preview21.describe(a);
      if(!a.tech23||!info.title||!info.why||info.why.includes('undefined'))throw Error('no tech '+a.name)
    }
    for(let id=0;id<30;id++){
      Preview21.open(id);
      step(.01);
      clicks.find(a=>a.x===827&&a.y===48).fn();
      const n=id<25?1:id<27?2:4;
      for(let f=0;f<n;f++){
       if(f)clicks.find(a=>a.x===938&&a.y===512).fn();
       for(let dt of [.16,.17,.09,.15,.20,.23,.15,.25])step(dt);
       total++
      }
      if(k!==state())throw Error('combat changed '+j+'/'+id);
      Preview21.close()
    }
    if(!validHero(s))throw Error('invalid hero');
  }
  return {total,frames}
 }"""))
 assert not errors,errors
 browser.close()
