"""Run offline in Edge. Add --game for source integration, --bundled for the release HTML,
--photo for the in-game frame. No real game slot or audio device is modified."""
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
    b=pw.chromium.launch(channel='msedge',headless=True,args=['--mute-audio','--autoplay-policy=no-user-gesture-required'])
    pg=b.new_page(offline=True,viewport={'width':1280,'height':720})
    errors=[]
    pg.on('pageerror',lambda e:errors.append(str(e)))
    ev=pg.evaluate
    ev("""()=>{
      window.enabled=true;window.Moves24={register:(j,i,m)=>{
        if(j!==1||i!==5)throw Error('wrong spell slot');window.volt=m
      }}
    }""")
    for name in ['sound','resonance','volts24']:
        pg.add_script_tag(content=(P/(name+'.js')).read_text('utf8'))
    assert not errors,errors
    results=ev("""()=>{
      const frame=document.createElement('canvas');frame.width=1360;frame.height=570;
      const c=frame.getContext('2d',{willReadFrequently:true});
      const check=(ok,msg)=>{if(!ok)throw Error(msg)};
      const calls=[],events=[];
      const audio=Resonance.volt;
      Resonance.volt=(...args)=>calls.push(args);
      const mob=(x,y=0)=>({x,y,hp:20});
      const fresh=(mobs,dir=1)=>{
        const e={x:0,y:0,range:530,damage:500,dir,dur:volt.dur,t:0};
        const hits=[];
        const u={time:0,mobs,preview:true,hit(m,k){
          check(m.hp>0&&mobs.includes(m),'hit on dead or removed target');
          hits.push({at:e.volts24.clock,x:m.x,k})
        }};
        volt.init(e,u);
        const run=(to,hz=90,render=false)=>{
          while(u.time<to-1e-8){
            const dt=Math.min(to-u.time,1/hz);u.time+=dt;e.t=u.time/e.dur;volt.step(e,u,dt);
            if(render){
              const before=JSON.stringify(e);
              c.save();c.translate(680,366);volt.draw(c,e,true);
              check(c.getTransform().e===680&&c.getTransform().f===366&&c.globalAlpha===1,'canvas leak');
              c.restore();check(JSON.stringify(e)===before,'draw modified simulation')
            }
          }
        };
        return {e,u,hits,balls:e.volts24.balls,run}
      };
      for(const hz of [12,30,60,144])for(const dir of [-1,1]){
        const s=fresh([mob(dir*100)],dir);
        s.run(.205,hz);check(!s.hits.length&&s.balls.every(b=>b.phase===0),'late formation');
        s.run(.66,hz);check(s.hits.length>=1&&s.hits[0].at<.65,'first contact late');
        s.run(volt.dur,hz);
        check(s.hits.length===3&&Math.abs(s.hits.reduce((a,h)=>a+h.k,0)-1)<1e-7,'single enemy damage');
        events.push(s.hits.map(hit=>+hit.at.toFixed(3)))
      }
      const far=fresh([mob(480,-180)]);far.run(.39);
      check(!far.hits.length,'premature hit on distant target');far.run(volt.dur);
      check(far.hits.length===3,'far target missed');
      const split=fresh([mob(182),mob(304),mob(466)]);
      split.run(volt.dur,90,true);
      check(new Set(split.balls.map(b=>b.target)).size===3,'failed to distribute orbs');
      const close=fresh([mob(130),mob(171),mob(495)]);
      close.run(volt.dur);
      check(close.hits.some(h=>h.k<.2&&h.x<200),'missing splash');
      check(close.hits.filter(h=>h.x===495).length===1,'excessive splash range');
      const locked=fresh([mob(428),mob(492)]);
      locked.run(.33);const old=locked.balls[0].target;
      check(old?.x===428,'first lock');old.hp=0;
      locked.run(.38);check(locked.balls[0].target?.x===492,'failed to switch from dead enemy');
      locked.u.mobs.pop();locked.u.mobs.push(mob(456,-103));locked.run(.46);
      check(locked.balls[0].target?.x===456,'failed to switch after removal');
      locked.run(volt.dur);
      check(locked.hits.length===3&&locked.hits.every(h=>h.x===456),'wrong replacement hits');
      const late=fresh([]);late.run(.44);late.u.mobs.push(mob(508));late.run(volt.dur);
      check(late.hits.length===3,'late-arriving target');
      const none=fresh([mob(-70)]);none.run(volt.dur);
      check(!none.hits.length&&none.balls.every(b=>b.x>517&&b.phase===2),'empty cast');
      check(calls.length===0,'sound while previewing');
      const live=fresh([mob(211)]);live.u.preview=false;live.run(volt.dur);
      check(calls.filter(c=>c[0]==='release').length===3&&calls.filter(c=>c[0]==='burst').length===3,'wrong audio count');
      Resonance.volt=audio;
      return {events,split:split.hits,splash:close.hits.length}
    }""")
    print('Contact timing, target changes, crowd splash and preview',results)
    audio=ev("""async()=>{
      const start=AudioBufferSourceNode.prototype.start,stats=[];
      let audioContext;
      AudioBufferSourceNode.prototype.start=function(...args){
        audioContext=this.context;
        const a=this.buffer.getChannelData(0),peak=Math.max(...a.map(Math.abs));
        stats.push([a.length,+peak.toFixed(3)]);
        return start.apply(this,args)
      };
      SFX.unlock();Resonance.cast({job:1,id:5});
      const after=audioContext.currentTime+.12;
      for(let k=0;k<80&&audioContext.currentTime<after;k++)
        await new Promise(done=>setTimeout(done,30));
      Resonance.volt('release',0,1);Resonance.volt('burst',2,1);
      SFX.set(false);
      return stats
    }""")
    print('Rendered charge, shot and burst sample counts and peaks',audio)
    assert len(audio)==3 and all(.015<v[1]<1 for v in audio),audio
    assert not errors,errors
    pg.close()
    if any(k in sys.argv for k in ('--game','--bundled','--photo')):
        pg=b.new_page(offline=True,viewport={'width':1280,'height':720})
        pg.on('pageerror',lambda e:errors.append(str(e)))
        pg.add_init_script("window.requestAnimationFrame=()=>0;let seed24=42;Math.random=()=>((seed24=Math.imul(seed24,1664525)+1013904223>>>0)/4294967296)")
        if '--bundled' in sys.argv:pg.goto((P.parent/'outputs'/'桃灯夜行.html').as_uri())
        else:source(pg)
        assert not errors,errors
        pg.wait_for_selector('#splash',state='detached',timeout=15000)
        ev=pg.evaluate
        ev("""()=>{
          enabled=screenShake=false;
          begin(1);back();stats();enter(0,16);fog=0;notices=[];
          window.playV=n=>{for(let i=0;i<n;i++){tick(1/120);t+=1/120}render()};
          keys.ArrowLeft=true;
          for(let i=0;i<120&&p.x>309;i++){tick(1/120);t+=1/120}
          delete keys.ArrowLeft;
          playV(20);
          if(Spell.bar()[2]!==5||!Spell.key('KeyI'))throw Error('missing default I');
          playV(39);
          if(!sc.fx.find(v=>v.volts24))throw Error('missing in-game spell')
        }""")
        if '--photo' in sys.argv:pg.screenshot(path=str(P/'volts24.jpg'),type='jpeg',quality=98)
        ev('playV(35)')
        assert ev('sc.drill.run.parts[5]>0'),'no damage at .625 s'
        ev('playV(154)')
        print('Dojo hits and damage',ev('[sc.drill.run.hits,sc.drill.run.parts[5]]'))
        assert ev('sc.drill.run.hits>=3&&!sc.fx.some(a=>a.volts24)')
        assert not errors,errors
    b.close()
