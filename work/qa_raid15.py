"""Playwright regression for the offline game. Fast-forward to each mechanism, without measuring combat DPS."""
from pathlib import Path
import re
import sys
from playwright.sync_api import sync_playwright

GAME = Path(__file__).resolve().parent.parent / "outputs" / "桃灯夜行.html"
with sync_playwright() as pw:
 br=pw.chromium.launch(channel='chrome',headless=True)
 pg=br.new_page(viewport={'width':1280,'height':720})
 errors=[]
 pg.on('pageerror',lambda e: errors.append(str(e)))
 pg.add_init_script('window.requestAnimationFrame=()=>0')
 if '--source' in sys.argv:
  here=Path(__file__).resolve().parent
  names=re.search(r"names='(.*?)'",(here/'build.py').read_text('utf-8'))[1].split()
  src=(here/'shell.html').read_text('utf-8').replace('/*ATLAS*/',','.join('"'+(here/f'art{i}.png').as_uri()+'"' for i in range(10)))
  src=src.replace('<!--MODULES-->','\n'.join('<script>\n'+(here/f'{n}.js').read_text('utf-8-sig')+'\n</script>' for n in names))
  pg.route('**/shell.html',lambda r:r.fulfill(body=src,content_type='text/html; charset=utf-8'))
  pg.goto((here/'shell.html').as_uri())
 else:
  pg.goto(GAME.as_uri())
 pg.wait_for_selector('#splash',state='detached')
 ev=pg.evaluate
 ev("begin(0);back();fog=0;render()")
 pg.keyboard.press('/')
 assert ev("menu==='raid'")
 ev("render();back();s.clear=48;for(let z=0;z<12;z++)s.intros[z]=true;save()")
 print(ev("""()=>{
 let z;const check=(v,f)=>{if(!v)throw Error('Raid z'+z+' '+f+' '+menu+': '+Raid.goal())};
 const at=(x,y)=>{p.x=x;p.y=y;p.air=false;sc.cam=clamp(p.x-526,0,640)};
 const step=(n=.1)=>{for(let j=0;j<n;j+=.05)Raid.tick(.05)};
 const cut=()=>{for(let m of sc.mobs)if(m.hp>0&&m.raidGuard)hit(m,1e8,'',1);sc.mobs=sc.mobs.filter(m=>m.hp>0);step()};
 const btnAt=(x,y)=>{render();const b=clicks.find(b=>b.x===x&&b.y===y);check(b,'btn '+x+' '+y);b.fn()};
 s.hard=false;
 for(let pass=0;pass<2;pass++)for(z=0;z<12;z++){
  if(!pass){openPanel('raid');btnAt(163+z%2*205,179+Math.floor(z/2)*59);btnAt(582,557)}else enter(z,14);
  check(sc.room===14&&sc.width===1920,'room');
  let a=sc.raid;render();cut();check(a.phase===1,'guards');render();
  const act=(i,use=true)=>{let o=a.points[i];at(o.x,o.y);if(use){let k=approach();check(k,'F '+i);k.fn()}step()};
  switch(z){
  case 0:act(0);act(1);act(2);break;
  case 1:for(let i=0;i<3;i++){while((a.sec+i*.94)%3.1>=1.8)step();act(i)}break;
  case 2:act(0);act(2);act(1);act(2);break;
  case 3:act(0);act(1);act(2);break;
  case 4:cut();at(960,G);step(6.2);break;
  case 5:act(0);act(1);act(2);break;
  case 6:act(0,false);step(21);for(let i=0;i<4;i++)act(i,false);break;
  case 7:for(let j=0;j<140&&a.phase===1;j++){at(a.fire,G);cut();step(.07)}break;
  case 8:for(let i=0;i<2;i++){at(a.points[i].x,G);for(let j=0;j<60&&!a.cast;j++)step();check(a.cast,"thunder");at(960,G);step(1.83)}break;
  case 9:for(let i=0;i<5;i++)act(i,false);break;
  case 10:for(const f of [2,0,1])act(a.faces.indexOf(f));break;
  case 11:act(0);act(2);break;
  }
  check(a.phase===2,'boss entry');step(3.4);check(a.cast&&a.boss.ritual>0,'ritual');render();
  hit(a.boss,a.boss.max*.57,'',1);step(.05);check(a.boss.phase2||sc.done,'rage');
  if(a.boss.hp>0)hit(a.boss,1e8,'',1);
  if(sc.result){check(!menu,'automatic boss menu');interact()}
  check(menu==='talk'&&sc.done&&s.raid.wins[z]===pass+1&&validHero(s)&&Raid.valid(s),'won');primary();check(sc.room===4&&sc.zone===z,'town')
  // Buy as soon as six tickets are available, before 24 encounters fill the backpack.
  if(!pass&&z===1){
   openPanel('raid');const slots=s.gear.bag.length,wards=s.vessels.wards;
   btnAt(164,579);btnAt(368,579);
   check(s.raid.spent===6&&s.vessels.wards===wards+1&&s.gear.bag.length===slots+1,'spend');back()
  }
 }
 openPanel('raid');if(s.gear.bag.length===80)btnAt(368,579);
 check(s.raid.spent===6,'ticket conservation even when full');
 back();enter(0,14);p.ifr=0;injure(1e7,1);check(menu==='dead','death');retry();check(sc.room===14&&!menu&&!sc.raid.phase,'retry');check(s.clear===48,'clear');
 return [s.raid,validHero(s)]
 }"""))
 # Exercise actual AI, collision and damage on the first raid with every class.
 trials=ev("""()=>{
 let seed=147; Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const result=[];
 for(let j=0;j<4;j++){
 begin(j);back();s.level=4;stats();s.hp=st.hp;s.mp=st.mp;enter(0,14);
 for(let frame=1;frame<=10000&&!menu;frame++){
   const a=sc.raid;
   const m=a.phase===1?a.points[a.n]:a.phase===2?a.boss:sc.mobs.filter(m=>m.raidGuard&&m.hp>0).sort((x,y)=>Math.hypot(x.x-p.x,x.y-p.y)-Math.hypot(y.x-p.x,y.y-p.y))[0];
   keys={};
   if(m){
    const d=m.x-p.x,reach=a.phase===1?20:j===1||j===2?203:50;
    if(Math.abs(d)>reach){if(d>0)keys.KeyD=true;else keys.KeyA=true}
    if(p.y>m.y+70&&(!p.air||p.jumps===1&&p.vy>-70))p.jumpBuffer=.14;
    if(p.y<m.y-75&&!p.air){keys.KeyS=true;p.jumpBuffer=.14}
    if(a.phase===1){const action=Raid.near();if(action&&action.label.includes('封'))action.fn()}
    else if(Math.abs(d)<reach+60){keys.KeyJ=true;keys.KeyK=true}
    if(s.hp<st.hp*.4&&s.pots&&p.potCd<=0)potion()
   }
   tick(.01);
   if(sc.result){interact();break}
 }
 result.push([j,menu,sc.done,Raid.goal(),Math.round(sc.elapsed),s.pots,s.level])
 }
 return result
 }""")
 print('First raid, level 4, starter gear:',trials)
 assert all(row[2] and row[1]=='talk' for row in trials), trials
 assert not errors, errors
 br.close()
