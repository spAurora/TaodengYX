;(() => {
  'use strict';
  const jobs = ['剑客','符师','弓手','拳师'];
  const keys = ['J','K','L','I'];
  const unlocks = [1,1,5,10];
  // 伤害按每次命中计算，连射的每一发各算一次。
  const moves = [
    [
      ['斜月剑','横剑斩向前方','melee',122,1,.32,0,'#9af8db'],
      ['逐风破','突进一剑','dash',234,2.3,2.1,12,'#5af2b5'],
      ['回澜诀','环身水浪','nova',216,3.2,5,24,'#73ddff','freeze'],
      ['天河剑阵','前方落下剑阵','rain',530,5,11,38,'#ffe390','stun']
    ],[
      ['朱砂符','向前掷符','shot',508,1.08,.38,0,'#ffba71'],
      ['狐火咒','掷出狐火','shot',576,1.8,2.15,14,'#ff7244','burn'],
      ['镇魂印','周身结印','nova',236,3.1,5.2,23,'#c9a5ff','stun'],
      ['五雷法','前方降雷','rain',565,4.2,13,45,'#ffc971','burn']
    ],[
      ['逐雀矢','向前射箭','shot',590,.96,.34,0,'#cafa92'],
      ['双飞燕','飞矢连射','shot',645,1.25,2.1,14,'#75f8c5','pierce',2],
      ['霜翎破','寒箭连射','shot',670,1.23,4.8,22,'#72dfff','freeze',3],
      ['流星箭雨','前方落下箭雨','rain',640,5,11.5,39,'#ffdb77','stun']
    ],[
      ['探云手','出拳打向前方','melee',108,1,.28,0,'#ffe7a8'],
      ['金刚震','拳震四周','nova',168,2.2,2.3,14,'#ffbd5c','stun'],
      ['焰步冲','向前冲拳','dash',252,2.65,5,23,'#ff6744','burn'],
      ['伏虎撼山','虎啸震地','nova',360,5,12,40,'#fff281','heal']
    ]
  ];
  const effects = {none:'',stun:'眩晕 1 秒',burn:'追加 60% 灼伤',freeze:'冰冻 2 秒',heal:'回 15% 气血',pierce:'贯穿'};
  const paths = [
    [
      ['踏风剑侠','逐风破伤害提高 25%，省 3 内力','移速 +40   暴击 +5%',{speed:40,crit:.05}],
      ['定澜剑宗','回澜诀的冰冻改为回复 15% 气血','气血 +120   吸血 +3%',{hp:120,leech:.03}]
    ],[
      ['赤练天师','狐火咒改为双发，每发基础威力 135%','攻击 +12   暴击 +4%',{atk:12,crit:.04}],
      ['掌灯灵使','镇魂印半径扩大至 300，省 6 内力','防御 +6   吸血 +4%',{def:6,leech:.04}]
    ],[
      ['风弦游侠','双飞燕多射一箭，三箭皆可贯穿','移速 +36   攻击 +8',{speed:36,atk:8}],
      ['霜月猎手','霜翎破多射一箭，冰冻改为眩晕','气血 +80   暴击 +8%',{hp:80,crit:.08}]
    ],[
      ['破军武师','金刚震伤害提高 30%，范围扩大','攻击 +15   暴击 +4%',{atk:15,crit:.04}],
      ['铁衣罗汉','伏虎撼山范围扩大至 420，省 7 内力','气血 +160   吸血 +5%',{hp:160,leech:.05}]
    ]
  ];
  const init = s => { s.arts = { r:[0,0,0,0,0,0], bond:0, vow:0 }; };
  function read(s) {
    if (!s.arts) init(s);
    const a=s.arts;
    if(!Array.isArray(a.r)||a.r.length!==6||a.r.some(v=>!Number.isInteger(v)||v<0||v>10)||
       a.r.reduce((v,w)=>v+w,0)>s.level||!Number.isInteger(a.bond)||a.bond<0||a.bond>12||
       ![0,1,2].includes(a.vow)||(a.vow&&a.bond<3)) throw new Error('武学存档数据异常');
    return a;
  }
  const points = s => Math.max(0, s.level - read(s).r.reduce((x,y)=>x+y,0));
  const pct = n => Math.round(n*100)+'%';
  const round = n => Math.round(n*1000)/1000;
  function stats(s) {return totals(s,read(s))}
  function totals(s,a) {
    const x=a.r[4], y=a.r[5], path=paths[s.job][s.tier-1];
    const p=path ? path[3] : {};
    const out={
      atk:x*2+(p.atk||0),
      hp:y*24+(p.hp||0),
      crit:round(.005*x+(p.crit||0)+(a.vow===1 ? .03 : 0)),
      def:y+(p.def||0)+(a.vow===2?5:0),
      speed:p.speed||0,
      leech:round((p.leech||0)+(a.vow===2 ? .025 : 0)),
      pet:round(.22+.06*a.bond+(a.vow===1 ? .22 : 0)),
      title:path?path[0]:jobs[s.job]
    };
    if(window.Lineage)Lineage.stats(s,out);
    return out;
  }
  function info(s,i) {
    const [name,base,type,range,mult,cd,mp,color,effect='none',count=1] = moves[s.job][i];
    const o={name,desc:base,unlock:unlocks[i],mp,cd:i?0:cd,mult,type,range,count,color,effect};
    if (s.tier===1 && i===1) {
      switch(s.job) {
        case 0:o.mult*=1.25; o.mp-=3;break;
        case 1:o.mult=1.35;o.count=2;break;
        case 2:o.count=3;break;
        case 3:o.mult*=1.3;o.range=232;break;
      }
    }
    if (s.tier===2) {
      if (i===2 && s.job===0) o.effect='heal';
      if (i===2 && s.job===1) {o.range=300;o.mp-=6;}
      if (i===2 && s.job===2) {o.count=4;o.effect='stun';}
      if (i===3 && s.job===3) {o.range=420;o.mp-=7;}
    }
    if(window.Lineage)Lineage.modify(s,o,i);
    o.mult=round(o.mult);
    if(o.effect!=='none') o.desc+=' · '+effects[o.effect];
    return o;
  }

  // 以 64×64 坐标勾绘图标，一次着色后由战斗栏和武学页共用。
  // Draw at the final display scale. A restored GPU context may discard detached canvas bitmaps.
  function drawEmblem(c,job,i){
    const col=job<4 ? moves[job][i][7] : ['#ffd371','#7ce3dd','#ff9850','#bcfcfb'][i];
    const tint=job<4 ? ['#16867e','#a23748','#47875c','#b6641e'][job] : '#3c6874';
    const light='#fffcea', gold='#ffdf82', dark='#352338';
    const P=(d,fill,stroke,w=1.2)=>{
      const b=new Path2D(d);
      if(fill){c.fillStyle=fill;c.fill(b);}
      if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke(b);}
    };
    const ring=(x,y,r,f,s,w=1)=>{
      c.beginPath();c.arc(x,y,r,0,Math.PI*2);
      if(f){c.fillStyle=f;c.fill();}
      if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke();}
    };
    const box=(x,y,w,h,r,f,s,l=1)=>{
      c.beginPath();c.roundRect(x,y,w,h,r);
      if(f){c.fillStyle=f;c.fill();}
      if(s){c.strokeStyle=s;c.lineWidth=l;c.stroke();}
    };
    const at=(x,y,a,s,fn)=>{
      c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);fn();c.restore();
    };
    const star=(x,y,r)=>at(x,y,0,r/6,()=>P('M0 -7L1.5 -1.5L6 0L1 1.5L0 7L-1.5 1L-6 0L-1 -1Z',light));
    const metal=c.createLinearGradient(0,0,8,62);
    [[0,'#ffebb4'],[.32,'#af7840'],[.6,'#664733'],[1,'#efbb67']].forEach(([k,z])=>metal.addColorStop(k,z));
    c.lineJoin=c.lineCap='round';
    box(1,1,62,62,10,metal,'#191c24',1.5);
    const grad=c.createRadialGradient(30,28,1,34,37,35);
    grad.addColorStop(0,col);grad.addColorStop(.45,tint);grad.addColorStop(1,'#101a2a');
    box(3.6,3.6,56.8,56.8,7.6,grad,'#39262b',1.6);
    c.save();c.clip();
    for(let n=0;n<13;n++){
      at(31,32,n*.483,.84+(.14*(n%3)),()=>P('M0 8L-2 35L2 34Z',col+'42'));
    }
    ring(32,32,23,null,col+'62',1);
    ring(32,32,19,null,col+'45',.7);
    function sword(){
      P('M0 -30 L4 -21 L3 10 L7 13 L3 15 L2 23 L0 27 L-2 23 L-3 15 L-7 13 L-3 10 L-4 -21Z',light,dark,1.6);
      P('M0 -29 L3.6 -20 L2.4 10 L0 11Z','#81d8d7');
      P('M-10 15 L-8 10 L0 8 L8 10 L10 15 L0 12Z',gold,dark);
      P('M-2 14H2V24H-2Z','#994242',dark);
      P('M-2 17 L2 15 M-2 21L2 19',null,gold);
      ring(0,24,2.3,gold,dark);ring(0,11,2.5,'#5cd7c8',dark);
    }
    function arrow(){
      P('M-2 14L-6 18V27L0 23L6 27V18L2 14Z',col,dark);
      P('M0 22V-17',null,dark,4.4);P('M0 22V-17',null,light,2.2);
      P('M0 -30 L7 -11 L0 -15 L-7 -11Z',light,dark,1.5);
      P('M0 -28L5 -13L0 -16Z',col);
    }
    function fire(){
      P('M-6 23 Q-28 14 -15 -10 Q-14 -2 -10 -2 C-11 -16 6 -19 1 -29 C15 -22 6 -14 14 -8 Q18 -9 17 -15 Q28 15 7 22 Z','#f8542f','#ffcf62',1.4);
      P('M-5 22 Q-21 14 -11 -2 L-7 8 Q-6 -8 6 -15 Q2 -5 9 1 L14 -3 Q18 14 5 22Z','#ffbd40');
      P('M-2 22 Q-11 15 2 1 Q1 8 7 11 Q10 18 3 22Z',light);
    }
    function fist(){
      P('M-16 -4 L-14 -14 L9 -12 L16 -4 L13 12 L9 17 L10 23 L-10 23 L-9 15 L-17 7Z','#dda068',dark,2);
      for(let n=0;n<4;n++){
        const x=-17+n*8.4,y=[-15,-20,-19,-15][n];
        box(x,y,9,18,3.3,'#ffcf8e',dark,1.7);
        P('M'+(x+2)+' '+(y+5)+'q0 -4 4 -3',null,light,1.5);
      }
      P('M-15 -4 Q-12 -9 -5 -6 L7 -4 Q10 1 4 4 L-4 4 L-7 11 L-13 11 L-17 5Z','#ffca7c',dark,1.7);
      P('M-14 -4 L-5 -4 L-4 1 L-13 1Z','#ffefb9');
      P('M-12 12 L12 10 L13 21 L-12 24Z','#c64426',dark,1.6);
      P('M-10 15L10 14M0 14L4 18L0 21L-4 18Z',gold,gold,1.2);
    }
    function whirl(){
      for(let n=0;n<3;n++) at(32,32,n*Math.PI*2/3,1,()=>{
        P('M-24 -10 Q-10 -32 17 -17 Q1 -20 -4 -5 Q-3 -18 -24 -10',col,light,1.3);
        P('M-17 -8 Q-12 -11 -9 -10 L-20 -6Z',light);
      });
    }
    function flash(){
      P('M0 -24 L5 -6 L20 -13 L8 0 L20 13 L4 6 L0 24 L-4 6 L-20 13 L-8 0 L-20 -13 L-5 -6Z',col,light,1.2);
      P('M0 -13 L4 -1 L0 12 L-4 -1Z',light);
    }
    function spark(){
      P('M2 -27L-13 3 L-3 1 L-7 26 L13 -7 L4 -5 L13 -27Z',light,dark,1.6);
      P('M9 -25 L-2 -2L7 -4L-6 22 L12 -6 L3 -5L12 -26Z',gold);
    }
    switch(job*4+i){
      case 0:
        P('M3 35Q29 44 55 8 Q43 38 3 35','#9bfce4',light);
        at(32,32,.8,1,sword);break;
      case 1:
        for(let n=0;n<3;n++)at(29+n*5,29+n*5,0,1,()=>P('M-29 16Q4 3 14 -26Q14 -2 -29 16',n===1?light:col,light,1));
        at(26,33,.8,.71,sword);break;
      case 2:
        whirl();
        P('M32 17 C29 26 21 30 22 37 A10 10 0 0 0 42 37 C43 30 35 25 32 17Z','#48bdf5',light,2);
        P('M26 37 Q26 41 31 42',null,light,2.5);break;
      case 3:
        P('M10 55L21 46L18 38L33 49L45 39L43 49L57 52L41 54L25 58Z',light);
        at(15,29,Math.PI-.4,.63,sword);at(49,28,Math.PI+.4,.63,sword);at(32,32,Math.PI,.9,sword);break;
      case 4:
        at(32,32,.42,1,()=>{
          P('M-13 -22 L11 -23 Q7 -7 14 20 L-10 23 Q-16 -8 -13 -22Z','#ffe092',dark,2);
          P('M-10 -19 L8 -20 M-8 19 L11 17 M-3 -17 L-2 -13 M-8 -13 L5 -14 M-6 -9 L-2 -12 L3 -9 M-8 -5 L5 -6 L-7 8 L7 3 L3 14 L-1 10 L-3 0',null,'#ba3224',2.2);
          ring(0,0,9,null,'#b74333',1);
        });break;
      case 5:at(33,34,0,1,fire);break;
      case 6:
        for(let n=0;n<8;n++)at(32,32,n*Math.PI/4,1,()=>P(n%2?'M-7 -23H-2M2 -23H7M-6 -19H6':'M-7 -23H7M-6 -19H-2M2 -19H6',null,light,1.8));
        ring(32,32,15,'#4d2063',col,2);
        at(32,32,0,.6,flash);break;
      case 7:
        at(16,34,.1,.57,spark);at(49,32,.1,.57,spark);at(31,32,.12,1,spark);break;
      case 8:
        at(32,32,.75,1,()=>{
          P('M-27 -4 L0 21 L27 -4',null,light,1.25);
          P('M-27 -4 Q-18 0 -12 -8 Q0 -17 12 -8 Q18 0 27 -4',null,dark,5.8);
          P('M-27 -4 Q-18 0 -12 -8 Q0 -17 12 -8 Q18 0 27 -4',null,gold,3);
          arrow();
        });break;
      case 9:at(25,25,.78,.91,arrow);at(38,38,.78,.91,arrow);break;
      case 10:
        for(let n=0;n<6;n++)at(32,32,n*Math.PI/3+.23,1,()=>P('M0 0V-23M-5 -21L0 -15L5 -21M-4 -12L0 -9L4 -12',null,'#ccf7ff',2));
        at(32,32,.8,1,arrow);break;
      case 11:
        for(let n=0;n<3;n++)at(17+14*n,[27,35,29][n],3.53,n===1 ? .98 : .75,arrow);
        star(21,49,5);break;
      case 12:at(32,32,.38,1.1,fist);break;
      case 13:
        whirl();at(32,32,0,.72,fist);break;
      case 14:
        at(30,34,-2.4,1.08,fire);at(37,26,.8,.84,fist);break;
      case 15:
        for(let n of [-1,1])at(32,33,0,1,()=>{
          c.scale(n,1);
          P('M0 -18 L8 -16 Q24 -29 20 -6 L24 2 L19 1 L23 9 L13 11 L9 17 L0 22Z',gold,dark,1.6);
          P('M0 -15 L8 -13 L0 -11 L0 -8 L6 -6 L0 -4 L0 1 L-1 -15Z M17 -18 L11 -13 L17 -8Z M3 1 L19 -6 L14 3 L6 5Z M13 7L20 5L14 10Z',dark);
          P('M7 2L14 -1L11 2ZM0 9L9 7L7 16L4 12L0 15Z',light);
        });
        P('M26 40H38L32 46Z',dark);break;
      case 16:at(32,32,.22,1,flash);ring(32,32,5,gold,light,1.5);break;
      case 17:
        P('M32 9L53 17Q50 48 32 55Q14 48 11 17Z','#13596b',gold,2.5);
        P('M32 13L49 20Q46 42 32 50Z',col);
        P('M32 19L39 31L32 42L25 31Z',gold,light);break;
      case 18:at(33,34,0,.94,fire);break;
      case 19:
        P('M32 55Q3 30 12 20Q21 9 32 23Q43 9 52 20Q61 30 32 55Z','#239ba9',light,2);
        P('M32 23V43M22 33H42',null,light,5);break;
    }
    star(13,14,4);star(50,49,4);star(12,42,2);star(52,22,2);
    c.restore();
    P('M6 15Q6 6 15 6M58 49Q58 58 49 58',null,'#ffefb9',1.4);
  }
  function icon(c,x,y,size,job,i){
    c.save();
    c.translate(x-size*.5,y-size*.5);c.scale(size/64,size/64);
    drawEmblem(c,job,i);c.restore()
  }

  const gold='#ffda85',ivory='#fff1d4',jade='#7de8ca',muted='#b3cdc9',edge='#45656a';
  function rule(c,x,y,w,color=edge){
    c.fillStyle=color;c.fillRect(x,y,w,1);
  }
  function gauge(c,x,y,rank){
    for(let j=0;j<10;j++){
      c.fillStyle=j<rank ? '#db9a4c' : '#091f27';
      c.fillRect(x+10*j,y-5,8,10);
      c.fillStyle=j<rank ? '#ffe79b' : '#34535a';
      c.fillRect(x+10*j,y-4,8,6);
    }
  }
  const passives=[
    ['凝锋诀','每重提升 1.5% 伤害，普攻和转职招式均生效'],
    ['纳川诀','每重降低 2% 招式耗内，按最接近的整数结算'],
    ['开山式','每重扩大 1% 攻击距离，包含范围招式'],
    ['长明心法','每重延长 3% 增益招式的持续时间'],
    ['灵犀诀','每重增加 2 点攻击、0.5% 暴击率'],
    ['金钟功','每重增加 24 点气血、1 点防御']
  ];
  function applyBase(d,a){
    const r=d.arts.r;
    if(a.mult>0)a.mult*=1+r[0]*.015;
    if(a.mp>0)a.mp=Math.max(1,Math.round(a.mp*(1-r[1]*.02)));
    if(a.range>0)a.range=Math.round(a.range*(1+r[2]*.01));
    if(a.type==='buff')a.span=Math.round(10*a.span*(1+r[3]*.03))/10
  }
  // Preview with a copied rank array, including the live character's buffs, cap and rounding.
  const focused=new WeakMap();
  function passivePreview(s,i){
    const rank=read(s).r[i],next=Math.min(10,rank+1);
    const d={...s,arts:{...s.arts,r:s.arts.r.slice()}};
    d.arts.r[i]=next;
    if(i>=4){
      const before=st,after=window.stats(totals(s,d.arts));
      const chance=n=>Number((100*n).toFixed(2))+'%';
      return i===4?[
        ['攻击',before.atk,after.atk],['暴击率',chance(before.crit),chance(after.crit)],
        after.crit>=.96?'暴击率上限 96%，超出部分不生效':'已计入装备、心法与临时增益'
      ]:[
        ['气血上限',before.hp,after.hp],['防御',before.def,after.def],
        '增加上限后，当前气血不会自动回满'
      ]
    }
    const id=[0,1,4,21][i],old=Spell.list()[id],skill=Codex17.list(d)[id];
    if(id>3)Lineage.modify(d,skill);
    applyBase(d,skill);Mastery20.modify(d,skill);
    const unit=['伤害增幅','耗内减免','范围增幅','时长增幅'][i];
    const scale=n=>Number((n*[1.5,2,1,3][i]).toFixed(1))+'%';
    const metric=a=>[Number((a.mult*100).toFixed(2))+'%',a.mp+' 点',a.range+' 像素',a.span+' 秒'][i];
    return [[unit,scale(rank),scale(next)],[['普攻倍率','耗内','攻击范围','持续时间'][i],metric(old),metric(skill)],'示例 · '+old.name+'　含当前修习效果']
  }
  function training(c,s,ui){
    const {box,text,btn,toast}=ui;
    const a=read(s), spare=points(s);
    text('可用悟性  '+spare+' / '+s.level,437,156,19,gold,'left',true);
    text('每升一级得 1 点　·　每重消耗 1 点',629,157,15,muted);
    box(160,188,590,438,'#12333b',edge,9);
    let focus=focused.get(s)??4;
    if(ui.mx>=160&&ui.mx<750&&ui.my>=188&&ui.my<626)focus=Math.floor((ui.my-188)/73);
    for(let i=0;i<6;i++){
      const y=188+i*73,rank=a.r[i],max=rank===10,chosen=focus===i;
      if(i)rule(c,175,y,560);
      if(chosen)box(163,y+2,584,69,'#245454','#90bca4',6);
      else if(i%2){c.fillStyle='#9acad009';c.fillRect(162,y+1,586,69);}
      ui.hit(163,y+2,480,69,()=>focused.set(s,i));
      icon(c,199,y+36,51,i<4?s.job:4,i<4?i:i-4);
      text(passives[i][0],236,y+23,18,chosen?gold:ivory,'left',true);
      text(['威力','节气','范围','增益','攻击 · 暴击','生存'][i],354,y+23,15,jade);
      gauge(c,472,y+23,rank);
      text(rank+' / 10',635,y+23,15,rank?gold:muted,'right');
      text(passives[i][1],236,y+50,15,chosen?ivory:muted);
      btn(650,y+17,85,39,max?'圆满':'+ 1 重',()=>{
        if(a.r[i]>=10||points(s)<=0)return;
        focused.set(s,i);a.r[i]++;
        toast(passives[i][0]+'  ·  第 '+a.r[i]+' 重　剩余悟性 '+points(s),gold);
      },max||spare<=0?'off':chosen?'gold':'jade',16);
    }
    const rank=a.r[focus],full=rank===10,rows=passivePreview(s,focus);
    box(764,188,356,438,'#102f38',edge,9);
    icon(c,806,227,52,focus<4?s.job:4,focus<4?focus:focus-4);
    text(passives[focus][0],850,214,21,gold,'left',true);
    text(full?'十重圆满':spare?'消耗 1 点悟性':'悟性不足，升级可得',850,244,15,spare?jade:muted);
    rule(c,780,264,324);
    text('加点预览',782,288,17,ivory,'left',true);
    text('当前 '+rank+' 重',948,288,15,muted,'center');
    text(full?'已满重':'升至 '+(rank+1)+' 重',1057,288,15,jade,'center');
    for(let j=0;j<2;j++){
      const y=328+j*40,[label,was,now]=rows[j];
      box(779,y-17,327,34,'#0b222a',null,4);
      text(label,792,y,16,muted);text(was,947,y,17,ivory,'center',true);
      text('→',1000,y,17,muted,'center');text(now,1055,y,17,jade,'center',true)
    }
    text(rows[2],782,407,15,muted,'left',false,sans,0,322);
    rule(c,780,428,324);
    btn(779,442,156,38,'师门转职',()=>ui.open('lineage'),'normal',16);
    btn(945,442,160,38,'自由配招',()=>ui.open('folio'),'normal',16);
    text('六项被动对所有路线生效，每项上限十重。',780,500,15,muted);
    text('重修只退还悟性，保留门派和修为。',780,522,15,muted);
    const fee=30;
    btn(779,540,326,36,'重修被动  ·  '+fee+' 铜钱',()=>{
      if(spare===s.level)return;
      if(s.gold<fee){toast('铜钱不足');return;}
      confirmAction('花 30 铜钱返还全部悟性？门派、专精与武学修习保留。',()=>{
        if(s.gold<fee){closeMenu();return}
        s.gold-=fee;a.r.fill(0);ui.open('artsBase');
        toast('悟性已全部返还，可重新修习',gold);
      });
    },spare===s.level?'off':'normal',16);
    btn(779,582,326,33,'返回武学修习　C',()=>ui.open('arts'),'jade',16)
  }
  // 结契页单独绘制小狐的水月夜景。
  function moon(c,a,t){
    c.save();c.beginPath();c.roundRect(162,190,426,434,8);c.clip();
    const col=a.vow===1?'#fa9e54':a.vow===2?'#79ffea':'#bbdfd1';
    const sky=c.createRadialGradient(379,346,13,379,352,263);
    sky.addColorStop(0,col);sky.addColorStop(.47,a.vow===1?'#865749':'#24696d');sky.addColorStop(1,'#0b222e');
    c.fillStyle=sky;c.fillRect(160,188,430,438);
    function dot(x,y,r,fill,stroke=null,w=1,ry=r){
      c.beginPath();c.ellipse(x,y,r,ry,0,0,Math.PI*2);
      if(fill){c.fillStyle=fill;c.fill();}
      if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke();}
    }
    dot(375,358,115,null,'#ffdc947a');
    dot(375,358,109,null,'#ffdc942f',4);
    dot(375,358,91,'#fff8c1d9');
    dot(375,358,86,null,'#ffedbc',2);
    for(let m=0;m<3;m++){
      c.beginPath();c.moveTo(142,640);
      for(let x=145;x<=610;x+=4) {
        const y=404+39*m+35*Math.sin(x*.018+m)+8*Math.sin(x*.068-2*m)+5*Math.sin(x*.12)+2*Math.cos(x*.43)-.0011*(x-378)**2;
        c.lineTo(x,y);
      }
      c.lineTo(610,640);c.fillStyle=['#2859608c','#123c49b5','#0d2b37'][m];c.fill();
    }
    for(let n=0;n<12;n++){
      const angle=(n+.5)*Math.PI/12-Math.PI;
      const x=375+Math.cos(angle)*149, y=375+Math.sin(angle)*119;
      if(n<a.bond)dot(x,y,11,'#ffef8026');
      dot(x,y,5.5,n<a.bond?'#ffdd75':'#203e42',n<a.bond?'#fff5be':'#96b3a3',1.5);
    }
    for(let n=0;n<38;n++){
      const x=171+(n*193)%398+6*Math.sin(n+t*.57);
      const y=516-(n*173+t*(5+n%11))%270;
      c.globalAlpha=.56+.37*Math.sin(n*1.9+t*2);
      dot(x,y,1+n%3*.45,'#ffeb91');
    }
    c.globalAlpha=1;
    dot(375,477,162,'#08252e96','#74acc29c',1,25);
    dot(375,477,144,null,'#b8dfcd91',1.4,20);
    dot(375,477,132,null,'#b8dfcd52',1,16);
    dot(375,474,86,'#05091e62',null,0,11);
    if(window.drawFox)window.drawFox(c,393,467+3*Math.sin(t*2),1,t*.47,3.45);
    c.restore();
  }
  const bonds=['初遇','同行','知己','同心','不离'];
  const lines=[
    '“我是来找灯的，顺便看看有没有烧鸡。”',
    '“你管前头，我盯着后头。说好了！”',
    '“别怕，铃铛响一声，我就来啦。”',
    '“等灯都亮了，咱们去桥头放盏河灯吧。”',
    '“哪怕你头发白得跟我一样，我也认得。”'
  ];
  const vows=[
    ['燃灯','狐火威力 +22%','侠客暴击 +3%'],
    ['护心','侠客吸血 +2.5%','侠客防御 +5']
  ];
  function spirit(c,s,ui){
    const {box,text,btn,toast}=ui;
    const a=read(s), b=a.bond, max=b>=12, stage=Math.floor(b/3), power=stats(s).pet;
    const lv=1+b*4, cost=45+35*b, ore=1+Math.floor(b/3);
    text('锻石  '+s.ore,437,156,19,jade,'left',true);
    box(160,188,430,438,'#13373d','#a18855',9);
    moon(c,a,performance.now()/1000);
    text('白狐阿铃  ·  '+bonds[stage],375,220,22,ivory,'center',true);
    text(lines[stage],375,542,17,ivory,'center');
    text('灵契  '+b+' / 12',375,589,19,gold,'center',true);
    box(606,188,514,193,'#143841',edge,9);
    text('灵狐进阶',626,218,21,gold,'left',true);
    text(max?'灵契圆满':'每阶提升 6% 狐火威力',1098,219,15,muted,'right');
    rule(c,625,241,470);
    text('狐火威力',627,267,17,ivory);
    text(pct(power)+(max?'':'   →   '+pct(power+.06)),730,267,20,jade,'left',true);
    text('阿铃自动出手，狐火威力按你的攻击力计算。',627,297,16,muted);
    if(!max){
      text(cost+' 铜钱',627,343,17,s.gold<cost?'#ff987d':gold);
      text(ore+' 锻石',745,343,17,s.ore<ore?'#ff987d':jade);
    } else text('十二盏心灯，照一路归途。',627,343,17,gold);
    btn(906,321,192,43,max?'已圆满':s.level<lv?lv+' 级可进阶':'进阶',()=>{
      if(a.bond!==b||max||s.level<lv)return;
      if(s.gold<cost||s.ore<ore){toast('铜钱或锻石不足');return;}
      a.bond++;s.gold-=cost;s.ore-=ore;
      toast(a.bond===3?'灵契三阶  ·  可选灵狐心愿':'阿铃  ·  灵契 '+a.bond+' 阶',gold);
    },max||s.level<lv?'off':'gold',17);
    box(606,395,514,231,'#102e38',edge,9);
    text('灵狐心愿',626,425,21,gold,'left',true);
    text(b<3?'灵契三阶可选':'任选一种，随时可换',1098,426,15,muted,'right');
    for(let n=0;n<2;n++){
      const chosen=a.vow===n+1, x=620+n*249;
      box(x,451,236,161,chosen?'#18514d':'#163942',chosen?'#78d8b2':edge,7);
      icon(c,x+36,484,42,4,2+n);
      text(vows[n][0],x+69,484,20,chosen?jade:ivory,'left',true);
      text(vows[n][1],x+18,523,16,ivory);
      text(vows[n][2],x+18,548,16,muted);
      btn(x+14,566,208,36,chosen?'已结契':b<3?'尚未开启':'结契',()=>{
        if(a.bond<3||a.vow===n+1)return;
        a.vow=n+1;toast('灵狐心愿  ·  '+vows[n][0],jade);
      },chosen||b<3?'off':'jade',16);
    }
  }
  function panel(c,s,tab,ui) {
    const fox=tab==='fox';
    c.save();
    ui.frame(fox?'灵狐':'被动加点　F5',stats(s).title+'  ·  '+s.level+' 级');
    ui.btn(160,136,124,39,'武学修习',()=>ui.open('arts'),'normal',17);
    ui.btn(293,136,124,39,'灵狐结契',()=>{if(!fox)ui.open('fox');},fox?'gold':'normal',17);
    if(fox){
      ui.btn(430,136,161,39,'拾取与分解',()=>ui.open('haul'),'jade',17);
      ui.btn(604,136,230,39,'F5 被动加点 · 悟性 '+points(s),()=>ui.open('artsBase'),points(s)?'gold':'jade',17)
    }
    ui.text('铜钱  '+s.gold,1103,156,19,gold,'right',true);
    if(fox)spirit(c,s,ui);else training(c,s,ui);
    c.restore();
  }
  window.Arts={applyBase,passivePreview,init,stats,info,panel,icon,jobs,points,paths};
})();
