"""First mirror, level 4, starter kit. Movement, attacks and damage run through the live battle loop."""
from pathlib import Path
from playwright.sync_api import sync_playwright
GAME=Path(__file__).parent.parent.resolve()/'outputs/桃灯夜行.html'
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='msedge',headless=True,args=['--mute-audio'])
 page=b.new_page(offline=True)
 page.add_init_script("window.requestAnimationFrame=()=>0")
 page.goto(GAME.as_uri())
 page.wait_for_selector('#splash',state='detached',timeout=12000)
 rows=page.evaluate("""()=>{
 let rows=[];enabled=false;let seed=937;Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 for(let i=0;i<4;i++){
  slot=i;begin(i);back();s.level=4;stats();enter(0,15);let a=sc.realm20;
  const step=()=>{if(s.hp<st.hp*.6&&p.potCd<=0&&s.pots)potion();tick(1/90)};
  function go(x,y){
   let jump=-100;
   for(let j=0;j<1200&&!menu;j++){
    const dx=x-p.x;
    if(Math.abs(dx)<5&&p.y===y&&!p.air){keys={};return}
    keys={KeyD:dx>3,KeyA:dx< -3};
    if(y<p.y&&Math.abs(dx)<120&&j-jump>13&&(!p.air||p.jumps===1&&p.vy> -90)){p.jumpBuffer=.13;jump=j}
    if(y>p.y&&!p.air){keys.KeyS=true;p.jumpBuffer=.14}
    step()
   }
  }
  function fight(m){
   if(!m)return;
   for(let j=0;j<5400&&m.hp>0&&!menu;j++){
    let dx=m.x-p.x;
    keys={KeyD:dx>73,KeyA:dx< -73,KeyJ:true};
    if(Math.abs(dx)<125&&s.mp>=Spell.list()[1].mp)keys={KeyK:true};if(p.dashTm>0)keys={};
    step()
   }
   keys={}
  }
  for(const id of a.route){
   let q=a.towers[id];go(p.x,G);go(q.x,G);
   fight(sc.mobs.find(m=>m.seal20===id&&m.gy===G));
   if(G-q.y===366){go(q.x-273,G-122);go(q.x-164,G-244)}
   go(q.x,q.y);fight(sc.mobs.find(m=>m.seal20===id&&m.gy!==G));
   go(q.x,q.y);if(!menu)interact();
   if(!q.open||menu)break
  }
  if(a.boss){go(p.x,G);fight(a.boss)}
  rows.push({job:i,seals:a.n,cleared:!!sc.result,seconds:Math.round(sc.elapsed),potions:s.pots,hp:Math.round(s.hp),saved:validHero(s)})
 }
 return rows
}""")
 print(rows)
 assert all(row['saved'] and row['cleared'] for row in rows)
 b.close()



