"""Offline integration checks of the actual bundled game. --image captures the staged viewer."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import base64,sys
P=Path(__file__).resolve().parent
TEST="""()=>{
 const check=(ok,what)=>{if(!ok)throw Error(what)};
 const ctx=document.createElement('canvas').getContext('2d');
 ctx.canvas.width=1100;ctx.canvas.height=440;
 const output=[0,0,0,0];let steps=0,real=0;
 enabled=false;screenShake=false;
 for(let job=0;job<4;job++){
  slot=job;begin(job);back();
  check(Spell.bar().map(id=>+Spell.ready(id)).join()==='1,1,1,1,0,0,0,0','default page '+job);
  check(Spell.bar().filter(id=>Spell.ready(id)).join()==='1,4,5,21','roots');
  for(const id of [1,4,5,21]){
   enter(0,16);s.play+=16;s.mp=st.mp;
   check(fire(id),'root failed '+job+'/'+id);check(Spell.cool(id)>0,'cooldown');
   check(!fire(id),'repeat cast')
  }
  s.level=48;stats();
  for(const a of Spell.list()){
   if(!a.special24)continue;
   const id=a.id,label=job+' '+a.name;
   check(a.special24===Moves24.find(job,id)&&a.special24.desc===a.tech23.desc,label);
   output[job]++;
   for(const d of [-1,1]){
    s.play+=16;enter(0,16);sc.mobs.length=1;s.mp=st.mp;
    p.dir=d;sc.mobs[0].x=p.x+110*d;
    check(fire(id),label+' cast');
    const e=sc.fx.find(o=>o.id===id&&o.special24);
    check(e&&e.dir===d,label+' direction');
    for(let i=0;i<Math.ceil(e.dur*30)+1;i++){
     projectiles(1/30);
     Moves24.paint(ctx,e);steps++;
     check(ctx.getTransform().isIdentity&&ctx.globalAlpha===1,label+' leaking canvas state')
    }
    check(sc.drill.run.parts[id]>0&&Number.isFinite(sc.drill.run.parts[id]),label+' no hit at 110');
    real++;
    const copy={...a,dur:e.dur,dir:d,x:500,y:300,job,i:id,cx:500+d*a.range*.6,cy:300,radius:a.range*.46,targets:[]};
    const mobs=[{home:500+d*110,hp:100,beats:[]}];
    Moves24.demo(copy,mobs);
    check(mobs[0].beats.length>0,label+' preview misses');
    const time=mobs[0].beats[0];
    check(time>0&&time<=1.5,label+' first hit '+time);
    const before=JSON.stringify(s);
    for(const z of [e.dur,time,0,time]){
     const viewer=Moves24.preview(copy,mobs,z);
     Moves24.paint(ctx,viewer,true);
     check(Number.isFinite(mobs[0].x),label+' seek')
    }
    check(before===JSON.stringify(s),label+' mutated save in preview');
    enter(0,16);s.play+=15;s.mp=st.mp;sc.mobs=[];p.dir=d;
    check(fire(id),label+' empty cast');
    for(let i=0;i<9;i++){projectiles(e.dur/8);for(const fx of sc.fx)if(fx.special24)Spell.draw(fx)}
    check(sc.drill.run.hits===0&&validHero(s),label+' empty room');
   }
  }
 }
 check(output.join()==='8,9,8,8','technique count '+output);
 begin(1);back();enter(0,16);s.mp=st.mp;fire(5);
 const old=sc.fx.find(o=>o.special24);projectiles(.24);enter(0,16);
 old.t=1;Spell.pulse(old);check(sc.drill.run.hits===0,'cross-scene hit');
 openPanel('folio');Preview21.open(5);fog=0;notices=[];t+=.695;render();
 return {output,real,steps}
}"""
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='msedge',headless=True,args=['--mute-audio'])
 pg=b.new_page(offline=True,viewport={'width':1280,'height':720})
 err=[];pg.on('pageerror',lambda x:err.append(str(x)))
 pg.add_init_script('window.requestAnimationFrame=()=>0;window.setInterval=()=>0')
 pg.goto((P.parent/'outputs'/'桃灯夜行.html').as_uri())
 pg.wait_for_selector('#splash',state='detached',timeout=20000)
 assert not err,err
 print(pg.evaluate(TEST))
 if '--image' in sys.argv:
  (P/'preview24.jpg').write_bytes(base64.b64decode(pg.evaluate("canvas.toDataURL('image/jpeg',.96).split(',')[1]")))
 assert not err,err
 b.close()
