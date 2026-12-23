// 桃灯夜行 · 拳师。本次出招的物件与命中记录在 e.f24，预览不访问主场景。
;(()=>{
'use strict';
const {PI,sin,cos,abs,max,min,hypot,exp,atan2}=Math,T=PI*2;
const sat=x=>min(1,max(0,x)),ease=x=>1-(1-sat(x))**3;
const gold='#ffc363',paper='#fffaca',deep='#381c33',jade='#88ffdd',frost='#9bfaff',iron='#5c4350';
const hp=m=>m.hp>0,heavy=m=>m.elite||m.boss||m.dummy;
function circle(m,x,y,r,h){return hp(m)&&((m.x-x)/(r+(m.boss?28:0)))**2+((m.y-y)/h)**2<=1}
function lane(m,e){const d=(m.x-e.x)*e.dir;return hp(m)&&d>=-18&&d<=e.range+(m.boss?40:15)&&abs(m.y-e.y)<=158}
function land(f,u,m,k,coef){
 if(!hp(m))return;
 const bit=1<<k,was=f.log.get(m)||0;
 if(was&bit)return;
 f.log.set(m,was|bit);u.hit(m,coef)
}
function add(id,title,desc,dur,setup,step,paint){
 Moves24.register(3,id,{title,desc,dur,count:({1:1,3:2,5:2,9:2,13:1,16:5,17:3,20:6})[id],
  init(e,u){const f=e.f24={time:0,x:e.x,y:e.y,log:new Map()};setup(e,f,u)},
  step(e,u,dt){const f=e.f24;f.time=u.time;step(e,f,u,dt)},
  draw(c,e,band){
   const f=e.f24;if(!f)return;
   c.save();c.lineCap='round';c.lineJoin='round';c.globalAlpha*=sat((dur-f.time)/.14);
   paint(c,e,f,band);c.restore()
  }})
}
function at(c,x,y,r,s,w,fn){c.save();c.translate(x,y);c.rotate(r);c.scale(s,w);fn();c.restore()}
function line(c,a,b,x,y,col,w){c.beginPath();c.moveTo(a,b);c.lineTo(x,y);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
function oval(c,x,y,r,h,col,w=0,lo=0,hi=T){
 c.beginPath();c.ellipse(x,y,r,h,0,lo,hi);
 if(w){c.strokeStyle=col;c.lineWidth=w;c.stroke()}else{c.fillStyle=col;c.fill()}
}
function halo(c,x,y,r,col){
 const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col+'a6');g.addColorStop(1,col+'00');oval(c,x,y,r,r,g)
}
function ring(c,x,y,w,h,col){oval(c,x,y,w,h,col+'22');oval(c,x,y,w,h,col,2)}
function hint(c,x,y,w,h){c.save();c.setLineDash([7,5]);ring(c,x,y,w,h,'#fbcc6c');c.restore()}
const cache=new Map();
function glyph(c,d,color,ink=deep,size=2.4){
 let p=cache.get(d);if(!p){p=new Path2D(d);cache.set(d,p)}
 if(color){c.fillStyle=color;c.fill(p)}
 if(ink){c.strokeStyle=ink;c.lineWidth=size;c.stroke(p)}
}
function sparks(c,x,y,r,phase,col,n=9){
 if(phase<0||phase>=1)return;
 c.save();c.globalAlpha*=1-phase;const b=ease(phase)*r;
 for(let j=0;j<n;j++){
  const a=T*j/n+phase*.16,k=b*(j%2?.66:1);
  line(c,x+cos(a)*k*.64,y+sin(a)*k*.64,x+cos(a)*k,y+sin(a)*k,col,j%3+2)
 }
 c.restore()
}
function fist(c,dx,col){
 glyph(c,'M-45 -13L-12 -18L-6 -26L18 -24L31 -11L29 12L14 21L-6 22L-14 15L-45 11Z',col);
 glyph(c,'M-17 -18L-13 15L-32 16L-36 -14Z',iron);
 glyph(c,'M-24 -15L-21 14M2 -23L4 -7M12 -22L13 -9M21 -18L21 -7M-4 1L10 -4L20 2L15 11L3 12',null,deep,2.8);
 glyph(c,'M-9 -15L-3 -22L17 -20L22 -15L4 -17Z',paper,null);
 line(c,-33,0,-32-dx,0,col+'77',19);line(c,-36,0,-34-dx,0,paper,3)
}
function metal(c,y,h,colors){
 const g=c.createLinearGradient(0,y,0,h);colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s));return g
}
function hammer(c,col){
 const steel=metal(c,-58,0,['#fff2ce','#9e6460','#522f40','#ba6559','#452438']);
 const fire=metal(c,-49,-5,[paper,gold,'#ff7d34','#c83528']);
 glyph(c,'M-6 -92L6 -92L6 -12L-6 -12Z',iron);
 glyph(c,'M-11 -93L0 -108L11 -93L7 -82L-7 -82Z',gold);
 glyph(c,'M-46 -39L-32 -46L-12 -44L0 -56L12 -44L34 -46L46 -39L48 -11L36 0L-36 0L-48 -11Z',steel);
 glyph(c,'M-42 -17L-19 -17L0 -5L19 -17L42 -17L34 -5L-34 -5Z',col,null);
 for(const d of [-1,1])at(c,0,0,0,d,1,()=>{
  glyph(c,'M17 -30L28 -49L43 -41L37 -18L23 -18Z',fire,deep,1.8);
  glyph(c,'M24 -29L32 -37L36 -32L31 -24Z',paper,iron,1);
  glyph(c,'M14 -13L27 -13L18 -7L8 -7Z',paper,null);
  line(c,19,-35,27,-45,paper,1.8)
 });
 for(let j=0;j<4;j++)line(c,-5,-77+j*6,5,-74+j*6,j%2?gold:paper,2.5);
 glyph(c,'M0 -48L17 -31L0 -12L-17 -31Z',fire,paper,2.3);
 glyph(c,'M0 -42L8 -31L0 -20L-8 -31Z',deep,null);
 glyph(c,'M-4 -29L1 -39L3 -33L5 -34L0 -24Z',paper,null)
}
function pestle(c){
 const rock=metal(c,-118,0,['#ffe1a5','#5e4e63','#403748','#988183','#353146']);
 glyph(c,'M-16 -131L17 -131L16 -101L10 -79L23 -63L30 -20L6 0L-6 0L-30 -20L-23 -63L-10 -79Z',rock);
 glyph(c,'M-7 -121L0 -126L8 -121L5 -82L-5 -82Z',paper,iron,1.8);
 glyph(c,'M-18 -79L18 -79L28 -69L28 -59L-28 -59L-28 -69Z M-29 -31L29 -31L31 -22L-31 -22Z',gold);
 glyph(c,'M-12 -64L0 -75L12 -64L0 -34Z','#db5032',deep,1.8);
 glyph(c,'M-5 -63L0 -70L4 -63L0 -49Z M-15 -18L15 -18L0 -5Z',paper,null);
 for(const d of [-1,1])at(c,0,0,0,d,1,()=>{
  glyph(c,'M12 -95Q35 -117 45 -105L58 -120L47 -78L41 -89L14 -85Z','#d64c38',deep,2);
  line(c,18,-90,45,-98,gold,2);
  glyph(c,'M15 -56L20 -51L21 -36L13 -39Z',gold,null)
 });
 glyph(c,'M-22 -98L22 -98L20 -87L-20 -87Z',gold)
}
// 金刚震：金钟跟人，挡下一发飞弹就提早反震。没有飞弹也能正常出手。
add(1,'金钟反震','护身挡一弹，截获即扩圈反震',1.03,
 (e,f)=>{f.open=.48;f.r=e.range},
 (e,f,u)=>{
  if(f.fired)return;
  const t=f.time;
  f.x=u.player.x;f.y=u.player.y;
  if(t<.49){
   const b=u.shots?.find(b=>b.job===5&&b.life>0&&hypot(b.x-f.x,b.y-f.y+45)<=87+(b.r||0));
   if(b){
    f.catch={x:b.x,y:b.y};b.life=0;
    f.open=t;f.r*=1.42
   }
  }
  if(t>=f.open){
   f.fired=true;
   for(const m of u.mobs)if(circle(m,f.x,f.y,f.r,f.r*.85))land(f,u,m,0,1)
  }
 },
 (c,e,f,band)=>{
  const x=f.x,y=f.y-44,q=f.time-f.open;
  if(band)hint(c,x,f.y,f.r,f.r*.85);
  if(q<.15){
   c.save();c.globalAlpha*=sat(1-q/.15);
   halo(c,x,y,99,gold);
   at(c,x,y,0,1,1,()=>{
    glyph(c,'M-67 42L-55 22L-50 -23Q-45 -66 -11 -65L-7 -77L7 -77L11 -65Q45 -66 50 -23L55 22L67 42Z','#ffe58342',paper,3);
    for(const i of [-1,1]){line(c,i*41,-24,i*47,24,gold,4);line(c,i*55,31,i*17,31,gold,3)}
    oval(c,0,43,67,10,gold,4)
   });c.restore()
  }
  if(q>=0&&q<.52){
   const col=f.catch?jade:gold,r=f.r*ease(.3+q*2);
   c.save();c.globalAlpha*=1-q/.52;
   for(let i=0;i<3;i++)oval(c,x,y,r*(1-i*.09),r*(.54-i*.06),i===1?paper:col,5-i);
   sparks(c,x,y,r,q/.49,col,18);if(f.catch)sparks(c,f.catch.x,f.catch.y,93,q/.4,paper);c.restore()
  }
 });
