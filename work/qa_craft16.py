"""Edge regression in an offline, disposable browser profile. No game files are changed."""
from pathlib import Path

from playwright.sync_api import sync_playwright


HERE = Path(__file__).resolve().parent
GAME = (HERE.parent / "outputs" / "桃灯夜行.html").as_uri()


def regression(page):
    run = page.evaluate
    page.add_init_script("window.requestAnimationFrame=()=>1")

    def ready():
        page.wait_for_function("!document.querySelector('#splash')&&slotData.length===4", polling=20)
        bundled = run("!!window.Craft")
        if not bundled:
            page.add_script_tag(path=str(HERE / "craft.js"))
        run("""()=>{
          enabled=false;
          window.ok=(x,n)=>{if(!x)throw Error(n+' '+JSON.stringify(s.craft))};
          window.verify=()=>ok(Craft.valid(s)&&validHero(JSON.parse(JSON.stringify(s))),'invalid');
          window.paint=()=>{clicks=[];Craft.panel()};
          window.button=(x,y)=>{paint();return clicks.find(b=>b.x===x&&b.y===y)};
          window.pressAt=(x,y)=>{
            const b=button(x,y);ok(b,'button absent '+[x,y]);b.fn();stats();save();verify();return b.fn
          };
          window.pick=z=>{pressAt(165,137);pressAt(165+143*(z%4),193+123*Math.floor(z/4))};
          window.turn=()=>{
            paint();const b=clicks.find(q=>q.w===q.h&&[73,89,114].includes(q.w));
            if(!b)return false;b.fn();return true
          };
          window.solve=()=>{let i=0;while(turn())ok(++i<100,'stuck');verify()};
          window.collect=()=>{
            const f=pressAt(881,553),a=JSON.stringify(s.craft);f();
            ok(JSON.stringify(s.craft)===a,'duplicate payment')
          }
        }""")
        return bundled

    def enter(bundled):
        if bundled:
            page.keyboard.press("=")
            assert run("menu==='craft'")
        else:
            run("openPanel('craft')")

    page.goto(GAME)
    bundled = ready()
    run("begin(0);back();verify();ok(!s.craft,'old save')")
    enter(bundled)
    run("""()=>{
      pick(1);ok(!button(766,553),'locked');pick(0);pressAt(766,553);turn();save();verify();
      const d=structuredClone(s);d.craft.job.turn[0]=-1;ok(!Craft.valid(d),'invalid turn')
    }""")
    page.reload()
    ready()
    run("loadSlot(0);back();verify();ok(s.craft.job.turn.reduce((a,b)=>a+b)===1,'turn lost')")
    enter(bundled)
    run("""bundled=>{
      solve();collect();
      ok(s.gold===150&&s.craft.deluxe[0]===1,'starter');
      const before=st.atk;
      pressAt(766,442);
      ok(Craft.bonus(s).atk===4&&s.craft.lamp.end===420+s.play,'bonus');
      if(bundled)ok(st.atk===before+4,'stats integration');
      s.play+=420;stats();ok(Craft.bonus(s).atk===0&&st.atk===before,'expiry');
      pick(0);pressAt(766,553);
      let n=0;
      while(button(719,553)){pressAt(719,553);ok(++n<26,'hint stuck')}
      ok(!button(881,553),'missing materials');
      s.gold=47;pressAt(719,494);ok(!button(881,553),'unaffordable');
      s.gold=48;collect();ok(s.gold===0&&s.craft.bag[0]===1,'substitute fee');
      pressAt(766,380);
      s.clear=48;
      s.market={stock:Array(12).fill(9),done:[0,0,0],stamps:0,found:4095,origin:0,route:0,pick:0};
      s.mine={pick:0,stock:[9,9,9],album:0,until:{}};
      s.fish={stock:9,caught:Array(12).fill(1),best:Array(12).fill(2)};
      verify();pick(2);pressAt(766,553);pick(0);pressAt(766,553);
      ok(menu==='confirm','switch board');primary();
      for(let z=0;z<12;z++){
        if(z){pick(z);pressAt(766,553)}
        solve();collect();ok(s.market.stock[z]===7-Math.floor(z/4),'material '+z)
      }
      ok(s.mine.stock.every(v=>v===6)&&s.fish.stock===6,'ore/fish');
      ok(s.craft.deluxe.every(v=>v===1),'recipes');
      pressAt(766,442);ok(menu==='confirm'&&s.craft.deluxe[11]===1,'replace');primary();verify();
      ok(menu==='craft'&&s.craft.deluxe[11]===0&&s.craft.lamp.end===s.play+480,'master lantern');
      ok(Craft.bonus(s).hp===66&&Craft.bonus(s).crit===.03,'moon');
      const bad=structuredClone(s);bad.craft.lamp.end++;ok(!Craft.valid(bad),'unbounded');
      bad.craft.lamp.end--;bad.craft.deluxe[11]++;ok(!Craft.valid(bad),'counterfeit');
      save()
    }""", bundled)
    page.reload()
    ready()
    run("loadSlot(0);back();verify();ok(Craft.bonus(s).hp===66,'lost lamp')")
    print("PASS", "bundled" if bundled else "isolated injection", "12 recipes, hints, costs, bonuses, reloads")


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="msedge", headless=True, args=["--mute-audio"])
        regression(browser.new_page(viewport={"width": 1280, "height": 720}, offline=True))
        browser.close()
