from playwright.sync_api import sync_playwright
from pathlib import Path
import sys
base=Path(__file__).resolve().parent
old=Path(sys.argv[1]).resolve()
new=base.parent/'outputs/桃灯夜行.html'
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='msedge',headless=True)
 ctx=b.new_context(offline=True)
 pg=ctx.new_page()
 err=[]
 pg.on('pageerror',lambda e:err.append(str(e)))
 pg.goto(old.as_uri())
 pg.wait_for_function("typeof t!=='undefined'&&t>0")
 ev=pg.evaluate
 packs=[]
 for j in range(4):
  ev(f"""slot={j};begin({j});back();s.level=32;s.clear=28;s.tier={j%2+1};s.gold=2321;s.lineage={{path:2,foes:8,arts:4,elite:1,drill:24,boss:2,study:41,r:[1,2,1]}};Spell.set(0,17);stats();enter(0,0);Gear.drop(s,27,4);save()""")
  assert ev('validHero(s)')
  with pg.expect_download() as out:ev('exportSave()')
  packs.append(out.value.path().read_bytes())
 pg.goto(new.as_uri())
 pg.wait_for_function("typeof t!=='undefined'&&t>0")
 for j,data in enumerate(packs):
  ev('slot='+str(j)+';screen="slots";menu=""')
  pg.set_input_files('#restore',{'name':'test.json','mimeType':'application/json','buffer':data})
  pg.wait_for_function("menu==='confirm'",timeout=2500)
  pg.keyboard.press('Enter')
  assert ev(f"s.job==={j}&&s.level===32&&s.tier==={j%2+1}&&s.gold===2321&&validHero(s)&&Spell.list().length===30&&Spell.bar()[0]===17&&s.lineage.path===2&&s.gear.bag.length>0")
  ev("openPanel('folio');render();back();openPanel('armory');render();back();save();goTitle();refresh();loadSlot(slot)")
  assert ev("validHero(s)&&s.gold===2321")
  print('1.7 JSON -> 1.8 import/reload',j,ev('[s.tier,s.level,s.gear.bag.length,s.gold]'))
 assert not err,err
 b.close()
