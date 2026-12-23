"""Offline fox training, safe inventory filters and escrow. --preview runs local sources. --photo saves work/looter20.jpg."""
from pathlib import Path
from base64 import b64encode
import argparse
from playwright.sync_api import sync_playwright

P=Path(__file__).resolve().parent
def start(pg,preview):
 if preview:
  shell=(P/'shell.html').read_text('utf8').replace('/*ATLAS*/',','.join('"data:image/png;base64,'+b64encode((P/f'art{i}.png').read_bytes()).decode()+'"' for i in range(10)))
  names=(P/'build.py').read_text('utf8').split("names='")[1].split("'")[0].split()
  def module(n):
   return '<script>\n'+(P/(n+'.js')).read_text('utf-8-sig')+'\n</script>'
  shell=shell.replace('<!--MODULES-->','\n'.join(map(module,names)))
  pg.route('**/shell.html',lambda r:r.fulfill(body=shell,content_type='text/html; charset=utf-8'))
  pg.goto((P/'shell.html').as_uri())
 else:pg.goto((P.parent/'outputs/桃灯夜行.html').as_uri())
 pg.wait_for_function("typeof t!=='undefined'&&t>0")
 pg.evaluate('window.requestAnimationFrame=()=>{}')
 pg.wait_for_timeout(100)
 pg.evaluate("""()=>{begin(0);back();enabled=false;fog=0;render();
 window.ok=(b,m)=>{if(!b)throw Error(m)};
 window.click=(x,y)=>{
   render();const r=canvas.getBoundingClientRect();
   canvas.dispatchEvent(new PointerEvent('pointerdown',{clientX:r.x+x*r.width/1280,clientY:r.y+y*r.height/720,button:0}));
   render()
 };
 window.earn=(i,j=0)=>{
  const m={zone:0,idx:j,lv:1,x:900,y:G};
  Haul.toss(m,17,0,0,-1);s.haul.queue.at(-1).item=i;Haul.flush(s)
 };
 window.weak=()=>({q:1,make:0,level:1,slot:0,bonus:1,rank:0,mods:[]});
 window.high=()=>({q:4,make:1,level:55,slot:0,bonus:2,rank:0,mods:[3,7,12]});
 window.validNow=()=>{ok(Looter20.valid(s),'looter validation');ok(Haul.valid(s),'haul validation');ok(validHero(s),'full validation')};
 validNow();
 }""")

