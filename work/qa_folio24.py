"""Offline click-through tests. Run from work/ or repo root. --source reads local JS in memory."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import re,sys,base64
P=Path(__file__).resolve().parent
def source(page):
 names=re.search(r"names='(.*?)'",(P/'build.py').read_text('utf8'))[1].split()
 if 'tree24' not in names:names.insert(names.index('main'),'tree24')
 src=(P/'shell.html').read_text('utf8').replace('/*ATLAS*/',','.join('"'+'data:image/png;base64,'+base64.b64encode((P/f'art{i}.png').read_bytes()).decode()+'"' for i in range(10)))
 src=src.replace('<!--MODULES-->','\n'.join('<script>\n'+(P/(n+'.js')).read_text('utf-8-sig')+'\n</script>' for n in names))
 page.route('**/shell.html',lambda r:r.fulfill(body=src,content_type='text/html; charset=utf-8'))
 page.goto((P/'shell.html').as_uri())
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='msedge',headless=True,args=['--mute-audio'])
 pg=b.new_page(offline=True,viewport={'width':1280,'height':720})
 errors=[]
 pg.on('pageerror',lambda e:errors.append(str(e)))
 pg.add_init_script('window.requestAnimationFrame=()=>0;window.setInterval=()=>0')
 if '--source' in sys.argv:source(pg)
 else:pg.goto((P.parent/'outputs'/'桃灯夜行.html').as_uri())
 pg.wait_for_selector('#splash',state='detached',timeout=15000)
 ev=pg.evaluate
 def click(x,y):
  pg.mouse.click(x,y)
  ev('render()')
 def key(k):
  pg.keyboard.press(k)
  ev("render()")
 def check(expr):assert ev(expr),(expr,ev("[menu,s.job,s.level,Spell.bar()]"),errors)
 def node(row,col):click(175+148*col,162+row*72)
 def bind(i):click(125+145*i,590)
 def shot():
  if '--image' in sys.argv:
   pg.mouse.move(9,9)
   img=ev("()=>{render();return canvas.toDataURL('image/jpeg',.96).split(',')[1]}")
   (P/'folio24.jpg').write_bytes(base64.b64decode(img))
 ev("slot=1;enabled=false;begin(1);back();fog=0;notices=[];render()")
 key('Quote');check("menu==='folio'&&s.level===1")
 node(2,0);shot()
 check("Spell.list()[5].special24?.title==='追雷珠'")
 node(1,0)
 check("Spell.bar().join()==='1,4,5,21,6,2,7,3'")
 bind(0);check("Spell.bar()[0]===4&&Spell.bar()[1]===1")
 node(1,1);bind(0);check("Spell.bar()[0]===4")
 click(959,457);check("menu==='preview21'")
 key('Escape');check("menu==='folio'")
 node(1,0);click(1112,451);check("menu==='arts'")
 click(890,537);check("s.mastery20.rank[4]===1")
 click(1121,606);check("menu==='folio'")
 bind(4);check("Spell.bar()[4]===4&&Spell.bar()[0]===6")
 click(358,526);check("Spell.page()===1")
 node(0,0);bind(0);check("Spell.bar()[0]===1")
 click(278,525);check("Spell.page()===0&&Spell.bar()[4]===4")
 click(995,525);check("menu==='confirm'")
 key("Escape");check("menu==='folio'&&Spell.bar()[4]===4")
 click(995,525);key('Enter');check("menu==='folio'&&Spell.bar()[1]===4")
 click(459,53);click(742,264);bind(0);check("Spell.bar()[0]===1")
 click(959,457);check("menu==='preview21'");key("Escape")
 click(1140,526);check("!menu")
 print('Level 1 swaps, reservations, locked preview, rank, return, pages, school and reset passed',flush=True)
 print(ev('''()=>{
   let n=0;
   const hit=(x,y)=>{
     clicks=[];Folio.panel();
     const b=clicks.slice().reverse().find(a=>a.x<=x&&x<a.x+a.w&&a.y<=y&&y<a.y+a.h);
     if(!b)throw Error('no button '+[x,y]);
     b.fn()
   };
   for(let job=0;job<4;job++)for(let tier=1;tier<=2;tier++)for(let path=1;path<=2;path++){
     slot=job;begin(job);back();s.clear=48;s.level=48;s.tier=tier;
     s.lineage={foes:8,elite:1,arts:4,boss:2,drill:24,study:0,path,r:[0,0,0]};
     s.scroll18={r:Array(16).fill(0)};
     s.scroll18.r[job*4+(tier-1)*2+path-1]=1;
     stats();enter(0,4);back();Folio.school();
     for(let i=0;i<5;i++){
       hit(154+i*150,264);hit(125+145*i,590);
       if(Spell.bar()[i]!==25+i||!Spell.valid(s))throw Error('failed '+[job,tier,path,i]);
       n++;
     }
   }
   return n+' school bindings passed'
 }'''))
 assert not errors,errors
 b.close()
