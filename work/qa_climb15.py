from pathlib import Path
from playwright.sync_api import sync_playwright
from base64 import b64decode
P=Path(__file__).resolve().parent
O=P.parent/'outputs'
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='msedge',headless=True,args=['--mute-audio'])
 pg=b.new_page(offline=True,viewport={'width':1280,'height':720})
 err=[]
 pg.on('pageerror',lambda e:err.append(str(e)))
 pg.goto((O/'桃灯夜行.html').as_uri())
 pg.wait_for_function("typeof t!=='undefined'&&t>0")
 ev=pg.evaluate
 ev("window.requestAnimationFrame=()=>{}")
 pg.wait_for_timeout(90)
 def shot(name,body=''):
  stream=ev("()=>{"+body+";fog=0;notices=[];render();return canvas.toDataURL('image/jpeg',.94).split(',')[1]}")
  (P/(name+'15.jpg')).write_bytes(b64decode(stream))
  assert ev('validHero(s)') and not err,(name,err)
 ev("begin(0);back();enabled=false;live=3")
 shot('home')
 for key,panel in zip(['.','/','[',']'],['climb','raid','temper','hunt']):
  pg.keyboard.press(key)
  assert ev('menu')==panel,key
  shot(panel)
  pg.keyboard.press('Escape')
 ev("s.clear=48;for(let i=0;i<12;i++)s.intros[i]=true;enter(0,4,0,'summit')")
 shot('top')
 pg.keyboard.press('f')
 assert ev('sc.room')==12
 shot('kite')
 shot('bridge',"enter(0,12,0,'west');p.x+=157;sc.cam+=157;p.fx=p.x-69;")
 shot('echo',"enter(4,13,0,'link2')")
 shot('depth',"enter(11,13,0,'west')")
 shot('field',"enter(2,0,0,'summit')")
 shot('prey',"enter(1,1,0,'summit');sc.cam+=230")
 shot('combat',"enter(0,14);for(let i=0;i<68;i++)tick(1/90)")
 shot('bride',"""for(let m of sc.mobs)if(m.hp>0)hit(m,1e8,'',1);sc.mobs=sc.mobs.filter(m=>m.hp>0);Raid.tick(.05);
 for(let a of sc.raid.points){p.x=a.x;p.y=a.y;p.air=false;interact();Raid.tick(.05)}
 sc.floats=[];sc.sparks=[];p.chain=0;p.x=340;p.y=G;p.fx=275;p.fy=G;sc.cam=90;for(let i=0;i<70;i++)Raid.tick(.05)""")
 print('PASS real shortcuts and renders')
 ev("begin(0);back();enter(0,4,0,'summit');keys={};fire(1);for(let i=0;i<35;i++)tick(1/90)")
 assert ev('!p.air&&p.y===sc.climb.routes[0].at(-1).y&&p.x<sc.climb.points[0].x+136')
 ev("enter(0,4,0,'summit');keys={KeyD:true};fire(1);for(let i=0;i<24;i++)tick(1/90)")
 assert ev('p.x>sc.climb.points[0].x+136')
 ev("enter(0,12,0,'west');interact()")
 assert ev('sc.room===12&&validHero(s)')
 ev("enter(0,12,0,'bank2');interact()")
 assert ev('sc.room===12&&validHero(s)')
 ev("s.clear=48;for(let i=0;i<12;i++)s.intros[i]=true")
 print('PASS dash edge, deliberate dash and locked gates')
 print(ev("""()=>{
  let doors=0,reloads=0,lights=0;const eq=(ok,msg)=>{if(!ok)throw Error(msg+' / '+[sc.zone,sc.room,sc.branch,p.x,p.y,menu])};
  for(let z=0;z<12;z++){
   for(const [r,b] of [[0,0],[1,0],[2,0],[0,1],[1,2],[4,0],[12,0],[13,0]]){
    enter(z,r,b);const points=sc.climb.points.slice();render();
    for(const v of points){
     enter(z,r,b);p.x=v.x;p.y=v.y;move(.01);
     if(v.bit){
      const d=s.temper?.dust??3;interact();lights++;
      eq(s.temper.dust>d&&!Climb.near(),'lamp');
      save();const copy=JSON.parse(JSON.stringify(s));eq(validHero(copy),'save');
      loadSlot(slot,copy);eq(sc.room===r&&p.y===v.y&&p.x===v.x,'resume');reloads++
     }else{
      eq(!!Climb.near(),'missing');interact();doors++;
      eq(sc.zone===v.to[0]&&sc.room===v.to[1]&&sc.branch===(v.to[2]||0),'dest');
      eq(validHero(s),'save after gate')
     }
    }
   }
  }
  eq(s.climb.marks.every(n=>n===15),'72');
  let old=JSON.parse(JSON.stringify(s));for(let k of ['climb','raid','hunt','temper'])delete old[k];
  eq(validHero(old),'old');loadSlot(slot,old);eq(validHero(s),'migration');
  return {doors,reloads,lights}
 }"""))
 assert not err,err
 b.close()

