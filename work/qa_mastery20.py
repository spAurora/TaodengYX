"""Offline mastery regression. python work/qa_mastery20.py [--image] [--game file.html]
--preview is only for a local dev copy of the 1.8 game before the main merge."""
import argparse
from pathlib import Path
from playwright.sync_api import sync_playwright
P=Path(__file__).resolve().parent
ap=argparse.ArgumentParser()
ap.add_argument('--game',type=Path,default=P.parent/'outputs/桃灯夜行.html')
ap.add_argument('--preview',action='store_true')
ap.add_argument('--image',action='store_true')
args=ap.parse_args()
SETUP=r"""async()=>{
 await ready;enabled=false;screenShake=false;canvas.focus();
 const check=(v,k)=>{if(!v)throw Error(k+' '+JSON.stringify({job:s?.job,tier:s?.tier,path:s?.lineage?.path,menu}))};
 const start=(j=1,l=48,a=2,b=2)=>{
   slot=j;begin(j);back();s.level=l;s.clear=48;s.tier=a;
   s.lineage={foes:a?8:0,elite:a?1:0,arts:a?4:0,drill:b?24:0,boss:b?2:0,study:0,path:b,r:[0,0,0]};
   if(b){
     s.scroll18={r:Array(16).fill(0)};
     s.scroll18.r[Scroll18.branch(s)]=1;
   }
   stats();enter(0,4);notices=[];fog=0;render();
   check(validHero(s),'fresh');
 };
 const click=(x,y)=>{
   clicks=[];Mastery20.panel();
   const k=clicks.find(b=>x>=b.x&&x<b.x+b.w&&y>=b.y&&y<b.y+b.h);
   if(!k)return false;k.fn();return true
 };
 const choose=id=>click(72+id%5*146,139+Math.floor(id/5)*77);
 const add=(n=1)=>{for(let j=0;j<n;j++)if(!click(880,531))return false;return true};
 const supply=()=>{s.mastery20.souls=999;const q=Forage.init(s);q.stock[12]=q.found[12]=30};
 window.mt={check,start,click,choose,add,supply}
}"""
CASES=r"""()=>{
 const {check,start,click,choose,add,supply}=mt;
 start(1,1,0,0);openPanel('arts');choose(8);check(!add(),'locked');
 choose(4);check(add(3)&&!add(),'level cap');
 check(click(876,395)&&s.mastery20.path[4]===1,'choose offensive');
 choose(5);check(!add(),'point cap');
 choose(29);click(900,413);check(menu==='lineage','path shortcut');
 back();enter(0,0);sc.orbs=[];
 for(let k=0;k<4;k++){
   Souls.drop(sc,{x:p.x+20,y:p.y,elite:false,boss:false});
   sc.orbs=sc.orbs.slice(-1);sc.orbs[0].k=k;
   for(let f=0;f<100;f++)Souls.tick(sc,p,s,st,.01,true)
 }
 check(s.mastery20.souls===5,'soul collection including violet');
 start();openPanel('arts');choose(4);check(add(3)&&!add(),'no soul');
 s.mastery20.souls=36;check(add()&&!add()&&s.mastery20.souls===24,'no tooth');
 check(click(1115,460)&&menu==='forage'&&s.forage.target===12,'track');
 s.forage.stock[12]=s.forage.found[12]=1;openPanel('arts');
 check(add()&&!add()&&!s.mastery20.souls&&!Forage.amount(s,12),'spending');
 click(1111,532);check(menu==='confirm','reset prompt');closeMenu();check(s.mastery20.rank[4]===5,'cancel');
 click(1111,532);primary();check(!s.mastery20.rank[4]&&s.mastery20.seal[4]===2&&add(5),'free retrain');
 check(validHero(s),'valid after retrain');back();
 let unique=new Set(),tested=0;
 for(let j=0;j<4;j++)for(let a of [1,2])for(let b of [1,2]){
   start(j,60,a,b);supply();openPanel('arts');
   const all=Spell.list();
   for(const id of [0,1,2,3,...Array.from({length:26},(_,i)=>4+i)]){
    const base=all[id],k=id<25?id:id<27?25+2*(a-1)+id-25:29+3*((a-1)*2+b-1)+id-27;
    if(unique.has(base.name))continue;
    unique.add(base.name);
    const m=s.mastery20;
    m.rank.fill(0);m.path.fill(0);m.seal.fill(0);
    supply();
    choose(id);check(add(5)&&m.rank[k]===5&&m.souls===963&&Forage.amount(s,12)===(id>24?28:29),'level '+id);
    check(click(886,402),'style 1');const first=Spell.list()[id];
    check(click(1141,402),'style 2');const second=Spell.list()[id];
    if(base.type==='buff'){
     check(first.span===base.span+23&&second.span===base.span+15&&second.mp<base.mp&&second.desc.includes(second.span+' 秒'),'buff '+id)
    }else if(!id){
     check(first.cd<base.cd&&second.range>base.range&&second.mult>base.mult,'basic')
    }else{
     check(first.mult>second.mult&&second.mult>base.mult&&second.range>first.range&&second.mp<first.mp,'move '+id)
    }
    check(validHero(s),'valid '+id);tested+=2
   }
 }
 start();supply();openPanel('arts');choose(29);check(add(5),'secret');
 const i=Scroll18.branch(s),k=29+3*(i%4)+2;
 const name=Spell.list()[29].name;Lineage.reset(s);s.tier=0;
 check(validHero(s)&&Spell.list().length===25&&s.mastery20.rank[k]===5,'respec');
 s.tier=1;s.lineage.path=1;s.scroll18.r[Scroll18.branch(s)]=1;
 const other=Spell.list()[29];check(other.name!==name&&other.before20.mult===other.mult,'branch isolation');
 s.tier=2;s.lineage.path=2;check(Spell.list()[29].mult>Spell.list()[29].before20.mult,'return');
 save();const data=JSON.parse(localStorage.getItem(saveKey(slot)));
 check(validHero(data),'saved');loadSlot(slot,data);
 check(s.mastery20.rank[k]===5&&Spell.list()[29].name===name,'reload');
 for(const change of [
   d=>delete d.mastery20,d=>d.mastery20.rank[0]=10,d=>d.mastery20.souls=-1,d=>d.mastery20.path[0]=1,
   d=>d.mastery20.rank.fill(3),d=>d.mastery20.seal[k]=0,d=>d.mastery20.rank.pop(),
   d=>d.mastery20.rank[31]=3,d=>d.mastery20.seal[31]=1,d=>d.mastery20.rank[0]=.5
 ]){
   const d=JSON.parse(JSON.stringify(s));d.scroll18.r[4]=0;change(d);check(!validHero(d),'invalid accepted '+change)
 }
 return {unique:unique.size,styles:tested}
}"""
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='msedge',headless=True,args=['--mute-audio'])
 pg=b.new_page(offline=True,viewport={'width':1280,'height':720})
 pg.add_init_script('window.requestAnimationFrame=()=>{}')
 errors=[]
 pg.on('pageerror',lambda e:errors.append(str(e)))
 path=args.game.resolve()
 if args.preview:
  src=path.read_text('utf8')
  src=src.replace("<!--MODULES-->",'').replace('</body>',"<script>"+(P/'mastery20.js').read_text('utf8')+"</script></body>")
  src=src.replace("const key=[s.job,s.tier,s.level,Scroll18.rank(s)","const key=[Mastery20.token(s),s.job,s.tier,s.level,Scroll18.rank(s)")
  src=src.replace("  }\n  return book\n }\n function set(i,id)","   for(const a of book)Mastery20.modify(s,a)\n  }\n  return book\n }\n function set(i,id)")
  src=src.replace("Arts.init(s);screen=","Arts.init(s);Mastery20.init(s);screen=").replace("if(!Scroll18.valid(d)","if(!Mastery20.valid(d)||!Scroll18.valid(d)")
  src=src.replace('const old=s.soul||0,k=o.k;', 'const old=s.soul||0,k=o.k;Mastery20.collect(s,k);')
  src=src.replace("if(menu==='arts'||menu==='fox')Arts.panel(c,s,menu,ui)","if(menu==='arts')Mastery20.panel();else if(menu==='artsBase'||menu==='fox')Arts.panel(c,s,menu==='artsBase'?'arts':menu,ui)")
  pg.route(path.as_uri(),lambda r:r.fulfill(body=src,content_type='text/html;charset=utf-8'))
 pg.goto(path.as_uri())
 ev=pg.evaluate
 ev(SETUP)
 res=ev(CASES);print(res,flush=True)
 assert res==dict(unique=164,styles=328)
 ev('mt.start(1,52);mt.supply();s.mastery20.souls=419;render()')
 pg.keyboard.press('c')
 ev("""()=>{const {check,choose,click,add}=mt;check(menu==='arts','C');
 for(const [id,n,j] of [[0,3,1],[1,2],[4,5,1],[5,4,2],[6,2],[8,3,2],[11,4,1],[21,4,2],[23,1],[25,3,1],[26,2],[27,3,2],[28,2],[29,4,1]]){
  choose(id);check(add(n),'sample '+id);if(j)click(j===1?876:1140,400)
 }
 s.forage.stock[12]=5;Spell.set(6,29);notices=[];render();check(validHero(s),'screenshot')
 }""")
 if args.image:pg.screenshot(path=str(P/'mastery20.jpg'),type='jpeg',quality=96)
 pg.mouse.click(870,531)
 assert ev('s.mastery20.rank[40]===5')
 for x,panel in [(491,'artsBase'),(690,'fox'),(100,'lineage'),(324,'scroll'),(1095,'folio')]:
  ev("if(menu!=='arts')openPanel('arts');render()")
  pg.mouse.click(x,606)
  assert ev('menu')==panel,(x,panel,ev('menu'))
  ev("render()")
 assert not errors,errors
 print('PASS C key, rank-up, soul and material consumption, reset and cancel, route switching, shortcuts and reload.')
 b.close()

