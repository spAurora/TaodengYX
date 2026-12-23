"""Run with python work/qa_armory17.py in an isolated, offline Edge profile.

The default build is assembled entirely in memory. Pass --bundled after packaging.
"""
from pathlib import Path
import re
import sys
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent


def test(page):
    if '--bundled' in sys.argv:
        game = HERE.parent / 'outputs' / '桃灯夜行.html'
    else:
        modules = re.search("names='(.*?)'", (HERE/'build.py').read_text(encoding='utf-8'))[1].split()
        if 'armory' not in modules:
            modules.insert(modules.index('gear')+1, 'armory')
        game = HERE / 'shell.html'
        src = game.read_text(encoding='utf-8').replace('/*ATLAS*/', ','.join(
            '"'+(HERE/f'art{i}.png').as_uri()+'"' for i in range(10)))
        src = src.replace('<!--MODULES-->', '\n'.join(
            '<script src="'+(HERE/f'{n}.js').as_uri()+'"></script>' for n in modules))
        page.route('**/shell.html', lambda r: r.fulfill(body=src, content_type='text/html; charset=utf-8'))
    page.goto(game.as_uri())
    ev = page.evaluate

    def boot():
        page.wait_for_function("!document.querySelector('#splash')&&slotData.length===4")
        ev("""()=>{
          enabled=false;window.ok=(b,msg)=>{if(!b)throw Error(msg)};
          window.pressAt=(x,y)=>{
            clicks=[];if(menu==='armory')Armory.panel();else menus();
            ok(clicks.some(b=>x>=b.x&&x<b.x+b.w&&y>=b.y&&y<b.y+b.h),'no button '+x+','+y);
            canvas.dispatchEvent(new PointerEvent('pointerdown',{clientX:x,clientY:y,button:0}))
          };
          window.verify=()=>ok(validHero(JSON.parse(JSON.stringify(s))),'invalid save')
        }""")

    boot()
    ev("""()=>{
      begin(0);back();verify();
      ok(!s.armory&&!s.gear.slots[0].mods,'legacy initialization');
      s.gear.slots[0].rank=6;
      for(let j=0;j<4;j++){
        const names=new Set();
        for(let group=0;group<3;group++)for(let slot=0;slot<4;slot++)for(let n=0;n<12;n++){
          const i=Armory.roll({slot,level:5*n+5,q:[2,4,3][group],rank:0,bonus:2},group);
          const name=Gear.name({job:j},i);
          ok(!name.includes('undefined')&&i.mods.length===i.q-1,'bad model');
          names.add(name);
        }
        for(let sig=0;sig<72;sig++)names.add(Gear.name({job:j},{make:3,sig,slot:[3,2,1,0,1,0][sig%6]}));
        ok(names.size===216,'duplicate or missing names '+names.size)
      }
      travel(0);
      const m=sc.mobs[0];
      for(let q=0;q<5;q++)Haul.toss(m,2,0,0,q);
      s.haul.auto=-1;
      verify();
      ok(s.haul.queue.every((a,k)=>a.item.mods.length===Math.max(0,k-1)),'quality count');
      const bad=structuredClone(s);bad.haul.queue[4].item.mods=[0,0,0];ok(!validHero(bad),'bad pending mods');
      Haul.flush(s);ok(s.gear.bag.length===5,'pickup');
      openPanel('bag');pressAt(905,220);ok(menu==='armory','bag details');
      pressAt(418,155);pressAt(376,262);pressAt(577,364);pressAt(273,164);
      pressAt(1032,235);verify();back();village(0);
      while(s.gear.bag.length<80)s.gear.bag.push(Gear.roll(2,2));
      for(let i of s.gear.bag)i.lock=true;
      const before=JSON.stringify(s.gear.bag);
      Haul.toss(m,2,0,0,4);Haul.flush(s);
      ok(s.haul.spare.length===1&&s.haul.spare[0].mods.length===3,'spare');
      s.side[0]=2;ok(Armory.quest(s,0,0).includes('待领'),'full pack');
      ok(!Armory.quest(s,0,0)&&before===JSON.stringify(s.gear.bag),'repeat or overwritten');
      verify();save()
    }""")
    pending = ev("s.armory.prizes[0]")
    page.reload()
    boot()
    page.keyboard.press('Enter')
    assert ev('s.armory.prizes[0]') == pending
    ev("""()=>{
      s.gear.bag.pop();openPanel('armory');pressAt(620,164);pressAt(1026,237);
      const prize=s.gear.bag[0];
      ok(prize.sig===0&&prize.lock&&s.armory.prizes[0]===1,'claim');
      const expected=Gear.stats(s,prize);pressAt(1026,237);
      ok(JSON.stringify(expected)===JSON.stringify(Gear.stats(s)),'actual stat mismatch');
      ok(!Armory.quest(s,0,0),'duplicate award');verify();
      const bad=structuredClone(s);bad.gear.slots[3].mods=[-1,39,40];ok(!validHero(bad),'malformed mod');
      const copy=structuredClone(s);copy.gear.bag[4]=structuredClone(copy.gear.slots[3]);copy.gear.bag[4].rank=0;
      ok(!validHero(copy),'duplicated task item');
      back();s.gear.bag=[];s.clear=48;s.level=60;
      const record=()=>({wins:Array(12).fill(1),best:Array(12).fill(100)});
      s.raid={...record(),night:record(),mode:0,spent:0};
      for(let z=0;z<12;z++){
        s.side[z]=2;
        for(let j=0;j<2;j++)s.world.records[48+z*2+j]={down:4,elite:0,lights:0,box:false,post:false,done:true};
        for(let k=0;k<6;k++){
          if(z||k)ok(Armory.quest(s,z,k),'missing quest '+z+':'+k);
          ok(!Armory.quest(s,z,k),'repeated quest')
        }
      }
      ok(s.armory.prizes.every(n=>n===1)&&s.gear.bag.length===71,'72 rewards');
      verify();Gear.auto(s);ok(s.gear.slots[0].rank===6,'lost rank');verify();
      const n=s.gear.bag.length,ore=s.ore;s.haul.auto=2;
      Haul.toss({idx:1,zone:0,lv:1},0,0,0,0);Haul.flush(s);
      ok(s.ore===ore+1&&s.gear.bag.length===n,'auto salvage');verify()
    }""")
    if ev("shortcut.Backslash==='armory'"):
        page.keyboard.press('Backslash')
        assert ev("menu==='armory'")
    elif '--bundled' in sys.argv:
        raise AssertionError('Backslash binding missing from bundle')
    print('PASS 216 names per class, 5 qualities, pickup, 80 locked, fox overflow, pending reload, 72 quest claims, compare, inheritance and salvage')
    if '--bundled' not in sys.argv:
        return
    page.keyboard.press('Escape')
    assert ev("!menu")
    # Accelerate walking only. The engine handles damage, drops, objectives and awards.
    result = ev("""()=>{
      let seed=1707;
      Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
      const warp=(o,dx=0)=>{p.x=o.x+dx;p.y=o.y;p.air=false;p.vy=0;sc.cam=clamp(p.x-526,0,sc.width-1280)};
      const talk=()=>{for(let j=0;j<4&&menu==='talk';j++)primary();ok(!menu,'blocked '+menu)};
      const all=()=>s.gear.slots.concat(s.gear.bag);
      const prize=k=>{
        const a=all().filter(i=>i.sig===k);
        ok(a.length===1&&a[0].lock&&s.armory.prizes[k]===1,'missing or duplicate prize '+k);
        verify();return Gear.name(s,a[0])
      };
      function fight(m){
        ok(m&&m.hp>0,'no target '+goalText());
        for(let n=0;n<9000&&!menu&&m.hp>0;n++){
          if(n%10===0){warp(m,-42);p.dir=1}
          keys={KeyJ:true,KeyK:true};
          if(s.hp<st.hp*.45&&s.pots&&p.potCd<=0)potion();
          tick(.01)
        }
        keys={};ok(m.hp<=0&&menu!=='dead','combat '+menu+' '+goalText()+' hp '+m.hp+' hero '+s.hp)
      }
      const drops=[];
      function boss(m,k){
        Haul.flush(s);
        const before=new Set(all());
        fight(m);ok(sc.done&&sc.result,'missing victory '+k);
        Haul.flush(s);
        const item=all().find(i=>!before.has(i)&&i.make!==3&&i.q>=3);
        ok(item&&item.mods.length===item.q-1,'boss missing graded loot '+k);
        drops.push([k,Gear.name(s,item),item.q]);
        prize(k);warp({x:718,y:G});interact();ok(menu==='talk','no recap');talk()
      }
      begin(0);talk();travel(0);talk();
      warp(sc.chest);interact();ok(s.side[0]===1,'commission chest');
      openPanel('journal');pressAt(995,580);talk();
      ok(s.side[0]===2,'commission turn in');prize(0);equipBest();
      for(let b=1;b<=2;b++){
        World.goto(0,b-1,b);talk();
        ok(sc.road.rule===b-1,'wrong street');
        for(const o of sc.lamps){warp(o);interact();ok(o.open,'relic')}
        for(let j=0;j<2&&!sc.done;j++)fight(sc.mobs.find(m=>m.sealBit&&m.hp>0));
        ok(sc.done&&s.clear===b,'street incomplete '+b);
        prize(b);talk();equipBest()
      }
      travel(2);talk();
      for(let j=0;j<2&&!sc.done;j++)fight(sc.mobs.find(m=>m.sealBit&&m.hp>0));
      ok(s.clear===3,'boss not unlocked');
      for(let pass=1;pass<=2;pass++){
        village(0);equipBest();travel(3);talk();
        boss(sc.mobs.find(m=>m.boss),3);ok(s.clear===4,'chapter clear');
        village(0);
        for(let night=0;night<2;night++){
          equipBest();openPanel('raid');pressAt(night?395:270,150);pressAt(235,200);pressAt(695,582);
          const a=sc.raid;
          ok(sc.room===14&&sc.zone===0&&a.night===!!night,'raid mode');
          for(let j=0;j<6&&a.guards;j++)fight(sc.mobs.find(m=>m.raidGuard&&m.hp>0));
          tick(.03);ok(a.phase===1,'guards');
          for(let i=0;i<3;i++){warp(a.points[i]);interact();tick(.03)}
          ok(a.phase===2,'puzzle');boss(a.boss,4+night);
          ok((night?s.raid.night:s.raid).wins[0]===pass&&sc.room===4,'raid tally')
        }
      }
      const prizes=[0,1,2,3,4,5].map(prize);
      save();return {prizes,drops,kills:s.kills,level:s.level}
    }""")
    print('PASS six quest paths, six boss drops, no duplicate first clears', result)
    page.reload()
    boot()
    page.keyboard.press('Enter')
    page.keyboard.press('Backslash')
    assert ev('''()=>{
      verify();
      const a=s.gear.slots.concat(s.gear.bag).filter(i=>i.make===3);
      return menu==='armory'&&a.length===6&&a.every(i=>i.lock)&&new Set(a.map(i=>i.sig)).size===6
    }''')
    print('PASS six locked prizes and Backslash after reload')


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel='msedge', headless=True)
        page = browser.new_page(offline=True, viewport={'width':1280,'height':720})
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        test(page)
        assert not errors, errors
        browser.close()
