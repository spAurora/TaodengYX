// 桃灯夜行 · 云路与伏谷。远景沿用本作十二境绘卷，另绘山腹、飞阁、石窟与垂直云带。
;(()=>{
'use strict';
const {PI,sin,cos,floor,min,max,abs}=Math,TAU=PI*2,W=1280,H=720;
const area=[
 // 云顶，遥山，暗部，石壁，草木，阳面，幽光
 ['#744474','#d08585','#35293e','#86515a','#bb4569','#fbb59a','#ff867a'],
 ['#10294c','#5a98a2','#0d2b39','#28605c','#24654d','#abd57c','#93ffe0'],
 ['#4784bc','#f7cf81','#30273e','#7f5435','#c57629','#f0c363','#ffcf56'],
 ['#a66397','#efb4ac','#30223e','#715275','#3a8280','#eb9aa7','#ffaed6'],
 ['#17194d','#8b99cf','#191330','#453268','#824aba','#b8a1e4','#bc8cff'],
 ['#0a3b71','#43b9bd','#0b2336','#12617b','#ae4260','#73eada','#57fef7'],
 ['#932f41','#f59755','#301b2f','#9a4237','#a5402c','#f8b562','#ff9e43'],
 ['#456795','#b5c9dc','#152338','#385278','#5d86a7','#e0f6ff','#95d6ff'],
 ['#572339','#da6541','#210f23','#752131','#942f1e','#f58130','#ff5624'],
 ['#9780b6','#e4bfba','#163141','#487879','#438b6f','#ffe8b1','#b4ffe8'],
 ['#101349','#476188','#111732','#394776','#12667a','#75d5db','#64f4ea'],
 ['#381331','#9a4262','#220f24','#54233a','#a2283d','#f69161','#ed4250']
];
let c,z,deep,sky,haze,ink,rock,leaf,sun,lit,seed,key,slab,spots=[],wisps=[];
const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const paths=new Map();
function at(x,y,s=1,v=s,a=0){
 c.save();c.translate(x,y);if(a)c.rotate(a);c.scale(s,v)
}
function pop(){c.restore()}
function paint(q,b,w=1,p){
 if(q){c.fillStyle=q;p?c.fill(p):c.fill()}
 if(b){c.strokeStyle=b;c.lineWidth=w;p?c.stroke(p):c.stroke()}
}
function d(s,q,b,w){
 let p=paths.get(s);if(!p){p=new Path2D(s);paths.set(s,p)}
 paint(q,b,w,p)
}
function poly(a,q,b,w){
 c.beginPath();c.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);
 if(q)c.closePath();paint(q,b,w)
}
function line(x,y,u,v,q,w=1){c.beginPath();c.moveTo(x,y);c.lineTo(u,v);paint(null,q,w)}
function box(x,y,w,h,q){c.fillStyle=q;c.fillRect(x,y,w,h)}
function o(x,y,w,h,q,b,n=1,a=0){c.beginPath();c.ellipse(x,y,w,h,a,0,TAU);paint(q,b,n)}
function grad(x,y,X,Y,...a){
 let g=c.createLinearGradient(x,y,X,Y);a.forEach((q,i)=>g.addColorStop(i/(a.length-1),q));return g
}
const V=(y,Y,...a)=>grad(0,y,0,Y,...a);
function bloom(x,y,w,h,q,a=.5){
 at(x,y,w,h);c.globalAlpha*=a;
 const g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,q);g.addColorStop(.42,q+'74');g.addColorStop(1,q+'00');
 box(-1,-1,2,2,g);pop()
}
function gleam(k,x,y,s=1){
 const a=c.getTransform();
 spots.push({k,x:x*a.a+y*a.c+a.e,y:x*a.b+y*a.d+a.f,s:s*Math.hypot(a.a,a.b)})
}
function both(fn){for(let k of [-1,1]){at(0,0,k,1);fn(k);pop()}}
function lamp(x,y,s,q=lit){
 at(x,y,s);
 line(0,-37,0,29,ink,2);box(-5,-11,10,26,ink);
 o(0,0,9,12,q,ink,1.3);o(1,-1,4,10,'#ffecc088');box(-6,12,12,3,sun);
 bloom(0,0,47,53,q,.64);gleam(0,0,0,.7);pop()
}
function carving(x,y,s){
 at(x,y,s);
 for(const r of [68,52,40,35,18])o(0,0,r,r,null,lit,r===52?3:1.5);
 for(let j=0;j<12;j++){
  c.rotate(PI/6);d('M-9 -61L-6 -56L0 -65L6 -56L9 -61M0 -48L0 -43M-3 -43L3 -43',null,lit,2);
  if(!(j%2))d('M0 -33Q11 -29 0 -15Q-11 -29 0 -33Z',lit+'80',lit)
 }
 o(0,0,13,13,lit);bloom(0,0,118,118,lit,.48);gleam(0,0,0,1.4);pop()
}
function roof(x,y,s){
 at(x,y,s);
 d('M-143 -12Q-88 15 -24 -50L0 -61L24 -50Q88 15 143 -12L126 11Q0 35 -126 11Z',V(-56,24,rock,ink),ink,3);
 both(()=>{
  for(let j=1;j<=13;j++){
   const x=j*9.2;
   line(x*.57,-54+49*(1-(1-j/13)**2),x,22-j*j*.071,rock,2)
  }
  d('M0 -61Q65 -14 88 -11Q139 -2 146 -29Q155 -5 134 -1Q78 11 0 -54Z',ink,sun,1.5);
  d('M0 22Q117 21 139 7L123 19Q90 29 0 28Z',ink,sun,1.2);
  if(z===7)d('M0 -62Q95 13 140 -16',null,'#d3e6f0',6)
 });
 line(0,-94,0,-58,ink,5);o(0,-82,6,9,sun,ink,1.2);pop()
}
function temple(x,y,s,n=2){
 at(x,y,s);
 for(let j=n-1;j>=0;j--){
  at(0,-j*76,1-j*.115,1);
  box(-87,-90,174,94,V(-92,0,ink,rock,ink));
  for(let k=-4;k<=4;k++){
   const x=k*18;
   box(x-7,-63,14,53,k%3?sun+'92':lit+'bb');
   line(x,-63,x,-9,ink,2)
  }
  for(const h of [-59,-50,-19,-12,-5])box(-92,h,184,4,ink);
  both(()=>{box(85,-83,9,94,ink);lamp(106,-43,.88)});
  roof(0,-89,1);
  pop()
 }
 pop()
}
function trunk(x,y,s,flip=1){
 at(x,y,s*flip,s);
 d('M-26 9Q-2 -9 -34 -65L-80 -86L-39 -79L-54 -131L-107 -154L-44 -138L-51 -184L-27 -123L-18 -83L8 -118L6 -162L34 -202L20 -137L60 -150L104 -186L79 -143L31 -123L-5 -69L21 -64L96 -106L51 -58L-4 -47L14 0Z',ink);
 d('M-17 -4Q-11 -10 -27 -62M-25 -88L-43 -133M-16 -75L8 -118L11 -157M7 -58L55 -70',null,rock,3);
 for(let [x,y,a] of [[34,-189,1.1],[-73,-156,.93],[80,-146,.95],[-60,-95,.77],[56,-94,.8]]){
  at(x,y,a);
  for(let k=0;k<50;k++){
   const u=rnd()*126-63,b=(rnd()-.64)*28+u*u*.004,r=rnd()*11+5;
   o(u,b,r*1.4,r,leaf,ink+'66',.8);
   if(rnd()<.75)o(u-4,b-4,9,4,sun+'6f')
  }
  for(let k=0;k<68;k++)o(rnd()*130-65,rnd()*26-23,4,2,k%4?sun+'8e':ink+'af',null,1,rnd()*1.4-.7);
  pop()
 }
 pop()
}
function spire(x,y,s){
 at(x,y,s);
 d('M-82 6L-58 -201L-31 -322L-16 -308L8 -375L35 -332L42 -251L68 -206L74 -97L101 0Z',V(-366,0,rock,ink));
 d('M-57 -188L-31 -322L-16 -308L8 -375L12 -345L-19 -207L-16 -271Z',sun+'55');
 d('M-48 -146L-27 -247L-37 -98L-8 -165L-16 -16M15 -292L27 -70L37 -118L48 -52',null,ink+'9d',5);
 pop()
}
// 特征轮廓随区域变化；洞中同一物候以发光菌、岩根、晶柱等形式重现。
function emblem(x,y,s,dir){
 at(x,y,s*dir,s);
 switch(z){
  case 0:
   trunk(0,0,1);
   for(let k of [-1,1])lamp(66*k,-86,.94);
   break;
  case 1:
   for(let k=-3;k<=3;k++){
    at(k*19,0,1,1,k*.094);
    for(let j=0;j<5+abs(k);j++){
     box(-6,-j*45-45,12,46,ink);box(-5,-j*45-44,4,43,leaf);box(-7,-j*45-45,15,4,sun+'a8');
     if(j>=3)for(let h=0;h<7;h++){
      at(0,-j*45-40,1,1,(h-4)*.41);
      d('M0 0Q23 -22 61 -15Q18 -8 0 0',h%2?ink:leaf);pop()
     }
    }
    pop()
   }
   break;
  case 2:
   line(-60,0,4,-162,ink,17);line(60,0,4,-162,ink,17);gleam(1,0,-143,1.02);
   for(let j=-4;j<=4;j++){
    at(j*24,0,1,1,j*.12);
    line(0,0,0,-114,rock,3);
    for(let k=0;k<7;k++)o(k%2?7:-6,-94-k*9,6,13,sun,rock,1,k%2?.6:-.6);
    pop()
   }
   break;
  case 3:
   for(let k of [-1,1]){
    line(k*43,0,k*100,-113,ink,9);o(k*99,-115,85,21,leaf,ink,2,k*.25)
   }
   line(0,-35,0,-96,leaf,12);
   for(let k of [-3,3,-2,2,-1,1,0]){
    at(0,-60,1,1-abs(k)*.06,k*.45);
    d('M0 0Q-80 -43 0 -154Q80 -43 0 0Z',V(-153,0,lit,leaf,ink),sun,1.8);
    d('M1 -12Q-15 -58 0 -140',null,sun+'79',2.2);pop()
   }
   gleam(0,0,-110,1.7);break;
  case 4:
   for(let [a,b] of [[-57,.83],[52,1.27],[107,.49],[-100,.43]]){
    at(a,0,b);
    d('M-29 5Q5 -110 -19 -144H22Q8 -78 30 1Z',grad(-23,0,23,0,ink,rock,sun,rock));
    o(0,-137,92,21,lit);
    for(let h=-8;h<=8;h++)line(h*11,-139,h*6,-119,rock,1.6);
    d('M-102 -135Q-25 -260 16 -232Q32 -226 102 -135Q14 -148 -102 -135Z',V(-232,-133,sun,rock,ink,lit),ink,2);
    for(let i=-3;i<=3;i++)o(i*17,-176+2.1*i*i,10,6,lit+'dc');
    bloom(0,-136,145,50,lit,.53);gleam(0,0,-139,1.2);pop()
   }
   break;
  case 5:{
   const p='M-18 2Q29 -124 -51 -178L-56 -241M-10 -116Q14 -174 64 -174L91 -235M59 -172L40 -206M68 -190L109 -185L132 -224M-44 -173L-90 -149L-119 -186M0 -66L52 -58L100 -120M-46 -201L-9 -237L-3 -263';
   d(p,null,ink,22);d(p,null,leaf,16);at(-4,-2);d(p,null,sun+'6b',4);pop();
   for(const [a,b] of [[-56,-241],[91,-235],[-119,-186],[132,-224]]){
    o(a,b,11,14,lit);bloom(a,b,35,49,lit,.57)
   }break
  }
  case 6:
   d('M-97 0L-68 -205H71L92 0Z',grad(-90,0,90,0,rock,sun,rock,ink),ink,4);
   for(let j=-3;j<=3;j++){
    box(j*23-9,-232,18,28,rock,ink);box(j*18-5,-176,10,36,ink)
   }
   for(let h=0;h<10;h++)box(-70-h*2,-211+h*21,140+h*4,4,ink+'7a');
   line(0,-200,0,-318,ink,8);gleam(2,0,-319,1);break;
  case 7:
   for(let j=-1;j<=1;j++){
    at(j*100,0,1,1-abs(j)*.42);
    for(let k=0;k<5;k++){
     at(0,-k*52-22,1-k*.15);
     d('M-112 0L-65 -52L-81 -49L0 -190L84 -48L61 -55L113 0L50 -17L31 -5L0 -10L-45 3L-56 -12Z',V(-170,0,leaf,ink));
     d('M-87 -62Q-24 -85 0 -192Q31 -83 86 -62Q57 -73 31 -55L13 -64L-20 -56L-39 -68Z',V(-169,-56,leaf,sun));pop()
    }
    pop()
   }
   break;
  case 8:
   spire(-56,1,.61);spire(27,0,.89);
   d('M35 -324L30 -233L9 -145L35 -102L26 -5M10 -148L-9 -166L-36 -196L-23 -219',null,lit,5);
   bloom(10,-145,102,160,lit,.48);gleam(0,18,-145,1.7);break;
  case 9:case 10:case 11:
   temple(0,0,z===11?1:.91,z-8);
   if(z===9)trunk(87,0,.49,1);
   if(z===10)for(let k=-2;k<=2;k++)lamp(k*70,-124-abs(k)*35,1.48);
   if(z===11)carving(0,-118,.49)
 }
 pop()
}

