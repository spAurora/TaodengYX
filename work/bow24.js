// 桃灯夜行 · 弓手。每招有自己的出手状态，预览只使用传入的场地和靶妖。
;(()=>{
'use strict';
const {sin,cos,PI,abs,hypot,atan2,min,max}=Math,tau=PI*2;
const ink='#17253d',white='#fffbd9',mint='#78ffd0',gold='#ffdb75',red='#ff7842',blue='#91dbff',violet='#dc95ff';
const unit=t=>max(0,min(1,t)),mix=(a,b,t)=>a+(b-a)*t;
const chest=m=>m.y-(m.boss?64:36);
const ahead=(e,m,dy=165)=>m.hp>0&&(m.x-e.x)*e.dir>=-24&&(m.x-e.x)*e.dir<=e.range+16&&abs(m.y-e.y)<=dy;
// No renderer state or real battle object is retained across casts.
function move(id,title,desc,dur,setup,step,draw){
 Moves24.register(2,id,{title,desc,dur,init(e,u){
   e.bow={age:0,next:0};setup(e,u,e.bow)
 },step(e,u,dt){const a=e.bow;a.age=u.time;step(e,u,a,u.time,dt)},
 draw(c,e,band){
   const a=e.bow;if(!a)return;
   c.save();c.lineJoin=c.lineCap='round';c.globalAlpha*=unit((dur-a.age)/.16);
   draw(c,e,a,a.age,band);c.restore()
 }})
}
function path(c,d,f,s,w=1.4){
 const q=new Path2D(d);if(f){c.fillStyle=f;c.fill(q)}
 if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke(q)}
}
function line(c,x,y,X,Y,col,w=1){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()}
function oval(c,x,y,r,b,col,w=0){
 c.beginPath();c.ellipse(x,y,max(.01,r),max(.01,b),0,0,tau);
 if(w){c.lineWidth=w;c.strokeStyle=col;c.stroke()}else{c.fillStyle=col;c.fill()}
}
function halo(c,x,y,r,col){
 const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,white);g.addColorStop(.24,col+'be');g.addColorStop(1,col+'00');
 c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
}
function leaf(c,x,y,d,col,s=1){
 c.save();c.translate(x,y);c.rotate(d);c.scale(s,s);
 path(c,'M-12 1Q-8 -8 8 -4L15 0Q2 1 -4 5Q-12 7 -12 1Z',col,ink,1.2);
 path(c,'M-13 2Q-1 -2 11 -1M-4 0L2 2',null,white,1);c.restore()
}
function arrow(c,x,y,d,col,s=1){
 c.save();c.translate(x,y);c.rotate(d);c.scale(s,s);
 path(c,'M-52 0L-60 -7L-44 -7L-35 -2L-6 -2L-10 -8L13 0L-10 8L-6 2L-35 2L-44 7L-60 7Z',col,ink,1.8);
 line(c,-52,0,7,0,white,2);line(c,-6,-4,2,-1,white,1.4);halo(c,6,0,11,col);c.restore()
}
function flash(c,x,y,t,col,r=52){
 if(t<0||t>.32)return;
 const k=t/.32;c.save();c.globalAlpha*=1-k;
 halo(c,x,y,r*.72,col);oval(c,x,y,6+k*r,5+k*r*.68,col,3-2*k);
 for(let j=0;j<9;j++){
  const d=tau*j/9+.27,R=(.32+.83*k)*r*(j%2?.85:1);
  line(c,x+R*.48*cos(d),y+R*.48*sin(d),x+R*cos(d),y+R*sin(d),j%2?white:col,2.2)
 }
 c.restore()
}
function bandBox(c,e,half,col){
 c.save();c.setLineDash([8,6]);c.strokeStyle=col+'88';c.lineWidth=1.3;
 c.strokeRect(e.x,e.y-half,e.dir*e.range,2*half);c.restore()
}
// 4 · Three leaves open one by one. Choose targets at impact, so a fallen target never swallows the remaining arrows.
move(4,'一梢三叶','一矢分枝，逐叶转追活敌',.94,
 (e,u,a)=>{a.x=e.x+e.dir*54;a.y=e.y-50;a.leaves=[];a.seen=new Set()},
 (e,u,a,t)=>{
   while(a.next<3&&t>=.21+.18*a.next){
    const k=a.next++,from={x:a.x,y:a.y};
    let pick=null,best=Infinity;
    for(const m of u.mobs)if(ahead(e,m,144)){
     const score=hypot(m.x-a.x,chest(m)-a.y)+(a.seen.has(m)?700:0);
     if(score<best){best=score;pick=m}
    }
    const x=pick?.x??e.x+e.range*e.dir,y=pick?chest(pick):e.y-44+(k-1)*70;
    a.leaves.push({from,x,y,at:t,k});a.x=x;a.y=y;
    if(pick){const repeat=a.seen.has(pick);a.seen.add(pick);u.hit(pick,repeat?.16:.68)}
   }
 },(c,e,a,t,b)=>{
   if(b)bandBox(c,e,144,mint);
   if(!a.leaves.length)arrow(c,mix(e.x,a.x,unit(t/.21)),a.y,e.dir<0?PI:0,mint,.8);
   for(const q of a.leaves){
    const d=t-q.at,X=q.from.x,Y=q.from.y;
    const bx=(X+q.x)/2+e.dir*22,by=min(Y,q.y)-62-q.k*11;
    const curve='M'+X+' '+Y+'Q'+bx+' '+by+' '+q.x+' '+q.y;
    c.save();c.globalAlpha*=unit(1-d/.61);path(c,curve,null,'#216552',6);path(c,curve,null,mint,2);
    for(let j=0;j<4;j++){
     const r=(j+.42)/4;
     leaf(c,mix(mix(X,bx,r),mix(bx,q.x,r),r),mix(mix(Y,by,r),mix(by,q.y,r),r),e.dir*(1.2-j*.56),j%2?mint:'#e5fc65',.67)
    }
    c.restore();flash(c,q.x,q.y,d,mint,33)
   }
 });
