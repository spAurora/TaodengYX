"""Check the school tab in the standalone game (offline Edge, no persistent profile).

python -X utf8 work/qa_folio18.py [game.html] [--image]
"""
import argparse
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent
GAME = ROOT.parent / 'outputs' / '桃灯夜行.html'

SETUP = r"""async()=>{
 await ready;enabled=false;screenShake=false;canvas.focus();
 if(typeof Spell.ready!=='function')throw Error('Use the current 1.8 build');
 const ok=(cond,label)=>{if(!cond)throw Error(label+' '+JSON.stringify([s?.job,s?.tier,s?.lineage?.path,s?.level,menu,Spell.bar()]))};
 const setup=(job,tier,path,level,rank=0)=>{
   slot=job;begin(job);back();s.clear=48;s.level=level;s.tier=tier;
   s.lineage={foes:tier?8:0,elite:tier?1:0,arts:tier?4:0,boss:path?2:0,drill:path?24:0,study:0,path,r:[0,0,0]};
   s.scroll18={r:Array(16).fill(0)};
   if(path)s.scroll18.r[job*4+(tier-1)*2+path-1]=rank;
   stats();enter(0,4);s.mp=st.mp;notices=[];fog=0;
   openPanel('folio');clicks=[];Folio.panel();
 };
 const panel=()=>{clicks=[];Folio.panel()};
 const hit=(x,y)=>{
   const b=clicks.slice().reverse().find(a=>a.x<=x&&x<a.x+a.w&&a.y<=y&&y<a.y+a.h);
   ok(b,'No button at '+[x,y]);clicks=[];b.fn()
 };
 const card=id=>hit(155+157*(id-25),258),equip=i=>hit(136+i*140,579);
 window.ft={ok,setup,panel,hit,card,equip}
}"""

