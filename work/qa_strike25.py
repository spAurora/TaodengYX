"""Exercise combat, hit feedback and reduced motion in offline Edge."""
from pathlib import Path
import sys,re,base64
from playwright.sync_api import sync_playwright
P=Path(__file__).resolve().parent
def source(pg):
 names=re.search(r"names='(.*?)'",(P/'build.py').read_text('utf8'))[1].split()
 source=(P/'shell.html').read_text('utf8').replace('/*ATLAS*/',','.join('"data:image/png;base64,'+base64.b64encode((P/f'art{i}.png').read_bytes()).decode()+'"' for i in range(10)))
 source=source.replace('<!--MODULES-->','\n'.join('<script>\n'+(P/(n+'.js')).read_text('utf-8-sig')+'\n</script>' for n in names))
 pg.route('**/shell.html',lambda r:r.fulfill(body=source,content_type='text/html; charset=utf-8'));pg.goto((P/'shell.html').as_uri())


TEST=r"""()=>{
 const check=(ok,msg)=>{if(!ok)throw Error(msg)};
 const canvas=document.createElement('canvas');canvas.width=1280;canvas.height=720;
 const g=canvas.getContext('2d',{willReadFrequently:true});
 function beginTrial(job=0){
  slot=job;begin(job);back();s.level=48;stats();enter(0,16);fog=0;notices=[];
  const m=sc.mobs[0];m.x=p.x+105;m.y=p.y;sc.mobs=[m];st.crit=.4;
  return m
 }
 function action(m,grade,id=0,direction=1,dot=false){
  const old=Math.random;Math.random=()=>[.6,.2,.02][grade];
  try{return hit(m,100,'none',direction,dot,id)}finally{Math.random=old}
 }
 function pose(m){g.save();Strike25.recoil(g,m);const a=g.getTransform();g.restore();return a}
 function cam(){g.save();Strike25.camera(g);const a=g.getTransform();g.restore();return a}
 function picture(){g.clearRect(0,0,1280,720);Strike25.draw(g);return canvas.toDataURL()}
 const empty=picture();
 let m,a,b,times=[],distinct=new Set();
 const calls=[],sound=Resonance.hit25;
 Resonance.hit25=(...args)=>calls.push(args);
 enabled=true;screenShake=true;
 for(const [id,grade] of [[0,0],[4,0],[1,1],[4,2]]){
  m=beginTrial();const old=m.x;
  action(m,grade,id);times.push(stopTime);
  const last=calls.at(-1);
  check(last&&last[0]===0&&last[1]===id&&last[3]===(grade>0)&&last[4]===(grade===2),'audio grade');
  check(!pose(m).isIdentity&&m.x===old,'visual recoil');
  check((grade===2)!==cam().isIdentity,'only super crit nudges camera');
  check(sc.drill.run.hits===1&&sc.drill.run.total>0,'damage');
  check(!grade||sc.floats.some(f=>f.grade===grade),'badge');
  sc.elapsed=.04;check(picture()!==empty,'contact drawing');
  sc.elapsed=.31;check(pose(m).isIdentity&&cam().isIdentity&&picture()===empty,'decay')
 }
 check(times.every((v,k)=>v>0&&v<.04&&(!k||v>times[k-1])),'hit pause tiers');
 for(let j=0;j<4;j++){
  m=beginTrial(j);action(m,0);sc.elapsed=.032;const img=picture();
  check(img!==empty,'weapon contact '+j);distinct.add(img)
 }
 check(distinct.size===4,'surfaces');
 m=beginTrial();const quiet=calls.length;
 action(m,2,1,1,true);
 check(!stopTime&&picture()===empty&&calls.length===quiet,'dot excluded');
 m.hp=0;action(m,1);check(picture()===empty&&calls.length===quiet,'dead target excluded');
 m=beginTrial();screenShake=false;
 action(m,2);check(!stopTime&&cam().isIdentity&&shake===0&&picture()!==empty,'reduced motion');
 enabled=false;Resonance.hit25=sound;
 m=beginTrial();screenShake=true;
 const target={x:m.x,y:m.y};Strike25.hit(target,2,1,'freeze',true,true,1,true);
 check(!stopTime&&cam().isIdentity&&picture()!==empty,'remote');
 m=beginTrial();action(m,2,-1);check(!stopTime&&cam().isIdentity,'pet');
 m=beginTrial();action(m,0);action(m,1);action(m,1);action(m,2);
 check(stopTime===times[3]&&sc.floats.filter(a=>a.grade).length===2,'one group, max pause, merged same grades');
 check(sc.floats.reduce((sum,f)=>sum+(typeof f.msg==='number'?f.msg:0),0)===sc.drill.run.total,'damage numbers conserved');
 const same=picture();for(let i=0;i<40;i++)Strike25.hit(m,3,0,'shatter',false,false,-1);
 check(picture()===same,'one target flood');
 for(let i=0;i<90;i++){
  const n={x:120+i*11,y:510};
  Strike25.hit(n,i%4,1,'none',true,true,1);
 }
 check(stopTime===times[3],'crowd cap');
 stopTime=0;sc.elapsed=.105;action(m,2);check(!stopTime,'no chained pause');
 sc.elapsed=.32;action(m,2);check(stopTime===times[3]&&cam().isIdentity,'camera restraint');
 enter(0,4);check(!stopTime&&picture()===empty&&pose(m).isIdentity,'map reset');
 const dirs=[];for(const d of [-1,1]){
  m=beginTrial();action(m,0,0,d);sc.elapsed=.044;
  const {x}=pose(m).transformPoint({x:m.x,y:m.y-35});dirs.push(x-m.x);
  check((x-m.x)*d>3,'recoil direction')
 }
 const fired=[];
 for(let j=0;j<4;j++){
  m=beginTrial(j);screenShake=true;
  check(fire(0),'actual attack');
  for(let n=0;n<180&&!sc.drill.run.hits;n++)tick(1/90);
  check(sc.drill.run.hits>0&&picture()!==empty,'actual contact '+j);render();fired.push(sc.drill.run.hits)
 }
 return {pauses:times,recoil:dirs,styles:distinct.size,attacks:fired}
}"""
GALLERY=r"""()=>{
 const pane=document.createElement('canvas'),ctx=pane.getContext('2d');
 pane.width=1240;pane.height=762;ctx.fillStyle='#071725';ctx.fillRect(0,0,1240,762);
 const data=[[0,0,'剑客','剑锋划过，留下斜斩'],[3,1,'拳师','重拳击退，气浪外扩'],[2,0,'弓手','箭矢穿入，碎光沿箭路迸开'],[1,2,'符师','符印爆发，四角亮起']];
 const old=Math.random;
 for(const [i,[job,grade,name,text]] of data.entries()){
  slot=job;begin(job);back();s.level=40;stats();enter([0,3,2,1][i],0);
  fog=0;screenShake=true;sc.cam=930;sc.lift=0;notices=[];sc.mobs=[];sc.elapsed=6;
  sc.lamps=[];sc.platforms=[];sc.footholds=[];
  p.x=1436;p.fx=p.x-104;p.dir=1;p.y=p.fy=G;p.attack=.26;p.castDir=1;p.skill=0;
  const m=addMob(p.x+([0,3].includes(job)?110:216),G,i%3,false,false);
  m.dir=-1;m.max=m.hp=1e6;st.crit=.38;Math.random=()=>[.51,.16,.01][grade];
  hit(m,325,'none',1,false,0);Math.random=old;
  sc.elapsed+=.038;for(const f of sc.floats)f.t=.038;
  Frame22.paint(()=>{c.save();c.scale(Display18.scale(),Display18.scale());world();c.restore()});
  const l=12+614*(i%2),y=12+375*Math.floor(i/2),scl=canvas.width/1280;
  ctx.drawImage(canvas,347*scl,(G-225)*scl,515*scl,266*scl,l,y+48,602,313);
  ctx.fillStyle='#17354a';ctx.fillRect(l,y,602,48);
  ctx.fillStyle='#ffdfa4';ctx.font='bold 23px Microsoft YaHei';ctx.fillText(name,l+16,y+32);
  ctx.fillStyle='#b8eee1';ctx.font='18px Microsoft YaHei';ctx.fillText(text,l+115,y+31)
 }
 return pane.toDataURL('image/jpeg',.96).split(',')[1]
}"""
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='msedge',headless=True,args=['--mute-audio'])
 pg=b.new_page(offline=True,viewport={'width':1280,'height':720})
 errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
 pg.add_init_script('window.requestAnimationFrame=()=>0')
 if '--source' in sys.argv:source(pg)
 else:pg.goto((P.parent/'outputs/桃灯夜行.html').as_uri())
 pg.wait_for_selector('#splash',state='detached',timeout=12000)
 print(pg.evaluate(TEST))
 if "--image" in sys.argv:(P/"strike25.jpg").write_bytes(base64.b64decode(pg.evaluate(GALLERY)))
 assert not errs,errs
 b.close()