// 地裂向两边走，返程在原路重新判定，可以把怪拖到回震中。
add(3,'虎爪回震','爪痕裂地，到尽头折返回震',1.35,
 (e,f)=>{f.r=0},
 (e,f,u)=>{
  const t=f.time;
  if(t<.10||t>1.16)return;
  const back=t>.62;f.r=e.range*sat(back?(1.14-t)/.52:(t-.1)/.52);
  for(const m of u.mobs)if(hp(m)&&abs(m.y-e.y)<158&&abs(abs(m.x-e.x)-f.r)<(m.boss?88:54))
   land(f,u,m,+back,back?.6:.4)
 },
 (c,e,f,band)=>{
  const t=f.time,col=t>.62?'#ff7644':gold;
  if(band)hint(c,e.x,e.y,e.range,158);
  for(const d of [-1,1])at(c,e.x,e.y,0,d,1,()=>{
   for(let j=0;j<3;j++){
    let px=0,py=j*5-10;
    for(let i=1;i<=14;i++){
     const x=i*f.r/14,y=py+sin(i*4+j)*7;
     line(c,px,py,x,y,deep,6);line(c,px,py,x,y,col,2.5);px=x;py=y
    }
   }
   const x=f.r;halo(c,x,-41,80,col);
   for(let j=-1;j<=1;j++)at(c,x+j*23,-3,.24*j,1,.82+.12*sin(j+t*22),()=>{
    glyph(c,'M-13 0Q-28 -64 33 -130Q-1 -55 15 -14L6 2Z',col,paper,2);
    glyph(c,'M-10 -9Q-10 -51 12 -81L0 -35Z',deep,null)
   });
   for(let i=0;i<9;i++){
    const z=(i*.34+t*2)%1;
    at(c,x+(i%2?1:-1)*z*60,-sin(z*PI)*(27+i*7),z*8,1,1,()=>glyph(c,'M-9 1L-4 -9L8 -6L7 5L-3 8Z',i%2?iron:gold))
   }
  })
 });
