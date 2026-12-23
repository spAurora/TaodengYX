// 桃灯夜行 · 符师。墨迹、飞纸与召灵只活在一次出招里。坐标均为场景坐标。
;(()=>{
'use strict';
const {PI,sin,cos,atan2,abs,min,max,hypot}=Math,T=PI*2;
const sat=x=>min(1,max(0,x)),mix=(a,b,t)=>a+(b-a)*sat(t),smooth=t=>.5-.5*cos(PI*sat(t));
const ivory='#fffbd7',ink='#201336',aqua='#a6ffff',rose='#ff809c',amber='#ffca65';
const cy=m=>m.y-(m.boss?66:36);
function segment(x,y,x0,y0,x1,y1){
 const dx=x1-x0,dy=y1-y0,q=sat(((x-x0)*dx+(y-y0)*dy)/(dx*dx+dy*dy||1));
 return hypot(x-x0-q*dx,y-y0-q*dy)
}
function front(e,m,h=158){
 const d=(m.x-e.x)*e.dir;
 return m.hp>0&&d>=-26&&d<=e.range+22&&abs(m.y-e.y)<=h
}
function off(e){return e.x+e.dir*e.range}
function curve(c,d,fill,line,w=1){
 const p=new Path2D(d);
 if(fill){c.fillStyle=fill;c.fill(p)}
 if(line){c.lineWidth=w;c.strokeStyle=line;c.stroke(p)}
}
function ellipse(c,x,y,w,h,fill,line,b=1,a=0){
 c.beginPath();c.ellipse(x,y,max(.01,w),max(.01,h),a,0,T);
 if(fill){c.fillStyle=fill;c.fill()}
 if(line){c.lineWidth=b;c.strokeStyle=line;c.stroke()}
}
function at(c,x,y,a,s,h,fn){
 c.save();c.translate(x,y);c.rotate(a);c.scale(s,h);fn();c.restore()
}
function glow(c,x,y,r,color){
 const g=c.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,color+'b0');g.addColorStop(.48,color+'61');g.addColorStop(1,color+'00');
 c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
}
function star(c,x,y,s,col,angle=0){
 at(c,x,y,angle,s,s,()=>curve(c,'M0 -1L.14 -.18 1 0 .14 .14 0 1 -.14 .14 -1 0 -.14 -.18Z',col))
}
function trace(c,x,y,X,Y,col,w=2){
 c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=col;c.lineWidth=w;c.stroke()
}
function seal(c,x,y,r,color,t){
 ellipse(c,x,y,r,r*.25,color+'18',color,2);
 ellipse(c,x,y,r*.87,r*.215,null,color,1);
 for(let i=0;i<12;i++){
  const a=i*T/12+t;
  star(c,x+cos(a)*r*.94,y+sin(a)*r*.235,5+(i%3===0?5:0),ivory,a)
 }
}
function petals(c,x,y,r,t,col,back=false){
 for(let i=0;i<9;i++){
  const a=t+i*T/9,b=sin(a);if((b<0)!==back)continue;
  at(c,x+r*cos(a),y+r*.39*b-10*sin(t*2+i),a,1,1,()=>{
   curve(c,'M-12 0Q-2 -11 13 -3L9 0 13 3Q-3 10 -12 0',col,ivory,1);
   trace(c,-11,0,6,0,'#d44368')
  })
 }
}
function bind(id,title,desc,dur,init,step,draw){
 Moves24.register(1,id,{title,desc,dur,
  init(e,u){e.r24={t:0};init(e,u,e.r24)},
  step(e,u,dt){const v=e.r24;step(e,u,v,u.time,v.t);v.t=u.time},
  draw(c,e,band){
   const v=e.r24;if(!v)return;
   c.save();c.lineJoin=c.lineCap='round';c.globalAlpha*=sat((dur-v.t)/.17);
   draw(c,e,v,v.t,band);c.restore()
  }
 })
}
// 狐火咒。追逐途中允许改换目标。两道狐火分别结算原转职的完整单发倍率。
bind(1,'逐影狐','火狐优先扑咬刻痕目标',1.23,(e,u,v)=>{
 v.foxes=Array.from({length:e.count},(_,i)=>({i,x:e.x,y:e.y-58,trail:[],start:.25+.11*i}))
},(e,u,v,t)=>{
 for(const b of v.foxes){
  if(b.done)continue;
  if(!b.m||!front(e,b.m,210)||!u.mobs.includes(b.m)){
   let score=Infinity;b.m=null;
   for(const m of u.mobs)if(front(e,m,210)){
    const d=hypot(m.x-b.x,cy(m)-b.y)-(!u.preview&&m.brand23>s.play?800:0);
    if(d<score){score=d;b.m=m}
   }
  }
  const d=b.m?abs(b.m.x-e.x):e.range;
  // Keep the flight clock monotonic if a moving victim changes altitude or runs away.
  if(!b.travel&&t>=b.start)b.travel=.18+.4*min(1,d/e.range);
  const z=b.travel?sat((t-b.start)/b.travel):0;
  b.x=mix(e.x+28*e.dir,b.m?.x??off(e),z);
  b.y=mix(e.y-58-44*b.i,b.m?cy(b.m):e.y-34,z)-sin(z*PI)*(53+b.i*42);
  b.trail.push([b.x,b.y,t]);while(t-b.trail[0][2]>.16)b.trail.shift();
  if(z>=1){b.done=t;if(b.m?.hp>0)u.hit(b.m,1)}
 }
},(c,e,v,t,band)=>{
 for(const b of v.foxes){
  if(band&&b.m&&!b.done)ellipse(c,b.m.x,cy(b.m),30,30,null,amber);
  if(b.done){
   const z=sat((t-b.done)/.28);if(z>=1)continue;
   c.save();c.globalAlpha*=1-z;glow(c,b.x,b.y,82,'#ff6322');
   for(let i=0;i<8;i++)star(c,b.x+cos(i*2.36)*z*69,b.y+sin(i*2.36)*z*66,20*(1-z),amber,i);c.restore();continue
  }
  const p=b.trail;
  for(let i=1;i<p.length;i++){
   const [x,y]=p[i-1],[X,Y]=p[i];trace(c,x,y,X,Y,'#ff580c75',i*28/p.length);
   if(i%4===0)star(c,x,y+10*sin(i),5,amber,i+t)
  }
  at(c,b.x,b.y,0,e.dir,1,()=>{
   glow(c,0,0,76,'#ff5810');
   for(let i=-1;i<=1;i++)at(c,-5,0,.42*i+.17*sin(19*t+i),1,1,()=>{
    curve(c,'M1 8C-31 2 -38 27 -85 -11C-54 6 -43 -24 -5 -10Z','#f13d16',amber,2);
    curve(c,'M-7 6Q-26 1 -53 7Q-34 -2 -8 -6Z',ivory)
   });
   curve(c,'M-16 -6L-23 -34 -2 -20 12 -21 23 -31 19 -7 25 2 10 16 1 20 -16 12 -23 4Z',ivory,'#7b202a',2);
   curve(c,'M-14 -9L-18 -24 -6 -16M12 -15L19 -25 16 -10M-12 -4L-2 1 2 8 -8 4M19 -4L10 1 8 8 16 4M4 -18L8 -12 4 -4 0 -12Z','#da251a');
   ellipse(c,5,12,3,2,ink);trace(c,4,14,5,17,'#9c3640');
   for(const side of [-1,1]){
    trace(c,side*12,7,side*25,6,'#b1302d',1.4);
    trace(c,side*11,10,side*22,13,'#b1302d',1.1)
   }
  })
 }
});
// 镇魂印。跟身镇压，撞入范围的目标各自只会被结算一次。
bind(2,'镇魂壁','随身震晕并挡一枚飞弹',1.21,(e,u,v)=>{
 v.hit=new Set();v.x=e.x;v.y=e.y;v.r=0
},(e,u,v,t)=>{
 v.x=u.player.x;v.y=u.player.y;
 v.r=e.range*smooth((t-.12)/.37)*sat((1.2-t)/.28);
 if(t<.25||t>1.07)return;
 for(const m of u.mobs.slice())if(m.hp>0&&!v.hit.has(m)&&hypot(m.x-v.x,(m.y-v.y)*1.22)<=v.r+24){
  v.hit.add(m);u.hit(m,1)
 }
 if(!v.block)for(const b of u.shots||[])if(b.job===5&&b.life>0&&hypot(b.x-v.x,(b.y-v.y+45)*1.22)<=v.r+(b.r||0)){
  v.block={x:b.x,y:b.y,t};b.life=0;break
 }
},(c,e,v,t,band)=>{
 const {x,y,r}=v;
 if(band)ellipse(c,x,y-44,r,r/1.22,null,'#d8b8ff');
 seal(c,x,y,r,'#dfabff',t);
 for(let i=0;i<14;i++){
  const a=i*T/14+t*3,b=(i*.63+t*1.7)%1;
  star(c,x+cos(a)*r,y+sin(a)*r*.17-b*142,7*sin(PI*b),'#ffe599',a)
 }
 ellipse(c,x,y-43,r,r*.58,'#b879ff1b',v.block?'#cab6f050':'#cca8ff94',2);
 for(let i=0;i<7;i++){
  const a=t*3+i*T/7;
  at(c,x+r*cos(a),y-66+sin(a)*r*.21,.15*cos(2*a),.78+.15*sin(a),1,()=>{
   glow(c,0,0,48,'#9845ef');
   curve(c,'M-14 -28H14V27L7 21 0 28 -6 21 -14 28Z','#502081e8','#eda7ec',1.4);
   ellipse(c,0,-21,3,3,'#b53148',ivory,1.3);
   curve(c,'M-9 -22H9V17H-9ZM-6 -16H6L0 -9 -6 -3 6 1 0 9 0 14M-6 -9H6M-7 6H6',null,amber,1.5)
  })
 }
 if(v.block)star(c,v.block.x,v.block.y,54*sat(1-(t-v.block.t)*3),ivory)
});
// 碎汀冰脊。一道冰线冻住敌人，碎冰从各个实际命中点向高处迸开。
bind(4,'冰花接枝','冻敌升冰柱，碎冰溅向高台',1.09,(e,u,v)=>{
 v.seeds=[];v.hit=new Set();v.splash=new Set()
},(e,u,v,t)=>{
 const reach=e.range*sat((t-.15)/.43);
 if(t>=.15&&t<=.62)for(const m of u.mobs.slice())if(front(e,m,114)&&!v.hit.has(m)&&(m.x-e.x)*e.dir<=reach+20){
  v.hit.add(m);const seed={x:m.x,y:m.y,t,m};if(u.hit(m,.74)!==false)v.seeds.push(seed)
 }
 for(const b of v.seeds)if(!b.done&&t>=b.t+.23){
  b.done=true;
  for(const m of u.mobs.slice())if(m.hp>0&&!v.splash.has(m)&&(m===b.m||hypot((m.x-b.x)*1.6,m.y-b.y+83)<158)){
   v.splash.add(m);u.hit(m,.26)
  }
 }
},(c,e,v,t,band)=>{
 const x=e.x+e.dir*e.range*sat((t-.15)/.43);
 trace(c,e.x,e.y,x,e.y,'#3584f5',9);trace(c,e.x,e.y,x,e.y,aqua);
 for(let i=0;i<13;i++){
  const q=(t-.15-i*.034);
  if(q>0&&q<.53)star(c,e.x+e.dir*e.range*i/13,e.y-24*sin(q*6),15*sin(q*6),ivory,i)
 }
 for(const b of v.seeds){
  const a=t-b.t,z=sat((a-.23)/.38);
  if(z===1)continue;
  if(z>0){
   for(let i=0;i<10;i++){
    const dx=sin(i*5.7)*z*91,dy=(i%4)*41+60;
    star(c,b.x+dx,b.y-dy*z-53,14*(1-z),i%2?ivory:aqua,i+z)
   }
  }
  if(band)ellipse(c,b.x,b.y-83,99,158,null,aqua);
  c.save();c.globalAlpha*=.8*(1-z);glow(c,b.x,b.y-65,89,'#178fff');
  for(let i=-2;i<=2;i++){
   const h=(1-.23*abs(i))*smooth(a/.15)*(1-z*.52);
   at(c,b.x+i*(8+36*z),b.y-70*z-abs(i)*z*13,i*.26+i*z*.55,1,h,()=>{
    curve(c,'M0 1L-18 -77 -5 -159 19 -94 14 -32Z','#54adffca',aqua,2);
    curve(c,'M0 1L-5 -159 19 -94 14 -32Z','#166adcac');
    curve(c,'M-5 -159L-18 -77 -2 -91 19 -94Z','#e2ffff');
    trace(c,-1,-90,0,0,ivory);star(c,-5,-159,13,ivory)
   })
  }
  c.restore()
 }
});
// 墨池涌夜。第一轮锁住面前人群最密的位置，第二轮向施术者回收。
bind(6,'活墨潭','择密聚怪，墨潭回卷再吸',1.43,(e,u,v)=>{
 const list=u.mobs.filter(m=>front(e,m)),w=166;
 let best=-1;v.start=e.x+e.dir*e.range*.63;
 for(const m of list){
  let n=0;for(const other of list)if(abs(m.x-other.x)<=w)n++;
  const score=n-abs(m.x-(e.x+e.dir*e.range*.63))*.0001;
  if(score>best){best=score;v.start=m.x}
 }
 v.x=v.start;v.n=0
},(e,u,v,t)=>{
 const center=t=>mix(v.start,e.x+e.dir*76,smooth((t-.4)/.55)*.65);
 v.x=center(t);
 while(v.n<2&&t>=[.29,.99][v.n]){
  e.cx=center([.29,.99][v.n++]);
  for(const m of u.mobs.slice())if(m.hp>0&&hypot(m.x-e.cx,m.y-e.y)<185){
   const struck=u.hit(m,.5);
   if(struck===false||m.hp<=0||m.boss||m.elite||m.dummy)continue;
   const home=m.home??m.x,limit=m.limit>0?m.limit:u.width;
   const left=u.preview?-Infinity:38,right=u.preview?Infinity:u.width-38;
   m.x=max(left,home-limit,min(right,home+limit,m.x+(e.cx-m.x)*.56));
   m.knock=0
  }
 }
},(c,e,v,t,band)=>{
 const x=v.x,y=e.y-8;
 if(band)ellipse(c,x,y,185,185,null,'#dfabff');
 ellipse(c,x,y,185,54,'#160d3280','#957bff',2);
 at(c,x,y,0,1,.31,()=>{
  for(let i=0;i<6;i++)at(c,0,0,i*T/6-t*5,1,1,()=>{
   curve(c,'M0 0C110 -2 90 -140 -32 -170C171 -117 120 31 0 0','#7748becf','#e3a6ff',3);
   ellipse(c,73,-116,14,5,'#201030',ivory)
  })
 });
 for(let i=0;i<18;i++){
  const f=(t*1.8+i*.32)%1,z=185*(1-f),a=i*4.5-5*t;
  ellipse(c,x+z*cos(a),y+z*.39*sin(a)-45*f,4*f+1,7*f,'#14082c','#ce93ff',1,a)
 }
 const h=117+32*abs(sin(4.45*t));
 glow(c,x,y-h,86,'#945bff');ellipse(c,x,y-h,43,43,'#160f33ba','#d3adff',1.7);
 for(let i=0;i<10;i++){
  const a=t*1.7+i*T/10;star(c,x+cos(a)*43,y-h+sin(a)*43,5+i%2*3,ivory,a)
 }
 curve(c,'M'+(x-33)+' '+(y-h)+'q33 -30 66 0q-33 30 -66 0',ivory);
 ellipse(c,x,y-h,8,14,'#bc4a84');ellipse(c,x,y-h,3,11,ink);
 ellipse(c,x-3,y-h-6,2,3,ivory);
 for(const side of [-1,1]){
  at(c,x,y-h,0,side,1,()=>{
   curve(c,'M31 -19Q40 -33 67 -37L45 -20 76 -23Q56 -12 44 -10L58 -8Q40 -3 39 4','#361069d9','#dfb2ff',1.3)
  })
 }
});
// 灯芯一线。在远端悬灯，手指与灯之间的火线可以靠走位或跳跃改变倾角。
function lantern(c,x,y,s,a){
 at(c,x,y,a,s,s,()=>{
  glow(c,0,0,65,'#ff9b16');
  curve(c,'M-9 -25Q0 -49 9 -25M-20 -21H20V-26H-20ZM-17 20H17V26H-17Z','#72203a',amber,2);
  ellipse(c,0,0,25,23,'#ec3719',amber,2);
  ellipse(c,0,0,17,23,'#ff8726',ivory,1);
  ellipse(c,0,0,9,22,'#ffda42',ivory,1);
  star(c,0,-2,13,ivory);
  curve(c,'M0 26V36L-6 53H6L0 36','#c22c14',amber);
  ellipse(c,0,32,4,4,ivory)
 })
}
bind(8,'牵灯线','牵住远灯，跳跃扫火线',1.48,(e,u,v)=>{
 v.x=e.x;v.y=e.y-42;v.hit=new Set();v.dx=off(e);v.dy=e.y-47
},(e,u,v,t)=>{
 v.x=u.player.x;v.y=u.player.y-42;
 if(t<.3||t>1.27)return;
 for(const m of u.mobs.slice())if(m.hp>0&&!v.hit.has(m)&&segment(m.x,cy(m),v.x,v.y,v.dx,v.dy)<(m.boss?74:43)){
  v.hit.add(m);u.hit(m,1)
 }
},(c,e,v,t,band)=>{
 const z=smooth(t/.3),x=mix(v.x,v.dx,z),y=mix(v.y,v.dy,z)-sin(z*PI)*108;
 const d=hypot(v.x-x,v.y-y);
 at(c,v.x,v.y,atan2(y-v.y,x-v.x),1,1,()=>{
  if(band)trace(c,0,0,d,0,'#ff98383a',86);
  for(const [col,w] of [['#f6290650',24],['#e92c13',10],[amber,6],[ivory,2]])trace(c,0,0,d,0,col,w);
  for(let i=0;i<18;i++){
   const a=(t*1.24+i/18+.012*sin(i*5+t*11))%1;
   const h=6+23*abs(sin(i*45+t*11));
   at(c,d*a,0,0,1,e.dir,()=>{
    at(c,0,0,0,.77+sin(t+i)*.23,h/32,()=>{
     curve(c,'M-12 0Q-5 -8 -14 -17L-1 -9Q2 -17 -6 -33Q12 -23 10 -3L18 -9 15 0','#ed450adb',amber);
     curve(c,'M-4 0Q0 -8 -3 -13Q7 -9 5 0',amber)
    });
    if(i%3===0)star(c,-8,-h-7,5,ivory,i+t)
   })
  }
 });
 lantern(c,x,y,1,.24*sin(7*t));glow(c,v.x,v.y,33,'#ff9731')
});
// 折纸迎风。去程穿过前方，回程按此刻的手部位置收束，两段分开记录命中。
function crane(c,x,y,a,z,s){
 at(c,x,y,a,s,1,()=>{
  curve(c,'M-5 7L-54 -23 -24 6 0 18 38 -20 52 -13 40 -30 27 -29 15 -10Z','#e9fff7','#23545b',2);
  curve(c,'M-52 -22L-9 8 -25 4M0 17L20 -4 28 -27M40 -29L37 -20 52 -13Z','#e3433c');
  at(c,-4,7,0,1,z,()=>{
   curve(c,'M-26 -55L-13 4 7 0 14 -27Z','#ffffff','#307467',2);
   curve(c,'M7 0L-17 -47 -13 4Z','#8ccebe');
   trace(c,-24,-47,10,-25,'#e7845d',2)
  });
  ellipse(c,34,-25,1.7,2,ink)
 })
}
bind(10,'还巢鹤','纸鹤穿行，折返追随双手',1.28,(e,u,v)=>{
 v.x=e.x;v.y=e.y-46;v.hit=[new Set(),new Set()];v.path=[]
},(e,u,v,t)=>{
 const back=t>.61?1:0,oldX=v.x,oldY=v.y,q=back?smooth((t-.61)/.5):smooth((t-.18)/.43);
 v.x=back?mix(off(e),u.player.x,q):mix(e.x,off(e),q);
 v.y=(back?mix(e.y,u.player.y,q):e.y)-46-(back?23:-12)*sin(PI*q);
 v.path.push([v.x,v.y,t]);while(t-v.path[0][2]>.15)v.path.shift();
 if(t<.18||t>1.11)return;
 for(const m of u.mobs.slice())if(m.hp>0&&!v.hit[back].has(m)&&segment(m.x,cy(m),oldX,oldY,v.x,v.y)<(m.boss?80:49)){
  v.hit[back].add(m);u.hit(m,back?.58:.42)
 }
},(c,e,v,t,band)=>{
 const p=v.path,d=e.dir*(t>.61?-1:1);
 if(band)trace(c,e.x,e.y-46,off(e),e.y-46,'#c4ffdf31',98);
 for(let i=1;i<p.length;i++){
  const [x,y]=p[i-1],[X,Y]=p[i];
  for(let j=-1;j<=1;j++)trace(c,x,y+20*j,X,Y+20*j,'#97fff68d',1+4*i/p.length);
  if(i%4===0)star(c,x,y+24*sin(i),7,ivory,t*i)
 }
 glow(c,v.x,v.y,69,'#4beac7');
 crane(c,v.x,v.y,cos(t*11)*.17,.36+.79*sin(t*19),d);
 for(let j of [-1,1])at(c,v.x-d*39,v.y+j*28,0,.52,.52,()=>crane(c,0,0,0,.4+.8*sin(t*19+1),d))
});
// 朱砚回春。第一击留下朱砂落款。收势只从已被点名的敌人处汲血，走远仍可追到。
bind(11,'朱砂点名','近身点名，脱身后再汲血',1.64,(e,u,v)=>{
 v.targets=[];v.stage=0;v.x=e.x;v.y=e.y-45
},(e,u,v,t)=>{
 v.x=u.player.x;v.y=u.player.y-45;
 if(!v.stage&&t>=.37){
  v.stage=1;
  for(const m of u.mobs.slice())if(m.hp>0&&hypot(m.x-e.x,(m.y-e.y)*1.2)<=e.range+24){
   if(u.hit(m,.35)!==false)v.targets.push(m)
  }
 }
 if(v.stage===1&&t>=1.14){
  v.stage=2;for(const m of v.targets)if(m.hp>0&&hypot(m.x-v.x,m.y-v.y)<=e.range*2)u.hit(m,.65)
 }
},(c,e,v,t,band)=>{
 const r=e.range*smooth(t/.38),q=smooth((t-.68)/.46);
 if(band)ellipse(c,e.x,e.y-40,e.range,e.range/1.2,null,rose);
 if(t<.78){
  c.save();c.globalAlpha*=sat((.78-t)*3);
  seal(c,e.x,e.y,r,rose,-t);petals(c,e.x,e.y-39,r,t*3,rose,true);petals(c,e.x,e.y-39,r,t*3,rose);c.restore()
 }
 for(const m of v.targets)if(m.hp>0){
  const x=mix(m.x,v.x,q),y=mix(cy(m)-46,v.y,q)-sin(PI*q)*95;
  if(t<1.14){
   c.save();c.globalAlpha*=.62;
   c.beginPath();c.moveTo(m.x,cy(m)-46);c.quadraticCurveTo((m.x+v.x)*.5,min(v.y,cy(m))-200,v.x,v.y);
   c.strokeStyle='#ff6184';c.lineWidth=2;c.stroke();c.restore();
   glow(c,x,y,42,'#ef1437');
   for(let k=0;k<5;k++){
    const a=k*T/5+4*t;
    ellipse(c,x+31*cos(a),y+31*sin(a),1.6,3.6,amber,null,1,a)
   }
   for(let i=0;i<5;i++)at(c,x,y,T*i/5+t,1,1,()=>{
    curve(c,'M0 0C-19 -14 -6 -29 0 -22C7 -28 17 -16 0 0','#d01949','#ffdcba',1.6)
   });
   star(c,x,y,8,ivory)
  }
 }
 if(t>1){
  glow(c,v.x,v.y,90*q,'#fd5374');
  petals(c,v.x,v.y,88*smooth((t-1)*2),t*3,rose);
  star(c,v.x,v.y,43*sat(1-abs(t-1.22)*3),ivory)
 }
});
// 倒海翻灯。灯笼从远端逐次落海，每次向施术者掀起一道独立的浪头。
function tide(c,x,y,d,k,t){
 at(c,x,y,0,d,1,()=>{
  const h=.78+.14*k+.07*sin(8*t+k);
  at(c,0,0,0,1,h,()=>{
   curve(c,'M-134 2Q-62 -12 -50 -74C-31 -185 82 -157 62 -85Q41 -129 12 -82Q-18 -20 68 -4Z','#1548978d','#49dff7',2);
   curve(c,'M-76 -30C-37 -47 -68 -148 19 -151C58 -155 84 -118 59 -83C65 -117 38 -121 26 -106C13 -102 1 -93 4 -73C-8 -91 6 -124 26 -126Q-23 -135 -32 -91Q-35 -53 -76 -30Z','#b6ffffdd',ivory,1.6);
   curve(c,'M-84 -10Q-30 -18 -28 -88Q-6 -58 -26 -30L26 -59Q15 -30 55 -18Q6 -26 44 -4Z','#1e9cd66b');
   for(let i=0;i<4;i++){
    const a=i*1.4+t*8+2*k;
    const dx=14*cos(a);
    curve(c,'M'+(-55+dx)+' -2q35 -12 34 -67q-7 49 -34 67','#9dffff8c');
    ellipse(c,-42+dx+22*i,-12+4*sin(a),13,3,aqua)
   }
   for(let i=0;i<9;i++){
    const a=i*3.2+t*7+k;
    ellipse(c,30+35*cos(a),-128-31*sin(a),7-i*.67,3,aqua,null,1,a)
   }
  })
 })
}
bind(20,'六叠潮','六盏灯依次倒卷，迎面截怪',2.15,(e,u,v)=>{
 v.waves=Array.from({length:6},(_,i)=>({i,start:.26+.15*i,hit:new Set(),x:off(e)}))
},(e,u,v,t)=>{
 for(const b of v.waves){
  const q=(t-b.start)/.84;if(q<0||b.done)continue;
  const x=b.x;b.x=mix(off(e),e.x,q);
  for(const m of u.mobs.slice())if(m.hp>0&&!b.hit.has(m)&&m.y>=e.y-243&&m.y<=e.y+87&&m.x>=min(x,b.x)-38&&m.x<=max(x,b.x)+38){
   b.hit.add(m);u.hit(m,1/6)
  }
  if(q>=1)b.done=true
 }
},(c,e,v,t,band)=>{
 const x=off(e),y=e.y,d=e.dir;
 if(band){c.strokeStyle=aqua;c.strokeRect(e.x,y-243,d*e.range,330)}
 trace(c,e.x,y,x,y,'#57e9ff84',7);
 for(const b of v.waves){
  const age=t-b.start;
  if(age<-.25||b.done)continue;
  if(age>=0)tide(c,b.x,y,-d,b.i,t);
  const z=smooth(1+age/.25);
  lantern(c,b.x,y-242+112*z-11*b.i+sin(age*8)*15,.65+.065*b.i,d*(.31*sin(8*t+b.i)+PI*z));
 }
 for(let i=0;i<20;i++){
  const q=(t*.63+i/20)%1;
  star(c,mix(x,e.x,q),y-10-29*sin(i*i+t*11),4+3*sin(i),aqua,t)
 }
});
})();
