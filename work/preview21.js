'use strict';
// A read-only animation timeline. No actor, projectile, hit, buff or sound is registered in the active scene.
const Preview21=(()=>{
 let v=null;
 const shapes={melee:'近身',shot:'飞射',dash:'突进',rain:'落雨',fan:'扇面',line:'直线',wave:'波动',lunge:'穿行',nova:'环身',sky:'天降',trap:'结界',vortex:'牵引',arc:'连锁',frost:'冰封',buff:'心法'};
 const nick={burn:'灼烧',stun:'眩晕',freeze:'冰冻',drain:'吸血',slow:'迟缓',bind:'束缚',shatter:'破甲',pierce:'贯穿',heal:'回血'};
 const fmt=n=>Number(n.toFixed(2))+' 秒';
 const school=k=>School.list({job:s.job,tier:1+(k>>1),lineage:{path:1+(k%2)}});
 function open(id){
  if(!s||!Number.isInteger(id)||id<0||id>29)return;
  const route=s.tier?2*(s.tier-1)+(s.lineage?.path===2?1:0):0;
  v={from:menu==='folio'?'folio':'arts',rate:1,paused:false,loop:true,route,schools:[0,1,2,3].map(school)};
  select(id);if(menu!=='preview21')openPanel('preview21')
 }
 function close(){const dest=v?.from||'arts';v=null;openPanel(dest)}
 function restart(){v.last=t;v.age=0;v.paused=false}
 function select(id){
  const k=v.route,sec=2*s.job+(k>>1),branch=sec*2+k%2;
  const own=id<25||id<27&&Scroll18.sect(s)===sec||id>=27&&Scroll18.branch(s)===branch;
  const a={...(own?Spell.list()[id]:v.schools[k][id-25])};
  if(!own)a.cd=Spell.duration(a);
  const type=a.type,r=a.range,buff=type==='buff',tech=id>3,shot=type==='shot',circle=type==='nova'||type==='frost';
  const anim=tech?(buff?.32:clamp(a.span*.65,.30,.54)):id?.36:Math.min(.31,a.cd);
  const dur=tech?(buff?.7:a.span):type==='rain'?.85:type==='nova'?.64:type==='dash'?.24:anim;
  const rush=type==='lunge'?.157:type==='dash'?.195:0;
  const e={...a,sect:sec,branch,x:0,y:0,cx:r*.6,cy:0,radius:r*.46,t:0,dir:1,job:s.job,i:id,combo:0,dur,targets:[]};
  // Keep effect dimensions in game coordinates. Scale only the theatre camera.
  const width=2*Math.max(230,circle?r+68:buff?220:r*.5+130);
  const scale=Math.min(1.39,810/width,type==='rain'||type==='sky'?.93:1.39);
  const centerAt=circle||buff?0:r*.5;
  const mobs=[],bolts=[];
  const positions=buff?[]:circle?(r<300?[-.73,.73]:[-.76,-.34,.34,.76]):
   shot&&a.effect!=='pierce'?[.76]:type==='arc'?[.31,.6,.92]:r<190?[.8]:r<345?[.45,.87]:[.29,.58,.87];
  for(const [j,dx] of positions.entries()){
   const m={x:dx*r,y:0,home:dx*r,dir:-Math.sign(dx),phase:j*.91,kind:[0,1,3,5][j],zone:0,attack:0,hp:10,max:10,beats:[]};
   mobs.push(m);
   if(type!=='arc')e.targets.push({x:m.x,y:0,m})
  }
  if(shot){
   const angle=Math.atan2(10,mobs[0].x+1);
   for(let j=0;j<a.count;j++){
    const th=angle+(j-(a.count-1)/2)*.089,vx=Math.cos(th)*900,vy=Math.sin(th)*900;
    const b={job:s.job,i:id,vx,vy,color:a.color,r:id?13:8,life:r/900,contacts:[]};
    for(const m of mobs){
     const at=(m.x-22-22)/vx;
     if(Math.abs(-10+vy*at)>35+b.r)continue;
     b.contacts.push({at,fx:FX.contact({...b,x:22+vx*at,y:-44+vy*at},m)});
     m.beats.push(.26*dur+at);
     if(a.effect!=='pierce'){b.life=at;break}
    }
    bolts.push(b)
   }
  }else if(type==='arc'){
   for(let j=0;j<a.count;j++){
    const m=mobs[j%mobs.length];e.targets.push({m,x:m.x,y:m.y});
    m.beats.push((.18+.47*j/Math.max(1,a.count-1))*dur)
   }
  }else for(const m of mobs){
   if(!tech)m.beats.push((type==='rain'?.43:type==='dash'?.16:.26)*dur);
   else for(let j=0;j<a.count;j++){
    const at=type==='frost'?.18+.47*Math.abs(m.x)/r+j*.23/a.count:.18+.47*j/Math.max(1,a.count-1);
    m.beats.push(at*dur)
   }
  }
  const intro=.28,total=intro+Math.max(dur,shot?.26*dur+r/900:0)+ (buff?1.6:a.effect==='freeze'?1.14:.88);
  Object.assign(v,{id,a,own,tech,e,anim,dur,scale,centerAt,rush,mobs,bolts,intro,total});
  restart()
 }
 function advance(){
  if(!v.paused){
   v.age+=Math.max(0,t-v.last)*v.rate;
   if(v.age>=v.total){if(v.loop)v.age%=v.total;else{v.age=v.total;v.paused=true}}
  }
  v.last=t
 }
 function targets(age){
  const {a,mobs,e}=v;
  for(const [j,m] of mobs.entries()){
   const past=m.beats.filter(b=>b<=age);
   const elapsed=age-(past.at(-1)??-99);
   m.x=a.type==='vortex'?e.cx+(m.home-e.cx)*Math.pow(.53,past.length):m.home;
   m.hurtTm=Math.max(0,.105-elapsed);m.hurt=m.hurtTm>0;
   m.chill=a.effect==='freeze'&&elapsed<2?2-elapsed:0;
   const lift=elapsed<.2?Math.sin(Math.PI*elapsed/.2)*5:0;
   shadow(m.x,0,29);drawMob(c,m.x,-lift,m,m.chill?0:v.age,1);
   if(m.chill)Impact.frozen(m);
   if(elapsed<.36){
    c.save();c.globalAlpha=1-elapsed/.36;
    for(let i=0;i<7;i++){
     const theta=i*.898+j;
     jewel(m.x+Math.cos(theta)*(13+149*elapsed),-38+Math.sin(theta)*(12+112*elapsed),3.8,a.color)
    }
    c.restore()
   }
   if(nick[a.effect]&&elapsed<.74)center(nick[a.effect],m.x,-109-lift,15,a.color,true,4)
  }
  if(a.type==='vortex')e.targets.forEach(o=>o.x=o.m.x)
 }
 function scene(){
  const {a,e,age,dur,anim,scale,centerAt,rush,tech,id,bolts}=v;
  const z=age-v.intro,progress=clamp(z/dur,0,1);
  const h={job:s.job,tier:s.tier,style:s.style,items20:s.gear.slots,ranks:s.gear.slots.map(i=>i.rank),look:s.look,
   x:rush?clamp(z/rush,0,1)*(a.type==='dash'?a.range:Math.min(246,a.range*.69)):0,y:0,dir:1,combo:0,dash:!!rush&&z>0&&z<rush,
   attack:z>0&&z<anim?z/anim:0,skill:!tech?id:a.type==='lunge'?1:a.type==='buff'?3:2};
  c.save();c.beginPath();c.rect(74,124,824,371);c.clip();
  panorama(sc.zone,74,124,824,371,.54,true);
  rect(74,124,824,371,grad(0,124,495,'#08173381','#081723a9'));
  rect(74,432,824,63,grad(0,432,495,'#233741','#0a1826'));
  rect(74,427,824,5,'#938062');line(74,427,898,427,'#ffe7ad');
  for(let j=0;j<17;j++)jewel(87+50*j,446,3,'#8f8365');
  c.save();c.translate(486-centerAt*scale,428);c.scale(scale,scale);
  targets(z);shadow(h.x,0,32);
  if(a.type==='buff'&&z>.15)Flourish.aura(c,h,age,[a]);
  drawHero(c,h.x,h.y,h,age,1.09);
  e.t=progress;
  if(progress>0&&progress<1){if(tech)Spell.draw(e);else FX.cast(c,e)}
  for(const b of bolts){
   const u=z-dur*.26;
   if(u>=0&&u<b.life)FX.bolt(c,{...b,x:22+b.vx*u,y:-44+b.vy*u},age);
   for(const {at,fx} of b.contacts)if(u>=at&&u<at+fx.dur){fx.t=(u-at)/fx.dur;FX.cast(c,fx)}
  }
  c.restore();
  rect(74,124,824,45,grad(0,124,169,'#03121ab0','#03121a00'));
  txt(a.type==='buff'?'心法　·　缩时展示':shapes[a.type]+'　·　'+v.mobs.length+' 个靶妖',95,147,16,cream,'left',true,sans,2);
  txt(v.paused?'已暂停':z<0?'起手':z<dur?'施展':'收势',876,147,16,mint,'right',true,sans,2);
  txt('进度',95,471,14,muted);
  const k=v.age/v.total;bar(140,465,572,12,k,'#fce3a0','#cc7b2d');
  jewel(144+564*k,471,7,gold);
  txt(v.age.toFixed(2)+' / '+v.total.toFixed(2)+' 秒',878,471,16,cream,'right');
  hot(140,453,572,35,()=>{v.age=clamp((mouse.x-144)/564,0,1)*v.total;v.paused=true});
  c.restore()
 }
 function panel(){
  if(!v)return;
  advance();
  const {a,id,own}=v,ready=own&&Spell.ready(id);
  plate(44,43,1192,616);
  brush('观 武 台',79,85,33,gold,'left');
  txt('只演示招式动作与特效，暂停实战，不消耗内力。',268,87,16,muted);
  btn(1015,65,188,40,v.from==='arts'?'返回武学　Esc':'返回配招　Esc',close,'normal',16);
  box(71,121,830,377,'#112a3a','#b69a61',6);scene();
  box(918,121,285,452,grad(918,121,573,'#244359','#0e2231'),'#607b7b',8);
  Folio.paint(c,967,168,62,a,id);
  txt(a.name,1012,154,23,a.color,'left',true,sans,0,176);
  txt(a.school||jobs[s.job],1012,183,16,cream);
  txt(own?(ready?'已解锁':'尚未解锁'):'外派演示',936,222,15,ready?mint:gold,'left',true);
  txt('所需等级  '+a.unlock,1183,222,15,muted,'right');
  rule(937,244,246,'#66807c');
  const metrics=[['消耗',a.mp?a.mp+' 内力':'回气 4'],[id?'冷却':'间隔',a.cd?fmt(a.cd):'无独立冷却'],
    ['范围',a.type==='buff'?'自身':a.range+''],[a.type==='buff'?'持续':'段数',a.type==='buff'?fmt(a.span):a.count+' 段']];
  metrics.forEach(([title,n],j)=>{
    const y=272+j*33;
    txt(title,938,y,16,muted);txt(n,1182,y,17,cream,'right',true)
  });
  rule(937,398,246,'#66807c');
  const desc=a.desc||'',lines=desc.length>15?[desc.slice(0,15),desc.slice(15)]:[desc];
  lines.forEach((q,j)=>txt(q,938,427+j*25,16,cream,'left',false,sans,0,245));
  if(id>=25){
   const hints=Spell.tip(a);
   txt(hints,938,483,15,mint,'left',true,sans,0,245);
   const n=id<27?2:4,label=id<27?'一转':'二转';
   btn(938,512,245,40,'换看'+label+'流派　'+(id<27?1+(v.route>>1):1+v.route)+' / '+n,()=>{
    v.route=id<27?(v.route+2)%4:(v.route+1)%4;select(id)
   },'jade',16)
  }else{
   center('可提前观看未解锁的招式',1060,508,15,mint);
   btn(938,527,245,32,'观看师门招式',()=>select(25),'jade',16)
  }
  btn(73,515,148,53,v.paused?'继续':'暂停',()=>{if(v.age>=v.total)restart();else{v.paused=!v.paused;v.last=t}},'gold',18);
  btn(234,515,141,53,'重播',restart,'jade',17);
  btn(388,515,144,53,v.rate===1?'速度  1×':'速度  0.5×',()=>{v.rate=v.rate===1?.5:1},'normal',17);
  btn(545,515,164,53,'循环  '+(v.loop?'开':'关'),()=>{v.loop=!v.loop},v.loop?'jade':'normal',17);
  center('点进度条定格',806,542,16,muted);
  btn(73,592,157,41,'上一招',()=>select((id+29)%30),'normal',17);
  btn(1047,592,156,41,'下一招',()=>select((id+1)%30),'normal',17);
  for(let j=0;j<30;j++){
   const x=246+j*26.2,y=592,active=id===j,h=hot(x,y,25,41,()=>select(j));
   box(x,y,25,41,active?'#bb7b34':h?'#35716c':j>=25?'#46395a':j>=21?'#154c47':'#192e42',active?gold:h?mint:'#516d75',4);
   center(j===0?'J':String(j),x+12.5,y+21,14,active?cream:j>=25?'#ebccff':j>=21?mint:cream,true)
  }
 }
 return {open,close,panel}
})();