// 风眼跟随手腕，普通怪受绳幅和平台原活动范围限制。
add(5,'随身风眼','转身牵引群妖，收袖再击',1.15,
 ()=>{},
 (e,f,u,dt)=>{
  const t=f.time;if(t>.89)return;
  f.x=u.player.x+64*(u.player.dir||e.dir);f.y=u.player.y;e.cx=f.x;
  for(const m of u.mobs){
   if(!hp(m))continue;
   const held=f.log.has(m);
   if(held?!circle(m,f.x,f.y,e.range+66,181):!lane(m,e))continue;
   if(t>=.13&&!held)land(f,u,m,0,.32);
   if(!heavy(m)&&hp(m)&&t>=.13){
    const reach=m.limit>0?m.limit:Infinity,home=m.home??m.x;
    const lo=max(home-reach,u.preview?-Infinity:38),hi=min(home+reach,u.preview?Infinity:u.width-38);
    m.x=min(hi,max(lo,m.x+(f.x-m.x)*(1-exp(-dt*6))));
    m.knock=0
   }
   if(t>=.79)land(f,u,m,1,.68)
  }
 },
 (c,e,f,band)=>{
  const t=f.time,k=1-sat((t-.7)/.45);
  if(band)hint(c,e.x+e.range*.5*e.dir,e.y,e.range*.5,158);
  halo(c,f.x,f.y-71,105*k,jade);
  for(let j=0;j<8;j++){
   const y=f.y-8-j*21,r=max(6,k*(48+j*13+14*sin(t*7+j))),a=-t*10+j*.68;
   oval(c,f.x,y,r,15+j*1.7,'#49e2cb42',13,a,a+4.6);
   oval(c,f.x,y,r,15+j*1.7,j%2?jade:paper,3,a,a+4.5);
   at(c,f.x+cos(a)*r,y+sin(a)*(15+j*1.7),a,1,1,()=>glyph(c,'M-17 0Q-9 -12 15 0Q-8 14 -17 0Z',jade))
  }
  sparks(c,f.x,f.y-52,158,(t-.79)/.36,paper,18)
 });
