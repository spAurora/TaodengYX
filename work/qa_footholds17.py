"""Offline Edge checks for platform landings, route compatibility and parallax.

The default checks the packaged game. --source runs the same checks from the
in-progress JS modules without writing an HTML file. --motion-only also works
on a 1.6 package and gives a baseline for the first boss and first road.
"""
import argparse
from pathlib import Path
from playwright.sync_api import sync_playwright

WORK = Path(__file__).resolve().parent
GAME = WORK.parent / "outputs" / "桃灯夜行.html"

# Advance the game's actual input and movement code for 11 seconds in each
# direction. Keep animation time fixed for the raster comparison to isolate
# camera-induced motion. No enemies or ground are drawn in this measurement.
MOTION = r"""async()=>{
 await ready;enabled=false;begin(0);back();s.clear=48;stats();
 const report=[];
 for(const room of [3,0]){
  enter(0,room);keys={KeyD:true};p.petCd=999;
  const tick=1/90,frozen=4.125;
  let sum=0,changed=0,pairs=0,reversals=0,lastCam=0,prev=null;
  let longest=0;
  const im=document.createElement('canvas');im.width=320;im.height=136;
  const a=im.getContext('2d',{willReadFrequently:true});
  let calls=[],old=c.drawImage;
  c.drawImage=function(image,...args){if(args.length===4&&args[2]>=1280)calls.push(args[0]);return old.call(this,image,...args)};
  const statsBy=[];
  for(let j=0;j<=1980;j++){
   if(j===990)keys={KeyA:true};
   move(tick);
   if(sc.lift!==0||p.y!==576)throw Error('unexpected lift');
   const dx=sc.cam-lastCam;if(Math.abs(dx)>longest)longest=Math.abs(dx);
   if(dx*(j>1020?-1:1)<-.1&&(j<990||j>1020))reversals++;
   lastCam=sc.cam;
   if(j%9)continue;
   c.fillStyle='#16212a';c.fillRect(0,0,1280,720);
   calls=[];Horizon.draw(c,sc,frozen);Vista.back();Landmarks.draw(c,sc,frozen);
   a.drawImage(canvas,0,0,1280,544,0,0,320,136);const px=a.getImageData(0,0,320,136).data;
   if(prev){
    let n=0,acc=0;
    for(let k=0;k<px.length;k+=4){let delta=(Math.abs(px[k]-prev[k])+Math.abs(px[k+1]-prev[k+1])+Math.abs(px[k+2]-prev[k+2]))/3;acc+=delta;if(delta>12)n++}
    sum+=acc/(px.length/4);changed+=n/(px.length/4);pairs++;
   }
   prev=px;statsBy.push({cam:sc.cam,pos:calls})
  }
  c.drawImage=old;
  const span=Math.max(...statsBy.map(a=>a.cam));
  report.push({room,camera:Math.round(span),turned:reversals,worstFrameMove:+longest.toFixed(3),layers:[0,1,2].map(i=>Math.round(Math.max(...statsBy.map(a=>a.pos[i]))-Math.min(...statsBy.map(a=>a.pos[i])))),changedPct:+(changed*100/pairs).toFixed(3),rgb:+(sum/pairs).toFixed(3)});
 }
 return report
}"""

LANDINGS = r"""async()=>{
 await ready;enabled=false;begin(0);back();s.clear=48;stats();
 let jumps=0,errors=[],oldLow=0,total=0,streets=0,oldTall=0,bands=[0,0,0],boss=0,smallest=9999,wideBefore=0,wideAfter=0;
 const mid=v=>v.x+v.w/2, rounds=[ [0,0],[1,0],[2,0],[0,1],[1,2],[3,0] ];
 const big=arr=>arr.filter(v=>v.y>G-160&&!v.highway).sort((a,b)=>a.x-b.x).filter((v,i,a)=>i&&v.x-a[i-1].x-a[i-1].w>175).length;
 const check=(ok,k)=>{if(!ok)errors.push([sc.zone,sc.room,sc.branch,k])};
 for(let z=0;z<12;z++)for(const [r,b] of rounds){
   enter(z,r,b);
   const deck=sc.footholds,orig=sc.platforms.slice(0,-deck.length);
   check(deck.length>0,'empty');check(validHero(s),'save');
   for(const a of sc.fells?.all||[])check(sc.platforms[a.index]===a,'fells index');
   let before=sc.platforms.length;Footholds.setup();check(before===sc.platforms.length,'not idempotent');
   if(r<3){
     streets++;oldLow+=orig.filter(v=>v.y>G-160&&!v.highway).length;
     oldTall+=orig.filter(v=>!v.highway).length;
     total+=deck.length;smallest=Math.min(smallest,deck.length);
     wideBefore+=big(orig);wideAfter+=big(sc.platforms)
   }else boss+=deck.length;
   for(const a of deck){
    if(r<3)bands[a.foot-1]++;
    check(a.x>0&&a.x+a.w<=sc.width,'bounds');
    check(sc.ports.every(v=>Math.abs(v.x-mid(a))>a.w/2+120),'gate');
    for(const v of [...sc.lamps,sc.shrine,sc.chest,sc.ward])if(v)check(Math.abs(mid(a)-v.x)>=a.w*.5+84||Math.abs(a.y-v.y)>=187,'quest');
    const from=a.foot===1?null:sc.platforms[a.base],target=mid(a);
    p.x=from?clamp(target,from.x+14,from.x+from.w-14):target;
    p.y=from?.y??G;p.hang=.1;p.vy=0;p.air=false;p.jumps=0;p.jumpBuffer=.14;
    p.petCd=999;p.stride=0;sc.lift=Math.max(0,434-p.y);sc.cam=clamp(p.x-525,0,sc.width-1280);
    for(let i=0;i<106;i++){
     keys={KeyA:p.x-target>3,KeyD:target-p.x>3};move(1/90);if(!p.air)break
    }
    jumps++;
    check(!p.air&&p.y===a.y&&Math.abs(p.x-target)<a.w/2+6,['jump',from,a,Math.round(p.x),p.y])
   }
 }
 return {streets,oldLow,oldTall,total,bands,smallest,wideBefore,wideAfter,boss,jumps,failures:errors.length,sample:errors.slice(0,3)}
}"""


