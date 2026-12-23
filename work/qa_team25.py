"""Render checks against real Raid25 snapshots. --source runs without repackaging. --photo saves the raid view."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import base64,re,sys
P=Path(__file__).resolve().parent

def source(pg):
    names=re.search(r"names='(.*?)'",(P/'build.py').read_text('utf8'))[1].split()
    for m in ('raid25','team25','party25','coop25'):
        if m not in names:names.append(m)
    atlas=','.join('"data:image/png;base64,'+base64.b64encode((P/f'art{i}.png').read_bytes()).decode()+'"' for i in range(10))
    js='\n'.join('<script>\n'+(P/(m+'.js')).read_text('utf-8-sig')+'\n</script>' for m in names)
    page=(P/'shell.html').read_text('utf8').replace('/*ATLAS*/',atlas).replace('<!--MODULES-->',js)
    pg.route('**/shell.html',lambda r:r.fulfill(body=page,content_type='text/html; charset=utf-8'))
    pg.goto((P/'shell.html').as_uri())

TEST=r"""()=>{
 function ok(x,msg){if(!x)throw Error(msg)}
 let hits=0,casts=0,n=0;
 const oldHit=Resonance.hit25,oldCast=Resonance.cast;
 Resonance.hit25=()=>hits++;Resonance.cast=()=>casts++;enabled=true;
 function paint(q,seat=0){
  const before=JSON.stringify(q);const tr=c.getTransform().toString();
  Team25.draw(q,seat,52);
  ok(before===JSON.stringify(q),'mutated snapshot');ok(tr===c.getTransform().toString(),'context leaked');n++
 }
 for(let job=0;job<4;job++){
  const w=Raid25.create(job,(job+1)%4,job%3);Team25.reset();
  w.step(.04,16,32);paint(w.snap(),1);
  for(let k=0;k<9;k++){
   const q=w.snap();
   q.fx=[{id:k+1,x:523,y:576,X:860,Y:576,kind:k,owner:0,dir:1,t:.54}];
   q.sparks=[{id:k+1,x:860,y:576,v:300,t:.3,side:0}];
   q.players[0].cd[k]=.21;
   paint(q);paint(q,1);
   ok(hits===job*9+k+1&&casts===hits,'audio dedup '+hits+' / '+casts);
  }
  const q=w.snap();q.players[1].down=true;q.players[1].revive=.44;q.players[0].help=true;
  q.zones=Array.from({length:5},(_,i)=>({x:182+i*220,y:576,w:190,h:342,kind:i,live:i>=2,t:.31}));
  paint(q);
  q.done=1;paint(q);q.done=2;paint(q,1)
 }
 Resonance.hit25=oldHit;Resonance.cast=oldCast;enabled=false;
 const boss=[],mask=511<<6;
 for(let z=0;z<3;z++){
  Team25.reset();
  const w=Raid25.create(1,2,z);
  for(let j=0;j<1200;j++){
   w.step(.125,mask,mask);const q=w.snap();
   if(j===1||j===16||j===52||q.done)paint(q);
   if(q.done)break;
   if(q.wave===3&&q.zones.some(a=>!a.live&&a.t>.33)){
    paint(q,1);boss.push(z);break
   }
  }
 }
 ok(boss.length===3,'boss scenes '+boss);
 return {frames:n,hits,casts,boss}
}"""
INTEGRATED=r"""()=>{
 // Only replace transport. Feed the actual DOM key listeners and paint the real lobby, battle and results.
 const Net=Party25,w=Raid25.create(1,2,1);let last=-1;
 const room={phase:'game',host:true,ping:33,state:()=>w.snap(),late:()=>false,
   step(dt,mask){last=mask},rematch(){},close(){}};
 function key(code,on){
  window.dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code,cancelable:true}))
 }
 window.Party25={create:()=>room};
 key('F9',1);key('F9',0);clicks=[];Coop25.draw();
 const start=clicks.find(b=>b.x===764&&b.w===398&&b.h===56);
 if(!start)throw Error('lobby controls missing');start.fn();
 const keys=['KeyJ','KeyK','KeyL','KeyU','KeyI','KeyO','Digit7','Digit8','Digit9','KeyF','KeyH'];
 for(let i=0;i<keys.length;i++){
  const k=keys[i];key(k,1);Coop25.update(1/60);
  if(last!==(1<<(6+i)))throw Error(k+' mask '+last);
  key(k,0);Coop25.update(1/60);if(last!==0)throw Error('release '+k)
 }
 key('ControlLeft',1);key('ArrowUp',1);Coop25.update(1/60);
 if(last!==16)throw Error('jump '+last);
 key('ArrowUp',0);key('ControlLeft',0);
 Team25.reset();enabled=false;
 const mask=511<<6;
 let photo=null;
 for(let j=0;j<1500;j++){
  w.step(.0625,mask,mask);const q=w.snap();
  if(!photo&&q.wave===3&&q.zones.some(a=>!a.live&&a.t>.40)){
   clicks=[];Coop25.draw();photo=c.canvas.toDataURL('image/jpeg',.96).split(',')[1]
  }
  if(q.done)break
 }
 if(!photo)throw Error('Missing scene');
 w.step(180,0,0);room.phase='result';clicks=[];Coop25.draw();
 if(!clicks.some(b=>b.y===483&&b.x===404))throw Error('rematch missing');
 Coop25.close();Coop25.close();window.Party25=Net;
 return photo
}"""
with sync_playwright() as pw:
    b=pw.chromium.launch(channel='msedge',headless=True,args=['--mute-audio'])
    pg=b.new_page(offline=True,viewport={'width':1280,'height':720})
    errors=[];pg.on('pageerror',lambda e:errors.append(str(e)))
    pg.add_init_script('window.requestAnimationFrame=()=>0;window.setInterval=()=>0')
    if '--source' in sys.argv:source(pg)
    else:pg.goto((P.parent/'outputs/桃灯夜行.html').as_uri())
    assert not errors,errors
    pg.wait_for_selector('#splash',state='detached',timeout=15000)
    print(pg.evaluate(TEST))
    photo=pg.evaluate(INTEGRATED)
    print('Coop25 lobby, real keyboard events, controls, boss and result UI passed')
    if '--photo' in sys.argv:(P/'team25.jpg').write_bytes(base64.b64decode(photo))
    assert not errors,errors
    b.close()