// 6 · Three independent pressure pads. Late arrivals can spring the unspent snares.
move(6,'三伏绊索','三道藤索，踩中才合拢',2.14,
 (e,u,a)=>{a.pads=Array.from({length:3},(_,i)=>({x:e.x+e.dir*e.range*(i+.5)/3,arm:.12+i*.12,at:null}));a.bound=new Set()},
 (e,u,a,t)=>{
   for(const q of a.pads){
    if(q.at!=null||t<q.arm||t>1.94)continue;
    const prey=u.mobs.filter(m=>m.hp>0&&!a.bound.has(m)&&abs(m.x-q.x)<=e.range/6+8&&abs(m.y-e.y)<92);
    if(!prey.length)continue;
    q.at=t;
    for(const m of prey){a.bound.add(m);u.hit(m,1)}
   }
 },(c,e,a,t,b)=>{
   for(const q of a.pads){
    if(t<q.arm)continue;
    const x=q.x,y=e.y,R=e.range/6,k=q.at==null?-1:t-q.at;
    c.save();c.translate(x,y);c.globalAlpha*=k<0?1:unit((.72-k)/.3);
    if(b||k<0)oval(c,0,-3,R,12,'#85ff9973',2);
    for(const d of [-1,1]){
     c.save();c.scale(d,1);
     const lift=k<0?8+sin(t*7)*3:78*unit(k/.16)+12;
     const vine='M'+R+' 0Q'+(R*.6)+' 9 28 -12Q-50 '+(-lift*.6)+' 11 '+(-lift);
     path(c,vine,null,ink,7);path(c,vine,null,'#69d462',4);path(c,vine,null,'#eeff9d',1);
     leaf(c,R*.7,-3,-.92,mint,.7);leaf(c,10,-lift,-1.1,'#d8fa55',.9);
     if(k>=0)leaf(c,-9,-lift*.67,.6,mint,.73);
     c.restore()
    }
    if(k>=0)flash(c,0,-30,k,mint,68);
    c.restore()
   }
 });