// 石桩：踏入触发第一击，半拍后石桩闭合。后至者仍能接到闭合一击。
add(9,'伏桩绊阵','踩中才起桩，稍后合拢锁足',2.18,
 (e,f)=>{f.pads=[1,3,5].map(i=>({x:e.x+e.dir*i*e.range/6,when:0}))},
 (e,f,u)=>{
  const t=f.time;if(t<.13)return;
  for(const a of f.pads){
   if(!a.when){
    if(t>1.62||!u.mobs.some(m=>circle(m,a.x,e.y,69,132)))continue;
    a.when=t
   }
   const age=t-a.when;
   if(age>.42)continue;
   for(const m of u.mobs)if(circle(m,a.x,e.y,86,181)){
    if(age<.24)land(f,u,m,0,.35);
    else land(f,u,m,1,.65)
   }
  }
 },
 (c,e,f,band)=>{
  for(const a of f.pads){
   const age=a.when?f.time-a.when:-1;
   if(age>.67)continue;
   c.save();
   if(age>.38)c.globalAlpha*=sat((.67-age)/.29);
   if(band)hint(c,a.x,e.y,69,132);
   ring(c,a.x,e.y,65,16,gold);
   for(let j=0;j<6;j++){
    const z=j*T/6+f.time;
    oval(c,a.x+cos(z)*58,e.y+sin(z)*14,4,4,paper)
   }
   for(const d of [-1,1]){
    const k=age<0?.09:.12+ease(age/.18)*.88,dx=54-ease((age-.17)/.11)*29;
    at(c,a.x+d*dx,e.y,-d*.24*sat(age/.25),d,k,()=>{
     glyph(c,'M-18 0L-20 -113L0 -169L20 -113L17 0Z','#8e5852');
     glyph(c,'M-12 -6L-14 -114L0 -158L3 -11Z','#dc9460',null);
     glyph(c,'M-21 -113L20 -113L20 -96L-21 -96Z M-21 -23L21 -23L21 -10L-21 -10Z',gold);
     glyph(c,'M0 -91L11 -64L-1 -31L-11 -64Z',paper,iron)
    })
   }
   sparks(c,a.x,e.y-54,79,(age-.23)/.38,gold,12);c.restore()
  }
 });
// 铁鞋：每一脚留下实体霜路，后进的怪也会结冰。第一脚和后来踩入的碎霜共享上限。
add(13,'留霜步','冰脚印留地，后来者也会冻住',2.34,
 (e,f)=>{f.ice=Array.from({length:6},(_,i)=>({x:e.x+(i+.5)*e.dir*e.range/6,at:.12+i*.119,side:i%2?1:-1}))},
 (e,f,u)=>{
  for(const a of f.ice){
   const age=f.time-a.at;if(age<0||age>1.42)continue;
   for(const m of u.mobs)if(circle(m,a.x,e.y,69,103)){
    if(!f.log.has(m)){
     land(f,u,m,0,1);
     a.crack=f.time
    }
   }
  }
 },
 (c,e,f,band)=>{
  for(const a of f.ice){
   const age=f.time-a.at;if(age<0||age>1.63)continue;
   c.save();c.globalAlpha*=sat((1.63-age)/.32);
   const x=a.x,y=e.y+5*a.side;
   if(band)hint(c,x,e.y,69,103);
   oval(c,x,y,54,11,'#48cfff8a');oval(c,x,y,50,8,frost,2);
   if(age<.29)at(c,x,y-96*(1-ease(age/.11)),-e.dir*.22,e.dir,1,()=>{
    glyph(c,'M-30 -52L3 -52L3 -27Q38 -24 39 -5L31 1L-31 1Z','#3c527a',frost,2);
    glyph(c,'M-29 -18L6 -15L18 -5L-24 -6Z M-31 -39L4 -39L4 -32L-31 -30Z',paper)
   });
   const q=a.crack==null?-1:(f.time-a.crack)/.37;
   for(let j=-1;j<=1;j++){
    const h=(.55+.63*(j===0)+.53*(q>=0?1-sat(q):0))*ease(age/.16);
    if(h>0)at(c,x+19*j,y,j*.36,1,h,()=>{
     glyph(c,'M0 -64L14 -21L7 0L-10 0L-14 -29Z','#5098ecba',frost);
     glyph(c,'M0 -64L0 -16L-10 -4L-12 -27Z',paper,null)
    })
   }
   sparks(c,x,y-44,86,q,frost);c.restore()
  }
 });
