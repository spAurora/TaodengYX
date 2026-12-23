"""Rune arts. --source loads JS in memory, --image writes a gallery of the actual preview."""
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
 enabled=false;screenShake=false;slot=1;begin(1);back();s.level=48;stats();
 const ok=(q,text)=>{if(!q)throw Error(text)},ids=[1,2,4,6,8,10,11,20],report=[];
 function arena(k,d=1,dx=110,more=0){
  s.play+=16;enter(0,16);fog=0;p.x=640;p.dir=d;sc.mobs.length=1+more;
  sc.mobs.forEach((m,i)=>{m.x=m.home=p.x+d*(dx+i*100);m.y=p.y;m.hp=m.max=1e8;m.boss=m.elite=false});
  s.mp=st.mp;const a=Spell.list()[k];
  ok(a.special24?.desc.length<=15&&a.special24?.dur<=2.4,'spec '+k);
  ok(fire(k),'fire '+k);let e=sc.fx[0];ok(Math.abs(Spell.cool(k)-a.cd)<1e-6,'cooldown');
  return {e,m:sc.mobs[0],r:sc.drill.run}
 }
 for(const id of ids)for(const d of [-1,1]){
  const {e,m,r}=arena(id,d);const duration=e.dur;
  let first=0;
  for(let i=1;i<=250;i++){
   s.play+=.01;projectiles(.01);
   if(!first&&r.hits)first=i;
   if(i%10===0&&i*.01<duration)Moves24.paint(c,e,i%20===0)
  }
  ok(first>0&&first<150&&r.parts[id]>0,id+' timing '+first+' @'+d);
  const expected={1:1,2:1,4:2,6:2,8:1,10:2,11:2,20:6};
  ok(r.hits===expected[id],id+' expected '+expected[id]+' got '+r.hits);
  ok(!sc.fx.length&&validHero(s),'cleanup #'+id);
  if(d>0)report.push([id,first,r.hits]);
 }
 let a=arena(1,1,90,1);sc.mobs[1].brand23=s.play+4;projectiles(1);
 ok(!a.m.burn&&sc.mobs[1].burn,'marked target');
 a=arena(2);sc.shots=[-1,1].map(j=>({job:5,x:p.x+j*141,y:p.y-34,r:2,vx:0,vy:0,life:3,damage:2}));
 projectiles(.54);ok(a.m.stun>0&&sc.shots.length===1,'ward');
 a=arena(4,1,110,1);sc.mobs[1].x=a.m.x+27;sc.mobs[1].y=p.y-194;projectiles(.65);
 ok(a.m.chill>0&&a.m.brand23>s.play&&sc.mobs[1].chill>0,'ice splinters');
 a=arena(6,1,100,2);a.m.dummy=false;sc.mobs[2].boss=true;
 const ox=a.m.x,bx=sc.mobs[2].x;projectiles(.35);
 ok(a.m.x>ox&&sc.mobs[2].x===bx,'ink pull boss');const mx=a.m.x;
 projectiles(.75);ok(a.m.x<mx&&sc.mobs[2].x===bx,'return pull');
 a=arena(8);a.m.y=p.y-139;projectiles(.44);ok(!a.r.hits,'beam initial');
 p.y-=155;projectiles(.22);ok(a.r.hits===1,'beam sweep');
 a=arena(10);projectiles(.63);ok(a.r.hits===1,'bird early');
 p.y-=215;projectiles(.55);ok(a.r.hits===1,'bird turn');
 a=arena(11);s.hp=st.hp*.25;projectiles(.5);const hp=s.hp;p.x-=256;projectiles(.8);
 ok(a.r.hits===2&&s.hp>hp,'recall');
 a=arena(20,1,110,1);projectiles(.82);ok(sc.mobs[1].stun>0&&!a.m.stun,'reverse tide');
 s.tier=1;stats();a=arena(1);projectiles(1);ok(a.r.hits===2,'double fox');
 return report
}"""
GALLERY=r"""()=>{
 const board=document.createElement('canvas'),x=board.getContext('2d');
 board.width=1700;board.height=1470;
 x.fillStyle='#091524';x.fillRect(0,0,board.width,board.height);
 const scenes=[[1,.414],[2,.66],[4,.56],[6,.43],[8,.61],[10,.84],[11,.73],[20,1.02]];
 const state=()=>JSON.stringify([s,p,sc],(k,v)=>k==='saved'?undefined:v);
 enter(0,4);openPanel('arts');render();const before=state();
 scenes.forEach(([id,age],j)=>{
   const skill=Spell.list()[id],L=12+(j%2)*844,Y=12+Math.floor(j/2)*364;
   Preview21.open(id);t+=.28+age;clicks=[];render();
   const ratio=canvas.width/1280;
   x.drawImage(canvas,57*ratio,140*ratio,832*ratio,312*ratio,L,Y+42,832,312);
   x.fillStyle='#193448';x.fillRect(L,Y,832,42);
   x.fillStyle='#ffdc90';x.font='bold 23px Microsoft YaHei';x.fillText(skill.name,L+18,Y+28);
   x.fillStyle='#a8e2dc';x.font='19px Microsoft YaHei';x.fillText(skill.special24.desc,L+180,Y+28);
   Preview21.close()
 });
 if(before!==state())throw Error('preview touched gameplay');
 return board.toDataURL('image/jpeg',.95).split(',')[1]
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
 if "--image" in sys.argv:(P/"rune24.jpg").write_bytes(base64.b64decode(pg.evaluate(GALLERY)))
 assert not errs,errs
 b.close()
