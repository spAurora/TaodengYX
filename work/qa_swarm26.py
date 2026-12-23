"""Offline snapshots using the game's real world generator. --source reads scripts from work/."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import re,base64,sys
P=Path(__file__).resolve().parent
def source(pg):
    mods=re.search(r"names='(.*?)'",(P/'build.py').read_text('utf8'))[1].split()
    if 'swarm26' not in mods:mods.append('swarm26')
    atlas=','.join('"data:image/png;base64,'+base64.b64encode((P/f'art{i}.png').read_bytes()).decode()+'"' for i in range(10))
    js='\n'.join('<script>\n'+(P/(name+'.js')).read_text('utf-8-sig')+'\n</script>' for name in mods)
    html=(P/'shell.html').read_text('utf-8-sig').replace('/*ATLAS*/',atlas).replace('<!--MODULES-->',js)
    pg.route('**/shell.html',lambda r:r.fulfill(body=html,content_type='text/html; charset=utf-8'))
    pg.goto((P/'shell.html').as_uri())
TEST="""()=>{
 enabled=false;screenShake=false;begin(0);back();s.clear=48;s.level=60;stats();save=()=>{};
 const S=Swarm26,check=(b,v)=>{if(!b)throw Error(v+' '+[sc.zone,sc.room,sc.branch])};
 const enc=new TextEncoder();
 let peak=0,maxMobs=0,total=0,frames=0;
 function frame(){
  const a=S.pack(),str=JSON.stringify(a),n=enc.encode(str).length;
  peak=Math.max(peak,n);maxMobs=Math.max(maxMobs,a[6].length);frames++;
  check(n<48000,'oversize '+n);
  return JSON.parse(str)
 }
 function sync(a){
  const list=a[6];check(S.apply(a),'rejecting valid frame');
  check(sc.mobs.length===list.length,'removed/added mobs');
  for(let i=0;i<list.length;i++){
   const m=sc.mobs[i],o=list[i];
   check(S.id(m)===o[0]&&S.mob(o[0])===m&&Math.abs(m.x-o[5]/10)<.01&&m.hp===o[9]&&m.max===o[8],'actor mismatch')
  }
 }
 for(let z=0;z<12;z++)for(let r=0;r<=18;r++){
  const room=r>16?r-17:r,branch=r>16?r-16:0;
  if(room===10&&z!==1)continue;
  enter(z,room,branch);back();fog=0;
  if(sc.fells){p.y=G-sc.fells.base-330;p.air=true;Fells.tick()}
  if(sc.patrol){sc.next=0;updatePatrol(.02)}
  const a=frame();S.reset();sync(a);S.tick(.016);
  if(z===0||r>=16&&z===11)render();
  S.takeover();
  for(let j=0;j<6;j++)tick(1/90);
  sync(frame());total++
 }
 const beginMap=(z,r)=>{enter(z,r);back();fog=0;s.hp=st.hp;p.ifr=0;p.dashTm=0;menu='';S.reset()};
 beginMap(0,0);
 const old=sc.mobs[0],key=S.id(old);
 Object.assign(old,{stun:1.1,slow:2.1,chill:1.8,burn:1.35,fire:14.24,burnCd:.33,fracture:3.2,knock:-36,brand23:s.play+3.11,inscriber23:'斜月剑'});
 const a=frame();old.hp-=3;old.x+=6;sc.mobs.reverse();const b=frame();
 old.hp=0;sc.mobs.push({...sc.mobs[0]});const fresh=S.id(sc.mobs.at(-1)),c=frame();
 S.reset();sc.mobs=[];sync(a);const copy=S.mob(key);
 check(copy!==old&&copy.chill===1.8&&copy.fire===14.24&&copy.burn===1.35&&copy.fracture===3.2&&copy.knock===-36&&copy.inscriber23==='斜月剑'&&Math.abs(copy.brand23-s.play-3.11)<.01,'statuses');
 sync(b);check(S.mob(key)===copy&&copy.hp===a[6][0][9]-3,'lost identity');
 check(!S.apply(a)&&!S.apply(b),'stale sequence');
 for(const mutate of [q=>q[1]++,q=>q[6][0][5]=NaN,q=>q[6][0][0]=-1,q=>q[6][1][0]=q[6][0][0],
   q=>q[6][0][9]=1e13,q=>q[6][0].push([99,0]),q=>q[7].push({job:5}),q=>q[8].push([1,0,0,0,0,0,0]),
   q=>q[12]={trap:1},q=>q[13].push(['bad']),q=>q[6][0][2]=99]){
   const bad=structuredClone(c);mutate(bad);
   check(!S.apply(bad)&&S.mob(key)===copy&&copy.hp>0,'non-atomic invalid frame')
 }
 sync(c);check(!S.mob(key)&&S.mob(key,true)===copy&&!copy.hp&&S.mob(fresh),'removal grace period');
 S.takeover();check(S.id(addMob(430,G,0))>fresh,'reused id');
 for(let z=0;z<12;z++)for(let k=0;k<3;k++){
  beginMap(z,3);const m=sc.mobs[0];m.x=820;m.seq=k===2?0:k;m.rage=k===2;p.x=530;
  startWind(m);const q=frame();S.reset();sync(q);
  check(sc.mobs[0].art23?.k===k,'special');S.tick(.06);
  if(k===2)render();
  S.takeover();check(!sc.mobs[0].remote26,'takeover flag');ai(sc.mobs[0],.04)
 }
 function injury(setup,name){
  beginMap(0,0);sc.mobs.length=0;p.x=500;p.y=G;
  setup();const a=frame();S.reset();
  const friendly={job:3,life:1,x:1,y:1};sc.shots=[friendly];sync(a);
  check(sc.shots.includes(friendly),'local shots lost');
  const hp=s.hp;for(let i=0;i<9;i++)S.tick(1/90);
  check(s.hp<hp,'missed '+name);
  const after=s.hp;p.ifr=0;a[5]++;sync(a);for(let i=0;i<8;i++)S.tick(1/90);
  check(s.hp===after,'duplicate '+name)
 }
 injury(()=>{const m=addMob(545,G,0);startWind(m);m.attack=.635},'melee');
 injury(()=>{const m=addMob(484,G,0,true);m.seq=1;m.dir=1;startWind(m);m.attack=.645},'rush');
 injury(()=>bolt(465,G-41,306,0,10,'#ff9152',32,5,1,'none',2.4),'projectile');
 injury(()=>sc.marks.push({x:p.x,y:p.y,r:88,age:.72,dur:.76,dmg:28}),'ground');
 beginMap(3,14);sc.raid.cast={x:p.x,kind:1,duration:1.1,time:.97,hit:false};sync(frame());
 let before=s.hp;S.tick(.07);check(s.hp<before,'raid cast');
 beginMap(2,15);sc.realm20.flash={x:p.x,y:p.y,end:.3,kind:1,r:88,span:1.65};sync(frame());before=s.hp;S.tick(.01);check(s.hp<before,'realm trap');
 check(sc.realm20.hits===1,'local trap tally');
 beginMap(9,0);
 p.y=G-sc.fells.base-330;p.air=true;Fells.tick();
 const many=sc.mobs.slice(),maxed=m=>Object.assign(m,{hurtTm:.10,slow:1.86,stun:.75,chill:1.85,fracture:2.41,burn:1.57,
  burnCd:.3,fire:283.83,brand23:s.play+3.7,inscriber23:'铜鼓传电',knock:55});
 many.forEach(maxed);
 for(let n=0;n<24;n++)bolt(sc.width+1501,G-22,550,0,22,'#ff7448',64,5,4,'none',.34);
 sync(frame());check(sc.mobs.length===many.length&&sc.shots.length===24,'loaded field');
 for(let n=0;n<100;n++){
  S.takeover();for(let m of sc.mobs)m.x+=.07;
  sync(frame());for(let i=0;i<6;i++)S.tick(1/60)
 }
 // All floors retain their original encounter when a follower becomes leader.
 for(let floor=0;floor<100;floor++){
  s.tower=floor;beginMap((floor*7+3)%12,5);
  const boss=sc.mobs[0];boss.rage=true;startWind(boss);sync(frame());
  check(sc.mobs[0].boss&&sc.mobs[0].art23,'tower spell');S.takeover()
 }
 for(let z=0;z<12;z++){
  beginMap(z,3);const m=sc.mobs[0];m.x=p.x+205;m.hp=m.max*.4;
  for(let n=0;n<100;n++){
   S.takeover();p.ifr=2;
   for(let j=0;j<6;j++)ai(m,1/60);
   sync(frame());
   check(sc.mobs[0]===m,'handoff replaced object')
  }
 }
 beginMap(0,0);const a0=sc.mobs[0];
 a0.farm20={level:2,sign:2,wait:-.007,warn:{left:.44,dur:1.12,rings:[[p.x,p.y,99],[p.x-200,p.y,90,30,80]]}};
 sc.farm20={live:[a0]};sync(frame());
 check(sc.farm20.live[0].farm20.warn.rings[1][4]===80,'farm warning');
 beginMap(1,9);sc.mobs=[];patrolBoss(6);startWind(sc.mobs[0]);
 sc.hazards=[{x:p.x,y:p.y,r:93,t:.59}];sync(frame());before=s.hp;S.tick(.04);
 check(sc.mobs[0].zone===6&&s.hp<before,'cross chapter patrol boss');
 return {total,frames,maxMobs,peak}
}"""
with sync_playwright() as pw:
    b=pw.chromium.launch(channel='msedge',headless=True,args=['--mute-audio'])
    pg=b.new_page(offline=True,viewport={'width':1280,'height':720})
    errors=[]
    pg.on('pageerror',lambda e:errors.append(str(e)))
    pg.add_init_script('window.requestAnimationFrame=()=>0;window.setInterval=()=>0')
    if '--source' in sys.argv:source(pg)
    else:pg.goto((P.parent/'outputs'/'桃灯夜行.html').as_uri())
    pg.wait_for_selector('#splash',state='detached',timeout=18000)
    assert not errors,errors
    print(pg.evaluate(TEST));assert not errors,errors
    b.close()
