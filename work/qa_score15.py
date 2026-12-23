"""Exercise 16 scores and three alternate arrangements locally, without speakers.
Run python work/qa_score15.py [--full] [--browser chrome] from any directory.
Requires the Python Playwright package and either Microsoft Edge or Chrome.
"""
import argparse
from pathlib import Path
from playwright.sync_api import sync_playwright

SOURCE = Path(__file__).resolve().with_name('score.js')
WAVE = r"""async full=>{
 let report=[];
 for(let [id,r] of [...Score.tracks.map(a=>[a.id,0]),[0,12],[0,13],[0,14]]) {
  let t=performance.now(),b=await Score.render(id,full? Score.tracks[id].seconds/(r===12? .934:r===13? .885:r===14?1.096:1)+2:16,32000,r);
  let peak=0,step=0,bad=0,n=0;
  for(let c=0;c<2;c++){
   const x=b.getChannelData(c);
   for(let j=1;j+1<x.length;j++){
     if(!Number.isFinite(x[j]))bad++;
     peak=Math.max(peak,Math.abs(x[j]));
     const d=Math.abs(x[j]-x[j-1]);step=Math.max(step,d);
     // Test the surrounding slope over three neighbours on either side.
     // A single neighbour can fall at a turning point in a pitched transient.
     if(j>=4&&j+3<x.length&&d>.03){
       let nearby=0;
       for(let k=1;k<=3;k++)nearby=Math.max(nearby,Math.abs(x[j+k]-x[j+k-1]),Math.abs(x[j-k]-x[j-k-1]));
       if(nearby<d*.1)n++;
     }
   }
  }
  report.push([id,r,Math.round(b.duration*100)/100,Math.round(20*Math.log10(peak)*100)/100,+step.toFixed(4),n,bad,Math.round(performance.now()-t)])
 }
 return report;
}"""
LIVE = r"""()=>{
  window.qa={traces:[],nodes:0,peak:0,ms:[],ctx:null,amp:null,starts:[]};
  const C=window.AudioContext;
  window.AudioContext=class extends C{
   constructor(...args){super(...args);qa.ctx=this;qa.amp=this.createAnalyser();qa.amp.fftSize=2048}
   createBufferSource(){const a=super.createBufferSource(),s=a.start.bind(a);a.start=(t,...args)=>{qa.nodes++;qa.peak=Math.max(qa.nodes,qa.peak);qa.starts.push(Math.round((t-this.currentTime)*1000));s(t,...args)};a.addEventListener('ended',()=>qa.nodes--);return a}
  };
  const co=AudioNode.prototype.connect;
  AudioNode.prototype.connect=function(dst,...args){if(this.context===qa.ctx&&dst===this.context.destination)co.call(this,qa.amp);return co.call(this,dst,...args)};
  window.state={zone:0,room:4,title:true,on:true,local:false,menu:''};
  const check=()=>{ const d=new Float32Array(2048);qa.amp.getFloatTimeDomainData(d);return [Score.current,Score.previewId,Score.playing,Math.max(...d.map(Math.abs))] };
  window.report=check;
  function tick(){let t=performance.now();Score.update(state);qa.ms.push(performance.now()-t);requestAnimationFrame(tick)}
  tick();
  document.querySelector('button').onclick=()=>{let t=performance.now();Score.unlock();qa.unlocked=performance.now()-t};
}"""


def test(runtime, channel, full):
    browser = runtime.chromium.launch(channel=channel, headless=True, args=['--mute-audio'])
    page = browser.new_context(offline=True).new_page()
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.set_content('<body><button>Unlock audio</button></body>')
    page.add_script_tag(content=SOURCE.read_text(encoding='utf-8-sig'))
    js = page.evaluate
    js(LIVE)
    page.click('button')
    page.wait_for_function('Score.playing && report()[3]>.00001', timeout=8000)
    assert js('Score.tracks.length===16 && Score.current===14')
    for room in (12, 13, 14, 0):
        js(f'Object.assign(state,{{title:false,zone:0,room:{room}}})')
        page.wait_for_function(
            f'Score.arrangement==={room} && Score.current===0 && Score.playing && report()[3]>.00001',
            timeout=8000)
        page.wait_for_timeout(550)
    js('state.local=true')
    page.wait_for_function('!Score.playing && report()[3]<1e-6', timeout=8000)
    js("state.local=false;state.menu='score'")
    for i in range(16):
        js('id=>Score.preview(id)', i)
        page.wait_for_timeout(90)
        assert js(f'Score.current==={i} && Score.previewId==={i} && Score.arrangement===0')
    js("state.menu='';state.room=14")
    page.wait_for_function('Score.previewId===null && Score.arrangement===14', timeout=8000)
    page.wait_for_timeout(1450)
    stats = js("""()=>{
      let a=qa.ms.slice().sort((x,y)=>x-y);
      return {frames:a.length,peakVoices:qa.peak,initMs:qa.unlocked,
        updateP95Ms:a[Math.floor(a.length*.95)],updateMaxMs:a.at(-1),
        worstLeadMs:Math.min(...qa.starts)};
    }""")
    print(channel, stats, flush=True)
    js('state.on=false')
    page.wait_for_function('!Score.playing && report()[3]<1e-6', timeout=8000)
    print('id room seconds peak_dBFS max_step isolated_steps nonfinite render_ms')
    results = js(WAVE, full)
    for row in results:
        print(*row)
        assert -80 < row[3] < 0 and row[5] == row[6] == 0, row
    assert not errors, errors
    print('PASS', channel, 'full' if full else 'first 16 seconds')
    browser.close()


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--full', action='store_true', help='Render an entire pass plus 2 s')
    parser.add_argument('--browser', default='msedge', choices=('msedge','chrome'))
    args = parser.parse_args()
    with sync_playwright() as runtime:
        test(runtime, args.browser, args.full)

