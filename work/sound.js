;(() => {
  'use strict';
  // Wind, impacts and material resonances. Everything is rendered on demand.
  const rate = 32000, limit = 10;
  // Effects must not advance the random stream used by combat and loot.
  let seed = 0x54b79c26;
  function rand() {
    seed = (Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/4294967296;
  }
  const cache = new Map(), effects = new Map(), recent = new Map(), active = new Set();
  let ac, master, enabled = true, softUntil = 0, lastRare = -1;

  function unlock() {
    if (!enabled) return;
    try {
      if (!ac || ac.state === 'closed') {
        const Context = window.AudioContext || window.webkitAudioContext;
        if (!Context) return;
        ac = new Context({latencyHint: 'interactive'});
        const limiter = ac.createDynamicsCompressor();
        limiter.threshold.value = -13;
        limiter.knee.value = 10;
        limiter.ratio.value = 5;
        limiter.attack.value = .003;
        limiter.release.value = .12;
        master = ac.createGain();
        master.connect(limiter);
        limiter.connect(ac.destination);
        cache.clear(); effects.clear(); recent.clear(); active.clear(); softUntil = 0;
      }
      if (ac.state === 'suspended' || ac.state === 'interrupted') ac.resume()?.catch(() => {});
    } catch (_) { ac = null; }
  }

  function retire(v, now) {
    active.delete(v);
    v.gain.gain.cancelScheduledValues(now);
    v.gain.gain.setTargetAtTime(0, now, .004);
    try { v.src.stop(now + .022); } catch (_) {}
  }
  function set(on) {
    enabled = !!on;
    if (!ac || ac.state === 'closed') return;
    const t = ac.currentTime;
    master.gain.setTargetAtTime(enabled ? 1 : 0, t, .005);
    if (!enabled) {
      for (const v of active) retire(v, t);
      recent.clear(); softUntil = 0;
    }
  }

  // Length, target peak gain, retrigger interval, priority.
  const settings = {
    click: [.09,.13,.055,1], jump: [.22,.17,.09,1], land: [.16,.15,.09,0],
    dash: [.28,.23,.1,1], swing: [.26,.19,.075,1], cast: [.51,.25,.105,2],
    hit: [.17,.24,.055,1], crit: [.32,.32,.085,2], hurt: [.28,.26,.12,2],
    mob: [.32,.15,.11,0], elite: [.62,.225,.21,2],
    boss: [1.08,.234,.46,3], warn: [.455,.225,.25,3],
    coin: [.21,.12,.087,0], chest: [.47,.22,.2,1], lamp: [.54,.20,.18,1],
    gate: [.75,.21,.3,1], level: [.83,.235,.4,3], win: [1.16,.226,.65,3],
    lose: [1.02,.25,.65,3], pot: [.35,.2,.15,2],
    sealed: [.835,.21,.40,3], forge: [.93,.215,.34,2],
    forgeFail: [.61,.18,.30,2], festival: [1.29,.195,.83,2]
  };

  function render(name, variant, length, peak, build) {
    const n = Math.ceil(rate * length), raw = new Float32Array(n);
    // A rotating, damped resonator excited by friction (or one short impact).
    // Times below are in seconds. Varying the centre/width models moving air.
    function band(start, len, from, to, width, gain, rise = .001, impact = false) {
      const first = Math.floor(rate * start), count = Math.min(n - first, Math.ceil(rate * len));
      if (count < 2) return;
      const ramp = Math.max(1, Math.floor(rate * rise));
      const r = Math.exp(-Math.PI * width / rate), drive = Math.sqrt(6 * (1 - r*r));
      const decay = Math.exp(-5.2 / Math.max(1, count-ramp));
      let a = impact ? 1 : 0, b = 0, cs = 0, sn = 0, env = gain;
      for (let j = 0; j < count; j++) {
        if ((j & 15) === 0) {
          const t = 1 - j / count;
          const theta = (to + (from-to) * t*t*t) * 2 * Math.PI / rate;
          cs = r * Math.cos(theta); sn = r * Math.sin(theta);
        }
        const old = a;
        a = old * cs - b * sn + (impact ? 0 : (2*rand()-1) * drive);
        b = old * sn + b * cs;
        if (j >= ramp) env *= decay;
        const attack = j < ramp ? j/ramp : 1;
        raw[first+j] += b * env * attack;
      }
    }
    function thud(start, duration, freq, strength) {
      band(start, duration, freq, freq * .32, 3, strength, .002, true);
      band(start, duration*.8, freq * 1.6, 80, 220, strength * .23, .003);
    }
    function snap(at, freq, strength) {
      band(at, .033, freq, freq*.46, freq*.72, strength, .0005);
      band(at, .062, freq*.35, freq*.25, 35, strength*.8, .0007, true);
    }
    function metal(at, duration, freq, strength) {
      snap(at, freq, strength*.56);
      for (const k of [1, 1.739, 2.776, 3.261]) {
        const f = freq * k * (.992+.016*rand());
        band(at, duration/k, f, f*.987, k*2, strength/k, .0006, true);
      }
    }
    function flecks(at, duration, amount, strength) {
      for (let i = 0; i < amount; i++) {
        const t = rand();
        band(at+duration*t, .013+.032*rand(), 1840+4600*rand(), 1300, 1450,
             strength * (1-t) * (.35+.65*rand()), .0008);
      }
    }
    if (build) {
      // Keep spell samples reproducible across cache eviction and muted starts.
      const saved = seed;
      seed = 0x930fc17;
      for (const ch of variant) seed = Math.imul(seed ^ ch.charCodeAt(0), 16777619) >>> 0;
      try { build({band,thud,snap,metal,flecks,rate,raw,rand}); }
      finally { seed = saved; }
    } else switch (name) {
      case 'click': // Wood on wood
        snap(0, 2270, .47); thud(0,.07,610,.64); break;
      case 'jump':
        snap(0, 980, .38); thud(0,.085,241,.57);
        band(.009,.204,360,1980,670,.24,.047); break;
      case 'land':
        thud(0,.144,176,.94); snap(.004,1050,.23);
        flecks(.013,.105,11,.19); break;
      case 'dash':
        band(0,.27,3850,230,950,.49,.037);
        band(.008,.19,820,130,180,.53,.036); flecks(.018,.15,12,.14); break;
      case 'swing':
      case 'cast': {
        const big = name === 'cast';
        if (variant === 1) { // Paper snapping and flaring
          snap(.004,3180,.41); flecks(.008, big ? .33 : .135,26,.34);
          band(.015,big ? .43 : .214,680,3140,1320,.29,.043);
          band(.032,big ? .44 : .21,490,170,110,.31,.037);
        } else if (variant === 2) { // Bowstring release
          band(0,.19,473,147,10,.59,.001,true); snap(.004,2740,.44);
          band(.014,.21,4430,920,860,.24,.019);
          if (big) flecks(.034,.235,24,.27);
        } else if (variant === 3) { // Cloth and fist
          band(0,.154,1170,180,430,.42,.024);
          thud(.036,.14,219,.99); snap(.032,1290,.18);
        } else { // Blade
          band(0,.2,3490,510,550,.37,.045);
          band(.004,.158,1190,170,240,.46,.042);
          metal(.034,big ? .37 : .159,1640,.21);
        }
        if (big) {
          thud(.059,.302,150,.9);
          band(.052,.44,2320,158,580,.39,.047);
          flecks(.104,.345,15,.25);
        }
        break;
      }
      case 'hit':
        thud(.002,.146,225,1.13); snap(0,2890,.46);
        band(.003,.095,760,164,490,.36); break;
      case 'crit':
        thud(.003,.281,210,1.26); snap(0,1860,.76);
        metal(.007,.258,1243,.54); flecks(.01,.21,19,.38); break;
      case 'hurt':
        thud(0,.25,165,1.1); band(.002,.18,1250,228,270,.44);
        snap(.002,1590,.5); band(.03,.21,296,88,74,.33,.018); break;
      case 'mob': // Puff of smoke
        band(0,.267,870,141,270,.43,.022); flecks(.032,.214,24,.29);
        thud(.008,.22,310,.65); break;
      case 'elite': // A mask splits; its fasteners fall after the heavy shell.
        snap(0,1860,.54); thud(.014,.39,198,.98);
        band(.022,.54,1820,104,270,.43,.044);
        metal(.098,.294,1067,.33); flecks(.063,.37,22,.32);
        thud(.24,.16,286,.26); snap(.247,2210,.18); break;
      case 'boss':
        thud(0,.83,143,1.28); band(0,1.01,730,78,210,.50,.081);
        band(.058,.80,235,82,46,.52,.047); flecks(.118,.67,48,.23);
        snap(.009,1780,.55); thud(.28,.72,111,.69);
        band(.28,.77,270,130,105,.32,.09); break;
      case 'warn': {
        // One common intake, then a material cue. Even enraged, the attack
        // lands only after the tail has finished (at about 600 ms).
        band(0,.29,164,342,55,.41,.067);
        band(.01,.23,448,784,112,.25,.054);
        switch(variant) {
          case 0: // Lightning: dry static breaking into a sharp split.
            flecks(.018,.17,34,.30);
            snap(.108,3820,.58); snap(.131,1960,.31);
            band(.112,.308,1820,185,380,.42,.005); break;
          case 1: // Fire: a short burst of air and spitting embers.
            band(.021,.4,930,2730,1120,.50,.087);
            band(.044,.367,314,638,235,.38,.11);
            flecks(.094,.294,38,.41); break;
          case 2: // A foot scraping the ground before the rush.
            thud(.023,.16,247,.81); snap(.034,1430,.28);
            band(.045,.34,486,1930,413,.51,.158);
            band(.102,.32,2630,381,202,.23,.13); break;
          case 3: // Summons: two doors scraping open in succession.
            for (const start of [.012,.139]) {
              band(start,.29,925,226,92,.42,.061);
              band(start,.25,1340,542,243,.28,.074);
              snap(start,967,.22);
            }
            break;
          case 4: // Quake: two heavy shifts of stone.
            thud(.022,.265,151,.97); thud(.174,.26,128,1.04);
            band(.037,.385,571,117,235,.47,.046);
            flecks(.095,.21,21,.27); break;
        }
        break;
      }
      case 'coin':
        metal(0,.163,2415,.65); metal(.034,.085,2535,.23); break;
      case 'chest':
        snap(0,1320,.66); thud(.005,.12,255,.83);
        band(.014,.32,238,610,100,.17,.047);
        metal(.128,.184,1920,.35); flecks(.15,.277,19,.25); break;
      case 'lamp':
        snap(0,2430,.24); thud(.005,.16,282,.46);
        band(.007,.512,427,2350,849,.23,.089); flecks(.027,.37,27,.26); break;
      case 'sealed': // The vessel draws in the last wisp, then the lid seats.
        band(0,.31,410,1430,265,.36,.197);
        band(.008,.287,1460,3870,1070,.19,.205);
        thud(.213,.245,398,.86); snap(.21,1830,.49);
        band(.221,.515,1247,1238,3,.33,.001,true);
        band(.224,.248,3537,3481,10,.145,.001,true);
        flecks(.243,.48,17,.18); break;
      case 'forge': // Hammer meets anvil; quench steam trails the strike.
        band(0,.128,1930,522,630,.19,.044);
        thud(.056,.283,236,.92); metal(.054,.704,932,.85);
        flecks(.064,.34,23,.34);
        band(.17,.697,3480,1120,1570,.25,.098);
        band(.216,.53,727,320,410,.17,.086); break;
      case 'forgeFail': // The hammer slips and the workpiece tumbles.
        thud(.012,.186,223,.78); snap(.013,1138,.42);
        band(.046,.319,2260,267,340,.27,.029);
        for (const [at,f,v] of [[.175,534,.38],[.29,456,.235],[.37,432,.119]]) {
          metal(at,.17,f,v); thud(at,.101,168,v);
        }
        break;
      case 'festival': // Paper firecrackers, scattered reports and a distant echo.
        band(0,.258,1220,3580,1280,.22,.11);
        flecks(.018,.202,23,.22);
        for (const at of [.148,.198,.265,.279,.43,.479,.53,.597,.762]) {
          const v = .47+.35*rand();
          snap(at,1410+1940*rand(),v);
          thud(at+.004,.179,169+64*rand(),v*.80);
          band(at+.039,.284,820,210,419,v*.20,.013);
        }
        band(.778,.49,1820,346,920,.22,.017);
        flecks(.782,.35,18,.16); break;
      case 'gate':
        band(0,.68,580,1340,320,.29,.224);
        band(.112,.572,1070,93,110,.45,.133);
        band(.038,.62,3260,780,1640,.13,.202); break;
      case 'level':
        band(0,.524,192,2480,575,.32,.124);
        thud(.105,.424,213,.92);
        metal(.114,.616,1894,.42); flecks(.115,.617,52,.36); break;
      case 'win': // A single expanding firework burst
        band(0,.31,680,3860,570,.32,.15);
        thud(.155,.82,130,1.42); snap(.154,1890,.78);
        band(.16,.93,1860,220,1140,.49,.023);
        flecks(.187,.896,128,.49); break;
      case 'lose':
        thud(0,.84,172,1.15); band(.008,.931,1180,81,290,.49,.054);
        band(.042,.817,312,79,66,.32,.061); flecks(.04,.61,28,.24); break;
      case 'pot': // Cork and a liquid bubble
        snap(0,1854,.32); thud(0,.079,477,.89);
        band(.041,.128,320,1010,16,.66,.006,true);
        band(.064,.275,1280,490,510,.21,.041); flecks(.051,.187,16,.25); break;
    }
    // DC rejection, soft peak control and short early reflections.
    let dc = 0, highest = .001;
    for (let i = 0; i < n; i++) {
      dc += .006 * (raw[i]-dc);
      raw[i] = Math.tanh(raw[i]-dc);
      highest = Math.max(highest, Math.abs(raw[i]));
    }
    const buf = ac.createBuffer(2,n,rate);
    for (let c = 0; c < 2; c++) {
      const out = buf.getChannelData(c), d1 = c ? 541 : 419, d2 = c ? 1201 : 1327;
      for (let i = 0; i < n; i++) {
        const echo = (i>=d1 ? .125*raw[i-d1] : 0) - (i>=d2 ? .075*raw[i-d2] : 0);
        out[i] = (raw[i]+echo) * peak / highest * Math.min(1,(n-i)/180);
      }
    }
    return buf;
  }

  // A single mixer, voice budget and mute envelope for all combat sounds.
  // The coefficient belongs to the patch, never to a monster or actor object.
  function trigger(name, variant, cue) {
    if (!enabled || !ac || ac.state === 'closed') return;
    const now = ac.currentTime, [len, peak, gap, priority] = cue ? cue.shape : settings[name];
    const upgrade = name==='rarity' && cue.rank>lastRare;
    if (recent.has(name) && now-recent.get(name) < gap && !upgrade) return;
    const since = key => now - (recent.get(key) ?? -10);
    // A slash may touch a whole pack in one tick. Keep one contact, with the
    // strongest grade winning even when a normal monster was visited first.
    const contact=name==='contact'||name==='strike'||name==='fatal';
    const age=Math.min(since('contact'),since('strike'),since('fatal'));
    if(name==='contact'&&(since('strike')<.094||since('fatal')<.143))return;
    if (name==='hit' && Math.min(since('impact'),since('fatal'),since('strike'))<.058) return;
    if (name==='crit' && Math.min(since('fatal'),since('strike'))<.085) return;
    if (name==='strike' && since('fatal')<.16) return;
    if (name==='cast' && since('spell')<.062) return;
    if (name==='coin' && since('rarity')<.15) return;
    if (name==='forge' && since('soulcraft')<.15) return;
    // A full vessel already announces the soul pickup.
    if (name === 'lamp' && now - recent.get('sealed') < .16) return;
    // A rarer find supersedes the previous clink. Fade only its tail.
    if (name==='rarity' || name==='soulcraft') {
      for (const v of active) {
        if (name==='rarity' && (v.name==='rarity' ||
            v.name==='coin'&&now-v.at<.12)) retire(v,now);
        if (name==='soulcraft' && v.name==='forge'&&now-v.at<.12) retire(v,now);
      }
    }
    if(contact){
      for(const v of active){
        const higher=(v.name==='contact'&&name!=='contact')||
          (v.name==='strike'&&name==='fatal');
        if(higher&&now-v.at<.008){
          // Sources created in this frame share an audio quantum.
          if(v.at===now){v.src.stop(now);active.delete(v)}
          else retire(v,now);
        }else if(v.name==='impact'&&now-v.at<.047&&name==='contact'){
          v.gain.gain.setTargetAtTime(v.base*(now<softUntil?.42:.78),now,.002);
        }
      }
    }
    if (active.size >= limit) {
      let victim;
      for (const v of active) if (v.name!=='warn' && (!victim || v.priority < victim.priority)) victim = v;
      if (!victim) return;
      if (victim.priority > priority) return;
      retire(victim, now);
    }
    if (name === 'warn') {
      softUntil = now + .43;
      for (const v of active) if (v.priority < 3) {
        v.gain.gain.setTargetAtTime(v.base * .54,now,.012);
        v.gain.gain.setTargetAtTime(v.base,softUntil,.081);
      }
      window.Wind?.recede?.();
    }
    if (cue) {
      for (const v of active) {
        const duplicate = now-v.at<.052 && (name==='impact' && v.name==='hit' ||
          name==='spell' && v.name==='cast' || name==='strike' && v.name==='crit');
        if (duplicate || (name==='fatal' && (v.name==='strike' || v.name==='crit'))) {
          retire(v,now);
        } else if ((name==='fatal' || name==='strike') && v.priority<3) {
          v.gain.gain.setTargetAtTime(v.base*(name==='fatal'? .31:.53),now,.009);
        }
      }
      if (name==='fatal') window.Wind?.recede?.();
    }
    const kind = cue ? variant : name === 'warn' ? Math.min(4,Math.max(0,variant|0))
               : name === 'cast' || name === 'swing' ? (variant & 3) : 0;
    const key = name+kind, bank = cue ? effects : cache;
    if (!bank.has(key)) {
      if (cue && bank.size>=80) bank.delete(bank.keys().next().value);
      bank.set(key,render(name,kind,len,peak,cue?.build));
    }
    const src = ac.createBufferSource(), gain = ac.createGain();
    src.buffer = bank.get(key);
    src.playbackRate.value = cue ? cue.pitch*(.981+.038*rand()) :
      name === 'warn' ? .99+.02*rand() : .94+.12*rand();
    const mix = window.LocalMusic?.playing ? (name==='warn' ? .94 : .80) : 1;
    let scale = cue ? cue.level : 1;
    if(contact){
      if(age<.17)scale*=name==='contact'?.75+.25*age/.17:.94;
      if(name==='contact'&&since('impact')<.047)scale*=.89;
    }
    if(name==='impact'&&age<.047)scale*=.8;
    const base = scale*mix*(.94+.06*rand()) / Math.sqrt(1+active.size*(priority===3 ? .062 : .14));
    const softer = now < softUntil && priority < 3;
    gain.gain.value = base * (softer ? .54 : 1);
    if (softer) gain.gain.setTargetAtTime(base,softUntil,.081);
    let pan;
    if (cue && ac.createStereoPanner && (cue.from || cue.to)) {
      pan=ac.createStereoPanner();
      const t=ac.currentTime;
      pan.pan.setValueAtTime(cue.from,t);
      pan.pan.linearRampToValueAtTime(cue.to,t+cue.sweep);
      src.connect(pan); pan.connect(gain);
    } else src.connect(gain);
    gain.connect(master);
    const v = {src,gain,priority,base,name,at:now};
    src.onended = () => { active.delete(v); src.disconnect(); pan?.disconnect(); gain.disconnect(); };
    active.add(v);
    if (name==='rarity') lastRare=cue.rank;
    recent.set(name, now);
    src.start();
  }
  function play(name,variant=0) {
    if (Object.prototype.hasOwnProperty.call(settings,name)) trigger(name,variant);
  }
  function patch(cue) {
    if (cue && ['spell','impact','contact','strike','fatal','school','rarity','soulcraft','scroll','quest'].includes(cue.slot))
      trigger(cue.slot,cue.key,cue);
  }
  window.SFX = {unlock,set,play,patch};
})();