# A full jump can naturally reach the step above the intended low landing.
# In this case use the normal S + Space control to come back down.
CROSSINGS = r"""async()=>{
 await ready;enabled=false;begin(0);back();
const out={controlledDrop:0,all:0,fails:0,examples:[]},mid=v=>v.x+v.w/2;
s.clear=48;stats();
for(let z=0;z<12;z++)for(const [r,b] of [[0,0],[1,0],[2,0],[0,1],[1,2],[3,0]]){
 enter(z,r,b);const low=sc.platforms.filter(v=>v.y>G-160&&!v.highway).sort((a,b)=>a.x-b.x);
 for(let j=1;j<low.length;j++){
  const a=low[j-1],v=low[j];if(!a.foot&&!v.foot)continue;
  for(const [f,h] of [[a,v],[v,a]]){
   out.all++;let target=mid(h),pass=false;
   for(const delta of [16,48,72]){
    p.x=clamp(target,f.x+delta,f.x+f.w-delta);p.y=f.y;p.hang=.1;p.vy=0;p.air=false;p.jumps=0;p.jumpBuffer=.14;p.petCd=999;p.stride=0;
    for(let i=0;i<108;i++){keys={KeyA:p.x-target>3,KeyD:target-p.x>3};move(1/90);if(!p.air)break}
    let drops=0;
    while(!p.air&&p.y<h.y&&drops<2){
     keys={KeyS:true};p.jumpBuffer=.14;drops++;
     for(let m=0;m<80;m++){
      keys={KeyS:true,KeyA:p.x-target>3,KeyD:target-p.x>3};move(1/90);if(!p.air)break
     }
    }
    if(!p.air&&p.y===h.y&&Math.abs(p.x-target)<h.w/2+6){if(drops)out.controlledDrop++;pass=true;break}
   }
   if(!pass){out.fails++;if(out.examples.length<4)out.examples.push([[z,r,b],f,h,p.x,p.y])}
  }
 }
}
return out
}"""

def open_source(page):
    page.goto((WORK / 'shell.html').as_uri())
    page.evaluate("""async()=>Promise.all(Array.from({length:10},async(_,i)=>{
      const a=new Image();a.src='art'+i+'.png';await a.decode();images[i]=a
    }))""")
    names = (WORK/'build.py').read_text(encoding='utf-8-sig').split("names='")[1].split("'")[0].split()
    # The source mode exercises the module in isolation if the package script
    # hasn't picked it up yet. Never patch the packaged HTML during QA.
    if 'footholds' not in names:
        names.insert(names.index('battle'), 'footholds')
    for name in names:
        js = (WORK/f'{name}.js').read_text(encoding='utf-8-sig')
        if name == 'battle' and 'Footholds.setup(' not in js:
            js = js.replace('Fells.setup(land);','Fells.setup(land);Footholds.setup();')
        if name == 'view' and 'Footholds.draw(' not in js:
            js = js.replace('if(sc.climb){Perch.draw','Footholds.draw(c,sc,live);if(sc.climb){Perch.draw')
        page.add_script_tag(content=js)


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('game',type=Path,nargs='?',default=GAME)
    cli.add_argument('--source',action='store_true')
    cli.add_argument('--motion-only',action='store_true')
    cli.add_argument('--routes',action='store_true',help='also run qa_steps15 and qa_steps16')
    args = cli.parse_args()
    errors = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel='msedge',headless=True)
        page = browser.new_page(offline=True,viewport={'width':1280,'height':720})
        page.on('pageerror',lambda err: errors.append(str(err)))
        page.add_init_script('window.requestAnimationFrame=()=>{}')
        if args.source:
            open_source(page)
        else:
            page.goto(args.game.resolve().as_uri())
        motion = page.evaluate(MOTION)
        print('camera', motion)
        if not args.motion_only:
            arena, road = motion
            if arena['layers'] != [0,0,0] or arena['changedPct']>.01:
                errors.append('arena background moves')
            if any(m['camera']<3500 or m['turned'] for m in motion):
                errors.append('camera movement or reversal')
            if road['layers'][2]/road['camera']>.08:
                errors.append('bank scroll rate above 8 percent')
            result = page.evaluate(LANDINGS)
            print('landings',result)
            if result['failures'] or result['smallest']<12 or result['wideAfter']>=result['wideBefore']*.5:
                errors.append('accessibility or density')
        if args.routes:
            if not args.motion_only:
                crossings = page.evaluate(CROSSINGS)
                print('low crossings',crossings)
                if crossings['fails']:
                    errors.append('disconnected low steps')
            for name in ['qa_steps15.py','qa_steps16.py']:
                js = (WORK/name).read_text(encoding='utf-8-sig').split('TEST = r"""')[1].split('"""')[0]
                result = page.evaluate(js,False)
                print(name, result['statsBy'])
                errors.extend(result['errors'])
        browser.close()
    if errors:
        raise SystemExit(str(errors[:6]))


if __name__=='__main__':
    main()
