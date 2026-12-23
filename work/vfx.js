// 桃灯夜行 · 法术、兵刃与街景机关。时间由场景驱动，暂停时光效也停在原帧。
(() => {
'use strict';
const {PI,sin,cos,sqrt,min,max,atan2}=Math, TAU=PI*2, sat=v=>min(1,max(0,v)), frac=v=>v-Math.floor(v);
const ink='#221529', gold='#ffbf43', lit='#fff3bc', petal='#ff8059', brass='#9f5824';
const paths=new Map();
let c;
function begin(ctx,x,y){c=ctx;c.save();c.translate(x,y);c.lineJoin=c.lineCap='round'}
function push(x=0,y=0,a=0,s=1,v=s){c.save();c.translate(x,y);if(a)c.rotate(a);if(s!==1||v!==1)c.scale(s,v)}
function end(){c.restore()}
function draw(fill,col,w=1,p){
 if(fill){c.fillStyle=fill;p?c.fill(p):c.fill()}
 if(col){c.strokeStyle=col;c.lineWidth=w;p?c.stroke(p):c.stroke()}
}
function path(str,fill,col,w){
 let p=paths.get(str);
 if(!p){p=new Path2D(str); paths.set(str,p)}
 draw(fill,col,w,p);
}
function stroke(str,col,w=1){path(str,null,col,w)}
function oval(x,y,w,h,fill,col,n){
 c.beginPath(); c.ellipse(x,y,w,h,0,0,TAU);draw(fill,col,n)
}
function line(x,y,u,v,col,w=1){
 c.beginPath();c.moveTo(x,y);c.lineTo(u,v);draw(null,col,w)
}
function grad(y,z,...colors){
 const g=c.createLinearGradient(0,y,0,z);
 colors.forEach((a,i)=>g.addColorStop(i/(colors.length-1),a));
 return g
}
function halo(x,y,r,col,a=.8,v=1){
 if(r<=0||a<=0||v<=0)return;
 push(x,y,0,1,v);
 c.globalAlpha*=a;
 const g=c.createRadialGradient(0,0,0,0,0,r);
 g.addColorStop(0,col);g.addColorStop(.34,col+'a2');g.addColorStop(.7,col+'2e');g.addColorStop(1,col+'00');
 c.fillStyle=g;c.fillRect(-r,-r,r*2,r*2);end()
}
function star(x,y,r,col=lit,a=0,v=1){
 if(r<.1)return;
 push(x,y,a,r*v,r);
 path('M0 -1Q.05 -.08 .76 0Q.06 .06 0 1Q-.06 .06 -.76 0Q-.05 -.08 0 -1Z',col);
 end()
}
function floating(n,r,h,t,col){
 for(let j=0;j<n;j++){
  const d=frac(j*.379+t*(.35+.06*(j%5))), size=sin(d*PI);
  const x=(sin(5*j)+sin(t*2+j*7)*.26)*r,y=-4-d*h;
  if(j%3)oval(x,y,size*1.65,size*2.15,j%2?lit:col);
  else star(x,y,size*(4+sin(7*t+j)),col,j*1.16);
 }
}
function jewel(x,y,r,glow){
 oval(x,y,r,r,glow?'#23c4bd':'#94562c',ink,1.6);
 oval(x,y,r*.86,r*.86,null,glow?lit:gold,1.3);
 oval(x,y+r*.27,r*.48,r*.39,glow?'#83ffe8':'#dd812d');
 oval(x-r*.21,y-r*.33,r*.28,r*.18,'#ffffdc');
 if(glow)halo(x,y,2.5*r,'#42fdea',.44)
}
function charm(x,y,angle,k){
 push(x,y,angle,k);
 line(0,0,0,10,ink,2);
 path('M-2 9Q-3 18 -4 21L0 20L3 22L4 21Q2 13 2 9Z','#dc3329',ink,1);
 stroke('M-1 12L-2 19M1 13L1 18','#ff9654',1.2);
 jewel(0,5,3,false);line(-2,10,2,10,gold,2);
 end()
}
function gate(ctx,x,y,open,t){
 begin(ctx,x,y);
 const pulse=.5+.5*sin(3.5*t);
 oval(0,0,54,6,'#1f142995');
 if(open)halo(0,-67,94,'#45f1df',.27+.11*pulse,1.21);
 path('M-36 -3L-36 -85C-36 -133 36 -133 36 -85V-3Z',open?grad(-114,-2,'#171c52','#17688c','#0b838b','#37eef1') :grad(-114,-2,'#161829','#2e2736','#51414a'),ink,3);
 if(open){
  // 水幕漩涡收向门心，外圈波纹向两侧散去。
  halo(0,-52,32,'#0a1b48',.86,1.5);
  push(0,-54,0,.65,1.14);
  for(let n=0;n<4;n++){
   const b=frac(t*.48+n/4),r=44*(1-b)+2;
   push(0,0,-t*1.4+n*1.8,r/40);
   c.globalAlpha*=sin(PI*b)*.65;
   path('M40 0C40 -57 -43 -53 -39 0C-34 -44 34 -47 40 0M-40 0C-40 41 20 58 37 14C18 52 -38 37 -40 0','#89fff7');
   end()
  }
  end();
  for(let i=0;i<3;i++){
   const b=frac(.79*t+i/3);
   push(0,0);
   c.globalAlpha*=.75*(1-b);oval(0,-3,15+34*b,1+5*b,null,'#d9ffe9',1.5);end();
  }
  halo(0,-54,17+pulse*5,'#6affdf',.8,1.6);
  star(0,-54,13+3*pulse,'#fffbea');
  star(0,-54,10-pulse*2,'#bbffeb',.78);
 }else{
  for(const d of [-1,1]){
   push(0,0,0,d,1);
   stroke('M0 -114V-5M10 -113V-4M21 -107V-5M30 -92V-5','#201925',1.4);
   stroke('M1 -113V-6M11 -112V-6M22 -106V-6','#6d5352',.8);
   stroke('M-32 -94L33 -19',ink,5);stroke('M-32 -94L33 -19','#997048',2.6);
   end()
  }
  push(0,-56);path('M-12 -10L0 -15L12 -10V6L0 13L-12 6Z','#6e3726',ink,2);
  path('M-10 -8L0 -12L10 -8V5L0 10L-10 5Z','#f6ad4b','#fcde89',1.6);
  oval(0,-3,3.4,3.6,ink);path('M0 -4L-3.4 5H3.4Z',ink);end()
 }
 for(const d of [-1,1]){
  push(0,0,0,d,1);
  // 青石柱脚、朱漆柱、鎏金抱箍。
  path('M28 -8V-113H43V-8Z','#813632',ink,2);
  stroke('M32 -103V-13','#de6b3d',3);
  stroke('M35 -104V-17','#b2482e',1.3);
  stroke('M40 -102V-14','#45233a',2);
  path('M27 -100H44V-93L36 -88L27 -93ZM27 -29L36 -34L44 -29V-24H27Z',gold,ink,1.3);
  stroke('M29 -98H42M28 -27L36 -31L42 -28',lit,1.6);
  path('M27 -24H44L46 -15L43 -12L49 -6V0H22V-6L28 -12L25 -15Z',grad(-24,0,'#9fd1bd','#406677','#2d3e56'),ink,2);
  stroke('M27 -22H44M27 -16H43M25 -6H46','#c4d5bc',1.5);
  stroke('M29 -12H43M28 -9H44','#233651',2);
  path('M10 -112H47L43 -103L32 -101L27 -90L25 -76L21 -86L20 -98L9 -105Z','#713630',ink,1.5);
  stroke('M13 -109L44 -110L39 -106L28 -104Q23 -103 23 -93',gold,1.8);
  if(open)stroke('M27 -22V-85Q27 -107 8 -108','#b5ffcf',2);
  charm(45,-110,.08*sin(3.2*t+d),.98);
  end()
 }
 path('M-51 -130Q-41 -120 -31 -123Q-13 -127 0 -140Q13 -127 31 -123Q41 -120 51 -130L47 -115Q23 -105 0 -111Q-23 -105 -47 -115Z',grad(-136,-109,'#779da3','#294363','#182637'),ink,2.5);
 for(const d of [-1,1]){
  push(0,0,0,d,1);
  stroke('M0 -139Q33 -110 51 -130',gold,2.5);
  stroke('M0 -136Q31 -110 47 -126','#89c2c1',1.4);
  stroke('M5 -131L16 -114M14 -126L24 -114M24 -122L31 -114M33 -119L38 -115M41 -120L44 -117','#76a6a8',1.8);
  stroke('M0 -113Q32 -108 47 -117L51 -130',gold,2.7);
  stroke('M0 -114Q29 -110 45 -117',lit,1);
  path('M0 -127Q12 -125 19 -134Q16 -125 11 -120L16 -121L7 -113L0 -109Z',gold,ink,1.5);
  end()
 }
 path('M0 -146L9 -124L0 -101L-9 -124Z',brass,ink,1.6);
 stroke('M-7 -124L0 -143L7 -124L0 -104Z',lit,1.2);
 jewel(0,-123,8.2,open);
 if(open){
  star(-1,-125,5+2*pulse,'white',t*.5);
  floating(13,21,109,t,'#8bfff7');
 }
 end()
}
function chest(ctx,x,y,open,t){
 begin(ctx,x,y);
 const p=.5+.5*sin(4*t);
 oval(0,-1,38,5,'#25172588');
 if(!open)halo(0,-23,54+4*p,'#ffb239',.33+.13*p);
 for(const d of [-1,1]){
  push(0,0,0,d,1);
  path('M19 -8H30V0H21Z',brass,ink,1.7);
  stroke('M23 -2H28',gold,1.4);end()
 }
 if(open){
  path('M-30 -26V-43Q-29 -51 -17 -51H17Q29 -51 30 -43V-26Z','#894128',ink,2.3);
  path('M-26 -28V-42Q-25 -47 -16 -47H16Q25 -47 26 -42V-28Z',grad(-48,-27,'#161328','#471f30'),gold,1.4);
  path('M-31 -28L-28 -34H28L31 -28L29 -24H-29Z','#25132b',brass,1.6);
  path('M-5 -49V-56H5V-49Z',gold,ink,1.6);line(-2,-53,2,-53,ink,1.6);
 }else{
  path('M-31 -26V-35Q-30 -46 -17 -46H17Q30 -46 31 -35V-26Z',grad(-46,-26,'#ffe07a','#e85c32','#871f26'),ink,2.3);
  stroke('M-29 -37H29M-30 -31H30','#882826',1);
  stroke('M-25 -42H24M-28 -36H26','#ff9454',1.6);
 }
 path('M-31 -27H31V-5H-31Z',grad(-27,-5,'#6d2025','#b33427','#8f3424'),ink,2.2);
 stroke('M-30 -15H30','#5e1d28',1.4);
 stroke('M-28 -13H26','#d05a34',1.4);
 for(const d of [-1,1]){
  push(0,0,0,d,1);
  if(!open){
   path('M18 -46Q23 -46 24 -44L26 -27H19Z',gold,ink,1.5);
   stroke('M19 -44L21 -29',lit,1.5);
   oval(22,-36,1.4,1.4,brass)
  }
  path('M19 -26H26V-5H19Z',grad(-26,-5,'#ea8d29','#ffde63','#ba6025'),ink,1.5);
  path('M17 -5L25 -13L26 -19H31V-5Z',gold,ink,1.2);
  oval(22,-18,1.4,1.4,brass);
  stroke('M28 -15V-8H24',lit,1.5);
  stroke('M10 -11H16V-19H12V-16H14','#ffb347',1.3);end()
 }
 path('M-32 -27H32V-22H-32ZM-32 -8H32V-4H-32Z',gold,ink,1.5);
 line(-30,-26,30,-26,lit,1.5);
 line(-30,-5,30,-5,brass,1.5);
 if(!open){
  path('M0 -37L11 -25L0 -12L-11 -25Z',gold,ink,1.7);
  path('M0 -34L8 -25L0 -15L-8 -25Z','#85232b',lit,1);
  jewel(0,-25,4.4,false);
  halo(0,-26,27,'#ffd25a',.65,.21);
  star(12,-26,4+p*6,'#fff8ca',.44);
  star(-18,-44,7-p*6,lit,-.33);
  push(0,-28);floating(6,28,36,t,'#ffdf82');end()
 }else{
  path('M-4 -26H4V-17H-4Z',brass,ink,1.4);
  line(-2,-21,2,-21,lit,1.4)
 }
 end()
}
function lamp(ctx,x,y,open,t){
 begin(ctx,x,y);
 oval(-7,-1,35,5,'#27182c88');
 path('M-31 -9V-111H-23V-9Z',grad(-111,-16,'#512334','#ab4930','#4b2833'),ink,2);
 stroke('M-29 -102V-19','#ffac58',1.6);
 path('M-35 -14L-32 -22H-22L-19 -14L-14 -6V0H-39V-6Z',grad(-20,0,'#7a988a','#33425a'),ink,2);
 stroke('M-33 -15H-21M-37 -6H-17','#ccdbbd',1.5);
 path('M-27 -126L-20 -114L-27 -104L-34 -114Z',gold,ink,1.6);
 jewel(-27,-114,4,open);
 path('M-39 -110Q-24 -104 -9 -110Q13 -118 29 -105L19 -105L24 -99Q13 -104 -5 -102Q-29 -94 -36 -101Z',grad(-112,-98,'#be5931','#592537'),ink,2);
 stroke('M-37 -108Q-25 -102 -12 -108Q9 -115 24 -106',gold,2);
 stroke('M-23 -81Q-20 -98 -3 -102',ink,6);
 stroke('M-23 -81Q-20 -98 -3 -102',brass,3.3);
 stroke('M-22 -88Q-17 -85 -15 -90Q-15 -95 -20 -93',gold,1.4);
 for(let h of [-96,-76,-26]){
  line(-32,h,-22,h,ink,4.5);line(-32,h,-22,h,gold,2.2)
 }
 push(3,-106,.045*sin(t*2.4));
 line(0,0,0,24,ink,2.7);line(0,0,0,24,gold,1);
 jewel(0,7,3.5,open);
 const p=.5+.5*sin(t*5.4);
 if(open){
  halo(0,49,72,'#ffae34',.55+p*.11);
  halo(0,52,41,'#ff6e53',.9);
 }
 for(let a of [-1,1]){
  line(a*10,23,a*18,51,ink,2.5);line(a*10,23,a*18,51,gold,1);
 }
 path('M-15 25Q-5 23 0 12Q5 23 15 25L11 29H-11Z',grad(13,29,gold,brass),ink,1.6);
 line(-12,25,12,25,lit,1.6);
 oval(0,44,15,16,open?grad(28,61,'#ff772c','#fffed7','#ff9838'):grad(28,61,'#373552','#886583','#624659'),ink,1.7);
 for(const d of [-1,1]){
  push(0,0,0,d,1);
  stroke('M5 29Q13 43 6 59',open?'#ff9454':'#483040',1.4);
  path('M1 66Q14 65 17 52Q19 44 26 43Q25 66 5 66Z',open?'#e64c4c':'#75425a',ink,1.6);
  path('M2 66Q5 55 19 49Q18 65 2 66Z',grad(50,65,open?'#fff9aa':'#e8b186',open?'#ef4543':'#984563'),ink,1.1);
  stroke('M4 65L15 54',gold,1);end()
 }
 path('M0 42Q18 61 0 67Q-18 61 0 42Z',grad(44,66,open?'#fffbc7':'#edad8b',open?'#fa5242':'#9a586e'),ink,1.4);
 stroke('M0 49V64',lit,1.1);
 line(-9,67,9,67,ink,4.8);line(-8,67,8,67,gold,2.4);
 charm(0,68,.08*sin(t*4),1.1);
 if(open){
  halo(0,45,30,'#fff074',.72+p*.2);
  star(0,44,8+p*5,'#ffffed',.03);
  push(0,60);floating(11,27,63,t,'#fff49b');end()
 }else{
  star(16,27,2+p*4,lit,.3);
 }
 end();end()
}
// 招式的时钟与伤害时点一致。所有粒子由时间解析求值，暂停、慢帧与转身都不改变轨迹。
const ramp=(t,a,b)=>sat((t-a)/(b-a)),fast=t=>1-(1-sat(t))**3;
const ease=(t,a,b)=>{const v=ramp(t,a,b);return v*v*(3-2*v)};
const life=(t,a,b,c,d)=>ease(t,a,b)*(1-ease(t,c,d));
const wash='#162432',ice='#d1faff',snow='#f4fffb';
function alpha(a){c.globalAlpha*=sat(a)}
function mote(x,y,theta,s,col){
 if(s<.06)return;
 push(x,y,theta,s);
 path('M-4 0Q-6 -3 -1 -2L2 -1L10 0L0 2Q-5 3 -4 0',col);end()
}
// 末端回锋、飞白、散墨。水墨分两层，避免大范围亮色蒙住敌人的预警。
function flecks(x,y,n,reach,t,col,arc=TAU,offset=-PI,kind=0){
 if(t<=0||t>=1)return;
 const u=1-(1-t)**2;
 push(x,y);alpha((1-t)*2.1);
 for(let k=0;k<n;k++){
  const q=frac(.618*k+.24),a=offset+arc*frac(k*.3998+.36),v=reach*(.37+.62*q);
  const X=cos(a)*v*u,Y=sin(a)*v*u+(kind===1?63:21)*t*t;
  const s=(.45+q)*(.98-t*.68);
  if(kind===1){
   push(X,Y,k+6*t,s);
   path('M-4 -2L1 -5L6 -1L2 4L-2 3Z',wash,'#765141',.85);
   stroke('M-4 -2L1 -5L4 -2',col,1.1);end()
  }else if(k%4===0){
   mote(X+1,Y+1,a+PI,s*1.28,wash+'b8');mote(X,Y,a+PI,s*.73,col)
  }else if(k%4===2&&kind!==2){
   star(X,Y,5*s,col,a,.84)
  }else{
   line(X,Y,X-cos(a)*s*10,Y-sin(a)*s*10,k%3?lit:col,1.5*s)
  }
 }
 end()
}
function paper(){
 path('M-7 -15H7V13L3 11L0 15L-3 12L-7 15Z',lit,'#6a2730',1.3);
 stroke('M-5 -12H5V10M-5 -12V10M-3 -9H3M0 -11V-6L-3 -3L3 0L-3 3L1 6L0 10M-3 8L3 5','#d4381f',1.3);
 path('M-4 -6H-2V-4H-4ZM2 -6H4V-4H2Z',petal)
}
function feather(x,y,a,u,col){
 push(x,y,a,u);
 path('M-11 -2Q-8 -4 -2 -3L-4 -1L0 -3L8 -1Q4 2 -3 2L-2 .4L-5 2Z',col,wash+'a6',.6);
 stroke('M-9 -2Q-3 0 12 0',snow,.92);end()
}
function arc(r,a,b,col,w){
 c.beginPath();c.arc(0,0,r,a,b);draw(null,col,w)
}
function seal(x,y,r,theta,col,n=8){
 push(x,y,theta);
 oval(0,0,r,r,null,wash+'af',3.1);oval(0,0,r,r,null,col,1.6);
 oval(0,0,.81*r,.81*r,null,'#ffe6adbf',.94);
 push(0,0,0,r*.02);
 for(let k=0;k<n;k++){
  c.rotate(TAU/n);
  if(k%2===0){
   stroke('M-9 -44H9M-6 -47H-2M2 -47H6M-2 -53L0 -56L2 -53',lit,1.42)
  }else{
   path('M-5 -42L0 -51L5 -42L0 -46Z',col);
   stroke('M-7 -46L-4 -50M7 -46L4 -50',lit,1.4)
  }
 }
 end();end()
}
function ring(x,y,r,v,theta,col,a=1){
 if(r<2||a<=0)return;
 push(x,y,theta,1,v);alpha(a);
 oval(0,0,r,r,null,wash+'8b',4.7);
 oval(0,0,r,r,null,col,2.3);
 arc(r*.94,.24,2.31,snow,1.8);arc(r*.97,3.56,5.21,lit,2.1);end()
}
function slash(x,y,a,w,h,col,flip){
 push(x,y,a,w*.01,(flip?-1:1)*h*.01);
 path('M-3 -91Q69 -91 92 -33L88 -45Q128 14 68 74L72 63L51 79Q79 32 67 -8L56 -23L68 -20Q59 -58 -3 -91Z','#091f3285');
 path('M-12 -97C80 -84 144 14 50 83Q106 15 28 -51L47 -42Q28 -71 -12 -97Z',col+'73');
 path('M-3 -91C86 -85 148 21 48 88Q75 61 76 40L73 43Q104 -27 32 -74L40 -67Z',col+'d3');
 path('M-12 -97C92 -79 147 25 48 88C127 15 79 -72 -12 -97Z',snow);
 stroke('M16 -94Q76 -76 92 -35M100 -20Q107 3 104 13M73 -30Q83 -17 81 -1M32 -58Q57 -48 64 -24',col,1.88);
 stroke('M13 -80Q25 -77 38 -68M86 20Q84 38 72 56',snow,1.36);
 path('M-6 -91L-18 -95L-13 -91L0 -87M95 -33L94 -41L98 -34L99 -28M104 23L104 34L100 45Z',wash+'be');
 end()
}
function strike(t,r,col,j,k){
 const cut=fast(ramp(t,.145,.34)),gain=life(t,.11,.245,.43,.83),start=life(t,.01,.14,.16,.27);
 const reverse=k===1,sign=reverse?-1:1,impact=ramp(t,.25,.94);
 const y=j===3?[-37,-46,-28-42*cut][k]:-37;
 if(start>.01){
  push(j===3?34:55,j===3?-31:reverse?-26:-71);alpha(start);
  halo(0,0,19,col,.48);star(0,0,9,snow,.63);
  arc(10,1.2+t,4.2+t,col,1.4);end()
 }
 if(gain>.01){
  push();alpha(gain);
  if(j===3){
   // 探云手先合再崩，末式多一重反卷的冲击波。
   const x=39+(r-39)*cut;
   push(x,y,k===2?-.63:k===1?-.04:.09,.88+.16*cut,k===2?1.18:.93);
   halo(-14,1,45,col,.52,.49);
   path('M-67 -14L-37 -11L-51 -26L-11 -12L-21 -24L12 0L-27 19L-23 11L-65 15L-49 9L-64 5Z',wash+'9a');
   path('M-72 -8L-29 -6L-51 -23L-13 -10L-17 -20L9 0L-19 12L-62 13L-40 7Z',col+'ba');
   path('M-64 -4L-29 -3L-36 -10L8 0L-39 6L-27 1Z',snow);
   for(let side of [-1,1]){
    push(-14,side*8,0,.95,side);
    stroke('M11 -7Q8 7 -3 12C-31 21 -34 -4 -16 3Q-10 5 -16 10Q-23 12 -22 7M-27 10Q-44 18 -48 9',lit,2.3);
    end()
   }
   ring(-4,0,18+11*cut,.31,PI/2,col);
   if(k===2)ring(-23,0,36,.29,PI/2,lit,.86);
   end()
  }else if(k===2){
   // 第三段跟随角色直刺，剑尖先落一线，后分出两道剑气。
   push(28,y,.025,cut,.7+cut*.3);
   path('M5 -11L51 -4L37 -10L115 0L64 9L72 4L9 12L25 3Z',wash+'c0');
   path('M0 -8L61 -2L51 -7L107 0L45 7L63 2L7 7L41 0Z',col);
   path('M6 -2L110 0L6 2Z',snow);
   for(const a of [-1,1]){
    push(19,0,0,1,a);stroke('M-12 23Q42 2 80 5M15 19L58 11',col,1.8);end()
   }
   end()
  }else{
   slash(20,-48,sign*(-.77+.93*cut),(r-17)*(.69+.31*cut),reverse?54:56,col,reverse);
   if(t>.36){push();alpha(.52);slash(21,-46,sign*(-.4+.65*cut),r-23,41,col,reverse);end()}
  }
  end()
 }
 if(impact>0){
  push(r-7,y);alpha(1-ease(t,.34,.67));
  halo(0,0,22,col,.56);star(0,0,16,lit,.44,1.43);end()
 }
 flecks(r-14,y,k===2?14:9,k===2?66:47,impact,col,4.4,-2.2)
}
function dash(t,r,col,j){
 const u=fast(ramp(t,.025,.25)),h=ramp(t,.15,.93),f=r*u;
 const pos=r*sat(t*1.23);
 push(0,-25);
 if(t<.26){push(26,0);alpha(life(t,0,.08,.13,.26));star(0,0,25,col,.27);end()}
 if(t>.035){
  push(0,0,0,max(.01,u)*r/234,1);alpha(life(t,.035,.155,.28,.77));
  path('M4 -16L98 -4L86 -11L184 -7L175 -15L227 -1L156 10L170 6L48 19L62 12Z',wash+'91');
  path('M5 -13L110 -1L81 -7L188 -4L173 -12L238 0L166 7L138 6L56 14L76 8Z',col+'a4');
  path('M17 -1L190 -2L235 0L71 4L83 2Z',snow);
  end()
 }
 if(j===0){
  push(pos+42,-3);alpha(life(t,.01,.14,.56,.92));
  slash(-19,0,-.19,51,38,col,false);end();
  push();alpha(life(t,.1,.2,.43,.9));
  for(let k of [-1,1]){
   push(0,0,0,u*r/234,k*.73);
   stroke('M6 22C60 64 125 -14 229 26M40 40C97 35 105 5 167 16',col,1.45);
   path('M54 37Q88 28 107 17L91 25L109 20L85 33Z',lit);end()
  }
  end();
  for(let k=0;k<8;k++){
   const q=ramp(t,k*.062,.9),a=sin(PI*q);
   if(a>0)feather(k*r*.13-20*q,-3+cos(k*4)*35*q,3*q+k,.75*a,col)
  }
 }else{
  // 焰步冲，足印和尾焰分开计时，避免一整条高亮色带。
  for(let k=0;k<7;k++){
   const a=ramp(t,k*.098,.41+k*.098);
   if(a<=0||a>=1)continue;
   const x=(.04+k*.138)*r;
   push(x,22-(k%2)*5,-.3,1,sin(a*PI)*(.87+.27*(k%3)));alpha(1-a*.42);
   path('M-13 0Q-26 -9 -14 -28L-13 -14Q-1 -23 -12 -42Q12 -29 8 -15L15 -26Q21 -10 12 0Z','#da3e23bb','#59243795',1.2);
   path('M-8 0Q-14 -9 -7 -17L-5 -8Q2 -16 -2 -28Q10 -21 7 -8L12 -14L8 0Z','#ffb533');stroke('M-3 -4L0 -12L4 -4',lit,2.6);end()
  }
  push(pos+51,1);alpha(life(t,.01,.16,.52,.88));ring(0,0,29,.38,PI/2,col);star(0,0,14,lit,.36);end()
 }
 if(h>0){push(f,0);alpha(1-h);star(0,0,21*(1-h),snow,.15,1.63);end()}
 flecks(f,-3,13,54,h,col,3.7,-1.85);end()
}
function foxRune(x,y,a,r,col){
 push(x,y,a,r/20);
 path('M-18 -23L-6 -13L0 -15L6 -13L18 -23L15 -7L19 0L10 4L8 11L0 17L-8 11L-10 4L-19 0L-15 -7Z','#471b33d0',col,1.6);
 for(const s of [-1,1]){
  push(0,0,0,s,1);
  path('M14 -16L7 -9L13 -11L11 -5ZM3 1L14 -5L10 1L4 4ZM5 7L15 2L8 9Z',lit);
  stroke('M1 -8L5 -5L2 -2',col,1.65);end()
 }
 path('M0 -13L3 -8L0 -4L-3 -8ZM-3 9L0 12L3 9Z',col);end()
}
function snowflake(x,y,r,a,col){
 if(r<.3)return;
 push(x,y,a,r/13);
 for(let j=0;j<6;j++){
  c.rotate(PI/3);stroke('M0 -13V-2M-3 -10L0 -7L3 -10',col,1.5)
 }
 end()
}
function flight(x,y,a,k,col,s=1){
 push(x,y,a,s);
 if(k===1){
  path('M12 0L-3 -2Q-14 -14 -30 -14L-19 -6L-22 -6L-8 0L-29 5L-21 6L-34 14Q-17 13 -4 3Z','#144e58c9',col,1.15);
  path('M-8 -1Q-14 -9 -26 -12L-19 -6Z M-8 1Q-17 7 -26 11L-19 5Z',lit)
 }else if(k===2){
  path('M8 0L-14 -9L-12 -5L-33 -10L-25 0L-33 10L-12 5L-14 9Z','#0a678aa0',col,1.5);
  stroke('M-10 0L-29 -8M-10 0L-29 8',ice,1.3)
 }else{
  path('M-32 0L-41 -6L-31 -5L-23 0L-31 5L-41 6Z',col,ink,1.1)
 }
 line(-33,0,2,0,ink,3.1);line(-33,0,2,0,lit,1.4);
 path('M12 0L-5 -6L-2 0L-5 6Z',col,ink,1.2);
 line(-2,0,10,0,'white',1.5);end()
}
function shot(t,e,col){
 const a=life(t,0,.18,.29,.61),v=ramp(t,.26,1),i=e.i;
 push(e.job===1?53:41,e.job===1?-53:-37);
 if(e.job===1){
  if(a>.01){
   push();alpha(a);
   if(i===0){
    seal(0,0,12+11*ease(t,.06,.28),t*2,col,6);
    push(0,0,-.42+2*t,.55+1.26*t);paper();end()
   }else{
    halo(0,0,32,col,.52);foxRune(3,-2,-.2+t*.76,12+31*t,col)
   }
   end()
  }
  if(v>0){
   flecks(1,0,10,37,v,col);
   push(8*v,-2);alpha(1-v);
   for(let k=0;k<3;k++){
    push(14*k*v,-4+(k-1)*19*v,k-.7+v*3,.42);
    if(i===0)paper();else path('M-5 7Q-15 -4 -9 -19Q-7 -7 -2 -12L1 -24Q20 8 -4 7Z',col,lit,2);
    end()
   }
   end()
  }
 }else{
  if(a>.01){
   push();alpha(a*.83);
   const b=fast(ramp(t,.15,.31));
   for(let d of [-1,1]){
    push(5,0,0,1,d);
    stroke('M0 0Q6 -16 -9 -37M-6 -34L-10 -25L-2 -28',col,1.7);
    line(-6,-36,-25+25*b,0,lit,1.05);end()
   }
   if(i===2)snowflake(5,0,15+20*t,1.12*t,lit);
   if(i===1)for(const d of [-1,1])feather(6,-15*d,.35*d,1.3,col);
   end()
  }
  if(v>0){
   push();alpha(1-v);
   for(let k=0;k<e.count;k++){
    push(0,0,(k-(e.count-1)/2)*.18);
    line(7,0,8+v*48,0,col,1.6);end()
   }
   star(8,0,10,lit,.5);end();
   for(let k=0;k<(i?6:3);k++){
    let a=k*2.39,xx=cos(a)*28*v,yy=sin(a)*32*v+25*v*v;
    if(i===2)snowflake(xx,yy,8*(1-v),a+v,ice);
    else feather(xx,yy,a+v*2,.8*sin(PI*v),col)
   }
  }
 }
 end()
}
function water(t,r,col){
 const g=fast(ramp(t,.13,.35)),u=ramp(t,.25,1),d=r*(.22+.73*g+.05*u);
 push(0,-9);alpha(life(t,.04,.19,.47,.94));
 ring(0,-2,d,.117,0,col,.86);
 ring(0,-2,d*.78,.117,0,ice,.61);
 for(let side of [-1,1]){
  // 水往两侧推开，潮头回卷。人物脚下只留细水线。
  push(0,0,0,side*d/207,.38+.62*sin(PI*ease(t,.055,1)));
  path('M23 -7Q105 -9 136 -58Q172 -120 199 -86Q207 -76 199 -67L203 -82Q180 -85 185 -51Q192 -23 215 -23L201 -10Q123 11 49 4Z','#182f50af');
  path('M27 -5Q93 -14 128 -48L120 -37C151 -94 175 -113 197 -87C168 -95 181 -35 206 -20Q148 -30 121 -3L126 -14L79 -4Z','#13c9d0a5');
  path('M77 -17Q111 -21 138 -66C150 -86 167 -108 190 -93Q203 -85 201 -70Q183 -102 173 -66L177 -81Q164 -82 149 -49L148 -59Q123 -25 77 -17Z',col);
  path('M105 -33Q129 -44 140 -67Q126 -37 140 -46L112 -24Z M142 -19C116 -19 190 -78 179 -30C168 -54 143 -33 142 -19Z',ice);
  stroke('M31 -2C126 12 113 -34 158 -25Q186 -21 192 -14M158 -86Q170 -99 183 -95M195 -73Q181 -79 188 -60M45 -17Q84 -15 111 -51',snow,2.1);
  end()
 }
 end();
 for(let k=0;k<22&&u>0;k++){
  const a=frac(k*.64),x=(k%2?-1:1)*r*(.52+a*.34+u*.17),y=-8-(.36+frac(k*.33))*sin(u*PI)*92;
  mote(x,y,PI*.5+sin(k)*.43,(1-u)*.9+.16,k%3?col:ice)
 }
}
function bind(t,r,col){
 const spread=fast(ramp(t,.08,.34)),rise=fast(ramp(t,.16,.56)),f=ramp(t,.28,.95),dist=r*(.22+.72*spread);
 push(0,-12,0,1,29/r);alpha(life(t,.015,.22,.39,.89));
 seal(0,0,dist,.8*t,col,12);
 const a=dist*.84;
 for(let k=0;k<6;k++){
  line(a*cos(k*PI/3),a*sin(k*PI/3),a*cos((k+2)*PI/3),a*sin((k+2)*PI/3),'#e6cbff9e',2)
 }
 end();
 const size=1-f*.25;
 for(let k=0;k<8;k++){
  const a=TAU*k/8+.7*t,dx=(k<4?1:-1)*(.29+.213*(k%4)+.045*sin(a+t*3))*dist;
  const b=-8+Math.sin(a)*12-(.8+.24*cos(2*a))*rise*(51+54*sin(f*PI));
  push(dx,b,.32*sin(a+t*2),size*(1+.24*sin(a+1)));alpha(life(t,.07,.24,.56,.91));
  line(0,12,-sin(a)*12,-b-4,col+'ad',1.4);
  if(k%2===0){
   push(0,0,-a);alpha(.6);seal(0,0,24,-t,col,6);end()
  }
  paper();
  if(t>.52){
   alpha(.82);
   for(let i=0;i<4;i++)mote((i-2)*13*f,25*f*cos(i)+40*f,-2+i,1-f*.78,i%2?col:wash)
  }
  end()
 }
}
function bell(t,r,col){
 const g=fast(ramp(t,.11,.34)),u=ramp(t,.24,.98),d=r*(.36+.64*g);
 // 钟顶在人物头上，金刚震由钟口传向两侧。
 push(0,-7,0,.64+.36*g,.74+.26*g+.04*sin(36*u));alpha(life(t,.02,.19,.36,.74));
 path('M-68 0L-55 -19L-48 -99Q-37 -123 0 -125Q37 -123 48 -99L55 -19L68 0Z',col+'18');
 for(let s of [-1,1]){
  push(0,0,0,s,1);
  stroke('M0 -125Q41 -125 48 -100L53 -26L65 -12L68 -1',wash+'bd',5);
  stroke('M0 -125Q41 -125 48 -100L53 -26L65 -12L68 -1',col,2.7);
  stroke('M1 -118Q34 -119 42 -95L45 -46L39 -53L42 -24L52 -14L4 -14M50 -7H61M7 -95Q20 -101 22 -109Q34 -103 39 -88',lit,1.6);
  path('M44 -32L36 -51L44 -72L47 -56L43 -60Z',col);end()
 }
 oval(0,-130,8,6,null,col,2.3);end();
 ring(0,-6,d,.16,0,col,life(t,.12,.22,.5,.91));
 ring(0,-5,d*.76,.16,0,lit,life(t,.21,.33,.6,.96));
 for(const d of [-1,1]){
  flecks(d*r*.64,-8,10,61,u,col,2.55,-2.9,1)
 }
}
function tiger(t,r,col){
 const q=fast(ramp(t,.11,.36)),hit=ramp(t,.245,.99);
 // 薄墨虎面只在出拳时显形，落爪后破为岩屑。
 push(0,-138+8*q-31*hit,.02*sin(t*12),.5+.58*q+.09*hit);
 alpha(life(t,.04,.18,.37,.71)*.91);
 for(let d of [-1,1]){
  push(0,0,0,d,1);
  path('M0 -42L17 -44L28 -39Q42 -55 57 -51Q63 -37 49 -21L56 -11L71 -8L60 -3L76 8L58 9L68 25L38 22L44 32L20 28L13 35L0 29Z','#341f2fbb','#e5882790',1.2);
  path('M7 -39L26 -33L36 -37L51 -47L42 -28L47 -23L27 -21L49 -16L29 -10L13 -14L6 -25L11 -7L0 0L1 -36Z','#e7762cee');
  path('M31 -34Q46 -50 54 -46L49 -33L48 -40Z M8 -11L29 -9L42 -14L32 -4L20 -3L25 1L14 1Z',col);
  path('M15 -9L33 -7L21 -4Z',snow);
  path('M49 -9Q51 -3 34 0L52 5L32 6L53 16L22 13L39 25L16 20L12 28L2 21L0 14L8 5L15 9L27 5Z',lit);
  path('M15 -9L20 -5L23 -8ZM3 20L11 9L18 12L23 24L11 20Z',wash);
  path('M12 17L17 18L14 31Z',snow);
  stroke('M23 10L63 3M18 13L64 18M34 19L57 29',col,1.35);end()
 }
 path('M-15 -33L0 -30L15 -33L4 -26L24 -27L2 -20L12 -19L0 -14L-12 -19L-2 -20L-24 -27L-4 -26Z M-9 3H9L0 12Z',wash);
 end();
 const s=r*(.46+.54*q);
 for(let d of [-1,1]){
  push(0,-19,0,d,1);alpha(life(t,.14,.26,.47,.83));
  for(let n=0;n<3;n++){
   push(s*(.3+n*.18),-37+23*hit,-.38,.85,.76+.23*sin(n*2));
   path('M1 -76Q25 3 -9 52Q1 11 -11 -57Z',wash+'c4');
   path('M-4 -78Q15 -10 -12 58Q0 -9 -11 -51Z',col);stroke('M-6 -54Q3 -2 -8 38',snow,2);end()
  }
  stroke('M42 13L85 5L104 12L166 0L189 7L227 4L278 9M158 7L176 11L180 18L204 13',wash,3);
  stroke('M44 11L85 3L105 10L166 -2L189 5L229 3L278 8',col,1.1);end();
  for(let j=0;j<3;j++)flecks(s*d*(.3+j*.19),-10,7,67,hit,col,2.43,-2.8,1)
 }
 ring(0,-9,s,.105,0,col,life(t,.14,.24,.44,.82)*.81)
}
function descent(x,y,u,col,s){
 push(x,y,-.04+s*.13,.85,1);
 path('M-10 -120L-7 -8L0 0L7 -8L10 -120Z',grad(-120,0,col+'00',col+'55',lit));
 path('M0 0L-6 -17L-4 -72H4L6 -17Z',col,'#493443a5',1.5);
 path('M0 0L-5 -16L-3 -72H0Z',snow);
 stroke('M0 -75V-96',ink,5.3);stroke('M0 -75V-96',petal,3.1);
 path('M-16 -66L-12 -78L0 -74L12 -78L16 -66L0 -72Z',gold,ink,1);
 stroke('M1 -95Q9 -95 12 -106Q14 -111 18 -110',petal,1.8);
 end()
}
function thunder(x,y,u,col,k){
 const m=k%2===0?1:-1;
 push(x,y,0,m,1);
 const str=k%3===0?'M0 0L17 -54L-9 -49L9 -142L-8 -135L-4 -223L-29 -296':k%3===1?'M0 0L-21 -85L0 -70L-30 -167L-9 -149L-17 -205L16 -310':'M0 0L32 -96L10 -82L44 -178L15 -147L31 -230L-3 -326';
 push();alpha(life(u,0,.15,.35,.93));
 stroke(str,'#231632a8',10);stroke(str,col,5.8);stroke(str,snow,2.25);
 stroke(k%3===1?'M-18 -82L-48 -111L-49 -95L-73 -130M-15 -202L20 -217L8 -219L42 -256':'M13 -85L48 -110L40 -92L69 -134M20 -160L-14 -186L-2 -189L-28 -220',lit,1.4);
 end();
 halo(0,-3,31,col,.53,.48);end()
}
function rain(t,r,col,j){
 const n=j===1?5:j===0?7:12;
 const tele=life(t,.02,.20,.39,.56);
 // 预示落点，第一束在 .43 时抵达，余下按绘制次序短暂错开。
 for(let k=0;k<n;k++){
  const v=frac(k*.618+.02),u=ramp(t,.08+v*.124,.43+v*.14);
  const after=ramp(t,.43+v*.14,.82+v*.17),x=(k+.5)*r/n;
  if(tele>.01){
   push(x,-6,0,1,.22);alpha(tele*.65);
   if(j===1)seal(0,0,39,-t,col,6);
   else oval(0,0,j===2?16:27,j===2?16:27,null,col,1.6);
   end();
   if(j===0){
    star(x,-212+18*sin(k),7*tele,lit,.5);
    if(k>0)line(x-r/n,-212+18*sin(k-1),x,-212+18*sin(k),col+'7a',1)
   }
  }
  if(u<=0||after>=1)continue;
  const y=-6-(1-u*u)*(222+42*cos(k*1.8));
  push();alpha(ease(u,0,.34)*(1-ease(after,.32,1)));
  if(j===1){
   if(u<1){
    push(x,-222-15*cos(k),.24*sin(k+u*2),.72);
    paper();star(0,0,8,lit,.33);end()
   }else thunder(x,-6,after,col,k)
  }else if(j===2){
   const angle=.38+v*.13;
   push(x,-5,angle);
   c.translate(0,y+8);
   path('M-4 -124L0 -3L5 -124Z',grad(-124,0,col+'00',col+'8f',lit));
   flight(0,-8,PI/2,3,col,1.05);
   star(0,-9,9,lit,.21);end()
  }else descent(x,y,after,col,sin(k*3.27));
  if(after>0){
   flecks(x,-5,7,47,after,col,2.69,-2.91,2);
   star(x,-8,16*(1-after),lit,.45);
   ring(x,-5,26*after+3,.19,0,lit,.8)
  }
  end()
 }
}
// 接触碎片单独跟随碰撞事件。hit=true 使它们永远不会进入伤害分支。
function contact(b,m){
 return {type:'contact',job:b.job,i:b.i,x:b.x,y:b.y,dir:b.vx<0?-1:1,
  angle:atan2(b.vy,Math.abs(b.vx)),color:b.color,t:0,dur:b.i?.285:.205,hit:true}
}
function touch(t,e,col){
 const i=e.i,sp=fast(t),power=e.i?1:.8;
 push(0,0,e.angle||0,power);
 if(t<.52){
  push();alpha(1-ease(t,.14,.52));
  halo(0,0,27,col,.46,.75);star(0,0,17,snow,.5,1.3);end()
 }
 if(e.job===1){
  if(!i){
   push(0,-3*t,.13-t,.6+.52*sp);alpha(.86*(1-t));
   path('M-15 -14H15V14H-15Z','#ac191e93','#ffb15a',1.8);
   stroke('M-10 -8L-6 -10L-2 -8L-5 -5L-9 4M-10 -2L-3 2L-6 7L-10 9M0 -8H10L3 -4H10L9 6L5 8L3 3L0 8M1 -2L7 0L4 5',lit,1.9);end()
  }
  for(let k=0;k<6;k++){
   const a=k*2.39,len=(21+frac(.46*k)*15)*sp;
   push(cos(a)*len,sin(a)*len-t*(i?20:-4),a+t*3,1-t*.81);
   if(i){
    path('M-4 3Q-8 -2 -3 -11L-2 -7L0 -16Q8 -11 5 1Q2 7 -4 3Z',col,lit,1.1);
    oval(0,0,1.6,2.7,snow)
   }else{
    path('M-3 -6L5 -3L2 6L-4 4Z',lit,ink,1.1);
    stroke('M-2 -4L2 0L-1 3','#ca282b',1.2)
   }
   end()
  }
 }else if(e.job===2){
  if(i===2)snowflake(0,0,13+13*sp,t,ice);
  for(let k=0;k<3;k++){
   const u=13+23*sp,a=2.1+k*.92;
   if(i===2)mote(u*cos(a),u*sin(a),a,1.27-t,ice);
   else feather(u*cos(a),u*sin(a),a+t,(1.14-t)*1.15,col)
  }
 }
 flecks(0,0,7,37,t,col,3.9,-1.95,2);end()
}
function cast(ctx,e){
 const t=sat(e.t),r=e.range||116,j=e.job,col=e.color||'#58ffdd';
 if(t<=0||t>=1)return;
 begin(ctx,e.x,e.y);c.scale(e.dir<0?-1:1,1);
 alpha(min(1,t*21,(1-t)*4.8));
 switch(e.type){
  case 'melee':strike(t,r,col,j,e.combo||0);break;
  case 'dash':dash(t,r,col,j);break;
  case 'nova':
   if(j===0)water(t,r,col);
   else if(j===1)bind(t,r,col);
   else if(e.i===3)tiger(t,r,col);
   else bell(t,r,col);
   break;
  case 'rain':rain(t,r,col,j);break;
  case 'shot':shot(t,e,col);break;
  case 'contact':touch(t,e,col);break
 }
 end();if(e.tech23)window.Art23?.draw(ctx,e)
}
function bolt(ctx,b,time){
 const r=min(25,max(4,b.r||8)),col=b.color||'#ff8968',j=b.job,t=time*10+b.x*.006;
 begin(ctx,b.x,b.y);
 c.rotate(atan2(b.vy,b.vx));
 if(j===2||j===0){
  const i=b.i|0;
  push(0,0,0,i?1.2:1.04);
  halo(0,0,17,col,.36,.7);
  path('M-110 -1L-25 -4L-4 0L-44 5Z',col+'9c');
  path('M-84 0L-30 -1L-10 0L-31 1Z',snow);
  if(i===1){
   for(const d of [-1,1]){
    push(0,0,0,1,d);
    path('M-69 18Q-45 1 -8 1L-24 5Q-49 6 -69 18Z',col);
    path('M-46 9L-60 11L-54 8Z',lit);end()
   }
  }else if(i===2){
   for(let k=0;k<2;k++)snowflake(-42-24*k,sin(t+k)*6,5-k,t*.24+k,ice)
  }
  flight(0,0,0,i,col,1.13);
  star(5,0,4+sin(t),snow,-.27);
  end()
 }else if(j===1){
  if(b.i===0){
   push(0,0,.11*sin(t),1.04);
   path('M-67 -7L-32 -7L-8 -3L-7 5L-34 4L-49 10L-36 2L-57 2Z',col+'b2');
   stroke('M-45 -3L-14 0M-30 5L-18 3',lit,1.4);
   push(-1,0,1.31+.23*sin(t),1.15);paper();end();end()
  }else{
   halo(-6,0,31,col,.53,.74);
   push(0,0,.075*sin(t));
   path('M4 -5Q-22 -24 -52 -11Q-68 -5 -77 -14Q-69 -3 -53 -4Q-33 -5 -31 -1Q-49 0 -65 12Q-49 4 -41 9Q-16 18 5 4Z',col+'ba');
   path('M-8 0Q-25 -12 -49 -8Q-34 -7 -30 -2L-23 1L-45 5Q-27 7 -8 0Z',lit);
   foxRune(0,0,PI/2,15,col);end()
  }
 }else{
  // 白狐与妖怪的弹道仍沿用各自的形状，红瞳始终代表敌方。
  halo(0,0,r*2.45,col,.58);
  push(0,0,0,r*.1);
  push(0,0,.13*sin(t));
  path('M4 -7Q-15 -16 -26 -11L-21 -8Q-33 -10 -44 -3Q-22 -4 -35 3Q-16 1 -20 10Q-5 5 5 9Z',col+'b9');
  path('M-3 -5Q-17 -2 -30 -4Q-15 3 -19 6Q-13 3 3 5Z',lit);end();
  if(j===5){
   oval(0,0,10,10,col,'#35112a',1.6);oval(0,0,8.7,8.7,null,lit,1.2);
   push(0,0,t*.44);path('M0 -8L5 0L0 8L-5 0Z','#611331');star(0,0,5,snow);end()
  }else{
   oval(0,0,10,10,col,'#fff7cf',1.3);oval(1,-1,6.5,6.5,lit);star(2,-2,11,snow,t*.3);
   push(0,0,.19*sin(t));
   path('M-3 -6Q-12 -12 -15 -26Q-2 -21 4 -8M-5 5Q-10 15 -17 21Q-6 20 4 8',col,lit,1.4);end()
  }
  end()
 }
 for(let k=0;k<3;k++){
  const f=frac(t*.16+k/3);
  mote(-r*(1.2+f*4.4),r*sin(.8*t+k*2),.11*sin(.6*t+k),r*(.047-f*.032),k%2?lit:col)
 }
 end()
}
window.FX={cast,bolt,contact,gate,chest,lamp};
})();
