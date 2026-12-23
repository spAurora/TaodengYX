from pathlib import Path
from playwright.sync_api import sync_playwright
from base64 import b64decode
import sys
P=Path(__file__).parent.resolve()
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='msedge',headless=True,args=['--mute-audio'])
 pg=b.new_page(offline=True,viewport={'width':1280,'height':720})
 err=[]
 pg.on('pageerror',lambda e:err.append(str(e)))
 ev=pg.evaluate
 def ready():
  pg.wait_for_function("typeof t!=='undefined'&&t>0")
  ev("window.requestAnimationFrame=()=>{}")
  pg.wait_for_timeout(120)
 def shot(name):
  if '--image' not in sys.argv:return
  data=ev("()=>{fog=0;notices=[];render();return canvas.toDataURL('image/jpeg',.96).split(',')[1]}")
  (P/(name+'18.jpg')).write_bytes(b64decode(data))
 def key(k):pg.keyboard.press(k);ev("render()")
 def click(x,y):
  ev('render()')
  pg.mouse.click(x,y)
 def check(s):assert ev(s),(s,err,ev("[menu,screen]"))
 pg.goto((P.parent/'outputs/桃灯夜行.html').as_uri());ready()
 click(429,680)
 for j,w in enumerate([960,1280,1600,1920,2560,3840]):
  click(310+j%3*318,219+(j//3)*61)
  check('canvas.width==='+str(w)+'&&canvas.height==='+str(w*9//16))
 click(303,280);pg.reload();ready()
 check("canvas.width===1920")
 pg.set_viewport_size({'width':1024,'height':800})
 ev("render()");pg.mouse.click(342,655)
 check("menu==='display18'")
 pg.set_viewport_size({'width':1280,'height':720})
 click(616,590);check('canvas.width===1280')
 click(899,590)
 ev("begin(1);back();enabled=false;s.level=48;s.clear=48;s.tier=1;s.lineage={foes:8,arts:4,elite:1,drill:24,boss:2,path:1,r:[0,0,0],study:34};stats();enter(0,4);fog=0;render()")
 for i,m in enumerate(['forage','bounty18','forge18','storage18','scroll']):
  key('Alt+'+str(i+1));check("menu==='"+m+"'")
 check("!Spell.ready(29)&&!Spell.set(1,29)&&!Spell.cast(29)&&validHero(s)")
 click(773,415);check("menu==='forage'&&s.forage.target===14")
 key('Alt+5')
 click(810,544);check("menu==='scroll'&&Scroll18.rank(s)===0")
 ev('back();enter(0,3);for(let i=0;i<18;i++){if(i)enter(0,3);let m=sc.mobs.find(v=>v.boss);hit(m,1e8,"",1);if(i===0)render()}')
 check('Forage.amount(s,13)>=18&&Forage.amount(s,14)>=6&&validHero(s)')
 key('Alt+5');shot('scroll')
 before=ev('s.forage.stock.slice()')
 click(810,544);key('Escape');check("menu==='scroll'&&Scroll18.rank(s)===0")
 assert ev('s.forage.stock')==before
 click(810,544);key('Enter');check("menu==='scroll'&&Scroll18.rank(s)===1&&Spell.ready(29)")
 assert before[13]-ev('s.forage.stock[13]')==2 and before[14]-ev('s.forage.stock[14]')==6
 base,mp=ev('[Spell.list()[29].mult,Spell.list()[29].mp]')
 ev("s.forage.stock.fill(100);s.forage.found.fill(100)")
 for i in range(3):click(808,541);key('Enter')
 check('Scroll18.rank(s)===4&&s.forage.stock[15]===97&&s.forage.stock[14]===85&&s.forage.stock[13]===91')
 assert abs(ev('Spell.list()[29].mult')-base*1.24)<.001 and ev('Spell.list()[29].mp')==mp-6
 ev('back();Spell.set(0,29);Spell.set(1,26);Lineage.reset(s);s.tier=0;save();render()')
 check("validHero(s)&&Spell.bar().every(i=>i<25)&&!Spell.cast(29)")
 ev("s.tier=1;s.lineage.path=2");check("!Spell.ready(29)")
 ev("s.lineage.path=1");check("Spell.ready(29)&&Scroll18.rank(s)===4")
 check("""()=>{for(const [r,m,n] of [['ignite',{burn:1},1.3],['execute',{hp:34,max:100},1.35],['echo',{},1.22],['pierce',{fracture:1},1.25],['snare',{slow:1},1.25],['focus',{elite:true},1.18]]){
 p.chain=0;if(Scroll18.rune({rune:r},{})!==1)return false;
 p.chain=8;if(Scroll18.rune({rune:r},m)!==n)return false}
 s.mp=1;const e={rune:'mend'};Scroll18.benefit(e);Scroll18.benefit(e);Scroll18.benefit({rune:'shield'});
 return s.mp===9&&p.guard18===s.play+3}""")
 ev("Forage.track(s,-1);enter(0,4);fog=0;render()");shot('town')
 key('Home');click(217,302);click(580,442)
 check("menu==='wish18'&&s.wish18.slot===0&&s.wish18.stat===3")
 ev("back();for(let j=0;j<12;j++){enter(0,3);hit(sc.mobs[0],1e8,'',1)}")
 key('Home');check('s.wish18.goods.length===3&&s.wish18.total===3&&validHero(s)');shot('wish')
 ev('while(s.gear.bag.length<80)Gear.drop(s,3,2)')
 click(822,575);check('s.wish18.goods.length===3')
 ev('s.gear.bag.splice(-4)')
 for i in range(3):click(825,571)
 check('s.wish18.goods.length===0&&s.gear.bag.slice(0,3).reverse().every((i,j)=>i.lock&&i.bonus===3&&i.slot===0&&i.q===(j===2?4:3))&&validHero(s)')
 ev('back();s.side[0]=2;s.after=1;enter(0,8);p.x=sc.present.x;Wish18.pickup();enter(0,8)')
 check('s.wish18.gifts[0]===4&&!sc.present&&validHero(s)')
 ev('save();goTitle();loadSlot(0);render()');check('validHero(s)&&s.wish18.total===3&&Scroll18.rank(s)===4')
 ev("back();openPanel('display18')")
 click(918,278)
 check("canvas.width===3840")
 ev('back();enter(0,3);render();hit(sc.mobs[0],1e8,"",1);Victory.show();render()')
 check("""()=>{const rect=()=>c.getImageData(3600,500,128,128).data;const a1=Array.from(rect());t+=1;render();return rect().every((v,i)=>v===a1[i])&&a1.some(v=>v>12&&v<200)}""")
 pg.mouse.click(749,601)
 check("!menu&&!!sc.result&&sc.room===3")
 assert not err,err
 print("PASS resolutions, pointer, menu, 18 boss drops, cancel, 4 ranks, 8 rune checks, respec, targeted loot, bag limit, night gift, save/reload")
 b.close()
