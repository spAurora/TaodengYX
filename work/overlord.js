/* 桃灯夜行 · 秘境异相。世界坐标以足底为原点，绘制器不保存战斗状态。 */
(()=>{
'use strict';
const {sin,cos,PI}=Math, ink='#24182c',voidInk='#110e20',ivory='#fff4d7',white='#fffff6',
  brass='#ffc860',sun='#fff0a4',rust='#a25330',rouge='#e84f3b',jade='#78ffe1',mist='#b6efff';
// 明部、固有色、暗部、魂火。后两轮另换头面、兵器或座驾轮廓。
const silk=[
 ['#ffad92','#db3853','#6e1538','#bcffda'],['#9de5ac','#34816b','#173942','#ffdd78'],
 ['#ffe57a','#ee893b','#9a2a3a','#9cffeb'],['#59e3d5','#2f8999','#2b355c','#ffdda5'],
 ['#e8c1ff','#9352c0','#3e245d','#8affea'],['#89eeff','#348bd1','#2a3278','#9bfff2'],
 ['#e9a160','#b3322e','#52213b','#fff077'],['#dbf9ff','#84b4e8','#364f84','#ff8b79'],
 ['#ffb443','#e64124','#651834','#ffe469'],['#f0eea8','#71bdb1','#45647c','#fff5a3'],
 ['#a988ff','#554897','#251c47','#4bffe4'],['#ff7464','#a5223c','#3d1534','#ffdeb0']
];
const paths=new Map();
let g,z,variant,hue1,hue2,hue3,spirit,t,wave,pulse,step,stride,phase,injury,
  charge,lash,drive,ritual,chant,surge,bob,shake,swivel,drift;
function at(x,y,theta,sx,sy,fn){
 g.save();g.translate(x,y);if(theta)g.rotate(theta);if(sx!==1||sy!==1)g.scale(sx,sy);
 fn();g.restore()
}
function pair(x,y,r,fn){for(const sign of [-1,1])at(sign*x,y,r*sign,sign,1,()=>fn(sign))}
function path(s,fill,edge=ink,w=2.6){
 let item=paths.get(s);if(!item){item=new Path2D(s);paths.set(s,item)}
 if(fill){g.fillStyle=fill;g.fill(item)}if(edge){g.lineWidth=w;g.strokeStyle=edge;g.stroke(item)}
}
function line(s,edge=ink,w=2){path(s,null,edge,w)}
function oval(x,y,w,h,f,e=null,n=2.4){
 g.beginPath();g.ellipse(x,y,w,h,0,0,PI*2);
 if(f){g.fillStyle=f;g.fill()}if(e){g.strokeStyle=e;g.lineWidth=n;g.stroke()}
}
function seg(x,y,u,v,e,w=2){
 g.strokeStyle=e;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()
}
function grad(top,bottom,a,b,c){
 const j=g.createLinearGradient(0,top,0,bottom);
 j.addColorStop(0,a);if(c)j.addColorStop(.55,b);j.addColorStop(1,c||b);return j
}
const cloth=(u,v)=>grad(u,v,hue1,hue2,hue3);
const gilt=(u,v)=>grad(u,v,sun,brass,rust);
const paper=(u,v)=>grad(u,v,white,ivory,'#d39c77');
const steel=(u,v)=>grad(u,v,'#687996','#353557',voidInk);
function glow(x,y,s,col){
 const j=g.createRadialGradient(x,y,0,x,y,s);j.addColorStop(0,col+'b4');j.addColorStop(1,col+'00');
 g.fillStyle=j;g.fillRect(x-s,y-s,s*2,s*2)
}
function stone(x,y,r,c=spirit){
 oval(x,y,r,r,c,ink,1.7);oval(x-r*.28,y-r*.35,r*.32,r*.25,white)
}
function charm(x,y,r,s=1,cold=false){
 at(x,y,r+wave*.07,s,s,()=>{
  path('M-6 -2L6 0 7 25 2 21 0 26 -6 23Z',cold?grad(0,23,mist,'#36b9a8'):gilt(0,23),ink,1.9);
  line('M-3 4L3 4M-3 8L3 8 -2 12 3 13 -2 16M0 5V20',cold?ink:'#a52828',1.55);
  oval(0,0,2,2,cold?jade:rouge,ink,1)
 })
}
function bell(x,y,r,s=1){
 at(x,y,r+sin(t*5+x)*.13-.38*drive,s,s,()=>{
  line('M0 0V12',rust,4);line('M0 0V12',brass,1.7);
  oval(0,18,3,5,gilt(13,23),ink,1.35);
  path('M-9 19L-6 12Q-6 6 0 6Q6 6 6 12L9 19Z',gilt(6,19),ink,1.75);
  line('M-6 15H6',rust,1.3);oval(-2,10,2,1.5,white)
 })
}
function flower(x,y,s,col){
 at(x,y,.16*wave,s,s,()=>{
  for(let i=0;i<5;i++)at(0,0,i*PI*.4,1,1,()=>path('M0 2Q-9 -2 -5 -9L-1 -8L2 -11Q8 -5 0 2Z',col,ink,1.35));
  stone(0,0,3.75,brass)
 })
}
function plume(x,y,r,s,col=spirit){
 at(x,y,r+.18*pulse,s,s*(1+.12*wave),()=>{
  path('M-3 2Q-18 -4 -9 -17L-6 -11Q-9 -22 5 -31C-2 -18 11 -17 7 -10L12 -14Q15 -2 3 2Z',grad(-29,2,col,hue2,hue3),ink,2);
  path('M0 1Q-7 0 -3 -12L0 -8L5 -14Q9 0 0 1Z',col,null);oval(0,-4,2.3,3,white)
 })
}
function eye(x,y,r,a=0,style=0){
 const blink=cos(t*2.9+z)>.995&&!phase&&!charge;
 at(x,y,a,r,r*(blink?.15:1),()=>{
  if(style===1){
   path('M-13 -5Q-7 -4 11 -8Q9 9 -3 7Q-10 6 -13 -5Z',voidInk,ink,1.4);
  }else oval(0,0,10.5,11,voidInk,ink,1.4);
  if(phase||charge>.52){glow(0,0,11,spirit);oval(1,0,2.6,6.9,white)}
  else if(style===2){oval(0,0,6,6,ivory);oval(2,0,1.6,5,voidInk)}
  else{oval(2+wave,-1,4.1,4,spirit);oval(1+wave,-2,1.7,1.7,white)}
  if(style===0)line('M-7 5L-6 14M-3 8L-3 11',ink,2.2)
 })
}
function mouth(x,y,s,open){
 at(x,y,-.1,s,s*(1+.68*lash),()=>{
  if(open){
   path('M-20 -5Q-7 4 20 -8Q15 9 1 10Q-13 9 -20 -5Z',voidInk,'#7d2a39',1.7);
   path('M-14 -1L-8 0 -10 4Z M-7 0L0 0 -4 5Z M1 0L7 -1 5 5Z M8 -2L15 -4 11 3Z M-4 8L-1 5 1 9Z M3 8L6 4 9 7Z',ivory,null)
  }else line('M-17 -3Q-2 7 17 -3M-12 -3L-13 2M-6 0L-7 5M0 1V6M6 0L7 5M11 -3L13 2',ink,2.35)
 })
}
function wisp(x,y,s){
 glow(x,y,18*s,spirit);plume(x,y,.3*wave,.74*s);
 oval(x+6,y-23*s,1.8,2.7,spirit)
}
function fan(x,y,r,size){
 at(x,y,r,size,size,()=>{
  const angle=.16+.058*charge+.095*surge;
  for(let i=-3;i<=3;i++)at(0,0,i*angle,1,1,()=>{
   path('M0 0L-5 -31Q0 -37 6 -32L2 -1Z',i%2?paper(-34,0):cloth(-33,0),ink,1.5);
   line('M-3 -28L3 -28M0 -17V2',rust,1.5)
  });stone(0,0,4,brass)
 })
}
function sedan(){
 const open=Math.min(1,phase*.56+charge*.4+lash*.7);
 // 轿杆下四只纸脚踩着相反的拍子。
 for(let i=0;i<4;i++){
  const k=i%2?1:-1;
  at(i*28-42,-28+2*wave,k*.52*step+.1,1,1,()=>{
   path('M-6 0L6 0 3 19 8 23 -5 23Z',paper(0,21));
   path('M-6 17L4 17Q13 24 18 18Q18 32 -7 26Z',cloth(18,27));line('M-3 21L3 21',sun,2);
  })
 }
 at(drift,bob+3*sin(t*5),swivel,1,1,()=>{
  if(phase){
   pair(50,-114,.16*drive,()=>{
    path('M-12 1Q19 -18 13 -34L20 -28L26 -43Q36 -17 10 4Z',gilt(-39,4),ink,2.5);
    line('M4 -2L18 -16L23 -29',rouge,2);
    at(14,-8,-.34-.31*drive+.14*pulse,1,1,()=>{
     path('M-3 0Q7 28 -4 46L0 74L8 66L15 79L10 48L16 33L6 0Z',cloth(0,73));
     line('M1 5Q11 28 2 49L7 60',sun,1.55)
    })
   })
  }
  path('M-55 -119H54L49 -29H-51Z',grad(-116,-33,hue3,'#1b1128',voidInk),ink,4);
  pair(50,-110,0,()=>{
   path('M-5 0H6V82H-6Z',gilt(0,82));line('M1 6V76',hue2,4);
   line('M-4 40H4M-5 70H4',sun,3)
  });
  const lift=14*lash+8*chant;
  at(4+drive*7,-73-lift,.08*wave+.17*drive,1,1,()=>{
   path('M-21 9Q-32 17 -38 45H36Q34 16 20 10Z',cloth(10,47));
   line('M-14 15L6 39M16 13L-8 37',brass,4);flower(1,31,.7,hue1);
   path('M-29 -8Q-29 -36 1 -31Q30 -34 30 -4L33 34L25 29L20 39H-19L-25 34L-33 40Z',steel(-35,30));
   path('M-23 -4Q-21 -23 0 -22Q28 -20 24 -2L21 17L6 26L-14 21L-22 8Z',paper(-18,24),ink,2.8);
   eye(-10,0,.87,.14);eye(12,-2,.79,-.25,2);mouth(3,13,.78,phase||charge>.4);
   oval(-15,10,4.3,2.8,rouge);oval(17,8,3.3,2.3,rouge);
   at(0,-16-11*open,-.11+.22*open,1,1,()=>{
    path('M-29 21Q-37 -17 -3 -18Q30 -24 32 9L25 8L21 20L6 13L-13 18L-19 11Z',cloth(-18,19));
    line('M-29 14L-20 6L-12 12L5 7L20 14L25 2L31 4',brass,2);
    line('M-17 -8L-11 7M-4 -13L-2 5M13 -11L19 4',hue3,2.1);
    flower(-4,-11,1.04,ivory);flower(8,-9,.68,hue1)
   })
  });
  pair(42,-104,-.2*open,side=>{
   path('M-4 -3L7 0Q-3 31 10 62L-5 65L-13 60Q-5 42 -9 34Q-21 24 -26 -4Z',cloth(-2,62));
   line('M-19 1L-7 29L-2 31L1 53M-5 -3L0 26',hue3,2);line('M-10 36L2 31M-11 40L2 36',brass,3);
   at(0,48,side*.22*step-.33+drive*.9,1,1,()=>{
    path('M-4 -8Q15 -8 29 6L37 4L29 12L36 17L13 13L4 20Z',paper(-7,19));
    line('M5 8L13 3L20 8M16 10L22 8',hue2,1.8);
    if(side>0)fan(29,8,.62+drive*.96,1.12);
    else charm(24,8,.09,1.07,true)
   })
  });
  path('M-64 -41L-43 -44L-18 -38L21 -39L48 -44L65 -38L55 -24H-53Z',cloth(-43,-24));
  path('M-85 -32H86L90 -27L87 -21H-86L-90 -28Z',steel(-30,-20));
  line('M-83 -28H82',brass,2.6);pair(64,-26,0,()=>{stone(0,0,6.6,rouge);bell(0,0,.07,.91)});
  flower(0,-32,1.28,ivory);
  // 轿顶变体分别为桃花天盖、簇生菌盖及铁戟火檐。
  pair(43,-118,.17,()=>{
   if(!variant){flower(4,-15,1.13,'#ff98b2');flower(-10,-20,.72,ivory)}
   if(variant===1){
    path('M-5 0L0 -20H10L6 1Z',paper(-20,0));
    path('M-12 -13Q-10 -38 8 -33Q19 -32 23 -15Q3 -8 -12 -13Z',cloth(-33,-14));
    oval(3,-26,5.4,3.7,jade);oval(14,-21,2.4,2.1,ivory)
   }
   if(variant===2){plume(4,-13,-.2,1.13);path('M-9 0L-4 -16L5 -4L16 -22L10 4Z',steel(-18,3),brass,2)}
  });
  path('M-74 -132Q-57 -118 -26 -140L-10 -148H9L21 -141Q49 -121 75 -132Q71 -109 53 -108H-54Q-68 -114 -74 -132Z',cloth(-146,-108),ink,3.6);
  line('M-69 -126Q-48 -119 -21 -137M70 -126Q46 -120 22 -136M-60 -114H60',brass,2.6);
  pair(17,-140,0,()=>line('M0 0Q6 16 25 22M-8 0Q-8 9 4 20',hue3,2.2));
  path('M-14 -145L0 -161L14 -145L0 -132Z',gilt(-161,-132));stone(0,-145,6);
  pair(61,-111,.17*wave,()=>{
   bell(0,0,.12,.95);
   path('M-7 18L7 18L13 42L7 39L4 48L-2 37L-10 42Z',cloth(18,45));
   if(phase)eye(1,28,.62,-.16,1)
  });
  if(phase)eye(0,-122,1.05,.07,2);
 })
}
function bellMonk(){
 pair(21,-29,0,side=>{
  at(0,-Math.max(0,side*stride)*9,side*step*.47,1,1,()=>{
   path('M-14 0L15 0L11 14L24 20L21 29H-14L-17 19Z',steel(0,28));
   line('M-13 20Q4 13 16 18M-14 24H20',brass,2.6)
  })
 });
 at(drift,bob,swivel+.023*step,1,1,()=>{
  if(phase){
   // 两条浮金手臂从袈裟后立起，在敲钟时合掌。
   pair(31,-57,-.22-.19*drive,()=>{
    path('M-7 -10L19 -38L36 -41L16 -2L6 9Z',cloth(-40,9));
    at(28,-37,.24+.28*drive+.085*wave,1,1,()=>{
     path('M-8 10L-16 -10L-12 -17L-7 -12L-6 -33Q-3 -38 0 -32L1 -18L4 -39Q9 -42 10 -33L9 -19L14 -28Q19 -30 18 -21L16 -9L9 5Z',gilt(-38,10));
     line('M-8 -14L-2 -8L-4 -1M0 -21V-16M9 -20L7 -12',rust,2);
     eye(4,-8,.54,.16,1);
     path('M-13 0L11 -6L15 4L-9 11Z',steel(-4,10),brass,1.8)
    })
   })
  }
  // 整口钟从背后抬起。钟舌比钟身晚半拍。
  at(-22-5*drive,-82-14*charge+13*lash,-.3+step*.12-.41*drive,1,1,()=>{
   oval(0,-51,15,14,null,ink,11);oval(0,-51,15,14,null,brass,5);
   path('M-56 43L-46 18L-42 -17Q-40 -51 0 -50Q42 -51 44 -11L46 18L57 42Z',variant===1?cloth(-50,42):gilt(-50,43),ink,3.75);
   path('M-43 -24Q0 -38 43 -24L46 3Q0 -8 -44 3Z',steel(-29,4));
   for(let i=-3;i<=3;i++)stone(i*11,-15+i*i*.68,3.9,i%2?brass:spirit);
   line('M-48 13Q0 4 49 13M-51 21Q0 12 51 21M-33 -31Q-24 -45 2 -45',rust,3);
   oval(0,41,57,11,voidInk,ink,4);oval(0,42,55,9,null,sun,2);
   at(-13,39,.56*drive+.37*wave,1,1,()=>{seg(0,0,2,12,ink,6);stone(2,14,10,brass)});
   if(variant===1)pair(42,-10,.38,()=>path('M-3 4L11 -24L17 -20L22 -32L21 -10L15 3Z',paper(-28,3)));
   if(variant===2)pair(38,-9,.13,()=>path('M-2 -4L12 -22L10 -10L32 -18L21 -4L28 -5L15 5L2 3Z',paper(-16,4)));
   if(phase){
    eye(-29,16,.92,0,2);
    line('M-7 -47L-27 -24L-23 -6L-38 4L-31 22L-42 35',voidInk,4);
    line('M-7 -47L-27 -24L-23 -6L-38 4L-31 22L-42 35',spirit,1.8)
   }
  });
  path('M-38 -83Q-57 -70 -41 -32L-53 -12L-27 -15L-21 -8L1 -18L22 -9L40 -20L51 -11L43 -55L28 -83Z',cloth(-90,-12),ink,3.4);
  path('M-31 -77L-20 -86L41 -36L34 -25Z M31 -84L40 -66L-27 -17L-36 -30Z',paper(-76,-20));
  line('M-37 -40Q-3 -29 36 -43M-36 -35Q0 -25 39 -39',rust,4);
  pair(33,-69,0,side=>{
   at(0,0,(side>0?-.85:-.1)+.34*step*side-(side>0?.55:.51)*drive,1,1,()=>{
    path('M-15 -9Q8 -21 20 -4L24 18L13 32L-17 24Z',cloth(-13,26));
    line('M-13 13L11 20L22 11M-14 18L13 24L21 18',brass,2);
    if(side===1)at(7,26,1.16+drive*.79,1,1,()=>{
     path('M-4 -49H3V30H-4Z',gilt(-44,32));bell(0,22,0,.67);
     path('M-14 -55L-9 -66L7 -68L16 -58L14 -34L7 -27H-9L-16 -36Z',steel(-64,-29));
     line('M-13 -56H14M-14 -38H13',brass,4);stone(0,-47,6.7);
     if(phase)plume(0,-58,-.12,.95)
    });
    path('M-7 20L9 22Q21 28 13 39L-3 40L-10 31Z',paper(21,39));line('M-3 35V39M4 33V39M11 33V37',rust,2)
   })
  });
  for(let i=-5;i<=5;i++){
   let y=-48-i*i*.78+sin(t*4+i)*1.55+4*lash;
   stone(i*6.8+2,y,6.6,i%2?hue3:'#ac542e')
  }
  charm(0,-46,.15+.21*drive,1.18,true);
  at(14+9*drive,-91+5*charge,.11+.2*drive+.085*step,1,1,()=>{
   pair(26,-2,.19,()=>{oval(0,3,8,17,paper(-12,19),ink);bell(0,13,0,.71)});
   path('M-27 -10C-27 -43 28 -44 27 -10L24 12L10 25H-11L-25 12Z',paper(-34,23),ink,3.3);
   path('M-26 -11Q-7 -8 1 -3Q16 -10 28 -14L24 4L9 11L1 6L-8 12L-24 5Z',hue3,ink,2);
   eye(-11,0,.86,.3,1);eye(13,-1,.89,-.2,1);
   mouth(3,15,.8,phase||charge>.7);
   if(!variant){
    for(let i=-1;i<=1;i++)for(let j=0;j<2;j++)oval(i*8,-24+j*6,2.1,2.2,rust);
    line('M-23 -7L-8 -11L-4 -6M7 -9L24 -12',hue2,3)
   }else if(variant===1){
    path('M-27 -7L-32 -24L-19 -21L-20 -33L-10 -26L1 -45L11 -26L22 -32L19 -19L33 -25L27 -7L0 -14Z',cloth(-43,-10));
    stone(1,-22,8,ivory)
   }else{
    path('M-32 -15L-16 -38L-4 -34L6 -47L18 -32L29 -33L32 -15L14 -20L1 -12L-16 -21Z',paper(-39,-12));
    stone(0,-24,6.3,hue2)
   }
   if(phase)eye(1,-17,.84,0,2);
  })
 })
}
// 木偶以腕、肘、膝为关节，线头接在腕、膝和头顶。
function rod(ax,ay,bx,by,w){
 seg(ax,ay,bx,by,ink,w+4);seg(ax,ay,bx,by,ivory,w);seg(ax+1,ay+1,bx+1,by+1,rust,w*.36)
}
function opera(){
 const dy=bob+4*wave-9*charge+3*lash,hd=drift+drive*6;
 const bar=-149+2*wave,tilt=drive*.123+step*.086;
 const strings=(x,y,u,v)=>{
  seg(x,y,u,v,ink,3.5);seg(x,y,u,v,phase?spirit:'#ffe49a',1.5)
 };
 pair(0,0,0,side=>{
  const knee=23+side*step*10,ky=-34+dy-step*side*4;
  const ankle=18+side*step*18;
  const heel=-8-7*Math.max(0,stride*side)-4*lash;
  const elbow=45+side*hd,ey=-71+step*side*12+dy;
  const wrist=67+drive*8+hd*side,wy=-58+dy-charge*21+lash*16+sin(t*4+side)*10;
  strings(61,bar+tilt*side*60,wrist,wy);strings(22,bar+tilt*side*22,knee,ky);
  rod(9+side*hd,-54+dy,knee,ky,7);rod(knee,ky,ankle,heel,6);
  stone(knee,ky,6,brass);
  at(ankle,heel,.18*side*step,1,1,()=>path('M-6 -5H6L10 0L20 -4L16 6H-8Z',cloth(-4,6)));
  rod(14+side*hd,-87+dy,elbow,ey,9);rod(elbow,ey,wrist,wy,7);
  stone(elbow,ey,7,hue2);
  at(wrist,wy,side*.2+drive*.45,1,1,()=>{
   stone(0,0,6.4,brass);
   if(!variant){
    path('M-6 -15Q-25 3 -2 21Q18 7 7 -4L0 3L-5 -1Z',gilt(-13,20));
    line('M-9 -5L-6 10',ivory,2)
   }else if(variant===1){
    path('M-8 4L-6 -15L8 -34L12 -31L6 -9L9 8L3 13Z',paper(-30,10));
    line('M-7 3L8 -26',rust,2)
   }else fan(0,-1,.21,.91);
   if(phase){
    at(0,7,.28*wave,.86,.86,()=>{
     path('M-15 -2L-3 1L8 -5L15 -2L10 16L1 24L-10 19Z',paper(-3,22));
     eye(-5,9,.48,0,2);eye(6,7,.47,0,1);mouth(1,16,.36,false)
    })
   }
  })
 });
 at(hd,dy,swivel*.6,1,1,()=>{
  path('M-17 -90H17L22 -70L14 -56L35 -24L14 -29L9 -20L1 -33L-18 -25L-26 -32L-36 -26L-12 -55L-25 -77Z',cloth(-90,-27),ink,3);
  pair(19,-68,.14,()=>{
   path('M-8 -17L13 -17L24 -4L14 7L-5 1Z',steel(-16,7));line('M0 -11L11 -12L17 -6M3 -4L11 -3',brass,2)
  });
  path('M-18 -67L0 -59L17 -67V-55L1 -47L-19 -55Z',gilt(-66,-46));stone(0,-57,6.5);
  rod(0,-96,0,-75,8);strings(2,-113,0,bar-dy);
  at(2,-103+5*lash,.15*sin(t*3)-drive*.34,1,1,()=>{
   pair(26,-9,.5,()=>{
    if(variant===2)plume(0,0,.07,.93);
    else path('M-8 -4L-14 -14L12 -33L5 -19L16 -22L12 -9L3 -3Z',variant===1?steel(-33,0):cloth(-33,0));
    bell(1,-1,-.12,.86)
   });
   path('M-30 -13L-15 -19L-1 -16L15 -23L30 -17L34 0L24 -4L19 13L3 28L-14 19L-23 10L-20 4L-30 9Z',paper(-22,22),ink,3.15);
   path('M-27 -13L-14 -15L-5 -5L-11 10L-17 16L-21 1L-17 3L-21 -7ZM5 -9L26 -15L21 -3L16 10L8 6Z',hue2,null);
   eye(-10,-2,.83,.11,2);eye(12,-3,.98,-.25);
   mouth(2,14,.88,phase||lash>.15||chant>.1);
   if(phase)line('M-3 -17L2 -9L-1 -2L3 3L-4 8L0 16L-3 23',voidInk,2.5);
   path('M-27 -14L-30 -25L-14 -22L-2 -36L9 -23L27 -30L23 -14L-1 -8Z',gilt(-35,-11));
   if(variant===1)charm(1,-24,-.17,.82,true);else flower(0,-22,1,hue1)
  })
 });
 at(0,bar,tilt,1,1,()=>{
  path('M-72 -5H72L75 0L71 5H-71L-76 0Z',steel(-5,5));
  line('M-68 0H68',brass,2.4);pair(56,0,0,()=>stone(4,0,5.8,hue2));
  path('M-13 -8L-3 -15L12 -9L12 7L2 13L-12 7Z',cloth(-13,11));
  eye(0,-2,.77,.12,1)
  if(phase)pair(52,0,.1+wave*.12,()=>{
   path('M-16 -2L-8 -18L1 -24L-1 -11L19 -27L14 -11L26 -16L13 3Z',cloth(-23,3));
   line('M-7 -1L13 -17M6 -3L15 -8',sun,1.8);stone(4,0,6.3)
  })
 })
}
function waveCrest(x,y,r,s){
 at(x,y,r,s,s,()=>{
  path('M-9 3C-10 -16 8 -34 27 -30Q46 -23 32 -11Q33 -19 23 -16Q18 -13 31 -3L21 5Z',grad(-28,3,spirit,hue2,hue3),ink,1.95);
  line('M-5 -8Q15 -41 33 -24M6 0L12 -8M15 -4L17 -12',white,1.95);
  oval(2,-24,2.1,2.3,ivory);oval(10,-30,3,2.6,ivory)
 })
}
function ferryman(){
 const rock=.046*sin(t*3.8)+.027*step;
 at(0,bob,rock,1,1,()=>{
  // 船尾的引魂灯一直向下垂，随舟的侧倾稍后摇摆。
  line('M-49 -30L-62 -112L-83 -108',ink,8);
  line('M-49 -30L-62 -112L-83 -108',brass,3.7);
  at(-80,-108,.22*wave-rock-.22*drive,1,1,()=>{
   line('M0 0V15M0 34V46',rust,3);
   oval(0,24,13,15,cloth(8,40),ink);
   line('M-8 10H8M-8 38H8',brass,3);
   eye(0,22,.77,-.1,2);bell(0,43,-.1,.66)
  });
  at(drift,-1,swivel*.81,1,1,()=>{
   path('M-28 -93L18 -101L47 -83L35 -71L48 -55L37 -49L53 -24L-48 -20L-37 -45L-46 -53L-31 -74L-44 -71Z',cloth(-97,-24),ink,3.3);
   line('M-35 -66L-17 -76L-31 -51L-16 -57L-23 -43M29 -72L37 -62L25 -62L34 -50',hue3,3);
   path('M-22 -83L20 -91L8 -48L0 -35L-13 -58Z',steel(-83,-35));
   line('M-10 -75L7 -57L16 -75M-9 -63L1 -49L8 -53',brass,2);
   pair(21,-75,0,side=>{
    at(0,0,.25+.32*side*step-.49*drive,1,1,()=>{
     path('M-7 -6L12 -8L25 14L12 25L-3 22Z',cloth(-7,24));
     line('M1 15L10 16L20 9',sun,2);
     rod(9,20,8,34,6);stone(8,34,6,ivory);
    })
   });
   at(5+5*drive,-98+4*wave-5*chant,.085*wave+.15*drive,1,1,()=>{
    path('M-29 -1L-13 -21L17 -17L28 0L20 17L10 15L9 28L2 39L-4 26L-11 32L-13 19L-22 22L-19 8Z',steel(-11,27));
    path('M-19 -6L3 -19L24 -4L21 11L12 14L2 22L-18 12Z',paper(-15,20));
    eye(-7,1,.88,.12,2);eye(14,0,.86,-.32,1);mouth(4,13,.86,phase||charge>.7);
    pair(15,16,.38+.19*pulse,()=>{
     path('M-9 -3L6 -8L13 -3L24 -6L18 0L21 4L8 6L1 4Z',paper(-7,6),ink,1.85)
    });
    at(-3,-11,-.07-.14*drive,1,1,()=>{
     path('M-56 -4L-34 -13L-4 -38L7 -37L25 -17L60 -9Q35 5 14 3L1 9L-32 4Z',variant===1?paper(-38,9):variant===2?steel(-38,9):gilt(-37,9),ink,3.2);
     line('M-45 -5L-23 -12L-3 -32L-13 -6M8 -32L17 -6M16 -22L32 -10M-39 -2L3 3L41 -6',variant===2?brass:rust,2);
     if(!variant){
      path('M-12 -24Q-2 -45 26 -36L17 -30L31 -25L16 -21Z',cloth(-35,-20));
      flower(-11,-23,1.08,'#ff9cae')
     }else if(variant===1){
      pair(25,-5,.15,()=>path('M-5 -4L1 9L5 -2L12 12L17 -7Z',grad(-7,12,jade,mist)));
      stone(0,-18,7)
     }else{
      path('M-18 -26L-35 -49L-17 -35L-10 -39L-5 -28L12 -27L30 -44L32 -29L18 -19Z',gilt(-46,-19));
      eye(0,-14,1.01,.05,2)
     }
     charm(-30,-4,.25,.95,variant===1)
    })
   });
  });
  // 划桨沿船帮下切，桨刃在前景覆住衣袖。
  at(42+8*drive,-60-8*chant,.38+drive*.79+step*.26,1,1,()=>{
   path('M-4 -64L4 -64L4 60L-4 60Z',gilt(-65,60));
   path('M-3 -27L-12 -45L-10 -70L2 -83L14 -68L13 -52L3 -27Z',variant===2?steel(-82,-31):cloth(-83,-28));
   line('M-6 -64L1 -75L9 -64M-3 -48H8M0 -39V-59',ivory,2);
   stone(1,-60,6);charm(-2,-26,-.22,.83,true);
   path('M-9 4L-6 -5H6L12 5L7 12H-7Z',paper(-4,12));line('M-3 2L8 3M-4 6L9 7',rust,2)
  });
  path('M-89 -55L-59 -41L-23 -39L53 -43L76 -63L90 -62L73 -24L43 -9L-50 -8L-79 -31Z',steel(-54,-9),ink,3.5);
  line('M-78 -43L-50 -35L18 -33L55 -37L78 -54M-65 -26L-45 -16L42 -17L66 -29',brass,2.6);
  if(phase){
   for(let i=-2;i<=2;i++)eye(i*18,-25+2*cos(i),.75,i*-.14,i%2?2:1)
  }else{
   line('M-45 -28Q-21 -21 -4 -27Q15 -19 42 -27',hue1,3);
   stone(1,-26,7)
  }
 });
 for(let i=-2;i<=2;i++)waveCrest(i*32-11+3*sin(i+t*4),-5+2*cos(i+t*3),.04*i,.53+.05*sin(t*4+i)+.14*phase)
}
// 后八场各有独立的骨架，仍由同一套机关时钟驱动。
function mineShade(){
 pair(26,-32,0,s=>{
  for(let i=0;i<3;i++){
   const swing=step*s*(i===1?1:-1);
   at(i*7,-i*9-5*Math.max(0,swing),i*.13+.13*swing+.17*drive,1,1,()=>{
    path('M-9 -7L19 -20L34 -12L39 13L33 31L19 1L13 -2L-5 12Z',steel(-17,28));
    path('M15 -13L27 -10L31 8L22 -4Z',hue1,null);stone(17,-10,4.6)
   })
  }
 });
 at(drift,bob,swivel,1,1,()=>{
  pair(34,-83,.16+.27*drive,()=>{
   path('M-8 5L-10 -37L0 -60L14 -46L14 -22L29 -42L39 -30L31 -8L45 -11L30 14L3 22Z',cloth(-50,12),ink,3.2);
   line('M1 -50L5 -16L11 -39M10 2L29 -31L26 -13',mist,3);
   if(phase)eye(17,-6,.83,-.37,2)
  });
  oval(0,-118,23,29,null,ink,14);oval(0,-118,23,29,null,brass,7);
  path('M-39 -117L39 -117L48 -99L39 -34L24 -20H-23L-40 -32L-47 -97Z',steel(-110,-20),ink,4);
  path('M-34 -104H34L38 -72L27 -37L-29 -38L-37 -74Z',grad(-103,-37,hue3,spirit,'#338eaf'),brass);
  glow(1,-67,48,spirit);
  oval(0,-71,26,28,voidInk,hue1,3);oval(0,-71,19,21,spirit);
  oval(4+wave*3,-70,5+8*charge,19,voidInk);oval(-7,-83,5,4,white);
  path('M-50 -99L-45 -116L-27 -122L-19 -132H18L27 -121L44 -117L51 -100L19 -104L0 -93L-18 -104Z',steel(-129,-95),ink,3.2);
  line('M-40 -111L-24 -114L1 -103L20 -115L41 -112',brass,3);
  stone(0,-115,7.1);
  at(0,-40+7*charge+3*lash,0,1,1,()=>{
   path('M-42 -6L-23 0L-18 -11L-11 1L0 -5L9 1L22 -10L26 0L42 -6L37 14L3 22L-31 16Z',steel(-8,20));
   line('M-31 6L-14 12L2 9L21 12L31 5',spirit,3);
   if(phase)mouth(0,9,.88,true)
  });
  at(46,-49,.36+.93*drive+.12*step,1,1,()=>{
   rod(0,15,0,-60,5);
   path('M-30 -52Q-5 -84 32 -53L7 -58L-3 -51L-7 -56Z',paper(-70,-51));
   stone(1,-59,5,hue2);stone(1,-5,10,brass)
  });charm(-42,-65,.42+.3*drive,1.21,true)
 })
}
function siren(){
 at(drift,bob+4*wave,swivel*.72,1,1,()=>{
  // 螺壳的盘面代替钟楼的钟盘，鳍扇跟随回声展开。
  at(-9,-74,.09*wave-.18*drive,1,1,()=>{
   oval(0,0,68,68,cloth(-68,68),ink,4);
   for(let i=0;i<12;i++)at(0,0,i*PI/6,1,1,()=>{
    path('M-15 -50L-12 -62L0 -72L13 -64L17 -49L6 -43Z',paper(-70,-45),ink,2);
    stone(0,-60,4.6,i%3?brass:spirit)
   });
   oval(0,0,50,50,hue3,brass,4);
   line('M-45 15Q-15 66 29 27Q57 -6 16 -30Q-21 -43 -30 -7Q-31 15 -12 20',mist,6)
  });
  pair(29,-66,.15+.33*drive,()=>{
   path('M-9 6Q28 -54 65 -39L48 -18L58 -14L40 -4L55 5L29 12L27 31L0 19Z',cloth(-41,22));
   line('M4 9L53 -34M6 12L39 -10M10 14L33 10',spirit,2.1);
   bell(35,4,.08,1.03);if(phase)plume(30,-11,.38,.93)
  });
  path('M-19 -76Q-46 -49 5 -30Q16 -13 -14 -16L-41 -31L-37 -16L-49 -5Q-32 -7 -17 -3Q48 4 29 -40L18 -80Z',cloth(-75,0),ink,3.1);
  line('M-13 -57Q-12 -41 13 -38Q31 -35 17 -16',sun,3);
  for(let i=-3;i<=3;i++)stone(i*7,-43-i*i*1.8,5.2,i%2?ivory:spirit);
  at(2,-88+6*charge,.1*wave-.19*drive,1,1,()=>{
   path('M-28 -13Q-32 13 -8 27L3 30L22 19L32 -11L3 -27Z',paper(-22,27));
   path('M-31 -4L-33 -27L-19 -25L-21 -34L-2 -28L15 -39L14 -25L32 -29L35 -3L23 -11L2 -3L-21 -12Z',cloth(-38,1));
   eye(-11,3,.88,.22,1);eye(13,1,.89,-.17,2);mouth(2,16,.65,phase||charge>.3);
   path('M-29 -13L-38 -47L-17 -31L-12 -53L0 -41L14 -57L17 -33L39 -48L30 -15L0 -9Z',gilt(-56,-10));
   stone(0,-30,12,ivory);if(phase)eye(0,-29,.92,0,2);
   pair(27,-8,.19,()=>{stone(0,8,5);stone(1,18,4,ivory);stone(0,27,3,spirit)})
  })
 })
}
function blade(x,y,r,sz,fire=false){
 at(x,y,r,sz,sz,()=>{
  rod(0,13,0,-29,6);
  path('M-7 -10L-12 -57L-2 -84L3 -64L12 -71L6 -10Z',fire?grad(-84,-9,ivory,brass,rouge):steel(-81,-12),ink,3);
  line('M-5 -17L-8 -52L-2 -75',ivory,2.6);
  path('M-18 -17L-9 -9L0 -16L8 -10L17 -17L12 -4L0 1L-14 -5Z',gilt(-16,0));stone(0,-9,4);stone(0,4,8,hue2);
  if(phase)plume(1,-52,.19,.98)
 })
}
function bannerGeneral(){
 at(drift,bob+3*wave,swivel,1,1,()=>{
  pair(11,-48,.43-.16*drive,side=>{
   at(0,0,pulse*.072+step*.08*side,1,1,()=>{
    rod(0,8,0,-109,4);
    path('M0 -107L24 -103L49 -110L34 -95L44 -92L27 -79L49 -72L23 -69L14 -61L1 -66Z',cloth(-109,-66));
    line('M4 -101L32 -99M5 -74L18 -70M7 -93L19 -98L13 -84L23 -89L12 -77',brass,2.8);
    path('M0 -122L7 -109L1 -101L-6 -110Z',gilt(-122,-104))
   })
  });
  at(-8,-31,.16*step,1,1,()=>{
   path('M-23 -27L23 -21Q41 0 8 19L-29 30L-18 16L-46 23L-22 7L-40 9Z',grad(-27,30,hue2,ink,'#482a49'));
   line('M-23 2Q8 0 14 -9M-9 12L5 8',brass,2.5)
  });
  path('M-42 -84H40L30 -58L44 -24L18 -31L0 -21L-22 -31L-37 -25L-27 -59Z',steel(-78,-22));
  for(let i=0;i<3;i++)at(0,-62+i*11,0,1,1,()=>path('M-28 -9L0 0L28 -9L30 -1L2 10L-27 1Z',cloth(-9,7),brass,2));
  stone(1,-42,6);pair(33,-77,.19+.17*step,side=>{
   path('M-11 -5L15 -24L10 -10L28 -12L24 7L5 20L-12 12Z',gilt(-24,12));
   blade(22,28,.89+drive*.72+side*.23*step,.81,phase)
  });
  at(1,-94,.12*wave+.23*drive,1,1,()=>{
   path('M-28 -12L-23 13L-4 26L15 19L31 -11Z',voidInk,brass,2.6);
   eye(-11,-1,.9,.16,1);eye(13,-3,1,-.16,1);
   path('M-26 6L-11 2L1 10L16 1L23 8L14 23L0 32L-15 27Z',steel(2,29));line('M-10 11L-11 20M0 15V26M11 10L9 20',sun,3);
   plume(-3,-24,-.74+.3*drive,1.38);
   path('M-40 -1L-26 -31L1 -42L25 -34L40 -2L21 -8L3 -3L-18 -9Z',cloth(-36,-4));
   pair(13,-19,.12,()=>path('M-10 0L12 -9L21 -23L18 -4L-6 9Z',gilt(-23,9)));
   if(phase)eye(0,-19,.88,0,2);else stone(1,-19,7)
  })
 })
}
function snowKeeper(){
 at(drift,bob+3*wave,swivel*.65,1,1,()=>{
  // 鲤尾先甩动，雪姥随后抛出炭盆。
  at(-32,-38,.24*wave+.54*drive,1,1,()=>{
   path('M0 -8Q-26 -54 -66 -45L-53 -20L-33 -12Q-72 -11 -64 20L-29 13L-20 24L2 8Z',cloth(-45,24));
   line('M-10 -5L-52 -36M-12 1L-52 10',white,2.3)
  });
  at(-11,-81+7*charge,-.08+.19*drive,1,1,()=>{
   path('M-27 -5Q-48 6 -44 39L-26 36L-1 42L34 34L32 22L43 14L24 -7Z',cloth(-6,38));
   path('M-31 12Q-50 -36 -19 -49Q9 -67 32 -38L39 -7L30 14L-1 27Z',paper(-57,17));
   path('M-24 -9L-9 -30L19 -27L26 -14L20 9L2 19L-17 13Z',hue3);
   eye(-9,-7,.89,.05,2);eye(12,-8,.92,0,2);mouth(2,6,.69,true);
   pair(29,-28,.26,()=>path('M-9 -3L-1 -26L4 -11L18 -27L11 8L3 26Z',grad(-26,22,white,mist,hue2)));
   flower(-20,-29,1,hue2);charm(-27,-18,.13,1.12,true)
  });
  at(37+12*drive,-69-19*charge,.15*step,1,1,()=>{
   plume(0,-2,.1,phase?1.53:1.12,'#ff7935');
   path('M-24 -7H23L14 9L5 13H-13Z',steel(-7,12),brass);glow(0,-17,32,'#ff6d22')
  });
  path('M-57 -44Q-17 -76 48 -50L72 -41L58 -36L74 -28L60 -11Q-9 11 -57 -30Z',cloth(-53,-4),ink,3.3);
  path('M-32 -18Q11 -18 62 -29L55 -15Q12 2 -32 -18Z',ivory,null);
  eye(43,-38,1.35,-.1,2);
  for(let i=0;i<4;i++)at(-24+i*11,-39,0,1,1,()=>line('M4 -7Q-10 1 4 8',ivory,2.3));
  at(-2,-26,.15+.34*wave,1,1,()=>path('M11 0L-8 2L-26 17L-9 16L-11 21L5 12Z',paper(0,18)));
  line('M66 -34Q90 -46 99 -18M67 -29Q87 -24 87 -4',brass,2.5)
 })
}
function lockBride(){
 pair(20,-25,0,side=>{
  at(0,0,step*.55*side,1,1,()=>path('M-10 -3H9L7 12L18 21L6 25H-15Z',steel(-3,25)))
 });
 at(drift,bob,swivel,1,1,()=>{
  pair(26,-92,.23+.15*wave,side=>{
   path('M-4 5Q49 -22 57 16L49 13L61 46L32 35L35 59L3 35Z',cloth(-9,53));
   line('M13 11L29 13L42 27',sun,3);
   for(let i=0;i<4;i++)oval(i*8,i*6-3,7,6,null,brass,3.3);
   blade(19,36,.19+.83*lash-.43*charge+.27*side*step,1.16,true)
  });
  oval(0,-71,27,39,null,ink,23);oval(0,-71,27,39,null,brass,15);oval(0,-71,27,39,null,ivory,3);
  path('M-39 -71L-20 -77L0 -66L20 -77L40 -72L44 -28L28 -13L0 -18L-25 -11L-44 -25Z',steel(-76,-12),brass,3.5);
  path('M-31 -61L-7 -60L0 -51L9 -60L31 -62L24 -30L1 -21L-25 -32Z',cloth(-57,-23));
  oval(0,-48,10,10,voidInk);path('M-4 -46L5 -46L10 -28H-10Z',voidInk,null);
  if(phase)eye(0,-48,1.02,0,2);else stone(1,-47,4);
  at(0,-108+3*charge,-.14*drive,1,1,()=>{
   pair(24,-12,.34,()=>{plume(4,-3,.19,1.14,'#ffae35');bell(6,20,.21,1.01)});
   path('M-31 -6Q-22 -34 14 -30L31 -10L23 12L2 28L-18 17Z',paper(-32,20));
   eye(-10,1,.91,.14,1);eye(12,-1,.81,-.23,1);mouth(1,13,.62,phase||lash>.4);
   path('M-30 -4L-41 -30L-19 -20L-13 -40L0 -29L18 -46L23 -26L40 -33L31 -7L13 -14L0 -6L-18 -13Z',cloth(-34,-8),ink,3);
   flower(-17,-17,1.21,brass);flower(2,-19,.84,hue1);stone(23,-19,5.2)
  })
 })
}
function towerWarden(){
 at(drift,bob+wave*4,swivel,1,1,()=>{
  for(let i=0;i<3;i++){
   const s=.42+i*.24;
   at(sin(t*3+i)*5,-20-i*25,.09*wave,s,s,()=>{
    path('M-38 -29H38V6L3 20L-36 5Z',cloth(-26,12));line('M-18 -20V2M0 -19V8M19 -22V3',sun,4);
    path('M-61 -34L-25 -28L0 -40L23 -28L61 -34L44 -12L3 -2L-42 -13Z',steel(-34,0),brass,3);
    pair(40,-14,.11,()=>bell(0,0,.15,.91))
   })
  }
  path('M-7 -12L0 0L9 -12Z',gilt(-12,0));
  pair(43,-85,.31+.28*drive,()=>{
   path('M-8 -9Q17 -26 39 -46L35 -25L53 -34L40 -12L46 -17L31 3L19 5L6 13Z',paper(-41,9));
   line('M4 -3L29 -26M13 1L33 -13',hue2,2.7);
   bell(23,0,.08,1.39);if(phase)eye(21,20,.63,0,2)
  });
  at(1,-109+.5*pulse+6*lash,-.14*drive+.05*wave,1,1,()=>{
   oval(0,-5,40,40,null,ink,9);oval(0,-5,40,40,null,brass,5);
   path('M-29 -8L-16 -29H16L30 -5L16 20L5 16L-2 35L-9 20L-21 23Z',paper(-26,26));
   eye(-10,-3,.88,.17,1);eye(10,-2,.8,-.07,2);
   pair(1,7,.21+.19*pulse,()=>path('M-1 0Q13 -12 30 -2L41 -4L29 9L16 7L9 12Z',paper(-5,9)));
   path('M-42 -18L-21 -30L-23 -45L-2 -39L21 -45L23 -31L43 -20L27 -13L0 -20L-26 -12Z',cloth(-43,-17));
   stone(0,-28,8,brass)
  })
 })
}
function threeMerchant(){
 at(drift,bob,swivel*.7,1,1,()=>{
  path('M-23 -97L-53 -56L-49 -13L-25 -24L-18 -4L-4 -12L14 -3L23 -18L51 -10L54 -59L34 -92Z',cloth(-92,-7));
  pair(35,-60,.17+.45*drive,()=>{
   path('M-13 2L9 -8L34 -2L48 29L23 22L15 36L-9 23Z',steel(-3,30));bell(17,15,.32,1.22)
  });
  for(const i of [-1,1,0])at(i*(40+charge*16),-99+Math.abs(i)*12+6*sin(t*4+i),i*.31+.2*drive,1,1,()=>{
   path('M-29 -15L-18 -28L7 -23L20 -29L34 -9L21 17L3 31L-21 17Z',paper(-28,27));
   path('M-25 -13L-34 -29L-16 -23L0 -35L22 -21L29 -27L23 -9L1 -15Z',i<0?steel(-30,-10):i?gilt(-28,-9):cloth(-30,-10));
   eye(-11,-1,.94,-i*.28,i===1?1:0);eye(12,-3,.82,i*.32,i<0?2:1);
   if(i<0){oval(2,15,5,8,ink);line('M-12 8L-14 17M12 3L14 11',hue2,3)}
   else if(i)line('M-14 14L-4 9L1 12L6 8L15 13',rouge,3.5);
   else{mouth(2,14,.87,true);stone(0,-19,5,spirit)}
   if(phase)charm(i<0?-17:17,9,.32+.28*drive,.88,true)
  });
  at(0,-42,.12*step-.16*drive,1,1,()=>{
   path('M-39 -14H39V15H-39Z',steel(-15,15),brass,3);
   for(let i=-3;i<=3;i++){const x=i*10;seg(x,-11,x,12,ivory,2);stone(x,-6+3*sin(t*5+i),4,brass);stone(x,5+3*cos(t*6+i),4,hue1)}
  })
 })
}
function feastMaster(){
 at(drift,bob+3*wave,swivel*.69,1,1,()=>{
  oval(0,-99,61,61,grad(-160,-42,'#ffa66a','#b12734','#3b1029'),ink,4);
  oval(0,-99,54,54,null,brass,2);
  pair(46,-97,.18+.13*step,()=>{
   path('M-7 1L5 -18L4 -37L18 -23L24 -51L32 -32L29 -14L42 -22L30 0L13 17Z',steel(-44,15),brass,2);
   if(phase)plume(17,-27,.36,.98)
  });
  path('M-17 -90L-53 -59L-50 -30L51 -25L50 -58L23 -86Z',cloth(-85,-32));
  path('M-32 -75L-19 -83L18 -39L10 -35Z M21 -81L31 -72L-16 -37L-23 -45Z',paper(-78,-38));
  at(0,-96+drive*9,.12*wave+.16*drive,1,1,()=>{
   path('M-32 -8Q-38 -39 -6 -34Q21 -46 33 -25L28 18L40 34L12 24L-16 23L-34 36Z',steel(-35,27));
   path('M-23 -6L-6 -25L20 -10L20 12L1 25L-21 10Z',paper(-23,17));
   path('M-1 -22L22 -9L20 13L1 24L4 10L-3 7L2 -7Z',hue3,ink,1.8);
   eye(-11,0,.88,.19,2);eye(12,1,.85,-.29);mouth(0,14,.66,phase);
   path('M-25 -20L-32 -40L-11 -32L2 -51L15 -35L32 -41L23 -20L1 -14Z',steel(-43,-18),brass,2);
   stone(0,-30,7.6,rouge)
  });
  pair(57,-59,.29*drive,()=>{
   path('M-14 4L-9 -9L10 -9L17 0L10 12L-7 12Z',gilt(-10,8));plume(0,-6,.15,.81+.69*charge)
  });
  path('M-89 -56Q0 -42 90 -56L80 -34L59 -31L47 -9L34 -10L32 -23L0 -8L-33 -21L-37 -5H-52L-61 -32L-79 -35Z',steel(-55,-6),ink,3.4);
  line('M-80 -47Q-2 -36 79 -46M-57 -32L-30 -30L-3 -16L28 -29L57 -33',brass,3);
  for(let i=-1;i<=1;i++)at(i*28,-48,.1*i,1,1,()=>{
   path('M-11 -10H11L5 2H-6Z',paper(-9,3));oval(0,-10,11,3,hue2,ink,1.5);
   if(phase)eye(0,-5,.58,0,2)
  });bell(-54,-25,0,.94);bell(54,-25,0,.94)
 })
}
const bodies=[sedan,bellMonk,opera,ferryman,mineShade,siren,bannerGeneral,snowKeeper,lockBride,towerWarden,threeMerchant,feastMaster];
function ritualFX(front){
 // 特殊招式只有自身动作，场地层负责落点、逃生区和碰撞。
 const q=Math.min(1,ritual);
 if(front){
  if(!surge)return;
  g.save();g.globalAlpha*=surge*.78;
  if(z%4===0){
   pair(34,-60,.18,()=>at(0,0,0,surge,surge,()=>{
    path('M-5 -27L23 -10L56 -40L25 8L12 6Z',grad(-31,6,ivory,brass,rouge),null)
   }))
  }else if(z%4===1){
   oval(-14,-38,124-50*surge,37-18*surge,null,sun,4.7);
   oval(-14,-38,136-46*surge,46-17*surge,null,hue1,2.4)
  }else if(z%4===2){
   pair(51,-80,.2*surge,()=>{
    line('M-22 -43L11 -16L41 20M10 -52L0 -15L-14 32',white,2)
   })
  }else pair(66,-4,0,()=>waveCrest(3,-4,0,1.7*surge));
  g.restore();return
 }
 const amp=.34+.66*q;
 g.save();g.globalAlpha*=Math.min(1,q*5)*Math.min(1,(1.3-ritual)*5);
 switch(z%4){
  case 0:
   pair(80,-68,0,()=>{
    for(let i=0;i<3;i++){
     const y=-52+i*38-10*chant;
     at(i*7,y,.16+.11*pulse,amp,amp,()=>{
      glow(0,0,21,'#ffb72e');
      path('M-3 -15Q-11 10 2 15L7 5L2 8Q-3 -2 4 -16Z',rouge,sun,1.5);
      charm(0,-11,-.19,1.4)
     })
    }
   });
   break;
  case 1:
   pair(66,-76,0,()=>{
    for(let i=0;i<3;i++){
     const f=amp*(.64+i*.28);
     at(12*q,0,0,f,f,()=>line('M-11 -35Q27 0 -11 35',i===1?sun:'#ff8e46',3.4))
    }
   });
   break;
  case 2:
   pair(80,-133,0,()=>{
    for(let i=0;i<3;i++){
     const x=9*i+6*sin(t*4+i),y=(47+22*i)*q+18*surge;
     seg(-24,-14,x,y,rouge,3);seg(-24,-14,x,y,sun,.9);
     stone(x,y,6,rouge);charm(x,y+3,.17*pulse,.87,true)
    }
   });
   break;
  case 3:
   pair(57,-8,0,()=>{
    for(let i=0;i<2;i++)waveCrest(11+i*13,-10-i*q*29,.23*i,amp*(1.63-i*.47)+surge*.15)
   });
   break
 }
 g.restore()
}
function warning(m){
 // 原 AI 同步在进度 .66 发力。符号贴在首领身侧，避免覆盖地面的实际判定线。
 const f=m.attack/.66,q=Math.min(1,f),k=.45+q*.55;
 g.save();g.globalAlpha*=Math.min(1,q*4);
 switch(m.mode){
  case 0:
   pair(71,-120,0,()=>at(0,0,0,k,k,()=>{
    path('M-9 -1L5 -31L4 -11L17 -18L-7 17L-1 -4Z',brass,'#882332',3.6);
    line('M3 -22L-4 -6L8 -9L-4 9',white,2.8)
   }));break;
  case 1:{
   const aim=Number.isFinite(m.target)&&Number.isFinite(m.ty)&&Number.isFinite(m.y)&&Number.isFinite(m.x)?
      Math.atan2(m.ty-40-(m.y-75),Math.max(42,Math.abs(m.target-m.x))):0;
   const n=m.rage?3:2;
   at(0,-75,aim,1,1,()=>{
    for(let i=-n;i<=n;i++)at(0,0,.235*i,1,1,()=>{
     const x=95+9*q;glow(x,0,14*k,'#ff8934');
     at(x,0,0,k,k,()=>path('M-9 -6L10 0L-9 6L-4 0Z',rouge,sun,2))
    })
   });break
  }
  case 2:
   for(let i=0;i<3;i++)at(-76-16*i-8*(1-q),-55,0,k,k,()=>{
    line('M-14 -17L0 0L-14 17','#8b2739',10);line('M-14 -17L0 0L-14 17',i?brass:ivory,5)
   });break;
  case 3:
   pair(95,-27,.12*wave,()=>at(0,0,0,k,k,()=>{
    path('M-16 15L-13 -7L-15 -23L-4 -13L5 -13L18 -24L13 0L17 12L3 7L0 14L-3 8Z',voidInk,sun);
    oval(-6,-4,3,5,brass);oval(6,-4,3,5,brass);charm(0,3,0,.77)
   }));break;
  case 4:
   pair(75,-8,0,()=>at(0,0,0,k,k,()=>{
    path('M-13 1L-7 -18L-3 -8L4 -31L10 -8L30 -18L22 -5L42 -1Z',rouge,sun);
    line('M-4 -2L4 -14L5 -4L16 -9',white,2.8)
   }));break
 }
 g.restore()
}
function draw(c,x,y,m,live=0,scale=1){
 g=c;z=Math.abs(m.zone|0)%12;variant=Math.floor(z/4);
 [hue1,hue2,hue3,spirit]=silk[z];phase=m.phase2||m.rage?1:0;
 t=live+(m.phase||0)+z*.38;wave=sin(t*3.6);pulse=sin(t*6.4);
 const walk=m.run&&!m.attack&&!m.ritual?1:0;
 step=walk*sin(t*(phase?11:9));stride=walk*cos(t*(phase?11:9));
 const a=Math.min(1,Math.max(0,m.attack||0));
 ritual=Math.min(1.3,Math.max(0,m.ritual||0));
 chant=Math.max(0,Math.min(1,ritual*1.46,(1-ritual)/.09));
 surge=Math.max(0,Math.min(1,(ritual-.922)/.078,(1.3-ritual)/.3));
 charge=Math.max(chant,Math.min(1,a*2.34,(.66-a)/.085));
 lash=Math.max(surge,Math.min(1,(a-.595)/.065,(.969-a)/.267));
 injury=m.hurt?sin(Math.min(1,(m.hurtTm>0?m.hurtTm:.067)/.105)*2.41):0;
 drive=lash-charge-.28*injury;
 shake=sin(t*35)*charge*.93;
 const forward=ritual?1:m.mode===2?1.35:m.mode===1?-.46:1;
 drift=drive*6*forward+step*2-4*injury+shake;
 swivel=drive*.119*forward+.036*step-.114*injury;
 bob=-Math.abs(step)*4+wave*1.8+(!ritual&&m.mode===4?-4*charge+4*lash:2.4*charge);
 g.save();g.translate(x,y);g.scale((m.dir<0?-1:1)*scale,scale);g.lineJoin='round';g.lineCap='round';
 if(phase||charge){
  glow(0,-81,99+4*wave,phase?'#f33437':spirit);
  if(phase){
   for(let i=0;i<6;i++){
    const d=(t*.38+i/6)%1,side=i%2?1:-1;
    at(side*(66+sin(t*4+i)*9),-19-d*129,0,1,1,()=>{
     g.globalAlpha*=Math.max(0,sin(d*PI));wisp(0,0,.72)
    })
   }
  }
 }
 if(ritual)ritualFX(false);
 if(m.raidHard)pair(81,-75,.1*wave,()=>{
  glow(0,-15,33,'#ff712f');plume(0,1,.1,1.32,'#ffbb48');
  stone(0,1,6,rouge);charm(1,6,.04,.85)
 });
 bodies[z]();
 if(ritual)ritualFX(true);
 if(a>0&&a<.66)warning(m);
 if(injury>0){
  g.globalAlpha*=injury;glow(22,-67,62,'#ffffff');
  at(38,-69,.4,injury,injury,()=>path('M-16 -5L-24 -22L-3 -12L2 -29L7 -11L25 -19L14 -2L36 4L10 8L12 18L-3 11L-15 18L-10 5L-21 0Z','#fff5bda6',null))
 }
 g.restore()
}
window.Overlord=Object.freeze({draw});
})();
