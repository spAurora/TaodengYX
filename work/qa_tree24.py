"""Exercise the real skill data and both layouts in a clean offline browser."""
from pathlib import Path
from base64 import b64encode,b64decode
import sys,re
from playwright.sync_api import sync_playwright
P=Path(__file__).resolve().parent
def stage(pg):
    names=re.search("names='(.*?)'",(P/'build.py').read_text('utf8'))[1].split()
    assert 'tree24' in names
    html=(P/'shell.html').read_text('utf-8-sig')
    html=html.replace('/*ATLAS*/',','.join('"data:image/png;base64,'+b64encode((P/f'art{i}.png').read_bytes()).decode()+'"' for i in range(10)))
    html=html.replace('<!--MODULES-->','\n'.join('<script>\n'+(P/(f+'.js')).read_text('utf-8-sig')+'\n</script>' for f in names))
    pg.route('**/tree24.html',lambda r:r.fulfill(body=html,content_type='text/html; charset=utf-8'))
    pg.goto((P/'tree24.html').as_uri())
with sync_playwright() as pw:
    b=pw.chromium.launch(channel='msedge',headless=True,args=['--mute-audio'])
    pg=b.new_page(offline=True,viewport={'width':1280,'height':720})
    pg.add_init_script("window.requestAnimationFrame=()=>0")
    err=[]
    pg.on('pageerror',lambda e:(err.append(str(e)),print(e)))
    if '--source' in sys.argv:stage(pg)
    else:pg.goto((P.parent/'outputs/桃灯夜行.html').as_uri())
    pg.wait_for_selector('#splash',state='detached',timeout=15000)
    ev=pg.evaluate
    report=ev("""()=>{
     enabled=false;
     let samples=0,links=0,unlocked=0,picks=0;
     const check=(v,what)=>{if(!v)throw Error(what)};
     for(let job=0;job<4;job++){
      begin(job);back();notices=[];fog=0;
      const rows=Tree24.rows(job),book=Spell.list();
      check(rows.map(r=>r[0]).join()==='1,4,5,6,21','roots '+job);
      check(rows.map(r=>r.length).join()==='5,5,5,5,4','shape');
      check(rows.flat().slice().sort((a,b)=>a-b).every((n,i)=>n===i+1),'duplicate or missing');
      for(const r of rows){
       for(const [i,id] of r.entries()){
        check(Tree24.parent(id,job)===(r[i-1]??-1),'parent '+[job,id]);
        check(Tree24.branch(id,job)===Tree24.branch(r[0]),'branch');
        if(i)check(book[id].unlock>book[r[i-1]].unlock,'order '+[job,id]);
       }
      }
      for(let id=25;id<=29;id++)check(Tree24.parent(id,job)===(id===25?-1:id-1),'school');
      for(const level of [1,3,5,10,40]){
       s.level=level;
       const ready=rows.flat().filter(Spell.ready);
       if(level===1)check(ready.join()==='1,4,5,21','wrong starters '+ready);
       for(const args of [['folio',63,126,780,363],['arts',43,143,731,393]]){
        const [m,x,y,w,h]=args;
        menu=m;clicks=[];samples++;
        let got=0;
        const raw=c.fillText,labels=[];
        c.fillText=function(msg,...args){labels.push(String(msg));return raw.call(this,msg,...args)};
        try{Tree24.draw(x,y,w,h,1,id=>got=id)}finally{c.fillText=raw}
        check(clicks.length===24,'regions');
        for(const [j,hit] of clicks.entries()){
         const id=rows.flat()[j];hit.fn();picks++;
         check(got===id&&labels.includes(book[id].name),'pick or name '+[job,id]);
         check(hit.x>=x&&hit.y>=y&&hit.x+hit.w<=x+w&&hit.y+hit.h<=y+h,'out of bounds');
         const key=Spell.keys[Spell.bar().indexOf(id)];
         if(key)check(labels.includes(key)===(m==='folio'&&ready.includes(id)),'key '+[m,job,id,level,key])
        }
        unlocked+=ready.length
       }
      }
      for(const r of rows)for(let i=1;i<r.length;i++){
       const stat=r[i]>=21?'span':'mult',value=()=>Spell.list()[r[i]][stat],base=value();
       s.mastery20.rank[r[i-1]]=1;
       check(Mastery20.linked24(r[i]),'missing bonus');links++;
       check(Math.abs(value()-base*1.08)<.001,'bonus '+[job,r[i],base,value()]);
       s.mastery20.rank[r[i-1]]=0;
       check(!Mastery20.linked24(r[i])&&Math.abs(value()-base)<1e-8,'residual bonus')
      }
     }
     return {samples,picks,links,unlocked}
    }""")
    print(report, flush=True)
    assert report['samples']==40 and report['picks']==960 and report['links']==76
    ev("begin(1);back();notices=[];fog=0;Mastery20.open24(4);render()")
    if '--photo' in sys.argv:
        (P/'tree24.jpg').write_bytes(b64decode(ev("canvas.toDataURL('image/jpeg',.96).split(',')[1]")))
    ev("openPanel('folio');render()")
    if '--photo' in sys.argv:
        (P/'bindtree24.jpg').write_bytes(b64decode(ev("canvas.toDataURL('image/jpeg',.96).split(',')[1]")))
    # Click real panel hit targets. A sealed skill can be inspected without touching the hotbar.
    old=ev('Spell.bar().slice()')
    def click(x,y):
        a=pg.locator('canvas').first.bounding_box()
        pg.mouse.click(a['x']+x*a['width']/1280,a['y']+y*a['height']/720)
        ev('render()')
    click(322,163)
    assert ev("menu==='folio'&&Spell.bar().join()") == ','.join(map(str,old))
    click(123,595)
    assert ev('Spell.bar()')==old
    click(173,238)
    click(123,595)
    assert ev('Spell.bar()[0]===4')
    assert not err,err
    b.close()
