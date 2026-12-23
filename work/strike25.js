// 桃灯夜行 · 命中反馈。只读角色、敌人、投射物的位置；所有表现数据都属于当前场景。
'use strict';
window.Strike25=(()=>{
 const {PI,max,min,cos,sin,abs}=Math,tau=2*PI;
 const scenes=new WeakMap(),reactions=new WeakMap(),duration=.27,limit=20;
 const lights=['#77ffdc','#c0a2ff','#75e7ff','#ffb958','#ffda92'];
 const depths=['#087e85','#6331c3','#1361c5','#db4216','#bd4560'];
 const hues={burn:['#ffc14b','#ec3309'],freeze:['#a5ffff','#3074ed'],shatter:['#ffdb74','#cf6610'],
  drain:['#ff87ac','#b91a49'],slow:['#82ddff','#416ac4'],bind:['#9ffaba','#047c78'],stun:['#edd0ff','#8343cb']};
 const white='#fffde1',dark='#221833';
 const sat=x=>max(0,min(1,x)),out=q=>1-(1-sat(q))**3;
 function visible(x,y){
  const left=sc.cam||0,h=y+(sc.lift||0);
  return x>left-92&&x<left+1372&&h>-115&&h<831
 }
 function fresh(){return {list:[],seq:0,last:-2,big:-2,weight:0,dir:1,melee:-2}}
 function prune(r,t){
  while(r.list.length&&t-r.list[0].start>=duration)r.list.shift()
 }
 // All contacts in the same simulation step share one pause. A late crit may promote
 // that pause, but individual arrows and simultaneous targets never add their durations.
 function accent(r,t,rank,style,dir,source,x){
  if(!screenShake||style===4||menu||sc.result)return;
  const close=style===0||style===3;
  const weight=rank===2?4:rank===1?3:close&&source>0?2:close?1:0;
  if(t!==r.last&&t-r.last<.31)return;
  if(t===r.last&&weight<=r.weight)return;
  if(weight===0)return;
  r.last=t;r.weight=weight;r.dir=dir;
  if(close&&abs(p.x-x)<205)r.melee=t;
  const hold=[0,.008,.014,.021,.032][weight];
  stopTime=max(stopTime,hold);
  if(rank===2&&t-r.big>=.62)r.big=t
 }
 function hit(m,job,source,effect,crit=false,superCrit=false,dir=1,remote=false){
  if(!sc||!m||!Number.isFinite(m.x)||!Number.isFinite(m.y))return;
  const x=m.x,y=m.y-(m.boss?69:m.elite?49:35);
  if(!visible(x,y))return;
  const t=sc.elapsed||0,style=source<0||!(job>=0&&job<=3)?4:job;
  const rank=superCrit?2:crit?1:0,sign=dir<0?-1:1;
  let r=scenes.get(sc);
  if(!r){r=fresh();scenes.set(sc,r)}
  if(!remote)accent(r,t,rank,style,sign,source,x)
  const prev=reactions.get(m);
  if(prev&&prev.room===sc&&t-prev.start<.052&&prev.rank>=rank)return;
  const seq=r.seq++;
  const a={room:sc,start:t,x:x-sign*(m.boss?17:9),y,sign,style,rank,seq,source,effect,remote,
   weight:(style===4?.48:source===0?.92:1.08)*(rank===2?1.33:rank===1?1.18:1),
   tone:rank===2?['#ffc567','#f13321']:rank===1?['#ffe26c','#ef7420']:hues[effect]||[lights[style],depths[style]]};
  reactions.set(m,a);prune(r,t);
  if(prev&&prev.room===sc&&t-prev.start<.052){
   const old=r.list.indexOf(prev);if(old>=0)r.list.splice(old,1)
  }
  if(r.list.length===limit){
   const weaker=r.list.findIndex(o=>o.rank<=rank);
   if(weaker<0)return;
   r.list.splice(weaker,1)
  }
  r.list.push(a)
 }
 // The monster remains on its platform. Only its drawn pose compresses, springs back and settles.
 function recoil(c,m){
  const a=reactions.get(m);if(!a||a.room!==sc)return;
  const dt=sc.elapsed-a.start;
  if(dt<0||dt>=.19)return;
  const q=dt/.19;
  const k=(m.boss?.24:m.elite?.62:1)*(m.chill>0?.32:1)*(screenShake?1:.62)*a.weight;
  const bounce=(.47+.53*out(dt/.043))*cos(PI*1.47*q)*(1-q*q)**2*k;
  const squash=(1-sat(dt/.079))**2*k;
  const x=a.sign*bounce;
  c.translate(m.x+x*6,m.y-3*max(0,bounce));c.rotate(x*.092);
  c.scale(1+.085*squash,1-.12*squash);c.translate(-m.x,-m.y)
 }
 function followThrough(c){
  if(!screenShake||!p.attack||p.hurt||p.dash)return;
  const r=scenes.get(sc);if(!r)return;
  const t=sc.elapsed-r.melee;
  if(t<0||t>.136)return;
  const lean=r.dir*(1-t/.136)**2;
  c.translate(p.x+2*lean,p.y);c.rotate(.045*lean);c.translate(-p.x,-p.y)
 }
 function camera(c){
  if(!screenShake||menu||sc.result)return;
  const r=scenes.get(sc);if(!r)return;
  const q=(sc.elapsed-r.big)/.098;
  if(q>=0&&q<1)c.translate(1.65*r.dir*(1-q)**2,-.9*(1-q)**2)
 }
 // Curved ink outlines and bright cores. Paths are generated once and transformed at paint time.
 const paths=new Map();
 function stroke(c,d,fill,line,w=1){
  let p=paths.get(d);if(!p){p=new Path2D(d);paths.set(d,p)}
  if(fill){c.fillStyle=fill;c.fill(p)}
  if(line){c.strokeStyle=line;c.lineWidth=w;c.stroke(p)}
 }
 function arc(c,r,lo,hi,color,w,aspect=1){
  c.beginPath();c.ellipse(0,0,r,r*aspect,0,lo,hi);
  c.strokeStyle=color;c.lineWidth=w;c.stroke()
 }
 function ray(c,x,y,angle,length,width,color){
  const dx=cos(angle),dy=sin(angle);
  c.beginPath();c.moveTo(x-dy*width,y+dx*width);c.lineTo(x+dx*length,y+dy*length);
  c.lineTo(x+dy*width,y-dx*width);c.lineTo(x-dx*width*1.6,y-dy*width*1.6);
  c.closePath();c.fillStyle=color;c.fill()
 }
 function blade(c,a,q,light,edge){
  const k=(a.seq&1)?-1:1;
  c.save();c.scale(1,k);c.rotate(-.57+.23*q);
  c.translate(27*q,0);c.scale(.68+.43*out(q*3),max(.08,1-q));
  stroke(c,'M-88 4Q-12 -27 98 7Q12 -4 -88 4',edge,dark,2);
  stroke(c,'M-77 3Q-4 -19 98 7Q23 -9 -77 3',light,white,1.3);
  stroke(c,'M-91 5Q-6 -9 97 7Q15 -1 -91 5',white);
  stroke(c,'M-67 -5Q-25 -21 30 -14Q-16 -18 -67 -5',light);
  if(a.rank){
   c.rotate(.96);
   stroke(c,'M-62 -3Q-6 -9 75 2Q-2 6 -62 -3',light,edge,2);
   stroke(c,'M-56 -3L75 2 1 2Z',white)
  }
  c.restore()
 }
 function fists(c,a,q,light,edge){
  const r=16+32*out(q);
  c.save();c.rotate(-.12);
  // Pressure lines lead from the fist to the expanding edge.
  for(let i=-1;i<=1;i++){
   ray(c,-7,i*8,PI+i*.16,(1-q*.6)*48,2.5,edge);
   ray(c,-7,i*8,PI+i*.16,(1-q*.6)*42,1.25,white)
  }
  arc(c,r+8,-1.03,1.08,light,2.2,1.22);
  arc(c,r+13,-.69,.72,white,1.55,1.18);
  for(let i=0;i<3;i++){
   c.save();c.translate(i*10-15,0);
   arc(c,r-i*5,-1.66,1.65,i===2?white:light,3-i*.55,.96);
   c.restore()
  }
  for(let i=-2;i<=2;i++){
   const angle=i*.73;
   c.save();c.rotate(angle);c.translate(4+16*out(q),0);c.scale(.89-q*.62,.89-q*.62);
   stroke(c,'M-12 0L4 -7 35 -14 16 -4 41 2 13 4 23 10 0 6Z',edge,dark,1.6);
   stroke(c,'M-8 0L23 -9 8 -2 30 2 0 3Z',light);
   c.restore()
  }
  c.restore()
 }
 function arrow(c,a,q,light,edge){
  c.save();c.rotate(-.1+(a.seq%3)*.07);c.translate(q*8,0);
  const radius=10+24*out(q);
  arc(c,radius,-1.16,1.1,white,2);
  arc(c,radius,1.89,4.48,light,2.5);
  for(let j=-1;j<=1;j++){
   ray(c,0,j*8,PI+j*.14,j?48:84,j?2:3.2,edge);
   ray(c,0,j*8,PI+j*.14,j?43:80,1,light)
  }
  c.scale(1,1-.6*q);
  stroke(c,'M-12 0L-18 -11 21 -3 74 0 21 3 -18 11Z',edge,dark,1.4);
  stroke(c,'M-15 -8L73 0 -15 8 6 0Z',light);
  stroke(c,'M-21 0L2 -2 76 0 2 2Z',white);
  c.restore()
 }
 function sigil(c,a,q,light,edge){
  const r=18+18*out(q);
  c.save();c.rotate(.8*q);c.scale(r/32,r/32);
  arc(c,32,0,tau,light,1.6);
  arc(c,27,.2,2.9,white,1.3);arc(c,27,PI+.2,PI+2.9,white,1.3);
  for(let i=0;i<4;i++){
   stroke(c,'M0 -49L7 -27 0 -16 -7 -27Z',edge,light,2);
   stroke(c,'M0 -42L3 -29 0 -24 -3 -29Z',white);
   stroke(c,'M12 -19L19 -19 19 -12',null,white,2);
   c.rotate(PI/2)
  }
  c.restore()
 }
 const marks=[blade,sigil,arrow,fists];
 function paint(c,a,elapsed,compact,grade=0,distant=false){
  const {style,seq,sign,rank,weight}=a;
  const colors=grade?Burst27.tone(a):a.tone;
  const [light,edge]=rank?a.tone:colors;
  const q=sat(elapsed/duration),pulse=sat(elapsed/.145),d=out(q);
  const sz=weight*(compact?.8:1);
  c.save();c.translate(a.x,a.y);c.scale(sign*sz,sz);
  c.globalAlpha*=(1-q*q)*(screenShake?1:.84);
  if(distant)c.globalAlpha*=.52;
  if(grade)Burst27.paint(c,a,q,grade,colors);
  if(pulse<1){
   c.save();c.globalAlpha*=(1-pulse*pulse)*(grade?.91:1);
   if(!grade&&!compact&&style!==4){
    const g=c.createRadialGradient(0,0,0,0,0,46);
    g.addColorStop(0,light+'de');g.addColorStop(.45,edge+'76');g.addColorStop(1,edge+'00');
    c.fillStyle=g;c.fillRect(-46,-46,92,92)
   }
   if(grade&&style===1){
    c.save();c.scale(.71,.71);c.globalAlpha*=.86;
    sigil(c,a,pulse,light,edge);c.restore()
   }else if(style!==4)marks[style](c,a,pulse,light,edge);
   c.rotate(.28+seq%3*.27);
   const w=(1-pulse*.6)*(style===3?.76:.9);c.scale(w,w);
   stroke(c,'M-33 0L-8 -6 -11 -18 -2 -10 0 -32 5 -9 20 -14 9 -4 32 0 9 5 15 16 5 9 1 29 -5 8 -21 19 -11 4Z',light,edge,1.6);
   stroke(c,'M-25 0L-5 -4 0 -25 4 -4 25 0 5 3 0 25 -4 4Z',white);
   c.restore()
  }
  const n=grade?0:compact?4:style===4?5:9+rank*3;
  for(let i=0;i<n;i++){
   const h=seq*.49+i*2.397;
   const dist=16+(.70+.28*cos(h*5))*(53+rank*11)*d;
   const x=cos(h)*dist+16*d,y=sin(h)*dist-15*q+27*q*q;
   const l=(1-q)*(10+7*cos(4*h)),w=(1-q)*(i%3?1.55:2.7);
   ray(c,x,y,h,l,w+1-q,edge);
   ray(c,x,y,h,l*.92,w*.68,i%3?light:white)
  }
  c.restore()
 }
 function draw(c){
  const r=scenes.get(sc);if(!r)return;
  const t=sc.elapsed||0;prune(r,t);
  if(!r.list.length)return;
  c.save();c.lineCap=c.lineJoin='round';
  const own=window.Burst27?.quality()||0,ally=window.Burst27?.quality(true)||0;
  const mask=own||ally?Burst27.select(r.list,own,ally,visible):0;
  for(let j=0;j<r.list.length;j++){
   const a=r.list[j];if(!visible(a.x,a.y))continue;
   const grade=a.remote?ally:own,detailed=mask&(1<<j);
   const quiet=!!grade&&!detailed&&a.style!==4;
   paint(c,a,t-a.start,r.list.length>6||quiet,detailed?grade:0,quiet)
  }
  c.restore()
 }
 return {hit,recoil,followThrough,camera,draw,paintSample:paint}
})();
