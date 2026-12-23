// 桃灯夜行 · 拳师劲相。局部原点为出招时的脚底。仅消费动作快照，不推进模拟。
window.Fist27=(()=>{
 'use strict';
 const {cos,sin,PI,max,min,abs}=Math,TAU=2*PI;
 const gold='#ffbe4e',hot='#ff6237',ivory='#fff9c9',jade='#84ffe6',ice='#95f3ff',violet='#c5a2ff',iron='#301c38';
 const paths=new Map(),sat=x=>min(1,max(0,x)),ease=x=>1-(1-sat(x))**3;
 const fade=(x,a,b,c,d)=>sat((x-a)/(b-a))*sat((d-x)/(d-c));
 return function fist(c,e,v){
  const {t,r,id,ink,low,glow,star}=v;
  const f=e.f24,dir=e.dir<0?-1:1,local=x=>(x-e.x)*dir,fy=f?f.y-e.y:0,fx=f?local(f.x):0;
  const times=e.tech23?.times||[.2];
  const lite=low||v.q<.5;
  if(!(t>0&&t<1))return;
  c.save();c.lineJoin=c.lineCap='round';c.globalAlpha*=fade(t,0,.09,.77,1);
  function put(x,y,angle,sx,sy,opacity,fn){
   if(opacity<=.01||!sx||!sy)return;
   c.save();c.translate(x,y);if(angle)c.rotate(angle);c.scale(sx,sy);c.globalAlpha*=sat(opacity);fn();c.restore()
  }
  // All silhouettes are fixed. Moving geometry uses transforms so the cache is bounded.
  function path(d,fill,edge,w=1.6){
   let p=paths.get(d);if(!p){p=new Path2D(d);paths.set(d,p)}
   if(fill){c.fillStyle=fill;c.fill(p)}
   if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke(p)}
  }
  function sweep(x,y,rx,ry,a,b,color,w){
   c.beginPath();c.ellipse(x,y,rx,ry,0,a,b);c.strokeStyle=color;c.lineWidth=w;c.stroke()
  }
  function pair(fn){for(const d of [-1,1])put(0,0,0,d,1,1,()=>fn(d))}
  function beats(span,fn){
   for(let i=0;i<times.length;i++){
    const u=(t-times[i])/span;
    if(u>-.32&&u<1)fn(i,u,fade(u,-.32,-.05,.46,1))
   }
  }
  function shock(x,y,a,k,opacity,col){
   put(x,y,a,k,k,opacity,()=>{
    path('M-17 -67Q38 -9 -13 68Q56 1 -17 -67Z',col,ivory,1.3);
    path('M-19 -43Q10 -10 4 11Q13 -11 -19 -43ZM-55 -17L0 -10L-17 -7ZM-77 23L-4 13L-24 21Z',ivory);
    if(!lite)path('M-6 -75Q64 -13 5 57M-79 -30L-16 -16M-92 7L-7 3',null,col,2)
   })
  }
  function fissure(x,y,k,age,col){
   if(age<0||age>=1)return;
   put(x,y,0,k*(.2+.8*ease(age*2)),k*(.45+.55*sin(age*PI)),sat((1-age)*1.8),()=>{
    path('M-123 4L-66 -4L-75 -11L-26 -7L-43 -32L-6 -14L7 -28L20 -8L78 -17L61 -6L129 4L46 9L67 21L4 9L-21 19L-46 7Z','#291731db',col,2);
    path('M-119 4L-41 -2L-52 -7L0 -3L-17 -15L21 -3L66 -11L46 0L119 4L14 1L43 11L4 5L-6 10L-30 3Z',ivory);
    if(!lite&&k>.5)pair(()=>{
     put(21+56*age,-13-49*sin(PI*age),.8*age,.86,.83,1,()=>{
      path('M-11 0L-3 -18L11 -12L6 5Z M22 -16L28 -28L36 -20L27 -14Z M46 4L50 -4L59 3L51 11Z','#5c3746',col);
      path('M-3 -18L11 -12L-3 -8L-11 0Z M27 -24L36 -20L27 -19Z',ivory)
     })
    })
   })
  }
  // A tiger seen in profile. The crown, fang, illuminated eye and lower jaw each move independently.
  function tiger(x,y,k,roar,tint,alpha){
   put(x,y,-.11*roar,k,k,alpha,()=>{
    glow(1,-18,111,81,tint,.34);
    path('M-169 3Q-91 -6 -71 -36L-113 -46L-53 -53L-65 -76L-19 -50Q23 -61 42 -30L47 -19L82 -5L70 8L73 19L51 22L35 12L12 13L-14 44L-23 31L-73 53L-52 28L-133 42L-98 19Z','#321529ce',tint,3);
    path('M-139 0Q-71 -9 -57 -40L-97 -45L-44 -44L-56 -66L-20 -43Q21 -57 36 -29L-1 -21L-34 -30L-8 -13L-48 -15L-11 -2L-53 6L-26 12L-69 23L-55 10L-108 26L-75 7Z',tint);
    path('M-29 -47L-36 -33L-47 -55ZM-17 -46L-11 -28L-4 -47ZM-2 -48L9 -31L14 -46ZM15 -44L27 -31L27 -42Z',iron);
    path('M-22 -31L29 -22L11 -14L0 -16ZM17 -4Q37 -3 38 -17L48 -12L68 -4L56 4L71 13L47 11L34 5L-8 14Z',ivory);
    path('M56 -7L76 -5L64 3ZM7 -21L14 -20L10 -16Z',iron);
    path('M40 9L52 13L44 35L39 17L24 21L20 11Z',ivory,iron,1.3);
    put(0,19,roar*.34,1,1,1,()=>{
     path('M-38 -7L-14 10L44 10L58 0L51 22L14 32L-31 22L-64 38L-42 13L-83 20Z','#552635',tint,2.4);
     path('M-7 10L26 14L33 2L38 12L51 7L38 21L8 24Z',ivory)
    });
    if(!lite){
     path('M18 6Q77 12 98 32M9 8Q57 19 73 48M-36 -47L-100 -68L-68 -52M-30 30L-112 61',null,tint,1.5);
     star(17,-20,10,.21,tint,.98)
    }
   })
  }
  // Guardian lion, viewed head-on. Paired curled brows and a hinged jaw frame the palm.
  function lion(x,y,k,open){
   put(x,y,.055*sin(13*t),k,k,1,()=>{
    glow(0,0,91,86,gold,.43);
    path('M0 -72L15 -59L35 -67L40 -50L68 -48L58 -24L77 -14L61 3L68 25L48 32L37 56L17 53L0 70L-17 53L-37 56L-48 32L-68 25L-61 3L-77 -14L-58 -24L-68 -48L-40 -50L-35 -67L-15 -59Z','#752937d9',gold,3);
    pair(()=>{
     path('M0 -24Q21 -57 46 -34Q61 -16 42 -11Q30 -9 32 -23Q40 -28 41 -19Q46 -28 35 -31Q19 -33 9 -13L31 -12L50 6L36 31L9 17L0 2Z',gold,ivory);
     path('M4 -24Q31 -19 34 -8Q15 10 4 -24ZM0 4L18 -1L8 13L0 14Z',iron);
     path('M12 -17L23 -14L15 -9ZM26 11L38 17L25 36Z M8 -44L25 -53L23 -39Z',ivory);
     if(!lite)star(17,-13,7,0,ivory,1)
    });
    put(0,24+10*open,0,1,1,1,()=>path('M-26 -1Q-2 7 26 -1L14 18L0 25L-14 18Z',gold,ivory,2));
    path('M0 -60L12 -41L0 -30L-12 -41Z',hot,ivory,2)
   })
  }
  function gauntlet(x,y,ang,k,opacity,col){
   put(x,y,ang,k,k,opacity,()=>{
    path('M-92 -19L-36 -14L-11 -28L21 -30L30 -24L30 17L20 28L-9 29L-38 16L-101 14L-68 1Z','#451e39bf',col,3);
    path('M-72 -13L-35 -10L-31 10L-72 7L-44 2ZM-29 -14L-17 -18L-13 17L-26 14Z M-8 -22L19 -26L24 -19L19 -11L-5 -10Z M1 -7L23 -8L23 1L0 2Z M0 5L23 4L22 13L-3 13ZM-4 16L21 16L15 22L-5 23Z',col);
    path('M-9 -3L-4 -10L11 -12L12 -5L1 0L-3 10L-10 12Z M14 -26L24 -20L23 -12L19 -11L15 -19ZM-20 -20L-15 -21L-11 17L-16 17Z',ivory,iron,1);
    star(27,-10,12,0,ivory,.84)
   })
  }
  function spire(x,y,k,h,col){
   put(x,y,0,k,h,1,()=>{
    path('M-38 0L-46 -28L-23 -22L-15 -79L0 -114L21 -39L34 -57L42 -6L26 5Z','#31476dc9',col,2);
    path('M0 -114L-5 -39L-15 -4L-19 -47ZM3 -23L34 -57L21 -9ZM-36 -9L-46 -28L-13 -9Z',col);
    path('M-15 -79L0 -114L-3 -82L-16 -46ZM26 -41L34 -57L29 -34Z',ivory)
   })
  }
  function lotus(x,y,k,u,col){
   put(x,y,0,k,k,u,()=>{
    path('M0 0Q-42 -34 0 -83Q42 -34 0 0Z',col+'77',ivory,2);
    pair(()=>{
     path('M1 0Q-3 -36 54 -54Q49 -14 1 0Z M12 3Q50 -26 79 -10Q45 12 12 3Z',col+'99',col,2);
     path('M6 -5L49 -47L25 -15Z M27 2L66 -9L57 -3Z',ivory)
    });
    star(0,-23,15,t,ivory,1)
   })
  }

  // The eight reactive skills follow their actual simulation clocks and movable anchors.
  function special(){
   const z=f.time;
   switch(id){
    case 1:{
     const u=z-f.open,hue=f.catch?jade:gold;
     put(fx,fy,0,1,1,sat(1-u/.32),()=>pair(()=>{
      const d=54+max(0,u)*f.r*2;
      put(d,-55,.2,.68,.77,.94,()=>{
       path('M-13 -56L2 -83L12 -61L38 -60L28 -19L17 -28L18 18L-4 51L-9 -9L-20 -34Z','#55354ceb',hue,2.5);
       path('M3 -60L25 -54L12 -33L2 -41L0 21L-6 -21Z',hue);
       star(2,-47,11,z,ivory,.9)
      });
      if(u>0)shock(f.r*ease(u/.26),-54,0,1.29,sat(1-u/.38),hue)
     }));
     break
    }
    case 3:{
     const retreat=z>.62,roar=sin(PI*sat((z-.10)/1.04)),power=fade(z,.05,.18,1.05,1.19);
     pair(()=>{
      tiger(76+f.r*.71,-133+11*cos(z*12),.61+.42*roar,roar,retreat?hot:gold,power*(lite?.73:.92));
      shock(f.r,-56,0,1.24,power,retreat?hot:gold)
     });
     break
    }
    case 5:{
     const u=sat((z-.09)/.73);
     put(fx,fy-76,0,1,1,1,()=>pair(()=>{
      put((1-u)*112+17,-86+151*u,.48-1.05*u,1,.8,.88,()=>{
       path('M-26 -16Q-7 -47 82 -41L54 -30L109 -12Q41 -28 13 5Q53 0 79 16Q13 -1 -17 27L-34 34Z','#156c70ac',jade,2);
       path('M-17 6Q12 -28 71 -34L27 -23L-4 2ZM13 -4L46 -9L14 2Z',ivory)
      })
     }));
     break
    }
    case 9:
     for(const pad of f.pads){
      const x=local(pad.x),age=pad.when?z-pad.when:-1;
      if(age>.60)continue;
      if(age<0){star(x,-8,8+3*sin(z*8+x),z,gold,.8);continue}
      put(x,-65,0,1,1,fade(age,0,.08,.39,.60),()=>pair(()=>{
       put(47-29*ease((age-.12)/.14),0,0,.69,.74,1,()=>{
        path('M-6 -31L12 -53L15 -24L34 -8L31 15L18 23L9 49L-3 27L2 13L16 2L-4 -8Z',iron,gold,3);
        path('M-6 -32L30 -11L17 1L5 -10Z M9 9L27 6L10 33Z',ivory)
       })
      }));
      if(!lite&&age>.23)fissure(x,0,.45,(age-.23)/.36,gold)
     }
     break;
    case 13:
     for(const a of f.ice){
      const age=z-a.at,x=local(a.x);
      if(age<-.08||age>1.36)continue;
      if(age<.38)shock(x+24,-45,.94,.67,fade(age,-.08,.08,.17,.38),ice);
      if(a.crack!=null&&z-a.crack<.48){
       const b=sat((z-a.crack)/.48);
       put(x,-51-b*82,.62*b,.67,.67,1-b,()=>{
        spire(0,0,1,.6,ice);star(0,-54,21,b*2,ivory,1)
       })
      }else if(!lite)star(x,-75+7*sin(x+7*t),6,z*3,ice,.88)
     }
     break;
    case 16:
     for(const p of f.punch){
      const u=(z-p.at)/.38;
      if(u<0||u>=1)continue;
      const x=local(p.x),y=p.y-e.y,d=dir*p.d;
      put(x,y,0,d,1,1,()=>{
       shock(16+u*69,0,p.j%2?-.27:.27,p.j===4?1.3:.87,1-u,gold);
       if(p.j===4)lion(-26,-95,.63+.33*u,u)
      })
     }
     break;
    case 17:
     for(const p of f.rods){
      const u=z-p.at,x=local(p.x),y=p.y-e.y;
      if(u<0||u>.85)continue;
      if(u<.53)put(x,y-113-89*(1-sat(u/.43)),0,.94,.94,fade(u,0,.12,.37,.53),()=>pair(()=>{
       path('M27 19L49 -33L82 -39L62 -21L91 -17L68 -4L42 0L38 26Z','#703638dd',gold,2);
       path('M41 -3L51 -28L69 -32L54 -12Z',ivory)
      }));
      fissure(x,y,p.j===2?1.21:.85,(u-.43)/.39,hot)
     }
     break;
    case 20:{
     const k=fade(z,.46,1.08,1.51,1.81),u=(z-1.53)/.52;
     pair(()=>{
      put(90+51*k,-71-.32*f.r*k,.26*k,.76+.4*k,.71+.37*k,k,()=>{
       path('M-35 33Q-22 -55 49 -67L37 -42L100 -70L85 -39L146 -58L110 -23L132 -23L83 -4L21 -3L-11 35Z','#782536cd',hot,3);
       path('M-25 26L5 -43L0 -12L74 -50L29 -13L103 -26L63 -8L13 -6Z',gold);
       star(19,-11,17,t,ivory,.97)
      });
      if(u>=0)fissure(f.r*.54,-3,min(1.87,f.r/219),u,gold)
     });
     break
    }
   }
  }
  // Root skills. Edges of the waves and ground fractures follow the contact order.
  function basic(){
   switch(id){
    case 0:{
     const k=(e.combo||0)%3,b=[-.14,.19,-.56][k],col=[gold,ink,hot][k],u=ease((t+.02)/.31);
     shock(29+u*r*.74,-43+(k===2?-26:9)*u,b,.54+k*.12,sat((.87-t)*2),col);
     if(k===2)gauntlet(77+18*u,-54,-.43,.72,sat(1.7-2*t),col);
     else if(!lite)star(69+36*u,-34-18*k,12*(1-t),b,ivory,.9);
     break
    }
    case 1:case 3:case 5:case 9:case 13:case 16:case 17:case 20:
     if(f)special();else shock(r*.63,-56,0,1.1,.94,ink);
     break;
    case 2:{
     const u=ease(t*1.32);
     put(r*u,-34,-.06,1,.89,1,()=>{
      path('M-228 4L-168 -8L-202 -22L-85 -14L-104 -35L-24 -25L14 0L-58 24L-99 8L-140 17Z','#eb3a2a80',hot,2);
      path('M-191 0L-74 -5L-94 -21L-71 -13L5 -3L-65 6L-39 14Z',gold)
     });gauntlet(39+r*.8*u,-49,-.13,1.04,1,hot);break
    }
    case 4:beats(.41,(j,u,a)=>{
     gauntlet(63+r*(j?.65:.43)*ease(u+.34),j?-34:-87,j?.18:-.16,j?1.26:.92,a,j?gold:ink);
     if(!lite&&u>0)shock(r*(j?.88:.62),j?-26:-91,.05,.82,a,gold)
    });break;
    case 6:{
     const u=ease(t/.56);
     put(62+r*.65*u,-27-153*u,-.38,1,1,.95,()=>{
      path('M-60 110L-36 39L-48 55L-4 -28L8 1L42 -8L14 29L-12 38L-4 49Z','#c56c38be',gold,2);
      path('M-40 86L-3 1L-3 31L19 9L7 26Z',ivory);star(2,0,31,t*4,gold,.96)
     });fissure(77,0,.65,(t-.14)/.69,gold);break
    }
    case 7:{
     const u=t*TAU;
     put(0,-19,-.06,r/216,1,.94,()=>pair(()=>{
      put(151*cos(u),26*sin(u),.17+.14*sin(u),.68+.28*cos(u),1,.87,()=>{
       path('M-170 4Q-55 10 22 -12L8 -28Q62 -15 63 8Q-8 33 -170 4Z','#fb4a35ae',gold,2);
       path('M-96 13L45 -2L36 7L10 11Z',ivory)
      })
     }));break
    }
    case 8:
     beats(.48,(j,u,a)=>{
      put(r*(j?.625:.17)+94*ease(u+.34),-3,.02,.84+j*.4,.92,a,()=>{
       path('M-120 -4Q-53 -10 -18 -83Q13 -152 76 -115Q29 -101 44 -72Q17 -89 20 -57Q34 -15 86 -7L36 3L-21 -6Z','#197ec9a9',ice,3);
       path('M-82 -11Q-27 -35 -12 -79Q13 -135 66 -115Q11 -120 9 -71Q-4 -41 -35 -33L-29 -40Z',ivory);
       if(!lite)path('M-48 -70L-37 -86L-38 -71ZM6 -120L-1 -139L15 -125ZM74 -93L88 -109L85 -91Z',ice)
      })
     });break;
    case 10:
     beats(.38,(j,u,a)=>{
      const x=j===2?205-146*sat(u):85+66*j;
      put(x,-52-21*sin(t*PI),u*.7,1.2,1.2,a,()=>{
       path('M-23 7Q-25 -11 -6 -22L-11 -42Q17 -33 15 -9L28 -20Q36 10 0 28Q-21 21 -23 7Z','#bd326aa6',hot,2);
       path('M0 17Q-15 0 1 -23Q6 -5 15 0L11 14Z',gold);
       star(0,5,13,u,ivory,1)
      })
     });break;
    case 11:
     for(let j=0;j<(lite?2:4);j++){
      const u=(t*2+j*.19)%1;
      put(35+u*r*.82,-55,t*.14-.09,.41+.53*u,.51+.43*u,sin(u*PI),()=>{
       path('M-160 31Q24 -83 42 -21Q58 14 -101 55Q49 -22 5 -29Q-34 -35 -160 31Z',jade,ivory,1);
       path('M-80 13L121 0L-12 -5Z',ivory)
      })
     }break;
    case 12:
     beats(.29,(j,u,a)=>{
      const m=e.targets?.[j],x=m?local(m.x):r*(.37+j*.14),y=m?m.y-e.y-91:-103,sz=.9;
      put(x,y,.05*j,sz,sz,a,()=>{
       path('M-27 -27L5 -38L33 -22L29 15L4 32L-28 21Z','#473978c8',violet,2);
       path('M-7 -23L12 -27L4 -6L19 -9L-11 25L-5 3L-20 8Z',ivory);
       put(0,2,u,.78+u*.48,.78+u*.48,1,()=>path('M-49 0L-62 -12L-45 -7L-30 -15L-36 -3L-27 9ZM35 -13L45 -22L45 -9L69 -4L44 2L37 18Z',violet,ivory))
      })
     });
     break;
    case 19:
     // The drum skin parts on the last beat and the crack continues into the floor.
     beats(.33,(j,u,a)=>{
      const x=r*(.34+.115*j),k=.77+j*.15;
      put(x,-83,.08*sin(17*t),k,k,a,()=>{
       pair(()=>{
        put(4+max(0,u)*(j===3?45:11),0,.14*max(0,u),1,1,1,()=>{
         path('M0 -51Q46 -51 46 0Q46 51 0 51L18 14L2 13L23 -13L7 -12Z','#4a285db6',violet,3);
         path('M12 -45L35 -24L18 -26ZM24 35L34 2L28 12Z',ivory)
        })
       });
       shock(50+u*55,7,-.15,.88,.96,violet)
      })
     });
     fissure(r*.66,0,1,(t-.73)/.27,violet);break;
    case 14:
     put(r*.57,-127+95*ease((t-.53)/.23),2.6*t,1.1,1.1,1,()=>{
      path('M39 -59C-92 -75 -78 102 48 61Q-36 49 39 -59Z','#419adab8',ice,2.4);
      path('M1 -47Q-65 4 12 60Q-40 9 1 -47Z',ivory)
     });
     if(t>.63)fissure(r*.58,0,1.12,(t-.63)/.36,ice);break;
    case 15:
     beats(.36,(j,u,a)=>{
      put(78+j*67,-21-29*j,-.45-.64*sat(u),.8+j*.12,1,a,()=>{
       path('M-100 6Q29 28 58 -99L71 -56L85 -74Q58 45 -100 6Z',hot,gold,2);
       path('M-46 13Q21 17 57 -53Q21 27 -46 13Z',ivory);
       star(62,-75,16,t*4,gold,1)
      })
     });break;
    case 18:{
     const u=sin(PI*t),x=54+(r-76)*u;
     put(x,-61-41*u,.11,t<.5?1:-1,1,1,()=>{
      path('M-142 -42Q-56 0 -27 -28L2 -47L-4 -21Q41 -19 53 5Q20 30 -26 14L-39 36L-58 13L-98 25L-79 5Z','#392054bd',violet,2.5);
      path('M-92 -17Q-17 6 3 -14L28 0L8 0L-7 13ZM-44 12L-77 19L-41 2Z',violet);
      star(19,-5,9,0,ice,1)
     });break
    }
   }
  }


  function mantra(){
   const u=ease(t*1.6);
   if(id===23){lotus(0,-126-12*u,.61,.89,ice);return}
   pair(()=>{
    switch(id){
     case 21:put(86-36*u,-58,-.17,.85,.85,1,()=>{
      path('M-14 -35L14 -58L44 -22L38 6L21 39L-2 25Z','#352339bf',gold,2);
      path('M-9 -29L14 -49L27 -24L4 -11ZM6 -3L31 -16L18 25Z',gold,ivory)
     });break;
     case 22:gauntlet(71,-47-59*u,-1.26,.72,1,hot);break;
     case 24:put(60-18*sin(t*PI),-21-112*t,.16,.91,1,1,()=>{
      path('M4 -24Q-46 19 18 72Q-10 26 14 7L23 -7L10 -5L22 -32L9 -18Z','#ed3d3fb0',gold,2);
      star(5,1,9,t,ivory,.88)
     });break
    }
   })
  }
  function school(){
   switch(e.name){
    case '破阵拳':
     beats(.49,(j,u,a)=>{
      put(65+ease(u+.32)*r*(j?.63:.28),-60,j?-.16:.13,1,1,a,()=>{
       path('M-39 -57L-11 -47L22 -67L42 -37L43 30L25 60L-9 47L-39 56L-23 0Z','#713345ae',gold,3);
       path('M-23 -43L5 -36L3 43L-22 29L-13 11ZM10 -42L25 -56L30 -37L19 -5L23 47L13 40Z',ink);
       shock(25+40*u,0,0,.95,1,gold)
      })
     });break;
    case '挑灯':
     put(r*(.34+.44*ease(t*2)),-41-147*ease(t),.25*sin(7*t),1,1,1,()=>{
      path('M-33 32Q-56 -12 -8 -49L-11 -75Q23 -57 20 -20L41 -39Q52 -2 27 32L0 96Z','#ff4d3594',gold,2);
      path('M-14 -29L16 -29L26 0L14 23L-14 23L-25 0ZM-19 30L16 30L1 61Z',gold,iron);
      star(0,-1,24,t,ivory,.99)
     });break;
    case '赤蛇缠腕':{
     const u=sin(PI*min(1,t*1.22)),k=1-.38*t;
     put(52+r*.51*u,-78,.07*sin(t*12),k,1,1,()=>{
      const d='M-148 14Q-45 -90 9 -12C68 65 -110 53 -48 -32Q-3 -89 46 -64';
      path(d,null,hot,12);path(d,null,gold,4);
      put(45,-66,.1+.38*sin(12*t),1,1,1,()=>{
       path('M-21 -19L6 -28L45 0L41 14L22 9L34 22L-8 14L-21 0Z','#aa263d',gold,2);
       path('M10 -5L32 -1L18 3L34 12L25 14ZM30 6L76 17L62 19Z',ivory);
       star(13,-9,6,t,ivory,.97)
      })
     });break
    }
    case '星炭连珠':
     beats(.26,(j,u,a)=>{
      const x=56+r*(.34+.11*j)*ease(u+.36),y=-54+39*cos(j*3.5);
      put(x,y,.21*cos(j),j===4?1.6:.92,1,a,()=>{
       path('M-132 17L-72 -2L-99 -16L-30 -11L-8 -22L26 0L2 25L-41 15Z','#c9332db8',hot,2);
       star(0,1,24,u,gold,1)
      })
     });break;
    case '焚舟破釜':{
     const u=ease(t*1.57);
     pair(()=>{
      put(45+r*.47*u,-22-20*sin(t*PI),.27*(1-u),.65+.45*u,.57+.6*u,1,()=>{
       path('M-65 8L-121 -45L-45 -33Q-66 -69 -42 -121L-18 -79L-6 -156Q43 -108 3 -64L50 -100L44 -147Q107 -97 55 -37L96 -65L73 -3L22 13Z','#bb2727bc',hot,3);
       path('M-54 -12L-73 -31L-12 -20L-37 -83L-13 -53L-6 -99L10 -34L32 -57L34 -23L63 -44L33 0Z',gold);
       path('M-27 -10L-11 -17L-8 -48L3 -25L21 -30L14 -14Z',ivory)
      });
      if(t>.72)fissure(r*.55,0,1.29,(t-.72)/.28,gold)
     });break
    }
    case '石狮蹬门':
     beats(.55,(i,u,a)=>{
      const x=r*((i+.41)/2+.23*sat(u));
      put(x,-92,0,1,1,a*.9,()=>{
       if(i===1)lion(0,0,.59+.39*ease(u+.36),sin(sat(u)*PI));
       else put(0,23,-.15,.78+sat(u)*.4,.78+sat(u)*.4,1,()=>{
        path('M-34 11Q-20 -17 0 -9Q26 -17 36 18L23 32L0 26L-22 32Z M-46 -6L-45 -34L-29 -14L-31 1ZM-24 -22L-19 -54L-4 -29L-9 -12ZM5 -21L16 -56L24 -28L14 -11ZM28 -8L51 -40L46 -4L32 3Z','#622536d2',gold,3);
        path('M-17 10L-2 -6L22 17L-9 16Z',ivory)
       })
      });
      fissure(x,0,.8,u,gold)
     });break;
    case '崩崖落斧':
     beats(.41,(i,u,a)=>{
      const x=(2.5-i)*r/3;
      put(x,-97-131*(1-ease(u+.31)),.54*u,i===2?1.21:.82,i===2?1.21:.82,a,()=>{
       path('M-8 -125H8V46H-8Z','#622e38',gold,2);
       pair(()=>{
        path('M3 -31Q55 -53 62 -89Q91 -12 39 40L4 25Z','#704156d6',gold,2);
        path('M25 28Q75 -1 62 -89Q91 -15 39 40Z',ivory);
        path('M5 -16L45 -44L20 1L6 10Z',ink)
       })
      });fissure(x,0,i===2?1.2:.82,u,ink)
     });break;
    case '雷鼓撼城':
     beats(.29,(j,u,a)=>{
      const x=(j%2?1:-1)*r*(.22+.084*j);
      put(x,-9,0,1,1,a,()=>{
       const d='M-52 -221L3 -155L-25 -145L22 -82L-6 -91L0 -2';
       path(d,null,violet,10);path(d,null,ivory,3);
       shock(8,-47,.2,.88,1,violet)
      });
      if(!lite)fissure(x,0,.62,u,violet)
     });break;
    case '铜钟':
     pair(()=>{
      put(147-71*ease(t),-18,.06*sin(t*11),.8,.73+.3*sin(t*PI),1,()=>{
       path('M-18 0V-112L-35 -131L-23 -150H23L35 -131L18 -112V0L0 17Z','#542c35cb',gold,3);
       path('M-25 -136H23L13 -122H-15ZM-5 -117L8 -111L3 -29L-5 -19ZM-18 -16H18L0 6Z',ink);
       if(!lite)for(let j=0;j<3;j++)sweep(0,-55-j*21,31,10,t*7,t*7+5,ivory,3)
      })
     });break;
    case '卸甲掌':
     beats(.36,(j,u,a)=>{
      put(r*(j+1.4)/4,-74,0,1,1,a,()=>pair(()=>{
       put(9+52*sat(u),-36*sin(u*PI),u*.9,.83,.89,1,()=>{
        path('M-8 -27L3 -42L38 -31L25 9L33 31L2 42L-5 8L6 1Z','#634645ca',gold,2);
        path('M-2 -24L33 -29L27 -19L4 -14ZM5 2L19 -3L24 15L6 21Z',ivory)
       })
      }))
     });break;
    case '石佛推门':
     beats(.38,(j,u,a)=>{
      put(r*((j+.45)/3+.17*sat(u)),-50,.05,1.15,.94+.14*j,a,()=>{
       path('M-31 26L-42 -12L-54 -33Q-50 -47 -37 -37L-25 -24L-29 -77Q-19 -91 -14 -76L-10 -50L-9 -94Q0 -105 5 -91L7 -49L12 -82Q24 -91 26 -78L24 -39L35 -58Q46 -62 44 -48L35 -5L24 20L20 42L-24 42Z','#b57928bc',ivory,2);
       path('M-26 -16L-1 -36L26 -22L3 16Z',gold);
       star(1,-11,17,u,ivory,1)
      })
     });break;
    case '莲座听雨':
     beats(.31,(j,u,a)=>{
      const x=r*(.9-j*.2);
      lotus(x,-7,.65+.31*ease(u+.32),a,j%2?ink:jade);
      if(!lite)sweep(x,-3,59+u*29,11,0,TAU,ink,1.5)
     });break;
    case '金轮伏魔':{
     const u=sin(t*PI);
     pair(()=>{
      put(75+u*r*.46,-101,t*5,.68+.44*u,.68+.44*u,1,()=>{
       sweep(0,0,53,53,0,TAU,gold,8);sweep(0,0,44,44,0,TAU,ivory,2);
       const n=lite?4:8;
       for(let j=0;j<n;j++)put(0,0,j*TAU/n,1,1,1,()=>{
        path('M45 -15L86 -12L66 -3L50 31L48 16L33 -1L12 -10L40 -8Z',gold,ivory)
       });
       star(0,0,24,t,ivory,1)
      })
     });break
    }
    case '卧虎吞溪':{
     const u=r*(.81-.36*ease(t)),open=sin(PI*t);
     tiger(u,-111,.76+.25*open,open,ice,.92);
     if(!lite)for(let i=0;i<3;i++){
      put(u+52,-74,.23*i-.39,.74+sin(t*8+i)*.13,.49,.9,()=>{
       path('M0 0Q62 22 109 -26Q168 -73 218 -49Q153 -60 117 -10Q66 44 0 0Z',ice)
      })
     }
     break
    }
    case '雪岭封关':
     beats(.44,(i,u,a)=>{
      const x=(.5+[0,3,1,2][i])*r/4;
      put(x,0,.12*(i%2?1:-1),1,1,a,()=>{
       spire(0,0,1.29,1.8*ease(u+.29),ice);
       if(!lite)star(0,-180*ease(u+.29),19,u,ivory,1)
      })
     });break;
    case '沉岳归根':
     beats(.54,(j,u,a)=>{
      const x=r*(j?.67:.42);
      put(x,-17-63*(1-ease(u+.33)),0,j?1.26:.92,1.04,a*.78,()=>{
       path('M-126 11L-98 -38L-65 -54L-48 -31L-12 -131L14 -164L42 -76L62 -87L112 -37L128 9Z','#67434ccc',gold,2);
       path('M-99 -34L-64 -52L-76 -11L-23 -77L13 -154L-2 -44L31 -76L17 -12L58 -77L63 -42L102 -25L65 -26L25 0Z',ink);
       path('M-27 -86L14 -164L33 -96L15 -110L6 -90L4 -113Z',ivory)
      });fissure(x,0,j?1.39:.98,u,gold)
     });break
   }
  }
  try{
   if(id<21)basic();else if(id<=24)mantra();else school()
  }finally{c.restore()}
 }
})();
