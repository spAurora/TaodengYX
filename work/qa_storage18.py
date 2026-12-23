"""Offline storage checks. Run --source, then run against the built HTML.
--photo saves the actual 1280×720 storage menu to work/storage18.jpg.
"""
from pathlib import Path
from argparse import ArgumentParser
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
GAME = HERE.parent / 'outputs' / '桃灯夜行.html'

def start(page, source, game):
    if source:
        page.goto((HERE / 'shell.html').as_uri())
        page.evaluate("""async()=>Promise.all(Array.from({length:10},async(_,i)=>{
            const a=new Image();a.src='art'+i+'.png';await a.decode();images[i]=a
        }))""")
        order = (HERE/'build.py').read_text('utf-8-sig').split("names='")[1].split("'")[0]
        for mod in order.split():
            page.add_script_tag(content=(HERE/f'{mod}.js').read_text('utf-8-sig'))
    else:
        page.goto(game.resolve().as_uri())
    page.wait_for_function("!document.querySelector('#splash') && slotData.length===4", polling=50)

HELPERS = r"""()=>{
 enabled=false;mouse.x=mouse.y=0;
 window.check=(x,why)=>{if(!x)throw Error(why)};
 window.boot=(j=0)=>{
  slot=j;begin(j);back();notices=[];fog=shake=hurtTint=0;
  t=live=3.7;
 };
 window.openSt=()=>{
  if(menu)back();
  window.dispatchEvent(new KeyboardEvent('keydown',{code:'Digit4',altKey:true,cancelable:true}));
  check(menu==='storage18','Alt+4');
 };
 window.control=(x,y)=>{
  menus();
  return clicks.find(a=>a.x<=x&&a.x+a.w>x&&a.y<=y&&a.y+a.h>y);
 };
 window.tap=(x,y)=>{
  check(control(x,y),'missing button '+x+','+y+' in '+menu);
  const r=canvas.getBoundingClientRect();
  canvas.dispatchEvent(new PointerEvent('pointerdown',{clientX:r.x+x*r.width/1280,clientY:r.y+y*r.height/720,button:0}));
  check(validHero(JSON.parse(JSON.stringify(s))),'save invalid at '+x+','+y);
 };
 window.item=(n,q=2)=>{
  const i=Gear.roll(1+5*Math.floor((n%48)/4),q);i.slot=n%4;return i
 };
 window.pack=(n,lock=false)=>Array.from({length:n},(_,j)=>Object.assign(item(j),{lock}));
 window.yes=()=>tap(771,408);
 window.quick=()=>{tap(550,581);yes()};
 window.putOne=()=>tap(242,580);
 window.checkNo=(fn,why)=>{
  const a=JSON.parse(JSON.stringify(s));fn(a.storage18,a);
  check(!Storage18.valid(a)&&!validHero(a),'accepted bad save: '+why);
 };
}"""

TEST = r"""()=>{
 boot();
 const legacy=JSON.stringify(s);
 check(Storage18.valid(s)&&!Storage18.bonus(s).hp&&legacy===JSON.stringify(s),'legacy mutated');
 openSt();menus();check(s.storage18===undefined&&!control(242,580),'empty state');
 s.side[0]=2;Armory.quest(s,0,0);const relic=s.gear.bag[0],copy=JSON.stringify(relic);
 check(relic?.lock&&relic?.make===3&&relic.mods.length===3,'relic fixture');
 check(!control(550,581),'batch accepts locked');
 putOne();check(s.storage18.items[0]===relic&&s.gear.bag.length===0,'identity');
 checkNo((w,a)=>a.gear.bag.push({...w.items[0]}),'duplicate among bag and vault');
 checkNo(w=>w.items[0].mods[0]=36,'affix');
 checkNo(w=>w.items[0].lock=2,'lock');
 checkNo(w=>w.items[0].rank=3,'slot enhancement');
 checkNo(w=>w.stage=5,'stage');
 checkNo(w=>w.prints[0]=6,'print grade');
 checkNo(w=>w.prints.fill(0),'missing print');
 checkNo(w=>w.prints.splice(0,1),'missing page');
 checkNo(w=>w.items.push(null),'bad slot');
 checkNo(w=>w.items=Array(49).fill(w.items[0]),'excess');
 checkNo((w,a)=>a.armory.prizes[0]=null,'not awarded');
 s.gear.bag=pack(80,true);const ore=s.ore;
 check(!control(242,580)&&!control(746,580)&&s.ore===ore,'full bag unsafe');
 s.gear.bag.pop();putOne();check(JSON.stringify(s.gear.bag[0])===copy&&s.ore===ore,'round trip');
 putOne();s.gear.bag=pack(80);s.gear.bag[1].lock=true;
 tap(550,581);tap(500,409);check(s.gear.bag.length===80,'bulk cancel');
 quick();
 const w=s.storage18;
 check(w.items.length===48&&s.gear.bag.length===33&&s.gear.bag[0].lock,'partial bulk deposit');
 check(!control(550,581),'full vault unsafe');
 check(!control(870,580),'overspend');
 s.gold=3300;tap(876,580);tap(500,410);check(s.gold===3300&&w.stage===0,'expansion cancel');
 for(let k=0;k<4;k++){
  tap(876,580);const ok=ask.fn;yes();ok();
  check(w.stage===k+1,'double charge');
 }
 check(w.stage===4&&s.gold===0&&!control(870,580),'expansion');
 const before=JSON.stringify(w.items);tap(743,579);yes();
 check(s.gear.bag.length===80&&w.items.length===1&&JSON.stringify(w.items[0])===copy,'batch retrieve');
 check(s.ore===ore,'overflow salvage');
 s.gear.bag=pack(48);
 const exact0={...st},base=Storage18.bonus(s);
 quick();
 const now=Storage18.bonus(s);
 check(now.hp===36&&now.def===6&&now.atk===6,'max reward');
 for(const k of ['atk','hp','def'])check(st[k]-exact0[k]===now[k]-base[k],'bonus not wired '+k);
 tap(744,580);yes();quick();
 check(JSON.stringify(now)===JSON.stringify(Storage18.bonus(s)),'repeat reward');
 s.gear.bag=pack(80);quick();s.gear.bag=pack(80);quick();s.gear.bag=pack(80);quick();
 check(w.items.length===240&&s.gear.bag.length===49,'capacity');
 checkNo(w=>w.items[2]={...w.items[w.items.length-1]},'duplicate in another validation batch');
 checkNo(w=>w.items[234].mods=[1,1],'late invalid affix');
 tap(350,154);tap(980,539);check(menu==='storage18','album navigation');
 tap(1050,151);
 for(let i=0;i<13;i++)tap(1085,206);
 check(!control(1085,206),'last page');
 save();
 return {capacity:w.items.length,bag:s.gear.bag.length,bonus:now,bytes:JSON.stringify(s).length,relic:copy}
}"""

