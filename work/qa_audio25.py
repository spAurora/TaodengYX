"""Offline Web Audio verification of the combat mixer. --wav exports the listening reel.
Use --bundled after building to test the release's actual inline scripts.
"""
import argparse,base64,re,wave
from pathlib import Path
import numpy as np
from playwright.sync_api import sync_playwright
P=Path(__file__).resolve().parent
ap=argparse.ArgumentParser()
ap.add_argument('--wav',action='store_true')
ap.add_argument('--bundled',action='store_true')
args=ap.parse_args()
RATE=32000
js=[(P/f'{module}.js').read_text('utf-8-sig') for module in ['sound','resonance']]
if args.bundled:
    doc=(P.parent/'outputs'/'桃灯夜行.html').read_text('utf-8-sig')
    blocks=re.findall(r'<script(?:\s[^>]*)?>(.*?)</script>',doc,re.S|re.I)
    js=[next(b for b in blocks if key in b) for key in ['window.SFX = {','window.Resonance={']]
render=r"""async ([events,dur])=>{
  const ctx=new OfflineAudioContext(2,Math.round(dur*32000),32000);
  const voices=[];
  const source=ctx.createBufferSource.bind(ctx);
  ctx.createBufferSource=()=>{
    const node=source(),play=node.start.bind(node);
    node.start=()=>{voices.push(ctx.currentTime);play()};
    return node
  };
  window.AudioContext=class {constructor(){return ctx}};
  SFX.unlock();
  function fire([time,kind,job,id,effect,grade,dir=1]){
    if(kind==='old')return grade?Resonance.critical(grade===2):SFX.play('hit');
    if(kind==='new')return Resonance.hit25(job,id,effect,grade>0,grade===2,dir);
    if(kind==='mute')return SFX.set(false);
    if(kind==='warn')return SFX.play('warn',2);
    if(kind==='charge')return Resonance.cast({job:1,id:5,element:'thunder',type:'arc'});
    if(kind==='release'||kind==='burst')return Resonance.volt(kind,id,1);
    if(kind==='impact')return Resonance.impact({job,id,type:'wave',count:2,element:'ice'},1);
    throw Error(kind)
  }
  const groups=new Map();
  for(const e of events){
    const time=Math.round(e[0]*250)/250;
    if(!groups.has(time))groups.set(time,[]);
    groups.get(time).push(e)
  }
  const suspended=[];
  for(const [time,group] of groups){
    if(!time){group.forEach(fire);continue}
    suspended.push(ctx.suspend(time).then(()=>{group.forEach(fire);return ctx.resume()}))
  }
  const buf=await ctx.startRendering();await Promise.all(suspended);
  const data=new Int16Array(buf.length*2);
  let peak=0;
  for(let ch=0;ch<2;ch++)for(const [i,value] of buf.getChannelData(ch).entries()){
    if(!Number.isFinite(value)||Math.abs(value)>=1)throw Error('clipping');
    peak=Math.max(peak,Math.abs(value));
    data[i*2+ch]=Math.round(value*32767)
  }
  const bytes=new Uint8Array(data.buffer);let out='';
  for(let i=0;i<bytes.length;i+=24576)out+=btoa(String.fromCharCode(...bytes.subarray(i,i+24576)));
  return [out,peak,voices]
}"""
def synth(browser,events,duration):
    page=browser.new_page(offline=True)
    for block in js:page.add_script_tag(content=block)
    # The Web Audio compressor needs a silent pre-roll to settle.
    ordered=sorted([[row[0]+.6,*row[1:]] for row in events],key=lambda e:e[0])
    data,peak,voices=page.evaluate(render,[ordered,duration+.6])
    page.close()
    pcm=np.frombuffer(base64.b64decode(data),'<i2').reshape(-1,2).astype(float)/32767
    assert 0<peak<.85
    return pcm[round(RATE*.6):],voices
