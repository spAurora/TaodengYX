'use strict';
// 剑客 · 笔锋与剑骨。所有轨迹相对于施法点，镜像与外层淡出由公共绘制层控制。
window.Blade27=(()=>{
 const {sin,cos,PI,atan2,min,max}=Math,unit=x=>min(1,max(0,x)),ease=x=>1-(1-unit(x))**3;
 const jade='#5cf1cd',ice='#83ddff',sun='#ffca6a',fire='#ff7650',rose='#ff7795',plum='#c59aff',paper='#fffce1',ink='#151932';
 // 共用轮廓按需编译，避免在每帧解析路径。
 const paths=new Map();
 function path(s){if(!paths.has(s))paths.set(s,new Path2D(s));return paths.get(s)}
 const scythe='M-31 -99C47 -108 115 -47 97 21Q96 10 93 7Q93 58 35 85L54 70Q17 93 -53 94C54 68 89 7 49 -52Q21 -90 -31 -99Z',
 rim='M-31 -99C65 -106 115 -33 91 32C102 -16 73 -98 -31 -99M90 34Q65 89 -53 94Q54 82 90 34',
 brush='M0 0Q52 -17 100 0Q69 -4 59 0L76 3L40 4L55 7Q35 4 0 0',
 plume='M0 0Q-18 -23 -48 -22L-38 -14L-58 -21Q-82 -21 -100 -10Q-88 -9 -79 -4L-61 -6L-73 -1Q-62 6 -42 7L-33 4L-37 8Q-12 10 0 0',
 sword='M0 0L-24 -6L-82 -5L-91 -11L-88 -3L-111 -2L-115 0L-111 2L-88 3L-91 11L-82 5L-24 6Z',
 hilt='M-96 -2L-92 -2L-92 2L-96 2ZM-85 -3L-96 -17L-82 -12L-76 -6L-64 -8L-84 0L-64 8L-76 6L-82 12L-96 17L-85 3L-81 0ZM-111 -4L-106 0L-111 4L-116 0Z',
 wave='M0 0C37 0 42 -40 71 -49C98 -59 112 -34 93 -28C98 -38 91 -41 83 -40L87 -34L76 -36Q58 -23 55 -18L69 -26Q57 -12 39 -10L48 -9Q22 0 0 0',
 crystal='M0 0L-15 -68L0 -100L12 -75Z',
 blossom='M0 0C-39 -36 -16 -70 -4 -50L0 -39L4 -50C16 -70 39 -36 0 0',
 orbit='M-100 0C-92 47 67 65 99 8C95 45 -82 68 -100 0M100 0Q69 -55 -82 -20Q68 -60 100 0';
 function paint(c,e,v){
  const {r,t,id,rand,low,star,glow}=v,age=e.age??t*(e.dur||1),dir=e.dir||1,
        X=x=>(x-e.x)*dir,Y=y=>y-e.y,k=e.tech23?.times||[.2];
  const frame=(x,y,a,s,h,b,fn)=>{
   if(!(b>.004)||!Number.isFinite(x+y+a+s+h)||!s||!h)return;
   c.save();c.translate(x,y);c.rotate(a);c.scale(s,h);c.globalAlpha*=min(1,b);fn();c.restore()
  };
  function fill(p,color,b=1){
   const a=c.globalAlpha;c.globalAlpha*=b;c.fillStyle=color;c.fill(path(p));c.globalAlpha=a
  }
  function tint(color,h=-100){
   if(low)return color;
   const g=c.createLinearGradient(0,h,0,-h);
   g.addColorStop(0,color+'14');g.addColorStop(.44,color);g.addColorStop(1,paper);return g
  }
  // 曲刃，满笔为 100×200，反向挥剑时垂直翻转。
  function arc(x,y,a,w,h,color,b){
   frame(x,y,a,w/100,h/100,b,()=>{
    if(!low)fill('M14 -89Q110 -62 100 36Q124 -58 14 -89M101 52Q84 88 -12 102Q74 90 101 52',color,.86);
    fill(scythe,tint(color),.78);fill(rim,paper);
    if(!low)fill('M1 -78Q100 -32 58 53Q112 -34 1 -78M86 58L104 39L94 55Z',paper,.86)
   })
  }
  function blade(x,y,a,L,color,b){
   frame(x,y,a,L/115,L/115,b,()=>{
    fill(sword,ink,.9);fill('M0 0L-25 -5L-80 -4L-69 0L-80 4L-25 5Z',color);
    fill('M0 0L-32 -3L-82 0L-26 1.5Z',paper);fill(hilt,sun);
    if(!low)fill('M-115 0Q-126 -12 -150 4L-134 -1L-141 3Q-129 -2 -115 0',color)
   })
  }
  function splash(x,y,a,w,h,color,b){
   frame(x,y,a,w*.01,h*.01,b,()=>{
    fill(wave,color,.75);fill('M0 0C55 -8 44 -53 87 -51Q101 -49 104 -39Q89 -53 70 -41L75 -47C48 -32 43 4 0 0M58 -47Q67 -66 81 -59Q68 -59 58 -47M95 -57Q116 -51 111 -42Q105 -54 95 -57',paper)
   })
  }
  function shard(x,y,a,L,color,b){
   frame(x,y,a,L/100,L/100,b,()=>{
    fill(crystal,color,.85);fill('M0 -100L-15 -68L-2 -60L0 0ZM9 -67L5 -25L29 -52L30 -80Z',paper,.85);
    if(!low)fill('M0 -100L-2 -60L11 -73L-2 -55L-13 -66L-3 -61Z',ink,.6)
   })
  }
  function streak(p,x,y,a,w,h,color,b){frame(x,y,a,w*.01,h*.01,b,()=>fill(p,color))}
  function feather(x,y,a,w,color,b){
   frame(x,y,a,w*.01,w*.01,b,()=>{
    fill(plume,color,.8);fill('M8 3Q-50 -17 -97 -10Q-48 -11 8 3',paper)
   })
  }
  function flower(x,y,a,w,color,b){
   frame(x,y,a,w*.01,w*.01,b,()=>{
    for(let i=0;i<5;i++){
     fill(blossom,color,.81);
     if(!low)fill('M0 0C-16 -13 -17 -34 -7 -37L-1 -13L9 -32Z',paper,.57);
     c.rotate(PI*.4)
    }
    star(0,0,28,.29,paper,1)
   })
  }
  // 一条曲线上的破锋、碎墨或飞羽。种子不依赖刷新率。
  function scatter(x,y,a,w,h,color,u,n=7,span=1.8){
   if(low||u<=0||u>=1)return;
   for(let i=0;i<n*v.q;i++){
    const z=a+(rand(i+53)-.5)*span,d=(.32+.73*rand(i+89))*ease(u);
    streak(brush,x+cos(z)*w*d,y+sin(z)*h*d,z+.45*u,12+rand(i)*30,12+rand(i)*24,i%3?color:paper,(1-u*u)*.92)
   }
  }
  function beats(before,after,fn){
   for(let i=0;i<k.length;i++){
    const d=t-k[i];if(d<=-before||d>=after)continue;
    const p=unit(1+d/before),f=unit(d/after);
    fn(i,ease(p),f,p*(1-f*f))
   }
  }
  if(e.fromSect){
   const z=ease(t),b=1-t*t;
   if(e.type==='rain'){
    for(let j=0;j<3;j++)blade((j+.5)*r/3,-179+164*ease(t-.13*j),1.66,115,plum,b)
   }else if(e.type==='nova'){
    for(const s of [-1,1])shard(r*z*.72*s,-6,s*.33,135*z,ice,b);
    streak(orbit,0,-31,0,r*z,109,ice,b)
   }else if(e.name==='归舟剑使'){
    splash(0,0,0,139,164,jade,b);splash(r*z*.72,0,0,117,158,ice,b)
   }else for(const s of [-1,1])feather(48+z*r*.41,-45+15*s,-.33*s,165,paper,b);
   return
  }
  // J 的三种挥剑：平斜、反撩与落刃。外缘跟随判定，内弧留出演员。
  if(id===0){
   const j=(e.combo||0)%3,up=j===1?-1:1,z=ease(t/.68),b=unit(t*14)*(1-t*t),
         col=[jade,ice,sun][j],a=up*(-.94+1.39*z)+(j===2?.27:0);
   arc(26,-48,a,r*(.63+.24*z),up*(60+35*z),col,b);
   if(j===2)arc(35,-32,-a*.77,r*.67,-73,fire,b*.85);
   const x=26+r*.82*cos(a),y=-48+74*sin(a);
   star(x,y,15+9*(j===2),a,paper,b);scatter(x,y,a,28,18,col,t,5,2.8);
   if(!low)streak(orbit,72,-44,a-.44*up,76,33,col,b*.63);
   return
  }
  switch(id){
   case 1:{
    const z=ease(t/.55),x=r*z;
    for(const s of [-1,1])streak(brush,10,-52+s*55,-s*.14,x,65,jade,.72);
    blade(x+28,-24,0,102,ice,(1-t*t)*.87);arc(x-32,-44,0,57,56,jade,1-t*t);
    scatter(x,-44,PI,98,120,ice,t,8,1.6);break
   }
   case 2:{
    const z=ease(t/.65),a=t*PI*1.4;
    for(const s of [-1,1]){
     const x=cos(a)*r*.76*z*s,y=sin(a)*55*s-36;
     splash(x,y,atan2(55*cos(a)*s,-r*.76*sin(a)*s),105,109,ice,1-t*t);
     streak(orbit,0,-40,s*.11,r*z,123+s*28,jade,.92*(1-t));
     feather(x,y,a+s*PI/2,77,paper,.8*(1-t*t))
    }break
   }
   case 3:{
    for(let i=0;i<5;i++){
     const z=unit((t-.014*Math.abs(i-2))/.196),x=(.16+.186*i)*r,y=-228+z*z*224;
     if(!low||i%2===0)blade(x,y,PI*.5,96+24*(i%2),i%2?ice:sun,1-unit((t-.25)*2.3));
     if(z===1){star(x,y,24,0,sun,1-t);if(!low)streak(orbit,x,y-5,0,68*ease(t-.2),36,sun,1-t)}
     else streak(brush,x,y,PI*1.5,87,120,ice,.5)
    }streak(orbit,r*.53,-161,-.1,r*.45,70,sun,1-t);break
   }
   case 4:
    for(const l of e.leaves||[]){
     const o=l.pts.at(-1),z=unit((age-(l.sign<0?.025:.105))/.44);
     if(!o||!z)continue;
     const x=X(o.x),y=Y(o.y),a=-l.sign*(.48+.16*sin(z*PI));
     feather(x,y,a,121,z>.5?paper:jade,1-unit((age-.47)/.2));
     scatter(x,y,a+PI,73,99,jade,z,4)
    }
    if(e.focus)star(X(e.focus.x),Y(e.focus.y),34,.7,paper,unit(1-Math.abs(age-.28)*6));break;
   case 5:
    beats(.36,.64,(i,p,f,b)=>{
     const x=r*p;
     for(const s of [-1,1]){
      streak(brush,0,-26+s*21,s*.014,x,76,ice,b*.7);
      blade(x,-26+s*(20+13*f),s*.09,164,jade,b*(s===1?.53:1))
     }
     streak(orbit,x*.62,-15,0,x*.5,33,paper,b*.84);scatter(x,-14,-2.48,164,60,jade,f)
    });break;
   case 6:{
    const o=e.past?.at(-1);if(!o)break;
    const x=X(o.x),y=Y(o.y),a=age*8.4,b=unit((1.25-age)*7);
    arc(x,y,a,42,62,sun,b);streak(orbit,x,y,-a*.45,64,73,paper,b*.9);
    scatter(x,y,a,76,72,sun,t,6,6);break
   }
   case 7:
    beats(.1,.53,(i,p,f,b)=>{
     const y=-38-i*58,x=(.57+.34*i)*r*p;
     streak(brush,10,-25,atan2(y+25,x),x+28,58,ink,b);
     flower(x,y-35*f,t*.71,48+i*15,rose,b);scatter(x,y,-.83,108,122,rose,f,7,3.4)
    });break;
   case 8:
    beats(.18,.39,(i,p,f,b)=>{
     const x=r*(.25+.5*i);
     for(const s of [-1,1])splash(x-57*s,0,-.22*s,135*s,(182+63*i)*p,ice,b);
     scatter(x,-52,-1.56,112,110,ice,f,8);star(x,-89*p,26,.42,paper,b)
    });break;
   case 9:
    for(const [i,start] of [.16,.52,1.13].entries()){
     const z=(age-start+.13)/.53;if(z<0||z>1)continue;
     const x=X(e.x9),y=Y(e.y9),w=r*[.56,.76,1][i],b=sin(z*PI);
     frame(x,y,.16-i*.15,1,.33,b,()=>{
      for(const s of [-1,1])arc(0,0,6*z+(s<0?PI:0),w,w,rose,.86)
     });
     scatter(x,y,-PI*.5,w,120,rose,z,9,5)
    }break;
   case 10:{
    const x=X(e.pinX),y=Y(e.pinY),z=ease(age/.28),b=unit((e.dur-age)*4);
    for(const s of [-1,1]){
     const a=age*6+s,u=x+106*s*z;
     streak(brush,u,y,-PI/2-.18*s,151*z,32,rose,b);
     feather(u,y-129*z+sin(a)*8,-1.57+.43*s,83,paper,b);
     star(u,y,23,a,sun,b)
    }
    streak(orbit,x,y-5,0,124*z,44,rose,b);break
   }
   case 11:{
    const x=X(e.slab),y=Y(e.floor),d=age-.39;
    if(d<0){streak(brush,x,y,-PI/2,193,103,ink,ease(age/.4));break}
    const z=ease(d/.48),b=unit(1-d/.95);
    for(const s of [-1,1]){
     streak(brush,x,y,-PI*.5+s*1.31,221*z,191,ink,b);
     streak(brush,x,y,-PI*.5+s*1.33,233*z,45,sun,b);
     shard(x+91*s*z,y,.72*s,146*z,ink,b)
    }
    scatter(x,y,-1.57,190,169,ink,d/.87,13,3.3);star(x,y-14,58,.1,sun,b);break
   }
   case 12:
    beats(.13,.34,(i,p,f,b)=>{
     const x=(i+.5)*r/3;
     for(let j=-1;j<=1;j++)shard(x+32*j,-4,.45*j+.18,(138-44*Math.abs(j))*p,ice,b);
     scatter(x,-72,-.82,84,87,paper,f,6,3)
    });break;
   case 13:
    beats(.1,.36,(i,p,f,b)=>{
     const x=(i===1?.75:.25)*r,z=i===2?-1:1;
     arc(x,-45,2*f+(i===2?PI:0),64*p,91,rose,b);
     for(let j=0;j<3;j++)feather(x+z*(42-105*f),-17-29*j,PI*(i!==2)+j*.24,56,rose,b)
    });break;
   case 14:
    for(const f of e.flock||[]){
     if(f.q<=0||f.q>=1)continue;
     const o=f.pts.at(-1),o2=f.pts.at(-4)||f.pts[0],a=atan2(o.y-o2.y,dir*(o.x-o2.x));
     const x=X(o.x),y=Y(o.y),b=sin(f.q*PI);
     for(const s of [-1,1])feather(x-11,y+s*13,a-s*(.28+.27*sin(f.q*16)),119,s<0?paper:ice,b);
     scatter(x,y,a+PI,146,102,paper,f.q,5)
    }break;
   case 15:
    beats(.12,.32,(i,p,f,b)=>{
     const m=e.targets?.[i];if(!m)return;
     const x=X(m.x),y=Y(m.y)-45;
     for(let j=0;j<3;j++)streak(orbit,x,y,(i+j)*.4,48+51*f,55+100*f+j*24,j===1?jade:sun,b);
     blade(x,y,PI*.35+i*.43,82*p,sun,b);scatter(x,y,-.9,116,124,sun,f,5,6)
    });break;
   case 16:{
    const b=unit(4*t)*unit((1-t)*4),x=r*(.72-t*.34);
    frame(x,-36,-.31,1,1,b,()=>{
     fill('M0 0L0 -156Q-53 -98 -99 -76L-77 -77Q-96 -53 -118 -40ZM7 -117L9 -27L46 -43Z',ice,.49);
     fill('M1 8L-2 -165L5 -148L1 8M-13 -131L-83 -86L-16 -123M-12 -81L-120 -47L-14 -74',paper)
    });
    for(const s of [-1,1])splash(x-s*8,0,.1*s,142*s,102,jade,b);
    if(!low)for(let j=0;j<10;j++)streak(brush,r*rand(j),-223+((t*2+rand(j+19))%1)*147,1.92,59,7,paper,b*.78);
    break
   }
   case 17:
    for(const f of e.clones||[]){
     const z=age-f.t,o=f.q,x=X(o.x),y=Y(o.y)-22;
     if(z<.4)arc(x,y,z*6+(x<0?PI:0),55,68,plum,unit(z/.1)*unit((.4-z)/.23));
     if(age<1.6){
      const h=unit((age-1.19)/.4),dx=X(e.hand.x)-x,dy=Y(e.hand.y)-y;
      shard(x+dx*h,y+dy*h,age*4+f.i*1.53,46,ice,.69)
     }
    }break;
   case 18:
    beats(.16,.29,(i,p,f,b)=>{
     const x=(3.5-i)*r/4;
     blade(x,-190+181*p,PI/2,157,plum,b);
     for(const s of [-1,1])splash(x,-40,-.65*s,s*54,154,rose,b);
     star(x,-178,25,0,sun,b)
    });break;
   case 19:{
    const x=.72*r,y=-29-77*ease(t),b=unit(7*t)*unit((1-t)*5);
    glow(x,y,102,79,fire,b*.63);
    for(let j=0;j<8;j++)streak(brush,x,y,t*1.6+.7854*j,86+(j%2)*54,69,j%2?sun:fire,b);
    beats(.2,.26,(i,p,f,b)=>{streak(brush,0,-76+i*28,-.02*i,r*p,210,fire,b);blade(r*p,-76+i*16,0,205,sun,b)});
    break
   }
   case 20:
    for(const f of e.rivers||[]){
     const z=(age-f.start)/.47;
     if(z<0){if(!low)streak(orbit,X(f.x),Y(f.y),-.21,40,52,ice,unit(1+z));continue}
     if(f.burst){
      const d=age-f.burst.t;
      if(d<.33)for(const s of [-1,1])splash(X(f.burst.x),Y(f.burst.y),-.37*s,81*s,128,ice,1-d/.33)
     }else if(f.tip&&z<1){
      const x=X(f.tip.x),y=Y(f.tip.y);
      arc(x,y,PI*.5+.4*sin(z*4),36,74,jade,.83);feather(x,y,PI*.5,122,ice,.87)
     }
    }break;
   case 21:case 22:case 23:case 24:{
    const z=ease(t),b=unit(t*7)*(1-t*t),y=-15-z*65;
    for(const s of [-1,1]){
     if(id===21){splash(12*s,-3,-.25*s,90*s,130*z,ice,b);feather(42*s,y,-PI/2-.41*s,77,paper,b)}
     if(id===22){shard(58*s,0,-.07*s,145*z,sun,b);shard(82*s,0,.25*s,92*z,ice,b)}
     if(id===23){feather(27*s,y+18,-PI*.5-.86*s,83,jade,b);flower(68*s,y-10,s*t,54,jade,b)}
     if(id===24){blade(81*s,y-66*z,-PI/2+.18*s,117,paper,b);arc(0,-59,s===1?0:PI,78,102,sun,b)}
    }break
   }
   default:school()
  }
  // 同一技能格会随师承切换，招名优先，旧的联机事件也可依照传来的流派编号还原。
  function school(){
   const branch=e.branch||0,name=e.name||routes[branch]?.[id-25];
   switch(name){
    case '试锋':
     beats(.14,.32,(i,p,f,b)=>{
      const a=(i?.17:-.17),x=r*p;
      streak(brush,10,i?-92:-12,a,x,106,jade,b);
      for(let j=0;j<4;j++)feather(x*(.44+.18*j),-50+sin(j*.94+t*8)*53,a+.46*cos(j+t*9),81-j*8,j%2?jade:paper,b)
     });break;
    case '无痕剑':
     beats(.1,.31,(i,p,f,b)=>{
      const x=(.15+i*.28)*r;
      arc(x,-48,-.71+1.14*f,79*p,(i%2?-1:1)*97,i===2?sun:jade,b);
      streak(orbit,x+43,-6,0,67,29,paper,b)
     });break;
    case '鸿雁投沙':
     beats(.16,.34,(i,p,f,b)=>{
      const x=(2.5-i)*r/3,y=-197+p*177;
      for(const s of [-1,1]){
       feather(x+s*4,y,PI*.5+s*(1.12-.51*p),112,i===2?sun:paper,b);
       if(!low)feather(x+s*3,y+3,PI*.5+s*(.7-.4*p),90,sun,b)
      }
      scatter(x,-3,-1.57,99,94,sun,f,7,2.95)
     });break;
    case '白翎开剪':
     beats(.11,.27,(i,p,f,b)=>{
      const s=i%2?-1:1,x=r*p*.9;
      streak(plume,x,-71+s*65,.46*s,x,124,ice,b);
      streak(brush,24,-71-s*65,.46*s,x,28,paper,b);
      arc(x-87,-71,.44*s,89*p,117*s,jade,b*.7)
     });break;
    case '长虹渡关':
     beats(.12,.36,(i,p,f,b)=>{
      const col=[rose,sun,jade,ice,plum][i],y=-129+i*33;
      streak(brush,0,y,(2-i)*.038,p*r,135,col,b);
      blade(r*p,y+(2-i)*26,(2-i)*.038,193,col,b);
      star(r*p,y+(2-i)*26,25,i,col,b)
     });break;
    case '残灯缝影':
     beats(.1,.32,(i,p,f,b)=>{
      const x=([.5,3.5,1.5,2.5][i])*r/4;
      streak(brush,x,0,-PI*.5,161*p,207,ink,b*.9);
      blade(x,-170+167*p,PI*.5,140,plum,b);
      streak(orbit,x,-119,-.85+t*4,55,60,rose,b);
      glow(x,-119,46,78,rose,b*.75)
     });break;
    case '飞檐借月':
     beats(.09,.26,(i,p,f,b)=>{
      const s=i%2?1:-1,x=r*.55+s*(1-.85*f)*r*.36;
      arc(x,-51,s<0?PI-.35+f:1-f,55*p,125,plum,b);
      scatter(x,-68,s<0?0:PI,105,145,plum,f,5)
     });break;
    case '入夜无声':
     beats(.09,.28,(i,p,f,b)=>{
      const x=(5.5-i)*r/6,y=-224+p*222;
      streak(brush,x,y,-1.32,240,202,ink,b*.93);
      blade(x,y,1.82,157,i%2?plum:rose,b);
      scatter(x,-17,-.94,96,119,ink,f,6,2)
     });break;
    case '潮生':
     beats(.1,.31,(i,p,f,b)=>{
      for(const s of [-1,1])splash(.55*r+s*r*.46*(1-f),-5,.19*s,-s*r*.42,(116+51*i)*p,i===2?jade:ice,b)
     });break;
    case '分月斩':
     beats(.17,.32,(i,p,f,b)=>{
      frame(0,-37,.19-i*.19,1,.34,b,()=>{
       for(const s of [-1,1])arc(0,0,(s<0?PI:0)+i*1.11+f*2,r*p,r*p,i===1?ice:jade,.76)
      });
      streak(orbit,0,-38,0,r*p,116,paper,b)
     });break;
    case '深潭含雪':
     beats(.16,.32,(i,p,f,b)=>{
      const x=([.5,3.5,1.5,2.5][i])*r/4;
      shard(x,0,(i%2?.14:-.14),213*p,ice,b);
      for(const s of [-1,1])shard(x+s*21,-4,s*.57,105*p,jade,b);
      star(x,-193*p,33,t*4,paper,b)
     });break;
    case '冻浦磨锋':
     beats(.17,.29,(i,p,f,b)=>{
      const x=(i+.5)*r/3;
      for(let j=0;j<3;j++)shard(x-86*f,-25-36*j,PI*.58,133*p,ice,b);
      streak(brush,x-61,-7,.09,196,66,paper,b);scatter(x+48,-57,0,97,138,ice,f,5)
     });break;
    case '霜镜鸣雷':
     beats(.11,.25,(i,p,f,b)=>{
      const m=e.targets?.[i];if(!m)return;
      const x=X(m.x),y=Y(m.y)-55;
      frame(x,y,i*pi3+t,1,.85,b,()=>{
       for(let j=0;j<6;j++){fill('M0 -35L-14 -62L5 -104L9 -63Z',j%2?plum:ice);c.rotate(pi3)}
      });
      star(x,y,80*p,1.61,plum,b)
     });break;
    case '逆水摇橹':
     beats(.12,.42,(i,p,f,b)=>{
      const x=r*(.44+.43*i),y=-136*p;
      blade(x,y,-.98,183,ice,b);splash(x-119,0,-.47,124,189*p,jade,b);
      scatter(x,y,-1.27,80,54,ice,f)
     });break;
    case '双桨平波':
     beats(.21,.43,(i,p,f,b)=>{
      const x=r*(i?1-p:p);
      for(const s of [-1,1]){
       arc(x,-48+s*22,s*f+(i?PI:0),59,74*s,s>0?ice:jade,b);
       streak(brush,x,-48+s*22,s*.31+(i?0:PI),183,72,paper,b)
      }
     });break;
    case '灯船归渡':
     beats(.12,.32,(i,p,f,b)=>{
      const x=r*(i+.5)/5,y=-112+27*p-52*f;
      splash(x-77,0,-.18,146,125*p,ice,b);
      glow(x,y,83,86,sun,b);
      frame(x,y,.19*sin(i+t*7),.8,.8,b,()=>{
       fill('M-23 0Q-34 -34 0 -43Q34 -34 23 0L0 14Z',fire,.93);
       fill('M-15 -44H15V-38H-15ZM-14 9H14V13H-14ZM0 10L-4 37L2 33L6 39Z',sun);
       fill('M0 5C-21 -5 2 -16 -3 -30Q21 -11 0 5',paper)
      })
     });break
   }
  }
 }
 const pi3=PI/3,routes=[
  ['试锋','无痕剑','鸿雁投沙','白翎开剪','长虹渡关'],
  ['试锋','无痕剑','残灯缝影','飞檐借月','入夜无声'],
  ['潮生','分月斩','深潭含雪','冻浦磨锋','霜镜鸣雷'],
  ['潮生','分月斩','逆水摇橹','双桨平波','灯船归渡']
 ];
 return paint
})();