// 8 · A pair of geese orbit the archer, guarding a moving circle against ordinary missiles.
move(8,'雁翼回护','随身双扫，拦下三枚敌弹',1.16,
 (e,u,a)=>{a.x=e.x;a.y=e.y-42;a.block=[]},
 (e,u,a,t)=>{
   a.x=u.player.x;a.y=u.player.y-51;
   if(t>.09&&t<.96)for(const v of u.shots||[]){
    if(a.block.length===3)break;
    if(v.job===5&&v.life>0&&hypot(v.x-a.x,v.y-a.y)<e.range*.79){
     v.life=0;a.block.push({x:v.x,y:v.y,at:t})
    }
   }
   while(a.next<2&&t>=[.16,.68][a.next]){
    a.next++;
    for(const m of u.mobs)if(m.hp>0&&hypot(m.x-a.x,chest(m)-a.y)<e.range+15)u.hit(m,.5)
   }
 },(c,e,a,t,b)=>{
   if(b)oval(c,a.x,a.y,e.range,e.range,blue+'66',1.5);
   for(let k=0;k<3-a.block.length;k++)oval(c,a.x+(k-1)*14,a.y-76,4,4,gold);
   const R=e.range*.79;
   oval(c,a.x,a.y,R,R*.32,blue+'7a',2.5);
   for(const sign of [-1,1]){
    const rot=t*6.4*e.dir+(sign===1?0:PI),x=a.x+R*cos(rot),y=a.y+R*.32*sin(rot);
    c.save();c.translate(x,y);c.scale(sin(rot)*e.dir>0?-1:1,1);
    path(c,'M24 -9Q16 -7 12 1Q7 14 -26 3L-16 0L-29 -6Q-4 4 12 -9Q23 -20 24 -9Z',white,ink);
    c.save();c.rotate(.52*sin(t*19));
    path(c,'M8 0Q-4 -24 -40 -32L-27 -20L-40 -23L-21 -10L-31 -11Q-22 1 5 5Z','#dbffff',ink);
    path(c,'M0 0Q-8 -12 -27 -20M-9 0L-21 -10',null,'#48bbdd',2);
    c.restore();oval(c,19,-10,1.5,1.5,ink);path(c,'M23 -12L33 -9L23 -8Z',gold,ink);c.restore();
    for(let j=1;j<=5;j++){
     const r=rot-e.dir*j*.17;leaf(c,a.x+R*cos(r),a.y+R*.32*sin(r),r+PI/2,white,1-j*.12)
    }
   }
   for(const q of a.block)flash(c,q.x,q.y,t-q.at,gold,41)
 });