CASES = r"""()=>{
 const {ok,setup,panel,hit,card,equip}=ft;
 let checks=0,locks=0,names=new Set(),pictures=new Set(),landed=[];
 const probe=document.createElement('canvas');probe.width=probe.height=84;
 const g=probe.getContext('2d');
 function preview(id){
   const a=Spell.list()[id],before=Spell.bar().join();
   card(id);panel();equip(0);panel();
   ok(Spell.bar().join()===before,'Locked card changed the loadout '+id);
   if(a)ok(!Spell.ready(id)&&Spell.need(id),'Missing lock reason '+id);
   locks++
 }
 // Start each encounter with a fresh character position, no pet shots
 // and no accumulated second-promotion charge. Trigger the HUD's own callback.
 function testCast(id){
   enter(0,0,0,1070);s.mp=st.mp;s.hp=st.hp;fog=0;sc.mobs.length=0;
   p.petCd=1000;
   const a=Spell.list()[id],slotNo=Spell.bar().indexOf(id);
   const mob=addMob(p.x+113,p.y,0,true,false,42);
   mob.hp=mob.max=1e6;mob.cd=1000;
   ok(slotNo>=0,'unassigned '+a.name);
   clicks=[];Folio.hud();hit(444+slotNo*49,660);
   const fx=sc.fx.find(e=>e.tech&&e.id===id&&e.name===a.name);
   ok(p.attack>0&&fx&&s.mp===st.mp-a.mp,'wrong cast or cost '+a.name);
   ok(Spell.cool(id)===0,'cooldown '+a.name);
   const frames=Math.ceil(90*a.span)+15;
   let first=0;
   for(let n=1;n<=frames;n++){
     t+=1/90;tick(1/90);
     if(n===13)render();
     if(!first&&mob.hp<mob.max)first=n;
     ok(!sc.fx.some(e=>e.fromSect)&&!sc.shots.some(b=>b.job===4),'another damage source')
   }
   ok(first&&p.chain>0&&mob.hp<mob.max,'no damage '+a.name);
   landed.push([s.job,s.tier,s.lineage.path,id,a.name,first,mob.max-mob.hp])
 }
 for(let j=0;j<4;j++){
   setup(j,0,0,1);
   ok(Spell.list().length===25,'base book');
   hit(463,67);panel();
   for(let id=25;id<=29;id++)preview(id);
   hit(761,427);ok(menu==='lineage','promotion link');
   for(let tier=1;tier<=2;tier++){
     setup(j,tier,0,12);hit(454,72);panel();
     ok(Spell.list().length===27&&Spell.ready(25),'first promotion');
     preview(26);preview(27);preview(28);preview(29);
     s.level=18;stats();ok(Spell.ready(26),'second move');
     for(let path=1;path<=2;path++){
       setup(j,tier,path,28);hit(471,71);panel();
       ok(Spell.list().length===30&&Spell.ready(27),'second promotion');
       preview(28);preview(29);
       s.level=32;stats();ok(Spell.ready(28),'fourth move');
       s.level=38;stats();panel();preview(29);
       hit(792,464);ok(menu==='scroll','scroll link');
       setup(j,tier,path,48,1);hit(460,71);panel();
       for(let id=25;id<=29;id++){
         const a=Spell.list()[id];
         ok(Spell.ready(id)&&a?.name&&a.school&&a.rune&&Spell.tip(a),'school move '+id);
         names.add(a.name);g.clearRect(0,0,84,84);Folio.icon(g,42,42,84,id);
         ok(g.getImageData(42,42,1,1).data[3]>0,'blank icon');
         pictures.add(probe.toDataURL());
         card(id);panel();equip(id-25);panel();
         ok(Spell.bar()[id-25]===id,'equip '+a.name);checks++
       }
       hit(261,66);panel();hit(127,182);panel();equip(5);panel();
       ok(Spell.bar()[5]===1&&Spell.bar()[4]===29,'mix school and base');
       hit(460,71);panel();card(29);panel();equip(2);panel();
       ok(Spell.bar()[2]===29&&Spell.bar()[4]===27,'swap');
       hit(965,67);panel();ok(Spell.page()===1&&!Spell.bar().includes(29),'page isolation');
       card(29);panel();equip(7);panel();ok(Spell.bar()[7]===29,'multiple pages');
       hit(819,69);panel();ok(Spell.page()===0&&Spell.bar()[2]===29,'back to first page');
       hit(1098,655);ok(!menu,'close');
       save();const d=JSON.parse(localStorage.getItem(saveKey(slot)));
       ok(validHero(d),'save invalid');loadSlot(slot,d);
       ok(Spell.bar()[2]===29&&Spell.ready(29),'reload lost school');
       mouse={x:540,y:660};clicks=[];Folio.hud();mouse={x:-1,y:-1};
       for(let id=25;id<=29;id++)testCast(id);
       Folio.school(29);ok(menu==='folio','deep link');panel();
       hit(1000,464);ok(menu==='scroll','details to scroll')
     }
   }
 }
 return {equipped:checks,locked:locks,distinctMoves:names.size,distinctIcons:pictures.size,landed}
}"""

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("game", type=Path, nargs="?", default=GAME)
    parser.add_argument("--image", action="store_true", help="refresh folio18.jpg")
    parser.add_argument("--verbose", action="store_true", help="print each isolated skill test")
    args = parser.parse_args()
    errors = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="msedge", headless=True)
        p = browser.new_page(viewport={"width":1280, "height":720}, offline=True)
        p.add_init_script('window.requestAnimationFrame=()=>{}')
        p.on('pageerror', lambda e:errors.append(str(e)))
        p.goto(args.game.resolve().as_uri())
        p.evaluate(SETUP)
        report = p.evaluate(CASES)
        traces = report.pop('landed')
        if args.verbose:
            for row in traces:
                print(*row)
        report['landed']=len(traces)
        print(report)
        if report!=dict(equipped=80,locked=100,distinctMoves=64,distinctIcons=64,landed=80):
            raise AssertionError('incomplete skill coverage')
        p.evaluate("""()=>{ft.setup(0,2,1,48,1);back();render()}""")
        p.keyboard.press('Quote')
        def click(x,y):
            p.evaluate("render()")
            p.mouse.click(x,y)
        click(460,70)
        for i in range(5):
            click(157+157*i,260)
            click(132+140*i,580)
        p.evaluate("""()=>{ft.ok(Spell.bar().slice(0,5).join()==='25,26,27,28,29','pointer equip')}""")
        p.mouse.move(20,5)
        p.evaluate("render()")
        if args.image:
            p.screenshot(path=str(ROOT/'folio18.jpg'), type='jpeg', quality=96)
        click(1077,650)
        p.evaluate("""()=>{ft.ok(!menu,'close');render()}""")
        click(591,658)
        p.evaluate("""()=>{ft.ok(p.attack>0&&p.pending===28,'HUD cast');render()}""")
        if errors:
            raise RuntimeError(errors)
        print("Keyboard, pointer assignment and HUD cast passed")
        browser.close()


if __name__ == '__main__':
    main()
