;(() => {
  'use strict';
  let ac, bus, air, duck, music, playing = false, zone = -1, room = -1;
  let nextGust = 0, nextDetail = 0, nextCrow = 0, nextAccent = 0, accentIndex = 0;
  let focused = false, listening = false, withMusic = false;
  const live = new Set(), market = [];
  // Keep procedural ambience independent of combat random numbers.
  let seed = 0xf235b71c;
  function random(a,b) {
    seed = (Math.imul(seed,1664525)+1013904223)>>>0;
    return a + (seed / 4294967296) * (b-a);
  }
  function unlock() {
    try {
      if (!ac || ac.state === 'closed') {
        const Context = window.AudioContext || window.webkitAudioContext;
        if (!Context) return;
        if (!listening) listen();
        ac = new Context({latencyHint:'interactive'});
        bus = ac.createGain();
        duck = ac.createGain();
        music = ac.createGain();
        bus.gain.value = 0;
        bus.connect(duck); duck.connect(music); music.connect(ac.destination);
        withMusic = false;
        air = ac.createBuffer(1, 96000, 24000);
        const data = air.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = random(-1,1);
        playing = false;
        live.clear();
        market.length=0;
      }
      if (ac.state === 'suspended' || ac.state === 'interrupted') ac.resume()?.catch(() => {});
    } catch (_) { ac = null; }
  }
  function quiet() {
    if (!ac || !playing) return;
    playing = false;
    const t = ac.currentTime;
    bus.gain.cancelScheduledValues(t);
    bus.gain.setTargetAtTime(0,t,.008);
    for (const src of live) {
      try { src.stop(t+.045); } catch (_) {}
    }
    live.clear();
  }
  function recede() {
    if (!ac || !playing) return;
    const t = ac.currentTime;
    duck.gain.cancelScheduledValues(t);
    duck.gain.setTargetAtTime(.5,t,.022);
    duck.gain.setTargetAtTime(1,t+.55,.105);
  }
  // Two isolated noises from the market stalls. The same pluck varies in
  // brightness, never in a sequence of notes. A short drum uses a slackening
  // membrane, with tiny inharmonic vibrations from the rim.
  function marketBuffer(drum) {
    const rate = 24000, n = drum ? 14040 : 10680;
    const b = ac.createBuffer(1,n,rate), out = b.getChannelData(0);
    let high = 0;
    if (drum) {
      let phase = 0;
      for (let j=0;j<n;j++) {
        const u=j/rate;
        phase += (116 + 63*Math.exp(-u*51))*2*Math.PI/rate;
        out[j] = (Math.sin(phase)*Math.exp(-u*11)
               + .31*Math.sin(phase*1.587)*Math.exp(-u*23)
               + .14*Math.sin(phase*2.127)*Math.exp(-u*34)
               + .19*random(-1,1)*Math.exp(-u*171))*Math.min(1,j/68);
      }
    } else {
      const lag=59, pick=13;
      const displacement=new Float32Array(lag);
      let mean=0;
      for (let i=0;i<lag;i++) {
        displacement[i] = (i<pick ? i/pick : (lag-i)/(lag-pick)) + random(-.12,.12);
        mean += displacement[i]/lag;
      }
      for (let j=0;j<n;j++) {
        const k=j%lag, a=displacement[k]-mean, b=displacement[(k+1)%lag]-mean;
        displacement[k] = mean+.956*(.57*a+.43*b);
        out[j]=(a+1.25*(a-b))*Math.min(1,j/35);
      }
    }
    for (const v of out) high=Math.max(high,Math.abs(v));
    for(let j=0;j<n;j++) out[j]*=Math.min(1,(n-j)/190)*(drum ? .042 : .036)/high;
    return b;
  }
  function marketAccent(t,drum) {
    if (live.size>=18) return;
    const src=ac.createBufferSource(), pan=ac.createStereoPanner();
    const index=Number(drum);
    src.buffer=market[index] || (market[index]=marketBuffer(drum));
    pan.pan.value=random(-.56,.56);
    src.connect(pan); pan.connect(bus);
    src.onended=()=>{live.delete(src); src.disconnect(); pan.disconnect();};
    live.add(src);
    src.start(t);
  }
  // Only short, irregular swells of filtered noise are audible. No ongoing loop.
  function puff(t, duration, from, to, q, strength, peak, side, rasp = false) {
    if (live.size >= 18) return;
    const src = ac.createBufferSource(), band = ac.createBiquadFilter(), env = ac.createGain();
    const pan = ac.createStereoPanner();
    src.buffer = air;
    src.loop = true;
    src.playbackRate.value = random(.85,1.09);
    band.type = 'bandpass';
    band.Q.value = q;
    band.frequency.setValueAtTime(from,t);
    band.frequency.exponentialRampToValueAtTime(to,t+duration);
    pan.pan.value = Math.max(-1,Math.min(1,side));
    const volume = Math.min(.18,strength * Math.sqrt(24000*q/(from+to)));
    if (rasp) {
      const rough = new Float32Array(54);
      for (let i = 1; i < rough.length-1; i++) {
        const u = i/(rough.length-1);
        rough[i] = volume * Math.min(1,u*6,(1-u)*2.2) * random(.05,1.1);
      }
      env.gain.setValueCurveAtTime(rough,t,duration);
    } else {
      env.gain.setValueAtTime(0,t);
      env.gain.linearRampToValueAtTime(volume,t+duration*peak);
      env.gain.linearRampToValueAtTime(0,t+duration);
    }
    src.connect(band); band.connect(env); env.connect(pan); pan.connect(bus);
    src.onended = () => {
      live.delete(src);
      src.disconnect(); band.disconnect(); env.disconnect(); pan.disconnect();
    };
    live.add(src);
    src.start(t,random(0,3.8));
    src.stop(t+duration+.01);
  }
  // Body of the wind, high layer, average interval between local details.
  // The first two columns are broad filter centres in Hz, never oscillators.
  const regions = [
    [365,1490,5.2], [490,2940,6.7], [510,2150,6.4], [281,1420,5.4],
    [155, 670,4.8], [137, 441,4.5], [357,2340,5.0], [213,1080,7.8],
    [177, 806,4.7], [438,1220,7.2], [270,1840,6.0], [179, 529,7.7]
  ];
  function detail(t,z,level) {
    const side = random(-.75,.75);
    const wash = (at,dt,f,g,q,v,peak=.2,pan=side,rough=false) =>
      puff(t+at,dt,f,g,q,v*level,peak,pan,rough);
    function splash(at,scale,pan) {
      wash(at,.06,2300,940,1,.0042*scale,.06,pan);
      wash(at+.008,.137,random(565,985),2090,23,.009*scale,.10,pan);
    }
    function tick(at,f,v,pan=side) {
      wash(at,.041,1.76*f,f,1.5,v,.029,pan);
      wash(at,.128,f,.94*f,13,.84*v,.034,pan);
    }
    function scatter(at,span,n,from,to,v,dt) {
      for (let i=0;i<n;i++) {
        const u = random(0,1);
        wash(at+span*u,dt*random(.42,1.27),from*random(.86,1.2),to,1.03,
             v*random(.5,1),random(.09,.34),side*(1-u*.6));
      }
    }
    switch(z) {
      case 0: // 桃花津 · 桨臂压过船舷，水珠落回溪面。
        wash(0,.46,331,620,3,.0048,.42,side,true);
        wash(.21,.74,1960,370,.72,.0061,.14);
        splash(.46,.76,side*.65); splash(.73,.45,side*.49);
        break;
      case 1: // 青篁坞 · 叶声中两根竹节碰撞。
        scatter(0,.71,5,4020,1720,.0036,.39);
        tick(.19,657,.0069); tick(.29,539,.0047);
        wash(.17,.218,413,399,7,.0064,.062);
        break;
      case 2: // 金穗里 · 风推稻穗，远处水车的木轴发涩。
        wash(0,1.72,1190,3120,.89,.0037,.42,-side);
        scatter(.13,1.09,5,2370,832,.0039,.33);
        wash(.78,.61,456,282,4,.0049,.53,side,true);
        tick(1.31,392,.0046);
        break;
      case 3: // 菱歌浦 · 荷叶下的蛙声和窜入水中的短响。
        wash(0,.254,387,208,4.5,.0092,.14,side,true);
        wash(.034,.228,957,563,4,.0048,.23,side,true);
        wash(.337,.172,325,235,4,.0061,.11,side,true);
        splash(.71,.63,side*.9);
        break;
      case 4: // 萤菇窟 · 洞壁两次延迟反射。
        splash(0,1.42,side);
        wash(.139,.218,1030,1580,11,.0062,.11,-side);
        wash(.306,.37,1060,1390,8,.0034,.06,side*.54);
        wash(.415,.76,1200,661,3,.0022,.08,-side*.4);
        break;
      case 5: // 碧潮宫 · 不等大的气泡从水下浮起。
        wash(0,1.31,107,390,.94,.0055,.37);
        for(let i=0;i<6;i++) {
          const at=random(.041,1.07), f=random(195,710);
          wash(at,random(.12,.29),f,f*1.73,9,.0069,.18,side*(1-.57*at));
        }
        break;
      case 6: // 飞沙关 · 沙砾从一侧掠过，在旗面上弹开。
        wash(0,1.49,3247,1120,1.7,.0043,.32,side);
        wash(.46,.94,1180,3680,.91,.0033,.41,-side);
        scatter(.22,.84,5,5040,1730,.0044,.08);
        wash(.78,.24,920,242,.87,.0067,.036,-side,true);
        break;
      case 7: // 落雪屯 · 冰层开裂，树枝卸下积雪。
        wash(0,.24,271,638,6,.0067,.41,side,true);
        tick(.177,1571,.0071); tick(.209,2387,.0047,side*.6);
        wash(.234,.52,332,91,2,.006,.07);
        wash(.42,.76,2030,448,.68,.004,.11);
        break;
      case 8: // 赤炉涧 · 炉膛鼓风，碎炭爆开，铁链磨擦。
        wash(0,1.23,213,93,.95,.0064,.30);
        wash(.17,.77,943,3380,.83,.0041,.21);
        scatter(.22,.86,6,1670,582,.0063,.057);
        tick(.65,1458,.0039); tick(.718,1388,.0035);
        break;
      case 9: // 枕云山 · 云隙阵风和远去的两次振翅。
        wash(0,1.63,698,1750,2.18,.0046,.43,-side);
        for(const at of [.036,.445]) {
          wash(at,.36,2240,516,1.47,.0044,.25,side*(1-at));
          wash(at+.069,.218,525,169,1,.0056,.11,side*(1-at));
        }
        break;
      case 10: // 幽灯市 · 收纸伞，伞骨合拢，摊前的纸钱被带起。
        scatter(0,.48,5,3610,1510,.0038,.24);
        wash(.17,.37,620,1303,2.42,.005,.24,side,true);
        tick(.472,771,.0071); tick(.51,584,.0049);
        wash(.663,1.12,2770,789,1.2,.0037,.34,-side,true);
        break;
      case 11: // 红月寺 · 门闩沉响，远墙回声后几片枯叶落地。
        tick(.02,314,.0081);
        wash(.016,.546,166,99,5.8,.011,.027);
        wash(.164,.644,217,103,2.8,.0049,.052,-side);
        wash(.39,.85,730,249,4.4,.0037,.33,side,true);
        scatter(.78,.68,4,2380,942,.0031,.28);
        break;
    }
  }
  function update(z,r,on) {
    if (!on || !focused || !ac || ac.state !== 'running') { quiet(); return; }
    if (!regions[z]) z = 0;
    const t = ac.currentTime;
    const playingMusic = !!window.LocalMusic?.playing||!!window.Score?.playing;
    if (withMusic !== playingMusic) {
      withMusic = playingMusic;
      music.gain.setTargetAtTime(withMusic ? .61 : 1,t,.14);
    }
    if (!playing || z !== zone || r !== room) {
      quiet();
      zone = z; room = r; playing = true;
      bus.gain.setTargetAtTime(1.35,t+.05,.28);
      nextGust = t;
      nextDetail = t+random(1.25,2.7);
      nextCrow = t+random(18,54);
      nextAccent = r===4 ? t+random(.53,1.0) : Infinity;
      accentIndex = 0;
    }
    if (t < nextGust && t < nextDetail && t < nextCrow && t < nextAccent) return;
    const town = r === 4, boss = r === 3 || r === 5 || r === 9;
    const deep = !town && (z===4 || z===5 || z===8 || r===5);
    const [body,edge,gap] = regions[z];
    if (t >= nextAccent) {
      if (!withMusic) marketAccent(t,(accentIndex & 1)===1);
      nextAccent=t+(accentIndex===0 ? random(2.6,4.4) : random(7.1,13.4));
      accentIndex++;
    }
    if (t >= nextGust) {
      const span = random(4.8,8.5), side = random(-.48,.48);
      if (town) {
        puff(t,span,body*1.59,body*.98,.55,.0037,.36,side);
        puff(t+.2,span*.8,edge*1.23,edge*.74,.82,.0027,.4,-side);
      } else {
        const base = boss ? 89+body*.16 : body;
        puff(t,span,base*random(.74,1.2),base*.58,.84,boss ? .0071 : .0053,.41,side);
        puff(t+.4,span*.74,edge*.63,edge*1.05,1.17,boss ? .0023 : .0032,.59,-side);
      }
      if (deep) {
        // Keep the floor of the cave present as a low aperiodic wash.
        // The moving narrow band is the howl of a pressure vent.
        const f = z===5 ? 154 : z===8 ? 326 : 252;
        puff(t,span*1.24,111,68,.79,.0074,.41,-side);
        puff(t+.17,span*.81,f*.79,1.27*f,5.6,.0044,.50,side);
      }
      nextGust = t + span * (town ? random(.56,.88) : deep ? random(.66,.89) : random(.72,1.57));
    }
    if (t >= nextDetail) {
      detail(t,z,boss ? .52 : town ? .79 : 1);
      nextDetail = t + gap * random(.74,1.45) * (boss ? 1.45 : 1);
    }
    if (t >= nextCrow) {
      if (!town && !boss && [0,1,2,6,7,10,11].includes(z)) {
        const side = random(-.9,.9);
        puff(t,.44,1070,493,5.4,.007,.14,side,true);
        puff(t+.018,.35,1815,915,3.8,.0035,.14,side,true);
      }
      nextCrow = t+random(48,105);
    }
  }
  function refreshFocus() {
    focused = !document.hidden && document.hasFocus();
    if (!focused) quiet();
  }
  function listen() {
    refreshFocus();
    window.addEventListener('blur', () => { focused = false; quiet(); });
    window.addEventListener('focus',refreshFocus);
    window.addEventListener('pagehide',quiet);
    window.addEventListener('pageshow',refreshFocus);
    document.addEventListener('visibilitychange',refreshFocus);
    listening = true;
  }
  window.Wind = {unlock, update, recede};
})();
