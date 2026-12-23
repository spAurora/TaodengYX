"""2.1 persistence plus 2.2 skill timing. Run against the built game or pass --source for local JS."""
from pathlib import Path
import sys,re,base64
from playwright.sync_api import sync_playwright
P=Path(__file__).resolve().parent
def source(pg):
 names=re.search(r"names='(.*?)'",(P/'build.py').read_text('utf8'))[1].split()
 source=(P/'shell.html').read_text('utf8').replace('/*ATLAS*/',','.join('"data:image/png;base64,'+base64.b64encode((P/f'art{i}.png').read_bytes()).decode()+'"' for i in range(10)))
 source=source.replace('<!--MODULES-->','\n'.join('<script>\n'+(P/(n+'.js')).read_text('utf-8-sig')+'\n</script>' for n in names))
 pg.route('**/shell.html',lambda r:r.fulfill(body=source,content_type='text/html; charset=utf-8'));pg.goto((P/'shell.html').as_uri())
TEST=r"""()=>{
 enabled=false;screenShake=false;
 const check=(x,k)=>{if(!x)throw Error(k+' '+JSON.stringify([s.job,s.tier,s.lineage?.path,p.attack,s.play,menu]))};
 const fresh=(j=1,a=2,b=2)=>{
   slot=j;begin(j);back();s.level=48;s.clear=48;s.tier=a;
   s.lineage={foes:8,elite:1,arts:4,drill:24,boss:2,study:0,path:b,r:[0,0,0]};
   s.scroll18={r:Array(16).fill(0)};s.scroll18.r[Scroll18.branch(s)]=1;
   stats();enter(0,4);notices=[];fog=0;
   check(validHero(s),'original hero');
 };
 const step=n=>{for(let j=0;j<n;j++)tick(1/60)};
 let count=0;
 for(let j=0;j<4;j++)for(let a=1;a<=2;a++)for(let b=1;b<=2;b++){
  fresh(j,a,b);const list=Spell.list();check(list.length===30,'all 30');
  for(const m of list){
   if(a>1&&m.id<25||b>1&&m.id<27)continue;
   const id=m.id;
   const timed=id!==0;
   check(m.cd>0&&m.cd<=14,'interval '+id);
   s.play+=.51;enter(0,4);s.mp=st.mp;
   check(fire(id),'first cast '+id);
   check(Math.abs(Spell.cool(id)-m.cd)<1e-5,'duration '+id);
   if(timed){
    enter(0,4);const mp=s.mp;
    check(!fire(id)&&s.mp===mp,'cast while cooling '+id);
    check(validHero(s),'timer saved '+id);
    s.play+=m.cd-.05;check(!fire(id),'early cast '+id);s.play+=.05;
    check(fire(id),'ready cast '+id)
   }
   count++
  }
 }
 check(count===164,'all unique skills');
 fresh();let id=29;check(Spell.set(0,id)&&Spell.cast(id),'equip special');step(45);
 let left=Spell.cool(id);check(left>7&&left<8,'elapsed');
 openPanel('folio');step(30);check(left===Spell.cool(id),'paused');
 Spell.switchTo(1);Spell.set(2,id);check(Spell.cool(id)===left,'same cooldown on different page');
 back();enter(0,0);check(!Spell.cast(id)&&Spell.cool(id)===left,'travel');
 save();let d=Hub20.read(localStorage.getItem(saveKey(slot)));
 check(validHero(d),'valid after save');let old=structuredClone(d);delete old.spells.until21;delete old.spells.next22;
 check(validHero(old),'2.0 hero accepted');let bad=structuredClone(d);
 bad.spells.until21[id]=bad.play+100;check(!validHero(bad),'tampered timer');
 loadSlot(slot,d);check(Spell.cool(id)===left,'reload');
 fresh(0);check(Spell.cool(id)===0,'independent hero');
 Spell.set(0,29);s.mp=0;check(!fire(29)&&!Spell.cool(29),'not enough mana');s.mp=st.mp;
 const orig=fire,log=[];fire=i=>{const ok=orig(i);if(ok)log.push([i,s.play]);return ok};
 keys={KeyK:true};Spell.key('KeyK');step(540);keys={};
 const specials=log.filter(r=>r[0]===29);
 check(specials.length===2&&specials[1][1]-specials[0][1]>=8-1e-5&&!log.some(r=>r[0]===0),'held skill waits for recovery');
 log.length=0;Spell.set(1,4);keys={KeyK:true,KeyL:true};step(90);keys={};
 check(log.some(r=>r[0]===4)&&!log.some(r=>r[0]===0),'ready skill priority');
 step(32);log.length=0;Spell.set(3,21);keys={Digit6:true};s.mp=st.mp;Spell.key('Digit6');step(590);keys={};
 check(log.filter(r=>r[0]===21).length===1&&log.length===1,'buff only once');
 fire=orig;fresh(2);Spell.switchTo(1);
 [4,5,10,13,17,20,22,29].forEach((id,k)=>Spell.set(k,id));
 for(let id of [29,22,20,17]){step(34);s.mp=st.mp;check(fire(id),'HUD '+id)}
 fog=0;notices=[];render();check(validHero(s),'final save');
 return {count,held:specials,remaining:Spell.cool(29),buff:Spell.cool(22)}
}"""
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='msedge',headless=True,args=['--mute-audio'])
 pg=b.new_page(offline=True,viewport={'width':1280,'height':720})
 errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
 pg.add_init_script('window.requestAnimationFrame=()=>0')
 if '--source' in sys.argv:source(pg)
 else:pg.goto((P.parent/'outputs/桃灯夜行.html').as_uri())
 pg.wait_for_selector('#splash',state='detached',timeout=12000)
 print(pg.evaluate(TEST))
 if '--photo' in sys.argv:pg.screenshot(path=str(P/'cooldown21.jpg'),type='jpeg',quality=95)
 pg.keyboard.press('Quote');pg.evaluate('render()')
 assert pg.evaluate("menu==='folio'"),errs
 assert not errs,errs
 b.close()
