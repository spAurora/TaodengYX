from pathlib import Path
from playwright.sync_api import sync_playwright
P=Path(__file__).resolve().parent
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='msedge',headless=True,args=['--mute-audio'])
 pg=b.new_page(offline=True,viewport={'width':1280,'height':720})
 pg.add_init_script('window.requestAnimationFrame=()=>{}')
 pg.goto((P.parent/'outputs'/'桃灯夜行.html').as_uri())
 print(pg.evaluate("""async()=>{
 await ready;let seed=56,results=[];enabled=false;
 Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 for(let j=0;j<4;j++){
 begin(j);back();const check=v=>{if(!v)throw Error(JSON.stringify([j,p.x,p.y,menu,sc.room,s.hp,s.kills]))};
 const ascend=route=>{
  for(let a of route){
   const x=a.x+a.w/2,y=a.y,dbl=p.y-y>162;
   let jump=0;
   for(let f=0;f<810;f++){
    if(s.hp<st.hp*.5)potion();
    keys={KeyA:p.x-x>6,KeyD:x-p.x>6,ControlLeft:true,KeyJ:sc.room===12,KeyK:sc.room===12&&Arts.info(s,1).type!=='dash'};
    if(!jump||dbl&&jump===1&&p.air&&p.vy>=-50){p.jumpBuffer=.14;jump++}
    tick(1/90);
    if(!p.air&&p.y===y&&Math.abs(x-p.x)<10)break;
    if(!p.air&&p.y>y&&f>20&&p.stun<=0)jump=0;
    check(!menu);
   }
   if(p.y!==y)throw Error(JSON.stringify([p.x,p.y,p.vy,p.hp,s.hp,s.kills,a,sc.climb.routes[1]]));
   for(let k=0;k<65;k++){keys={ControlLeft:true,KeyJ:sc.room===12,KeyK:sc.room===12&&Arts.info(s,1).type!=='dash'};tick(1/90)}
   if(Climb.near()?.label.includes('引燃'))interact()
  }
 };
 ascend(sc.climb.routes[0]);interact();check(sc.room===12&&validHero(s));
 ascend(sc.climb.routes[1].slice(1));check(s.climb.marks[0]===10&&s.kills>0&&validHero(s));
 results.push([jobs[j],s.kills,s.hp,s.pots,Climb.near().label]);interact();check(sc.room===14&&validHero(s))
 }
 return results
 }"""))
 b.close()

