"""Muted, offline browser validation for 桃灯夜行 school and reward audio.
Requires Playwright and installed Edge or Chrome. Reads no user media.
python work/qa_chime18.py [--browser chrome] [--html outputs/桃灯夜行.html]
"""
import argparse
import base64
from pathlib import Path
import io
import wave
import json
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent
TEST = r"""async mode=>{
  const R=Resonance,rate=32000;
  const C=Chime18,moves=[];
  const check=(ok,message)=>{if(!ok)throw Error(message)};
  for(let sect=0;sect<8;sect++){
    const job=sect>>1,tier=1+(sect&1);
    for(let path=0;path<=2;path++){
      const branch=path?2*sect+path-1:-1;
      for(const e of School.list({job,tier,lineage:{path}})){
        if(path&&e.id<=26) continue;
        moves.push({...e,job,sect,branch,dur:e.span,dir:1});
      }
    }
  }
  check(moves.length===64&&new Set(moves.map(m=>m.school)).size===24,'Invalid school table');
  const names=['forge','scroll','quest'],events=[],windows=[];
  const add=(t,f)=>events.push({t,f});
  const point=(t,dt,name)=>windows.push([t,t+dt,name]);
  let n=.03,expected=0;
  function skill(e,t){
    add(t,()=>{R.cast(e);C.cast(e)});expected+=2;
    for(let k=0;k<e.count;k++){
      const delay=e.span*(.18+.47*k/Math.max(1,e.count-1));
      add(t+delay,()=>R.impact(e,k));expected++;
    }
  }
  if(mode==='solo'){
    for(const e of moves){
      add(n,()=>C.cast(e));point(n,.535,e.name);n+=.56;expected++;
    }
    for(let z=12;z<=15;z++){
      add(n,()=>C.drop(z));point(n,.86,'稀有 '+z);n+=.91;expected++;
    }
    for(const kind of names){
      add(n,()=>C.win(kind));point(n,.86,kind);n+=.91;expected++;
    }
    n+=.46;
  }else if(mode==='tour'){
    for(const e of moves){
      skill(e,n);point(n,e.span+.54,e.name);n+=e.span+.63;
    }
    n+=.37;
  }else if(mode==='demo'){
    // Eight solo colours, four full casts, four rarities, then three rewards.
    for(let sect=0;sect<8;sect++){
      const e=moves.find(m=>m.sect===sect&&m.id===25);
      const t=.06+.58*sect;
      add(t,()=>C.cast(e));point(t,.55,e.name);expected++;
    }
    for(const [i,b,id] of [[0,2,29],[1,6,27],[2,9,29],[3,14,29]]){
      const e=moves.find(m=>m.branch===b&&m.id===id);
      const t=4.86+1.33*i;skill(e,t);point(t,1.30,e.name);
    }
    for(let z=12;z<=15;z++){
      const t=10.3+.84*(z-12);add(t,()=>C.drop(z));point(t,.81,'稀有 '+z);expected++;
    }
    for(let i=0;i<names.length;i++){
      const t=13.76+.94*i;add(t,()=>C.win(names[i]));point(t,.89,names[i]);expected++;
    }
    n=16.62;
  }else if(mode==='guard'){
    n=3.8;
    add(.02,()=>{
      C.cast();C.cast({id:22,sect:2,branch:0});C.cast({id:27,sect:0,branch:-1});
      C.cast({id:26,sect:8});C.drop(11);C.drop(16);C.win('failed')
    });
    add(.33,()=>{C.drop(12);C.drop(12);C.drop(13);C.drop(15);C.drop(14);C.drop(12)});
    add(1.34,()=>{C.cast(moves[0]);C.cast(moves[0])});
    add(2.14,()=>C.cast({...moves[0],branch:0}));
    point(.01,.25,'静音');point(.33,.84,'升级');point(1.34,.49,'一转');point(2.14,.49,'继承');
    expected=5;
  }else{
    n=6.66;
    for(let i=0;i<175;i++){
      const t=.024+i*.024,e=moves[i%moves.length];
      add(t,()=>{
        window.LocalMusic={playing:i>=105};
        for(let repeat=0;repeat<4;repeat++){
          R.cast(e);C.cast(e);R.impact(e,i%e.count);R.critical(i%13===0);
          SFX.play('hit');SFX.play('coin');C.drop(12+(i%4));
        }
        if(i%5===0)C.win(names[i%3]);
        if(i%6===0)SFX.play('warn',i%5);
        if(i%4===0)SFX.play('hurt');
      });
    }
    add(4.25,()=>SFX.set(false));
    for(let i=0;i<15;i++)add(4.31+i*.044,()=>{
      R.cast(moves[i]);C.cast(moves[i]);R.critical(true);C.win('scroll');C.drop(15);
    });
    add(5.22,()=>{SFX.set(true);C.win('forge')});
    point(.024,4.1,'连技');point(4.43,.71,'静音');point(5.22,1.02,'恢复');
  }
  const fingerprints=[];
  let ac,live=0,maxLive=0,started=0,ended=0,disconnected=0,voices=0,keys=0;
  window.AudioContext=class extends OfflineAudioContext {
    constructor(){super(2,Math.ceil(n*rate),rate);ac=this}
    get state(){return super.state==='closed'?'closed':'running'}
    createBufferSource(){
      const b=super.createBufferSource(),start=b.start.bind(b),disconnect=b.disconnect.bind(b);
      b.start=(...args)=>{if(mode==='solo'||mode==='guard'){const a=b.buffer.getChannelData(0);let h=1337;for(let j=0;j<a.length;j+=11)h=Math.imul(h^Math.round(a[j]*32767),16777619);fingerprints.push(h)} live++;started++;maxLive=Math.max(maxLive,live);return start(...args)};
      b.disconnect=(...args)=>{disconnected++;return disconnect(...args)};
      b.addEventListener('ended',()=>{live--;ended++});
      return b;
    }
  };
  R.cast(moves[0]);C.cast(moves[0]);C.drop(15);C.win("quest");
  if(ac)throw Error('Audio context started without unlock');
  SFX.unlock();
  events.sort((a,b)=>a.t-b.t);
  const times=[],points=events.map(({t,f})=>[ac.suspend(t),f]);
  const output=ac.startRendering();
  for (const [pause,fn] of points){
    await pause;
    const start=performance.now();fn();times.push(performance.now()-start);
    const [a,b]=__resProbe();voices=Math.max(voices,a);keys=Math.max(keys,b);
    await ac.resume();
  }
  const buffer=await output;
  await new Promise(resolve=>setTimeout(resolve,50));
  const L=buffer.getChannelData(0),H=buffer.getChannelData(1);
  function stats(from,to){
    let peak=0,sum=0,left=0,right=0,diff=0;
    for(let j=Math.round(from*rate);j<Math.round(to*rate);j++){
      const x=L[j],y=H[j];peak=Math.max(peak,Math.abs(x),Math.abs(y));
      left+=x*x;right+=y*y;diff+=(x-y)**2;
    }
    sum=left+right;
    return {peak:+peak.toFixed(5),rms:+Math.sqrt(sum/((to-from)*rate*2)).toFixed(5),
      side:+Math.sqrt(diff/(sum+1e-16)).toFixed(3),balance:+(10*Math.log10((left+1e-11)/(right+1e-11))).toFixed(2)};
  }
  const full=stats(0,n),result=windows.map(([u,v,name])=>[name,stats(u,v)]);
  if(!Number.isFinite(full.peak)||full.peak>=1)throw Error('nonfinite or clipped');
  if(voices>10||keys>80||started!==ended||live||ended!==disconnected||__resProbe()[0]!==0)
    throw Error(JSON.stringify({started,ended,live,disconnected,voices,keys,final:__resProbe()}));
  for(const [label,r] of result)check(label==='静音'?r.peak<1e-5:r.peak>.045,label+' '+JSON.stringify(r));
  if(expected)check(started===expected,'Started '+started+' expected '+expected);
  if(mode==='solo')check(new Set(fingerprints).size===71,'Repeated layers');
  if(mode==='guard')check(fingerprints[3]===fingerprints[4],'Changed inherited school');
  times.sort((a,b)=>a-b);
  const report={mode,sounds:events.length,started,ended,disconnected,maxLive,voices,keys,
    p95ms:+times[Math.floor(.95*times.length)].toFixed(3),maxMs:+times.at(-1).toFixed(3),full};
  if(mode==='tour'||mode==='solo'){
    report.skills=moves.length;
    report.rms=[Math.min(...result.map(r=>r[1].rms)),Math.max(...result.map(r=>r[1].rms))];
  }else report.groups=result;
  if(mode==='demo'){
    const samples=new Int16Array(L.length*2);
    for(let i=0;i<L.length;i++){samples[2*i]=L[i]*32767;samples[2*i+1]=H[i]*32767}
    const raw=new Uint8Array(samples.buffer);let data='';
    for(let i=0;i<raw.length;i+=24576)data+=btoa(String.fromCharCode(...raw.subarray(i,i+24576)));
    report.samples=data;
  }
  return report;
}"""


