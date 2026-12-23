"""Integrated offline smoke test in a disposable Edge profile. No game source edits."""
from pathlib import Path
from playwright.sync_api import sync_playwright

WORK = Path(__file__).resolve().parent
GAME = (WORK.parent / 'outputs' / '桃灯夜行.html').as_uri()
errors = []

with sync_playwright() as pw:
    browser = pw.chromium.launch(channel='msedge', headless=True)
    ctx = browser.new_context(viewport={'width': 1280, 'height': 720}, offline=True)
    page = ctx.new_page()
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('request', lambda r: errors.append(r.url) if r.url.startswith(('http:', 'https:')) else None)
    js = page.evaluate
    key = page.keyboard.press

    def ready():
        page.wait_for_function('!document.querySelector("#splash") && slotData.length===4')
        js('enabled=false')
        assert js('typeof Wardrobe==="object" && typeof Mine==="object"')

    def click(x, y):
        js('render()')
        page.mouse.click(x, y)

    def snap(name):
        page.mouse.move(1, 705)
        page.wait_for_function('!notices.length && !fog')
        page.screenshot(path=WORK / name, type='jpeg', quality=94)

    def state():
        return js('({style:s.style,slots:s.wardrobe,mine:s.mine,gold:s.gold,ore:s.ore,pots:s.pots,wards:s.vessels.wards})')

    def check_load():
        js('save()')
        assert js('validHero(JSON.parse(localStorage.getItem(saveKey(slot))))')
        before = state()
        page.reload()
        ready()
        key('Enter')
        assert js('screen==="game" && sc.room===4 && !menu && p.style===s.style')
        assert state() == before, (before, state())

    def part(index, n):
        click(621 + 76 * index, 160)
        cols = 3 if index in [1, 4, 6] else 4
        step = 178 if cols == 3 else 134
        click(586 + (n % cols) * step + step // 2, 243 + 141 * (n // cols))

    def suit(items):
        for i, j in enumerate(items):
            part(i, j)

    page.goto(GAME)
    ready()
    for _ in range(3):
        key('Enter')
    assert js('screen==="game" && sc.room===4 && !menu && validHero(s)')
    baseline = js('JSON.stringify([s.gear,s.look,s.job,s.level,st,s.gold,s.ore,s.pots])')
    js('p.x=sc.citizens.find(x=>x.kind==="wardrobe").x')
    key('f')
    assert js('menu==="wardrobe"')
    part(3, 7)
    click(1010, 599)
    click(416, 519)
    assert js('!s.wardrobe && !s.style')
    suit([1, 1, 3, 2, 2, 4, 1])
    click(416, 519)
    assert js('!s.style && s.wardrobe[0].hat===2')
    click(1010, 599)
    assert js('p.style===s.style && s.style!==s.wardrobe[0]')
    part(0, 3)
    click(737, 519)
    part(0, 4)
    click(1058, 519)
    assert js('s.wardrobe.map(v=>v.hair).join()==="1,3,4"')
    click(416, 519)
    assert js('menu==="confirm"')
    key('Escape')
    assert js('menu==="wardrobe" && s.wardrobe[0].hair===1')
    part(0, 5)
    click(416, 519)
    key('Enter')
    assert js('s.wardrobe[0].hair===5 && s.style.hair===1')
    click(654, 519)
    click(1010, 599)
    assert js('s.style.hair===3 && p.style.hair===3 && validHero(s)')
    assert baseline == js('JSON.stringify([s.gear,s.look,s.job,s.level,st,s.gold,s.ore,s.pots])')
    key('Escape')
    check_load()
    print('PASS wardrobe NPC, locks, three independent presets, overwrite/cancel, stats and reload', flush=True)

    key('Alt+9')
    assert js('menu==="mine"')
    click(970, 256)
    assert js('sc.room===11 && sc.width===10240 && sc.veins.length===24 && p.style===s.style')
    # Position at the first mine. Real F presses perform collection, including the cooldown test.
    js('p.x=408')
    key('f')
    collected = state()
    assert collected['mine']['stock'][0] > 0
    key('f')
    assert js('menu==="mine"')
    assert state() == collected
    key('Escape')
    # Run the actual movement code at a fixed timestep and collect from all other mines.
    summary = js("""()=>{
      for(const v of sc.veins.slice(1)){
        Object.assign(p,{x:v.x,y:G,vy:0,air:false,jumps:0,hang:.1});
        if(v.y!==G){
          for(let j=0;j<124;j++){
            if(j===0||j===31)p.jumpBuffer=.12;
            tick(1/90);
          }
        }
        if(p.y!==v.y||p.air)throw Error('missed platform '+v.id);
        for(let j=0;j<320;j++){
          if(Math.abs(Math.abs((sc.elapsed*.63+v.id*.317)%2-1)-.5)<.012)break;
          tick(1/90)
        }
        interact();
      }
      return [s.mine.stock,s.mine.album,Object.keys(s.mine.until).length,validHero(s)]
    }""")
    assert summary[1:] == [1, 24, True], summary
    key('Alt+9')
    click(353, 580)
    assert js('s.mine.pick===1')
    old = state()
    for y in [441, 494, 547, 600]:
        click(1044, y)
    new = state()
    assert [new[k]-old[k] for k in ['pots', 'ore', 'gold', 'wards']] == [2, 3, 45, 1]
    key('Escape')
    js('p.x=10115;p.y=G')
    key('f')
    assert js('sc.room===11 && s.clear===0')
    js('p.x=125')
    key('f')
    assert js('sc.room===0 && p.style===s.style')
    key('f')
    assert js('sc.room===11 && p.style===s.style')
    check_load()
    print('PASS 24 veins including 8 double jumps, pick upgrade, all four recipes, cooldown, locked exit, return portal and save', summary, flush=True)

    # Late-game fixture for testing the unlocked exits, every cosmetic and the illustrated guide.
    js('s.clear=48;s.level=54;s.tier=2;s.gear.slots[0].rank=7;s.hp=9999;s.mp=9999;stats();save()')
    assert js('validHero(s)')
    key('Alt+6')
    assert js('menu==="wardrobe"')
    suit([4, 5, 6, 7, 5, 1, 5])
    click(1045, 601)
    assert js('p.style.hat===7 && p.style.weapon===5 && p.style.back===5')
    part(0, 3)
    click(529, 168)
    snap('dress14.jpg')
    key('Escape')
    assert js('s.style.hair===4')
    key('Alt+9')
    click(200+80*4, 163)
    click(980, 263)
    assert js('sc.room===11 && sc.zone===4 && p.style.back===5')
    js('p.x=10115')
    key('f')
    assert js('sc.room===2 && sc.zone===4')
    while js('menu==="talk"'):
        key('Enter')
    key('f')
    assert js('sc.room===11 && p.x>9800')
    js('p.x=706;p.y=sc.veins[16].y;p.dir=1;p.vy=0;p.air=false;sc.cam=180;p.fx=p.x-69;p.fy=p.y')
    page.wait_for_function('!notices.length && !fog && Mine.near()!==null')
    snap('mine14.jpg')
    key('f')
    assert js('s.mine.album===17')
    key('Alt+9')
    snap('minepanel14.jpg')
    assert js('validHero(s)')
    for key_path, value in [('style.hat', '8'), ('wardrobe[0].hair', '-1'), ('style.atk', '99'),
                            ('mine.pick', '4'), ('mine.stock[0]', '-1'), ('mine.until[0]', 's.play+100')]:
        assert not js('()=>{const d=structuredClone(s);d.'+key_path+'='+value+';return validHero(d)}')
    assert js('()=>{const d=structuredClone(s);delete d.style;delete d.wardrobe;delete d.mine;return validHero(d)}')
    assert not errors, errors
    print('PASS late-game fixture, unlocked third road, dual portals, wardrobe and mining save validation, offline screenshots')
    browser.close()
