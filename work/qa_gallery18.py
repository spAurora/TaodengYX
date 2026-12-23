from pathlib import Path
from playwright.sync_api import sync_playwright
from base64 import b64decode
import sys
P=Path(__file__).resolve().parent
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='msedge',headless=True)
 pg=b.new_page(offline=True,viewport={'width':1280,'height':720})
 err=[]
 pg.on('pageerror',lambda e:err.append(str(e)))
 pg.goto((P.parent/'outputs/桃灯夜行.html').as_uri())
 pg.wait_for_function("typeof t!=='undefined'&&t>0")
 ev=pg.evaluate
 ev("window.requestAnimationFrame=()=>{}")
 pg.wait_for_timeout(100)
 ev("begin(0);back();enabled=false;fog=0;render()")
 pg.keyboard.press('Backslash')
 ev("render()")
 pg.mouse.click(784,159)
 ev("render()")
 assert ev("menu==='armory'&&clicks.some(x=>x.x===454&&x.y===254)")
 pg.mouse.click(1056,406)
 ev("render()")
 if '--image' in sys.argv:
  (P/'gallery18.jpg').write_bytes(b64decode(ev("canvas.toDataURL('image/jpeg',.96).split(',')[1]")))
 print(ev("""()=>{
  const pick=(x,y)=>{const target=clicks.find(a=>a.x===x&&a.y===y);if(!target)throw Error(x+','+y);target.fn();render()};
  const hash=()=>{let h=13;for(const v of c.getImageData(205,309,191,191).data)h=Math.imul(h^v,16777619);return h};
  let n=0;
  for(let k=0;k<7;k++){
   pick(164+137*k,203);
   const seen=new Set();
   for(let j=0;j<12;j++){
    pick(454+j%6*111,254+Math.floor(j/6)*111);
    for(let l=0;l<5;l++){pick(454+l*133,511);seen.add(hash());n++}
   }
   if(seen.size!==60)throw Error('Repeated '+k+' '+seen.size)
  }
  pick(175,572);pick(261,572);pick(347,572);
  return n+' gallery choices validated'
 }"""))
 assert not err,err
 b.close()
