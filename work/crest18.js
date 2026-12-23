// 桃灯夜行 · 师门显灵。波形由招式进度决定，世界坐标下绘制，暂停不飘移。
;(()=>{
'use strict';
const {sin,cos,PI,max,min,abs,pow}=Math,TAU=2*PI;
const unit=(x,a=0,b=1)=>max(0,min(1,(x-a)/(b-a)));
function ease(x,a,b){const v=unit(x,a,b);return v*v*(3-2*v)}
const fade=(t,a,b,c,d)=>ease(t,a,b)*(1-ease(t,c,d));
const palettes=[
 ['#88ffdc','#16a393','#084157'],['#83e3ff','#3379db','#152e6b'],
 ['#ffba52','#fa502d','#6a163d'],['#f6c6ff','#b258e3','#411855'],
 ['#d5fe73','#45be8a','#095263'],['#adfaff','#66a7f4','#28286a'],
 ['#ff9a48','#f03927','#761626'],['#ffe87c','#df841d','#803118'],
 ['#a0ffe2','#28bcba','#1b337e'],['#ddadff','#9453e9','#271540'],
 ['#d6fdff','#389adf','#163f95'],['#7dffea','#47b9d6','#273878'],
 ['#ffdd5b','#ff562e','#9e1947'],['#ff8d68','#c75086','#451269'],
 ['#ffd385','#e46992','#74206d'],['#bbfffb','#419eae','#283369'],
 ['#ffdc6b','#f69519','#96422c'],['#c8ff88','#36beae','#17658c'],
 ['#cffaff','#5fd6eb','#2e61ba'],['#cdddff','#a38fee','#40307c'],
 ['#ffb034','#ff4325','#7f0f38'],['#ffb676','#c0412a','#381934'],
 ['#fff58a','#ef991b','#864520'],['#f1ce70','#439990','#11445c'],
 ['#ffba71','#ff9049','#a74a34'],['#ff8374','#ff433d','#ac1641'],
 ['#ffe28a','#cf803c','#924432'],['#93eeff','#39bbff','#2644b4']
];
const paths=new Map(),white='#fffef1',gold='#ffe584',ink='#14132b';
let g,h,m,d,t,beat;
function theme(i){[h,m,d]=palettes[i]}
function A(x=0,y=0,a=0,s=1,v=s){
 g.save();g.translate(x,y);if(a)g.rotate(a);if(s!==1||v!==1)g.scale(s,v)
}
function Z(){g.restore()}
function alpha(v){g.globalAlpha*=unit(v)}
function P(key,fill,edge,w=1.4){
 let p=paths.get(key);if(!p){p=new Path2D(key);paths.set(key,p)}
 if(fill){g.fillStyle=fill;g.fill(p)}
 if(edge){g.lineWidth=w;g.strokeStyle=edge;g.stroke(p)}
}
const L=(p,c=h,w=1.8)=>P(p,null,c,w);
function B(p,f=d,c=h,w=1.7){L(p,ink,w+2.4);P(p,f,c,w)}
function O(x,y,r,v,c,e,w=1,a=0,b=TAU){
 g.beginPath();g.ellipse(x,y,r,v,0,a,b);
 if(c){g.fillStyle=c;g.fill()}if(e){g.lineWidth=w;g.strokeStyle=e;g.stroke()}
}
function glow(x,y,w,v,c,a){
 if(a<.01)return;
 A(x,y,0,w,v);alpha(a);
 const col=g.createRadialGradient(0,0,.05,0,0,1);
 col.addColorStop(0,c);col.addColorStop(.38,c+'88');col.addColorStop(1,c+'00');
 g.fillStyle=col;g.fillRect(-1,-1,2,2);Z()
}
function star(x,y,k,c=white,a=0){
 A(x,y,a,k/12);P('M-10 0Q-1 -1 0 -16Q1 -1 10 0Q1 1 0 16Q-1 1 -10 0',c);Z()
}
function pair(fn){for(const s of [-1,1]){A(0,0,0,s,1);fn(s);Z()}}
function blade(x,y,a,k){
 A(x,y,a,k);
 B('M-3 -13L-7 -60L0 -85L7 -60L3 -13Z',h,white);
 P('M0 -14L0 -80L6 -60L3 -13Z',m);
 B('M-4 -1V-13L-18 -22L-15 -11L-4 -7V7L0 13L4 7V-7L15 -11L18 -22L4 -13V-1Z',d,gold);
 O(0,-13,3,4,h);L('M0 13Q6 21 -6 29',gold,2.2);Z()
}
function ember(x,y,k,a=0){
 A(x,y,a,k);
 P('M-1 0Q-17 -5 -10 -22L-7 -14Q-2 -18 -6 -40Q3 -28 2 -18L8 -25Q19 -6 -1 0Z',m,h);
 P('M0 0Q-9 -4 0 -20Q11 -4 0 0Z',white);Z()
}
function leaf(x,y,a,k){
 A(x,y,a,k);
 P('M-22 8Q-7 -9 11 0Q2 0 0 7L-1 5Q-6 10 -22 8',h);
 L('M-10 5L16 -2',white,1.2);Z()
}
function moon(x,y,k,a=0){
 A(x,y,a,k);
 B('M22 -36A42 42 0 1 0 39 15A35 35 0 1 1 22 -36',m,h,2);
 L('M-34 -19Q-54 31 12 39',white,2.5);
 star(23,-31,10);star(39,13,7);Z()
}
function lotus(x,y,k,a=0){
 A(x,y,a,k);
 for(let j=-3;j<=3;j++){
  A(0,0,j*.39,1,1-abs(j)*.065);
  P('M0 0Q-20 -18 0 -38Q20 -18 0 0Z',j%2?d:m,h,1.7);
  P('M0 -2Q-6 -17 0 -32Q7 -17 0 -2Z',h);Z()
 }
 O(0,-2,16,3,gold);star(0,-6,11);Z()
}
function lantern(x,y,k,a=0){
 A(x,y,a,k);
 L('M0 -44V-23M-3 21V40M3 21V41M0 21V48',gold,2);
 B('M-10 -24L-18 -15V12L-10 22H10L18 12V-15L10 -24Z',m,gold,2);
 B('M-14 -21L0 -29L14 -21ZM-11 19H11V24H-11Z',d,gold);
 O(0,-1,11,18,h);L('M-17 -12H17M-17 10H17',gold);
 P('M-6 -4L0 -14L6 -4L0 9Z',d);star(0,-3,5);Z()
}
function bell(x,y,k,a=0){
 A(x,y,a,k);
 O(0,-33,9,13,null,h,4);
 B('M-30 20Q-23 9 -22 -15Q-21 -32 0 -35Q21 -32 22 -15Q23 9 30 20L36 24L33 29Q0 22 -33 29L-36 24Z');
 P('M-28 19Q-19 5 -19 -14L19 -14Q19 5 28 19Q0 14 -28 19',m);
 L('M-23 -18H23M-20 -13H20M-29 20Q0 15 29 20M-23 9L-13 5L-6 9L0 4L6 9L13 5L23 9',gold,2.7);
 O(0,-3,7,8,d,h,2);star(0,-3,5);O(0,32,5,6,h);Z()
}
function sun(x,y,k){
 A(x,y,t*.83,k);
 for(let i=0;i<12;i++){g.rotate(PI/6);P('M0 -32L4 -56L-8 -30',m,h)}
 O(0,0,33,33,d,h,2);O(0,0,26,26,h);O(0,0,19,19,gold,white,2);Z()
}
function birdWing(fire){
 B('M3 0Q-48 -4 -109 -72Q-102 -43 -62 -22L-92 -35Q-80 -17 -47 -9L-70 -12Q-50 4 -27 3L-43 8Q-14 18 3 0Z',fire?m:d);
 P('M-88 -52Q-47 -19 -8 -10L0 0Q-50 -9 -88 -52M-65 -25Q-42 -14 -22 -10Q-42 -10 -65 -25M-48 -11Q-28 -4 -16 -3Q-30 0 -48 -11',h);
 L('M-100 -62Q-68 -32 -35 -22',white,1.7);
 if(fire)ember(-50,-22,1.86,-.89)
}
function bird(kind){
 const fire=kind===4,crane=kind===0,hawk=kind===8,swift=kind===9;
 const flap=.27*cos(16*t),len=crane?1.2:.92;
 A(2,-4,.34+flap,.81,.92);birdWing(fire);Z();
 for(let i=-1;i<=1;i++){
  A(-19,6,.11*i+.06*sin(t*13+i),fire?1.61:swift?1.28:.94,1);
  P('M0 0Q-43 25 -97 19Q-58 38 8 11Z',d,h);
  if(fire){O(-79,24,8,3,gold);star(-100,18,8)}Z()
 }
 B('M-54 17Q-23 -8 6 -6L31 0Q17 20 -26 17L-37 22L-33 16Z',crane?white:m);
 P('M-34 10Q1 -7 12 2Q-9 2 -16 10L-11 6Q-26 14 -34 10',h);
 A(5,3,-.21+flap,len,.78-flap);birdWing(fire);Z();
 A(8,0,0,crane?1.51:1,1);
 B('M-3 -4Q16 0 28 -14Q33 -24 48 -15L49 -9Q31 -9 23 5Q5 18 -14 14',crane?white:m);
 if(hawk)B('M42 -17Q61 -18 59 -4L46 -10Z',gold,white);
 else P('M46 -15L46 -10L69 -14Z',gold,white);
 if(crane)O(38,-18,6,3,'#ff5343');
 if(fire)L('M35 -17Q20 -32 -3 -24M34 -13L8 -27',gold,2.4);
 O(41,-14,2.6,2.6,ink);O(42,-14.5,.9,.9,white);Z()
}

function bat(){
 pair(()=>{
  A(3,0,.12*cos(16*t));
  B('M-2 6Q13 -33 32 -31L83 -54Q42 -15 76 14Q43 -10 40 13Q26 -2 17 19L4 14Z');
  P('M6 1L32 -28L70 -45L34 -24L49 -6L31 -18L19 11L27 -19Z',m);
  L('M6 0Q22 -25 36 -29L72 -47',h);Z()
 });
 B('M-13 -14L0 -8L13 -14L8 4L0 20L-8 4Z',ink);
 pair(()=>P('M3 1L8 -3L7 1L2 3',gold));
 for(let j=-2;j<=2;j++)blade(j*29,16-abs(j)*12,PI-j*.11,.59-.08*abs(j))
}
function koi(){
 O(0,0,45,45,m+'55',h,3);
 O(0,0,51,51,null,white,1.2,t*4,t*4+4);
 for(let i=0;i<2;i++){
  A(0,0,t*6+i*PI);
  A(-20,-24,.56*sin(t*12),1);
  B('M3 4Q-13 -19 -38 -19Q-25 -9 -26 0L-38 8Q-17 17 3 4',i?white:m);Z();
  B('M-27 -19Q25 -60 37 -16Q28 0 7 -13Q-8 -32 -27 -19Z',i?m:white);
  P('M20 -13L2 -2L4 -14L-5 -9L-1 -23Z',h,d);
  O(27,-24,3,3,d);L('M28 -13Q50 6 42 18M26 -12Q44 -4 37 12',gold);
  O(5,-27,8,4,i?white:m);Z()
 }
 star(0,0,16)
}
function ship(){
 A(0,0,.065*sin(13*t));
 B('M-76 4L-38 10L36 7L76 -5L50 22L-41 28Z');
 L('M-59 12L-28 21L36 17L66 5M-13 8V-65M28 5V-38M-50 5V-22',gold,3);
 B('M-15 -60Q-61 -25 -25 2L15 0Q-1 -26 4 -51Z',m,white);
 B('M27 -35Q11 -15 23 0L46 -2Q37 -14 39 -28Z',h,white);
 L('M-28 -48L1 -40M-34 -37L2 -31M-36 -25L6 -19M-32 -11L9 -9M19 -20L40 -17',d,2.7);
 P('M-12 -64Q-40 -71 -67 -55Q-43 -61 -12 -54',gold);
 lantern(-50,-9,.43,-.13);lantern(52,2,.33,.11);Z();
 P('M-104 24Q-81 15 -56 24Q-4 37 76 10Q64 20 44 25Q77 27 87 20Q58 48 -10 33Q-59 20 -104 24',white);
 L('M-93 36Q-60 23 -26 36T65 39',h,3)
}
function dragon(){
 B('M-111 34C-45 25 -98 -61 -22 -44C30 -37 -3 23 29 5L37 21C-19 53 -2 -56 -39 -28Q-53 30 -111 34',d,h,2);
 L('M-85 24Q-66 12 -57 -25C-34 -64 -10 -20 0 5Q10 29 34 10',m,6);
 P('M-71 -4L-78 -39L-63 -30L-60 -60L-49 -41L-36 -63L-31 -42L-12 -57L-16 -36L7 -35L-7 -20Q-38 -68 -71 -4',h);
 A(32,6,-.25+.21*sin(12*t));
 B('M-16 14Q-6 5 -22 -14L-6 -10L-14 -36L5 -22L20 -27L30 -10L52 -9L42 2L18 -2L35 13L53 14L43 22L14 13L-8 24',m);
 L('M17 -19Q8 -35 1 -48L-12 -58M2 -45L13 -53M31 -6Q56 -18 66 4T90 0',gold,2.7);
 P('M1 -18L21 -8L16 -6L6 -10Z',white,ink);
 P('M32 0L38 7L39 1M24 0L30 5L31 0',white);
 L('M0 8Q3 26 -25 30M32 -2Q66 26 92 -25',h,2.6);Z()
}
function rooster(){
 sun(-9,-7,.92);
 for(let i=0;i<4;i++){
  A(-15,-5,i*.17+.09*sin(10*t+i));
  B('M-3 18Q-55 -18 -84 21Q-65 -34 -7 -8',i%2?m:d);Z()
 }
 B('M-38 1Q-11 6 3 -17Q17 -51 34 -27Q21 -7 36 9Q21 47 -19 25Z',gold);
 P('M7 -30Q0 -52 17 -44Q24 -65 29 -45Q47 -53 36 -29Z','#ff7246',gold);
 P('M32 -30L49 -26L30 -21',h,ink);O(25,-29,3,3,d);
 P('M31 -21Q47 -5 29 -3Z','#ff5b42');
 B('M9 -9Q-12 -1 -33 -4Q-42 12 -50 14L-37 15L-46 23Q0 24 9 -9Z',m);
 L('M-3 27L-6 42L9 47M12 30L24 43H36',gold,3.6)
}
function greatArrow(){
 A(0,0,-.12);
 for(const j of [-1,0,1]){
  A(-46,0,j*.25);
  B('M-58 0L-40 -9L-49 -11L-8 -4L12 0L-15 7L-24 3L-54 8Z',m);Z()
 }
 B('M-71 -3H60V3H-71Z',d,white);
 B('M32 -25L104 0L32 25L49 5L21 15L36 0L21 -15L49 -5Z',m,h);
 P('M43 -16L94 0H51L31 7L51 -6Z',white);
 for(let i=0;i<3;i++)O(-4+i*24,0,7,28+i*3,null,h,2,t*11+i,t*11+4+i);
 star(102,0,13);Z()
}
function deer(){
 pair(()=>{
  const antler='M5 -4Q53 -29 62 -64M30 -22Q48 -41 41 -68M23 -17Q53 -11 80 -36M57 -20Q74 -37 84 -34M49 -38L69 -41M37 -27L25 -48';
  L(antler,d,7.5);L(antler,h,4.3);L(antler,white,1.6);
  B('M10 0L35 -11Q34 6 12 9Z',m);
  star(42,-66,9);star(62,-64,4+4*beat)
 });
 B('M-14 -10L0 -21L14 -10L19 9L8 23L6 34L0 40L-6 34L-8 23L-19 9Z',white);
 pair(()=>{P('M3 8L15 0L17 8L6 19Z',m);L('M5 12L15 7',d,3)});
 P('M-6 29Q0 26 6 29L0 34Z',d);star(0,-6,9,m);
 for(let i=-1;i<=1;i++){
  A(i*33,27+abs(i)*12,i*.4);P('M-3 0L0 -7L4 0L0 18Z',h,white);Z()
 }
}
function bow(){
 A(0,0,-.19);
 B('M-44 -68Q91 -21 -44 68L-34 53Q41 0 -34 -53Z',m);
 const pull=39+32*beat;
 g.beginPath();g.moveTo(-39,-63);g.lineTo(-pull,0);g.lineTo(-39,63);g.strokeStyle=white;g.lineWidth=2;g.stroke();
 moon(0,0,.95,.22);A(9,0,0,.85,.49);greatArrow();Z();Z()
}
function beast(lion){
 if(lion){
  O(0,0,56,56,d,h,4);O(0,0,46,46,m,gold,3);
  for(let i=0;i<18;i++){g.rotate(PI/9);O(0,51,2.5,2.5,white)}
  pair(()=>{A(64,7,.34+.51*beat);L('M0 38V-26',ink,10);L('M0 38V-26',h,6);O(0,-27,12,10,m,gold,3);Z()})
 }
 pair(()=>{
  if(!lion)for(let i=0;i<4;i++)ember(27,21-i*10,1.42+.24*sin(i+13*t),.62+i*.29);
  B('M16 -23Q27 -53 44 -35L31 -10Z',d);
  B('M0 -38Q32 -37 38 -13L29 -15L42 4L29 1L36 22L17 11L16 28L0 39',m);
  P('M4 -15Q28 -13 34 -23L22 -8L33 -11L18 1L8 1L13 15L1 4Z',d);
  P('M7 -10L25 -10L14 -3L9 -4Z',white);
  L('M2 11Q21 3 42 13M1 14Q21 10 35 23',gold,1.6);
  P('M8 15L18 9L12 29Z',white,d);
  if(lion){O(30,-27,13,13,m,gold,2);O(30,-27,5,5,h)}
 });
 L('M0 -34V-14M-13 -31L0 -25L13 -31M-9 -23L0 -18L9 -23',d,3);
 P('M-10 7Q0 2 10 7L0 15Z',ink);
 P('M-9 15Q0 20 9 15L0 33Z',ink);
 L('M-4 26L0 29L4 26',h)
}
function wheel(){
 lotus(0,43,1.43);
 A(0,-7,t*3);
 for(let j=0;j<8;j++){g.rotate(PI/4);B('M-6 -44L0 -68L6 -44L0 -4Z',m,gold);O(0,-41,6,6,h,white)}
 O(0,0,42,42,null,h,4);O(0,0,34,34,null,white,2);
 O(0,0,17,17,d,gold,3);star(0,0,14);Z()
}
function peak(){
 const y=11*(1-beat);
 A(0,y);
 B('M-91 17L-62 -33L-43 -15L-12 -68L19 -28L25 -38L49 -8L62 -21L90 18Z');
 P('M-60 -30L-67 -2L-57 -12L-43 6L-44 -11ZM-13 -66L-26 -10L-13 -19L0 4L9 -12L21 -3L9 -41ZM26 -33L21 0L38 -1ZM63 -17L56 12L79 11Z',m);
 P('M-13 -65L-31 -33L-22 -37L-18 -33L-10 -51L-3 -40L4 -44ZM-62 -31L-73 -13L-61 -22L-49 -18',white);
 L('M-96 6Q-90 -6 -73 3T-24 1M-75 22Q-32 31 22 15T104 11M-50 36Q8 15 70 35',h,3);
 star(-12,-65,10);Z()
}

function seal(x,y,k,a){
 A(x,y,a,k);
 B('M-12 -19H12V19L5 15L-5 25L-12 19Z',h,gold);
 L('M-7 -12H7M-5 -8L1 -11L-4 -3H6L-2 3H7L3 9L8 13M-6 1L-3 9L-7 13',d,2.3);Z()
}
function parent(i,isSecond){
 switch(i){
 case 0:
  for(let j=-1;j<=1;j++)blade(j*20,34-abs(j)*14,.43+j*.26,1.25-abs(j)*.28);
  for(let j=0;j<5;j++)leaf(-58+29*j,12+26*sin(j*2+t*7),j+t*5,.86);break;
 case 1:
  moon(0,0,1.05,.47);
  blade(0,35,-.58,1.06);
  L('M-83 19Q-44 39 0 20Q61 -12 78 18Q52 7 31 21Q-42 59 -83 19',h,2.4);break;
 case 2:
  for(let j=-1;j<=1;j++){ember(j*28,11,1.5,j*.31);seal(j*28,4+12*abs(j),1.34,j*.37)}
  break;
 case 3:
  if(isSecond){koi();break}
  lantern(0,0,1.48,.13*sin(12*t));for(let j of [-1,1])lantern(45*j,17+5*sin(9*t+j),.72,.27*j);break;
 case 4:
  for(let j=-1;j<=1;j++){A(0,j*25,.12*j,.79-.11*abs(j),.53);greatArrow();Z()}break;
 case 5:
  moon(0,0,1.17,t*.8);
  for(let j=0;j<6;j++){A(0,0,j*PI/3+t);L('M0 -5V-35M-8 -24L0 -18L8 -24',h,3);Z()}
  break;
 case 6:
  if(!isSecond){O(0,0,47,47,d,h,3);O(0,0,39,39,m,gold,3)}
  else for(let j=-2;j<=2;j++)ember(j*16,24,2,j*.31);
  for(let j=-1;j<=1;j++){A(j*15,0,.4);P('M-4 18Q-6 -18 10 -44L3 40Z',white,ink);Z()}
  break;
 case 7:bell(0,0,1.33,.18*cos(t*19));break
 }
}
function spirit(i){
 switch(i){
  case 0:bird(0);break;
  case 1:bat();break;
  case 2:koi();break;
  case 3:ship();break;
  case 4:sun(5,-4,.89);bird(4);break;
  case 5:dragon();break;
  case 6:
   for(let j=-2;j<=2;j++)lantern(j*42,-14+abs(j)*19+8*sin(t*8+j),1.27-abs(j)*.27,.12*sin(j+t*9));
   lotus(0,46,1.46);break;
  case 7:rooster();break;
  case 8:sun(-11,-4,1.24);bird(8);break;
  case 9:greatArrow();break;
  case 10:deer();break;
  case 11:bow();break;
  case 12:beast(false);break;
  case 13:beast(true);break;
  case 14:wheel();break;
  case 15:peak();break
 }
}
// 落雷前引出的第一道电弧从霜角或水镜发出，直达本拍的受击点。
function sparkBridge(e,j,dt,dir,x,y,k,b){
 const a=e.targets?.[j];if(!a||dt<-.087||dt>.079)return;
 const ex=(a.x-e.x)*dir,ey=a.y-e.y-40;
 const side=ex<x?-1:1;
 const sx=x+(b===10?42:49)*k*side,sy=y-(b===10?66:8)*k;
 const v=unit(dt,-.087,0),tip=v*10,alpha0=fade(dt,-.087,-.04,.006,.079);
 A(sx,sy);alpha(alpha0);
 g.beginPath();g.moveTo(0,0);
 for(let i=1;i<=Math.ceil(tip);i++){
  const u=min(tip,i)/10,mag=sin(u*PI);
  g.lineTo((ex-sx)*u+mag*11*cos(i*27+j),(ey-sy)*u+mag*(-42+17*sin(i*54+j)))
 }
 for(const [w,col] of [[6,d+'b0'],[3.4,h],[1.6,white]]){
  g.strokeStyle=col;g.lineWidth=w;g.stroke()
 }
 star(0,0,13);Z()
}
// 向前散开的墨点与分支连招收益一一对应。
const runes={
 ignite:'M-7 5L-5 -1L-3 1L1 -10L3 -1L6 -4L8 4L2 9L-3 8Z',
 execute:'M-6 6L7 -7M-7 4L-5 7M-5 -8L7 6M-7 -5L-2 -9',
 echo:'M-6 4A5 5 0 1 1 0 -3M6 -4A5 5 0 1 1 0 3',
 pierce:'M-7 7L7 -7H0M7 -7V0M-5 -3L2 4',
 mend:'M-7 0H7M0 -7V7',
 snare:'M-7 0L0 -8L7 0L0 8ZM0 -8V8M-7 0H7',
 focus:'M-9 0H9M0 -9V9M-6 0A6 6 0 1 1 6 0A6 6 0 1 1 -6 0',
 shield:'M0 -7L7 -5L6 2L0 9L-6 2L-7 -5Z'
};
function footRune(e){
 const mark=runes[e.rune],fadeIn=fade(t,0,.07,.20,.35);
 if(!mark||!fadeIn)return;
 A(43+19*t,-63-72*t,0,.6+.76*fadeIn);alpha(fadeIn);
 O(0,0,13,13,d,h,1.4);
 L(mark,white,1.8);star(9,-9,6);Z()
}
// 不覆盖脚下判定。水波与剑气走下层，流派灵相在上层预演击发方向。
function draw(c,e){
 if(!e||e.id<25||e.id>29||!(e.t>0&&e.t<1))return;
 const level=e.id-25,fin=level===4,b=e.branch|0,sec=level>=2&&b>=0&&b<=15;
 const i=sec?b+8:(e.sect|0);if(!palettes[i])return;
 t=e.t;g=c;theme(i);
 const n=max(1,e.count|0),step=.47/max(1,n-1);
 const nth=min(n-1,max(0,Math.round((t-.18)/step)));
 const dt=t-.18-nth*step;
 beat=fade(dt,-.076,0,.017,.103);
 const dir=e.dir<0?-1:1,radial=['frost','nova'].includes(e.type);
 const hold=e.type==='trap'||e.type==='vortex',sprint=e.type==='lunge';
 let reach=max(68,e.range||250);
 if(hold&&Number.isFinite(e.cx))reach=dir*(e.cx-e.x);
 const span=fin?1.3:sec?.9:.73;
 let x=radial?0:hold?reach*ease(t,-.09,.36):sprint?reach*.68*ease(t,.04,.32):
  reach*(fin?.76:.63)*(.47*(1-pow(1-unit(t,0,.39),2))+.53*ease(t,.28,.91));
 let y=-138-47*span-21*sin(PI*t);
 if(e.type==='sky')y-=54;
 if(e.type==='arc')x*=.31;
 if(sec&&[13,15].includes(b))y+=9*beat;
 if(sec&&level===2)y+=34*(1-ease(t,0,.3));
 if(sec&&level===3)x+=36*sin(PI*t);
 const strikePlane=(fin?188:135);
 if(Array.isArray(e.targets)){
  for(const a of e.targets){
   const height=a.y-e.y,tx=(a.x-e.x)*dir;
   if(height> -50||height< -263||tx< -strikePlane||tx>(radial?0:reach)+strikePlane)continue;
   const protection=1-ease(abs(tx-x),strikePlane*.42,strikePlane);
   y-=max(0,min(88,y-height+strikePlane+17))*protection
  }
 }
 const swell=(.66+.34*ease(t,0,.20)+.07*beat)*(1-.29*ease(t,.68,1));
 const rise=18*(1-ease(t,.04,.25))-24*ease(t,.71,.99);
 const charge=fade(t,.015,.147,fin?.675:.59,.94);
 A(e.x,e.y,0,dir,1);g.lineJoin='round';g.lineCap='round';
 footRune(e);
 if(fin&&e.type==='arc')sparkBridge(e,nth,dt,dir,x,y+rise,span*swell,b);
 const flying=sec&&[0,1,4,5,8,9].includes(b);
 const tilt=flying?.092*sin(t*9)-.12*beat:0;
 A(x,y+rise,tilt,span*swell);
 alpha(charge);
 glow(0,0,132,85,m,.51+.11*beat);
 // 绝招的余光随手势变化，避免叠加全屏高亮。
 if(fin){
  for(let j=0;j<(flying?1:3);j++){
   A(0,0,.26*sin(j*2.7+t*4));
   const r=70+j*21+6*sin(9*t+j);
   const a=t*5+j*2.11;
   const rx=flying?r*1.73:r,ry=r*([3,6,15].includes(b)?.47:.83);
   O(0,0,rx,ry,null,h+(j===0?'bf':'8a'),1.6,a,a+3.9);
   star(rx*cos(a),ry*sin(a),7.3-j,white);Z()
  }
 }
 if(!radial&&!hold){
  for(let j=0;j<3;j++){
   A(0,(-1+j)*21,(-1+j)*.1,1+.26*sin(t*12+j),1);
   const grad=g.createLinearGradient(-182,0,-19,0);
   grad.addColorStop(0,m+'00');grad.addColorStop(1,h+'bb');
   P('M-182 -3Q-107 -24 -23 1L-10 6Q-71 -5 -182 -3',grad);Z()
  }
 }
 if(sec)spirit(b);else parent(i,level===1);
 Z();
 const count=fin?17:9;
 for(let j=0;j<count;j++){
  const f=(t*1.48+j*.618)%1;
  const a=TAU*(j/count+t*.13);
  const w=(.58+f*.7)*(fin?159:103);
  const dx=x+w*cos(a),dy=y+(fin?.55:.49)*w*sin(a)-f*20;
  A(dx,dy,a,1);alpha(charge*sin(f*PI));
  if((sec&&[0,9,10].includes(b)||!sec&&[0,4].includes(i))&&j%2===0)leaf(0,0,a,.66);
  else if(sec&&[4,5,12].includes(b)&&j%2)ember(0,0,.54,a);
  else if(sec&&[3,6].includes(b)&&j%3===0)lantern(0,0,.42,-a);
  else star(0,0,4+4*(1-f),j%2?h:white);
  Z()
 }
 if(fin){
  // 每一重在灵相下方引出细光，电链和冰刺由原招自行标注落点。
  const q=unit(dt,-.045,.119);
  if(q>0&&q<1){
   A(x,y+66,0,1.45*ease(q,0,.65),.77);alpha(sin(q*PI)*.88);
   P('M-145 0L-19 -2L0 -6L19 -2L145 0L19 2L0 6L-19 2Z',h);
   star(0,0,16);Z()
  }
 }
 Z()
}
// 稀有物自掉落点轻弹，然后随玩家移动收向腰间。残影沿同一轨道采样。
function relic(j){
 switch(j){
  case 0:
   pair(()=>{
    A(6,-2,.24);
    B('M-8 -10L0 -18L9 -10Q9 10 -10 20Q-1 7 -8 -10Z',gold);
    P('M-6 -11L0 -14Q4 7 -9 17Q-1 5 -6 -11Z',white);
    L('M-7 -9L7 -6M-5 -6L7 -3',d,2.3);Z()
   });break;
  case 1:
   B('M-15 10V-8L-8 -10Q-10 -21 0 -21Q10 -21 8 -10L15 -8V10L0 17Z',m,gold);
   P('M-14 -6L0 -3L14 -6V9L0 15L-14 9',d);
   O(0,-14,4,4,ink,gold,2);L('M-13 -7L0 -4L13 -7M0 -4V14M-9 -1L-5 1V8L-10 6V3M5 8V1L10 -1V5',gold,1.8);break;
  case 2:
   B('M-14 -17H13L10 -5L13 4L8 8L12 11L11 18L-4 15L-11 18L-12 3L-8 -2L-12 -5Z',h,gold);
   B('M-16 -18H16V-12H-16Z',m);
   L('M-6 -8H6M-2 -2L-7 3M-2 -1L4 1L7 -4M-1 -3L0 5L-5 9M0 5L6 10',d,2);O(-1,-5,2,2,d);break;
  case 3:
   B('M-13 -6L1 -23L13 -4L8 13L0 21L-8 13Z',d);
   P('M-13 -6L-4 -5L1 -23L6 -6L13 -4L4 8L0 21L-3 6Z',m);
   L('M-13 -6L-4 -5L1 -23L6 -6L13 -4M-4 -5L0 21L6 -6',h,1.4);
   star(0,0,11);break
 }
}
function drop(c,a){
 if(!a||!Number.isInteger(a.z)||a.z<12||a.z>15||!(a.t>0&&a.t<1))return;
 g=c;t=a.t;const j=a.z-12;theme(24+j);
 const dx=(a.tx??a.x)-a.x,dy=(a.ty??a.y)-a.y-40;
 const pos=v=>{
  const u=unit(v,.32,.94),q=u*u*(2-u),lift=1-(1-unit(v,0,.21))**2;
  return [dx*q+(j-1.5)*19*sin(v*PI),dy*q-(79+8*(j%2))*(1-q)*lift-42*sin(q*PI)+7*sin(v*15)*(1-q)]
 };
 A(a.x,a.y);g.lineJoin=g.lineCap='round';
 alpha(fade(t,0,.08,.9,1));
 const [x,y]=pos(t);
 for(let k=1;k<=8;k++){
  const [u,v]=pos(max(0,t-.016*k));
  const r=(1-k/10)*8;
  O(u,v,r,r,h+'43');if(k%2===0)star(u,v+(k%4?-1:1)*11,r*.67)
 }
 const size=(.34+.66*ease(t,0,.14))*(1-.8*ease(t,.72,.96));
 A(x,y,0,size);glow(0,0,48,48,m,.91);
 O(0,0,26,26,ink+'7a',h,1.2,t*9,t*9+4.4);
 A(0,0,.21*sin(t*12)+.57*(1-ease(t,0,.17)));relic(j);Z();
 for(let i=0;i<4;i++){const b=t*6+i*PI/2;star(27*cos(b),27*sin(b),i===0?9:5,i%2?h:white)}
 Z();
 if(t>.85){
  const q=unit(t,.85,1);
  O(dx,dy,34*q,34*q,null,h,2);star(dx,dy,sin(q*PI)*16)
 }
 Z()
}
window.Crest18=Object.freeze({draw,drop});
})();