RELOAD = r"""prior=>{
 check(slotData[0]?.storage18.items.length===240,'reload');
 loadSlot(0);
 check(s.storage18.items.some(i=>JSON.stringify(i)===prior.relic),'relic lost on reload');
 check(Storage18.bonus(s).atk===6,'reloaded bonus');
 boot(1);openSt();menus();
 check(!s.storage18&&Storage18.bonus(s).def===0,'storage shared with another role');
 s.gear.bag=[item(0,1),item(0,4),item(1,3),item(2,4),item(3,4)];
 s.gear.bag[4].lock=true;
 for(let i=0;i<4;i++)tap(784,154);
 quick();
 check(s.storage18.items.length===3&&s.storage18.prints[0]===5&&s.gear.bag.length===2,'missing print filter');
 tap(1050,152);tap(504,152);tap(630,151);tap(630,151);
 quick();
 check(s.gear.bag.length===1&&s.gear.bag[0].lock&&s.storage18.prints[0]===5,'part and grade filters');
 tap(1050,152);tap(195,251);tap(390,581);
 check(!s.gear.bag[0].lock,'unlock');
 putOne();tap(390,581);
 check(s.storage18.items[0].lock,'lock in vault');
 s.gear.bag=pack(8);quick();
 const b=Storage18.bonus(s);
 check(b.atk===1&&b.hp===6&&b.def===1,'first threshold');
 return {reload:true,separateRoles:true,filtered:true,first:b}
}"""

PHOTO = r"""()=>{
 boot(2);s.gold=1865;s.level=26;let z=345;
 Math.random=()=>((z=z*16807%2147483647)/2147483647);
 const sample=i=>{
  const x=Gear.roll(1+Math.floor(i/4)*5+i%3,[4,2,3,3,1,4,4,2,3,1,2][i%11]);
  x.slot=i%4;if(i%5===4)x.lock=true;return x
 };
 s.gear.bag=Array.from({length:17},(_,i)=>sample(i));
 s.side[0]=2;Armory.quest(s,0,0);
 s.storage18={items:[0,1,2,3,9,7,8,13,12,15,18,17,5].map(sample),stage:1,prints:Array(48).fill(0)};
 for(const i of s.storage18.items)s.storage18.prints[4*Math.floor((i.level-1)/5)+i.slot]=i.q+1;
 openSt();notices=[];mouse.x=mouse.y=0;render();check(validHero(s),'photo fixture')
}"""

def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('--source',action='store_true')
    parser.add_argument('--photo',action='store_true')
    parser.add_argument('game',type=Path,nargs='?',default=GAME)
    args = parser.parse_args()
    errors = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel='msedge',headless=True)
        page = browser.new_page(offline=True,viewport={'width':1280,'height':720})
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.add_init_script('window.requestAnimationFrame=()=>{}')
        start(page,args.source,args.game)
        page.evaluate(HELPERS)
        result = page.evaluate(TEST)
        page.goto('about:blank')
        start(page,args.source,args.game)
        page.evaluate(HELPERS)
        print('source' if args.source else 'bundled',result,page.evaluate(RELOAD,result))
        if args.photo:
            page.evaluate(PHOTO)
            page.screenshot(path=str(HERE/'storage18.jpg'),type='jpeg',quality=95)
        browser.close()
    if errors:
        raise SystemExit(str(errors[:4]))

if __name__=='__main__':
    main()

