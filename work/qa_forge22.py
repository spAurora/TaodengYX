"""Per-slot seal history and actual inventory/shop screens. Offline Edge, optional --source or --photo."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import base64,sys
P=Path(__file__).resolve().parent
def source(pg):
    names=(P/'build.py').read_text('utf8').split("names='",1)[1].split("'",1)[0].split()
    art=','.join('"data:image/png;base64,'+base64.b64encode((P/f'art{i}.png').read_bytes()).decode()+'"' for i in range(10))
    html=(P/'shell.html').read_text('utf-8-sig').replace('/*ATLAS*/',art)
    html=html.replace('<!--MODULES-->','\n'.join('<script>\n'+(P/(n+'.js')).read_text('utf-8-sig')+'\n</script>' for n in names))
    pg.route('**/fixture.html',lambda r:r.fulfill(body=html,content_type='text/html; charset=utf-8'))
    pg.goto((P/'fixture.html').as_uri())
TEST="""()=>{
 enabled=false;begin(2);back();s.level=48;stats();
 const check=(ok,msg)=>{if(!ok)throw Error(msg)};
 const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const old=structuredClone(s);delete old.vessels.steps22;
 old.gear.slots.forEach((x,i)=>x.rank=10-i);
 check(validHero(old),'legacy high ranks');
 let paths=0;
 const key=['atk','hp','def','hp'];
 for(let slot=0;slot<4;slot++)for(let grade=0;grade<5;grade++)for(let level of [1,12,35,60]){
   let gear=Gear.rollSlot(level,grade,slot);
   for(let rank=0;rank<10;rank++){
    let prev=0;
    for(let mat=0;mat<3;mat++){
     let d=structuredClone(s);d.gear.slots[slot]={...gear,rank};
     d.gold=100000;d.ore=1000;d.vessels.full.fill(20);d.vessels.misses[slot]=2;
     let item=d.gear.slots[slot],q=Vessels.quote(d,slot,mat);
     const estimate=Gear.preview(d,item,rank+1,q.next),value=estimate[key[slot]];
     check(value>prev&&value>Gear.preview(d,item)[key[slot]],'grade gain '+[level,grade,slot,rank,mat]);prev=value;
     const before=Gear.stats(d),res=Vessels.upgrade(d,slot,mat);
     check(res.success&&item.rank===rank+1&&d.gold===100000-q.gold&&d.ore===1000-q.ore&&d.vessels.full[mat]===19,'debit');
     check(eq(estimate,Gear.preview(d,item))&&Gear.stats(d)[key[slot]]>before[key[slot]],'live stats');
     check(validHero(d),'new save');
     if(rank>=9){
      let start=Gear.attributes(item,0,d)[key[slot]],first=Gear.attributes(item,1,d,[mat])[key[slot]];
      check(value-Gear.attributes(item,9,d)[key[slot]]>first-start,'scales upward')
     }
     paths++
    }
   }
 }
 let g=old.gear.slots,v=old.vessels;
 v.full.fill(50);old.gold=100000;old.ore=500;v.misses[0]=1;
 check(Vessels.upgrade(old,0,2,9).success&&g[0].rank===10&&v.misses[0]===1,'old rank 10 repair');
 let same=JSON.stringify(old);
 check(!Vessels.upgrade(old,0,1,9).ok&&!Vessels.upgrade(old,0,2,9).ok&&!Vessels.upgrade(old,0,2,10).ok&&same===JSON.stringify(old),'prevent repeated spending');
 for(let j=0;j<9;j++)check(Vessels.upgrade(old,0,2,j).success,'complete history');
 check(validHero(old)&&v.steps22[0].every(n=>n===2),'maxed');
 let bad=structuredClone(old);bad.vessels.steps22[0][2]=3;check(!validHero(bad),'forged tier');
 bad=structuredClone(old);bad.vessels.steps22[0].pop();check(!validHero(bad),'mismatched length');
 const random=Math.random;
 try{
   Math.random=()=>.999;v.protect=true;v.wards=1;
   const before=JSON.stringify(v.steps22);
   check(!Vessels.upgrade(old,1,1).success&&v.wards===0&&v.full[1]===50&&old.ore>0,'guard');
   check(!Vessels.upgrade(old,1,0).success&&v.full[0]===49&&v.misses[1]===2&&JSON.stringify(v.steps22)===before,'two misses');
   check(Vessels.upgrade(old,1,2).success&&g[1].rank===10&&v.misses[1]===0&&v.steps22[1][9]===2,'pity')
 }finally{Math.random=random}
 let spare=Gear.rollSlot(45,4,0);old.gear.bag.push(spare);
 const projection=Gear.stats(old,spare);Gear.equip(old.gear,spare);
 check(spare.rank===10&&old.gear.bag[0].rank===0&&eq(Gear.stats(old),projection)&&validHero(old),'transfer');
 s.gold=12563;s.ore=127;s.vessels.full=[17,8,5];
 s.gear.slots=[0,1,2,3].map((j)=>({...Gear.rollSlot(48-j,4,j),rank:9-j}));
 s.vessels.steps22=[0,1,2,3].map((j)=>[0,1,2,1,2,2,0,2,1].slice(0,9-j));
 stats();save();loadSlot(slot,Hub20.read(getLocal(saveKey(slot))));
 check(validHero(s)&&s.vessels.steps22[0][8]===1,'reload');
 window.seeForge=()=>{fog=0;notices=[];render()};
 window.pressForge=(x,y)=>{seeForge();let b=clicks.find(v=>x>=v.x&&x<=v.x+v.w&&y>=v.y&&y<=v.y+v.h);check(b,'button '+[x,y]);b.fn();stats();seeForge()};
 openPanel('shop');pressForge(742,402);
 return {paths,projection,rate:Vessels.quote(s,0,2).chance}
}"""
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='msedge',headless=True,args=['--mute-audio'])
 pg=b.new_page(offline=True,viewport={'width':1280,'height':720})
 errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
 pg.add_init_script("window.requestAnimationFrame=()=>0")
 if '--source' in sys.argv:source(pg)
 else:pg.goto((P.parent/'outputs'/'桃灯夜行.html').as_uri())
 pg.wait_for_selector('#splash',state='detached',timeout=15000)
 print(pg.evaluate(TEST))
 if '--photo' in sys.argv:
  (P/'forge22.jpg').write_bytes(base64.b64decode(pg.evaluate("canvas.toDataURL('image/jpeg',.96).split(',')[1]")))
 pg.evaluate("pressForge(534,210);pressForge(743,412);pressForge(551,580)")
 assert pg.evaluate('s.vessels.steps22[0][0]===0&&s.vessels.full[2]===5')
 pg.evaluate('pressForge(549,581)')
 assert pg.evaluate('s.vessels.steps22[0][0]===2&&s.vessels.full[2]===4&&s.gear.slots[0].rank===9&&validHero(s)')
 pg.evaluate('s.vessels.misses[0]=2;pressForge(738,411);pressForge(550,579);openPanel("seal");seeForge();openPanel("bag");seeForge()')
 assert pg.evaluate('s.gear.slots[0].rank===10&&s.vessels.steps22[0][9]===2&&validHero(s)')
 assert not errs,errs
 print('PASS shop repair, upgrade, legacy, protection, cost and UI')
 b.close()
