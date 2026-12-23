"""Offline F10 view tests. The scene and UI use the game code, the transport is a deterministic local fixture.
--isolated is only for testing the component before the entry point is wired.
"""
from pathlib import Path
import base64, re, sys
from playwright.sync_api import sync_playwright
P=Path(__file__).resolve().parent
isolated='--isolated' in sys.argv
def stage(pg):
    modules=re.search("names='(.*?)'",(P/'build.py').read_text('utf8'))[1].split()
    if isolated and 'crew26' not in modules:modules.insert(modules.index('main'),'crew26')
    html=(P/'shell.html').read_text('utf-8-sig')
    html=html.replace('/*ATLAS*/',','.join('"data:image/png;base64,'+base64.b64encode((P/f'art{i}.png').read_bytes()).decode()+'"' for i in range(10)))
    html=html.replace('<!--MODULES-->','\n'.join('<script>\n'+(P/(m+'.js')).read_text('utf-8-sig')+'\n</script>' for m in modules))
    pg.route('**/qa-crew26.html',lambda r:r.fulfill(body=html,content_type='text/html; charset=utf-8'))
    pg.goto((P/'qa-crew26.html').as_uri())
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='msedge',headless=True,args=['--mute-audio'])
    pg=browser.new_page(offline=True,viewport={'width':1280,'height':720})
    errors=[]
    pg.on('pageerror',lambda e:(errors.append(str(e)),print(e)))
    pg.add_init_script('window.requestAnimationFrame=()=>0;window.setInterval=()=>0')
    if '--source' in sys.argv or isolated:stage(pg)
    else:pg.goto((P.parent/'outputs'/'桃灯夜行.html').as_uri())
    pg.wait_for_selector('#splash',state='detached',timeout=18000)
    ev=pg.evaluate
    ev("""isolated=>{
     enabled=false;slot=1;begin(1);back();s.alias='纸鸢';s.level=31;stats();enter(0,0);s.hp=st.hp;s.mp=st.mp;fog=0;notices=[];
     const self='a'.repeat(24),b='b'.repeat(24),g='c'.repeat(24),h='d'.repeat(24);
     const mate=(id,name,job,lv,hp,max,map,here=false,online=true)=>({id,name,job,lv,hp,max,mp:id===self?s.mp:103,maxmp:id===self?st.mp:156,
      here,online,lead:id===self,busy:id===self,place:{label:map,key:here?0:1}});
     window.partyFixture=[mate(self,s.alias,s.job,s.level,s.hp,st.hp,'石拱桥',true),
       mate(b,'雾里看花',2,25,405,658,'石拱桥',true),
       mate(g,'夜雨归舟',0,45,1200,1200,'竹海听风'),
       mate(h,'山河故人',3,36,0,982,'桃花津',false,false)];
     const log=window.commands26=[];
     const info=window.crewState={me:self,host:'',code:'',active:false,connected:false,status:'',peers:partyFixture.slice(0,1)};
     function room(code,isHost){
      Object.assign(info,{active:true,host:isHost?self:b,code,connected:true,peers:partyFixture.slice(),status:'已连接，队伍中有 4 人'})
     }
     const actions={
      info:()=>info,open:()=>openPanel('crew26'),
      host:()=>{log.push('host');room('0ABCDEF12345',true)},
      join:code=>{log.push('join '+code);room(code,false)},
      kick:id=>{log.push('kick '+id[0]);info.peers=info.peers.filter(v=>v.id!==id)},
      follow:id=>log.push('follow '+id[0]),trade:id=>log.push('trade '+id[0]),
      retry:()=>{log.push('retry');info.connected=true;info.reconnecting=false},
      leave:()=>{log.push('leave');Object.assign(info,{active:false,connected:false,status:'',host:'',code:'',peers:partyFixture.slice(0,1)})}
     };
     const original=window.original26=window.Online26||{};
     window.Online26={...original,...actions};
     window.show26=()=>render();
     if(isolated){
       window.show26=()=>Frame22.paint(()=>{paintScene22();if(menu==='crew26')Crew26.draw();else{Crew26.hide();if(!menu)Crew26.hud()}});
       document.querySelector('canvas').focus()
     }
     show26()
    }""",isolated)
    def render():ev('show26()')
    def check(js):assert ev(js),(js,ev('[screen,menu,commands26]'),errors)
    def click(x,y):
        r=pg.locator('canvas').first.bounding_box()
        pg.mouse.click(r['x']+r['width']*x/1280,r['y']+r['height']*y/720)
        render()
    def photo(name):
        if '--photo' in sys.argv:
            pg.mouse.move(4,4);render()
            pg.screenshot(path=str(P/(name+'.jpg')),type='jpeg',quality=96)
    def key(k):
        if isolated and k=='Enter':ev("Crew26.key({code:'Enter',target:document.querySelector('#crew-code'),preventDefault(){}})")
        else:pg.keyboard.press(k)
        render()
    if isolated:click(1197,410)
    else:key('F10')
    check("menu==='crew26'")
    entry=pg.locator('#crew-code')
    assert entry.is_visible()
    photo('crew26')
    for vh,vw in [(768,1024),(600,1420),(720,1280)]:
        pg.set_viewport_size({'width':vw,'height':vh})
        render()
        bounds=pg.locator('canvas').first.bounding_box()
        rect=entry.bounding_box()
        assert abs(bounds['x']+834*bounds['width']/1280-rect['x'])<1 and abs(bounds['y']+360*bounds['height']/720-rect['y'])<1
    entry.fill('SHORT');key('Enter')
    check("!commands26.length&&menu==='crew26'")
    entry.fill('');entry.focus()
    pg.keyboard.insert_text('abcd-1234 7A0F')
    key('Enter')
    check("commands26.join()==='join ABCD12347A0F'&&menu==='crew26'")
    assert entry.get_attribute('readonly') is not None
    ev("document.execCommand=command=>{window.copy26=command+' '+document.activeElement.value;return true}")
    click(980,277)
    check("copy26==='copy ABCD 1234 7A0F'")
    click(646,274);click(715,274);click(713,387);click(680,306)
    check("commands26.join()==='join ABCD12347A0F,follow b,trade b'")
    ev("crewState.connected=false;crewState.status='等待连接'");render();click(994,390)
    check("commands26.at(-1)==='trade b'")
    ev("crewState.reconnecting=true;crewState.status='等待重新连接'");render();click(994,390)
    check("commands26.at(-1)==='retry'")
    click(999,477);check("!document.querySelector('#crew-code').offsetWidth")
    click(996,456)
    check("commands26.at(-1)==='leave'")
    click(990,243)
    check("commands26.at(-1)==='host'")
    photo('crewroom26')
    click(652,248);click(723,248);click(723,364);click(642,465)
    check("commands26.slice(-2).join()==='follow b,trade b'")
    click(682,513);click(976,395)
    check("crewState.peers.length===4")
    click(682,513);click(976,455)
    check("commands26.at(-1)==='kick d'&&crewState.peers.length===3")
    ev("crewState.peers=partyFixture.slice()");render()
    key('Escape')
    check("!menu&&document.querySelector('#crew-code').style.display==='none'")
    photo('crewhud26')
    click(1237,408)
    check("!menu&&clicks.some(a=>a.x===1038&&a.h===31)")
    click(1237,408)
    check("!menu&&clicks.some(a=>a.x===1038&&a.h===138)")
    click(1088,409)
    check("menu==='crew26'")
    click(993,473);click(998,455)
    check("!crewState.active")
    if not isolated:
        entry.focus();pg.keyboard.type('a407b95cf002');check("menu==='crew26'&&!p.attack")
        key('F10');check("!menu&&!document.querySelector('#crew-code').offsetWidth")
        # Exercise the real controller with only the transport replaced. No signaling or clipboard access.
        ev("""() => {
          window.Online26=original26;
          window.Net26={open:o=>{
            window.transport26=o;
            return {send(){},peers:()=>[],connected:()=>false,close(){window.closed26=true}}
          }};
        }""")
        key('F10');click(988,248)
        check("Online26.info().active&&transport26.host&&Online26.info().peers.length===1")
        ev("transport26.onNote('房间已创建，等待队友');Online26.frame()");render()
        check("Online26.info().connected&&Online26.info().me===Online26.info().host")
        check("document.getElementById('crew-code').value.replaceAll(' ','')===Online26.info().code")
        key('Escape');key('F9');check("Online26.active()&&!Coop25.active()")
        key('F10');click(990,470);click(990,450)
        check("!Online26.active()&&closed26")
        if ev('menu'):key('Escape')
        key('F9');check("Coop25.active()");key('Escape');check("!Coop25.active()")
    assert not errors,errors
    print('PASS', 'isolated' if isolated else 'integrated',ev('commands26'),flush=True)
    browser.close()