function rockEdge(x,y,s,h){
 at(x,y,s,h);
 d('M-190 -31L-147 -41L-71 -27L-24 -39L108 -27L153 -54L187 -18L152 63L114 90L95 164L64 172L48 251L21 226L-12 342L-43 261L-74 222L-104 117L-152 84Z',V(-50,340,rock,ink,rock,ink),ink,3);
 for(let j=-7;j<=7;j++){
  const a=j*23,len=(332-abs(j)*34)*(.65+.36*rnd()),r=rnd()*22-12;
  poly([a-19,-24,a+17,-17,a*.87+10,len*.58,a*.6+r,len,a*.76-15,len*.46],V(0,len,rock,j%3?ink:rock,ink),ink+'92',1);
  poly([a-15,-18,a+7,-12,a*.78,len*.36,a*.60+r,len],sun+(deep?'1a':'39'));
  line(a+6,32,a*.8+6,len*.41,rock,2);
  for(let n=0;n<9;n++){
   const t=.7*rnd(),x=a*(1-.33*t)+rnd()*18-9,y=t*len,h=6+rnd()*41;
   line(x,y,x-a*.0008*h,y+h,n%3?ink+'70':sun+'35',.6+rnd()*2.6)
  }
 }
 for(let i=0;i<95;i++){
  let a=rnd()*300-150,b=rnd()*19-37;
  o(a,b,12+rnd()*17,10+rnd()*9,deep?rock:leaf,ink+'63');
  if(i%2)o(a,b-9,rnd()*16+6,4,sun+'52');
  for(let k=0;k<4;k++)o(a+rnd()*17,b-rnd()*14,2+rnd()*5,1+rnd()*2,k%3?ink+'5a':sun+'99',null,1,rnd()-.5)
 }
 if(!deep)for(let j=0;j<13;j++){
  let a=rnd()*300-152,b=35+rnd()*174;
  line(a,-16,a,b,leaf,2);
  for(let k=-2;k<5;k++)o(a+k%2*4,b-10-k*7,4,10,k%2?rock:leaf,null,1,k%2?.6:-.5)
 }
 pop()
}
function crystal(x,y,s,a){
 at(x,y,s,s,a);
 d('M-24 0L-19 -101L2 -151L22 -95L28 0Z',V(-142,0,lit,rock,ink),ink,2);
 d('M2 -150L-2 -94L22 -95ZM-19 -101L-1 -94L-8 -5Z',sun+'77');
 d('M2 -146L-2 -94L-8 -22M-17 -99L-2 -94L22 -95',null,lit,2);pop()
}
// 新中景用两处关键高度和一条过渡带构图。低处依托原画中的村镇、山水，
// 高处按各境传说单独建造天庭、海兽或洞中遗物。所有轮廓都在可站立的场景之前。
function cord(x,y,X,Y,sag,n=0){
 const cy=(y+Y)*.5+2*sag;
 c.beginPath();c.moveTo(x,y);c.quadraticCurveTo((x+X)*.5,cy,X,Y);paint(null,ink,3);
 for(let j=1;j<=n;j++){
  const q=j/(n+1);
  lamp(x+(X-x)*q,y+(Y-y)*q+4*sag*q*(1-q)+13,.52)
 }
}
function leafSpray(x,y,n,s=1){
 at(x,y,s);
 for(let j=0;j<n;j++){
  let u=rnd()*290-145,v=sin(u*.023)*11+rnd()*27;
  o(u,v,14+rnd()*24,9+rnd()*10,j%4?leaf:rock);
  for(let k=0;k<5;k++)o(u+26*rnd()-13,v-12*rnd(),2+5*rnd(),2,k%2?sun+'91':ink+'92',null,1,rnd()*PI-1.2)
 }
 pop()
}
function tassel(x,y,s){
 at(x,y,s);
 line(0,0,0,49,ink,4);line(0,0,0,49,sun,1.7);
 d('M0 34L14 47L0 67L-14 47Z',leaf,sun,2);
 o(0,48,6,6,lit);box(-4,66,8,8,sun);
 d('M-4 74L-12 143L0 136L10 143L5 74Z',V(70,144,leaf,lit,rock),ink,1.8);
 line(-1,75,-4,136,sun,1.5);pop()
}
function canopy(x,y,s,a,veil=false){
 at(x,y,s,s,a);
 if(veil){
  for(let k=-7;k<=7;k++){
   const x=k*19,h=120+82*rnd();
   c.beginPath();c.moveTo(x,0);c.bezierCurveTo(x-45,90,x+47,110,x-12,h);paint(null,lit+'b8',k%2?1.2:3);
   o(x-12,h,3,7,lit);gleam(4,x-12,h,.55)
  }
 }else line(0,-115,0,86,ink,6);
 o(0,-9,177,31,lit+'8e',ink,2);
 for(let j=-10;j<=10;j++)line(0,21,17*j,-10,ink+'85',2);
 const profile=j=>[j*16,-5-(j%2===0?10:0)-j*j*.1];
 for(let j=-11;j<11;j++){
  const [x,y]=profile(j),[X,Y]=profile(j+1);
  c.beginPath();c.moveTo(0,-123);c.quadraticCurveTo(x*.84,-91,x,y);
  c.lineTo(X,Y);c.quadraticCurveTo(X*.84,-91,0,-123);
  paint(V(-124,-13,sun,j%3?leaf:rock,lit),ink+'8a',1.7);
  if(!(j%3))o(.72*x,-66+cos(j)*5,5,5,sun)
 }
 if(!veil){o(0,-126,12,10,lit,ink,2);line(0,-131,0,-148,sun,4)}
 bloom(0,0,205,56,lit,.43);gleam(0,0,0,1.1);pop()
}
function roots(x,y,s){
 at(x,y,s);
 for(let k=-2;k<=2;k++){
  at(k*49,0,1,.7+rnd()*.61,-k*.25);
  d('M-48 -17Q-66 107 -5 132Q47 166 8 238T21 357Q-3 298 31 247C95 116 -31 108 18 0Z',V(0,337,ink,rock,ink),ink,3);
  d('M-38 0Q-54 83 -14 116Q53 158 33 199Q11 246 4 267',null,sun+'56',4);
  for(let j=0;j<6;j++){
   at(7,100+25*j,j%2?-1:1,1);
   d('M0 0Q53 -13 71 37Q87 94 136 103M57 19Q103 26 118 68M93 75Q110 102 98 142',null,ink,3);
   o(100,80,9,21,leaf,null,1,-.7);pop()
  }
  pop()
 }
 pop()
}
function bridge(x,y,s){
 at(x,y,s);
 d('M-331 7Q0 -343 331 7L322 63Q0 -255 -322 63Z',V(-175,64,rock,ink),ink,4);
 for(let j=-15;j<=15;j++){
  const x=j*21,y=x*x*.001604-164;
  line(x,y,x*.965,y+46,ink,2);
  if(!(j%2)){
   line(x,y+3,x,y-37,ink,7);o(x,y-36,6,7,sun,ink,1);
   if(abs(j)%8===4)lamp(x,y-63,1.1)
  }
 }
 d('M-330 -29Q0 -379 330 -29M-331 3Q0 -347 331 3',null,ink,8);
 d('M-330 -29Q0 -379 330 -29M-331 3Q0 -347 331 3',null,sun,2);pop()
}
function barque(x,y,s,broken=false){
 at(x,y,s,s,broken?.31:0);
 both(k=>{
  at(k===1?38:66,0,k===1?1:.71,k===1?1:.71);
  line(0,-346,0,-8,ink,10);
  if(!broken){
   d('M4 -307Q91 -307 132 -348Q202 -222 187 -96L-29 -56Q14 -154 4 -307Z',grad(-10,0,188,0,rock,sun,leaf,rock),ink,3);
   for(let j=0;j<8;j++){
    let r=j/7;
    line(3-29*r*r,-305+242*r,135+54*(1-(1-r)**3),-337+237*r,ink,3)
   }
   o(93,-207,49,49,ink+'5a',sun,3);
   d('M57 -194Q116 -225 93 -250Q121 -235 121 -208L135 -215L107 -183L67 -181L86 -192Z',lit);
   cord(0,-306,237,-52,24)
  }else{
   d('M4 -307L86 -328L122 -193L83 -216L87 -171L70 -142L61 -190L53 -156L28 -218L2 -190Z',V(-328,-133,rock,ink),ink,3);
   d('M120 -193L154 -135L99 -99M12 -206L-97 -24',null,rock,5)
  }
  pop()
 });
 temple(-122,-45,.65,1);
 d('M-279 -123C-121 -44 180 -73 283 -142L229 -83L209 -92Q198 -24 140 4L-172 10Q-248 -10 -279 -123Z',V(-123,10,rock,ink),ink,4);
 d('M-265 -102Q0 -31 248 -108M-202 -36Q23 -6 200 -53',null,sun,3);
 for(let j=-4;j<=4;j++)o(j*42,-46-j*j*.91,10,10,ink,sun,2);
 if(!broken){
  gleam(2,38,-346,.85);for(let j of [-228,-170,211,79])lamp(j,-114,.96);
  for(let j of [-79,0,74])tassel(j,0,.67)
 }else{
  for(let k=-2;k<=2;k++)crystal(k*99,-12,.53+.3*rnd(),k*.22)
 }
 pop()
}
function frost(x,y,s){
 at(x,y,s);
 both(()=>{
  for(let k=0;k<5;k++){
   at(57+k*57,95-43*k,1,1,k*.16);
   crystal(3,-22,1.68-.18*k,-.15);crystal(23,-48,1.16,.42);
   d('M-36 -79L-41 -18L-26 114L-21 -4L7 223L17 -4L43 126L37 -81Z',V(-70,207,leaf,rock,ink+'00'),sun+'95',2);
   pop()
  }
 });
 temple(0,-36,1.29,3);bloom(0,4,383,72,lit,.49);pop()
}
function silo(x,y,s){
 at(x,y,s);
 box(-91,-137,182,152,grad(-92,0,92,0,ink,rock,sun,rock,ink));
 for(let i=-8;i<=8;i++)line(i*11,-134,i*11,11,ink+'b2',1.8);
 for(let j=-2;j<=2;j++)box(-95,-64+j*29,190,9,ink);
 d('M-124 -127Q-12 -276 0 -258Q25 -245 124 -127Q0 -94 -124 -127Z',V(-253,-116,rock,sun,leaf),ink,4);
 for(let i=-19;i<=19;i++)line(0,-252,6*i,-107-i*i*.052,ink+'5e',1.5);
 for(let j of [-1,1])lamp(j*92,-93,1.17);pop()
}
function kiln(x,y,s){
 at(x,y,s);
 for(let j of [-1,1]){
  for(let i=0;i<24;i++){
   at(j*(138+i*12),-46-i*16,.76,1,.62);
   o(0,0,i%2?12:6,22,null,ink,8);o(0,0,i%2?12:6,22,null,sun+'8f',2);pop()
  }
 }
 d('M-153 -96H151L164 -62Q181 95 0 161Q-181 91 -169 -64Z',grad(-175,0,175,0,ink,rock,ink,rock,ink),ink,5);
 for(let j=-5;j<=5;j++)line(j*26,-63,j*12,122-abs(j)*5,ink,7);
 d('M-179 -91Q0 -68 179 -91L171 -45Q0 -22 -172 -45ZM-159 -9Q2 7 158 -9L140 24Q0 41 -142 24Z',rock,ink,4);
 o(0,-94,179,38,lit,ink,5);bloom(0,-88,282,131,lit,.81);
 for(let j=-2;j<=2;j++){
  at(j*55,-95,.4,.6+rnd()*.57);
  d('M-72 -10Q-48 -93 -74 -121L-35 -92L6 -208Q37 -137 14 -80L71 -133L57 0Z',V(-209,-40,leaf,lit,'#ffd993'));
  gleam(0,0,-80,1.83);pop()
 }
 carving(0,2,1.26);
 d('M-48 136H43L28 205L59 470H-75L-11 220Z',V(149,461,lit,sun,lit+'00'));
 gleam(3,1,149,1.3);pop()
}
function giantWhale(x,y,s,skeleton){
 at(x,y,s);
 if(!skeleton){
  d('M-172 -27C-26 -118 178 -125 244 -59Q316 22 174 77Q56 131 -56 59L-212 -3Q-329 57 -391 18L-315 -8L-284 -42Q-380 -67 -379 -150Q-329 -86 -240 -87L-200 -25Z',V(-128,115,leaf,rock,ink),ink,5);
  d('M240 -48Q268 4 116 22Q33 34 -46 18Q111 134 227 37Q272 3 240 -48',V(-46,112,lit,rock));
  d('M77 -8Q188 -41 255 -11M18 29Q198 98 246 12M70 42Q189 65 232 27M13 -78L-41 -137L72 -89',null,sun+'81',3);
  for(let j=0;j<89;j++)o(rnd()*238-103,-71+rnd()*48,rnd()*6+1,1.9,sun+'71');
  d('M56 3Q13 87 -115 108Q-45 74 -62 12Z',V(3,108,ink,leaf),ink,3);
  temple(-34,-82,.56,2);lamp(-18,110,1.4)
 }else{
  // 骨桥由背脊逐节转入肋弓。
  d('M-446 -3Q-98 -159 180 -10',null,ink,29);
  d('M-446 -3Q-98 -159 180 -10',null,sun,12);
  for(let j=0;j<14;j++){
   const x=-388+39*j;
   at(x,-75+(x+119)**2*.00078,.64+.36*sin(j*.22),.76+.36*sin(j*.22),-.64+j*.092);
   d('M-17 -17L0 -48L14 -17L9 5Q-82 73 -14 211Q-120 101 -20 10ZM6 -3Q63 42 29 171Q108 69 19 -6Z',V(-38,205,sun,rock,leaf),ink,3);
   pop()
  }
  at(191,16,1);
  d('M-68 -16L-114 -132L-61 -98L-10 -135L-20 -68Q31 -60 45 -32L148 14L123 60L82 58L42 76L52 40L-5 23L-73 45Z',V(-132,55,sun,rock),ink,4);
  d('M-12 -32L41 -14L11 15L-24 10ZM96 10L129 22L107 36Z',ink);
  for(let i=0;i<5;i++)poly([51+i*16,57,55+i*16,79,62+i*16,57],sun,ink,1);
  pop()
 }
 const a=skeleton?193:182;o(a,-5,12,10,lit);bloom(a,-5,74,74,lit,.75);gleam(0,a,-5,1.1);pop()
}

