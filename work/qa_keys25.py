"""2.5 input test. Use --source to test live modules, --legacy old.json to import a 2.4 save,
--photo to record the HUD and --native for an isolated WebView2 keyboard stress check."""
import argparse,base64,os,re,shutil,subprocess,tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright
P=Path(__file__).resolve().parent
opts=argparse.ArgumentParser(description=__doc__)
for name in ('source','photo','native'):
    opts.add_argument('--'+name,action='store_true')
opts.add_argument('--legacy',type=Path)
args=opts.parse_args()

def source():
    mods=re.search("names='(.*?)'",(P/'build.py').read_text('utf8'))[1].split()
    s=(P/'shell.html').read_text('utf-8-sig')
    atlas=','.join('"data:image/png;base64,'+base64.b64encode((P/f'art{j}.png').read_bytes()).decode()+'"' for j in range(10))
    blocks='\n'.join('<script>\n'+(P/(m+'.js')).read_text('utf-8-sig')+'\n</script>' for m in mods)
    return s.replace('/*ATLAS*/',atlas).replace('<!--MODULES-->',blocks)

bundle=source() if args.source else (P.parent/'outputs'/'桃灯夜行.html').read_text('utf-8-sig')

def native():
    with tempfile.TemporaryDirectory(prefix='qa-keys25-',ignore_cleanup_errors=True) as folder:
        d=Path(folder)
        (d/'桃灯夜行.html').write_text(bundle,encoding='utf8')
        dlls=d/'游戏组件'
        shutil.copytree(P/'wv2',dlls)
        exe=d/'keys25.exe'
        compiler=Path(os.environ['WINDIR'])/'Microsoft.NET/Framework64/v4.0.30319/csc.exe'
        subprocess.run([str(compiler),'/nologo','/optimize+','/target:winexe','/platform:x64','/codepage:65001','/define:QA',
            '/reference:System.Windows.Forms.dll','/reference:System.Drawing.dll',
            f'/reference:{dlls}/Microsoft.Web.WebView2.Core.dll',f'/reference:{dlls}/Microsoft.Web.WebView2.WinForms.dll',
            '/out:'+str(exe),str(P/'GameWindow.cs'),str(P/'CheckWindow.cs')],check=True,cwd=d)
        result=subprocess.run([str(exe)],cwd=d,timeout=60,creationflags=subprocess.CREATE_NO_WINDOW)
        report=(d/'check.txt').read_text('utf-8-sig')
        print(report,flush=True)
        assert not result.returncode and report.startswith('PASS Ctrl+Up,Ctrl+W,Ctrl+U,Ctrl+O')

