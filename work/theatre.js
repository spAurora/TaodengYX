/* 十二出怪谈。缓存当前场景的布景，再按镜头距离画飘物与灯光。 */
window.Theatre=(()=>{
'use strict';
const {PI,cos,sin}=Math,night='#0e1226',gold='#deb26c',snow='#f3efd4',wood='#392132';
const colors=[
 ['#250f26','#903345','#ee8959','#ffad82'],['#081f2b','#216260','#a5c49c','#bfffaa'],
 ['#2a1627','#955834','#edac58','#ffdb7c'],['#0a2040','#465e88','#bf91aa','#f8badc'],
 ['#080d25','#39326b','#5e81a4','#81ffed'],['#071a31','#19528a','#47b7b7','#9efeff'],
 ['#512a39','#bd6a42','#ffd182','#ffde92'],['#13243c','#4474ac','#b9dded','#efffff'],
 ['#1c1527','#692135','#ed6526','#ffac38'],['#2e3664','#678ebe','#dfe2c5','#fff0b2'],
 ['#121534','#493064','#3b928f','#79ffe3'],['#170e25','#681e37','#e16b5b','#ff8970']
];
let cache=null,last=-1,c,z,a,b,d,e,seed;
const rand=()=>((seed=seed*16807%2147483647)/2147483647);
function at(x,y,r,s,fn){c.save();c.translate(x,y);c.rotate(r);c.scale(s,s);fn();c.restore()}
function both(x,y,fn){for(const side of [-1,1]){c.save();c.translate(832+x*side,y);c.scale(side,1);fn();c.restore()}}
function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
function dot(x,y,w,h,col,edge,n=2){c.beginPath();c.ellipse(x,y,w,h,0,0,PI*2);if(col){c.fillStyle=col;c.fill()}if(edge){c.strokeStyle=edge;c.lineWidth=n;c.stroke()}}
function shape(p,col,edge,n=2){
 const path=new Path2D(p);if(col){c.fillStyle=col;c.fill(path)}if(edge){c.strokeStyle=edge;c.lineWidth=n;c.stroke(path)}
}
const line=(p,col,n)=>shape(p,null,col,n);
function shade(top,bot,...cols){
 const j=c.createLinearGradient(0,top,0,bot);cols.forEach((q,i)=>j.addColorStop(i/(cols.length-1),q));return j
}
function halo(x,y,r,color=e,alpha='88'){
 const q=c.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,color+alpha);q.addColorStop(1,color+'00');
 rect(x-r,y-r,r*2,r*2,q)
}
function moon(x,y,r,col=snow){
 halo(x,y,r*2.6,col);dot(x,y,r,r,col);dot(x,y,r+6,r+6,null,col+'66',1.5);
 for(let i=0;i<10;i++)dot(x+(rand()-.5)*r*1.04,y+(rand()-.5)*r*1.05,r*rand()*.21,rand()*r*.15,'#80526814')
}
function mountains(){
 for(let k=0;k<4;k++){
  c.beginPath();c.moveTo(-5,666);let rough=0;
  for(let x=-5;x<=1680;x+=5){
   rough=.71*rough+(rand()-.5)*18;
   const n=x*.012+k*2+z;
   c.lineTo(x,277+k*69+cos(n*.37)*51+sin(n)*39+cos(n*2.2)*21+rough)
  }
  c.lineTo(1680,664);c.closePath();c.fillStyle=a+['48','64','96','ec'][k];c.fill()
 }
}
function water(y){
 rect(0,y,1664,695-y,shade(y,608,b,a,night));
 for(let i=0;i<250;i++){
  const x=rand()*1664;rect(x,y+rand()*(580-y),8+rand()*125,1+rand()*2,Math.abs(x-830)<120?e+'54':e+'21')
 }
}
function tiled(y,col=night){
 rect(0,y,1664,24,col);rect(0,y+8,1664,2,gold);
 for(let x=0;x<1680;x+=23){dot(x,y,11,8,col,'#916751',1.7);dot(x,y,4,3,b)}
}
function post(x,y,width=46,col=wood){
 rect(x-width/2-4,y,width+8,630,night);rect(x-width/2,y,width,624,col);
 rect(x-width*.32,y,width*.11,624,'#ffe49235');
 for(const h of [2,25,56,383]){rect(x-width*.64,h+y,width*1.28,12,night);rect(x-width*.64,h+y+2,width*1.28,2,gold)}
}
function roof(x,y,s,dir=1){
 at(x,y,dir===1?0:PI,s,()=>{
  shape('M-197 -60Q-125 -14 -60 -76H65Q139 -16 199 -60Q183 -33 154 -20L136 3H-139L-164 -24Z',shade(-66,0,b,night,wood),night,5);
  line('M-193 -56Q-125 -28 -66 -35H71Q143 -28 194 -54M-148 -16H148',gold,3);
  for(let i=-10;i<=10;i++)at(i*14,-23,i*.035,1,()=>{line('M0 -13V0','#ab8363',2);dot(0,1,5,5,wood,gold,1.5)});
  rect(-105,0,210,56,wood);rect(-110,43,220,5,gold);
  for(let i=-4;i<=4;i++)rect(i*21-6,9,12,24,i%2?d:e)
 })
}
function pagoda(x,y,s,dir=1){
 for(let i=0;i<4;i++)roof(x,y-i*89*s*dir,s*(1-i*.124),dir);
 rect(x-3,y-dir*338*s,6,96*s*dir,gold);dot(x,y-dir*338*s,7,7,gold)
}
function lamp(x,y,s,clr='#ff7542'){
 at(x,y,0,s,()=>{
  rect(-2,-430,4,430,wood);halo(0,0,79,clr);
  dot(0,0,28,37,shade(-40,40,'#a03530',clr,'#f5b15b','#963133'),night,3);
  dot(0,0,18,36,null,'#7c2a373e',3);dot(0,0,9,35,null,'#7620284a',2);
  for(const y of [-38,29]){rect(-18,y,36,10,wood);rect(-15,y+2,30,3,gold)}
  rect(-3,38,6,21,gold);shape('M-5 53H5L9 80L0 75L-8 80Z',clr)
 })
}
function curtain(x,y,r,s){
 at(x,y,r,s,()=>{
  shape('M-98 -230L92 -202Q153 -18 0 144Q-62 204 38 409L-5 391L-36 421L-73 393L-101 410Z',shade(-69,420,'#3e192c','#9e2c36','#531127','#9c3237'),night,5);
  for(let i=0;i<4;i++)at(-i*22,0,-i*.012,1,()=>line('M59 -99Q80 50 -9 132Q-28 231 18 366','#47162d9e',6));
  line('M78 -80Q104 24 -8 152Q-51 242 21 393M-79 158L-14 135M-81 169L-8 145',gold,5)
 })
}
function seal(x,y,s,angle=0){
 at(x,y,angle,s,()=>{
  shape('M-12 0H12V62L2 56L-8 64L-12 51Z',shade(0,65,'#fae6ae','#c68649'),wood);
  line('M-6 8L6 9M-6 14L6 15L-6 24L6 27L-4 34L4 42M0 7L-1 51','#9c3430',2.8)
 })
}
function gong(x,y,s){
 at(x,y,0,s,()=>{
  rect(-4,-370,8,282,wood);dot(0,-94,15,17,null,gold,7);
  shape('M-73 69L-59 28L-52 -39Q-51 -90 -7 -91Q48 -94 52 -39L59 27L73 69Z',shade(-87,67,'#dba866','#805139','#312638','#9f6245'),night,4);
  line('M-50 -48Q-2 -65 49 -49M-54 -37Q1 -51 53 -37M-61 22Q0 7 60 22M-63 31Q0 17 63 31',gold,3);
  for(let i=-3;i<=3;i++)dot(i*13,-20+i*i*.76,3.8,4,gold);
  dot(0,66,72,13,night,gold,4);dot(0,77,12,13,gold,night,3);
  line('M-7 -85L-22 -57L-12 -42L-26 -6L-15 8L-25 34',night,4)
 })
}
function blossom(x,y,s,col='#ffb0a1'){
 at(x,y,.14,s,()=>{
  for(let i=0;i<5;i++)at(0,0,i*PI*.4,1,()=>dot(0,-9,8,11,col));
  dot(0,0,6,6,gold)
 })
}
function mask(x,y,r,s,type){
 at(x,y,r,s,()=>{
  shape('M-60 -28L-73 -60L-40 -48Q-16 -68 9 -58L39 -48L69 -64L58 -20L46 23L5 65L-40 30Z',shade(-76,51,snow,'#cbad8c','#776276'),night,4);
  for(let i of [-1,1])at(23*i,-9,(type===2?-.38:.18)*i,1,()=>{
   dot(0,0,17,11,night);dot(3,0,4,7,type===2?'#ff714f':e);
   if(type===1)line('M-4 3L-8 30M2 6L2 23',b,5)
  });
  if(!type)shape('M-29 10Q0 24 30 6Q-5 57 -29 10Z',night,'#9f3549',3);
  else if(type===1)dot(0,33,7,14,night);
  else line('M-22 30L-6 19L5 25L17 16L27 27',night,6);
  line('M-36 -38L-8 -24L0 -41L9 -28L38 -43',b,7)
 })
}
function arch(){
 both(560,0,()=>{post(0,-12,45);post(-218,67,34);lamp(-53,168,.92);lamp(-178,138,.67)});
 tiled(63);tiled(82)
}
function stage0(){
 mountains();moon(843,254,116,'#ffbd90');
 // 层层喜门，两侧的送亲纸偶没有脚。
 for(let i=0;i<3;i++){
  const w=190+150*i,y=166-57*i;
  both(w,y,()=>{post(0,0,22+i*10,'#6b2432');lamp(-42,54,.58+i*.11)});
  rect(832-w-36,y,w*2+72,21,'#491933');rect(832-w-25,y+3,w*2+50,4,gold)
 }
 both(0,80,()=>{
  line('M0 12Q166 166 386 10Q544 95 727 6','#5c1731',39);
  line('M0 5Q166 159 386 3Q544 88 727 -1','#cb4b40',21);
  line('M0 26Q166 180 386 24Q544 109 727 20',gold,3);
  blossom(384,4,2.1);curtain(588,128,PI*.012,1.21);
  for(let i=0;i<4;i++)at(252+i*86,411+rand()*43,.16*rand(),1,()=>{
   shape('M-19 0L-42 110L-3 97L28 117L22 6Z',a);
   dot(0,-5,21,26,'#d6ae99');dot(-7,-5,3,5,a);dot(7,-4,3,5,a);dot(-11,4,4,4,b);dot(11,4,4,4,b)
  })
 });
 at(832,231,-.08,1,()=>{
  dot(0,0,50,49,'#a52a35',gold,3);
  c.fillStyle='#ffd88a';c.textAlign='center';c.font='bold 68px KaiTi,serif';c.fillText('囍',0,24)
 })
}
function stage1(){
 moon(693,178,118,'#e2f2bb');mountains();
 for(let i=0;i<68;i++)at(rand()*1664,610,.35*rand()-.18,.46+rand()*.78,()=>{
  const col=i%4?a+'72':'#0a2433';rect(-9,-1380,18,1390,col);
  for(let j=-1300;j<0;j+=92){
   rect(-12,j,24,7,col);if(rand()>.64)for(let k=-2;k<2;k++)at(0,j,k*.54,1,()=>shape('M1 1Q41 -25 85 6Q49 18 0 0',col))
  }
 });
 both(401,0,()=>{post(0,0,35);gong(-42,258,.77);gong(156,163,.56)});
 tiled(38);rect(326,68,1012,26,wood);gong(831,228,1.11);
 for(let i=0;i<7;i++)seal(600+i*72,83+rand()*15,.64,.18-rand()*.37)
}
function stage2(){
 mountains();arch();
 both(358,205,()=>{
  curtain(30,-134,-.15,1.18);
  for(let i=0;i<18;i++)at(-208+rand()*295,347-rand()*123,rand()*.41-.2,.75+rand()*.37,()=>{
   shape('M-14 -64L-24 -73H22L15 -64Q65 -11 26 0H-26Q-61 -8 -14 -64Z',shade(-77,0,'#d5a456','#874f30'),wood,3);
   line('M-17 -62H19M-18 -55L-26 -33M10 -55L19 -37',wood,3)
  })
 });
 roof(832,182,1.61);rect(666,181,335,90,wood);rect(674,190,318,72,b);
 for(let i=0;i<3;i++)mask(740+92*i,222,i*.12-.12,.53,i);
 for(let i=0;i<12;i++)lamp(245+i*105,99+32*sin(i*.84),.49,'#ffc662')
}
function stage3(){
 moon(685,202,127,'#ffd4cd');mountains();water(356);
 at(998,322,-.41,.97,()=>{
  shape('M-222 -105L-174 -61L136 -39L227 -85L168 0H-149Z',wood,night,6);
  line('M-187 -76L-159 -43L122 -19L192 -52',gold,4);
  rect(-18,-283,12,352,night);
  shape('M-20 -272Q-179 -236 -144 -114L-79 -144L-108 -106L-34 -112Z',shade(-282,-117,'#c99f90','#704251'),wood,4);
  line('M-20 -224L-127 -179M-21 -180L-152 -129',wood,3)
 });
 both(464,0,()=>{post(0,100,24);lamp(-30,223,.8);line('M0 130Q-156 257 -240 151M0 144Q76 270 241 186',wood,7)});
 for(let i=0;i<42;i++)at(rand()*1664,407+rand()*153,.32*rand()-.16,.55+rand()*.8,()=>{
  dot(0,0,56,12,'#24595d',night);
  if(i%3===1)for(let j=-2;j<=2;j++)at(0,0,j*.46,1,()=>shape('M0 1Q-21 -15 0 -45Q19 -19 0 1Z',shade(-43,0,ivoryRose,'#bc607f')))
 })
}
const ivoryRose='#ffddcc';
function crystal(x,y,r,s){
 at(x,y,r,s,()=>{
  shape('M-30 0L-27 -102L-6 -147L23 -118L33 -6Z',shade(-148,0,e,b,a),night,3);
  line('M-24 -106L-4 -85L20 -118M-4 -86L2 -12',e,3)
 })
}
function stage4(){
 for(let i=0;i<88;i++)at(rand()*1664,-34,rand()*.22-.11,.54+rand()*1.5,()=>{
  shape('M-54 0L-8 111L4 206L19 121L45 0Z',shade(0,205,night,a,b))
 });
 both(403,0,()=>{
  at(11,161,-.09,1,()=>{post(0,-42,55);line('M-142 -28L0 108',wood,31)});
  for(let i=0;i<17;i++)crystal(rand()*525-161,563-rand()*65,rand()-.5,.85+rand()*1.63)
 });
 rect(294,103,1080,42,wood);line('M311 107H1359M328 138H1347',gold,3);
 for(let i=0;i<8;i++)lamp(366+i*133,183+rand()*94,.46+rand()*.36,'#78fdcf');
 halo(832,276,258,e,'61');
 for(let i=0;i<17;i++)at(311+rand()*1032,576,rand()*.43-.21,.38+rand()*.75,()=>{
  rect(-9,-70,18,70,a);shape('M-61 -59Q-4 -150 65 -59Q-4 -43 -61 -59Z',shade(-104,-54,'#69f9cf',b));dot(12,-77,9,6,e)
 })
}
function stage5(){
 for(let i=0;i<11;i++)at(rand()*1664,0,.36,.34+rand(),()=>rect(0,-36,90,1070,shade(0,836,'#9ffae84c','#8ce6ff00')));
 both(421,0,()=>{post(0,-17,64,'#224461');post(128,89,38,'#163354');gong(-30,252,.66)});
 at(832,234,0,1,()=>{
  dot(0,0,178,178,a,gold,5);dot(0,0,149,149,b,e,2);
  for(let i=0;i<24;i++)at(0,0,PI*i/12,1,()=>{rect(-2,-142,4,i%3?11:30,gold);dot(0,-161,7,7,i%3?b:snow,gold)});
  line('M-3 0L-61 -75M-3 0L102 -50',gold,8);dot(0,0,26,26,snow,gold,4);halo(0,0,66)
 });
 for(let i=0;i<30;i++)at(rand()*1664,587,.14,.58+rand(),()=>{
  line('M0 0Q-28 -91 -15 -149M-18 -68L-56 -89L-67 -135M-17 -91L9 -111L18 -154M-19 -124L-36 -154',i%3?a:'#8e4e70',12)
 });
 for(let i=0;i<92;i++)dot(rand()*1664,rand()*576,4+rand()*7,8,null,'#c1fffb44',1.6)
}
function stage6(){
 moon(805,236,121,'#ffcb6a');mountains();
 for(let i=0;i<9;i++)at(i*215,406+rand()*80,0,.87+rand()*.5,()=>{
  rect(-70,-190,140,190,'#582f35');rect(-84,-196,168,25,a);
  for(let j=-3;j<=3;j++){rect(21*j-8,-213,14,23,a);rect(21*j-4,-155,9,21,d)}
 });
 both(304,0,()=>{
  for(let i=0;i<4;i++)at(i*99-100,140+rand()*126,.13+rand()*.2,.74+rand()*.58,()=>{
   rect(-6,-47,12,499,wood);shape('M0 -69L11 -39L0 -17L-11 -42Z',gold,wood);
   shape('M3 -19Q88 6 158 -27L133 6L166 12L119 35L143 50L52 59L14 46L3 61Z',shade(-30,60,'#5f2431','#ac3331','#571c2b'),wood,3);
   line('M12 -9L60 4L130 -10M12 40L58 49L98 44M25 8L46 16L26 21L38 34',gold,3);
   dot(74,23,16,15,null,gold,3)
  })
 });
 for(let i=0;i<5;i++)at(0,409+45*i,0,1,()=>shape('M0 23Q356 -61 798 34T1664 12V251H0Z',i%2?'#874936':'#9a5e41'))
}
function stage7(){
 moon(1132,171,108);mountains();water(388);
 for(let i=0;i<40;i++)at(rand()*1664,360+rand()*129,0,.32+rand()*.96,()=>{
  rect(-6,-128,12,150,night);
  for(let j=0;j<4;j++)at(0,-142+j*36,0,.46+j*.16,()=>{
   shape('M-63 32L0 -41L63 32L18 21L0 30L-26 21Z',a);
   shape('M-59 25L1 -41L60 26L15 9L0 15L-29 14Z',shade(-42,23,snow,'#7da4c7'))
  })
 });
 both(320,377,()=>{
  rect(-149,-96,300,156,wood);roof(0,-94,.96);
  line('M-183 -146Q-123 -111 -60 -161H62Q132 -106 185 -147',snow,11);
  for(let j=-2;j<=2;j++){rect(51*j-17,-34,34,56,'#ffb859');rect(51*j-2,-34,4,56,wood);halo(j*51,-12,61,'#ffc25c')}
  lamp(145,-41,.75)
 });
 for(let i=0;i<38;i++)at(rand()*1664,464+rand()*121,0,rand()+.6,()=>shape('M-56 1L-17 -10L74 -2L51 8L-21 9Z','#c4e3ec99'))
}
function chain(x,y,s,r){
 at(x,y,r,s,()=>{
  for(let i=0;i<14;i++){
   dot(0,i*26,7+i%2*3,18,null,night,8);
   dot(0,i*26,7+i%2*3,18,null,'#946760',2)
  }
 })
}
function stage8(){
 rect(0,0,1664,602,shade(0,487,night,'#442032','#d04c24'));
 both(384,0,()=>{
  for(let i=0;i<4;i++){rect(i*119,104,84,463,night);rect(i*119+8,131,61,402,'#502134')}
  curtain(156,115,.04,1);chain(66,-29,1.44,.16);chain(-182,-104,1.2,-.32);
  at(-160,263,-.63,1,()=>{
   shape('M-42 -183L-18 -202L35 -182L20 175L-6 243L-38 146Z',shade(-185,170,night,'#8a4b44','#2d1622'),night,6);
   line('M-33 -172L-28 80L-10 222M-18 59L-8 -157','#ff9756',5)
  })
 });
 at(832,203,0,1,()=>{
  dot(0,-39,64,83,null,night,27);dot(0,-40,65,82,null,gold,11);
  shape('M-95 -11H95V76L67 96H-64L-97 78Z',shade(-9,87,'#a54938',wood),night,7);
  line('M-86 2H82V72H-81Z',gold,4);dot(0,28,19,19,night);shape('M-5 29L-13 63H15L7 28Z',night)
 });
 tiled(61);halo(832,481,288,'#f36927');
 for(let i=0;i<38;i++)at(rand()*1664,575,rand()*.5-.25,.4+rand(),()=>shape('M-19 5Q-35 -51 -7 -86L-1 -59Q2 -120 22 -138Q6 -76 23 -42L31 -54L25 6Z',shade(-116,3,'#fb6d2633','#ffa432','#c13622')))
}
function stage9(){
 moon(832,234,185,'#ffe699');mountains();
 for(let i=0;i<6;i++)pagoda(211+i*253,525+rand()*160,.43+rand()*.48);
 both(311,27,()=>pagoda(0,0,.91,-1));pagoda(832,-10,.81,-1);
 for(let i=0;i<38;i++)at(rand()*1664,370+rand()*185,0,.45+rand()*1.35,()=>{
  shape('M-125 19Q-107 -13 -64 -6Q-38 -52 1 -29Q52 -92 66 -11Q96 -18 134 20Z',shade(-45,19,'#fffbd6d1','#9cbedfc1'));
  line('M-95 10H35Q79 8 47 -12Q28 -18 23 -3H39','#fbf1d7ba',2)
 });
 both(340,444,()=>{for(let i=0;i<12;i++){rect(i*32-210,-i*22,48,163,a+'66');rect(i*32-210,-i*22,58,7,d)}})
}
function stage10(){
 for(let i=0;i<7;i++){
  let x=i*263+34;rect(x-133,117,258,483,wood);
  roof(x,174,.91);roof(x,329,.8);
  for(let n=-2;n<=2;n++)rect(x+n*41-15,253,22,54,a)
 }
 both(575,0,()=>{post(0,22,51);lamp(-45,175,.96,'#78fbd8');curtain(85,121,-.18,1.1)});
 for(let i=0;i<13;i++){
  const x=113+i*121;lamp(x,i%2?119:82,.55,'#61f5e7')
 }
 for(let j=0;j<7;j++){
  const x=832+(j-3)*144,y=209+Math.abs(j-3)*19;
  rect(x-1,0,3,y,night);mask(x,y,.17*cos(j*3.2),j===3?1.26:.91,j%3)
 }
 halo(845,493,310,'#57ffc2','54')
}
function stage11(){
 moon(830,191,150,'#ed674f');mountains();
 pagoda(416,366,.85);pagoda(1256,355,.8);water(335);
 for(let i=0;i<58;i++){
  const x=rand()*1664,y=351+rand()*175;halo(x,y,32,'#fc6637');
  shape('M'+(x-22)+' '+y+'l15 11h17l14 -11Z',wood);
  dot(x,y-4,5,10,'#ffd77b')
 }
 both(512,125,()=>{post(0,-60,44);curtain(90,0,.14,1.06);lamp(-74,76,.91)});
 for(let i=0;i<7;i++)at(265+i*185,436,0,1,()=>{
  dot(0,-50,21,26,night);
  shape('M-15 -28L-39 -12L-60 52L66 54L32 -12L16 -28Z',night);
  if(i!==3){dot(-7,-48,2,2,e);dot(8,-48,2,2,e)}
 });
 rect(122,464,1460,112,wood);rect(118,460,1467,12,'#874137');
 for(let i=0;i<16;i++)at(155+i*90,454,0,1,()=>{
  shape('M-24 -15L-14 6H10L24 -15Z',snow);dot(0,-16,24,6,d);
  if(i%3===0){rect(-3,-61,8,46,'#c84637');dot(0,-65,5,13,'#ffce86');halo(0,-66,51,'#fe7d3b')}
 })
}
const sets=[stage0,stage1,stage2,stage3,stage4,stage5,stage6,stage7,stage8,stage9,stage10,stage11];
function paint(){
 if(!cache){cache=document.createElement('canvas');cache.width=1664;cache.height=768}
 c=cache.getContext('2d');c.setTransform(1,0,0,1,0,16);c.lineJoin='round';c.lineCap='round';
 seed=239+z*72;[a,b,d,e]=colors[z];
 rect(0,-16,1664,768,shade(0,543,a,b,d));halo(750,263,630,e,'44');
 for(let i=0;i<190;i++)dot(rand()*1664,rand()*350,1.2,1.3,'#fffbe271');
 sets[z]();
 // 让平台轮廓、人物、小字以及红绿判定条处于高对比区。
 rect(0,-16,1664,768,shade(0,606,'#0e0d216a','#15203318','#0b183142','#0a1a3266','#0a1126b3'));
 const j=c.createLinearGradient(0,0,1664,0);j.addColorStop(0,'#07102299');j.addColorStop(.42,'#07102200');j.addColorStop(.63,'#07102200');j.addColorStop(1,'#07102299');
 rect(0,-16,1664,768,j);
 last=z
}
function draw(ctx,sc,live=0){
 z=(sc.zone|0)%12;if(z!==last)paint();
 const ratio=Math.min(1,Math.max(0,(sc.cam||0)/Math.max(1,(sc.width||1920)-1280)));
 ctx.save();ctx.drawImage(cache,-16-Math.round(352*ratio),-16);
 const ink=z===7||z===9?snow:e,ascend=z===4||z===5||z===8||z===10||z===11;
 c=ctx;
 for(let i=0;i<42;i++){
  const t=live*(.13+.01*(i%9)),s=i*71;
  const x=((s*31-218*ratio+19*sin(t+i)-live*(z===6?68:8))%1392+1392)%1392-56;
  const y=((i*127+(ascend?-1:1)*t*127)%509+509)%509+17;
  c.globalAlpha=.31+.25*sin(i+t*6);
  if(z===5)dot(x,y,3+i%7,3+i%7,null,ink,1.4);
  else if(z===6||z===9)rect(x,y,31+i%27,1.3,ink);
  else dot(x,y,1+i%3,z===0||z===3?5:1+i%3,ink)
 }
 c.globalAlpha=.35+.12*cos(live*2.4);
 halo(832-(16+352*ratio),z===8?420:254,139,e,'53');
 ctx.restore()
}
return Object.freeze({draw});
})();
