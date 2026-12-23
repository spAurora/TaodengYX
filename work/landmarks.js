// 桃灯夜行 · 河山旧影。每一幅中景均用地图局部坐标画入可复用底片。
;(()=>{
'use strict';
const {PI,sin,cos,abs,min,max,floor}=Math,T=PI*2;
const palettes=[
 ['#142832','#2d4746','#d87968'],['#0c2931','#345b47','#9cd4a0'],
 ['#321f2a','#6e493d','#f2ab52'],['#28203b','#665177','#ffb4ad'],
 ['#161b38','#403966','#88c7fd'],['#0d2435','#225864','#77edd8'],
 ['#392032','#803c39','#ffbb68'],['#152338','#445774','#c3e2ff'],
 ['#241324','#662729','#ff7234'],['#26383e','#536964','#fff2b7'],
 ['#161829','#43375d','#68ebd7'],['#231625','#5c1e2b','#f55140']
];
const gold='#eac27e',red='#a33d37',snow='#c0d8e7';
let c,N,M,A,z,r,seed,spots=[],key=-1;
const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
function at(x,y,a=0,s=1,h=s){c.save();c.translate(x,y);if(a)c.rotate(a);if(s!==1||h!==1)c.scale(s,h)}
function pop(){c.restore()}
function grad(y,Y,...cols){let g=c.createLinearGradient(0,y,0,Y);cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v));return g}
function rect(x,y,w,h,q){c.fillStyle=q;c.fillRect(x,y,w,h)}
function e(x,y,w,h,q,a=0){c.beginPath();c.ellipse(x,y,w,h,a,0,T);c.fillStyle=q;c.fill()}
function line(x,y,X,Y,q,w=1){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=q;c.lineWidth=w;c.stroke()}
function d(s,q,k,w=1){let g=new Path2D(s);if(q){c.fillStyle=q;c.fill(g)}if(k){c.strokeStyle=k;c.lineWidth=w;c.stroke(g)}}
function arc(x,y,R,q,w=1,a=0,b=T){c.beginPath();c.arc(x,y,R,a,b);c.strokeStyle=q;c.lineWidth=w;c.stroke()}
function haze(x,y,w,h,q,fade=.55){
 at(x,y,0,w,h);c.globalAlpha*=fade;let g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,q);g.addColorStop(1,q+'00');rect(-1,-1,2,2,g);pop()
}
function light(x,y,w,q=A){
 haze(x,y,w,w,q,.54);let a=c.getTransform();spots.push([a.a*x+a.c*y+a.e,a.b*x+a.d*y+a.f,w*abs(a.a),q])
}
function twins(f){for(const s of [-1,1]){at(0,0,0,s,1);f(s);pop()}}
function lamp(x,y,scale=1,q=A){
 at(x,y,0,scale);line(0,-76,0,48,N,2);line(0,12,0,44,q,3);
 light(0,0,58,q);e(0,0,17,24,q);e(0,0,9,22,'#fffbc880');
 for(let n=-1;n<=1;n+=2){rect(-11,21*n-3,22,6,N);line(-12,n*15,12,n*15,M)}
 pop()
}
function rope(x,y,X,Y,sag,num,q=A){
 let py=y,px=x;
 for(let j=1;j<=24;j++){
  const t=j/24,a=x+(X-x)*t,b=y+(Y-y)*t+sag*4*t*(1-t);
  line(px,py,a,b,N,2);py=b;px=a;
  if(num&&j<24&&j%num===0){line(a,b,a,b+17,N,2);lamp(a,b+27,.55,q)}
 }
}
function roof(x,y,w=1,ice=false){
 at(x,y,0,w);
 d('M-201 2 Q-146 19 -77 -17 L-22 -60 L0 -68 L26 -60 Q105 12 180 5 L204 -3 L176 22 Q0 51 -176 22 Z',grad(-66,31,M,N),N,5);
 twins(()=>{
  for(let j=5;j<180;j+=9){
   let a=j*.78,h=-62+66*(1-(1-a/149)**2);line(a,h,j,32-j*j*.00028,'#ffffff20',2)
  }
  d('M0 -68 Q63 -16 115 -6 Q193 16 203 -17 L198 7 Q153 27 0 -60 Z',ice?snow:N,ice?snow:'#cfac7755',2);
  d('M0 33 Q134 33 179 20 L167 32 Q108 54 0 49Z',N);
  d('M0 33 Q134 33 179 20',null,ice?snow:'#ca9e6a83',ice?7:3);
  for(let i=0;i<4;i++)rect(125-i*8,39+i*4,9+i*7,6,M);
 });
 rect(-4,-96,8,37,N);e(0,-91,7,9,M);e(0,-102,3,5,gold);pop()
}
function tower(x,y,s=1,floors=1,ice=false){
 at(x,y,0,s);
 for(let i=0;i<floors;i++){
  at(0,-i*102,0,1-i*.09,1);
  rect(-118,24,236,148,grad(24,169,N,M,N));
  for(let j=-3;j<=3;j++){
   let a=j*31;rect(a-12,54,24,86,N);rect(a-10,59,20,51,(i+j)%3===0?A+'b8':M);
   for(let b=-1;b<=1;b++)line(a+6*b,58,a+6*b,110,N,2);
   for(let b of [66,99,75])line(a-11,b,a+11,b,N,2)
  }
  twins(()=>{rect(119,22,14,193,N);rect(121,52,3,164,'#a9795b');lamp(151,72,.67);});
  roof(0,0,1,ice);pop()
 }
 pop()
}
function rock(x,y,s,h=1){
 at(x,y,0,s,s*h);d('M-75 135 L-52 -45 L-34 -91 L-18 -94 L-4 -127 L41 -104 L56 -32 L82 136 Z',grad(-116,114,M,N),N,3);
 d('M-75 130L-51 -48L-33 -89L-18 -92L-4 -125L16 -109L-19 -49L-22 38L-35 48Z','#f3efcd22');
 for(let i=0;i<38;i++){let a=rand()*82-40,b=rand()*180-80;line(a,b,a+rand()*13-8,b+rand()*52,N+'64',rand()*4)}
 pop()
}
function moon(x,y,r,col=A){
 haze(x,y,r*1.63,r*1.63,col);e(x,y,r,r,grad(y-r,y+r,col,col+'33'));
 for(let j=0;j<16;j++)e(x+(rand()-.5)*r,y+(rand()-.5)*r,r*rand()*.34,r*rand()*.12,M+'18');
 arc(x,y,r+6,col+'72',2)
}
function branch(x,y,a,len,w,col,fruit=false){
 const X=x+sin(a)*len,Y=y-cos(a)*len;
 line(x,y,X,Y,N,w);line(x-w*.28,y,X-w*.28,Y,M,w*.22);
 if(w>4.2){
  branch(X,Y,a-rand()*.66,len*.74,w*.65,col,fruit);
  branch(X,Y,a+.24+rand()*.73,len*.72,w*.59,col,fruit)
 }else{
  for(let i=0;i<34;i++)e(X+rand()*81-40,Y+rand()*36-18,rand()*9+3,rand()*6+1,i<12?N:i<27?M:col,rand()-.6);
  if(fruit&&rand()>.3){line(X,Y,X,Y+18,N,2);e(X,Y+21,12,10,'#d4612e');e(X-4,Y+19,6,5,A);e(X,Y+13,6,3,N)}
 }
}
function pine(x,y,s,ice){
 at(x,y,0,s);line(0,0,-3,-284,N,15);
 for(let j=0;j<8;j++){
  let y=-267+j*29,w=20+j*11;at(j%2*7,y,0,w/110,1);
  d('M0 -50Q-28 -8 -119 18 L-58 12 L-80 27 L-14 15 L-31 35 L114 20 Q45 1 0 -50',N);
  d('M-96 11Q-33 -8 0 -44Q38 1 99 15L55 14L11 -2L39 13L-13 6L-24 17L-22 3Z',ice?snow:M);pop()
 }
 pop()
}
function bridge(x,y,s,glow=false){
 at(x,y,0,s);
 c.lineCap='butt';
 d('M-299 153Q0 -131 299 153L244 250Q193 67 0 37Q-193 67 -244 250Z',M);
 for(let i=0;i<29;i++){let a=PI+i*PI/29;
  arc(0,250,222,i%3===0?M:N,43,a,a+PI/29-.004);
  line(199*cos(a),250+199*sin(a),244*cos(a),250+244*sin(a),'#a398785e',2)}
 arc(0,250,196,M,6,PI,T);arc(0,250,246,N,10,PI,T);
 for(let i=-9;i<=9;i++){
  let a=i*34,y=a*a*.00157;
  line(a,y-51,a,y+22,N,11);e(a,y-51,9,7,M);line(a-3,y-54,a-3,y+9,'#c4b8a96a',2);
  if(i<9)for(let h of [-38,-21,0,13,23,35])line(a,y+h,a+34,(a+34)**2*.00157+h,N,h<0?4:12);
  if(i<9)line(a,y-2,a+34,(a+34)**2*.00157-2,'#e8c59688',2);
  if(glow&&i%4===0){line(a,y-52,a,y-82,N,4);lamp(a,y-82,.68)}
 }
 pop()
}
function boat(x,y,s,col){
 at(x,y,0,s);
 d('M-205 -35Q-103 -1 130 -12L213 -48L139 8Q77 36 -145 18Z',N,M,4);
 d('M-165 -15L107 -7L166 -29',null,gold+'88',3);
 line(-25,0,-25,-354,N,10);line(109,0,109,-241,N,6);
 for(let i=0;i<2;i++){
  at(i?108:-25,i?-31:-45,0,i?-.68:1,i?.68:1);
  d('M-4 -289Q-171 -178 -158 4L34 -16Q-12 -140 -4 -289Z',grad(-279,0,col,M),N,2);
  for(let j=0;j<9;j++){let t=j/9;line(-4-154*(1-t*t),4-293*t,31-33*t,-15-275*t,N,3)}
  pop()
 }
 rope(-195,-34,-24,-343,45,0);rope(-25,-340,189,-35,44,0);
 rope(-187,-42,172,-59,-64,4);pop()
}
function falls(x,y,w,h,col){
 at(x,y);
 for(let i=0;i<40;i++){
  const k=rand()*w-w*.5,g=grad(0,h,col+'39',col+'ae',col+'05');
  rect(k,rand()*18,rand()*w*.12+1,h,g);
  e(k*2,h-17+rand()*24,rand()*44,rand()*10,col+'3a')
 }
 haze(0,h-25,w*2.6,37,col);pop()
}
function lotus(x,y,s,flower=true){
 at(x,y,0,s);d('M-3 240Q27 77 -6 -4',null,N,8);
 if(flower){
  light(0,-44,124,A);for(let j of [0,-1,1,-2,2,-3,3,-4,4]){
   at(0,0,j*.37,1,1.1-abs(j)*.075);
   d('M0 0Q-47 -57 0 -109Q43 -54 0 0',grad(-109,0,'#ed96af','#fbdac9',A,M),M,1);
   for(let n=-2;n<=2;n++)d('M0 -6Q'+(n*17)+' -60 0 -104',null,'#98557755',.68);
   pop()
  }
  for(let j=-9;j<=9;j++){
   const a=j*2.9,b=-27+Math.sin(2.45*j)*6;
   line(j,-13,a,b,'#f3c684',1.1);e(a,b,1.3,2.8,gold,j*.1)
  }
  e(0,-14,24,9,gold);
  for(let j=-5;j<=5;j++)e(j*3.5,-13+2*sin(j*1.6),1.4,2,'#9e623f')
 }else{
  e(0,0,130,33,M);for(let j=0;j<24;j++)line(0,5,128*cos(j*.262),31*sin(j*.262),'#ffe8c854',1)
 }
 pop()
}
function waterfallStone(){
 rock(-133,355,1.65,1.12);rock(146,362,1.5,1.24);falls(-5,191,97,319,A)
}
function mushroom(x,y,s,col){
 at(x,y,0,s);d('M-41 198Q-8 86 -29 -2L28 -2Q11 95 64 198Z',grad(0,174,col,M,N),N,3);
 haze(0,0,198,103,col);e(0,1,119,31,col);for(let j=0;j<45;j++)line(0,21,119*cos(j*.14),28*sin(j*.14),M+'61',1);
 d('M-123 0Q-102 -83 -28 -89Q46 -109 125 0Q1 -35 -123 0Z',grad(-89,-5,M,N),col,2);
 for(let i=0;i<25;i++){let a=rand()*166-83;e(a,-34-rand()*max(0,48-abs(a)*.55),2+rand()*8,rand()*3+1,col+'96')}
 light(0,10,58,col);pop()
}
function flag(x,y,a,col){
 at(x,y,a);line(0,0,0,387,N,8);e(0,-6,6,13,gold);
 d('M1 12Q60 37 143 2L95 51L161 65L106 75L135 92Q62 88 1 117Z',grad(3,113,col,M),N,3);
 arc(55,60,25,gold+'88',3);arc(55,60,17,gold+'88',2);pop()
}
function shell(x,y,s,col){
 at(x,y,0,s);for(let j=-7;j<=7;j++){
  at(0,0,j*.175,1,1-abs(j)*.037);
  d('M0 0Q-40 -145 -20 -203Q0 -238 20 -203Q40 -121 0 0Z',grad(-220,0,col,M,N),N,1.5);
  line(0,-11,-9,-204,'#fffad04d',3);pop()
 }pop()
}
function chain(x,y,X,Y,n,sag=0){
 for(let i=0;i<=n;i++){
  let t=i/n,h=(Y-y)+sag*(4-8*t),w=(X-x),L=Math.hypot(w,h)/n;
  at(x+w*t,y+(Y-y)*t+sag*4*t*(1-t),Math.atan2(h,w));
  if(i%2===0){line(-L*.65,0,L*.65,0,N,8);line(-L*.61,-2,L*.61,-2,M,2)}
  else{c.beginPath();c.ellipse(0,0,L*.76,L*.39,0,0,T);c.strokeStyle=N;c.lineWidth=8;c.stroke();c.strokeStyle=M;c.lineWidth=2;c.stroke()}
  pop()
 }
}
function bamboo(x,y,a,s,scar){
 at(x,y,a,s);rect(-29,0,58,570,N);rect(-24,0,38,570,M);rect(-21,0,5,570,'#cceabc33');
 for(let k=0;k<5;k++){
  rect(-32,k*103,64,9,N);rect(-32,k*103,64,2,A+'9b');
  if(scar)for(let i=0;i<23;i++){let u=rand()*44-24,l=rand()*84+k*103+13;e(u,l,2+rand()*5,3+rand()*8,'#1d172b80')}
  if(k>0&&k<4){at(24,k*103,k*.23-.8,k%2?-1:1,1);d('M0 0Q81 -67 139 -38',null,N,4);
   for(let h=0;h<8;h++)e(43+h*12,-36+sin(h)*12,32,5,h%2?M:N,h%2?-.66:.8);pop()}
 }
 e(0,0,29,14,N);e(0,0,24,10,'#0b1924');e(0,2,24,6,A+'26');pop()
}
function sheaf(x,y,s){
 at(x,y,0,s);
 for(let i=0;i<68;i++){
  const a=rand()*2-1;
  const h=-147+rand()*34,co=i%3?M:gold;
  line(a*71,87,a*23,0,co,4);line(a*23,0,a*86,h,co,4);
  e(a*87,h,6,27,i%3?A:gold,a*.66)
 }
 for(let i=-8;i<=6;i+=4)line(-28,i,28,i+3,N,4);
 pop()
}
function wheel(x,y,r){
 at(x,y,0,r/140);
 for(let i=0;i<18;i++){
  at(0,0,T*i/18);rect(-6,-152,12,150,N);line(-3,-143,-3,-25,M,3);rect(-18,-158,36,12,N);line(-18,-158,18,-158,A+'b6',3);
  pop()
 }
 for(let j of [25,98,135]){arc(0,0,j,N,15);arc(-1,-2,j,M,6)}
 e(0,0,21,21,N);e(0,0,8,8,A);pop()
}
function spires(x,y,s,col){
 at(x,y,0,s);
 for(let i=-4;i<=4;i++){
  at(i*32,0,i*.14,1,.49+rand()*.57);
  d('M-39 0L-29 -244L-13 -351L23 -277L48 0Z',grad(-340,-13,col,M,N),N,2);
  d('M-36 -12L-29 -244L-13 -351L-7 -259Z','#ffffff3a');
  line(-13,-351,-6,-273,col,3);pop()
 }pop()
}
function coral(x,y,a,len,w,col){
 let X=x+sin(a)*len,Y=y-cos(a)*len;
 line(x,y,X,Y,N,w+5);line(x,y,X,Y,col,w);line(x-w*.25,y,X-w*.25,Y,gold+'6f',w*.13);
 if(w>5){
  coral(X,Y,a+rand()*.68-.4,len*.86,w*.79,col);
  coral(X,Y,a+(rand()>.5?1:-1)*(.6+rand()*.7),len*.81,w*.7,col)
 }else e(X,Y,rand()*5+3,rand()*5+3,gold)
}
function wall(x,y,w){
 at(x,y);
 rect(-w,0,2*w,230,grad(0,210,M,N));
 for(let j=-w;j<w;j+=44){rect(j,-30,25,34,M);rect(j,-30,25,4,gold+'72')}
 rect(-w,0,2*w,13,N);
 for(let i=0;i<22;i++){
  line(-w,i*11,w,i*11,N+'88',2);
  for(let j=-w+(i%2)*18;j<w;j+=42)line(j,i*11,j,i*11+10,N+'99')
 }
 e(0,163,63,90,N);rect(-63,162,126,73,N);arc(0,131,66,'#dbac7177',5,PI,T);pop()
}
function island(x,y,s){
 at(x,y,0,s);d('M-127 -8L-61 -22L101 -19L145 -6L123 28L96 47L51 50L43 90L16 72L-11 166L-42 65L-85 45Z',grad(-11,140,M,N),N,3);
 for(let i=-6;i<=6;i++){let a=i*17;e(a,-8,29,11,rand()>.42?M:N);let h=rand()*27+24;line(a,4,a-5,h,A+'4a',4)}
 e(0,-14,108,6,A+'6b');pop()
}
function mask(x,y,s,fox){
 at(x,y,0,s);light(0,0,137,A);
 twins(()=>{
   d(fox?'M-1 -58L43 -59L112 -134L83 -24L96 14L57 54L12 100L-1 100':'M-1 -81Q126 -82 75 28Q58 100 -1 93',grad(-95,90,'#f8e7bb','#cab394','#8c635b'),N,3);
  if(fox)d('M51 -53L97 -106L74 -30Z',red);
  d('M9 -6Q36 7 72 -24Q55 29 15 8Z',N);
  d('M12 -32Q50 -23 73 -51Q59 -12 12 -32M26 26L71 11L41 34M14 38L53 31L36 42Z',red);
   d('M14 -11Q43 -5 68 -32M54 32Q73 26 80 9',null,'#96302c',2);
   e(35,5,6,5,A);e(35,5,1.7,5,N);e(32,2,2,2,'#fffbed')
 });
 d('M-17 44Q0 35 17 44L0 56Z',N);d('M-23 62Q0 71 23 62Q0 82 -23 62',red);
 e(0,-40,5,15,red);pop()
}
function drum(x,y,s){
 at(x,y,0,s);twins(()=>{line(57,57,110,232,N,19);line(115,-105,115,254,M,10);lamp(115,-53,.61,red)});
 e(0,0,115,115,N);e(0,0,106,106,red);e(0,0,91,91,grad(-91,91,gold,'#9f5b44'));
 for(let i=0;i<36;i++)e(cos(i*T/36)*98,sin(i*T/36)*98,3,3,gold);
 arc(0,0,36,red,6);arc(0,0,45,red,2);
 e(0,0,31,31,N);d('M0 -31A31 31 0 1 1 0 31C-20 31 -20 0 0 0C20 0 20 -31 0 -31Z',gold);e(0,-15,5,5,gold);e(0,15,5,5,N)
 pop()
}
function belfry(x,y,s){
 at(x,y,0,s);line(0,-136,0,-85,N,6);
 d('M-72 54Q-53 34 -53 -44Q-40 -95 1 -94Q43 -92 53 -42Q53 27 72 54Z',grad(-90,54,M,'#826949',N),N,3);
 e(0,54,71,18,N);e(0,54,60,13,'#c3794660');
 for(let h of [-45,-33,19,28])line(-52,h,52,h,gold+'ab',4);
 for(let j=-3;j<=3;j++)e(j*14,-8,4,7,gold+'8f');
 line(0,46,0,96,gold,4);e(0,96,7,12,red);pop()
}
function crow(x,y,s){
 at(x,y,0,s);d('M-39 -9Q-18 -11 -2 3Q15 -14 42 -12Q13 -3 0 13Q-9 -1 -39 -9Z',N);pop()
}
// 十二地各自的三段山河与守关场景。各图中心留给关键轮廓。
const scenes=[
 ()=>{ // 石拱桥
  moon(-170,219,79,'#ecbd85');bridge(0,225,1.17,true);
  twins(()=>{tower(294,283,.52);rope(177,253,369,208,55,8,'#ff8c53')});
  for(let i=0;i<9;i++)e(-120+rand()*231,449+i*7,52+rand()*67,2,gold+'50')
 },
 ()=>{
  tower(-105,326,.83,2);tower(211,293,.78);
  branch(264,496,-.4,119,38,'#ee9fa6');branch(-286,502,.12,113,37,'#eb7c81');
  rope(-295,188,302,159,64,3,'#ec9776')
 },
 ()=>{boat(0,505,1.14,'#984444');rope(-370,425,-160,359,54,6);crow(-198,208,.72);crow(-225,243,.43)},
 ()=>{
  moon(0,258,136,'#e77962');roof(0,389,1.35);
  twins(()=>{line(108,406,38,309,N,20);
   d('M29 341C219 254 101 179 246 100M104 272Q229 235 274 167M142 211Q91 194 89 145M167 157L161 98',null,N,13);
   d('M52 326Q138 281 149 189M124 251L216 203',null,gold+'99',3);lamp(211,281,.89,gold);lamp(89,213,.53,red)
  });
  d('M-18 311Q-47 258 -98 265L-61 307L-19 336L0 385L24 331L85 279L100 255Q46 262 12 309Z',N)
 },
 ()=>{waterfallStone();bamboo(-254,191,-.13,.69);bamboo(258,132,.23,.86);bridge(-39,353,.61);rope(-177,188,177,213,45,8)},
 ()=>{for(let i=0;i<7;i++)bamboo(-259+89*i,81+rand()*132,(i-3)*.075,.83+rand()*.37,true);
  rope(-212,192,242,244,74,4,'#87cec4')},
 ()=>{tower(0,271,1.2);belfry(0,395,.68);twins(()=>{bamboo(301,196,.19,.67);rope(164,283,353,212,62,8)})},
 ()=>{moon(-33,271,135,'#8cb7a1');twins(()=>{bamboo(281,136,.18,.96);bamboo(185,218,.23,1.12,true)});
  e(0,282,104,127,N);e(0,282,83,111,'#12303a');arc(0,282,123,gold+'bd',4);
  for(let j=0;j<14;j++){at(0,282,j*T/14);rect(-4,-139,8,39,A+'83');pop()}belfry(0,302,.91)
 },
 ()=>{
  roof(-98,248,1.05);for(let j=-3;j<=2;j++)sheaf(j*88,393-82*cos(j*.54),1.03);
  twins(()=>{flag(243,217,.16,A)})
 },
 ()=>{branch(-54,538,-.24,153,41,'#b04c27',true);branch(-34,486,.72,127,35,'#cd6333',true);rope(-233,222,248,176,58,6)},
 ()=>{tower(-155,309,.92,2);falls(148,173,48,323,A);wheel(76,323,179);line(51,339,282,540,N,21);line(62,344,-98,533,N,18)},
 ()=>{
  moon(-39,217,124,'#e39945');sheaf(0,403,1.37);
  line(0,146,0,493,N,22);line(-183,268,175,229,N,16);
  d('M-85 209L-33 151L39 164L88 225Z',M,N,4);e(0,221,41,29,N);
  for(let a of [-15,15])e(a,219,4,4,'#ff9f3e');
  twins(()=>{for(let i=0;i<11;i++)line(66+i*9,240,87+i*9,302+rand()*46,M,7);sheaf(229,421,.91)});
  for(let j=0;j<15;j++)crow(rand()*550-276,91+rand()*129,.28+rand()*.64)
 },
 ()=>{for(let i=-2;i<=2;i++)lotus(i*126,232+rand()*193,1+rand()*.56,false);lotus(-47,355,1.38);lotus(149,399,.85)},
 ()=>{bridge(0,276,1.16);roof(0,187,.88);twins(()=>{line(101,212,101,303,N,16);lamp(126,250,.65);lotus(240,424,.8)})},
 ()=>{
  twins(()=>{line(301,546,171,127,N,11);line(17,463,171,127,M,4);rope(0,300,176,143,63,0);
  for(let j=1;j<16;j++)line(j*11,299+6*j-j*j,0,435-j*6,'#cff7a968',1.5)});
  for(let j=0;j<113;j++){let a=rand()*403-198,b=172+rand()*247;haze(a,b,16,16,'#fff68f');e(a,b,2,2,'#fff3a7')}
  lotus(16,368,1.04,false)
 },
 ()=>{moon(0,213,113,'#f2d89f');lotus(-5,393,2.04,false);lotus(0,351,1.68);twins(()=>{lotus(235,417,.73)})},
 ()=>{twins(()=>{spires(221,510,.77,A);at(243,51,0,1,-1);spires(0,0,.71,M);pop()});falls(0,76,26,384,A);
  for(let i=0;i<7;i++)e(-23+rand()*54,149+rand()*263,3,13,A)},
 ()=>{mushroom(0,284,1.48,'#87e6fb');mushroom(-206,379,.94,'#cc99f7');mushroom(176,331,.97,'#80bcec')},
 ()=>{at(0,83,PI,.95);spires(-113,0,.74,A);spires(126,0,.88,M);pop();twins(()=>{mushroom(243,408,.65,A);chain(194,111,79,283,11);mask(79,313,.54,false)})},
 ()=>{
  haze(0,275,287,279,'#a770d6');at(0,277);
  for(let i=0;i<22;i++){at(0,0,i*T/22);line(0,0,0,239,'#e4daffaa',2);
   for(let j=43;j<225;j+=26){d('M0 '+j+'Q'+j*.125+' '+j*.85+' '+j*.2817+' '+j*.9595,null,'#cacbfc96',1.4)}
   pop()}pop();mask(0,276,.92,false);
  twins(()=>{line(224,0,224,304,N,4);e(224,310,38,68,'#c5cfed9a');for(let i=0;i<13;i++)line(194,266+i*6,249,289+i*5,'#f6ecff80')})
 },
 ()=>{for(let i=-2;i<=2;i++)coral(i*126,498,i*.12,i===0?89:59,i===0?24:17,i%2?'#ba6b67':'#be5444')},
 ()=>{shell(0,401,1.28,'#95e9df');e(0,418,248,38,M);moon(0,309,79,'#def5e7');e(-31,278,15,22,'#fffdeaaf',.43)},
 ()=>{
  d('M-304 387Q-45 65 313 263L375 207L339 271L367 321L308 275Q-14 115 -284 402Z',M,N,5);
  for(let i=0;i<17;i++){let a=-242+i*31;at(a,187+.00129*(a-65)**2-.039*a,a*.0018,.68+sin(i*.22)*.32);
  d('M-6 0L11 -49L10 0Q111 108 -56 196Q67 81 -6 0Z','#76a9a1',N,3);pop()}
  d('M-318 313L-195 240L-172 325L-289 383L-373 377L-321 353Z','#5c918e',N,4);e(-266,317,19,14,N);light(-266,317,37);e(-266,317,6,6,A)
 },
 ()=>{twins(()=>{tower(217,325,.68,3);falls(121,192,48,304,A)});
  moon(0,262,82,A);line(0,110,0,489,N,18);d('M-93 131Q-72 247 0 228Q72 246 93 131L80 153L77 104L119 155L103 147Q78 261 0 255Q-91 258 -108 137Z',M,gold,4);
  d('M0 75L18 144L0 192L-18 144Z',gold,N,3)}
,
 ()=>{ // 驼铃道
  for(let i=-1;i<=1;i++){at(i*200,308+abs(i)*65,0,i?.72:1.13);
   line(1,-117,1,150,N,7);
   d('M-159 121L-91 -10L0 -100L81 -19L159 124Z',grad(-104,124,'#d79b61',M,N),N,3);
   d('M-52 121L-2 -63L61 121Z',N);
   d('M-140 89L-109 23L-3 -64L103 29L136 81',null,gold+'a9',6);
   for(let j=-1;j<2;j+=2){line(0,-90,191*j,147,N,3);lamp(j*45,13,.64)}
   pop()}
  rope(-276,221,283,209,65,4);flag(-38,101,-.13,red)
 },
 ()=>{
  moon(-133,196,80,'#ffb567');e(5,479,342,43,'#72beb481');
  for(let j=0;j<12;j++)e(rand()*334-160,448+rand()*57,rand()*133,1.6,'#cbe7bf8d');
  twins(()=>{
   d('M205 494Q273 304 198 217',null,N,20);d('M205 494Q273 304 198 217',null,M,9);
   for(let j=-4;j<5;j++){
    at(198,219,j*.5,1,.76);
    d('M0 2Q36 -100 131 -34L84 -49L108 -24Q25 -31 0 2Z',N);pop()
   }
   line(87,411,87,205,N,13);line(86,409,87,205,M,5)
  });
  line(-118,205,118,205,N,18);line(-11,201,-11,322,gold,3);
  d('M-35 301H18L12 344H-28Z',M,N,4);
  e(0,426,133,25,N);rect(-122,383,244,51,M);e(0,381,122,27,N);e(0,383,98,18,'#6298a2')
 },
 ()=>{
  wall(0,311,333);wall(-82,199,131);
  twins(()=>{wall(230,253,73);flag(194,162,.12,red)});
  for(let i=0;i<3;i++){e(-187+190*i,468+i*32,248,85,grad(390,531,'#b77953',M))}
  lamp(-134,244,.86);flag(-77,103,.22,N)
 },
 ()=>{
  moon(0,215,121,'#eca651');
  twins(()=>{flag(158,114,.25,red);flag(190,213,-.43,M);flag(292,162,.51,N);
   d('M41 496L52 255L67 201L74 262L63 494Z',N);
   for(let i=0;i<3;i++){at(156+55*i,404-i*49,.31+i*.18);line(0,9,0,232,N,11);d('M0 -61L27 7L0 29L-26 7Z',M,gold,2);pop()}
  });
  line(-116,199,82,253,N,17);line(-116,197,-87,99,N,14);
  d('M-114 208L59 257L35 281L99 331L-81 296Z',red,N,4)
 },
 ()=>{pine(221,495,1.02,true);pine(-236,476,.78,true);pine(-128,516,1.2,true);pine(79,498,.7,true);rope(-170,294,178,221,77,8,'#ffb362')},
 ()=>{
  moon(15,196,88,'#ecf9ff');twins(()=>{spires(176,386,.68,snow);at(176,386,0,1,-.49);c.globalAlpha=.45;spires(0,0,.68,snow);pop()});
  rect(-172,384,344,11,'#a6eff9');e(0,424,105,30,'#bbe1e768');
  for(let j=0;j<24;j++)e(rand()*385-152,389+rand()*128,rand()*156+7,2,snow+'72')
 },
 ()=>{
  pine(257,449,1.01,true);pine(-251,452,.86,true);
  for(let i=0;i<3;i++){
   at(i===0?-18:i===1?-176:155,i===0?248:334,0,i===0?.83:.64);
   rect(-143,4,269,175,grad(5,169,N,M));
   for(let j=0;j<16;j++)line(-141,7+j*10,121,7+j*10,N,3);
   rect(-92,-89,29,92,M);rect(-101,-93,46,13,N);
   for(let j=0;j<16;j++)haze(-76+j*6,-97-j*8,27+j,14+j,'#eaedec',.26);
   roof(0,0,.88,true);
   for(let j=-1;j<=1;j++){
    const x=71*j;light(x,93,59,'#ff994e');rect(x-18,65,36,55,'#e7a86b');line(x,64,x,120,N,4);line(x-18,97,x+18,97,N,4)
   }pop()
  }
 },
 ()=>{moon(0,237,127,'#abc4e6');pine(-236,475,.98,true);pine(246,460,1.11,true);
  tower(0,235,1.08,1,true);mask(0,316,.81,true);twins(()=>{lamp(156,351,.91,'#fa7463');rope(33,214,183,151,40,6,'#ed8163')})
 },
 ()=>{ // 火星桥
  haze(0,330,307,212,'#ff5d28');
  twins(()=>{chain(0,273,291,108,17,37);line(284,84,284,511,N,32);line(277,99,277,488,M,10);
   for(let j=0;j<=7;j++)line(37*j,273-1.2*j*j-9*j,37*j,328,N,6);
   line(0,305,314,305,N,17);line(0,320,317,320,'#fa7a43',3);line(260,310,65,515,N,26);
   for(let j=0;j<7;j++)line(j*41,319,j*41+64,382,M,10)
  });
  for(let i=0;i<85;i++){let a=rand()*520-246,b=231+rand()*216;e(a,b,2,6,A,.5)}
 },
 ()=>{
  tower(-190,327,.69,2);spires(137,519,.73,A);
  d('M-213 316L-92 336L-92 314L209 314Q184 365 80 371L67 401L116 453L-113 453L-79 394Q-76 367 -213 316Z',grad(312,459,'#825045',N),N,6);
  line(-91,316,203,316,A,6);haze(-26,302,174,47,A);
  at(38,200,.34);line(4,3,244,-81,N,28);line(19,2,242,-83,M,11);
  d('M-105 -58L93 -58L113 -31L94 57L-101 57Z',grad(-52,57,M,N),N,6);
  for(let j of [-61,-50,58,69])rect(j,-57,6,112,'#b76643');pop()
 },
 ()=>{
  twins(()=>{chain(0,238,308,75,13,28);chain(0,341,302,247,17,104);
   chain(226,148,226,342,8);belfry(226,382,.64)});
  chain(-51,86,-51,319,8);chain(58,86,58,319,8);
  d('M-106 273L-91 381L-57 420L60 420L99 366L106 273Z',grad(273,415,M,N),N,5);
  e(0,279,111,27,N);e(0,278,97,19,A);light(0,275,133,A);
  falls(87,281,15,178,A)
 },
 ()=>{
  twins(()=>{rock(250,374,1.39);chain(61,264,316,103,12,57)});
  d('M-152 507L-164 341L-94 219L-82 92H81L95 230L168 331L150 503Z',grad(111,419,M,N,M),N,7);
  for(let h of [127,177,209,322,406])rect(h<311?-102:-173,h,h<311?204:346,15,N);
  e(0,337,92,104,N);e(0,337,75,88,grad(255,413,M,A,'#fee17b'));light(0,337,185,A);
  for(let j=-2;j<=2;j++)rect(j*31-6,248,11,181,N);
  rect(-82,312,164,14,N);twins(()=>{falls(113,366,24,146,A)})
 },
 ()=>{ // 浮石栈
  for(let i=-2;i<=2;i++){
   let h=265+sin(i*1.16)*59;island(i*146,h,.57);
   if(i<2)rope(i*146,h-12,i*146+146,253+sin((i+1)*1.16)*59,48,0);
   if(i%2===0)pine(i*146-13,h,.41,false)
  }
  island(124,457,.96);island(-153,431,.86)
 },
 ()=>{
  island(13,207,1.21);pine(69,197,.37,false);falls(8,208,121,315,'#e2f9ed');
  twins(()=>{island(217,342,.53);falls(227,326,22,181,A);haze(211,337,184,29,'#e0ebcf')})
 },
 ()=>{
  moon(82,184,95,gold);tower(0,326,.72,3);
  twins(()=>{tower(188,375,.53,2);pine(293,462,.68,false);rope(78,248,216,312,47,8)})
 },
 ()=>{
  moon(0,224,128,'#ffe0a0');island(0,432,1.49);
  d('M-76 314Q-44 231 37 267C108 292 8 115 117 136L156 157L113 159Q78 158 104 241Q121 318 30 325L-116 341Z','#d8deca',N,3);
  d('M-49 287Q-137 159 -274 184L-191 205L-265 221L-152 241L-228 260L-97 289L-105 305L-16 311L12 290Z',N);
  d('M-65 274Q-116 190 -216 188L-139 223L-153 220L-61 285Z','#b9c8be');
  e(108,138,12,6,red);e(117,146,4,3,N);line(41,309,19,418,N,4);line(26,308,-31,418,N,4);
  twins(()=>{rope(235,391,307,248,42,8)})
 },
 ()=>{ // 夜航埠
  bridge(152,312,.74);
  boat(-72,471,.88,'#383451');moon(157,180,73,'#98c8ca');
  for(let j=-2;j<=2;j++){let a=j*116,h=190+rand()*119;line(a,h-80,a,412,N,5);lamp(a,h,.85)}
 },
 ()=>{
  for(let i=0;i<7;i++){
   const a=i%2===0?i*.44:-i*.44;
   at((i-3)*86,i%2===0?297:201,a*.12,.63+.33*rand());
   line(0,0,0,149,N,8);
   e(0,0,99,99,N);e(0,0,94,94,i%3?i%3===2?'#945555':'#a58773':M);
   for(let j=0;j<28;j++){line(0,0,95*sin(j*T/28),95*cos(j*T/28),N+'87',1.7)}
   arc(0,0,72,gold+'74',4);arc(0,0,66,gold+'74',1);e(0,0,10,10,N);
   for(let j=0;j<9;j++)e(50*sin(j*T/9),50*cos(j*T/9),6,11,i%2?'#722738':A,j*T/-9);
   pop()
  }
  rope(-347,285,339,308,87,3)
 },
 ()=>{
  bridge(0,306,1.15,true);
  e(0,215,112,112,N);e(0,215,95,95,grad(130,312,A,M,N));arc(0,215,105,gold,3);
  for(let j=0;j<29;j++){at(0,215,j*T/29);rect(-3,99,6,16,gold+'c0');pop()}
  for(let i=0;i<18;i++){at(rand()*381-170,104+rand()*196,rand()*1.8-1,rand()*.74+.5);
   e(-8,0,7,14,A,-.66);e(8,0,7,14,A,.66);e(-7,13,6,7,A);e(7,13,6,7,A);pop()}
 },
 ()=>{
  tower(-69,284,.95,2);
  twins(()=>{line(228,432,228,122,N,19);line(137,151,306,151,M,14);for(let j=-1;j<2;j++)lamp(226+j*54,211,1.14)});
  for(let i=0;i<15;i++){
   at(rand()*474-178,114+rand()*277,rand()*1.62-.81);rect(-18,-12,36,24,'#d0bda3');d('M-18 -12L0 3L18 -12',null,M,1);e(0,1,4,4,red);pop()
  }
 },
 ()=>{ // 落枫阶
  tower(0,268,.54,2);
  for(let i=0;i<20;i++){let w=84+i*9;rect(-w,277+i*11,w*2,11,N);rect(-w,277+i*11,w*2,4,M)}
  twins(()=>{branch(198,497,.12,128,36,'#dc4226');branch(245,383,-.42,103,32,'#ad2833');
   for(let i=0;i<5;i++){line(95+i*29,254+i*38,95+i*29,298+i*38,N,8);lamp(95+i*29,252+i*38,.48,gold)}})
 },
 ()=>{roof(0,212,1.52);twins(()=>{drum(193,347,.71)});drum(0,291,1.02)},
 ()=>{
  wall(0,255,333);tower(0,175,.89);twins(()=>{flag(248,116,-.11,N);lamp(115,294,.93,'#ff9663');
   chain(40,410,232,212,13,12);chain(0,271,144,435,14,32)});
  rect(-49,337,98,129,N);arc(0,345,48,red,6,PI,T)
 },
 ()=>{
  moon(0,219,135,'#df3d35');e(-43,187,100,101,N+'d5');arc(0,219,144,gold+'77',2);
  tower(0,391,.75,2);twins(()=>{tower(234,377,.6,2);rope(102,261,242,207,65,6);chain(81,330,315,173,13,89)});
  for(let i=0;i<16;i++)crow(rand()*461-241,143+rand()*136,.22+rand()*.46)
 }
];
// 两座地标间穿插更远的岸景，视差慢于主建筑。
function bank(){
 switch(z){
  case 0:branch(4,531,.09,119,31,'#e68383');lamp(42,310,.78);break;
  case 1:bamboo(-61,226,-.17,.56,true);bamboo(75,163,.16,.74);break;
  case 2:sheaf(66,411,.73);sheaf(-48,421,.89);for(let i=0;i<5;i++)crow(rand()*245-120,167+rand()*52,.41);break;
  case 3:lotus(-77,393,.62,false);lotus(18,361,.82);lotus(104,448,.54);break;
  case 4:mushroom(-23,381,.83,A);mushroom(106,427,.52,A);break;
  case 5:coral(0,500,.1,66,17,'#88515c');break;
  case 6:flag(-51,267,.16,N);flag(52,319,-.1,M);break;
  case 7:pine(-79,482,.79,true);pine(32,458,.87,true);break;
  case 8:chain(-146,159,148,206,17,92);rock(24,482,1.14);break;
  case 9:island(24,351,.72);pine(1,333,.48,false);break;
  case 10:rope(-179,128,174,175,57,6);tower(0,431,.41);break;
  case 11:branch(15,466,.12,107,26,'#ac3329');lamp(-56,311,.68);break
 }
}
// 路中回望。远处对岸只写地形，人物行动所在的中层才出现物证。
const ivory='#e1d2aa',copper='#b9844c';
function cord(x,y,X,Y,k=100,q=red,w=5){
 c.beginPath();c.moveTo(x,y);c.quadraticCurveTo((x+X)*.5,y+k,X,Y);c.strokeStyle=q;c.lineWidth=w;c.stroke()
}
function sash(x,y,s){
 at(x,y,0,s);
 twins(()=>{
  d('M2 4 C20 -54 72 -46 53 -10 Q26 12 5 5 C38 34 23 64 53 84 L26 79 L13 96 Q26 64 0 11',grad(-32,86,'#ed7952','#9d3029','#5d2731'),N,2);
  d('M6 0Q51 -43 47 -14Q44 -3 6 0',N);line(12,21,27,69,'#efc27087',2)
 });
 e(0,0,13,13,'#fb9553');e(0,3,10,11,red);pop()
}
function panel(x,y,s,paper=ivory){
 at(x,y,0,s);rect(-81,-99,162,198,N);rect(-74,-92,148,184,grad(-92,90,paper,M));
 for(let i=-2;i<=2;i++){
  for(let h of [-1,1]){let k=h*72;
   rect(i*24-8,k-8,16,16,N);rect(i*24-6,k-6,12,12,paper+'ac');
  }
 }
 rect(-65,-60,130,120,N);rect(-60,-55,120,110,paper);
 pop()
}
function letter(x,y,t=0,s=1){
 at(x,y,t,s);d('M-56 -34H56V35H-56Z',ivory,N,3);d('M-55 -34L0 9L56 -34M-55 35L-8 4M56 35L8 4',null,'#815038',2);
 e(0,5,9,9,red);e(-2,2,3,3,copper);pop()
}
function roundel(x,y,w,q){
 at(x,y,0,w/110);
 e(0,0,119,119,N);arc(0,0,114,q,3);arc(0,0,98,q,2);
 for(let i=0;i<28;i++){at(0,0,i*T/28);rect(-5,101,10,10,q);rect(-3,103,6,6,N);pop()}
 pop()
}
function blade(x,y,t,s){
 at(x,y,t,s);
 d('M0 -201L23 -154L11 64H-11L-22 -154Z',grad(-191,54,'#fff5cc',A,M),N,3);
 d('M0 -201L-22 -154L-11 64H0Z',N+'ac');
 d('M-47 39Q0 62 47 39L33 66H-33Z',gold,N,3);line(0,67,0,135,N,17);
 for(let h=69;h<127;h+=9)line(-8,h+3,8,h,copper,4);e(0,138,12,10,gold);pop()
}
function basket(x,y,s){
 at(x,y,0,s);
 d('M-106 -116L-71 52Q0 81 73 52L105 -116Z',grad(-116,63,copper,'#613f33'),N,4);
 for(let i=-6;i<=6;i++)line(i*16,-114,i*11,55,N+'bf',4);
 for(let j=1;j<12;j++){let a=105-j*3,b=-115+13*j;cord(-a,b,a,b,21,j%2?gold:copper,4)}
 e(0,-114,110,25,N);e(0,-117,99,18,'#201920');arc(0,-117,101,copper,9,PI,T);pop()
}
function balances(x,y,s){
 at(x,y,0,s);line(0,-152,0,0,N,13);line(-235,-50,235,50,N,16);line(-230,-54,230,46,copper,4);
 for(let j=-1;j<2;j+=2){
  const a=189*j,b=42*j;for(let side of [-1,1])line(a,b,a+side*78,b+126,gold,3);
  at(a,b+126);d('M-81 0Q-53 82 45 50L81 0Z',grad(0,55,gold,M),N,3);e(0,0,81,14,N);pop()
 }
 e(0,0,19,19,red);e(0,0,9,9,gold);pop()
}
function soulWindow(x,y,s,reverse=false){
 panel(x,y,s,reverse?'#d07059':ivory);
 at(x,y,0,s);
 d('M-49 54Q-41 21 -16 17L-17 7Q-40 -3 -30 -24L-21 -34Q-31 -54 -7 -53Q11 -55 6 -39Q28 -36 21 -21L33 -10L24 -6Q27 7 8 8L10 21Q39 23 50 54Z',N);
 if(reverse)line(-55,40,56,-37,ivory,4);
 pop()
}
function shrineBoat(x,y,s,eyes){
 at(x,y,0,s);
 d('M-237 -91Q-138 -34 20 -61L159 -67L230 -122L131 -8L-137 -9Z',grad(-98,0,M,N),N,4);
 d('M-215 -75Q-100 -41 157 -61L202 -96',null,copper,5);
 d('M-137 -68Q-122 -196 -7 -183Q119 -168 110 -69Z',grad(-175,-69,M,N),N,4);
 for(let i=-5;i<=5;i++){
  const a=i*21;cord(a-9,-75,a+8,-151+abs(i)*12,-55,copper+'99',3)
 }
 if(eyes){
  for(let i of [-1,1]){at(136*i,-48,-.15*i);e(0,0,25,13,ivory);e(2,0,11,12,N);e(-1,-4,3,3,A);pop()}
 }
 lamp(9,-128,.8);pop()
}
function cutPaper(x,y,s,q){
 at(x,y,0,s);for(let i=0;i<8;i++){at(0,0,i*PI/4);
 d('M0 0L-29 -43L-12 -79L0 -106L12 -79L29 -43Z',q);
 d('M0 -21L-15 -46L0 -78L15 -46Z',N);e(0,-46,4,9,q);pop()}
 e(0,0,13,13,gold);pop()
}
function windmill(x,y,s){
 at(x,y,0,s);
 d('M-33 228L-20 1L17 1L31 228Z',N);for(let j=0;j<6;j++){at(0,0,j*PI/3);
  line(0,0,0,-161,N,10);d('M6 -46L59 -108L57 -166L5 -150Z',grad(-170,-45,ivory,copper),N,3);
  for(let j=0;j<5;j++)line(1,-149+j*17,55,-162+j*12,N+'a9',2);pop()
 }e(0,0,22,22,N);e(0,0,11,11,gold);pop()
}
function ribCage(x,y,s){
 at(x,y,0,s);
 d('M-323 -12Q-113 -121 209 -58L328 -121L274 -25L335 33L212 -9Q-104 -59 -303 54Z',grad(-95,43,'#d6d6b2','#6b9b94',N),N,4);
 for(let i=0;i<15;i++){
  let a=i*29-195;at(a,-65+pow2(a)*.00039,.17*i-.84,.7+.3*sin(i*.22));
  d('M-11 -32L-17 -69L11 -32L14 -4Q124 135 -39 197Q81 129 -11 -3Z',grad(-51,183,ivory,'#7eada6',M),N,3);pop()
 }
 d('M-332 -21L-220 -61L-239 25L-327 72L-384 49L-332 34Z','#80a7a2',N,3);e(-294,2,22,16,N);
 light(-291,3,36);e(-291,2,5,6,A);pop()
}
function pow2(t){return t*t}
function vault(x,y,s){
 at(x,y,0,s);
 twins(()=>{rock(235,20,1.55,1.7);line(164,-177,260,108,N,28)});
 d('M-250 56Q-188 -317 27 -248Q161 -246 222 52Q124 -177 -17 -174Q-152 -169 -250 56Z',M,N,8);
 for(let j=-6;j<=6;j++){let y=-242+4.3*j*j;line(j*31,y,j*26,y+41,N,3)}
 pop()
}
// 两条背街在路中各有一幅对应当地异闻的大景。
function caseScene(){
 switch(z*2+r-4){
  case 0:
   rope(-371,112,370,95,70,0);for(let i=-1;i<=1;i++){
    let y=i===0?294:253;line(i*212,y-130,i*212,y,N,5);soulWindow(i*212,y,i?.93:1.24,i===0)
   }
   cutPaper(0,156,.47,red);break;
  case 1:
   twins(()=>{line(278,161,278,491,N,14);cord(278,155,8,149,116,red,15);
    cord(278,159,8,154,115,gold,2);lamp(278,201,1.31,'#f77944');lamp(146,241,.94,'#ec6944')});
   roundel(0,274,81,red);cutPaper(0,273,.69,'#ef6948');sash(0,168,.68);
   line(-257,418,264,418,N,14);sash(0,396,.47);break;
  case 2:
   for(let i=-4;i<=4;i++){
    let x=i*68,h=145+62*cos(i*.8);bamboo(x,h,i*.047,.83,i!==0);
    if(i===0){light(x,h,72,A);e(x,h,16,6,A)}
   }
   for(let j=0;j<4;j++)arc(0,207,72+27*j,A+'9b',2,PI+.31,T-.31);break;
  case 3:
   roof(0,209,1.41);twins(()=>{bamboo(214,227,.08,.88,false);basket(159,376,.68)});
   basket(0,398,.95);lamp(0,303,.81);break;
  case 4:
   twins(()=>{sheaf(274,423,1.03);e(177,287,44,43,M);e(177,284,32,31,N)});
   balances(0,218,1.09);sheaf(-202,285,.31);break;
  case 5:
   moon(0,198,102,'#bad9cb');
   for(let a=-4;a<=4;a++)if(a){at(a*72,234+abs(a)*21,.19);
    d('M-12 0L-32 108L24 109L-4 -1Z',M,N,3);d('M-45 6L0 -35L42 10Z',N);pop()}
   for(let a=0;a<9;a++)e(0,369+a*12,122-a*6,3,ivory+'96');
   lamp(0,347,.9);break;
  case 6:
   twins(()=>{lotus(206,359,.89);lotus(291,258,.71,false);cord(293,204,0,265,123,red,6);cord(236,213,0,265,-62,'#ce4432',4)});
   sash(0,266,1.36);break;
  case 7:
   moon(29,217,114,'#efb196');
   shrineBoat(-146,333,.91,true);shrineBoat(104,434,1.02,true);
   for(let j=0;j<26;j++)e(rand()*442-217,430+rand()*61,rand()*84,1.5,ivory+'8a');break;
  case 8:
   vault(0,353,1.01);e(0,419,218,48,N);e(0,416,187,35,'#101728');
   line(-220,185,247,185,N,22);chain(-82,179,-82,322,8);chain(82,179,82,322,8);
   wheel(-117,208,68);lamp(0,256,2.87,'#ffae45');light(0,256,133,'#ffad38');
   for(let k=0;k<8;k++)lamp((k<4?-1:1)*(121+35*(k%4)),323+sin(k*3)*33,.41,A);break;
  case 9:
   e(0,396,326,68,M);e(0,392,291,52,N);
   for(let i=-1;i<=1;i++){let a=i*181;line(a,52,a,266,N,3);mask(a,229+abs(i)*52,.67,false);letter(a,363,-.23,.56)}break;
  case 10:
   twins(()=>{at(165,308,-.27);d('M-161 123L-108 73Q-175 -94 42 -138L37 -74Q152 -11 32 114Z',grad(-141,129,ivory,M,N),N,4);
   for(let i=0;i<5;i++)arc(-27,0,24+17*i,ivory+'a2',3,PI*.16,T*1.01);
   light(-23,0,52);e(-23,0,15,17,A);pop()});break;
  case 11:
   ribCage(17,250,.89);shrineBoat(7,431,.85,false);chain(-128,165,-107,374,11);lamp(181,364,1.05);break;
  case 12:
   twins(()=>{flag(219,121,.26,M);flag(167,166,-.19,red)});
   for(let j=-1;j<=1;j++)letter(j*124,278+sin(j)*67,j*.31,1.06);
   rock(-133,492,1.16);rock(172,523,1.46);break;
  case 13:
   moon(-31,201,101,A);twins(()=>{rock(237,381,1.8,1.44);flag(157,211,-.37,N)});
   for(let i=0;i<9;i++){at(i*41-159,179+rand()*140,-.81);
    line(0,-94,0,108,N,4);d('M-16 86V51L0 72L16 51V86L0 107Z',M,gold,1);pop()}break;
  case 14:
   roof(0,193,1.38,true);lamp(0,268,1.66,'#ffbb61');
   for(let i=-4;i<=4;i++)if(i){at(61*i,312+abs(i)*9,i*.13,i<0?1:-1,1);
    d('M-23 -46L17 -46L15 17Q55 16 50 50L-15 50Z',N,M,3);line(-23,-42,17,-42,ivory,6);pop()}break;
  case 15:
   twins(()=>{pine(260,504,1,true);line(274,176,274,416,N,12)});
   cord(-271,183,271,183,63,N,5);
   for(let i=-1;i<=1;i++){at(i*155,291-abs(i)*17,i*.08);
    rect(-68,-72,136,166,i?'#6d8492':'#b1ac98');rect(-54,-56,108,139,N+'56');
    cutPaper(0,7,.43,ivory);pop()}break;
  case 16:
   light(0,241,166,'#ff8c52');blade(0,271,-.78,1.48);blade(0,266,.78,1.48);
   twins(()=>{chain(86,308,316,149,13,52)});break;
  case 17:
   wall(0,281,295);for(let i=-4;i<=4;i++)if(i){
    let x=i*67;at(x,258+52*cos(i));d('M-27 -3H29Q0 55 -27 -3Z',ivory,N,3);
    e(0,-3,28,6,N);light(0,-8,42,'#ff8844');pop()
   }break;
  case 18:
   for(let i=-1;i<=1;i++){let x=i*195,y=193+38*cos(i*3);
    at(x,y,i*.41);d('M-32 -4L0 -61L36 -4L0 61Z',ivory,N,4);line(-36,-6,36,-6,red,3);line(0,-49,0,49,red,4);pop();
    cord(x,y+54,x+17,462,260,N,3);pine(x,490,.74,false)
   }break;
  case 19:
   for(let i=0;i<18;i++){let x=8*i-148;rect(x,410-i*13,137,13,N);line(x,410-i*13,x+137,410-i*13,ivory,3)}
   twins(()=>{roundel(105,209,73,copper);arc(105,232,48,gold,11);mask(105,186,.33,true)});break;
  case 20:
   roundel(0,252,139,gold);rect(-28,224,56,56,copper);
   for(let j=0;j<8;j++){let a=T*j/8;lamp(194*cos(a),264+127*sin(a),.86,'#72f9c7')}break;
  case 21:
   balances(0,211,.98);twins(()=>{e(177,291,27,37,ivory);rect(165,239,26,37,'#9e685f')});
   rope(-288,162,241,152,67,6);break;
  case 22:
   twins(()=>{blade(206,240,-.2,.98);panel(91,284,1.1,'#ac7052');mask(91,279,.54,true);lamp(274,192,.92,'#ed5431')});
   roof(0,123,1.32);sash(0,193,.51);break;
  case 23:
   roof(0,158,1.34);strandMeal();break
 }
}
function strandMeal(){
 e(0,377,243,54,N);e(0,371,224,46,M);
 for(let j=0;j<8;j++){
  let a=j*T/8,x=183*cos(a),y=362+38*sin(a);
  at(x,y);d('M-23 -4L26 -4Q0 41 -23 -4Z',ivory,N,2);e(0,-5,25,5,N);pop()
 }
 lamp(0,282,1.74,'#ee713e');
 twins(()=>{lamp(148,198,.81);line(213,212,213,457,N,14)})
}
function rush(x,y,s){
 at(x,y,0,s);
 for(let j=0;j<17;j++){
  const w=j-8,h=rand()*63+83;
  line(w*2,0,w*7,-h,N,3);e(w*7,-h,3.4,17,ivory+'c1',w*.07)
 }pop()
}
function willow(x,y,s){
 at(x,y,0,s);d('M-63 0Q7 -78 -34 -160L-125 -246L-36 -217L-10 -246L48 -309L24 -251L117 -286L25 -205L10 -133L2 0Z',N);
 for(let j=0;j<40;j++){
  let x=rand()*291-149,y=-268+rand()*56;
  e(x,y,rand()*34+12,rand()*17+9,j%2?M:N);
  at(x,y,rand()*.19-.07,1,.55+rand()*.55);
  d('M0 0Q-18 103 4 186',null,N,2);for(let k=0;k<11;k++)e(-6+rand()*8,15*k+12,3,15,k%2?M:N,k%2?-.33:.33);
  pop()
 }pop()
}
function kiln(x,y,s){
 at(x,y,0,s);d('M-126 0L-114 -113L-58 -179L-37 -283H34L64 -169L115 -101L128 0Z',grad(-276,7,M,N),N,4);
 rect(-57,-291,110,17,N);e(0,-42,66,54,N);e(0,-44,51,44,grad(-91,0,A,M));
 light(0,-43,114,'#f87734');
 for(let j=-6;j<7;j++)line(j*15,-123,j*16,-108,copper+'7c',8);pop()
}
function shrineSteps(){
 for(let i=0;i<17;i++){
  let w=71+i*8;rect(-w,248+i*13,w*2,16,N);rect(-w,248+i*13,w*2,5,M);
  line(-w,248+i*13,w,248+i*13,A+'6f',2)
 }
}
function overlook(){
 switch(z*3+r){
  case 0: // 桥下的送灯人只剩一只空船
   willow(-248,471,1.06);moon(127,194,77,'#e7be88');
   shrineBoat(58,422,1.01,false);cord(-206,235,195,162,-71,N,6);
   for(let j=0;j<6;j++){let x=-151+j*55;lamp(x,208-j*9+cos(j)*16,.64,'#ff8e4a')}break;
  case 1:
   branch(-94,445,.21,139,37,'#ffa3ae');
   for(let i=-2;i<3;i++){let a=119*i;basket(a,429,.43);branch(a,362,.12,47,11,'#f7919b')}
   break;
  case 2:
   bridge(47,279,.88,true);wheel(-183,313,116);willow(223,491,.76);break;
  case 3:
   bamboo(-238,131,-.16,.77,false);bamboo(219,145,.06,.84,true);
   wheel(45,301,144);falls(-98,222,71,297,A);break;
  case 4:
   rock(20,363,2,1);twins(()=>{bamboo(175,102,-.15,.6,true);bamboo(265,241,.31,.84,true)});
   cord(-242,137,209,201,147,N,6);for(let i=-2;i<=2;i++)belfry(i*70,224+i*8,.23);break;
  case 5:
   pine(-207,462,.86,false);pine(182,512,1.09,false);windmill(-4,269,.91);break;
  case 6:
   windmill(-110,289,1.12);roof(135,338,.67);sheaf(92,397,.55);sheaf(198,406,.69);break;
  case 7:
   branch(-203,479,-.14,114,32,'#ad4e31',true);
   twins(()=>{line(235,128,235,456,N,13);cord(235,146,0,223,133,N,5)});
   for(let j=-5;j<=5;j++){
    let a=j*39,b=199-abs(j)*4;line(a,b,a,b+116,N,2);
    for(let k=0;k<3+abs(j)%3;k++){e(a,b+39*k,17,14,'#c35426');e(a-3,b+39*k-3,10,7,A);e(a,b+39*k-11,8,4,N)}
   }
   shrineBoat(-23,487,.72,false);break;
  case 8:
   wheel(134,336,101);wheel(-164,376,77);falls(-20,144,86,303,A);bridge(0,231,.88);break;
  case 9:
   willow(-157,468,1.04);rush(239,483,1.12);lotus(100,363,.89);lotus(196,412,.74,false);break;
  case 10:
   shrineBoat(-5,402,1.25,false);twins(()=>{lotus(237,412,.58,false);lotus(244,301,.71);rush(176,473,.74)});break;
  case 11:
   moon(0,203,91,'#99bfac');twins(()=>{willow(229,510,.94);rush(125,421,.89)});
   for(let i=0;i<45;i++){let x=rand()*394-197,y=rand()*137+218;haze(x,y,18,18,'#ffd998');e(x,y,2,2,'#efebac')}break;
  case 12:
   vault(0,352,.89);falls(0,163,91,279,A);mushroom(-56,357,.73,A);break;
  case 13:
   spires(41,437,.88,A);mushroom(-206,362,.76,'#c586ee');mushroom(201,412,.55,A);
   for(let j=0;j<5;j++)e(0,450+j*11,197-j*22,3,A+'91');break;
  case 14:
   at(0,72,PI);mushroom(34,-191,.97,A);mushroom(-143,-106,.59,A);pop();
   twins(()=>{rock(253,428,1.08);chain(244,178,78,282,13);lamp(78,333,.69,A)});break;
  case 15:
   shell(3,402,.98,'#e99787');twins(()=>{coral(181,489,.12,73,18,A)});break;
  case 16:
   mushroom(-141,384,.59,A);coral(0,461,.21,98,23,'#ca7c72');moon(87,164,59,A);break;
  case 17:
   vault(0,394,1.09);shrineBoat(38,334,.85,false);chain(-178,234,159,205,23,83);break;
  case 18:
   rock(134,352,1.69);rock(-197,372,1.41);rope(-205,163,205,113,56,8);belfry(-60,267,.83);break;
  case 19:
   waterfallStone();flag(-176,164,.08,red);flag(235,267,-.32,gold);rush(-51,425,.56);break;
  case 20:
   at(83,74,.26);wall(0,186,231);pop();flag(-224,185,.26,red);rock(9,436,1.02);break;
  case 21:
   moon(-32,212,99,A);twins(()=>{pine(223,457,.99,true);pine(117,434,.64,true)});belfry(0,329,.66);break;
  case 22:
   bridge(-12,279,.86,true);twins(()=>{spires(205,424,.57,A);pine(295,408,.74,true)});break;
  case 23:
   kiln(-98,427,.74);pine(163,468,.98,true);
   for(let i=0;i<15;i++)haze(-90+i*11,201-i*11,46,29,'#edf3ff',.24);break;
  case 24:
   kiln(0,432,.93);twins(()=>{chain(39,179,296,92,19,78);falls(189,287,38,211,A)});break;
  case 25:
   wheel(85,303,152);twins(()=>{chain(128,145,262,382,13);blade(207,289,.41,.71)});break;
  case 26:
   vault(-8,374,1.04);falls(25,214,103,273,A);chain(-272,179,274,194,22,92);break;
  case 27:
   bridge(3,214,.8);twins(()=>{island(213,331,.79);pine(215,309,.54,false);falls(242,331,24,161,A)});break;
  case 28:
   moon(0,207,108,'#eac99b');twins(()=>{at(173,202,PI);island(0,0,.74);pop();falls(139,213,55,263,A)});
   island(0,369,.88);break;
  case 29:
   shrineSteps();belfry(0,193,.68);twins(()=>{pine(239,442,.96,false);lamp(106,207,.74)});break;
  case 30:
   shrineBoat(-128,407,.83,true);shrineBoat(117,316,.72,false);
   for(let i=-2;i<=2;i++){line(i*131,87,i*131,189-i*31,N,3);lamp(i*131,214-i*31,.8)}break;
  case 31:
   rope(-345,169,318,121,102,4,A);twins(()=>{tower(171,385,.61,2);sash(118,251,.7)});
   cutPaper(-12,336,.87,'#a586c2');break;
  case 32:
   moon(13,250,132,A);twins(()=>{pine(237,434,.79,false);cord(199,211,1,258,84,N,2);lamp(139,278,.69)});
   mask(4,253,.72,false);break;
  case 33:
   branch(-103,487,.05,147,44,'#c93427');branch(182,473,.22,99,32,'#b84e34');
   bridge(-8,308,.81,true);break;
  case 34:
   belfry(0,251,1.28);twins(()=>{drum(194,326,.68);chain(23,139,217,175,14,52)});break;
  case 35:
   shrineSteps();twins(()=>{flag(177,153,-.12,M);blade(97,207,.1,.74);branch(291,432,-.39,91,22,'#d04936')});break
 }
}
function departure(){
 const site=r===4?0:r===5?2:r;
 // 临近关口，出口一侧的景物转向下一段道路。
 if(site===0){
  if(z===0||z===2||z===11)branch(-63,463,.19,127,35,z===0?'#e47787':'#c7562f',z===2);
  else if(z===5||z===4||z===8)spires(-41,463,1.08,A);
  else if(z===6)wall(-62,238,164);
  else if(z===3)willow(13,465,1);
  else {pine(-103,466,.95,z===7);pine(46,464,.66,z===7)}
  rope(-296,211,270,156,46,6,A)
 }else if(site===1){
  if(z===4||z===5||z===6||z===8)vault(-34,399,.86);else bridge(-8,291,.84);
  twins(()=>{lamp(169,231,.74);line(169,261,169,469,N,10)})
 }else{
  // 第三段尽头预示守关者，与台上真身相隔一段有雾的路。
  haze(28,269,247,212,A,.4);
  if(z===3)lotus(3,346,1.26);
  else if(z===7||z===4)mask(4,262,.78,z===7);
  else if(z===2){sheaf(0,341,1.04);for(let i=0;i<9;i++)crow(rand()*378-189,141+rand()*132,.64)}
  else if(z===5)shell(0,356,.89,A);
  else if(z===8)kiln(0,426,.8);
  else if(z===6||z===11)blade(9,256,.23,1.07);
  else if(z===1)belfry(0,256,.86);
  else if(z===9)island(0,321,1.23);
  else if(z===0){branch(0,427,-.41,112,23,A);moon(39,221,85,A)}
  else lamp(0,252,2.44);
  twins(()=>{line(189,186,189,449,N,9);lamp(189,186,.84,A)})
 }
}
function alleyEntrance(){
 // 背街入口随故事变换，线索先露一角，重景留在巷心。
 at(-52,58,-.04,.86);
 switch(z*2+r-4){
  case 0:willow(-103,425,.89);shrineBoat(83,355,.85,false);cutPaper(163,161,.75,red);break;
  case 1:roof(34,172,1.15);twins(()=>{lamp(173,243,.93,red);line(141,214,141,455,N,12)});sash(0,216,.87);break;
  case 2:bamboo(-117,103,-.22,1,true);bamboo(118,138,.18,.92,false);basket(18,364,.49);break;
  case 3:bamboo(-189,88,-.09,.85,true);windmill(26,222,.9);basket(191,396,.61);break;
  case 4:wheel(0,245,141);twins(()=>{sheaf(151,367,.79)});break;
  case 5:willow(-114,445,1.03);rush(122,419,.93);lamp(93,264,1.06);break;
  case 6:shrineBoat(-21,389,.83,false);lotus(193,279,.92);break;
  case 7:bridge(-12,227,.95);lamp(8,237,1);break;
  case 8:rock(181,303,1.46);rock(-96,351,1.2);wheel(34,228,104);chain(86,147,17,341,14);break;
  case 9:mushroom(-129,244,1.18,A);mushroom(49,315,.93,A);letter(143,214,.28,.84);break;
  case 10:coral(-122,444,.13,86,21,'#a5544c');shell(124,399,.85,A);break;
  case 11:boat(0,406,.91,M);chain(-249,144,216,301,29,55);break;
  case 12:flag(-102,92,.29,red);flag(92,153,-.51,M);letter(22,313,.26,1.12);break;
  case 13:wall(0,204,193);twins(()=>{flag(137,101,-.36,M)});break;
  case 14:kiln(-64,413,.94);pine(150,425,.89,true);break;
  case 15:pine(-116,429,.78,true);pine(76,423,1.04,true);snowPanel();break;
  case 16:kiln(34,428,.83);blade(-102,224,.33,.91);break;
  case 17:wall(-12,273,236);falls(33,127,67,277,A);break;
  case 18:island(-124,284,.93);island(124,196,.68);rope(-122,261,154,185,68,4);break;
  case 19:bridge(0,169,1.03);island(211,362,.64);break;
  case 20:tower(-24,269,.81,2);cutPaper(123,231,.75,A);break;
  case 21:roundel(0,229,116,A);mask(0,229,.72,false);break;
  case 22:wall(47,241,246);flag(-111,76,.31,M);blade(-75,273,-.31,.78);break;
  case 23:branch(-126,423,.38,103,32,'#c14b36');roof(81,293,.86);lamp(6,216,1.26,red);break
 }
 pop()
}
function snowPanel(){panel(144,277,.66,'#95a5ba');cutPaper(144,277,.28,snow)}
const frames=[{},{},{}];
let bankPlate;
function ink(image,w,painter){
 if(!image){
  image=document.createElement('canvas');image.width=w;image.height=576
 }
 c=image.getContext('2d',{willReadFrequently:true});c.clearRect(0,0,w,576);at(w*.5,0);c.lineJoin=c.lineCap='round';
 painter();
 c.globalCompositeOperation='source-atop';
 for(let j=0;j<w*2;j++){
   let x=rand()*w-w*.5,y=rand()*405+85;
   rect(x,y,rand()*3+1,rand()*4+1,j%3?'#03070f13':'#f1d8c61a')
 }
 rect(-w*.5,310,w,265,grad(310,575,N+'00',N+'9a'));
 c.globalCompositeOperation='destination-in';
 rect(-w/2,0,w,576,grad(0,576,'#ffffff00','#ffffff','#ffffff','#ffffff','#ffffff','#ffffff','#ffffff','#ffffffc1','#ffffff55','#ffffff00'));
 const fade=c.createLinearGradient(-w/2,0,w/2,0);
 for(let t of [0,.12,.5,.88,1])fade.addColorStop(t,t===0||t===1?'#ffffff00':'#ffffff');
 rect(-w/2,0,w,576,fade);pop();Raster21.mark(image);return image
}
function draw(ctx,room,time){
 if(!room||room.room>3||room.room<0||room.zone<0||room.zone>=12||room.lift>1030)return;
 const code=room.branch?3+room.branch:room.room,id=room.zone*6+code;
 if(id!==key||!Raster21.intact(bankPlate)){
  z=room.zone;r=code;key=id;seed=191+id*711;
  [N,M,A]=palettes[z];
  spots=[];bankPlate=ink(bankPlate,452,bank)
 }
 c=ctx;
 const cam=room.cam||0,span=max(1,room.width-1280),t=time||0;
 // 灯台主景与远山共用固定取景中心。街巷仍保留入口、途中和出口三段。
 const boss=r===3,q=boss?.5:min(1,max(0,cam/span));
 c.save();
 const distant=q*(boss?940:4080);
 for(let j=0;j<(boss?2:4);j++){
  const x=158+j*(boss?1750:1360)+sin(11*j+id)*149-distant;
  if(x< -225||x>1504)continue;
  const s=.7+.19*cos(j*7+id);
  at(x,478*(1-s),0,j%2?-s:s,s);c.globalAlpha=.5;c.drawImage(bankPlate,-226,0);pop()
 }
 const travel=q*(boss?320:3300);
 for(let j=0;j<(boss?1:3);j++){
  const x=(boss?800:635+j*1618+sin(j*3.43+id)*42)-travel;
  if(x< -658||x>1938)continue;
  const frame=frames[j];
  if(frame.id!==id||!Raster21.intact(frame.image)){
   seed=191+id*711+j*3869;spots=[];
   const scene=j===0?(r>=4?alleyEntrance:scenes[z*4+r]):j===1?(r>=4?caseScene:overlook):departure;
   frame.image=ink(frame.image,944,scene);frame.spots=spots;frame.id=id;c=ctx
  }
  if(x< -502||x>1782)continue;
  const s=boss?1.04:j===2?.91:1;
  at(x,Math.round((1-s)*497),0,s);
  c.globalAlpha=boss?.93:j===2?.78:.91;
  c.drawImage(frame.image,-472,0);
  for(let h=0;h<frame.spots.length&&h<18;h++){
   const [u,y,w,col]=frame.spots[h],f=(t*.26+h*.631)%1;
   const p=u-472;
   if(y>454||y<126||abs(p)>358)continue;
   c.globalAlpha=sin(f*PI)*.7;
   e(p+sin(t*.89+h)*w*.33,y-74*f,1.7,2.7,col)
  }
  pop()
 }
 c.restore()
}
window.Landmarks={draw};
})();
