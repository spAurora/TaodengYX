// 桃灯夜行 · 空岸照红妆
// 异象只随镜头、目光与关卡时钟变化，不接触判定或战斗用随机数。
(() => {
'use strict';
const {sin,cos,PI,abs,min,max,exp}=Math;
const cache=new WeakMap(),paths=new Map();
const clip=x=>max(0,min(1,x)),smooth=x=>(x=clip(x),x*x*(3-2*x));
const wave=(t,inTime,outTime,fade)=>smooth((t-inTime)/fade)*smooth((outTime-t)/fade);
let c,mirror;
function push(x,y,a=0,s=1,v=s){
 c.save();c.translate(x,y);if(a)c.rotate(a);if(s!==1||v!==1)c.scale(s,v)
}
function end(){c.restore()}
function d(src,fill,line,w=1){
 if(!paths.has(src))paths.set(src,new Path2D(src));
 const p=paths.get(src);
 if(fill){c.fillStyle=fill;c.fill(p)}
 if(line){c.strokeStyle=line;c.lineWidth=w;c.stroke(p)}
}
function l(src,b,w){d(src,null,b,w)}
function oval(x,y,w,h,color){
 c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,PI*2);c.fill()
}
function grad(a,b,...colors){
 const g=c.createLinearGradient(0,a,0,b);
 colors.forEach((key,i)=>g.addColorStop(i/(colors.length-1),key));return g
}
function haze(x,y,w,h,color){
 if(w<=0||h<=0)return;
 push(x,y,0,w,h);
 const g=c.createRadialGradient(0,0,0,0,0,1);
 g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
 c.fillStyle=g;c.fillRect(-1,-1,2,2);end()
}
// 一次绘制两副神态。之后每帧只需取样水纹，无需反复描摹衣纹与发丝。
function bride(){
 const prev=c,im=document.createElement('canvas');
 im.width=336;im.height=200;c=im.getContext('2d',{willReadFrequently:true});
 for(let k=0;k<2;k++){
  push(84+k*168,0,0,2);
  c.lineCap=c.lineJoin='round';
  // y 向下，先画拖到岸边的衣摆，再画水面倒悬的脸。
  haze(0,45,40,55,'#24152ac5');
  d('M-12 74Q-23 66 -20 45Q-30 22 -18 3L-7 14L0 4L9 11L20 1Q30 16 20 42Q22 67 12 75Z',
    grad(1,73,'#0b101900','#190f23','#171725'));
  d('M-9 62Q-23 65 -26 54C-33 34 -17 27 -33 5L-19 11L-14 29Q-12 19 -22 1Q-7 4 0 0L18 6Q9 24 14 33Q20 19 27 13Q26 37 24 54Q22 63 9 64Z',
    grad(0,62,'#95343a0d','#8a1b31','#be2c37','#802036'));
  d('M-17 58Q-9 45 -10 38L-21 24L-18 6L-12 26L-9 14L-3 37L9 31L17 46L14 60L8 56L-2 44L-8 51Z','#59182e');
  d('M-24 50Q-27 40 -23 33Q-23 42 -19 54Z M17 49L17 28L22 11Z M8 48L14 19L7 36Z','#f56351');
  d('M-8 65L0 47L10 66Z','#dcc8b6');
  l('M-12 60L7 37M11 63L-5 43','#eeb584',1.8);
  l('M-10 60L7 40M10 60L-1 48','#ea4335',2.2);
  d('M-10 40L10 38L10 33L-12 36Z','#4f1529');
  l('M-11 37L10 36','#eca567',1);
  // 袖中攥着未递出的家书。
  push(0,43,-.16);
  d('M-7 -4H7V4H-7Z','#d5bd90','#66262c',.85);
  l('M-7 4L0 -1L7 4','#813631',.7);oval(0,-.5,1,1,'#bd2127');
  end();
  l('M-14 39L-6 42L-3 45M14 44L8 42L4 40','#eadbc5',2.5);
  l('M-23 45L-14 36L-12 44L-19 48M19 40L13 39L9 47L16 51','#e78564',1.4);
  push(0,70,k?.09:-.11);
  d('M-15 -2Q-16 16 0 17Q19 16 14 -6L18 -21Q8 -15 8 -6L-8 -10L-14 -18Z',
    grad(-16,15,'#62838a','#c1d8cf','#e1e4cd'),'#3e404e',1);
  d('M-9 4Q-12 -4 -6 -9L0 -12Q11 -8 10 3L5 11Z',grad(-12,8,'#f6e0bd','#eee6d0','#99b2ad'));
  // 倒影偶尔抬眼。眼角的墨晕淡入水中。
  for(let a of [-1,1]){
   push(0,0,0,a,1);
   l('M1 .4Q5 2.7 8 1.2','#676573',.8);
   d('M1 -2Q4 0 8 -1Q4 -3 1 -2','#181929');
   if(k){
    oval(4.1,-1.9,2.25,1.55,'#191320');
    oval(3.6,-1.75,.72,.9,'#fbf1cf')
   }
   l('M6 -2L7 -6','#41495599',.65);
   end()
  }
  l('M-1.8 -7Q0 -8 2 -7','#9f2c36',1.4);
  d('M0 8Q-4 3 -9 0Q-10 -17 -5 -47Q-14 -34 -14 -19Q-21 -32 -17 -54Q-28 -33 -17 -10Q-11 1 -15 7Q-10 12 -3 15Z',
    grad(-51,13,'#a0b2aa33','#a6c2bc','#e5ede1'));
  d('M0 10Q2 6 9 0Q12 -18 7 -58Q21 -38 15 -15Q25 -20 23 -42Q30 -25 17 -6Q14 0 15 9Q12 13 3 15Z',
    grad(-54,14,'#73959020','#9bb9b1','#f7efd6'));
  l('M-7 11Q-21 7 -11 -14Q-8 -26 -9 -35M7 12Q19 6 13 -11Q19 -42 10 -49M12 -5Q28 -25 20 -40','#fcf5d1',.85);
  l('M-4 9Q-15 5 -10 -15M4 10Q-3 3 0 -4M10 4Q12 -7 12 -24M-18 -9Q-22 -23 -21 -31','#566c7480',.9);
  oval(-1,16,8,6,'#94acac');
  l('M-7 19Q-1 23 5 18M-18 9L16 15','#d6af68',1.5);
  l('M-17 9V-7M16 14V-4','#fece82',.8);
  for(let i=0;i<5;i++){
   oval(-13+3*cos(i*1.26),10+3*sin(i*1.26),2.4,2.1,'#d02d30')
  }
  oval(-13,10,1.6,1.6,'#ffcf85');oval(-17,-7,1.3,2.8,'#cd4540');oval(16,-5,1.1,2.7,'#ec9e51');
  end();end()
 }
 c=prev;return im
}
function ripples(t,n,w,j,color){
 c.strokeStyle=color;c.lineWidth=.8;
 for(let i=0;i<n;i++){
  let a=(.43*t+i/n)%1;
  push(0,0);c.globalAlpha*=sin(PI*a);
  c.beginPath();
  c.ellipse(0,0,6+a*w,1+j*a,.02*sin(t),.2+1.7*i,4+1.7*i);
  c.stroke();end()
 }
}
function waterBride(x,y,t,strength){
 if(strength<.015||x< -90||x>1370)return;
 if(!mirror)mirror=bride();
 const offset=(t%9.8)>6.28&&(t%9.8)<7.64?168:0;
 push(x,y);c.globalAlpha*=strength;
 haze(0,36,48,51,'#47203379');
 const alpha=c.globalAlpha;
 for(let row=0;row<96;row+=3){
  const v=sin(.45*row-2*t)+.65*cos(.77*row+t)+.54*sin(.19*row+2.8*t);
  const q=sin(.335*row-1.82*t);
  const w=(1.25+max(0,q-.72)*16)*v;
  c.globalAlpha=alpha*(q>.93?.34:.86+.13*v*.48);
  c.drawImage(mirror,offset,2*row,168,6,w-42,row,84,3)
 }
 c.globalAlpha=alpha;
 for(let i=0;i<9;i++){
  const a=sin(i*38+t*.7);
  oval(a*18,i*9+sin(i*3+t)+5,5+6*abs(a),.54,i%3?'#fbddab60':'#081a288a')
 }
 ripples(t,3,53,5,'#a2c8c2a6');
 end()
}
function boat(x,y,t){
 if(x< -80||x>1360)return;
 push(x,y+sin(t*1.53)*1.6,sin(1.92*t)*.05);
 c.globalAlpha*=.73;
 oval(0,0,20,2,'#04131ce6');ripples(t,2,28,3.7,'#c0cdc7bb');
 // 舟中无人，水下的灯火微微滞后。
 haze(2,11,11,18,'#ff853373');
 for(let i=0;i<6;i++)oval(2.6+sin(t*2.3+i*4)*2,i*2+5,5-i*.66,.65,'#ffd5899b');
 d('M-17 -7L-12 0H12L18 -7L0 -4Z','#846044','#281e29',1);
 d('M-13 0L-2 -12L8 -1L18 -7L11 1Z','#f8ce88','#4b3e3e',.7);
 d('M-19 -8L-12 0L-4 -3Z M-4 -3L2 -9L3 -1Z','#f4ddb0');
 haze(3,-10,15,17,'#ff963bc6');
 push(3,-7,.16*cos(3*t),.8,.87+.1*sin(6*t));
 d('M0 1Q-6 -3 1 -10Q7 -3 0 1Z','#fbd47d');
 oval(0,-3,1.45,2.65,'#ffffcb');end();end()
}
function eyes(x,y,t,opacity,dir){
 if(opacity<.015||x< -50||x>1330)return;
 const blink=1-wave(t%4.3,2.04,2.29,.11);
 push(x,y+sin(t*1.37)*1.5);c.globalAlpha*=opacity;
 haze(0,0,43,21,'#050b17db');
 d('M-17 0Q-14 -13 -5 -14Q1 -17 11 -13L16 -6L17 0Z',grad(-17,0,'#07142026','#0a1120ef'));
 for(let a of [-1,1]){
  push(a*7,-4,0,a,.08+.92*blink);
  haze(0,0,6,4,'#efffbfd7');
  d('M-3 0Q0 -3.2 4 -1.5Q1 3 -3 0Z','#dae7cb');
  oval(a*dir*1.3,0,.78,1.9,'#15212a');
  end()
 }
 oval(0,.75,25,1,'#071524bb');ripples(t,3,34,4,'#81bbbaba');end()
}
function watcher(x,y,t,dir,alpha){
 if(alpha<.015||x< -95||x>1375)return;
 push(x,y,0,dir,1);
 c.globalAlpha*=alpha;
 haze(0,-51,46,81,'#081522ad');
 // 远岸的人影没入水雾。向前倾的脖子始终朝着路人，手臂比衣摆更长。
 push(0,0,sin(t*.52)*.04);
 d('M-8 -82Q-16 -80 -15 -62L-23 -11L-13 -17L-16 8L-1 -8L13 7L10 -18L17 -8L9 -42L12 -67L3 -82Z',
    grad(-84,7,'#0a121e','#101526','#15222d00'));
 d('M-11 -71Q-24 -55 -17 -15Q-17 -3 -22 2Q-17 1 -15 -5L-14 6L-10 -10L-13 -49L-7 -55M5 -75Q19 -74 16 -45Q13 -23 21 -9L20 -3L15 -11L17 0L13 -5L9 -25L8 -59',
   grad(-74,6,'#101421','#0c1622','#0c1c28a3'));
 l('M-10 -80L5 -56L10 -73M-13 -74L-16 -53M12 -60L11 -42','#839e9b60',1);
 d('M-9 -81Q-4 -92 -5 -107L4 -105L1 -96L3 -81L-3 -76Z','#0b121e');
 push(-1,-100,.28+sin(t*.7)*.15);
 d('M-9 -7Q-7 -19 4 -16Q15 -15 13 -4L9 3L11 21L7 14L7 27L2 9L-8 10L-14 31L-12 3Z','#0c111e');
 d('M0 -9Q9 -13 10 -5L7 4L3 6L.5 2L-2 1Z','#b9c9bd');
 d('M-2 -11L9 -12L10 -2L7 -6L5 1L2 -6L1 6L-4 10Z','#141829');
 oval(7.7,-2.5,1.2,.85,'#140d17');
 l('M-7 -13Q1 -19 8 -13M-11 3L-13 15','#98b7ae88',.9);
 end();end();
 haze(6+sin(t*.7)*10,-16,76,13,'#aaccc747');
 haze(-16+cos(t*.43)*20,-38,49,9,'#b7c2b72a');
 end()
}
window.Haunt=function(ctx,sc,p,live){
 if(sc.room===4||!p)return;
 c=ctx;c.save();c.lineCap=c.lineJoin='round';
 const cam=sc.cam||0,px=p.x-cam,z=sc.zone,r=sc.room,t=sc.elapsed??live,seed=z*13+r*23+(sc.branch||0)*17;
 let m=cache.get(sc);
 if(!m){
  m={last:live,shadows:Array(20).fill(.01)};
  cache.set(sc,m)
 }
 const dt=min(.12,max(0,live-m.last));m.last=live;
 if(r===3||r===5||r===9)c.globalAlpha*=.58;
 const shore=cam*.67;
 // 只在视线之外慢慢现身。回头时会短暂留下一道残影。
 for(let k=Math.max(0,Math.floor(shore/771)-2);k<Math.floor(shore/771)+4;k++){
  const x=221+((seed*27+81*k)%154)-shore+771*k;
  const dx=px-x,behind=p.dir*dx>58;
  let intensity=behind?smooth((abs(dx)-58)/121)*(.61+.18*sin(live*.62+2*k)):0;
  if(abs(dx)>770)intensity=0;
  const a=m.shadows[k]??(m.shadows[k]=.01);
  m.shadows[k]+=(intensity-a)*(1-exp(-dt*(intensity>a?1.68:3.4)));
  watcher(x,454+sin(14*k+seed)*9,live+k*.84,dx>0?1:-1,m.shadows[k])
 }
 if(![2,6,8,9].includes(z)){
  // 近岸中层比远处的景物移动得快，倒影不紧跟屏幕。
  const x=535+(seed*43)%380-cam*.52, clock=t+seed*.37;
  const seg=Math.floor(cam*.52/1260);for(let j=seg-1;j<seg+2;j++){
   let xx=x+j*1260; if(j<0||xx < -210||xx>1490||j>1&&(seed+j)%3===1)continue;
   const q=(clock+19+j*4)%19;
   const strength=(.8-.71*wave(q,6.2,16.9,2.2))*(.85+.15*sin(clock+j))*(.36+.64*smooth((abs(px-xx)-13)/90));
   waterBride(xx,458+sin(clock*.81)*1.7,clock+j*.92,strength);
  }
  const drift=(t*17+(seed*12)%500)%1600;
  const start=Math.floor(cam*.59/1600);for(let i=start-1;i<start+2;i++)boat(1152+i*1600-cam*.59-drift,503+sin(seed+i)*12,live);
 }
 const clock=(t+seed*.64)%16,q=wave(clock,1.4,6.5,.85)+wave(clock,11.1,13.4,.62);
 const xx=801+seed%9*22-cam*.51+(clock>8?401:0);
 if(q>.01)for(let j=Math.floor(cam*.51/1280)-1;j<Math.floor(cam*.51/1280)+2;j++){
  const x=xx+1280*j;
  eyes(x,496+8*sin(j+seed),live,.86*q,px>x?1:-1);
 }
 end()
};
})();
