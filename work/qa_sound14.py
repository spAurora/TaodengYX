"""Version 1.4 offline score, local playback and sound checks for 桃灯夜行. Run from any directory.

    python work/qa_sound14.py
    python work/qa_sound14.py --browser both

Requires Python Playwright and the installed Edge or Chrome channel.
Uses an isolated browser profile and three generated memory-only WAV tones.
No microphone, music files, real player saves or system volume controls are used.
"""

import argparse
import io
import math
from pathlib import Path
import struct
import wave

from playwright.sync_api import sync_playwright


GAME = Path(__file__).resolve().parents[1] / 'outputs' / '桃灯夜行.html'


def tone(hz):
    """Six seconds of quiet mono sound, delivered directly to the file chooser."""
    data = io.BytesIO()
    with wave.open(data, 'wb') as wav:
        wav.setparams((1, 2, 16000, 0, 'NONE', 'not compressed'))
        wav.writeframes(b''.join(
            struct.pack('<h', round(480 * math.sin(hz * math.tau * n / 16000)))
            for n in range(96000)
        ))
    return dict(name=f'tmp{hz}.wav', mimeType='audio/wav', buffer=data.getvalue())


# Observe actual Web Audio nodes. The analyser is a passive branch and the normal
# destination remains connected inside the muted browser process.
injection=r"""
(()=>{
 const AC=window.AudioContext, A=window.Audio;
 const qa=window.__qa={contexts:[],tracks:[],events:[],ambient:[],winds:[],overlap:0,score:[]};
 window.Audio=class extends A{constructor(...args){super(...args);qa.tracks.push(this)}};
 window.AudioContext=class extends AC{
  constructor(opts){
   super(opts);qa.contexts.push(this);this.gains=[];this.started=[];this.active=0;
   this.meter=this.createAnalyser();this.meter.fftSize=2048;
  }
  createGain(){const g=super.createGain(); this.gains.push(g);
   const orig=g.gain.setTargetAtTime.bind(g.gain);
   const ix=this.gains.length;
   g.gain.setTargetAtTime=(v,t,c)=>{
    if(qa.contexts.indexOf(this)===1)qa.ambient.push([ix,v,+t.toFixed(3),+c.toFixed(3)]);
    return orig(v,t,c);
   };
   return g;
  }
  createBufferSource(){
   const b=super.createBufferSource();
   const start=b.start.bind(b);
   b.start=(...aa)=>{
     this.started.push([b.buffer.length,b.buffer.sampleRate,+this.currentTime.toFixed(4),window.LocalMusic?.playing]);
     this.active++;b.addEventListener('ended',()=>{this.active--});return start(...aa)
   };return b
  }
 };
 const link=AudioNode.prototype.connect;
 AudioNode.prototype.connect=function(to,...args){
   if(to===this.context.destination&&this.context.meter)link.call(this,this.context.meter);
   return link.call(this,to,...args)
 };
 qa.inspect=()=>({sc:[screen,menu,sc?.zone,sc?.room,enabled,document.hasFocus(),LocalMusic.playing],
  score:[Score.current,Score.previewId,Score.playing,Score.volume,Score.enabled],
  contexts:qa.contexts.map(ctx=>{
   let x=new Float32Array(2048);ctx.meter.getFloatTimeDomainData(x);
   return [ctx.state,ctx.started.length,ctx.active,...ctx.gains.slice(0,3).map(g=>+g.gain.value.toFixed(3)),+Math.max(...x.map(Math.abs)).toFixed(7)]
  }),
  tracks:qa.tracks.map(a=>[a.paused,+a.currentTime.toFixed(3),a.volume,a.readyState])});
})();
"""
install=r"""
()=>{
const qa=window.__qa,play=SFX.play,update=Wind.update,tick=Score.update;
Score.update=(state)=>{
 const result=tick(state);
 if (Score.playing&&LocalMusic.playing) qa.overlap++;
 const status=[Score.current,Score.previewId,Score.playing,LocalMusic.playing].join('.');
 if(qa.score.at(-1)!==status)qa.score.push(status);
 return result;
};
SFX.play=(name,v=0)=>{
 const ac=qa.contexts[0],n=ac?.started.length||0;
 const ret=play(name,v);
 qa.events.push([name,v,ac?.started.length-n,LocalMusic.playing,ac?.started.at(-1)?.[0],+(ac?.currentTime||0).toFixed(3)]);
 return ret
};
Wind.update=(z,r,on)=>{
 const f=[z,r,on,LocalMusic.playing].join('.');
 if(qa.winds.at(-1)!==f)qa.winds.push(f);
 return update(z,r,on);
};
}
"""


