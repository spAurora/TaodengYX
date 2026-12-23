;(() => {
  'use strict';
  // Files and object URLs live here only. No playlist data enters a character save.
  const groups = ['城镇','野外','首领'].map(name => ({
    name, list: [], index: 0, audio: null, url: '', intent: 0, starting: false
  }));
  let volume = 25, held = false, blocked = false, picker, focused = true, now = null;
  const ext = /\.(mp3|wav|ogg|oga|opus|m4a|flac|aac|webm)$/i;
  function area() {
    const r = sc?.room;
    return r === 4 ? 0 : r === 3 || r === 5 || r === 9 ? 2 : 1;
  }
  function pauseTrack(g) {
    if (!g?.audio) return;
    ++g.intent;
    g.starting = false;
    g.audio.pause();
  }
  function release(g) {
    if (now === g) now = null;
    const a = g.audio;
    if (!a) return;
    pauseTrack(g);
    g.audio = null;
    a.onended = a.onerror = null;
    a.removeAttribute('src');
    a.load();
    URL.revokeObjectURL(g.url);
    g.url = '';
  }
  function clear(g) {
    release(g);
    g.index = g.list.length = 0;
  }
  function move(g, step) {
    if (!g.list.length) return;
    release(g);
    g.index = (g.index + step + g.list.length) % g.list.length;
  }
  function stop() {
    if (now) pauseTrack(now);
    now = null;
  }
  function discard(g,a) {
    if (g.audio !== a) return;
    release(g);
    g.list.splice(g.index,1);
    if (g.index >= g.list.length) g.index = 0;
    toast(g.name+'有一首曲目无法读取，已跳过。请检查文件或格式。','#ffb78a');
  }
  function loadTrack(g) {
    const a = g.audio = new Audio();
    a.volume = volume/100;
    a.loop = g.list.length === 1;
    a.onerror = () => discard(g,a);
    a.onended = () => { if (g.audio === a) move(g,1); };
    g.url = URL.createObjectURL(g.list[g.index]);
    a.src = g.url;
    return a;
  }
  function update() {
    if (!picker) return;
    const g = screen === 'game' && sc && !menu && enabled && !held && volume &&
              !blocked && focused && !document.hidden ? groups[area()] : null;
    if (!g || !g.list.length) { stop(); return; }
    if (now !== g) { stop(); now = g; }
    const a = g.audio || loadTrack(g);
    if (!a.paused || g.starting || a.ended) return;
    const id = ++g.intent;
    g.starting = true;
    a.play().then(() => {
      if (id === g.intent) g.starting = false;
    },err => {
      if (id !== g.intent || g.audio !== a) return;
      g.starting = false;
      if (err.name === 'NotAllowedError') {
        blocked = true;
        toast('浏览器已暂停配乐。请点击游戏画面继续。');
      } else if (err.name !== 'AbortError') discard(g,a);
    });
  }
  // Install listeners only after a real click on the file chooser.
  function prepare() {
    picker = document.createElement('input');
    picker.type = 'file';
    picker.accept = '.mp3,.wav,.ogg,.oga,.opus,.m4a,.flac,.aac,.webm';
    picker.multiple = true;
    picker.hidden = true;
    picker.setAttribute('aria-label','添加本地曲目');
    document.body.appendChild(picker);
    const refocus = () => { focused = document.hasFocus(); };
    const gesture = () => { blocked = false; refocus(); };
    window.addEventListener('pointerdown',gesture,true);
    window.addEventListener('keydown',gesture,true);
    window.addEventListener('blur',() => { focused = false; stop(); });
    window.addEventListener('focus',refocus);
    document.addEventListener('visibilitychange',() => {
      if (document.hidden) stop(); else refocus();
    });
    window.addEventListener('pagehide',() => groups.forEach(release));
    picker.oncancel = () => { refocus(); canvas.focus(); };
  }
  function choose(g) {
    if (!picker) prepare();
    stop();
    picker.value = '';
    picker.onchange = () => {
      const files = Array.from(picker.files);
      picker.value = '';
      canvas.focus();
      focused = document.hasFocus();
      if (!files.length) return;
      const seen = new Set(g.list.map(f=>JSON.stringify([f.name,f.size,f.lastModified])));
      let count = 0;
      for (const f of files) {
        if (!f.size || !ext.test(f.name)) continue;
        const key = JSON.stringify([f.name,f.size,f.lastModified]);
        if (seen.has(key)) continue;
        seen.add(key);
        g.list.push(f);
        count++;
      }
      if (g.audio) g.audio.loop = g.list.length === 1;
      const skip = files.length-count;
      toast(g.name+'已添加 '+count+' 首'+(skip?'，跳过 '+skip+' 个重复、空白或不支持的文件':''));
    };
    picker.click();
  }
  function changeVolume(n) {
    volume = Math.max(0,Math.min(100,Math.round(n/5)*5));
    for (const g of groups) if (g.audio) g.audio.volume = volume/100;
  }
  function shortName(f) {
    const name = Array.from(f.name.replace(ext,'').replace(/[\x00-\x1F\u202a-\u202e]/g,''));
    return name.length > 23 ? name.slice(0,16).join('')+'…'+name.slice(-6).join('') : name.join('');
  }
  function panel() {
    frame('本地配乐','');btn(815,81,250,37,'原声集 · 16 首内置配乐',()=>openPanel('score'),'jade',16);
    const current = area(), total = groups.reduce((n,g)=>n+g.list.length,0);
    txt('为每个场景添加曲目，可多选。回到游戏后按列表顺序循环播放。',169,152,17,cream);
    txt('支持 MP3、WAV、OGG 等',1110,152,15,muted,'right');
    groups.forEach((g,i) => {
      const y = 178+i*97, n = g.list.length, here = current===i;
      box(164,y,952,86,here?'#153d42':'#0b2933',here?'#dbae64':'#446870',10);
      brush(g.name,189,y+29,28,here?gold:cream,'left');
      txt(['村镇与街市','野外与夜巡','含百鬼楼、擂台'][i],189,y+60,14,muted);
      line(319,y+15,319,y+71,'#496569');
      txt(n?shortName(g.list[g.index]):'尚未添加曲目',339,y+30,18,n?cream:muted,'left',false,sans,0,334);
      txt((here?'当前场景　':'')+(n?'第 '+(g.index+1)+' 首  /  共 '+n+' 首':'未选本地曲时使用内置原声'),339,y+60,15,here?mint:muted);
      btn(692,y+21,111,44,'添加曲目',()=>choose(g),here?'gold':'jade',17);
      btn(813,y+21,92,44,'上一首',()=>move(g,-1),n>1?'normal':'off',16);
      btn(915,y+21,92,44,'下一首',()=>move(g,1),n>1?'normal':'off',16);
      btn(1017,y+21,80,44,'清空',()=>clear(g),n?'red':'off',16);
    });
    txt('配乐音量',170,502,17,cream);
    btn(261,482,42,40,'−',()=>changeVolume(volume-5),volume?'normal':'off',24);
    bar(317,493,230,18,volume/100,'#8beacb','#248e83');
    hot(317,481,230,42,()=>changeVolume((mouse.x-317)*100/230));
    btn(560,482,42,40,'＋',()=>changeVolume(volume+5),volume<100?'normal':'off',21);
    txt(volume+'%',664,502,17,mint,'right');
    btn(692,480,195,44,held?'恢复配乐':'暂停配乐',()=>{held=!held;stop()},total||held?'jade':'off',17);
    btn(900,480,197,44,'清空全部曲目',()=>{groups.forEach(clear);held=false},total?'normal':'off',17);
    rule(165,547,950);
    const status = !enabled?'游戏音效已关闭，配乐也已静音。':held?'配乐已手动暂停。':!volume?'配乐音量为零。':'打开菜单或切到其他窗口时，配乐自动暂停。';
    txt(status,170,582,17,enabled?mint:gold);
    txt('列表不写入存档，清空列表不会删除原文件。',170,613,15,muted);
    btn(692,569,183,52,enabled?'返回菜单':'开启游戏音效',()=>enabled?openPanel('pause'):toggleSound(),'normal',17);
    btn(889,569,208,52,'回到游戏',back,'gold',18);
  }
  window.LocalMusic = {panel,update,get occupied(){return !!groups[area()].list.length},get playing(){return !!now?.audio&&!now.audio.paused}};
})();
