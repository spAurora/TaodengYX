"""Skill tree, direct edges, training travel and combat effects. --source for in-memory build, --photo for screenshots."""
from qa_mastery20 import P,options,load
from playwright.sync_api import sync_playwright

TEST="""()=>{
 const {check,start,choose,click,add,supply}=mt;
 const value=a=>a.type==='buff'?a.span:a.mult;
 const eq=(x,y)=>Math.abs(x-y)<1e-8;
 let routes=0,links=0,casts=0;
 for(let j=0;j<4;j++)for(let tier of [1,2])for(let path of [1,2]){
   start(j,60,tier,path);routes++;
   for(const a of Spell.list())if(a.type==='shot'){
     check(Mastery20.power(a)===Math.round(a.mult*a.count*100)+'%','full projectile damage');
     if(j===1&&a.id===1&&tier===1){
       check(a.count===2&&a.special24,'promoted fox fire');
       Spell.start(a);const targets=[{home:130,beats:[]}];
       Moves24.demo({...sc.fx.at(-1),x:0,y:0,dir:1},targets);
       check(targets[0].beats.length===2,'two foxes')
     }
   }
   const rows=Tree24.rows(s.job);rows.push([25,26,27,28,29]);
   check(rows.flat().length===29&&new Set(rows.flat()).size===29,'unique nodes');
   const storage=id=>id<25?id:id<27?id+2*(tier-1):29+3*(2*(tier-1)+path-1)+id-27;
   const m=s.mastery20;
   for(const row of rows){
     check(Tree24.parent(row[0])===-1&&!Mastery20.linked24(row[0]),'root');
     for(let k=1;k<row.length;k++){
       const id=row[k],prev=row[k-1],index=storage(prev),target=storage(id);
       check(Tree24.parent(id)===prev,'direct parent');
       m.rank.fill(0);m.path.fill(0);m.rank[target]=3;m.path[target]=1;
       const old=Spell.list().map(value);
       check(!Mastery20.linked24(id)&&Spell.ready(id),'independent unlock');
       m.rank[index]=1;
       const b=Spell.list(),a=b[id];
       check(Mastery20.linked24(id)&&eq(value(a),old[id]*1.08),'8 percent '+id);
       check(b.every((u,t)=>t===prev||t===id||eq(value(u),old[t])),'no chained stacking');
       const copy={...a.before20};Mastery20.modify(s,copy);Mastery20.modify(s,copy);
       check(eq(value(copy),value(a)),'idempotent');
       m.rank[index]=2;
       check(eq(value(Spell.list()[id]),value(a)),'one link per edge');
       if(path===1&&tier===1&&id>=4){
         const atk=st.atk;Spell.start(a);
         if(a.type==='buff')check(eq(s.spells.until[id-21]-s.play,a.span),'buff timer');
         else check(eq(sc.fx.at(-1).damage,atk*old[id]*1.08),'damage');
         casts++
       }
       m.rank[index]=0;
       check(eq(value(Spell.list()[id]),old[id])&&Spell.ready(id),'unlinked');
       links++
     }
   }
   check(validHero(s),'valid after every edge');
 }
 start(1,1,0,0);Mastery20.open24(4);check(add(),'low level first node');
 check(!Mastery20.linked24(9)&&!Spell.ready(9),'locked successor');
 choose(9);check(!add(),'locked training');
 choose(29);check(!Mastery20.linked24(29),'locked school');
 start(1,48);supply();Mastery20.open24(4);check(add(),'pick root');
 check(Mastery20.linked24(9),'live training');
 click(1137,535);primary();check(!Mastery20.linked24(9)&&Spell.ready(9),'refund relink');
 Mastery20.open24(9);click(1120,610);check(menu==='folio','folio shortcut');
 render();
 const press=(x,y)=>{render();const k=clicks.find(v=>x>=v.x&&x<v.x+v.w&&y>=v.y&&y<v.y+v.h);check(k,'button');k.fn()};
 press(1100,452);check(menu==='arts'&&add()&&s.mastery20.rank[9]===1,'round trip');
 press(1110,95);check(menu==='preview21','animation');Preview21.close();check(menu==='arts','preview return');
 Mastery20.open24(5);
 const labels=[],original=c.fillText,a5=Spell.list()[5].special24;
 try{
   c.fillText=function(str,...rest){labels.push(String(str));return original.call(this,str,...rest)};
   Mastery20.panel()
 }finally{c.fillText=original}
 check(a5&&labels.includes(a5.title+'　'+a5.desc)&&labels.includes('演出时长')&&!labels.includes('段数'),'special move presentation');
 start(3,60);supply();s.arts.r[3]=10;Mastery20.open24(23);s.mastery20.rank[22]=1;
 check(add(5)&&click(900,400),'long duration');
 const a=Spell.list()[23];Spell.start(a);
 check(a.span===108&&validHero(s),'108 second save');
 save();goTitle();loadSlot(3);back();
 check(s.spells.until[2]===s.play+108&&validHero(s),'108 second reload');
 return {routes,links,casts}
}"""
args=options()
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='msedge',headless=True,args=['--mute-audio'])
 pg=b.new_page(offline=True,viewport={'width':1280,'height':720})
 pg.add_init_script('window.requestAnimationFrame=()=>0')
 errors=[]
 pg.on('pageerror',lambda e:errors.append(str(e)))
 try:
  load(pg,args)
  if args.image:
   pg.evaluate("""()=>{
    mt.start(1,48);mt.supply();s.mastery20.souls=98;
    const m=s.mastery20;
    for(const [id,n] of [[1,2],[8,3],[4,3],[9,3],[15,2],[5,3],[3,2],[6,1],[21,2],[22,1],[27,2],[28,3],[38,2],[39,3],[40,2]])m.rank[id]=n;
    m.path[8]=1;m.path[39]=2;mt.check(validHero(s),'photo');
    Mastery20.open24(5);render()
   }""")
   pg.screenshot(path=str(P/'mastery24.jpg'),type='jpeg',quality=97)
   pg.evaluate('Mastery20.open24(28);render()')
   pg.screenshot(path=str(P/'school24.jpg'),type='jpeg',quality=97)
  print('PASS',pg.evaluate(TEST))
  assert not errors,errors
 finally:
  if errors:print(errors[:3])
  b.close()