TEST="""()=>{
 let l=s.looter20,h=s.haul;
 ok(menu==='haul','comma');s.ore=200;s.gold=10000;
 for(let j=0;j<5;j++)click(297,542);
 ok(l.petRank===5&&s.gold===6840&&s.ore===171,'training costs');
 ok(Looter20.radius(l)===164&&Looter20.speed(l,s)===450+4*s.arts.bond,'trained pickup pace');
 click(216,436);ok(l.priority===0,'priority');
 click(272,390);ok(!h.pet,'pet off');
 click(272,390);ok(h.pet,'pet on');
 click(1040,253);ok(h.auto===2,'max tier');
 click(618,304);ok(l.slots===1,'slot');
 click(740,354);ok(l.aff===2,'affix');
 click(1027,353);ok(l.aff===10,'crit');
 click(699,449);ok(l.margin===1,'margin');
 s.gear.slots[0]=high();
 ok(Looter20.reason(s,weak())==='部位保护','slot protection');
 click(618,304);ok(Looter20.reason(s,weak())==='词条保护','any');
 click(545,395);ok(l.all&&Looter20.reason(s,weak())==='','all');
 click(545,395);click(740,354);click(1027,353);
 ok(!l.aff&&!l.all,'affix reset');
 for(const k of [{lock:true},{outfit20:1},{make:3,sig:0},{q:3},{sigil20:{r:1}},{set:0},{mods:[2]},{rank:1}]){
  ok(Looter20.reason(s,{...weak(),...k})==='珍品保护','precious '+JSON.stringify(k))
 }
 ok(Looter20.reason(s,high())==='珍品保护','high');
 const q={...weak(),level:54};
 s.gear.slots[0]={...weak(),level:55};
 ok(Looter20.reason(s,q)==='评分保护','margin score');
 click(632,447);
 ok(!Looter20.reason(s,q)&&Looter20.reason(s,{...q,level:60}),'compare '+JSON.stringify([l, h.auto, Gear.score(s,q),Gear.score(s,s.gear.slots[0]),Looter20.reason(s,q)]));
 ok(Looter20.reason(s,s.gear.slots[0])&&Looter20.reason(s,{...q,level:55}),'strict');
 click(1021,447);ok(!Looter20.reason(s,{...q,level:55}),'same');
 click(1021,447);
 for(let n=0;n<26;n++)earn(weak());
 ok(h.melt===26&&l.undo.length===24,'24 most recent');
 click(823,158);click(587,274);ok(l.rescued===1&&l.undo.length===23&&s.gear.bag[0].lock,'undo');
 ok(s.ore===196,'ore returned');
 click(378,156);ok(menu==='haul','token');
 click(455,156);click(520,582);ok(menu==='haul','record');
 back();enter(0,0);s.haul.pet=false;let m=sc.mobs[0];m.x=960;m.y=G;
 hit(m,1e8,'',1);for(let i=0;i<410;i++){Haul.hunt(.01);Haul.tick(.01)}
 ok(sc.drops.length>0,'pet disabled');
 h.pet=true;
 const qty=h.picked;
 for(let j=0;j<265;j++){Haul.hunt(.01);Haul.tick(.01)}
 ok(!sc.drops.length&&qty<h.picked,'pet pickup');
 h.auto=-1;
 let f=weak(),c=high();
 while(s.gear.bag.length<80)s.gear.bag.push(high());
 const orig=JSON.stringify(s.gear.bag),o=s.ore;
 earn(c);earn(f);
 ok(JSON.stringify(s.gear.bag)===orig&&o===s.ore&&l.hold[0]===c&&l.hold[1]===f,'preserve overflows');
 const x={...high(),lock:true};
 Gear.take(s,x);ok(l.hold.at(-1)===x&&s.ore===o,'non-loot overflow');
 for(let j=0;j<95;j++)Looter20.deposit(s,high());
 validNow();save();const fresh=JSON.parse(JSON.stringify(s));
 loadSlot(slot,fresh);if(menu)back();
 validNow();ok(s.looter20.hold.length===98&&s.haul.pet&&s.looter20.petRank===5,'load');
 openPanel('haul');click(664,158);click(587,274);ok(s.looter20.hold.length===98,'full reject');
 s.gear.bag.splice(-4);click(587,274);click(901,587);
 ok(s.looter20.hold.length===94&&s.gear.bag.length===80,'single + batch');
 validNow();
 const clone=()=>JSON.parse(JSON.stringify(s));
 for(const key of ['priority','margin','petRank','slots','aff']){const bad=clone();bad.looter20[key]=200;ok(!Looter20.valid(bad),'reject malformed '+key)}
 const bad=clone();bad.looter20.hold[0].mods=[0,0,0];ok(!Looter20.valid(bad),'reject bad affixes');
 const heavy=clone();heavy.looter20.hold=Array.from({length:5000},high);
 ok(Looter20.valid(heavy)&&Looter20.danger(heavy),'5000 item threshold');
 return [s.haul.picked,s.looter20.rescued,s.looter20.hold.length,JSON.stringify(heavy).length]
}"""

if __name__=='__main__':
 ap=argparse.ArgumentParser();ap.add_argument('--preview',action='store_true');ap.add_argument('--photo',action='store_true');opt=ap.parse_args()
 with sync_playwright() as pw:
  b=pw.chromium.launch(channel='msedge',headless=True)
  pg=b.new_page(offline=True,viewport={'width':1280,'height':720})
  err=[]
  pg.on('pageerror',lambda e:err.append(str(e)))
  try:
   start(pg,opt.preview)
   pg.keyboard.press(',')
   print('PASS trained, protected, undo, escrow, save/reload, invalid and 5000-piece test',pg.evaluate(TEST))
   if opt.photo:
    pg.evaluate("""()=>{back();openPanel('haul');const l=s.looter20;
     l.slots=1;l.aff=9;l.margin=1;l.petRank=3;l.priority=1;s.haul.auto=2;
     t=4;fog=0;live=4;mouse.x=-1;notices=[];render();return true}""")
    pg.locator('canvas').first.screenshot(path=str(P/'looter20.jpg'),type='jpeg',quality=97)
   assert not err,err
  finally:
   if err:print(err[:4])
   b.close()

