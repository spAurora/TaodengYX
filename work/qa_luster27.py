"""Exercise the shipped game offline. --gallery captures four skill previews at real action times."""
from pathlib import Path
import argparse,base64
from playwright.sync_api import sync_playwright

P=Path(__file__).resolve().parent
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('--game',type=Path,default=P.parent/'outputs'/'桃灯夜行.html')
parser.add_argument('--gallery',type=Path)
args=parser.parse_args()

with sync_playwright() as pw:
 browser=pw.chromium.launch(channel='msedge',headless=True,args=['--mute-audio'])
 pg=browser.new_page(offline=True,viewport={'width':1280,'height':720})
 errors=[]
 pg.on('pageerror',lambda e:errors.append(str(e)))
 pg.add_init_script('window.requestAnimationFrame=()=>0;window.setInterval=()=>0')
 pg.goto(args.game.resolve().as_uri())
 pg.wait_for_selector('#splash',state='detached',timeout=25000)
 ev=pg.evaluate
 ev("""()=>{
  window.choose27=(job,id,branch=0)=>{
   enabled=false;slot=job;begin(job);back();s.level=50;stats();enter(0,16);fog=0;notices=[];
   Preview21.open(id);
   for(let j=0;j<branch;j++){clicks=[];Preview21.panel();clicks.find(a=>a.x===938&&a.y===512).fn()}
  };
  window.quality27=(k,remote=false)=>{putLocal(slotKey+(remote?'allyEffects27':'effects27'),''+k);Display18.restore()};
  window.stage27=(job,id,age,route=0)=>{
    choose27(job,id,route);t+=.28+age;render()
  };
  window.canvas27=(w,h)=>{
    const a=document.createElement('canvas');a.width=w;a.height=h;return a
  };
  window.grid27=(rows,n=2,w=800,h=300)=>{
   const a=canvas27(n*w,Math.ceil(rows.length/n)*h),g=a.getContext('2d');
   g.fillStyle='#031621';g.fillRect(0,0,a.width,a.height);
   for(let i=0;i<rows.length;i++){
    const [job,id,age,route=0]=rows[i],x=(i%n)*w,y=Math.floor(i/n)*h;
    let name='';
    const orig=Luster27.cast;
    Luster27.cast=(c,e,...rest)=>{name=e.name;orig(c,e,...rest)};
    try{stage27(job,id,age,route)}finally{Luster27.cast=orig}
    g.drawImage(canvas,59,138,828,310,x+2,y+2,w-4,h-4);
    const label=jobs[job]+'   ·   '+(name||Spell.list()[id]?.name);
    const f=Math.max(13,Math.round(w*.028));
    g.font='bold '+f+'px Microsoft YaHei';g.textBaseline='top';
    g.fillStyle='#061522e8';g.beginPath();g.roundRect(x+10,y+9,g.measureText(label).width+f*1.5,f*1.72,6);g.fill();
    g.fillStyle='#ffdf93';g.fillText(label,x+10+f*.75,y+9+.33*f)
   }
   return a.toDataURL('image/jpeg',.97).split(',')[1]
  };
 }""")
 print(ev("""()=>{
  if(Display18.effects()!==2||Display18.effects(true)!==1)throw Error('wrong default quality');
  const scratch=canvas27(460,180),g=scratch.getContext('2d',{willReadFrequently:true});
  const orig=Luster27.cast,all=new Set(),observed=new Set(),jobSets=[0,0,0,0];
  const hash=()=>{
   const p=new Uint32Array(g.getImageData(0,0,460,180).data.buffer);
   let n=0;for(const x of p)if(x)n=Math.imul(n^x,16777619);return n
  };
  let action,seen=0,frames=0,pulses=0;
  function sample(e,dir){
   g.resetTransform();g.clearRect(0,0,460,180);g.translate(230,130);g.scale(.24,.24);g.globalAlpha=.82;
   const before=g.getTransform().toString(),alpha=g.globalAlpha;
   orig(g,{...e,dir},false,true);
   if(g.getTransform().toString()!==before||alpha!==g.globalAlpha)throw Error('canvas leak '+e.name);
   return hash()
  }
  Luster27.cast=(ctx,e,remote,preview)=>{
   orig(ctx,e,remote,preview);if(!preview)return;
   action=e;seen++;
   const key=e.job+'/'+e.name;
   if(observed.has(key)||e.t<.25)return;
   const right=sample(e,1),left=sample(e,-1);
   if(right&&left){
    // Compare repeat draws after the first cross-canvas texture upload.
    const again=sample(e,1);
    if(again!==sample(e,1))throw Error('unstable '+key);
    observed.add(key);jobSets[e.job]++
   }
  };
  try{
   for(let j=0;j<4;j++){
    choose27(j,0);Preview21.close();
    for(let i=0;i<30;i++){
     Preview21.open(i);
     for(let k=0;k<(i<25?1:i<27?2:4);k++){
      if(k)clicks.find(a=>a.x===938&&a.y===512).fn();
      action=null;
      for(const dt of [.34,.11,.09,.14,.19,.19,.30]){
       clicks=[];t+=dt;Preview21.panel();frames++
      }
      if(!action)throw Error('missing action '+j+'/'+i);
      all.add(j+'/'+action.name)
     }
     Preview21.close()
    }
   }
  }finally{Luster27.cast=orig}
  for(const key of all)if(!observed.has(key))throw Error('missing pixels '+key);
  if(all.size!==164||jobSets.some(n=>n!==41))throw Error(JSON.stringify(jobSets));
  for(const k of [0,1,2]){
   quality27(k);if(!!sample({...action,t:.48},1)!==!!k)throw Error('quality '+k)
  }
  for(let job=0;job<4;job++){
   choose27(job,4);Preview21.close();back();p.x=380;p.dir=1;
   for(let i=0;i<12;i++){t+=1/120;tick(1/120)}
   if(!fire(4))throw Error('cast '+job);
   for(let i=0;i<85;i++){t+=1/60;tick(1/60);if(i%3===0){render();pulses++}}
  }
  return {unique:all.size,seen,frames,lit:jobSets,live:pulses}
 }"""),flush=True)
 if args.gallery:
  data=ev("grid27([[0,7,.22],[1,5,.58],[2,18,.44],[3,1,.55]])")
  args.gallery.write_bytes(base64.b64decode(data))
 assert not errors,errors
 browser.close()
