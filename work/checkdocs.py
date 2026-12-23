"""Check the complete offline manual and the animated weapon chart in Edge."""
from playwright.sync_api import sync_playwright
from pathlib import Path
P=Path(__file__).resolve().parent
O=P.parent/'outputs'
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='msedge',headless=True,args=['--mute-audio'])
 page=b.new_page(viewport={'width':1440,'height':940},offline=True)
 err=[]
 page.on('pageerror',lambda e:err.append(str(e)))
 page.goto((O/'攻略研究与单机设计手册.html').as_uri())
 page.wait_for_function('document.querySelector("figure img").naturalWidth>0')
 ev=page.evaluate
 summary=ev("""()=>{
   const sections=[...document.querySelectorAll('section')],nav=[...document.querySelectorAll('nav a')];
   return {total:sections.length,tableCount:document.querySelectorAll('table').length,
    toc:sections.every((s,i)=>'#'+s.id===nav[i].hash),
    links:[...document.querySelectorAll('a[href^="#"]')].filter(a=>!document.querySelector(a.hash)).map(a=>a.hash),
    tooWide:sections.filter(a=>a.clientWidth+2<a.scrollWidth).map(a=>a.id),
    first:sections.slice(12,25).map(s=>s.id),
    domains:[...new Set([...document.querySelectorAll('#sources17 a[href^="https"],#school18 a[href^="https"]')].map(a=>a.hostname))],
    moves:[...document.querySelectorAll('#moves h4')].map(h=>h.nextElementSibling.querySelectorAll('tbody tr').length),
    school:[...document.querySelectorAll('#school18 h4')].map(h=>h.nextElementSibling.querySelectorAll('tbody tr').length),
    distinct:new Set([...document.querySelectorAll('#moves h4 + .scroll tbody tr, #school18 h4 + .scroll tbody tr')].map(r=>r.cells[r.closest('#moves')?0:2].textContent)).size,
    artwork:[...document.querySelectorAll('section[id$="18"] figure img')].length,
    sources:[...document.querySelectorAll('section[id$="18"]')].filter(s=>s.textContent.includes('](https')||s.textContent.includes('![')).map(s=>s.id)}
 }""")
 print(summary)
 assert summary['total']==74 and summary['tableCount']>=100 and summary['toc'] and not summary['links']
 assert not summary['tooWide'],summary
 assert summary['first']==['start18','display18','scroll18','folio18','school18','icon18','forage18','bounty18','forge18','storage18','wish18','crest18','chime18']
 assert {'gowiki.digeam.com','hon.mgame.com'}<=set(summary['domains'])
 assert summary['moves']==[25]*4 and summary['school']==[16]*4 and summary['distinct']==164
 assert summary['artwork']==11 and not summary['sources']
 assert '观器' in page.locator('#icon18').inner_text()
 assert '万象流光版 2.7' in page.locator('header em').inner_text()
 assert '30 招' in page.locator('#start').inner_text()
 current=page.locator('section').all()[:12]
 assert [ch.get_attribute('id') for ch in current]==['start','start20','satchel20','sigil20','mastery20','farm20','looter20','realm20','costume20','studyGear20','studyDrop20','studyPath20']
 assert '不读取或导入 1.x 角色' in current[0].inner_text()
 assert page.locator('.archive20').count()==62
 assert not any('](' in ch.inner_text() or '![' in ch.inner_text() for ch in current)
 assert sum(ch.locator('img').count() for ch in current)==38
 for section, term in [('start','队友特效'),('start20','F10'),('start20','90 秒'),('start20','托管'),('start20','12 位房间码'),('start20','Ctrl + W'),('mastery20','受击'),('satchel20','青玉'),('realm20','红月赴宴'),('mastery20','三颗雷珠'),('mastery20','技能树'),('mastery20','刻痕'),('farm20','行路图'),('start20','大跳'),('start','稳帧模式'),('start20','1.2 秒'),('satchel20','补炼'),('mastery20','灵犀诀'),('farm20','春风茶楼'),('costume20','光迹')]:
  assert term in page.locator('#'+section).inner_text(),term
 for ch in current[:9]:
  for im in ch.locator('img').all():
   assert im.evaluate("async im=>{im.loading='eager';await im.decode();return im.naturalWidth>0}")
 refs=ev("""[...document.querySelectorAll('section[id^="study"] a[href^="https"]')].map(a=>a.hostname)""")
 assert len(refs)>=18 and {'gowiki.digeam.com','forum.gamer.com.tw','gwihon.gg','hon.mgame.com','www.newswire.co.kr'}<=set(refs)
 page.fill('#attackA','100');page.fill('#attackB','100')
 page.fill('#critA','0');page.fill('#critB','20')
 assert '高 19.02%' in page.locator('#result20').inner_text()
 page.check('#edge20')
 assert '高 25.23%' in page.locator('#result20').inner_text()
 page.fill('#critA','99')
 assert '请输入' in page.locator('#result20').inner_text()
 for k in ['Alt+1','Alt+2','Alt+3','Alt+4','Alt+5','Home']:
  assert k in page.locator('#start18').inner_text()
 assert '3840 × 2160' in page.locator('#display18').inner_text()
 assert '签匣' in page.locator('#wish18').inner_text()
 assert ev("document.querySelectorAll('#folio img,#flourish img,#victory img,#moves img').length===7")
 assert ev("!document.querySelector('#sources17').textContent.includes('](https')")
 for n,k in zip('67890',['wardrobe','traces','guild','mine','score']):
  assert 'Alt+'+n in page.locator('#'+k).inner_text(),k
 assert '冷却缩短' not in page.locator('#combat').inner_text()
 assert '减速 2 秒' not in page.locator('#moves').inner_text().split('四门招式表')[-1]
 routes=ev("""()=>{
   const sel=document.getElementById('route18'),rows=[];
   for(const o of [...sel.options].slice(1)){
    sel.value=o.value;sel.dispatchEvent(new Event('change'));
    const active=[...document.querySelectorAll('#school18 h4 + .scroll tbody tr:not([hidden])')];
    const combo=[...document.querySelectorAll('#school18 tbody tr:not([hidden])')].find(r=>r.cells[1].textContent.trim()===o.value);
    const moves=new Map(active.map(r=>[r.cells[2].textContent.trim(),Number(r.cells[5].textContent)]));
    if(!combo||active.length!==5||active.filter(r=>r.cells[0].textContent.trim()===o.value).length!==3)throw Error(o.value);
    const cost=combo.cells[2].textContent.split('→').reduce((n,m)=>n+(m==='J'?0:moves.get(m)),0);
    if(cost!==Number(combo.cells[3].textContent))throw Error('cost '+o.value);
    rows.push(o.value);
   }
   document.getElementById('reset18').click();
   return rows
 }""")
 assert len(set(routes))==16
 assert ev("document.querySelectorAll('#school18 h4 + .scroll tbody tr:not([hidden])').length===64")
 for sid,duration in [('resonance',4.32),('chime18',16.62)]:
  a=page.locator('#'+sid+' audio')
  a.evaluate('a=>a.play()')
  page.wait_for_function("sel=>document.querySelector(sel).currentTime>0.13",arg='#'+sid+' audio',timeout=8000)
  assert abs(a.evaluate('a=>a.duration')-duration)<.01
  a.evaluate('a=>a.pause()')
 for q,expected in [('器魂印','sigil20'),('异界试炼','realm20'),('附身','studyDrop20'),('紫魂','forge'),('冰脊','moves'),('百器谱','armory'),('귀혼','sources17'),('一矢空城','school18'),('愿力','wish18'),('分辨率','display18'),('将魂印','forge18')]:
  page.fill('#query',q)
  visible=ev("Array.from(document.querySelectorAll('section:not([hidden])'),s=>s.id)")
  assert expected in visible and len(visible)<summary['total'],(q,visible)
 page.click('#clear')
 for sid in ('satchel20','mastery20','scroll18','icon18','wish18','victory','flourish','glow'):
  page.click('nav a[href="#'+sid+'"]')
  img=page.locator('#'+sid+' img').first
  img.scroll_into_view_if_needed()
  img.evaluate('im=>im.decode()')
  img.click()
  assert ev('document.querySelector("dialog").open')
  page.keyboard.press("Escape")
 page.goto((O/'强化光效图谱.html').as_uri())
 page.wait_for_function('typeof hold!=="undefined"&&t>2.23')
 page.keyboard.press('Space')
 assert ev('hold')
 assert not err,err
 print('PASS search, anchors, references, 164 moves, 16 filtered chains and costs, shortcuts, both audio demos, zoom, animated chart and pause')
 b.close()

