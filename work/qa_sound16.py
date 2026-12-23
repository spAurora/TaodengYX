"""Offline PCM verification for 桃灯夜行 soundtrack, including four alternating passes.
Run python work/qa_sound16.py [--full] [--source outputs/桃灯原声集.html]
Requires Python 3, Playwright, NumPy, Edge or Chrome. No WAVs are kept.
"""
import argparse
import base64
import io
import itertools
from pathlib import Path
import re
import wave
import numpy as np
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
RATE = 32000
RENDER = r"""async ([id,sec,room,pass])=>{
  let start=performance.now(), b=await Score.render(id,sec,32000,room,pass);
  let l=b.getChannelData(0),r=b.getChannelData(1),n=l.length;
  if(b.sampleRate!==32000 || b.numberOfChannels!==2)throw Error('bad format');
  let pcm=new Int16Array(n*2),peak=0;
  for(let j=0;j<n;j++){
    let p=Math.max(Math.abs(l[j]),Math.abs(r[j]));
    if(!Number.isFinite(p)||p>=1)throw Error('invalid output at '+j);
    peak=Math.max(peak,p);
    pcm[2*j]=Math.round(l[j]*32767);pcm[2*j+1]=Math.round(r[j]*32767);
  }
  let out='',bytes=new Uint8Array(pcm.buffer);
  for(let j=0;j<bytes.length;j+=24576)
    out+=btoa(String.fromCharCode(...bytes.subarray(j,j+24576)));
  return [out,peak,Math.round(performance.now()-start)];
}"""


def render(page, song, seconds=16, room=0, cycle=0):
    data, peak, ms = page.evaluate(RENDER, [song, seconds, room, cycle])
    raw = base64.b64decode(data, validate=True)
    stream = io.BytesIO()
    with wave.open(stream, 'wb') as wav:
        wav.setnchannels(2)
        wav.setsampwidth(2)
        wav.setframerate(RATE)
        wav.writeframes(raw)
    stream.seek(0)
    with wave.open(stream, 'rb') as wav:
        assert abs(wav.getnframes()-seconds*RATE) <= 1 and wav.getnchannels() == 2
        assert wav.getframerate() == RATE and wav.getsampwidth() == 2
        samples = np.frombuffer(wav.readframes(wav.getnframes()), '<i2').reshape(-1, 2)
        assert np.isfinite(samples).all() and bytes(samples) == raw
    assert .01 < peak < 1
    return samples.astype(np.float64)/32767, peak, ms


def inspect(audio, peak):
    # Always compare matching first 16 s and compare headroom over the full export.
    x = audio[:16*RATE]
    rms = 10*np.log10(np.mean(x*x))
    m = x.mean(axis=1)
    w = m.reshape(-1, 1024)*np.hanning(1024)
    p = np.abs(np.fft.rfft(w, axis=1))**2
    f = np.fft.rfftfreq(1024, 1/RATE)
    bright = 10*np.log10(p[:, f >= 3500].sum()/p.sum())
    line = 100*p[:, (f >= 650) & (f < 1800)].max(axis=1).sum()/p.sum()
    onset = 10*np.log10(np.mean(m.reshape(-1, 320)**2, axis=1)+1e-18)
    rise = np.percentile(np.diff(onset[30:-60]), 99)
    mid = np.mean((x[:, 0]-x[:, 1])**2)
    assert mid > 1e-7 and -45 < rms < -10
    assert np.max(np.abs(audio[[0, -1]])) < .002
    step = np.abs(np.diff(audio, axis=0))
    # Identify sharp isolated steps independently in each channel.
    for ch in range(2):
        d = step[:, ch]
        ix = np.flatnonzero(d > .03)
        ix = ix[(ix > 3) & (ix < len(d)-4)]
        if len(ix):
            around = d[ix[:, None]+[-3, -2, -1, 1, 2, 3]].max(axis=1)
            assert not np.any(around < .1*d[ix]), (ch, ix[around < .1*d[ix]][:3])
    return rms, 20*np.log10(peak), bright, line, rise, step.max()


def read_source(path):
    text = path.read_text(encoding='utf-8-sig')
    if path.suffix == '.html':
        scripts = re.findall(r'<script(?:\s[^>]*)?>(.*?)</script>', text, re.S | re.I)
        blocks = [s for s in scripts if 'window.Score={' in s]
        assert len(blocks) == 1, 'Expected one inline Score module in HTML'
        text = blocks[0]
    return text.strip()


def tests(page, source, full, baseline):
    page.set_content('<!doctype html><title>Offline PCM check</title>')
    page.add_script_tag(content=source)
    tracks = page.evaluate('Score.tracks')
    assert [s['id'] for s in tracks] == list(range(16))
    combos = [(i, 0) for i in range(16)]+[(0, r) for r in (12, 13, 14)]
    rows = []
    print('id room rms_dBFS peak_dBFS HF3500_dB line650_1800_pct rise99_dB max_step ms')
    for i, room in combos:
        speed = {12: .934, 13: .885, 14: 1.096}.get(room, 1)
        duration = tracks[i]['seconds']/speed
        sec = duration+3 if full else 16
        audio, peak, ms = render(page, i, sec, room)
        row = inspect(audio, peak)
        if full:
            edge = round(duration*RATE)
            assert np.max(np.abs(audio[edge:edge+RATE])) > .01
        print(i, room, *(round(float(x), 4) for x in row), ms, flush=True)
        rows.append(row)
        del audio
    print('first 16 mean', np.mean(rows[:16], axis=0).round(4), flush=True)
    if baseline:
        return
    for i in [0, 5, 12, 13, 14, 15]:
        # A second and third round should differ even with the same timbre.
        excerpts = [render(page, i, 12, 0, j)[0].mean(1) for j in range(4)]
        corr = np.corrcoef(excerpts)
        largest = max(abs(corr[a, b]) for a, b in itertools.combinations(range(4), 2))
        assert largest < .95, (i, corr)
        print('four versions', i, 'max abs correlation', round(largest, 4), flush=True)


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--browser', choices=['msedge', 'chrome'], default='msedge')
    parser.add_argument('--source', type=Path, default=HERE/'score.js')
    parser.add_argument('--full', action='store_true')
    parser.add_argument('--baseline', action='store_true', help='Skip the four-pass check on older scores')
    args = parser.parse_args()
    source = read_source(args.source)
    if not args.baseline and (HERE/'score.js').exists():
        assert read_source(HERE/'score.js') == source, 'HTML has a different score.js'
    with sync_playwright() as runtime:
        browser = runtime.chromium.launch(channel=args.browser, headless=True, args=['--mute-audio'])
        page = browser.new_context(offline=True).new_page()
        errors = []
        page.on('pageerror', lambda err: errors.append(str(err)))
        tests(page, source, args.full, args.baseline)
        assert not errors, errors
        browser.close()
    print('PASS', args.source, args.browser)
