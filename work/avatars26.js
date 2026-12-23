// 桃灯夜行 · 同行侠士。只传造型编号与招式的视听进度，远端玩家不加入本地战斗列表。
window.Avatars26=(()=>{
 'use strict';
 const {min,max,abs,round}=Math;
 const peers=new Map(),books=new Map(),ids=new WeakMap();
 const dyes=['#81ffcc','#88daff','#f9bbff'];
 const clothes=['hair','face','coat','hat','back','dye','weapon'];
 const fields=['x','y','job','lv','hp','max','mp','maxmp','dir','pose','wear','casts','bolts'];
 let next=0;
 function serial(obj){
  if(!ids.has(obj)){next=next%999999+1;ids.set(obj,next)}
  return ids.get(obj)
 }
 const integer=(n,b,a=0)=>Number.isInteger(n)&&n>=a&&n<=b;
 const loc=n=>integer(n,262144,-262144);
 const direction=n=>n===1||n===-1;
 const within=(x,l,h)=>min(h,max(l,x));
 const milli=n=>round(within(n||0,0,1)*1000);
 function row(a,n,hi=n){
  if(!Array.isArray(a)||a.length<n||a.length>hi)return false;
  for(let i=0;i<a.length;i++)if(!Object.hasOwn(a,i))return false;
  return true
 }
 function castValid(a,tier,path){
  // Sequence, ability, feet, facing, phase, reach, combo, lifetime in ms, optional target triples.
  if(!row(a,9,18)||a.length%3!==0||!integer(a[0],999999,1)||
   !integer(a[1],33)||!loc(a[2])||!loc(a[3])||!direction(a[4])||
   !integer(a[5],1000)||!integer(a[6],1600)||!integer(a[7],2)||!integer(a[8],3000,10))return false;
  if(a[1]>=25&&a[1]<30&&(!tier||a[1]>26&&!path))return false;
  if(a[1]>=30&&a.length!==9)return false;
  if(!a[6]&&(a[1]<21||a[1]>24&&a[1]<30))return false;
  for(let i=9;i<a.length;i+=3)if(!integer(a[i],1900,-1900)||!integer(a[i+1],1000,-1000)||!integer(a[i+2],2))return false;
  return true
 }
 function boltValid(a){
  return row(a,7)&&integer(a[0],999999,1)&&integer(a[1],3)&&loc(a[2])&&loc(a[3])&&
   integer(a[4],1800,-1800)&&integer(a[5],1800,-1800)&&integer(a[6],25,1)
 }
 function valid(o){
  if(!o||typeof o!=='object'||Array.isArray(o)||Object.keys(o).length!==fields.length||
    !fields.every(k=>Object.hasOwn(o,k)))return false;
  const v=o.pose,w=o.wear;
  return loc(o.x)&&loc(o.y)&&integer(o.job,3)&&integer(o.lv,60,1)&&direction(o.dir)&&
   integer(o.max,10000000,1)&&integer(o.maxmp,10000000,1)&&integer(o.hp,o.max)&&integer(o.mp,o.maxmp)&&
   row(v,8)&&integer(v[0],4096,-4096)&&integer(v[1],1000)&&integer(v[2],31)&&integer(v[3],3)&&
   integer(v[4],2)&&integer(v[5],3)&&integer(v[6],2)&&integer(v[7],2)&&
   row(w,16)&&integer(w[0],15)&&w.slice(1,5).every(n=>integer(n,60))&&w.slice(5,9).every(n=>integer(n,10))&&
   clothes.every((k,i)=>integer(w[9+i],FashionArt.names[k].length-1))&&
   row(o.casts,0,3)&&o.casts.every(a=>castValid(a,v[6],v[7]))&&
   row(o.bolts,0,4)&&o.bolts.every(boltValid)
 }
 function sampleCast(e){
  const contact=e.type==='contact';
  const a=[serial(e),contact?30+e.i:e.id,round(e.x),round(e.y),e.dir,milli(e.t),
   round(e.range||0),e.combo||0,round(e.dur*1000)];
  if(contact)return a;
  // Approximate targets for the private preview. No monster stats, inventory or save are serialized.
  const near=e.special24?sc.mobs.filter(m=>m.hp>0&&abs(m.x-e.x)<e.range+260&&abs(m.y-e.y)<400)
   .sort((l,r)=>abs(l.x-e.x)-abs(r.x-e.x)):e.targets||[];
  for(const m of near.slice(0,3)){
   const dx=round(m.x-e.x),dy=round(m.y-e.y);
   if(abs(dx)<=1900&&abs(dy)<=1000)a.push(dx,dy,m.boss?2:m.elite?1:0)
  }
  return a
 }
 function pack(){
  if(!s||!p||!sc||!st)return null;
  const gear=s.gear.slots;
  const flags=(p.run?1:0)|(p.air?2:0)|(p.dash?4:0)|(p.hurt?8:0)|(p.awake?16:0);
  const v=[round(p.vy||0),milli(p.attack),flags,p.skill,p.combo,p.look||0,s.tier,s.lineage?.path||0];
  const w=[s.costume20?.mask??15,...gear.map(g=>g?.level||0),...gear.map(g=>min(10,g?.rank||0)),...clothes.map(k=>s.style?.[k]||0)];
  const main=[],touch=[],bolts=[];
  for(let i=sc.fx.length-1;i>=0&&main.length<3;i--){
   const e=sc.fx[i],contact=e.type==='contact';
   if(e.job!==s.job||e.fromSect||(!contact&&!integer(e.id,29))||(contact&&touch.length>=2))continue;
   const row=sampleCast(e);
   if(castValid(row,v[6],v[7]))(contact?touch:main).push(row)
  }
  for(let i=sc.shots.length-1;i>=0&&bolts.length<4;i--){
   const b=sc.shots[i];if(b.job!==s.job||b.life<=0)continue;
   const row=[serial(b),b.i,round(b.x),round(b.y),round(b.vx),round(b.vy),round(b.r)];
   if(boltValid(row))bolts.push(row)
  }
  const max=Math.ceil(st.hp),maxmp=Math.ceil(st.mp);
  return {x:round(p.x),y:round(p.y),job:s.job,lv:s.level,hp:within(Math.ceil(s.hp),0,max),max,
   mp:within(Math.floor(s.mp),0,maxmp),maxmp,dir:p.dir,pose:v,wear:w,
   casts:main.concat(touch).slice(0,3).reverse(),bolts}
 }
 function catalogue(job,tier,path){
  const key=job*9+tier*3+path;
  if(!books.has(key)){
   const d={job,tier,lineage:{path,r:[0,0,0,0,0,0]}};
   const list=Codex17.list(d).concat(School.list(d));
   books.set(key,list.map(a=>Moves24.decorate(Tech23.decorate({...a,job},job),job)))
  }
  return books.get(key)
 }
 function outfit(o){
  const {job,dir,pose:v,wear:w}=o,[vy,atk,flags,skill,combo,look,tier]=v;
  return {job,dir,vy,attack:atk/1000,skill,combo,look,tier,run:!!(flags&1),air:!!(flags&2),dash:!!(flags&4),
   hurt:!!(flags&8),awake:!!(flags&16),mask20:w[0],items20:w.slice(1,5).map(level=>level?{level}:null),
   ranks:w.slice(5,9),style:Object.fromEntries(clothes.map((k,i)=>[k,w[9+i]]))}
 }
 function spawn(a,book,job,tier,path){
  const [seq,code,x,y,dir,phase,range,combo,ms]=a,id=code%30,sect=job*2+tier-1;
  const e={...book[id],x,y,dir,i:id,t:0,combo,dur:ms/1000,range,targets:[],
   cx:x+range*.6*dir,cy:y,radius:range*.46,sect,branch:path?sect*2+path-1:-1};
  const targets=[];
  for(let i=9;i<a.length;i+=3){
   const x1=x+a[i],y1=y+a[i+1];
   targets.push({x:x1,y:y1,home:x1,boss:a[i+2]===2,elite:a[i+2]===1,hp:1e6,max:1e6,limit:2000,beats:[]})
  }
  if(code>=30){e.type='contact';e.special24=null;e.tech23=null}
  else if(e.special24){
   // An array (including []) selects the preview adapter. No Strike, SFX, camera or battle calls.
   Moves24.init(e,targets)
  }else e.targets=targets;
  return {seq,e,to:phase/1000,from:phase/1000}
 }
 const frac=(m,now)=>within((now-m.stamp)/m.duration,0,1);
 const mix=(a,b,f)=>a+(b-a)*f;
 function position(m,now){
  const f=frac(m,now);
  return [mix(m.x,m.X,f),mix(m.y,m.Y,f),mix(m.atk,m.actor.attack,f)]
 }
 function update(id,o,name){
  if(typeof id!=='string'||!/^[a-f0-9]{24}$/.test(id)||!valid(o)||typeof name!=='string'||name.length>64)return false;
  let m=peers.get(id);
  if(!m&&peers.size>=3)return false;
  const now=performance.now(),actor=outfit(o),tier=actor.tier,path=o.pose[7];
  const book=catalogue(o.job,tier,path),fresh=!m||m.book!==book;
  if(fresh){
   const ink=m?.ink||dyes.find(d=>![...peers.values()].some(v=>v.ink===d));
   m={ink,book,actor,frame:{},x:o.x,y:o.y,X:o.x,Y:o.y,atk:actor.attack,stamp:now,duration:67,casts:[],bolts:[]};
   peers.set(id,m)
  }
  const [x,y,atk]=position(m,now),jump=abs(o.x-x)>472||abs(o.y-y)>420||now-m.stamp>650;
  const f=frac(m,now);
  m.casts=o.casts.map(a=>{
   const cached=m.casts.find(v=>v.seq===a[0]&&v.e.id===a[1]%30);
   if(!cached)return spawn(a,book,o.job,tier,path);
   const from=mix(cached.from,cached.to,f);
   cached.to=a[5]/1000;cached.from=min(from,cached.to);
   return cached
  });
  m.bolts=o.bolts.map(([seq,i,X,Y,vx,vy,r])=>{
   const b=m.bolts.find(v=>v.seq===seq);
   return {seq,i,job:o.job,color:book[i].color,x:b?mix(b.x,b.X,f):X,y:b?mix(b.y,b.Y,f):Y,X,Y,vx,vy,r}
  });
  m.x=jump?o.x:x;m.y=jump?o.y:y;m.X=o.x;m.Y=o.y;
  m.atk=!jump&&actor.attack>=atk&&actor.skill===m.actor.skill?atk:actor.attack;
  m.duration=fresh?67:within((now-m.stamp)*.25+m.duration*.75,45,140);m.stamp=now;
  m.actor=actor;m.hp=o.hp/o.max;m.lv=o.lv;
  m.name=Array.from(name.replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g,'').trim()).slice(0,12).join('')||'同行侠士';
  return true
 }

 function effects(m,now,cam,lift){
  const f=frac(m,now);
  c.save();c.globalAlpha=.68;
  try{
   for(const a of m.casts){
    const e=a.e;
    if(abs(e.x-cam-640)>640+e.range+100||abs(e.y+lift-360)>1140)continue;
    const progress=mix(a.from,a.to,f);
    if(progress<=0||progress>=1)continue;
    if(e.special24){
     e.t=max(e.t,progress);Moves24.pulse(e);Moves24.paint(c,e)
    }else{
     e.t=progress;
     if(e.id<=3)FX.cast(c,e);
     else{
      if(e.type==='arc'||e.type==='frost')Sorcery.draw(c,e);else Flourish.draw(c,e);
      if(e.id>=25)Crest18.draw(c,e)
     }
    }
    Luster27.cast(c,e,true)
   }
   for(const b of m.bolts){
    const x=mix(b.x,b.X,f),y=mix(b.y,b.Y,f);
    if(abs(x-cam-640)<780&&abs(y+lift-360)<465){
     const shot={...b,x,y};Luster27.flight(c,shot,now/1000,true);FX.bolt(c,shot,now/1000)
    }
   }
  }finally{c.restore()}
 }
 function draw(){
  if(!peers.size||!p||!sc)return;
  const now=performance.now(),cam=sc.cam||0,lift=sc.lift||0,labels=[];
  const taken=[{x:p.x,y:p.y-122}];
  c.save();
  try{
   for(const m of peers.values()){
    const [x,y,attack]=position(m,now),a=m.actor;
    if(x<cam-155||x>cam+1435||y+lift<0||y+lift>880)continue;
    const touching=abs(x-p.x)<50&&abs(y-p.y)<95;
    c.save();
    try{
     c.globalAlpha=touching?.47:m.hp?.96:.55;
     if(!a.air){
      shadow(x,y,32);
      c.strokeStyle=m.ink;c.lineWidth=2;c.beginPath();c.ellipse(x,y,35,6,0,0,Math.PI*2);c.stroke()
     }
     // Keep frame identity across packets so drawHero can retain weapon trails per companion.
     drawHero(c,x,y,Object.assign(m.frame,a,{attack}),now*.001,1.09)
    }finally{c.restore()}
    if(x<cam||x>cam+1280||y+lift<35||y+lift>755)continue;
    const anchor=within(x,cam+76,cam+1204);
    let top=y-126;
    // Leave the local player's name and other travel companions visible at a shared gate.
    for(let i=0;i<4&&taken.some(a=>abs(a.x-anchor)<149&&abs(a.y-top)<35);i++)top-=36;
    taken.push({x:anchor,y:top});labels.push({m,x:anchor,y:top})
   }
   for(const m of peers.values())effects(m,now,cam,lift);
   for(const {m,x,y} of labels){
    const w=min(148,60+Array.from(m.name).length*15);
    box(x-w/2,y-12,w,30,'#051525e6',m.ink+'be',6);
    txt(m.lv+'级 '+m.name,x,y-1,14,m.ink,'center',true,sans,0,w-9);
    bar(x-w/2+6,y+8,w-12,8,m.hp,m.hp<.25?'#ffbb7e':'#acffb5',m.hp<.25?'#cd3c36':'#219575')
   }
  }finally{c.restore()}
 }
 function arrows(){
  if(!peers.size||!sc)return;
  const now=performance.now(),cam=sc.cam||0,lift=sc.lift||0,placed=[];
  c.save();
  try{
   for(const m of peers.values()){
    const [x,y]=position(m,now),dx=x-cam-640,dy=y+lift-401;
    if(abs(dx)<=640&&abs(dy)<=360)continue;
    const k=min(565/abs(dx),172/abs(dy)),a=Math.atan2(dy,dx);
    const X=640+k*dx,lo=X<326?337:207,hi=X>960?369:570;
    // Keep arrows clear of the team roster and the local player's buff bar.
    let Y=within(388+k*dy,lo,hi);
    if(placed.some(b=>abs(b.X-X)<143&&abs(b.Y-Y)<34)){
     const open=[36,-36,72,-72,108,-108].find(v=>Y+v>=lo&&Y+v<=hi&&
      placed.every(b=>abs(b.X-X)>=143||abs(b.Y-(Y+v))>=34));
     Y+=open||0
    }
    placed.push({X,Y});
    const right=dx>=0,h=right?1:-1;
    box(X-69,Y-15,138,30,'#071421ed',m.ink+'ab',7);
    txt(m.name,X-h*12,Y-1,15,m.ink,'center',true,sans,0,99);
    c.save();c.translate(X+h*53,Y);c.rotate(a);
    c.fillStyle=m.ink;c.beginPath();c.moveTo(9,0);c.lineTo(-6,-8);c.lineTo(-2,0);c.lineTo(-6,8);c.fill();
    c.restore()
   }
  }finally{c.restore()}
 }
 function reset(){peers.clear()}
 function remove(id){return peers.delete(id)}
 return Object.freeze({pack,valid,update,remove,reset,draw,arrows})
})();