// 雨打铜人：五个拳影贴身接力，转身可换主目标。若只剩单敌就连续敲打。
add(16,'铜人接力','五拳随身追敌，转身可换靶',1.36,
 (e,f)=>{f.punch=[]},
 (e,f,u)=>{
  f.x=u.player.x;f.y=u.player.y;
  const j=f.punch.length;
  if(j>=5||f.time<.14+j*.204)return;
  const d=u.player.dir||e.dir;
  const targets=u.mobs.filter(m=>circle(m,f.x,f.y,e.range,e.range*.78));
  const cost=m=>hypot(f.x-m.x,f.y-m.y)+(d*(m.x-f.x)<0?e.range:0)+(f.last===m?e.range*.43:0);
  targets.sort((m,n)=>cost(m)-cost(n));
  const main=targets[0];
  const x=main?.x??f.x+d*108,y=main?main.y-(main.boss?76:38):f.y-50;
  f.punch.push({x,y,at:f.time,d:Math.sign(x-f.x)||d,j});
  if(!main)return;
  f.last=main;
  for(const m of targets)if(m===main||circle(m,x,main.y,92,112))land(f,u,m,j,j<4?.16:.36)
 },
 (c,e,f,band)=>{
  if(band)hint(c,f.x,f.y,e.range,e.range*.78);
  for(const a of f.punch){
   const q=(f.time-a.at)/.37;if(q>=1)continue;
   const k=a.j===4?1.43:1;
   c.save();c.globalAlpha*=sat((1-q)*1.73);
   halo(c,a.x,a.y,k*67,gold);
   at(c,a.x,a.y,(a.j%2?-.5:.45)*a.d,a.d*k,k,()=>{
    const r=79*(1-ease(q));
    for(let i=-1;i<=1;i++)line(c,-173-r,i*24,-10,i*14,'#ffc44a87',7);
    fist(c,96-r*.7,a.j===4?paper:gold)
   });
   sparks(c,a.x,a.y,k*83,q,paper,10);c.restore()
  }
 });
// 落杵：逐次选取未锁定的强敌，砸落前钉住位置。移动可引导下一击。
add(17,'逐妖落杵','三杵分追强敌，独敌连砸',1.83,
 (e,f)=>{f.rods=[]},
 (e,f,u)=>{
  const t=f.time,j=f.rods.length;
  if(j<3&&t>=.06+.44*j){
   const targets=u.mobs.filter(m=>lane(m,e));
   const weight=m=>(f.rods.some(o=>o.target===m)?-8:0)+(m.boss?5:m.elite?3:0)-abs(m.x-u.player.x)/e.range;
   targets.sort((m,n)=>weight(n)-weight(m));
   const target=targets[0];
   f.rods.push({target,x:target?.x??e.x+e.dir*(j+.5)*e.range/3,y:target?.y??e.y,at:t,j})
  }
  for(const a of f.rods){
   const age=t-a.at;
   if(age<.25&&a.target&&lane(a.target,e)){a.x=a.target.x;a.y=a.target.y}
   if(age>=.43&&age<=.58){
    for(const m of u.mobs)if(circle(m,a.x,a.y,116,168))land(f,u,m,a.j,a.j===2?.4:.3)
   }
  }
 },
 (c,e,f,band)=>{
  for(const a of f.rods){
   const age=f.time-a.at;if(age>.83)continue;
   const q=sat((age-.25)/.18),r=1-q*q,x=a.x,y=a.y;
   c.save();c.globalAlpha*=min(sat(age/.08),sat((.83-age)/.29));
   if(band)hint(c,x,y,116,168);
   oval(c,x,y,116,21,'#ff7a3e55');oval(c,x,y,116,21,gold,3);
   oval(c,x,y,116*(1-q)+2,21*(1-q)+1,paper,3);
   line(c,x,y-167,x,y,'#ffdb9c7a',2);
   for(let j=-2;j<=2;j++)line(c,x+j*17,y-200,x+j*17,y-161*r,'#ffcd7480',4);
   at(c,x,y-157*r,0,1.19,1.14,()=>pestle(c));
   sparks(c,x,y-21,145,(age-.43)/.34,paper,15);c.restore()
  }
 });
