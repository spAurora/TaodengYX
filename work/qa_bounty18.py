"""In-memory Chrome regression for the campaign bounty board.
python work/qa_bounty18.py [--packaged] [--photo]
During development --preview supplies only missing integration hooks in memory.
"""
import argparse,re,base64
from pathlib import Path
from playwright.sync_api import sync_playwright
P=Path(__file__).resolve().parent
TEST=r"""()=>{
 let seed=181801;
 Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 enabled=false;
 const check=(a,msg)=>{if(!a)throw Error(msg+' '+JSON.stringify([menu,sc?.room,s?.clear,s?.bounty18?.active,s?.bounty18?.wins?.slice(0,6)]))};
 const clone=d=>JSON.parse(JSON.stringify(d));
 const ledger=()=>s.bounty18;
 const get=(x,y)=>{clicks=[];Bounty18.panel();return clicks.find(v=>v.x===x&&v.y===y)?.fn};
 const click=(x,y)=>{const f=get(x,y);check(f,'missing button '+x+'/'+y);f()};
 const show=()=>{if(menu!=='bounty18')openPanel('bounty18')};
 const select=(z,k)=>{show();click(160+80*z,135);click(160,184+k*58)};
 const accept=(z,k)=>{
  select(z,k);click(494,538);
  check(ledger().active.some(b=>b.id===6*z+k)&&validHero(s),'accepted '+z+'/'+k)
 };
 const target=(k,z=0)=>ledger().active.find(b=>b.id===6*z+k);
 const inject=(r,extra={},z=0,night=false)=>{
   const m={zone:z,hp:0,boss:false,idx:0,elite:false,...extra};
   const scene={zone:z,room:r,raid:{night,boss:m}};
   Bounty18.kill(s,m,scene);return [m,scene]
 };
 const redeem=(z,k,dismantle=false)=>{
  const n=ledger().wins[z*6+k],cash=s.gold,ore=s.ore;
  select(z,k);
  const stale=get(dismantle?774:494,538);check(stale,'no payout');
  stale();if(dismantle){check(menu==='confirm','smelt prompt');primary()}
  check(!target(k,z)&&ledger().wins[z*6+k]===n+1&&s.gold>cash&&s.ore>ore&&validHero(s),'redeem '+z+'/'+k);
  const post=JSON.stringify(s);
  stale();check(JSON.stringify(s)===post,'stale callback grant')
 };
 const killAll=pred=>{for(const m of [...sc.mobs])if(pred(m)&&m.hp>0)hit(m,1e8,'none',1)};
 const raid0=()=>{
  check(sc.room===14,'raid entry');
  const a=sc.raid;killAll(m=>m.raidGuard);Raid.tick(.02);
  for(const v of a.points){
   p.x=v.x;p.y=v.y;p.air=false;interact()
  }
  Raid.tick(.02);check(!!a.boss,'raid puzzle');
  killAll(m=>m.boss);check(!!sc.result&&validHero(s),'raid finish')
 };
 begin(0);back();check(s.level===1&&!s.bounty18&&validHero(s),'legacy');
 show();render();select(0,1);check(!get(494,538),'rank lock');
 check(!get(240,135),'region lock');
 accept(0,0);inject(0,{summon:true});inject(0,{elite:true});inject(0,{idx:1});inject(0,{},1);inject(5);
 check(target(0).n===0,'wrong kill counted');
 const [one,scene]=inject(0);Bounty18.kill(s,one,scene);check(target(0).n===1,'duplicate credit');
 const sum=[s.gold,s.ore,s.gear.bag.length].join();
 click(941,538);closeMenu();check(target(0).n===1,'cancel confirmation ignored');
 click(941,538);primary();check(!target(0)&&[s.gold,s.ore,s.gear.bag.length].join()===sum,'cancel farm');
 accept(0,0);click(494,538);check(sc.room===0,'travel to street');back();
 for(const m of sc.mobs.filter(m=>!m.elite&&m.idx===0&&m.y===G).slice(0,2))hit(m,1e8,'none',1);
 check(target(0).n===2,'real kills');save();loadSlot(slot,JSON.parse(localStorage.getItem(saveKey(slot))));
 check(target(0).n===2&&validHero(s),'resume');
 killAll(m=>m.idx===0&&!m.elite);check(target(0).n===4,'first cap');redeem(0,0);
 select(0,2);check(!get(494,538),'premature boss');
 accept(0,1);inject(0,{elite:true});inject(12,{elite:true});redeem(0,1);
 check(s.gear.bag[0].q===2&&s.gear.bag[0].mods.length===1,'spirit reward');
 select(0,2);check(!get(494,538),'opening blocked by chapter');
 s.clear=48;s.level=50;stats();s.intros=Object.fromEntries(BOOK.map((v,k)=>[k,1]));
 accept(0,2);click(494,538);check(sc.room===3,'guide to boss');killAll(m=>m.boss);redeem(0,2);
 accept(0,3);click(494,538);check(sc.room===4,'unexplored secret must use starting point');
 enter(0,12);killAll(()=>true);check(target(3).n===9,'hidden kills');redeem(0,3);
 accept(0,4);click(494,538);check(!sc.raid.night,'normal raid');raid0();
 check(target(4).step===1&&target(4).n===1,'guard and boss');redeem(0,4);
 accept(0,5);accept(0,0);accept(0,2);select(0,1);check(!get(494,538),'fourth assignment');
 inject(3,{boss:true});check(target(5).n===0,'skipped chain');select(0,5);click(494,538);
 check(sc.room===12,'revisit secret');killAll(m=>!m.elite&&m.idx===1);
 check(target(0).n===5&&(target(5).n>=5||target(5).step===1),'parallel target credit');killAll(()=>true);
 check(target(5).step===1&&target(5).n===0,'first stage');select(0,5);click(494,538);killAll(m=>m.boss);
 check(target(5).step===2,'second stage');
 inject(14,{boss:true});check(!target(5).n,'normal raid cannot finish night contract');
 select(0,5);click(494,538);check(sc.raid.night,'night guide');raid0();check(target(5).n===1&&validHero(s),'third stage');
 select(0,5);click(1040,425);
 while(s.gear.bag.length<80)Gear.drop(s,5,1);
 const pending=JSON.stringify(s);click(494,538);check(pending===JSON.stringify(s),'full bag consumed reward');
 save();loadSlot(slot,JSON.parse(localStorage.getItem(saveKey(slot))));
 check(target(5).n===1&&validHero(s),'full bag reload');
 const temp=s.gear.bag.pop();select(0,5);click(1040,425);redeem(0,5);
 const item=s.gear.bag[0];
 check(item.slot===3&&item.q===4&&item.mods.length===3&&item.mods.every(v=>v%3===2)&&item.level===s.level&&Gear.valid(s),'night reward');
 redeem(0,0);redeem(0,2,true);
 const saved=clone(s);
 for(const data of [null,{}, {wins:[1],active:[]},{wins:Array(72).fill(-1),active:[]},
  {wins:Array.from({length:72},(_,j)=>+(j===5)),active:[]},{wins:s.bounty18.wins,active:[{id:0,n:99,step:0}]},
  {wins:s.bounty18.wins,active:[{id:5,n:6,step:0}]},{wins:s.bounty18.wins,active:Array(2).fill({id:0,n:0,step:0})}]){
   const d=clone(saved);d.bounty18=data;check(!validHero(d),'invalid bounty accepted')
 }
 // Matrix test of the kill hook only. Real combat/room hooks were exercised above.
 for(let z=1;z<12;z++){
  for(let k=0;k<6;k++){
   accept(z,k);
   if(k===0)for(let n=0;n<4;n++)inject(0,{idx:z%3},z);
   if(k===1)for(let n=0;n<2;n++)inject(2,{elite:true},z);
   if(k===2)inject(3,{boss:true},z);
   if(k===3||k===5)for(let n=0;n<9;n++)inject(12+z%2,{},z);
   if(k===4){for(let n=0;n<4;n++)inject(14,{raidGuard:true},z);inject(14,{boss:true},z)}
   if(k===5){inject(3,{boss:true},z);inject(14,{boss:true},z,true)}
   redeem(z,k,k!==0)
  }
 }
 check(s.bounty18.wins.every(n=>n>=1)&&validHero(s),'all 72');
 const wards=s.vessels.wards;
 for(let pass=1;pass<3;pass++){
  accept(0,5);for(let n=0;n<6;n++)inject(12+pass%2);
  inject(3,{boss:true});inject(14,{boss:true},0,true);redeem(0,5,true)
 }
 check(s.vessels.wards===wards+1&&validHero(s),'third night payout');
 s.gear.bag.splice(45);enter(10,4);
 accept(10,5);accept(10,3);accept(10,0);
 for(let n=0;n<6;n++)inject(13,{idx:2},10);
 inject(3,{boss:true},10);select(10,5);notices=[];fog=0;
 render();return {slots:ledger().active,completed:ledger().wins.filter(Boolean).length,gear:item.mods,ward:s.vessels.wards-wards}
}"""
def run():
    parser=argparse.ArgumentParser()
    for flag in ['packaged','photo','preview']:
        parser.add_argument('--'+flag,action='store_true')
    args=parser.parse_args()
    with sync_playwright() as pw:
        browser=pw.chromium.launch(channel='chrome',headless=True,args=['--allow-file-access-from-files'])
        pg=browser.new_page(viewport={'width':1280,'height':720},offline=True)
        errors=[]
        pg.on('pageerror',lambda e:errors.append(str(e)))
        pg.add_init_script('window.requestAnimationFrame=()=>0')
        if args.packaged:
            pg.goto((P.parent/'outputs'/'桃灯夜行.html').as_uri())
        else:
            modules=re.search(r"names='(.*?)'",(P/'build.py').read_text('utf-8'))[1].split()
            html=(P/'shell.html').read_text('utf-8').replace('/*ATLAS*/',','.join('"'+(P/f'art{i}.png').as_uri()+'"' for i in range(10)))
            if args.preview and 'bounty18' not in modules:modules.insert(modules.index('validate'),'bounty18')
            parts=[]
            for n in modules:
                src=(P/(n+'.js')).read_text('utf-8-sig')
                if args.preview:
                    if n=='validate' and 'Bounty18.valid' not in src:src=src.replace('!Spell.valid(d)','!Bounty18.valid(d)||!Spell.valid(d)')
                    if n=='battle' and 'Bounty18.kill' not in src:src=src.replace('Lineage.kill(s,m,sc);','Lineage.kill(s,m,sc);Bounty18.kill(s,m,sc);')
                    if n=='menus' and 'Bounty18.panel' not in src:src=src.replace("if(menu==='folio')","if(menu==='bounty18')Bounty18.panel();else if(menu==='folio')")
                parts.append('<script>\n'+src+'\n</script>')
            html=html.replace('<!--MODULES-->','\n'.join(parts))
            pg.route('**/shell.html',lambda r:r.fulfill(body=html,content_type='text/html; charset=utf-8'))
            pg.goto((P/'shell.html').as_uri())
        pg.wait_for_selector('#splash',state='detached',timeout=7500)
        assert not errors,errors
        print(pg.evaluate(TEST))
        if args.photo:
            (P/'bounty18.jpg').write_bytes(base64.b64decode(pg.evaluate("canvas.toDataURL('image/jpeg',.96).split(',')[1]")))
        pg.keyboard.press('Escape')
        pg.evaluate('render()')
        if not args.preview:
            pg.keyboard.press('Alt+2')
            assert pg.evaluate("menu==='bounty18'")
        assert not errors,errors
        browser.close()
if __name__=='__main__':run()
