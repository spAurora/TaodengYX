"""Offline Q/F regression against the packaged game. Requires Playwright and Edge.

Run with python work/qa_visit13.py after building outputs/桃灯夜行.html.
The only saves belong to a temporary browser context.
"""
from pathlib import Path

from playwright.sync_api import sync_playwright


GAME = Path(__file__).resolve().parent.parent / "outputs" / "桃灯夜行.html"

# Suppress automatic animation while testing. Paint the real menus on demand
# and click each control by its position, independently of other Q buttons.
HELPERS = r"""
() => {
  enabled = false;
  window.visitQA = {
    check(ok, what) {
      if (!ok) throw Error(what + ' ' + JSON.stringify({
        zone:sc?.zone, room:sc?.room, x:p?.x, menu, title:dialog?.title, mask:s?.after
      }));
    },
    button([x, y]) {
      menus();
      const b = clicks.find(h => h.x === x && h.y === y);
      this.check(b, 'Missing Q control at ' + [x,y]);
      return [b.x + b.w / 2, b.y + b.h / 2];
    },
    state() {
      return [s.after || 0, After.count(s), s.ore, s.pots, s.gold];
    },
    saved(mask) {
      const d = JSON.parse(localStorage.getItem(saveKey(slot)));
      this.check(validHero(d) && (d.after || 0) === mask &&
        d.ore === s.ore && d.pots === s.pots && d.gold === s.gold, 'Save mismatch');
    },
    town(z, label) {
      this.check(!menu && sc.zone === z && sc.room === 4 && p.x === After.x(z)
        && approach()?.label === label && After.near()?.label === label, 'Visit landing');
    },
    // Paint the actual visit layer in isolation. Count distinct bright lantern
    // cores in the garland above the plaque, not the value of the save flag.
    lights() {
      const layer = document.createElement('canvas');
      layer.width = 180; layer.height = 58;
      const g = layer.getContext('2d', {willReadFrequently:true});
      g.translate(90 - After.x(sc.zone), -284);
      After.draw(g, sc, 0);
      const px = g.getImageData(0,0,180,58).data;
      let count = 0, prev = false;
      for (let x=0; x<180; ++x) {
        let bright = false;
        for (let i=x*4; i<px.length; i+=180*4) {
          if (px[i]>230 && px[i+1]>185 && px[i+3]>235) { bright=true; break; }
        }
        if (bright && !prev) ++count;
        prev = bright;
      }
      return count;
    }
  };
}
"""


def test_visits(page):
    run = page.evaluate
    press = page.keyboard.press

    def ready():
        page.wait_for_function(
            "!document.querySelector('#splash') && slotData.length === 4",
            polling=20, timeout=15000,
        )
        run(HELPERS)

    def click(x, y):
        point = run("xy => visitQA.button(xy)", [x, y])
        page.mouse.click(*point)

    page.goto(GAME.as_uri())
    ready()
    # Simulate a legacy hero who returned all 12 keepsakes before visits existed.
    baseline = run("""() => {
        begin(0); back(); s.clear=48; s.side.fill(2);
        s.intros=Object.fromEntries(BOOK.map((_,z)=>[z,1]));
        delete s.after; save(); visitQA.saved(0);
        return visitQA.state();
    }""")
    _, _, ore, pots, gold = baseline
    stories = {}
    # Finish out of order so zone 11 alone cannot unlock the collection reward.
    order = [11, 0, 8, 3, 9, 2, 7, 1, 5, 10, 4, 6]
    mask = 0
    for number, z in enumerate(order, 1):
        press("q")
        click(164 + 80*z, 146)
        run("z=>visitQA.check(menu==='journal' && journal===z, 'Q chapter')", z)
        click(851, 554)
        run("z=>visitQA.town(z, '回访')", z)
        assert run("visitQA.lights()") == 0, z
        press("f")
        if number == 1:
            press("Escape")
            assert run("visitQA.state()") == baseline
            run("z=>visitQA.town(z, '回访')", z)
            press("f")
        run("visitQA.check(menu==='talk' && dialog.title.includes('回访'), 'Visit dialogue')")
        press("Enter")
        mask |= 1 << z
        all_done = mask == 4095
        stories[z] = run("""mask => {
            visitQA.check(menu==='talk' && dialog.title.includes('街坊回礼'), 'Gift dialogue');
            visitQA.saved(mask);
            return dialog.lines.slice(0,2);
        }""", mask)
        expected = [mask, number, ore+2*number+5*all_done, pots+number, gold+300*all_done]
        assert run("visitQA.state()") == expected, z
        press("Enter")
        if all_done:
            run("visitQA.check(menu==='talk' && dialog.title.includes('百家灯'), 'Final gift')")
            press("Enter")
        run("z=>visitQA.town(z, '再看')", z)
        press("f")
        assert run("menu==='talk' && dialog.lines") == stories[z], z
        press("Enter")
        assert run("visitQA.state()") == expected, z
    assert len({tuple(lines) for lines in stories.values()}) == 12
    print("PASS 12 Q visits, cancel, 12 unique stories, repeat rewards blocked, final gift")

    page.reload()
    ready()
    press("Enter")
    run("z=>visitQA.town(z, '再看')", order[-1])
    assert run("visitQA.state()") == expected
    for z in range(12):
        run("z=>{ World.goto(z,4,0,After.x(z)); visitQA.town(z, '再看'); }", z)
        lamps = run("visitQA.lights()")
        assert lamps == 12, (z, lamps)
        press("f")
        assert run("menu==='talk' && dialog.lines") == stories[z], z
        press("Enter")
        assert run("visitQA.state()") == expected, z
    run("visitQA.saved(4095)")
    print("PASS reload, 12 town replays, 12 visible lanterns per town, +29 ore +12 pots +300 gold")


if __name__ == "__main__":
    errors = []
    with sync_playwright() as runtime:
        browser = runtime.chromium.launch(channel="msedge", headless=True, args=["--mute-audio"])
        try:
            page = browser.new_page(viewport={"width": 1280, "height": 720}, offline=True)
            page.on("pageerror", lambda error: errors.append(str(error)))
            page.add_init_script("window.requestAnimationFrame = () => 1")
            test_visits(page)
            assert not errors, errors
        finally:
            browser.close()
