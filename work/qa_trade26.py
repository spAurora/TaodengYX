"""Offline, independent Edge profiles. Transport is a deliberately lossy/reorderable message queue.
python -X utf8 work/qa_trade26.py --source
"""
from pathlib import Path
import sys,base64,re
from playwright.sync_api import sync_playwright
P=Path(__file__).resolve().parent
ids=['a'*24,'b'*24,'c'*24]

def source():
    names=re.search(r"names='(.*?)'",(P/'build.py').read_text('utf8'))[1].split()
    if 'trade26' not in names:names.insert(names.index('validate'),'trade26')
    art=','.join('"data:image/png;base64,'+base64.b64encode((P/f'art{i}.png').read_bytes()).decode()+'"' for i in range(10))
    modules='\n'.join('<script>\n'+(P/(n+'.js')).read_text('utf-8-sig')+'\n</script>' for n in names)
    return (P/'shell.html').read_text('utf8').replace('/*ATLAS*/',art).replace('<!--MODULES-->',modules)

BOOT="""([uid,peer,j])=>{
 enabled=false;slot=0;begin(j);back();s.uid26=uid;s.gear.bag=[];
 const i=Gear.rollSlot(20+10*j,4,j);i.sigil20={k:0,r:3,level:i.level,q:4,from:1,src:0};
 const lock=Gear.rollSlot(5,1,1);lock.lock=true;s.gear.bag=[i,lock];save();
 window.Peer=peer;window.Out=[];window.Near=true;
 window.paintTrade=()=>{notices=[];render()};
 window.initTrade=()=>Trade26.init({me:uid,online:id=>id===peer,near:()=>Near,name:()=>j?'阿白':'灵狐小侠',
    send:(id,msg)=>{if(id!==peer)throw Error('bad address');Out.push(JSON.parse(JSON.stringify(msg)))}});
 window.readTrade=()=>Hub20.read(getLocal(saveKey(slot)));
 window.restart=()=>{Trade26.stop();Out.length=0;loadSlot(0,readTrade());back();initTrade()};
 window.bag=()=>s.gear.bag.map(i=>i.level);
 if(!validHero(readTrade())||!initTrade())throw Error('bad init')
}"""

