"""Optional developer test. Run inside the source tree with Playwright, Edge and Node 22+."""
from pathlib import Path
import os, subprocess
from playwright.sync_api import sync_playwright
HERE=Path(__file__).resolve().parent
js="""const r=require('./server').createRelay();
r.request.listen(0,'127.0.0.1',()=>console.log(r.request.address().port));
process.stdin.on('end',r.stop);process.stdin.resume()"""
server=subprocess.Popen(['node','-e',js],cwd=HERE,stdin=subprocess.PIPE,stdout=subprocess.PIPE,
                         text=True,creationflags=subprocess.CREATE_NO_WINDOW if os.name=='nt' else 0)
try:
    port=int(server.stdout.readline())
    with sync_playwright() as pw:
        browser=pw.chromium.launch(channel='msedge',args=['--disable-background-timer-throttling'])
        errors=[]
        def client(host):
            pg=browser.new_page()
            pg.on('pageerror',lambda e:errors.append(str(e)))
            pg.route('**/shell.html',lambda r:r.fulfill(body='<html lang="zh-CN"><body></body></html>',content_type='text/html'))
            pg.goto((HERE.parent/'shell.html').as_uri())
            for script in ['relay25','raid25','party25']:
                pg.add_script_tag(content=(HERE.parent/(script+'.js')).read_text('utf-8-sig'))
            pg.evaluate("""([host,port])=>{
             window.room=Party25.create({
               host,code:'A92351B48ECF',mode:2,url:'ws://127.0.0.1:'+port+'/relay',
               jobId:host?0:2,zone:host?2:0,notify(){},over(){}
             });
             window.loop=setInterval(()=>room.step(1/60,16),1000/60)
            }""",[host,port])
            return pg
        def wait(pg,expr):
            pg.wait_for_function(expr,polling=30,timeout=5500)
        a=client(True)
        wait(a,"room.note.includes('等待队友')")
        b=client(False)
        for pg in (a,b):
            wait(pg,"room.phase==='lobby'")
        assert b.evaluate("room.zone===2&&room.other===0")
        b.evaluate('room.prepare()')
        wait(a,'room.ready')
        a.evaluate('room.begin()')
        wait(b,"room.phase==='game'&&room.state()?.t>1.6")
        assert b.evaluate('room.state().players.length===2&&Party25.safe(room.state())')
        assert a.evaluate('!room.late()&&room.other===2')
        b.evaluate('room.close()')
        wait(a,"room.phase==='closed'")
        assert not errors,errors
        print('PASS two isolated browser sessions: waiting, pairing, ready, combat updates, peer exit')
        browser.close()
finally:
    server.stdin.close()
    try:
        server.wait(timeout=5)
    except subprocess.TimeoutExpired:
        server.terminate();server.wait(timeout=5)
