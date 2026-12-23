"""Offline checks for 2.0 灯阵连猎. --photo writes work/farm20.jpg."""
from pathlib import Path
import argparse,re,base64
from playwright.sync_api import sync_playwright
P=Path(__file__).resolve().parent
TEST=r"""()=>{
 let seed=227108;
 Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 enabled=false;
 const ok=(x,label)=>{if(!x)throw Error(label+JSON.stringify([sc?.zone,menu,s?.farm20?.mode,sc?.farm20?.wave,sc?.farm20?.n]))};
 const fully=()=>JSON.parse(JSON.stringify(s));
 const press=(x,y)=>{clicks=[];Farm20.panel();const b=clicks.find(a=>a.x===x&&a.y===y);ok(b,'missing '+x+'/'+y);return b.fn};
 const choose=n=>{openPanel('farm20');if(n)press(179+(n-1)*155,242)();press(n?181:433,556)()};
 const kill=m=>{ok(m?.hp>0,'no target');hit(m,1e8,'',1);};
 const tickH=seconds=>{for(let i=0;i<seconds*60;i++)Farm20.tick(1/60)};
 const activate=()=>{p.run=true;tickH(1.1);p.run=false;return sc.farm20?.live||[]};
 const field=(z=0,r=0,b=0)=>{enter(z,r,b);sc.shots=[];p.ifr=0;fog=0;notices=[]};
 begin(1);back();field();ok(validHero(s)&&!s.farm20.mode,'new slot');
 kill(sc.mobs[0]);ok(!sc.farm20,'off');
 choose(1);field();kill(addMob(p.x+90,p.y,1,false,false,0,true));ok(!sc.farm20,'summon');
 // Play a new character without modifying monster health or damage values.
 field();keys.KeyJ=keys.Digit6=true;
 let sec=0;
 for(;sec<9000&&!menu&&s.farm20.records[0].head===0;sec++){
  let m=sc.mobs.filter(q=>q.hp>0&&Math.abs(q.y-p.y)<85&&(!sc.farm20||q.farm20))
          .sort((x,y)=>Math.abs(x.x-p.x)-Math.abs(y.x-p.x))[0];
  keys.KeyA=!!m&&m.x<p.x-130;keys.KeyD=!!m&&m.x>p.x+130;
  if(s.hp<st.hp*.6)potion();
  t+=.01;tick(.01);
  if(!(sec%90))render()
 }
 keys={};const liveReport=[sec/100,s.level,s.farm20.records[0].head,s.hp];
 ok(!menu&&s.farm20.records[0].head>0&&validHero(s),'live '+liveReport);
 // Reset fixture for deterministic state checks.
 begin(1);back();s.level=52;s.clear=48;stats();s.hp=st.hp;s.mp=st.mp;
 let total=0,qa=0;const signs=new Set();
 for(let n=1;n<=3;n++){
  choose(n);
  field(n===3?4:n,2);
  const z=sc.zone,a=s.farm20.records[z];
  const base=sc.mobs.length;
  kill(sc.mobs[0]);const returns=sc.returns.length,down=sc.down,pity=[0,5,4,3][n];
  for(let round=1;round<=pity*3;round++){
    const arr=activate();ok(arr.length===n+1+Number(round%3===2),'size');
    ok(sc.mobs.filter(v=>v.farm20&&v.hp>0).length<=5,'cap');
    for(const m of arr){
      ok(m.farm20&&!m.boss&&!m.summon&&m.lv===sc.lv,'spawn');
      if(m.elite){
       ok(m.farm20.sign===(z+a.head)%6,'affix');
       tickH(1);ok(m.farm20.warn,'windup');
       signs.add(m.farm20.sign);
       const xx=p.x,yy=p.y;
       render();p.y=yy-200;p.ifr=0;s.hp=st.hp;tickH(1.7);
       ok(!m.farm20.warn&&s.hp===st.hp,'jump dodge');
       p.y=yy;tickH(2);ok(m.farm20.warn,'second windup');
       const [x,y,r,hole=0]=m.farm20.warn.rings[0];
       p.x=x+(hole+r)/2;p.y=y;tickH(1.7);
       ok(!m.farm20.warn&&s.hp<st.hp,'strike');
       p.x=xx;p.y=yy;qa++;
      }
      kill(m);total++;
      if(m.elite){
       const q=Farm20.quality(m,2);ok(q===(round===pity*3?4:3),'quality');
       ok(sc.drops.at(-1).a.item.q>=q,'haul reward')
      }
    }
    ok(sc.returns.length===returns&&sc.elite===0&&sc.down===down&&!sc.done&&!sc.rec.elite&&sc.wildKills===1,'gate pollution');
    ok(a.waves===round&&validHero(s),'score');
    sc.mobs=sc.mobs.filter(m=>m.hp>0)
  }
  ok(sc.mobs.length===base-1&&a.head===pity&&a.pity[n-1]===0,'mob growth');
  activate();tickH(25);ok(!sc.farm20&&!sc.mobs.some(m=>m.farm20),'timeout');
  kill(sc.mobs[0]);activate();choose(0);ok(!sc.farm20&&!sc.mobs.some(m=>m.farm20),'end');
 }
 ok(signs.size===6,'six patterns');
 choose(2);field(1,2);openPanel('farm20');
 const c=s.gold,o=s.ore,w=s.vessels.wards;
 for(let i=0;i<3;i++){let claim=press(977,446+i*57);claim();claim()}
 ok(s.gold-c===180&&s.ore-o===6&&s.vessels.wards-w===1&&s.farm20.records[1].seals===7,'claim once');
 press(922,199)();render();press(922,199)();back();
 save();const slotData=JSON.parse(localStorage.getItem(saveKey(slot)));loadSlot(slot,slotData);
 ok(s.farm20.mode===2&&s.farm20.records[1].seals===7&&!sc.farm20,'reload');
 for(const fn of [f=>f.mode=4,f=>f.records.length=8,f=>f.records[0].n=-1,f=>f.records[0].seals=7,f=>f.records[0].pity[1]=4]){
  const d=fully();fn(d.farm20);ok(!validHero(d),'reject malformed')
 }
 const seen=new Set();
 for(let z=0;z<12;z++){
  for(let [r,b] of [[0,0],[1,0],[2,0],[0,1],[1,2],[12,0],[13,0]]){
   field(z,r,b);const m=sc.mobs.find(m=>m.hp>0&&!m.boss);
   ok(m,'initial monster');kill(m);
   const extra=activate();ok(extra.length>0,'extra');
   const v=extra[0];ok(!v.boss&&v.farm20,'spawn');
   seen.add([z,r,b].join('-'))
  }
 }
 for(const r of [3,4,5,6,7,8,9,10,11,14]){
   field(0,r);Farm20.kill(s,{elite:true},sc);ok(!sc.farm20,'nonfield')
 }
 field(1,0);const pl=sc.platforms.find(a=>a.w>=150&&a.y<G-225);ok(pl,'ledge');
 p.x=pl.x+pl.w/2;p.y=pl.y;kill(sc.mobs[0]);const arr=activate();ok(arr.every(m=>m.gy===pl.y&&m.x>=pl.x+10&&m.x<=pl.x+pl.w-10),'platform');
 field(1,4);openPanel('farm20');notices=[];render();
 return {liveReport,total,elites:qa,patterns:signs.size,fields:seen.size};
}"""
def run():
 ap=argparse.ArgumentParser()
 ap.add_argument('--preview',action='store_true')
 ap.add_argument('--baseline')
 ap.add_argument('--photo',action='store_true')
 args=ap.parse_args()
 with sync_playwright() as pw:
  browser=pw.chromium.launch(channel='msedge',headless=True,args=['--allow-file-access-from-files'])
  page=browser.new_page(offline=True,viewport={'width':1280,'height':720})
  errors=[]
  page.on('pageerror',lambda e: errors.append(str(e)))
  page.add_init_script("window.requestAnimationFrame=()=>0")
  if args.preview:
   from zipfile import ZipFile
   prev=ZipFile(args.baseline) if args.baseline else None
   read=lambda n:prev.read('work/'+n).decode('utf-8-sig') if prev and n!='farm20.js' else (P/n).read_text('utf-8-sig')
   names=re.search(r"names='(.*?)'",read('build.py'))[1].split()
   if 'farm20' not in names:names.insert(names.index('validate'),'farm20')
   def mod(n):
    src=read(n+'.js')
    if 'Farm20' not in src:
     if n=='battle':
      src=src.replace('Lineage.kill(s,m,sc);','Lineage.kill(s,m,sc);Farm20.kill(s,m,sc);').replace('if(m.ridge==null)World.record(m)','if(!m.farm20&&m.ridge==null)World.record(m)').replace('hidden(r))&&!m.summon){','hidden(r))&&!m.summon&&!m.farm20){').replace('Haul.toss(m,amount,ore,pots,quality)','Haul.toss(m,amount,ore,pots,Farm20.quality(m,quality))').replace('Scroll18.tick(dt);','Scroll18.tick(dt);Farm20.tick(dt);').replace('function power(m){return ','function power(m){return Farm20.power(m)*')
     if n=='main':src=src.replace('clearInput();Gear.init(s);','clearInput();Farm20.init(s);Gear.init(s);')
     if n=='validate':src=src.replace('!Spell.valid(d)','!Farm20.valid(d)||!Spell.valid(d)')
     if n=='view':src=src.replace('Scroll18.draw();','Scroll18.draw();Farm20.draw(c);').replace('Scroll18.hud();','Scroll18.hud();Farm20.hud();')
     if n=='menus':src=src.replace("if(menu==='folio')","if(menu==='farm20')Farm20.panel();else if(menu==='folio')")
    return '<script>\n'+src+'\n</script>'
   html=read('shell.html').replace('/*ATLAS*/',','.join('"'+(P/f'art{i}.png').as_uri()+'"' for i in range(10)))
   html=html.replace('<!--MODULES-->','\n'.join(mod(n) for n in names))
   page.route('**/shell.html',lambda r:r.fulfill(body=html,content_type='text/html; charset=utf-8'))
   page.goto((P/'shell.html').as_uri())
  else:page.goto((P.parent/'outputs'/'桃灯夜行.html').as_uri())
  page.wait_for_selector('#splash',state='detached',timeout=10000)
  assert not errors,errors
  print(page.evaluate(TEST))
  if args.photo:(P/'farm20.jpg').write_bytes(base64.b64decode(page.evaluate("canvas.toDataURL('image/jpeg',.96).split(',')[1]")))
  if not args.preview:
   page.keyboard.press('Escape')
   page.keyboard.press('F4')
   assert page.evaluate("menu==='farm20'")
  assert not errors,errors
  browser.close()
if __name__=='__main__':run()
