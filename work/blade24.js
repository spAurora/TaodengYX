'use strict';
// 剑客 · 一切状态都留在本次出招，演员坐标用脚底，画剑与命中都使用相同的世界坐标。
;(()=>{
 const PI=Math.PI,T=2*PI,unit=x=>Math.max(0,Math.min(1,x)),mix=(a,b,q)=>a+(b-a)*q;
 const Y=m=>m.y-(m.boss?71:39), pad=m=>m.boss?48:24;
 const length=(x,y)=>Math.hypot(x,y);
 const range=(m,x,y)=>length(m.x-x,Y(m)-y);
 function pool(e,u){
  return u.mobs.filter(m=>m.hp>0&&(m.x-e.x)*e.dir>=-28&&(m.x-e.x)*e.dir<=e.range+pad(m))
 }
 function choose(list,price){
  let a=null,b=Infinity;
  for(const m of list){const v=price(m);if(v<b){b=v;a=m}}
  return a
 }
 function segment(m,a,b){
  const dx=b.x-a.x,dy=b.y-a.y,k=unit(((m.x-a.x)*dx+(Y(m)-a.y)*dy)/(dx*dx+dy*dy||1));
  return range(m,a.x+dx*k,a.y+dy*k)
 }
 function cut(u,set,a,b,w,coef){
  for(const m of u.mobs)if(m.hp>0&&!set.has(m)&&segment(m,a,b)<=w+pad(m)){
   set.add(m);u.hit(m,coef)
  }
 }
 const ink='#161433',ivory='#fff9cf',ice='#8bffff',leaf='#81ffc9',sun='#ffce70',red='#ff6450',lilac='#eeabff';
 function path(c,pts,fill,stroke,w=1){
  c.beginPath();c.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);
  if(fill){c.closePath();c.fillStyle=fill;c.fill()}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}
 }
 function oval(c,x,y,rx,ry,color,w=1.6,rotate=0){
  c.beginPath();c.ellipse(x,y,rx,ry,rotate,0,T);c.strokeStyle=color;c.lineWidth=w;c.stroke()
 }
 function light(c,x,y,r,hue){
  const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,hue+'ba');g.addColorStop(.4,hue+'54');g.addColorStop(1,hue+'00');
  c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
 }
 function star(c,x,y,r,hue){
  path(c,[x,y-r,x+r*.19,y-2,x+r*.74,y,x+r*.19,y+2,x,y+r,x-r*.17,y+2,x-r*.74,y,x-r*.17,y-2],ivory,hue,1)
 }
 function dust(c,x,y,r,hue,t,n=13){
  for(let i=0;i<n;i++){const a=i*2.4+t,d=r*(.28+.72*((i*.64+t)%1));star(c,x+d*Math.cos(a),y+d*Math.sin(a),2+3*(i%3),hue)}
 }
 function sword(c,x,y,angle,r,hue){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(r/96,r/96);
  path(c,[-23,-6,44,-4,70,0,44,4,-23,6],ivory,hue,2);
  path(c,[-23,0,61,0,43,3,-23,5],hue);
  path(c,[-45,-3,-22,-3,-22,3,-45,3],ink,sun,1.5);
  path(c,[-30,-15,-20,-9,-18,0,-20,9,-30,15,-25,0],sun,ink,1.2);
  path(c,[-29,0,-22,-6,-16,0,-22,6],hue,ink,1);
  path(c,[-45,0,-52,5,-71,0],null,red,2.6);
  c.restore()
 }
 function beam(c,a,b,hue,w=8){
  const pts=[a.x,a.y,b.x,b.y];path(c,pts,null,hue+'51',w*1.9);path(c,pts,null,hue,w);path(c,pts,null,ivory,w*.34)
 }
 function trail(c,p,hue,w){
  if(p.length<2)return;
  for(let i=1;i<p.length;i++){
   c.save();c.globalAlpha*=i/p.length;beam(c,p[i-1],p[i],hue,Math.max(1,w*i/p.length));c.restore()
  }
 }
 function design(id,title,desc,dur,init,step,draw){
  Moves24.register(0,id,{title,desc,dur,init(e,u){e.age=0;init(e,u)},step(e,u,dt){
   const before=e.age;e.age=Math.min(dur,u.time);step(e,u,before,dt)
  },draw(c,e,band){
   c.save();c.lineJoin=c.lineCap='round';c.globalAlpha*=unit((dur-e.age)/.13);
   draw(c,e,band,e.age);c.restore()
  }})
 }
 // 两股柳叶从上下两侧穿过初始时最近的目标。交点固定，适合先减速再出剑。
 design(4,'交剪柳叶','上下双刃交叉于最近敌身上',.69,(e,u)=>{
  const m=choose(pool(e,u).filter(m=>Math.abs(m.y-e.y)<164),m=>range(m,e.x,e.y-39));
  const k=unit(m?(m.x-e.x)*e.dir/e.range:.5);
  e.focus={x:e.x+e.dir*e.range*k,y:m?Y(m):e.y-43};
  e.leaves=[-1,1].map(sign=>({sign,hit:new Set(),pts:[{x:e.x,y:e.y-40+sign*61}]}))
 },(e,u)=>{
  for(const l of e.leaves){
   const z=unit((e.age-(l.sign>0 ? .105 : .025))/.44),a=l.pts.at(-1);
   if(z<=0||l.done)continue;
   const mid=e.focus,last={x:e.x+e.range*e.dir,y:mid.y-l.sign*82};
   const y0=e.y-40+l.sign*61;
   const b=z<.48?{x:mix(e.x,mid.x,z/.48),y:mix(y0,mid.y,(z/.48)**1.45)}:
    {x:mix(mid.x,last.x,(z-.48)/.52),y:mix(mid.y,last.y,1-(1-(z-.48)/.52)**1.45)};
   cut(u,l.hit,a,b,34,.5);l.pts.push(b);if(l.pts.length>16)l.pts.shift();l.done=z===1
  }
 },(c,e,band,t)=>{
  const o=e.focus;light(c,o.x,o.y,48,leaf);
  if(band)oval(c,o.x,o.y,36,36,leaf);
  for(const l of e.leaves){
   const b=l.pts.at(-1),a=l.pts.at(-3)||l.pts[0];trail(c,l.pts,leaf,9);
   c.save();c.translate(b.x,b.y);c.rotate(Math.atan2(b.y-a.y,b.x-a.x));
   path(c,[-34,0,-13,-10,18,-6,45,0,9,8,-14,9],leaf,ivory,1.5);path(c,[-30,0,3,-2,41,0],null,'#217764',2);c.restore()
  }
  if(t>.2){star(c,o.x,o.y,23,leaf);dust(c,o.x,o.y,67,leaf,t)}
 });
 // 月钩在折返点以前保持出招方向，返程按比例追至当前手腕位置。Spell.strike 的聚怪中心随之改变。
 design(6,'回身月钩','掷刃聚怪，移动改变回程',1.26,e=>{
  e.past=[{x:e.x,y:e.y-40}];e.gone=new Set();e.home=new Set()
 },(e,u,prev)=>{
  const a=e.past.at(-1),r=e.range,age=e.age,back=age>.51;
  let b;
  if(back){
   const f=unit((age-prev)/Math.max(.001,1.12-prev));
   b={x:mix(a.x,u.player.x,f),y:mix(a.y,Y(u.player),f)}
  }else{
   const f=age/.51;b={x:e.x+e.dir*r*Math.sin(f*PI/2),y:e.y-40-37*Math.sin(PI*f)}
  }
  e.cx=back?u.player.x:e.x+e.dir*r*.61;
  if(prev<1.12)cut(u,back?e.home:e.gone,a,b,52,back ? .58 : .42);
  e.past.push(b);if(e.past.length>21)e.past.shift()
 },(c,e,band,t)=>{
  const o=e.past.at(-1);trail(c,e.past,sun,12);
  c.save();c.translate(o.x,o.y);c.rotate(t*16*e.dir);light(c,0,0,79,sun);
  c.beginPath();c.arc(0,0,49,-2.12,2.12);c.bezierCurveTo(42,52,42,-52,49*Math.cos(-2.12),49*Math.sin(-2.12));c.closePath();
  c.fillStyle=sun;c.fill();c.strokeStyle=ivory;c.lineWidth=3;c.stroke();star(c,31,0,15,sun);c.restore();
  if(band)oval(c,o.x,o.y,52,52,sun);dust(c,o.x,o.y,64,sun,t)
 });
 // 丝绡追随角色，两次紧圈、一次放长，期间斩落至多三枚来弹。
 design(9,'护身红绡','剑绡随身三转，斩落三枚敌弹',1.53,(e,u)=>{
  e.x9=u.player.x;e.y9=Y(u.player);e.cut=[];e.beat=0;
  // 武学预览里没有实弹。只在演示时间线上画三枚来弹，玩家状态和实战投射物均不参与。
  if(u.preview)e.samples=[1,-1,1].map((dir,i)=>({
   dir,from:.08+.35*i,x:e.x+dir*225,y:e.y-83+i*27,life:2,r:7,job:5
  }))
 },(e,u)=>{
  e.x9=u.player.x;e.y9=Y(u.player);
  if(e.samples)for(const b of e.samples)b.x=e.x+b.dir*(225-380*Math.max(0,e.age-b.from));
  for(const b of (e.samples||u.shots||[])){
   if(e.cut.length>=3)break;
   if((b.job==null||b.job===5)&&b.life>0&&length(b.x-e.x9,b.y-e.y9)<=105+(b.r||0)){
    e.cut.push({x:b.x,y:b.y,t:e.age});b.life=0
   }
  }
  while(e.beat<3&&e.age>=[.16,.52,1.13][e.beat]){
   const i=e.beat++,r=[.56,.76,1][i]*e.range;
   for(const m of u.mobs)if(m.hp>0&&range(m,e.x9,e.y9)<=r+pad(m))u.hit(m,[.25,.29,.46][i])
  }
 },(c,e,band,t)=>{
  const x=e.x9,y=e.y9;
  if(band)oval(c,x,y,105,105,red);
  for(let k=0;k<3;k++){
   const r=e.range*[.56,.76,1][k],a=t*(k===2?6:10)+k*2.1;
   const pts=[];for(let j=0;j<=20;j++){const q=a-3.7+j*.185;pts.push({x:x+Math.cos(q)*r,y:y+Math.sin(q)*r*.31+18*(k-1)})}
   trail(c,pts,k===1?'#ff92aa':red,10);
   const b=pts.at(-1);light(c,b.x,b.y,35,red);star(c,b.x,b.y,16,sun);
   sword(c,b.x,b.y,Math.atan2(.31*Math.cos(a),-Math.sin(a)),60,red)
  }
  if(e.samples)for(const b of e.samples)if(b.life>0&&t>=b.from){
   beam(c,b,{x:b.x+b.dir*28,y:b.y},lilac,6);
   light(c,b.x,b.y,23,lilac);star(c,b.x,b.y,12,lilac)
  }
  for(const b of e.cut){const d=t-b.t;if(d<.32){oval(c,b.x,b.y,12+90*d,12+90*d,sun);dust(c,b.x,b.y,15+145*d,sun,d,9)}}
 });

 // 纸鸢固定在最近敌人上空。触发前不读目标位置更新，越过绳线才会独立引爆自己的四记钉影。
 design(10,'纸鸢绊索','留一道悬索，后来者也会被钉',2.32,(e,u)=>{
  const m=choose(pool(e,u).filter(m=>Math.abs(m.y-e.y)<=225),m=>Math.abs((m.x-e.x)*e.dir-e.range*.42));
  e.pinX=m?m.x:e.x+e.dir*e.range*.44;e.pinY=m?m.y:e.y;e.snags=new Map()
 },(e,u)=>{
  if(e.age<.17)return;
  if(e.age<1.78)for(const m of u.mobs){
   if(m.hp<=0||e.snags.has(m)||Math.abs(e.pinX-m.x)>106+pad(m))continue;
   if(m.y>=e.pinY-206&&m.y<=e.pinY+65)e.snags.set(m,{t:e.age,n:0})
  }
  for(const [m,v] of e.snags){
   if(m.hp<=0||!u.mobs.includes(m))continue;
   while(v.n<4&&e.age>=v.t+[0,.08,.22,.40][v.n]){
    if(range(m,e.pinX,e.pinY-96)<=235+pad(m))u.hit(m,v.n===3 ? .4 : .2);
    v.n++
   }
  }
 },(c,e,band,t)=>{
  const x=e.pinX,y=e.pinY,q=unit(t/.17),h=211+8*Math.cos(5*t),xa=x+Math.sin(6*t)*15,ya=y-q*h;
  for(const d of [-1,1]){
   const p=x+d*106;
   path(c,[p,y,xa,ya],null,lilac,1.9);sword(c,p,y-25,PI/2,56,lilac);
   if(t<1.78)star(c,mix(p,xa,(t*1.8)%1),mix(y,ya,(t*1.8)%1),10,lilac)
  }
  oval(c,x,y,109,15,lilac,2);
  if(band){c.strokeStyle=lilac;c.strokeRect(x-106,y-206,212,271)}
  c.save();c.translate(xa,ya);c.rotate(.14*Math.sin(t*7));light(c,0,0,72,lilac);
  for(const d of [-1,1]){
   path(c,[0,-40,57*d,-22,37*d,8,22*d,5,0,48],d===1?'#a259d4':'#582575',sun,2);
   path(c,[0,5,44*d,-21,12*d,-14,0,-25],ivory,ink);
   path(c,[0,38,17*d,56,11*d,74,33*d,106],null,'#f873ba',3)
  }
  path(c,[0,-35,0,48],null,sun,2);star(c,0,8,12,sun);c.restore();
  for(const [m,v] of e.snags){
   const d=t-v.t;if(d>.56)continue;
   beam(c,{x:xa,y:ya+8},{x:m.x,y:Y(m)},lilac,3);
   for(let n=0;n<v.n;n++){const a=.55+n*1.57;sword(c,m.x+Math.cos(a)*40,Y(m)+Math.sin(a)*40,a+PI,62,lilac)}
   star(c,m.x,Y(m),13,lilac)
  }
 });
 // 石碑围绕第一个挡剑目标破裂。主斩不能穿透；余波无视朝向，炸开目标身后与背后的妖怪。
 design(11,'截碑崩裂','重斩首敌，以它为心向外崩裂',1.34,(e,u)=>{
  e.rupture=null;e.splash=new Set();e.slab=e.x+e.dir*e.range*.45;e.floor=e.y
 },(e,u)=>{
  if(!e.rupture){
   const m=choose(pool(e,u).filter(m=>Math.abs(m.y-e.y)<160),m=>Math.abs(m.x-e.x));
   if(m){e.slab=m.x;e.floor=m.y}
   if(e.age<.39)return;
   e.rupture={target:m};if(m)u.hit(m,.63)
  }
  const r=unit((e.age-.44)/.58)*e.range*.72;
  if(r>0)for(const m of u.mobs)if(m.hp>0&&!e.splash.has(m)&&
   Math.abs(m.y-e.floor)<122&&Math.abs(m.x-e.slab)<=r+pad(m)){
    e.splash.add(m);u.hit(m,m===e.rupture.target ? .37 : .73)
  }
 },(c,e,band,t)=>{
  const x=e.slab,y=e.floor,d=unit((t-.39)/.57),r=unit((t-.44)/.58)*e.range*.72;
  if(band)oval(c,x,y-50,e.range*.72,122,sun);
  c.save();c.translate(x,y);c.globalAlpha*=1-d*d;
  for(const k of [-1,1]){
   c.save();c.translate(91*d*k,-115*d*(1-d));c.rotate(k*.87*d);
   path(c,[0,0,0,-71,8*k,-100,0,-122,0,-190,27*k,-187,39*k,-171,39*k,0],'#56392a',sun,2);
   path(c,[16*k,-155,30*k,-155,30*k,-27,16*k,-27,16*k,-155],null,'#b48855',2);
   path(c,[12*k,-94,30*k,-98],null,ivory,4);c.restore()
  }
  c.restore();
  if(t<.56){
   const tip=mix(y-242,y-14,unit(t/.39)**3);
   sword(c,x,tip-64,PI/2,160,sun);light(c,x,tip,45,sun);
   if(d>0)beam(c,{x,y:y-238},{x,y:y+4},sun,17)
  }
  if(r>0)for(const k of [-1,1]){
   const points=[];for(let i=0;i<=12;i++)points.push(x+k*r*i/12,y-4-9*(i%2));
   path(c,points,null,red,7);path(c,points,null,ivory,2);
   for(let j=0;j<6;j++){
    const xx=x+k*r*(.2+j*.15),h=11+j*11+7*Math.sin(j*11+t*13);
    path(c,[xx-15,y,xx+k*13,y-h,xx+15,y],j%2?'#bb5830':'#824f32',sun,2)
   }
   dust(c,x+k*r,y-35,45,sun,t,8)
  }
 });
 // 双鹤。第一只追高，第二只沿地掠行；两条轨迹各自贯穿，平坦路面时会合击同一目标。
 design(14,'双鹤分层','一鹤追高，一鹤贴地贯穿',1.51,(e,u)=>{
  const pick=choose(pool(e,u).filter(m=>m.y>=e.y-352&&m.y<=e.y+94),m=>m.y+Math.abs(m.x-e.x)*.02);
  e.flock=[0,1].map(i=>({i,hit:new Set(),q:0,aim:i===0?pick:null,pts:[{x:e.x,y:e.y-48}]}))
 },(e,u)=>{
  for(const b of e.flock){
   if(b.q>=1)continue;
   b.q=unit((e.age-.06-b.i*.23)/.91);if(!b.q)continue;
   const focus=b.aim;
   if(focus?.hp>0)b.peak=Math.max(e.y-393,Math.min(e.y-47,Y(focus)));
   const x=e.x+e.dir*e.range*b.q,angle=PI*b.q;
   const f=focus?unit(b.q*e.range/Math.max(60,(focus.x-e.x)*e.dir)):.9;
   const y=b.i===1?e.y-41+12*Math.sin(angle*3):
    mix(e.y-48,b.peak??(e.y-92),f)-31*Math.sin(angle);
   const a=b.pts.at(-1),dest={x,y};
   cut(u,b.hit,a,dest,b.i?45:59,b.i ? .46 : .54);
   b.pts.push(dest);if(b.pts.length>27)b.pts.shift()
  }
 },(c,e,band,t)=>{
  for(const b of e.flock){
   if(!b.q)continue;
   const p=b.pts.at(-1),hue=b.i?leaf:ice;
   c.save();c.globalAlpha*=unit((1.09-b.q)*6);
   trail(c,b.pts,hue,10);light(c,p.x,p.y,48,hue);
   if(band)oval(c,p.x,p.y,48,b.i?45:59,hue);
   c.translate(p.x,p.y);c.scale(e.dir,1);
   const lift=Math.sin(t*20+b.i*1.7)*37;
   path(c,[-28,4,-62,-20-lift*.5,-12,-34-lift*.7,14,0],hue,ink,1.8);
   path(c,[-54,11,-5,-11,28,-8,42,-26,53,-25,33,2,4,10],ivory,hue,2);
   path(c,[47,-27,77,-23,49,-20],sun,ink);star(c,44,-26,5,red);
   for(let i=0;i<5;i++){
    const dx=-78+i*17,dy=-48-lift-i*5;
    path(c,[-21+i*3,0,dx,dy,dx+19,dy+7,15,-5],i%2?ivory:hue,'#528c99',1.4)
   }
   path(c,[-28,6,-75,15,-99,3],null,ivory,2);c.restore()
  }
 });

 // 四次从不同方向召出镜身，每次寻找主角身边最靠近的敌人。
 // 镜身停留在刺击位置，第五击从每个镜身连回主角，断面上的目标只收一次伤害。
 design(17,'四镜追斩','镜身追斩，移动牵出收镜剑路',1.81,(e,u)=>{
  e.clones=[];e.finale=new Set();e.hand={x:e.x,y:e.y-40}
 },(e,u)=>{
  e.hand={x:u.player.x,y:Y(u.player)};
  while(e.clones.length<4&&e.age>=[.05,.31,.54,.78][e.clones.length]){
   const i=e.clones.length,a=e.dir*(i%2===0?-1:1);
   const focus=choose(u.mobs.filter(m=>m.hp>0&&range(m,e.hand.x,e.hand.y)<=e.range+pad(m)),m=>range(m,e.hand.x,e.hand.y));
   const x=focus?.x??e.hand.x,y=focus?Y(focus):e.hand.y;
   const o={x:x-131*a,y:y-(i<2?64:-31)};
   const q={x:x+83*a,y:y+(i<2?40:-19)};
   e.clones.push({i,a,o,q,t:e.age,slashed:false})
  }
  for(const f of e.clones)if(!f.slashed&&e.age>=f.t+.12){
   f.slashed=true;cut(u,new Set(),f.o,f.q,50,.16)
  }
  if(e.age>=1.19&&e.age<1.53){
   for(const f of e.clones)cut(u,e.finale,f.q,e.hand,78,.36)
  }
 },(c,e,band,t)=>{
  const o=e.hand;
  for(const f of e.clones){
   const age=t-f.t,d=unit((age-.04)/.17),close=unit((t-1.19)/.4);
   const x=mix(mix(f.o.x,f.q.x,d),o.x,close**3),y=mix(mix(f.o.y,f.q.y,d),o.y,close**3);
   c.save();c.globalAlpha*=unit(1-close);
   if(age<.45){beam(c,f.o,{x,y},sun,8);dust(c,x,y,41,sun,age,8)}
   if(t>.98){beam(c,f.q,o,t>=1.19?sun:lilac,t>=1.19?8:1.5)}
   if(band){oval(c,f.q.x,f.q.y,78,78,lilac);path(c,[f.q.x,f.q.y,o.x,o.y],null,lilac,2)}
   c.translate(x,y);c.scale(f.a,1);light(c,0,0,69,sun);
   oval(c,0,0,32,50,sun,3);oval(c,0,0,28,46,ivory);
   // 飞袖、发尾与长衫直接用镜光绘制，镜框外只伸出剑尖。
   path(c,[-10,-24,-47,-38,-33,-21,-62,-9,-13,-12],lilac,ivory);
   path(c,[-13,-34,1,-39,14,-27,10,-13,0,-9,-11,-16],ink,ivory,2);
   path(c,[-10,-4,1,-13,26,-2,17,11,8,8,13,41,-7,35,-20,41,-15,25,-40,20],ink,sun,2);
   path(c,[-18,16,6,0,12,21,-15,28],lilac);path(c,[3,-22,12,-21],null,ivory,2);
   sword(c,42,-9,-.26,75,sun);c.restore()
  }
  if(t>1.12){light(c,o.x,o.y,100,sun);star(c,o.x,o.y,33,ivory);dust(c,o.x,o.y,98,lilac,t)}
 });
 // 六支水剑分别选敌。优先追击灼烧中的目标，再追精英；途中失去目标，从当前位置重新择敌。
 // 每剑落水只产生一次范围伤害，每个目标最多承受六次。
 design(20,'悬河六剑','六剑逐支寻火，斩空后改追新敌',2.37,(e,u)=>{
  e.rivers=Array.from({length:6},(_,i)=>{
   const n=[1,4,0,5,2,3][i],x=e.x+e.range*e.dir*(n+.5)/6,y=e.y-198-78*Math.sin((n+.5)*PI/6);
   return {x,y,n,start:.33+i*.215,to:null,burst:null,pts:[],angle:PI/2,tip:{x,y}}
  })
 },(e,u,prev)=>{
  for(const blade of e.rivers){
   if(e.age<blade.start||blade.burst)continue;
   const lead=m=>(m.burn>0?-10000:0)+(m.boss?-2000:m.elite?-1000:0)+range(m,blade.tip.x,blade.tip.y);
   if(!blade.to||blade.to.hp<=0||!u.mobs.includes(blade.to)||Math.abs(blade.to.x-e.x)>e.range+90)
    blade.to=choose(pool(e,u).filter(m=>Math.abs(m.y-e.y)<315),lead);
   const x=blade.to?.x??blade.x,y=blade.to?Y(blade.to):e.y-32;
   const due=blade.start+.47;
   const q=unit((e.age-prev)/Math.max(.0001,due-prev));
   const b=blade.tip,next={x:mix(b.x,x,q),y:mix(b.y,y,q)};
   blade.angle=Math.atan2(y-b.y,x-b.x);blade.tip=next;
   blade.pts.push(next);if(blade.pts.length>29)blade.pts.shift();
   if(e.age>=due-1e-7){
    blade.burst={x,y,t:e.age};
    for(const m of u.mobs)if(m.hp>0&&range(m,x,y)<=116+pad(m))u.hit(m,1/6)
   }
  }
 },(c,e,band,t)=>{
  for(const b of e.rivers){
   const x=b.tip.x,y=b.tip.y,d=t-b.start;
   if(b.burst){
    const h=unit((t-b.burst.t)/.48);if(h>=1)continue;
    c.save();c.globalAlpha*=1-h;
    oval(c,x,y+31,20+96*h,9+19*h,ice,3);
    for(let j=-3;j<=3;j++){
     const w=j*38*h,dy=Math.sin(h*PI)*(-125+Math.abs(j)*21);
     path(c,[x-7,y+34,x+w*.54,y+dy*.53,x+w,y+dy,x+w*.76+9,y+dy*.57,x+9,y+35],'#51acff99',ice,1.5);
     star(c,x+w,y+dy,9,ice)
    }
    light(c,x,y,72,ice);c.restore()
   }else{
    c.save();c.globalAlpha*=unit((t-b.n*.022)*9);
    const f=d<0?5*Math.sin(6*t+b.n):0;
    if(d<0){oval(c,x,y-32+f,29,8,sun);oval(c,x,y-38+f,19,5,ice)}
    else{trail(c,b.pts,ice,11);if(band&&b.to)oval(c,b.to.x,Y(b.to),116,116,ice)}
    light(c,x,y+f,48,ice);sword(c,x,y+f,b.angle,108,ice);star(c,x,y-22+f,10,sun);
    c.restore()
   }
  }
 });
})();
