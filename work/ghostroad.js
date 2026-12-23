/* 桃灯夜行 · 背街纸影与遗物。所有画笔均以地面为局部原点。 */
;(()=>{
'use strict';
const {sin,cos,PI}=Math,ink='#1a1122',coal='#1d2234',pine='#274454',brown='#704043',tea='#bc7840',
  rice='#f7e5bd',red='#c63138',wine='#721f36',gold='#f6c473',mint='#94ffed',ghost='#2ea9ac',snow='#fffaf1';
const cache=new Map(),layouts=new WeakMap();
let c,t,bob,flick,sleep;
function at(x,y,r,s,f,v=s){
 c.save();c.translate(x,y);if(r)c.rotate(r);if(s!==1||v!==1)c.scale(s,v);f();c.restore();
}
function pair(x,y,r,f){for(const i of [-1,1])at(x*i,y,r*i,i,()=>f(i),1)}
function p(key,fill,line=ink,w=2){
 let d=cache.get(key);if(!d){d=new Path2D(key);cache.set(key,d)}
 if(fill){c.fillStyle=fill;c.fill(d)}
 if(line){c.lineWidth=w;c.strokeStyle=line;c.stroke(d)}
}
const l=(key,col,w=1.8)=>p(key,null,col,w);
function o(x,y,rx,ry,f,s=null,w=1.8){
 c.beginPath();c.ellipse(x,y,rx,ry,0,0,PI*2);
 if(f){c.fillStyle=f;c.fill()}
 if(s){c.lineWidth=w;c.strokeStyle=s;c.stroke()}
}
function rect(x,y,w,h,q){c.fillStyle=q;c.fillRect(x,y,w,h)}
function grad(y,u,a,b,z){
 const m=c.createLinearGradient(0,y,0,u);
 m.addColorStop(0,a);if(z)m.addColorStop(.5,b);m.addColorStop(1,z||b);return m
}
const wood=(y,u)=>grad(y,u,'#b0764d',brown,'#341c31');
const paper=(y,u)=>grad(y,u,snow,rice,'#ba936d');
const silk=(y,u)=>grad(y,u,'#fa6846',red,wine);
function halo(x,y,r,q,a){
 const m=c.createRadialGradient(x,y,0,x,y,r);m.addColorStop(0,q);m.addColorStop(1,q+'00');
 const k=c.globalAlpha;c.globalAlpha*=a;rect(x-r,y-r,2*r,2*r,m);c.globalAlpha=k;
}
function eye(x,y,r,ang=0,col=mint){
 at(x,y,ang,r,()=>{
   p('M-10 0Q0 -10 10 0Q0 10 -10 0Z',rice,ink,1.6);
   o(1.25*sin(t),0,4.6,4.6,ink);
   if(!sleep){o(1.25*sin(t),0,1.5,2.3,col);o(-1,-2,.92,.9,snow)}
 },r*(sleep?.17:Math.min(1,.09+Math.abs(sin(t*1.06))*7)));
}
function coin(x,y,s=1){
 at(x,y,0,s,()=>{o(0,0,7,7,grad(-7,8,rice,gold,tea),ink,1.5);rect(-2.5,-2.5,5,5,ink);l('M-5 0Q-4 -5 0 -5',snow,1.3)});
}
function seal(x,y,s,r){
 at(x,y,r+bob*.09,s,()=>{
   p('M-6 -2L6 0 5 26 0 22 -4 26Z',grad(-2,25,'#ffdf89','#db8d45'),ink,1.3);
   l('M-3 2H3M-3 6H3L-2 12 3 11 2 17 -2 17M0 4V21',wine,1.9);
   o(0,0,2,2,red);
 });
}
function spark(x,y,r,col=mint){
 at(x,y,bob*.18,r,()=>p('M0 -1Q.12 -.15 .75 0Q.11 .1 0 1Q-.11 .13 -.8 0Q-.1 -.2 0 -1Z',col,null));
}
function wisp(x,y,s=1){
 if(sleep)return;
 at(x+sin(t*1.2)*3,y+bob*3,.15*sin(t),s,()=>{
  halo(0,-5,25,mint,.39);
  p('M0 0Q-12 -4 -7 -14L-3 -10C-5 -20 5 -17 2 -26Q10 -19 5 -10L9 -12Q10 -2 0 0Z',grad(-25,1,mint,ghost,pine),ink,1.15);
  p('M0 -2Q-6 -4 -2 -11L0 -7 3 -13Q7 -5 0 -2Z',mint,null);o(0,-5,1.8,2.3,snow)
 });
}
function knot(x,y,s=1){
 at(x,y,bob*.16,s,()=>{
  const k='M0 -5L9 4 0 14 -9 4ZM0 -5C9 -11 16 -1 0 4C-16 -1 -9 -11 0 -5L0 14M-8 4H8M0 13L-4 25M1 14L5 26';
  l(k,wine,5.2);l(k,'#ff563e',2.8);coin(0,4,.58);
 });
}
function doll(x,y,r,s,shadow=false){
 at(x,y,r,s,()=>{
  const q=shadow?ink:paper(-48,6);
  p('M-6 -29L-20 -35 -23 -26 -10 -20 -14 0 -3 -2 0 -10 5 2 15 -1 9 -19 22 -26 19 -35 6 -29Z',q,shadow?null:ink,1.6);
  o(0,-37,10.1,11.4,q,shadow?null:ink,1.6);
  if(!shadow){
    l('M-5 -25L4 -17M5 -26L-5 -12',red,1.6);
    l('M-9 -14H9',wine,2.8);o(-7,-35,2.1,2.1,red);o(7,-35,2.1,2.1,red);
    p('M-10 -40Q-11 -50 0 -50Q10 -49 10 -39L2 -43 -1 -40 -7 -43Z',ink,null);
    l('M-4 -32Q0 -28 4 -32',wine,1.4);
  }
  for(const side of [-1,1])o(side*4,-38,1.35,1.8,shadow?(sleep?ink:mint):ink);
 });
}
function basket(x,y,s){
 at(x,y,0,s,()=>{
   p('M-27 -39Q-36 -81 0 -81Q33 -82 26 -39',null,brown,4);
   p('M-30 -45L30 -45 22 -4Q0 3 -22 -4Z',wood(-46,0));
   for(let i=0;i<5;i++)at(0,-38+i*7,0,1-i*.043,()=>l('M-26 0Q1 7 26 0',i%2?tea:'#dfae69',2.6));
   for(let i=-2;i<3;i++)at(i*10,-41,i*.07,1,()=>l('M0 0V37','#7a4740',2.7));
   o(0,-46,30,7,ink,tea,3);
 });
}
function blade(x,y,r,s=1){
 at(x,y,r,s,()=>{
   p('M-5 -2L-8 -47 -4 -55 0 -48 5 -53 8 -1Z',grad(-52,0,rice,'#8fb2b6','#455277'));
   l('M-4 -47L-2 -6',snow,2.3);p('M-3 -2H3V25H-3Z',brown);p('M-14 -4L12 -4 14 2H-14Z',gold);
   l('M-3 7L3 10M-3 13L3 16M-3 19L3 22',red,2);
   coin(0,-1,.73);
 });
}
function bowl(x,y,r,s){
 at(x,y,r,s,()=>{
   p('M-20 -15Q-15 -3 -8 -2V1H8V-2Q15 -5 20 -15Z',paper(-15,2),ink,1.9);
   o(0,-15,20,4,'#9f7870',rice,1.5);
   l('M-15 -10Q0 -5 15 -10M-6 -2H6','#415b8a',2.3)
 });
}
function face(x,y,r,s,blank=false){
 at(x,y,r,s,()=>{
  p('M-17 -14Q0 -28 17 -14L14 5 6 16 0 19 -7 16 -14 6Z',paper(-14,18));
  if(!blank){
    pair(7,-2,-.18,()=>{o(0,0,4,2.6,ink);o(0,0,1.1,1.6,red);l('M-3 -4L5 -8',ink,1.8)});
    p('M-9 6Q-1 10 10 5Q2 17 -9 6Z',wine,ink,1);
  }
  l('M-15 -13L-9 -9 -12 -5 -9 1M9 13L7 7 12 5','#794337',1.2)
 });
}
// 剪影婆的窗纸铺，影子和纸偶各自摆动。
function shop(){
 halo(0,-76,118,'#ff9e75',.24);
 p('M-47 -106H47V-3H-47Z',wood(-109,0),ink,3);
 p('M-39 -96H39V-20H-39Z',grad(-96,-20,'#ffb789','#f5cf9f','#aa6e62'),ink,2);
 rect(-38,-94,76,72,'#e5512824');
 l('M-38 -28H39M-38 -88H39M-33 -96V-21M33 -96V-21',brown,2);
 l('M-38 -77H-23V-96M38 -77H23V-96M-39 -41H-23V-21M39 -41H23V-21',wine,2.4);
 at(0,-58,PI/4,1,()=>p('M-24 -24H24V24H-24Z','#c02932be',wine,1.4));
 doll(sin(t)*5,-35+bob*2,.14*sin(t*1.53),1.07,true);
 p('M-58 -111L-62 -122Q0 -103 62 -122L57 -111 49 -102 -50 -102Z',grad(-123,-101,'#52667b',coal),ink,2.6);
 l('M-59 -117Q0 -101 59 -117',gold,1.5);
 for(let i=-5;i<=5;i++)at(i*10,-108-i*i*.24,0,1,()=>l('M-3 -3L-4 2Q0 7 4 2L3 -3','#74606a',1.6));
 p('M-51 -18H50V-10H-51Z',wood(-18,-10));
 pair(47,-95,.01,side=>{
   l('M0 0L10 20V38',ink,1.4);
   at(10,20,.15*sin(t*1.25+side),.86,()=>doll(0,48,0,1));
 });
 seal(-39,-88,.95,.2);seal(39,-58,1,-.14);
}
// 纸扎花轿、探头的白狐和绣球。
function bridal(){
 at(0,-11+bob*4,.025*flick,1,()=>{
  p('M-92 -14H92V-7H-92Z',wood(-15,-7));l('M-90 -13H90',tea,1.9);
  p('M-43 -92H43V-5H-43Z',silk(-93,-5),ink,2.8);
  p('M-33 -86H33V-22H-33Z',grad(-89,-22,ink,'#431a32'));
  at(3*sin(t),-46+4*bob,.13*sin(t*1.2),1,()=>{
    p('M-16 3L-21 -27Q-12 -24 -8 -15Q0 -18 8 -15L22 -27 17 1 20 5 12 7Q0 19 -11 8L-20 5Z',paper(-19,13),ink,2.2);
    pair(9,0,0,()=>{p('M1 -12L9 -19 6 -7Z',red,null);l('M-4 -4L4 -2 2 2 -3 2',wine,2);o(0,0,2.1,3.1,ink)});
    o(0,5,2,1.8,ink);l('M-2 -10L0 -6 2 -10',red,2.4);
    o(0,14,13,3,wine);coin(0,17,.7);
  });
  pair(0,0,0,side=>{
   at(0,-87,side*.036*bob,1,()=>{
    p('M1 0Q14 26 26 35L17 63 39 65 36 -2Z',silk(0,64),wine,2);
    l('M8 2Q18 30 31 34L24 62M34 38L30 61',gold,1.6);
    knot(31,33,.7)
   });
   l('M42 -85V-12M34 -22L42 -22',gold,2.8);
   knot(53,-86,.94);
  });
  p('M-61 -87Q-25 -92 -5 -116H5Q28 -92 61 -87L53 -78H-53Z',silk(-114,-78),ink,2.5);
  p('M-5 -113Q-6 -94 -32 -87H32Q8 -96 5 -113Z',wine,gold,1.6);
  l('M-52 -85H52M-43 -20H43M-38 -8H38',gold,2);
  o(0,-118,6,6,gold,ink);o(0,-86,11,10,red,wine);
  for(let j=0;j<7;j++)at(0,-86,j*.898,1,()=>o(0,-7,3.8,5.3,silk(-13,-2),wine,1.2));
  coin(0,-86,.68);l('M-11 -16H11M-7 -12H6',gold,1.4);
  pair(68,-6,-.04,side=>doll(0,0,side*.1*bob,.98));
 });
}
function bamboo(){
 for(let i=-1;i<=1;i++)at(i*21,-3,i*.12+.025*bob,1,()=>{
   const h=111-15*i*i;
   rect(-9,-h,18,h,'#253b36');rect(-7,-h,10,h,'#577659');rect(-5,-h,2,h,'#95b659');
   for(let j=0;j<4;j++)o(0,-h+j*28,10,2.8,'#0d2b2c','#89a670',1.5);
   at(0,-h+15,0,1,()=>{eye(0,0,.84,.14);o(0,23,4.9,3+2*sin(t*4+i),ink,tea,1.2)});
   p('M1 -54Q25 -76 45 -62Q30 -55 10 -56Q22 -42 18 -33Z','#5d9868',ink,1.25);
 });
}
function scales(){
 p('M-7 -124H7V-2H-7Z',wood(-124,-2));
 at(0,-100,.18*sin(t*.93),1,()=>{
   p('M-64 -3H64V3H-64Z',wood(-3,3));
   pair(44,2,0,i=>at(0,0,-.18*sin(t*.93)*i,1,()=>{
     l('M0 0L-20 48H20Z',tea,1.6);
     p('M-25 46L-17 56H18L25 46Z',wood(46,57));
     if(i===1){o(0,38,14,12,coal,ink);eye(0,35,.81);p('M-9 41L-6 48 -3 41 2 48 6 41Z',rice,null)}
     else p('M-18 45Q1 22 18 45Z',paper(34,45));
   }));
  });
  coin(0,-100,1.55);seal(0,-78,1,-.21);
}
function boat(){
 at(0,-18+2*bob,sin(t*.8)*.048,1,()=>{
  p('M-72 -40Q-9 -13 70 -44Q63 -13 40 -1H-44Q-65 -11 -72 -40Z',wood(-36,1));
  l('M-68 -35Q-9 -9 66 -39M-54 -16Q-2 0 54 -16',gold,1.9);
  pair(44,-20,-.08,()=>eye(0,0,1.27));
  p('M-29 -27Q-21 -74 18 -64L32 -29Z',wood(-63,-26));
  p('M-29 -27Q-15 -88 5 -27Z',ink,brown,2);seal(16,-57,.88,.11);
 });
 for(let i=0;i<3;i++)o(0,-11+i*4,60-i*12,2,null,'#86d9db83',1.4);
}
function lamp(){
 l('M-48 0V-121H24M-46 -72L-10 -120',brown,8);
 l('M-45 -118H22M-43 -79L-9 -118',tea,1.8);
 at(8,-120,.12*sin(t*2),1,()=>{
   l('M0 0V32M-17 37Q0 16 17 37',ink,3.8);halo(0,57,69,mint,.55);
   p('M-18 36H18L14 78H-14Z',grad(33,78,ghost,mint,ghost),ink,4);
   l('M-22 36H22M-20 77H20M-8 37L-5 76M8 37L5 76',coal,4);
   p('M-17 40L7 43 -2 56 -14 50 -14 68 0 55 10 54 15 68 11 73 -14 74Z',brown,null);
   seal(-15,67,.85,.14)
 });
}
function gate(guard=false){
 p('M-63 -120H63V-106H-63Z',wood(-120,-106),ink,2.5);
 pair(26,0,0,()=>{
   p('M-24 -108H24V-2H-24Z',wood(-108,-2));
   l('M-20 -11V-102H20V-11Z',tea,1.7);
   if(guard){
     p('M-15 -89L17 -93 20 -27 -14 -24Z',paper(-89,-18),ink,1.3);
     p('M-5 -44L-11 -27 12 -28 7 -50 16 -61 -14 -56Z',red,ink,1.3);
     face(0,-68,.12,.75);blade(-13,-44,.15,.55);
   }else{
     face(0,-74,0,.95);at(-1,-59,.18*bob,1,()=>{
       o(0,12,12,13,null,ink,7);o(0,12,12,13,null,gold,3);
     });
   }
   for(let j=0;j<3;j++)coin(j*13-13,-12,.43);
 });
 seal(45,-104,.87,.26);
}
function braid(x,y,s){
 at(x,y,.1*bob,s,()=>{
  for(let i=0;i<8;i++)at(i%2?2:-2,i*7,i%2?.61:-.61,1,()=>{
   o(0,0,5.4,7.8,grad(-7,6,'#7f6684',coal),ink,1.5);
   l('M-2 -4L-2 1','#998c96',1.3)
  });
  p('M0 48L-12 74 2 71 11 75Z',coal);knot(0,51,.71)
 });
}
function pole(){
 pair(48,0,.04,()=>l('M0 0V-125',brown,6));l('M-54 -118Q1 -106 54 -118',tea,3.4)
}
function prop(id){
 switch(id){
  case 0:shop();break;
  case 1:bridal();break;
  case 2:bamboo();break;
  case 3:
   basket(-9,-5,1.19);wisp(-13,-68,.86);seal(3,-51,.9,.18);
   p('M-34 -61L-46 -82 -42 -92 -38 -82 -33 -99 -29 -97 -30 -82 -24 -92 -20 -88 -25 -68Z',paper(-92,-61));break;
  case 4:scales();break;
  case 5:
   at(0,-10+4*bob,.05*bob,1,()=>{
    p('M0 -100L27 -76 45 -27 32 -34 28 -13 20 -27 8 -17 -4 -30 -16 -16 -19 -26 -39 -18 -26 -71Z',wood(-92,-16));
    pair(1,0,.06,()=>l('M0 -78L5 -29M8 -75L20 -30M17 -72L33 -35','#e9bb71',2.4));
    o(0,-83,15,18,ink);eye(0,-84,.8);p('M-41 -85L-3 -114 6 -114 41 -85Q0 -78 -41 -85Z',wood(-118,-82));
    l('M-36 -85H37',gold,1.6);seal(21,-86,.81,-.1);
   });break;
  case 6:
   pair(37,0,.14,i=>{
    l('M0 0Q-14 -46 2 -81','#154945',6);
    p('M1 -80Q-40 -107 -31 -73Q0 -41 32 -86Q13 -97 1 -80Z',grad(-95,-67,'#8cc798','#358762','#174959'));
    l('M-25 -74L0 -80 13 -67M-6 -66L0 -80 18 -86','#cad568',1.5);
   });
   l('M-48 -70Q-4 18 49 -73',wine,5);l('M-48 -70Q-4 18 49 -73','#ff4b41',2.25);knot(0,-27,.89);break;
  case 7:boat();break;
  case 8:lamp();break;
  case 9:
   pole();for(let j=-1;j<2;j++)at(j*29,-112,j*.13+bob*.09,1,()=>{
    l('M0 0V25',ink,1.7);face(0,35,0,.87,true);
    if(j===0)l('M-9 37Q0 52 9 37',red,2.4);
    if(j===1)pair(6,32,0,()=>o(0,0,3,2,ink));if(j===-1)l('M-10 30L-4 32M10 30L4 32',brown,3)
   });o(0,-24,46,9,ghost,coal);o(0,-21,39,5,ink);break;
  case 10:
   pair(37,-8,.26,i=>{
    p('M-28 -6Q-41 -53 3 -58L23 -89 22 -52Q43 -17 9 -4Z',grad(-88,0,snow,'#e7ad94','#71567a'));
    l('M8 -17Q-23 -7 -21 -35Q-19 -56 2 -48Q18 -45 14 -29Q6 -18 -4 -29Q-6 -34 -1 -33',brown,3);
    o(-20,-55+5*bob,5,5,null,mint);o(-15,-70+7*bob,3,3,null,mint);
   });break;
  case 11:
   pair(13,0,.14,()=>{
    for(let j=0;j<4;j++)at(j*13,0,j*.06,1-j*.07,()=>{
     p('M0 -1Q-27 -67 19 -123Q-11 -50 10 -12L9 -1Z',paper(-121,0),ink);
     l('M6 -9L0 -31','#67464e',2.5)
    });
   });wisp(2,-63,1.1);break;
  case 12:case 13:
   at(2,0,.08-.03*bob,1,()=>{
    l('M0 -4V-122',brown,7);l('M0 -121V-111',gold,4);
    p('M0 -114L55 -107 50 -88 61 -85 32 -73 47 -61 0 -74Z',silk(-117,-64));
    l('M3 -109L46 -104M3 -78L31 -72',gold,2.3);eye(21,-92,1.12)
   });
   if(id===13)for(let i=-2;i<3;i++)at(i*13,-1,.28*i,1,()=>{l('M0 0V-82',tea,3);p('M0 -65L7 -53 6 -72 0 -82 -6 -70 -5 -57Z',paper(-82,-57))});
   else {basket(-18,-3,.77);seal(-10,-40,.88,.16)}break;
  case 14:
   pair(16,0,.08,i=>at(0,-18+8*sin(t*3+i),i*bob*.2,1,()=>{
    p('M-12 -50H11L8 -16Q33 -18 34 -5Q25 4 -12 -1Z',grad(-50,1,pine,coal,ink));
    p('M-15 -50L15 -52 13 -39 -13 -38Z',paper(-53,-37));l('M-9 -4H27M-10 -31L9 -30',gold,2.3);
    eye(1,-24,.75)
   }));break;
  case 15:
   pole();at(0,-113,.055*bob,1,()=>{
    p('M-41 0Q0 4 42 0L39 90Q-3 101 -39 92Z',grad(0,98,'#da6d67','#812e49','#422541'));
    l('M-34 10Q0 13 36 10L34 85Q0 93 -34 86Z',gold,1.8);
    for(let i=-1;i<2;i++)at(i*21,27,.02,1,()=>l('M-10 0L0 -9 10 0 0 9Z M-10 45L0 54 10 45 0 36Z','#f4b577',1.5));
    doll(0,74,.1,.99,true)
   });break;
  case 16:
   pair(23,-3,.02,i=>{
    p('M-21 -38H24L12 -25 6 -21 13 -8 21 -3H-22L-11 -12 -8 -23 -16 -25Z',grad(-39,0,'#b3948f',coal,ink));
    at(5,-64+3*bob,.21*sin(t+i),1,()=>blade(0,0,2.53,1.06))
   });break;
  case 17:
   p('M-46 -12L-37 -61H37L46 -12Z',wood(-65,-12));o(0,-57,38,7,ink,brown,4);
   l('M-32 -31H32M-40 -17H40',tea,1.8);wisp(0,-65);
   pair(25,-49,.22,()=>bowl(0,-24+5*bob,.2,.96));break;
  case 18:pole();for(let j=-1;j<2;j++)braid(j*28,-112,1+j*.19);break;
  case 19:gate();break;
  case 20:
   lamp();pair(21,-7,.14,()=>doll(0,-4*bob,.27,.85,true));coin(-27,-39,.74);break;
  case 21:
   scales();basket(28,-3,.68);seal(30,-34,.83,.25);break;
  case 22:gate(true);break;
  case 23:
   p('M-52 -49H52V-39H41V-4H34V-38H-34V-4H-41V-39H-52Z',wood(-54,-4));
   l('M-50 -47H50',gold,1.4);pair(25,-49,0,()=>{bowl(0,0,0,.9);l('M1 -12L-2 -65M5 -12L8 -65',tea,2.8)});
   wisp(-2,-61,.86);break;
 }
}
// 只在低平台之间的空档布置，给传送点、驿碑、宝箱和守灯点让路。
function layout(sc){
 const bases=(sc.platforms||[]).filter(v=>v.y>=417).sort((a,b)=>a.x-b.x);
 const avoid=[sc.post,sc.chest?.x,sc.ward?.x,...(sc.ports||[]).map(v=>v.x)].filter(Boolean);
 const slots=[];
 for(let i=1;i<bases.length;i++){
   const lo=bases[i-1].x+bases[i-1].w,hi=bases[i].x,w=hi-lo,x=(lo+hi)*.5;
   if(w<113||avoid.some(k=>Math.abs(k-x)<138))continue;
   slots.push([x,Math.min(1.17,(w-16)/170),i]);
 }
 if(!bases.length)for(let x=614;x<sc.width;x+=564)slots.push([x,1,slots.length]);
 const spec={slots,id:sc.zone*2+sc.branch-1};layouts.set(sc,spec);return spec
}
function begin(ctx,live,asleep){
 c=ctx;t=live;sleep=asleep;bob=sin(t*1.6);flick=cos(t*2.7);c.save();c.lineJoin='round';c.lineCap='round'
}
window.drawGhostRoad=(ctx,sc,live=0)=>{
 if(!sc?.road||!sc.branch)return;
 const {slots,id}=layouts.get(sc)||layout(sc),cam=sc.cam||0;
 begin(ctx,live,sc.done);
 const alpha=c.globalAlpha;
 for(let j=0;j<slots.length;j++){
  const [x,s,i]=slots[j];if(x<cam-145||x>cam+1425)continue;
  t=live+i*1.74;bob=sin(t*1.62);flick=cos(t*2.6);
  const small=j%2===1;
  c.globalAlpha=alpha*(small?.65:.86);
  at(x,563,0,(i%2?1:-1)*s,()=>{
   o(0,1,small?38:58,6,'#13122d80');
   if(!small)prop(id);
   else if(id<2){
    pair(17,0,bob*.04,()=>doll(0,-6+3*bob,bob*.09,1.34,id===0));wisp(2,-67,.89)
   }else at(0,-1,.05*flick,.68,()=>prop(id));
  },s);
 }
 if(id<2){
  // 纸剪或绣球挂在远处沿街的索上，移动速度略慢于地面。
  const off=cam*.24;
  c.globalAlpha=alpha*.64;
  for(let i=Math.floor((cam-off)/486)-1;i<=Math.floor((cam-off+1280)/486)+1;i++){
   at(i*486+off,87,0,1,()=>{
    l('M0 0Q243 106 486 0',id?red:'#392739',2.2);
    for(let q=1;q<=5;q++){
     const m=q/6;
     at(m*486,212*m*(1-m),.18*sin(live*1.64+i*3+q),1,()=>{
       if(id)knot(0,5,q===3?1.02:.72);
       else if(q===3)doll(0,31,0,.65);
       else seal(0,0,.81,.05);
     });
    }
   })
  }
 }
 c.restore()
};
function relic(id){
 switch(id){
  case 0:
   p('M-19 -24L19 -24 17 19 11 16 6 25 -4 19 -13 24 -16 18Z',paper(-24,25),ink,2.2);
   doll(0,17,.06,.72,true);l('M-15 -19H12M-13 -18V-2',red,2);break;
  case 3:
   for(let i=-1;i<=1;i++)at(i*6,0,i*.25,1,()=>{
     p('M-4 26L-3 -23 3 -29 4 25Z',grad(-26,26,'#edeb97','#d8aa53','#7d4b34'));
     l('M-2 -18V18',rice,1.2)
   });
   l('M-11 -2H11M-11 2L12 5',red,3.6);break;
  case 6:
   l('M0 -15Q-24 -32 -18 -9Q-15 2 -3 -4M0 -15Q23 -30 20 -9Q15 2 2 -4',wine,6);
   l('M0 -15Q-24 -32 -18 -9Q-15 2 -3 -4M0 -15Q23 -30 20 -9Q15 2 2 -4','#ff704a',3);
   knot(0,-10,1.42);break;
  case 9:
   p('M-17 -24H17V24L11 20 5 24 -1 20 -7 24 -13 21 -17 24Z',paper(-24,24),ink,2.5);
   l('M-13 -17H13M-13 -13H13M-12 -9H3M-11 1H10M-11 6H-1',brown,2);
   rect(2,3,11,11,red);l('M4 5H10V8H6V12',rice,1.2);break;
  case 12:
   p('M-23 -15H23V16H-23Z',paper(-15,16),ink,2.8);
   p('M-22 -14L0 3 22 -14Z',rice,brown,1.9);
   o(0,1,6,6,red,wine);o(0,1,3,3,null,gold);break;
  case 15:
   p('M-18 10Q-33 -1 -19 -10Q-17 -23 -6 -17Q1 -27 12 -16Q27 -17 21 -5Q31 6 15 12Q11 25 -1 17Q-14 22 -18 10Z',grad(-22,19,snow,'#dfecff','#889db9'));
   l('M-17 8Q-11 -4 1 4Q6 8 8 0M6 -8Q11 -16 19 -6','#92abbf',2);break;
  case 18:braid(1,-25,.76);break;
  case 21:
   p('M-22 -9L-11 -17 12 -20 23 -10 19 14 -5 21 -22 10Z',grad(-21,19,'#f6df95','#db9867','#8c5c45'));
   l('M-20 -8L-5 0 21 -10M-5 0V19',brown,2);
   l('M-7 -16L4 -5V16M17 -13L-12 -4V12',red,3.4);coin(0,-7,.89);break;
 }
}
window.drawRelic=(ctx,a,sc,live=0)=>{
 if(!a||a.x<(sc.cam||0)-95||a.x>(sc.cam||0)+1375)return;
 begin(ctx,live+a.x*.04,a.open);c.translate(a.x,a.y);
 o(0,-1,34,5,'#130f27ad');
 p('M-28 -1V-8L-19 -13 -22 -17H22L19 -13 28 -8V-1Z',grad(-18,-1,'#485f78',coal,ink));
 o(0,-17,23,5,coal,a.open?'#75707b':gold,2.2);
 if(a.open){
  l('M-6 -10L-1 -5 7 -12',mint,2.4)
 }else{
  coin(0,-9,.79);halo(0,-58,60,'#ffec88',.41);
  const dy=-62+4*bob;
  o(0,dy,34,34,'#12233898','#ffcc72cd',1.7);
  at(0,dy,.07*bob,1,()=>relic(sc.zone*2+sc.branch-1));
  for(let i=0;i<3;i++)spark(34*cos(t*1.18+i*2.094),dy+34*sin(t*1.18+i*2.094),4.8+sin(t*3+i),rice);
  at(0,-107+2*flick,0,1,()=>p('M-9 -4L0 -1 9 -4 0 6Z',gold,ink,1.6));
 }
 c.restore()
};
})();
