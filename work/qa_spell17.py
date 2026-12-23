"""Offline combat, keyboard, loadout and compatibility checks on the packaged game.

python -X utf8 work/qa_spell17.py [path/to/桃灯夜行.html] [--verbose] [--image]
Uses a fresh Edge profile. Only --image writes a file, work/folio17.jpg.
"""
import argparse
from pathlib import Path
from playwright.sync_api import sync_playwright

GAME = Path(__file__).resolve().parent.parent / 'outputs' / '桃灯夜行.html'

SETUP = r"""async () => {
  await ready;
  if(typeof Spell==='undefined'||typeof Folio==='undefined')throw Error('Bundled game is missing Spell or Folio');
  enabled=false;screenShake=false;canvas.focus();
  let randState=202617;
  Math.random=()=>((randState=Math.imul(randState,1664525)+1013904223>>>0)/4294967296);
  const check=(test,label)=>{
    if(!test)throw Error(label+' '+JSON.stringify({job:s?.job,menu,page:s?.spells?.page,skill:p?.skill,mp:s?.mp,attack:p?.attack}))
  };
  const clone=v=>JSON.parse(JSON.stringify(v));
  const start=(j,lv=48)=>{
    slot=j;begin(j);back();s.level=lv;s.clear=lv===1?0:48;
    stats();enter(0,4);fog=0;notices=[];
    check(validHero(s),'invalid initial state')
  };
  const frame=(count=1)=>{
    for(let n=0;n<count;n++){t+=1/90;tick(1/90)}
  };
  // Control target position and health only. All damage below is dealt by the
  // unmodified engine. Keep the fox idle so missed attacks cannot pass by luck.
  const arena=(boss=false)=>{
    enter(0,0,0,1070);fog=0;s.hp=st.hp;s.mp=st.mp;
    sc.mobs.length=0;sc.shots.length=0;p.petCd=1e4;
    const m=addMob(p.x+104,p.y,0,!boss,boss,42);
    m.max=m.hp=1e6;m.cd=1e4;
    return m
  };
  window.qa={check,start,frame,arena,clone};
}"""