// 9 · Pin targets as the burning arrow passes. A dead courier leaves the fuse at its last position.
move(9,'枫钉引火','钉箭随敌，延时爆开伤邻敌',1.65,
 (e,u,a)=>{a.pins=[];a.tag=new Set();a.blast=new Set();a.x=e.x},
 (e,u,a,t)=>{
   const prev=a.x;a.x=e.x+e.dir*e.range*unit((t-.06)/.48);
   if(t>=.06&&t<=.61)for(const m of u.mobs){
    if(m.hp<=0||a.tag.has(m)||abs(m.y-e.y)>83||m.x<min(prev,a.x)-19||m.x>max(prev,a.x)+19)continue;
    a.pins.push({m,x:m.x,y:chest(m),at:t});a.tag.add(m);u.hit(m,.28)
   }
   for(const q of a.pins){
    if(q.boom)continue;
    if(q.m.hp>0){q.x=q.m.x;q.y=chest(q.m)}
    if(t-q.at<.61)continue;
    q.boom=t;
    for(const m of u.mobs)if(m.hp>0&&!a.blast.has(m)&&hypot(m.x-q.x,chest(m)-q.y)<=118){
     a.blast.add(m);u.hit(m,.72)
    }
   }
 },(c,e,a,t,b)=>{
   if(t<.59)arrow(c,a.x,e.y-46,e.dir<0?PI:0,red);
   for(const q of a.pins){
    const k=t-q.at;
    if(q.boom){flash(c,q.x,q.y,t-q.boom,red,119);continue}
    c.save();c.translate(q.x,q.y);
    if(b)oval(c,0,0,118,118,red+'66',1.5);
    halo(c,0,0,22+k*30,red);
    c.rotate(k*4);path(c,'M0 -27L5 -13L11 -18L9 -8L24 -13L16 -2L22 1L4 7L1 21L-1 21L-3 7L-22 2L-14 -2L-22 -13L-9 -8L-11 -18L-5 -13Z','#de361b',gold,2);
    path(c,'M0 9V-18M-14 -6L0 4L15 -6',null,white,1.5);
    c.strokeStyle=white;c.lineWidth=3;c.beginPath();c.arc(0,0,29,0,tau*unit(k/.61));c.stroke();c.restore()
   }
 });
// 11 · The thunder sparrow checks the field on each landing. Ice is a lightning rod.
move(11,'霜枝雷雀','先追冻敌，四跳逐次改靶',1.13,
 (e,u,a)=>{a.x=e.x;a.y=e.y-50;a.last=null;a.edges=[];a.seen=new Set()},
 (e,u,a,t)=>{
   while(a.next<4&&t>=.15+a.next*.21){
    let pick=null,best=Infinity;
    for(const m of u.mobs){
     if(!ahead(e,m,312))continue;
     const dist=hypot(m.x-a.x,chest(m)-a.y);
     if(a.next>0&&dist>e.range*.82)continue;
     const score=dist-(m.chill>0?3100:0)+(a.seen.has(m)?1200:0)+(a.last===m?850:0);
     if(score<best){best=score;pick=m}
    }
    const x=pick?.x??e.x+e.dir*e.range*(a.next+1)/4,y=pick?chest(pick):e.y-60;
    // A repeated strike drops from a new branch over the same target.
    const repeat=a.last===pick&&pick;
    const X=repeat?x+(a.next%2?64:-64):a.x,Y=repeat?y-141:a.y;
    a.edges.push({X,Y,x,y,at:t,k:a.next,ice:pick?.chill>0});
    a.next++;a.last=pick;a.x=x;a.y=y;
    if(pick){const revisit=a.seen.has(pick);a.seen.add(pick);u.hit(pick,revisit?.16:.52)}
   }
 },(c,e,a,t,b)=>{
   if(b)bandBox(c,e,301,blue);
   for(const q of a.edges){
    const d=t-q.at,col=q.ice?'#a1fff4':'#c99bff';
    if(d>.43)continue;
    c.save();c.globalAlpha*=unit(1-d/.45);
    let bolt='M'+q.X+' '+q.Y;
    for(let j=1;j<11;j++){
     const x=mix(q.X,q.x,j/11)+9*sin(j*3.9+q.k),y=mix(q.Y,q.y,j/11)+14*cos(j*2.3+q.k);
     bolt+='L'+x+' '+y;
     if(j===4||j===9)path(c,'M'+x+' '+y+'l8 -18 -3 -5 23 -13',null,col,2)
    }
    bolt+='L'+q.x+' '+q.y;path(c,bolt,null,col+'59',14);path(c,bolt,null,col,6);path(c,bolt,null,white,2);
    c.restore();flash(c,q.x,q.y,d,col,40)
   }
   c.save();c.translate(a.x,a.y-28-12*sin(t*27));c.scale(e.dir,1);halo(c,0,0,30,violet);
   path(c,'M-6 -8Q3 -19 13 -10L22 -6L12 -4Q5 17 -11 5L-27 12L-21 3L-31 0L-13 -2Z','#8062dd',white,1.6);
   path(c,'M-7 4L-13 -5L-29 -18L-22 -15L-28 -29L-3 -15L3 -2Z',blue,ink,1.4);
   path(c,'M-22 -23L-8 -10L-13 -11L0 0',null,white,2.6);
   oval(c,8,-8,2,2,white);c.restore()
 });
