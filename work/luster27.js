'use strict';
// Analytic, seekable particles. Drawing never consumes the combat random stream.
// All lengths are expressed in the same 1280 x 720 coordinates as the attack.
window.Luster27=(()=>{
 const {PI,sin,cos,abs,max,min,imul,round,floor}=Math,TAU=PI*2,white='#fffce7';
 const sat=x=>min(1,max(0,x)),frac=x=>x-floor(x);
 const palette={
  ice:['#77e4ff','#bdaaff'],water:['#52ceff','#8effef'],fire:['#ff6436','#ffda54'],
  thunder:['#ac86ff','#65efff'],wind:['#68ffb2','#d8ff85'],earth:['#ffac59','#ffe382'],
  shadow:['#d786fa','#ff8bb7'],light:['#ffe076','#ffac65']
 };
 const core=['#57ebcd','#b979ff','#8ecaff','#ff8b41'];
 const flares=new Map(),patterns=new Map(),after=new WeakMap();
 let active=null;
 const rgb=/^#[0-9a-f]{6}$/i;
 function level(remote){
  return typeof Display18!=='undefined'&&Display18.effects?Display18.effects(remote):remote?1:2
 }
 // When superimposed attacks or a boss warning are present, keep the silhouette
 // but lower the extra dust, light spread and opacity. Never lower simulation rate.
 function quality(remote=false){
  const k=level(remote);return k===2?1:k===1?.4:0
 }
 function begin(room){
  const casts=room.fx.length,bolts=room.shots.length;
  const danger=room.marks.some(a=>!a.hit)||room.mobs.some(m=>m.boss&&m.attack>0)||
   room.raid?.cast||room.realm20?.trap;
  active={room,danger:!!danger,crowd:casts>=6||bolts>=12,local:0,remote:0,missiles:0,others:0}
 }
 function sprite(col){
  let tile=flares.get(col);if(tile)return tile;
  if(typeof document==='undefined'||!document.createElement)return null;
  tile=document.createElement('canvas');tile.width=tile.height=96;
  const g=tile.getContext('2d');if(!g||!g.createRadialGradient)return null;
  const a=g.createRadialGradient(48,48,0,48,48,48);
  a.addColorStop(0,col+'f0');a.addColorStop(.17,col+'ae');a.addColorStop(.46,col+'50');
  a.addColorStop(.75,col+'15');a.addColorStop(1,col+'00');
  g.fillStyle=a;g.fillRect(0,0,96,96);
  if(flares.size>=48)flares.delete(flares.keys().next().value);
  flares.set(col,tile);return tile
 }
 function glow(c,x,y,rx,ry,col,a=1){
  if(!(rx>0&&ry>0&&a>.002)||!Number.isFinite(x+y+rx+ry))return;
  const tile=sprite(rgb.test(col)?col:white);if(!tile)return;
  const alpha=c.globalAlpha;
  c.globalAlpha=alpha*min(1,a);
  c.drawImage(tile,x-rx,y-ry,2*rx,2*ry);c.globalAlpha=alpha
 }
 function star(c,x,y,r,angle=0,col=white,a=1){
  if(!(r>.35&&a>.002)||!Number.isFinite(x+y+r+angle))return;
  const u=cos(angle)*r,v=sin(angle)*r,alpha=c.globalAlpha;
  c.globalAlpha=alpha*min(1,a);c.fillStyle=col;
  c.beginPath();c.moveTo(x+u,y+v);
  c.lineTo(x+.16*u-.12*v,y+.16*v+.12*u);c.lineTo(x-.74*v,y+.74*u);
  c.lineTo(x-.16*u-.12*v,y-.16*v+.12*u);c.lineTo(x-u,y-v);
  c.lineTo(x-.16*u+.12*v,y-.16*v-.12*u);c.lineTo(x+.74*v,y-.74*u);
  c.lineTo(x+.16*u+.12*v,y+.16*v-.12*u);c.closePath();c.fill();c.globalAlpha=alpha
 }
 function rand(seed,n){
  let h=imul(seed^imul((n*4096)|0,0x9e3779b1),0x21f0aaad);
  h=imul(h^(h>>>16),0x735a2d97);
  return ((h^(h>>>15))>>>0)/4294967296
 }
 function pattern(e){
  const id=e.id??e.i??0,name=e.name||'';
  let a=patterns.get(e.job+':'+name);
  if(a&&a.id===id&&a.element===e.element)return a;
  let seed=73+e.job*151+id*167;
  for(let i=0;i<name.length;i++)seed=(imul(31,seed)+name.charCodeAt(i))>>>0;
  const colors=palette[e.element]||[core[e.job],white];
  a={id,seed,element:e.element,ink:colors[0],accent:colors[1],rand:n=>rand(seed,n)};
  if(patterns.size>=240)patterns.clear();
  patterns.set(e.job+':'+name,a);return a
 }
 function stamp(c,e,q){
  const a=pattern(e);
  return {...a,t:sat(e.t),r:e.range>0?e.range:112,q,low:q<.6,
   glow:(...args)=>glow(c,...args),star:(...args)=>star(c,...args)}
 }
 function inView(e,r){
  return !active||abs(e.x-active.room.cam-640)<r+822&&abs(e.y+(active.room.lift||0)-360)<860
 }
 function fade(c,t,q,remote,preview){
  c.globalAlpha*=sat(t*18)*sat((1-t)*6.7)*(q<.6?.72:1)*(remote?.85:1)*
   (!preview&&active?.danger?.68:1)
 }
 // A brushstroke tapers to a point in its direction of motion.
 function streak(c,x,y,u,v,w,col){
  c.fillStyle=col;c.beginPath();c.moveTo(x-u*w,y-v*w);
  c.lineTo(x-v,y+u);c.lineTo(x+u*1.75,y+v*1.75);c.lineTo(x+v,y-u);c.closePath();c.fill()
 }
 function mote(c,v,x,y,r,theta,i){
  if(r<.25)return;
  const u=cos(theta)*r,w=sin(theta)*r,col=i%3?v.ink:v.accent;
  if(i%6===0){star(c,x,y,2.95*r,theta,white);return}
  switch(v.element){
   case 'ice':case 'shadow':
    streak(c,x,y,u,w,3.3,col);if(r>1.2)streak(c,x+.3*u,y+.3*w,u*.45,w*.45,2,white);break;
   case 'wind':case 'fire':
    c.fillStyle=col;c.beginPath();c.moveTo(x-u*2.6,y-w*2.6);
    c.quadraticCurveTo(x+2*w,y-2*u,x+2*u,y+2*w);
    c.quadraticCurveTo(x-w*1.4,y+u*1.4,x-u*2.6,y-w*2.6);c.fill();break;
   case 'water':
    c.strokeStyle=col;c.lineWidth=max(.75,r*.45);c.beginPath();c.arc(x,y,r*1.35,0,TAU);c.stroke();
    c.fillStyle=white;c.fillRect(x-r*.6,y-r*.8,r*.86,r*.64);break;
   case 'earth':case 'thunder':streak(c,x,y,u*.7,w*.7,5.5,i%2?col:white);break;
   default:star(c,x,y,r*2.3,theta,col)
  }
 }
 // Inward motion runs before the first beat. Put the convergence behind the actor.
 function windup(c,e,preview=false){
  if(e.type==='contact'||!(e.t>0&&e.t<.65)||!(e.job>=0&&e.job<4))return;
  const q=quality();if(!q||!preview&&!inView(e,126))return;
  const at=max(.18,min(.48,e.tech23?.times?.[0]??.3));
  const f=sat(e.t/(at+.11));if(f>=1)return;
  const v=stamp(c,e,q),power=v.id===0?.55:v.id>=25?1.23:1;
  const width=(e.type==='buff'?96:74)*power,s=sin(f*PI);
  c.save();c.translate(e.x,e.y);if(e.dir<0)c.scale(-1,1);
  c.globalAlpha*=s*min(1,power)*(v.low?.63:1);
  try{
   const x=e.type==='buff'?0:[29,31,23,25][e.job];
   glow(c,x,-44,width,width*.85,v.ink,.66);
   glow(c,x,0,width*1.51,11,v.accent,.5);
   const n=v.low?4:v.id>=25?15:9;
   for(let i=0;i<n;i++){
    const a=v.rand(i)*TAU+f*(i%2?1:-.66),z=frac(f+v.rand(i+43)*.68);
    const dx=cos(a),dy=sin(a),r=(.13+(1-z)*(.7+v.rand(i+38)*.46))*width;
    const px=x+dx*r,py=-44+dy*r*.66;
    mote(c,v,px,py,(1+v.rand(i+14)*1.33)*sin(PI*z),a+PI+.36,i);
    if(!v.low&&i%3===1){
     c.lineWidth=1.4;c.strokeStyle=v.accent+'ce';c.beginPath();c.moveTo(px,py);
     c.quadraticCurveTo(px+dx*11,py+dy*9,px+dx*20+dy*4,py+dy*14-dx*4);c.stroke()
    }
   }
  }finally{c.restore()}
 }
 // Telegraph accents use precisely the same phase offsets as the attack, including
 // reverse-order rain, staggered pillars and the return stroke of a travelling blade.
 function beats(c,e,v){
  const a=e.tech23;if(!a||e.type==='buff'||e.type==='shot'||e.special24)return;
  const {shape,times}=a;
  for(let i=0;i<times.length;i++){
   const dt=(v.t-times[i])*(e.dur||.55);
   if(dt<-.065||dt>.235)continue;
   const h=sat((dt+.065)/.3),peak=sin(PI*Math.sqrt(h)),area=Tech23.area(e,i);
   const x=(area.x-e.x)*e.dir,y=area.y-e.y;
   if(!Number.isFinite(x+y)||abs(x)>1800||abs(y)>1000)continue;
   const radial=shape==='ring'||shape==='pull',rise=shape==='rise',tall=shape==='pillar'||shape==='rain';
   const w=min(area.rx,radial?270:tall?92:164),sy=y-(tall?1:34);
   const count=round(v.q*(v.id?12:6)/max(1,times.length*.39))+2;
   if(tall&&!v.low)glow(c,x,sy-52,31,116,v.ink,.43*peak);
   if(h<.7)glow(c,x,sy,w*.9,17,v.accent,.40*peak);
   const z=1-(1-h)**2;
   for(let k=0;k<count;k++){
    const j=i*53+k+240,f=v.rand(j),u=v.rand(j+100),ang=f*TAU+i;
    const radius=shape==='pull'?1-.77*z:.38+z*.60;
    const dx=radial?cos(ang)*radius*w:(2*f-1)*w*(.78+.5*z);
    const dy=radial?sin(ang)*w*radius*.31:0;
    const height=(15+u*(tall?108:rise?88:56))*z;
    const drop=h*h*(tall?36:30);
    const px=x+dx+sin(ang+v.t*3)*z*8,py=sy+dy-height+drop;
    mote(c,v,px,py,peak*(.82+v.rand(j+81)*1.7),-PI*.5+.82*(f-.5)+h*(u-.5)*3,j)
   }
  }
 }
 // Shed light from moving props as well as from the impact. Use their actual
 // locations so a deflected orb or a returning sword carries its dust with it.
 function shimmer(c,e,v){
  if(v.low||!v.id||e.type==='buff'||e.fromSect)return;
  const {t,r,rand}=v,shape=e.tech23?.shape,d=e.dir<0?-1:1;
  const age=t*e.dur;
  const balls=e.volts24?.balls,rods=e.f24?.rods,past=e.job===0&&v.id===6?e.past:null;
  const orbit=shape==='ring'||shape==='pull'||e.type==='nova'||e.type==='vortex';
  const down=shape==='rain'||e.type==='sky'||e.type==='rain',shoot=e.type==='shot';
  const n=shoot?10:v.id>=25?34:e.special24?29:19;
  const extent=min(r,630),s=sin(PI*t);
  c.save();c.globalAlpha*=min(1,s*2.4);
  for(let i=0;i<n;i++){
   const k=650+7*i,w=rand(k),u=rand(k+1),f=rand(k+2),speed=1.3+rand(k+3)*1.4;
   const z=frac(age*speed+w),b=sin(PI*z),a=TAU*u+age*(i%2?1:-1)*.78;
   let x,y,angle=-PI*.5+.55*(f-.5);
   if(balls?.length){
    const o=balls[i%balls.length];if(o.phase===2&&e.volts24.clock-o.blast>.27)continue;
    const size=(o.phase===2?o.radius:27)*(1+z*.86);
    x=(o.x-e.x)*d+cos(a)*size;y=o.y-e.y+sin(a)*size*.84;angle=a
   }else if(past?.length){
    const o=past[max(0,past.length-1-floor(z*past.length))];
    x=(o.x-e.x)*d+cos(a)*(26+32*z);y=o.y-e.y+sin(a)*(42+41*z);angle=a-PI/2
   }else if(rods?.length){
    const o=rods[i%rods.length],dt=age-o.at;if(dt<0||dt>.82)continue;
    const h=sat((dt-.39)/.43);
    x=(o.x-e.x)*d+(i%2?1:-1)*(22+u*33+h*62);
    y=o.y-e.y-11-(dt<.4?(1-dt/.4)*161+z*87:sin(h*PI)*(34+u*91));
    angle=dt<.4?PI/2:a
   }else if(orbit){
    const radius=(.66+.43*f)*min(extent,330)*(shape==='pull'?1-.66*z:.48+.52*s);
    x=(shape==='pull'?.54*extent:0)+cos(a)*radius;
    y=-14+sin(a)*radius*.22-z*(48+104*w);angle=a+PI*.5
   }else{
    const height=down?245:shape==='pillar'?165:72+54*f;
    const offset=shoot?80:extent*min(1,.18+2.2*t);
    x=17+u*offset+sin(a)*(13+z*18);y=-16-(down?1-z:z)*height;
    if(down)angle+=PI
   }
   const size=b*(.88+rand(k+4)*1.87);
   if(i%5===0){
    glow(c,x,y,9*size,6*size,v.ink,b*.8);
    star(c,x,y,3*size,age*.91+u,white,b)
   }else mote(c,v,x,y,size,angle,i+61)
  }
  c.restore()
 }
 function cast(c,e,remote=false,preview=false){
  if(!(e.t>0&&e.t<1)||e.type==='contact'||!(e.job>=0&&e.job<=3))return;
  const painter=[window.Blade27,window.Rune27,window.Bow27,window.Fist27][e.job];
  let q=quality(remote);if(!q||!preview&&!inView(e,e.range||120))return;
  if(!preview&&active){
   const n=remote?++active.remote:++active.local;
   if(n>(remote?6:8))return;
   if(active.crowd||n>(remote?2:3))q=min(q,.4)
  }
  const v=stamp(c,e,q);
  c.save();c.translate(e.x,e.y);if(e.dir<0)c.scale(-1,1);
  c.lineCap='round';c.lineJoin='round';fade(c,v.t,q,remote,preview);
  try{
   if(painter){c.save();try{painter(c,e,v)}finally{c.restore()}}
   shimmer(c,e,v);beats(c,e,v)
  }finally{c.restore()}
 }

 // Static-length helixes are clipped to distance actually travelled on launch.
 function flight(c,b,time,remote=false,preview=false){
  if(!(b.job>=0&&b.job<4)||!(b.life>0||remote||preview))return;
  let q=quality(remote);if(!q||!preview&&!inView(b,148))return;
  if(active&&!preview){
   const n=remote?++active.others:++active.missiles;
   if(n>(remote?8:14))return;
   if(n>4||active.crowd)q=.4
  }
  const col=rgb.test(b.color)?b.color:core[b.job],r=b.r||9,arrow=b.job===2;
  const age=b.age27??(b.cast23?b.cast23.range/900-b.life:.18);
  const l=min(b.i?168:117,18+max(0,age)*900),phase=(b.age27??time)*(arrow?15:21)+(b.i||0)*.47;
  const n=q<.6?4:b.i?12:7;
  c.save();c.translate(b.x,b.y);c.rotate(Math.atan2(b.vy,b.vx));c.lineCap='round';
  try{
   c.globalAlpha*=q<.6?.62:.94;
   glow(c,-l*.27,0,l*.72,r*1.34,col,.52);
   for(let j=-1;j<=1;j+=2){
    const h=j*(arrow?10:18),f=cos(phase),g=sin(phase);
    c.fillStyle=col+'81';c.beginPath();c.moveTo(-5,0);
    c.bezierCurveTo(-l*.31,h*f*2.6,-l*.46,-h*g*2.3,-l,h*(g+f*.45));
    c.bezierCurveTo(-l*.48,-h*g*1.86+j*3,-l*.35,h*f*2.15+j*3,-14,j*4);
    c.fill()
   }
   const seed=74+(b.i||0)*37+b.job*269;
   for(let j=0;j<n;j++){
    const z=frac(time*3.8+rand(seed,j)),h=sin(PI*z),x=-13-z*l;
    const y=(j%2?-1:1)*(r*.4+sin(z*3+phase)*5+rand(seed,40+j)*z*24);
    if(j%4===0)star(c,x,y,6*h,phase*.14,j%8?col:white);
    else streak(c,x,y,h*(.55+rand(seed,30+j)),h*sin(phase+j)*.25,6,j%3?col:white)
   }
   glow(c,0,0,r*2.25,r*1.56,col,.65)
  }finally{c.restore()}
 }
 // Release motes have no scene actors, targets or damage. Keep a bounded list of
 // tiny descriptors, not finished effects with references into the old encounter.
 function finish(room,e){
  if(!quality()||e.type==='contact'||e.fromSect||!(e.job>=0&&e.job<4))return;
  let list=after.get(room);if(!list){list=[];after.set(room,list)}
  if(list.length===7)list.shift();
  const {x,y,dir,id,job,type,range,name,element}=e;
  list.push({x,y,dir,id,job,type,range,name,element,shape:e.tech23?.shape,at:room.elapsed})
 }
 function embers(c,e,age,preview=false){
  const q=quality(),d=e.id===0?.19:e.id>=25?.52:.38;
  if(!q||age<0||age>=d||!preview&&!inView(e,e.range||100))return;
  const t=age/d,v=pattern(e),n=round((e.id===0?7:e.id>=25?29:18)*(q>.6?1:.44));
  const shape=e.shape||e.tech23?.shape;
  const radial=shape==='ring'||shape==='aura'||e.type==='buff'||e.type==='nova';
  const r=e.type==='shot'?63:min(e.range||90,420);
  c.save();c.translate(e.x,e.y);if(e.dir<0)c.scale(-1,1);
  c.globalAlpha*=.82*(1-t)**1.6*(q<.6?.75:1);
  try{
   for(let i=0;i<n;i++){
    const a=TAU*v.rand(i),w=v.rand(i+77),h=v.rand(i+131);
    const x=(radial?cos(a)*(.4+.49*w):.05+.95*w)*r+sin(a+t*2)*t*33;
    const y=-18-61*h+(radial?sin(a)*r*.25:0)-t*(31+74*w)+t*t*(v.element==='earth'?122:39);
    mote(c,v,x,y,(.68+1.45*v.rand(i+2))*(1-t*.59),a+t*1.76,i+1)
   }
  }finally{c.restore()}
 }
 function residue(c,room){
  const list=after.get(room);if(!list)return;
  while(list.length&&room.elapsed-list[0].at>.53)list.shift();
  for(const e of list)embers(c,e,room.elapsed-e.at)
 }
 function soul(c,p,f){
  const q=quality();if(!q)return;
  const k=f.k,u=sat(f.t/f.dur),pow=sin(PI*u),color=['#ffbd46','#5ffbd4','#de9bff'][k];
  const r=k===0?45+505*(1-(1-min(1,u*2.6))**3):k===1?72:92;
  c.save();c.translate(k?p.x:f.x,k?p.y-44:f.y);c.globalAlpha*=min(1,u*11,(1-u)*4.7);
  try{
   const n=round([56,18,29][k]*q);
   for(let i=0;i<n;i++){
    const a=TAU*(i/n+rand(893,i)*.02)+u*[.62,6,-2][k];
    const z=frac(i*.6467+u*(k===1?2:1)),h=sin(PI*z);
    const x=cos(a)*r*(.79+rand(70,i)*.35),y=sin(a)*r*(k===1?.54:.25)+(k===0?19:k===2?-50:34);
    const v=y-z*[140,88,151][k];
    if(i%3===0){
     star(c,x,v,(3+4*pow)*h,a,white);
     glow(c,x,v,10,16,color,.8*h)
    }else streak(c,x,v,cos(a)*h*.3,-h*1.37,3.9,color)
   }
   if(k===2){
    const y=-76-38*u;
    for(let i=-1;i<2;i+=2){
     glow(c,i*69,y,49,10,color,.8);
     star(c,i*69,y,11+pow*6,PI/2,white)
    }
   }
  }finally{c.restore()}
 }
 return {begin,cast,windup,flight,finish,embers,residue,soul,quality,glow,star}
})();
