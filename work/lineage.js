;(()=>{
 'use strict';
 // 一转从旧字段 tier 读取。旧角色第一次取得实战进度时再建档。
 const trails=[
  ['惊鸿剑仙',0,'追一道穿敌剑气','shot',510,1.55,'pierce'],
  ['掠影剑主',2,'前方落剑雨，震晕群妖','rain',430,2.25,'stun'],
  ['寒潭剑隐',1,'寒潮护身，周围冰冻','nova',310,2,'freeze'],
  ['归舟剑使',3,'回 5% 气血，再发水刃','shot',530,1.3,'none','hp'],
  ['丹火符君',0,'补一记灼烧火符','shot',580,1,'burn'],
  ['焚云天师',1,'前方落下焚云雷','rain',535,1.6,'burn'],
  ['引魂灯主',2,'定身印眩晕周围群妖','nova',295,2.2,'stun'],
  ['守夜灵官',3,'回 12 内力，符光贯穿','shot',535,1.45,'pierce','mp'],
  ['追日神射',0,'放出三枚追日箭','shot',720,.61,'none','fan'],
  ['穿杨羽客',2,'前方再落一阵穿杨雨','rain',625,2.35,'none'],
  ['白鹿箭侯',1,'齐发三枚霜箭冰冻','shot',660,.9,'freeze','fan'],
  ['猎月巡使',3,'轻功就绪，追加眩晕箭','shot',640,1.6,'stun','dash'],
  ['赤炎拳宗',0,'前方补一记灼烧拳','melee',176,1.08,'burn'],
  ['怒山武圣',1,'震晕周围群妖','nova',258,2.2,'stun'],
  ['金身禅师',2,'护体 0.65 秒，金钟退敌','nova',235,1.72,'none','shield'],
  ['镇岳尊者',3,'回 5% 气血，震地冰冻','nova',204,1.45,'freeze','hp']
 ];
 const trigger=['普攻连段的第三击','每施放三次绝招','普攻蓄两次再接绝招','绝招蓄两次再接普攻'];
 const colors=['#80ffda','#ffab6d','#8ad8ff','#ffcd78'];
 const tree=[
  [['开锋','攻击 +6，暴击 +2%'],['破石','普攻伤害 +15%'],['断金','绝招威力 +9%']],
  [['调息','气血 +72，防御 +4'],['养血','吸血 +1.6%'],['金身','杀精英或首领回 12% 血']],
  [['听风','移速 +20，狐火 +15%'],['省力','绝招少耗 2 内力'],['飞燕','普攻三连回 8 内力']]
 ];
 const num=(x,n)=>Number.isInteger(x)&&x>=0&&x<=n;
 const fresh=d=>({foes:d.tier?8:0,elite:d.tier?1:0,arts:d.tier?4:0,boss:0,drill:0,study:0,path:0,r:[0,0,0]});
 const read=d=>d.lineage||fresh(d);
 function init(d){
  const a=d.lineage??=fresh(d);
  // Some legacy callers assign tier directly after creating the character.
  if(d.tier&&!done(a)){a.foes=8;a.arts=4;a.elite=1}
  return a
 }
 const done=a=>a.foes===8&&a.arts===4&&a.elite===1;
 const done2=a=>a.boss===2&&a.drill===24;
 const index=(d,path)=>4*d.job+2*(d.tier-1)+path-1;
 const earned=(d,a)=>d.tier?1+(d.level>=20)+(d.level>=36)+(d.level>=48)+!!a.path+(a.study>=40)+(a.study>=120):0;
 const spent=a=>a.r[0]+a.r[1]+a.r[2];
 function valid(d){
  const a=d.lineage;
  if(a===undefined)return true;
  return !!a&&typeof a==='object'&&!Array.isArray(a)&&num(a.foes,8)&&num(a.elite,1)&&num(a.arts,4)&&
    num(a.boss,2)&&num(a.drill,24)&&num(a.study,120)&&num(a.path,2)&&
    (!a.path||!!d.tier&&d.level>=28&&done(a)&&done2(a))&&
    Array.isArray(a.r)&&a.r.length===3&&a.r.every(v=>num(v,a.path?3:2))&&spent(a)<=earned(d,a)
 }
 function reset(d){
  const a=init(d);
  a.path=0;a.r.fill(0);Spell.clearSchool(d)
 }
 function hint(d){
  const a=read(d);
  if(!d.tier)return d.level<12?'12 级起，实战考校自动记功':done(a)?'考校已过，任选一派入门':'斩妖 '+a.foes+'/8　绝招 '+a.arts+'/4　强敌 '+a.elite+'/1';
  if(!a.path&&(!done2(a)||d.level<28))return '28 级二转　首领 '+a.boss+'/2　绝招 '+a.drill+'/24';
  if(!a.path)return '考校已过，二转可选两门绝技';
  return '专精余点 '+(earned(d,a)-spent(a))+'　修行斩妖 '+a.study+'/120'
 }
 function change(d,a,fn){
  const ready=d.tier?done2(a):done(a),total=earned(d,a);
  fn();
  if(!ready&&(d.tier?done2(a):done(a))){
   toast(d.tier&&d.level<28?'师门考校已过 · 28 级可二转':'师门考校已过 · 按 C 选流派','#ffe596');
   save()
  }else if(total<earned(d,a)){toast('实战修行 · 专精 +1，按 C 修习','#94ffdb');save()}
 }
 function kill(d,m,scene){
  if(m.summon||d.level<12&&!d.tier)return;
  const a=init(d);
  change(d,a,()=>{
   if(!d.tier){a.foes=Math.min(a.foes+1,8);if(m.elite||m.boss)a.elite=1}
   else{
    if(m.boss)a.boss=Math.min(a.boss+1,2);
    a.study=Math.min(a.study+1,120);
    if(a.r[1]>=3&&(m.elite||m.boss)&&d.hp>0){
     d.hp=Math.min(st.hp,d.hp+.12*st.hp);float(p.x,p.y-100,'金身','#9effbf',18)
    }
   }
  })
 }
 function bonus(d,o){
  const a=d.lineage;
  if(!a||!d.tier)return;
  if(a.path)o.title=trails[index(d,a.path)][0];
  if(a.r[0]){o.atk+=6;o.crit+=.02}
  if(a.r[1]){o.hp+=72;o.def+=4}
  if(a.r[1]>=2)o.leech+=.016;
  if(a.r[2]){o.speed+=20;o.pet+=.15}
 }
 function modify(d,o,id=o.id){
  const a=d.lineage;
  if(!d.tier||!a)return o;
  if(a.r[0]>=2&&!id)o.mult*=1.15;
  if(a.r[0]>=3&&id)o.mult*=1.09;
  if(a.r[2]>=2&&id&&o.mp>0)o.mp=Math.max(1,o.mp-2);
  return o
 }
 function cast(d,id){
  if(d.level<12&&!d.tier||!sc||!p||!sc.mobs.some(m=>m.hp>0&&Math.hypot(m.x-p.x,m.y-p.y)<800))return;
  const a=init(d);
  if(id>0&&(!d.tier?a.arts<4:a.drill<24)){
   change(d,a,()=>{if(d.tier)a.drill++;else a.arts++})
  }
  if(!d.tier)return;
  if(!id&&p.combo===2&&a.r[2]===3)d.mp=Math.min(st.mp,d.mp+8);
  if(!a.path)return;
  const n=index(d,a.path),[name,mode,desc,type,range,mult,effect,extra]=trails[n];
  if(p.sect!==n){p.sect=n;p.focusCount=0}
  const before=p.focusCount;
  let ready=false;
  if(mode===0)ready=!id&&p.combo===2;
  if(mode===1&&id)ready=++p.focusCount>=3;
  if(mode>=2){
   if(mode===2?!id:!!id)p.focusCount=Math.min(2,p.focusCount+1);
   else ready=p.focusCount>=2
  }
  if(!ready){
   if(before<2&&p.focusCount===2)float(p.x,p.y-104,mode===3?'接普攻':'接绝招',colors[d.job],16);
   return
  }
  p.focusCount=0;
  if(extra==='mp')d.mp=Math.min(st.mp,d.mp+12);
  if(extra==='hp')d.hp=Math.min(st.hp,d.hp+st.hp*.05);
  if(extra==='shield')p.ifr=Math.max(p.ifr,.65);
  if(extra==='dash')p.dashCd=0;
  const color=colors[d.job];
  sc.fx.push({name,id:1,x:p.x,y:p.y,dir:p.dir,i:1,combo:0,job:d.job,type,range,effect,
   color,t:0,dur:type==='rain'?.72:type==='nova'?.52:.35,hit:false,count:extra==='fan'?3:1,damage:st.atk*mult,fromSect:true});
  float(p.x,p.y-104,name,color,16)
 }

 function notice(msg){
  stats();save();sound('level');toast(msg,'#ffe29b')
 }
 function choose(d,k){
  const a=init(d);
  if(!d.tier){
   if(d.level<12||!done(a))return;
   d.tier=k;notice('拜入师门 · '+Arts.paths[d.job][k-1][0])
  }else if(!a.path&&d.level>=28&&done2(a)){
   a.path=k;p.sect=-1;notice('二转 · '+trails[index(d,k)][0]+'　专精 +1')
  }
 }
 function drawTrials(d,a){
  const second=!!d.tier,active=!!a.path;
  const ready=second?d.level>=28&&done2(a):d.level>=12&&done(a);
  const lead=second?Arts.paths[d.job][d.tier-1][0]:Arts.jobs[d.job];
  box(158,187,363,443,'#102e3a','#977e51',8);
  txt(second?'二转  ·  '+lead:'一转  ·  '+lead,174,209,20,gold,'left',true);
  txt(active?'已出师':ready?'可转职':second?'28 级出师':'12 级起',503,210,16,mint,'right');
  txt(second?'首领 '+a.boss+' / 2      绝招 '+a.drill+' / 24':('斩妖 '+a.foes+'/8　绝招 '+a.arts+'/4　强敌 '+a.elite+'/1'),174,241,17,cream);
  txt(second?'一转后累计，重挑战胜同一首领也算。':'强敌为精英或首领，12 级起累计。',174,267,15,muted);
  for(let k=1;k<=2;k++){
   const y=291+(k-1)*144,on=active&&a.path===k;
   const [title,how,what]=second?trails[index(d,k)]:Arts.paths[d.job][k-1];
   box(170,y,338,133,on?'#1b514f':'#173c49',on?'#87e7b7':'#507476',6);
   Arts.icon(c,200,y+30,43,d.job,second?3-k:k);
   txt(title,232,y+30,20,on?mint:cream,'left',true);
   btn(393,y+13,102,35,on?'已修得':active?'同门':second?'二转':'拜师',()=>choose(d,k),active||!ready?'off':'gold',16);
   txt(second?trigger[how]:how,184,y+66,15,muted);
   txt(what,184,y+91,16,mint);
   if(second){
    const v=trails[index(d,k)];
    txt('追加 '+Math.round(v[5]*100)+'%'+(v[7]==='fan'?' × 3':'')+'    ·    '+['三连','连招','蓄势','回身'][how],184,y+115,14,gold)
   }else txt('二转可选 '+trails[4*d.job+2*(k-1)][0]+' / '+trails[4*d.job+2*(k-1)+1][0],184,y+115,14,gold);
  }
  txt('附近有敌人时出招才计数，召唤物不计斩妖。',171,602,15,muted)
 }
 function panel(){
  const a=read(s),total=earned(s,a),left=total-spent(a),fee=30+2*s.level;
  frame('师门谱',Arts.stats(s).title+'   ·   '+s.level+' 级   ·   '+s.gold+' 铜钱');
  btn(158,136,123,38,'返回武学',()=>openPanel('arts'),'normal',17);
  btn(291,136,123,38,'招式配置',()=>openPanel('folio'),'jade',17);
  txt(['师训　出鞘先看身后，影子不跟就收剑。','师训　夜半写符别舔笔，笔会舔回来。','师训　莫射水中月，水里那位也有弓。','师训　打完数手指，多了就送回去。'][s.job],438,157,16,gold);
  btn(932,136,188,38,'重选流派 · '+fee+' 钱',()=>{
   if(s.gold<fee){toast('铜钱不足');return}
   confirmAction('花 '+fee+' 铜钱重选流派？返还专精并保留考校。',()=>{
    s.gold-=fee;reset(s);s.tier=0;p.sect=-1;openPanel('lineage');toast('考校进度保留，可重新拜师')
   })
  },s.tier?'normal':'off',16);
  drawTrials(s,a);
  box(533,187,588,443,'#102b38','#59797e',8);
  txt('专精修习',550,211,20,gold,'left',true);
  txt('余点 '+left+' / '+total,681,211,18,mint,'left',true);
  txt('一转后斩妖 '+a.study+' / 120',1103,211,16,cream,'right');
  txt('两次转职、20 / 36 / 48 级、斩妖 40 / 120 各得 1 点。',550,241,16,muted);
  const tints=['#ffa67c','#94f0bd','#8ad6ff'];
  for(let i=0;i<3;i++){
   const x=547+189*i,col=tints[i],rank=a.r[i];
   center(['锋刃','守心','灵动'][i],x+90,272,18,col,true);
   for(let j=0;j<3;j++){
    const y=292+88*j,learned=rank>j,gate=j===2&&!a.path;
    const possible=s.tier&&!gate&&rank===j,can=possible&&left>0;
    if(j){line(x+90,y-13,x+90,y,learned?col:'#5d727d',3);jewel(x+90,y-7,4,learned?col:muted)}
    const hover=can&&hot(x,y,180,75,()=>{
     const now=init(s);
     if(now.r[i]!==j||earned(s,now)<=spent(now)||j===2&&!now.path)return;
     now.r[i]++;notice(['锋刃','守心','灵动'][i]+' · '+tree[i][j][0]+'　'+tree[i][j][1])
    });
    box(x,y,180,75,hover?'#2a5561':learned?'#1b4b50':can?'#223e4f':'#122431',learned||hover?col:can?'#cbab65':'#405761',7);
    if(!learned&&!can)c.globalAlpha=.65;
    Arts.icon(c,x+24,y+23,30,4,[0,3,1][i]);
    txt(tree[i][j][0],x+47,y+23,18,learned?col:cream,'left',true);
    txt(learned?'已修':!s.tier?'先拜师':gate?'需二转':!possible?'前置':can?'＋ 修习':'缺点数',x+170,y+23,14,learned?col:can?gold:muted,'right',true);
    center(tree[i][j][1],x+90,y+54,15,cream);c.globalAlpha=1
   }
  }
  txt('每列从上到下修习，末层需要二转。',549,574,16,muted);
  txt('可跨列分配，最多点亮七格。',549,601,16,muted);
  btn(874,566,230,42,'重置专精 · 30 钱',()=>{
   if(s.gold<30){toast('铜钱不足');return}
   confirmAction('花 30 铜钱返还全部专精点？',()=>{
    s.gold-=30;init(s).r.fill(0);openPanel('lineage');toast('专精已返还，门派保留')
   })
  },spent(a)?'normal':'off',16)
 }
 window.Lineage={valid,stats:bonus,modify,kill,cast,reset,hint,panel};
})();
