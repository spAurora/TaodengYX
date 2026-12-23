"""Offline 12-town wardrobe and ferry test against the bundled HTML.

    python -X utf8 work/qa_port14.py
    python -X utf8 work/qa_port14.py --photos

Requires Python Playwright and Edge. A disposable browser context is used.
Only --photos updates work/port14.jpg and work/street14.jpg.
"""

import argparse
from pathlib import Path

from playwright.sync_api import sync_playwright


HERE = Path(__file__).resolve().parent
GAME = HERE.parent / "outputs" / "桃灯夜行.html"
STYLE = dict(hair=7, face=1, coat=2, hat=7, back=5, dye=5, weapon=5)


def check(ok, message):
    if not ok:
        raise AssertionError(message)


def run(page):
    js, press = page.evaluate, page.keyboard.press
    photos = {}
    page.add_init_script("window.requestAnimationFrame=()=>1")
    page.goto(GAME.as_uri())
    js("""async()=>{
        await ready;
        if(document.querySelector('#splash')) throw Error('game not ready');
        enabled=false;
        // Skip the campaign grind. Do not grant any outfit or change shop state.
        begin(0); back();
        Object.assign(s,{level:49, clear:48, gold:8186, tier:1, xp:295});
        stats();
        window.qaStep=()=>{
            t+=1/90; fog=Math.max(0,fog-2.6/90); tick(1/90);
        };
    }""")

    def click(x, y):
        js("render()")
        page.mouse.click(x, y)

    def walk(x, settle=42):
        # Hold a real direction key, fast-forwarding physics but not rendering
        # intermediary frames. No writes to the player or camera coordinates.
        page.keyboard.down("d")
        reached = js("""x=>{
            let frames=0;
            while(p.x<x && frames++<1200 && !menu) qaStep();
            return p.x;
        }""", x)
        page.keyboard.up("d")
        check(abs(reached-x) < 12, ("walk", x, reached, js("menu")))
        js("n=>{for(let i=0;i<n;i++)qaStep();render()}", settle)

    def npc(kind):
        return js("kind=>sc.citizens.find(n=>n.kind===kind).x", kind)

    def interact(kind):
        walk(npc(kind)-46)
        press("f")
        js("render()")
        check(js("menu") == kind, ("F", kind, js("[sc.zone,p.x,menu]")))

    def snap(name):
        page.mouse.move(4, 4)
        js("render()")
        check(js("""screen==='game' && sc.room===4 && !menu && !notices.length &&
                    !fog && p.ifr<=0 && !badSave && !approach() && p.style?.back===5"""), name)
        photos[name] = page.screenshot(type="jpeg", quality=94)

    def sail(dest):
        interact("ferry")
        click(278+240*(dest % 4), 242+143*(dest // 4))
        if js("menu==='talk'"):
            check(js("dialog.title").endswith(js("BOOK[sc.zone].title")), "unexpected dialogue")
            press("Enter")
        check(js("[sc.zone,sc.room,p.x,menu]") == [dest, 4, 4340 if dest else 8400, ""],
              ("wrong port", dest, js("[sc.zone,sc.room,p.x,menu]")))
        check(js("s.pos") == [dest, 4] and npc("ferry")-js("p.x") == 100, "landing")
        check(js("p.style") == STYLE and js("s.style") == STYLE, "outfit lost on crossing")
        check(js("validHero(JSON.parse(localStorage.getItem(saveKey(slot))))"), "bad save")

    for z in range(12):
        # Each town is an independent round trip. Both sea legs use the UI.
        js("z=>{village(z);for(let i=0;i<100;i++)qaStep();render()}", z)
        check(js("[sc.zone,sc.room,sc.width]") == [z, 4, 5000 if z else 9600], z)
        if z == 6:
            walk(1832, 3)
            snap("street14")
        interact("wardrobe")
        if z == 0:
            for j, (key, tile) in enumerate(STYLE.items()):
                click(621+76*j, 164)
                cols = 3 if key in ("face", "back", "weapon") else 4
                width = 170 if cols == 3 else 126
                click(586+(width+8)*(tile % cols)+width//2, 246+141*(tile//cols))
            check(js("s.style===undefined"), "preview was applied before confirmation")
            click(1036, 598)
        check(js("s.style") == STYLE, ("wardrobe", z, js("s.style")))
        press("Escape")
        check(js("!menu && Wardrobe.valid(s)"), "wardrobe did not close")
        if z == 0:
            walk(8340, 8)
            snap("port14")
        other = z+1 if z < 11 else 10
        sail(other)
        sail(z)
        print("PASS", js(f"BOOK[{z}].name"), "wardrobe + ferry", z+1, "->", other+1, "->", z+1)
    page.reload()
    js("async()=>{await ready;render()}")
    press("Enter")
    js("render()")
    check(js("[sc.zone,sc.room,p.x,menu]") == [11, 4, 4340, ""], "reload location")
    check(js("p.style") == STYLE, "reload outfit")
    return photos


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--photos", action="store_true", help="Update both QA JPEGs")
    args = ap.parse_args()
    errors = []
    with sync_playwright() as runtime:
        browser = runtime.chromium.launch(channel="msedge", headless=True)
        page = browser.new_page(viewport={"width":1280, "height":720}, offline=True)
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.on("request", lambda r: errors.append(r.url)
                if r.url.startswith(("http:", "https:")) else None)
        photos = run(page)
        browser.close()
    check(not errors, errors)
    check(set(photos) == {"port14", "street14"}, "missing photo")
    if args.photos:
        for name, data in photos.items():
            (HERE / (name+".jpg")).write_bytes(data)
    print("PASS 12 wardrobes, 24 crossings, reload, outfit and both 1280x720 frames")


if __name__ == "__main__":
    main()