// 15 · A returning crescent aims at the archer's CURRENT position.
// Moving, turning or jumping changes its inbound path but not the outbound throw.
move(15,'风巢回羽','飞刃寻主，走位改变回程',1.56,
 (e,u,a)=>{a.x=e.x;a.y=e.y-38;a.out=new Set();a.back=new Set();a.tail=[];a.sample=0},
 (e,u,a,t)=>{
   const side=t<.57?a.out:a.back;
   if(t<.57){
    const k=t/.57;
    a.x=e.x+e.dir*e.range*(1-(1-k)**2);a.y=e.y-38-54*sin(PI*k)
   }else{
    const k=unit((t-.57)/.8);
    a.x=mix(e.x+e.dir*e.range,u.player.x,k);
    a.y=mix(e.y-38,u.player.y-38,k)-28*sin(k*PI)
   }
   if(t>1.37)return;
   if(t>a.sample){a.sample=t+.023;a.tail.push([a.x,a.y]);if(a.tail.length>11)a.tail.shift()}
   for(const m of u.mobs){
    if(m.hp<=0||side.has(m)||hypot(m.x-a.x,chest(m)-a.y)>79+(m.boss?28:0))continue;
    side.add(m);u.hit(m,side===a.out?.42:.58)
   }
 },(c,e,a,t,b)=>{
   if(b)oval(c,a.x,a.y,79,79,mint+'88',2);
   for(let i=1;i<a.tail.length;i++){
    const q=a.tail[i-1],n=a.tail[i];
    line(c,q[0],q[1],n[0],n[1],mint+'7a',i*1.3);
    line(c,q[0],q[1],n[0],n[1],white,i*.3)
   }
   c.save();c.translate(a.x,a.y);c.rotate(t*12*e.dir);
   oval(c,0,0,26,26,gold,2);halo(c,0,0,34,mint);
   for(let j=0;j<3;j++){
    c.rotate(tau/3);
    path(c,'M0 -16Q24 -58 63 -25Q29 -32 14 -7L0 0Z',mint,ink,2);
    path(c,'M8 -14Q26 -37 47 -29M26 -20L37 -22',null,white,2);
    leaf(c,49,-31,.54,gold,.55)
   }
   c.restore()
 });
