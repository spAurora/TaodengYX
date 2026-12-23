"""Offline skill art and actual in-game photo. Run with --bundled after a release build."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import base64,sys,re
P=Path(__file__).resolve().parent
def source(pg):
    modules=re.search(r"names='(.*?)'",(P/'build.py').read_text('utf8'))[1].split()
    atlas=','.join('"data:image/png;base64,'+base64.b64encode((P/f'art{i}.png').read_bytes()).decode()+'"' for i in range(10))
    js='\n'.join('<script>\n'+(P/(m+'.js')).read_text('utf-8-sig')+'\n</script>' for m in modules)
    page=(P/'shell.html').read_text('utf8').replace('/*ATLAS*/',atlas).replace('<!--MODULES-->',js)
    pg.route('**/shell.html',lambda r:r.fulfill(body=page,content_type='text/html; charset=utf-8'))
    pg.goto((P/'shell.html').as_uri())
with sync_playwright() as pw:
    b=pw.chromium.launch(channel='msedge',headless=True,args=['--mute-audio'])
    pg=b.new_page(offline=True,viewport={'width':1280,'height':720})
    errors=[]
    pg.on('pageerror',lambda e:errors.append(str(e)))
    pg.add_init_script("window.requestAnimationFrame=()=>0;let seed23=42;Math.random=()=>((seed23=Math.imul(seed23,1664525)+1013904223>>>0)/4294967296)")
    if '--bundled' in sys.argv:pg.goto((P.parent/'outputs'/'桃灯夜行.html').as_uri())
    else:source(pg)
    assert not errors,errors
    pg.wait_for_selector('#splash',state='detached',timeout=15000)
    ev=pg.evaluate
    a=ev("""()=>{
       enabled=screenShake=false;
       const ctx=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
       ctx.canvas.width=860;ctx.canvas.height=370;
       const seen=new Set(),shapes=new Set();let frames=0;
       for(let job=0;job<4;job++){
         begin(job);back();s.level=40;stats();enter(0,16);fog=0;notices=[];
         const books=[...Codex17.list(s)];
         for(let tier of [1,2])for(let path of [1,2])books.push(...School.list({...s,tier,lineage:{path}}));
         for(const a of books){
           if(seen.has(a.name))continue;
           seen.add(a.name);Tech23.decorate(a,job);
           if(!a.tech23)throw Error(a.name);
           shapes.add(a.tech23.shape);
           const e={...a,x:60,y:315,job,i:a.id,dur:a.span,dir:1,t:0,targets:a.tech23.times.map((v,i)=>({x:162+i*48,y:302}))};
           ctx.clearRect(0,0,860,370);
           for(const u of [.06,.47,.95,...a.tech23.times]){
             e.t=u;e.dir=u>.6?-1:1;e.x=u>.6?800:60;
             Art23.draw(ctx,e);frames++;
             if(!ctx.getTransform().isIdentity||ctx.globalAlpha!==1)throw Error(a.name+' render state')
           }
           if(a.id&&!ctx.getImageData(0,0,860,370).data.some(v=>v))throw Error(a.name+' invisible');
           if(a.id>3)Spell.draw(e);else FX.cast(c,e)
         }
       }
       return [seen.size,frames,shapes.size]
    }""")
    print('Unique spells, frames, shapes',a,flush=True)
    assert a[0]==164 and a[2]==12,a
    if '--photo' in sys.argv:
        print(ev("""()=>{
          begin(1);back();s.level=40;stats();enter(0,16);fog=0;notices=[];sc.drill.free=true;
          for(let i=0;i<15;i++){tick(1/90);t+=1/90}
          const id=5,spell=Spell.list()[id];
          if(!spell.tech23||!fire(id))throw Error('Missing combat hook');
          for(let i=0;i<Math.round(90*spell.span*.5);i++){tick(1/90);t+=1/90}
          render();return spell.name
        }"""))
        pg.screenshot(path=str(P/'sigil23.jpg'),type='jpeg',quality=97)
    assert not errors,errors
    b.close()