TEST = r"""() => {
 const {check,start,frame,arena,clone}=qa;
 const results=[],legacy=[],status=new Set(),rejected=[];
 // Fix a critical roll between the standard and buffed super-critical cutoffs.
 const edgeDamage=m=>{
   const old=Math.random,hp=m.hp;
   try{Math.random=()=>st.crit*.3;hit(m,1000,'none',1);return hp-m.hp}
   finally{Math.random=old}
 };
 for(let j=0;j<4;j++){
   start(j);
   // A pre-1.7 character had no spell or second-promotion fields.
   const old=clone(s);delete old.spells;delete old.lineage;
   const raw=JSON.stringify(old);
   check(validHero(old)&&JSON.stringify(old)===raw,'legacy save validation');
   loadSlot(slot,old);render();
   check(!menu&&s.job===j&&s.level===48&&s.gold===150,'legacy load');
   check(Spell.page()===0&&Spell.bar().join()==='1,2,3,4,5,21,6,7','initial bar');
   const all=Spell.list();
   check(all.length===25&&all.every((a,n)=>a.id===n&&a.name&&a.unlock<=s.level&&(n===0||a.cd===0)),'skill catalog');
   legacy.push(jobs[j]);
   // Verify every skill on all three pages, including swaps and rejection of J.
   for(let n=0;n<3;n++){
     Spell.switchTo(n);
     for(let i=0;i<8;i++){
       const id=n*8+i+1;
       check(Spell.set(i,id)&&Spell.bar()[i]===id&&validHero(s),'bind '+id)
     }
   }
   check(!Spell.set(0,0)&&!Spell.set(8,1)&&!Spell.set(0,25),'invalid assignment');
   const expected=JSON.stringify(s.spells);
   save();const persisted=JSON.parse(localStorage.getItem(saveKey(slot)));
   check(validHero(persisted),'save roundtrip');
   loadSlot(slot,persisted);
   check(JSON.stringify(s.spells)===expected,'loadout was not persisted');
   for(let n=0;n<3;n++){Spell.switchTo(n);Spell.resetBar()}
   Spell.switchTo(0);
   for(const a of Spell.list()){
     const id=a.id,tag=jobs[j]+' #'+id+' '+a.name;
     const m=arena();const before={...st},mana=s.mp,startTime=s.play;
     if(a.effect==='drain')s.hp=st.hp*.45;
     check(Spell.cast(id),tag+' rejected');
     check(p.attack>0&&Math.abs(s.mp-(mana-a.mp))<.01,tag+' animation or mana');
     if(id>0)check(Spell.cool(id)===0,tag+' has extra cooldown');
     else check(Spell.cool(0)>0,tag+' has no basic attack delay');
     if(a.type==='buff'){
       check(Spell.has(a.effect)&&Spell.active().some(v=>v.id===id),tag+' not applied');
       check(Math.abs(s.spells.until[id-21]-startTime-a.span)<.01,tag+' duration');
       const stat={fury:'atk',focus:'crit',haste:'speed',blood:'leech'}[a.effect];
       if(stat)check(st[stat]>before[stat],tag+' failed to change '+stat);
       const mp=s.mp;frame(16);render();
       if(a.effect==='edge')check(edgeDamage(m)>2500,tag+' super-critical');
       if(a.effect==='spring')check(s.mp-mp>2.5,tag+' missing extra mana regeneration');
       if(a.effect==='guard'||a.effect==='veil'){
         const oldRand=Math.random;Math.random=()=>a.effect==='guard'?.5:0;
         p.ifr=0;const hp=s.hp;injure(200,1);Math.random=oldRand;
         if(a.effect==='guard')check(hp-s.hp>0&&hp-s.hp<.85*(200-st.def),tag+' damage reduction');
         else check(s.hp===hp,tag+' evasion')
       }
       status.add(a.effect);
       const saved=JSON.parse(localStorage.getItem(saveKey(slot)));
       check(saved.spells.until[id-21]>saved.play&&validHero(saved),tag+' buff was not saved');
       s.play=startTime+a.span+.01;stats();
       check(!Spell.has(a.effect)&&!Spell.active().length,tag+' expiry');
       if(a.effect==='edge'){
         const damage=edgeDamage(m);
         check(damage>1600&&damage<2000,tag+' should be a standard critical after expiry')
       }
       if(stat)check(st[stat]===before[stat],tag+' persistent stat change');
       results.push([tag,a.effect,a.span]);continue
     }
     let firstHit=0,frozen=false,immobile=false,slowed=false,burn=false,broken=false;
     for(let n=1;n<=151;n++){
       frame();
       if(n===12)render();
       if(m.hp<m.max&&!firstHit)firstHit=n;
       if(m.stun>0)immobile=true;
       if(m.slow>0)slowed=true;
       if(m.burn>0)burn=true;
       if(m.fracture>0)broken=true;
       if(m.chill>0&&m.stun>0)frozen=true
     }
     check(firstHit>0&&m.hp<m.max&&p.chain>0,tag+' did not hit the isolated elite');
     if(a.effect==='freeze')check(frozen,tag+' failed to freeze elite');
     if(a.effect==='slow')check(slowed,tag+' missing slow');
     if(a.effect==='stun'||a.effect==='bind')check(immobile,tag+' missing immobilization');
     if(a.effect==='burn')check(burn,tag+' missing burn');
     if(a.effect==='shatter')check(broken,tag+' missing armor break');
     if(a.effect==='drain')check(s.hp>st.hp*.45,tag+' missing drain');
     check(!sc.shots.some(v=>v.job===4),tag+' pet interfered');
     results.push([tag,firstHit,m.max-m.hp])
   }
 }
 // Exercise the real save gate, not only the Spell object validator.
 const base=clone(s);
 const invalid={page:a=>a.page=4,duplicate:a=>a.bars[1][1]=a.bars[1][0],
   basic:a=>a.bars[0][0]=0,missing:a=>a.bars[0].pop(),unknown:a=>a.bars[1][1]=25,
   expiry:a=>a.until[3]=base.play+999,negative:a=>a.until[0]=-1};
 for(const [name,edit] of Object.entries(invalid)){
   const v=clone(base);edit(v.spells);check(!validHero(v),'accepted malformed '+name);rejected.push(name)
 }
 start(1,1);
 check(!Spell.set(0,24),'bound a locked skill');
 let m=arena(),mp=s.mp;
 check(!Spell.cast(24)&&s.mp===mp,'cast a locked skill');
 s.mp=0;check(!Spell.cast(4)&&s.mp===0,'ignored insufficient mana');
 m=arena(true);check(Spell.cast(4),'boss ice');
 let slowed=false;
 for(let n=0;n<95;n++){
   frame();slowed=slowed||m.slow>0;check(!(m.stun>0),'boss frozen')
 }
 check(slowed&&m.hp<m.max,'boss resisted ice damage or slow');
 return {results,legacy,status:[...status],rejected}
}"""