def run(args):
    sources = {name: (ROOT / (name+'.js')).read_text(encoding='utf-8-sig').strip()
               for name in ('school', 'sound', 'resonance', 'chime18')}
    if args.html:
        package = args.html.read_text(encoding='utf-8-sig')
        for name in ('sound', 'resonance', 'chime18'):
            assert sources[name] in package, name + ' not up to date in HTML'
    # Inspect only the in-memory test copy. Do not expose internals in the game.
    sources['sound'] = sources['sound'].replace(
        'window.SFX = {', 'window.__resProbe=()=>[active.size,effects.size];window.SFX = {')
    with sync_playwright() as pw:
        b = pw.chromium.launch(channel=args.browser, headless=True, args=['--mute-audio'])
        c = b.new_context(offline=True)
        for mode in ('demo', 'guard', 'solo', 'tour', 'stress'):
            p = c.new_page()
            errors = []
            p.on('pageerror', lambda e: errors.append(str(e)))
            p.set_content('<!doctype html><title>桃灯夜行 · 师门音效离线测试</title>')
            for source in sources.values():
                p.add_script_tag(content=source)
            assert not errors, errors
            result = p.evaluate(TEST, mode)
            assert not errors, errors
            if mode == 'demo':
                stream = io.BytesIO()
                with wave.open(stream, 'wb') as f:
                    f.setnchannels(2)
                    f.setframerate(32000)
                    f.setsampwidth(2)
                    f.writeframes(base64.b64decode(result.pop('samples')))
                data = stream.getvalue()
                with wave.open(io.BytesIO(data), 'rb') as f:
                    assert f.getnchannels() == 2 and f.getframerate() == 32000
                    assert f.getsampwidth() == 2 and f.getnframes() == 531840
            print(json.dumps(result, ensure_ascii=False), flush=True)
            p.close()
        b.close()
    if args.write:
        (ROOT/'chime18.wav').write_bytes(data)


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--browser', default='msedge', choices=['msedge', 'chrome'])
    parser.add_argument('--html', type=Path)
    parser.add_argument('--write', action='store_true', help='Regenerate work/chime18.wav after all checks pass')
    run(parser.parse_args())
