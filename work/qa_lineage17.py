"""Headless first/second promotion checks in Chrome. No writes to the packaged game."""
import argparse
import re
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parent
RUN=r"""()=>{
 let seed=1728;
 Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const ok=(what,msg)=>{if(!what)throw Error(msg+' / '+JSON.stringify([s?.job,s?.level,s?.tier,s?.lineage,menu]))};
 const cp=x=>JSON.parse(JSON.stringify(x));
 const start=(job,level)=>{
  begin(job);back();s.level=level;s.clear=48;s.gold=3000;s.intros[0]=s.intros[2]=s.intros[6]=1;
  enter(0,4);ok(validHero(s),'fixture')
 };
 const click=(x,y)=>{
  render();
  const b=clicks.find(b=>b.x===x&&b.y===y);
  ok(b,'button '+x+','+y);b.fn()
 };
 const promote=(k)=>click(393,304+144*(k-1));
 const first=()=>{openPanel('arts');click(779,345);ok(menu==='lineage','lineage')};
 function attack(z){
  enter(z,3);
  for(let i=0;i<6500&&!sc.done&&!menu;i++){
   const b=sc.mobs[0];
   const dx=b.x-p.x;
   keys={KeyD:dx>53,KeyA:dx< -53,KeyJ:Math.abs(dx)<120,KeyK:Math.abs(dx)<166};
   if(s.hp<st.hp*.45)potion();
   tick(.01)
  }
  ok(sc.done,'failed combat '+z)
 }
 // No trial flags are written by this test. Eight early bosses, then real repeat boss fights.
 start(0,11);first();render();ok(!clicks.some(b=>b.x===393),'early promotion');back();
 s.level=12;enter(0,4);
 for(let i=0;i<8;i++)attack(0);
 ok(s.lineage.foes===8&&s.lineage.elite===1&&s.lineage.arts===4,'first trial');
 enter(0,4);first();promote(1);ok(s.tier===1&&validHero(s),'first promotion');
 render();ok(!clicks.some(b=>b.x===393),'early second promotion');back();
 // Level fixture only, all 24 special casts and both boss victories must come from combat.
 s.level=28;enter(6,4);
 for(let i=0;i<10&&(!s.lineage.boss||s.lineage.boss<2||s.lineage.drill<24);i++)attack(2);
 enter(0,4);first();promote(2);ok(s.lineage.path===2&&validHero(s),'second promotion');
 const pass=cp(s);
 click(547,292);click(547,380);click(547,468);
 ok(Arts.stats(s).atk>Arts.stats(pass).atk&&Arts.info(s,1).mult>Arts.info(pass,1).mult,'passive');
 ok(validHero(s),'tree data');back();loadSlot(slot,JSON.parse(localStorage.getItem(saveKey(slot))));
 ok(s.lineage.r[0]===3&&s.lineage.path===2,'reload');
 for(const patch of [{foes:9},{study:121},{path:3},{path:0},{r:[3,3,3]},{r:[0,1,-1]},{r:[0,0]},{drill:23}]){
  const d=cp(s);Object.assign(d.lineage,patch);ok(!validHero(d),'reject '+JSON.stringify(patch))
 }
 first();click(874,566);ok(menu==='confirm','reset confirm');primary();
 ok(s.lineage.r[0]===0&&s.lineage.path===2&&validHero(s),'reset specialization');
 const wallet=s.gold;
 click(932,136);closeMenu();
 ok(wallet===s.gold&&s.lineage.path===2&&validHero(s),'cancel reclass');
 s.gold=0;click(932,136);ok(menu==='lineage'&&s.lineage.path===2,'not enough money');s.gold=wallet;
 click(932,136);primary();ok(!s.tier&&!s.lineage.path&&validHero(s),'reset class');
 promote(2);promote(1);ok(validHero(s)&&s.tier===2&&s.lineage.path===1,'change routes');
 click(158,136);click(779,577);primary();ok(!s.tier&&validHero(s),'full reset');
 click(779,401);ok(menu==='folio','skills route');render();back();
 if(typeof Spell!=='undefined'){
  const book=Spell.list();ok(book.length===25&&book.slice(1).every(o=>o.cd===0),'25 actions');
  ok(Spell.set(0,4)&&Spell.bar()[0]===4,'remapped K');openPanel('arts');render();back();
  Spell.resetBar()
 }
 let names=new Set(),cases=[];
 const old=[];
 for(let j=0;j<4;j++)for(let k=1;k<=2;k++){
  start(j,48);s.tier=k;delete s.lineage;
  const before=JSON.stringify(s);
  ok(validHero(s)&&Arts.stats(s).title===Arts.paths[j][k-1][0]&&JSON.stringify(s)===before,'legacy');
  old.push(Arts.stats(s).title);
  for(let n=1;n<=2;n++){
   const d=JSON.parse(before);
   d.lineage=cp(pass.lineage);d.lineage.path=0;d.lineage.study=120;
   loadSlot(slot,d);first();promote(n);
   ok(validHero(s)&&s.lineage.path===n,'route select');
   const title=Arts.stats(s).title;names.add(title);
   for(const [x,y] of [[547,292],[547,380],[547,468],[736,292],[736,380],[925,292],[925,380]])click(x,y);
   ok(validHero(s)&&s.lineage.r.join()==='3,2,2','seven nodes');
   const type=Lineage.modify(s,{id:10,mult:2,mp:12});
   ok(type.mp===10&&type.mult===2.18,'third-party action bonuses');
   if(typeof Spell!=='undefined'){
    const base=Codex17.list(s)[4],live=Spell.list()[4];
    ok(live.mp===base.mp-2&&Math.abs(live.mult-base.mult*1.09)<.001,'new skill specialization')
   }
   back();enter(11,3);
   // Use J/K only and the live attack/animation pipeline. The test observes secondary spell resolution.
   let proc,seq=[0,0,0,1,1,1,0,0,1,0],step=0,enemy=sc.mobs[0];
   for(let i=0;i<2000&&!menu&&!sc.done;i++){
    const dx=enemy.x-p.x;
    keys={KeyD:dx>53,KeyA:dx< -53};
    if(!proc&&Math.abs(dx)<115&&fire(seq[step%seq.length]))step++;
    tick(.01);
    proc=proc||sc.fx.find(e=>e.fromSect);
    if(proc&&proc.hit){render();break}
   }
   ok(proc&&proc.name===title&&proc.hit&&enemy.hp<enemy.max,'secondary hit '+title);
   cases.push(title+' / '+proc.type+' / '+proc.effect)
  }
 }
 ok(names.size===16&&old.length===8,'distinct');
 enter(6,4);first();click(874,566);primary();
 for(const x of [736,925])for(const y of [292,380,468])click(x,y);
 ok(s.lineage.r.join()==='0,3,3'&&validHero(s),'two capstones');
 back();s.hp=st.hp*.5;
 const hp=s.hp,study=s.lineage.study;
 Lineage.kill(s,{boss:true,summon:true},sc);
 ok(s.hp===hp&&s.lineage.study===study,'no summoned credit');
 Lineage.kill(s,{elite:true},sc);
 ok(Math.abs(s.hp-hp-.12*st.hp)<.0001,'golden body');
 return {first:pass.lineage,old,branches:cases}
}"""

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('--packaged',action='store_true')
    parser.add_argument('--preview',action='store_true',help='simulate missing integration hooks in memory only')
    parser.add_argument('--image',action='store_true')
    args=parser.parse_args()
    with sync_playwright() as pw:
        browser=pw.chromium.launch(channel='chrome',headless=True,args=['--allow-file-access-from-files'])
        tab=browser.new_page(viewport={'width':1280,'height':720})
        errors=[]
        tab.on('pageerror',lambda e:errors.append(str(e)))
        tab.add_init_script('window.requestAnimationFrame=()=>0')
        if args.packaged:
            tab.goto((ROOT.parent/'outputs'/'桃灯夜行.html').as_uri())
        else:
            modules=re.search(r"names='(.*?)'",(ROOT/'build.py').read_text('utf-8'))[1].split()
            code=(ROOT/'shell.html').read_text('utf-8').replace('/*ATLAS*/',','.join('"'+(ROOT/f'art{i}.png').as_uri()+'"' for i in range(10)))
            if args.preview:
                for name in ['lineage','spell','codex17','folio']:
                    if name not in modules:modules.insert(modules.index('skills')+1,name)
            body=[]
            for module in modules:
                chunk=(ROOT/(module+'.js')).read_text('utf-8-sig')
                if args.preview:
                    if module=='battle' and 'Lineage.kill' not in chunk:
                        chunk=chunk.replace('Souls.drop(sc,m);if(m.summon)return;', 'Souls.drop(sc,m);if(m.summon)return;Lineage.kill(s,m,sc);')
                    if module=='battle' and 'Lineage.cast' not in chunk:
                        chunk=chunk.replace('sc.fx.push(e);sound(i?', 'sc.fx.push(e);Lineage.cast(s,i);sound(i?')
                    if module=='validate' and 'Lineage.valid' not in chunk:
                        chunk=chunk.replace('!Raid.valid(d)','!Lineage.valid(d)||!Raid.valid(d)')
                    if module=='menus' and 'Lineage.panel' not in chunk:
                        chunk=chunk.replace("else if(menu==='arts'||","else if(menu==='lineage')Lineage.panel();else if(menu==='arts'||")
                    if module=='menus' and 'Folio.panel' not in chunk:
                        chunk=chunk.replace("else if(menu==='arts'||","else if(menu==='folio')Folio.panel();else if(menu==='arts'||")
                body.append('<script>\n'+chunk+'\n</script>')
            html=code.replace('<!--MODULES-->','\n'.join(body))
            tab.route('**/shell.html',lambda r:r.fulfill(body=html,content_type='text/html; charset=utf-8'))
            tab.goto((ROOT/'shell.html').as_uri())
        tab.wait_for_selector('#splash',state='detached',timeout=6000)
        if errors:raise RuntimeError(errors)
        if args.image:
            print(tab.evaluate("""()=>{begin(1);back();s.level=48;s.tier=1;s.lineage={foes:8,arts:4,elite:1,boss:2,drill:24,study:90,path:1,r:[3,1,0]};
            openPanel('lineage');render();return canvas.toDataURL('image/jpeg',.84)}"""))
        else:
            print(tab.evaluate(RUN))
        if errors:raise RuntimeError(errors)
        browser.close()
if __name__=='__main__':main()
