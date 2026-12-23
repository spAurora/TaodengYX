/* 桃灯夜行 · 武学演武。坐标、命中进度和目标由战斗系统给出。 */
window.Flourish=(()=>{
'use strict';
const {sin,cos,PI,max,min,abs,floor,atan2,pow}=Math,TAU=2*PI;
const pathCache=new Map(),ink='#18223e',snow='#fffef5',sun='#ffe783',cinnabar='#d62f32';
const tones={
 ice:['#89eaff','#e1ffff','#329ce6','#193ba3'],thunder:['#ccacff','#ffedff','#9558ff','#34237c'],
 fire:['#ff855b','#fff3a9','#ff4c24','#9e1029'],wind:['#84f8bc','#ecffbf','#24cc98','#116a68'],
 light:['#ffe892','#fffddd','#ffbd42','#9f5525'],shadow:['#cd96ee','#f6cbff','#904acd','#41135c'],
 earth:['#efb468','#fff3ae','#cd712d','#68302e'],water:['#70caff','#cefff7','#298bfa','#164693']
};
const base=['water','thunder','wind','fire'],trim=['#68ffdc','#ff8950','#cbff91','#ffcb4b'];
let g,job,id,el,t,r,hue,lit,deep,border,accent,phase,count,beat,peak,heat,hitNum,age,cast;
const clip=v=>min(1,max(0,v)),fract=n=>n-floor(n),rnd=i=>fract((i+1.71)*.61803398875+phase);
function smooth(v){v=clip(v);return v*v*(3-2*v)}
const rise=(v,a,b)=>smooth((v-a)/(b-a));
const quick=v=>1-pow(1-clip(v),3);
function setTheme(e,j){
 job=min(3,max(0,j|0));id=(e.id??e.i??0)|0;
 el=Object.hasOwn(tones,e.element)?e.element:base[job];
 [hue,lit,deep,border]=tones[el];
 if(/^#[0-9a-f]{6}$/i.test(e.color))hue=e.color;
 accent=trim[job];phase=fract((id+1)*.382+job*.187);
}
function at(x,y,a=0,s=1,h=s){
 g.save();g.translate(x,y);if(a)g.rotate(a);if(s!==1||h!==1)g.scale(s,h)
}
const pop=()=>g.restore();
function alpha(v){g.globalAlpha*=clip(v)}
function path(str,f,e,w=1){
 let p=pathCache.get(str);if(!p){p=new Path2D(str);pathCache.set(str,p)}
 if(f){g.fillStyle=f;g.fill(p)}if(e){g.strokeStyle=e;g.lineWidth=w;g.stroke(p)}
}
const stroke=(s,e,w=1)=>path(s,null,e,w);
function dot(x,y,w,h,f,e,n=1){
 g.beginPath();g.ellipse(x,y,w,h,0,0,TAU);
 if(f){g.fillStyle=f;g.fill()}if(e){g.strokeStyle=e;g.lineWidth=n;g.stroke()}
}
function grad(x1,y1,x2,y2,...colors){
 const q=g.createLinearGradient(x1,y1,x2,y2);
 for(let i=0;i<colors.length;i++)q.addColorStop(i/(colors.length-1),colors[i]);return q
}
function glow(x,y,w,h,col=hue,k=.63){
 if(w<.1||h<.1)return;
 at(x,y,0,w,h);alpha(k);
 const q=g.createRadialGradient(0,0,0,0,0,1);
 q.addColorStop(0,col);q.addColorStop(.37,col+'72');q.addColorStop(1,col+'00');
 g.fillStyle=q;g.fillRect(-1,-1,2,2);pop()
}
function ray(x,y,a,w,h,col=snow){
 at(x,y,a,w,h);path('M-1 0L-.19 -.14L0 -1L.15 -.18L1 0L.16 .12L0 1L-.18 .15Z',col);pop()
}
function line(x,y,u,v,col,w=1.5){
 g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()
}
function arc(x,y,w,h,a,b,col,n){
 g.beginPath();g.ellipse(x,y,max(0,w),max(0,h),0,a,b);g.strokeStyle=col;g.lineWidth=n;g.stroke()
}
// 双层笔锋。低透明度的影色托住亮边，避免雪地中只剩白色。
function ribbon(x,y,u,v,h,f,w,k=1){
 const dx=u-x,dy=v-y;
 g.save();alpha(k);g.beginPath();g.moveTo(x,y);
 g.bezierCurveTo(x+dx*.32,y+dy*.25+h,x+dx*.71,v-dy*.25+f,u,v);
 g.bezierCurveTo(x+dx*.68,v-dy*.22+f+w*.74,x+dx*.33,y+dy*.2+h+w,x,y);
 g.fillStyle=grad(x,y,u,v,deep+'00',hue+'b7',lit,snow);g.fill();g.restore()
}
// 元素微粒自带轮廓。主体沿职业分型，尾迹与击中碎片按五行变化。
function mote(x,y,a,s,k=1){
 if(k<.035||s<.04)return;
 at(x,y,a,s);alpha(k);
 switch(el){
  case 'ice':
   path('M-9 0L-1 -4L8 -1L2 4Z',hue,border,.9);
   path('M-9 0L-1 -4L8 -1L3 0Z',snow);
   stroke('M-2 -2L2 2',deep,.8);break;
  case 'thunder':
   path('M-12 2L0 -5L-1 -1L11 -4L-3 5L-2 1Z',lit,deep,1.1);break;
  case 'fire':
   path('M-14 0Q-7 1 -8 -4L-2 -2Q2 -8 8 -1Q8 6 -4 4L-2 2Z',deep,hue,1.1);
   path('M-4 0Q2 -2 5 0L3 3Z',sun);break;
  case 'wind':
   path('M-10 3Q-1 -7 9 -2Q2 7 -10 3Z',hue,border,.95);stroke('M-6 2L5 -1',lit,.95);break;
  case 'light':
   ray(0,0,.12,10,7,lit);ray(0,0,.92,5,4,snow);break;
  case 'shadow':
   path('M-11 -4Q-2 -8 4 -2L9 -4L6 1L8 5L-3 4L-10 8L-5 1Z',border,hue,1);
   dot(1,0,2,1.3,snow);break;
  case 'earth':
   path('M-7 -3L1 -6L7 -1L4 5L-3 5Z',deep,border,1.15);
   path('M-7 -3L1 -6L7 -1L0 1Z',lit);break;
  default:
   path('M-10 0Q0 -6 5 -3Q10 2 4 4Q0 5 -10 0Z',hue+'b5',lit,1.15);
   dot(3,-2,1.5,1,snow)
 }
 pop()
}
function spray(x,y,n,w,h,q,dir=0,arc=TAU,size=1){
 if(q<=0||q>=1)return;
 for(let i=0;i<n;i++){
  const a=dir+((i+.3+rnd(i)*.44)/n-.5)*arc;
  const d=(.58+.46*rnd(i*5))*quick(q);
  const px=x+w*d*cos(a),py=y+h*d*sin(a)+q*q*h*(el==='earth'?.45:.1);
  mote(px,py,a+q*(rnd(i)*3-1.5),size*(.63+.43*rnd(i+2))*(1-.43*q),1-smooth(q))
 }
}
// 四套武器剪影均朝右，原点在锋刃前端。
function sword(){
 path('M-74 -4L-21 -6L0 0L-19 7L-74 4Z',grad(-56,-6,-56,7,snow,lit,hue,deep),border,1.8);
 path('M-72 -1L-18 -1L-2 0L-34 3L-72 2Z',deep);
 stroke('M-61 -3L-20 -5L-6 -2',snow,1.4);
 path('M-71 -3L-97 -3L-96 4L-72 3Z',border,accent,1.5);
 path('M-73 -5L-66 -14L-75 -11L-80 -4L-80 4L-74 12L-66 15L-73 4Z',sun,border,1.8);
 dot(-75,0,4,4,hue,ink,1.7);
 stroke('M-91 -2L-87 2M-87 -2L-83 2',accent,1.5);
 path('M-98 -2Q-106 4 -118 -3L-114 1L-120 5Q-106 9 -95 2Z',accent,border,1)
}
function paper(){
 path('M-45 -13L-6 -12L1 12L-37 13L-44 9L-41 4L-47 0Z',grad(-18,-13,-18,13,lit,'#ffefb1','#ffa742'),border,1.7);
 stroke('M-40 -9L-9 -9L-5 9H-37',cinnabar,1.4);
 stroke('M-13 -6V5M-17 -4V4L-19 -2L-23 5L-26 -5L-30 3L-34 -4M-14 0H-37',cinnabar,2.2);
 path('M-4 -10L9 -3L1 1L9 6L-1 11L-9 0Z',hue,border,1.5);dot(0,0,2.8,2.3,snow)
}
function arrow(){
 path('M-117 0L-88 -2L-15 -3L-9 0L-16 3L-87 2Z',lit,border,1.6);
 for(const side of [-1,1]){
  at(-22,0,0,1,side);
  path('M-16 -14L23 0L-3 0L-13 -6L-6 -6Z',grad(0,-12,0,1,deep,hue,lit),border,1.45);
  path('M-50 -2L-71 -12L-86 -12L-78 -8L-93 -9L-82 -1Z',accent,border,1.2);
  stroke('M-63 -3L-71 -9M-72 -3L-79 -7',snow,1.3);pop()
 }
 dot(-18,0,3.3,3.3,sun,border,1.35)
}
function gauntlet(){
 path('M-64 -14L-43 -18L-31 -23L-8 -19L-2 -12L1 6L-11 18L-38 19L-67 12Z',grad(-30,-19,-30,21,lit,hue,deep,border),ink,2.35);
 path('M-63 -11L-69 -22L-52 -17L-39 -20L-41 11L-53 20L-67 18Z',grad(0,-18,0,17,sun,accent,'#b24629'),border,1.8);
 for(let i=0;i<4;i++){
  at(-8-abs(i-1.5)*1.8,-13+i*8,.1*(i-1),1);
  path('M-10 -4H2L6 0L3 5H-8L-11 2Z',i===1?lit:hue,border,1.6);pop()
 }
 path('M-35 1L-20 -4L-10 7L-19 14L-33 10Z',hue,border,1.9);
 stroke('M-56 -14L-46 -5L-58 4L-48 14M-35 -14L-24 -17',lit,2)
}
const weapons=[sword,paper,arrow,gauntlet];
function weapon(x,y,a,size,k=1){
 if(size<.04||k<.03)return;
 at(x,y,a,size);alpha(k);weapons[job]();pop()
}
function emblem(x,y,a,s,mode=job){
 at(x,y,a,s);
 if(mode===0){
  path('M0 -13L6 1L1 9L-5 2Z',lit,border,1.4);path('M0 -10L4 2L0 7Z',accent);
  stroke('M-10 -1L0 6L10 -1M0 5V12',hue,2.3)
 }else if(mode===1){
  path('M0 -14L12 -1L1 14L-12 1Z','#782541',lit,1.5);
  stroke('M-6 -2L4 -4L0 0L5 1L-1 6M0 -8V9',sun,1.9)
 }else if(mode===2){
  path('M-7 10L-5 -5L8 -12L6 -3L2 -1L6 -1L2 5Z',hue,border,1.45);stroke('M-10 12L5 -8',lit,1.9)
 }else{
  path('M-11 0L-5 -10H5L11 0L5 10H-5Z',deep,lit,1.5);stroke('M0 -6L5 0L0 5L-5 0Z',sun,2)
 }
 pop()
}
function orbit(x,y,w,h,q,n,s=1,k=.7){
 if(w<1||h<1)return;
 g.save();alpha(k);
 dot(x,y,w,h,null,hue,1.3);
 for(let i=0;i<n;i++){
  const a=q+i*TAU/n;
  arc(x,y,w*.93,h*.91,a+.035,a+4.22/n,lit,2.45);
  arc(x,y,w*1.04,h*1.05,a+.19,a+4.57/n,deep,1.7);
  emblem(x+cos(a)*w,y+sin(a)*h,a+PI*.5,s)
 }
 g.restore()
}
function sigil(x,y,s,q,k,core=true){
 if(k<=.01||s<1)return;
 at(x,y,q,s/50);alpha(k);
 dot(0,0,43,43,border+'29',hue,2.4);dot(0,0,49,49,null,lit,1.6);
 for(let i=0;i<8;i++){
  at(0,0,i*PI/4);stroke('M-8 -39L0 -34L8 -39M-6 -46H6',i%2?hue:lit,2.25);pop()
 }
 if(!core){pop();return}
 if(job===0)path('M-21 -19Q-37 26 23 19Q-7 41 -29 12Q-37 -5 -21 -19Z',lit);
 if(job===1)stroke('M0 -35L28 17H-28ZM0 35L-28 -17H28Z',accent,2);
 if(job===2)stroke('M-9 -31Q21 0 -9 31L-24 0ZM-26 0H30M18 -7L30 0L18 7',lit,2);
 if(job===3)stroke('M-31 1L-17 -26H16L30 0L16 25H-14ZM-24 -13L24 -13V13H-24Z',accent,2);
 if(job!==2)emblem(0,0,-q,1.46);
 pop()
}
// 不按渲染帧数积累粒子。图鉴可从任意时刻直接重绘，多段命中也沿用战斗时间轴。
const when=i=>cast.tech23?.times?.[i]??(.18+.47*i/max(1,count-1));
function pulseClock(){
 let n=0;while(n+1<count&&t>=when(n+1))n++;
 hitNum=n;age=t-when(n);
 beat=clip((t-when(0))/max(.16,when(count-1)-when(0)));
 const distance=min(abs(age),n<count-1?abs(t-when(n+1)):1);
 peak=1-smooth(distance/.086);
 heat=rise(t,0,.17)*(1-rise(t,count===1?.29:.67,.96));
}
// 近身范围中保留透明空隙，边缘只用冷暖两重弧线。
function scythe(x,y,a,w,h,flip,k,sharp=false){
 if(k<=.018)return;
 at(x,y,a,w/200,(flip?-1:1)*h/92);alpha(k);
 const shape=sharp?'M-6 -87Q168 -103 203 -14L171 -35Q186 -21 182 -3L163 -19Q101 -79 -6 -87Z':
  'M-8 -87C157 -99 263 -3 159 68C224 8 161 -66 -8 -87Z';
 path(shape,grad(4,-86,193,25,deep+'12',deep,hue,lit),border+'91',2);
 if(sharp){
  path('M28 -87Q158 -97 203 -14L178 -34Q138 -76 28 -87Z',snow);
  stroke('M62 -65L133 -43L106 -46L169 -18',hue,3)
 }else{
  path('M12 -87C175 -87 250 0 159 68C242 -13 127 -78 12 -87Z',snow);
  stroke('M45 -71Q193 -50 178 11M152 -71Q212 -40 209 -2',lit,2.1);
  stroke('M63 -94Q137 -91 175 -64',hue,2.8)
 }
 pop()
}
function wing(x,y,theta,s,k=1){
 at(x,y,theta,s);alpha(k);
 path('M7 0Q-19 1 -31 -20L-49 -46L-61 -49L-37 -49L-67 -75Q-30 -69 -10 -34L-3 -44L3 -18Z',
   grad(-49,-75,4,0,lit,accent,hue,deep),border,2.1);
 path('M2 -5Q-22 -14 -28 -32L-16 -26L-37 -48L-18 -39L-30 -55Q-6 -35 2 -5Z',snow);
 stroke('M-46 -58L-23 -39M-30 -31L-18 -16',lit,1.9);pop()
}
function groundBreak(x,y,q,w){
 if(q<=0||q>=1)return;
 at(x,y,0,quick(q*1.8)*w/162,.68);alpha(1-smooth(q));
 for(const sign of [-1,1]){
  at(0,0,0,sign,1);
  const crack='M0 0L33 -17L24 -6L63 -9L87 -21L97 -14L158 -22M57 -8L72 4L104 7M87 -19L71 -30L101 -34';
  stroke(crack,border,7.6);stroke(crack,hue,3.9);stroke(crack,lit,1.3);pop()
 }
 pop()
}
function stormFork(x,y,len,q,w=1){
 if(q<=0||q>=1)return;
 at(x,y,0,len/121,w);
 alpha(.72*(1-smooth(q)));
 const bolt='M0 0L31 -11L28 -3L52 6L60 -5L71 -3L88 -17L81 -3L121 -5M60 -5L69 -12L90 -16';
 stroke(bolt,deep,6.4);stroke(bolt,hue,3.6);stroke(bolt,snow,1.3);pop()
}
function flare(x,y,s,q,angle=.11){
 if(q<0||q>=1)return;
 const f=quick(q*3),v=1-smooth(q);
 at(x,y,angle,s);alpha(v);
 glow(0,0,38+27*f,34+16*f,deep,.79);
 ray(0,0,.03,36+28*f,24,lit);ray(0,0,.85,18,18+17*f,hue);
 ray(0,0,.08,24,31,snow);
 dot(0,0,8+f*33,8+f*29,null,lit,1.8);pop()
}
function origin(x,y,f){
 if(f<.025)return;
 const q=rise(t,0,.18);
 glow(x,y,43+q*18,50,hue,.32*f);
 if(job===1)sigil(x+43,y,22+q*8,t*2.7,f*.8);
 else if(job===2){
  wing(x+37,y,-.15-.22*peak,.55,.68*f);wing(x+37,y,.14+.22*peak,-.54,.67*f)
 }else if(job===3){
  at(x,y,.1,.48+.2*peak,1);alpha(.68*f);
  stroke('M-21 -14L0 -24L21 -12L21 12L1 23L-21 13Z',lit,2.5);pop()
 }else ray(x,y,t,8*f,26*f)
}
function fan(){
 const s=quick(t/.24),w=r*(.32+.68*s),h=min(141,53+r*.21);
 const opening=job===2?1.18:job===3?.83:1;
 const cx=22,cy=-49;
 origin(cx,cy,1-rise(t,.32,.73));
 // 先画张开的扇面。刃的路径比填色略宽，避免末端挤成一团。
 at(cx,cy,-.103,w/200,h/95);alpha(.76*heat);
 path('M0 0Q108 -17 161 -76Q216 -26 181 34L168 19L167 53Q107 -4 0 0Z',
    grad(0,0,192,0,deep+'00',hue+'12',deep+'49',hue+'58'));
 stroke('M24 -2Q101 -26 151 -78M18 1Q127 1 173 50',hue+'94',1.5);pop();
 if(job===0||job===3){
  for(let i=0;i<count;i++){
   const q=(t-when(i)+.15)/.49;if(q<0||q>1)continue;
   const v=rise(q,0,.34),k=v*(1-rise(q,.4,1));
   const f=i%2===0;
   const theta=(f?1:-1)*(-.17+.26*quick(q*2));
   scythe(7,cy-6,theta,w*(.75+.21*v-.049*(i%3)),h*(count>3?.82:1),f,k*(count>3?.78:1),job===3||el==='earth');
   if(job===3){
    const y=cy+(i%2===0?-12:18);
    weapon(w*(.46+.41*v),y-.12*h,-.08,.82+.23*v,k*.92);
    if(el==='thunder')stormFork(47,y,r*.8,q,1.4)
   }
   if(job===0&&id===20){
    const v1=i%3-1;
    weapon(w*(.48+.43*v),cy+v1*42-10,v1*.19,.86,k)
   }
  }
 }else{
  for(let i=0;i<count;i++){
   const q=clip((t-when(i)*.22)/.31),v=quick(q),k=rise(q,0,.26)*(1-rise(t,.52+.03*i,.88+.02*i));
   const a=(i/max(count-1,1)-.5)*opening;
   const x=cx+(w*.91-12)*v*cos(a*.6),y=cy-18*v+sin(a)*h*v*1.1;
   ribbon(cx,cy,x,y,-14*sin(a),-19*sin(a),job===1?14:7,k);
   if(job===1)weapon(x,y,a+q*.41,1.34,k);else weapon(x,y,a*.45-.07,.98,k);
   if(k>.09)mote(x+8,y,a,1,k)
  }
 }
 if(el==='earth')groundBreak(r*.65,-1,clip((t-.12)/.83),r*.35);
 spray(w*.63,cy-23,14,r*.4,h*.96,clip((t-.12)/.85),0,3.77,1.08)
}
function beam(lunge=false){
 const q=quick(t/.23),maxH=lunge?32:43;
 const ax=lunge?49:44,ay=-48;
 const tail=rise(t,count===1?.31:.66,.97);
 const tip=r*q,body=ax+max(0,tip-ax)*tail*.84;
 const tune=job===2?.69:job===3?1.34:1;
 const width=tune*(7+7*peak);
 glow(tip,ay,49,34,hue,.39*heat);
 origin(ax,ay,1-rise(t,.3,.78));
 if(tip>body+2){
  at(body,ay,0,(tip-body)/320,tune);
  const shine=grad(0,0,320,0,hue+'00',deep+'81',hue+'c8',lit);
  path('M-4 -1L188 -15L166 -7L277 -14L320 0L254 11L230 7L92 10Z',shine);
  path('M-8 1L277 -3L320 0L264 4Z',snow);
  stroke('M34 -18L206 -21M12 15L174 17M205 12L248 14',lit,1.3);pop()
 }
 for(const side of [-1,1]){
  const amp=(maxH+9*side)*(.72+.27*cos(t*9));
  ribbon(body,ay,tip,ay,-amp*side,amp*side,width*side,.9*heat);
  if(job===0&&lunge)scythe(tip*.66,-52,-.28*side,110,65,side>0,heat*.9)
 }
 for(let i=0;i<count;i++){
  const q1=(t-when(i)+.175)/.447;
  if(q1<=0||q1>=1)continue;
  const f=quick(q1*1.64),k=rise(q1,0,.22)*(1-rise(q1,.47,1));
  const off=(i-(count-1)*.5)*min(20,60/max(1,count-1));
  const px=ax+(r-ax)*f,py=ay+off+8*sin(i*3+f*PI);
  if(count>1)ribbon(ax,ay,px,py,off,-off,8,k);
  weapon(px,py,off*.0015-.015,job===2?1.14:job===0?1.23:1.35,k);
  if(job===2&&id===20){
   wing(px-34,py,-.22,.57,k);wing(px-42,py,.18,-.52,k)
  }
  if(job===1&&lunge)sigil(px,py,23,3*q1,k);
  if(job===3){
   at(px-51,py,0,1,1);alpha(k*.67);
   dot(0,0,14,43,null,hue,4);dot(-31,0,10,33,null,sun,2);pop()
  }
 }
 if(lunge){
  for(let i=0;i<4;i++){
   const x=r*(1-i*.18)*q,sy=(i%2?-1:1);
   ribbon(x-118,-13,x,-44,sy*9,sy*12,sy*6,.63*heat)
  }
  groundBreak(r*.72,0,clip((t-.12)/.84),r*.32)
 }
 for(let i=0;i<14;i++){
  const s=fract(t*1.2+rnd(i)),x=body+(tip-body)*s,y=ay+maxH*(rnd(3*i)-.55)*2;
  mote(x,y,.28*sin(i),.39+phase*.53,heat*sin(s*PI))
 }
 spray(r,ay,10,55,47,clip((t-.2)/.68),0,3.7)
}
function nova(){
 const q=quick(t/.24),s=q*r,y=-24,h=min(58,r*.2);
 orbit(0,-3,s,h*q,-t*1.47,job===1?10:7,.71,.44*heat);
 if(job===1)sigil(0,-55,67+32*q,t*1.8,.43*heat);
 if(job===3)groundBreak(0,1,clip((t-.118)/.87),r*.99);
 for(let i=0;i<count;i++){
  const p=(t-when(i)+.15)/.51;
  if(p<=0||p>=1)continue;
  const f=quick(p*1.71),k=rise(p,0,.22)*(1-rise(p,.46,1));
  const w=(.21+.79*f)*r,yy=-36+(i%3-1)*11;
  const tilt=(i%2?-.11:.11)*(.66+.27*job);
  at(0,yy,tilt);alpha(k);
  dot(0,0,w,h*f,null,deep+'b3',6.4);dot(0,0,w+2,h*f+1,null,lit,2.1);
  for(const side of [-1,1]){
   const th=side*PI*.5+i*.61+t*4.28;
   arc(0,0,w*.93,h*f*.97,th,th+1.14,hue,4.7);
   const x=cos(th)*w,py=sin(th)*h*f;
   ray(x,py,th,12,19,lit)
  }
  pop();
  if(job===3&&id===20){
   for(let j=0;j<4;j++){
    const x=(j-1.5)*w*.56;
    at(x,-4,(j-1.5)*.18,.69,k);
    path('M-19 0L-14 -32L3 -67L18 -32L25 -4Z',grad(0,-65,0,1,lit,hue,border),border,2.4);
    stroke('M3 -61L-6 -30L5 -18',sun,2.7);pop()
   }
  }
 }
 const n=job===3?4:job===0?6:5;
 for(let i=0;i<n;i++){
  const theta=i*TAU/n+t*(job===3?2.6:4.6);
  const x=cos(theta)*s*.85,dy=sin(theta)*(h+19);
  const theta2=atan2(cos(theta)*(h+19),-sin(theta)*max(s,25));
  if(abs(x)<48&&dy<0)continue;
  weapon(x,y+dy-21,theta2,.62+.2*peak,heat*(.73+.23*sin(theta)));
  mote(x,y+dy-24,theta,1.01,heat)
 }
 spray(0,-54,20,r*.92,109,clip((t-.08)/.91),0,TAU)
}
function point(o){
 return [(o.x-cast.x)*(cast.dir<0?-1:1),o.y-cast.y]
}
function sky(){
 const anchors=cast.targets||[];
 const n=cast.tech23?count:min(8,max(3,count,anchors.length));
 for(let i=0;i<n;i++){
  const u=i/max(n-1,1),q=t-(cast.tech23?when(i):.18+.47*u);
  if(q<-.18||q>.348)continue;
  let x=48+(r-87)*u,y=0;
  if(cast.tech23){
   const area=Tech23.area(cast,i);x=(area.x-cast.x)*cast.dir;y=area.y-cast.y+cast.tech23.lift
  }else if(i<anchors.length&&Number.isFinite(anchors[i]?.x)&&Number.isFinite(anchors[i]?.y))[x,y]=point(anchors[i]);
  const h=min(380,230+.16*r+41*rnd(i));
  const f=rise(q,-.179,.008),k=rise(q,-.178,-.1)*(1-rise(q,.041,.31));
  if(k<=.01)continue;
  const offset=job===2?-74:job===0?-39:job===1?-29:8*(i%2?1:-1);
  const a=atan2(h,-offset);
  g.save();alpha(k);
  glow(x,y-6,56,22,hue,.61);
  dot(x,y-3,33+17*f,8,null,lit,1.75);
  if(job===1)sigil(x+offset,y-h+34,25+11*f,t*4+i,.81);
  at(x+offset*(1-f),y-h*(1-f)-11,a);
  const len=154+39*phase;
  const width=job===3?37:job===1?24:15;
  g.fillStyle=grad(-len,0,2,0,deep+'00',deep+'47',hue+'c3',lit);
  g.beginPath();g.moveTo(-len,-width*.65);g.lineTo(-31,-width);g.lineTo(2,0);g.lineTo(-36,width);g.lineTo(-len,width*1.35);g.fill();
  ribbon(-len,6,-4,4,-7,3,-4,.9);
  ribbon(-len+14,-11,-11,-4,4,-5,-5,.76);
  if(job===1&&id===20){
   path('M-84 3Q-69 -33 -28 -21L-11 -12L0 3L-9 15Q-23 27 -37 12Q-15 17 -21 0Q-49 -5 -51 23Q-45 5 -84 3Z',grad(-60,-16,0,13,deep,hue,lit),border,2);
   stroke('M-74 2Q-32 -32 -11 2L-17 8',lit,2.4)
  }else weapon(0,0,0,job===3?1.28:job===1?1.22:.98,1);
  pop();
  if(q>=0){
   flare(x,y-20,1.06,q/.26,a*.25);
   if(job===3)groundBreak(x,y,q/.34,90);
   spray(x,y-5,8,55,83,q/.34,-PI*.5,2.88,1.05)
  }
  g.restore()
 }
}
function vortex(){
 // 漩涡收束至实际拉聚点，前后两圈错开高度，留出怪物的面部。
 const w=r*quick(t/.21),h=min(71,r*.28),q=t*6+phase;
 const level=1-rise(t,.68,1);
 glow(0,-22,w*.68,h*1.4,deep,.49*heat);
 orbit(0,-3,w,h*.57,-q*.5,6,.63,.62*level);
 if(job===1)sigil(0,-41,w*.32,q*.3,.69*heat);
 for(let i=0;i<5;i++){
  const angle=q+TAU*i/5;
  const y=-35+i*2;
  at(0,y,0,w/162,h/86);
  alpha(.82*level);
  g.rotate(angle);
  const tail='M-47 121Q-206 54 -118 -75Q-42 -153 51 -96Q-34 -128 -91 -52Q-155 31 -47 121Z';
  path(tail,grad(-121,-24,-39,103,deep+'02',hue+'8c',lit+'de'));
  stroke('M-125 -62Q-173 40 -51 118M-121 -98Q-68 -150 25 -118',lit,1.9);
  pop()
 }
 const n=job===1?4:job===3?3:5;
 for(let i=0;i<n;i++){
  const u=fract(t*1.62+i/n),f=1-u;
  const a=u*TAU+i*TAU/n;
  const px=cos(a)*w*f,py=-42+sin(a)*h*f-20*u;
  const k=Math.sin(u*PI)*level;
  if(job===0&&id===6){
   at(px,py,a+1.6,.85);alpha(k);
   path('M-19 -30Q35 -6 -10 28Q13 -9 -19 -30Z',lit,deep,1.7);pop()
  }else weapon(px,py,atan2(h*cos(a)-14,-w*sin(a)),.69+.27*f,k)
 }
 for(let i=0;i<15;i++){
  const f=fract(t*1.74+rnd(i)),a=i*2.39-q;
  mote(cos(a)*w*f,-36+sin(a)*h*f-66*pow(f,3),a-.85,.53+.65*f,level)
 }
 if(t>.643)flare(0,-38,1.07,clip((t-.643)/.348),-.4)
}
function wave(){
 const v=rise(t,0,.11)*(1-rise(t,.73,.98));
 const f=clip((t-.02)/.72),x=27+(r-27)*f;
 const w=min(192,r*.43),h=114+19*peak;
 const tail=max(0,x-w*1.44);
 ribbon(tail,-5,x,-28,13,-21,-13,v);
 ribbon(tail+32,-8,x-15,-38,9,-4,-11,v);
 at(x,-4,0,w/162,h/124);alpha(v);
 const crest=el==='fire'?'M-170 0Q-108 -11 -127 -76L-96 -54Q-114 -86 -77 -118Q-86 -79 -61 -65Q-51 -88 -25 -95Q-47 -62 -21 -45L-19 -67Q11 -51 -10 -3Z':
   'M-183 1Q-123 -9 -118 -52Q-109 -123 -41 -116Q16 -108 2 -41L-13 -54L-9 -30Q-46 -102 -66 -55Q-86 -14 -4 -3Z';
 path(crest,grad(-116,8,-29,-107,deep+'15',deep+'a5',hue+'eb',lit),border+'99',2.1);
 if(el==='fire'){
  path('M-132 -8Q-100 -29 -108 -53L-74 -36L-74 -88Q-60 -53 -37 -33L-24 -52Q-21 -17 -12 -9Z',grad(-92,-55,-26,-21,hue,lit,sun));
  stroke('M-118 -57L-94 -46M-79 -99Q-80 -76 -66 -65M-29 -72L-37 -60',lit,2.7)
 }else{
  path('M-125 -27Q-113 -126 -42 -116Q8 -111 4 -64Q-18 -113 -49 -96Q-18 -117 -8 -48Q-49 -104 -77 -54L-91 -40L-86 -63Z',lit);
  stroke('M-142 -20Q-129 -94 -83 -115M-111 -19Q-99 -60 -68 -69M-58 -24L-32 -13',lit,2.1);
  stroke('M-119 -8Q-108 -40 -84 -55M-54 -96Q-28 -100 -14 -72',deep,2)
 }
 if(job===1){sigil(-55,-57,41,3*t,v);weapon(-30,-43,.29,.92)}
 if(job===2){wing(-8,-66,.28,.61);weapon(7,-43,.14,.85)}
 if(job===3)weapon(-5,-51,-.3,1.06);
 if(job===0){
  scythe(-129,-34,.04,143,73,false,.91);
  weapon(-2,-25,.11,1.15)
 }
 pop();
 for(let i=0;i<15;i++){
  const u=fract(t*2.6+rnd(i)),px=x-u*w*.92+13,py=-24-sin(u*PI)*(39+84*rnd(i*5));
  mote(px,py,u*3-.2,.58+rnd(i)*.61,sin(u*PI)*v)
 }
 if(el==='shadow'||el==='fire')glow(x-51,-43,99,58,deep,.33*v)
}
function snare(x,y,angle,w){
 at(x,y,angle,w);
 switch(job){
  case 0:
   path('M-23 -24L0 -17L23 -24L16 -8L2 9L-17 -7Z',grad(0,-23,0,9,hue,deep,border),lit,1.8);
   stroke('M-16 -21L15 -9M17 -21L-14 -9M1 5Q-11 18 6 29',lit,1.8);
   dot(0,-10,4,4,snow);
   break;
  case 1:
   if(el==='earth'){
    path('M-24 0L-23 -19L-28 -23L-21 -35L-6 -32L0 -38L10 -33L21 -37L26 -22L21 -18L23 1L11 8L-16 9Z',grad(0,-38,0,10,lit,hue,deep),ink,2.5);
    path('M-21 -19L-6 -17L-4 -11L-14 -10ZM4 -13L9 -19H20L12 -10ZM-4 -9L5 -9L2 -4L9 -2H-11Z',border);
    stroke('M-20 2H18M-10 4L-11 -1M8 4L11 -1',lit,2.1)
   }else{sigil(0,-15,27,-t*5,1);weapon(0,2,PI*.49,.96)}
   break;
  case 2:
   stroke('M-32 4Q-3 -2 -15 -24Q-22 -41 -7 -45M-8 7Q14 -5 8 -24L17 -35',border,6);
   stroke('M-32 4Q-3 -2 -15 -24Q-22 -41 -7 -45M-8 7Q14 -5 8 -24L17 -35',hue,3.25);
   path('M-14 -24Q-35 -26 -29 -40Q-11 -38 -14 -24ZM9 -14Q20 -34 31 -23Q26 -11 9 -14Z',hue,lit,1.6);
   break;
  case 3:
   path('M-16 5L-21 -32L-15 -44L10 -50L19 -38L17 2Z',grad(0,-46,0,4,hue,deep,border),ink,2.5);
   path('M-18 -32L-11 -41L9 -47L16 -38L3 -30Z',lit);
   stroke('M1 -26L6 -14L-5 -8M-14 -22L-12 -7',hue,2.4)
 }
 pop()
}
function trap(){
 const go=quick(t/.17),q=1-rise(t,.73,1),n=job===1?6:8;
 const w=r*go,h=min(46,w*.24);
 dot(0,-6,w,h,border+'27');
 orbit(0,-6,w,h,t*1.18,n,.63,.83*q);
 at(0,-6,0,1,.27);sigil(0,0,w*.74,-1.72*t,.67*q);pop();
 if(job===2&&el==='shadow'){
  for(let i=0;i<8;i++){
   const a=i*PI*.25+t;
   line(w*cos(a),-6+h*sin(a),w*cos(a+2.45),-6+h*sin(a+2.45),lit+'b0',1.25)
  }
 }
 for(let i=0;i<n;i++){
  const a=TAU*i/n+.12;
  const x=cos(a)*w*.94,y=-7+sin(a)*h*.93;
  const s=go*(.78+.18*peak+.06*sin(t*9+i));
  g.save();alpha(q*(.85-.12*sin(a)));
  glow(x,y-6,30,32,hue,.52);
  snare(x,y-(job===0?27:1),.13*cos(a*2+.5),s);g.restore()
 }
 if(peak>.06){
  const v=age>=0?age/.24:0;
  dot(0,-7,w*(.21+.72*quick(v)),h*(.34+.61*quick(v)),null,lit,2.1*peak);
  if(job===3)groundBreak(0,0,v,w*.88)
 }
 for(let i=0;i<14;i++){
  const u=fract(rnd(i)+t*2),x=(rnd(i*7)-.5)*w*1.85;
  mote(x,-h*.25-65*u,i+u,.48+.44*rnd(i+4),sin(PI*u)*q)
 }
}
// 主动增益的纹样与脚下常驻标记共用。低频呼吸、环外分布，不盖住人物脸部。
function blessing(effect,x,y,a,s,k=1){
 at(x,y,a,s);alpha(k);
 const shield='M0 -11L10 -7L8 4L0 12L-9 4L-10 -7Z';
 const shape=effect==='haste'?'M-13 -6L1 -2L8 -9L13 -6L4 2L-9 2ZM-6 4L5 3L-1 10Z':
    effect==='guard'?shield:
    effect==='spring'?'M0 -13Q9 -3 9 3C9 14 -10 14 -9 2Q-8 -4 0 -13Z':
    effect==='focus'?'M-13 0Q-2 -17 13 -1Q1 14 -13 0Z':
    effect==='veil'?'M-8 -11L9 -9L11 8L0 12L-9 8Z':
    effect==='fury'?'M-2 12Q-13 8 -8 -5L-4 -2L1 -13L5 -4L8 -9Q14 6 4 11Z':
    effect==='blood'?'M0 12Q-16 0 -9 -6Q-5 -10 0 -4Q5 -11 9 -6Q15 0 0 12Z':
    'M-11 0L-3 -3L0 -14L4 -4L12 0L3 4L0 13L-3 4Z';
 path(shape,deep,ink,3.5);stroke(shape,hue,1.7);
 if(effect==='focus'){dot(0,0,5,5,lit);dot(1,0,1.8,3,border)}
 else if(effect==='veil')stroke('M-5 -4L4 -3L-4 2L3 3M-1 -6V6',lit,1.75);
 else if(effect==='guard')stroke('M0 -6V6M-5 -4L0 -6L5 -4',lit,2);
 else if(effect==='spring')stroke('M-4 1Q-6 6 0 7',lit,2);
 else ray(0,.4,.15,4.5,6.4,snow);
 pop()
}
function buff(){
 const q=quick(t/.38),k=1-rise(t,.58,.97);
 orbit(0,-5,88*q,18*q,t*3.74,6,.7,k*.88);
 for(const side of [-1,1]){
  at(0,-1,0,side,1);alpha(k);
  const y=-131*q;
  ribbon(33,0,60,y,-15,-2,13,.68);
  const x=43+13*cos(phase*TAU+t*7);
  const fog=grad(x,y,x,0,lit+'00',hue+'4a',deep+'00');
  path('M21 -4Q68 -68 39 -142Q97 -79 55 -1Z',fog);pop()
 }
 sigil(0,-59,53+13*q,t*1.91,.5*k,false);
 for(let i=0;i<10;i++){
  const u=fract(rnd(i)+t*.86);
  const x=(i%2?1:-1)*(31+23*sin(u*PI));
  mote(x,-6-127*u,-PI*.5+.26*cos(i+t),.69,sin(PI*u)*k)
 }
 glow(0,-112,43,37,hue,.6*k);
 blessing(cast.effect,0,-100-21*q,0,(.76+q*.47)*(1+.07*sin(t*8)),k)
}
function impacts(){
 const all=cast.targets;
 if(!Array.isArray(all)||!all.length||age<0||age>.22)return;
 const n=min(all.length,10),v=age/.22,z=n>5?.66:.84;
 for(let i=0;i<n;i++){
  const o=all[i];if(!o||!Number.isFinite(o.x)||!Number.isFinite(o.y))continue;
  const [x,y]=point(o),py=y-(o.boss?69:36);
  const theta=(hitNum%2?-.42:.36)+rnd(i)*.24;
  flare(x,py,z,v,theta);
  spray(x,py,5,45,36,v,theta,4.9,.85)
 }
}
const shapes={fan,line:()=>beam(false),lunge:()=>beam(true),nova,sky,wave,trap,vortex,buff};
function draw(ctx,e){
 if(!e||!Object.hasOwn(shapes,e.type))return;
 t=clip(e.t||0);if(t<=0||t>=1)return;
 cast=e;setTheme(e,e.job);
 count=max(1,min(12,e.tech23?.times?.length||e.count|0));pulseClock();
 g=ctx;at(e.x,e.y,0,e.dir<0?-1:1,1);g.lineJoin=g.lineCap='round';
 alpha(min(1,19*t,(1-t)*6.1));
 r=max(1,Number(e.range)||168);
 const local=e.type==='trap'||e.type==='vortex';
 if(local){
  const x=Number.isFinite(e.cx)?(e.cx-e.x)*(e.dir<0?-1:1):r*.6;
  const y=Number.isFinite(e.cy)?e.cy-e.y:0;
  r=max(1,Number(e.radius)||r*.46);at(x,y)
 }
 shapes[e.type]();
 if(local)pop();
 if(e.type!=='buff')impacts();
 pop();cast=null;
 window.Art23?.draw(ctx,e)
}
function aura(ctx,p,live,active){
 if(!active||!active.length)return;
 const n=min(4,active.length),theta=live*1.31;
 g=ctx;at(p.x,p.y);g.lineJoin=g.lineCap='round';
 setTheme(active[0],p.job);
 const r0=36+2.1*cos(theta*2);
 glow(0,-3,r0+9,13,hue,.27);
 dot(0,-3,r0,8,null,border+'ac',3.7);
 dot(0,-3,r0,8,null,hue+'ba',1.5);
 for(let i=0;i<n;i++){
  const item=active[i];setTheme(item,p.job);
  const q=theta+i*TAU/n;
  const alpha0=.69+.13*cos(2*q);
  const x=(i%2?1:-1)*(33+4*sin(q));
  const y=-19-24*floor(i*.5)+3.7*cos(q*1.6);
  g.save();alpha(alpha0);
  arc(0,-3,r0+4,10,q,q+TAU*.64/n,deep,3.4);
  arc(0,-3,r0+4,10,q,q+TAU*.56/n,lit,1.4);
  const u=cos(q)*r0,v=-3+8*sin(q);
  ray(u,v,-.3,6,7,hue);
  glow(x,y,16,14,hue,.47);blessing(item.effect,x,y,sin(q)*.11,.64);
  const f=fract(live*.62+.237*i);
  mote(x+6*sin(f*PI),y-29*f,-1.12,.38,sin(f*PI)*.8);
  g.restore()
 }
 pop()
}
return Object.freeze({draw,aura});
})();
