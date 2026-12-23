"""Offline, isolated checks for the material guide. Use --bundled to test the release."""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
GAME = HERE.parent/'outputs'/'桃灯夜行.html'
MODULE = (HERE/'forage.js').read_text(encoding='utf-8-sig')
BUNDLED = '--bundled' in sys.argv

SIM = """()=>{
 const f=Forage,check=(v,label)=>{if(!v)throw Error(label)},calls=[];
 window.Scroll18={rare(m,z){calls.push(z)}};
 const m={zone:0,idx:1},e={...m,elite:true},b={...e,boss:true},normal={room:0},hidden={room:12},night={room:14,raid:{night:true}};
 const d={};check(f.valid(d)&&!d.forage&&f.amount(d,0)===0,'legacy');
 f.kill(d,{...b,summon:true},night);check(!d.forage,'summon created state');
 const q=f.init(d);check(f.valid(d),'new state');
 for(const bad of [null,{},[],{...q,target:16},{...q,goal:1},{...q,stock:Array(16).fill(1)},{...q,page:[88,0,0]},
  {...q,page:[0,12,0]},{...q,page:[0,0,3]},{...q,miss:Array(16).fill(1)},{...q,found:Array(16)},
  {...q,stock:Array(16).fill(-1)},{...q,found:Array(16).fill(.5)}])check(!f.valid({forage:bad}),'invalid save');
 Math.random=()=>.999999;
 for(let j=1;j<=88;j++){
  f.kill(d,m,normal);
  check(q.stock[0]===Math.floor(j/12)&&q.stock[14]===(j===88?1:0),'normal pity');
 }
 for(let j=1;j<=12;j++){
  f.kill(d,e,hidden);
  check(q.stock[12]===Math.floor(j/4)&&q.stock[14]===1+(j===12?1:0)&&q.stock[15]===Math.floor(j/8),'elite pity')
 }
 for(let j=1;j<=3;j++){
  f.kill(d,b,normal);check(q.stock[13]===j&&q.stock[14]===2+(j===3?1:0)&&q.stock[12]===3,'boss pity')
 }
 check(calls.length===10,'effects count');
 Math.random=()=>0;
 for(const room of [7,8,9,14])f.kill(d,e,{room,raid:{night:false}});
 f.kill(d,b,hidden);check(q.stock[15]===1,'night patrol or hidden boss');
 f.kill(d,b,night);check(q.stock[15]===2&&q.miss[15]===0&&calls.slice(-3).join()==='13,14,15','night boss');
 f.kill(d,e,night);check(q.stock[15]===3&&calls.slice(-3).join()==='12,14,15','night elite');
 check(!f.track(d,16,2)&&!f.track(d,0,-1)&&f.track(d,15,2)&&f.valid(d),'track');
 check(!f.spend(d,15,4)&&!f.spend(d,15,-1)&&!f.spend(d,15,.5)&&f.spend(d,15,2)&&q.stock[15]===1&&q.found[15]===3,'spend');
 check(f.valid(JSON.parse(JSON.stringify(d))),'save');
 calls.length=0;
 let seed=427;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const results=[];
 for(const [mob,scene] of [[m,normal],[e,hidden],[e,night],[b,night]]){
  const h={},a=f.init(h),n=100000;
  for(let i=0;i<n;i++)f.kill(h,{...mob,idx:i%3},scene);
  check(f.valid(h),'sample invalid');
  const row=[0,12,13,14,15].map(k=>a.found[k]/n);
  results.push(row);
  const prob=(p,c)=>p/(1-(1-p)**c),near=(v,p)=>Math.abs(v-p)<.006;
  const expected=mob.boss?[1,0,1,prob(.5,3),1]:mob.elite?[prob(.5,12),prob(.5,4),0,prob(1/7,12),prob(scene===night?1/3:1/6,8)]:[prob(7/36,12),0,0,prob(1/55,88),0];
  check(row.every((v,k)=>near(v,expected[k])),'sampling '+JSON.stringify([expected,row]));
 }
 return results
}"""

with sync_playwright() as driver:
    browser=driver.chromium.launch(channel='msedge',headless=True)
    sample=browser.new_page(offline=True)
    sample.add_script_tag(content=MODULE)
    print('Simulated N=100000 per row. Values are region/elite/boss/page/night',sample.evaluate(SIM))
    sample.close()
    page=browser.new_page(viewport={'width':1280,'height':720},offline=True)
    page.add_init_script("window.requestAnimationFrame=()=>0")
    page.goto(GAME.as_uri())
    page.wait_for_function("!document.querySelector('#splash') && slotData.length===4",polling=100)
    if not BUNDLED:
        page.add_script_tag(content=MODULE)
    ev=page.evaluate
    ev("""()=>{
     enabled=false;begin(0);back();fog=0;notices=[];
     window.paintGuide=()=>{clicks=[];world();shade();Forage.panel()};
     window.tapGuide=(x,y)=>{const b=clicks.find(b=>x>=b.x&&x<b.x+b.w&&y>=b.y&&y<b.y+b.h);if(!b)throw Error('no hit');b.fn()};
     const q=Forage.init(s);q.stock=[16,9,21,2,4,6,12,5,3,6,8,10,13,4,4,2];q.found=q.stock.map(n=>n+1);q.page=[56,4,2];
     if(!Forage.valid(s))throw Error('guide sample')
    }""")
    if BUNDLED:
        page.keyboard.press('Alt+Digit1')
        assert ev("menu==='forage'")
        ev("window.paintGuide=()=>render()")
    else:
        ev("menu='forage'")
    ev("""()=>{
     for(let i=0;i<16;i++){
      paintGuide();tapGuide(168+i%2*242,177+(i>>1)*58);paintGuide();
      tapGuide(911,536);paintGuide();tapGuide(883,596);
      if(s.forage.target!==i||!Forage.valid(s))throw Error('track '+i);
      menu='';Forage.hud();menu='forage';paintGuide();tapGuide(883,596);
      if(s.forage.target!==-1)throw Error('untrack')
     }
     Forage.track(s,14,6);paintGuide()
    }""")
    page.screenshot(path=str(HERE/'forage18.jpg'),type='jpeg',quality=95)
    assert ev("Forage.valid(s)&&validHero(JSON.parse(JSON.stringify(s)))")
    if BUNDLED:
        ev("""()=>{
         back();enter(0,0);const q=s.forage,orig=Math.random;
         const m=addMob(820,G,0,true),old=q.stock.slice();
         q.miss[12]=3;q.page[1]=11;loot(m);
         if(q.stock[12]!==old[12]+1||q.stock[14]!==old[14]+1||sc.motes.map(a=>a.z).join()!=='12,14')throw Error('battle hook');
         render();save();if(!validHero(JSON.parse(JSON.stringify(s))))throw Error('battle save')
        }""")
    print('PASS: preview, spending, old saves, 16 panels, HUD, tracking, effects, guarantee, restricted drop routes.')
    browser.close()
