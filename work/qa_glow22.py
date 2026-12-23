"""Offline Edge checks for the live renderer and interactive glow comparison.
Use --bundled to test the generated chart; --photo saves the documentation image.
"""
import sys,base64
from pathlib import Path
from playwright.sync_api import sync_playwright
P=Path(__file__).resolve().parent
with sync_playwright() as pw:
 b=pw.chromium.launch(channel="msedge",headless=True,args=["--mute-audio"])
 pg=b.new_page(offline=True,viewport={'width':1500,'height':900})
 errors=[]
 pg.on("pageerror",lambda e:errors.append(str(e)))
 if '--bundled' in sys.argv: pg.goto((P.parent/'outputs/强化光效图谱.html').as_uri()+'?still')
 else:
  src=(P/'forge_preview.html').read_text('utf8').replace('<script src="hero.js"></script>','<script>'+(P/'costume20.js').read_text('utf8')+'\n'+(P/'hero.js').read_text('utf8')+'</script>')
  pg.set_content(src)
 ev=pg.evaluate
 ev("hold=true;t=2.23;chooseSlot(0)")
 assert not errors,errors
 def shot():
  if '--photo' not in sys.argv:return
  (P/'glow22.jpg').write_bytes(base64.b64decode(ev("b.toDataURL('image/jpeg',.96).split(',')[1]")))
 shot()
 pg.mouse.click(900,55)
 assert ev('slot===4')
 pg.keyboard.press('ArrowLeft')
 assert ev('rank===9&&actors[3][4].ranks.every(v=>v===9)')
 pg.keyboard.press('Enter')
 assert ev('pose===1')
 pg.keyboard.press('Space')
 pg.wait_for_function('!hold&&t>2.23')
 pg.keyboard.press('Space')
 assert ev('hold')
 pg.keyboard.press('Enter')
 assert ev('pose===2&&actors.every(row=>row.every(a=>a.attack>0))')
 pg.keyboard.press('ArrowDown')
 assert ev('slot===0')
 assert not errors,errors
 data=ev("""()=>{
  const o=document.createElement('canvas');o.width=330;o.height=223;
  const c=o.getContext('2d',{willReadFrequently:true}),out=[];
  const face=[0,1,2,3].map(job=>({job,dir:1,items20:[{level:29},{level:29},{level:29},{level:29}]}));
  function pixels(p,t){
   c.clearRect(0,0,o.width,o.height);drawHero(c,147,164,p,t,1);
   if(!c.getTransform().isIdentity||c.globalAlpha!==1)throw Error('render state');
   return c.getImageData(0,0,o.width,o.height).data
  }
  for(const model of face)for(let piece=0;piece<4;piece++){
   const result=[];
   for(const rank of [1,3,5,7,10]){
    const ranks=[0,0,0,0];ranks[piece]=rank;
    const p={...model,ranks,rank:ranks[0]};
    let right=0,left=0,sum=0;
    for(let j=0;j<6;j++){
     const time=1.1+j*.37;
     const plain=pixels(model,time),glow=pixels(p,time);
     for(let a=3;a<plain.length;a+=4)if(glow[a]>65&&plain[a]<10){
      const x=(a>>2)%o.width-147;
      left=Math.min(left,x);right=Math.max(right,x);sum++
     }
    }
    result.push({width:right-left,area:Math.round(sum/6)})
   }
   out.push([model.job,piece,result])
  }
  for(const model of face)for(let r=0;r<=10;r++){
   const p={...model,rank:r,ranks:[r,r,r,r]};
   for(let i=0;i<28;i++){
    p.attack=i/28;p.dir=i<14?1:-1;p.combo=r%3;p.run=r%2;p.air=r%3===0;p.dash=r===8;
    drawHero(c,120+2*i,152,p,1+i/60,1.09);
    if(!c.getTransform().isIdentity||c.globalAlpha!==1)throw Error('motion state')
   }
  }
  return out
 }""")
 assert not errors,errors
 for j,i,a in data:
  print(j,i,'width',[q['width'] for q in a],'area',[q['area'] for q in a])
 for j,i,a in data:
  assert a[-1]['area']>a[1]['area']*2 and a[-1]['width']>a[1]['width'],(j,i,a)
 print('PASS 4 jobs, 4 independent slots, 11 ranks; 1232 attack frames; keyboard and mouse controls')
 b.close()