def verify(runtime, channel):
    browser = runtime.chromium.launch(
        channel=channel, headless=True,
        args=['--mute-audio', '--disable-background-networking'],
    )
    ctx = browser.new_context(viewport={'width': 1280, 'height': 720}, offline=True)
    page = ctx.new_page()
    page.set_default_timeout(12000)
    errors, remote = [], []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('request', lambda req: remote.append(req.url[:90])
            if req.url.startswith(('http:', 'https:')) else None)
    page.add_init_script(injection)
    js = page.evaluate
    wait = page.wait_for_function
    press = page.keyboard.press
    step = 'startup'

    def check(condition, message):
        if not js(condition):
            raise AssertionError(message)

    def click(x, y):
        js('render()')
        page.mouse.click(x, y)

    def ensure_score(track):
        # Observe both the decision and a nonzero waveform on the third audio bus.
        wait(f"""Score.current==={track} && Score.playing && !LocalMusic.playing &&
             __qa.contexts[2].gains[0].gain.value>.01 &&
             __qa.inspect().contexts[2].at(-1)>.000001""")

    def silent_score():
        # Allow a short fade after switching. Notes in the release tail can
        # remain allocated even when the actual score output is already silent.
        wait("""!Score.playing && __qa.contexts[2].gains[0].gain.value<.000001 &&
             __qa.inspect().contexts[2].at(-1)<.000001""")

    def ensure_track(index):
        wait(f"""LocalMusic.playing && __qa.tracks[{index}]?.currentTime > 0.12 &&
             !__qa.tracks[{index}].paused &&
             __qa.tracks.filter(a=>!a.paused).length === 1""")
        silent_score()
        check("LocalMusic.occupied && LocalMusic.playing", 'Selected audio stopped unexpectedly')

    def open_music():
        press('Escape')
        wait("menu==='pause' && !LocalMusic.playing")
        click(794, 495)
        wait("menu==='music'")

    try:
        page.goto(GAME.as_uri())
        wait("typeof t!=='undefined' && t>0 && typeof LocalMusic!=='undefined'")
        js(install)
        # The loaded page must not initialise the audio graph before a gesture.
        check("__qa.contexts.length===0 && !Score.playing", 'Autoplay before first click')
        click(294, 681)
        wait("menu==='score' && __qa.contexts.length===3")
        ensure_score(14)
        check("Score.tracks.length===16", 'Missing score cues')
        for i in range(16):
            click(640 + 311 * (i % 2), 166 + 49 * (i // 2))
            wait(f"Score.previewId==={i} && Score.current==={i}")
        click(764, 582)
        wait('Score.previewId===null')
        ensure_score(14)
        original_volume = js('Score.volume')
        click(630, 580)
        check(f'Score.volume==={original_volume+5}', 'Score volume did not increase')
        click(338, 580)
        check(f'Score.volume==={original_volume}', 'Score volume did not return')
        click(228, 580)
        silent_score()
        click(228, 580)
        ensure_score(14)
        press('Escape')
        wait("screen==='title'&&!menu")
        for _ in range(3):
            press('Enter')
        wait("screen==='game' && !menu && sc.room===4 && __qa.contexts.length===3")
        ensure_score(12)
        wait("Math.abs(__qa.contexts[1].gains[2].gain.value-.61)<.012")
        press('Alt+0')
        wait("menu==='score'")
        click(225, 582)
        silent_score()
        press('Escape')
        wait("__qa.contexts[1].started.some(a=>a[0]===10680)")
        check("!LocalMusic.playing && __qa.contexts[1].gains[2].gain.value>.99",
              'Town should have its own ambience at full gain')
        press('Alt+0')
        wait("menu==='score'")
        click(225, 582)
        press('Escape')
        ensure_score(12)

        step = 'automatic score selection'
        for zone, room, track in ((5, 0, 5), (4, 3, 13), (8, 5, 13), (0, 4, 12)):
            js(f"enter({zone},{room}); p.ifr=99; p.petCd=99")
            ensure_score(track)

        step = 'three playlists, file chooser focus and ambience mix'
        open_music()
        for i, hz in enumerate((190, 245, 310)):
            with page.expect_file_chooser() as chooser:
                click(744, 222 + i * 97)
            js("window.dispatchEvent(new Event('blur'))")
            chooser.value.set_files([tone(hz)])
            js("window.dispatchEvent(new Event('focus'))")
            check("menu==='music' && !LocalMusic.playing", 'File chooser closed the panel')
        click(988, 597)
        ensure_track(0)
        wait("Math.abs(__qa.contexts[1].gains[2].gain.value-.61)<.012")
        page.wait_for_timeout(1100)
        wait("__qa.inspect().contexts[1].at(-1) > 0.000001")
        check("!__qa.contexts[1].started.some(a=>a[0]===10680&&a[3])",
              'Town pluck should rest while local audio plays')
        print(channel, 'town + music', js('__qa.inspect()'), flush=True)

        step = 'preview an internal cue over a paused local playlist'
        press('Alt+0')
        wait("menu==='score' && !LocalMusic.playing")
        click(640, 264)
        ensure_score(4)
        check("Score.previewId===4 && __qa.tracks.every(a=>a.paused)", 'Preview overlaps playlist')
        press('Escape')
        ensure_track(0)
        check("Score.previewId===null", 'Preview did not reset')

        step = 'global mute, menu, focus, volume and manual hold'
        press('Escape')
        wait("menu==='pause' && !LocalMusic.playing && __qa.contexts[1].active===0")
        click(524, 355)
        wait('!enabled')
        click(524, 228)
        wait('!menu && !LocalMusic.playing && __qa.contexts.slice(0,2).every(c=>c.active===0)')
        silent_score()
        wait('__qa.inspect().contexts.every(c=>c.at(-1)<0.000001)')
        press('Escape')
        click(524, 355)
        wait('enabled')
        click(524, 228)
        ensure_track(0)
        wait('__qa.contexts[1].active>0')
        js("window.dispatchEvent(new Event('blur'))")
        wait("menu==='pause' && !LocalMusic.playing && __qa.contexts[1].active===0")
        js("window.dispatchEvent(new Event('focus'))")
        click(524, 228)
        ensure_track(0)
        open_music()
        click(583, 501)
        click(762, 499)
        click(988, 597)
        wait("!menu && !LocalMusic.playing && __qa.contexts[1].gains[2].gain.value>.98")
        silent_score()
        check("Math.abs(__qa.tracks[0].volume-.3)<.001", 'Volume control failed')
        open_music()
        click(762, 499)
        click(988, 597)
        ensure_track(0)

        # Use the real kill, orb and inventory handlers. Accelerate only area,
        # enemy, inventory and story prerequisites in this disposable context.
        step = 'field, ordinary and elite defeats, sealed vessel'
        js('enter(0,0); p.ifr=99; p.petCd=99;')
        ensure_track(1)
        js("""()=>{
          hit(addMob(p.x+58,G,1,false,false,160,true),1e6,null,1);
          hit(addMob(p.x+90,G,1,true,false,160,true),1e6,null,1);
          s.vessels.charge[0]=1; sc.orbs.length=0;
          Souls.drop(sc,{x:p.x,y:p.y,elite:true,boss:false});
          sc.orbs.length=1;sc.orbs[0].k=3;
        }""")
        page.keyboard.down('z')
        wait('s.vessels.full[0]===1')
        page.keyboard.up('z')
        check("""__qa.events.some(e=>e[0]==='sealed'&&e[2]===1) &&
              __qa.events.some(e=>e[0]==='lamp'&&!e[2])""",
              'Filling a vessel should suppress the extra pickup sound')

        step = 'successful and failed upgrades'
        js('s.gold=5000; s.ore=500')
        press('6')
        wait("menu==='shop'")
        click(631, 583)
        check("__qa.events.some(e=>e[0]==='forge'&&e[2])", 'Missing forge impact')
        js("""s.gear.slots[0].rank=3; s.vessels.full[0]=1;
              window.prvRand=Math.random; Math.random=()=>.9999""")
        try:
            click(631, 583)
        finally:
            js('Math.random=window.prvRand')
        check("__qa.events.some(e=>e[0]==='forgeFail'&&e[2])", 'Missing failed upgrade')
        press('Escape')

        step = 'festival and boss warning variants'
        js('s.clear=4; enter(0,4)')
        press('4')
        wait("menu==='feast'")
        click(666, 584)
        wait("__qa.events.some(e=>e[0]==='festival'&&e[2]===1)")
        js('s.clear=48; enter(11,3); p.ifr=99; p.petCd=99; sc.mobs[0].cd=999')
        ensure_track(2)
        for j in range(5):
            js("""idx=>{
              const m=sc.mobs[0]; m.seq=idx; startWind(m); m.attack=0; m.cd=99;
            }""", j)
            # Respect the 250 ms audio retrigger guard even on slow hosts.
            wait("__qa.contexts[0].currentTime-__qa.events.filter(e=>e[0]==='warn').at(-1)[5]>.275")
        check("new Set(__qa.events.filter(e=>e[0]==='warn'&&e[2]===1).map(e=>e[1])).size===5",
              'Expected five warning modes')
        check("__qa.ambient.filter(x=>x[0]===2&&x[1]===.5).length>=5",
              'Warning did not attenuate the wind bus')
        print(channel, 'boss + music', js('__qa.inspect()'), flush=True)
        js('hit(sc.mobs[0],1e8,null,1)')
        for r in (5, 9):
            page.wait_for_timeout(500)
            js(f"enter(4,{r}); p.ifr=99")
            wait(f"__qa.winds.includes('4.{r}.true.true')")
            ensure_track(2)

        step = 'clear files, restore ambient gain, audit triggers'
        open_music()
        click(979, 502)
        click(980, 595)
        wait("""!LocalMusic.playing && Math.abs(__qa.contexts[1].gains[2].gain.value-.61)<.012 &&
             __qa.tracks.every(a=>a.paused&&!a.hasAttribute('src'))""")
        ensure_score(13)
        check("!JSON.stringify(localStorage).includes('tmp190.wav')", 'Saved a local file name')
        js('enter(0,4)')
        ensure_score(15)
        js('enter(0,0)')
        ensure_score(0)
        check("__qa.overlap===0", 'Local and internal music both selected after a mixer update')
        print(channel, 'internal/local transitions', js('__qa.score'), flush=True)
        check("""['sealed','mob','elite','win','boss','forge','forgeFail','festival']
             .every(k=>__qa.events.some(e=>e[0]===k&&e[2]===1))""",
              'An event was called but did not start its buffer source')
        if errors or remote:
            raise AssertionError((errors, remote))
        print(channel, 'PASS. No remote requests or page errors.', flush=True)
    except Exception:
        print(channel, 'FAILED at', step, errors, remote, flush=True)
        if not page.is_closed():
            print(js("window.__qa && [__qa.events,__qa.winds,__qa.ambient.slice(-8),__qa.score,__qa.inspect()]"))
        raise
    finally:
        ctx.close()
        browser.close()


if __name__ == '__main__':
    cli = argparse.ArgumentParser(description='Run isolated offline game audio checks.')
    cli.add_argument('--browser', choices=('msedge', 'chrome', 'both'), default='msedge')
    args = cli.parse_args()
    if not GAME.is_file():
        raise FileNotFoundError(GAME)
    print('Checking game size', GAME.stat().st_size, 'bytes')
    channels = ('msedge', 'chrome') if args.browser == 'both' else (args.browser,)
    with sync_playwright() as runtime:
        for browser_name in channels:
            verify(runtime, browser_name)
