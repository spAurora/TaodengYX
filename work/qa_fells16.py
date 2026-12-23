from pathlib import Path
from playwright.sync_api import sync_playwright
from base64 import b64decode
import sys
P=Path(__file__).resolve().parent
O=P.parent/'outputs'
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='msedge',headless=True,args=['--mute-audio'])
 pg=b.new_page(offline=True,viewport={'width':1280,'height':720})
 err=[]
 pg.on('pageerror',lambda e:err.append(str(e)))
 pg.goto((O/'桃灯夜行.html').as_uri())
 pg.wait_for_function("typeof t!=='undefined'&&t>0")
 ev=pg.evaluate
 ev("window.requestAnimationFrame=()=>{}")
 pg.wait_for_timeout(90)
 def shot(name,body=''):
  stream=ev("()=>{"+body+";fog=0;notices=[];render();return canvas.toDataURL('image/jpeg',.94).split(',')[1]}")
  (P/(name+'16.jpg')).write_bytes(b64decode(stream))
  assert ev('validHero(s)') and not err,(name,err)
 ev("begin(0);back();enabled=false;live=3")
 shot('home')
 for key,panel in [(';','fells'),('-','regalia'),('=','craft')]:
  pg.keyboard.press(key)
  assert ev('menu')==panel,key
  shot(panel)
  pg.keyboard.press('Escape')
 print('shortcuts OK')
 print(ev("""()=>{
 function check(v,msg){if(!v)throw Error([sc.zone,sc.room,sc.branch,msg,JSON.stringify(s.fells?.last),s.climb?.rest])}
 const btn=(x,y)=>{render();clicks.find(v=>v.x===x&&v.y===y).fn()};
 openPanel('fells');btn(703,422);
 check(sc.room===0&&sc.fells.at===null,'foot');
 openPanel('fells');btn(791,567);
 check(s.gold===90&&Fells.bonus({ridge:0})===1.35,'stone');back();
 s.clear=48;
 let reloads=0,wins=0,monsters=0;
 for(let z=0;z<12;z++){
  for(let [r,b] of [[0,0],[1,0],[2,0],[0,1],[1,2],[12,0],[13,0]]){
   enter(z,r,b,'ridge1,1');Fells.tick();save();
   let x=p.x,y=p.y,copy=JSON.parse(JSON.stringify(s));
   check(validHero(copy),'save1');loadSlot(slot,copy);back();check(sc.room===r&&p.y===y&&p.x===x,'load');reloads++;
   Fells.tick();const f=sc.fells;check(f.awakened&&sc.mobs.filter(m=>m.ridge!=null).length===54,'packs');
   for(let i=0;i<2;i++){
    const old=s.regalia?.earned[z]||0;
    for(let t=0;t<3;t++)for(let m of sc.mobs.filter(m=>m.hp>0&&m.ridge===t&&m.site===i).slice(0,4)){hit(m,1e8,'',1);monsters++}
    check(f.keeper&&f.keeper.hp>0&&f.keeper.site===i,'keeper');hit(f.keeper,1e8,'',1);Haul.flush(s);
    check(s.regalia.earned[z]===old+(i?3:6)&&s.fells.book[f.key].wins===i+1,'weave');
    check(validHero(s),'save2');wins++
   }
   sc.elapsed+=16;stopTime=0;tick(1/90);check(sc.mobs.filter(m=>m.ridge!=null&&m.hp>0).length===54,'respawn')
  }
 }
 const bad=structuredClone(s);bad.fells.book[0].tally[0]=6;check(!validHero(bad),'invalid save accepted');
 return {wins,monsters,reloads}
 }"""))
 ev("s.level=48;stats();s.hp=st.hp;s.mp=st.mp;enter(0,0,0,'ridge1,1');Fells.tick()")
 shot('high')
 shot('top',"enter(6,2,0,'ridge2,2');Fells.tick()")
 shot('cave',"enter(4,13,0,'ridge1,2');Fells.tick()")
 shot('sky',"enter(7,12,0,'ridge2,1');Fells.tick()")
 shot('track',"openPanel('fells')")
 shot('cloth',"openPanel('regalia')")
 shot('ropes',"enter(1,0,0,'ridge1,0');Fells.tick();let a=sc.fells.sites[1].rows[0][0];p.x=a.x+a.w/2;p.y=a.y;p.fx=p.x-69;sc.cam=p.x-640")
 shot('raid',"enter(0,4);openPanel('raid')")
 shot('newboss',"enter(10,14);for(let i=0;i<75;i++)tick(1/90)")
 assert not err,err
 b.close()

