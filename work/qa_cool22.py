"""Offline Edge tests for held K, chorded attacks, cooldown saves and skill selection."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import sys, re, base64
P=Path(__file__).resolve().parent
def source(pg):
    modules=re.search(r"names='(.*?)'",(P/'build.py').read_text('utf8'))[1].split()
    atlas=','.join('"data:image/png;base64,'+base64.b64encode((P/f'art{i}.png').read_bytes()).decode()+'"' for i in range(10))
    js='\n'.join('<script>\n'+(P/(m+'.js')).read_text('utf-8-sig')+'\n</script>' for m in modules)
    page=(P/'shell.html').read_text('utf8').replace('/*ATLAS*/',atlas).replace('<!--MODULES-->',js)
    pg.route('**/shell.html',lambda r:r.fulfill(body=page,content_type='text/html; charset=utf-8'))
    pg.goto((P/'shell.html').as_uri())
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='msedge',headless=True,args=['--mute-audio'])
    pg=browser.new_page(offline=True,viewport={'width':1280,'height':720})
    errors=[]
    pg.on('pageerror',lambda exc:errors.append(str(exc)))
    pg.add_init_script("window.requestAnimationFrame=()=>0")
    if '--source' in sys.argv:source(pg)
    else:pg.goto((P.parent/'outputs'/'桃灯夜行.html').as_uri())
    pg.wait_for_selector('#splash',state='detached',timeout=15000)
    ev=pg.evaluate
    def step(n):ev('run22('+str(n)+')')
    def check(expr):assert ev(expr),(expr,ev('casts22'),errors)
    ev("""()=>{
        enabled=screenShake=false;
        window.casts22=[];
        const attack=fire;
        fire=id=>{const result=attack(id);if(result)casts22.push([id,s.play]);return result};
        window.run22=n=>{while(n--)tick(1/90)};
        window.fresh22=(level=1)=>{
            begin(2);back();s.level=level;stats();enter(0,16);fog=0;notices=[];
            casts22.length=0;sc.drill.free=true;
        };
        window.test22=()=>casts22.every(([k,t],j)=>{
            const last=casts22.slice(0,j).reverse().find(e=>e[0]===k);
            const any=casts22.slice(0,j).reverse().find(e=>e[0]>0);
            return (!last||t-last[1]>=Spell.list()[k].cd-.00001)&&(!k||!any||t-any[1]>=.5-.00001)
        });
        fresh22()
    }""")
    check("Spell.list()[1].name==='双飞燕'&&Spell.list()[1].cd===1.2&&Spell.bar()[0]===1")
    pg.keyboard.down('k');step(1)
    check("casts22.length===1&&sc.shots.length===0&&Spell.cool(1)>1.19")
    step(23)
    check("casts22.length===1&&sc.drill.run.parts[1]>0&&sc.drill.run.parts[0]===0")
    ev('render()')
    if '--photo' in sys.argv:pg.screenshot(path=str(P/'cool22.jpg'),type='jpeg',quality=96)
    step(516);pg.keyboard.up('k')
    check("test22()&&casts22.length===5&&casts22.every(([id])=>id===1)")
    print('6 seconds of K at 90Hz',ev('casts22'))
    ev("fresh22(40)")
    for n in range(270):
        ev('Spell.cast(1);run22(1)')
    check("test22()&&casts22.length===3&&casts22.every(([id])=>id===1)")
    ev("fresh22(40)")
    pg.keyboard.down('Control');pg.keyboard.down('k');step(2)
    for k in ('l','u','i','o','j'):pg.keyboard.down(k)
    step(900)
    for k in ('l','u','i','o','j','k','Control'):pg.keyboard.up(k)
    check("test22()&&casts22.length>=17&&new Set(casts22.map(e=>e[0])).size>=5")
    print('10 second chord, explicit J',ev('casts22.length'))
    ev("fresh22(40);fire(1);save();window.sample22=Hub20.read(getLocal(saveKey(slot)))")
    check("validHero(sample22)&&!Spell.cast(5)&&!Spell.cool(5)&&Spell.shared()===.5")
    ev("enter(0,4)")
    check("!fire(5)&&Spell.shared()===.5")
    ev("loadSlot(slot,sample22);back()")
    check("!fire(5)&&Spell.shared()===.5&&Spell.cool(1)===1.2")
    step(44);check("!fire(5)");step(1);check("fire(5)&&!fire(1)")
    check("""()=>{
        const d=structuredClone(sample22),a=d.spells;
        delete a.next22;
        a.until21=[0,0,0,1.2,0,0,0,0,0,0,1.2,1.4,1.6,1.8,2.2,2.6,3,3.4,4.2,4.8,6,8,10,12,14,2.4,3,4,5,8].map(v=>v?d.play+v:0);
        if(!validHero(d))return false;
        loadSlot(slot,d);
        if(Spell.cool(1)!==0||Math.abs(Spell.cool(3)-1.2)>1e-6)return false;
        a.next22=d.play+.75;
        const rejected=!validHero(d);delete a.next22;
        return rejected
    }""")
    assert not errors,errors
    browser.close()
    print('PASS held K, no implicit J, repeated taps, multi-key global delay, map and save persistence, v2.1 saves')
