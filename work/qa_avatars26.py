"""Verify nearby companions, including simulated local snapshots, in an offline Edge session."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import base64,re,sys
P=Path(__file__).resolve().parent

def source(pg):
    names=re.search(r"names='(.*?)'",(P/'build.py').read_text('utf8'))[1].split()
    if 'avatars26' not in names:names.append('avatars26')
    atlas=','.join('"data:image/png;base64,'+base64.b64encode((P/f'art{i}.png').read_bytes()).decode()+'"' for i in range(10))
    js='\n'.join('<script>\n'+(P/(m+'.js')).read_text('utf-8-sig')+'\n</script>' for m in names)
    page=(P/'shell.html').read_text('utf8').replace('/*ATLAS*/',atlas).replace('<!--MODULES-->',js)
    pg.route('**/shell.html',lambda r:r.fulfill(body=page,content_type='text/html; charset=utf-8'))
    pg.goto((P/'shell.html').as_uri())

TEST=r"""()=>{
 const A=Avatars26,id=n=>(''+n).padStart(24,'0'),copy=o=>JSON.parse(JSON.stringify(o));
 function ok(x,msg){if(!x)throw Error(msg)}
 ok(!A.pack(),'title');enabled=false;begin(2);back();stats();enter(0,16);
 ok(A.valid(A.pack()),'new game '+JSON.stringify(A.pack()));
 const roomMobs=sc.mobs;sc.mobs=[];sc.cam=0;p.x=210;ok(fire(0),'cast');projectiles(.090);sc.mobs=roomMobs;ok(A.pack().casts.length>0,'active attack');
 const sample=A.pack();ok(sample.bolts.length,'actual arrow');
 const mutations=[v=>v.job=-1,v=>v.newValue=true,v=>v.hp=v.max+1,v=>v.dir=0,
  v=>v.x=Infinity,v=>v.y=NaN,v=>v.lv='10',v=>delete v.maxmp,v=>v.pose[0]=null,
  v=>v.pose[1]=-1,v=>v.pose[2]=32,v=>v.wear[2]=61,v=>v.wear[9]=8,
  v=>v.casts[0][1]=28,v=>v.casts[0].push(11111,0,0),v=>v.casts[0][1]=.1,
  v=>v.bolts[0][1]=4,v=>v.bolts[0][3]=1e9,v=>v.bolts[0][5]=null,v=>v.bolts=Array(5).fill(v.bolts[0])];
 for(const fn of mutations){
  const v=copy(sample);fn(v);ok(!A.valid(v)&&!A.update(id(1),v,'test'),'forged '+fn)
 }
 ok(!A.update('INVALID',sample,'bad'),'bad id');
 for(const o of [null,[],{},'null',false,123,undefined])ok(!A.valid(o),'invalid '+o);
 let when=1000;
 const originalNow=performance.now.bind(performance);
 performance.now=()=>when;
 const original=window.drawHero,seen=[];
 window.drawHero=(ctx,x,y,o,time,k)=>{seen.push({x,y,o});original(ctx,x,y,o,time,k)};
 A.reset();
 const q=copy(sample);
 q.x=222;q.y=576;q.pose=[-777,500,19,2,1,3,1,2];q.wear=[11,60,46,22,4,10,3,2,9,7,5,7,7,5,7,5];
 ok(A.update(id(1),q,'风行'),'first');A.draw();
 const first=seen.pop();ok(first.x===222&&first.o.style.hair===7&&first.o.style.weapon===5&&
  first.o.items20[0].level===60&&first.o.mask20===11&&first.o.ranks[0]===10&&first.o.attack===.5,'appearance');
 q.x=322;when+=67;ok(A.update(id(1),q,'风行'),'next');when+=32;A.draw();
 const mid=seen.pop().x;ok(mid>245&&mid<298,'interpolation '+mid);
 q.y=-6239;sc.lift=6580;when+=80;A.update(id(1),q,'风行');A.draw();ok(seen.pop()?.y===q.y,'high ledge');
 q.x=4000;when+=80;A.update(id(1),q,'风行');A.draw();ok(!seen.length,'horizontal cull');
 const label=window.txt,markers=[];
 window.txt=(v,...args)=>{markers.push(v);label(v,...args)};
 A.arrows();ok(markers.includes('风行'),'direction labels');window.txt=label;
 sc.lift=0;window.drawHero=original;A.reset();
 ok(A.update(id(1),q,'甲')&&A.update(id(2),q,'乙')&&A.update(id(3),q,'丙')&&!A.update(id(4),q,'丁'),'peer limit');
 ok(A.remove(id(3))&&A.update(id(4),q,'丁'),'rejoin');
 A.reset();A.draw();A.arrows();
 let skills=0,specials=0,peak=0;
 const audio=Resonance.volt,oldHit=Spell.strike;
 enabled=true;Resonance.volt=()=>{throw Error('audio from a peer')};Spell.strike=()=>{throw Error('damage from a peer')};
 function local(){return JSON.stringify([s,p.x,p.y,p.attack,p.combo,p.vy,p.dir,p.casts23,sc.mobs.map(m=>[m.hp,m.x,m.y,m.stun]),sc.fx.length,sc.shots.length,shake,sc.floats.length])}
 for(let job=0;job<4;job++){
  s.job=p.job=job;s.level=60;
  for(let tier=0;tier<3;tier++)for(const path of tier?[1,2]:[0]){
   s.tier=tier;s.lineage={path,r:[0,0,0,0,0,0]};p.dir=path===1?-1:1;
   const list=Codex17.list(s).concat(School.list(s));
   for(const a of list){
    if(tier&&(a.id<25||path===2&&a.id<27))continue;
    const e=Moves24.decorate(Tech23.decorate({...a,x:490,y:576,job,dir:p.dir,i:a.id,dur:a.type==='buff'?.7:a.span,t:.45},job),job);
    if(e.special24){specials++;e.dur=e.special24.dur}
    sc.fx=[e];
    const data=A.pack(),label=job+'/'+a.name;
    ok(data.casts.length===1&&A.valid(data),label+' invalid cast '+JSON.stringify(data));
    const str=JSON.stringify(data),before=local(),tr=c.getTransform().toString();
    peak=Math.max(peak,str.length);
    when+=70;
    ok(A.update(id(1),data,'故友'),'update '+label);
    when+=70;A.draw();A.arrows();
    ok(before===local()&&str===JSON.stringify(data),'side effect '+label);
    ok(c.getTransform().toString()===tr,'leak '+label);skills++;
   }
  }
 }
 ok(skills===164&&specials>=25,'skills '+skills+' / '+specials);
 const full=copy(sample);
 full.casts=Array.from({length:3},(_,i)=>[999991+i,5,233333,-222222,-1,995,620,2,1330,-340,-444,2,-1900,-888,2,-888,-567,2]);
 full.bolts=Array.from({length:4},(_,i)=>[999980+i,3,233333,-222222,-1800,-1800,25]);
 ok(A.valid(full),'full packet');peak=Math.max(peak,JSON.stringify(full).length);
 ok(peak<=1024,'bytes '+peak);
 window.drawHero=original;performance.now=originalNow;Spell.strike=oldHit;Resonance.volt=audio;
 enabled=false;A.reset();
 return {skills,specials,peak,forged:mutations.length,mid}
}"""
PHOTO=r"""()=>{
 begin(0);back();stats();enter(0,4);enabled=false;
 sc.cam=0;p.x=250;p.y=576;
 const A=Avatars26;A.reset();
 const base=A.pack();
 for(let i=1;i<=3;i++){
  const v=JSON.parse(JSON.stringify(base));
  v.x=sc.cam+252+220*i;v.job=i;v.lv=12*i;v.dir=i===3?-1:1;v.hp=Math.ceil((.53+.13*i)*v.max);
  v.wear=[15,15*i,18*i,11*i,12*i,2*i,i,i,2*i,i,2,0,i,i,0,0];
  v.pose=[0,374,0,2,1,0,0,0];
  if(i===1)v.casts=[[3,5,v.x,v.y,1,396,380,0,900,174,0,0]];
  A.update((''+i).padStart(24,'0'),v,['','远山','阿雀','竹影'][i])
 }
 const active=Online26.active;Online26.active=()=>true;world();hud();Online26.active=active;return c.canvas.toDataURL('image/jpeg',.86).split(',')[1]
}"""
with sync_playwright() as pw:
    b=pw.chromium.launch(channel='msedge',headless=True,args=['--mute-audio'])
    pg=b.new_page(offline=True,viewport={'width':1280,'height':720})
    errors=[];pg.on('pageerror',lambda e:errors.append(str(e)))
    pg.add_init_script('window.requestAnimationFrame=()=>0;window.setInterval=()=>0')
    if '--source' in sys.argv:source(pg)
    else:pg.goto((P.parent/'outputs/桃灯夜行.html').as_uri())
    assert not errors,errors
    pg.wait_for_selector('#splash',state='detached',timeout=20000)
    print(pg.evaluate(TEST))
    if '--inspect' in sys.argv:print(pg.evaluate(PHOTO))
    assert not errors,errors
    b.close()
