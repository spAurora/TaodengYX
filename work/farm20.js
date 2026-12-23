/* 灯阵连猎：场内状态只活到换场，角色只保存开关和已结算的战绩。 */
;(()=>{
 'use strict';
 const modes=['收灯','寻踪','围山','百鬼'], tint=['#96b0bd','#70edd0','#ffcf79','#ff8e87'];
 const span=[0,13,11,9],health=[1,.88,1.18,1.58],dmg=[1,.85,1,1.2],guarantee=[0,5,4,3];
 const signs=['焚足','冰轮','鬼索','照骨','裂土','赤煞'];
 const hues=['#ff945c','#85eaff','#ed91ff','#ffe698','#78e4cb','#ff6684'];
 const tips=['锁定脚下，横移避火','跳过地面的寒光','左右夹击，留在中央','远处落雷，贴近灯魁','双圈交叠，移到外侧','半血狂暴，跳出近圈'];
 const ranks=['微火','挑灯','燎原','万灯'],targets=[1,8,20,40];
 const lv=n=>n>=40?3:n>=20?2:n>=8?1:0;
 const field=o=>!!o&&(o.room===0||o.room===1||o.room===2||o.room===12||o.room===13);
 const blank=()=>({n:0,head:0,best:0,waves:0,seals:0,pity:[0,0,0]});
 const init=d=>d.farm20??={mode:0,records:Array.from({length:12},blank)};
 const num=(v,x=1e12)=>Number.isSafeInteger(v)&&v>=0&&v<=x;
 const earned=a=>(a.n>=30?1:0)|(a.best>=20?2:0)|(a.head>=5?4:0);
 function valid(d){
  const f=d?.farm20;
  return !!f&&num(f.mode,3)&&Array.isArray(f.records)&&f.records.length===12&&
    Array.from(f.records).every(a=>a&&num(a.n)&&num(a.head,a.n)&&num(a.best,a.n)&&num(a.waves,a.n)&&num(a.seals,7)&&!(a.seals&~earned(a))&&
     Array.isArray(a.pity)&&a.pity.length===3&&Array.from(a.pity).every((n,i)=>num(n,guarantee[i+1]-1)))
 }
 const views=new WeakMap();
 function view(d){
  if(!views.has(d))views.set(d,{stage:init(d).mode||1,zone:sc.zone,at:sc.zone,tab:0});
  const a=views.get(d);if(a.at!==sc.zone){a.at=sc.zone;a.zone=sc.zone}return a
 }
 function clear(scene){
  if(!scene.farm20)return;
  for(const m of scene.farm20.live){m.hp=0;m.attack=0}
  scene.mobs=scene.mobs.filter(m=>!m.farm20);
  scene.farm20=null
 }
 function set(n){
  if(!num(n,3))return;
  if(init(s).mode!==n){clear(sc);s.farm20.mode=n;save()}
  back();toast(n?modes[n]+' · 击倒一只野怪引来妖潮':'连猎已停，战绩保留',tint[n])
 }
 // A scene never owns more than one batch of hunt-only enemies.
 function kill(d,m,o){
  const f=d.farm20;
  if(!f?.mode||!field(o)||m.summon||m.boss||m.scored20)return;
  m.scored20=true;
  const a=f.records[o.zone],mde=f.mode;
  const run=o.farm20??={n:0,wave:0,left:0,limit:span[mde],ready:.85,live:[],active:3,mode:mde};
  const prev=earned(a);a.n++;run.n++;a.best=Math.max(run.n,a.best);
  run.left=run.limit=span[mde]+(run.live.some(v=>v.elite&&v.hp>0)?6:0);
  if(m.farm20){
   const gift=m.farm20;
   if(m.elite){
    a.head++;
    const count=++a.pity[mde-1];
    gift.grade=count>=guarantee[mde]?4:3;
    if(gift.grade===4)a.pity[mde-1]=0;
    const ore=mde+lv(run.n);d.ore+=ore;
    float(m.x,m.y-175,(gift.grade===4?'绝品保底 · ':'')+'锻石 +'+ore,'#ffd184',18)
   }else gift.grade=run.n%[0,8,6,5][mde]===0?2:-1;
   if(!run.live.some(v=>v.hp>0)){
    a.waves++;run.ready=1.05;
    const cash=(6+o.lv)*mde*(lv(run.n)+1);
    d.gold+=cash;float(m.x,m.y-146,'平妖 +'+cash+' 文','#ffdf87',16)
   }
  }
  if(targets.includes(run.n)&&run.n>1){
    d.mp=Math.min(st.mp,d.mp+Math.min(40,run.n+6));if(run.n>=20)d.pots++;
    float(p.x,p.y-139,ranks[lv(run.n)]+' · 回气',mint,21)
  }
  if(earned(a)!==prev)toast('新猎印 · F4 查看并领取',gold)
 }
 function quality(m,q){return Math.max(q,m.farm20?.grade??-1)}
 function power(m){const k=m.farm20;return k?dmg[k.level]*(k.sign===5&&m.hp<m.max*.5?1.28:1):1}
 // Scene population uses addMob. Only enemies explicitly created below are modified.
 function spawn(m){return m}
 function raise(run){
  const tier=run.mode,card=s.farm20.records[sc.zone],wave=run.wave+1,head=wave%3===0;
  const count=tier+1+(wave%3===2?1:0),side=p.dir||1;
  let floor=p.y,lo=51,hi=sc.width-51;
  if(p.air)return;
  if(floor<G-1){
   const q=sc.platforms.find(a=>Math.abs(a.y-p.y)<1&&p.x>a.x-7&&p.x<a.x+a.w+7);
   if(!q||q.w<86)return;
   lo=q.x+14;hi=q.x+q.w-14
  }else floor=G;
  run.wave=wave;run.live=[];run.ready=-1;
  if(head)run.limit=run.left=span[tier]+6;
  for(let i=0;i<count;i++){
   const elite=head&&i===0;
   let dir=i%2?-side:side;
   if((dir===1?hi-p.x:p.x-lo)<95)dir=-dir;
   const at=clamp(p.x+dir*(181+Math.floor(i/2)*97),lo,hi);
   const x=hi-lo>=730?at:lo+(hi-lo)*(i+.5)/count;
   const mid=floor<G?(lo+hi)/2:x;
   const m=addMob(mid,floor,(sc.zone+i+wave)%3,elite,false,floor<G?hi-lo+40:0);
   m.x=x;m.aggro=true;m.dir=x>p.x?-1:1;m.cd=1.25+i*.1;
   const j=elite?(sc.zone+card.head)%6:-1;
   m.farm20={level:tier,sign:j,wait:.8,warn:null};
   m.hp=m.max=Math.ceil(m.max*health[tier]*(elite?1.22:1));
   m.name=elite?signs[j]+'灯魁 · '+BOOK[sc.zone].mobs[m.idx]:'巡影 · '+BOOK[sc.zone].mobs[m.idx];
   run.live.push(m);burst(x,floor-22,elite?hues[j]:tint[tier],9,105)
  }
  if(head)sound('warn',1)
 }
 // Each pattern is sampled once on windup. Moving later does not move the danger zone.
 function cast(m,k){
  const x=m.x,y=m.y,tx=p.x,ty=p.y,distance=Math.abs(x-tx);
  const rings=[
   [[tx,ty,77]],
   [[x,y,338,0,46]],
   [[tx-130,ty,91],[tx+130,ty,91]],
   [[x,y,490,108,131]],
   [[tx-59,ty,91],[tx+59,ty,91]],
   [[x,y,m.hp<m.max*.5?224:146,0,90]]
  ][k.sign];
  if(distance>550||Math.abs(y-ty)>210)return;
  k.warn={left:1.4-k.level*.14,dur:1.4-k.level*.14,rings}
 }
 function tick(dt){
  const q=sc.farm20;
  if(!q||menu||!field(sc))return;
  if(q.mode!==s.farm20?.mode||s.hp<=0){clear(sc);return}
  q.left-=dt;q.active=p.attack||p.run||p.dash?3.4:q.active-dt;
  if(q.left<=0){const n=q.n;clear(sc);if(n>=8)toast('连猎结束 · '+n+' 斩，击败野怪再开一轮');return}
  if(q.ready>=0){
   q.ready=Math.max(0,q.ready-dt);
   if(!q.ready&&q.active>0)raise(q);
   return
  }
  for(const m of q.live){
   if(!m.elite||m.hp<=0)continue;
   const k=m.farm20,w=k.warn;
   if(!w){if(m.stun<=0&&(k.wait-=dt)<=0)cast(m,k);continue}
   w.left-=dt;
   if(w.left<=0){
    for(const [x,y,r,hole=0,height=93] of w.rings){
     const dist=Math.abs(p.x-x);
     burst(x,y-24,hues[k.sign],12,225);
     if(dist<r&&dist>=hole&&Math.abs(y-p.y)<height)injure(windowPower(m)*1.08,p.x>x?1:-1)
    }
    k.warn=null;k.wait=2.7-k.level*.22
   }
  }
 }
 function windowPower(m){return (s.hard?1.4:1)*(15+2.75*m.lv)*1.3*power(m)}
 function draw(ctx){
  const q=sc.farm20;if(!q)return;
  ctx.save();
  for(const m of q.live){
   if(m.hp<=0||Math.abs(m.x-sc.cam-640)>1270)continue;
   const k=m.farm20,color=m.elite?hues[k.sign]:tint[k.level];
   const y=m.y-(m.elite?166:108);
   for(let j=0;j<(m.elite?k.level:1);j++)jewel(m.x+(j-(m.elite?k.level-1:0)/2)*17,y+Math.sin(live*3+j)*2,m.elite?7:4,color);
   if(!k.warn)continue;
   const pct=1-k.warn.left/k.warn.dur;
   for(const [x,ground,rad,gap=0,h=93] of k.warn.rings){
    for(const d of [-1,1]){
     const xx=d>0?x+gap:x-rad,w=rad-gap;
     ctx.globalAlpha=.38;
     rect(xx,ground-h,w,h,grad(xx,ground-h,ground,color+'04',color+'d9'));
     ctx.globalAlpha=1;line(xx,ground-3,xx+w,ground-3,'#480e1b',8);
     line(xx,ground-3,xx+w,ground-3,color,2);
     line(xx,ground-3,xx+w*pct,ground-3,'#ffeb9e',5)
    }
    center('！',x,ground-h-12,20,'#ff7849',true,4)
   }
  }
  ctx.restore()
 }
 function hud(){
  if(!s?.farm20?.mode||menu||!field(sc))return;
  const q=sc.farm20,a=s.farm20.records[sc.zone],i=s.farm20.mode;
  const color=tint[i],n=q?.n||0,x=964,y=258,w=280;
  box(x,y,w,q?126:63,'#091d2fed',color,8);
  hot(x,y,w,q?126:63,()=>openPanel('farm20'));
  txt('F4  '+modes[i],979,278,16,color,'left',true);
  txt(q?ranks[lv(n)]+'　'+n+' 斩':'击倒一只野怪开猎',1229,278,16,gold,'right',true);
  if(!q){txt('绝品保底还差 '+(guarantee[i]-a.pity[i-1])+' 只灯魁',979,304,15,cream);return}
  bar(979,300,195,10,q.left/q.limit,color,'#486078');txt(q.left.toFixed(1)+'s',1229,304,15,q.left<3?'#ff9986':cream,'right');
  const h=q.live.find(m=>m.elite&&m.hp>0),j=h?.farm20.sign;
  txt(q.ready>=0?(q.active<=0?'走动或出招续猎':p.air?'落地引出下一波':q.wave%3===2?'下一波 · 灯魁现身':'下一波正在聚集'):'第 '+q.wave+' 波　余 '+q.live.filter(m=>m.hp>0).length+' 只',979,334,16,cream);
  txt(h?signs[j]+' · '+tips[j]:'本档绝品保底还差 '+(guarantee[i]-a.pity[i-1])+' 魁',979,363,15,h?hues[j]:muted)
 }

 const titles=['花下除魅','竹夜清响','金畴安魂','泽国息雨','流萤照野','潮落海宁','大漠封妖','霜岭踏雪','赤窟猎火','白羽拂云','幽市平灯','钟楼送客'];
 const medals=['退妖 30 只','一轮达 20 斩','退灯魁 5 只'];
 const prizes=['铜钱 +180','锻石 +6','护封符 +1'];
 function collect(d,z,i){
  if(s!==d||menu!=='farm20')return;
  const a=init(d).records[z],bit=1<<i;
  if(!(earned(a)&bit)||a.seals&bit)return;
  a.seals|=bit;
  if(!i)d.gold+=180;else if(i===1)d.ore+=6;else Vessels.init(d).wards++;
  save();toast('猎印 · '+prizes[i],gold);if(enabled)window.Chime18?.win('quest')
 }
 function panel(){
  const d=s,f=init(d),u=view(d),z=u.zone,a=f.records[z],l=u.stage;
  frame('灯阵连猎','F4　·　街道、背街与隐境有效　·　'+(f.mode?'当前 '+modes[f.mode]:'已收灯'));
  for(let j=0;j<12;j++){
   const x=163+80*j,q=f.records[j];
   btn(x,136,75,36,BOOK[j].name,()=>u.zone=j,z===j?'gold':j===sc.zone?'jade':'normal',15);
   if(earned(q)&~q.seals)jewel(x+69,141,6,mint)
  }
  box(162,185,496,447,'#102837','#53777a',9);
  brush('择灯引妖',185,216,27,gold,'left');
  txt('先斩一只野怪，每三波一位灯魁',639,217,15,muted,'right');
  for(let i=1;i<=3;i++){
   const x=179+(i-1)*155,y=242,on=l===i;
   const hover=hot(x,y,149,164,()=>u.stage=i),col=tint[i];
   box(x,y,149,164,grad(0,y,y+164,on?'#674338':hover?'#305161':'#22374a',on?'#38252b':'#0b1d30'),on?gold:col,7);
   for(let j=0;j<i;j++)jewel(x+74+(j-(i-1)/2)*17,y+19,6,col);
   brush(modes[i],x+74,y+48,27,col);
   center(span[i]+' 秒  ·  '+(1+i)+'–'+(2+i)+' 只',x+74,y+81,15,cream);
   center(guarantee[i]+' 魁保底绝品',x+74,y+112,15,col,true);
   center('还差 '+(guarantee[i]-a.pity[i-1])+' 只',x+74,y+142,15,muted)
  }
  txt('妖潮气血 ×'+health[l]+'　伤害 ×'+dmg[l]+'　灯魁必掉玄品以上',183,431,16,tint[l]);
  txt('连斩 8 / 20 / 40 只回气，后两档再送药。',183,466,16,cream);
  txt('击倒野怪续时，整波清空才引出下一波。',183,494,16,cream);
  txt('换图、换档、收灯或超时清场，战绩与保底保留。',183,522,16,muted);
  btn(181,556,239,51,(l===f.mode?'继续':'开启')+' · '+modes[l],()=>set(l),'gold',18);
  btn(433,556,204,51,'收灯停猎',()=>set(0),f.mode?'normal':'off',18);
  box(670,185,448,447,'#122235','#9e875c',9);
  brush(titles[z],689,217,26,gold,'left');
  btn(922,199,170,38,u.tab?'返回战绩':'灯魁招式',()=>u.tab=1-u.tab,'jade',16);
  if(u.tab){
   const next=(z+a.head)%6;
   for(let j=0;j<6;j++){
    const y=265+j*51;
    box(687,y-18,411,42,j===next?'#4e382f':'#0d1929',j===next?gold:'#2d4555',5);
    jewel(706,y+3,6,hues[j]);txt(signs[j],723,y+4,17,hues[j],'left',true);
    txt(tips[j],788,y+4,16,cream);
    if(j===next)txt('下位',1083,y+4,15,gold,'right',true)
   }
   txt('灯魁登场多给 6 秒。地面警示线填满时出招。',690,590,16,muted);
   return
  }
  const stats=[a.n,a.best,a.waves,a.head];
  for(let j=0;j<4;j++){
   const x=689+j*104;
   box(x,255,97,80,'#0b1b2d','#385365',7);
   center(['退妖','最高连斩','清波','灯魁'][j],x+48,276,15,muted);
   txt(stats[j],x+48,308,23,j===1?gold:mint,'center',true,sans,0,90)
  }
  txt('下位灯魁　'+signs[(z+a.head)%6],690,363,17,cream,'left',true);
  txt(tips[(z+a.head)%6],1092,363,15,muted,'right');
  rule(690,391,402);txt('地方猎印',690,415,18,gold,'left',true);
  txt('每境各领一次',1092,415,15,muted,'right');
  for(let j=0;j<3;j++){
   const y=446+j*57,done=a.seals&(1<<j),ok=earned(a)&(1<<j);
   txt(medals[j],691,y+18,16,ok?mint:cream);txt(prizes[j],836,y+18,15,gold);
   btn(977,y,116,38,done?'已领取':ok?'领猎印':[a.n+'/30',a.best+'/20',a.head+'/5'][j],()=>collect(d,z,j),ok&&!done?'gold':'off',16)
  }
 }
 window.Farm20={init,valid,kill,tick,draw,hud,spawn,quality,power,panel}
})();
