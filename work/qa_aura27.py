"""Offline Edge regression for sixteen sustained effects. --images emits a JPEG contact sheet on stdout."""
from base64 import b64encode
from pathlib import Path
import re
import sys
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parent
def stage(pg):
    if '--built' in sys.argv:
        pg.goto((ROOT.parent/'outputs'/'桃灯夜行.html').as_uri())
        return
    def read(name):
        return (ROOT/name).read_text('utf-8-sig')
    files=re.search("names='(.*?)'",read('build.py'))[1].split()
    for module in ('luster27','aura27'):
        if module not in files: files.insert(files.index('main'),module)
    atlas=','.join('"data:image/png;base64,'+b64encode((ROOT/f'art{i}.png').read_bytes()).decode()+'"' for i in range(10))
    scripts='\n'.join('<script>\n'+read(m+'.js')+'\n</script>' for m in files)
    body=read('shell.html').replace('/*ATLAS*/',atlas).replace('<!--MODULES-->',scripts)
    pg.route('**/qa-aura27.html',lambda route:route.fulfill(body=body,content_type='text/html;charset=utf-8'))
    pg.goto((ROOT/'qa-aura27.html').as_uri())

with sync_playwright() as pw:
    b=pw.chromium.launch(channel='msedge',headless=True,args=['--mute-audio'])
    pg=b.new_page(offline=True,viewport={'width':1280,'height':720})
    errors=[]
    pg.on('pageerror',lambda err:errors.append(str(err)))
    pg.add_init_script('window.requestAnimationFrame=()=>0;window.setInterval=()=>0')
    stage(pg)
    pg.wait_for_selector('#splash',state='detached')
    ev=pg.evaluate
    result=ev("""()=>{
      enabled=false;
      const sheet=document.createElement('canvas'), card=document.createElement('canvas');
      sheet.width=5*234;sheet.height=4*150;
      card.width=234;card.height=150;
      const film=sheet.getContext('2d'),ctx=card.getContext('2d',{willReadFrequently:true});
      const seen=new Set(), old=Display18.effects;
      for(let job=0;job<4;job++){
        begin(job);back();s.level=50;stats();Spell.bar();
        const book=Spell.list().slice(21,25);
        if(book.length!==4||book.some((a,i)=>a.id!==i+21||a.type!=='buff'))throw Error('wrong slots');
        const h={...p,x:117,y:132,dir:1,ifr:0};
        const combinations=[1,2,4,8,15,3,5,6,7,9,10,11,12,13,14];
        for(const [col,mask] of combinations.entries()){
          const spells=book.filter((a,i)=>mask&(1<<i)),before=JSON.stringify([spells,h]);
          function frame(q,age=2.7){
            Display18.effects=()=>q;
            ctx.clearRect(0,0,234,150);
            ctx.save();ctx.translate(1,2);ctx.globalAlpha=.6;
            const rnd=Math.random;
            try{
              Math.random=()=>{throw Error('rng')};
              Aura27.draw(ctx,h,age,spells);
            }finally{Math.random=rnd}
            if(ctx.globalAlpha!==.6||ctx.getTransform().e!==1||ctx.getTransform().f!==2)throw Error('canvas state');
            ctx.restore();
            const rgba=ctx.getImageData(0,0,234,150).data;
            let hash=0;
            for(let i=0;i<rgba.length;i+=4){
              if(!rgba[i+3])continue;
              if(i>=4*234*134&&rgba[i+3]>40)throw Error('warning overlap '+job+'/'+col);
              hash+=rgba[i+3]*(i>>>2);
            }
            return hash;
          }
          frame(2);const x=frame(2),y=frame(1);
          const off=frame(0),same=frame(2),changed=frame(2,3.12);if(!x||!y||x===y||off||Math.abs(same-x)>x*.003||changed===x)throw Error('quality or timing '+job+'/'+col+' '+[x,y,off,same,changed,h.job,Luster27.quality()]);
          if(JSON.stringify([spells,h])!==before)throw Error('mutation');
          seen.add(x);
          Display18.effects=old;
          if(col>4)continue;
          ctx.fillStyle=(job+col)%2?'#274148':'#152737';ctx.fillRect(0,0,234,150);
          Flourish.aura(ctx,h,2.7,spells);Aura27.draw(ctx,h,2.7,spells);drawHero(ctx,h.x,h.y,h,2.7,1.09);
          film.drawImage(card,234*col,150*job);
        }
      }
      if(seen.size!==60)throw Error('missing unique effect');
      return sheet.toDataURL('image/jpeg',.96);
    }""")
    if '--images' in sys.argv: print(result)
    ev("""()=>{
      const original=window.Aura27;
      window.auraChecks=[];
      window.Aura27={draw(...args){
        auraChecks.push([args[1].job,args[3].map(a=>a.id),!!args[4]]);
        return original.draw(...args);
      }};
      begin(1);back();s.level=50;stats();enter(0,0);back();p.x=600;p.ifr=0;fog=0;live=2;t=22;
      Spell.bar();s.spells.until.fill(s.play+50);render();
    }""")
    assert [1,[21,22,23,24],False] in ev('auraChecks'),ev('auraChecks')
    if '--images' in sys.argv: print(ev("canvas.toDataURL('image/jpeg',.76)"))
    ev("Preview21.open(23);t+=1.45;render()")
    assert [1,[23],True] in ev('auraChecks'),ev('auraChecks')
    if '--images' in sys.argv: print(ev("canvas.toDataURL('image/jpeg',.76)"))
    assert not errors,errors
    print("Aura27 OK, 16 individual and 44 stacked sets across three effect levels")
    b.close()
