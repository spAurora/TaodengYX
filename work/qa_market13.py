"""Offline integration check. Uses a fresh Edge context and reads only the bundled game."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from json import dumps

game=(Path(__file__).resolve().parent.parent/'outputs'/'桃灯夜行.html').as_uri()
errors=[]
with sync_playwright() as runtime:
    b=runtime.chromium.launch(channel='msedge',headless=True)
    ctx=b.new_context(viewport={'width':1280,'height':720},offline=True)
    page=ctx.new_page()
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('request',lambda r:errors.append('remote request '+r.url) if r.url.startswith(('http:','https:')) else None)
    def js(code):
        return page.evaluate(code)
    def ready():
        page.wait_for_function("!document.querySelector('#splash') && typeof Market==='object'")
        js('enabled=false')
    def click(x,y):
        js('render()')
        page.mouse.click(x,y)
    def state():
        return js('({market:s.market,vessels:s.vessels,pos:s.pos,weapon:Gear.rank(s)})')
    def reload_check():
        before=state()
        assert js('validHero(JSON.parse(localStorage.getItem(saveKey(slot))))')
        page.reload()
        ready()
        page.keyboard.press('Enter')
        assert js("screen==='game'")
        assert state()==before,(before,state())
    page.goto(game)
    ready()
    page.keyboard.press('Enter')
    page.keyboard.press('3')
    page.keyboard.press('Enter')
    page.keyboard.press('Enter')
    assert js("screen==='game' && s.job===2 && sc.room===4 && !menu")
    assert js("validHero(s)")
    js("p.x=sc.citizens.find(a=>a.kind==='heal').x")
    page.keyboard.press('f')
    assert js("menu==='talk' && dialog.title.includes('茶婆婆')")
    page.keyboard.press('Enter')
    assert js("menu==='market' && Market.quote(s).missing===8")
    click(1010,590)
    assert js('s.market.done[0]===0')
    page.keyboard.press('Escape')
    js("p.x=sc.ports.find(a=>a.tag==='东').x")
    page.keyboard.press('f')
    assert js('sc.room===0 && !menu')
    # First eight kills use normal player inputs at fixed simulation steps.
    result=js("""()=>{
       keys={KeyZ:true,KeyD:true,KeyJ:true,KeyK:true};
       for(let j=0;j<90*90 && s.kills<8 && !menu;j++)tick(1/90);
       keys={};openPanel('market');
       return [s.kills,s.market.stock[0],s.vessels.full[0],s.clear];
    }""")
    print('initial combat',result)
    assert result[0]>=8 and result[0]==result[1]
    # Drain all empty vessels, then verify automatic replacement by the market.
    js('Vessels.feed(s,10000);window.oldOffer=Market.quote(s);save()')
    assert js('s.vessels.active===-1')
    before=state()
    click(1010,590)
    assert js('s.market.done[0]===1 && s.vessels.active===0 && !Market.deliver(s,oldOffer)')
    assert state()['market']['stock'][0]==before['market']['stock'][0]-8
    page.keyboard.press('Escape')
    # Spawn the two guaranteed purple orbs via the game drop pathway.
    assert js("""()=>{
       let held=s.vessels.full[0];
       sc.orbs=[];
       for(let j=0;j<2;j++)Souls.drop(sc,{elite:true,x:p.x,y:p.y});
       for(let j=0;j<90;j++)Souls.tick(sc,p,s,st,1/90,true);
       return s.vessels.full[0]===held+1&&s.vessels.active===-1;
    }""")
    page.keyboard.press('u')
    full=state()['vessels']['full'][0]
    click(630,586)
    assert state()['weapon']==1 and state()['vessels']['full'][0]==full-1
    page.keyboard.press('Escape')
    page.keyboard.press('t')
    assert js('sc.room===4')
    reload_check()
    print('PASS NPC, first order, actual purple orb collection, forge, reload')
    # Accelerate later chapters by using normal combat hit resolution with high damage.
    cross=js("""()=>{
       function destroy(m){if(m&&m.hp>0)hit(m,1e7,'none',1)}
       function check(x){if(!x)throw Error(JSON.stringify([s.clear,sc.zone,sc.room,menu]))}
       function enterArea(id){travel(id);while(menu==='talk')primary();check(sc.id===id)}
       for(let id=0;id<=8;id++){
         enterArea(id);
         if(sc.room===1)for(let a of sc.lamps){p.x=a.x;p.y=a.y;interact()}
         if(sc.room===3){destroy(sc.mobs.find(a=>a.boss));if(sc.result){p.x=sc.width/2;interact()}else recap();check(menu==='talk');while(menu==='talk')primary()}
         else{
           for(let m of sc.mobs.filter(m=>m.elite))destroy(m);
           for(let m of sc.mobs.filter(m=>!m.elite).slice(0,14))destroy(m);
         }
         check(s.clear>=id+1);save();check(validHero(s));
       }
       village(2);return s.market.stock.slice(0,3);
    }""")
    print('three regions',cross)
    page.keyboard.press('3')
    assert js("menu==='market'")
    click(1050,150)
    click(1054,489)
    click(859,598)
    assert js('s.market.pick===3&&s.market.route===2&&Market.quote(s).missing===0')
    previous=state()
    click(1024,599)
    after=state()
    assert after['market']['stamps']>0 and after['market']['done']==[1,0,1]
    assert after['vessels']['wards']==previous['vessels']['wards']+1
    assert sum(after['market']['stock'])==sum(previous['market']['stock'])-28
    reload_check()
    print('PASS multi-zone trade, discount, ward, stamp and inventory persistence')
    sample=js('JSON.stringify({game:"桃灯夜行",hero:s})')
    page.set_input_files('#restore',{'name':'export.json','mimeType':'application/json','buffer':sample.encode()})
    page.wait_for_function("menu==='confirm'")
    page.keyboard.press('Enter')
    assert state()==after
    for key,value in [('stock',[100]*12),('route',3),('origin',11),('done',[-1,0,0]),('pick',4),('found',4096)]:
        assert not js('()=>{const d=structuredClone(s);d.market.'+key+'='+dumps(value)+';return validHero(d)}')
    assert js("()=>{let d=structuredClone(s);delete d.market;return validHero(d)}")
    assert js("""()=>{
      let stock=s.market.stock.slice();tower();hit(sc.mobs[0],999999,'none',1);
      return JSON.stringify(stock)===JSON.stringify(s.market.stock);
    }""")
    print('PASS JSON re-import, invalid and legacy saves, tower exclusion')
    assert not errors,errors
    ctx.close()
    b.close()
