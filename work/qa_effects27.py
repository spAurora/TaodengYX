"""Offline browser checks for independent skill effect settings. Use --built for the bundled game."""
import argparse
from base64 import b64encode
from pathlib import Path
import re
from playwright.sync_api import sync_playwright

P = Path(__file__).resolve().parent
parser = argparse.ArgumentParser()
parser.add_argument('--built', action='store_true', help='open the release HTML instead of composing sources in memory')
parser.add_argument('--photos', type=Path, help='optional directory for screenshots')
args = parser.parse_args()


def stage(page):
    if args.built:
        page.goto((P.parent/'outputs'/'桃灯夜行.html').as_uri())
        return
    names = re.search("names='(.*?)'", (P/'build.py').read_text('utf-8-sig'))[1].split()
    assets = ','.join('"data:image/png;base64,' + b64encode((P/f'art{i}.png').read_bytes()).decode() + '"' for i in range(10))
    scripts = '\n'.join('<script>\n' + (P/(m+'.js')).read_text('utf-8-sig') + '\n</script>' for m in names)
    html = (P/'shell.html').read_text('utf-8-sig').replace('/*ATLAS*/', assets).replace('<!--MODULES-->', scripts)
    page.route('**/qa-effects27.html', lambda r: r.fulfill(body=html, content_type='text/html; charset=utf-8'))
    page.goto((P/'qa-effects27.html').as_uri())


with sync_playwright() as pw:
    browser = pw.chromium.launch(channel='msedge', headless=True, args=['--mute-audio'])
    pg = browser.new_page(offline=True, viewport={'width': 1280, 'height': 720})
    errors = []
    pg.on('pageerror', lambda err: errors.append(str(err)))
    pg.add_init_script("window.requestAnimationFrame=()=>0;window.setInterval=()=>0")
    ev = pg.evaluate

    def ready():
        pg.wait_for_selector('#splash', state='detached', timeout=18000)
        ev('enabled=false;render()')

    def check(player, ally):
        actual = ev('[Display18.effects(),Display18.effects(false),Display18.effects(true)]')
        assert actual == [player, player, ally], (actual, player, ally, errors)

    def click(x, y):
        r = pg.locator('canvas').first.bounding_box()
        pg.mouse.click(r['x'] + x*r['width']/1280, r['y'] + y*r['height']/720)
        ev('render()')

    def photo(name):
        if args.photos:
            args.photos.mkdir(parents=True, exist_ok=True)
            pg.mouse.move(0, 0)
            ev('render()')
            pg.screenshot(path=str(args.photos/f'{name}.jpg'), type='jpeg', quality=96)

    stage(pg)
    ready()
    check(2, 1)
    ev("begin(2);back();enabled=false;enter(0,0);fog=0;notices=[];render()")
    pg.keyboard.press('Escape')
    ev("render()")
    assert ev("menu==='pause'")
    click(529, 428)
    assert ev("menu==='display18'")
    photo('effects27')
    # All combinations, each hit zone changes only its own role.
    for player in range(3):
        click(344+113*player, 522)
        check(player, 2 if player else 1)
        for ally in range(3):
            click(819+113*ally, 522)
            check(player, ally)
    click(947, 592)
    assert ev("menu==='pause'")
    click(529, 428)
    check(2, 2)
    for i, width in enumerate([960, 1280, 1600, 1920, 2560, 3840]):
        click(310+i%3*318, 219+(i//3)*61)
        assert ev('[canvas.width,canvas.height]') == [width, width*9//16]
        check(2, 2)
    click(807, 321)
    click(1011, 323)
    assert ev("Render23.info().mode==='speed'&&Render23.info().shown")
    check(2, 2)
    click(616, 590)
    check(2, 1)
    assert ev("canvas.width===1280&&Render23.info().mode==='auto'")
    # Mock only desktop resize reporting. The game draws both menu variants.
    ev("""() => {
        window.sizes27=[];
        window.chrome.webview={postMessage: v=>sizes27.push(v)};
        render()
    }""")
    click(407, 452)
    assert ev("sizes27.at(-1)==='resize:960'")
    photo('effects27-window')
    for w, h in [(960,540), (480,320), (684,236)]:
        pg.set_viewport_size({'width':w, 'height':h})
        ev('render()')
        click(344, 522)
        click(1045, 522)
        check(0, 2)
        click(457, 522)
        click(819, 522)
        check(1, 0)
        assert ev("sizes27.length===1&&menu==='display18'")
        if w == 480:
            photo('effects27-small')
    pg.reload()
    ready()
    check(1, 0)
    click(431, 678)
    assert ev("menu==='display18'")
    click(344, 522)
    click(1045, 522)
    check(0, 2)
    ev("putLocal(slotKey+'allyEffects27','?'); Display18.restore()")
    check(0, 1)
    ev("putLocal(slotKey+'effects27','-1');putLocal(slotKey+'allyEffects27','0');Display18.restore()")
    check(2, 0)
    click(616, 590)
    check(2, 1)
    pg.reload()
    ready()
    check(2, 1)
    assert not errors, errors
    print('PASS effects27: pause/title, 9 combinations, 6 resolutions, desktop layout, tiny viewports, persistence, invalid values, reset')
    browser.close()
