"""Offline Edge. --source builds from local files in memory; --photo captures the in-game previews."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import base64,re,sys
P=Path(__file__).resolve().parent
def source(pg):
    names=re.search(r"names='(.*?)'",(P/'build.py').read_text('utf8'))[1].split()
    atlas=','.join('"data:image/png;base64,'+base64.b64encode((P/f'art{i}.png').read_bytes()).decode()+'"' for i in range(10))
    js='\n'.join('<script>\n'+(P/(m+'.js')).read_text('utf-8-sig')+'\n</script>' for m in names)
    page=(P/'shell.html').read_text('utf8').replace('/*ATLAS*/',atlas).replace('<!--MODULES-->',js)
    pg.route('**/shell.html',lambda r:r.fulfill(body=page,content_type='text/html; charset=utf-8'))
    pg.goto((P/'shell.html').as_uri())
TEST=r"""()=>{
 enabled=false;screenShake=false;begin(2);back();s.level=60;stats();enter(0,16);
 function ok(v,x){if(!v)throw Error(x)}
 const ids=[4,6,8,9,11,15,17,20];
 ok(Spell.bar().join()==='1,4,5,21,6,2,7,3','slot order');
 const ctx=document.createElement('canvas').getContext('2d');ctx.canvas.width=1200;ctx.canvas.height=500;
 function run(id,dir,distances,before=()=>{},setup=()=>{}){
  const a=Spell.list()[id],spec=Moves24.find(2,id),x=600,y=244;
  ok(spec&&spec===a.special24&&spec.desc.length<=15,'decorated '+id);
  const e={...a,x,y,dir,job:2,i:id,damage:100,t:0,dur:spec.dur};
  const rows=distances.map((d,i)=>({x:x+d*dir,y,hp:100,max:100,i}));
  const hits=[];
  const u={time:0,preview:true,player:{x,y,dir},width:2500,mobs:rows,shots:[],hit(m,coef){hits.push([m.i,coef,this.time]);return true}};
  setup(u);spec.init(e,u);
  while(u.time+1e-7<e.dur){
   u.time+=1/120;e.t=u.time/e.dur;before(u,e);spec.step(e,u,1/120);
   if(Math.floor(u.time*120)%17===0)Moves24.paint(ctx,e,true);
  }
  return {e,u,hits}
 }
 const before=JSON.stringify([s,p,sc.shots,sc.mobs]),totals=[];
 for(const id of ids)for(const dir of [-1,1]){
  const {hits}=run(id,dir,[110]),total=hits.reduce((a,v)=>a+v[1],0);
  ok(hits[0]?.[2]<1.5&&Math.abs(total-1)<1e-7,'single '+id+' / '+dir+' = '+total);
  totals.push([id,dir,hits.length])
 }
 const twig=run(4,1,[110,200,300],u=>{if(u.time>.27)u.mobs[1].hp=0});
 ok(twig.hits[0][0]===0&&twig.hits[1][0]===2,'retarget after kill');
 const snare=run(6,-1,[900],u=>{if(u.time>1.39)u.mobs[0].x=480});
 ok(snare.hits.length===1&&snare.hits[0][2]>=1.39,'late snare');
 const ward=run(8,1,[900],()=>{},u=>{u.shots=[2,5,5,5,5].map(job=>({x:700,y:212,job,life:1}))});
 ok(ward.u.shots.map(m=>m.life).join()==='1,0,0,0,1','shield cap');
 const pin=run(9,1,[110,890],u=>{if(u.time>.33){u.mobs[0].x=720;u.mobs[0].hp=0;u.mobs[1].x=722}});
 ok(pin.hits.length===2&&pin.hits[1][0]===1&&pin.hits[1][1]===.72&&pin.hits[1][2]>.6,'fuse after kill');
 const bird=run(11,1,[110,230,392],u=>{u.mobs[2].chill=u.time<.24?1:0;u.mobs[0].chill=u.time>.24&&u.time<.49?1:0});
 ok(bird.hits[0][0]===2&&bird.hits[1][0]===0,'frozen per hop');
 const nest=run(15,1,[110,-95],u=>{if(u.time>.68)u.player.x=397});
 ok(nest.hits.filter(a=>a[0]===1).length===1,'return path follows player');
 const lights=run(17,1,[120],u=>{if(u.time>.39)u.mobs[0].x=1300});
 ok(lights.hits.length===1&&lights.hits[0][1]===.32,'break tether');
 const winds=run(20,1,[-110,110],u=>{if(u.time>.62)u.player.dir=-1});
 ok(winds.hits.filter(a=>a[0]===1).length===3&&winds.hits.filter(a=>a[0]===0).length===3,'turn mid-volley');
 ok(JSON.stringify([s,p,sc.shots,sc.mobs])===before,'isolated preview');
 const report=[];
 for(const id of ids){
  enter(0,16);const spell=Spell.list()[id];
  ok(fire(id),'cast '+id);
  for(let i=0;i<330;i++)tick(1/120);
  ok(sc.drill.run.parts[id]>0&&!sc.fx.some(e=>e.bow),'live hit and cleanup '+id);
  report.push([id,sc.drill.run.hits,sc.drill.run.parts[id]])
 }
 enter(0,16);s.play+=8;stats();ok(fire(8),'white goose on live scene');
 for(let j=0;j<34;j++)tick(1/120);
 p.ifr=0;
 const health=s.hp;
 for(let j=0;j<3;j++)bolt(p.x,p.y-42,12,0,8,'#ffffaa',51,5,0,'none',2);
 tick(1/120);
 ok(s.hp===health&&!sc.shots.some(b=>b.job===5),'live ward');
 bolt(p.x,p.y-42,12,0,8,'#ffffaa',51,5,0,'none',2);tick(1/120);
 ok(s.hp<health,'fourth shot passes');
 return {totals,report,firstThreeBlocked:true}
}"""
PHOTO=r"""()=>{
 const board=document.createElement('canvas'),g=board.getContext('2d');
 board.width=1696;board.height=1240;
 g.fillStyle='#0a1627';g.fillRect(0,0,1696,1240);
 const ids=[4,6,8,9,11,15,17,20],ages=[.61,.47,.94,.906,.84,.81,1.14,1.305];
 for(const [j,id] of ids.entries()){
  const a=Spell.list()[id],x=12+(j%2)*840,y=12+Math.floor(j/2)*306;
  Preview21.open(id);t+=.28+ages[j];fog=0;notices=[];render();
  g.drawImage(canvas,57,202,832,249,x,y+47,832,249);
  g.fillStyle='#1c3348';g.fillRect(x,y,832,47);
  g.textAlign='left';g.textBaseline='middle';g.font='bold 23px Microsoft YaHei';g.fillStyle='#ffdf9b';
  g.fillText(a.name,x+19,y+24);g.font='17px Microsoft YaHei';g.fillStyle='#9ce9cd';g.fillText(a.special24.title,x+160,y+24);
  g.fillStyle='#e6eeec';g.textAlign='right';g.fillText(a.special24.desc,x+810,y+24);
  g.strokeStyle='#896f51';g.strokeRect(x+.5,y+.5,831,295)
 }
 return board.toDataURL('image/jpeg',.95).split(',')[1]
}"""
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='msedge',headless=True,args=['--mute-audio'])
 pg=b.new_page(offline=True,viewport={'width':1280,'height':720})
 errors=[];pg.on('pageerror',lambda e:errors.append(str(e)))
 pg.add_init_script('window.requestAnimationFrame=()=>0;window.setInterval=()=>0')
 if '--source' in sys.argv:source(pg)
 else:pg.goto((P.parent/'outputs/桃灯夜行.html').as_uri())
 assert not errors,errors
 pg.wait_for_selector('#splash',state='detached',timeout=15000)
 print(pg.evaluate(TEST))
 if '--photo' in sys.argv:(P/'bow24.jpg').write_bytes(base64.b64decode(pg.evaluate(PHOTO)))
 assert not errors,errors
 b.close()