def metrics(pcm):
    x=pcm.mean(axis=1)
    p=abs(np.fft.rfft(x))**2
    f=np.fft.rfftfreq(x.size,1/RATE)
    frac=lambda lo,hi:round(100*p[(f>=lo)&(f<hi)].sum()/p.sum(),2)
    top=abs(x).max()
    onset=1000*np.where(abs(x)>=.3*top)[0][0]/RATE
    return {k:float(v) for k,v in dict(peak=round(top,3),rms=round(10*np.log10(np.mean(x*x)),2),onset_ms=round(onset,2),
                body=frac(80,500),presence=frac(1300,4800),air=frac(6400,16000)).items()}
def cut(a,t,sec):return a[round(t*RATE):round((t+sec)*RATE)]
def reel(kind):
    events=[]
    for j in range(4):
        for i,grade in enumerate([0,0,1,2]):
            events.append([j*2+[0,.34,.73,1.19][i],kind,j,[0,1,4,8][i],['none','none',['shatter','freeze','pierce','stun'][j],'burn'][i],grade])
    return events
def bells(t,kind):
    events=[[t,'charge']]
    for k,delay in enumerate([.25,.49,.75]):
        events.extend([[t+delay,'release',1,k],[t+delay+.157,'burst',1,k],[t+delay+.157,kind,1,5,'none',0]])
    return events
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='msedge',headless=True,args=['--mute-audio'])
    old,_=synth(browser,reel('old'),8)
    new,ons=synth(browser,reel('new'),8)
    baseline=metrics(cut(old,0,.27))
    print('Old',baseline)
    for j in range(4):
        a=metrics(cut(new,j*2,.27))
        crit=metrics(cut(new,j*2+.73,.37))
        sup=metrics(cut(new,j*2+1.19,.62))
        print('Normal',j,a,'crit',crit,'super',sup)
        assert abs(a['rms']-baseline['rms'])<2.2 and 14<a['presence']<60
        assert a['presence']>3*baseline['presence']
        assert all(x['onset_ms']<14 and x['air']<1 and x['body']>16 for x in (a,crit,sup))
        assert a['peak']<crit['peak']<sup['peak']
    print('played',len(ons))
    assert len(ons)==16
    # A crowd inside one frame must use a single strike. A higher grade wins,
    # even if the last target is a weak hit. Compare actual rendered energy.
    normal=[0,'new',0,4,'shatter',0]
    strong=[0,'new',0,4,'shatter',2]
    solo,_=synth(browser,[strong],.6)
    group,started=synth(browser,[normal]*12+[strong]+[normal]*12,.6)
    assert len(started)==2
    assert abs(metrics(solo)['rms']-metrics(group)['rms'])<2
    assert np.max(abs(group))<.7
    # Exercise every material and isolate companion hits.
    row=['none','shatter','stun','burn','drain','pierce','slow','bind','freeze']
    mix,begins=synth(browser,[[i*.3,'new',i%4,4,k,0,-1] for i,k in enumerate(row)]+[[2.8,'new',0,-1,'none',0]],3.2)
    assert len(begins)==len(row)+1
    assert np.max(abs(cut(mix,2.8,.3)))<np.max(abs(cut(mix,0,.3)))
    crowded=[]
    for i in range(100):
        for j in range(6):crowded.append([i*.024,'new',i%4,4,'freeze',2 if j==5 and i%23==0 else int(j==4 and i%13==0)])
        if not i%4:crowded.append([i*.024,'impact',1,4])
    crowded+=[[1.2,'warn'],[2.3,'mute']]
    stress,starts=synth(browser,crowded,3.2)
    print('Crowd',metrics(stress),'source starts',len(starts),'events',len(crowded))
    assert len(starts)<100 and np.max(abs(stress[round(2.52*RATE):]))<.0001
    demo,_=synth(browser,bells(0,'new'),1.65)
    if args.wav:
        pcm=np.concatenate([old,new,demo])
        with wave.open(str(P/'audio25.wav'),'wb') as w:
            w.setparams((2,2,RATE,len(pcm),'NONE','not compressed'))
            w.writeframes(np.rint(pcm*32767).astype('<i2').tobytes())
    browser.close()