// 百炉同铸：五把小锤绕身敲打，同一目标仅供一缕炉火。目标越多，终锤越远。
add(20,'聚火开炉','五锤聚火，群敌扩大终锤范围',2.05,
 (e,f)=>{f.n=0;f.feeds=[];f.r=e.range},
 (e,f,u)=>{
  const j=f.n;if(j>5||f.time<(j===5?1.53:.15+j*.212))return;
  f.n++;
  for(const m of u.mobs)if(circle(m,e.x,e.y,j===5?f.r:e.range,262)){
   if(!f.log.has(m)&&j<5&&f.feeds.length<6){
    f.feeds.push({x:m.x,y:m.y-47,t:f.time});
    f.r=e.range*(1+.095*f.feeds.length)
   }
   land(f,u,m,j,j===5?.55:.09)
  }
 },
 (c,e,f,band)=>{
  const t=f.time,x=e.x,y=e.y,hot='#ff7948',age=t-1.53;
  if(band)hint(c,x,y,f.r,262);
  const ringR=f.r;
  if(t>.15&&t<1.53){
   const beat=((t-.15)/.212)%1;
   c.save();c.globalAlpha*=.7*(1-beat);
   oval(c,x,y,e.range,23+18*beat,gold,4);c.restore()
  }
  oval(c,x,y,ringR,40,'#ff5e222e');oval(c,x,y,ringR,40,hot,4);
  for(let i=0;i<5;i++){
   const angle=i*T/5+t*.5,xx=x+cos(angle)*e.range*.73,yy=y+sin(angle)*26,
    wind=t-.15-i*.212;
   const fall=1-sat(-wind/.135)**2;
   c.save();c.globalAlpha*=sat(1+wind/.54)*sat((.44-wind)/.24);
   at(c,xx,yy-123*(1-fall),.14*sin(angle),1,1,()=>hammer(c,hot));
   sparks(c,xx,yy-24,96,wind/.39,gold);c.restore()
  }
  const cy=y-154+154*sat((t-1.27)/.26)**2;
  for(const a of f.feeds){
   const q=sat((t-a.t)/.68);
   if(q>=1)continue;
   const xx=a.x+(x-a.x)*q,yy=a.y+(cy-a.y)*q-92*sin(q*PI);
   line(c,xx,yy,xx+(a.x-x)*.14,yy+29,hot,7);halo(c,xx,yy,31,hot);oval(c,xx,yy,6,7,paper)
  }
  const k=.6+f.feeds.length*.1+.86*ease((t-.75)/.67);
  halo(c,x,cy-38,89*k,hot);
  for(let j=0;j<12;j++){
   const d=j%2===0?1:-1,q=(t*1.58+.28*j)%1;
   const xx=x+(42+q*40)*d*k,yy=cy-(18+q*60)*k;
   c.save();c.globalAlpha*=1-q;
   line(c,xx,yy,xx+8*d,yy-17,hot,3.8);oval(c,xx,yy,3,4,paper);c.restore()
  }
  at(c,x,cy,0,k,k,()=>{
   for(const d of [-1,1])at(c,0,0,.04*sin(18*t),d,1,()=>{
    glyph(c,'M14 -39Q53 -78 37 -100Q56 -90 56 -75L68 -89L55 -49L76 -66L67 -35L52 -19L36 -17Z','#e15132',deep,1.8);
    glyph(c,'M40 -34L52 -66L51 -43L68 -57L57 -35L40 -20Z',gold,paper,1);
   });hammer(c,gold)
  });
  if(age>0){
   const w=ringR*ease(age/.36);
   oval(c,x,y-32,w,w*.24,paper,5);
   for(let j=-6;j<=6;j++)at(c,x+j*w/6,y,j*.06,1,.7+.48*cos(t*8+j*4),()=>{
    glyph(c,'M-18 0L-21 -46L-13 -31L-6 -106L7 -71L17 -76L9 -24L20 -37L19 0Z',hot,paper,2)
   });
   sparks(c,x,y-61,w,age/.52,gold,30)
  }
 });
})();
