"""Run python work/qa_farm15.py after the build. Requires Playwright and Edge.

Only the bundled game runs. The browser profile and all saves are ephemeral.
Use fixed high and low random rolls to isolate guarantees from random drops.
"""
from pathlib import Path

from playwright.sync_api import sync_playwright


GAME = (Path(__file__).resolve().parents[1] / "outputs" / "桃灯夜行.html").as_uri()


def regression(page):
    run, press = page.evaluate, page.keyboard.press

    def ready():
        page.wait_for_function(
            "!document.querySelector('#splash') && slotData.length===4",
            polling=20, timeout=20000,
        )
        run("""()=>{
          enabled=false;
          window.ensure=(ok,msg)=>{if(!ok) throw Error(msg+' '+JSON.stringify([
            menu,sc?.zone,sc?.room,s?.hunt?.won,s?.hunt?.pity,s?.haul?.queue.length
          ]))};
          window.verify=()=>ensure(validHero(JSON.parse(JSON.stringify(s))),'invalid save');
          window.strike=(m,roll=.99999)=>{
            const rng=Math.random;
            try{Math.random=()=>roll;hit(m,1e8,'none',1)}finally{Math.random=rng}
          };
        }""")

    def click(x, y):
        xy = run("""([x,y])=>{
            render();const b=clicks.find(v=>v.x===x&&v.y===y);
            ensure(b,'missing button '+[x,y]);return [x+b.w/2,y+b.h/2]
        }""", [x, y])
        page.mouse.click(*xy)

    def reload():
        run("save();verify()")
        assert run("validHero(JSON.parse(localStorage.getItem(saveKey(slot))))")
        page.reload()
        ready()
        press("Enter")
        assert run("screen==='game' && !menu")
        run("verify()")

    page.goto(GAME)
    ready()
    run("begin(0);back();travel(0);verify()")
    assert run("!s.hunt")
    press(",")
    click(180, 377)  # disable fox pickup
    click(878, 134)
    assert run("menu==='hunt' && !s.haul.pet")
    click(935, 137)
    assert run("menu==='temper'")
    press("Escape")
    pending = run("""()=>{
      for(let i=0;i<36;i++)strike(addMob(924,G,0));
      ensure(s.hunt.pity[0]===65&&s.hunt.chain===36&&!s.hunt.won[0],'dry streak');
      const cash=s.gold;
      strike(addMob(924,G,0));
      const e=s.haul.queue.at(-1);
      ensure(e.hunt.why===1&&e.hunt.k===0&&s.hunt.pity[0]===0,'66 point pity');
      Haul.tick(4);render();verify();
      ensure(!s.hunt.keep[0]&&s.gold===cash&&sc.drops.length===37,'awarded too early');
      for(const key of ['g','why','z','k']){
        const corrupt=structuredClone(s); corrupt.haul.queue.at(-1).hunt[key]=77;
        ensure(!validHero(corrupt),'corrupt parcel '+key)
      }
      return [cash+s.haul.queue.reduce((v,b)=>v+b.gold,0),
        (s.temper?.dust??3)+1,(s.temper?.stock[0]??3)+1]
    }""")
    reload()
    assert run("[s.gold,s.temper.dust,s.temper.stock[0]]") == pending
    assert run("s.hunt.keep[0]===1 && s.haul.picked===37 && !s.haul.queue.length")
    reload()
    assert run("[s.gold,s.temper.dust,s.temper.stock[0]]") == pending
    print("PASS ordinary map, 66-point pity, queued loot, malformed drops and two reloads")

    run("""()=>{
      s.play+=19; strike(addMob(914,G,1));
      ensure(s.hunt.chain===1&&s.hunt.pity[0]===2,'target or timed break');
      strike(addMob(914,G,1,false,false,0,true));
      ensure(s.hunt.count[0]===38&&s.haul.queue.length===1,'summoned enemy');
      p.x=914;Haul.tick(.35);ensure(!s.haul.queue.length,'manual pickup');
      s.haul.pet=true;strike(addMob(1580,G,2),0);
      for(let n=0;n<540;n++){Haul.hunt(.01);Haul.tick(.01)}
      ensure(s.hunt.keep[2]===1&&s.temper.stock[1]===1&&!sc.drops.length,'fox gold pickup');
      s.clear=48;s.intros=Object.fromEntries(BOOK.map((_,z)=>[z,1]));
      for(let z=0;z<12;z++){
        for(const [room,branch] of [[0,0],[0,1],[12,0],[13,0]]){
          enter(z,room,branch);
          const n=s.hunt.count[z],mobs=sc.mobs.filter(m=>!m.summon&&m.hp>0);
          ensure(mobs.length>=8,'empty map');
          for(const m of mobs.slice(0,8))strike(m);
          ensure(s.hunt.count[z]===n+8,'dropped kill');
          if(z===0&&room===12){
            const idx0=mobs.slice(8).find(m=>!m.elite&&m.idx===0);
            ensure(idx0,'missing normal monster');
            const old=s.hunt.pity[0];strike(idx0);
            ensure(s.hunt.pity[0]===(old+3>=66?0:old+3),'hidden bonus');
          }
          verify();
        }
        enter(z,3);
        const boss=sc.mobs.find(m=>m.boss);strike(boss);
        const prize=s.haul.queue.at(-1)?.hunt;
        ensure(prize?.why===2&&prize.k>=1&&prize.g>=1,'first boss guarantee');
        Haul.flush(s);verify()
      }
      village(0);verify()
    }""")
    print("PASS manual and fox pickup, 12 streets, 12 branches, 24 hidden maps, 12 boss guarantees")

    for turn in (1, 2):
        press("/")
        click(582, 557)
        assert run("sc.room===14 && sc.zone===0 && !menu")
        picked = run("s.haul.picked")
        run("""()=>{
          const old=s.hunt.count[0],guards=sc.mobs.filter(m=>m.raidGuard);
          ensure(guards.length===4,'raid guard count');
          for(const m of guards)strike(m);
          ensure(s.hunt.count[0]===old+4,'raid loot');
          Raid.tick(.02);
          for(const v of sc.raid.points){
            p.x=v.x;p.y=v.y;p.air=false;interact()
          }
          Raid.tick(.02);ensure(sc.raid.boss,'boss not summoned');
          strike(sc.raid.boss);
          if(sc.result){
            ensure(!menu&&s.haul.queue.length===5,'five parcels stay in the arena');
            interact()
          }
          ensure(menu==='talk'&&s.hunt.count[0]===old+5,'raid payout');
          verify()
        }""")
        assert run("s.raid.wins[0]") == turn
        press("Enter")
        assert run("sc.room===4 && !s.haul.queue.length && validHero(s)")
        assert run("s.haul.picked")==picked+5
    print("PASS two raid runs from the / panel including guard, puzzle, boss and settlement")

    run("""()=>{
      enter(0,13);
      const a=s.hunt;
      while(a.won[0]<12){
        const n=a.won[0];
        for(let j=0;j<66&&a.won[0]===n;j++)strike(addMob(975,G,0));
        const v=s.haul.queue.at(-1)?.hunt;
        ensure(v?.why===1&&a.won[0]===n+1,'repeat pity');
        if((n+1)%4===0)ensure(v.k>=1,'fourth grade');
        if(n+1===12)ensure(v.k===2&&v.g===2,'twelfth grade');
        Haul.flush(s);verify()
      }
      ensure(a.keep.slice(0,3).every(n=>n>0),'all grades');
    }""")
    press("]")
    assert run("menu==='hunt'")
    click(334, 137)
    click(437, 438)
    click(187, 545)
    assert run("menu==='confirm'")
    press("Enter")
    assert run("menu==='hunt' && s.hunt.keep.every(n=>n<=1) && s.hunt.auto===1")
    old = run("[s.hunt.shards,s.temper.dust,s.temper.stock[1],s.vessels.wards]")
    click(619, 262)
    click(960, 364)
    click(960, 488)
    click(960, 550)
    assert run("[s.hunt.shards,s.temper.dust,s.temper.stock[1],s.vessels.wards]") == [
        old[0]-14, old[1]+2, old[2]+1, old[3]+1,
    ]
    click(503, 137)
    click(928, 307)
    assert run("s.hunt.earn.join()===s.hunt.since.join()")
    press("Escape")
    run("""()=>{
       const a=s.hunt,before=a.shards;
       for(let i=0;i<66;i++)strike(addMob(974,G,0));
       Haul.flush(s);ensure(a.keep[0]===1&&a.shards>before,'auto salvage');verify()
    }""")
    final = run("[s.hunt,s.temper.stock,s.temper.dust,s.vessels.wards]")
    reload()
    assert run("[s.hunt,s.temper.stock,s.temper.dust,s.vessels.wards]") == final
    assert run("sc.room===13")
    print("PASS fourth and twelfth grade floors, protected salvage, exchange, ledger and hidden reload")


if __name__ == "__main__":
    errors = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="msedge", headless=True, args=["--mute-audio"])
        try:
            page = browser.new_page(offline=True, viewport={"width": 1280, "height": 720})
            page.add_init_script("window.requestAnimationFrame=()=>1")
            page.on("pageerror", lambda error: errors.append(str(error)))
            regression(page)
            assert not errors, errors
        finally:
            browser.close()
