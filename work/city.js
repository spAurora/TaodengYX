// 桃灯夜行 · 江津长街。街景底片只缓存当前城镇，动态的小物按镜头范围绘制。
;(() => {
'use strict';
const {PI,sin,cos,min,max,floor,abs}=Math,A=PI*2,Y=562,CROP=75;
const ink='#362633',line='#58342f',red='#b33b29',wood='#8e472c',dark='#482634',brass='#b07136',gold='#efae51',ivory='#ffe4a3',jade='#3d9789';
const paths=new Map(),fx=[],colors=[
 // 琉璃瓦、檐口、门柱、招幌、灯火、粉墙
 ['#244560','#91b6bf','#ab3826','#128179','#ffae43','#fae2b6'],
 ['#185453','#9dd5a2','#8d492c','#347256','#ffd361','#d9daa0'],
 ['#624436','#dcc085','#893426','#a25123','#ffb23d','#f8d396'],
 ['#314257','#84b7cf','#974455','#bb4268','#ffd38a','#f7d9ca'],
 ['#392f56','#9185bd','#674565','#6a428b','#9aedf7','#c7b6cf'],
 ['#11687a','#9ce9da','#805046','#3061a0','#67fcf3','#bbd8ce'],
 ['#834323','#ffcb8c','#924529','#147d83','#ffc040','#ffcb88'],
 ['#2f4764','#bfdeec','#884038','#b52935','#ffcc66','#e0eff4'],
 ['#393443','#cc9364','#803327','#9d3026','#ff7134','#c7926f'],
 ['#296677','#b5e4e1','#993c25','#4480a0','#ffd881','#fff2de'],
 ['#132c4b','#64bcbc','#615075','#22597d','#52ffe2','#8eacbb'],
 ['#332d4c','#969cbf','#7f2032','#ab2d47','#ff8d51','#d9babe']
];
let c,z,theme,paper,stamp,state;
const R=()=>((state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296);
function local(x=0,y=0,a=0,s=1,v=s){c.save();c.translate(x,y);if(a)c.rotate(a);if(s!==1||v!==1)c.scale(s,v)}
function pop(){c.restore()}
function paint(fill,edge,w=1,p){
 if(fill){c.fillStyle=fill;p?c.fill(p):c.fill()}
 if(edge){c.strokeStyle=edge;c.lineWidth=w;p?c.stroke(p):c.stroke()}
}
function D(src,f,e,w){
 let p=paths.get(src);if(!p){p=new Path2D(src);paths.set(src,p)}
 paint(f,e,w,p)
}
function L(src,q,w=1){D(src,null,q,w)}
function poly(pts,q,b,w){
 c.beginPath();c.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);
 if(q)c.closePath();paint(q,b,w)
}
function bar(a,b,x,y,q,w=1){c.beginPath();c.moveTo(a,b);c.lineTo(x,y);paint(null,q,w)}
function box(x,y,w,h,q,b,n=1){
 if(q){c.fillStyle=q;c.fillRect(x,y,w,h)}
 if(b){c.lineWidth=n;c.strokeStyle=b;c.strokeRect(x,y,w,h)}
}
function o(x,y,w,h,f,b,n=1,a=0){c.beginPath();c.ellipse(x,y,w,h,a,0,A);paint(f,b,n)}
function grad(x,y,u,v,...cols){
 const g=c.createLinearGradient(x,y,u,v);
 cols.forEach((b,i)=>g.addColorStop(i/(cols.length-1),b));return g
}
const V=(y,v,...cols)=>grad(0,y,0,v,...cols),H=(x,u,...cols)=>grad(x,0,u,0,...cols);
function glow(x,y,w,h,q,a=.6){
 local(x,y,0,w,h);c.globalAlpha*=a;
 const g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,q);g.addColorStop(.4,q+'8d');g.addColorStop(1,q+'00');
 box(-1,-1,2,2,g);pop()
}
function move(kind,x,y,s=1,v=1,q=null){
 const a=c.getTransform();
 fx.push({kind,x:x*a.a+y*a.c+a.e,y:y*a.d+x*a.b+a.f+CROP,s:s*Math.hypot(a.a,a.b),v,q})
}
function text(msg,x,y,sz,fg,outline=dark,width=500){
 c.textAlign='center';c.textBaseline='middle';c.font='bold '+sz+'px "STXingkai","STKaiti","KaiTi",serif';
 if(outline){c.lineWidth=max(1,sz*.054);c.strokeStyle=outline;c.strokeText(msg,x,y+1,width)}
 c.fillStyle=fg;c.fillText(msg,x,y,width)
}
function flower(x,y,r,q=gold,b=brass,count=5){
 for(let i=0;i<count;i++){let t=A*i/count;o(x+r*.58*cos(t),y+r*.58*sin(t),r*.52,r*.34,q,b,.55,t)}
 o(x,y,r*.31,r*.31,ivory,b,.6)
}
function cord(x,y,h,q=red){
 bar(x,y,x,y+h*.42,dark,1.6);bar(x+.3,y,x+.3,y+h*.42,gold,.75);
 o(x,y+h*.36,2.8,3.7,gold,line,1);
 poly([x-1.7,y+h*.42,x-3.8,y+h,x,y+h-2,x+4,y+h,x+1.7,y+h*.42],q,dark,.7);
 bar(x-.8,y+h*.49,x-2,y+h-3,'#ffb467',.94);
 bar(x-1.7,y+h*.54,x+1.9,y+h*.54,gold,1.4)
}
function lantern(x,y,r,q=''){
 local(x,y,0,r/16);const cool=z===5||z===10;
 cord(0,17,26,cool?'#28b4bd':red);
 box(-7,-20,14,41,dark,ink,1.3);
 box(-9,-19,18,3,gold,line,1);box(-9,16,18,3,gold,line,1);
 o(0,0,16,18,H(-16,16,...(cool?['#0b6874','#63e4db','#bdfdec','#139699']:['#92222c','#ef4e28','#ff9b41','#ff5b25','#a52129'])),line,1.4);
 for(let i=-12;i<=12;i+=6){
  c.beginPath();c.moveTo(i*.53,-16);c.quadraticCurveTo(1.5*i,0,i*.53,16);paint(null,'#5a22298b',1)
 }
 L('M-10 -14Q-16 -1 -11 11M-8 -15Q0 -18 8 -15M-8 15Q0 18 8 15',ivory,1);
 glow(0,2,29,28,theme[4],.48);if(q)text(q,0,0,19,'#531f25',null,23);
 move('light',0,0,1,1,theme[4]);pop()
}
function chain(x,y,X,Y,h,n,r,flags=false){
 const py=u=>y+(Y-y)*u+4*h*u*(1-u);
 c.beginPath();c.moveTo(x,y);c.quadraticCurveTo((x+X)/2,(y+Y)/2+h*2,X,Y);paint(null,'#352333ca',1.6);
 for(let i=1;i<=n;i++){
  const u=i/(n+1),a=x+(X-x)*u,b=py(u);
  if(flags||z===6){
   local(a,b,.14+.17*sin(i));D('M-8 0H8L5 25L0 20L-7 24Z',[red,theme[3],gold][i%3],line,1);
   L('M-6 4H6M-4 17L0 11L4 17',ivory,.9);pop()
  }else{
   const l=r*(i%2?1:.75);bar(a,b,a,b+8,ink,1);lantern(a,b+l+7,l)
  }
 }
}
function sill(x,y,w,h=13,q=wood){
 box(x,y,w,h,V(y,y+h,'#d98d49',q,dark),ink,1.6);
 box(x+1,y+1,w-2,1.5,'#f4bd77');box(x,y+h-3,w,1,'#472336');
 for(let j=0;j<w*.032;j++){const a=x+R()*max(w-40,1);box(a,y+3+R()*(h-5),5+R()*22,.8,'#511b285d')}
}
function bracket(x,y,d,s=1){
 local(x,y,0,d*s,s);
 D('M-6 0H44V11H35L31 18L17 21V28L7 33V43H-6Z',theme[2],ink,1.5);
 D('M-5 3H41V8H18L10 17L3 32H-4Z',theme[0],ink,1);
 L('M-3 7H15L11 11H4L0 23M20 5H38',theme[1],1.7);
 L('M7 32Q8 20 25 18Q31 17 31 12Q25 9 23 14L27 14',gold,1.7);
 box(-6,30,13,6,jade,ink,1);bar(-5,31,6,31,ivory,1);pop()
}
function post(x,y,b,w=17,q=theme[2]){
 local(x,y,0,w/18,1);const h=b-y;
 box(-9,0,18,h,H(-9,9,'#502332',q,'#d46537',q,'#5a2531'),ink,1.9);
 box(-6,0,1.2,h-12,'#ffc48f85');
 for(let i of [11,17,h-32,h-26])box(-10,i,20,4,V(i,i+4,ivory,brass),line,1);
 D('M-14 1H14L16 6L12 9L15 14V20H-15V13L-12 8L-16 6Z','#49303a',ink,1);
 local(0,h);
 D('M-10 -20H10L16 -14V-11L13 -10L18 -6V0H-18V-6L-13 -10L-16 -11V-14Z',V(-20,0,'#c3be9b','#706d75','#a8aaa0','#494757'),ink,1.6);
 L('M-13 -14H13M-16 -5H15','#f3dcc0',1.4);L('M-13 -10H13M-16 -2H16','#413745',1.6);pop();pop()
}
function plaque(x,y,w,h,msg,q='#143540'){
 local(x,y);const a=w/2,b=h/2;
 box(-a-2,-b-2,w+4,h+6,ink);box(-a,-b,w,h,V(-b,b,gold,brass,'#99502a',gold),dark,1.5);
 box(-a+4,-b+4,w-8,h-8,V(-b,b,'#161f32',q,ink),dark,1.2);
 box(-a+6,-b+6,w-12,h-12,null,gold,1);
 for(const k of [-1,1])for(const j of [-1,1]){
  local(k*a,j*b,0,-k,-j);L('M1 10V1H11M6 15H15V6M8 11H11V8',ivory,1.3);pop()
 }
 text(msg,0,1,min(h*.75,(w-25)/msg.length),ivory,'#462b26',w-26);
 pop()
}
function panel(x,y,w,h,bright=true){
 box(x,y,w,h,V(y,y+h,...(bright?['#9a422a','#ffc257','#fff1aa','#f0a73f']:['#291e2f','#684138','#714137'])),ink,2);
 const n=max(2,Math.round(w/11)),u=w/n;
 for(let j=0;j<n;j++){
  const a=x+j*u;
  bar(a,y,a,y+h,'#67352a',2.5);bar(a+1,y+1,a+1,y+h-1,'#c7773f',.6);
  for(let d of [-1,1]){
   let v=d===1?y:y+h;poly([a,v+9*d,a+u*.5,v+15*d,a+u,v+9*d],null,line,1.5)
  }
 }
 for(const a of [y+4,y+18,y+h-18,y+h-4])bar(x,a,x+w,a,'#612f29',2);
 box(x+1,y+1,w-2,h-2,null,wood,2);if(bright)glow(x+w/2,y+h*.55,w*.86,h*.7,'#ffc550',.29)
}
function balcony(x,y,w){
 box(x,y+19,w,8,theme[2],ink,1);
 for(let a=x+3;a<x+w;a+=9)box(a,y+3,3,17,wood,line,1);
 for(let a=x+4;a<x+w;a+=42){box(a-3,y-5,6,30,red,dark,1);o(a,y-5,4,4,gold,line,1)}
 sill(x-2,y,w+4,5,red);sill(x-8,y+24,w+16,11,theme[2])
}
// 覆瓦按弧度展开，两翼向上挑；脊兽、铃铛和滴水瓦均保留近景轮廓。
function roof(x,y,w,h,rise,mode=0){
 local(x,y);
 const b=w/2,top=mode===1?.115:.585,n=Math.round(w/11);
 const pt=(a,u)=>[a*b*(top+(1-top)*(u*(.73+.27*u))),-h*(1-u)**1.68-rise*abs(a)**4*(.22+.78*u)];
 const row=(v,dy=0)=>{
  const a=[];for(let i=0;i<=40;i++){let p=pt(i/20-1,v);a.push(p[0],p[1]+dy)}
  return a
 };
 const rim=(u,a,b2,fill,edge,size)=>{
  let points=row(u,a);
  for(let j=20;j>=-20;j--){let p=pt(j/20,u);points.push(p[0],p[1]+b2)}
  poly(points,fill,edge,size)
 };
 rim(1,0,14,V(-rise,14,theme[2],wood,'#4b1d26'),ink,2);
 poly(row(1,11),null,brass,1.7);poly(row(1,6),null,'#ffd688',1.7);
 for(let i=0;i<n;i++){
  const u=i/n*2-1,v=(i+1)/n*2-1,shade=R();
  let pts=[];
  for(let j=0;j<=12;j++)pts.push(...pt(u,j/12));
  for(let j=12;j>=0;j--)pts.push(...pt(v,j/12));
  poly(pts,V(-h,1,theme[1],theme[0],shade>.8?'#30415a':'#23324a','#142337'),ink,.95);
  if(shade>.5)poly(pts,'#b9c3b813');
 }
 for(let i=1;i<8;i++){
  const v=i/8;
  poly(row(v),null,'#0b192b8f',1.8);poly(row(v,.9),null,'#cfdec751',.75)
 }
 for(let i=0;i<=n;i++){
  const u=i/n*2-1,pts=[];
  for(let j=0;j<=12;j++)pts.push(...pt(u,j/12));
  poly(pts,null,'#142438',4);poly(pts,null,theme[0],2.9);poly(pts,null,theme[1]+'ca',1.2);
  let [a,b2]=pt(u,1);
  o(a,b2,4.4,4,theme[0],ink,1.3);o(a-.35,b2-.5,2.5,2.3,null,theme[1],1);
  if(!(i%3))o(a,b2,1.6,1.6,gold)
 }
 rim(0,-3,4,theme[0],ink,1.5);poly(row(0,-2),null,mode===2?gold:theme[1],1.8);
 for(let k of [-1,1]){
  local(0,0,0,k,1);
  let pts=[];
  for(let j=0;j<=12;j++)pts.push(...pt(1,j/12));
  poly(pts,null,ink,7);poly(pts,null,theme[0],5.5);poly(pts,null,mode?gold:theme[1],2);
  local(b,-rise);
  D('M-15 3Q0 -3 4 -15Q7 -25 13 -19L8 -18Q10 -10 4 -5Q10 -5 14 -12Q11 -1 4 3L1 10L-9 10Z',theme[0],ink,1.5);
  L('M-9 7Q5 1 7 -9M-5 8L0 7',gold,1.6);
  if(mode!==3){
   bar(-8,14,-8,24,dark,1.3);
   D('M-13 30Q-10 27 -11 23Q-8 20 -5 23Q-5 28 -3 30Z',gold,line,1);
   o(-8,32,1.5,2,brass);cord(-8,34,13,theme[2])
  }
  pop();
  local(b*top,-h-.22*rise);
  D('M-24 -2Q-9 0 -6 -9Q-9 -17 -2 -21Q-1 -14 4 -12Q6 -20 11 -18Q4 -11 6 -6Q11 -6 12 -9Q13 0 6 3L-4 3Z',theme[0],ink,1.35);
  L('M-13 -2Q1 -4 -2 -15M-1 -2Q4 -2 5 -8',mode?gold:theme[1],1.55);pop();pop()
 }
 if(z===7){rim(.05,-6,2,'#f7feff','#b8dfec',1);rim(.94,-2,3,'#deedf8','#aad6e7',1)}
 if(mode===1){o(0,-h-9,8,9,gold,ink,1.2);bar(0,-h-10,0,-h-34,ink,4);bar(0,-h-10,0,-h-34,gold,1.6);o(0,-h-30,4,6,ivory,brass)}
 pop()
}
function stoneLion(x,y,d){
 local(x,y,0,d,1);
 const stone=V(-94,-19,'#d7c79f','#a99b82','#686979','#494557');
 box(-25,-16,50,16,stone,ink,1.6);sill(-28,-24,56,9,'#958064');
 D('M-22 -24Q-28 -43 -15 -55Q-24 -70 -11 -83Q10 -96 21 -76L23 -61L13 -48Q12 -42 18 -35L26 -29L24 -24Z',stone,ink,1.7);
 D('M-11 -26Q-12 -36 -5 -46Q1 -54 7 -42L7 -31L14 -25Z',stone,line,1.4);
 L('M-23 -28Q-13 -24 -12 -36Q-12 -44 -20 -40L-18 -36M-5 -27L-4 -31M0 -27L2 -31','#e8d4ad',1.6);
 for(let j=0;j<11;j++){
  let a=j*.39+.5,X=-3+19*sin(-a),B=-66+18*cos(a);
  o(X,B,6,6,stone,'#4f4552',1);o(X-1,B-.6,3.4,3.3,null,'#dfcca7',1.2)
 }
 D('M-5 -77L5 -80L14 -77L22 -80L23 -70L17 -61L24 -59L22 -52L7 -52L-5 -59Z',stone,ink,1.3);
 L('M-5 -72Q-1 -80 11 -70M12 -70Q19 -75 22 -74M4 -58L19 -55M9 -59L19 -60','#f4e2ae',2.2);
 o(6,-68,3,3,ink);o(18,-69,2,3,ink);o(13,-62,6,3,ink);
 L('M-10 -51Q6 -41 14 -48',red,4);flower(5,-46,5.5,gold);o(19,-33,9,9,brass,line,1.1);
 L('M12 -32L22 -39M15 -39L25 -31',ivory,1.3);pop()
}
function gate(x){
 local(x,Y);
 for(const k of [-1,1]){
  local(0,0,0,k,1);
  post(216,-211,0,21);
  panel(122,-216,94,50,false);
  sill(99,-177,137,13,theme[2]);bracket(213,-177,-1,.81);
  roof(174,-209,168,41,21,3);
  lantern(165,-132,17,'福');bar(165,-164,165,-154,line,2);
  stoneLion(220,-1,-1);
  pop()
 }
 for(const k of [-1,1]){
  post(k*109,-311,0,28);
  bracket(108*k,-191,-k,1.35);
  bracket(108*k,-211,k,.92);
  local(k*109,-99);
  box(-10,-74,20,148,'#6c1624',brass,1.6);
  for(let i=0;i<7;i++)text((k<0?'一水春风迎远客':'千家灯火照归人')[i],0,-56+i*19,17,ivory,null);
  pop()
 }
 panel(-113,-303,226,78);
 for(let a=-100;a<=100;a+=50){box(a-5,-308,10,66,theme[2],ink,1.2);bracket(a,-310,1,.52);bracket(a,-310,-1,.52)}
 sill(-145,-310,290,10,red);sill(-136,-220,272,30,theme[2]);
 for(let a=-117;a<126;a+=26){box(a-9,-216,22,19,theme[0],brass);flower(a+2,-206,6.5,gold)}
 roof(0,-301,310,54,29,2);
 for(let a of [-130,-65,65,130])lantern(a,-268,13);
 roof(0,-228,342,40,21,2);
 plaque(0,-217,166,67,'桃花津');
 flower(-96,-216,9);flower(96,-216,9);
 for(let k of [-1,1]){
  bar(k*71,-190,k*71,-173,line,2);
  lantern(k*71,-160,17,k<0?'桃':'春');
  local(0,0,0,k,1);
  D('M5 -346Q22 -351 32 -370Q32 -351 61 -360Q44 -344 33 -348L40 -343L6 -338Z',gold,line,1.5);
  L('M11 -344L39 -353M29 -348L51 -353',ivory,1.6);pop()
 }
 flower(0,-353,16,'#f3755c',brass,6);pop()
}
function kiosk(x,y,w,b,q,label){
 const h=b*1.1;
 local(x,y);
 for(const k of [-1,1])post(k*(w/2-7),0,h,9,wood);
 poly([-w/2,0,-w/2-16,42,w/2+16,42,w/2,0],q,dark,1.5);
 const n=7,dx=(w+32)/n;
 for(let j=0;j<n;j++){
  const a=-w/2-16+dx*j,b2=-w/2+w*j/n,Q=j%2?'#f7d18f':q;
  poly([a,42,b2,0,b2+w/n,0,a+dx,42],Q,null);
  o(a+dx/2,43,dx/2,8,Q,line,1);bar(a,41,a+dx,41,ivory,1)
 }
 sill(-w/2-4,-5,w+8,6);sill(-w/2-8,h-40,w+16,10);
 box(-w/2,h-30,w,30,wood,dark);
 if(label)plaque(0,13,w*.7,32,label)
 pop()
}
function pot(x,y,q,s=1){
 local(x,y,0,s);
 D('M-7 -1Q-18 -14 -7 -21L-6 -25H6L7 -21Q17 -13 7 -1Z',H(-12,12,ink,q,'#e9cc9a',q,dark),line,1.15);
 o(0,-25,8.4,2.4,dark,brass,1.2);L('M-10 -16Q0 -12 10 -16M-9 -9Q0 -6 9 -9',ivory,1.1);pop()
}
function jars(x,y,q){
 for(let i=0;i<5;i++)pot(x+i*19,y,i%2?q:'#7899a1',.64+.25*R())
}
function counter(x,y,w,h,q=wood){
 box(x,y,w,h,V(y,y+h,q,line),ink,1.7);
 for(let i=x+3;i<x+w;i+=12)bar(i,y,i,y+h,'#321d24a6',1.2);
 sill(x-5,y-7,w+10,9);sill(x-5,y+h-5,w+10,7);box(x+5,y+7,w-10,h-19,null,brass)
}
function herb(x,y,s=1){
 local(x,y,0,s);
 for(let j=0;j<11;j++){
  local(0,-16,-1.2+R()*2.4,.43+R()*.73);
  D('M0 0Q-5 -24 3 -37Q7 -10 0 0Z',['#37754b','#77954b','#5d9260'][j%3],'#254638',.8);L('M0 0L3 -34','#d3d977',.64);pop()
 }
 pot(0,0,theme[3],1.05);pop()
}
function sword(x,y,a,s=1){
 local(x,y,a,s);
 D('M-3 -6L-5 -62L0 -75L5 -62L3 -6Z','#8aabb9',ink,1.6);
 D('M0 -73L-4 -62L-2 -7H0Z','#f8ecd1');
 box(-2.5,-5,5,19,red,ink,1);D('M-13 -6L-9 -11L0 -9L10 -11L13 -5L0 -6Z',gold,ink,1);
 o(0,14,4,4,gold,line);cord(0,15,18);pop()
}
function firepit(x,y){
 local(x,y);box(-24,-222,48,222,'#7e5241',ink,2);
 sill(-31,-224,62,9);sill(-28,-209,56,7);
 D('M-48 0V-65Q-47 -86 -20 -106V-142H20V-106Q47 -92 48 -64V0Z',V(-147,0,'#926047','#503a43','#84462f'),ink,2);
 for(let j=0;j<=6;j++)bar(-46+j*2,-j*12,46-j*2,-j*12,'#31212b',1.5);
 D('M-32 -14V-37Q-32 -73 0 -73Q32 -73 32 -37V-14Z',V(-73,-14,'#401421','#fd5924','#ffca4a'),ink,3);
 for(let i=0;i<7;i++){
  local(0,-39,i*PI/6);box(-5,-42,11,10,'#a66f4a',ink);pop()
 }
 sill(-52,-12,104,11);
 glow(0,-34,77,73,'#ff7834',.51);
 move('fire',0,-15,1);move('smoke',0,-227,.91);pop()
}
function shelf(kind){
 if(kind==='heal'||kind==='task'){
  for(let k of [-1,1]){
   const x=k*95-42;
   counter(x,-104,85,95);
   if(kind==='heal'){
    for(let j=0;j<4;j++)for(let l=0;l<4;l++){
     let u=x+2+j*20,v=-100+l*21;
     box(u,v,19,19,V(v,v+20,'#cb7650','#6a3426'),dark,1);box(u+4,v+4,11,5,ivory);o(u+9,v+12,2,1.6,ink)
    }
    jars(x,-111,'#509394')
   }else{
    for(let j=0;j<3;j++)o(x+22,-112-j*11,21,7,'#cd9653','#814a2b',1.2);
    for(let j=-1;j<=1;j++)o(x+22+10*j,-139,6,6,'#fff2cf',brass,1);
    move('smoke',x+22,-139,.62);
    pot(x+66,-111,'#a6502d',1.35)
   }
  }
  herb(-162,-6,1.4);herb(158,-2,1.7)
 }else if(kind==='shop'){
  firepit(-97,-14);
  counter(43,-61,93,48);
  local(84,-72);
  D('M-34 0L-19 -10V-21Q-48 -24 -50 -34H36V-25H24V-11L34 0Z',V(-34,0,'#92a1aa','#494556','#27263b'),ink,1.5);
  L('M-46 -32H34','#efcb9d',2);
  bar(0,-39,36,-57,wood,6);local(10,-43,-.3);box(-8,-11,15,18,'#6d6163',ink,1.4);pop();pop();
  for(let j=0;j<4;j++)sword(96+j*13,-48,.12+.1*j,1.42);
  sill(83,-65,71,9);
  move('spark',84,-104)
 }else if(kind==='seal'){
  for(let k of [-1,1]){
   const a=k*88;
   counter(a-40,-66,80,54,'#5a3965');
   box(a-28,-100,56,26,'#983b35',ink,2);sill(a-30,-106,60,7);sill(a-30,-91,60,5);
   box(a-5,-105,10,30,gold,line);o(a,-89,6,6,'#46d6da',gold,2);
   move('light',a,-89,1.2,1,'#43e5f0');
   for(let j=0;j<3;j++){
    let u=a+18*j-18;bar(u,-169,u,-154,dark,1.4);
    local(u,-153,.1*cos(j));box(-6,0,12,30,ivory,ink,1);
    L('M-4 3H4M0 3V12L4 9L-3 17L4 21L-4 25','#aa3327',1.4);pop()
   }
  }
  move('sigil',0,-91,1.32)
 }else if(kind==='arts'){
  for(let k of [-1,1]){
   for(let n=0;n<4;n++)sword(k*(70+n*17),-39,k*(.22-n*.1),1.28+.23*(n%2));
   sill(k*91-40,-49,80,12);
   for(let a of [-1,1])post(k*91+a*31,-51,-1,9)
  }
 }else{
  for(let k of [-1,1]){
   counter(k*90-40,-61,80,50);jars(k*90-41,-68,'#992f32');
   herb(k*161,0,1.31)
  }
 }
}
const titles={task:'春风茶楼',shop:'石记铁铺',seal:'镇魂阁',heal:'回春堂',arts:'听风武馆',post:'归雁驿',inn:'长乐客栈',wardrobe:'霓裳阁',ferry:'远航渡'};
function house(x,kind,s=1,label=null){
 local(x,Y,0,s);
 const upstairs=['task','inn','arts','post'].includes(kind),Q=kind==='seal'?'#4a4265':kind==='arts'?'#293d58':theme[3];
 if(upstairs){
  box(-127,-304,254,126,theme[5],ink,2);
  for(let j=0;j<4;j++)panel(-115+59*j,-279,54,73,j!==1||kind==='inn');
  for(let a of [-119,0,119]){post(a,-300,-194,13);bracket(a,-292,a>0?-1:1,.69)}
  balcony(-134,-230,268);
  if(z)upper(kind);else roof(0,-295,337,48,26,2);
  for(let a of [-144,144])lantern(a,-262,12)
 }
 box(-148,-194,296,188,V(-192,0,'#3b2226','#7b4632','#4f3636'),ink,2);
 for(let a of [-137,-47,49])panel(a,-157,87,97,kind!=='seal');
 box(-44,-160,89,149,V(-160,-14,'#140f20','#392331','#88503d'),ink,1);
 for(let a of [-142,-49,49,142]){
  post(a,-190,0,a===142||a===-142?20:13);
  bracket(a,-179,a>0?-1:1,.9)
 }
 sill(-172,-193,344,16,theme[2]);
 sill(-156,-16,312,13,'#a48a77');
 for(let j=0;j<7;j++){
  const a=-111+37*j,v=-147-abs(j-3)*4;
  poly([a-18,-179,a+18,-179,a+17,v,a,v+3,a-17,v],V(-181,v,dark,Q),ink,1.2);
  bar(a-16,v-4,a+16,v-4,ivory,1.2);flower(a,v-14,4,ivory,brass)
 }
 shelf(kind);
 roof(0,-191,365,upstairs?36:61,27,0);
 if(!upstairs&&s<.9){
  for(let k of [-1,1]){
   bar(51*k,-209/s,51*k,-220,ink,8);
   bar(51*k,-209/s,51*k,-220,brass,4)
  }
 }
 plaque(0,Math.min(-201,-207/s),153,46,label||titles[kind]||'桃花驿',kind==='seal'?'#5b2345':Q);
 for(let a of [-143,143])lantern(a,-143,16,
   kind==='inn'?'宿':kind==='task'?'茶':kind==='heal'?'药':'');
 if(kind==='shop')move('smoke',-95,-250,.84);
 if(kind==='inn'||kind==='task')move('cat',105,-232,.8);
 pop()
}
function docks(x,s=1){
 local(x,Y,0,s);
 for(let j=-2;j<=2;j++)post(j*66,-65,0,13,'#714532');
 sill(-174,-27,348,13);sill(-182,-9,364,12);
 local(-105,-61,-.15);
 bar(0,0,0,-150,line,5);bar(0,-8,87,-81,wood,2);
 D('M3 -133Q43 -148 52 -159Q88 -100 92 -30Q62 -13 0 -5Q50 -46 3 -133Z',V(-156,-5,'#ce9965','#f8e3ac','#8f6645'),line,1.4);
 L('M14 -108Q51 -110 66 -123M17 -82Q55 -83 78 -93M17 -52Q53 -54 88 -62M7 -14Q70 -33 89 -38',wood,2);
 D('M0 -146L-32 -153L-25 -144L-42 -135L1 -132Z',red,ink,1.2);pop();
 D('M-210 -90Q-115 -50 27 -77L-11 -44H-187Z',V(-90,-44,'#cc7642','#5b3231'),ink,2);
 L('M-203 -83Q-112 -44 18 -72',gold,2.4);
 D('M-137 -70Q-136 -126 -112 -126H-65Q-45 -124 -41 -70Z',V(-124,-70,'#ba9146','#8f6b38'),ink,2);
 for(let j=0;j<8;j++)bar(-118+j*8,-122,-128+j*11,-71,wood,2);
 for(let a of [57,161])post(a,-161,0,9,wood);
 const sign=z?-231:-192;
 sill(43,-155,134,7);bar(86,-161,86,sign,wood,4);bar(131,-161,131,sign,wood,4);plaque(109,sign,98,36,'渡口');
 for(let i=0;i<5;i++){
  local(71+i*19,-119+i%2*9,.14*cos(i));bar(0,-36,0,-9,ink,1);
  D('M0 -13L6 -20L6 -10L2 -8Q13 7 0 18Q-12 5 -2 -8L-6 -11L-7 -21Z',H(-7,7,theme[0],ivory,theme[1]),ink,1.2);
  o(2,11,1.9,1.9,ink);L('M-4 6Q0 9 5 6M-4 0Q0 3 5 0','#6c5552',1);pop()
 }
 counter(58,-54,95,41);jars(59,-61,theme[3]);lantern(47,-139,11);pop()
}
function tower(x,s=1){
 local(x,Y,0,s);
 const ox=theme;theme=[...theme];theme[0]='#202743';theme[1]='#a59cb0';theme[2]='#772636';theme[4]='#60fdf1';
 for(let i=3;i>=0;i--){
  const w=248-i*38,h=i?72:166,y=i?-166-i*60:-166;
  box(-w/2,y,w,h,V(y,y+h,'#321e36','#5d252a','#311d34'),ink,2);
  if(i){
   for(let k=-1;k<=1;k++)panel(k*w*.31-w*.112,y+13,w*.224,47);
   balcony(-w*.51,y+41,w*1.02)
  }else{
   D('M-76 0V-79Q-76 -160 0 -160Q76 -160 76 -79V0Z',V(-160,0,'#101024','#123a50','#041321'),ink,3);
   for(let d of [-1,1])post(89*d,y,0,21);
   move('sigil',0,-63,1.6)
  }
  roof(0,y,w+88,i===3?57:27,20,i===3?1:2);
  for(let k of [-1,1])lantern(k*(w/2+2),y+32,i?10:15)
 }
 plaque(0,Math.min(-200,-209/s),164,49,'百鬼楼','#55182e');
 for(let k of [-1,1])stoneLion(k*141,0,-k);pop();theme=ox
}
function tree(x,y,s=1,inkLeaf=false){
 local(x,y,0,s);
 const pal=[
  ['#883345','#b34755','#f47d89','#ffbec0'],['#163538','#256853','#489574','#b2d774'],
  ['#934232','#bf6126','#eb9b32','#ffda66'],['#793354','#b34870','#e582a6','#ffd4df'],
  ['#241942','#443261','#635393','#9f83cc'],['#163448','#1e6475','#268b9c','#79d9d1'],
  ['#88462b','#c57133','#d29742','#f9cf82'],['#3c596b','#819dac','#b6cadd','#e3f6ff'],
  ['#3b1e2c','#6e272e','#ab4124','#ed873f'],['#345844','#649366','#78ad7b','#bacc88'],
  ['#13273e','#1b4058','#216b78','#6ba3a5'],['#521931','#932339','#bb4344','#e98666']
 ][z];
 D('M-26 0Q-4 -38 -11 -96Q-33 -128 -43 -178Q-57 -206 -93 -220L-61 -213L-92 -253Q-57 -227 -31 -202L-31 -239Q-36 -262 -47 -279Q-19 -263 -20 -213L-13 -187Q9 -209 23 -262Q26 -211 0 -179Q-30 -145 -4 -123Q23 -136 30 -166L19 -201L40 -174Q53 -177 75 -220Q67 -184 49 -160Q60 -155 106 -188Q95 -156 41 -149Q18 -112 8 -92Q0 -17 34 0Z',H(-40,30,'#503541','#2d2736','#80463d','#45313c'),ink,1.8);
 L('M15 -10Q-7 -61 5 -106L41 -153Q76 -162 87 -173M-8 -125Q-53 -174 1 -206M-19 -170L-35 -201L-56 -221M-15 -19Q-4 -32 -6 -55','#c68b61',2);
 L('M-1 -46L-2 -109L27 -148M-35 -161L-41 -195L-55 -204','#201c29',2.4);
 for(let i=0;i<20;i++){
  const x=R()*173-83,y=-194-R()*78-14*cos(x*.05);
  bar(x,y,-9,-183,'#433039',1.9+3*R())
 }
 for(let j=0;j<62;j++){
  const x=R()*208-104,y=-225-R()*76+x*x*.003+12*sin(x*.14);
  const n=floor((y+299)/33);
  for(let k=0;k<15;k++){
   const a=R()*A,h=R()*28,xx=x+cos(a)*h,yy=y+sin(a)*h*.67;
   const L=min(3,max(0,3-n+floor(R()*3)-1));
   o(xx,yy,R()*6+3,R()*5+2,pal[L],null,1,a)
  }
 }
 for(let j=0;j<85;j++){
  const x=R()*217-108,y=-201-R()*100+x*x*.002;
  if(z===0||z===3)flower(x,y,R()*3+1,'#ffd5c7','#e96d82');
  else o(x,y,4,1.8,pal[3],null,1,R()*PI)
 }
 if(z===0||z===3)for(let a of [-72,-43,43,74]){
  bar(a,-197,a,-175+20*sin(a),line,1.6);lantern(a,-163+20*sin(a),11)
 }
 pop()
}
function bazaar(x,q,name,wares){
 local(x,Y);kiosk(0,-165,142,146,q,name);
 for(let k=0;k<5;k++) {
  if(wares===0||wares===4){
   const u=k*27-55;
   o(u,-57,12,6,'#8eadbe',ink,1.1);o(u,-60,13,4,ivory,line,1);
   for(let i=0;i<3;i++)o(u+6*i-6,-61+cos(i*3)*1.5,3.6,3.5,wares?'#ffe2b0':'#fff3ce',brass,.8)
  }else if(wares===5){
   for(let i=0;i<3;i++){
    const u=k*26-50;box(u-12,-61-9*i,23,8,i%2?'#ecc58c':'#f3dc9c',line);
    bar(u-9,-59-9*i,u+6,-59-9*i,ivory,1)
   }
  }else if(wares%2)pot(k*25-48,-52,k%2?q:jade,1.11);
  else for(let j=0;j<3;j++){
   const a=k*23-48+j*7;bar(a,-52,a-7,-89,line,1.4);
   for(let h=0;h<3;h++)o(a-7+h,-89+h*8,4.5,4.5,h%2?'#dd3e24':'#fba346',line,.9)
  }
 }
 if(!wares){herb(-78,-6,1.3);move('smoke',32,-60,.75)}
 else{lantern(-54,-92,12);lantern(54,-92,12)}
 pop()
}
function waywall(x,dir){
 local(x,Y,0,dir,1);
 for(let i=0;i<7;i++)for(let j=0;j<5;j++){
  const x=-80+j*53+(i%2?26:0),y=-132+19*i;
  box(x,y,52,18,V(y,y+18,'#cec8b6','#998a7a','#827376'),'#544755',1.4)
 }
 for(let j=0;j<6;j++)box(-60+j*49,-154,32,24,V(-154,-130,'#ceb99e','#776979'),ink,1.5);
 sill(-83,-133,282,10,'#a19c89');
 panel(14,-215,144,75);post(12,-216,-131,12);post(159,-216,-131,12);balcony(-10,-159,190);
 roof(83,-214,254,42,24,2);lantern(3,-179,12);lantern(164,-179,12);
 pop()
}

// 各驿上层以不同建造方式收檐。所有装饰留在柜台、门楣和人物之后。
function reed(x,y,h,a,s=1){
 local(x,y,a,s);
 for(let j=0;j<h;j+=39){
  box(-5,-j-39,10,39,H(-5,5,'#1e5143','#96b95a','#487943'),ink,1);
  box(-6,-j-38,12,3,'#d7ca71',ink,.9);
  if(j<h*.4)continue;
  local(0,-j-38,0,j%2?-1:1,1);
  L('M0 0Q9 -12 38 -13','#264b39',1.7);
  for(let k=0;k<5;k++){
   local(10+k*6,-9-k*1.2, k*.47-1.23);
   D('M0 0Q6 -17 28 -13Q9 -3 0 0Z',k%2?'#45804c':'#93b65c','#244532',1);pop()
  }
  pop()
 }
 pop()
}
function lotus(x,y,s=1){
 local(x,y,0,s);
 for(let j=-3;j<=3;j++){
  local(0,0,j*.395,.92,1-abs(j)*.07);
  D('M0 0Q-26 -15 0 -54Q24 -16 0 0Z',V(-54,0,'#c43572','#f992ab','#fff6d5'),'#9b3656',1.3);
  L('M0 -3Q-5 -15 0 -43','#ffeff3',1.6);pop()
 }
 for(let k of [-1,1]){
  local(0,-1,0,k,1);D('M0 0Q4 -24 39 -26Q31 4 0 0',V(-30,0,'#f47f9c','#fff3d0'),'#9c355d',1.4);pop()
 }
 o(0,-5,11,5,gold,brass);pop()
}
function toadstool(x,y,s,a=0){
 local(x,y,a,s);
 D('M-13 1Q0 -27 -8 -80H9Q1 -29 17 0Z',H(-13,12,'#4e396b','#e0caef','#6659a1'),'#281b43',2);
 o(0,-73,42,12,'#b7fff9','#242045',2);
 for(let j=-5;j<=5;j++)bar(j*7,-75,j*3,-67,'#8065bc',1.2);
 D('M-48 -72Q-36 -118 -10 -119Q24 -130 48 -72Q13 -81 -48 -72Z',V(-126,-71,'#95ffef','#6453a4','#392759','#7ee5fb'),ink,2);
 for(let j=-2;j<=2;j++)o(j*12-4,-99+j*j*3,4+R()*3,3+R()*2,'#8ef9f4','#473e86',1.4);
 move('light',0,-73,1.35,1,'#6ff6ff');pop()
}
function coral(x,y,s,flip=1){
 local(x,y,0,s*flip,s);
 const a='M0 0Q3 -48 -12 -83L-9 -116M-10 -70Q9 -81 19 -97L17 -132M14 -92L36 -98L44 -120M2 -39Q-29 -45 -37 -61L-38 -93M-35 -59L-55 -62L-63 -79M0 -15Q41 -30 43 -44L44 -70M40 -42L69 -50L79 -66';
 L(a,'#5c2448',11);L(a,'#d45250',8);
 local(-2,-2);L(a,'#ffab7b',3.4);pop();
 for(let [u,v] of [[-8,-116],[18,-133],[45,-119],[-38,-93],[-63,-79],[44,-70],[79,-66]]){
  o(u,v,6,7,'#ff8e71','#6e384c');o(u-1.5,v-2,2,3,'#ffe6b1')
 }
 move('bubble',1,-122,.9);pop()
}
function pine(x,y,s){
 local(x,y,0,s);box(-8,-210,16,211,wood,ink,2);
 for(let j=0;j<4;j++){
  local(0,-j*41-33,0,1-.15*j);
  D('M0 -140Q10 -61 76 -9L43 -15L48 -5L31 -8L24 2L0 -7L-32 5L-27 -6L-70 -2Q-19 -42 0 -140Z',V(-125,0,'#839fc1','#326781','#213954'),ink,2);
  D('M0 -141Q11 -75 69 -17Q48 -6 34 -21Q24 -13 17 -17L0 -6L-27 -19Q-40 -12 -62 -16Q-18 -58 0 -141Z',V(-131,-12,'#819fc3','#b0c9da','#fffdf8'),'#6f95b3',1.6);
  L('M-52 -20L-25 -25L-7 -17L7 -24L24 -20L32 -25L53 -19','#f5fcff',4);pop()
 }
 pop()
}
function parasol(x,y,s,a=0,q=theme[3]){
 local(x,y,a,s);
 box(-3,-4,6,105,wood,dark,1.5);
 const tip=j=>[118*j/8,11-22*(j/8)**2+4*(j%2===0)];
 for(let j=-8;j<8;j++){
  poly([0,-60,...tip(j),...tip(j+1)],V(-60,12,'#49325b',q,j%3?'#53beb7':'#84e7d9'),ink,1);
  const [u,v]=tip(j);bar(0,-60,u,v,ivory,.9);
  if(!(j%2))cord(u,v,19,'#59f5ec')
 }
 box(-5,-71,10,12,gold,ink,1.5);o(0,-72,6,4,ivory,line);
 for(let k of [-1,1])flower(51*k,-12,9,'#c2f9da','#506079');
 pop()
}
function sandTurret(x,y,s){
 local(x,y,0,s);
 D('M-57 0L-38 -166H40L57 0Z',H(-48,45,'#7f4134','#f8b75e','#af5d32'),ink,2);
 for(let i=0;i<8;i++){
  const a=41+i*2;
  bar(-a,-145+i*18,a,-145+i*18,'#91462e',1.8);
  for(let j=-1;j<=1;j++)box(j*27+i%2*10,-143+i*18,1.5,15,'#98422f')
 }
 for(let k of [-1,0,1])box(k*22-3,-130,7,25,dark,brass);
 sill(-52,-166,104,15);
 for(let k=-2;k<=2;k++)box(21*k-9,-185,18,21,'#df974c',line,1.7);
 box(-3,-258,6,87,wood,ink,1);
 move('flag',0,-253,1);pop()
}
function kiln(x,y,s){
 local(x,y,0,s);
 D('M-52 0V-51L-24 -126V-171H23V-127L52 -57V0Z',H(-50,53,'#452f3c','#c86a43','#863937','#251f2d'),ink,3);
 for(let i=0;i<9;i++){
  const b=min(48,24+max(0,5-i)*6);
  box(-b,-35-i*14,b*2,4,'#492633');
  for(let k=-1;k<=1;k++)box(k*17+i%2*5,-31-i*14,2,10,'#653333')
 }
 for(let [u,v] of [[52,-35],[33,-124],[32,-170]])sill(-u,v,u*2,12,'#642d2a');
 for(let k=-1;k<=1;k++)box(20*k-6,-73,12,31,V(-74,-41,'#c62d17','#ffbf47','#ffeca6'),ink,2.5);
 move('smoke',0,-179,1.56);move('spark',0,-168,.94);
 move('light',0,-50,2,1,'#ff682e');pop()
}
function cloud(x,y,s){
 local(x,y,0,s);
 D('M-135 2Q-105 2 -78 -15Q-68 -39 -40 -31Q-8 -82 30 -40Q62 -49 69 -25Q93 -35 110 -21Q115 -9 143 -6Q121 5 80 0L19 9Q-24 1 -82 9Q-113 10 -135 2Z',V(-48,8,'#f7f0d3','#d1e5dd','#6aa9bb'),'#3e7891',1.9);
 L('M-103 0Q-60 -1 -34 -16Q-26 -41 0 -41Q21 -39 18 -23Q11 -12 2 -23Q3 -30 10 -27M44 -19Q41 -36 26 -29Q21 -18 39 -15Q65 -3 98 -8','#fffded',3);
 pop()
}
function redWheel(x,y,s){
 local(x,y,0,s);
 o(0,0,71,71,V(-72,71,'#971b35','#59182d','#331a2b'),ink,4);
 for(let r of [68,56,50,24])o(0,0,r,r,null,gold,r===56?4:1.8);
 for(let j=0;j<12;j++){
  c.rotate(PI/6);o(0,-62,3.4,3.4,ivory,brass);
  D('M0 -22L-7 -32Q-2 -42 0 -48Q2 -42 7 -32Z',red,gold,1.4)
 }
 o(0,0,17,17,'#dc4535',gold,2);flower(0,0,12,gold,brass,6);pop()
}
// 上檐以檐底为原点；驿使背后的正楼比两侧厢房高半层。
function upper(kind){
 const main=kind==='post';
 local(0,-295,0,1,main?1:.78);
 if(z===1||z===2){
  const hay=z===2;
  if(!hay)for(let k of [-1,1]){
   for(let j=0;j<3;j++)reed(k*(102+j*17),54,106+j*35,k*(j-1)*.14,.88)
  }
  const h=main?104:82;
  poly([-177,2,-56,-h,56,-h,177,2,144,14,-141,14],V(-h,8,...(hay?['#eaa852','#ffe78f','#c38432','#704223']:['#92a749','#dde380','#779343','#245239'])),ink,2.5);
  for(let j=-47;j<=47;j++){
   const a=j/47;
   bar(a*59,-h+3,a*171,4+R()*7,j%3?'#643b225f':'#fff9a1a1',1.3+R()*2)
  }
  for(let k of [-1,1]){
   bar(151*k,17,38*k,-h-19,ink,10);bar(151*k,17,38*k,-h-19,hay?wood:'#598241',6);
   for(let j=0;j<4;j++)bar(k*(114+j*4),-15-j*4,k*(151+j*4),-15-j*4,'#f1d978',2.5)
  }
  for(let j=0;j<3;j++){
   const w=77+37*j;sill(-w,-h-4+j*h*.35,w*2,7,hay?wood:'#60925f')
  }
  if(hay){
   for(let k=-3;k<=3;k++){
    local(k*13,-h-1,k*.2,.95,1+R()*.4);
    D('M-6 0L-10 -18L0 -34L9 -19L6 0Z','#e7a139',line,1.5);
    L('M-5 -18L0 -12L5 -19M-6 -10L0 -5L6 -10',ivory,2);pop()
   }
  }else for(let j=-2;j<=2;j++)move('chime',j*22,-h*.6,.92);
 }else if(z===3){
  for(let k of [-1,1]){
   local(0,0,0,k,1);
   D('M-8 -34Q39 -89 94 -64Q156 -39 181 -59Q174 -25 139 2L-4 5Z',V(-70,8,'#96d896','#3a9682','#266361'),ink,3);
   for(let j=0;j<6;j++)bar(0,-17,43+j*22,-66+j*5,'#d3ee97',2);pop()
  }
  for(let j of [-2,2,-1,1,0])lotus(j*52,0,j?1.23:main?2.42:1.85);
  sill(-144,0,288,12);
 }else if(z===4){
  if(main)for(let k of [-1,1])toadstool(k*94,-22,.82,k*.3);
  o(0,0,172,21,'#a3ede9','#1f233f',3);
  for(let j=-19;j<=19;j++)bar(j*8,-1,j*5,16,'#6c62ac',2);
  D('M-181 2C-92 -28 -103 -101 -26 -107Q48 -136 105 -52Q125 -23 181 2Q18 -5 -181 2Z',V(-120,5,'#6af7ff','#7164bd','#472a77','#201e41','#68ecea'),ink,3);
  for(let j=0;j<19;j++){
   const a=R()*185-96,b=-86+R()*64+a*a*.002;
   if(b>-11)continue;
   o(a,b,5+R()*8,5+R()*6,'#8ae2e9b9','#59387a',1.5);o(a-1,b-3,3,2,'#f6ffe7')
  }
  for(let a of [-133,-58,58,133])move('light',a,2,1.6,1,'#75ffff')
 }else if(z===5){
  coral(-112,23,.92,-1);coral(112,23,1);
  for(let j=-5;j<=5;j++){
   local(0,5,j*.28,1,1-abs(j)*.065);
   D('M-11 0L-29 -113Q-2 -159 29 -113L13 0Z',V(-136,0,'#fffac6','#90eada','#268b9c','#244664'),ink,2.3);
   L('M0 -1Q-16 -67 -13 -109Q-5 -127 7 -122M9 -4L16 -105','#cbfff1',2);pop()
  }
  o(0,-34,37,37,V(-73,6,'#efffe9','#acf2f6','#4990ca'),gold,3);
  o(-11,-46,13,11,'#fffdea');move('light',0,-37,2,1,'#8edeed');
  sill(-156,0,312,12)
 }else if(z===6){
  for(let k of [-1,1])sandTurret(k*114,33,.77);
  D('M-121 2Q-116 -57 0 -104Q101 -72 123 2Z',H(-121,125,'#974326','#fbc67c','#c37735','#8c3925'),line,2.5);
  for(let j=-3;j<=3;j++){
   c.beginPath();c.moveTo(0,-103);c.quadraticCurveTo(28*j,-48,j*28,0);paint(null,'#8c3729',3)
  }
  o(0,-109,10,13,gold,ink,2);sill(-169,-9,338,13);sill(-162,5,324,8)
 }else if(z===7){
  box(-133,-130,37,118,'#784245',ink,2);
  sill(-141,-136,53,13);move('smoke',-114,-144,1.44);
  D('M-177 8L-8 -134L165 8Z',V(-132,6,'#382a3b','#a05e3d','#603639'),ink,3);
  for(let j=0;j<7;j++){
   const w=19+j*19;sill(-w-6,-108+j*16,w*2,15)
  }
  o(-7,-45,27,27,'#ffb35c',ink,4);
  L('M-31 -45H18M-7 -69V-17M-23 -63V-25M9 -63V-25',line,3.4);
  glow(-6,-45,49,49,'#ffac56',.41);
  D('M-188 3L-27 -143Q-10 -159 9 -145L177 -3Q185 20 164 12L142 4Q135 23 124 -4L-7 -111L-118 -17Q-130 13 -143 2Q-158 19 -188 15Z',V(-148,20,'#fffaf1','#c6d9f7','#f7ffff'),ink,2);
  for(let j=0;j<9;j++){
   const x=R()*257-128;
   poly([x-6,5,x+6,5,x,23+R()*26],'#cfedff','#7aa4c3',1)
  }
  sill(-145,-6,290,15);
  box(-144,-11,288,7,'#eefcff')
 }else if(z===8){
  for(let j of [-1,1,0])kiln(j*94,8,j?.74:1.08);
  for(let j=-2;j<=2;j++)move('gear',j*60,-18,j%2?.78:1,j%2?-1:1);
  sill(-162,-3,324,11,'#4f3c41')
 }else if(z===9){
  for(let j of [-1,1])cloud(j*87,1,.8);
  for(let i=main?2:1;i>=0;i--){
   const w=290-72*i,y=-48*i;
   panel(-w*.25,y-38,w*.5,42);
   roof(0,y,w,i===2?54:26,26,1)
  }
 }else if(z===10){
  parasol(-96,5,.82,-.31);parasol(94,2,.85,.31);
  parasol(0,-5,1.37,.04,'#573673');
  for(let j=-2;j<=2;j++)move('will',j*53,-28+abs(j)*8,.75)
 }else if(z===11){
  for(let k of [-1,1]){
   post(k*96,-119,28,25);bracket(k*97,-103,k,1);
   bar(k*68,-102,k*68,-54,gold,2);lantern(k*68,-42,19);
   move('flag',k*103,-84,.58,k)
  }
  redWheel(0,-46,.93);
  roof(0,-102,253,41,28,2);roof(0,0,337,37,28,2);
  flower(0,-146,16,gold,red,8)
 }
 pop()
}

function mills(x,y,s=1){
 local(x,y,0,s);
 for(let k of [-1,1]){
  bar(k*51,109,0,0,ink,12);bar(k*51,109,0,0,wood,8)
 }
 move('mill',0,0,1);pop()
}
function district(){
 // 河岸和进城路略淡，近街留出百鬼楼、回程门与夜摊的空当。
 if(!z){
  for(let [x,y,s] of [[523,293,.83],[1553,239,.69],[3451,198,.87],[5100,197,.77],[6112,248,1]]){
   bar(x,y+1,x-39,513,'#593447ad',1.1);
   move('kite',x,y,s)
  }
  for(let x of [898,2302,4558,6020]){
   local(x,Y,0,.84);
   for(let k of [-1,0,1]){
    bar(0,0,k*32,-166+22*k*k,wood,4);
    for(let j=0;j<5;j++)flower(k*32+R()*33-18,-156+24*k*k-R()*44,5+R()*8,j%2?'#ef8290':'#ffd3b6','#b95253')
   }
   pot(0,0,'#367c89',2.9);pop()
  }
  return
 }
 // 外街、桥头、村中、返程路。中街避免以过多树冠遮住远山。
 for(let [x,s] of [[48,.93],[464,.77],[1098,.82],[1805,.94],[2191,.88],[2546,.92],[3056,.88],[3270,1]]){
  local(x,Y,0,s);
  if(z===1){
   for(let j=-3;j<=3;j++)reed(j*12,0,234+R()*145,j*.046,.94+R()*.22);
   for(let k of [-1,1]){
    bar(k*23,-292,k*23,-222,line,2);move('chime',k*23,-224,1.22)
   }
  }else if(z===2){
   for(let j=-2;j<=2;j++){
    local(j*21,0,j*.09);
    D('M-21 0L-3 -48L-23 -144L3 -186L28 -139L5 -48L26 0Z',V(-182,0,'#ffe596','#e99c30','#a66c24'),line,2);
    L('M-2 -52L-11 -146M1 -51L0 -161M4 -45L14 -142','#ffdd83',2);
    box(-9,-51,19,9,red,line);pop()
   }
   if(x===1805||x===464||x===3056)mills(0,-220,.9);
   else tree(0,0,.94)
  }else if(z===3){
   for(let j=-3;j<=3;j++){
    const a=j*20,b=-141-R()*118;
    bar(j*11,0,a,b,'#356d59',5);
    if(j%2===0)lotus(a,b,.76+R()*.5);
    else{
     o(a,b,58,17,V(b-20,b+20,'#aece60','#449360','#145856'),'#1e5043',1.9,j*.1);
     for(let k=-2;k<=2;k++)bar(a,b,a+k*19,b+12,'#daf49896',1)
    }
   }
   move('fly',0,-276,1)
  }else if(z===4){
   toadstool(-21,0,2.7,-.2);toadstool(18,0,2.34,.2);
   toadstool(-24,0,1.24,.32);move('will',-33,-226,1)
  }else if(z===5){
   coral(0,0,2.04);coral(-20,0,1.1,-1);
   move('bubble',28,-258,1)
  }else if(z===6){
   sandTurret(0,0,1.27);
   for(let j=-1;j<=1;j++)pot(j*31,-5,'#b26039',2.36-abs(j)*.7)
  }else if(z===7){
   pine(0,0,1.44);pine(-32,0,.85)
  }else if(z===8){
   kiln(-28,0,1.9);kiln(33,0,1.29);
   for(let k of [-1,1])move('gear',k*28,-116,.85,k)
  }else if(z===9){
   D('M-68 0L-50 -127L-59 -158L-13 -271L8 -229L20 -259L54 -104L61 0Z',H(-60,63,'#8a94a0','#345467','#758790','#899696'),ink,2);
   L('M-41 -86L-24 -204L-32 -144L-4 -253M21 -163L22 -237L42 -129','#d0d3bf',3);
   cloud(2,-208,.74);move('mist',5,-239,.76)
  }else if(z===10){
   for(let k of [-1,1]){
    bar(k*22,0,k*37,-265,ink,6);
    parasol(k*30,-160+k*57,.6,k*.42,'#397d8d');
    move('will',k*22,-173+k*57,1)
   }
  }else if(z===11){
   tree(0,0,1);
   post(0,-228,0,18);redWheel(0,-229,.74);
   for(let k of [-1,1]){bar(0,-203,k*36,-127,line,3);lantern(k*36,-118,17)}
  }
  pop()
 }
}
function motion(e,t,u){
 const q=e.kind;
 if(q==='chime'){
  c.rotate(.16*sin(u*2.3));
  D('M-13 9Q-7 1 -6 -7L0 -14L6 -7Q7 3 13 9Z',gold,line,1.6);
  bar(0,10,0,20,line,1.6);c.rotate(.15*cos(u*3));
  box(-4,17,8,29,'#ffdf95',line,1);L('M0 19V33L-2 37L3 40',red,1)
 }else if(q==='mill'){
  c.rotate(u*.31);
  o(0,0,76,76,null,ink,10);o(0,0,76,76,null,'#c97936',6);
  o(0,0,58,58,null,line,6);o(0,0,58,58,null,gold,2);
  for(let j=0;j<12;j++){
   c.rotate(PI/6);
   box(-3,-77,6,78,'#c27943',ink,1.4);
   D('M-14 -85H19L12 -73H-13Z','#dc9957',line,2);bar(-11,-82,14,-82,ivory,1.4)
  }
  o(0,0,18,18,wood,ink,2);o(0,0,9,9,gold,line,2)
 }else if(q==='gear'){
  c.rotate(e.v*t*.62);
  for(let k=0;k<10;k++){c.rotate(PI/5);box(-6,-38,12,14,'#8b6257',ink,2)}
  o(0,0,30,30,'#4e3941',ink,2);o(0,0,26,26,null,'#bb7040',3);
  for(let k=0;k<5;k++){c.rotate(A/5);o(0,17,5,5,ink,'#d87534',1.3)}
  o(0,0,9,9,brass,ink,2);o(0,0,4,4,'#ffb354')
 }else if(q==='bubble'){
  for(let j=0;j<4;j++){
   const a=(u*.29+j*.25)%1;
   local(13*sin(6*a+u+j)-18*j,-99*a);
   c.globalAlpha*=.8*sin(PI*a);
   o(0,0,5+j,5+j,'#59efee34','#b9fdf9',1.2);o(-2,-2,1.4,1.7,'white');pop()
  }
 }else if(q==='flag'){
  c.scale(e.v,1);c.rotate(.05*sin(u*3));
  const a=sin(u*4)*8,b=sin(u*4+1.8)*7;
  poly([0,0,26,a,50,b,86,a-6,67,a+13,87,a+26,53,b+29,22,a+37,0,32],z===6?'#ab3322':'#ba2a2a',ink,2);
  poly([2,3,26,a+4,50,b+3,76,a],null,ivory,2);flower(28,17+a,9,gold)
 }else if(q==='will'){
  c.translate(9*cos(u),13*sin(u*2));
  glow(0,0,29,36,'#4df8ff',.54);
  D('M0 8Q-19 3 -7 -14Q-6 -9 1 -8Q11 -17 4 -28Q21 2 0 8Z','#4be0ed','#12537e',1.5);
  o(0,-2,5,8,'#fffcef')
 }else if(q==='mist'){
  c.globalAlpha*=.69;c.translate(38*cos(u*.43),11*sin(u*.72));cloud(0,0,.83)
 }else if(q==='fly'){
  for(let j=0;j<4;j++){
   const x=58*sin(u*.6+j*1.51),y=19*cos(u*1.42+j*3);
   glow(x,y,17,16,'#fffd92',.55+.27*sin(u*4+j));o(x,y,2,2,'#fffad0')
  }
 }else if(q==='kite'){
  c.rotate(.17*sin(u*1.73)+.24);c.translate(0,sin(u)*6);
  D('M0 -36Q30 -35 56 -10L41 -9L53 4L21 8L0 35L-21 8L-53 4L-41 -9L-56 -10Q-30 -35 0 -36Z','#d24039',ink,1.8);
  for(let k of [-1,1]){
   local(0,0,0,k,1);
   D('M0 -32Q20 -31 46 -14L24 -10L39 -2L18 1L1 24Z','#eeb260',line,1.3);
   o(14,-12,9,9,'#217480',ink,1.4);o(14,-13,4,4,ivory);
   local(16,9,.18*sin(u*3));L('M0 0Q15 24 0 37T3 68',red,4);
   flower(4,63,6,'#ffad56');pop();pop()
  }
  L('M0 -36V35M-51 -10L0 5L51 -10',ink,1.3)
 }
}


function wardrobe(x){
 local(x,Y,0,.92);
 box(-143,-217,286,210,V(-217,0,'#68324d','#c47656','#462742'),ink,2);
 for(let k of [-1,1]){
  post(k*142,-211,0,18,'#9c2d4f');post(k*48,-199,0,11);
  panel(k*93-40,-190,80,148);
  local(k*93,-160);
  const q=k>0?'#277183':'#b72853';
  L('M0 -26V-3L-27 4M0 -3L27 4',line,4);
  D('M-11 -8L-27 1L-43 33L-24 46L-14 21L-16 42L-35 92Q0 107 35 92L16 42L14 21L24 46L43 33L27 1L11 -8Z',H(-35,36,q,k>0?'#8de5d6':'#ff9b83',q),ink,2);
  L('M-12 -6L4 17M13 -6L-13 30M-14 46L-23 89M0 43L0 94M11 46L23 88M-32 88Q0 98 33 88M-36 28L-25 37M37 28L26 37',ivory,2.8);
  box(-17,36,34,9,gold,line);flower(10,41,7,red);flower(-9,67,6,ivory);pop();
  counter(k*94-41,-48,82,41);
  for(let j=0;j<5;j++){
   const a=k*94-30+j*15;
   box(a-6,-63,12,45,['#e7626e','#ffa944','#54b6aa','#9e64b9','#ffe3a1'][j],ink);
   o(a,-62,6,4,ivory,line);box(a-5,-39,10,4,gold)
  }
 }
 for(let j=-3;j<=3;j++){
  local(j*40,-206,0,1,1-.04*abs(j));
  D('M-20 -15H20V17Q0 37 -20 17Z',V(-13,28,'#622240','#df5c7c'),ink,1.4);
  flower(0,9,8,ivory);pop()
 }
 box(-154,-235,308,23,'#7b3855',line,2);
 roof(0,-230,363,73,32,2);
 for(let k of [-1,1]){
  lantern(k*144,-169,15);
  local(0,-311,0,k,1);
  D('M1 0Q59 -57 79 -40Q73 -18 19 -5Q79 -13 56 10Q46 19 2 6Z',V(-40,12,'#fbc89f','#e0556a','#983454'),line,2);
  L('M5 2L58 -28M9 3L46 5',ivory,2);pop()
 }
 flower(0,-311,17,ivory,brass,6);
 plaque(0,-225,173,51,titles.wardrobe,'#742744');pop()
}
function freight(x,y,s,n){
 local(x,y,0,s);
 for(let i=0;i<n;i++)for(let j=i;j<n;j++){
  local((j-i*.5-n*.5)*53,-44-i*44);
  box(1,0,52,44,V(0,44,'#d69754','#8b4b31'),line,2);
  for(let h=1;h<4;h++)bar(1,h*11,52,h*11,'#73342d',1.3);
  L('M7 4L48 40M7 40L48 4',line,6);L('M7 4L48 40M7 40L48 4','#dda85d',3);
  box(3,2,47,39,null,brass,4);pop()
 }
 pop()
}
function batten(x,y,s,q){
 local(x,y,0,s);
 box(-5,-316,10,323,wood,ink,2);move('flag',0,-316,.69);
 D('M0 -276Q91 -279 117 -300Q199 -222 199 -47Q60 -41 -46 -14Q11 -111 0 -276Z',V(-295,-23,ivory,q,q,'#7d3b32'),ink,2);
 for(let j=0;j<8;j++){
  const a=j/7;
  const u=2-44*a**4,v=-272+a*253,b=114+84*(1-(1-a)**2),d=-292+a*242;
  bar(u,v,b,d,line,5);bar(u,v-1,b,d,ivory,1.8)
 }
 local(96,-176,-.14);o(0,0,44,44,'#8e2932a1',ivory,2.3);
 D('M-28 -1Q-1 -1 -2 -33L21 -3L4 -6Q21 6 32 -5Q31 24 -7 28Q12 22 9 15Q-2 25 -18 18Q5 18 3 6Q-15 10 -28 -1',ivory);pop();
 bar(0,-283,-140,0,line,2);bar(1,-283,236,0,line,1.5);pop()
}
function ship(x,y,s,ferry){
 local(x,y,0,s);
 batten(-103,-86,1,ferry?'#d74e32':'#d2a25f');batten(129,-102,.69,'#df9c51');
 if(ferry)batten(-263,-83,.59,'#dd8b43');
 panel(-194,-142,128,69);roof(-128,-142,188,36,21);
 D('M-321 -136Q-181 -71 114 -90Q277 -99 333 -162L309 -106L283 -98L212 -10H-207L-277 -78Z',V(-143,-7,'#a45133','#642d2c','#352635'),ink,3);
 L('M-306 -125Q-170 -63 94 -85Q274 -86 321 -145M-251 -66Q20 -18 260 -79',gold,4);
 for(let k=-5;k<=5;k++){o(41*k,-44-.63*k*k,8,8,ink,brass,2);o(41*k,-44-.63*k*k,3,3,gold)}
 for(let k of [-1,1]){
  post(265*k,-158,-84,10);
  lantern(265*k,-139,13)
 }
 if(ferry){
  for(let k of [-1,1]){
   post(k*92,-214,0,18);bracket(k*92,-190,k,.9);lantern(k*119,-148,14)
  }
  roof(0,-206,286,45,25,2);
  plaque(0,-207,162,48,titles.ferry,'#194755');
  freight(161,0,.86,3);freight(-160,0,.92,2)
 }
 pop()
}
function derrick(x,y,s){
 local(x,y,0,s);
 for(const k of [-1,1]){
  bar(58*k,0,0,-98,ink,19);bar(58*k,0,0,-98,'#7e4a38',14)
 }
 post(0,-276,0,26,wood);
 L('M0 -117L77 -241M-37 -186L152 -317',ink,19);
 L('M0 -117L77 -241M-37 -186L152 -317','#975139',14);
 L('M0 -121L77 -245M-37 -190L152 -321','#ffd794',3);
 L('M-8 -106L-8 -286L138 -320L139 -161M8 -102V-277L149 -313L149 -161',line,3);
 for(let [a,b] of [[0,-101],[139,-311],[144,-161]]){
  o(a,b,17,17,wood,ink,2);o(a,b,11,11,null,gold,2);o(a,b,4,4,ink,gold)
 }
 L('M143 -151L99 -119L94 -64L191 -64L189 -119Z',ink,3);
 freight(144,-65,.91,2);
 L('M102 -121L106 -65M182 -121L182 -65',gold,4);
 sill(-61,-11,122,12);pop()
}
function port(w){
 const start=z?3710:6580;
 if(w<=start)return;
 const shore=w-start;
 local(start,Y);
 box(0,-136,shore,136,V(-136,0,'#54969e00','#297589d1','#143d5d'));
 for(let n=0;n<shore*.18;n++){
  const a=R()*shore,b=-R()*93;
  bar(a,b,a+17+R()*50,b,'#a5f1ed70',.8+1.2*R())
 }
 for(let a=46;a<shore;a+=196){
  post(a,-66,0,18,'#604234');
  c.beginPath();c.moveTo(a,-56);c.quadraticCurveTo(a+105,3,a+196,-56);paint(null,'#4c3334',5);
  paint(null,'#dfad77',2)
 }
 for(let a=0;a<shore;a+=272)sill(a,-19,273,17);
 if(z){
  ship(189,-32,.52,false);freight(294,0,.93,3);freight(1095,0,.89,3);
  chain(-136,-220,95,-201,42,6,9,true)
 }else{
  ship(346,-40,.71,false);ship(933,-46,.57,false);ship(2503,-44,.69,false);
  for(let a of [62,532,1068,1457,2268,2662])freight(a,1,.89+R()*.3,2+(a%3));
  derrick(705,0,.92);derrick(2716,0,.8);
  for(let a of [148,626,1360,2329,2828]){
   post(a,-242,0,18);bracket(a,-224,1,1.35);sill(a-25,-244,114,13);
   bar(a+65,-231,a+65,-180,ink,2);lantern(a+65,-168,18);
   move('flag',a,-252,.8)
  }
  chain(626,-236,1360,-236,53,17,9,true);
  chain(2330,-232,2828,-231,45,13,8);
  local(0,-Y);bazaar(1259,'#31716b','海味',4);pop()
 }
 pop()
}

function build(sc){
 z=sc.zone;theme=colors[z]||colors[0];state=6737+z*317;fx.length=0;
 const w=sc.width;
 if(!paper)paper=document.createElement('canvas');
 paper.width=w;paper.height=576-CROP;
 c=paper.getContext('2d',{willReadFrequently:true});c.lineJoin=c.lineCap='round';c.translate(0,-CROP);
 district();
 port(w);
 if(z===0){
  waywall(5,1);waywall(w-3,-1);
  for(let [x,v] of [[406,.84],[1058,.76],[1592,.96],[2201,.9],[2819,.79],[3410,.87],[3972,.92],[4521,.99],[5150,.85],[5782,.95]])tree(x,Y,v,true);
  chain(186,358,419,341,47,6,7);chain(435,350,1110,330,53,10,10);
  chain(1314,319,1938,256,30,10,9);
  chain(1992,243,2485,312,66,11,10,true);
  chain(2468,237,3059,217,83,10,11);
  chain(3271,221,3576,314,54,6,11);chain(3642,338,4225,317,49,9,11);
  chain(4218,337,4845,292,27,8,12);chain(4803,265,5421,194,75,10,10);
  chain(5505,209,6060,357,73,10,10);chain(5970,359,6315,333,42,6,11);
  bazaar(1032,'#843238','鱼丸汤',4);bazaar(1651,'#36696d','杏仁酥',5);
  bazaar(2204,'#cc4932','糖葫芦',2);
  bazaar(2827,'#c64636','酒酿',0);
  bazaar(3958,'#ad3429','珠玉',1);bazaar(4512,'#30766d','香火',1);
  house(4840,'inn',.98);bazaar(5120,'#ad3429','桂花糕',5);
  bazaar(w>6400?6118:5883,'#8d3230','灯市',1);bazaar(w>6400?6350:6082,'#327d79','花糕',5);
  if(w>6400){tree(6494,Y,.95);chain(6288,334,6728,324,41,8,8)}
  gate(3160)
 }else{
  chain(251,387,931,346,30,9,8,z===6);
  chain(948,338,1588,306,36,8,8);
  chain(1647,321,2359,379,37,8,8,z===2);
  chain(2363,378,2851,291,34,6,10);
  if(w>3300){tree(3286,Y,.85);chain(2860,302,3470,292,44,9,9)}
 }
 for(const {x,kind} of sc.citizens||[]){
  if(z===0&&kind==='post')continue;
  if(kind==='tower')tower(x,z?.78:1.03);
  else if(kind==='fish')docks(x,z?.69:1.09);
  else if(kind==='wardrobe')wardrobe(x);
  else if(kind==='ferry')ship(x,Y,1,true);
  else{
   const scale=z?({task:.78,arts:.74,post:.78,shop:.87,heal:.75,seal:.86}[kind]||.77):1;
   const title=kind==='post'&&window.BOOK?window.BOOK[z].name:null;
   house(x,kind,scale,title)
  }
 }
}
function lively(e,t){
 const u=t+e.x*.053;
 local(e.x,e.y,0,e.s);
 motion(e,t,u);
 if(e.kind==='light')glow(0,0,32,32,e.q,.16+.09*sin(u*3)+.035*cos(u*6.67));
 if(e.kind==='smoke'){
  for(let j=0;j<5;j++){
   const a=(u*.31+j*.2)%1;
   glow(sin(6*a+u)*13+13*a,-a*71,11+a*16,12+a*18,'#fff2d4',.27*sin(a*PI))
  }
 }
 if(e.kind==='fire'){
  glow(0,-19,60,57,'#ff5a1b',.41+.16*sin(t*12));
  for(let j=0;j<7;j++){
   local(-19+j*6,.2,sin(t*7+j)*.18,.8,.74+.2*sin(t*10+j)+.13*cos(j*6));
   D('M-5 -2Q-14 -11 -6 -25L-3 -17Q4 -31 1 -41Q13 -29 8 -18L13 -24Q16 -8 7 -2Z','#ff932c');
   D('M-5 -1Q-6 -8 -1 -15L0 -11L5 -23Q9 -6 3 -1Z','#ffe570');pop()
  }
 }
 if(e.kind==='spark'||e.kind==='fire')for(let i=0;i<10;i++){
  const a=(t*.86+i*.379)%1;
  o((i-5)*7*a+sin(6*t+i)*8,-6-a*55,1.1,1.85,i%3?ivory:gold)
 }
 if(e.kind==='sigil'){
  local(0,0,t*.32);
  glow(0,0,42,42,'#38ddf8',.37+.13*sin(t*2));
  o(0,0,27,27,null,'#68f2efe8',1);o(0,0,21,21,null,'#bae6d5bc',.8);
  for(let j=0;j<8;j++){
   c.rotate(PI/4);
   L('M-5 -24H4M-4 -22H3M0 -27L4 -31L0 -34L-4 -31Z','#abfff5',.9)
  }
  local(0,0,-t*.72);D('M0 -16A16 16 0 0 1 0 16A8 8 0 0 1 0 0A8 8 0 0 0 0 -16','#fff6b3');
  o(0,-8,3,3,'#fff6b3');o(0,8,3,3,'#31354a');pop();pop()
 }
 if(e.kind==='cat'){
  local(0,0,.4*sin(t*3.8));L('M-5 0Q-18 -1 -14 -12Q-13 -16 -17 -14',ink,6);L('M-5 0Q-18 -1 -14 -12Q-13 -16 -17 -14','#e3883b',4.2);pop();
  o(0,-4,11,8,'#ed983c',ink,1.5);
  D('M-6 -13L-6 -23L0 -19H5L12 -23L11 -11Q4 -4 -6 -10Z','#f6b159',ink,1.3);
  L('M-4 -20L-2 -18M10 -20L8 -18M1 -11H3',line,1);for(let k of [0,6])o(k,-14,1,t%3>.15?2:.4,ink)
 }
 pop()
}
window.drawCity=function(ctx,sc,t=0){
 const k=sc.zone+'/'+sc.width+'/'+(sc.citizens||[]).map(b=>b.kind+b.x).join('.');
 if(stamp!==k||!Raster21.intact(paper)){build(sc);Raster21.mark(paper);stamp=k}
 c=ctx;const left=Math.round(sc.cam||0);
 // Houses and trees can be stood on, so finish the remaining 30% of the foreground camera lift.
 c.save();c.translate(0,(sc.lift||0)*.30);c.drawImage(paper,left,0,1280,paper.height,0,CROP,1280,paper.height);
 c.translate(-left,0);c.lineJoin=c.lineCap='round';
 for(let j=0;j<fx.length;j++){const a=fx[j];if(a.x>left-150&&a.x<left+1430)lively(a,t)}
 c.restore()
};
})();
