'use strict';
// Local space, facing right. The path cache only holds static, handmade motifs.
// Effects in bow24 keep world coordinates; convert those back to the cast's frame.
window.Bow27=(()=>{
 const {PI,sin,cos,min,max,atan2,hypot}=Math,tau=2*PI,sat=f=>min(1,max(0,f));
 const white='#fffde5',gold='#ffcf65',jade='#82ffce',ice='#a8edff',rose='#ff9db3',ember='#ff7847',violet='#c399ff',navy='#182846';
 const paths=new Map();
 const times0=[.2],both=[-1,1];
 return function(c,e,v){
  const {t,r,id,low,rand,star,glow}=v;
  if(t<=0||t>=1||e.type==='contact')return;
  const clock=e.tech23?.times||times0,a=e.bow,d=e.dir<0?-1:1;
  const X=x=>(x-e.x)*d,Y=y=>y-e.y;
  function push(x,y,ang=0,s=1,h=s,alpha=1){
   c.save();c.translate(x,y);if(ang)c.rotate(ang);c.scale(s,h);c.globalAlpha*=sat(alpha)
  }
  function pop(){c.restore()}
  function path(shape,fill,line,w=1.25){
   let p=paths.get(shape);
   if(!p){p=new Path2D(shape);paths.set(shape,p)}
   if(fill){c.fillStyle=fill;c.fill(p)}
   if(line){c.lineWidth=w;c.strokeStyle=line;c.stroke(p)}
  }
  function trace(color,w){c.strokeStyle=color;c.lineWidth=w;c.stroke()}
  function line(x,y,u,z,color,w=1.3){
   c.beginPath();c.moveTo(x,y);c.lineTo(u,z);trace(color,w)
  }
  function ellipse(x,y,w,h,color,size=1.6,start=0,end=tau){
   c.beginPath();c.ellipse(x,y,w,h,0,start,end);trace(color,size)
  }
  // A bent, split quill. Positive x follows the tip.
  function quill(x,y,ang,s,color,alpha=1){
   push(x,y,ang,s,s,alpha);
   path('M0 0Q-9 -10 -20 -8L-16 -5L-23 -7L-33 -3L-19 2L-22 -1L-15 2Q-9 5 0 0Z',color,navy+'ac',1);
   path('M3 1Q-14 -4 -31 -3',null,white,1.6);pop()
  }
  function bird(x,y,ang,s,color,flap){
   push(x,y,ang,s);
   push(-2,0,.21*flap,1,.76+.2*flap);
   path('M7 0Q6 -19 -22 -39L-17 -29L-31 -35L-23 -24L-34 -28L-21 -14L-28 -15Q-17 0 2 4Z',color,navy,1.6);
   path('M1 -3Q-4 -16 -20 -29L-11 -14L-23 -21Q-14 -9 1 -3',white);
   pop();
   path('M23 -6L14 -2Q4 13 -13 3L-39 14L-25 1L-45 -8L-13 -3Q-4 -2 4 -7Q11 -13 16 -7Z',navy,white,1.6);
   path('M13 -1Q3 9 -12 3L-2 1L0 -2Z M17 -8L25 -6L15 -4Z',gold);
   path('M5 -6L10 -7L9 -4Z',white);
   push(-3,1,-.37*flap,1,.6+.3*flap);
   path('M5 0Q-5 19 -33 29L-26 22L-39 23L-26 15L-33 15Q-24 7 -5 0Z',color,white,1.6);
   path('M2 2L-25 15L-13 13L-28 24Q-4 11 2 2Z',white);pop();pop()
  }
  // Limbs bend into the shot. The string snaps forward exactly on release.
  function drawBow(at,s,color,x=46,y=-44){
   const h=t-at,b=sat((h+at)/at),snap=sat(h/.085),power=b*(1-snap)-.23*sin(PI*snap);
   if(h>.43)return;
   push(x,y,0,s,s,sat((.43-h)/.34)*(.68+.32*b));
   const nock=-19-30*power;
   for(const flip of both){
    push(0,0,0,1,flip);
    const u=-17-11*power;
    line(u,-61,nock,0,color,2.8);line(u,-61,nock,0,white,.95);
    push(0,0,0,1+.57*power,1);
    path('M0 4Q2 -16 -11 -32L-10 -43L-22 -65L-12 -60L-3 -42L-4 -36Q11 -18 5 0Z',navy,color,2);
    path('M1 -6Q2 -22 -9 -33L-5 -33L-10 -48L-3 -39L-6 -57Q11 -33 5 -16Z',color);
    path('M3 -8Q6 -27 -5 -36L-6 -45M-11 -43L-17 -59',null,white,1.6);
    pop();
    star(u,-61,6+5*power,h,color,.94);
    if(!low&&s>1)quill(u+8,-50,.91,.97,color);
    pop()
   }
   glow(5,0,23,31,color,.36+.23*power);
   star(4,0,12+6*power,PI*.25,white,.87);
   if(h<.06){
    const z=nock+84;
    line(nock,0,z,0,color,4);line(nock,0,z,0,white,1.5);
    push(z,0);path('M9 0L-14 -7L-9 0L-14 7Z',white,color,1.8);pop()
   }
   pop()
  }
  function lance(x,y,ang,len,s,color,alpha=1){
   push(x,y,ang,1,s,alpha);
   const grad=c.createLinearGradient(-len,0,0,0);
   grad.addColorStop(0,color+'00');grad.addColorStop(.74,color+'ae');grad.addColorStop(1,white);
   c.fillStyle=grad;c.beginPath();c.moveTo(0,0);c.lineTo(-len,-8);c.lineTo(-len,10);c.fill();
   line(-len*.83,0,-8,0,grad,2.3);
   push(0,0,0,s,1);
   path('M6 0L-37 -12L-24 -3L-47 -5L-30 0L-47 5L-24 3L-37 12Z',color,navy,1.2);
   path('M4 0L-29 -6L-17 0L-29 6Z',white);
   pop();pop()
  }
  function rail(at,y,color,size=1,dy=0){
   const k=(t-at)/.39;
   if(k<-.2||k>=1)return;
   const u=sat(1-max(k,0)),p=sat(1+k*5),len=hypot(r,dy);
   push(0,y,atan2(dy,r),1,1,u);
   const x=len*p;
   if(!low)glow(x*.55,0,x*.45+1,21*size,color,.26);
   for(const sign of both){
    push(0,0,0,1,sign);
    c.beginPath();c.moveTo(25,0);c.quadraticCurveTo(x*.5,12*(1-u)*size+7,x,0);trace(color+'8d',3);
    if(!low)quill(x*(1-.48*u),7+13*(1-u),-.16,.86*size,color);
    pop()
   }
   lance(x,0,0,x*.8+8,size,color);star(x,0,16*size,.4,white,.97);
   pop()
  }
  function crescent(x,y,theta,s,color){
   push(x,y,theta,s);
   path('M30 -23A38 38 0 1 0 25 29Q-19 32 -16 -3Q-14 -30 30 -23Z',color,white,1.6);
   path('M-29 12Q-41 -12 -15 -30Q-34 -12 -29 12Z',white);
   star(27,-23,9,t,white,.96);pop()
  }
  function antler(x,y,ang,s,color){
   push(x,y,ang,s);
   for(const side of both){
    push(0,0,0,side,1);
    path('M4 1Q6 -21 25 -31L17 -46L18 -69L24 -55L31 -58L24 -49L31 -36Q48 -49 47 -81L53 -62L67 -73L51 -53L47 -39L62 -45L74 -60L69 -40L48 -32L34 -26L45 -20L27 -21Q15 -16 11 1Z',color,navy,1.65);
    path('M8 -4Q11 -20 30 -28Q48 -39 50 -57M31 -29L21 -47M45 -35L64 -43',null,white,2);
    star(47,-78,8,.4,white,.9);pop()
   }
   pop()
  }
  function stag(x,y,s,color){
   push(x,y,0,s);
   glow(0,-34,88,79,color,.34);
   antler(0,-29,0,.96,color);
   path('M-21 -24L-51 -40Q-49 -19 -25 -15L-20 6L-10 16L-6 29H6L10 16L20 6L25 -15Q49 -19 51 -40L21 -24L0 -32Z',navy,color,2);
   for(const side of both){
    push(0,0,0,side,1);
    path('M3 -25L18 -23L19 -11L10 -15L8 -7ZM16 -5L6 1L10 4L16 1ZM22 -20L46 -36L31 -21Z',color);
    path('M2 24L5 10L17 5L8 15L5 24Z',white);pop()
   }
   star(0,-13,9,0,gold,1);pop()
  }
  // Tech23 orders rain from rear to front, pillars alternating ends, waves advancing.
  function bands(fn){
   const n=clock.length,shape=e.tech23?.shape;
   clock.forEach((at,j)=>{
    const k=shape==='rain'?n-1-j:shape==='pillar'?(j%2?n-1-(j>>1):j>>1):j;
    fn((k+.5)*r/n,t-at,j)
   })
  }
  function downpour(kind,color){
   const n=low?1:3;
   bands((x,h,j)=>{
    if(h<-.2||h>.34)return;
    for(let i=0;i<n;i++){
     const u=sat((h+.18-i*.021)/.18),X=x+(i===0?0:i===1?-62:62),y=-14-268*(1-u);
     const off=kind==='frost'?0:kind==='leaves'?74:-82;
     push(X-off*(1-u),y,0,1,1,min(u*5,1-h*3.2));
     const th=atan2(268,off);
     if(kind==='star'){
      if(i)star(0,0,16,t*.7,gold,.95);
      else{
       glow(0,0,64,54,gold,.44);star(0,0,43,PI*.25+t*2,color,.94);star(0,0,32,t*2,white,.94);
       ellipse(0,0,24,24,color,2.4)
      }
     }else if(kind==='petal'){
      for(let k=0;k<5;k++)quill(0,0,k*tau/5+t*5,.8,k%2?rose:white);
      star(0,0,8,t,gold,1)
     }else if(kind==='leaves'){
      quill(0,0,th+.6*sin(j+t*12),1.7,i?gold:ember);
      quill(-15,-25,th+.6*cos(j+t*11),.91,jade)
     }else if(kind==='moon')crescent(0,0,t*6,.59,ice);
     else if(kind==='frost'){
      path('M0 3L-10 -45L1 -83L9 -37Z','#5caaf6',white);path('M0 2L1 -80L7 -35Z',ice)
     }
     lance(0,0,th,kind==='star'?206:125,kind==='star'&&!i?1.48:.68,color,kind==='leaves'?.44:.84);
     pop()
    }
    if(h>=0&&h<.32){
     const z=h/.32;push(x,-6,0,1,1,1-z);
     ellipse(0,0,29+84*z,6+9*z,color,3);
     if(!low)for(let k=0;k<5;k++)quill((k-2)*46*z,-sin(z*PI)*(24+rand(j*5+k)*67),-2.8+k*.64,.72,color);
     pop()
    }
   })
  }
  function unique(){
   const now=a.age;
   switch(id){
    case 4:
     drawBow(.21/e.dur,.91,jade);
     for(const q of a.leaves){
      const k=(now-q.at)/.5;if(k>1)continue;
      const x=X(q.x),y=Y(q.y);
      push(x,y,0,1,1,1-k);
      for(let j=0;j<3;j++){
       const ang=-.68+j*.82+k*1.7;
       quill(cos(ang)*(22+54*k),sin(ang)*(22+54*k),ang,1.17,j===1?gold:jade)
      }
      pop()
     }
     break;
    case 6:
     for(const q of a.pads){
      if(now<q.arm)continue;
      const k=q.at==null?-1:(now-q.at)/.68;if(k>1)continue;
      const x=X(q.x),lift=k<0?6:101*sat(k*4);
      push(x,0,0,1,1,k<0?.69:1-k*k);
      for(const j of both){
       push(0,0,0,j,1);
       c.beginPath();c.moveTo(63,0);c.bezierCurveTo(8,-24,-38,-lift*.6,29,-lift);trace('#48b67e',5);trace(jade,1.5);
       quill(35,-lift,-.75,.92,jade);quill(58,-7,.47,.66,gold);pop()
      }
      if(k>0)star(0,-lift,15,k,white,.87);pop()
     }
     break;
    case 8:
     for(const side of both){
      const angle=now*6.4*d+(side<0?PI:0),rad=r*.79;
      push(X(a.x),Y(a.y),0,d,1);
      for(let j=0;j<(low?1:3);j++){
       const rad2=rad+j*9;
       ellipse(0,0,rad2,rad2*.32,j?jade+'80':white+'b2',j?1:3,angle-(d>0?1.46:0),angle+(d>0?0:1.46))
      }
      for(let j=1;j<=(low?2:5);j++){
       const z=angle-d*.21*j;
       quill((rad+j*8)*cos(z),(rad*.32+j*5)*sin(z),atan2(.32*cos(z)*d,-sin(z)*d),1.14-j*.08,ice,1-j*.1)
      }
      pop()
     }
     for(const q of a.block)star(X(q.x),Y(q.y),42*sat(1-(now-q.at)*4),now,gold,.89);
     break;
    case 9:
     if(now<.58)lance(X(a.x),-46,0,116,1.07,ember,sat(now*9));
     for(const q of a.pins.slice(0,low?3:8)){
      const k=q.boom?(now-q.boom)/.48:0;if(k>1)continue;
      const z=1-(1-k)**3;
      push(X(q.x),Y(q.y),0,1,1,1-k);
      for(let j=0;j<(low?4:7);j++){
       const ang=tau*j/(low?4:7)+2*now;
       quill(cos(ang)*(43+74*z),sin(ang)*(43+74*z),ang+1.2*(1-z),.5+z,j%2?ember:gold)
      }
      pop()
     }
     break;
    case 11:
     for(const q of a.edges){
      const k=(now-q.at)/.39;if(k>=1)continue;
      const x=X(q.x),y=Y(q.y)-36;
      push(x,y,0,1,1,1-k);
      for(const side of both){
       push(0,0,0,side,1);
       path('M8 8L31 -14L24 -15L61 -57L52 -35L73 -48L36 -5L40 -4Z',q.ice?ice:violet,white);
       pop()
      }
      pop()
     }
     break;
    case 15:
     push(X(a.x),Y(a.y),now*12,1,1,sat((1.54-now)/.19));
     for(let i=0;i<3;i++){
      c.rotate(tau/3);ellipse(0,0,73,73,jade,2,-1.58,-.21);
      quill(73,-15,1.38,1.28,white)
     }
     pop();break;
    case 17:{
     const l=X(a.left),right=X(a.right);
     push(0,0,0,1,1,sat(now/.19)*sat((1.97-now)/.31));
     for(const x of [l,right]){
      const dir=x===l?1:-1;
      push(x,-131,0,dir,1);
      path('M-12 0Q-33 -45 -87 -42L-59 -32L-80 -28L-46 -17L-55 -9L-28 -8L-18 6Z',navy,violet,2);
      path('M-18 -7L-46 -17L-26 -14L-56 -31Z',rose);pop()
     }
     const n=low?4:9;
     for(let i=0;i<n;i++){
      const u=(i+.5)/n;
      star(l+u*(right-l),-129-16*sin(u*PI),5+2*sin(i+12*t),t,gold,.95)
     }
     pop();break
    }
    case 20:
     for(const q of a.arrows){
      const k=(now-q.at)/.51;if(k>1.24)continue;
      const u=sat(k),color=q.k%2?gold:jade;
      push(X(q.x),Y(q.y),0,q.d*d,1,sat(k*10)*sat((1.24-k)*4));
      const x=(q.X-q.x)*q.d,y=q.Y-q.y;
      if(k<.51)drawBow(t-k*.51/e.dur,q.k===5?1.25:.86,color,51,0);
      for(const sign of both)quill(x-24,y+sign*(16+18*sin(u*PI)),sign*-.45,1.25,color);
      if(q.k===5)bird(x-59,y-8,.06,1.2,jade,sin(k*12));
      pop()
     }
     break
   }
  }
  if(a){unique();return}
  switch(id){
   case 0:case 1:case 2:{
    const color=[jade,gold,ice][id];
    drawBow(.2,.85+id*.19,color);
    const u=sat((t-.2)/.8);
    push(0,-44,0,1,1,(1-u)*sat(t*8));
    if(id===1){
     for(const i of both)bird(65+124*u,i*(21+22*sin(u*PI)),i*.15,.77,jade,i*sin(t*12))
    }else if(id===2){
     for(let j=0;j<6;j++){
      const a=j*PI/3+u*.83;
      push(56+75*u,0,a,.88,1);
      path('M21 0L38 -6L64 0L38 6Z','#5097ef',ice);path('M21 0L64 0L38 6Z',white);pop()
     }
    }else{
     quill(78+58*u,-9,-.41,.95,jade);
     quill(63+47*u,11,.48,.81,gold)
    }
    pop();break
   }
   case 3:{
    const n=low?4:8;
    for(let i=0;i<n;i++){
     const x=(i+.5)*r/n,y=-219+24*cos(i*1.85),u=sat((t-.03)/.17);
     push(x,y,0,1,1,sat((.73-t)*3));
     if(i)line(0,0,-r/n,-219+24*cos((i-1)*1.85)-y,gold+'ac',1.5);
     star(0,0,19*u,t,gold,.88);
     lance(52*u,-y*u-7,atan2(-y,52),109,.94,gold,sat((.56-t)*4));pop()
    }
    break
   }
   case 5:
    drawBow(.23,1.06,gold);rail(.23,-44,gold,1.49);
    for(let i=1;i<6;i++){
     const z=t-.21-i*.008;if(z<0||z>.61)continue;
     push(r*i/6,-44,0,1,1,1-z/.61);
     ellipse(0,0,8+14*z,17+62*z,jade,2.6);
     star(0,-17-62*z,7,t,gold,.9);pop()
    }
    break;
   case 7:downpour('mist',jade);break;
   case 10:
    for(const sign of both){
     push(-11+min(246,r*.69)*sat(t*e.dur/.157)-62*t,-62,-.26,1,sign);
     path('M3 0Q-67 -70 -108 -37Q-77 -5 3 0Z','#87eaff55',ice,1.5);
     path('M-1 0L-85 -35M-32 -4L-73 -12M-30 -14L-54 -33',null,white+'bd');
     pop()
    }
    clock.forEach((at,j)=>rail(at,-37,ice,.87,j?-84:-29));break;
   case 12:{
    const k=sat((t-.15)/.57),x=62+(r-62)*sin(PI*k);
    push(0,0,0,1,1,sat((.88-t)*6.3));
    crescent(x,-62-53*sin(PI*k),t*4,1,violet);
    for(const sign of both){
     c.beginPath();c.moveTo(0,-42);c.quadraticCurveTo(x*.61,sign*57-84,x,-62-53*sin(PI*k));trace(violet+'af',2)
    }
    pop();break
   }
   case 13:
    clock.forEach((at,i)=>{
     const u=(t-at+.1)/.42;if(u<0||u>=1)return;
     const ang=-.43+i*.17;
     bird(r*sat(u*4),-48+r*sin(ang)*sat(u*4),ang,1.15*(1-u*.5),i%2?gold:white,sin(t*7));
     rail(at,-45,gold,1,r*sin(ang))
    });break;
   case 14:
    bands((x,h,j)=>{
     if(h<-.1||h>.49)return;
     push(x,-3,0,1,.08+.92*sat((h+.1)*7),sat(1-h*2));
     for(const i of both){
      c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(2,-83,i*41,-159);trace(ice,2.5);
      quill(i*41,-159,-1.55+i*.5,1.42,white);
      quill(i*46,-80,-1.55+i*.69,1.7,ice)
     }
     pop()
    });break;
   case 16:downpour('star',gold);break;
   case 18:
    drawBow(.6,1.40,ember);
    clock.forEach((at,i)=>rail(at,-46,i===2?gold:ember,i===2?2.25:1.15,[-28,24,0][i]));
    if(t>.49&&t<.9)bird(r*sat((t-.49)*8),-67,0,1.72,ember,sin(t*16));break;
   case 19:downpour('frost',ice);break;
   case 21:
    for(const sign of both){
     const x=sign*(66+29*(1-t));
     push(x,-57,0,sign,1);
     path('M-7 0Q18 -34 52 0Q18 27 -7 0Z',navy,jade,2);
     path('M5 0Q19 -17 36 0Q19 17 5 0Z',gold);star(20,0,10,t,white,.97);pop()
    }
    break;
   case 22:
    for(const sign of both){
     push(0,0,0,sign,1);
     bird(42+52*sin(t*PI),-12-t*130,-.62,.91,jade,sin(t*16));pop()
    }
    break;
   case 23:
    push(0,-110+11*(1-t),0,1.12);
    path('M-94 21L0 -26L94 21L24 12L0 17L-28 12Z','#1c565fcb',jade,2);
    path('M-37 12L0 -26L37 12M-64 13L0 -26L64 13',null,white,1.5);
    for(let i=0;i<(low?2:5);i++)for(const sign of both){
     const y=18+(i*36+141*t)%71;line(sign*(72+6*i),y,sign*(73+6*i),y+12,ice,2)
    }
    pop();break;
   case 24:
    drawBow(.56,1.5,gold,68);
    glow(0,-158,72,72,ember,.7);ellipse(0,-158,34,34,gold,3);
    for(let i=0;i<12;i++)quill(48*cos(t+i*PI/6),-158+48*sin(t+i*PI/6),t+i*PI/6+.87,.77,gold);
    star(0,-158,24,t,white,.96);break;
   default:school()
  }
  function school(){
   switch(e.name){
    case '破竹箭':
     drawBow(.15,1.25,jade);rail(.15,-46,jade,1.47);
     for(let i=0;i<(low?4:8);i++){
      const x=r*(i+.5)/(low?4:8),z=sat((t-.15)*1.58);
      push(x,-45-z*55,.34+.31*sin(i),1,1,1-z*z);
      path('M-6 -3L-3 -82L4 -88L6 -5L1 -12Z','#2b795e',jade);
      path('M-7 -48H6M-6 -44H6',null,white);
      quill(-31,-76,-2.37,1.4,jade);quill(35,-57,-.49,1.4,jade);pop()
     }
     break;
    case '花雨':downpour('petal',rose);break;
    case '曙色开弦':
     drawBow(.09,1.28,gold);
     for(let i=0;i<3;i++){
      const at=clock[i],y=(i-2)*68;
      rail(at,-41,gold,1.41,y);
      if(!low)rail(at,-43,ember,.85,y+29)
     }
     break;
    case '赤轮滚地':
     bands((x,h,i)=>{
      if(h<-.12||h>.3)return;
      push(x+h*r*.37,-52,h*9+i,1,1,sat((h+.12)*11)*sat(1-h*3.32));
      ellipse(0,0,43,43,ember,6);ellipse(0,0,35,35,gold,2);
      for(let j=0;j<6;j++){
       c.rotate(PI/3);
       path('M-4 3L-12 -36L-24 -58L8 -42L13 -30Z',j%2?gold:ember,white);
      }
      star(0,0,18,t,white,.94);pop()
     });break;
    case '金羽贯天':
     drawBow(.11,1.44,gold);
     clock.forEach((at,j)=>{
      const y=[-84,16,-122,-27,-66,-18][j];
      rail(at,-49,gold,j===5?2.1:1.09,y);
      const h=t-at;
      if(h<-.1||h>.26)return;
      push(0,0,0,1,1,sat(1-h/.26));
      const k=sat((h+.1)*8.8);
      bird(k*r,-49+k*y,atan2(y,r),j===5?1.61:.94,gold,cos(t*14));pop()
     });break;
    case '落叶知秋':downpour('leaves',gold);break;
    case '鸦羽织网':
     bands((x,h,j)=>{
      if(h<-.1||h>.51)return;
      const k=sat((h+.1)*10),side=j%2?1:-1;
      push(x,-126,0,side,1,sat(1-h*2)*k);
      bird(0,-(1-k)*97,.44,1.13,violet,sin(t*13));
      for(const i of both){
       line(0,0,i*68,119,violet,2.4);
       quill(i*68,119,atan2(119,i*68),1.42,navy)
      }
      pop()
     });break;
    case '一矢空城':{
     const h=t-.58,z=sat(t/.58);
     drawBow(.58,1.91,gold,69,-45);
     if(h<.14){
      push(0,-45,0,1,1,sat(1-h/.14));
      for(let i=0;i<(low?3:6);i++){
       const x=119+(i+1)*69*(1-z*.83),y=(i%2?-1:1)*(i+1)*14*(1-z*.91);
       quill(x,y,PI+atan2(y,x),1.18,i%2?gold:white)
      }
      ellipse(95,0,29-19*z,89-62*z,gold,2+z);
      glow(94,0,83*z,83*z,gold,.8);star(94,0,34*z,z*1.57,white,.9);pop()
     }
     if(h>=0&&h<.41){
      push(0,-45,0,1,1,sat(1-h/.41));
      for(let j=0;j<4;j++){
       const x=r*(j+1)/4;
       push(x,0,0,1,1,sat(1-h*2));
       push(h*140,-h*176,h*(j%2?.94:-.86));
       path('M-36 -6L-31 -32L-19 -33V-54L-42 -60Q-19 -60 -8 -78L0 -82L8 -78Q19 -60 42 -60L19 -54V-32L31 -31L36 -8L18 -19L9 -14L4 -26L-7 -19L-21 -25Z',navy+'da',gold,2);
       path('M-42 -61Q-18 -52 42 -61M-29 -32H28M-15 -52H15M-12 -49V-36M12 -49V-36M0 -80V-89',null,gold,2.4);
       path('M-5 -48H5V-39H-5Z',white);pop();
       for(const sign of both){
        push(h*68,h*50,h*.8,sign,1);
        path('M9 39L14 16L30 11L42 39Z',navy+'cc',gold);
        if(!low)quill(32+94*h,-31-65*h,-.93,.61,gold);
        pop()
       }
       pop()
      }
      lance(r,0,0,r,2.91,gold);
      line(57,0,r-18,0,white,3);star(r,0,45,t,gold,1);pop()
     }
     break
    }
    case '霜蹄':
     bands((x,h,i)=>{
      if(h<-.1||h>.45)return;
      const z=sat(1+h*10);
      push(x,-29-(1-z)*173,.14*i,1,1,sat(1-h/.44)*z);
      for(const side of both){
       push(0,0,0,side,1);
       path('M7 -39Q-1 -5 5 13Q42 26 27 -16L19 -32Z','#3978ae',ice,2.4);
       path('M10 -27L11 5L24 8Z',white);pop()
      }
      ellipse(0,23,46+112*max(h,0),11,ice,2.4);pop()
     });break;
    case '追冰箭':
     clock.forEach((at,i)=>{
      const h=t-at;if(h<-.13||h>.35)return;
      const u=sat((h+.13)/.22);
      push(i===2?r:0,-55,(i-1)*.1,i===2?-1:1,1,sat(1-h/.35));
      lance(u*r,0,0,u*r,1.33,ice);
      for(let j=1;j<=3;j++)ellipse(u*r*j/4,0,7,29,ice,2.1);
      pop()
     });break;
    case '林下鹿哨':
     stag(47,-122+9*sin(PI*t),.84,jade);
     for(let i=0;i<(low?4:9);i++){
      const u=(i/8+t*1.27)%1,ang=t*6+i*2.42;
      quill(r*.55+r*.5*(1-u)*cos(ang),-62+44*sin(ang)-u*47,ang+PI/2,1.1,jade,sin(PI*u))
     }
     break;
    case '雪堆鹿角':
     bands((x,h,i)=>{
      if(h<-.12||h>.48)return;
      const u=sat((h+.12)*9);
      push(x,-6,.14*sin(i),1,u+.01,sat(1-h*2)*u);
      antler(0,0,0,1.61,ice);pop()
     });break;
    case '银角引霆':
     if(!low&&e.targets?.length){
      const j=max(0,clock.filter(at=>at<=t).length-1),to=e.targets[j];
      if(to){
       const x=X(to.x),y=Y(to.y)-103;
       glow(x,y,68,39,violet,.66);
       star(x,y,23,t*6,ice,.9)
      }
     }
     clock.forEach((at,i)=>{
      const q=e.targets?.[i],h=t-at;
      if(!q||h<-.07||h>.32)return;
      push(X(q.x),Y(q.y)-38,0,1,1,sat(1-h/.32));
      antler(0,0,.25*sin(i),.9,i%2?ice:violet);
      star(0,-21,29,h,white,.86);pop()
     });break;
    case '踏月翻身':
     for(let i=0;i<3;i++){
      const k=t-clock[i];if(k<-.08||k>.46)continue;
      push(0,0,0,1,1,sat(1-k/.46));
      const z=sat((k+.08)*4.5);
      crescent(z*r,-54-(i+1)*43*sin(PI*z*.76),z*4,1.12,jade);
      pop()
     }
     break;
    case '弯弓照夜':
     for(let i=0;i<4;i++){
      const h=t-clock[i],dir=i%2?-1:1;
      if(h<-.12||h>.38)continue;
      push(0,0,0,dir,1,sat(1-h/.38));
      const u=sat(1+h*8);
      crescent(r*u*.88,-58-36*(i>>1),PI+u*.51,1.18,gold);
      rail(clock[i],-44,gold,1,-36*(i>>1));pop()
     }
     break;
    case '缺月补弦':
     downpour('moon',ice);
     push(r*.86,-197,0,1,1,.86);
     glow(0,0,90,78,ice,.57);
     crescent(0,0,.31,1.35,ice);
     ellipse(0,0,60,60,white,2,-PI*.5,tau*t-PI*.5);pop()
   }
  }
 }
})();
