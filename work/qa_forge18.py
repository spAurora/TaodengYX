"""Offline Forge18 smoke and regression checks.

Default injects the current forge into a disposable older game tab. --bundled
requires the integrated game itself. --photo writes only work/forge18.jpg.
"""
import base64
from pathlib import Path
import sys

from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
GAME = HERE.parent / 'outputs' / '桃灯夜行.html'
BUNDLED = '--bundled' in sys.argv


def run(page):
    ev = page.evaluate
    page.goto(GAME.as_uri())

    def boot():
        page.wait_for_function("!document.querySelector('#splash') && slotData.length===4")
        if BUNDLED:
            assert ev("typeof Forge18==='object'&&typeof Forage==='object'")
        else:
            if not ev("typeof Forage==='object'"):
                if (HERE/'forage.js').exists():
                    page.add_script_tag(content=(HERE/'forage.js').read_text(encoding='utf-8-sig'))
                else:
                    ev("""()=>{window.Forage={
                      init:d=>d.forage??={stock:Array(16).fill(0),found:Array(16).fill(0)},
                      amount:(d,z)=>d.forage?.stock[z]??0,
                      spend:(d,z,n)=>Forage.amount(d,z)>=n&&(d.forage.stock[z]-=n)>=0,
                      name:z=>['桃花绒','竹露','穗金砂','莲心珠','萤菌粉','龙鳞屑','风蚀铜','寒玉',
                        '赤炉渣','云蚕丝','青灯芯','月魄石','魁牙','将魂印'][z],
                      track:(d,z,n)=>d.forage.target=[z,n]
                    }}""")
            page.add_script_tag(content=(HERE/'forge18.js').read_text(encoding='utf-8-sig'))
        ev("""integrated=>{
          enabled=false;window.integrated=integrated;
          window.check=(x,msg)=>{if(!x)throw Error(msg+' '+JSON.stringify(s?.forge18))};
          window.paint=()=>{clicks=[];if(integrated){menus();Scroll18.nav()}else Forge18.panel()};
          window.action=(x=942,y=586)=>{
            paint();return clicks.find(b=>x>=b.x&&x<b.x+b.w&&y>=b.y&&y<b.y+b.h)
          };
          window.tap=(x=942,y=586)=>{
            check(action(x,y),'missing '+x+','+y+' menu '+menu);
            canvas.dispatchEvent(new PointerEvent('pointerdown',{clientX:x,clientY:y,button:0}));
            check(validHero(JSON.parse(JSON.stringify(s)))&&Forge18.valid(s),'bad save after click')
          };
          window.mat=()=>JSON.stringify([s.gold,s.ore,s.forage,s.vessels,s.forge18]);
          window.slotAt=i=>tap(238,189+i*102);
          window.hue=i=>tap(440+144*i,491);
          window.node=i=>tap(424+60*i+(i>2?38:0),358);
          window.approx=(x,y)=>Math.abs(x-y)<1e-7;
        }""", BUNDLED)

    boot()
    ev("""()=>{
      begin(0);back();
      check(!s.forge18&&Forge18.valid(s)&&Object.values(Forge18.bonus(s)).every(k=>k===0),'legacy');
      for(const bad of [null,{},[],[[],[],[]],[[1],[],[],[],[]],[[1.5],[],[],[]],[[3],[],[],[]],
          [[-1],[],[],[]],[['1'],[],[],[]],[[null],[],[],[]],[[0,1],[],[],[]],[[1,1,1,1,1,1,1],[],[],[]]]){
        const invalid={...s,forge18:bad};
        check(!Forge18.valid(invalid)&&(!integrated||!validHero(invalid)),'malformed accepted')
      }
      const max=[[30,54,0,6,.06,0],[6,246,8,6,.012,0],[6,54,0,30,.012,.016],[22,198,0,14,.012,0]];
      for(let k=0;k<4;k++){
        const d={...s,level:36,forge18:Array.from({length:4},()=>k===3?[0,1,2,2,0,1]:Array(6).fill(k))};
        check(Forge18.valid(d)&&Object.values(Forge18.bonus(d)).every((n,i)=>approx(n,max[k][i])),'cap '+k)
      }
      Forage.init(s)
    }""")
    if BUNDLED:
        page.keyboard.press('Alt+Digit3')
    else:
        ev("openPanel('forge18')")
    ev("""()=>{
      check(menu==='forge18','shortcut');
      const q=Forage.init(s);
      tap();check(menu==='forage'&&!s.forge18,'track');
      if(integrated){
        check(q.target===0&&q.goal===1,'wrong material target');
        tap(565,686);check(menu==='forge18','return from codex')
      } else openPanel('forge18');
      q.stock.fill(99);q.found.fill(99);
      s.gold=10000;s.ore=200;
      tap(881,422);tap(236,240); // second region
      const old=action(),saveGold=s.gold; s.gold=0;
      check(!action(),'cash gate');s.gold=saveGold;s.ore=0;
      check(!action(),'ore gate');s.ore=200;
      tap();check(!action()&&q.stock[1]===98&&q.stock[0]===99,'level gate or wrong region');
      const before=mat();old.fn();check(mat()===before,'duplicate action');
      s.level=40;tap();
      check(!action(),'no full seals');
      const v=Vessels.init(s);v.full=[7,1,0];tap(897,531);
      const oldSpend=Forage.spend,pre=mat();
      Forage.spend=()=>false;
      try {tap();check(mat()===pre,'spent without material')}finally{Forage.spend=oldSpend}
      tap();check(v.full[1]===0&&v.full[0]===7,'wrong seal consumed');
      tap();tap();check(!action(),'empty medium');tap(880,531);tap(880,531);tap();
      for(let i=1;i<4;i++){
        slotAt(i);
        for(let j=0;j<6;j++){hue(i===3?j%3:i);tap()}
        check(!action(),'max blocked')
      }
      check(s.gold===3240&&s.ore===112&&q.stock[1]===71&&q.stock[12]===87&&q.stock[13]===95&&
            v.full.every(n=>!n),'six stages cost');
      const b=Forge18.bonus(s);
      check(Object.values(b).every((n,i)=>approx(n,[16,138,2,14,.024,.004][i])),'stats');
      if(integrated){
        const base={...st},a=s.forge18;delete s.forge18;stats();
        for(const k in b)check(approx(base[k]-st[k],b[k]),'combat stats '+k);
        s.forge18=a;stats()
      }
      slotAt(0);node(0);hue(1);const beforeChange=mat();
      tap();check(mat()===beforeChange,'premature reforge');
      t+=7;tap();check(mat()===beforeChange,'expired confirmation');
      hue(0);check(!action(),'same direction');
      hue(1);tap();tap();
      const next=Forge18.bonus(s);
      check(next.atk===15&&next.hp===146&&approx(next.crit,.018)&&q.stock[1]===70&&s.gold===3180
        &&s.ore===112&&s.forge18[0].join('')==='100000','single node reforge');
      const fixed=JSON.stringify(s.forge18);
      for(let i=0;i<4;i++)Gear.take(s,{slot:i,level:40,q:4,bonus:i,rank:0});
      check(Gear.auto(s)===4&&JSON.stringify(s.forge18)===fixed,'equipment inheritance');
      back();save()
    }""")
    snap = ev("mat()")
    page.reload()
    boot()
    page.keyboard.press("Enter")
    assert ev("mat()") == snap
    if BUNDLED:
        page.keyboard.press("Alt+Digit3")
    else:
        ev("openPanel('forge18')")
    ev("""()=>{
      check(menu==='forge18','post reload');
      node(0);hue(0);check(!!action(),'no post reload action')
    }""")
    if '--photo' in sys.argv:
        # Show the effect of completing a triple by changing one occupied cell.
        data = ev("""()=>{
          mouse.x=mouse.y=-1;notices=[];render();if(!integrated)Forge18.panel();
          return canvas.toDataURL('image/jpeg',.94).split(',')[1]
        }""")
        (HERE/'forge18.jpg').write_bytes(base64.b64decode(data))
    print("PASS", "bundled" if BUNDLED else "mock", "24 nodes, four patterns, caps, prerequisites, costs, material and vessel choices, track, reload, inheritance and reforge")
    if BUNDLED:
        first = ev("""()=>{
          begin(1);back();travel(0);
          const a=Forge18.bonus(s);
          check(!a.atk&&!a.crit,'cross character');
          for(let n=0;n<12&&!Forage.amount(s,0);n++){
            const m=sc.mobs.find(m=>m.hp>0&&!m.elite&&m.ridge==null&&m.y===G);
            check(m,'no ordinary enemy');
            for(let f=0;f<5000&&m.hp>0&&!menu;f++){
              if(f%10===0){p.x=m.x-75;p.y=m.y;p.air=false;p.vy=0;p.dir=1}
              keys={KeyJ:true,KeyK:true};tick(.01)
            }
            keys={};check(m.hp<=0&&!menu,'combat')
          }
          check(Forage.amount(s,0)>0,'first zone drop');
          openPanel('forge18');const old=st.atk,initial=Forage.amount(s,0);
          tap();check(st.atk===old+2&&Forage.amount(s,0)===initial-1,'actual attack');
          return {kills:s.kills,initial,attack:st.atk,first:s.forge18[0]}
        }""")
        print('PASS first combat material drop to equipped stat', first)


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel='msedge', headless=True)
        page = browser.new_page(offline=True, viewport={'width':1280, 'height':720})
        errors = []
        page.on('pageerror', lambda err: errors.append(str(err)))
        run(page)
        assert not errors, errors
        browser.close()
