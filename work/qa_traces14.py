"""Exercise the packaged game's west gate, trace encounter, save and replay in a clean browser."""
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent
GAME = ROOT.parent / 'outputs' / '桃灯夜行.html'

with sync_playwright() as pw:
    browser = pw.chromium.launch(channel='chrome', headless=True)
    page = browser.new_page(viewport={'width': 1280, 'height': 720})
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    # Step the normal renderer by hand so the three notes and screenshots are reproducible.
    page.add_init_script("window.requestAnimationFrame=()=>0")
    page.goto(GAME.as_uri())
    page.wait_for_selector('#splash', state='detached')
    js = page.evaluate

    def paint(delay=0):
        js('(d)=>{t+=d;if(!menu)live+=d;render()}', delay)

    def key(k):
        page.keyboard.press(k)
        paint()

    def click(x, y):
        page.mouse.click(x, y)
        page.mouse.move(5, 700)
        paint()

    def photo(name):
        paint()
        page.screenshot(path=ROOT / name, type='jpeg', quality=95)

    # Simulate a late-game character. Approach the prop at walking height without a fight.
    js("""begin(3);back();s.clear=47;s.intros[11]=1;s.level=45;
          enter(11,4);fog=0;render()""")
    key('Alt+7')
    assert js("menu==='traces' && Traces.valid(s)")
    click(976, 589)
    assert js("sc.room===4 && sc.zone===11 && s.traces.focus===22")
    key('f')
    if js("menu==='talk'"):
        key('f')
    assert js("sc.branch===1 && sc.road.name==='卸甲门'")
    key('Alt+7')
    click(677, 590)  # Stop tracking to check that incidental encounters still work.
    assert js('s.traces.focus===-1')
    js("p.x=10836+80;p.dir=-1;p.fx=p.x+72;sc.cam=p.x-526;fog=0;notices=[]")
    paint()
    paint(2.25)
    assert js("approach()?.label==='听听牛角铁盔'")
    photo('tale14.jpg')
    before = js('[s.gold,s.ore]')
    for replay in range(2):
        key('f')
        assert js("menu==='traces' && (s.traces.heard & (1<<22))!==0")
        for _ in range(3):
            paint(.69)
        for x in (905, 372, 372):  # 铃、木、木
            click(x, 480)
        assert js("menu==='talk' && dialog.title.includes('铁盔理发')")
        key('f')
        assert js('[s.gold,s.ore]') == [before[0]+90, before[1]+1]
        if not replay:
            key('Alt+7')
            photo('traces14.jpg')
            click(976, 589)
            assert js('p.x===10836 && !menu')
    assert js("""()=>{const d=JSON.parse(localStorage.getItem(saveKey(slot)));
                     return validHero(d)&&d.clear===47&&d.traces.prints===1<<22}""")
    assert not errors, errors
    print('PASS Alt+7, west gate, helmet, echo, save, repeat reward guard')
    browser.close()
