"""Run python -X utf8 work/qa_sigil20.py [--bundled] [--photo].
Fresh offline Edge profile. Does not read or change player data. --photo regenerates sigil20.jpg.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
import base64, sys
P=Path(__file__).resolve().parent
BUNDLED='--bundled' in sys.argv
SETUP=r"""bundled=>{
 enabled=false;window.isPack=bundled;
 const check=window.check=(a,b)=>{if(!a)throw Error(b+' '+menu)};
 window.ink=(k=0,r=1)=>({k,r,from:1,level:15,q:4,src:0});
 window.show=()=>{notices=[];mouse={x:0,y:0};fog=0;render();if(!isPack&&menu==='sigil20'){clicks=[];Sigil20.panel()}};
 window.tap=(x,y)=>{
  show();const target=[...clicks].reverse().find(b=>x>=b.x&&x<b.x+b.w&&y>=b.y&&y<b.y+b.h);
  check(target,'miss button '+x+','+y);target.fn()
 };
 window.pick=i=>Sigil20.select(i);
 window.apply=(which=0)=>{
  tap(735,387+86*which);check(menu==='confirm','confirmation expected');
  primary();check(menu==='sigil20'&&Sigil20.valid(s)&&validHero(s),'invalid hero after action')
 };
 window.encode=()=>JSON.stringify([s.gold,s.ore,s.forage,s.sigil20,s.gear]);
 window.funds=()=>{s.gold=3000;s.ore=99;const q=Forage.init(s);q.stock.fill(50);q.found.fill(50)};
 if(!s){begin(0);back()}
 check(validHero(s),'new save')
}"""
OPS=r"""()=>{
 const me=s.gear.slots[0];
 delete me.sigil20;
 pick(me);
 funds();const b=encode();
 tap(740,389);closeMenu();
 check(b===encode(),'cancelled but paid');
 apply();
 check(s.gold===2940&&s.ore===97&&s.forage.stock[0]===49&&me.sigil20.k===0,'new inscription');
 for(let r=1;r<=4;r++)apply();
 check(me.sigil20.r===5&&s.forage.stock[12]===48&&s.forage.stock[13]===46,'costs');
 const high=encode();show();check(!clicks.some(v=>v.x===698&&v.y===367),'rank 6 available');
 check(high===encode(),'render altered inventory');
 me.lock=true;show();check(!clicks.some(v=>v.x===698&&v.y===453),'locked extraction');
 me.lock=false;apply(1);
 check(!me.sigil20&&s.sigil20.box[0]?.r===5,'extraction');
 const empty=Gear.roll(12,3);empty.slot=0;delete empty.sigil20;Gear.take(s,empty);pick(empty);
 apply(1);check(empty.sigil20.r===5&&!s.sigil20.box[0],'transfer');
 pick(me);tap(906,322);apply();apply(1);
 check(s.sigil20.box[1].k===1,'new mark');
 pick(empty);tap(907,315);apply(2);
 check(empty.sigil20.k===1&&s.sigil20.box[0].r===5&&!s.sigil20.box[1],'swap');
 empty.sigil20=ink(0,2);pick(empty);show();
 check(!clicks.some(v=>v.x===698&&v.y===453),'overwrite duplicate archive');
 apply(2);check(empty.sigil20.r===5&&s.sigil20.box[0].r===2,'same name exchange');
 pick(me);tap(738,385);s.gold=0;const poor=encode();primary();check(encode()===poor,'stale confirm');
 funds();pick(me);tap(738,385);me.lock=true;const changed=encode();primary();check(encode()===changed,'lock changed');
 save();loadSlot(slot,JSON.parse(localStorage.getItem(saveKey(slot))));
 check(s.sigil20.box[0].r===2&&s.gear.bag[0].sigil20.r===5&&validHero(s),'round trip');
 const invalid=[{...ink(),k:4},{...ink(),level:0},{...ink(),q:5},{...ink(),from:3},{...ink(),r:'1'},null,{...ink(),r:6}];
 for(const mark of invalid){
  const bad=JSON.parse(JSON.stringify(s));bad.gear.bag[0].sigil20=mark;
  check(!Sigil20.valid(bad)&&(!isPack||!validHero(bad)),'bad mark '+JSON.stringify(mark))
 }
 const broken=JSON.parse(JSON.stringify(s));broken.sigil20.box.push(ink());check(!Sigil20.valid(broken),'box limit');
 broken.sigil20.box.pop();broken.sigil20.box[0].k=3;check(!Sigil20.valid(broken),'wrong save slot');
 return 'inscribe, 4 upgrades, protected extraction, transfer, exchange, lock, cancel, stale confirmation, validation, reload passed'
}"""
FIGHT=r"""()=>{
 back();enter(0,0);const a=s.gear.slots;
 const equip=(j,k,r=3)=>{for(const v of a)delete v.sigil20;a[j].sigil20=ink(k,r);p.sigilCd={}};
 const m=sc.mobs[0],calc=(dot=false)=>Sigil20.before(m,100,'none',1,dot),post=(crit=true)=>Sigil20.after(m,100,crit,false,false);
 const eq=(a,b,tag)=>check(Math.abs(a-b)<1e-5,tag+' '+a+' / '+b);
 m.hp=m.max=1000;m.burn=1;
 equip(0,0);eq(calc(),122,'burn');eq(calc(true),100,'dot');
 equip(0,1);for(let k=0;k<4;k++){eq(calc(),k===3?160:100,'fourth');post()}eq(m.fracture,3,'armor');
 equip(0,2);m.stun=2;eq(calc(),115,'control');
 equip(0,3);m.elite=true;eq(calc(),109,'elite');
 equip(1,0);s.hp=.1*st.hp;post();post();eq(s.hp,.19*st.hp,'low');
 equip(1,1);post();eq(p.guard18,s.play+1.8,'guard');
 equip(1,2);p.potCd=4;m.hp=0;post();eq(p.potCd,3,'pot');
 equip(1,3);m.hp=1000;m.x=p.x;m.y=p.y;m.stun=0;post();eq(m.stun,1.2,'stun');
 equip(2,0);p.air=true;eq(calc(),115,'air');
 equip(2,1);p.dashCd=1;eq(calc(),125,'dash');
 equip(2,2);post();post();eq(p.dashCd,.55,'return');
 equip(2,3);p.chainTm=1.65;post();eq(p.chainTm,2.05,'combo');
 equip(3,0);s.mp=0;post();post();eq(s.mp,5,'mp');
 equip(3,1);for(let i=0;i<6;i++)post();eq(s.mp,8,'flow');
 equip(3,2);m.hp=295;eq(calc(),120,'finisher');
 equip(3,3);m.hp=0;post();post();eq(s.hp,.22*st.hp,'kill');
 if(isPack){
   m.hp=1000;m.stun=0;m.fracture=0;s.mp=0;p.pearl20=0;
   const rng=Math.random;Math.random=()=>.5;st.crit=0;
   equip(0,3);hit(m,100,'none',1);eq(m.hp,891,'actual hit');
   equip(3,1);for(let v=0;v<6;v++)hit(m,1,'none',1);eq(s.mp,3,'actual mana');
   Math.random=rng;
   s.side[0]=2;Armory.quest(s,0,0);check(s.gear.bag[0].sigil20?.from===3&&s.gear.bag[0].sigil20?.src===1,'missing quest seal');
   check(Array.from({length:50},()=>Gear.roll(8,4)).some(i=>i.sigil20),'missing random seal')
 }
 return '16 effects passed'+(isPack?' including actual combat and gear drops':'')
}"""
SHOT=r"""()=>{
 back();begin(0);back();s.level=38;s.clear=40;funds();stats();enter(2,4);s.ore=83;s.gold=3810;
 const g=s.gear;
 for(let j=0;j<4;j++){
  const v=Gear.roll(35,4);v.slot=j;v.sigil20={...ink(j,[3,2,2,3][j]),level:v.level};g.slots[j]=v;
  const w=Gear.roll(35-j*4,4-(j%2));w.slot=0;w.sigil20={...ink(3-j,j+1),level:w.level};g.bag.push(w)
 }
 s.sigil20={box:Array(16).fill(null)};s.sigil20.box[2]=ink(2,2);s.sigil20.box[3]=ink(3,1);
 pick(g.slots[0]);tap(947,399);show();
 check(validHero(s)&&Sigil20.valid(s),'photo invalid');
 return canvas.toDataURL('image/jpeg',.95).split(',')[1]
}"""
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='msedge',headless=True)
 pg=b.new_page(offline=True,viewport={'width':1280,'height':720})
 err=[]
 pg.on('pageerror',lambda e:err.append(str(e)))
 pg.goto((P.parent/'outputs/桃灯夜行.html').as_uri())
 pg.wait_for_function("typeof t!=='undefined'&&t>0")
 ev=pg.evaluate
 ev("window.requestAnimationFrame=()=>{}");pg.wait_for_timeout(120)
 if not BUNDLED:pg.add_script_tag(content=(P/'sigil20.js').read_text('utf-8'))
 ev(SETUP,BUNDLED)
 if BUNDLED:
  pg.keyboard.press('F3');assert ev("menu==='sigil20'"),ev('menu')
  pg.keyboard.press('Escape')
 print(ev(OPS));print(ev(FIGHT))
 if '--photo' in sys.argv:(P/'sigil20.jpg').write_bytes(base64.b64decode(ev(SHOT)))
 assert not err,err
 b.close()
