"""Offline integration test and 1280 x 720 screenshot of the packaged guild.

Run python work/qa_guild14.py with Playwright and Microsoft Edge installed.
All progression is in a new browser context. The only output is guild14.jpg.
"""
from pathlib import Path

from playwright.sync_api import sync_playwright


HERE = Path(__file__).resolve().parent
GAME = (HERE.parent / "outputs" / "桃灯夜行.html").as_uri()


def check_guild(page):
    run = page.evaluate
    press = page.keyboard.press

    def ready():
        page.wait_for_function(
            "!document.querySelector('#splash') && slotData.length===4",
            polling=20, timeout=20000,
        )
        run("enabled=false")
        assert run("typeof Guild==='object' && altShortcut.Digit8==='guild'")

    def panel():
        if run("menu!=='guild'"):
            press("Alt+8")
        assert run("menu==='guild'")
        run("menus()")

    def click(x, y):
        # Use the actual pointer handler so the same save path as play is tested.
        point = run("""([x,y])=>{
          menus();
          const b=clicks.find(b=>b.x===x && b.y===y);
          if(!b)throw Error('No active button '+[x,y,menu,JSON.stringify(s.guild)]);
          return [x+b.w/2,y+b.h/2]
        }""", [x, y])
        page.mouse.click(*point)

    def state():
        return run("[s.guild,s.gold,s.ore,s.pots]")

    def reload():
        old = state()
        assert run("""()=>{
            const d=JSON.parse(localStorage.getItem(saveKey(slot)));
            return validHero(d) && JSON.stringify(d.guild)===JSON.stringify(s.guild)
        }""")
        page.reload()
        ready()
        press("Enter")
        assert run("screen==='game' && !menu")
        assert old == state()

    def fight_until(target):
        # Real keyboard events and fixed simulation steps for the first job.
        for key in ("d", "j", "k", "z"):
            page.keyboard.down(key)
        result = run("""target=>{
          for(let i=0;i<90*60 && !menu && s.guild.run.n<target;i++)tick(1/90);
          return [s.guild.run.n,s.kills,menu,p.x]
        }""", target)
        for key in ("d", "j", "k", "z"):
            page.keyboard.up(key)
        assert result[0] >= target and not result[2], result

    def hire(i):
        click(309, 136)
        x, y = 310 + (i % 3)*319, 341 + (i // 3)*219
        before = run("s.gold")
        click(x, y)
        assert run("s.guild.roster") & (1 << i)
        assert before - run("s.gold") == [0, 36, 56, 120, 165, 210][i]
        assert run("([x,y])=>{menus();return !clicks.some(b=>b.x===x&&b.y===y)}", [x, y])
        click(165, 136)

    def upgrade(k):
        click(453, 136)
        old, cash, ore, _ = state()
        click(933, 275 + 148*k)
        now = state()
        assert now[0]["levels"][k] == old["levels"][k] + 1
        full = now[0]["levels"][k] == 3
        assert now[1:3] == [cash+100*full, ore+3*full]
        click(165, 136)

    def claim(task, person, gift):
        a, cash, ore, meds = state()
        assert a["run"]["id"] == task and a["run"]["i"] == person
        x = 627 + 240*gift
        run("""x=>{menus(); window.oldButton=clicks.find(b=>b.x===x&&b.y===540).fn}""", x)
        click(x, 540)
        assert run("menu==='talk' && dialog.title.includes('回禀')")
        press("Enter")
        assert run("menu==='guild' && !s.guild.run && validHero(s)")
        new = state()
        assert new[0]["log"][task] == person + 1 + 6*gift
        cash += 28 + (task//2)*4 + a["levels"][2]*12 + (20 if person == 0 else 0)
        ore += (1 + task % 2)*(1-gift) + (1 if person == 2 else 2 if person == 5 else 0)
        meds += (1 + task % 2)*gift + (1 if person == 1 else 2 if person == 4 else 0)
        assert new[1:] == [cash, ore, meds], (task, new)
        run("oldButton()")
        assert new == state() and run("menu==='guild'")

    page.goto(GAME)
    ready()
    for key in ("Enter", "3", "Enter", "Enter"):
        press(key)
    assert run("screen==='game' && sc.room===4 && !menu && s.job===2 && !s.guild")
    panel()
    assert run("s.guild.roster===1 && !s.guild.run")
    click(762, 546)
    click(813, 546)
    assert run("!menu && sc.room===0 && sc.zone===0")
    fight_until(4)
    panel()
    click(622, 546)
    assert run("menu==='confirm'")
    press("Escape")
    assert run("menu==='guild' && s.guild.run.n>=4")
    reload()
    fight_until(10)
    assert run("s.kills>=5 && s.guild.run.n===10")
    panel()
    claim(0, 0, 0)
    hire(1)
    hire(2)
    upgrade(2)
    print("PASS Alt+8 shortcut, dispatch, keyboard combat, cancel, mid-run reload, gift, hires and oil shop")

    # For the longer sweep, accelerate combat with the game's own hit() and
    # interact() paths. No edits to progression, the guild or reward balances.
    for task in range(1, 24):
        z = task//2
        if task % 2 == 0:
            press("Escape")
            run("""z=>{
              for(let r=0;r<4;r++){
                travel((z-1)*4+r);
                while(menu==='talk')primary();
                for(const lamp of sc.lamps) {
                  p.x=lamp.x;p.y=lamp.y;interact();
                }
                for(const m of [...sc.mobs]){
                  if(sc.done)break;
                  if(m.hp>0)hit(m,1e7,'none',1)
                }
                if(!sc.done)throw Error('Blocked road '+sc.id);
                if(sc.result){
                  p.x=sc.width/2;interact();
                  if(menu!=='talk')throw Error('Missing boss result '+sc.id);
                  closeMenu()
                }
              }
              if(s.clear<4*z)throw Error('Locked chapter '+z);
              World.goto(z,4);
              while(menu==='talk')primary();
            }""", z)
            panel()
        if task in (2, 5, 9):
            upgrade(0)
        if task in (10, 13, 17):
            upgrade(1)
        if task == 20:
            upgrade(2)
        if task in (4, 6, 9):
            hire({4: 3, 6: 4, 9: 5}[task])
        click(165+z % 4*107, 400+z//4*54)
        who = task % (3 + (task >= 4) + (task >= 6) + (task >= 9))
        click(622 + who*80, 367)
        click(762, 546)
        if task == 23:
            # Show the final delivery half-way through, from the town square.
            click(813, 546)
            run("""()=>{
              for(const m of sc.mobs.filter(m=>!m.elite).slice(0,2))hit(m,1e7,'none',1);
              World.goto(sc.zone,4);
            }""")
            panel()
            assert run("sc.room===4 && sc.zone===11 && s.guild.run.n===4")
            page.mouse.move(0, 0)
            run("t+=3;fog=0;render()")
            assert run("canvas.width===1280 && canvas.height===720 && menu==='guild'")
            page.screenshot(path=str(HERE / "guild14.jpg"), type="jpeg", quality=94)
        click(813, 546)
        assert run("z=>!menu && sc.room===0 && sc.zone===z", z)
        run("""()=>{
          const previous=s.guild.run.n;
          const extra=addMob(p.x,G,0,false,false,0,true);
          hit(extra,1e7,'none',1);
          if(s.guild.run.n!==previous)throw Error('Summoned mob counted');
          for(const m of sc.mobs.filter(m=>m.hp>0&&!m.elite).slice(0,8))hit(m,1e7,'none',1);
        }""")
        panel()
        claim(task, who, task % 2)
    upgrade(2)
    assert run("""()=>{
      const a=s.guild;
      return a.roster===63 && a.log.every(Boolean) && a.levels.join('')==='333' && validHero(s)
    }""")
    reload()
    assert run("""()=>{
      const d=structuredClone(s); delete d.guild;
      if(!validHero(d))return false;
      const bad=structuredClone(s);bad.guild.run={id:0,i:0,n:0};
      return !validHero(bad)
    }""")
    print("PASS all 24 tasks, six members, nine upgrades, both gifts, stale callbacks and final reload")


if __name__ == "__main__":
    errors = []
    with sync_playwright() as runtime:
        browser = runtime.chromium.launch(channel="msedge", headless=True, args=["--mute-audio"])
        try:
            page = browser.new_page(viewport={"width": 1280, "height": 720}, offline=True)
            page.on("pageerror", lambda error: errors.append(str(error)))
            page.add_init_script("window.requestAnimationFrame=()=>1")
            check_guild(page)
            assert not errors, errors
        finally:
            browser.close()
