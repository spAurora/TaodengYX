"""Start at the trailhead via the board. Travel and fight using gameplay inputs."""
from pathlib import Path
from playwright.sync_api import sync_playwright
P=Path(__file__).resolve().parent
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='msedge',headless=True,args=['--mute-audio'])
 pg=b.new_page(offline=True,viewport={'width':1280,'height':720})
 pg.add_init_script('window.requestAnimationFrame=()=>{}')
 pg.goto((P.parent/'outputs'/'桃灯夜行.html').as_uri())
 print(pg.evaluate("""async()=>{
 await ready;let seed=734,results=[];enabled=false;
 Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 for(let j=0;j<4;j++){
 begin(j);back();openPanel('fells');render();clicks.find(v=>v.x===703&&v.y===422).fn();
 const f=sc.fells,v=f.sites[0],b=s.fells.book[0];
 let epochs=0;
 const check=(ok,msg)=>{if(!ok)throw Error(JSON.stringify([j,msg,sc.elapsed,p.x,p.y,s.hp,s.kills,b.tally,menu]))};
 function frame(dx=0){
  keys={KeyA:dx<-4,KeyD:dx>4,ControlLeft:true,KeyJ:true,KeyK:j!==0,KeyL:s.level>=5&&j!==3};
  if(s.hp<st.hp*.45)potion();
  tick(1/90);check(!menu,'interrupted')
 }
 function step(a){
  const x=a.x+a.w/2,dbl=p.y-a.y>=170;let n=1;p.jumpBuffer=.14;
  for(let f=0;f<290;f++){
   if(dbl&&n===1&&p.air&&p.vy>-58){p.jumpBuffer=.14;n++}
   frame(x-p.x);
   if(!p.air&&p.y===a.y&&Math.abs(x-p.x)<6)break
  }
  check(!p.air&&p.y===a.y,'landing '+a.step+' '+a.y);
  for(let k=0;k<90;k++)frame(x-p.x)
 }
 function climb(k){for(const a of f.stairs[k].slice(1))step(a)}
 function patrol(t,i,dir){
  let a=v.rows[t];
  for(let k=0;k<22;k++){
   if((t!==2&&b.tally[t]===4)||(t===2&&b.wins))break;
   if(i===0||i===6)dir=i===0?1:-1;
   i+=dir;step(a[i]);
   if(i===3&&f.keeper&&t===2)for(let j=0;j<540&&!b.wins;j++)frame()
  }
  check(b.tally[t]===4||b.wins,'incomplete tier '+t);
  while(i>0&&t!==2)step(a[--i])
 }
 climb(0);patrol(0,3,1);climb(1);patrol(1,0,1);climb(3);patrol(2,0,1);
 check(b.wins===1&&s.regalia.earned[0]===6&&validHero(s),'payout');
 results.push([jobs[j],Math.round(sc.elapsed),s.kills,s.pots,s.level,b.wins]);
 }
 return results
 }"""))
 b.close()