// 17 · Two lanterns tether the moving front. Newly arrived enemies can still be caught;
// a latched enemy keeps the drain unless it leaves the net entirely.
move(17,'双灯收网','灯下过客入网，收索再汲血',1.97,
 (e,u,a)=>{a.left=e.x;a.right=e.x+e.range*e.dir;a.net=new Set();a.paid=new Set()},
 (e,u,a,t)=>{
   const f=unit((t-.79)/.84),w=.5-f*.46;
   a.left=e.x+e.range*(.5-w)*e.dir;a.right=e.x+e.range*(.5+w)*e.dir;
   if(t<.18||t>1.66)return;
   for(const m of u.mobs){
    if(m.hp<=0||a.paid.has(m))continue;
    const r=(m.x-e.x)*e.dir/e.range,inside=abs(r-.5)<=w+.025&&abs(m.y-e.y)<=128;
    if(!a.net.has(m)&&inside){a.net.add(m);u.hit(m,.32)}
    if(a.net.has(m)&&t>=.79&&(!inside||f>.96)){
     a.paid.add(m);
     if(m.hp>0&&r>=-.05&&r<=1.05&&abs(m.y-e.y)<147)u.hit(m,.68)
    }
   }
 },(c,e,a,t,b)=>{
   const k=unit(t/.18),y=e.y-34,top=y-94*k,bot=y+34,L=a.left,R=a.right;
   if(b)bandBox(c,e,128,violet);
   c.save();c.globalAlpha*=k;
   const g=c.createLinearGradient(0,top,0,bot);g.addColorStop(0,'#67298c51');g.addColorStop(.7,'#a34ee14b');g.addColorStop(1,'#ddb3ff13');
   c.fillStyle=g;c.fillRect(L,top,R-L,bot-top);
   c.save();c.beginPath();c.rect(L,top,R-L,bot-top);c.clip();
   const lo=min(L,R),hi=max(L,R);
   for(let x=lo-140;x<hi+130;x+=42){
    line(c,x,top,x+85,bot,violet+'ad',1.5);line(c,x,top,x-85,bot,violet+'ad',1.5)
   }
   c.restore();
   for(const m of a.net){
    if(m.hp<=0||a.paid.has(m))continue;
    for(const x of [L,R])line(c,x,top+25,m.x,chest(m),white+'af',1.4);
    oval(c,m.x,chest(m),21,21,violet,2)
   }
   line(c,L,top+3,R,top+3,gold,2.6);line(c,L,bot,R,bot,violet,3);
   for(const x of [L,R]){
    c.save();c.translate(x,top+5*sin(t*9+x));
    halo(c,0,0,46,violet);oval(c,0,0,15,22,'#572687');oval(c,0,0,15,22,gold,2);
    oval(c,0,0,7,22,'#ecacff');line(c,-10,-21,10,-21,ink,5);line(c,-11,21,11,21,ink,5);
    line(c,0,23,0,42,red,4);halo(c,0,0,15,gold);c.restore()
   }
   c.restore()
 });
// 20 · A walking volley. Each release records its own origin, aim and hit list.
move(20,'六引风门','六次连射，随走位与转身改向',1.92,
 (e,u,a)=>{a.arrows=[]},
 (e,u,a,t)=>{
   while(a.next<6&&t>=.09+.218*a.next){
    const h=u.player,k=a.next++,x=h.x,y=h.y-44;
    a.arrows.push({x,y,X:x,Y:y,k,d:h.dir||e.dir,at:t,hit:new Set()})
   }
   for(const q of a.arrows){
    const k=(t-q.at)/.51;if(k>1.02)continue;
    const prev=q.X;
    q.X=q.x+q.d*e.range*unit(k);q.Y=q.y+sin(k*PI)*[0,-59,16,-73,24,-7][q.k];
    for(const m of u.mobs){
     if(m.hp<=0||q.hit.has(m)||m.x<min(prev,q.X)-19||m.x>max(prev,q.X)+19||abs(chest(m)-q.Y)>92)continue;
     q.hit.add(m);u.hit(m,1/6)
    }
   }
 },(c,e,a,t,b)=>{
   if(b)bandBox(c,e,132,mint);
   for(const q of a.arrows){
    const k=(t-q.at)/.51;if(k>1.33)continue;
    c.save();c.globalAlpha*=unit((1.33-k)*3)*unit((k-.04)/.13);
    const col=q.k%2?gold:mint;
    oval(c,q.x+q.d*47,q.y,9+18*k,34+23*k,col+'8a',3);
    const d='M'+(q.x+q.d*42)+' '+q.y+'Q'+mix(q.x,q.X,.46)+' '+(q.Y+(q.Y-q.y)*.8)+' '+q.X+' '+q.Y;
    path(c,d,null,col+'44',17);path(c,d,null,col+'b2',5);path(c,d,null,white,1.6);
    arrow(c,q.X,q.Y,q.d<0?PI:0,col,q.k===5?1.8:1.14);
    for(let j=0;j<3;j++)leaf(c,q.X-q.d*(58+j*36),q.Y+sin(t*24+j*2)*20,t*10+j,col,.58);
    c.restore()
   }
 });
})();
