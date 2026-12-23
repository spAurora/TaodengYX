"""Offline Edge smoke test. --source assembles the live modules in memory, --photo saves an in-game capture."""
from pathlib import Path
import base64,sys,re
from playwright.sync_api import sync_playwright
P=Path(__file__).resolve().parent
def stage(page):
 names=re.search("names='(.*?)'",(P/'build.py').read_text('utf8'))[1].split()
 html=(P/'shell.html').read_text('utf-8-sig').replace('/*ATLAS*/',','.join('"data:image/png;base64,'+base64.b64encode((P/f'art{i}.png').read_bytes()).decode()+'"' for i in range(10)))
 html=html.replace('<!--MODULES-->','\n'.join('<script>\n'+(P/(f+'.js')).read_text('utf-8-sig')+'\n</script>' for f in names))
 page.route('**/atlas23.html',lambda r:r.fulfill(body=html,content_type='text/html; charset=utf-8'));page.goto((P/'atlas23.html').as_uri())
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='msedge',headless=True,args=['--mute-audio'])
 pg=b.new_page(offline=True,viewport={'width':1280,'height':720})
 pg.add_init_script("window.requestAnimationFrame=()=>0")
 err=[];pg.on('pageerror',lambda e:(err.append(str(e)),print(e)))
 if '--source' in sys.argv:stage(pg)
 else:pg.goto((P.parent/'outputs/桃灯夜行.html').as_uri())
 pg.wait_for_selector('#splash',state='detached',timeout=15000)
 ev=pg.evaluate
 ev('begin(2);back();enabled=false;s.clear=48;enter(0,1);fog=0;notices=[];render()')
 def click(x,y):
  bounds=pg.locator('canvas').first.bounding_box()
  pg.mouse.click(bounds['x']+x*bounds['width']/1280,bounds['y']+y*bounds['height']/720)
  ev('render()')
 click(1084,104)
 assert ev("menu==='atlas23'")
 if '--photo' in sys.argv:
  (P/'atlas23.jpg').write_bytes(base64.b64decode(ev("canvas.toDataURL('image/jpeg',.96).split(',')[1]")))
 old=ev('[p.x,p.y,sc.key]')
 for x,y in [(975,242),(594,62),(488,62),(609,548),(686,64),(782,64),(1170,621),(982,621),(497,330)]:
  click(x,y)
  assert ev("menu==='atlas23'") and old==ev('[p.x,p.y,sc.key]')
 pg.keyboard.press('Escape');ev('render()');assert ev("!menu")
 click(1050,145)
 assert ev("menu==='atlas23'")
 pg.keyboard.press('m');assert ev("menu==='map'");ev('back()')
 ev('const firstLamp23=sc.lamps[0];p.x=firstLamp23.x;p.y=firstLamp23.y;p.air=false')
 pg.keyboard.press('f')
 assert ev("sc.lamps[0].open&&Atlas23.points().find(a=>a.k==='灯').done")
 ev('enter(0,1);notices=[];fog=0;render()')
 click(1213,37)
 assert ev("menu==='atlas23'&&Atlas23.points().find(a=>a.k==='灯').done")
 ev('back()')
 report=ev("""()=>{
 let maps=0,marks=0,counts={};
 const check=(x,why)=>{if(!x)throw Error(why+' '+[sc.zone,sc.room,sc.branch])};
 for(let z=0;z<12;z++)for(const [r,b] of [[0,0],[1,0],[2,0],[0,1],[1,2],[3,0],[4,0],[11,0],[12,0],[13,0],...(z===1?[[10,0]]:[])]){
  enter(z,r,b);maps++;notices=[];fog=0;
  const all=Atlas23.points();marks+=all.length;
  const where=(k,v)=>all.some(a=>a.k===k&&a.x===v.x&&a.y===(v.y??G));
  for(const a of all){
   check(a.name&&a.state&&Number.isFinite(a.x)&&Number.isFinite(a.y)&&a.x>=0&&a.x<=sc.width,'point '+JSON.stringify(a));
   counts[a.k]=(counts[a.k]||0)+1
  }
  for(const v of sc.citizens)check(where('人',v),'npc');
  for(const v of sc.ports)check(where('门',v),'port');
  for(const v of sc.climb?.points||[])check(where(v.bit?'灯':'境',v),'climb');
  for(const v of sc.lamps)check(where(sc.road?'物':'灯',v),'lamp');
  for(const v of sc.veins||[])check(where('矿',v),'ore');
  if(sc.chest)check(where('箱',sc.chest),'chest');
  if(sc.shrine)check(where('谜',sc.shrine),'shrine');
  Deck.radar();Atlas23.show();Atlas23.panel();back();
  if(sc.chest){sc.chest.open=true;check(Atlas23.points().some(a=>a.k==='箱'&&a.done),'changed chest')}
  if(sc.lamps.length){sc.lamps[0].open=true;check(Atlas23.points().some(a=>a.x===sc.lamps[0].x&&a.done),'changed lamp')}
  if(Climb.hidden(r)){s.climb.marks[z*2+r-12]|=1;check(Atlas23.points().some(a=>a.k==='灯'&&a.done),'changed hill lamp')}
 }
 return {maps,marks,counts}
}""")
 print(report)
 assert report['maps']==121 and not err,err
 b.close()
