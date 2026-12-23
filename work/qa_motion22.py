"""Offline live movement + interrupted paint and black-frame regression tests."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import sys, json
P=Path(__file__).resolve().parent
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='msedge',headless=True,args=['--mute-audio'])
 pg=b.new_page(offline=True,viewport={'width':1280,'height':720})
 errors=[]
 pg.on('pageerror',lambda err: errors.append(str(err)))
 pg.add_init_script('window.requestAnimationFrame=()=>0')
 pg.goto((P.parent/'outputs'/'桃灯夜行.html').as_uri())
 pg.wait_for_selector('#splash',state='detached',timeout=15000)
 ev=pg.evaluate
 ev("""()=>{
  begin(2);back();enabled=false;fog=0;
  const monitor=document.createElement('canvas');monitor.width=32;monitor.height=18;
  const sample=monitor.getContext('2d',{willReadFrequently:true});
  window.snap=()=>{
   sample.drawImage(canvas,0,0,32,18);
   let data=sample.getImageData(0,0,32,18).data,sum=0,lit=0;
   for(let j=0;j<data.length;j+=4){let v=data[j]+data[j+1]+data[j+2];sum+=v;if(v>145)lit++}
   return [lit,sum]
  };
  window.rollScene=(zone,room,width,frames)=>{
   putLocal(slotKey+'pixels',String(width));Display18.restore();s.clear=48;enter(zone,room);back();fog=0;
   let before=performance.now(),minLight=1e9;
   for(let i=0;i<frames;i++){
    p.ifr=20;keys={KeyD:true};
    if(i%30===8)p.jumpBuffer=.1;
    for(let j=0;j<5;j++)tick(1/75);
    if(i%31===10)dash();
    t+=1/15;
    if(i>0&&!(i%49))p.x=clamp(p.x+1500,100,sc.width-90);
    render();let lit=snap()[0];minLight=Math.min(minLight,lit);
    if(lit<24)throw Error('black moving frame '+[i,zone,room,width,lit])
   }
   return [width,frames,minLight,Math.round(p.x),Math.round(performance.now()-before)]
  }
 }""")
 print('travel [width,frames,min lit,x,ms]',flush=True)
 for args in [(0,0,960,166),(0,4,1280,92),(1,0,1920,69),(2,1,2560,22),(0,0,3840,16),(0,0,1280,72)]:
  print(ev("rollScene("+','.join(map(str,args))+")"),flush=True)
 outcome=ev("""()=>{
   const normal=window.drawTerrain,originalHud=hud;
   const before=snap();
   window.drawTerrain=()=>{throw new DOMException("Simulated raster failure","InvalidStateError")};
   let threw=false;
   try{render()}catch{threw=true}
   const failed=snap();window.drawTerrain=normal;
   if(threw)return {before,failed,threw};
   render();const ok=snap();
   hud=()=>{c.save();c.resetTransform();c.fillStyle='#000';c.fillRect(0,0,canvas.width,canvas.height);c.restore()};
   render();const blank=snap();hud=originalHud;render();
   const was=snap(),gone=c.canvas;
   gone.dispatchEvent(new Event('contextlost',{cancelable:true}));
   tick(.016);render();const recovered=snap();
   gone.dispatchEvent(new Event('contextrestored'));
   render();
   const complete=snap();
   canvas.dispatchEvent(new Event('contextlost',{cancelable:true}));
   const overlay=c.canvas.isConnected&&Frame22.blocked();
   render();canvas.dispatchEvent(new Event('contextrestored'));
   const resumed=!c.canvas.isConnected&&!Frame22.blocked();
   return {before,failed,ok,blank,was,recovered,restored:snap(),complete,overlay,resumed,threw,valid:validHero(s)}
 }""")
 print(outcome,flush=True)
 if '--baseline' in sys.argv:assert outcome['threw']
 else:
  assert not outcome['threw'] and outcome['valid'] and not errors,errors
  assert outcome['failed']==outcome['before'] and outcome['blank']==outcome['ok']
  assert outcome['overlay'] and outcome['resumed'] and outcome['restored']==outcome['complete']
  assert min(outcome[k][0] for k in ['recovered','restored','was'])>30
  print('PASS moving, interrupted painting, opaque black, context loss/restore')
 b.close()
