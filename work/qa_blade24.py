"""Edge offline tests. Use --source while developing, --photo for an in-game screenshot."""
import base64, re, sys
from pathlib import Path
from playwright.sync_api import sync_playwright
P=Path(__file__).resolve().parent
def source(pg):
    modules=re.search(r"names='(.*?)'",(P/'build.py').read_text('utf8'))[1].split()
    atlas=','.join('"data:image/png;base64,'+base64.b64encode((P/f'art{i}.png').read_bytes()).decode()+'"' for i in range(10))
    js='\n'.join('<script>\n'+(P/(m+'.js')).read_text('utf-8-sig')+'\n</script>' for m in modules)
    page=(P/'shell.html').read_text('utf8').replace('/*ATLAS*/',atlas).replace('<!--MODULES-->',js)
    pg.route('**/shell.html',lambda r:r.fulfill(body=page,content_type='text/html; charset=utf-8'))
    pg.goto((P/'shell.html').as_uri())
with sync_playwright() as pw:
    b=pw.chromium.launch(channel='msedge',headless=True,args=['--mute-audio'])
    pg=b.new_page(offline=True,viewport={'width':1280,'height':720})
    errors=[];pg.on('pageerror',lambda e:errors.append(str(e)))
    pg.add_init_script('window.requestAnimationFrame=()=>0')
    if '--source' in sys.argv:source(pg)
    else:pg.goto((P.parent/'outputs/桃灯夜行.html').as_uri())
    pg.wait_for_selector('#splash',state='detached',timeout=16000)
    ev=pg.evaluate
    print(ev("""()=>{
      begin(0);back();s.level=48;enabled=false;screenShake=false;stats();village(0);
      const ids=[4,6,9,10,11,14,17,20];
      const check=(v,msg)=>{if(!v)throw Error(msg)};
      const mob=(x,y=576)=>({x,y,hp:100,max:100});
      const board=document.createElement('canvas');board.width=1600;board.height=740;
      const g=board.getContext('2d');
      function test(id,dir=1,targets=[mob(700+110*dir)],shots=[]){
       const a=Spell.list()[id],spec=a.special24;
       check(spec&&spec.dur<=2.4&&spec.desc.length<=15,a.name+' details');
       const e={...a,x:700,y:576,dir,job:0,dur:spec.dur,t:0},hits=[];
       const u={time:0,preview:false,player:{x:700,y:576},mobs:targets,width:2400,shots,hit:(m,k)=>hits.push({m,k,t:u.time})};
       spec.init(e,u);
       const play=(to=spec.dur,hz=120,paint=false)=>{
        while(u.time<to-1e-7){
         const dt=Math.min(to-u.time,1/hz);u.time+=dt;e.t=u.time/e.dur;
         spec.step(e,u,dt);
         if(paint){
          const old=JSON.stringify(e);spec.draw(g,e,e.t<.5);
          check(old===JSON.stringify(e),'draw side effects '+id)
         }
        }
       };
       return {e,u,hits,play}
      }
      let samples=0;
      for(const id of ids)for(const d of [-1,1])for(const hz of [30,60,120]){
       const {e,hits,play}=test(id,d);play(e.dur,hz,hz===30);
       check(hits[0]?.t<1.5,'no early hit '+id+' '+d);
       const k=hits.reduce((v,h)=>v+h.k,0);
       check(Math.abs(k-1)<1e-6,'coefficient '+id+' '+k);
       samples++
      }
      const shots=[5,5,0,4,5,5].map(job=>({x:771,y:534,job,life:4,r:8}));
      const parry=test(9,1,[],shots);parry.play();
      check(shots.map(b=>b.life).join()==='0,0,4,4,0,4','intercepts');
      const chase=test(6);chase.play(.56);chase.u.player.x=459;chase.play();check(Math.abs(chase.e.past.at(-1).x-459)<1,'hook turn');
      const trap=test(10,1,[]);trap.play(1);trap.u.mobs.push(mob(trap.e.pinX));trap.play();
      check(trap.hits.length===4,'late trap');
      const quarry=mob(851),l=mob(810),rock=test(11,1,[l,quarry]);rock.play();
      check(rock.hits[0].m===l&&rock.hits.some(o=>o.m===quarry&&o.t>.42),'delayed rubble');
      const high=mob(1030,300),crane=test(14,1,[high,l]);crane.play();check(crane.hits.some(o=>o.m===high)&&crane.hits.some(o=>o.m===l),'two floors');
      const far=mob(1350),mirror=test(17,1,[l,far]);mirror.play(.39);mirror.u.player.x=1300;mirror.play();
      check(mirror.hits.some(o=>o.m===far),'mirror chase');
      const distant=mob(1065);distant.burn=1;
      const rivers=test(20,1,[l,distant]);rivers.play(.84);
      check(rivers.hits[0].m===distant,'fire target');
      distant.hp=0;rivers.play();check(rivers.hits.at(-1).m===l,'retarget');
      const real=[];
      for(const id of ids){
       enter(0,16);s.mp=st.mp;fog=0;notices=[];
       check(fire(id),'real cast '+id);
       for(let j=0;j<165;j++){tick(1/60);if(j===19||j===56)render()}
       check(sc.drill.run.parts[id]>0&&validHero(s),'real hit '+id);real.push(sc.drill.run.parts[id]);
       const data=JSON.stringify(s);Preview21.open(id);t+=.73;render();t+=.49;render();back();
       check(JSON.stringify({...s,saved:0})===JSON.stringify({...JSON.parse(data),saved:0}),'preview state '+id)
      }
      return {samples,real}
    }"""))
    if '--photo' in sys.argv:
        ev("""()=>{enter(0,16);s.play+=10;s.mp=st.mp;fog=0;notices=[];fire(20);for(let j=0;j<63;j++)tick(1/60);render()}""")
        pg.screenshot(path=str(P/'blade24.jpg'),type='jpeg',quality=95)
    assert not errors,errors
    b.close()
