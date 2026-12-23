"""Offline Edge. --source for a module preview; --photo saves work/realm20.jpg."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import sys,base64,re
P=Path(__file__).resolve().parent
GAME=P.parent/'outputs/桃灯夜行.html'
def source(pg):
 names=re.search(r"names='(.*?)'",(P/'build.py').read_text('utf8'))[1].split()
 def js(n):return (P/(n+'.js')).read_text('utf-8-sig')
 src=(P/'shell.html').read_text('utf8').replace('/*ATLAS*/',','.join('"'+'data:image/png;base64,'+base64.b64encode((P/f'art{i}.png').read_bytes()).decode()+'"' for i in range(10)))
 src=src.replace('<!--MODULES-->','\n'.join('<script>\n'+js(n)+'\n</script>' for n in names))
 pg.route('**/shell.html',lambda r:r.fulfill(body=src,content_type='text/html; charset=utf-8'));pg.goto((P/'shell.html').as_uri())
TEST=r"""()=>{
 let z=0,d=0,clears=0,steps=0;
 const check=(ok,f)=>{if(!ok)throw Error([z,d,f,menu,p.x,p.y,sc.room,sc.realm20?.n].join('/'))};
 const click=(x,y)=>{render();const it=clicks.find(v=>v.x===x&&v.y===y);check(!!it,'button '+x+','+y);it.fn()};
 click(163,199);click(600,552);check(sc.room===15,'entry');
 let a=sc.realm20;
 p.ifr=0;injure(1e8,1);check(menu==='dead','death');retry();check(sc.room===15&&!menu,'retry');
 s.clear=48;s.level=48;stats();const q=Realm20.init(s);
 const go=(x,y)=>{
  let jump=-100;
  for(let i=0;i<1200;i++){
   const dx=x-p.x;
   if(Math.abs(dx)<5&&p.y===y&&!p.air){keys={};steps++;return}
   keys={KeyD:dx>3,KeyA:dx< -3};
   if(y<p.y&&Math.abs(dx)<120&&i-jump>13&&(!p.air||p.jumps===1&&p.vy> -90)){p.jumpBuffer=.13;jump=i}
   if(y>p.y&&!p.air){keys.KeyS=true;p.jumpBuffer=.14}
   tick(1/90)
  }
  check(false,'path to '+x+','+y)
 };
 let traps=0;
 for(z=0;z<4;z++)for(const dodge of [false,true]){
  enter(z,15);a=sc.realm20;p.ifr=0;s.hp=st.hp;p.y=z===2?G-122:G;
  Realm20.tick(4.1);check(a.trap.kind===z,'warning');
  if(dodge){if(z===1)p.x+=150;else p.y=z===2?G:G-122}
  Realm20.tick(1.66);check(a.hits===Number(!dodge)&&!!a.flash,'hazard');
  check((s.hp===st.hp)===dodge,'health');render();traps++
 }
 for(d=0;d<3;d++)for(z=0;z<12;z++){
  q.mode=d;enter(z,15);a=sc.realm20;check(a.d===d&&sc.mobs.length===6+d*3,'setup');
  p.ifr=500;
  if(z===1)render();
  for(const m of sc.mobs.slice())hit(m,1e8,'',1);
  for(const j of a.route){
   const b=a.towers[j];check(!b.alive,'guards');
   go(p.x,G);
   if(G-b.y===366){go(b.x-273,G-122);go(b.x-164,G-244)}
   go(b.x,b.y);check(!!approach(),'prompt');interact();check(b.open,'seal')
  }
  check(a.boss,'boss');a.boss.hp=a.boss.max*.4;tick(.015);
  check(a.angered&&sc.mobs.filter(m=>m.name==='镜中残影').length===(d?2:0),'rage');
  if(z===11)render();
  hit(a.boss,1e8,'',1);
  check(sc.done&&sc.result&&!menu&&q.wins[z*3+d]===1&&validHero(s)&&Realm20.valid(s),'win');
  Realm20.kill(a.boss);check(q.wins[z*3+d]===1,'no duplicate');clears++
  interact();check(menu==='talk','interact');closeMenu();check(!menu&&sc.room===15,'stay');interact();primary();check(sc.room===4&&menu==='realm20','exchange')
 }
 const money=q.spent;for(let i=0;i<80&&s.gear.bag.length<80;i++)Gear.drop(s,10,2);
 check(s.gear.bag.length===80,'fill');
 click(602,552);check(!ask||menu!=='confirm','overflow');check(q.spent===money,'no spend');
 s.gear.bag.splice(-4);click(975,403);click(851,552);check(menu==='confirm','exchange confirm');primary();
 check(q.spent===money+8&&s.gear.bag[0].slot===3&&s.gear.bag[0].q===4&&s.gear.bag[0].lock&&validHero(s),'exchange');
 click(941,143);render();
 const bad=structuredClone(s);bad.realm20.spent=1e7;check(!Realm20.valid(bad),'reject negative');
 save();const old=s;loadSlot(slot,Hub20.read(getLocal(saveKey(slot))));
 check(s!==old&&s.realm20.wins.join()===q.wins.join()&&validHero(s),'reload');
 return {clears,steps,traps}
}"""
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='msedge',headless=True,args=['--mute-audio'])
 pg=b.new_page(offline=True,viewport={'width':1280,'height':720})
 errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
 pg.add_init_script('window.requestAnimationFrame=()=>0')
 if '--source' in sys.argv:source(pg)
 else:pg.goto(GAME.as_uri())
 pg.wait_for_selector('#splash',state='detached',timeout=9000)
 ev=pg.evaluate;ev("begin(1);back();enabled=false;fog=0")
 pg.keyboard.press('F6')
 assert ev("menu==='realm20'"),errs
 print(ev(TEST),flush=True)
 if '--photo' in sys.argv:
  data=ev("""()=>{s.realm20.mode=1;enter(4,15);fog=0;p.x=385;p.fx=326;p.y=G-122;p.fy=G-112;sc.cam=0;notices=[];for(const m of sc.mobs)if(m.seal20===0)m.hp=0;sc.realm20.towers[0].alive=0;Realm20.tick(4.1);render();return canvas.toDataURL('image/jpeg',.95).split(',')[1]}""")
  (P/'realm20.jpg').write_bytes(base64.b64decode(data))
 assert not errs,errs
 b.close()





