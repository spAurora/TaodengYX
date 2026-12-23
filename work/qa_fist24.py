"""Offline Edge. Run with --source for local JS, or with no flag for bundled HTML."""
import base64,sys,re
from pathlib import Path
from playwright.sync_api import sync_playwright
P=Path(__file__).resolve().parent

def source(pg):
    modules=re.search(r"names='(.*?)'",(P/'build.py').read_text('utf8'))[1].split()
    atlas=','.join('"data:image/png;base64,'+base64.b64encode((P/f'art{i}.png').read_bytes()).decode()+'"' for i in range(10))
    js='\n'.join('<script>\n'+(P/(m+'.js')).read_text('utf-8-sig')+'\n</script>' for m in modules)
    html=(P/'shell.html').read_text('utf-8-sig').replace('/*ATLAS*/',atlas).replace('<!--MODULES-->',js)
    pg.route('**/shell.html',lambda r:r.fulfill(body=html,content_type='text/html; charset=utf-8'))
    pg.goto((P/'shell.html').as_uri())

TEST="""()=>{
 enabled=screenShake=false;begin(3);back();s.level=50;s.clear=48;stats();Spell.bar();
 const ids=[1,3,5,9,13,16,17,20],list=Spell.list();
 const check=(q,label)=>{if(!q)throw Error(label)};
 const c=document.createElement('canvas').getContext('2d');
 c.canvas.width=1200;c.canvas.height=480;
 const mob=(x,options={})=>({x:x+600,home:x+600,y:380,hp:1000,limit:0,...options});
 function fixture(id,dir=1,mobs=[mob(110*dir)],shots=[]){
   const e={...list[id],dir,x:600,y:380,job:3,damage:100,t:0};
   const events=[],u={player:{x:e.x,y:e.y,dir},preview:false,mobs,width:1200,shots,time:0,
    hit(m,k){events.push([u.time,m,k]);return true}};
   const spec=e.special24;e.dur=spec.dur;spec.init(e,u);
   const run=(goal=e.dur,hz=120,paint=false)=>{
    while(u.time+1e-8<goal){
     const dt=Math.min(1/hz,goal-u.time);u.time+=dt;e.t=u.time/e.dur;spec.step(e,u,dt);
     if(paint){
      const snap=JSON.stringify([e.f24,u.mobs]);
      spec.draw(c,e,true);spec.draw(c,e,false);
      check(JSON.stringify([e.f24,u.mobs])===snap&&c.getTransform().isIdentity&&c.globalAlpha===1,'draw mutation '+id)
     }
    }
   };
   return {run,events,e,u,f:e.f24}
 }
 let cases=0;
 for(const id of ids)for(const dir of [-1,1])for(const hz of [15,30,60,120]){
   const a=fixture(id,dir);a.run(undefined,hz,hz===15);
   check(a.events.length&&a.events[0][0]<1.5,'slow '+id);
   check(Math.abs(a.events.reduce((n,o)=>n+o[2],0)-1)<1e-6,'damage budget '+[id,dir,hz]);
   check(a.events.length===a.e.special24.count,'strikes '+id);
   cases++
 }
 const one={x:580,y:343,job:5,life:2},two={...one},friendly={...one,job:2},block=fixture(1,1,[mob(220)],[friendly,one,two]);
 block.run(.2);
 check(!one.life&&two.life===2&&friendly.life===2&&block.events.length===1,'catch one enemy bolt only');
 const empty=fixture(1,1,[mob(220)]);empty.run();check(!empty.events.length,'unearned counter');
 const quake=fixture(3);quake.run(.56);const late=mob(-160);quake.u.mobs.push(late);quake.run();
 check(quake.events.filter(ev=>ev[1]===late).length===1,'returning wave');
 const pull=fixture(5,1,[mob(208),mob(231,{boss:true}),mob(225,{elite:true}),mob(205,{limit:15})]);
 pull.run(.32);pull.u.player.dir=-1;pull.run();
 check(pull.u.mobs[0].x<600&&pull.u.mobs[1].x===831&&pull.u.mobs[2].x===825&&pull.u.mobs[3].x>=790,'pull bounds');
 for(const id of [9,13]){
   const a=fixture(id,1,[]);a.run(1.09);a.u.mobs.push(mob(110));a.run();
   check(a.events.length===a.e.special24.count,'late entry '+id)
 }
 const hand=fixture(16,1,[mob(-151),mob(143)]);
 hand.run(.2);hand.u.player.dir=-1;hand.run(.38);
 check(hand.events[0][1].x>600&&hand.events[1][1].x<600,'retarget');
 const fall=fixture(17,1,[mob(110),mob(276),mob(390,{elite:true})]);fall.run();
 check(new Set(fall.f.rods.map(a=>a.target)).size===3&&fall.f.rods[0].target.elite,'hammer priority');
 const forge=fixture(20,1,[mob(110),mob(220),mob(315),mob(462)]);forge.run();
 check(forge.f.feeds.length===3&&forge.events.filter(ev=>ev[1].x===1062).length===1,'charged radius');
 const result={};
 for(const id of ids){
   enter(0,16);back();fog=0;notices=[];p.x=419;p.fx=350;
   s.spells.until21?.fill(0);s.spells.next22=0;s.hp=st.hp*.50;
   check(fire(id),'cannot cast '+id);
   if(id===3)check(Math.abs(s.hp/st.hp-.65)<1e-6,'cast heal');
   const e=sc.fx.find(e=>e.f24);
   check(e&&e.dur===list[id].special24.dur,'skill not wired '+id);
   for(let n=0;n<e.dur*90+4;n++){t+=1/90;tick(1/90);if(n%39===0)render()}
   result[id]=sc.drill.run.parts[id];
   check(result[id]>0&&!sc.fx.some(o=>o.f24),'dojo '+id);
   if(id===1)check(sc.mobs[0].fracture>0,'2.3 close armour break');
   if(id===13)check(sc.mobs.at(-1).chill>0,'ice');
   Preview21.open(id);render();const state=JSON.stringify([sc.mobs,s,p,sc.shots]);
   t+=.86;render();t+=.31;render();
   check(state===JSON.stringify([sc.mobs,s,p,sc.shots]),'preview leaked '+id)
 }
 enter(0,16);back();fog=0;notices=[];s.spells.until21.fill(0);s.spells.next22=0;
 p.ifr=0;const before=s.hp;
 bolt(p.x+81,p.y-40,-390,0,11,'#fff',100,5,4,'none',1.6);fire(1);
 for(let j=0;j<34;j++)tick(1/90);
 check(s.hp===before&&!sc.shots.length&&sc.drill.run.parts[1]>0,'real projectile');
 window.snapFist=(id,offset)=>{
    enter(8,16);back();fog=0;notices=[];Preview21.open(id);t+=.28+offset;render();
    return canvas.toDataURL('image/jpeg',.97).split(',')[1]
 };
 return {cases,dojo:result}
}"""
with sync_playwright() as pw:
    b=pw.chromium.launch(channel='msedge',headless=True,args=['--mute-audio'])
    pg=b.new_page(offline=True,viewport={'width':1280,'height':720})
    pg.add_init_script('window.requestAnimationFrame=()=>0;window.setInterval=()=>0')
    errors=[]
    pg.on('pageerror',lambda e:errors.append(str(e)))
    if '--source' in sys.argv:source(pg)
    else:pg.goto((P.parent/'outputs'/'桃灯夜行.html').as_uri())
    pg.wait_for_selector('#splash',state='detached',timeout=15000)
    assert not errors,errors
    print(pg.evaluate(TEST))
    if '--photo' in sys.argv:
        (P/'fist24.jpg').write_bytes(base64.b64decode(pg.evaluate("snapFist(20,1.09)")))
    assert not errors,errors
    b.close()
