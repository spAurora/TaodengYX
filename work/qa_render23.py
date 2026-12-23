"""Offline rendering benchmark. Same route, seed and input for all game versions.
Usage: python work/qa_render23.py [--game path] [--frames 40] [--mode auto|native|speed] [--photo]
"""
from playwright.sync_api import sync_playwright
import argparse,json,base64
from pathlib import Path
P=Path(__file__).resolve().parent
ap=argparse.ArgumentParser()
ap.add_argument('--game',type=Path,default=P.parent/'outputs'/'桃灯夜行.html')
ap.add_argument('--frames',type=int,default=40)
ap.add_argument('--mode',choices=['auto','native','speed'],default='auto')
ap.add_argument('--photo',action='store_true')
args=ap.parse_args()
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='msedge',headless=True,args=['--mute-audio'])
 pg=b.new_page(offline=True,viewport={'width':1920,'height':1080})
 pg.add_init_script("window.requestAnimationFrame=()=>0;let seed23=42;Math.random=()=>((seed23=Math.imul(seed23,1664525)+1013904223>>>0)/4294967296)")
 errors=[];pg.on('pageerror',lambda e:errors.append(str(e)))
 pg.goto(args.game.resolve().as_uri())
 pg.wait_for_selector('#splash',state='detached')
 ev=pg.evaluate
 print(pg.title(),b.version,flush=True)
 ev("""()=>{enabled=false;begin(2);back();s.clear=48; s.level=30;stats();
 window.bench23=(w,room,n,mode)=>{
    putLocal(slotKey+'pixels',String(w));Display18.restore();
    if(typeof Render23!=='undefined')Render23.set(mode);
    enter(0,room);back();fog=0;p.ifr=90;p.x=2150;sc.cam=p.x-526;keys={KeyD:true};
    const times=[],panel=[],body=[],sim=[],compose=[],visible=canvas.getContext('2d');
    let worldT=0,hudT=0;
    const scene=world,ui=hud,beginHeld=Frame22.held();
    world=()=>{let start=performance.now();scene();worldT=performance.now()-start};
    hud=()=>{let start=performance.now();ui();hudT=performance.now()-start};
    try{
     for(let k=-62;k<n;k++){
       const a=performance.now(); t+=1/45;tick(1/90);tick(1/90);const b=performance.now();render();
       if(k>=0){
        const d=performance.now()-b;
        times.push(d);body.push(worldT);panel.push(hudT);sim.push(b-a);compose.push(d-worldT-hudT)
       }
     }
    }finally{world=scene;hud=ui}
    const check=visible.getImageData(Math.round(w*.09),Math.round(w*84/1280),Math.round(.18*w),1).data;
    if(!check.some((v,i)=>i%4!==3&&v>150)||beginHeld!==Frame22.held()||w!==canvas.width)throw Error('presentation failed');
    const round=x=>+x.toFixed(2),q=(a,f=.5)=>round(a.sort((a,b)=>a-b)[Math.floor(a.length*f)]);
    const sceneWidth=typeof Render23==='undefined'?w:Render23.info().worldWidth;
    return {w,room,sceneWidth,median:q(times),p95:q(times,.95),sceneSubmit:q(body),hudSubmit:q(panel),flushAndCopy:q(compose),tick:q(sim),n,mode};
 }
 }""")
 for w,room in [(1280,0),(1920,0),(2560,0),(3840,0),(3840,4)]:
  print(json.dumps(ev("a=>bench23(...a)",[w,room,args.frames,args.mode])),flush=True)
  if args.photo and w==3840 and not room:
   (P/'render23.jpg').write_bytes(base64.b64decode(ev("canvas.toDataURL('image/jpeg',.94).split(',')[1]")))
 assert not errors,errors
 b.close()
