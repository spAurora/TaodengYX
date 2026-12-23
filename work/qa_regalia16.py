"""Offline regression for the set collection.

Run python work/qa_regalia16.py after building. --bundled requires the integrated
bundle. Without it, an older build may host the new modules in a disposable page.
The test never rewrites the game, user saves, or any image.
"""
from pathlib import Path
import sys

from playwright.sync_api import sync_playwright

WORK = Path(__file__).resolve().parent
GAME = (WORK.parent / "outputs" / "桃灯夜行.html").as_uri()


def run(page):
    js = page.evaluate
    page.goto(GAME)

    def boot():
        page.wait_for_function("!document.querySelector('#splash') && slotData.length===4")
        integrated = js("typeof Regalia==='object' && shortcut.Minus==='regalia'")
        if not integrated:
            assert "--bundled" not in sys.argv, "Regalia is not integrated in the bundle"
            for name in ["gear", "regalia"]:
                page.add_script_tag(content=(WORK / (name + ".js")).read_text(encoding="utf-8-sig"))
            if js("typeof Fells==='undefined'"):
                page.add_script_tag(content=(WORK / "fells.js").read_text(encoding="utf-8-sig"))
        js("""()=>{
          enabled=false;
          window.checkSet=(ok,msg)=>{if(!ok)throw Error(msg+' '+JSON.stringify(s?.regalia))};
          window.hitSet=(x,y)=>{
           clicks=[];if(menu==='regalia')Regalia.panel();else menus();
           const b=clicks.find(a=>x>=a.x&&y>=a.y&&x<a.x+a.w&&y<a.y+a.h);
           checkSet(b,'button missing at '+x+','+y);
           canvas.dispatchEvent(new PointerEvent('pointerdown',{clientX:x,clientY:y,button:0}));
           checkSet(validHero(JSON.parse(JSON.stringify(s))),'save after click')
          };
          window.expectSet=(atk,hp,def,crit)=>{
           const equal=(x,y)=>Math.abs(x-y)<.00001,summary=Regalia.bonus(s);
           const b=Gear.stats(s),vanilla={...s};delete vanilla.regalia;
           const ordinary=Gear.stats(vanilla),attrs={atk,hp,def,crit};
           for(const key of Object.keys(attrs)){
            const sum=[0,1,2,3].reduce((n,i)=>n+Regalia.bonus(s,i)[key],0);
            checkSet(equal(attrs[key],summary[key])&&equal(sum,summary[key]),key+' slot stats');
            checkSet(equal(b[key]-ordinary[key],attrs[key]),key+' gear stats')
           }
          }
        }""")
        return integrated

    integrated = boot()
    print("Mode:", "bundled" if integrated else "in-memory gear/regalia modules on earlier bundle", flush=True)
    js("""()=>{
      begin(0);back();checkSet(!s.regalia&&validHero(s),'legacy');
      for(const [z,n] of [[0,0],[0,-1],[0,.3],[1,3],[-1,9],[12,1],[0,Infinity]]){
        checkSet(!Regalia.grant(s,z,n)&&!s.regalia,'bad grant')
      }
      checkSet(Regalia.grant(s,0,6)===6,'first reward');
      openPanel('bag');hitSet(355,539);checkSet(menu==='regalia','bag link');
      hitSet(530,320);hitSet(530,385);expectSet(5,20,0,0);
      hitSet(530,450);expectSet(5,20,1,0);
      Regalia.grant(s,0,3);hitSet(530,515);expectSet(5,70,1,.01);
      Regalia.grant(s,0,5);hitSet(530,320);expectSet(7,70,1,.01);
      hitSet(530,385);expectSet(10,90,1,.01);
      Regalia.grant(s,0,29);
      for(let i=0;i<4;i++)while(s.regalia.rank[i]<3)hitSet(533,320+65*i);
      expectSet(15,210,3,.03);hitSet(530,320);
      checkSet(s.temper.dust===5&&s.regalia.trades[0]===1,'surplus trade');
      s.clear=4;Regalia.grant(s,1,4);hitSet(279,163);hitSet(530,320);hitSet(530,385);
      expectSet(15,210,3,.03);hitSet(233,588);expectSet(11,50,3,.03);
      hitSet(654,323);expectSet(9,20,3,.03);hitSet(654,323);expectSet(11,50,3,.03);
      s.gear.slots[0].rank=7;s.temper.slots[2].g=[1,6];s.temper.stock[0]--;s.temper.stock[5]--;
      const snap=JSON.stringify([s.regalia,s.temper]);
      for(let i=0;i<4;i++)Gear.take(s,{slot:i,level:20,q:4,bonus:i,rank:0});
      checkSet(Gear.auto(s)===4&&Gear.rank(s)===7,'auto gear');
      checkSet(snap===JSON.stringify([s.regalia,s.temper]),'transfer');
      expectSet(11,50,3,.03);back();save()
    }""")
    before = js("JSON.stringify([s.regalia,s.temper,s.gear])")
    page.reload()
    boot()
    page.keyboard.press("Enter")
    assert before == js("JSON.stringify([s.regalia,s.temper,s.gear])")
    print("PASS unlock, level scaling, four-piece and 2+2, removal, trade, gear inheritance and reload", flush=True)
    js("""()=>{
      openPanel('shop');hitSet(356,539);checkSet(menu==='regalia','shop link');
      const a=s.regalia; s.clear=48;
      const results=new Set();
      for(let z=0;z<12;z++){
        hitSet(199+80*z,166);
        const needed=40+3*a.trades[z]-a.earned[z];
        if(needed>0)checkSet(Regalia.grant(s,z,needed)===needed,'supply');
        for(let i=0;i<4;i++){
          const start=a.rank[z*4+i];
          for(let level=start;level<3;level++)hitSet(532,323+65*i)
        }
        if(a.wear.some(k=>k!==z))hitSet(251,589);
        checkSet(a.wear.every(k=>k===z),'full set');
        const b=Regalia.bonus(s);results.add(JSON.stringify(b));
        checkSet(b.atk<=24&&b.hp<=240&&b.def<=15&&b.crit<=.15,'stats cap');
        expectSet(b.atk,b.hp,b.def,b.crit)
      }
      checkSet(a.rank.every(r=>r===3)&&results.size===12,'all 48 pieces');
      const changes=[m=>m.rank[0]=4,m=>m.rank[0]=-1,m=>m.rank.length=47,m=>m.wear[1]=12,
        m=>m.trades[0]++,m=>m.trades[0]=-.5,m=>m.earned[2]=39,m=>m.rank[44]=0,
        m=>m.earned[0]=1e12,m=>m.rank[1]=null,m=>m.earned[5]=Infinity];
      for(const alter of changes){
        const d=structuredClone(s);alter(d.regalia);
        checkSet(!Regalia.valid(d)&&!Gear.valid(d)&&!validHero(d),'invalid load accepted')
      }
      const old=structuredClone(s);old.clear=0;checkSet(!validHero(old),'locked region');
      delete old.regalia;checkSet(validHero(old),'legacy import');
      back()
    }""")
    print("PASS 12 distinct sets, 48 maxed pieces, inconsistent materials, locked gear, legacy import", flush=True)
    # Place a keeper at its last hit so this regression can cover reward routing
    # independently of platform physics and the combat simulation.
    js("""()=>{
      const stage=sc,history=s.fells;
      try{
        const row={flags:7,tally:[4,4,4],wins:0},f={key:0};
        s.fells={book:{0:row},last:null,stone:null};
        sc={zone:0,room:0,fells:f};
        const start=s.regalia.earned[0];
        for(let i=0;i<2;i++){
          const m={keeper:true,ridge:2};f.keeper=m;row.tally.fill(4);
          Fells.kill(m);Fells.kill(m);
          checkSet(s.regalia.earned[0]-start===(i===0?6:9),'keeper stale event or payout')
        }
        for(const room of [3,14]){sc.room=room;Fells.kill({boss:true})}
        checkSet(s.regalia.earned[0]-start===11,'main and raid payouts')
      }finally{sc=stage;s.fells=history}
    }""")
    print("PASS keeper first clear, repeat clear, duplicate keeper callback, story and stage bosses")
    if integrated:
        page.keyboard.press("-")
        assert js("menu==='regalia'")
        js("hitSet(202,166);hitSet(1030,592)")
        assert js("menu==='fells'")
        print("PASS minus shortcut and hunting ground navigation")


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="msedge", headless=True)
        context = browser.new_context(viewport={"width": 1280, "height": 720}, offline=True)
        page = context.new_page()
        errors = []
        page.on("pageerror", lambda exc: errors.append(str(exc)))
        page.on("request", lambda req: errors.append(req.url) if req.url.startswith(("http:", "https:")) else None)
        run(page)
        assert not errors, errors
        browser.close()