def run(pw):
    game=P.parent/'outputs'/'桃灯夜行.html'
    html=source() if '--source' in sys.argv else None
    b=pw.chromium.launch(channel='msedge',headless=True,args=['--mute-audio'])
    pages=[];err=[]
    for j in (0,1):
        pg=b.new_page(offline=True,viewport={'width':1280,'height':720})
        pg.on('pageerror',lambda e:err.append(str(e)[:250]))
        pg.add_init_script('window.requestAnimationFrame=()=>0;window.setInterval=()=>0')
        if html:
            pg.route('**/shell.html',lambda r:r.fulfill(body=html,content_type='text/html; charset=utf-8'))
            pg.goto((P/'shell.html').as_uri())
        else:pg.goto(game.as_uri())
        pg.wait_for_selector('#splash',state='detached',timeout=30000)
        pg.evaluate(BOOT,[ids[j],ids[1-j],j]);pages.append(pg)
    def ev(j,expr):return pages[j].evaluate(expr)
    def click(j,x,y):
        ev(j,'paintTrade()');pages[j].mouse.click(x,y)
    def packet(j,op):
        m=ev(j,'Out.shift()')
        assert m and m['op']==op,(op,m,ev(j,'[menu,notices.slice(0,2),Out]'))
        return m
    def deliver(j,m,who=None):
        pages[1-j].evaluate("([id,msg])=>Trade26.receive(id,msg)",[who or ids[j],m])
    def pump(j,op):
        m=packet(j,op);deliver(j,m);return m
    def invite():
        ev(0,'Trade26.open(Peer)');pump(0,'ask');click(1,758,474);pump(1,'accept')
    def select(j):
        click(j,193,183);return pump(j,'offer')
    def lock():
        click(0,790,660);pump(0,'lock');click(1,790,660);pump(1,'lock')
    def vote(j):click(j,1060,659)
    def check(a,b):
        for j,want in enumerate((a,b)):
            assert ev(j,'bag()')==want,(want,ev(j,'bag()'))
            assert ev(j,"validHero(readTrade())&&Trade26.valid(readTrade())&&JSON.stringify(readTrade().gear.bag)===JSON.stringify(s.gear.bag)")
    def clear():
        for j in (0,1):ev(j,"Trade26.close();Out.length=0")
    invite()
    click(0,210,252)
    assert not ev(0,'Out.length'),'locked item selectable'
    first=select(0);second=select(1);lock()
    vote(1);v=packet(1,'vote')
    check([20,5],[5])
    deliver(1,v,ids[2]);assert not ev(0,'Out.length')
    deliver(1,v);vote(0);done=packet(0,'done')
    check([30,5],[5])
    # Both reload before delivery. Duplicate decisions and a lost ACK must never re-grant.
    for j in (0,1):ev(j,'restart()')
    pump(1,'vote');pump(0,'done');pump(0,'done')
    packet(1,'ack');pump(1,'ack')
    deliver(0,done);pump(1,'ack')
    deliver(1,v);pump(0,'done');pump(1,'ack')
    check([30,5],[20,5])
    assert not ev(0,'s.trade26.pending.length')
    print('PASS swap / identity / duplicate and lost messages / durable reload',flush=True)
    # Interrupt the coordinator before its commit decision. Preserve escrow while offline.
    invite();select(0);select(1);lock();vote(1);packet(1,'vote')
    ev(0,'restart()');ev(1,'restart()')
    pump(1,'vote');pump(0,'abort')
    check([30,5],[20,5])
    # Gift in the opposite direction, one side receives without offering.
    invite();select(1);lock();vote(0);vote(1)
    pump(1,'vote');pump(0,'done');pump(1,'ack')
    check([20,30,5],[5])
    print('PASS aborted escrow / gift',flush=True)
    # Old messages cannot affect a different trade. Shortcuts must stay blocked.
    invite();select(0);lock()
    for key in ('b','r','F10','6','j','Shift','Enter'):
        pages[1].keyboard.press(key)
        assert ev(1,"menu==='trade26'&&!Object.values(keys).some(Boolean)"),key
    pages[1].keyboard.press('Escape')
    pump(1,'cancel')
    assert ev(0,"!menu") and ev(1,"!menu")
    # The object under a selection has changed, even though its bag index has not.
    invite();select(0);lock();vote(0);vote(1)
    ev(0,"s.gear.bag[0].lock=true");pump(1,'vote');pump(0,'cancel')
    ev(1,"Trade26.resume(Peer)");pump(1,'vote');pump(0,'abort')
    ev(0,"delete s.gear.bag[0].lock;save()")
    check([20,30,5],[5])
    print('PASS keyboard / Escape / inventory drift after escrow',flush=True)
    invite();select(0);lock();vote(0)
    forged=dict(first,r=2,tx=ev(1,"'0'.repeat(24)"))
    deliver(0,forged)
    assert ev(1,"menu==='trade26'")
    clear()
    # Changing an offer clears a simultaneous earlier lock. No vote is possible.
    invite();select(0);click(1,790,660);pump(1,'lock')
    click(0,193,246);pump(0,'offer');vote(0);vote(1)
    assert not ev(0,'Out.length') and not ev(1,'Out.length')
    clear()
    for change in [{'rank':1},{'level':61},{'q':-1},{'lock':True},{'outfit20':1},{'mods':[1,1,1]},
                   {'sigil20':{'k':2,'r':12}},{'extra':'bogus'},{'make':3},{'attack':9999}]:
        invite();click(0,193,183);m=packet(0,'offer');m['item'].update(change);deliver(0,m)
        assert ev(1,"menu!=='trade26'"),change
        clear()
    check([20,30,5],[5])
    print('PASS invalid item and stale packet rejection',flush=True)
    ev(1,"while(s.gear.bag.length<80)s.gear.bag.push(Gear.rollSlot(21,2,2));save()")
    invite();select(0);click(0,785,657);click(1,785,657)
    assert not ev(1,'Out.length') and not ev(0,'Out.length'),'full gift accepted'
    click(1,212,245);pump(1,'offer');lock();vote(1);pump(1,'vote');vote(0)
    # A fresh drop occupies the reserved space before the decision is delivered.
    ev(1,"s.gear.bag.push(Gear.rollSlot(3,2,1));save()")
    pump(0,'done');pump(1,'ack')
    assert ev(1,"s.trade26.mail.level===20&&bag().length===80&&validHero(readTrade())")
    ev(1,"s.gear.bag.pop();save();restart()")
    assert ev(1,"!s.trade26.mail&&bag().length===80&&bag()[0]===20")
    print('PASS full bag / equal swap / deferred mail',flush=True)
    invite();select(0);click(1,185,187);pump(1,'offer');lock()
    ev(1,"window.originalPut=putLocal;putLocal=()=>false")
    vote(1);ev(1,"putLocal=originalPut");pump(1,'cancel')
    assert ev(1,"bag().length===80&&!readTrade().trade26.wait") and ev(0,"menu!=='trade26'")
    print('PASS storage error rollback',flush=True)
    assert not err,err
    b.close()

if __name__=='__main__':
    with sync_playwright() as pw:run(pw)
