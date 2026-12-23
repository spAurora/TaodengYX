"""Offline browser test for chapter/tower combat. Pass --source before packaging, --photo for a live capture."""
import base64,sys
from pathlib import Path
from playwright.sync_api import sync_playwright

P=Path(__file__).resolve().parent

def source(pg):
    names=(P/'build.py').read_text('utf8').split("names='",1)[1].split("'",1)[0].split()
    art=','.join('"data:image/png;base64,'+base64.b64encode((P/f'art{i}.png').read_bytes()).decode()+'"' for i in range(10))
    html=(P/'shell.html').read_text('utf-8-sig').replace('/*ATLAS*/',art)
    html=html.replace('<!--MODULES-->','\n'.join('<script>\n'+(P/(n+'.js')).read_text('utf-8-sig')+'\n</script>' for n in names))
    pg.route('**/fixture.html',lambda r:r.fulfill(body=html,content_type='text/html; charset=utf-8'))
    pg.goto((P/'fixture.html').as_uri())

TEST=r"""()=>{
 enabled=false;begin(2);back();s.level=48;s.clear=48;stats();
 const check=(b,v)=>{if(!b)throw Error(v)};
 const dt=1/90;
 let attacks=0,draws=0,hits=0;
 for(let z=0;z<12;z++){
   enter(z,3);back();sc.elapsed=5;fog=0;sc.cam=1350;
   const m=sc.mobs[0],moves=new Set();
   const prep=()=>{
     p.x=1880;p.y=G;p.ifr=0;p.dashTm=0;p.stun=0;s.hp=st.hp;
     m.x=p.x+335;m.y=G;m.cd=0;ai(m,dt);
     check(m.art23&&m.art23.first>=.85,'missing wind-up '+z);
   };
   for(let i=0;i<5;i++){
     if(i===2)m.hp=m.max*.46;
     prep();
     const a=m.art23;
     check(a.k===[0,1,2,0,1][i]&&a.r===(i>=2),'rotation '+z);
     moves.add(JSON.stringify(a.events));attacks++;
     const before=s.hp,first=a.events.find(e=>e.at===a.first);
     let f=0;
     while(m.art23){
       if(a.t+dt>=a.first&&s.hp===before){
         p.x=clamp(first.u,33,sc.width-33);p.y=G-first.lo-5
       }
       p.ifr-=dt;ai(m,dt);
       if(a.t<a.first)check(s.hp===before,'damage before telegraph');
       if(a.t<a.first&&f===23||a.t>=a.first&&a.t<a.first+dt){
         render();draws++
       }
       if(s.hp<before){hits++;s.hp=before}
       check(++f<400&&Number.isFinite(m.x+m.y),'stuck '+z)
     }
     check(hits===attacks&&m.y===G&&m.attack===0,'hit count '+[i,z,hits,attacks])
   }
   check(moves.size>=3,'repeated moves '+z);
   prep();const a=m.art23,at=a.t;openPanel('pause');tick(.05);check(a.t===at,'pause');back();
   m.hp=0;ai(m,.05);check(a.t===at,'dead caster');
 }
 // Real collision and motion for standing, ground leap, safety lane, and leaving a mark.
 const avoid=(z,seq,rage,action)=>{
   enter(z,3);back();s.hp=st.hp;p.x=1550;p.y=G;p.ifr=0;sc.platforms=[];sc.ground22=[];
   const m=sc.mobs[0];m.x=1890;m.seq=seq;m.cd=0;if(rage)m.hp=m.max*.4;
   ai(m,dt);let a=m.art23;
   while(m.art23){
     action(a);move(dt);ai(m,dt);
   }
   check(s.hp===st.hp,'dodge failed '+z)
 };
 avoid(0,0,false,a=>{keys.KeyA=a.t<.62});
 avoid(2,1,false,a=>{});
 avoid(8,0,true,a=>{if(a.t>=1.04&&a.t<1.04+dt)p.jumpBuffer=.11});
 avoid(5,0,true,a=>{const q=a.gaps[0];keys.KeyD=p.x<q.u+(q.v-q.u)*clamp((a.t-q.at)/q.dur,0,1)-2});
 enter(1,5);back();const tower=sc.mobs[0];startWind(tower);check(tower.art23,'tower');
 enter(1,3);back();check(!sc.mobs.some(m=>m.art23),'stale state');
 const add=addMob(450,G,0,false,false);startWind(add);check(!add.art23&&add.mode===5,'ordinary mob');
 window.photo23=(z=11,elapsed=1.09,seq=0,rage=true)=>{
   enter(z,3);back();s.hp=st.hp;s.mp=st.mp;sc.elapsed=8;fog=0;shake=0;t=live=5;notices=[];
   const m=sc.mobs[0];p.x=1730;p.fx=p.x-69;p.y=G;p.ifr=0;sc.cam=1190;
   m.x=2140;m.cd=0;m.seq=seq;if(rage)m.hp=m.max*.38;
   ai(m,dt);
   for(let i=0;i<elapsed*90;i++){
     keys.KeyA=i>=8&&i<57;move(dt);ai(m,dt)
   }
   keys={};
   notices=[];render();return canvas.toDataURL('image/jpeg',.96).split(',')[1]
 };
 return {attacks,draws,hits,avoided:4}
}"""
with sync_playwright() as pw:
    b=pw.chromium.launch(channel='msedge',headless=True,args=['--mute-audio'])
    pg=b.new_page(offline=True,viewport={'width':1280,'height':720})
    errors=[]
    pg.on('pageerror',lambda ex:errors.append(str(ex)))
    pg.add_init_script('window.requestAnimationFrame=()=>0')
    if '--source' in sys.argv:source(pg)
    else:pg.goto((P.parent/'outputs'/'桃灯夜行.html').as_uri())
    pg.wait_for_selector('#splash',state='detached',timeout=15000)
    print(pg.evaluate(TEST))
    if '--photo' in sys.argv:
        (P/'boss23.jpg').write_bytes(base64.b64decode(pg.evaluate('photo23()')))
    assert not errors,errors
    b.close()
