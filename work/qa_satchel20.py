"""Offline UI acceptance. python work/qa_satchel20.py [--photo] [--preview]"""
from pathlib import Path
import sys,base64
from playwright.sync_api import sync_playwright
P=Path(__file__).resolve().parent
def setup(pg):
    err=[]
    pg.on("pageerror",lambda e:err.append(str(e)))
    game=P.parent/'outputs/桃灯夜行.html'
    if '--preview' in sys.argv:
        from base64 import b64encode
        names=(P/'build.py').read_text('utf8').split("names='",1)[1].split("'",1)[0].split()
        art=','.join('"data:image/png;base64,'+b64encode((P/f'art{i}.png').read_bytes()).decode()+'"' for i in range(10))
        old=(P/'shell.html').read_text('utf-8-sig').replace('/*ATLAS*/',art)
        def js(n):
            path=P/(n+'.js')
            if path.exists():return path.read_text('utf-8-sig')
            if n=='hub20':return "window.Hub20={keys:{},nav(){},read:JSON.parse,pack:JSON.stringify}"
            if n=='dojo20':return ""
            raise FileNotFoundError(path)
        old=old.replace('<!--MODULES-->','\n'.join('<script>\n'+js(n)+'\n</script>' for n in names))
        pg.route('**/*.html',lambda r:r.fulfill(body=old,content_type='text/html; charset=utf-8'))
    pg.goto(game.as_uri())
    pg.wait_for_function("typeof t!=='undefined'&&t>0")
    ev=pg.evaluate
    ev("window.requestAnimationFrame=()=>{}")
    pg.wait_for_timeout(120)
    ev("""()=>{begin(0);back();enabled=false;fog=0;s.level=48;s.clear=48;s.gold=3728;s.ore=164;
      window.g=s.gear;
      let seed=18;Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
      const make=(slot,lv,q)=>{const i=Gear.roll(lv,q);i.slot=slot;delete i.sigil20;return i};
      g.slots=[make(0,45,4),make(1,39,3),make(2,42,4),make(3,35,2)];
      for(let j=0;j<4;j++)g.slots[j].rank=5-j;
      Armory.quest(s,10,3);
      const gift=g.bag[0];g.bag=[gift,make(1,48,4),make(3,42,3),make(2,36,2),make(2,2,1),make(0,4,0),make(1,4,2)];
      for(const i of [gift,g.slots[0],g.bag[1]])i.sigil20={k:i.slot===1?3:0,r:3,level:i.level,q:i.q,from:i.make,src:i.make===3?i.sig+1:0};
      g.bag[4].lock=true;
      window.guard=(v,m)=>{if(!v)throw Error(m)};
      window.draw=()=>{notices=[];mouse.x=-1;mouse.y=-1;render()};
      window.press=(x,y)=>{draw();const t=clicks.find(b=>b.x<=x&&b.y<=y&&b.x+b.w>x&&b.y+b.h>y);guard(t,x+','+y+' '+menu);t.fn();draw()};
      stats();save()
    }""")
    pg.keyboard.press('b')
    ev("draw()")
    return err
def test(pg):
    err=setup(pg)
    ev=pg.evaluate
    if '--photo' in sys.argv:
        (P/'satchel20.jpg').write_bytes(base64.b64decode(ev("canvas.toDataURL('image/jpeg',.96).split(',')[1]")))
    print(ev("""()=>{
      guard(menu==='bag'&&validHero(s)&&Satchel20.valid(s),'save');
      const capture=()=>{const old=c.fillText,t=[];c.fillText=function(...a){t.push(String(a[0]));return old.apply(this,a)};render();c.fillText=old;return t};
      const text=capture();
      guard(text.some(x=>x.includes('平山海'))&&text.some(x=>x.includes('薪火'))&&text.some(x=>x.includes('寒甲')),'missing affix');
      mouse.x=473;mouse.y=288;
      guard(capture().some(x=>x.includes('悬停预览')),'hover');
      const prev=[...g.slots],item=g.bag[1],cost=Gear.stats(s,item);
      press(74,616);guard(menu==='confirm','record confirmation');primary();draw();
      guard(menu==='bag'&&g.slots.every(i=>i.outfit20===1&&i.lock)&&validHero(s),'save kit');
      press(570,311);press(984,557);
      guard(g.slots[1]===item&&item.rank===4&&JSON.stringify(cost)===JSON.stringify(Gear.stats(s)),'preview differs');
      press(248,108);press(75,617);primary();draw();
      guard(item.outfit20===2&&g.slots[0].outfit20===3&&validHero(s),'multi kit');
      press(211,109);press(364,107);guard(g.slots.every((i,j)=>i===prev[j]),'equip kit');
      const bad=JSON.parse(JSON.stringify(s));bad.gear.slots[1].outfit20=8;
      guard(!Satchel20.valid(bad),'bad kit mask');
      const j=g.bag.indexOf(item);
      const store=s.storage18||{stage:0,items:[],prints:Array(48).fill(0)};
      s.storage18=store;store.items.push(g.bag.splice(j,1)[0]);store.prints[4*Math.floor((item.level-1)/5)+item.slot]=5;
      guard(validHero(s)&&Satchel20.valid(s),'store preset');
      press(248,108);press(364,107);
      guard(g.slots.every((i,j)=>i===prev[j]),'partial kit');
      g.bag.splice(j,0,store.items.pop());press(211,109);
      press(200,617);primary();draw();guard(!g.slots[1].outfit20&&g.slots[1].lock,'clear kit');
      press(248,108);press(364,107);guard(g.slots[1]===item,'equip B');
      press(608,621);guard(capture().includes('2 / 2'),'pagination');
      press(544,139);guard(capture().includes('1 / 1'),'filter');
      press(651,103);press(778,103);press(846,101);
      const protectedItems=g.bag.filter(i=>i.lock||i.make===3||i.q>=3||i.sigil20),n=g.bag.length;
      press(731,621);guard(menu==='confirm','bulk confirmation');
      closeMenu();draw();guard(n===g.bag.length,'cancel');
      press(731,621);primary();draw();
      guard(n>g.bag.length&&protectedItems.every(i=>g.bag.includes(i))&&validHero(s),'unsafe bulk');
      const selected=g.bag[0];press(563,182);press(1160,553);guard(!selected.lock,'unlock');
      press(932,607);guard(menu==='confirm','sale confirmation');
      const goldBefore=s.gold;primary();draw();guard(!g.bag.includes(selected)&&s.gold-goldBefore===Gear.sale(selected),'sale');
      press(1137,513);guard(menu==='sigil20','sigil');
      back();save();const data=localStorage.getItem(saveKey(slot)),d=window.Hub20?Hub20.read(data):JSON.parse(data);guard(validHero(d)&&Satchel20.valid(d),'reload');
      loadSlot(slot,d);openPanel('bag');draw();
      return {items:s.gear.bag.length,stats:cost,firstScreen:text.length,loadout:s.gear.slots.map(i=>i.outfit20)}
    }"""))
    assert not err,err
if __name__=='__main__':
    with sync_playwright() as p:
        b=p.chromium.launch(channel='msedge',headless=True)
        pg=b.new_page(offline=True,viewport={'width':1280,'height':720})
        try:test(pg)
        finally:b.close()