def run(pw,channel):
    b=pw.chromium.launch(channel=channel,headless=True,args=['--mute-audio'])
    pg=b.new_page(offline=True,viewport={'width':1280,'height':720})
    pg.add_init_script("""window.requestAnimationFrame=()=>0;
      window.events25=[];addEventListener('keydown',e=>events25.push(e),true)""")
    err=[]
    pg.on('pageerror',lambda e:(err.append(str(e)),print(e)))
    pg.route('**/keys25.html',lambda r:r.fulfill(body=bundle,content_type='text/html; charset=utf-8'))
    pg.goto((P/'keys25.html').as_uri())
    pg.wait_for_selector('#splash',state='detached',timeout=20000)
    ev=pg.evaluate;k=pg.keyboard
    def check(js):
        assert ev(js),(channel,js,err,ev('[screen,menu,Spell.bar(),s.soul,p.pending,p.jumps,p.vy,keys]'))
    ev("""()=>{
        enabled=false;screenShake=false;autoSoul=false;
        window.run25=n=>{while(n--){tick(1/90);t+=1/90}};
        window.init25=(job=1,level=40)=>{
         begin(job);back();s.level=level;stats();s.mp=st.mp;enter(0,0);notices=[];fog=0;p.ifr=60
        };
        init25(1,1);
        render()
    }""")
    check("Spell.keys.join('')==='KLUIO789'&&Spell.bar().join()==='1,4,5,21,6,2,7,3'")
    check("Spell.bar().filter(Spell.ready).join()==='1,4,5,21'")
    if args.legacy:
        old=args.legacy.read_text('utf-8-sig')
        before,after=ev("""raw=>{
            const d=Hub20.read(raw);if(!validHero(d))throw Error('invalid legacy fixture');
            const before=structuredClone(d.spells);
            loadSlot(0,d);back();save();
            return [before,Hub20.read(getLocal(saveKey(0))).spells]
        }""",old)
        assert before==after and len(after['bars'])==3
        print(channel,'legacy spell loadouts and timers preserved',after['bars'],flush=True)
    for job in range(4):
        ev(f"init25({job},1)")
        for key,spell in [('u',5),('i',21)]:
            k.press(key)
            check(f"!menu&&p.pending==={spell}")
            ev("run25(95)")
            check(f"Spell.cool({spell})>0"+("&&Spell.active().length===1" if spell==21 else ""))
        ev(f"init25({job})")
        for page in range(3):
            for idx,key in enumerate('kluio789'):
                k.press(key)
                check(f"!menu&&Spell.page()==={page}&&p.pending===Spell.bar()[{idx}]")
            k.down('u');k.press('e')
            check('!p.buffer&&!keys.KeyU')
            k.up('u')
    ev("init25();s.soul=100")
    k.press('o');ev('run25(2)')
    check("!menu&&s.soul===100&&Spell.cool(6)>0")
    for key in ('0','Backquote'):
        ev("s.soul=100");k.press(key);check('!menu&&s.soul===0')
    for key,panel in [('6','shop'),('Alt+6','wardrobe'),('Alt+7','traces'),('Alt+8','guild'),('Alt+9','mine'),('Alt+0','score')]:
        k.press(key)
        check(f"menu==='{panel}'");k.press('Escape')
    for ctrl in ('ControlLeft','ControlRight'):
        for key in ('w','ArrowUp'):
            ev("init25();p.x=120;events25=[]")
            k.down(ctrl);k.down(key);ev('run25(1)')
            check("sc.room===0&&!menu&&p.jumps===1&&p.jump23&&p.vy< -1100&&absorbing()")
            for _ in range(3):k.down(key)
            ev('run25(44)');check("G-p.y>320&&p.jumps===1")
            k.up(key);k.press(key);ev('run25(1)')
            check('p.jumps===2&&p.vy> -800')
            k.press(key);ev('run25(2)');check('p.jumps===2&&p.vy> -725')
            k.up(ctrl)
            check('!absorbing()&&events25.every(e=>e.defaultPrevented)')
    ev("init25();events25=[];p.x=305;Souls.drop(sc,sc.mobs[0]);sc.orbs[0].k=0")
    k.down('ControlLeft')
    for key in 'jkluio789':
        k.down(key);ev('run25(1)')
    ev('run25(95)')
    check("absorbing()&&s.soul>0&&!menu&&screen==='game'&&events25.every(e=>e.defaultPrevented)")
    check('Spell.codes.every(code=>keys[code])&&keys.KeyJ')
    for key in 'jkluio789':k.up(key)
    k.up('ControlLeft')
    check("!absorbing()&&!Spell.codes.some(code=>keys[code])&&!keys.KeyJ")
    ev("init25();p.x=120");k.press('w');ev('run25(1)');check('p.vy> -850&&p.vy< -780&&sc.room===0')
    ev("init25();p.x=120");k.press('ArrowUp');check('sc.room===4')
    ev("init25();s.hp=st.hp;s.soul=100;p.x=310;p.fx=244;notices=[];render()")
    if args.photo and channel=='msedge':
        (P/'keys25.jpg').write_bytes(base64.b64decode(ev("canvas.toDataURL('image/jpeg',.97).split(',')[1]")))
    k.down('ControlRight')
    check("!dispatchEvent(new Event('beforeunload',{cancelable:true}))")
    k.up('ControlRight')
    check("dispatchEvent(new Event('beforeunload',{cancelable:true}))&&validHero(s)")
    assert not err and len(pg.context.pages)==1 and not pg.is_closed(),err
    print(channel,'PASS 96 slot bindings, Lv1 U/I, E, 6, 0, Alt+6..0, Ctrl+W/Up, repeat, Ctrl+J K L U I O 7 8 9, save',flush=True)
    b.close()
with sync_playwright() as pw:
    for browser in ('msedge','chrome'):run(pw,browser)
if args.native:native()
