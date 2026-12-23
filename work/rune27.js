// 桃灯夜行 · 符师法相。阵心、冰柱、飞狐与雷珠取自本次施法的坐标和时间。
// 路径只缓存静态笔画，动态轮廓合批绘制，低档保留主轮廓。
;(()=>{
'use strict';
const {min,max,sin,cos,PI,abs,atan2,hypot,floor}=Math,T=2*PI;
const sat=a=>max(0,min(1,a)),rise=a=>1-(1-sat(a))**3;
const fract=n=>n-floor(n);
const paper='#fffbe0',gold='#ffdc80',cyan='#93ffff',blue='#4ca0ff',violet='#cf98ff',pink='#ff89b5',hot='#ff622b';
const cache=new Map();
function brush(d){
 if(!cache.has(d))cache.set(d,new Path2D(d));
 return cache.get(d)
}
// Assemble a single path for all repetitions, even at full detail.
function radial(owner,n,d){
 if(cache.has(owner))return cache.get(owner);
 const p=new Path2D(),mark=brush(d);
 for(let i=0;i<n;i++)p.addPath(mark,new DOMMatrix().rotate(360*i/n));
 cache.set(owner,p);return p
}
window.Rune27=function(c,e,v){
 const {t,r,id,ink,accent,low,rand,glow,star}=v;
 if(!(t>0&&t<1))return;
 const q=low?.33:v.q,hi=!low&&q>.72,name=e.name,a=e.r24;
 const dir=e.dir<0?-1:1,X=x=>(x-e.x)*dir,Y=y=>y-e.y;
 const m=e.tech23,times=m?.times||[.21],l=times.length;
 let hit=0;while(hit<l-1&&times[hit+1]<=t)hit++;
 const beat=sat(1-abs(t-times[hit])/.17);
 function push(x=0,y=0,rot=0,w=1,h=w,f=1){
  c.save();c.translate(x,y);if(rot)c.rotate(rot);
  if(w!==1||h!==1)c.scale(w,h);c.globalAlpha*=sat(f)
 }
 const pop=()=>c.restore();
 function pen(color,w=1.4,p){
  c.strokeStyle=color;c.lineWidth=w;if(p)c.stroke(p);else c.stroke()
 }
 function fill(color,p){c.fillStyle=color;if(p)c.fill(p);else c.fill()}
 function path(d,f,b,w=1.4){
  const p=typeof d==='string'?brush(d):d;
  if(f)fill(f,p);if(b)pen(b,w,p)
 }
 function glowline(body,white=paper,k=1){
  if(!low)pen(body+'55',6.5*k);pen(body,2.7*k);pen(white,.98*k)
 }
 function arc(x,y,rx,ry,angle,from,span){
  c.moveTo(x+rx*cos(from)*cos(angle)-ry*sin(from)*sin(angle),y+rx*cos(from)*sin(angle)+ry*sin(from)*cos(angle));
  c.ellipse(x,y,rx,ry,angle,from,from+span)
 }
 // Each main vein has a second order split. Phase is a continuous function of the cast clock.
 function fork(x,y,u,w,k,h){
  const dx=u-x,dy=w-y,d=hypot(dx,dy);if(d<6)return;
  const n=low?5:min(13,5+floor(.046*d));
  c.moveTo(x,y);
  for(let i=1;i<n;i++){
   const p=i/n,b=i*8.437+k*13;
   const j=h*sin(PI*p)*(.62*sin(b+34*t)+.43*cos(2.7*b+58*t))/d;
   const q=p+.25*sin(b)/n,X=x+dx*q-dy*j,Y=y+dy*q+dx*j;
   c.lineTo(X,Y);
   if(!low&&i%4===2){
    const side=i%3===1?1:-1;
    const f=h*side/d;
    c.lineTo(X+dx*.07-dy*f,Y+dy*.07+dx*f);
    c.lineTo(X+dx*.11-dy*f*.76,Y+dy*.11+dx*f*.76);
    c.lineTo(X+dx*.2-dy*f*2.5,Y+dy*.2+dx*f*2.5);c.moveTo(X,Y)
   }
  }
  c.lineTo(u,w)
 }
 // Interrupted rings and a counter-rotating raised rim. The axis may be foreshortened.
 function astrolabe(x,y,rx,ry,s,col,alpha=1){
  if(rx<4||ry<2)return;
  push(x,y,0,1,1,alpha);
  c.beginPath();
  for(let i=0;i<6;i++){
   const u=i*T/6;
   arc(0,0,rx,ry,0,u+s,.84);
   if(!low)arc(0,0,rx*.89,ry*.89,0,u-s*.6,.47)
  }
  glowline(col,paper,.8);
  c.beginPath();
  for(let i=0;i<12;i++){
   const u=i*PI/6+s,dx=cos(u),dy=sin(u),x=dx*rx,y=dy*ry;
   const z=i%3?3:7;
   c.moveTo(x+z*dx,y+z*dy);c.lineTo(x-z*.42*dy,y+z*.42*dx);
   c.lineTo(x-z*dx,y-z*dy);c.lineTo(x+z*.42*dy,y-z*.42*dx);c.closePath()
  }
  fill(paper);if(hi)pen(col,1);pop()
 }
 function charm(x,y,a,size,body,edge=gold){
  push(x,y,a,size);
  path('M-8 -20L8 -18 9 17 3 13 -1 23 -4 16 -8 19Z',body,edge,1.7);
  path('M-5 -16L5 -15 6 10 -4 11ZM0 -11L3 -5 0 2 -3 -5ZM-4 4L4 7M-4 8L4 5',null,edge,1.34);
  if(hi)path('M-3 -22H2L1 -16H-2Z',paper);
  pop()
 }
 function flame(x,y,w,h,angle){
  push(x,y,angle,w,h);
  path('M0 3C-50 -3 -8 -39 -34 -68Q-15 -63 -14 -47Q-3 -57 -11 -96Q21 -65 9 -39Q25 -47 24 -63C43 -19 8 -3 0 3Z','#ec321671','#ff963c',1.8);
  path('M0 2Q-20 -13 -12 -33L-9 -24Q4 -36 -2 -64Q17 -42 7 -21L17 -31Q15 -7 0 2Z','#ffc637ca',paper,1.2);
  if(!low)path('M0 1Q-7 -16 0 -27L4 -15Z',paper);
  pop()
 }
 // A ring of latticework separates from the ice crystal before it shatters.
 function snow(x,y,size,rot,z){
  if(size<3)return;
  push(x,y,rot,size/59,size/59,z);
  const spears=radial('winter',6,'M0 -13L-7 -30 0 -58 7 -30ZM-7 -26L-23 -33 -12 -20 -3 -18Z');
  path(spears,'#418ce670',cyan,1.5);
  if(!low)path(radial('silver',6,'M0 -57L5 -30 0 -17ZM-3 -29L-14 -48 -11 -36Z'),paper);
  c.rotate(-rot*1.7);
  path(radial('rime',6,'M0 -12L0 -38M-9 -35L0 -27 9 -35M-8 -22L0 -16 8 -22M0 -13L11.25 -6.5'),null,cyan,2.4);
  star(0,0,17,rot,paper,.97);
  pop()
 }
 function blizzard(){
  const sec=a?.t??t*1.09;
  const tip=r*sat((sec-.15)/.43);
  if(tip>0){
   const end=sat((1.1-sec)*3);
   push(0,-4,0,1,1,end);
   c.beginPath();
   for(let i=0;i<9;i++){
    const x=r*(i+.35)/9;if(x>tip)continue;
    const h=(11+29*rand(i))*sat((tip-x)/28);
    c.moveTo(x-16,0);c.lineTo(x+10,-h);c.lineTo(x+7,-4);
    c.lineTo(x+19,-h*.57);c.lineTo(x+18,0)
   }
   fill('#41affe73');pen(cyan,1.6);
   c.beginPath();c.moveTo(12,2);c.bezierCurveTo(tip*.42,-25,tip*.8,20,tip,-5);glowline(blue);
   if(sec<.6)snow(tip,-14,29,sec*6,1);pop()
  }
  if(!a?.seeds?.length){
   const q=sin(PI*sat(sec/.68));snow(60,-71,45*q,t*2,.89);return
  }
  let budget=low?2:hi?4:3;
  for(const seed of a.seeds){
   const age=sec-seed.t;if(age<0||age>.60)continue;
   const grow=rise(age/.165),release=sat((age-.23)/.35);
   const x=X(seed.x),y=Y(seed.y)-grow*136-release*56;
   glow(x,y,63,62,blue,.55*(1-release));
   snow(x,y,grow*(44+release*51),age*2.9+release*.6,1-release);
   if(!low)astrolabe(x,Y(seed.y)-6,82*grow,14*grow,3*t,blue,.77*(1-release));
   if(hi&&release>0){
    c.beginPath();
    for(let j=0;j<9;j++){
     const angle=T*j/9+age,L=25+rise(release)*82;
     const dx=x+cos(angle)*L,dy=y+sin(angle)*L*.71;
     c.moveTo(dx,dy);c.lineTo(dx-8*cos(angle),dy-8*sin(angle));c.lineTo(dx+4*sin(angle),dy-4*cos(angle));c.closePath()
    }
    push(0,0,0,1,1,1-release);fill(cyan);pen(paper);pop()
   }
   if(--budget===0)break
  }
 }
 // Trail filaments attach to the simulated pearls. Never infer an impact from an expected hit time.
 function volts(){
  const state=e.volts24;if(!state)return;
  const clock=state.clock;
  const cols=['#52bdff','#c18cff','#ff92ce'];
  for(const b of state.balls){
   const x=X(b.x),y=Y(b.y),col=cols[b.i],a=clock*4.9+2.1*b.i;
   if(b.phase===2){
    const z=(clock-b.blast)/.31;
    if(z<0||z>1)continue;
    const size=rise(z)*b.radius;
    push(x,y,0,1,1,1-z);
    c.beginPath();
    for(let i=0;i<5;i++){
     const th=T*i/5+a*.36;
     fork(cos(th)*size*.51,sin(th)*size*.39,cos(th+.5)*size,sin(th+.5)*size*.77,i,11)
    }
    glowline(col,paper,1.2);
    if(!low)astrolabe(0,2,size,size*.54,a,col,.65);
    pop();continue
   }
   const bloom=rise((clock-b.i*.024)/.14),h=bloom*(35+3*sin(13*clock));
   if(h<3)continue;
   if(!b.phase){
    push(x,y,0,1,1,bloom);
    c.beginPath();
    for(let j=0;j<3;j++){
     const angle=a+j*T/3;
     fork(19*cos(angle),19*sin(angle),h*cos(angle+.67),h*sin(angle+.67),b.i+j,7)
    }
    glowline(col,paper,.82);
    if(!low){
     c.beginPath();arc(0,0,h+8,.36*h,a*.49,.32,4.76);pen(col,1.68);
     star((h+8)*cos(a*.49), (h+8)*sin(a*.49),6,a,paper,1)
    }
    pop()
   }else{
    const points=b.trail;
    const th=atan2(b.vy,dir*b.vx);
    push(x,y,th);
    path('M-113 -21Q-61 -32 -7 -23Q17 -30 32 -4Q6 -26 -30 -15L-66 -13L-41 -21Z M-105 21Q-40 33 -5 18L10 19L30 6Q10 31 -43 27L-26 22Z',col+'99',paper,1.1);
    if(!low)astrolabe(-5,0,15,39,a,col,.9);
    pop();
    if(points.length>3){
     const from=points[0];
     c.beginPath();
     fork(X(from.x),Y(from.y)+17,x,y+13,3,19);
     fork(X(from.x),Y(from.y)-10,x,y-16,5,11);glowline(col,paper,.83)
    }
   }
  }
 }

 function skyThunder(){
  const n=5;
  c.beginPath();
  for(let i=0;i<n;i++){
   const dt=t-.2;
   const x=r*(i+.5)/n,h=180+42*rand(i),y=-h;
   const u=sat((dt+.119-i*.009)/.106);
   if(dt>.33||u<=0)continue;
   fork(x+27,y,x+27*(1-u),y+(h-4)*u,i,20)
  }
  push(0,0,0,1,1,sat((.53-t)*7));
  glowline(violet,paper,1.45);pop();
  for(let i=0;i<n;i++){
   const x=r*(i+.5)/n,h=180+42*rand(i);
   const u=sat(1-abs(t-.28-i*.014)/.53);
   if(u<.02)continue;
   push(x+27,-h,0,u,u,u);
   if(!low||i%2===0)astrolabe(0,0,46,14,t*7+i,violet,.96);
   charm(0,-13,.13*cos(i+t*13),.83,'#622890');
   pop()
  }
 }
 function chain(){
  const targets=e.targets||[],isBook=name==='雷书破阵',lotus=id===13,watch=name==='司更巡电';
  let ox=36,oy=-62;
  for(let i=0;i<l;i++){
   const target=targets[i];
   const x=target?X(target.x):r*(i+.65)/l,y=target?Y(target.y)-(target.m?.boss?110:57):-69;
   const u=t-times[i],z=min(1,(u+.115)*12,(.29-u)*5.5);
   if(z>0){
    push(0,0,0,1,1,z);
    const lift=min(84,40+abs(x-ox)*.19),mid=(x+ox)/2+17*sin(i);
    c.beginPath();fork(ox,oy,mid,min(y,oy)-lift,i,11);fork(mid,min(y,oy)-lift,x,y,i+4,15);
    glowline(watch?blue:violet,paper,.91);
    const h=22+17*rise((u+.08)/.21);
    push(x,y-77,0,h/40,h/40);
    if(lotus){
     for(const side of [-1,1]){
      push(0,0,0,side,1);
      path('M0 0Q-20 -18 0 -48Q14 -25 8 -8Q18 -34 38 -30Q32 0 0 0Z','#843d87b0','#ffb7ee',2);
      path('M4 -5L0 -37M11 -9L27 -20',null,gold);pop()
     }
    }else if(isBook){
     path('M0 9Q-13 3 -35 9L-37 -34Q-14 -37 0 -25Q14 -37 37 -34L35 9Q13 3 0 9Z','#62267ece',gold,2);
     path('M-26 -26L-14 -18 -23 -15 -10 -6M27 -26L13 -18 24 -15 10 -5M0 -21V4',null,paper,2)
    }else if(watch){
     path('M-25 0L-18 -26L0 -40L18 -26L25 0ZM0 -26V-7',null,gold,3);
     star(0,7,13,t*5,cyan,.97)
    }else{
     path(radial('constellation',5,'M-4 -10L0 -33 6 -10 0 -3Z'),'#8a56e5a3',gold,1.46);
     star(0,0,15,t*5,paper,1)
    }
    pop();pop()
   }
   ox=x;oy=y
  }
 }
 function plum(x,y,h,a,col){
  push(x,y,a,h/33);
  path(radial('plum',5,'M0 -1C-20 -13 -11 -33 0 -25C11 -33 20 -13 0 -1Z'),col+'b0',paper,1.5);
  path(radial('filament',5,'M0 -4L2 -17 -3 -16Z'),gold);
  star(0,0,10,0,paper,1);pop()
 }
 function fanWings(fiery){
  const n=low?3:5,p=rise(t/.29),b=1+.24*beat;
  for(const side of [-1,1]){
   push(34,-51,0,1,side>0?1:-.32);
   for(let i=n-1;i>=0;i--){
    const h=i/(n-1);
    push(22+16*h,-25*h,-.52*h+.09*sin(i+t*9),p*r/310*(.91-.37*h),b,.52+.31*h);
    path('M0 0C92 -102 189 -9 283 -84Q251 -33 174 -45L209 -35Q134 -42 99 -35Q128 -42 149 -29Q89 -43 0 0Z',
      fiery?'#ff542c62':'#ffc13252',fiery?'#ff8e48':gold,1.53);
    if(!low)path('M26 -17Q75 -61 183 -53Q225 -50 263 -69Q236 -53 197 -50Q90 -55 26 -17Z',paper);
    if(hi)star(260,-68,6+h*5,-.74,gold,1);
    pop()
   }pop()
  }
 }
 function feathers(x,y,d,count,hue){
  for(let i=0;i<count;i++){
   const z=fract(t*1.83+rand(i)),b=sin(PI*z),dy=(i%2?-1:1);
   push(x-d*(33+111*z),y+dy*(24+48*b),dy*(.35+z),d*(.56+.54*b),.72,b);
   path('M-45 -2Q-17 -20 10 0Q-4 9 -17 7L-10 3L-27 6Z',hue+'be',paper,1.2);
   path('M-41 -1L4 0',null,paper,1);pop()
  }
 }
 function tide(){
  let left=low?2:4;
  for(const wave of a.waves){
   const age=a.t-wave.start;
   if(age<0||wave.done)continue;
   const x=X(wave.x),h=127+wave.i*16;
   push(x,-h,.15*sin(age*7),-.77,.73,min(1,age*9,(.84-age)*6));
   path('M-51 5C-70 -67 -12 -65 -13 -46Q-2 -71 27 -60C82 -37 47 -18 26 -16Q47 -38 18 -42C-4 -43 -23 4 -51 5Z','#2377c566',cyan,2);
   path('M-52 1Q-49 -44 -24 -36C-17 -33 -21 -24 -27 -28Q-20 -36 -34 -29L-41 -10Q-35 -13 -31 -22Q-34 -9 -52 1M-12 -45Q5 -78 35 -53Q11 -57 -12 -45',paper);
   pop();
   if(!low)star(x-37,-h-41,8,age*6,cyan,.77);
   if(--left<=0)break
  }
 }
 // Stagger the rising or falling ornaments at the band's actual abscissa.
 function columns(){
  const rain=m?.shape==='rain',frost=e.element==='ice',smoke=name==='天炉泼墨',sun=name==='金乌炼砂';
  for(let i=0;i<l;i++){
   const u=t-times[i],z=min(1,(u+.132)*8,(.39-u)*4);
   if(z<=0)continue;
   const slot=rain?l-1-i:m?.shape==='pillar'?(i%2?l-1-(i>>1):i>>1):i;
   const x=r*(slot+.5)/l,h=rise((u+.1)/.26),y=-h*(99+57*rand(i));
   push(x,0,0,1,1,z);
   if(frost){
    snow(0,y-48,17+29*h,u*4,.9);
    path('M0 1L-26 -67 -8 -57L0 -110L11 -54L25 -73Z','#158be351',cyan);
    if(name==='玉漏添水')path('M-4 -120Q-26 -126 0 -189Q23 -125 4 -120Z','#8cf6ff7a',paper);
   }else if(rain){
    const top=-233+158*rise((u+.12)/.23);
    push(0,top,.15*sin(i+t*8),.93,.86);
    if(id===9){
     path('M-27 -81Q1 -101 27 -81Q12 -13 0 0Q-21 -32 -27 -81Z','#467ed878',cyan);
     path('M-21 -72Q0 -49 21 -72M-16 -50Q0 -27 16 -50M-8 -29Q0 -18 8 -29',null,paper,2)
    }else if(smoke){
     path('M1 0Q-34 -11 -24 -49L-16 -37L-8 -89L3 -55L21 -119L18 -62L33 -78Q38 -12 1 0Z','#240e45b8',pink,2);
     path('M-8 -27L-4 -55L5 -28L16 -61L9 -14Z',violet)
    }else{
     flame(0,-21,.91,.95,.15);charm(0,-17,.14,1.18,'#a12624')
    }
    pop()
   }else if(sun){
    flame(0,-4,.91,h*1.61,.09*sin(t*7+i));
    push(0,y-22,4*u,.78);
    path(radial('crow',8,'M0 -13Q-14 -38 9 -43L2 -34 10 -32L7 -13Z'),'#e34523a8',gold);
    star(0,0,18,0,paper,1);pop()
   }else{
    push(0,-6,0,.84,h);
    path('M-23 0L-21 -95L-32 -101L-2 -132L32 -101L21 -95L23 0Z','#59224b59',gold,2);
    path('M-11 -12V-86L0 -96L11 -86V-12M-20 -104H20M-7 -112L0 -119L7 -112',null,paper,1.6);
    charm(0,-53,.06,.97,id===7?'#a35035':'#f29128');pop()
   }
   if(!low&&u>0)astrolabe(0,-7,51+18*h,11,t*4,ink,.75);
   pop()
  }
 }

 function lineOfFire(){
  const sec=a.t,z=.5-.5*cos(PI*sat(sec/.3));
  const x=X(a.x),y=Y(a.y),dx=(X(a.dx)-x)*z,dy=(Y(a.dy)-y)*z-108*sin(z*PI);
  const d=hypot(dx,dy);if(d<6)return;
  push(x,y,atan2(dy,dx));
  for(const side of [-1,1]){
   c.beginPath();c.moveTo(11,0);
   for(let i=1;i<=24;i++){
    const u=i/24;c.lineTo(u*d,side*26*sin(u*PI)*cos(T*(u*2.5-1.8*sec)))
   }
   glowline(hot,side>0?paper:gold,.78)
  }
  for(let i=0;i<(low?1:3);i++){
   const u=fract(i/3+sec*.85);
   astrolabe(u*d,0,10,39,sec*6,hot,sin(u*PI))
  }
  pop()
 }
 function spirit(){
  const x=a?X(a.x):r*.56,shadow=id===6,moon=id===15;
  const s=a?.t??t;
  const y=shadow?-8-117-32*abs(sin(s*4.45)):-122;
  push(x,y,-.17*cos(4*t));
  c.beginPath();
  for(let j=0;j<6;j++){
   const a=T*j/6+t*1.7;
   arc(0,0,64,64,0,a,.71);
   if(!low)arc(0,0,71,71,0,PI/6-a,.41)
  }
  glowline(ink,moon?cyan:pink,.76);
  for(let side of [-1,1]){
   push(0,0,0,side,1);
   if(moon)path('M6 -47C94 -24 82 33 12 47Q50 25 35 -15L47 -11Z','#7ceaff94',cyan);
   else if(shadow)path('M42 21Q95 56 117 -38Q138 58 66 45Q95 63 107 30Q101 84 45 48L48 60Z','#4223768e',violet);
   else for(let i=0;i<(low?2:4);i++){
    const dx=r*(.14+.08*i),dy=104+12*cos(i+t*4);
    c.beginPath();c.moveTo(19,6);
    c.bezierCurveTo(33,-46+12*i,dx,dy-73,dx*(1-.49*beat),dy);pen(i%2?paper:violet,1.3)
   }
   pop()
  }
  pop();
  if(!low)astrolabe(x,-5,min(185,r*.48)*(1-.18*beat),38,-t*4,ink,.73)
 }
 function halo(){
  const x=id===2&&a?X(a.x):0,y=id===2&&a?Y(a.y):0;
  const radius=id===2&&a?a.r:r*rise(t/.28);
  if(radius<5)return;
  astrolabe(x,y-8,radius,.27*radius,3*t,ink,.89);
  const y0=y-37;
  const fire=name==='九转归丹',gong=name==='夜叩三更';
  if(gong){
   for(let i=0;i<times.length;i++){
    const z=(t-times[i])/.44;
    if(z>0&&z<1)astrolabe(x,y0,r*rise(z),r*.45*rise(z),i+t,accent,1-z)
   }
   return
  }
  const n=low?4:fire?9:7;
  c.beginPath();
  for(let j=0;j<n;j++){
   const a=j*T/n+t*(fire?4:1.32),dx=x+cos(a)*radius;
   const dy=y0+sin(a)*radius*.16;
   c.moveTo(dx,dy);
   c.quadraticCurveTo(dx,y0-113,x+.45*(dx-x),y0-116+34*sin(a))
  }
  pen(ink+'83',2.1);pen(paper+'9c',.8);
  for(let j=0;j<n;j++){
   const a=j*T/n+t*(fire?4:1.32),dx=x+cos(a)*radius;
   const dy=y0+sin(a)*radius*.16;
   if(fire){
    glow(dx,dy,24,25,hot,.9);star(dx,dy,9,a,gold,1)
   }else if(id===11){
    plum(dx,dy,19,t,pink)
   }else if(id===2)star(x+.45*(dx-x),y0-116+34*sin(a),9,a,paper,.95);
   else charm(dx,dy,.09*cos(a),.9,'#904740')
  }
  astrolabe(x,y0-116,radius*.45,34,-4*t,fire?hot:gold,.8)
 }
 function blessing(){
  const z=rise(t/.33),h=133*z;
  astrolabe(0,-h,72,22,t*4,ink);
  for(const side of [-1,1]){
   push(0,0,0,side,1);
   if(id===21){
    path('M24 -3Q118 -55 58 -147Q169 -57 24 -3Z','#199cd475',cyan);
    for(let i=0;i<3;i++)star(39+36*sin(i+PI*t),-h*fract(t*2+i/3),6+i,i,paper,.9)
   }else if(id===22){
    flame(61,-15,.55,z*(1.1+.21*sin(t*9)),.12);
    path('M51 -5L40 -38H78L69 -5ZM41 -17H78',null,gold,2)
   }else if(id===23){
    for(let i=0;i<(low?1:3);i++)charm(55+i*17,-h*.67+21*i,.24*(i+1),1.3-.13*i,'#5f3078')
   }else{
    flame(48,-29,.52,z*(1.33+.17*sin(9*t)),.26);
    path('M26 -5Q78 -10 57 -60L97 -85Q95 -28 80 -34Q89 -16 68 -7Z','#ac362063',gold)
   }
   pop()
  }
 }
 function hand(){
  const p=rise(t/.29),x=43+25*p,y=-47;
  astrolabe(x,y,17*p,39*p,5*t,hot);
  c.beginPath();
  for(let i=-1;i<=1;i++){
   c.moveTo(x-14,y);
   c.quadraticCurveTo(x+7,y-7*i,x+51*p,y+i*31*p)
  }
  pen(gold,1.4);
  for(let i of [-1,1])charm(x+8+22*p,y+28*i*p,1.31*i+.21*t,.73,'#bf303e')
 }
 function phoenix(){
  const n=low?2:3;
  for(let i=0;i<n;i++){
   const u=sat((t-.11*i)/.62),x=35+(r-45)*u,y=-75+(i-1)*74*sin(PI*u);
   push(x,y,.33*sin(i+t*8),.91,.85,sin(u*PI));
   path('M16 -4L40 2L18 7Q-14 22 -69 39L-25 5L-78 -18Q-31 -15 -9 -9Q-13 -21 16 -4Z','#f15c3775',gold);
   push(-2,2,-.42+sin(t*12+i)*.34);
   path('M0 3Q-28 12 -58 -43L-33 -28L-55 -62Q-11 -48 0 3Z','#ff8036b5',paper);pop();
   pop()
  }
 }
 function lanterns(){
  const n=low?4:7;
  for(let i=0;i<n;i++){
   const u=fract(i/n+t*1.14),x=u*r;
   const y=-84-39*sin(PI*u)-16*sin(3*i+t*13);
   push(x,y,.19*sin(i+t*5),.75,.8,sin(PI*u));
   glow(0,0,41,44,gold,.84);
   path('M-16 -20Q-32 0 -14 22H14Q32 0 16 -20ZM-16 -20Q0 -41 16 -20ZM0 22L-6 40H6Z','#c54c24b6',gold,2);
   path('M-14 -20Q-24 1 -11 21M-8 -20Q-13 0 -6 21M14 -20Q24 1 11 21M8 -20Q13 0 6 21M-19 -20H19M-19 21H19',null,paper);
   star(0,0,12,t,gold,1);pop()
  }
 }
 function fireFox(){
  if(!a)return;
  for(const b of a.foxes){
   const x=X(b.x),y=Y(b.y);
   if(b.done){
    const z=(a.t-b.done)/.33;
    if(z>=1)continue;
    push(x,y,0,1,1,1-z);
    for(let j=0;j<5;j++){
     const th=T*j/5+2*z;
     flame(0,0,.47,rise(z)*1.17,th)
    }
    pop()
   }else{
    const flight=rise((a.t-b.start)/.13),power=.57+.41*flight;
    push(x,y,0,.32+.68*flight,.67+.33*flight,.29+.71*flight);
    for(const side of [-1,1]){
     push(0,0,0,1,side);
     path('M-21 -19Q-39 -54 -76 -49L-60 -39Q-92 -47 -126 -22Q-96 -34 -71 -22Q-52 -17 -21 -19Z','#ff59358d',gold);
     if(!low)flame(-22,-22,.54,power,-1.03+.26*sin(t*16+b.i));
     pop()
    }
    pop();astrolabe(x,y,37,35,t*4,hot,.79)
   }
  }
 }
 push();c.lineJoin=c.lineCap='round';
 if(id===0)hand();
 else if(id===1)fireFox();
 else if(id===2)halo();
 else if(id===3)skyThunder();
 else if(id===4)blizzard();
 else if(id===5)volts();
 else if(id===6||id===15||name==='井底垂丝')spirit();
 else if(id===8&&a)lineOfFire();
 else if(id===10&&a)feathers(X(a.x),Y(a.y),a.t>.61?-1:1,low?3:7,'#70edc0');
 else if(id===11){
  if(!a||a.t<.79)halo();
  else{
   const k=rise((a.t-.76)/.66),x=X(a.x),y=Y(a.y);
   const n=low?4:8;
   for(let i=0;i<n;i++){
    const b=T*i/n+3*t;
    plum(x+(76+r*(1-k))*cos(b),y+67*sin(b)-8*k,12+10*k,t,pink)
   }
  }
 }else if(id===20&&a)tide();
 else if(id>=21&&id<=24)blessing();
 else if(m?.shape==='chain')chain();
 else if(m?.shape==='ring')halo();
 else if(name==='火燕')phoenix();
 else if(name==='灯河万盏')lanterns();
 else if(id===16||name==='破晓金鸡')fanWings(id===16);
 else if(name==='炉门引风'){
  spirit();
  for(let i=0;i<4;i++)flame(r*.55+(i-1.5)*57,-6,.57,.75+.23*sin(13*t+i),.43*(1.5-i))
 }else if(name==='赤焰符'){
  for(let i=0;i<2;i++){
   const u=rise((t-times[i]+.12)/.5);
   if(u<=0||u>=1)continue;
   const x=r*u,y=-51-i*46;
   push(x,y,0,1,1,sin(u*PI));flame(0,0,.68,2,-1.56);
   charm(0,0,1.58,1.37,'#ac1f27');pop()
  }
 }else if(name==='纸鱼'){
  const u=sin(t*PI);
  for(let i=0;i<(low?2:4);i++){
   const x=r*u*(1-i*.05),y=-60+28*sin(t*T+i*3.5);
   push(x,y,.21*sin(i+12*t),t>.5?-.74:.74,.74);
   path('M25 0L-3 -18L-21 -5L-42 -14L-33 1L-40 12L-19 6L-3 13Z','#49bfecd9',paper);
   path('M-18 -4L-3 11 12 -5L-4 2Z',gold);star(13,-2,4,0,paper,1);pop()
  }
 }else if(m?.shape==='rise'){
  for(let i=0;i<l;i++){
   const u=(t-times[i]+.14)/.56;if(u<0||u>=1)continue;
   const x=r*(i+1)/(l+1),h=rise(u)*(id===18?232:154);
   push(x,-h,0,1,1,sin(PI*u));
   path('M0 -29L23 27L13 16L22 86L0 33L-13 58L-6 19L-28 34Z',ink+'7a',accent);
   charm(0,0,t*.7,1.28,id===18?'#c78023':'#5a275d');
   astrolabe(0,h-7,63,13,5*t,ink);
   pop()
  }
 }else columns();
 pop()
};
})();