def controls(page):
    js, press = page.evaluate, page.keyboard.press

    def expect(test, label):
        if not js(f'()=>!!({test})'):
            snapshot = js("()=>[menu,Spell.page(),Spell.bar(),p.skill,p.attack,s.mp]")
            raise AssertionError(f'{label}: {snapshot}')

    def click(x, y):
        js('render()')
        page.mouse.click(x, y)

    js("""()=>{qa.start(1,1);qa.m=qa.arena();
        qa.check(Spell.list()[Spell.bar()[3]].type==='frost'&&
        Spell.list()[Spell.bar()[4]].type==='arc'&&
        Spell.list()[Spell.bar()[5]].type==='buff','first folio ice/lightning/buff');
    }""")
    press('6')
    js('qa.frame(46)')
    expect("!menu&&qa.m.chill>0&&qa.m.stun>0&&qa.m.hp<qa.m.max", '6 did not freeze elite')
    press('7')
    js('qa.frame(18)')
    expect("!menu&&sc.floats.some(v=>v.msg==='碎冰')", '7 did not shatter ice')
    js('qa.frame(62)')
    press('8')
    js('qa.frame(3)')
    expect("!menu&&Spell.has('spring')&&s.spells.until[0]>s.play", '8 did not start mana buff')
    js('render()')
    for n in [1, 2, 0]:
        press('e')
        expect(f"!menu&&Spell.page()==={n}", f'E page {n}')
    js('()=>{qa.start(1);qa.arena()}')
    for i, key in enumerate(['k', 'l', 'i', '6', '7', '8', '9', '0']):
        js('()=>{qa.arena();qa.mp=s.mp}')
        press(key)
        expect(f"!menu&&p.pending===Spell.bar()[{i}]", f'{key} wrong mapping')
        js('qa.frame(2)')
        expect("!menu&&p.attack>0&&s.mp<qa.mp", f'{key} failed')
    # E must drop held attack keys before changing to another bar.
    js('()=>{qa.arena()}')
    page.keyboard.down('6')
    press('e')
    js('qa.frame(3)')
    expect("Spell.page()===1&&!p.attack&&!keys.Digit6", 'held key cast after switch')
    page.keyboard.up('6')
    press('e')
    press('e')
    # Hold an attack to repeat, then verify buffs do not drain mana on repeat.
    js('()=>{qa.arena();qa.before=s.mp}')
    page.keyboard.down('6')
    js('qa.frame(128)')
    page.keyboard.up('6')
    expect("qa.before-s.mp>Spell.list()[4].mp", 'hold did not repeat')
    js('()=>{qa.arena()}')
    page.keyboard.down('8')
    js('qa.frame(4)')
    expires = js("s.spells.until[0]")
    js('qa.frame(120)')
    page.keyboard.up('8')
    expect(f"s.spells.until[0]==={expires}", 'holding a buff retriggered it')

    press('Quote')
    expect("menu==='folio'", 'quote shortcut')
    click(528, 347)  # id 16
    click(117, 573)
    expect("Spell.bar()[0]===16", 'replace K')
    click(249, 173)  # id 2, currently bound to L
    click(117, 573)
    expect("Spell.bar()[0]===2&&Spell.bar()[1]===16", 'swap L and K')
    click(960, 69)
    expect("Spell.page()===1", 'click second page')
    click(823, 69)
    expect("Spell.page()===0&&Spell.bar()[1]===16", 'page isolation')
    click(1095, 651)
    expect("!menu", 'finish editing')
    js('()=>{loadSlot(slot,JSON.parse(localStorage.getItem(saveKey(slot))));qa.m=qa.arena()}')
    expect("Spell.bar()[0]===2&&Spell.bar()[1]===16", 'edited bar after reload')
    press('l')
    expect("p.pending===16&&!menu", 'changed L key')
    js('qa.frame(125)')
    expect("qa.m.hp<qa.m.max", 'changed L failed to hit')
    click(853, 609)
    expect("menu==='folio'", 'HUD setup')
    click(940, 652)
    expect("menu==='confirm'", 'reset confirmation')
    click(754, 411)
    expect("menu==='folio'&&Spell.bar().join()==='1,2,3,4,5,21,6,7'", 'reset current page')
    press('Escape')
    click(475, 610)
    expect("!menu&&Spell.page()===1", 'HUD switch')
    click(405, 610)
    js('()=>{qa.m=qa.arena()}')
    click(591, 661)  # slot 6
    js('qa.frame(44)')
    expect("qa.m.chill>0&&qa.m.hp<qa.m.max", 'click ice icon')
    press('c')
    expect("menu==='arts'", 'C shortcut')
    click(921, 421)
    expect("menu==='folio'", 'C to folio')
    press('Escape')
    for key, panel in zip('67890', ['wardrobe','traces','guild','mine','score']):
        press('Alt+'+key)
        expect(f"menu==='{panel}'", f'Alt+{key} lost {panel}')
        press('Escape')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('game', nargs='?', type=Path, default=GAME)
    parser.add_argument('--verbose', action='store_true')
    parser.add_argument('--image', action='store_true', help='update the folio screenshot')
    args = parser.parse_args()
    errors = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel='msedge', headless=True)
        page = browser.new_page(offline=True, viewport={'width':1280, 'height':720})
        page.add_init_script('window.requestAnimationFrame=()=>{}')
        page.on('pageerror', lambda err: errors.append(str(err)))
        page.goto(args.game.resolve().as_uri())
        page.evaluate(SETUP)
        report = page.evaluate(TEST)
        results = report.pop('results')
        if args.verbose:
            for row in results:
                print(*row)
        if len(results)!=100 or len(report['status'])!=8:
            raise AssertionError('incomplete spell coverage')
        print('Combat passed. 84 attacks and 16 buffs.',report)
        controls(page)
        if args.image:
            page.evaluate("""()=>{qa.start(0);[1,9,12,15,20,21,22,24].forEach((id,i)=>Spell.set(i,id));
                live=4.3;openPanel('folio');render()}""")
            page.mouse.click(797,252)
            page.mouse.move(12,2)
            page.evaluate("render()")
            page.screenshot(path=str(Path(__file__).with_name('folio17.jpg')),type='jpeg',quality=96)
        if errors:
            raise AssertionError(errors)
        print('Keys, freeze/shatter, hold, folio clicks, persistence, reset and Alt shortcuts passed.')
        browser.close()


if __name__ == '__main__':
    main()
