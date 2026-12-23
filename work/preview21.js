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
  v={from:menu==='folio'?'folio':'arts',rate:1,paused:false,loop:true,route,order:[0,...Tree24.rows().flat(),25,26,27,28,29],schools:[0,1,2,3].map(school)};
  select(id);if(menu!=='preview21')openPanel('preview21')
 }
 function close(){const dest=v?.from||'arts';v=null;openPanel(dest)}
 function restart(){v.last=t;v.age=0;v.paused=false}
 const trajectories={line:'直击',arc:'扇击',ring:'环身',wave:'推进',rain:'逆落',pillar:'柱阵',pull:'聚拢',return:'回旋',rise:'上挑',chain:'连锁',shot:'飞射',aura:'心法'};
 function describe(a){
   const entry=a.tech23?a:Tech23.decorate({...a},s.job);
   return {title:entry.special24?.title||trajectories[entry.tech23.shape]||shapes[a.type]||'招式',why:Tech23.describe(entry)}
 }
 function select(id){
  const k=v.route,sec=2*s.job+(k>>1),branch=sec*2+k%2;
  const own=id<25||id<27&&Scroll18.sect(s)===sec||id>=27&&Scroll18.branch(s)===branch;
  const a={...(own?Spell.list()[id]:v.schools[k][id-25])};
  if(!a.tech23)Tech23.decorate(a,s.job);
  if(!own)a.cd=Spell.duration(a);
  const {shape,times}=a.tech23;
  const type=a.type,r=a.range,buff=type==='buff',tech=id>3,shot=type==='shot',circle=shape==='ring'||shape==='aura'||type==='nova'||type==='frost';
  const anim=tech?(buff?.32:clamp(a.span*.65,.30,.54)):id?.36:Math.min(.31,a.cd);
  const dur=a.special24?.dur??(tech?(buff?.7:a.span):type==='rain'?.85:type==='nova'?.64:type==='dash'?.24:anim);
  const rush=type==='lunge'?.157:type==='dash'?.195:0;
  const e={...a,sect:sec,branch,x:0,y:0,cx:r*.6,cy:0,radius:r*.46,t:0,dir:1,job:s.job,i:id,combo:0,dur,targets:[]};
  const width=2*Math.max(230,circle?r+68:buff?220:r*.5+130);
  const scale=Math.min(1.39,810/width,type==='rain'||type==='sky'?.93:1.39);
  const centerAt=circle||buff?0:r*.5;
  const mobs=[],bolts=[];
  const positions=buff?[]:a.special24?(circle?[-.52,.43,.84]:[.25,.54,.83]):shape==='ring'?(r<300?[-.73,.73]:[-.76,-.34,.34,.76]):
   shot&&a.effect!=='pierce'?[.76]:shape==='chain'?[.31,.60,.92]:r<190?[.8]:r<345?[.45,.87]:[.29,.58,.87];
  for(const [j,dx] of positions.entries()){
   const m={x:dx*r,y:0,home:dx*r,dir:-Math.sign(dx),phase:j*.91,kind:[0,1,3,5][j],zone:0,attack:0,hp:10,max:10,beats:[]};
   mobs.push(m);
   if(shape!=='chain')e.targets.push({x:m.x,y:0,m})
  }
  const launch=times[0]*dur;
  if(a.special24)Moves24.demo(e,mobs);
  else if(shot){
   const angle=Math.atan2(10,mobs[0].x+1);
   for(let j=0;j<a.count;j++){
    const th=angle+(j-(a.count-1)/2)*.089,vx=Math.cos(th)*900,vy=Math.sin(th)*900;
    const b={job:s.job,i:id,vx,vy,color:a.color,r:id?13:8,life:r/900,contacts:[]};
    for(const m of mobs){
     const at=(m.x-22-22)/vx;
     if(Math.abs(-10+vy*at)>35+b.r)continue;
     b.contacts.push({at,fx:FX.contact({...b,x:22+vx*at,y:-44+vy*at},m)});
     m.beats.push(launch+at);
     if(a.effect!=='pierce'){b.life=at;break}
    }
    bolts.push(b)
   }
  }else if(shape==='chain'){
   let from=e;
   const visited=new Set();
   for(let j=0;j<times.length;j++){
    let best=Infinity,pick=null;
    for(const m of mobs){
     const dx=Math.abs(m.x-from.x);
     if(dx>(j?Math.min(255+a.tech23.width,r):r))continue;
     const score=dx+(visited.has(m)?1800:0)+(from===m?1500:0);
     if(score<best){best=score;pick=m}
    }
    if(!pick)break;
    e.targets.push({m:pick,x:pick.x,y:pick.y});
    visited.add(pick);pick.beats.push(times[j]*dur);from=pick
   }
   e.count=e.targets.length
  }else if(!buff){
   for(const m of mobs){
    let x=m.home;
    times.forEach((at,j)=>{
     if(!Tech23.inside(e,{...m,x},j))return;
     m.beats.push(at*dur);
     if(shape==='pull')x+=(e.cx-x)*.47
    })
   }
  }
  const intro=.28,total=intro+Math.max(dur,shot?launch+r/900:0)+ (buff?1.6:a.effect==='freeze'?1.14:.88);
  const hits=a.special24||shot?mobs.flatMap(m=>m.beats):times.map(z=>z*dur);
  const marks=[...new Set(hits.map(z=>intro+z+.001))].sort((a,b)=>a-b).filter((z,i,a)=>!i||z-a[i-1]>.005);
  if(!marks.length)marks.push(intro+dur*.45);
  Object.assign(v,{id,a,own,tech,e,anim,dur,scale,centerAt,rush,mobs,bolts,intro,total,launch,marks});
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
   if(!a.special24)m.x=a.tech23.shape==='pull'?e.cx+(m.home-e.cx)*Math.pow(.53,past.length):m.home;
   m.hurtTm=Math.max(0,.105-elapsed);m.hurt=m.hurtTm>0;
   m.chill=a.effect==='freeze'&&elapsed<2?2-elapsed:0;
   const lift=elapsed<.2?Math.sin(Math.PI*elapsed/.2)*5:0;
   shadow(m.x,0,29);drawMob(c,m.x,-lift,m,m.chill?0:v.age,1);
   if(m.chill)Impact.frozen(m);
   if(elapsed<.36&&!Burst27.preview(c,e,m,elapsed)){
    c.save();c.globalAlpha=1-elapsed/.36;
    for(let i=0;i<7;i++){
     const theta=i*.898+j;
     jewel(m.x+Math.cos(theta)*(13+149*elapsed),-38+Math.sin(theta)*(12+112*elapsed),3.8,a.color)
    }
    c.restore()
   }
   if(nick[a.effect]&&elapsed<.74)center(nick[a.effect],m.x,-109-lift,15,a.color,true,4)
  }
  if(a.tech23.shape==='pull')e.targets.forEach(o=>o.x=o.m.x)
 }
 function showBand(z){
  if(!v.band||v.a.special24)return;
  const {a,e,dur}=v;
  const shape=a.tech23.shape;
  const k=Math.max(0,a.tech23.times.filter(q=>z+.001>=dur*q).length-1);
  const {x,y,rx,ry}=Tech23.area(e,k);
  c.save();
  c.lineWidth=1.6/v.scale;
  c.strokeStyle='#ffdc88';
  c.fillStyle='#fbba3c21';
  c.setLineDash([7/v.scale,4/v.scale]);
  c.beginPath();
  if(shape==='chain'||shape==='aura'){
   c.ellipse(x,y-35,shape==='chain'?50:78,64,0,0,Math.PI*2);
  }else if(shape==='ring'||shape==='pull'){
   c.ellipse(x,y,rx,ry,0,0,Math.PI*2)
  }else if(shape==='arc'){
   c.moveTo(x-rx,y-.68*ry);c.lineTo(x+rx,y-1.54*ry);
   c.lineTo(x+rx,y+1.54*ry);c.lineTo(x-rx,y+.68*ry);c.closePath()
  }else if(shape==='rise'){
   c.moveTo(x-rx,y-.3*ry);c.lineTo(x+rx,y-1.3*ry);
   c.lineTo(x+rx,y+ry);c.lineTo(x-rx,y+ry);c.closePath()
  }else if(shape==='shot'){
   for(const b of v.bolts){c.moveTo(22,-44);c.lineTo(22+b.life*b.vx,-44+b.life*b.vy)}
  }else c.rect(x-rx,y-ry,rx*2,ry*2);
  if(shape!=='shot')c.fill();
  c.stroke();c.restore()
 }
 function scene(){
  const {a,e,age,dur,anim,scale,centerAt,rush,tech,id,bolts}=v;
  const z=age-v.intro,progress=clamp(z/dur,0,1);
  const h={job:s.job,tier:s.tier,style:s.style,items20:s.gear.slots,ranks:s.gear.slots.map(i=>i.rank),look:s.look,
   x:rush?clamp(z/rush,0,1)*(a.type==='dash'?a.range:Math.min(246,a.range*.69)):0,y:0,dir:1,combo:0,dash:!!rush&&z>0&&z<rush,
   attack:z>0&&z<anim?z/anim:0,skill:!tech?id:a.type==='lunge'?1:a.type==='buff'?3:2};
  c.save();c.beginPath();c.rect(57,106,832,389);c.clip();
  panorama(sc.zone,57,106,832,389,.54,true);
  rect(57,106,832,389,grad(0,106,495,'#08173381','#081723a9'));
  rect(57,432,832,63,grad(0,432,495,'#233741','#0a1826'));
  rect(57,427,832,5,'#938062');line(57,427,889,427,'#ffe7ad');
  for(let j=0;j<17;j++)jewel(87+50*j,446,3,'#8f8365');
  c.save();c.translate(473-centerAt*scale,428);c.scale(scale,scale);
  const actor=a.special24?Moves24.preview(e,v.mobs,z):null;
  e.t=progress;const action27=actor||e;Luster27.windup(c,action27,true);
  showBand(z);targets(z);shadow(h.x,0,32);
  if(a.type==='buff'&&z>.15){Flourish.aura(c,h,age,[a]);Aura27.draw(c,h,age,[a],true)}
  drawHero(c,h.x,h.y,h,age,1.09);
  if(progress>0&&progress<1){
   if(actor)Moves24.paint(c,actor,!!v.band);else if(tech)Spell.draw(e);else FX.cast(c,e);
   Luster27.cast(c,action27,false,true)
  }else if(z>=dur)Luster27.embers(c,e,z-dur,true);
  for(const b of bolts){
   const u=z-v.launch;
   if(u>=0&&u<b.life){
    const shot={...b,x:22+b.vx*u,y:-44+b.vy*u,age27:u};
    Luster27.flight(c,shot,age,false,true);FX.bolt(c,shot,age)
   }
   for(const {at,fx} of b.contacts)if(u>=at&&u<at+fx.dur){fx.t=(u-at)/fx.dur;FX.cast(c,fx)}
  }
  c.restore();
  rect(57,106,832,53,grad(0,106,159,'#03121ab0','#03121a00'));
  txt(a.type==='buff'?'心法　·　缩时展示':describe(a).title+'　·　'+v.mobs.length+' 个靶妖',77,131,16,cream,'left',true,sans,2);
  const count=v.marks.filter(n=>n<=age+.0001).length;
  txt((v.paused?'已暂停':z<0?'起手':z<dur?'施展':'收势')+'　·　'+count+' / '+v.marks.length+(a.type==='buff'?' 次':' 击'),868,131,16,mint,'right',true,sans,2);
  rect(57,452,832,43,'#081626c9');
  txt('进度',78,471,14,muted);
  const k=v.age/v.total;bar(140,465,572,12,k,'#fce3a0','#cc7b2d');
  for(const n of v.marks){
   const x=144+564*n/v.total;
   line(x,462,x,480,'#29172c',4);line(x,462,x,480,'#ffc963',2);
  }
  jewel(144+564*k,471,7,'#fffcd6');
  txt(v.age.toFixed(2)+' / '+v.total.toFixed(2)+' 秒',870,471,16,cream,'right');
  hot(140,453,572,35,()=>{let raw=clamp((mouse.x-144)/564,0,1)*v.total;
    const near=v.marks.reduce((q,n)=>Math.abs(n-raw)<Math.abs(q-raw)?n:q);
    v.age=Math.abs(near-raw)*564/v.total<5?near:raw;v.paused=true});
  c.restore()
 }
 function jump(index){
   v.age=v.marks[index];v.paused=true
 }
 function nextBeat(){
   let k=v.marks.findIndex(m=>m>v.age+.001);
   jump(k<0?0:k)
 }
 function descriptions(text,x,y,w,sz,col,rows){
   c.font=sz+'px '+sans;
   let line='',n=1;
   for(const ch of text){
    if(n<rows&&c.measureText(line+ch).width>w){
     txt(line,x,y,sz,col);y+=sz+6;n++;line=''
    }
    line+=ch
   }
   txt(line,x,y,sz,col,'left',false,sans,0,w)
 }
 function neighbour(delta){
  const i=v.order.indexOf(v.id);
  select(v.order[(i+delta+v.order.length)%v.order.length])
 }
 function pickBar(){
  const book=Spell.list(),{id,route,order}=v,bar=Spell.bar();
  const hue=['#b6d6ef','#ffb28b','#94daff','#ded0ff','#8af4d3','#f7d678','#e7beff'];
  const cuts=[0,1,6,11,16,21,25,30];
  let hovered;
  for(let g=0;g<7;g++){
   const lo=cuts[g],hi=cuts[g+1],accent=hue[g];
   const x0=55+lo*39,w=(hi-lo)*39-3;
   rect(x0,599,w,2,accent);
   if(g)center(g===6?'师门传承':Tree24.branch(order[lo]),x0+w*.5,675,13,accent,true);
   for(let j=lo;j<hi;j++){
    const n=order[j],x=55+j*39,y=603,active=id===n,h=hot(x,y,37,57,()=>select(n));
    const item=n>=25?v.schools[route][n-25]:book[n];
    const own=n<25||item.name===book[n]?.name,ready=own&&Spell.ready(n);
    box(x,y,37,57,active?'#815128':h?'#35716c':ready?'#12374a':'#112333',active?gold:h?mint:ready?accent:'#405469',5);
    const key=n?Spell.keys[bar.indexOf(n)]:'J';
    center(ready&&key?key:item.unlock+'级',x+18.5,y+46,13,active?cream:ready?accent:'#9fb0c2',true);
    if(h)hovered=item
   }
  }
  Render23.tile('watch-tree/'+s.job+'/'+route,55,604,1169,35,()=>{
    for(let j=0;j<order.length;j++){
     const n=order[j],item=n>=25?v.schools[route][n-25]:book[n];
     Folio.paint(c,73.5+j*39,621,31,item,n)
    }
  });
  if(hovered){
   const a=hovered;
   txt(a.name+'　·　'+(a.school||jobs[s.job])+'　·　'+a.unlock+' 级',1221,583,16,gold,'right',true)
  }else txt('按技能树分支排列　·　已配招显示按键，其余显示解锁等级',1221,583,15,muted,'right')
 }
 function panel(){
  if(!v)return;
  advance();
  const {a,id,own}=v,ready=own&&Spell.ready(id);
  plate(27,28,1226,665);
  brush('观 武 台',61,69,34,gold,'left');
  rule(204,69,44);
  txt('点击时间轴定格　·　金线标记命中时刻　·　预览不消耗内力',267,70,16,muted);
  btn(827,48,181,42,'范围示意　'+(v.band?'开':'关'),()=>v.band=!v.band,v.band?'jade':'normal',16);
  btn(1020,48,204,42,v.from==='arts'?'返回武学　Esc':'返回配招　Esc',close,'normal',16);
  box(54,103,838,395,'#112a3a','#b69a61',8);scene();
  box(905,103,319,456,grad(905,103,559,'#244359','#0e2231'),'#607b7b',8);
  Folio.paint(c,962,161,76,a,id);
  txt(a.name,1019,143,25,a.color,'left',true,sans,0,194);
  txt((a.school||jobs[s.job])+'  ·  '+a.unlock+' 级',1019,178,16,cream);
  const metrics=[['内力',a.mp?a.mp+' 点':'回气 4'],[id?'冷却':'间隔',a.cd?fmt(a.cd):'无独立冷却'],
    ['范围',a.type==='buff'?'自身':a.range+''],[a.type==='buff'?'持续':a.special24?'演出':'段数',a.type==='buff'?fmt(a.span):a.special24?fmt(a.special24.dur):a.count+' 段']];
  metrics.forEach(([title,n],j)=>{
    const x=922+146*(j%2),y=224+36*(j>>1);
    box(x,y-15,139,31,'#0d2033','#3a5669',5);
    txt(title,x+10,y,15,muted);txt(n,x+126,y,16,cream,'right',true,sans,0,81)
  });
  const info=describe(a);
  rule(926,290,277,'#66807c');
  jewel(931,315,6,gold);
  txt('独门技',946,315,16,gold,'left',true);
  txt(info.title,1204,315,19,a.color,'right',true,sans,0,187);
  descriptions(a.tech23.desc,925,345,277,16,cream,2);
  descriptions(info.why,925,394,277,16,mint,2);
  txt(id>=25?'附效　'+Spell.tip(a):a.special24?Tree24.branch(id)+'系　·　'+(nick[a.effect]||'直接伤害'):a.desc,925,443,15,muted,'left',false,sans,0,277);
  rule(926,462,277,'#66807c');
  txt(own?(ready?'已解锁':'尚未解锁'):'流派演示',925,484,15,ready?mint:gold,'left',true);
  txt(id>=25?'当前流派不变':'可预览转职招式',1204,484,15,muted,'right');
  if(id>=25){
   const n=id<27?2:4,label=id<27?'一转':'二转';
   btn(938,512,248,34,'换看'+label+'流派　'+(id<27?1+(v.route>>1):1+v.route)+' / '+n,()=>{
    v.route=id<27?(v.route+2)%4:(v.route+1)%4;select(id)
   },'jade',16)
  }else btn(938,512,248,34,'观看师门招式',()=>select(25),'jade',16);
  btn(55,512,138,47,v.paused?'继续':'暂停',()=>{if(v.age>=v.total)restart();else{v.paused=!v.paused;v.last=t}},'gold',18);
  btn(203,512,129,47,'重播',restart,'jade',17);
  btn(342,512,159,47,v.rate===1?'速度  1×':'速度  0.5×',()=>{v.rate=v.rate===1?.5:1},'normal',17);
  btn(511,512,154,47,'循环  '+(v.loop?'开':'关'),()=>{v.loop=!v.loop},v.loop?'jade':'normal',17);
  btn(675,512,216,47,a.type==='buff'?'定格心法':'定格下一次命中',nextBeat,'normal',16);
  btn(55,568,105,28,'上一招',()=>neighbour(-1),'normal',15);
  btn(167,568,105,28,'下一招',()=>neighbour(1),'normal',15);
  pickBar()
 }
 return {open,close,panel,describe}
})();