function scarecrow(x,y,s){
 at(x,y,s, s, -.14);
 line(0,-68,0,263,ink,22);line(-182,4,174,-12,ink,19);
 for(let j of [-1,1]){
  at(j*150,4,j,1);for(let a=-7;a<8;a++)line(0,0,61+rnd()*18,a*6,sun,2.6);
  box(4,-12,14,29,leaf);pop()
 }
 d('M-144 -34L-58 -28Q-4 -72 39 -31L144 -26L133 73L74 55L83 157L40 136L34 186L-26 138L-68 171L-57 43L-130 98Z',V(-42,186,leaf,rock,ink),ink,4);
 d('M-130 -9L-119 67M134 -6L119 57M-28 21L23 130M49 -8L-18 76',null,sun,5);
 o(-6,-74,66,62,V(-130,-13,sun,rock),ink,4);
 d('M-63 -80Q-19 -37 9 -64L56 -78L39 -48L-47 -42Z',ink);
 for(let a of [-27,22]){o(a,-62,8,8,lit);gleam(0,a,-62,.56)}
 d('M-121 -74L-14 -181L107 -86L46 -68L-81 -57Z',V(-177,-57,sun,leaf,rock),ink,4);
 for(let j=-8;j<=8;j++)line(-14,-171,j*13,-70+7*cos(j*.2),ink+'82',2);
 d('M-45 -13Q-144 -18 -167 -89L-140 -63L-128 -87L-100 -44L-39 -29Z',leaf,sun,1.9);pop()
}
function bronze(x,y,s,mask){
 at(x,y,s);
 if(mask){
  // 两侧兽首共用一只额间眼，外圈可见断开的铜钉。
  both(()=>{
   d('M0 -152L41 -134L117 -200L119 -148L175 -158L141 -47L162 48L107 95L66 154L0 141Z',grad(0,0,165,0,rock,leaf,ink),ink,5);
   d('M4 -28L26 -72L108 -88L136 -128L122 -31L97 8L56 23L9 -5Z',ink,sun,4);
   d('M27 -29L64 -47L110 -60L84 -17L48 -10Z',lit,sun,3);
   d('M40 67L98 35L84 78L49 101L29 62L8 89M35 -91L93 -105L84 -127L60 -113M15 124H63',null,sun,5);
   o(62,-32,6,14,ink);gleam(0,62,-33,1.3);tassel(142,31,.76)
  });
  carving(0,-108,.55);d('M-23 18L0 -34L28 20L0 55Z',ink,sun,4)
 }else{
  o(0,0,185,185,grad(-182,-182,182,182,rock,sun,rock,ink),ink,7);
  o(0,0,155,155,V(-146,170,ink,rock,ink),lit,3);
  for(let j=0;j<20;j++){
   c.rotate(PI/10);d('M-22 -169L0 -180L22 -169L0 -164Z',ink);
   o(0,-170,3,3,sun)
  }
  // 镜中有一座倒过来的街市，仅装在圆镜之内。
  at(0,0);c.beginPath();c.arc(0,0,144,0,TAU);c.clip();
  both(k=>{
   at(0,10,1,k);temple(2,0,.54,3);trunk(-94,0,.45);temple(111,0,.45,1);pop()
  });
  box(-155,0,310,142,V(0,144,ink+'34',lit+'58'));
  d('M-146 17L-7 -156H20L-125 52ZM-121 73L69 -165H89L-114 103Z','#f6ecff42');
  for(let i=0;i<20;i++){
   const x=rnd()*227-119,y=4+rnd()*111;
   line(x,y,x+rnd()*63,y,sun+'87',2)
  }
  pop();tassel(0,181,.92)
 }
 bloom(0,0,268,257,lit,.14);pop()
}
function scales(x,y,s){
 at(x,y,s);
 cord(0,-405,0,-80,0);
 line(-254,-45,254,-111,ink,18);line(-254,-51,254,-117,sun,4);
 o(0,-80,28,28,ink,sun,4);o(0,-80,13,13,lit);gleam(0,0,-80,2);
 for(let j=-11;j<=11;j++){
  const a=j*21;line(a,-77-a*.13,a,-77-a*.13+(j%4?8:17),lit,2)
 }
 for(let k of [-1,1]){
  const x=k*211,y=-83-x*.13;
  at(x,y);
  for(let j of [-87,87])line(0,0,j,209,ink,4);
  d('M-109 204H110Q61 295 -74 247Z',V(203,254,lit,rock,ink),ink,5);
  if(k===1)lamp(0,124,4.82);
  else{
   for(let j=-1;j<=1;j++){
    at(31*j,175,-.72,.72,j*.55);
    d('M-18 -14Q-30 -45 -11 -56Q8 -67 23 -46L20 -11L13 17L-12 17L-12 3Z',V(-57,14,sun,rock),ink,3);
    o(10,-19,7,12,ink);o(-8,-19,7,11,ink);pop()
   }
  }
  tassel(0,250,.86);pop()
 }
 pop()
}
function board(x,y,s){
 at(x,y,s,s,.18);
 box(-160,-160,320,320,grad(-161,-160,151,157,ink,rock,ink));
 for(let i=-7;i<=7;i++){
  line(i*20,-141,i*20,141,lit+'bd',1.7);
  line(-141,i*20,141,i*20,lit+'bd',1.7)
 }
 for(let j=0;j<58;j++){
  const a=20*(floor(rnd()*13)-6),b=20*(floor(rnd()*13)-6);
  o(a,b,9,9,j%2?ink:sun,ink,2);o(a-3,b-4,3,2,'#ffffff6f')
 }
 pop();
 for(let j=0;j<17;j++){
  const a=211*cos(j*TAU/17),b=211*sin(j*TAU/17);
  o(a,b,17,17,j%2?ink:lit,rock,3);
  if(j%2)gleam(0,a,b,.59)
 }
}
function bell(x,y,s){
 at(x,y,s);
 both(()=>{
  cord(37,-118,211,-431,31);
  d('M0 -150L53 -145L71 -105Q139 -98 124 -26L163 99L191 151Q112 111 0 137Z',grad(0,0,194,0,rock,ink,leaf,rock,ink),ink,5);
  d('M0 -108H63L107 -65H0M0 63L142 56M0 91L151 76M0 108L159 88',null,sun,4);
  for(let j=0;j<3;j++)for(let i=0;i<4;i++)o(78+j*14,-42+i*21,6,7,sun,ink,2);
  tassel(154,95,.78)
 });
 o(0,132,178,26,ink,sun,4);
 line(0,140,0,183,lit,10);o(0,180,20,25,lit,ink,2);
 bloom(0,172,123,156,lit,.44);gleam(0,0,181,1.32);
 carving(0,-5,.95);pop()
}
function rosette(x,y,s,star=false){
 at(x,y,s);
 for(let j=0;j<12;j++){
  c.rotate(PI/6);
  d('M-8 -60Q-93 -98 0 -217Q82 -123 9 -63Z',V(-222,-52,star?lit:leaf,rock,ink),sun,3);
  d('M0 -74L0 -191L25 -119L-3 -86L-20 -133L0 -181',null,sun+'aa',2.4)
 }
 carving(0,0,1.08);
 pop()
}
function silk(x,y,s){
 at(x,y,s);
 // 桃枝风筝的双翼带有剪纸鱼鳞。
 both(()=>{
  d('M0 -68Q66 -183 212 -132L171 -113L241 -59L193 -57L213 -22L128 -32L61 40L0 147Z',V(-151,142,leaf,sun,leaf,rock),ink,4);
  d('M0 -59Q113 -142 168 -69Q119 -63 80 -16L4 89Z',leaf,ink,3);
  d('M0 144L0 -61L208 -28M7 91Q68 11 130 -34L185 -43',null,ink,5);
  o(76,-69,35,35,ink,sun,5);o(76,-69,24,24,lit);o(66,-65,11,14,ink);
  for(let j=0;j<8;j++){at(76,-69,1,1,j*PI/4);o(43,0,6,5,sun);pop()}
  d('M39 82Q131 108 102 195T139 289L121 292Q76 295 82 197T29 99Z',leaf,sun,1.7);
  tassel(115,287,.59)
 });
 carving(0,12,.63);pop()
}
function beadLamp(x,y,s){
 at(x,y,s);
 o(0,0,127,168,V(-169,170,ink,leaf,lit,leaf,ink),ink,4);
 for(let j=-4;j<=4;j++){
  c.beginPath();c.moveTo(j*13,-155);c.bezierCurveTo(j*40,-103,j*40,103,j*13,155);paint(null,ink,4)
 }
 for(let a of [-1,1]){
  box(-73,a*158-9,146,18,ink);box(-69,a*158-3,138,7,sun);
  for(let j of [-1,1])lamp(j*157,a*65,.91)
 }
 o(0,0,67,67,ink,lit,4);carving(0,0,.86);
 for(let j=-2;j<=2;j++)tassel(j*28,171,j?.56:.93);
 bloom(0,0,261,263,lit,.29);gleam(0,0,0,2.14);pop()
}
// 大型地标落在攀爬路线之间；每幅两侧用规模更小的剪影收口。
function landmark(x,y,s){
 at(x,y,s);
 if(deep)switch(z){
  case 0:bronze(0,0,1,false);break;
  case 1:roots(-65,-183,1.28);roots(87,-203,1.47);carving(6,11,1.32);break;
  case 2:scarecrow(-7,4,1.14);break;
  case 3:barque(-25,114,.93,true);break;
  case 4:canopy(-139,97,.77,-.3,true);canopy(125,-118,.85,.39,true);canopy(8,-36,1.26,0,true);break;
  case 5:giantWhale(0,0,.95,true);break;
  case 6:bronze(0,0,1.2,true);break;
  case 7:at(0,41,1,-1);frost(0,-25,.91);pop();break;
  case 8:kiln(0,2,1.22);break;
  case 9:board(0,0,.98);break;
  case 10:scales(0,-11,1);break;
  case 11:bell(0,-17,1.32);break
 }else switch(z){
  case 0:silk(0,-38,1);break;
  case 1:
   // 竹林上空的长笛与穿堂风铃。
   for(let j=-3;j<=3;j++){
    at(j*44,0,1,1+cos(j*1.55)*.26);
    box(-19,-126,38,223,grad(-19,0,19,0,ink,leaf,sun,rock,ink));
    for(let y of [-126,-109,5,72]){box(-23,y,46,7,ink);box(-18,y+3,36,2,sun)}
    for(let k=0;k<4;k++)o(0,-83+k*23,6,8,ink);
    o(0,96,18,9,ink,sun,2);tassel(0,102,.59);
    line(0,-120,0,-226,ink,2);pop()
   }
   roof(0,-172,1.43);break;
  case 2:
   silo(-118,113,1.13);silo(137,103,.88);
   emblem(-6,133,1.04,1);leafSpray(0,124,54,1.62);break;
  case 3:barque(0,148,.96);break;
  case 4:canopy(-109,-79,.84,-.41);canopy(99,27,1.03,.37);canopy(-36,133,.88,.08);break;
  case 5:giantWhale(0,28,1,false);break;
  case 6:
   for(let k of [-1,1]){
    at(179*k,138,.81);emblem(0,0,1,k);pop()
   }
   cord(-180,-43,177,-43,113,7);cord(-180,-61,177,-61,113);
   for(let j=-12;j<=12;j++)line(j*14,-45+113*(1-j*j/163),j*14+3,-23+113*(1-j*j/163),rock,10);
   break;
  case 7:frost(0,75,.97);break;
  case 8:
   // 天索从两只绞轮上方穿过，中央悬着一枚被铁箍锁住的流火。
   for(let k of [-1,1]){
    at(196*k,-103,.68);o(0,0,127,127,rock,ink,10);gleam(1,0,0,.96);pop();
    line(196*k,-190,505*k,-156,ink,13);
    for(let j=0;j<14;j++){
     at((130-j*5)*k,-159+j*18,.94,.97,.31*k);
     o(0,0,j%2?6:12,18,null,ink,10);o(0,0,j%2?6:12,18,null,sun,2);pop()
    }
   }
   bloom(0,65,253,245,lit,.68);
   o(0,62,105,105,V(-40,169,rock,lit,sun,lit),ink,6);
   for(let j of [-1,1])o(0,62,50,106,null,ink,12,j*.73);
   o(0,62,107,40,null,ink,14,.12);o(0,62,107,40,null,sun,2,.12);
   carving(0,67,.79);break;
  case 9:
   bridge(0,147,1);temple(17,-13,.87,3);trunk(-154,44,.63);
   for(let k of [-1,1]){at(k*215,173,.91);scroll();pop()}break;
  case 10:beadLamp(0,-15,1);break;
  case 11:rosette(0,-41,1);temple(0,136,.83,2);break
 }
 pop()
}

