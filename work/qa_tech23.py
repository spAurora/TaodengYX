"""Exercise the 164 techniques in an offline browser. Pass --source to test the source tree."""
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
 enabled=false;screenShake=false;
 const check=(x,k)=>{if(!x)throw Error(k+' '+JSON.stringify([s.job,s.tier,s.lineage?.path,p.attack,s.play,menu]))};
 const fresh=(j=1,a=2,b=2)=>{
   slot=j;begin(j);back();s.level=48;s.clear=48;s.tier=a;
   s.lineage={foes:8,elite:1,arts:4,drill:24,boss:2,study:0,path:b,r:[0,0,0]};
   s.scroll18={r:Array(16).fill(0)};s.scroll18.r[Scroll18.branch(s)]=1;
   stats();enter(0,4);notices=[];fog=0;
   check(validHero(s),'original hero');
 };

 const names=new Set(),shapes=new Set(),gains=new Set(),conds=new Set(),triples=new Set();
 let attacks=0,buffs=0;
 for(let j=0;j<4;j++)for(let a=1;a<=2;a++)for(let path=1;path<=2;path++){
  fresh(j,a,path);
  for(const skill of Spell.list()){
   const id=skill.id,q=skill.tech23,key=j+':'+skill.name;
   if(names.has(key))continue;
   names.add(key);
   check(q&&q.desc&&q.times.length&&q.times.every((v,k)=>v>=.08&&v<=.88&&(!k||v>q.times[k-1])),key+' time');
   check(!Tech23.describe(skill).includes('undefined'),key+' description');
   shapes.add(q.shape);gains.add(q.gain);conds.add(q.when);triples.add([q.shape,q.when,q.gain].join());
   check((skill.type==='arc')===(q.shape==='chain'),key+' arc');
   check(id>3||q.times.length===1,key+' legacy');
   s.play+=15;enter(0,16);s.mp=st.mp;
   check(fire(id),key+' cast');const e=sc.fx[0];
   for(const k of q.times.keys())check(Object.values(Tech23.area(e,k)).every(Number.isFinite),key+' area');
   if(skill.type==='buff'){buffs++;check(Spell.has(skill.effect),key+' buff')}
   else{
    attacks++;
    projectiles(e.special24?.001:e.dur*q.times[0]-.0001);
    check(!sc.drill.run.hits&&!sc.shots.length,key+' too early');
    for(let i=0;i<Math.max(160,Math.ceil(e.dur*100));i++)projectiles(.01);
    check(sc.drill.run.parts[id]>0,key+' did not hit')
   }
   check(validHero(s),key+' save')
  }
 }
 check(names.size===164&&attacks===148&&buffs===16,'coverage');
 fresh(1);enter(0,16);
 const m=sc.mobs[0];fire(4);projectiles(.65);
 check(m.chill>0&&m.brand23>s.play,'frost');
 s.play+=.6;p.attack=0;s.mp=st.mp;
 check(fire(5),'followup');const mp=s.mp;
 projectiles(.65);
 check(!m.chill&&s.mp===mp+3,'shatter and pay once');
 s.play+=4;check(!Tech23.eligible({...Spell.list()[5],triggers23:new Set()},m),'expired mark');
 for(const type of ['rain','nova','shot']){
  sc.fx.push({fromSect:true,type,t:0,dur:.6,x:p.x,y:p.y,range:350,damage:100,dir:1,i:1,count:1,job:1});
  const prev=sc.drill.run.hits;for(let i=0;i<65;i++)projectiles(.01);
  check(sc.drill.run.hits>prev,'lineage '+type)
 }
 check(triples.size===164&&conds.size===15,'distinct mechanics');
 for(const job of [0,3]){
  fresh(job);
  for(const d of [-1,1])for(const dx of [1,45,Spell.list()[0].range]){
   enter(0,16);sc.mobs.length=1;sc.mobs[0].x=p.x+dx*d;p.dir=d;
   check(fire(0),'melee');projectiles(.15);
   check(sc.drill.run.parts[0]>0,'melee missed '+job+' / '+d+' / '+dx)
  }
 }
 for(const ratio of [.5,.501]){
  enter(0,16);s.play+=15;s.hp=st.hp*ratio;
  check(fire(24),'low cast');
  check(Math.abs(s.hp/st.hp-ratio-(ratio<=.5?.02:0))<.0001,'low threshold')
 }
 const roll=Math.random;
 const damage=(job,marked)=>{
  fresh(job,1,1);enter(0,16);sc.mobs.length=1;
  if(marked){
   check(fire(job===1?0:4),'inscribe cast');
   for(let i=0;i<100;i++)projectiles(.01);
   check(sc.mobs[0].brand23>s.play,'inscription');
   p.attack=0;s.play+=1
  }
  const r=sc.drill.run,prior=r.hits;st.atk=1000;st.crit=0;
  Math.random=()=>job===1?.5:.12;
  check(fire(1),'shot');for(let i=0;i<100;i++)projectiles(.01);
  check(r.hits-prior===(job===1?2:3),'arrow count');
  Math.random=roll;
  return r.parts[1]
 };
 const pair=[damage(1,false),damage(1,true)],arrows=[damage(2,false),damage(2,true)];
 check(Math.abs(pair[1]/pair[0]-1.15)<.002,'power '+pair);
 check(Math.abs(arrows[1]/arrows[0]-1.78)<.002,'crit '+arrows);
 return {pair,arrows,skills:names.size,attacks,buffs,shapes:shapes.size,conditions:conds.size,rewards:gains.size,triples:triples.size}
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
 assert not errs,errs
 b.close()
