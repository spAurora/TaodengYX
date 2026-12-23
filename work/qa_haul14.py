"""Combat pickups, staged drop combinations, reload and switches. Isolated profile. --photo saves screenshots."""
from playwright.sync_api import sync_playwright
from pathlib import Path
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
 pg.wait_for_timeout(150)
 def check(body):
  assert ev('()=>{'+body+'}'),body
  assert ev('validHero(s)'),err
 def shot(name,body=''):
  ev("()=>{"+body+";fog=0;notices=[];render()}")
  if '--photo' in sys.argv:
   stream=ev("canvas.toDataURL('image/jpeg',.94).split(',')[1]")
   (P/(name+'14.jpg')).write_bytes(b64decode(stream))
  assert ev('validHero(s)') and not err,err
 ev("begin(0);back();travel(0);p.x=282;p.fx=200;p.y=G;p.fy=G;sc.mobs[0].x=1020")
 check("""const m=sc.mobs[0],cash=s.gold;hit(m,1e6,'none',1);
 if(s.gold!==cash||sc.drops.length!==1)return false;
 for(let j=0;j<22;j++){Haul.hunt(.01);Haul.tick(.01)}
 if(p.fx<=200||p.fx>220||s.haul.picked)return false;
 for(let j=0;j<275;j++){Haul.hunt(.01);Haul.tick(.01)}
 return s.gold>cash&&s.haul.picked===1&&!sc.drops.length&&s.haul.counts.reduce((a,b)=>a+b,0)===1""")
 print('PASS actual kill, delayed pickup, fox runs independently')
 ev('s.haul.pet=false;p.x=350;p.y=G;sc.mobs[1].x=1140;hit(sc.mobs[1],1e6,"none",1)')
 check("""for(let j=0;j<400;j++){Haul.hunt(.01);Haul.tick(.01)}
 if(s.haul.picked!==1||sc.drops.length!==1)return false;
 p.x=1140;Haul.tick(.01);return s.haul.picked===2""")
 # Pick ordinary modifiers, so random sigils and rare-mod protection cannot mask the quality filter.
 check("""window.sample14=(q,level=1,slot=0)=>({slot,level,q,rank:0,bonus:q?0:-1,make:q>=3?1:0,mods:[0,3,6].slice(0,Math.max(0,q-1))});
 s.gear.slots=s.gear.slots.map((_,j)=>sample14(4,40,j));
 let m=sc.mobs[2];s.haul.pet=true;
 for(let q=0;q<5;q++){Haul.toss(m,20,0,0,q);s.haul.queue.at(-1).item=sample14(q)}
 const oldMelt=s.haul.melt,ores=s.ore,cash=s.gold,size=s.gear.bag.length;save();
 const data=JSON.parse(localStorage.getItem(saveKey(slot)));
 if(!validHero(data)||data.haul.queue.length!==5)return false;
 loadSlot(slot,data);Haul.flush(s);if(s.haul.melt-oldMelt!==2||s.haul.picked!==7||s.ore-ores!==2||s.gold-cash!==100||s.gear.bag.length-size!==3)return false;
 save();goTitle();primary();return s.haul.picked===7&&s.ore-ores===2&&s.gold-cash===100&&s.haul.queue.length===0""")
 print('PASS manual pickup, grade filtering, reload pending once')
 check("""const m=sc.mobs[0];s.haul.auto=2;
 const before=s.haul.melt;
 Haul.toss(m,18,1,0,2);s.haul.queue.at(-1).item=sample14(2);Haul.flush(s);
 if(s.haul.melt!==before+1)return false;
 let item=sample14(2,60);s.gear.slots[0].level=1;
 Haul.toss(m,12,1,0,-1);s.haul.queue[0].item=item;Haul.flush(s);
 if(!s.gear.bag.includes(item))return false;
 while(s.gear.bag.length<80)s.gear.bag.push(Gear.roll(3,0));
 for(let i of s.gear.bag)i.lock=true;
 let old=JSON.stringify(s.gear.bag);
 Haul.toss(m,30,0,0,4);village(0);return s.looter20.hold.length===1&&JSON.stringify(s.gear.bag)===old&&s.looter20.hold[0].q===4""")
 pg.keyboard.press(',')
 shot('haul')
 check("""clicks.find(b=>b.x===591&&b.y===134).fn();s.gear.bag.pop();render();clicks.find(b=>b.x===536&&b.y===254).fn();
 return s.gear.bag[0].q===4&&s.gear.bag.length===80&&!s.looter20.hold.length""")
 check("""back();travel(0);s.gear.bag=[];s.gear.slots[0].level=40;
 for(let j=0;j<3;j++)for(let q=0;q<6;q++)Haul.toss({...sc.mobs[0],idx:j,elite:true},18,0,0,q%5);
 Haul.flush(s);Haul.toss({...sc.mobs[0],boss:true},156,6,3,4);openPanel('haul');render();
 clicks.find(b=>b.x===307&&b.y===134).fn();render();
 const hp=st.hp;clicks.find(b=>b.x===627&&b.y===555).fn();return s.haul.wear===0&&s.haul.ranks[0]===1&&st.hp===hp+30&&s.haul.counts[3]===0""")
 shot('relics')
 shot('receipt','clicks.find(b=>b.x===449&&b.y===134).fn()')
 shot('score','openPanel("score");Extras.update()')
 shot('ferry','s.clear=48;openPanel("ferry")')
 check("""openPanel('map');atlas=2;render();clicks.find(b=>b.x===678&&b.y===443).fn();render();clicks.find(b=>b.x===891&&b.y===233).fn();return sc.room===11&&sc.zone===2""")
 print('PASS high score protected, 80 locked, spill and withdraw, synthesize seal, selected mine')
 check("""const data=JSON.parse(JSON.stringify(s));delete data.world.layout;data.pos=[0,0];data.world.x=6400;
 if(validHero(data))return false;
 data.world.layout=2;
 if(!validHero(data))return false;
 loadSlot(slot,data);return p.x===6400&&s.world.layout===2""")
 shot('hunt',"""s.style={hair:7,face:1,coat:2,hat:7,back:5,dye:5,weapon:5};s.gear.slots[0].rank=6;s.level=48;stats();
 World.goto(3,0,0,3500);back();p.ifr=0;p.fx=p.x+182;p.fy=G;p.foxDir=1;p.scent=true;p.dir=1;
 sc.mobs=sc.mobs.filter(m=>Math.abs(m.x-p.x)>90&&(m.x<p.x||m.x>p.x+550));for(let j=0;j<3;j++){
 let x=p.x+290+j*106;const m=addMob(x,G,j,j===0,false);m.lv=17;hit(m,1e6,'none',1);let a=sc.drops.at(-1).a;a.n=1;a.item=Gear.roll(17,2+j);a.pots=j;a.ore=1;}
 sc.floats=[];sc.sparks=[];Haul.tick(.22);""")
 assert not err,err
 print('PASS rejected legacy layout, exact current coordinates and loot render')
 b.close()