function terrace(x,y,s,idx){
 at(x,y,s);
 if(deep){
  if(z===5){
   if(idx%2)giantWhale(4,4,.49,true);else emblem(0,0,.84,1)
  }else if(z===3){
   if(idx%2===0)barque(0,49,.55,true);else emblem(0,10,.92,1)
  }else if(z===9) {
   if(idx%2)temple(0,0,.74,2);else carving(0,-52,.89)
  }else if(z===2) {
   if(idx%2)silo(0,6,.86);else scarecrow(0,-106,.57)
  }else if(z===11) {
   if(idx%2)temple(0,1,.69,2);else rosette(0,-55,.69,true)
  }else if(z===8){
   emblem(-29,5,.9,1);
   for(let j=-2;j<=2;j++)gleam(0,j*51,10-rnd()*90,1.2)
  }else emblem(0,15,.83+(.2*rnd()),idx%2?-1:1);
  for(let j=0;j<16;j++){
   let x=-199+rnd()*396;
   if(z===4||z===7||z===5)crystal(x,18,.22+rnd()*.37,x/321);
   poly([x-40,425,x-31,4,x+11,-26*rnd(),x+39,8,x+76,423],V(-9,272,rock,ink,ink+'32'))
  }
  bloom(0,0,244,92,lit,.24)
 }else if(z===3||z===5){
  if(z===3)barque(0,64,.56+idx%3*.16);
  else{
   emblem(0,11,.78,idx%2?-1:1);
   canopy(-60,23,.48,-.12,true);
   for(let j=-4;j<=4;j++)crystal(j*19,13,-.56+rnd()*.46,j*.13)
  }
 }else if(z===4){
  canopy(0,-89,.98,idx%2?.29:-.38,true);canopy(139,-8,.39,-.18,true)
 }else if(z===7||z===6||z===1){
  if(z!==1)for(let j=-2;j<=2;j++)spire(j*63,318,.84+.14*rnd());
  emblem(0,11,.85,idx%2?-1:1);
  if(z===1){leafSpray(0,-7,23,.74);roots(0,-4,.59)}
  if(z===7)for(let j=-2;j<=2;j++)crystal(j*42,-25,.87+rnd()*.43,j*.31)
 }else if(z===10||z===11){
  if(idx%2===0)temple(0,-16,.88,2+idx%3);
  else if(z===10)beadLamp(0,-59,.64);
  else rosette(0,-109,.67,idx%3===0);
  at(0,0,.91);scroll();pop()
 }else if(z===0||z===9){
  if(idx%2)trunk(0,1,1.07,-1);else temple(0,-4,.76,2);
  if(z===9){
   rockEdge(0,22,.83,.94);
   at(0,-11,.8);scroll();pop();
   d('M-27 0Q-38 105 -57 313L9 324Q-42 124 2 0Z',V(0,295,'#eefffcbc','#98e8ff00'));
   gleam(3,-22,0)
  }else{leafSpray(0,0,32);roots(0,0,.63)}
 }else if(z===2){
  if(idx%2)emblem(0,23,.92,1);else silo(0,-4,.87);
  d('M-193 8Q0 -39 187 8L108 69L-102 74Z',V(0,76,sun,rock,ink),ink,3);
  for(let j=-6;j<=6;j++)line(j*25,8,j*13,63,ink,2);
  tassel(0,69,.78)
 }else{
  emblem(0,0,.82,1);rockEdge(0,9,.73,.68)
 }
 pop()
}
function meridian(x,y,s){
 at(x,y,s);
 if(deep){
  if(z===5) {
   giantWhale(0,30,.65,true)
  }else if(z===1){
   roots(0,-196,.86);emblem(0,28,.56,1)
  }else if(z===3||z===4){
   canopy(62,-70,.81,.15,true);
   if(z===3)barque(-60,99,.46,true)
  }else if(z===9||z===0||z===6){
   bridge(0,114,.74);temple(0,-4,.61,2);tassel(0,24,.87)
  }else if(z===2||z===10||z===11){
   // 石窟倒挂的穗束、药柜与铜铃，长链绵延到画外。
   if(z===10)beadLamp(0,-60,.71);
   if(z===11)bell(0,-12,.6);
   if(z===2)for(let j=-1;j<=1;j++){
    at(j*63,-89,1,1,j*.22);
    d('M0 -21L-48 106L-12 177L27 161L44 92Z',V(0,170,leaf,sun,rock),ink,3);
    line(-13,18,12,18,ink,11);pop()
   }
  }else if(z===8) kiln(0,-29,.63);
  else for(let j=-3;j<=3;j++)crystal(j*31,-93,-.71-rnd(),j*.1)
 }else{
  if(z===1||z===3||z===4||z===5||z===10){
   for(let i=-1;i<=1;i++)canopy(i*112,35*cos(i*3),.52+.2*rnd(),i*.48,z===5)
  }else if(z===2||z===6||z===7||z===8){
   if(z===7)frost(0,8,.56);
   else if(z===8)kiln(0,0,.59);
   else{emblem(0,64,.81,1);at(0,61,.78);scroll();pop()}
  }else if(z===11)rosette(0,-22,.76,true);
  else{temple(0,-8,.61,2);trunk(-89,5,.6);at(0,10,.86);scroll();pop()}
 }
 pop()
}
function build(ctx,sc,id){
 seed=(z+13)*971+(deep?1147:31);spots=[];wisps=[];
 // 画布纵向覆盖相机抬升 0 到 3800 像素，外缘预留震屏空间。
 if(!slab)slab=(ctx.canvas?.ownerDocument||document).createElement('canvas');
 slab.width=Math.ceil(1340+max(0,sc.width-W)*.255);slab.height=1956;
 c=slab.getContext('2d',{willReadFrequently:true});c.lineJoin=c.lineCap='round';
 const w=slab.width;
 // 下境，为每段攀爬保留大片能看到地面卷轴的空档。
 if(!deep && (z===0||z===9))for(let i=0;i<w;i+=880)bridge(i+491,1689,.96);
 let prev;
 for(let x=149,i=0;x<w+155;i++,x+=419+z%4*41+rnd()*108){
  const y=1577+sin(z+i*1.68)*96;
  if(prev&&!deep&&[0,2,6,8,10,11].includes(z)){
   cord(prev.x,prev.y-78,x,y-78,84,z===6?0:4);
   if(z===6||z===8)cord(prev.x,prev.y-52,x,y-52,90)
  }
  terrace(x,y,.68+rnd()*.31,i);prev={x,y}
 }
 // 腰境，以断崖、天索与飞瀑过渡，避免重复使用锥形托底。
 for(let x=-35,k=0;x<w+380;k++,x+=607+rnd()*205){
  const y=948+sin(z+k*4.09)*137;
  if(deep){
   at(x,y,.59+.28*rnd(),.81+.21*rnd());c.globalAlpha=.64;
   d('M-161 -1245L120 -1256L103 -528L86 -388L138 -285L173 -181L112 -158L67 -121L29 -78L-40 -68L-57 -131L-108 -183L-91 -285L-65 -422Z',grad(-162,0,167,0,ink,rock,ink,rock,ink));
   for(let j=-3;j<=3;j++){
    const a=j*18;
    line(a,-642,a*1.12,-190+sin(j)*52,ink+'96',2+rnd()*10)
   }
   pop()
  }else if(z===3||z===5||z===9||z===7){
   at(x,1038,.65+.19*rnd());c.globalAlpha=.63;scroll();pop()
  }
  meridian(x,y,.66+rnd()*.28)
 }
 // 上境每图一处主景，两翼各留特有附景。中路从主景右侧经过。
 const center=w*.5-251,high=720;
 if(deep){
  box(0,0,w,226,V(0,225,ink,ink+'8c',ink+'00'));
  for(let j=0;j<w+166;j+=118){
   at(j,0,1.24,.52+rnd()*.83);
   d('M-98 -20L-73 133L-55 112L-34 188L-16 123L-7 248L18 174L21 218L58 92L113 -14Z',V(0,219,ink,rock,ink),ink,2);
   if(z===7||z===5||z===4)crystal(-10,136,-.8,.14);
   pop()
  }
 }
 const a=center-729,b=center+832;
 if(z===0||z===1||z===6||z===8||z===10||z===11||deep){
  cord(a,322,center,382,170,z===10?11:4);cord(center,382,b,213,191,z===0?13:5)
 }
 for(let k of [-1,1]){
  let x=k<0?a:b;
  at(x,high+76*k,.91);
  if(deep){
   if(z===11||z===0||z===4||z===9){
    at(0,-3,1,-1);temple(0,-24,.98,2);pop();
    if(z===4)canopy(62,11,.76,.19,true);
    else carving(0,-52,1)
   }else if(z===1||z===5)roots(0,-224,1.19);
   else if(z===3||z===7)for(let j=-4;j<=4;j++)crystal(41*j,-87,-1.51-rnd()*.43,j*.15);
   else if(z===8)emblem(0,63,1.24,k);
   else if(z===6){spire(0,218,1.27);carving(0,-41,.93)}
   else meridian(0,34,.96)
  }else{
   if(z===0||z===9){trunk(0,11,1.14,k);temple(k*114,-5,.8,2);at(0,12,1.17);scroll();pop()}
   else if(z===3||z===5||z===4)canopy(0,9,1.06,k*.24,true);
   else if(z===8||z===7||z===1||z===6){emblem(0,33,1.17,k);at(0,44,1.07);scroll();pop()}
   else if(z===2)emblem(0,103,1.24,k);
   else if(z===10)canopy(0,-37,1.47,k*.14);
   else{temple(0,45,.87,3);rosette(0,34,.51)}
  }
  pop()
 }
 landmark(center,high,1.13);
 for(let i=0;i<68;i++)wisps.push([rnd()*1450,rnd()*862,rnd()*TAU,rnd()]);
 key=id
}

