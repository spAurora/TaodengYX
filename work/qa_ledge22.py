"""Exercise jump / balance / drop-through in the actual movement loop, offline in Edge."""
from pathlib import Path
import base64,sys
from playwright.sync_api import sync_playwright
P=Path(__file__).resolve().parent
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='msedge',headless=True,args=['--mute-audio'])
 pg=b.new_page(offline=True,viewport={'width':1280,'height':720})
 pg.add_init_script("window.requestAnimationFrame=()=>0")
 err=[];pg.on('pageerror',lambda e:err.append(str(e)))
 pg.goto((P.parent/'outputs/桃灯夜行.html').as_uri())
 pg.wait_for_selector('#splash',state='detached',timeout=15000)
 ev=pg.evaluate;ev('begin(2);back();enabled=false;fog=0;s.clear=48')
 ev("""()=>{
 window.ready22=(x)=>{
  Object.assign(p,{x,y:G,vy:0,air:false,hang:.1,jumps:0,drop:0,jumpBuffer:0,fx:x-68,fy:G,petCd:999,dir:1});
  sc.lift=sc.anchor=0;sc.cam=clamp(x-526,0,sc.width-W);keys={};
 };
 window.step22=()=>{move(1/90);sc.sparks=[]};
 window.jump22=(twice=false)=>{
  p.jumpBuffer=.13;step22();
  for(let i=0;i<160&&p.air;i++){if(twice&&i===34)p.jumpBuffer=.13;step22()}
 };
 window.visit22=(a,f=.5)=>{
  const x=a.x+Math.round(a.w*f);
  for(let twice of [false,true]){
   ready22(x);
   for(let k=0;k<3;k++){
    let before=p.y;jump22(twice);
    // Overshoot may land us on a higher branch. Try descending through it.
    for(let m=0;m<4&&p.y<a.y;m++){
      keys={KeyS:true};p.jumpBuffer=.14;step22();keys={};
      for(let j=0;j<160&&p.air;j++)step22()
    }
    if(p.y===a.y&&!p.air){for(let j=0;j<30;j++)step22();return p.y===a.y}
    if(p.y<=a.y||p.y>=before)break
   }
  }
  return false
 };
 window.snapshot22=(room,type,idx=0,zone=0)=>{
  enter(zone,room);const a=sc.ledges22.filter(v=>v.ledge22===type)[idx];if(!a)throw Error('missing '+type);
  if(![.5,.33,.67,.2,.8].some(v=>visit22(a,v)))throw Error('missed '+JSON.stringify(a));
  sc.cam=clamp(p.x-526,0,sc.width-W);p.fx=p.x-69;p.fy=p.y;fog=0;notices=[];render();
  return canvas.toDataURL('image/jpeg',.97).split(',')[1]
 }
}""")
 report=ev("""()=>{
  let scenes=0,jumps=0,walk=0,down=0,tot={},miss=[],blocked=[];
  for(let z=0;z<12;z++)for(const [r,b] of [[0,0],[1,0],[2,0],[0,1],[1,2],[4,0]]){
   enter(z,r,b);scenes++;let types=new Set();
   if(!sc.ledges22?.length)throw Error('empty '+sc.key);

   for(const a of sc.ledges22){
    const k=a.ledge22;tot[k]=(tot[k]||0)+1;types.add(k);
    if(!sc.ground22.includes(a))throw Error('not walkable');
    if(![.5,.3,.7,.1,.9].some(f=>visit22(a,f))){miss.push([z,r,b,k,a.x,a.y]);continue}
    jumps++;
    keys={KeyD:true};const x=p.x;for(let i=0;i<3;i++)step22();keys={};
    if(p.x>x&&p.y===a.y&&!p.air)walk++;
    keys={KeyS:true};p.jumpBuffer=.14;for(let j=0;j<14;j++)step22();keys={};
    if(p.air&&p.y>a.y+10)down++;else blocked.push([z,r,b,k,a.x,a.y,p.y])
   }
   if(!types.has('branch')||!types.has(r===4?'roof':'hut'))throw Error('types '+sc.key+' '+[...types].join(','));
   if(!validHero(s))throw Error('invalid save '+sc.key)
  }
  return {scenes,jumps,walk,down,tot,miss:miss.length,missed:miss.slice(0,12),blocked:blocked.slice(0,5)}
 }""");print(report,flush=True)
 if '--photo' in sys.argv:
  for file,args in [('ledge22',"0,'branch',0"),('eaves22',"4,'roof',1"),('hut22',"0,'hut',1")]:
   (P/(file+'.jpg')).write_bytes(base64.b64decode(ev('snapshot22('+args+')')))
 assert report["jumps"]==report["walk"]==report["down"]==sum(report["tot"].values()),report["missed"]
 assert not err,err
 b.close()
