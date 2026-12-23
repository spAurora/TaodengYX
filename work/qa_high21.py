"""Stone bridge, 127 zhang. Offline fault-injection test for missing perch surfaces.
Defaults to outputs/桃灯夜行.html. Use --baseline on a 2.0 copy to verify the fault.
--source overlays current perch.js/hudart.js/view.js onto --game in memory.
"""
from pathlib import Path
import argparse,base64
from playwright.sync_api import sync_playwright
P=Path(__file__).resolve().parent
ap=argparse.ArgumentParser()
ap.add_argument('--game',type=Path,default=P.parent/'outputs/桃灯夜行.html')
ap.add_argument('--source',action='store_true')
ap.add_argument('--baseline',action='store_true')
ap.add_argument('--photo',action='store_true')
o=ap.parse_args()
INIT="""()=>{
 enabled=false;begin(2);back();s.level=5;s.hard=true;stats();enter(0,0);
 const below=sc.platforms.find(a=>a.x===10371&&a.y===-696);
 const gate=sc.climb.points.find(a=>a.tag==='地');
 if(!below||!gate||gate.x!==10744)throw Error('unexpected fixture');
 Object.assign(p,{x:10392,y:below.y,fy:below.y,fx:10469,dir:-1,air:false,hurt:true,ifr:0});
 sc.cam=p.x-526;sc.lift=434-p.y;sc.anchor=G-p.y;sc.done=true;sc.wildKills=61;sc.untilNext=72;s.soul=85;s.hp=237;s.gold=1703;
 const m=sc.mobs.find(m=>m.gy===p.y&&Math.abs(m.home-p.x)<160);
 m.x=p.x+42;m.dir=-1;m.hp=Math.ceil(m.max/2);
 s.pots=9;Spell.switchTo(1);fog=shake=0;notices=[];
 window.surfaces=new Set();window.far21=new Set();
 const draw=c.drawImage;
 c.drawImage=function(b,...a){if(b instanceof HTMLCanvasElement&&b.width>=1100)far21.add(b);if(b instanceof HTMLCanvasElement&&b.height===120&&a[0]===-40&&a[1]===-44)surfaces.add(b);return draw.call(this,b,...a)};
 window.wipe=flag=>{for(const b of [...surfaces,...far21]){const g=b.getContext('2d');g.save();g.resetTransform();g.clearRect(0,0,b.width,b.height);g.restore();if(flag)b.dispatchEvent(new Event(flag))}};
 window.drawNow=()=>{notices=[];render()};
 window.resize=n=>{putLocal(slotKey+'pixels',String(n));Display18.restore();drawNow()};
 window.profile=()=>{
   const k=Display18.scale(),y=Math.round((p.y+sc.lift)*k),x=Math.round((below.x-sc.cam+80)*k);
   // The walkable lip is opaque gold. Check body pixels against the
   // same frame, with no clocks advanced, to reject lip-only recovery.
   const data=c.getImageData(x,y,Math.round(103*k),Math.round(14*k)).data;
   const stride=4*Math.round(103*k);let sum=0;for(let i=stride;i<data.length;i+=4)sum+=Math.abs(data[i]-data[i-stride])+Math.abs(data[i+1]-data[i+1-stride])+Math.abs(data[i+2]-data[i+2-stride]);
   return [sum,canvas.width,surfaces.size,p.x,p.y,sc.mobs.length]
 };
 window.capture=()=>{const shot=document.createElement('canvas');shot.width=1280;shot.height=720;shot.getContext('2d').drawImage(canvas,0,0,1280,720);return shot.toDataURL('image/jpeg',.97).split(',')[1]};
 resize(1280);
 return [profile(),Math.round((G-p.y)/10),gate.label]
}"""
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='msedge',headless=True,args=['--mute-audio'])
 page=b.new_page(offline=True,viewport={'width':3072,'height':1778})
 page.add_init_script("window.requestAnimationFrame=()=>0")
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 if o.source:
  import re
  html=o.game.read_text('utf8')
  for module,banner in [('perch','window.Perch='),('hudart','const Deck='),('view','function world(){')]:
   sections=html.split('<script>')
   at=next(i for i,v in enumerate(sections) if banner in v.split('</script>',1)[0])
   sections[at]=(P/(module+'.js')).read_text('utf8')+'</script>'+sections[at].split('</script>',1)[1]
   html='<script>'.join(sections)
  page.route('**/high21.html',lambda r:r.fulfill(body=html,content_type='text/html; charset=utf-8'))
  page.goto((P/'high21.html').as_uri())
 else:page.goto(o.game.resolve().as_uri())
 page.wait_for_selector('#splash',state='detached',timeout=12000)
 ev=page.evaluate
 print(ev(INIT))
 def shot(name):
  if o.photo:(P/(name+'.jpg')).write_bytes(base64.b64decode(ev("capture()")))
 def same(result,base):return abs(result[0]-base[0])<base[0]*.035 and result[1:]==base[1:]
 for n in [1280,3840,1920,960,2560]:
  ev('resize(%d)'%n)
  base=ev("profile()")
  assert base[1]==n and base[2]>1,base
  ev('wipe();drawNow()')
  page.wait_for_timeout(285)
  result=ev('drawNow();profile()')
  if o.baseline:
   if n==1280:shot('bridgeBug20')
   print('baseline after silent discard',base,result)
   assert not same(result,base)
   break
  assert same(result,base),('silent discard',n,base,result)
  for what in ['contextlost','contextrestored']:
   result=ev('wipe("%s");drawNow();profile()'%what)
   assert same(result,base),(what,n,base,result)
  assert ev("surfaces.size>0&&[...surfaces].every(b=>b.getContext('2d').getImageData(54,44,1,1).data[3]===255)")
  assert ev("far21.size>=3&&[...far21].every(b=>b.getContext('2d').getImageData(0,0,1,1).data[3]>0)")
  assert ev("""()=>{const k=Display18.scale();
    for(const x of [395,444,493,738,836]){
     const a=c.getImageData(Math.round((x-12)*k),Math.round(651*k),Math.round(24*k),Math.round(14*k)).data;
     let lit=0;for(let j=0;j<a.length;j+=4)if(Math.max(a[j],a[j+1],a[j+2])>72)lit++;
     if(lit<10*k*k)return false
    }
    return true}""")
  if n==1280:shot('bridge21')
  print('recovered',n,base)
 if not o.baseline:
  # Context unavailable for the entire frame: draw from paths directly.
  ev("for(const b of surfaces)b.getContext('2d').isContextLost=()=>true;wipe();drawNow()")
  vector=ev('profile()')
  assert vector[0]>base[0]*.65,('vector fallback',vector,base)
  ev("for(const b of surfaces)delete b.getContext('2d').isContextLost;drawNow()")
  assert ev("[p.x,p.y,sc.lift,Spell.page()]")==[10392,-696,1130,1]
  assert ev("move(1/90);!p.air&&p.y===-696")
  print('vector fallback',vector)
 assert not errors,errors
 b.close()
