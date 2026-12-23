// 桃灯夜行 · 玄冰与雷符。只读一帧施法快照，所有运动均由 t 驱动。
// 不使用随机数、系统时钟或定时器。暂停、读档、变帧率都不会改变分叉方向。
;(()=>{
'use strict';
const {abs,min,max,PI,sin,cos,floor,round,hypot}=Math,TAU=2*PI;
const sat=x=>min(1,max(0,x)),u=(x,a,b)=>sat((x-a)/(b-a)),soft=x=>x*x*(3-2*x);
const inOut=(x,a,b,c,d)=>soft(u(x,a,b))*(1-soft(u(x,c,d)));
const fast=x=>1-(1-x)**3, mix=(a,b,d)=>a+(b-a)*d;
const tones={
 ice:['#89eaff','#148add','#2443a6','#102454','#e5ffff'],
 thunder:['#ccacff','#9054fe','#4c27b2','#231458','#f6f2ff'],
 fire:['#ff855b','#f54229','#bc2043','#531731','#fff7b6'],
 wind:['#84f8bc','#0ab39b','#1d7696','#143f50','#ebffd3'],
 light:['#ffe892','#ffb93f','#c7602e','#743d3e','#fffce1'],
 shadow:['#cd96ee','#a343da','#5a287e','#211536','#ffe3ff'],
 earth:['#efb468','#c96d36','#994136','#472337','#fff6cf'],
 water:['#70caff','#258cef','#224fbc','#132b5a','#caffee']
};
const hash=n=>{
 n=Math.imul(n^(n>>>16),0x45d9f3b);n=Math.imul(n^(n>>>16),0x45d9f3b);
 return ((n^n>>>16)>>>0)/4294967296
};
let g,element,tint,body,mid,ink,white;
const paths=new Map();
function at(x=0,y=0,a=0,s=1,v=s){
 g.save();g.translate(x,y);if(a)g.rotate(a);if(s!==1||v!==1)g.scale(s,v)
}
function pop(){g.restore()}
function alpha(x){g.globalAlpha*=sat(x)}
function paint(f,c,w=1,p){
 if(f){g.fillStyle=f;p?g.fill(p):g.fill()}
 if(c){g.strokeStyle=c;g.lineWidth=w;p?g.stroke(p):g.stroke()}
}
function D(path,f,c,w){
 let p=paths.get(path);if(!p){p=new Path2D(path);paths.set(path,p)}
 paint(f,c,w,p)
}
function line(x,y,X,Y,c,w=1){
 g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);paint(null,c,w)
}
function oval(x,y,w,h,f,c,n=1,a=0){
 g.beginPath();g.ellipse(x,y,w,h,a,0,TAU);paint(f,c,n)
}
function poly(pts,f,c,w){
 g.beginPath();g.moveTo(pts[0],pts[1]);
 for(let i=2;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);
 if(f)g.closePath();paint(f,c,w)
}
function V(y,Y,...colors){
 const grad=g.createLinearGradient(0,y,0,Y);
 colors.forEach((v,i)=>grad.addColorStop(i/(colors.length-1),v));return grad
}
function halo(x,y,w,h,c,a){
 if(w<1||h<1||a<.008)return;
 at(x,y,0,w,h);alpha(a);
 const l=g.createRadialGradient(0,0,0,0,0,1);
 l.addColorStop(0,c);l.addColorStop(.31,c+'a6');l.addColorStop(.67,c+'2c');l.addColorStop(1,c+'00');
 g.fillStyle=l;g.fillRect(-1,-1,2,2);pop()
}
function star(x,y,s,a=0,q=white,v=1){
 if(s<.5)return;
 at(x,y,a,s*.09*v,s*.1);
 D('M0 -10Q1 -1 10 0Q1 1 0 10Q-1 1 -10 0Q-1 -1 0 -10Z',q);
 pop()
}
function rosette(x,y,r,a,k=6){
 if(r<1)return;
 at(x,y,a,r/36);
 for(let j=0;j<k;j++){
  g.rotate(TAU/k);
  if(element==='ice'||element==='water'){
   D('M0 -4V-35M-7 -30L0 -23L7 -30M-10 -24L0 -15L10 -24',null,white,1.6);
   D('M0 -32L3 -37L0 -43L-3 -37Z',tint);
   D('M0 -9L7 -15L10 -5L0 -7',null,tint,1.1)
  }else{
   D('M-4 -20L-8 -27L0 -36L8 -27L5 -20L1 -26L0 -19Z',tint,white,1.2);
   D('M-12 -16L3 -14L-3 -9L12 -16',null,tint,1.4)
  }
 }
 star(0,0,10,-a);pop()
}
function sign(t,dir,arc){
 const a=inOut(t,0,.075,.165,.315);if(a<.01)return;
 const b=fast(u(t,0,.19)),r=18+23*b;
 at(0,-2,0,1,.24);alpha(a*.84);
 for(let j=0;j<2;j++)oval(0,0,(1.46+j*.27)*r,(1.46+j*.27)*r,null,j?white:tint,2);
 rosette(0,0,r*1.24,-t*1.75,arc?8:6);pop();
 // 袖口的符印压到握兵器的一侧，避开脸部。
 const x=dir*(26+9*b),y=arc?-44:-21-16*sin(PI*b);
 at(x,y,0,dir,1);alpha(a);
 halo(0,0,r*1.21,r*1.15,tint,.64);rosette(0,0,r*.57,t*3.4,arc?5:6);
 if(arc){
  D('M-5 18L-1 1L-9 3L8 -20L2 -4L10 -6Z',white,body,1.7)
 }
 for(let j=0;j<8;j++){
  const a=j*.785+2.43*t,d=10+23*(1-b);
  star(d*cos(a),d*sin(a),1+4*b,a,j%3?tint:white)
 }
 pop()
}
function speck(x,y,s,a,k){
 if(s<.14)return;
 at(x,y,a,s);
 if(element==='fire'||element==='shadow'){
  D('M-2 3Q-5 -1 0 -9Q-1 -3 3 -4Q6 2 0 4Z',tint);
  D('M-1 3L0 -3L2 2Z',white)
 }else if(element==='wind'){
  D('M-2 4Q-6 -3 5 -8Q7 -1 -2 4Z',tint);line(-3,6,3,-5,white,.7)
 }else{
  D('M-2 -2L2 -8L3 0L0 5Z',k%2?tint:body,white,.7);
  D('M-2 -2L2 -8L0 4Z',white)
 }
 pop()
}
function streaks(n,seed,v,h){
 if(v<=0||v>=1)return;
 at();alpha(1-soft(u(v,.36,1)));
 for(let j=0;j<n;j++){
  const f=hash(seed+j*211),b=hash(seed+j*59+17);
  const x=(2*f-1)*h*.58*v,y=h*(.91*v*v-(.64+b*.94)*v);
  if(j%4===0)star(x,y,8*(1-v),.72+v,tint);
  else speck(x,y,(1-v*.67)*(.55+b*.82),2*PI*f+v*5,j)
 }
 pop()
}
// 冰棱以尖部、厚腰、冰根三段拼合；破碎后各自带旋转、横向惯性与重力。
function prism(x,h,tilt,w,rise,split,seed,main){
 if(rise<.03||split>.98)return;
 const f=fast(min(1,rise*1.22))*(1+.051*sin(PI*rise)),d=split*split;
 at(x,0,tilt,w/34,f*h/126);alpha((main?.92:.8)*(1-soft(u(split,.42,.97))));
 at(0,split*24);
 D('M-17 1L-19 -39L-6 -34L1 -44L12 -42L18 -49L14 0Z',V(-45,3,mid,body,white),ink,1.1);
 D('M-17 1L-19 -39L-6 -34L-3 -36L-9 -4Z',tint);
 D('M-3 0L1 -44L12 -42L5 -8Z',body);
 D('M-16 0L-10 -25L-5 -9L-2 -28L3 -13L11 -32L14 -1Z',white+'a9');
 pop();
 at(-16*split,-64-26*split+d*51,-split*.41);
 D('M-18 -14L-5 -21L0 -15L10 -19L16 -16L18 15L12 22L1 20L-6 30L-19 25Z',mid,ink,.85);
 D('M-18 -14L-5 -21L0 -15L1 20L-6 30L-19 25Z',body);
 D('M-18 -14L-5 -21L-11 17L-19 25Z',tint);
 D('M0 -15L10 -19L6 7L1 20Z',tint+'95');
 D('M13 -15L16 -16L18 15L12 22Z',white);
 if(main){
  D('M-17 7L-2 -4L-5 2L12 -11L3 0L-15 12ZM-18 16L-8 11L-12 15L-18 18Z',white+'96');
  if(split>.015)D('M-19 25L-6 30L1 20L12 22L18 15M-14 -14L-1 -4L-6 0L10 6',null,white,1.6)
 }
 pop();
 at(split*(19+18*hash(seed)), -100-59*split+87*d,split*(.47+hash(seed)*.88));
 D('M-18 22L-16 4L4 -26L16 2L16 20L10 17L0 21L-5 15Z',body,ink,.95);
 D('M-16 4L4 -26L0 21L-5 15L-18 22Z',tint);
 D('M-16 4L4 -26L-6 9L-18 22Z',white);
 D('M4 -26L16 2L16 20L10 17L0 21Z',mid);
 D('M4 -26L13 4L10 17L6 13L4 6L0 21Z',body);
 D('M-17 3L4 -26L16 2M4 -26L1 3',null,white,1.82);
 D('M-11 12L3 -3L1 6Z',white+'aa');
 if(main&&rise>.37)star(4,-25,4+8*(1-split),.21);
 pop();pop()
}
function eruption(h,p,seed){
 // 同一地裂投影，非冰属性依材质改用火舌、流叶、金光或岩牙。
 const r=fast(u(p,0,.18)),s=soft(u(p,.44,.96)),a=hash(seed);
 if(r<.02||s>=1)return;
 if(element==='ice'||element==='earth'){
  prism(-14,h*.61,-.15,25,r,s,seed+4,false);
  prism(17,h*.71,.52,24,r,s,seed+7,false);
  prism(1,h,.15+a*.18,35+a*8,r,s,seed,true);
  prism(5,h*.39,.71,20,r,s,seed+64,false)
 }else{
  for(let k=-1;k<=1;k++){
   at(k*11,-s*h*.31,.13+k*.36+.12*sin(p*7+k),1-.19*abs(k),h*(1-.3*abs(k))*r/116);
   alpha((1-s)*.85);
   if(element==='fire'||element==='shadow'){
    D('M0 2Q-26 -7 -19 -63L-9 -43Q-16 -69 4 -119Q3 -76 19 -58L22 -79Q35 -23 0 2Z',V(-119,0,mid,body,tint,white),tint,1.5);
    D('M-6 -2Q-17 -20 -2 -65L3 -36L13 -48Q18 -13 -6 -2',white)
   }else if(element==='light'||element==='thunder'){
    D('M-7 0L-12 -72L-4 -66L3 -121L15 -63L8 -68L5 0Z',V(-121,0,tint,body,mid),tint,1.8);
    D('M3 -121L7 -68L3 -73L0 0L-4 -74L0 -72Z',white);star(0,-76,13)
   }else{
    D('M-4 0C-73 -43 44 -61 -2 -119C69 -63 -29 -30 11 1Z',V(-119,0,tint,body,mid),tint,2);
    D('M-1 -6C-36 -32 23 -39 16 -87C39 -53 -10 -34 -1 -6Z',white)
   }
   pop()
  }
 }
}

// 启动裂隙、拔起棱柱、飞溅细晶、主晶崩开与地面回雾分开计时。
function mist(q,n,side){
 if(q<=0||q>=1)return;
 at(0,-4,0,side,1);alpha(inOut(q,0,.24,.6,1));
 for(let j=0;j<4;j++){
  const b=hash(n*71+j),x=14*(j-1)+53*q*(b-.31),y=-9-(10+b*38)*q;
  halo(x,y,17+21*q,8+12*q,j%2?tint:white,.32);
 }
 at(17*q-14,-6-q*14,0,.58+q*.61,.41+q*.41);
 D('M-64 2Q-47 -5 -31 -3Q-22 -19 -4 -17Q3 -34 18 -25Q37 -31 42 -8Q63 -3 84 -2Q53 6 -12 1Z',white+'30');
 D('M-55 0Q-34 -7 -21 -5Q-11 -23 -1 -15Q12 -33 26 -16Q31 -7 20 -7Q15 -7 19 -13',null,white+'83',1.2);
 pop();pop()
}
function fracture(x0,x1,n,fade){
 const b=(x1-x0)/6;
 let y=0;
 g.beginPath();g.moveTo(x0,0);
 for(let i=1;i<=6;i++){
  const x=x0+i*b;y=i===6?0:(hash(397*n+i)-.5)*11;
  g.lineTo(x,y);
  if(i===3||i===5){
   g.lineTo(x+4,y+6);g.lineTo(x+16,y+3);g.lineTo(x+23,y+11);g.moveTo(x,y)
  }
 }
 at();alpha(fade);paint(null,ink,5.1);paint(null,tint,2.6);paint(null,white,1.1);pop()
}
function frost(e,t,range,targets,seed){
 const ticks=e.tech23?.times,columns=e.tech23?.shape==='pillar';
 const spread=u(t,ticks?.[0]??.18,ticks?.at(-1)??.65),reach=range*spread;
 const bands=ticks?.length||max(2,min(8,e.count|0||round(range/151))),spacing=range/bands;
 at(0,-3);alpha(inOut(t,.1,.19,.57,.95));
 halo(0,0,reach+19,19,body,.49);
 if(reach>0){
  oval(0,1,reach,10+spread*7,tint+'17',tint+'b0',1.4);
  oval(0,3,reach*.93,8+spread*6,null,white+'76',1.2);
 }
 pop();
 for(let side of [-1,1]){
  if(ticks&&side!==e.dir)continue;
  at(0,-2,0,side,1);
  const id=seed+(side+1)*173;
  for(let i=0;i<bands;i++){
   const d=max(0,min(spacing*(i+.48),range-72)),k=id+323*i;
   const slot=columns?min(2*i,2*(bands-i)-1):i;
   const delay=ticks?.[slot]??(.18+.47*d/range);
   const w=inOut(t,delay-.10,delay,delay+.18,delay+.43);
   if(w>.002)fracture(spacing*i,spacing*(i+1),k,w);
   // 每丛避开施法者脚下；冰面上的人物只让薄雾和碎冰掠过。
   const q=(t-delay)/.46;
   if(q<-.23||q>=1)continue;
   const h=(.91+.24*hash(k+311))*(i%2===0?146:168)*(i===0?.74:1);
   at(d,-1);
   if(q<0){
    alpha(u(q,-.23,0));halo(0,0,60,14,tint,.62);star(0,-1,6,.72,white,2);
    pop();continue
   }
   const flash=1-soft(u(q,.06,.45));
   halo(2,-17,73,58,body,.36*(1-q));halo(4,-5,54,19,tint,.66*(1-q));
   eruption(h,q,k);
   if(element==='ice'&&i>0){
    at(-spacing*.41,1);alpha(.79);
    const next=min(1,q+.13);
    prism(0,h*.49,.32,29,fast(u(next,0,.26)),soft(u(next,.49,1)),k+61,false);
    prism(-7,h*.36,-.16,22,fast(u(next,0,.26)),soft(u(next,.49,1)),k+73,false);pop()
   }
   mist(u(q,.06,.94),k,1);
   streaks(5,k,u(q,-.02,.72),h*1.35);
   if(q>.38)streaks(6,k+55,u(q,.38,1),h);
   if(flash>.004){
    at(0,-6);alpha(flash);
    D('M-51 3L-17 -5L-22 -19L-6 -9L-3 -36L9 -8L42 -22L24 -5L63 1Z',tint+'ba');
    D('M-36 3L-13 -2L-15 -10L2 -4L6 -17L11 -4L39 2Z',white);pop()
   }
   pop()
  }
  if(!columns&&spread>0&&t<.77){
   at(reach,-5);alpha(1-soft(u(t,.65,.77)));
   if(element==='ice'){
    const a=u(t,.18,.31);
    at(0,-4,-.13,a,.73+.12*sin(t*31));
    D('M0 6C-40 -36 -79 -23 -123 -18Q-36 -56 0 6',tint+'9f');
    D('M0 5Q-38 -18 -94 -10Q-31 -28 0 5M-21 -20L-58 -44L-37 -24Z',white);
    pop()
   }
   star(0,0,16,.05,white,2.32);halo(0,0,45,23,tint,.67);pop()
  }
  if(t>.12&&t<.44){
   const q=u(t,.12,.44);
   at(24,0);alpha(1-q);
   prism(0,49,.88,19,fast(u(q,0,.31)),soft(u(q,.47,.98)),id+388,false);
   streaks(5,id+293,q,71);pop()
  }
  pop()
 }
}
// 先在共用窄画布上画整片冰场，再一次性为角色留出透明区。
// 逐根调低透明度仍会在三四根冰柱叠加时盖住小型目标。
let strip,atlas;
function clearSpot(x,y,w,h,power){
 at(x,y,0,w,h);
 const core=g.createRadialGradient(0,0,0,0,0,1);
 core.addColorStop(0,'#000');core.addColorStop(.43,'#000e');core.addColorStop(1,'#0000');
 alpha(power);g.fillStyle=core;g.fillRect(-1,-1,2,2);pop()
}
function frostLayer(e,t,range,targets,seed){
 const dest=g,doc=g.canvas?.ownerDocument;
 if(!strip&&doc){
  strip=doc.createElement('canvas');strip.width=1536;strip.height=322;
  atlas=strip.getContext('2d');atlas.lineJoin=atlas.lineCap='round'
 }
 if(atlas&&range<=734){
  g=atlas;
  const w=min(768,Math.ceil(range*(e.tech23?1:sat((t-.03)/.47))+120));
  g.clearRect(768-w,0,w*2,322);
  at(768,277);frost(e,t,range,targets,seed);
  g.globalCompositeOperation='destination-out';
  clearSpot(0,-39,45,58,.91);
  clearSpot((e.dir<0?1:-1)*68,-19,44,32,.56);
  for(const a of targets){
   const x=a.x-e.x,y=a.y-e.y;
   if(y>92||y< -254||abs(x)>w+47)continue;
   clearSpot(x,y-37,53,58,.82);
   clearSpot(x,y-91,62,21,.95)
  }
  pop();g=dest;
  g.drawImage(strip,768-w,0,w*2,322,-w,-277,w*2,322)
 }else frost(e,t,range,targets,seed);
 // 命中霜花独立定位，兼容有高度差的踏板。
 let i=0;
 for(let a of targets){
  const dx=max(-range+3,min(range-3,a.x-e.x)),dy=a.y-e.y;
  let hit=.18+.47*min(1,abs(a.x-e.x)/range);
  if(e.tech23){
   hit=-1;
   for(let k=0;k<e.tech23.times.length;k++){
    const at=e.tech23.times[k];if(at>t)break;
    if(Tech23.inside(e,a,k))hit=at
   }
  }
  const q=u(t,hit,hit+.26);if(t<hit||q>=1)continue;
  at(dx,dy-7);alpha(.83*(1-q));
  halo(0,0,48,22,tint,.62);star(0,-6,23*(1-q),.73);
  oval(0,0,8+38*fast(q),3+7*q,null,white,1.6);
  const beat=(t-hit)*max(1,e.count|0)/.23;
  if(!e.tech23&&beat>=1&&beat<e.count)star(12*cos(2*floor(beat)),-15-13*(floor(beat)%2),10*(1-beat%1),.57);
  if(element==='ice')rosette(0,-7-23*fast(q),7+16*fast(q),q*1.3,6);
  streaks(5,seed*218+i++,q,90);pop()
 }
}
// 雷电主干离散成带棱角的短节。两个尺度的偏折共享落点，随时间小幅摆动。
// 同一路径先压暗底，再叠窄白芯，兼顾明亮雪地与暗色洞窟。
function flashPath(a,size,fade,progress=1,fork=false){
 if(fade<.006||progress<=0)return;
 const n=a.length/2-1,j=min(n,max(0,n*progress)),last=floor(j)*2;
 g.beginPath();g.moveTo(a[0],a[1]);
 for(let i=2;i<=last;i+=2)g.lineTo(a[i],a[i+1]);
 if(last<2*n)g.lineTo(mix(a[last],a[last+2],j%1),mix(a[last+1],a[last+3],j%1));
 const v=g.globalAlpha;
 g.globalAlpha=v*min(1,fade);
 if(!fork){paint(null,mid+'51',size*5.7);paint(null,body+'6b',size*3.32)}
 paint(null,ink+'b0',size*1.99);
 paint(null,body,size*1.68);
 paint(null,tint,size*1.18);
 paint(null,white,size*.56);
 g.globalAlpha=v
}
function lightning(x,y,X,Y,t,k,size,fade,lead=1,down=false){
 if(lead<=0||fade<.008)return;
 const d=hypot(X-x,Y-y),m=max(1,d),rx=(X-x)/m,ry=(Y-y)/m;
 if(d<2)return;
 const n=min(28,max(5,round(d/21))),width=min(37,d*.19),a=[x,y];
 for(let j=1;j<n;j++){
  const v=j/n,L=d*v;
  const wn=(hash(k+38*j)-.5)*1.31+.12*sin(t*46+j)+.25*sin(10*v+k*.16);
  const b=width*wn*min(1,4*v,5*(1-v));
  const w=L+(hash(771*k+j)-.45)*min(29,d/n*1.35);
  a.push(x+rx*w-ry*b,y+ry*w+rx*b-(down?0:min(29,.14*d)*sin(v*PI)))
 }
 a.push(X,Y);
 for(let j=2;j<n-1;j+=3){
  const progress=sat((lead*n-j)*.38);
  if(progress===0)continue;
  const dx=a[2*j],dy=a[j*2+1],b=(hash(35*j+k)>.5?1:-1);
  const length=width*(.84+hash(k*77+j)*1.37);
  const u=length*(rx*.64-ry*b),v=length*(ry*.64+rx*b);
  const tipX=dx+u,tipY=dy+v;
  const f=[dx,dy,dx+u*.4,dy+v*.4,dx+u*.27+ry*8,dy+v*.52-rx*8,
   dx+u*.56,dy+v*.73,dx+u*.86+rx*8,dy+v*.83+ry*8,tipX,tipY];
  flashPath(f,size*.47,fade*.88,progress,true);
  if(down){
   const p=dx+u*.56,q=dy+v*.73;
   flashPath([p,q,p+u*.24,q+7,p+u*.19,q+12,p+u*.38,q+23],size*.25,fade*.76,progress,true)
  }
 }
 flashPath(a,size,fade,lead);
 if(lead<1){
  const j=floor(lead*n)*2,x=mix(a[j],a[j+2],(lead*n)%1),y=mix(a[j+1],a[j+3],(lead*n)%1);
  star(x,y,3*size,t*7);halo(x,y,7*size,7*size,tint,.53)
 }
}
function trace(x,y,k,q,n){
 if(q<=0||q>=1)return;
 at(x,y-1);alpha((1-q)*.97);
 // 电灼焦痕留在目标脚下，退色先熄掉中心的亮线。
 oval(0,1,41,5,ink+'9e');
 for(let j=0;j<6;j++){
  const u=j*TAU/6+.12*k,dx=cos(u)*49,dy=sin(u)*11;
  poly([0,0,dx*.27,dy*.48,dx*.54+5,dy*.28,dx,dy],null,ink,3.4);
  poly([1,0,dx*.27,dy*.48,dx*.54+5,dy*.28,dx,dy],null,j%2?tint:body,1.25)
 }
 for(let j=0;j<3;j++){
  const a=hash(j*57+k);
  at((a-.5)*51,-12-56*q,.45*sin(7*q+j),.6+.6*q,.71+.46*q);
  alpha(.44*sin(PI*q));D('M0 0Q21 -11 6 -22T12 -58Q-12 -38 0 -22T0 0Z',ink);
  pop()
 }
 streaks(n,k,q,90);
 halo(0,-5,57,22,tint,.35);pop()
}
function impact(x,y,q,k){
 if(q<0||q>=1)return;
 const u=fast(q);
 at(x,y);alpha(1-soft(q));
 halo(0,0,55,62,body,.64);halo(0,0,26,26,tint,.58);
 for(let j=0;j<9;j++){
  const a=j*TAU/9+k*.033,dx=(23+56*u)*cos(a),dy=(23+56*u)*sin(a);
  const m=hash(k+j*82)*.58+.34;
  at(dx*m,dy*m,a+PI*.5,.77+.34*m,1-q);
  D('M-2 2L0 -18L3 4L0 11Z',j%2?white:tint);pop()
 }
 if(q<.31)star(0,0,24*(1-q*3.15),.54,white,1.21);
 oval(0,0,14+22*u,14+22*u,null,tint+'a5',1.2);
 if(element==='ice'||element==='light'||element==='shadow')rosette(0,0,22+21*q,q*PI,6);
 if(element==='fire'||element==='wind')streaks(10,k,q,107);
 pop()
}
function arc(e,t,range,targets,seed){
 const dir=e.dir<0?-1:1,n=targets.length;
 if(!n){
  // 无目标时在施法手一侧泄去余电，不在远处伪造命中。
  if(t<.45){
   const a=inOut(t,.07,.14,.22,.45);
   for(let k=0;k<3;k++){
    const v=min(.28*range,117-12*k);
    lightning(dir*34,-44,dir*(34+v),-42-47*k,t,seed+31*k,2.15,a,u(t,.1,.23))
   }
  }
  return
 }
 let ax=0,ay=-40;
 const step=.47/max(1,n-1);
 for(let k=0;k<n;k++){
  const a=targets[k],x=a.x-e.x,y=a.y-e.y-40,hit=e.tech23?.times?.[k]??(.18+step*k);
  const window=k===0?.109:min(hit-(e.tech23?.times?.[k-1]??(hit-step)),.132);
  const next=t-hit,advance=u(next,-window,0);
  const key=seed+111*k,power=1+.04*sin(28*t+k*2);
  const overlap=hypot(ax-x,ay-y)<25;
  // 已完成的一段留下细丝，下一次弹射点燃后一个节点。
  const life=inOut(next,-window,-window*.53,.062,.349);
  const ghost=inOut(t,hit,hit+.048,.644,.89)*.44;
  if(advance>0){
   const fade=max(ghost,life),size=(1.93+2.05*life)*power;
   if(overlap){
    // 目标重合时，朝左右交替挑起回勾电环返回同一目标。
    const dx=(k%2?1:-1)*dir*(58+14*hash(key));
    lightning(ax,ay,ax+dx,ay-82,t,key,3.25,life,sat(advance*2));
    lightning(ax+dx,ay-82,x,y,t,key+9,3.63,life,sat(advance*2-1))
   }else{
    lightning(ax,ay,x,y,t,key,size,fade,advance);
    if(life>.44){
     const b=(k%2?1:-1)*13*life;
     lightning(ax,ay+b,x,y,t,key+51,1.7,life*.62,advance)
    }
   }
   if(k===0)star(ax+dir*20,ay,14*life,.42);
   // 每次命中时竖电抵达 y−40，尾部连到脚下，起点渐变隐入空气。
   const repeat=k+1<n&&hypot(targets[k+1].x-a.x,targets[k+1].y-a.y)<26;
   const strength=repeat?1-soft(u(next,.22*step,step)):1;
   const down=u(next,-min(.063,window),0),burn=inOut(next,-.064,-.015,.043,.251)*strength;
   if(down>0&&burn>.006){
    const h=168+hash(73*key)*116;
    const bend=(hash(key+53)-.5)*84;
    const dx=x+bend,dy=y-h;
    at(dx,dy);alpha(burn);
    D('M-5 0L-3 -57L0 -88L6 -1Z',V(-88,0,tint+'00',tint+'27',tint));
    pop();
    lightning(dx,dy,x,y,t,key+884,(4.71+power*.71)*(.79+burn*.21),burn,down,true);
    if(next>0)lightning(x,y,x+5,y+37,t,key+14,3.52,burn,1,true);
    if(element==='light'||element==='shadow')rosette(dx,dy,26*burn,t*3.42,8)
   }
   if(next>=0&&strength>0){
    at(0,0);alpha(strength);
    impact(x,y,next/.23,key);
    trace(x,y+40,key,next/.38,7);pop()
   }
  }
  ax=x;ay=y
 }
}
function draw(c,e){
 const t=e.t;
 if(!(t>0&&t<1)||(e.type!=='frost'&&e.type!=='arc'))return;
 g=c;
 const isArc=e.type==='arc';
 element=Object.hasOwn(tones,e.element)?e.element:(isArc?'thunder':'ice');
 [tint,body,mid,ink,white]=tones[element];
 if(/^#[0-9a-f]{6}$/i.test(e.color))tint=e.color;
 const dir=e.dir<0?-1:1,range=max(1,e.range||490),seed=137+(e.job||0)*71+(e.id|0)*47;
 const targets=Array.isArray(e.targets)?e.targets:[];
 at(e.x,e.y);g.lineCap=g.lineJoin='round';alpha(inOut(t,0,.037,.887,1));
 sign(t,dir,isArc);
 if(isArc)arc(e,t,range,targets,seed);
 else{
  g.beginPath();g.rect(e.tech23&&dir>0?0:-range,-2048,e.tech23?range:range*2,4096);g.clip();
  frostLayer(e,t,range,targets,seed)
 }
 pop();window.Art23?.draw(c,e)
}
window.Sorcery={draw};
})();

