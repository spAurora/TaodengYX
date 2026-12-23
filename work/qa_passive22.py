"""Offline Edge F5 shortcuts, no-mutation preview, actual stat gains and save recovery."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from base64 import b64encode,b64decode
import sys,re
P=Path(__file__).resolve().parent
def source(page):
 names=re.search("names='([^']+)'",(P/'build.py').read_text('utf-8'))[1].split()
 html=(P/'shell.html').read_text('utf-8-sig').replace('/*ATLAS*/',','.join('"data:image/png;base64,'+b64encode((P/('art%d.png'%i)).read_bytes()).decode()+'"' for i in range(10)))
 html=html.replace('<!--MODULES-->','\n'.join('<script>\n'+(P/(n+'.js')).read_text('utf-8-sig')+'\n</script>' for n in names))
 page.route('**/shell.html',lambda r:r.fulfill(body=html,content_type='text/html; charset=utf-8'))
 page.goto((P/'shell.html').as_uri())
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='msedge',headless=True,args=['--mute-audio'])
 page=b.new_page(offline=True,viewport={'width':1280,'height':720})
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.add_init_script('window.requestAnimationFrame=()=>0')
 if '--source' in sys.argv:source(page)
 else:page.goto((P.parent/'outputs'/'桃灯夜行.html').as_uri())
 page.wait_for_selector('#splash',state='detached',timeout=12000)
 ev=page.evaluate
 def mode(expected):
  assert ev('menu')==expected,(expected,ev('menu'),errors)
  ev('render()')
 def key(k,expected):
  page.keyboard.press(k);mode(expected)
 def click(x,y,expected):
  ev('render()');page.mouse.click(x,y);mode(expected)
 def shot(name):
  if '--photo' not in sys.argv:return
  data=ev("()=>{fog=0;notices=[];render();return canvas.toDataURL('image/jpeg',.96).split(',')[1]}")
  (P/(name+'.jpg')).write_bytes(b64decode(data))
 ev('begin(2);back();enabled=false;fog=0;render()')
 ev('enter(0,0);p.x=517;sc.cam=0;fog=0;render()')
 shot('passivehud22')
 key('F5','artsBase')
 key('F5','')
 click(138,602,'artsBase')
 key('c','arts')
 click(498,97,'artsBase')
 key('v','fox')
 click(687,154,'artsBase')
 key('F2','hub20')
 click(190,576,'artsBase')
 key('F2','hub20')
 click(771,77,'hub20')
 click(800,143,'artsBase')
 key('c','arts')
 click(520,612,'artsBase')
 before=ev('[st.atk,st.crit,s.hp,s.mp,s.gold]')
 click(688,511,'artsBase')
 assert ev('s.arts.r[4]===1&&Arts.points(s)===0')
 after=ev('[st.atk,st.crit,s.hp,s.mp,s.gold]')
 assert before[2:]==after[2:] and after[0]-before[0]==2 and abs(after[1]-before[1]-.005)<1e-7,(before,after)
 click(688,511,'artsBase')
 assert ev('s.arts.r[4]===1&&Arts.points(s)===0')
 ev('save();goTitle();loadSlot(0);back()')
 key('F5','artsBase')
 assert ev('s.arts.r[4]===1&&validHero(s)')
 ev("s.level=10;stats();render()")
 click(688,511,'artsBase')
 shot('passive22')
 print(ev("""()=>{
  let checks=0;
  for(let job=0;job<4;job++){
   begin(job);back();s.level=60;s.hp-=15;stats();
   for(let n=0;n<10;n++){
    s.arts.r.fill(n);
    if(n%2){Spell.bar();s.spells.until.fill(s.play+15)}else if(s.spells)s.spells.until.fill(0);
    stats();
    for(let i=0;i<6;i++){
     const state=JSON.stringify([s,st]);
     const before=Arts.passivePreview(s,i);
     if(state!==JSON.stringify([s,st]))throw Error('preview mutated state');
     s.arts.r[i]++;stats();
     const after=Arts.passivePreview(s,i);
     for(let k=0;k<2;k++)if(before[k][2]!==after[k][1])throw Error([job,n,i,k,before[k],after[k]]);
     if(i<4){
      const a=Spell.list()[[0,1,4,21][i]];
      const expected=[Number((a.mult*100).toFixed(2))+'%',a.mp+' 点',a.range+' 像素',a.span+' 秒'][i];
      if(before[1][2]!==expected)throw Error([job,n,i,before[1][2],expected])
     }
     s.arts.r[i]--;stats();checks++
    }
   }
  }
  s.arts.r.fill(10);stats();openPanel('artsBase');render();
  return {checks,remaining:Arts.points(s)}
 }"""))
 click(684,516,'artsBase')
 assert ev('s.arts.r[4]===10')
 click(948,556,'confirm')
 key('Enter','artsBase')
 assert ev('Arts.points(s)===60&&s.arts.r.every(n=>n===0)&&validHero(s)')
 assert not errors,errors
 print("PASS F5 and menu links, level-one attack/crit, reload, cap, reset, six passive previews")
 b.close()
