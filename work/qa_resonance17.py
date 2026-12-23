"""Muted, offline browser validation for 桃灯夜行 skill audio.
Requires Playwright and installed Edge or Chrome. Reads no user media.
python work/qa_resonance17.py [--browser chrome] [--html outputs/桃灯夜行.html]
"""
import argparse
import base64
from pathlib import Path
import io
import wave
import json
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent
TEST = r"""async ({mode,audition})=>{
  const R=Resonance,rate=32000;
  const moves=[];
  for(let job=0;job<4;job++){
    const hero={job,tier:0,level:60};
    Arts.init(hero);
    moves.push(...Codex17.list(hero).map(e=>({...e,job,dur:Math.min(1.4,e.span)})));
  }
  const ice=moves.find(e=>e.job===1&&e.id===4),arc=moves.find(e=>e.job===1&&e.id===5);
  if(ice.element!=='ice'||arc.element!=='thunder')throw Error('skill table mismatch');
  const events=[],windows=[];
  const add=(t,f)=>events.push({t,f});
  let n=0;
  function skill(e,t,dt){
    add(t,()=>R.cast(e));
    for(let i=0;i<e.count;i++)add(t+.131+i*dt,()=>R.impact(e,i));
  }
  if(mode==='tour'){
    n=.04;
    for(const e of moves){
      const dt=Math.max(.117,e.dur/e.count*.72);
      skill(e,n,dt);
      const end=n+.87+(e.count-1)*dt;
      windows.push([n,end,e.name]);n=end+.026;
    }
    n+=1.1;
  }else if(mode==='demo'){
    skill(ice,.07,.209);skill(arc,1.31,.177);
    add(2.49,()=>R.critical(false));add(3.24,()=>R.critical(true));
    windows.push([.07,1.19,'冰'],[1.31,2.37,'雷'],[2.49,3.02,'煞'],[3.24,4.04,'杀']);
    n=4.32;
  }else{
    n=6.0;
    for(let j=0;j<195;j++){
      const t=.024+j*.018,e=moves[j%moves.length];
      add(t,()=>{
        R.cast(e);
        for(let u=0;u<9;u++){R.impact(e,j%e.count);SFX.play('hit');R.critical(!(j%13))}
        if(!(j%7))SFX.play('warn',j%5);
        if(!(j%3))SFX.play('mob');
        if(!(j%5))SFX.play('hurt');
        if(!(j%6))SFX.play('coin');
        if(!(j%4))SFX.play('swing',e.job);
        window.LocalMusic={playing:j>=110};
      });
    }
    add(3.57,()=>SFX.set(false));
    for(let j=0;j<20;j++)add(3.621+j*.036,()=>{R.cast(ice);R.impact(arc,1);R.critical(true);SFX.play('warn')});
    add(4.56,()=>{SFX.set(true);R.critical(true)});
    windows.push([.024,3.51,'连技'],[3.81,4.52,'关闭'],[4.56,5.46,'恢复']);
  }
  let ac,live=0,maxLive=0,started=0,ended=0,disconnected=0,voices=0,keys=0;
  window.AudioContext=class extends OfflineAudioContext {
    constructor(){super(2,Math.ceil(n*rate),rate);ac=this}
    get state(){return super.state==='closed'?'closed':'running'}
    createBufferSource(){
      const b=super.createBufferSource(),start=b.start.bind(b),disconnect=b.disconnect.bind(b);
      b.start=(...args)=>{live++;started++;maxLive=Math.max(maxLive,live);return start(...args)};
      b.disconnect=(...args)=>{disconnected++;return disconnect(...args)};
      b.addEventListener('ended',()=>{live--;ended++});
      return b;
    }
  };
  R.cast(ice);R.impact(arc,1);R.critical(true);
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
  for(const [label,r] of result){
    if(label==='关闭'?r.peak>1e-5:r.peak<.045)throw Error(label+' '+JSON.stringify(r));
  }
  if(mode==='tour'&&started!==events.length)throw Error('dropped '+(events.length-started)+' sounds');
  if(mode==='demo'&&result[3][1].rms<=result[2][1].rms)throw Error('super strike too soft');
  times.sort((a,b)=>a-b);
  const report={mode,sounds:events.length,started,ended,disconnected,maxLive,voices,keys,
    p95ms:+times[Math.floor(.95*times.length)].toFixed(3),maxMs:+times.at(-1).toFixed(3),full};
  if(mode==='tour')report.skills=moves.length;
  else report.groups=result;
  if(mode==='demo'){
    report.arc=Array.from({length:3},(_,i)=>{const t=1.31+.131+i*.177;return stats(t+.005,t+.075).balance});
    if(report.arc[0]*report.arc[1]>=0||report.arc[1]*report.arc[2]>=0)throw Error('arc did not alternate: '+report.arc);
  }
  if(mode==='demo'&&audition){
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
               for name in ('skills', 'codex17', 'sound', 'resonance')}
    if args.html:
        package = args.html.read_text(encoding='utf-8-sig')
        for name in ('sound', 'resonance'):
            assert sources[name] in package, name + ' not up to date in HTML'
    # Inspect only the in-memory test copy. Do not expose internals in the game.
    sources['sound'] = sources['sound'].replace(
        'window.SFX = {', 'window.__resProbe=()=>[active.size,effects.size];window.SFX = {')
    with sync_playwright() as pw:
        b = pw.chromium.launch(channel=args.browser, headless=True, args=['--mute-audio'])
        c = b.new_context(offline=True)
        for mode in ['demo'] if args.audition else ['demo', 'tour', 'stress']:
            p = c.new_page()
            errors = []
            p.on('pageerror', lambda e: errors.append(str(e)))
            p.set_content('<!doctype html><title>桃灯夜行 · 音效离线测试</title>')
            for source in sources.values():
                p.add_script_tag(content=source)
            assert not errors, errors
            result = p.evaluate(TEST, {'mode': mode, 'audition': args.audition})
            assert not errors, errors
            if args.audition:
                stream = io.BytesIO()
                with wave.open(stream, 'wb') as f:
                    f.setnchannels(2)
                    f.setframerate(32000)
                    f.setsampwidth(2)
                    f.writeframes(base64.b64decode(result.pop('samples')))
                print(base64.b64encode(stream.getvalue()).decode('ascii'))
            else:
                print(json.dumps(result, ensure_ascii=False), flush=True)
            p.close()
        b.close()


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--browser', default='msedge', choices=['msedge', 'chrome'])
    parser.add_argument('--html', type=Path)
    parser.add_argument('--audition', action='store_true', help='Emit only demo WAV as base64 to stdout')
    run(parser.parse_args())
