// 桃灯夜行 · 檐铃引电。所有弹体、轨迹与击中状态归本次施法所有。
;(()=>{
'use strict';
const {abs,hypot,max,min,sin,cos,atan2,PI,floor}=Math,TAU=2*PI;
const clamp=x=>min(1,max(0,x)),ease=x=>1-(1-clamp(x))**3;
const emit=[.25,.49,.75],duration=1.72;
const pods=[[111,-99],[49,-158],[67,-36]];
const height=m=>m.boss?71:37;
const hue=[
 ['#7beaff','#378bff','#20248c'],
 ['#eaaaff','#9b60ff','#411c82'],
 ['#fff3a2','#f581e3','#702287']
];
function init(e,u){
 const balls=emit.map((at,i)=>({
  i,at,x:e.x+e.dir*34,y:e.y-58,vx:0,vy:0,
  phase:0,target:null,trail:[],blast:-1,radius:i===2?124:106
 }));
 e.volts24={balls,clock:0}
}
function available(e,m){
 if(!m||m.hp<=0)return false;
 const d=(m.x-e.x)*e.dir;
 return d>=-18&&d<=e.range+(m.boss?39:14)&&abs(m.y-e.y)<=225
}
function acquire(e,u,b){
 let pick=null,best=Infinity;
 for(const m of u.mobs){
  if(!available(e,m))continue;
  // Give each orb a different enemy if possible. On a lone enemy all three can connect.
  const claimed=e.volts24.balls.reduce((n,other)=>n+Number(other!==b&&other.target===m),0);
  const dx=(m.x-b.x)*e.dir,dy=m.y-height(m)-b.y;
  const score=hypot(dx,dy*1.14)+claimed*(e.range+265)+max(0,-dx-64)*.39;
  if(score<best){best=score;pick=m}
 }
 b.target=pick
}
function sound(u,name,b,e){
 if(!u.preview&&typeof enabled!=='undefined'&&enabled)window.Resonance?.volt?.(name,b.i,e.dir)
}
function burst(e,u,b,now,primary){
 b.phase=2;b.blast=now;b.target=primary;
 sound(u,'burst',b,e);
 // Snapshot the set before hits. Killing a mob can remove it and spawn new ones synchronously.
 const splash=[];
 for(const m of u.mobs){
  if(m===primary||m.hp<=0)continue;
  if(hypot(m.x-b.x,m.y-height(m)-b.y)<=b.radius)splash.push(m)
 }
 if(primary?.hp>0)u.hit(primary,1/3);
 for(const m of splash)if(m.hp>0)u.hit(m,.38/3)
}
function hover(e,b,now){
 const z=ease((now-b.i*.024)/.145),[x,y]=pods[b.i];
 const tug=clamp(1-(b.at-now)/.067);
 b.x=e.x+e.dir*(34+(x-34+3.4*cos(now*8+b.i*2.1)-tug*7)*z);
 b.y=e.y-58+(y+58+4.3*sin(now*11+b.i*1.7))*z
}
function fly(e,u,b,now,dt){
 if(!b.target||!available(e,b.target)||!u.mobs.includes(b.target))acquire(e,u,b);
 const m=b.target,age=now-b.at;
 const tx=m?m.x:e.x+e.dir*e.range;
 const ty=m?m.y-height(m):e.y-44+[0,-47,6][b.i];
 const dx=tx-b.x,dy=ty-b.y,d=hypot(dx,dy);
 const radius=m?(m.boss?37:19):3;
 const speed=772+480*clamp(age/.13);
 const arc=clamp(1-age/.18)*[.27,-.56,.42][b.i]*clamp((d-33)/105)*e.dir;
 const theta=atan2(dy,dx)+arc;
 b.vx=cos(theta)*speed;b.vy=sin(theta)*speed;
 const contact=d<=radius+dt*speed;
 const step=contact?max(0,d-radius):speed*dt;
 b.x+=step*(contact?dx/max(.01,d):cos(theta));
 b.y+=step*(contact?dy/max(.01,d):sin(theta));
 if(contact||age>=.655)burst(e,u,b,now,contact?m:null)
}
function step(e,u,dt){
 const v=e.volts24,until=min(duration,u.time??(v.clock+dt));
 // Small, bounded steps keep point-blank contact and re-targeting identical at low FPS.
 while(v.clock+1e-8<until){
  const before=v.clock,now=min(before+1/120,until);
  v.clock=now;
  for(const b of v.balls){
   if(b.phase===2)continue;
   if(!b.phase){
    hover(e,b,min(now,b.at));
    if(now+1e-8<b.at)continue;
    b.phase=1;
    sound(u,'release',b,e)
   }
   const tail=b.trail;
   if(!tail.length||now-tail[tail.length-1].time>=.009){
    tail.push({x:b.x,y:b.y,time:now});
    if(tail.length>13)tail.shift()
   }
   fly(e,u,b,now,max(0,now-max(before,b.at)))
  }
 }
}


// Draw from the simulation snapshot only. No random generator or animation clock is consumed.
const paper='#fffcf1',night='#1b103f',gold='#ffda75',cache=new Map();
const save=(c,x=0,y=0,a=0,w=1,h=w,alpha=1)=>{
 c.save();c.translate(x,y);if(a)c.rotate(a);if(w!==1||h!==1)c.scale(w,h);c.globalAlpha*=clamp(alpha)
};
function style(c,d,fill,edge,w=1.4){
 let p=cache.get(d);if(!p){p=new Path2D(d);cache.set(d,p)}
 if(fill){c.fillStyle=fill;c.fill(p)}
 if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke(p)}
}
function stroke(c,col,w){
 c.strokeStyle=col;c.lineWidth=w;c.stroke()
}
function ring(c,r,start,end,col,w=1.5){
 c.beginPath();c.arc(0,0,r,start,end);stroke(c,col,w)
}
function disc(c,x,y,r,col){
 c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=col;c.fill()
}
function glow(c,r,col,center){
 const g=c.createRadialGradient(0,0,0,0,0,r);
 g.addColorStop(0,center||col);g.addColorStop(.44,col+'8b');g.addColorStop(1,col+'00');
 c.fillStyle=g;c.fillRect(-r,-r,r*2,r*2)
}
function spark(c,x,y,r,a,col,w=1){
 save(c,x,y,a,r*w,r);
 style(c,'M0 -1L.14 -.17L1 0L.16 .13L0 1L-.15 .12L-1 0L-.14 -.15Z',col);
 c.restore()
}
function arc(c,x,y,X,Y,i,time,width,seed,branch=false){
 const dx=X-x,dy=Y-y,d=hypot(dx,dy);if(d<3)return;
 const [light,body,deep]=hue[i];
 const n=min(15,3+floor(d/14)),scale=min(14,d*.21);
 const phase=floor(22*time)+seed*11;
 save(c,x,y,atan2(dy,dx));
 c.beginPath();c.moveTo(0,0);
 for(let j=1;j<n;j++){
  const u=j/n;
  const a=d*(u+.56*cos(phase+32*j)/n);
  const b=scale*(.62*sin(phase+j*17.29)+.53*cos(j*9.26+phase*5))*sin(u*PI);
  c.lineTo(a,b);
  if(branch&&j%4===2){
   const sign=b>=0?1:-1;
   c.lineTo(a+4,b+sign*9);c.lineTo(a+12,b+sign*11);c.lineTo(a+26,b+sign*26);c.moveTo(a,b)
  }
 }
 c.lineTo(d,0);
 stroke(c,deep+'bc',width*4.8);stroke(c,body,width*3.15);
 stroke(c,light,width*1.84);stroke(c,paper,width*.8);
 c.restore()
}
function chime(c,time,progress){
 save(c,0,0,sin(time*19)*.15+.15*cos(time*7),.86,.86,progress);
 glow(c,41,'#7443e8','#fdadff');
 style(c,'M-5 -16V-23A5 5 0 0 1 5 -23V-15',null,night,5);
 style(c,'M-5 -16V-23A5 5 0 0 1 5 -23V-15',null,gold,2.4);
 const g=c.createLinearGradient(-16,-6,16,3);
 for(const [v,k] of [[0,'#6c284e'],[.24,'#f29b45'],[.42,'#fffab7'],[.6,'#f9af40'],[1,'#781f48']])g.addColorStop(v,k);
 style(c,'M-18 11Q-12 6 -13 -5C-13 -25 13 -25 13 -5Q13 6 18 11Z',g,night,2);
 style(c,'M-12 -3H12L14 5H-14Z','#532477',gold);
 style(c,'M-6 -2L-9 2H-4M6 -2L9 2H4',null,paper,1);
 style(c,'M0 -6L5 1L0 7L-5 1Z','#e9487d',paper);
 style(c,'M-18 11Q0 6 18 11Q0 18 -18 11Z',night,gold,2);
 save(c,0,12,-.47*sin(time*16));
 style(c,'M-3 3L-6 21L-2 18L0 23L2 17L6 21L3 2Z','#dd2246',night,1.7);
 style(c,'M0 4L-2 15M3 7L4 14',null,gold,1.3);
 disc(c,0,2,4,gold);c.restore();
 spark(c,-5,-11,5,.56,paper);
 c.restore()
}
function array(c,e,v){
 const a=v.clock;
 if(a>.88)return;
 const f=min(1,a/.12,(.88-a)/.21),z=ease(a/.18);
 const x=e.x+e.dir*68,y=e.y-99;
 save(c,x,y,0,z*e.dir,z,f);
 save(c,0,0,0,.78,1.12);
 for(let j=0;j<6;j++){
  const s=j*PI/3+a*2;
  ring(c,55,s,s+.82,'#31136994',4);
  ring(c,55,s,s+.82,'#dbd0ff',1.28);
  ring(c,60,s+.25,s+.98,'#f7b9fa',1.12);
  save(c,57*cos(s+.92),57*sin(s+.92),s+.92);
  style(c,'M-7 0L0 -4L6 0L0 4Z','#6d2d80',gold);c.restore()
 }
 c.restore();
 for(const b of v.balls)if(!b.phase){
  arc(c,0,0,(b.x-x)*e.dir,b.y-y,b.i,a,1.13,b.i+4)
 }
 chime(c,a,f);
 c.restore()
}
function orb(c,b,a){
 const [light,body,deep]=hue[b.i];
 const angle=a*(b.i===1?-4.9:4.9)+b.i*TAU/3;
 const ready=b.phase===0,flash=1-clamp(abs(a-b.at)/.092),bloom=ease((a-.024*b.i)/.134);
 if(bloom<=.001)return;
 const size=(.93+b.i*.069)*(ready?1:.87)*bloom*(1+.086*sin(a*18)+.17*flash);
 save(c,b.x,b.y,0,size,size);
 glow(c,49+flash*9,body,light);
 const g=c.createRadialGradient(-2,-1,1,0,0,19);
 g.addColorStop(0,paper);g.addColorStop(.19,light);g.addColorStop(.37,body);g.addColorStop(.78,deep);g.addColorStop(1,body);
 disc(c,0,0,19,g);
 ring(c,19,0,TAU,deep,3.1);
 ring(c,18.4,0,TAU,light,1.3);
 ring(c,16,3.45,4.99,paper,1.8);
 ring(c,15,-.12,1.7,body,2.6);
 save(c,0,0,-angle*.94);
 for(let j=0;j<3;j++){
  c.rotate(TAU/3);
  style(c,'M-11 -8Q3 -22 13 -7L7 -10L10 -4Q3 -15 -11 -8Z',light);
  style(c,'M-4 -4Q-14 -4 -7 -10Q-10 -6 -1 -8L-5 -6L1 -3Z',paper)
 }
 c.restore();
 // Conductors peel away from the core independently. Their roots stay fixed on the moving nucleus.
 for(let j=0;j<4;j++){
  const th=angle+j*PI*.5+.35*sin(a*11+j*4);
  const r=17+4*sin(a*13+j);
  arc(c,0,0,r*cos(th),r*sin(th),b.i,a,.97,j+3)
 }
 spark(c,0,0,10+2.4*sin(a*19),angle,paper);
 spark(c,0,0,7,angle+.82,paper);
 disc(c,0,0,4,paper);
 for(let j=0;j<3;j++){
  const th=angle+TAU*j/3;
  save(c,0,0,th);
  style(c,'M24 0Q20 -23 -8 -24Q11 -30 23 -17L17 -20L22 -12L20 -13Z',body,light,1.2);
  style(c,'M24 0Q22 -17 8 -21L18 -16L16 -22L24 -12L21 -14Z',paper);
  spark(c,24,0,4,.41,paper);
  c.restore()
 }
 spark(c,-11,-12,6+1.5*sin(angle*2),.19,paper);
 spark(c,17,11,4,.42,light);
 for(let j=0;j<5;j++){
  const p=(a*1.28+j*.618)%1;
  const s=angle*.54+j*2.38,r=24+13*p;
  spark(c,r*cos(s),r*sin(s),sin(PI*p)*4.8,s,j%2?light:paper)
 }
 c.restore()
}
function tail(c,b,a){
 const points=b.trail,n=points.length;
 if(n<2)return;
 const [light,body]=hue[b.i];
 const fade=b.phase===2?clamp(1-(a-b.blast)/.106):1;
 if(fade<=0)return;
 save(c,0,0,0,1,1,fade);
 for(let i=1;i<=n;i++){
  const p=points[i-1],q=points[i]||b;
  const f=i/n,r=f*(1.4+.4*cos(a*18+i));
  c.beginPath();c.moveTo(p.x,p.y);c.lineTo(q.x,q.y);
  stroke(c,body+'56',f*29);stroke(c,body+'cb',f*13);stroke(c,light,f*6);stroke(c,paper,f*2.3);
  if(i%3===0)spark(c,p.x,p.y+sin(i*5+a*16)*17,3+r,i,light)
 }
 const offset=14*sin(a*28);
 const p=points[0],m=points[n>>1];
 arc(c,p.x,p.y,m.x,m.y+offset,b.i,a,1.08,6);
 arc(c,m.x,m.y+offset,b.x,b.y,b.i,a,1.58,3,true);
 c.restore()
}
function explosion(c,b,a){
 const q=(a-b.blast)/.296;
 if(q<0||q>=1)return;
 const [light,body,deep]=hue[b.i],r=b.radius;
 const wave=ease(q*1.32),fade=(1-q)**1.4;
 save(c,b.x,b.y,0,1,1,fade);
 glow(c,r*(.53+.46*wave),body,paper);
 if(q<.45){
  save(c,0,0,.17*sin(a*8),1,1,1-q/.45);
  arc(c,-24,-145,0,0,b.i,a,2.4,b.i,true);
  arc(c,-25,-98,-52,-33,b.i,a,1.12,5);
  c.restore()
 }
 save(c,0,0,-.18,.99,.73);
 const edge=r*(.21+.79*wave);
 for(let i=0;i<3;i++){
  const s=TAU*i/3+q;
  ring(c,edge,s,s+1.85,deep,6*fade);
  ring(c,edge,s,s+1.85,light,4.3*fade);
  ring(c,edge,s,s+1.7,paper,2.6*fade);
  ring(c,edge*.86,s+.12,s+1.36,light,1.5);
 }
 c.restore();
 for(let i=0;i<12;i++){
  const s=i*TAU/12+.14*cos(i*7)+b.i;
  const reach=r*(.57+.46*(.5+.5*cos(i*2.9)))*(.37+.63*wave);
  const x=reach*cos(s),y=reach*sin(s)*.78;
  if(i%3===0)arc(c,x*.23,y*.23,x,y,b.i,a,1.6*fade+.56,i,true);
  save(c,x,y,s,1+fade*.25,.72+.38*cos(i*7));
  style(c,'M-29 0L-10 -5L-11 -2L9 0L-8 5L-5 2Z',light,deep,1.4);
  style(c,'M-26 0L-8 -2L6 0Z',paper);c.restore();
  spark(c,x*1.18,y*1.18+q*q*19,5+(i%4)*1.8,s+.46,i%2?gold:paper)
 }
 save(c,0,0,.32*q,.22+fade,.22+fade,fade);
 spark(c,0,0,56,.23,light,1.3);spark(c,0,0,44,-.24,paper,1.6);
 spark(c,0,0,37,1.05,paper,.9);
 c.restore();c.restore()
}
function draw(c,e,band){
 const v=e.volts24;if(!v)return;
 c.save();c.lineCap=c.lineJoin='round';
 array(c,e,v);
 const a=v.clock;
 for(const b of v.balls){
  if(b.phase)tail(c,b,a);
  if(b.phase===2)explosion(c,b,a);
  if(band&&b.phase===1&&b.target){
   save(c,b.target.x,b.target.y-height(b.target),0,1,1,.73);
   for(let j=0;j<4;j++){
    const start=a*4+j*PI/2;
    ring(c,30,start,start+.87,hue[b.i][0],2)
   }
   c.restore()
  }
 }
 for(const b of v.balls)if(b.phase<2)orb(c,b,a);
 c.restore()
}
Moves24.register(1,5,{
 title:'追雷珠',desc:'三珠依次追敌，炸伤周围群妖',dur:duration,
 init,step,draw
})
})();