const loop=(a,b)=>a-b*floor(a/b);
function skyBand(g,sc,cam,lift,t){
 const f=max(0,min(1,cam/max(1,sc.width-W)));
 box(-22,-22,1324,764,deep?ink:sky);
 // 十二境原画以正常比例入景。上升只改变视窗，并为天际线留出新画的天空。
 if(typeof images!=='undefined'&&typeof backdrop!=='undefined'){
  const [i,r]=backdrop[z],im=images[deep?(i===0?5:i+4):i];
  if(im&&im.width){
   const y=(deep?-89:-146)+lift*(deep?.063:.128),h=909;
   const ih=im.height/3-6,w=h*im.width/ih;
   g.drawImage(im,0,r*im.height/3+3,im.width,ih,-(w-W)*(.12+.76*f),y,w,h);
   box(-22,y-1,1324,166,V(y-1,y+165,deep?ink:sky,(deep?ink:sky)+'00'))
  }
 }
 if(lift>950){
  at(0,0);g.globalAlpha*=min(1,(lift-950)/1430);
  const u=(z%2?969:910)+(650-cam)*.051,v=-68+lift*.093;
  if(!deep){
   if(z===2||z===7||z===8||z===10){
    bloom(u,v,322,309,lit,.71);
    o(u,v,82,82,V(v-76,v+63,'#fff3cc',sun,lit));
    for(let i=0;i<3;i++)o(u,v,92+i*14,92+i*14,null,sun+'75',1.2);
    if(z===10)o(u-18,v-14,75,75,sky)
   }else bloom(u,v-63,578,314,haze,.56);
   for(let j=0;j<10;j++){
    const a=loop(241*j+z*112-cam*.096,2107)-364;
    at(a,-92+lift*.135+94*sin(j+z),.69+.35*cos(j*z));g.globalAlpha*=.37;
    scroll();pop()
   }
  }
  for(let i=0;i<126;i++){
   const x=loop(i*677+z*804-cam*.062,1310)-15;
   const y=loop(i*213+61*sin(i)+lift*.056,438)-130;
   const r=.7+.53*cos(i+t*.97);
   o(x,y,r,r,deep?lit+'9f':'#fffed6dc')
  }
  pop()
 }
 if(deep){
  box(-22,-22,1324,764,V(-20,720,ink+'d5',ink+'44',ink+'94'));
  for(let k=0;k<6;k++){
   let x=loop(k*301+z*97-cam*.12,1777)-238;
   const a=.11+.05*sin(t*.7+k);
   at(x,-20,1);g.globalAlpha=a;
   poly([0,-18,81,-18,307,814,18,814],V(0,735,lit,lit+'00'));pop()
  }
 }else{
  box(-22,-22,1324,764,V(-20,720,sky+'3b',ink+'26',haze+'7d'));
  for(let i=0;i<6;i++){
   const x=loop(i*311+z*31-cam*.135+t*8,1910)-305;
   at(x,287+116*sin(3*i+z)+lift*.167,.7+.17*cos(i));g.globalAlpha=.35;
   scroll();pop()
  }
 }
}
function scroll(){
 d('M-232 12Q-171 11 -137 -12Q-115 -30 -81 -17Q-62 -24 -59 -41Q-42 -75 -7 -67Q16 -86 47 -65Q63 -56 64 -36Q103 -42 117 -18Q170 -19 192 -7Q224 4 271 -2Q183 25 62 13Q-16 37 -102 19Q-182 31 -232 12Z',V(-63,32,'#fff5df',sun+'df',rock+'14'));
 d('M-196 13Q-161 13 -128 1Q-109 -11 -86 -4Q-53 0 -37 -19Q-10 -59 26 -42Q49 -29 33 -16Q21 -7 12 -17Q10 -26 19 -24M-48 3Q-18 4 -11 -15Q0 -28 5 -15Q27 16 92 2Q136 -11 161 4',null,'#fff0d3',2)
}
function animate(v,t){
 const a=t+v.x*.01;
 at(v.x,v.y,v.s);
 switch(v.k){
  case 0:bloom(0,0,56,60,lit,.37+.18*sin(3*a));break;
  case 1:
   c.rotate(t*.29);
   for(let k=0;k<12;k++){
    c.rotate(PI/6);line(0,0,0,-124,ink,7);line(0,0,0,-124,sun,2);
    box(-27,-129,54,13,ink);box(-21,-124,42,5,rock)
   }
   for(const r of [98,116,23]){o(0,0,r,r,null,ink,12);o(0,0,r,r,null,sun,3)}
   o(0,0,19,19,rock,ink,4);break;
  case 2:{
   const x=sin(a*4)*14,y=sin(a*4-1)*16;
   poly([0,0,36,x,78,y,144,x-7,113,x+24,151,x+53,75,y+55,35,x+62,0,59],leaf,ink,2);
   poly([5,5,36,x+5,78,y+5,126,x+2],null,sun,2.7);o(33,x+29,15,15,null,sun,3);break
  }
  case 3:
   for(let k=0;k<8;k++){
    const j=loop(t*1.15+k*.351,1),x=18*sin(k*19);
    line(x,9+153*j,x+3,37+153*j,'#dbfcff7c',1.6)
   }
   break;
  case 4:{
   const j=loop(a*.49,1);
   c.globalAlpha*=1-j;
   o(0,j*j*209,2,6,lit);break
  }
 }
 pop()
}
function bird(x,y,s,t){
 at(x,y,s);c.rotate(.17*cos(t*.6));
 d('M-57 4L-34 1Q-11 -4 0 1L22 0Q21 -10 39 -8L51 -5L36 -3L32 -1L27 4Q14 9 -8 10L-28 5Z','#ffe9ce',ink,1.3);
 d('M-16 6L-59 12L-35 7L-63 2L-34 1M33 -6L47 -5L40 -4Z',ink);
 const v=sin(t*3.15);
 at(-4,4,1,.15+v*.91);
 d('M0 3Q-18 -49 -72 -45L-58 -39L-80 -37L-55 -31L-71 -30L-38 -19L-51 -18L-16 -5Z',ink);
 d('M0 3Q-19 -41 -51 -40L-36 -26L-43 -23L-20 -7Z','#fff7e3',ink,1.6);pop();
 o(33,-8,5,2,'#dc4640');pop()
}
function front(cam,lift,t){
 const rise=lift*.59;
 if(!deep){
  if(z===0||z===10){
   for(let i=0;i<4;i++){
    const x=loop(i*539+z*17-cam*.22-t*6,2114)-110;
    if(x>1380)continue;
    const y=122+sin(i+z)*56+i*39+lift*.091+sin(t+i)*12;
    at(x,y,.56+.12*(i%3),.56+.12*(i%3),.28+.24*sin(t+i));
    c.globalAlpha=.82;
    d('M-81 -14Q-61 -46 -38 -34L0 -23L35 -34Q56 -49 81 -14L68 -13L80 4L36 6L0 46L-34 7L-80 1L-55 -8Z',leaf,ink,2.4);
    d('M-59 -21L0 2L57 -21L0 34ZM0 -27V43',null,sun,4);
    for(let k of [-1,1]){
     at(0,0,k,1);o(26,-17,15,12,lit,ink,3);o(23,-18,6,6,ink);
     at(17,26,1,1,sin(t*2+i)*.4);d('M0 0Q34 33 9 59T11 133',null,leaf,6);
     d('M0 0Q34 33 9 59T11 133',null,sun,1.7);pop();pop()
    }
    pop()
   }
  }
  if(z===5){
   at(loop(t*23-cam*.23+950,1860)-180,206+sin(t*.4)*24+lift*.063);
   c.globalAlpha=.75;
   d('M-114 -12Q-13 -70 107 -39Q158 -19 113 26Q73 56 -12 36Q-50 32 -99 1Q-148 38 -179 12Q-151 10 -137 -6Q-172 -25 -166 -59Q-153 -27 -114 -12Z',V(-61,42,ink,rock,leaf),ink,2);
   d('M8 18Q84 28 132 3Q93 53 8 29M-9 -12L-33 -46Q2 -38 17 -14',sun);
   at(18,19,1,1,-.31*sin(t*2));d('M12 0Q-5 38 -74 49Q-52 42 -42 0',rock,ink,1.8);pop();
   o(95,-8,4,4,lit);bloom(84,-12,28,25,lit,.34);pop()
  }
  for(let k=0;k<3;k++){
   if(z===5)break;
   const x=loop(260+t*28+z*101-k*84-cam*.24,1650)-100;
   bird(x,178+sin(t*.45+k)*28+k*25+lift*.062,k===0?.49:.35,t+k)
  }
  for(let k=0;k<7;k++){
   const x=loop(k*580+z*134-cam*.56+t*16,4060)-420;
   if(x>1690)continue;
   const y=loop(420+rise+k*413,927)-98;
   at(x,y,1.06+.42*sin(k));c.globalAlpha=.32;
   scroll();pop()
  }
 }else{
  // 深层溶洞的前景岩锥和落水线使用更快的视差，在最底部与顶端分别露出。
  for(let k=0;k<12;k++){
   const x=k*477+sin(k+z)*79-cam*.62;
   if(x< -240||x>1510)continue;
   const y=103+125*sin(k*21+z*.6);
   at(x,-12,.98,.57);c.globalAlpha=.62;
   d('M-129 0L-111 41L-74 69L-51 166L-36 99L-29 138L-16 42L18 258L35 81L58 59L69 115L98 0Z',ink);pop();
   at(x-112,1133-rise*.3,.89,-1);c.globalAlpha=.41;
   bloom(0,194,85,290,lit,.54);pop();
   const l=loop(t*.54+k*.72,1);
   line(x+18,126,x+17,238+y,lit+'52',1.5);o(x+17,203+y+l*l*382,1.6,4.2,lit)
  }
 }
 for(let [a,b,j,k] of wisps){
  const x=loop(a+sin(t*.64+j)*29-cam*(.14+k*.53)+t*(deep?8:26),1450)-71;
  const y=loop(b+rise*(.28+k*.68)+t*(deep?-24:12)+sin(t+j)*13,862)-71;
  const r=.72+k*1.83;
  if(k>.64)bloom(x,y,r*5,r*5,lit,.26+.13*sin(j+t*2));
  if(!deep&&(z===0||z===11||z===1)&&k>.3)o(x,y,r*2.8,r*1.14,z===0?'#ffbfcccf':z===1?'#7cdb88ad':'#dc4357ca',null,1,t+j);
  else if(z===5&&k>.44)o(x,y,r*2,r*2,null,lit+'a8',1);
  else o(x,y,r,r*.73,deep?lit:'#fff4d6bd',null,1,t+j)
 }
}
function draw(ctx,sc,t=0){
 z=sc.zone;deep=sc.room===13;
 [sky,haze,ink,rock,leaf,sun,lit]=area[z]||area[0];
 const id=z+'/'+sc.room+'/'+sc.width;
 if(id!==key)build(ctx,sc,id);
 c=ctx;
 const cam=max(0,min(sc.width-W,sc.cam||0)),lift=max(0,min(3800,sc.lift||0));
 c.save();c.lineCap=c.lineJoin='round';
 skyBand(c,sc,cam,lift,t);
 const x=26+cam*.255,y=1190-lift*.303;
 at(0,0);c.globalAlpha=deep?.84:.86;
 c.drawImage(slab,x-16,y-16,W+32,H+32,-16,-16,W+32,H+32);
 c.translate(-x,-y);
 for(let v of spots)if(v.x>x-201&&v.x<x+1490&&v.y>y-232&&v.y<y+927)animate(v,t);
 pop();
 box(-21,-20,1322,760,V(-21,741,ink+'4c',ink+'0e',ink+'26',ink+'6d'));
 front(cam,lift,t);
 c.restore()
}
window.Skyline={draw};
})();

