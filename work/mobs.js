/* 桃灯夜行 · 山野异闻 */
(()=>{
"use strict";
const schemes=[
  ['#ffdcc0','#ff827b','#bf3659','#ffe083'],
  ['#d2f67f','#5eb763','#127062','#f5e77e'],
  ['#ffe698','#f4a341','#ad4d2c','#ebffad'],
  ['#f9dbff','#ed93cb','#9f438c','#acf7d8'],
  ['#d7a7ff','#905ee3','#4e309c','#81fff9'],
  ['#88ffe5','#31afc9','#1c5b9e','#ffdd8f'],
  ['#fff49f','#e9ad3e','#a44535','#83efdc'],
  ['#f4ffff','#a3e1ff','#5478ca','#b9fbf9'],
  ['#ffb740','#f75425','#a52731','#fff699'],
  ['#ffffe2','#a6eddf','#4e8ca1','#ffe175'],
  ['#9affee','#44ceb1','#286281','#e3ff8d'],
  ['#ff9883','#c53749','#761f49','#ffcf65']
];
// 区号与物种共同确定材质，图鉴、野外与巡夜沿用同一套画法。
const regional=[
 {0:['#ffdbc6','#f38381','#c4465a','#ffeeab'],1:['#eaba82','#a46345','#472c3b','#ffdf60'],10:['#ff8250','#e6382c','#8d1b39','#fff4a5']},
 {1:['#e2e586','#76ab50','#375e4b','#fff2ae'],4:['#a5fcab','#249873','#155c65','#eeffa5'],3:['#fff290','#b5cd38','#609443','#ffe569']},
 {2:['#ffdb69','#b3773b','#544034','#ebfcad'],0:['#fff287','#f4a43c','#c84a2d','#fffec8'],9:['#ffe39b','#ad694b','#5b3642','#fff7c7']},
 {3:['#ffcbca','#ec5a92','#9f2c57','#ffd677'],5:['#9bffd5','#34b48a','#15585c','#ffffa3'],9:['#affaff','#2daab9','#083e7a','#f8c174']},
 {4:['#a2fffb','#705cf3','#531e9b','#5efff5'],6:['#ffbbff','#b55cde','#5c3c8e','#ffabf7'],7:['#fff2f9','#e0a7fa','#9640ba','#d9fffb']},
 {5:['#95bcdf','#4c7394','#313856','#ffa04a'],3:['#93ffff','#45c7df','#2d85b3','#fff9bc'],11:['#ffe7db','#f3929b','#9c3c78','#72ffe7']},
 {6:['#fff298','#ecae45','#b75732','#72f7dd'],2:['#f6e5be','#e89d68','#964438','#51f0ee'],8:['#fffaad','#fba33c','#c9513d','#fff9d0']},
 {7:['#fcffff','#b8f2ff','#5292d3','#ff958c'],1:['#fff3dc','#bbabaf','#685571','#ffc6ab'],9:['#fffefd','#dbe6fb','#7496cf','#abfff0']},
 {8:['#ffac29','#ff5525','#b22c1d','#ffed86'],6:['#ff9643','#b64931','#532437','#ffca3a'],5:['#ffce5a','#f68535','#a12b2a','#b0fdff']},
 {9:['#dcfff1','#55ab99','#31526e','#ffd976'],7:['#fff4c9','#ffbb62','#d76d55','#c1fdff'],0:['#fff4f8','#f798be','#b24779','#ffe38f']},
 {10:['#a4ffe4','#20caad','#216a6f','#d7ff63'],4:['#ecd2ff','#a98bf6','#503486','#ffd673'],11:['#f6dbab','#e96741','#9a204f','#89fffe']},
 {11:['#ffadac','#b43955','#4a244e','#ffa565'],8:['#c9fff8','#74c9ea','#3d3d97','#fae6ff'],10:['#ffe798','#f8a336','#ba4927','#f4fff9']}
];
const ink='#321d31',black='#1b1425',ivory='#fff5dc',gold='#ffcf59',lightGold='#fff3aa',rust='#b3652d',red='#e64730',teal='#46dbca',jade='#3e9965',slate='#33384f',white='#fff';
const {sin,cos,PI}=Math;
const paths=new Map();
let g,a,b,c,d,clock,step,idle,flap,stride,hop,load,lash,wind,hot,hit,rest,blink,angry,zone;
let species,leader,haunt,ember,charge,release,mode;
let gaitWave,fall,lift,drive,stagger,rage,trail,snap,brace,roll,lean,breathe,walk,beat;
const hollow='#100e20',soul='#8dffed';
function at(x,y,angle,sx,sy,f) {
  g.save();g.translate(x,y);if(angle)g.rotate(angle);if(sx!==1||sy!==1)g.scale(sx,sy);
  f();g.restore();
}
function both(x,y,r,f){
  for(const sign of [-1,1])at(x*sign,y,r*sign,sign,1,()=>f(sign));
}
function paint(path,fill,stroke,width) {
  if(fill){g.fillStyle=fill;g.fill(path)}
  if(stroke){g.lineWidth=width;g.strokeStyle=stroke;g.stroke(path)}
}
function p(s,f,e=ink,w=1.75){
  let path=paths.get(s);
  if(!path){path=new Path2D(s);paths.set(s,path)}
  paint(path,f,e,w);
}
function l(s,col=ink,w=1.4){p(s,null,col,w)}
function o(x,y,w,h,f,e=null,t=1.65){
  g.beginPath();g.ellipse(x,y,w,h,0,0,PI*2);
  if(f){g.fillStyle=f;g.fill()}
  if(e){g.strokeStyle=e;g.lineWidth=t;g.stroke()}
}
function grad(y0,y1,col1,col2,col3){
  const m=g.createLinearGradient(0,y0,0,y1);
  m.addColorStop(0,col1);if(col3)m.addColorStop(.5,col2);m.addColorStop(1,col3||col2);return m;
}
const hue=(y0,y1)=>grad(y0,y1,a,b,c);
const brass=(y0,y1)=>grad(y0,y1,lightGold,gold,rust);
const dark=(y0,y1)=>grad(y0,y1,'#586079',slate,black);
const bone=(y0,y1)=>grad(y0,y1,white,ivory,'#d4a479');
function glow(x,y,size,color){
  const light=g.createRadialGradient(x,y,0,x,y,size);
  light.addColorStop(0,color);light.addColorStop(1,color+'00');o(x,y,size,size,light);
}
function gem(x,y,r,color=gold,edge=ink){
  at(x,y,0,r,r,()=>{
    p('M0 -1.3 L.88 0 0 1.2 -.88 0Z',color,edge,.24);
    p('M-.8 0 L0 -1.1 0 .18Z','#ffffffba',null);
    p('M.8 0 L0 1.1 0 .18Z','#37143265',null);
  });
}
function bell(x,y,r){
  o(x,y,r,r,brass(y-r,y+r),ink,1.4);
  o(x-r*.3,y-r*.49,r*.25,r*.19,white);
  o(x,y+r*.29,r*.27,r*.27,ink);
  o(x,y+r*.63,r*.1,r*.3,ink);
}
function flower(x,y,r,fill='#ff97b4'){
  at(x,y,idle*.12,r,r,()=>{
    for(let i=0;i<5;i++)at(0,0,i*1.257,1,1,()=>p('M0 0 C-.5 -.2 -.58 -1.18 -.1 -.96 L0 -.82 .12 -.98 C.52 -1.15 .52 -.28 0 0',fill,'#8b324c',.14));
    o(0,0,.32,.32,gold);
  });
}
// 封魂纸、鬼火和缝线
function seal(x,y,r,s,cold=false){
  at(x,y,r+sin(clock*5)*.08,s,s,()=>{
    p('M-4 -1 L4 0 4 14 1 12 0 15 -4 14Z',cold?grad(0,14,'#c2ffed','#42a8b8'):grad(0,14,'#fff2ac','#ecaa4b'),ink,1.25);
    l('M-2 2 L2 2 M-2 4 L2 4 -2 7 2 7 1 10 -2 10 M0 1 L0 12',cold?'#232540':'#a32136',1.15);
    o(0,0,1.5,1.5,cold?soul:red,ink,.75);
  });
}
function wisp(x,y,s,col=soul,side=1){
  at(x+sin(clock*2.8+side)*1.5,y+sin(clock*4.7+side)*2,side*.16+sin(clock*4.5)*.17,s*side,s,()=>{
    glow(0,-3,13,col);
    p('M-1 2 C-8 1 -7 -6 -4 -9 Q-4 -6 -2 -7 C-1 -10 -5 -11 3 -17 Q0 -11 4 -9 Q9 -1 -1 2Z',grad(-16,2,col,'#328c9f','#33265b'),hollow,1.25);
    p('M-1 0 Q-5 -2 -2 -6 L-1 -4 1 -8 Q6 -1 -1 0Z',col,null);
    o(0,-2,1.4,1.65,white);o(5,-14,1,1.6,col);
  });
}
function boneSmile(x,y,s,wide=false){
  at(x,y,-.08,s,s,()=>{
    if(wide){
      p('M-14 -4 Q-2 1 14 -6 Q11 5 0 6 Q-10 6 -14 -4Z',hollow,ink,1.1);
      p('M-11 -2 L-7 -1 -8 2Z M-6 -1 L-3 0 -5 2Z M-2 0 L1 0 0 3Z M2 -1 L6 -1 4 2Z M7 -2 L11 -4 8 2Z',ivory,null);
      p('M-6 4 L-4 2 -2 5 M0 5 L2 2 4 4 M5 4 L7 1 8 3Z',ivory,null);
    }else{
      l('M-12 -4 Q-4 5 12 -3 M-7 -4 L-9 0 M-3 -1 L-4 3 M1 0 L2 3 M6 -2 L8 2 M10 -3 L12 -1',hollow,1.45);
    }
  });
}
function ghostEye(x,y,r,mode,col,sign=1){
  at(x,y,0,r,r,()=>{
    const pupil=sign*(leader?.88:.82+idle*.58+load*.45);
    o(0,0,5.9,6.25,'#59304184');
    if(mode===1){
      o(0,0,5,5.2,hollow,ink,1.1);o(0,0,3.7,4,haunt?col:'#fff2bd');
      o(pupil,.1,1.2,3.7,hollow);
      o(-.8,-2.8,1,1,white);
    }else if(mode===2){
      o(0,0,5,5,ink,hollow,1.35);
      l('M-2.6 -2.5 L2.6 2.5 M-2.6 2.5 L2.6 -2.5',col,1.6);
    }else if(mode===3){
      o(0,0,5.6,5.6,hollow);
      o(0,0,4.6,4.6,'#d9edc3');
      o(0,.3,4.5,1.75,hollow);
      o(pupil,.2,1,1,col);
    }else if(mode===4){
      o(0,0,6,6,hollow);
      o(0,0,4.3,4.3,null,col,1.35);
      o(pupil,0,1.3,1.3,white);
      l('M-3 4 L-3 8 M-1 5 L-1 7',hollow,1.35);
    }else if(mode===5){
      p('M-6 -4 Q0 -1 7 -5 L5 2 Q1 7 -5 2Z',hollow,ink,1);
      p('M-5 0 L6 -2 Q4 3 -5 0Z',col,null);
      o(1,-.5,1,1.2,white);
    }else if(mode===6){
      o(0,0,5.2,5.8,hollow);
      l('M-2 4 L-2 9 M2 2 L2 8',hollow,1.7);
      o(-1,-1,1.8,1.8,col);
    }else{
      p('M-5 -2 Q-3 -8 2 -6 Q7 -5 5 1 L4 5 2 4 1 8 -1 5 Q-6 5 -5 -2Z',hollow,null);
      if(haunt){
        glow(.5,0,5.8,col);
        o(pupil,0,1.35,3.85,white);
      }else{
        o(pupil,0,2.05,2.15,col);
        o(pupil,-.25,.95,1.15,white);
      }
    }
  });
}
function eyes(x,y,gap=9,r=1,bad=false,col=gold){
  at(x,y,0,r,r,()=>{
    both(gap,0,0,sign=>{
      if(haunt){
        let mode=(leader?[6,5,0,4,0,6,5,0,5,0,4,0]:[0,5,6,4,0,6,5,4,5,0,0,6])[species];
        ghostEye(0,0,bad?.94:1.12,mode,ember,sign);
      }else if(blink){
        l('M-4 1 Q0 -2 4 1',ink,2.3);
      }else if(!leader){
        let mode=[0,1,2,3,0,0,1,2,0,1,0,0][species];
        if((species===2||species===7||species===1)&&sign<0)mode=0;
        ghostEye(0,0,bad?.9:1,mode,species===2||species===7?ivory:ember,sign);
      }else if(species===5||species===6||species===8||species===9){
        ghostEye(0,0,.94,species===5?1:species===9?6:5,ember,sign);
      }else if(species===0||species===2||species===4||species===10||species===11){
        ghostEye(0,0,bad?.95:1,0,ember,sign);
      }else if(bad||angry){
        p('M-6 -4 Q-4 8 4 3 L6 -4 Q-1 1 -6 -4Z',hot?'#ff421e':col,black,1.6);
        o(1.5*sign,1.21,1.3,2.1,ink);
        p('M-6 -3 L-7 -.4 Q2 0 8 -7 Q0 -3 -6 -3Z',ink,null);
        o(-2,.3,1,.86,white);
      }else{
        o(0,0,3.9,5.6,ink);
        o(.45,2.7,2.6,2,col);
        o(.8*sign,-.3,2.1,3.7,black);
        o(-1,-2.35,1.38,1.38,white);
        o(2,2.6,.85,.85,white);
      }
    });
  });
}
function grin(x,y,r=1,fang=false){
  at(x,y,0,r,r,()=>{
    if(haunt&&(leader||species===8)){
      boneSmile(0,1,.92,true);
    }else if(haunt){
      o(0,2,5,4.8,hollow);o(0,4,2.2,1.1,ember);
    }else if(hot||fang){
      p('M-7 -1 Q0 1 7 -2 Q6 6 0 6 Q-5 6 -7 -1Z','#7b263c',ink,1.4);
      p('M-3 4 Q0 1 4 3 Q2 6 -3 4Z','#ff8090',null);
      p('M-6 0 L-3 .5 -4 3Z M3 0 L6 -1 5 2Z',ivory,null);
    }else l('M-5 0 Q-2 4 0 0 Q3 4 5 -1',ink,1.8);
  });
}
function blush(x,y){
  both(x,y,0,()=>{o(0,0,4.2,2,'#ec4e5988');l('M-2 0 L-1 -1 M0 1 L1 -1','#d7474777',1);});
}
function feet(x,y,s=1,fill=ink){
  for(const side of [1,-1]){
    const toe=side*stride,up=Math.max(0,side*gaitWave);
    at(side*x+toe*(leader?6:4)+side*(load*2+stagger),y-up*(leader?7:5)-hop*.6+1.15*load,
      toe*.51-.3*up+side*.28*stagger,s,s*(1-.18*up),()=>{
      p('M-4 -11 L3 -12 Q2 -7 6 -6 Q12 -4 8 -.5 Q-2 2 -6 -1Z',fill,ink,1.8);
      l('M-2 -1.5 Q2 -.5 7 -2',rust,1.4);
    });
  }
}
function leaf(x,y,r,s=1,col=jade){
  at(x,y,r+idle*.09,s,s,()=>{
    p('M0 0 Q2 -12 21 -9 Q14 4 0 0Z',col,ink,1.4);
    l('M1 0 Q5 -4 14 -6','#e5f485',1.3);
  });
}
function hat(x,y,w){
  at(x,y,0,w,w,()=>{
    p('M-30 2 L-3 -13 3 -13 30 2 Q0 9 -30 2Z',grad(-12,5,'#fbe298','#d49037','#944535'));
    l('M-21 1 L-4 -11 M-10 2 L-2 -10 M16 1 L3 -11 M5 1 L1 -8','#ad6c31',1.2);
    l('M-27 1 Q0 6 27 1',lightGold,1.45);
    p('M-8 -10 Q0 -17 8 -10 Q1 -6 -8 -10',c,ink,1);
    bell(0,-13,3);
  });
}
function plume(x,y,r,s,fire=false){
  at(x,y,r+flap*.16,s,s,()=>{
    p('M0 0 C-16 0 -14 -14 -7 -20 Q-8 -11 -5 -11 Q-7 -19 4 -29 C1 -19 13 -15 8 -9 L12 -12 Q14 -2 0 0Z',fire?grad(-29,0,red,'#ff842d',gold):hue(-29,0),ink,1.45);
    p('M0 -2 Q-9 -4 -2 -15 Q-3 -11 2 -10 L4 -14 Q9 -4 0 -2Z',fire?lightGold:d,null);
    o(0,-5,2.6,2.6,white);
  });
}
function body(f,boss=false,hover=0){
  const x=(hover?wind*3:0)+lean, y=rest-(hover?hover*(2+idle):0);
  // 以足端为轴蓄力。落地和收招时衣物、长耳、长柄武器仍按各自惯性运动。
  at(x,y,roll,1+brace*.74-breathe*.35,1-brace+breathe*.35,f);
}
function flutter(x,y,w,s,color,edge){
  at(x,y,w+flap*.16-load*.22,s,s,()=>{
    p('M0 0 Q-9 -5 -16 0 Q-23 6 -31 -1 L-27 8 -32 9 Q-20 14 -13 7 Q-7 3 0 7Z',color,ink,1.55);
    l('M-3 2 Q-10 0 -15 4 Q-20 8 -24 6',edge,1.2);
  });
}
function cloud(x,y,s){
  at(x,y,.08*idle,s,s,()=>{
    p('M-23 1 Q-30 1 -33 -6 Q-25 -3 -19 -5 C-18 -11 -11 -12 -9 -8 Q-4 -18 4 -10 Q11 -13 14 -8 Q26 -9 23 -1 Q20 4 3 1 Q0 4 -9 1 Q-15 6 -23 1Z',grad(-12,3,'#fffbd9','#9febec','#548eb6'),ink,1.65);
    l('M-21 -3 Q-11 1 -9 -4 M4 -1 Q14 -2 9 -6 Q6 -6 7 -4','#5684a0',1.6)
  });
}
function snowStar(x,y,r){
  at(x,y,clock*.7,r,r,()=>{
    l('M0 -1V1 M-.87 -.5L.87 .5M-.87 .5L.87 -.5','#bcfcff',.26);
    o(0,0,.33,.33,white)
  });
}
function plumeLeaf(x,y,r,s,fill){
  at(x,y,r+flap*.1,s,s,()=>{
    p('M-2 1 Q-6 -9 3 -23 Q12 -13 3 -1L2 -5Z',fill,ink,1.3);
    l('M0 -2 L3 -16','#fff2ac',1.15)
  });
}
function peach(){
  if(zone!==9)feet(10,0,.8,'#754039');
  body(()=>{
    if(zone===9){
      both(18,-21,.1+flap*.45-load*.71+.69*lash-.44*stagger,()=>wing(0,0,-.1,.85,ivory,'#6aafbe'));
      cloud(0,-4,1);
    }else{
      both(19,-18,-.1-.72*load+.33*flap+.75*lash+.39*step+.51*stagger,()=>leaf(0,0,-.12,.84));
      if(!zone){
        leaf(1,-47,-.35+.37*drive,1.18,'#84cb56');
        at(-2,-47,idle*.19-.46*drive,-1,1,()=>leaf(0,0,-.1,1.18));
      }
    }
    const peel=zone===2?'M-4 -52 C12 -56 22 -48 25 -43 Q17 -41 22 -33 Q16 -28 28 -24 C26 -10 17 -4 3 -5 Q-27 -2 -28 -24 C-31 -42 -19 -48 -4 -52Z':
      zone===9?'M5 -59 C3 -44 31 -48 24 -21 Q21 -7 3 -6 C-18 -4 -29 -18 -24 -33 Q-21 -44 -7 -48Z':
      'M0 -57 C-8 -47 -29 -47 -27 -24 C-26 -11 -17 -5 -4 -5 C0 -5 2 -7 4 -5 C18 -5 27 -13 27 -27 C27 -42 7 -48 0 -57Z';
    p(peel,grad(-54,-5,b,haunt?'#837397':a,haunt?'#d2e0d9':ivory),ink,2.1);
    p('M-24 -29 Q-23 -10 -5 -12 Q12 -9 24 -18 Q18 -3 4 -6 Q-23 -1 -24 -29Z','#cc674548',null);
    if(!zone)l('M1 -54 Q12 -44 7 -36',c,1.5);
    l('M-21 -32 Q-20 -39 -12 -41','#ffffdf',3);
    p('M-20 -35 Q-6 -29 4 -34 Q19 -39 24 -26 Q19 -32 15 -22 L11 -15 11 -22 Q-1 -27 -5 -19 L-8 -14 -8 -22 Q-16 -25 -20 -35Z',grad(-35,-17,'#50254722','#41204092'),null);
    if(!zone)l('M3 -51 L1 -44 5 -42 0 -39 1 -34 -4 -31 M-1 -44 L4 -46 M0 -41 L4 -38 M-2 -36 L3 -36','#743546',1.4);
    eyes(3,-27,9,1.02);blush(16,-19);
    if(zone===9){
      at(2-drive*8,-55+flap*2,-drive*.58,1,.96+lash*.58,()=>{o(0,0,16,4.5,null,ink,4);o(0,0,16,4.5,null,lightGold,1.8)});
      both(2,-17,.15*idle,()=>p('M-1 0 Q3 -6 11 -1 Q16 1 21 -2 Q17 5 9 5 L10 7 1 4Z',bone(-4,5),ink,1.3));
      gem(3,-39,4.4,gold);
    }else if(zone===2){
      both(2,-48,-.09+drive*.51,()=>leaf(0,0,.18,1.08,'#569640'));
      at(-1,-51,-.34,.67,.67,()=>plumeLeaf(0,0,.2,1,'#7c9e45'));
      l('M21 -42 Q16 -42 20 -33 Q17 -28 24 -25',ivory,2.6);
      boneSmile(3,-16,.96,true);
      at(-14,-44,idle*.13-.88*drive,1,1,()=>{l('M0 0L-10 8 -15 12',rust,2);for(let k=0;k<4;k++)o(-k*3-5,k*2+4,2.4,3.2,lightGold,rust,1)});
    }else{
      boneSmile(4,-16,1.02,haunt);
      seal(-18,-38,.36,.8,haunt);flower(-16,-43,6.7);
      if(lash>.01)at(14,-19,flap*.11,lash*1.36,lash,()=>p('M-8 4Q14 10 23 0Q11 17 -9 7Z','#ee6270',ink,1.2));
    }
  },false,zone===9?1.4:0);
}
function cat(){
  feet(10,0,.89,'#674044');
  body(()=>{
    if(zone===7)flutter(-8,-19,-.54,1.05,red,gold);
    at(-12,-14,idle*.33+step*.37+snap*.82+.18*trail,1-.17*stagger,1+.09*load,()=>{
      if(zone===1){
        p('M0 4 Q-25 -2 -25 -33 Q-9 -27 -10 -15 L-5 -18 -6 -8 4 -5Z',hue(-31,3));
        l('M-22 -21 L-13 -23 M-18 -11 L-9 -16 M-12 -5 L-5 -10',c,2.6);
      }else if(zone===7){
        p('M5 4 Q-30 6 -27 -23 L-31 -24 -27 -29 -32 -33 Q-8 -34 -10 -15 Q-9 -9 4 -5Z',bone(-33,3));
        l('M-22 -18 L-16 -16 -14 -19 M-17 -9 L-12 -6 -7 -9',c,2.8);
      }else{
        p('M0 4 Q-22 -1 -24 -16 Q-26 -28 -14 -26 Q-6 -24 -9 -15 Q-10 -9 4 -5Z',hue(-26,3));
        l('M-22 -14 Q-16 -10 -9 -18 M-17 -5 L-5 -10',ink,3.4);
      }
    });
    o(0,-16,15,13,hue(-29,-2),ink);o(3,-16,9,11,ivory);
    both(12,-21,-.15+step*.52-lash*1.24+.88*load+.45*stagger,()=>o(0,3,4.5,8,c,ink));
    p('M-15 -25 L15 -25 Q7 -14 -9 -17Z',red);bell(3,-17,4);
    at(1+4*wind,-37+4*load,idle*.08+.25*load-.24*lash-.32*stagger,1,1,()=>{
      both(13,-10,idle*.1+.54*load-.26*lash+.71*stagger,()=>{
        p('M-8 1 Q-1 -10 9 -14 Q14 -3 9 7Z',hue(-16,5));
        p('M-1 0 L7 -8 8 3Z','#fc9c92',null);
      });
      p('M-22 0 C-19 -27 20 -24 22 0 L26 4 21 5 24 9 Q9 22 -7 18 Q-17 17 -25 9 L-20 6 -26 3Z',hue(-18,18),ink,2);
      p('M-20 7 Q-9 9 4 2 Q13 9 22 6 Q17 17 1 17 Q-13 17 -20 7Z',ivory,null);
      both(10,1,.33,()=>o(0,0,8.2,6.6,'#241c30'));
      both(20,8,0,()=>l('M-4 -2 L7 -5 M-5 1 L6 3',ink,1.2));
      eyes(2,1,11,.98,false,d);
      p('M0 5 Q3 3 6 5 L3 8Z',ink,null);boneSmile(3,10,haunt?1.13:.95,true);
      l('M-11 4 L-10 9 M-6 4 L-6 7',ink,1.5);
      p('M-5 -16 L0 -9 3 -15 7 -9 10 -15',c,null);
      if(zone===0)seal(-6,-16,-.53,.8);
      if(zone===7){
        p('M-19 -13 Q-14 -30 0 -26 Q19 -27 19 -13Z',grad(-26,-13,'#e85a41','#6d2838'));
        o(-4,-25,5.3,4.6,ivory,ink,1.55);
        both(19,-6,.12*flap,()=>o(0,1,4.4,8,bone(-7,8),ink,1.5));
        p('M-21 -9 Q-24 -20 -12 -19 L13 -19 Q22 -19 20 -9 Q1 -13 -21 -9Z',bone(-19,-9),ink,1.4);
        snowStar(7,-15,4);
      }else if(zone===1){
        p('M-21 -9 L-12 -18 -9 -25 -3 -29 8 -23 13 -16 21 -8 0 -14Z',grad(-29,-11,lightGold,'#9cb537','#48834b'),ink,1.5);
        l('M-12 -18 L6 -21 M-7 -26 L4 -21 M-2 -20 L12 -14','#285d4a',1.8);
        leaf(-9,-20,-.16,-.84);
      }else{
        at(-14-3*load+5*lash,13+flap*1.4+4*stagger,-.17+flap*.06-.6*snap,1,1,()=>{
          p('M-7 -4 L6 -5 10 0 9 6 -6 7 -11 1Z',bone(-4,7),ink,1.3);
          l('M-10 1 L-5 3 8 2',rust,1.3);o(0,-1,2.1,1.2,red);
        })
      }
    });
    if(!zone)wisp(-26,-43,haunt?1:.7,ember,-1);
    else if(zone===1)at(19+4*lash,-14-7*load,.48+snap*1.02+.19*step,1,1,()=>{
      l('M0 9V-28',ink,5.6);l('M0 9V-28',jade,3.5);l('M-2 -7H2M-2 -19H2',lightGold,1.3);
      leaf(0,-23,-.31,.63)
    });
    else snowStar(23+12*lash,-15+idle-16*load-6*stagger,5+4*load);
  });
}
function straw(){
  feet(8,0,.86,rust);
  body(()=>{
    if(zone===6)flutter(-7,-35,.21,1.12,c,gold);
    both(14,-26,idle*.17-.74*snap+step*.33,()=>{
      p('M0 -3 L16 -1 17 2 0 4Z',rust,ink,1.5);
      p('M-4 -8 L11 -6 13 7 -3 9Z',hue(-8,9));
      l('M7 -4 L9 5',gold);
      p('M15 -3 L23 -8 20 -2 23 1 19 1 22 6 15 3Z',gold,ink,1.2);
    });
    p('M-13 -32 L12 -33 18 -6 13 -10 10 -5 6 -9 4 -4 1 -7 -4 -4 -6 -8 -10 -5 -15 -10 -19 -5Z',grad(-32,-4,'#935327','#e8ae4e','#ffe991'));
    l('M-13 -17 L-14 -11 M-5 -14 L-6 -9 M4 -17 L4 -8 M10 -15 L12 -10',rust);
    p('M-14 -24 Q0 -20 14 -24 L15 -18 Q0 -15 -14 -18Z',c);
    gem(2,-20,3,d);
    o(0,-37,19,16,grad(-53,-21,'#8a452c','#eeb152','#fbdb8f'),ink,2);
    l('M-15 -34 L-10 -30 M-16 -31 L-11 -36 M12 -32 L16 -33','#a3582a',1.1);
    eyes(2,-37,9,.84,true,d);
    l('M-5 -29 Q2 -25 9 -30 M-2 -30 L-3 -27 M2 -29 L2 -26 M6 -30 L7 -27',ink,1.55);
    if(zone===6){
      p('M-18 -44 Q-17 -64 7 -58 Q23 -57 20 -43 Q10 -40 -1 -42Z',bone(-61,-39));
      l('M-16 -52 L10 -45 17 -50 M-9 -55 L13 -49',rust,1.3);
      p('M-18 -30 Q4 -25 19 -34 L12 -21 -4 -15 -18 -24Z',hue(-33,-15));
      both(14,-23,-.1,()=>p('M-4 -6L10 -8 16 -3 11 -3 14 2 -2 4Z',dark(-7,4),gold,1.4));
      at(27+8*lash,-24-5*load,.31+snap*1.05+.26*step,1,1,()=>{
        l('M0 17V-17',ink,4.8);l('M0 17V-17',rust,2.5);
        p('M0 -33L5 -20 0 -12 -5 -20Z',bone(-33,-12),ink,1.5);l('M-4 -11H4',teal,3);
      });
      gem(1,-46,4,d);
    }else at(1-6*stagger,-50+2*step,-.12+idle*.08-.5*drive,1,1,()=>hat(0,0,.89));
    seal(-18,-47,.31,.82,haunt);
    if(haunt&&zone!==6)boneSmile(2,-28,.88,false);
    if(zone===2)at(26+5*lash,-24-9*load,.52+snap*1.23+step*.29,1,1,()=>{
      l('M0 14V-15',ink,5);l('M0 14V-15',rust,2.5);
      p('M-2 -13Q9 -26 19 -12Q10 -16 2 -7Z',bone(-21,-8),ink,1.5);
      l('M-2 -6H2',red,2.5)
    });
  });
}
function frog(){
  feet(17,0,1,c);
  body(()=>{
    if(zone===3){
      both(0,-29,.1+idle*.1+.44*drive+.2*step,()=>{
        p('M-1 4 Q13 -32 39 -25 Q36 -11 18 -7 L31 -6Q27 9 9 12Z',grad(-25,10,'#a8eea0','#368c72','#224f60'),ink,1.6);
        l('M7 3 L32 -21M16 -5L15 -17M13 0L26 -3','#b3eb98',1.4)
      })
    }else if(zone===5){
      both(18,-30,.2+.37*flap+.66*snap,()=>{
        p('M-3 -2 Q5 -12 14 -13L9 -3 17 -2 9 4 14 8 -1 9Z',grad(-12,9,'#ffcfac','#fc8d7e','#a85169'));
        l('M1 -1L11 -9M2 2H12',ivory,1.2)
      })
    }
    both(18,-13+load*4,-.43+stride*.37-.61*snap,()=>{
      o(0,0,10,12,hue(-14,12),ink);o(2,0,4,3,c);
    });
    o(0,-19,18,17,hue(-35,-2),ink);
    if(zone===3){
      p('M-11 -23Q-22 -6 1 -3Q22 -6 13 -23L7 -26Z',grad(-24,-5,gold,red,'#832941'),ink,1.7);
      l('M-12 -19 Q0 -14 13 -19M-13 -12L0 -6 13 -12',gold,1.5);bell(2,-13,4.2)
    }else o(2,-15,13+load*2,11+load*2,ivory);
    both(12,-20,.18+step*.45+snap*.91,()=>{
      p('M-4 0 Q-4 8 -6 12 L-7 15 -2 13 1 16 3 12 7 13 4 9 4 0Z',hue(0,15));
    });
    at(1+wind*3,-33+load*5,-.05+idle*.05-.25*snap,1+.125*load,1-.1*load,()=>{
      if(zone===1){
        both(21,2,.1,()=>{
          const r=9+load*7+idle-3*lash;
          o(0,0,r,r*.89,grad(-r,r,lightGold,'#eea14e','#a55e35'),ink);
          o(4,-2,1.8,2.1,ivory);
        })
      }
      o(0,0,24,14,hue(-14,14),ink,2);
      p('M-21 4 Q3 9 21 4 Q15 14 2 13 Q-13 12 -21 4Z',ivory,null);
      both(13,-10,0,()=>{
        o(0,0,10.3,10.6,b,ink);o(1,0,7.7,7.4,ivory);
        o(2,-8.8,2,.9,a);
      });
      eyes(2,-10,13,1,false,c);
      o(0,-2,.9,1,ink);o(4,-2,.9,1,ink);blush(17,1);
      if(haunt)boneSmile(2,5,1.28,true);else{
        l('M-16 3 Q5 9 18 2',ink,1.8);
        l('M-12 1 L-15 6 M-8 2 L-10 7 M12 1 L14 6 M15 0 L17 4',ink,1.6);
      }
      if(zone===3)lotus(0,-17,.67);
      else if(zone===5){
        o(0,-4,26+4*load,24-2*snap,'#a6fff524','#b1ffff',1.75);
        l('M-22 -15Q-17 -23 -8 -25',white,2.6);
        for(let i=0;i<3;i++){
          const h=(clock*14+i*11)%33,x=-25+sin(h*.25)*2;
          o(x,-h,3.3+i*.52,3.3+i*.52,'#aefffd54',ivory,1);o(x-1,-h-1,.9,.9,white)
        }
      }else{
        bell(0,-16,3.8);
        at(13,5,-.07+flap*.1,.32+1.29*lash,1,()=>{
          p('M-3 -2Q7 -1 18 1Q26 -3 25 4Q25 7 15 5L-4 1Z','#eb6482',ink,1.6);
        })
      }
    });
  });
}
function parasol(){
  // 竹柄只有一条腿。出手时伞面张大，收招又垂在一边。
  at(lean,-hop,.18*step+.085*idle+.26*snap,1,1-brace,()=>{
    l('M0 -45L1 -11 Q1 0 9 -4L11 -10',ink,7.6);
    l('M0 -45L1 -11 Q1 0 9 -4L11 -10',rust,4.5);
    l('M-2 -16L3 -16M-2 -26L2 -26',gold,1.5);
    at(0,-37,.18*idle-.09-.21*snap,.94-.36*load+.26*lash,1-.23*lash,()=>{
      p('M0 -25Q-25 -23 -34 2Q-26 -2 -19 4Q-11 0 -4 5L5 3 14 7 23 1 33 3Q22 -19 0 -25Z',hue(-24,6),ink,2.1);
      l('M-30 0Q-24 -4 -18 2Q-10 -2 -4 3L5 1 14 5 22 -1 30 1',lightGold,1.8);
      l('M0 -24Q-14 -19 -20 2M0 -24Q13 -21 23 -1M0 -25L-3 3','#184636',1.6);
      p('M-13 -6Q3 -24 18 -13 Q6 1 -13 -6Z',ivory,ink,1.55);
      ghostEye(3,-10,.95,haunt?4:1,ember);
      p('M-8 0Q1 3 10 -3Q9 9 16 11L11 11Q16 16 6 19Q-3 18 1 6Z','#f78680',ink,1.6);
      l('M4 5Q11 11 7 15','#9b3b58',1.3);
      seal(-26,0,.27,.96);tassel(22,1,-.11,.74,red);
      leaf(0,-23,.33,.68);bell(0,-24,3.5)
    })
  })
}
function mushroom(){
  if(zone===1){parasol();return}
  if(zone===10){
    at(-4,-19+idle*2,.22*sin(clock*2)+.66*drive,1,1,()=>{
      p('M-10 -4Q-10 12 -25 15Q-13 21 -3 14L-4 18Q11 11 15 -4Z',hue(0,18));
      l('M-15 16 Q-8 16 -2 5',a,1.35)
    })
  }else feet(8,0,.79,c);
  body(()=>{
    both(14,-18,.38+flap*.34+snap*1.16,()=>o(0,-3,5,9,bone(-12,6),ink));
    p('M-12 -36 Q-12 -29 -17 -18 C-22 0 18 2 17 -17 Q12 -31 12 -36Z',bone(-32,-4));
    p('M-14 -33 L14 -33 Q2 -24 -14 -28Z','#a957544d',null);
    eyes(2,-20,8,.8);grin(2,-15,.8,true);
    at(0,-33+load*4,idle*.07+.06+drive*(zone===10?.39:-.27),1+.19*load-.13*lash,1-.14*load,()=>{
      if(zone===4){
        both(19,-9,idle*.2+.38,()=>{
          l('M0 0Q6 -3 4 -12','#d3ffff',3.2);
          p('M-4 -10Q1 -23 9 -18L14 -12Q5 -9 -4 -10Z',hue(-19,-10),ink,1.35);
          o(5,-15,1.6,1.6,white)
        })
      }
      const cap=zone===10?'M-28 1Q-29 -20 -16 -25Q7 -38 27 -23L35 -12 23 -16Q15 -17 21 -11L30 1Q2 6 -28 1Z':
        'M-28 1 Q-31 -3 -23 -11 Q-20 -26 -4 -29 Q10 -33 21 -12 Q31 -5 29 1 Q25 6 0 4 Q-25 7 -28 1Z';
      p(cap,hue(-29,7),ink,2.1);
      p('M-27 1 Q-1 -3 28 0 Q26 7 -2 5 Q-27 6 -27 1Z',grad(-3,5,rust,ivory),ink,1.5);
      l('M-19 1 L-13 4 M-9 0 L-6 4 M5 0 L4 4 M13 1 L10 4 M21 1 L16 4','#ad693c',1.3);
      at(-11,-17,-.55,1,1,()=>o(0,0,7.4,5.5,ivory));o(10,-12,5.5,5,d);o(1,-23,2.5,2.4,white);
      o(-20,-7,3,2,a);o(20,-7,2,1.6,ivory);
      l('M-13 -22 Q-7 -28 1 -27','#ffffffbc',2.3);
      if(zone===10){
        tassel(33,-14,.1,.93,d);
        p('M-7 -32 L7 -30 4 -8 -8 -11Z',brass(-31,-8),ink,1.3);
        l('M0 -28 L0 -14 M-4 -24 L3 -23 -3 -19 3 -18 -2 -15',red,1.45);
      }
      if(zone===4){
        glow(9,-11,11,'#b1ffff');
        for(let i=-2;i<=2;i++)at(10*i,4,.11*flap,1,1,()=>{
          if(!i)return;
          const v=2.2+2.4*Math.abs(i)+sin(clock*3+i)+lash*8;
          o(0,v*.5,1,v*.5,d);o(0,v,1.6,2.1,white)
        })
      }
      at(-11,-17,-.4,1,.73,()=>ghostEye(0,0,1,1,ember));
      if(haunt)ghostEye(10,-12,.84,1,ember);
    });
  },false,zone===10?1.4:0);
}
function pinch(x,y,r,s,t=0){
  at(x,y,r,s,s,()=>{
    p('M-3 4 Q-15 -1 -9 -16 Q-2 -14 0 -8 Q6 -20 12 -18 Q10 -9 11 -6 Q12 3 2 5Z',hue(-17,5),ink,1.9);
    l('M-8 -11 L-7 -5 M7 -11 L5 -6',a,1.9);
    if(t)p('M-6 -3 Q0 1 8 -5 L8 -1 Q0 5 -6 0Z',gold,ink,1.15);
  });
}
function crabFeet(x,y,size,spider=false){
  both(x,y,0,sgn=>{
    for(let i=0;i<3;i++)at(i*3,-i*3-Math.max(0,step*sgn*(i%2?1:-1))*3,.04-i*.24+.25*sgn*stride*(i%2?1:-1)+.21*snap,size,size,()=>{
      if(spider) p('M-2 1 L15 -11 20 -7 22 15 16 7 13 -3 0 7Z',grad(-12,12,c,slate,ink),ink,1.6);
      else p('M0 -2 L9 -3 15 3 14 10 8 4 0 4Z',hue(-3,10));
    });
  });
}
function crab(){
  crabFeet(10,-11,1);
  body(()=>{
    both(17,-23,.48+idle*.13+snap*(zone===3?.48:zone===5?.73:.55),i=>{
      o(0,-5,4,10,c,ink);
      at(0,-12-3*i*step,.22*i*step,i>0?1:.72,i>0?1+.35*lash:.72,()=>{
        if(zone===3){
          both(0,0,.32+.1*flap+load*.56-lash*.31,()=>{
            p('M-2 2L-2 -19 1 -30Q6 -23 4 0Z',grad(-29,0,white,'#a6dbdf',slate),ink,1.55);
            o(-2,4,4,5,null,ink,4);o(-2,4,4,5,null,gold,2)
          });bell(0,-2,2.9);
        }else if(zone===5){
          p('M-11 -16L-5 -19 2 -8 9 -23 14 -16 13 2 8 7 -9 6 -15 -3Z',grad(-23,6,a,b,slate));
          l('M-8 -13L-4 -6M10 -13L10 -4M-10 0L9 2',a,2.4);
          bell(-6,0,2.6);bell(6,1,2.6)
        }else{
          p('M-12 0L-11 -21 -3 -14 2 -7 10 -23 14 -10 10 4 -2 8Z',dark(-22,7));
          l('M-8 -11L-3 -3 7 -6 10 -13 M-3 3L3 2','#ff832e',1.8);
          plume(1,-9,.07,.62+load*.35,true)
        }
      })
    });
    p('M-22 -16 L-25 -26 -18 -25 Q-14 -38 0 -36 Q16 -38 18 -25 L25 -26 22 -14 Q17 -7 0 -7 Q-15 -7 -22 -16Z',hue(-35,-7),ink,2);
    p('M-14 -14 Q0 -19 15 -14 Q0 -4 -14 -14Z',ivory,null);
    both(11,-35,.2,()=>{o(0,0,7.5,9,ivory,ink);});
    eyes(1,-35,11,1,true,c);
    blush(13,-23);boneSmile(1,-20,.83,false);
    if(zone===3)leaf(0,-35,-.18,.7);else gem(0,-33,3.5,gold);
    if(zone===5){
      p('M-22 -39L-18 -50 -10 -47 0 -55 10 -47 20 -49 23 -39 9 -43 0 -36 -12 -43Z',dark(-54,-40));
      l('M-16 -45L-7 -44 0 -41 11 -45 18 -43',gold,1.8);
      p('M-7 -30 L0 -45 9 -30 1 -25Z',brass(-45,-25),ink,1.3);
    }
    if(zone===8){
      p('M-13 -24H14L10 -13H-9Z',hollow,rust,1.5);
      l('M-8 -21V-17 M-3 -21V-16 M3 -21V-16M8 -21V-17',gold,2.5)
    }
    l('M-19 -26 L-14 -19 -17 -17 -14 -13 M15 -28 L18 -24 16 -21 21 -17','#603249',1.3);
  });
}
function sting(x,y,s){
  at(x,y,.09*idle+snap*(leader?1.09:zone===6?.86:zone===8?1.01:.68)+step*.16,s,s*(1-.19*load),()=>{
    p('M0 5 Q-27 -1 -21 -27 Q-16 -42 0 -37 L1 -31 Q-22 -26 -8 -9 L0 -7Z',dark(-35,5));
    for(let i=0;i<5;i++)at([-9,-16,-19,-16,-8][i],[-3,-11,-20,-29,-34][i],1.2-i*.64+sin(clock*6-i)*.12+.25*snap,1,1,()=>{
      p('M-7 0 L-5 -5 5 -5 8 1 4 7 -4 6Z',!leader&&zone!==6?hue(-5,7):brass(-5,7));
      l('M-5 -2 L3 -3',!leader&&zone===8?gold:ivory);
    });
    at(1,-34,idle*.22-.25+drive*.86,1,1,()=>{
      if(!leader&&zone===4){
        p('M-5 -1L4 -10 16 -7 11 0 10 15 2 4Z',hue(-8,12));
        l('M0 0L11 -5 8 7 6 0Z',ivory,1.8)
      }else if(!leader&&zone===8){
        p('M-3 -9L14 -7 17 0 12 8 -5 6Z',dark(-10,8));
        l('M0 -7V5M12 -6V6',gold,2.7);gem(6,-1,4,b)
      }else{
        p('M-5 -4 Q5 -13 11 -5 Q17 3 10 12 L7 4 Q-2 6 -5 -4Z',grad(-7,10,'#ff8971',red,'#751f41'));
        l('M0 -5 L7 -5',lightGold,1.4);
      }
    });
  });
}
function scorpion(){
  crabFeet(7,-10,.93);
  body(()=>{
    sting(-6,-20,.91);
    if(zone===4)both(11,-25,.42+drive*.45,()=>{
      p('M-9 2L-6 -23 0 -29 6 -15 12 -20 11 -4 4 1Z',hue(-28,0));
      l('M-5 -20L0 -24 1 -14 9 -17',ivory,1.55)
    });
    if(zone===6)at(3,-27,.72,.72,.72,()=>sting(-7,-8,.86));
    o(0,-21,18,15,dark(-36,-6),ink);
    both(16,-18,1+idle*.22+snap*.71,()=>{
      o(0,-2,4,8,c,ink);pinch(0,-7,-.5,.76,true);
    });
    p('M-16 -27 L-21 -37 -7 -32 1 -39 8 -32 20 -36 15 -27 Q1 -19 -16 -27Z',hue(-38,-24));
    if(zone===8){
      plume(-1,-33,.08,.71,true);
      p('M-20 -32L-27 -49 -19 -45 -12 -35 H14L27 -46 20 -28 10 -30 0 -27Z',dark(-47,-28));
      l('M-21 -41L-16 -33 0 -30 15 -34 20 -39','#fa681a',2)
    }
    if(zone===4)both(8,-31,.18,()=>gem(0,0,4.1,d,c));
    gem(1,-30,3.9,d);eyes(2,-22,8,.95,true,lightGold);
    p('M-7 -14 L-2 -14 -1 -8Z M4 -14 L10 -15 5 -9Z',ivory,ink,1.1);
  });
}
function rabbit(){
  if(zone!==9)feet(9,0,.93,ivory);
  body(()=>{
    if(zone===9){
      both(15,-21,flap*.59+.88*snap,()=>wing(0,0,-.37,.98,ivory,c));
      cloud(0,-4,.85)
    }
    o(-16,-15,7,7,white,ink);
    o(0,-17,15,13,hue(-30,-4),ink);o(4,-16,9,10,ivory);
    both(8,-26,.55+step*.5-snap*1.02,()=>o(0,5,4.2,7.4,bone(-3,12),ink));
    both(9,-43,.2+idle*.11-.43*lash+stagger*.81+.17*step,sgn=>{
      if(zone===4&&sgn===-1){
        p('M-4 3C-4 -25 20 -24 24 8Q20 25 14 9Q13 -4 5 2Z',bone(-19,10));
        l('M1 -4 Q13 -16 18 1',b,3);seal(22,7,.12,.84,true);return
      }
      at(0,0,sgn*(.15+stride*.33+load*.78-.27*trail),1,1,()=>{
        p('M-4 3 Q-10 -21 -1 -25 Q8 -24 5 2Z',bone(-25,4));
        o(0,-11,2.8,9,b);
        l('M-4 -15 L-3 -19',white,1.6);
      });
    });
    p('M-13 -26 Q0 -30 14 -26 L13 -19 Q0 -14 -14 -20Z',c,ink,1.4);bell(2,-18,3.8);
    p('M-20 -33 C-19 -59 18 -56 19 -33 Q26 -19 2 -20 Q-24 -19 -20 -33Z',bone(-52,-20),ink,2);
    both(13,-27,0,()=>o(0,0,4,2,'#ff978e'));
    eyes(2,-33,10,.82,false,c);
    l('M-6 -48 L-1 -41 -3 -35 M-6 -42 L-2 -45 M-4 -39 L1 -41',c,1.2);
    o(2,-29,1.6,1.25,'#a24b59');boneSmile(2,-25,.76,haunt);
    gem(2,-44,3.3,b,c);
    if(zone===4)flower(-10,-44,6.1,'#ce7aff');
    if(zone===7){
      at(10+17*lash,-13-load*15+.5*idle-9*stagger,flap*.23+snap*1.3,1,1,()=>{
        o(0,0,14,14,grad(-14,15,white,'#d5fbff','#629cca'),ink,1.65);
        o(-4,-1,1.8,2.1,ink);o(4,-1,1.8,2.1,ink);
        p('M0 1L11 4 0 5Z','#fa8229',ink,1.1);l('M-6 4L-3 7 1 8 4 7','#6388ac',1.4);
      });
      snowStar(-12,-47,6);
    }
    if(zone===9){
      p('M-12 -53L-17 -62 -9 -59 0 -66 6 -60 14 -62 11 -52 0 -49Z',brass(-65,-51));
      gem(1,-57,3.8,red)
    }
  },false,zone===9?1.6:0);
}
function fireball(){
  body(()=>{
    if(zone===6){
      for(let i=0;i<4;i++){
        const s=.38+i*.21;
        at(sin(clock*6+i)*6-drive*(3-i)*3,-6-i*8,-.16+s*.1+step*.12,s*(1+.25*load),s,()=>{
          p('M-28 -9 Q-10 0 29 -7 Q21 -2 14 -1 L23 0 Q-16 14 -28 -9Z',hue(-9,7),ink,2);
          l('M-13 -3 Q0 1 17 -3',lightGold,2.1)
        })
      }
      plume(0,-31,flap*.09,1.03,true);
      p('M-17 -35Q-16 -51 5 -48L24 -46 18 -29 -13 -27Z',dark(-49,-27));
      eyes(2,-37,8,.98,true,d);at(0,-47,.17+flap*.1-.47*drive,.83,.83,()=>hat(0,0,.99));
    }else if(zone===8){
      plume(0,-29,flap*.15-.68*drive,1.09+.31*load,true);
      both(15,-32,flap*.18-.57*snap,()=>plume(4,0,.23,.79,true));
      p('M-28 -17L-25 -31 -15 -30 -8 -44 8 -38 18 -42 28 -28 27 -14 14 -5 -19 -8Z',dark(-44,-5),hollow,2);
      l('M-22 -30L-13 -24 -9 -34 2 -30 9 -35 20 -28 14 -22M-21 -17L-9 -15 -2 -10 7 -15 14 -11 21 -18',b,3.1);
      glow(4,-27,14,a);eyes(2,-22,9,1.1,true,a);l('M-5 -15L1 -11 10 -15',d,1.6);
    }else{
      at(0,-36,.18*sin(clock*2)+.29*drive,1+.17*snap,1-.23*lash,()=>{
        p('M2 -25Q10 -8 17 -16Q22 -1 12 7C-12 9 9 32 -30 31Q-14 25 -22 20Q-4 9 -21 3Q-13 0 -23 -18L-9 -8Z',grad(-20,30,hollow,'#1a1939','#413964'),a,1.8);
        p('M-8 0Q0 10 17 -1Q8 13 -4 13Q-16 16 -12 22Q-22 8 -8 0Z',hollow,null);
        o(-2,-7,4,2.9,a);o(11,-6,1.6,4.1,a);o(2,-4,2,1,white);
        l('M-15 1L-11 -6M-12 4L-8 -2',b,1.35);
      });
      wisp(24+10*wind,-21-8*load,.92,a);wisp(-22-9*lash,-37+9*stagger,.71,a,-1)
    }
    o(-22,-51+idle*4,2,3,a,ink,1);
    o(10,-59+idle*3,1.8,2.5,b);
  },false,1.6);
}
function wing(x,y,r,s=1,shade=ivory,accent=slate){
  at(x,y,r,s,s,()=>{
    p('M0 1 Q6 -7 12 -9 Q19 -11 27 -17 Q26 -8 17 -5 L25 -8 Q23 -2 15 1 L20 0 Q17 7 3 8Z',accent,ink,1.6);
    p('M-2 1 Q5 -11 13 -10 L17 -12 13 -5 17 -8 Q14 -2 10 0 L14 -1 Q8 8 -1 6Z',shade,ink,1.35);
    l('M2 1 L7 -3 M6 0 L11 -5','#88513999',1.2);
  });
}
function crane(){
  if(zone===2){
    for(let i of [-1,1])at(i*6,-31-6*Math.max(0,i*gaitWave),.51*stride*i-.12+i*load*.26,1,1,()=>{
      l('M0 0L-3 12 0 27 9 30M0 27L-5 29',hollow,4.4);
      l('M0 0L-3 12 0 27 9 30M0 27L-5 29','#eac58d',2);
      o(-3,12,2.6,2.6,rust,ink,1.2)
    });
    body(()=>{
      p('M-28 -45L-13 -40 -22 -48Q1 -47 11 -38Q5 -22 -17 -29Z',dark(-46,-26),ink);
      l('M-17 -39L0 -37M-10 -40L-12 -32M-4 -39L-6 -31M1 -38L0 -33',ivory,2.2);
      l('M6 -35Q-1 -50 6 -55L15 -56',ink,8);
      l('M6 -35Q-1 -50 6 -55L15 -56',ivory,4.2);
      at(13+4*wind,-55+4*load,.21+snap*.86+.22*step,1,1,()=>{
        p('M-8 5L-18 -6 -8 -3Q-2 -14 9 -5L21 2 10 2 13 7 -6 7Z',bone(-10,6));
        ghostEye(2,-1,.88,6,ember);
        at(16,2,.23+idle*.15-.66*drive,1,1,()=>{
          l('M0 0L8 17',gold,2);
          for(let n=0;n<6;n++)o(n+(n%2?3:-1),n*2+3,2.2,3.1,gold,rust,1.1)
        })
      });
      seal(-4,-38,.12,.85)
    });return
  }
  for(const i of [-1,1])at(6*i,-22-4*Math.max(0,i*gaitWave),-.1+stride*.72*i+.23*i*load,.86,1,()=>{
    p('M-2 0 L1 0 3 10 1 19 8 21 -3 21 -1 10Z',rust,ink,1.45);
  });
  body(()=>{
    if(zone===7){
      flutter(2,-33,.27,1.16,red,gold);
      p('M-15 -39L-31 -45 -27 -27 -35 -24 -24 -17 -28 -14Q-8 -8 7 -12L20 -18 15 -21 21 -26 9 -38Z',grad(-42,-10,white,a,c))
    }
    wing(6,-24,-.38+flap*.6+.47*snap,.89,ivory,c);
    p('M1 -15 Q-12 -14 -21 -24 L-27 -34 -9 -31 Q1 -37 3 -43 L15 -44 Q10 -35 15 -29 Q18 -17 1 -15Z',zone===3?hue(-44,-14):bone(-43,-14),ink,1.9);
    if(zone===9){
      at(-16-5*stagger,-46+3*step,-.25+.17*step-.54*drive,1,1,()=>{
        p('M-15 -12 L10 -12 10 11 -15 11Z',ivory,ink,1.4);
        l('M-15 -11H10 M-13 -5H10 M-13 2H10 M-14 10H11',c,2.75);
        l('M-4 -12 V10',red,2.2);seal(-11,-10,.07,.85);
        at(-11,-6,flap*.34,.78,.78,()=>p('M0 -3Q-9 -14 -22 -8Q-8 -6 0 4Z',bone(-9,4),ink,1.2))
      });
    }
    at(-6,-27,0,-1,1,()=>wing(0,0,-.2+flap*.54+.84*snap,.86,ivory,c));
    p('M-3 -42 Q-9 -39 -14 -42 L-7 -46 -15 -48 Q-9 -48 -5 -55 Q-1 -61 9 -58 Q21 -55 18 -41 Q9 -30 -3 -42Z',bone(-60,-39));
    p('M-9 -51 Q2 -63 13 -56 L5 -52 Q-2 -49 -9 -51Z',zone===3?c:red);
    if(zone===3)p('M1 -53L-23 -62 -15 -54 -23 -52 -9 -48Z',hue(-63,-48));
    if(zone===7){
      p('M2 -55L-12 -67 -6 -58 -15 -62 -7 -53Z',hue(-65,-53));
      snowStar(-6,-55,4.1)
    }
    p('M12 -48 L30 -44 14 -41 11 -44Z',brass(-47,-41),ink,1.3);
    l('M5 -45 L7 -37 M8 -45 L10 -40',ink,1.8);
    ghostEye(6,-47,1.1,0,ember);
    if(haunt&&zone!==9)wisp(-12,-50,.83,ember,-1);
    p('M-1 -36 L15 -38 14 -34 2 -31Z',zone===7?red:b,ink,1.5);bell(11,-32,3.1);
    if(zone===3)at(23,-42,flap*.43-.37-drive*.91,1.26,1.52,()=>{
      p('M-1 -8 Q8 -3 1 6 L5 12 0 10 -5 12 -2 6 Q-9 -4 -1 -8Z',hue(-7,10),ink,1.3);
      o(-1,-5,1.4,1.4,ink);l('M-3 0 Q0 3 3 0',ivory,1.1);
    });
  });
}
function tassel(x,y,r,s,color=red){
  at(x,y,r+idle*.17+snap*.39+step*.17,s,s,()=>{
    l('M0 -1 L0 6',ink,1.5);
    p('M0 3 Q5 5 4 11 L7 19 3 17 2 20 -1 17 -3 20 -5 13 Q-5 6 0 3Z',color,ink,1.4);
    l('M0 8 L2 15 M-2 9 L-2 14','#fff49f99',1.1);
    bell(0,5,3.4);
  });
}
function lanternShell(){
  o(0,-22,6,8,null,ink,3.8);o(0,-22,6,8,null,gold,1.65);
  p('M-12 -24 L12 -24 14 -16 -14 -16Z M-13 17 L13 17 12 24 -12 24Z',dark(-24,24),ink,1.9);
  l('M-10 -22 L10 -22 M-10 22 L10 22',gold,1.5);
  p('M-13 -19 C-32 -15 -30 16 -13 20 L13 20 C30 16 32 -15 13 -19Z',hue(-18,19),ink,2);
  both(0,0,0,()=>{
    l('M11 -18 Q23 0 10 19 M4 -18 Q8 0 4 19','#50203d70',1.4);
    l('M11 -14 Q14 -9 15 -6','#fffbc18c',2.4);
  });
  l('M-17 -16 Q0 -13 17 -16 M-18 16 Q0 13 18 16',lightGold,1.5);
}
function lantern(){
  body(()=>{
    at(0,-34,idle*.15+drive*(zone===10?-.44:.29),.94-.12*snap,.94-.14*load,()=>{
      if(!zone){
        o(-2,-23,6,8,null,hollow,4);o(-2,-23,6,8,null,gold,1.7);
        both(11,14,-.17-flap*.12-.61*drive,i=>seal(0,0,.1,i===1?.95:1.24,true));
        tassel(0,18,.17,.83,red);
        p('M-13 -22H11L20 -12 17 16 11 21 -12 20 -17 15 -20 -10Z',grad(-21,17,'#ffdeb0',b,c),ink,2.15);
        p('M-14 -24H13V-19H-14Z M-13 18H12V23H-13Z',dark(-24,22));
        l('M-13 -20L-11 -16 10 -16 13 -20M-11 20H9',gold,1.55);
        l('M-17 -11H15M-18 -4H18M-16 3H16 M-14 11H14M-12 -17Q-18 -9 -13 16M9 -16Q16 -3 11 17','#791b367d',1.6);
        ghostEye(-5,-7,1,0,ember);
        at(9,-8,-.4,.77,.62,()=>ghostEye(0,0,1,1,ember));
        at(-1,6,-.22,.99+.23*lash,1+load*.62+lash*.39,()=>boneSmile(1,0,1.22,true));
        seal(-16,-15,.29,1.22);wisp(21,8,.8+.42*load,ember);
      }else if(zone===10){
        both(22,-3,.2+.81*drive,()=>plume(0,0,.28,.84+.28*load));
        p('M-27 -8L-16 -18H17L29 -7 17 13 -16 13Z',hue(-18,13),ink,2);
        p('M-23 -18H22L17 -12H-19Z M-20 12H20L13 17H-15Z',dark(-18,17));
        both(14,16,.17+idle*.24,()=>seal(0,0,.04,1.12,true));
        l('M-17 -12L-23 -6 -15 10M17 -12L23 -6 15 10',lightGold,1.55);
        p('M-17 1Q0 -17 18 -2Q3 13 -17 1Z',hollow,null);
        ghostEye(2,-1,1.28,haunt?0:4,d);
        bell(0,17,5);plume(0,-15,.04,.54);
      }else{
        plume(0,-13,.1,.69,true);
        p('M-16 -15H16V12H-16Z',brass(-15,12),ink,2);
        p('M-31 -14 Q-22 -12 -4 -25L4 -25Q17 -14 32 -15L25 -9 -24 -8Z M-23 10H23L16 17H-18Z',dark(-18,17));
        l('M-23 -12H24 M-15 14H15 M-13 -9V10M13 -9V10',gold,1.8);
        p('M-12 3L-8 -7 3 -3 10 -7 12 3 2 8Z',hollow,null);eyes(1,0,7,.83,true,d);
        both(22,-10,.32*sin(clock*3)+.87*drive,()=>{l('M0 0V19',rust,2.1);bell(0,20,4.3)});
        tassel(0,16,.05,.91,red);
      }
    });
  },false,1.75);
}
function horns(x,y,s=1,r=.15){
  both(x,y,r+idle*.07,()=>{
    at(0,0,0,s,s,()=>{
      p('M-5 0 Q1 -4 3 -19 Q9 -12 5 1 L0 5Z',brass(-19,3),ink,1.6);
      l('M-2 -3 L5 -1 M0 -6 L5 -4',rust,1.25);
    });
  });
}
function maskFace(){
  p('M-18 -11 L-7 -9 0 -14 7 -9 18 -11 16 4 10 11 5 17 -5 17 -10 11 -16 4Z',bone(-14,16),ink,1.9);
  both(0,0,0,()=>{
    p('M15 -9 Q13 -4 3 -4 L8 -8 7 -6Z M14 3 L12 8 6 6Z',c,null);
    p('M2 5 L8 6 10 10 3 9Z',ink,null);
    p('M5 8 L10 10 8 14Z',gold,ink,1.1);
  });
  gem(0,-7,3,b,c);eyes(0,0,8,.92,true,red);
  l('M-5 12 L0 10 5 12 M-2 5 L0 3 2 5',ink,1.62);
}
function masked(){
  body(()=>{
    if(zone===5){
      at(2,-31,.06*idle+.15*snap,1,1,()=>{
        p('M-28 -1Q-40 -11 -26 -16Q-31 -26 -15 -24Q-7 -35 1 -26 Q11 -33 17 -23Q31 -25 28 -15Q42 -7 24 2L10 18 -14 18Z',hue(-27,19),ink,2.1);
        both(0,0,0,()=>l('M1 12L10 -24 M1 12L25 -16M1 12L29 -7',ivory,2));
        at(0,-5*lash+6*load,.1*flap+.21*drive,.87,.87,maskFace);
        at(0,10+5*lash-6*load,.12*idle,1,.86+.49*load-.28*lash,()=>{
          p('M-29 -14Q-5 -2 26 -12L19 3 11 13 -11 13 -22 5Z',dark(-16,13));
          p('M-22 -5Q0 10 22 -5L10 14H-11Z',hue(-4,15));
          o(1,0,6,6,bone(-5,7),ink,1.4);o(0,-2,2,2,white)
        })
      })
    }else if(zone===10){
      flutter(1,-22,.2,1.27,c,gold);
      p('M-14 -32L11 -32 12 -22 3 -17 10 -6 -2 -13 -15 -3 -9 -21Z',dark(-33,-4));
      bell(-6,-15,3.5);
      at(0,-39,-.28+idle*.13+.64*snap+step*.17,.99,1,()=>{
        p('M-26 -12Q-9 -26 15 -12L28 -20Q33 -6 19 4L15 15 11 9Q-10 26 -22 15L-20 8Z',bone(-22,18),ink,2);
        p('M-22 -8Q-10 -11 -6 0Q-14 4 -22 -8Z',hollow,null);o(-14,-4,1.9,1.3,red);
        ghostEye(8,-6,.93,1,ember);
        p('M-18 2Q2 11 24 -8Q16 7 -3 15Q-16 19 -18 2Z',hollow,red,1.3);
        l('M-13 7Q-3 11 14 1',ivory,2.2);l('M-8 6L-8 10M2 5L2 9M7 2L9 6',ink,1.2);
        if(haunt)at(-4,12,.34+flap*.3,1,1,()=>p('M-4 -2Q3 -4 7 6L4 21 0 16 -4 22Q-8 16 -4 -2Z',red));
      })
    }else{
      both(17,-24,flap*.26-.97*snap,()=>p('M-8 -12Q11 -9 14 16L7 9 5 20 -2 14 -5 21Z',dark(-10,16)));
      p('M-16 -32L-10 -51Q3 -65 17 -47L12 -28 19 -9 12 -13 3 -2 1 -14 -21 -6Z',grad(-55,-3,hollow,slate,hollow),c,1.7);
      at(2+3*step,-39+load*6,.16*idle-.38*drive,1,1,()=>{
        horns(11,-7,.78,.32);
        p('M-17 -9L-5 -15 1 -9 12 -15 17 -8 10 14 0 21 -13 10Z',bone(-15,21),ink,2);
        both(8,-3,.21,()=>{o(0,0,6.1,4,hollow);o(0,0,1.8,1.3,red);l('M-1 3L0 10 3 14',c,2.5)});
        o(-1,11,3.4+2*lash,5+load*2.7+3*lash,hollow);
        for(let i=0;i<2;i++){
          const fall=(clock*13+9*i)%17;
          o(i?9:-8,10+fall,1.55,2.2,'#a7fbff')
        }
      })
    }
  },false,1.8);
}
function cord(path){
  l(path,'#731b32',3.15);l(path,'#ff3927',1.55);
}
function armor(){
  p('M-17 -39 L17 -39 25 -14 13 -17 12 -7 -12 -7 -14 -17 -25 -14Z',hue(-38,-7));
  both(0,0,0,()=>{
    p('M0 -14 L15 -24 23 -8 12 -6 7 -16 0 -8Z',dark(-23,-6));
    l('M10 -16 L13 -10 20 -10 M11 -21 L14 -14 18 -14',gold,1.3);
  });
  p('M-18 -36 L0 -27 18 -36 14 -23 0 -17 -15 -23Z',brass(-33,-17));
  p('M-13 -30 L0 -25 13 -30 11 -26 0 -20 -11 -26Z',slate,null);
  p('M-14 -21 Q0 -17 14 -21 L16 -15 Q0 -10 -16 -15Z',red,ink,1.3);gem(0,-17,5,gold);
}
function antler(){
  p('M-3 1 Q-4 -7 -11 -13 Q-16 -14 -21 -13 L-25 -15 -17 -17 Q-19 -26 -16 -27 L-13 -19 -9 -16 Q-10 -24 -5 -29 L-6 -15 Q-5 -10 3 -7 L3 2Z',brass(-29,0),ink,1.5);
  l('M1 -1 L-6 -10 M-12 -14 L-17 -22','#fff7c6',1.55);
  cord('M-16 -20 Q-15 -12 0 -12 M-6 -23 Q-11 -18 -5 -16 L-1 -10 M-5 -7 L-1 -10');
  flower(-17,-18,6.2,b);flower(-6,-24,4.3,ivory);
}
function deer(){
  for(let i=0;i<4;i++){
    let direction=i===1||i===2?-1:1;
    at([-15,-22,7,16][i],-24-Math.max(0,gaitWave*direction)*6-(i>1?7*load:0),stride*direction*.57-.08+(i>1?.57*load-.31*lash:0),1,1,()=>{
      p('M-5 -5 L5 -5 1 14 4 21 -1 21 -4 11Z',grad(-4,23,ivory,'#dc9462'),ink,1.6);
      p('M-2 16 L3 16 8 23 -3 23Z',dark(16,23),ink,1.3);
      l('M-2 14 L1 14',gold,2);
    });
  }
  body(()=>{
    at(-25,-29,idle*.38+drive*.59,1,1,()=>{
      p('M0 6 Q-12 3 -16 -13 L-8 -10 -5 -14 Q4 -9 6 0Z',hue(-14,6));
      l('M-10 -8 L-5 0',lightGold);
    });
    p('M-32 -27 Q-30 -42 -12 -39 Q1 -38 2 -51 L22 -49 Q14 -36 19 -27 Q17 -12 -2 -14 Q-13 -18 -21 -13 Q-31 -13 -32 -27Z',grad(-43,-13,'#ffdb87','#d37443','#90473b'),ink,2);
    p('M-8 -40 Q-1 -23 21 -31 L15 -18 10 -21 7 -13 0 -20 -3 -15 -10 -25 -20 -26 -19 -35Z',hue(-40,-16));
    l('M-17 -34 L-15 -29 -8 -27 1 -21 12 -22',lightGold,1.6);
    o(-26,-29,2.2,2,ivory);o(-22,-33,2.4,1.5,ivory);o(-25,-22,1.8,1.5,white);
    gem(-9,-31,4,teal);tassel(-13,-24,.2,.75);
    at(9+5*snap,-51+6*lash-4*load,idle*.05+snap*.34+step*.09,1,1,()=>{
      both(9,-12,.16*drive+.13*rage,()=>at(0,0,0,-1,1+rage*.18,antler));
      both(15,-7,.24+idle*.24-.52*drive,()=>{
        p('M-5 0 Q5 -11 19 -10 Q14 5 -3 4Z',bone(-10,4));
        p('M0 0 Q4 -5 14 -7 Q11 0 0 1Z',b,null);
      });
      p('M-19 0 Q-21 -21 -1 -18 Q21 -20 19 0 L22 7 15 6 7 16 -5 17 -15 8 -21 9Z',grad(-17,16,'#f5c681','#e29359','#c37043'),ink,1.95);
      p('M-18 1 Q-9 12 -2 6 L1 -7 5 6 Q14 10 18 2 Q13 20 0 17 Q-13 18 -18 1Z',ivory,null);
      both(0,0,0,()=>p('M0 -18 L13 -18 7 -13 11 -10 4 -8 0 -2Z',bone(-18,-2),ink,1.05));
      gem(1,-11,4,red);eyes(2,1,9,1.15,false,'#773428');
      o(3,10,3.4,2.2,ink);l('M3 11 L3 13',ink);
      both(15,7,0,()=>l('M-3 0 L1 -1',red,1.6));
      cord('M-14 14 Q-3 24 16 14');bell(4-5*drive,20,4.7);
      seal(-21,-7,.31,.93,true);
      l('M-9 5 L-8 10 M10 5 L11 11','#50273a',1.8);
      if(haunt)boneSmile(2,12,.81,true);
    });
  },true);
}
function staff(r,x,y,style){
  at(x,y,r,1,1,()=>{
    p('M-2 28 L-2 -31 2 -31 2 28Z',style?rust:jade);
    for(let i=-26;i<=25;i+=11)o(0,i,3,1.5,gold,ink,.9);
    if(style){
      p('M0 -18 Q-14 -22 -10 -38 Q-6 -31 0 -32 Q6 -31 10 -38 Q14 -22 0 -18Z',brass(-38,-18));
      o(0,-33,6.3,6.3,hue(-39,-26),ink);o(-2,-35,2,2,white);
      tassel(7,-24,-.27,.75);
    }else{
      leaf(-2,-24,-1,.75);leaf(0,-27,-.1,.71,'#76cc67');
      cord('M-3 -19 L3 -16 -3 -12 3 -9');tassel(0,-14,-.36,.88);
    }
    p('M-4 25 L4 25 3 31 -3 31Z',brass(25,31),ink,1.2);
  });
}
function panda(){
  feet(11,0,1.32,slate);
  body(()=>{
    staff(.34+lash*1.08-load*.51-.27*stagger+step*.16+rage*flap*.11,31+5*lash,-33-7*load,false);
    o(0,-22,21,18,bone(-42,-3),ink,1.9);
    p('M-22 -10 Q-27 -35 -15 -39 L8 -32 16 -39 25 -6 8 -10 2 -6 -8 -9Z',hue(-36,-6),ink,1.9);
    p('M19 -35 Q8 -23 -17 -12 L-19 -18 Q0 -25 12 -37Z',brass(-36,-13),ink,1.35);
    p('M-20 -16 Q0 -13 21 -17 L23 -12 Q5 -7 -20 -11Z',red,ink,1.4);
    bell(6,-12,4.4);
    both(19,-31,-.06,sg=>{
      at(0,0,sg===1?-1.06-.83*snap+.16*step:.1+drive*1.4,1,1,()=>{
        p('M-10 -3 Q3 -12 11 -1 L11 9 -9 12Z',hue(-6,12));
        o(1,10,10,8,dark(3,16),ink);
        cord('M-9 9 L9 12 M-9 5 L10 8 M-3 5 L-5 15');
      });
    });
    for(let i=0;i<9;i++)o((i-4)*4.2,-23-(i-4)**2*.53+sin(clock*6+i*.5)*(1+rage)+4*lash,3.75,3.75,grad(-33,-22,'#fad096','#a1432a','#70243e'),ink,1.4);
    at(0,-46+5*load,idle*.04-.19*snap+.09*step,1,1,()=>{
      both(18,-10,0,()=>o(0,0,8,8,dark(-7,8),ink));
      p('M-23 -4 Q-20 -23 -3 -23 Q18 -23 21 -8 Q33 14 0 16 Q-30 13 -23 -4Z',bone(-22,16),ink,2);
      both(11,0,.42,()=>o(0,0,8.7,9.2,dark(-9,9),ink));
      eyes(1,0,9,1.18,true,ivory);
      o(2,6,7,5,ivory);o(2,4,3.8,2.6,ink);grin(2,7,.78);
      at(-2-5*stagger,-17-3*rage*(1+flap),-.09+.23*drive,1,1,()=>{hat(0,0,1.18);seal(-20,2,.19,.87,true);seal(4,4,-.15,.77)});
    });
  },true);
}
function raven(){
  feet(10,0,1.1,gold);
  body(()=>{
    both(16,-30,flap*(.43+.26*rage)+.3+snap*.94,()=>{
      wing(0,0,-.19+.2*step,1.4+.36*rage,slate,black);wing(-3,4,.37+.24*drive,1.23+.27*rage,'#565674',slate);
    });
    o(1,-26,17,22,dark(-44,-5),ink);
    p('M-17 -36 Q-7 -45 16 -36 L26 -23 20 -24 28 -9 15 -13 14 -8 10 -11 7 -6 1 -12 -4 -5 -5 -9 -13 -6 -15 -11 -23 -6 -21 -16 -28 -14Z',hue(-36,-5),ink,1.9);
    both(0,0,0,()=>{
      l('M12 -26 L19 -16 M6 -23 L10 -13 M2 -21 L3 -15',rust,1.8);
      l('M17 -21 L20 -17 M6 -19 L8 -14 M1 -18 L1 -16',lightGold,1.25);
    });
    p('M-19 -39 L-28 -20 -14 -26 -15 -18 -10 -22 -7 -17 -4 -21 -2 -16 4 -22 8 -15 11 -22 17 -20 16 -26 28 -21 17 -41Z',hue(-40,-15));
    cord('M-17 -28 Q0 -19 19 -29');bell(0,-23,4.3);
    at(2+6*snap,-48+6*load,idle*.09+drive*.25,1,1,()=>{
      p('M-20 3 C-22 -4 -19 -10 -14 -13 L-26 -22 -11 -20 -15 -30 -2 -20 4 -31 9 -18 15 -23 15 -15 Q24 -6 20 4 L24 8 14 10 14 16 0 13 -15 15 -12 9 -24 9Z',dark(-21,13),ink,2);
      l('M-11 -8 L-5 -12 M-15 -4 L-5 -9','#a2a1c0',1.65);
      p('M-18 -9 Q0 -17 18 -12 L20 -7 Q0 -10 -19 -4Z',red,ink,1.3);
      gem(2,-10,4,gold);
      eyes(2,0,8,1.27,true,'#ffad33');
      p('M-6 5 Q2 -2 10 3 L17 9 9 8 4 15 -5 9Z',brass(3,13),ink,1.6);
      l('M-5 8 L9 8',ink,1.4);if(hot||rage)at(0,8,.25*drive,1,.26+load+rage*.48,()=>p('M-4 0L12 0L4 6Z',hollow));
      if(haunt)l('M-3 9 L-1 7 1 9 4 7 7 9',white,1.6);
    });
  },true);
}
function lotus(x,y,s){
  at(x,y,idle*.065,s,s,()=>{
    for(let i=-2;i<3;i++)at(i*2.8,0,i*.55,1,1,()=>{
      p('M0 1 C-10 -5 -3 -12 0 -17 Q11 -4 0 1Z',grad(-17,1,'#fff3f7','#f097c2','#bd396b'),ink,1.3);
      l('M0 -2 L0 -9',ivory,1);
    });
    bell(0,0,4);
  });
}
function toad(){
  feet(20,0,1.5,jade);
  body(()=>{
    both(25,-20,.38+idle*.07+.34*step-.42*snap,()=>{
      o(0,0,15,17,grad(-17,17,'#cdd96b','#528857','#20454a'),ink,1.9);
      p('M-10 -10 Q9 -20 14 -6 L8 -6 11 0 -11 -3Z',brass(-12,-2));
      gem(4,-8,4,b);
    });
    o(0,-29,26,24,grad(-52,-5,d,jade,'#0c4e53'),ink,1.9);
    o(0,-25,20+load*6+rage*3,18+load*4+rage*2,bone(-44,-6),ink,1.9);
    both(15,-24,.33+stride*.31+.75*snap,()=>{
      p('M-5 -6 Q-2 6 -8 16 L-3 15 -1 20 2 16 9 17 5 10 8 2 6 -5Z',grad(-9,15,d,jade,'#94d765'));
      p('M-6 1 L8 1 7 7 -5 7Z',brass(0,8),ink,1.45);
    });
    cord('M-16 -27 Q0 -16 16 -27');bell(0,-20,6.6);
    at(0,-44+load*2,idle*.055+.18*drive,1+.22*load+.12*rage,1+.13*load-.15*lash,()=>{
      o(0,0,30,17,grad(-14,16,'#c1ed96','#5bb680','#2f7762'),ink,2);
      both(17,-11,.3,()=>{
        o(0,0,11.3,11.3,'#7bb764',ink);
        o(-1,1,8.4,8.4,'#fef3bd',ink);
      });
      eyes(2,-11,12,1.29,true,'#ff9724');
      o(-1,-4,1,1,ink);o(4,-4,1,1,ink);
      p('M-26 4 Q0 7 26 4 Q0 27 -26 4Z',bone(4,16),ink,1.45);
      p('M-18 6 L-10 7 -14 13Z M13 6 L20 5 16 12Z',gold,ink,1.55);
      boneSmile(1,6,1.16,haunt);
      both(22,-1,0,()=>{o(0,0,2.5,2.1,gold,ink,1);o(4,-1,1.1,1.1,lightGold);});
      p('M-14 -21 Q-7 -24 0 -20 Q9 -24 16 -21 L12 -15 Q0 -12 -14 -21Z',jade);
      lotus(0,-20-3*load,1.03+.25*rage);
    });
  },true);
}
function spider(){
  crabFeet(13,-21,1.28,true);
  body(()=>{
    o(0,-34,21,22,dark(-50,-14),ink);
    both(10,-24,idle*.1+snap*.74+step*.13,()=>{
      p('M-3 -2 L2 -4 Q13 6 -2 17 Q0 8 -5 6Z',hue(-4,18));
      p('M-1 10 L6 9 0 15Z',d,null);
    });
    at(5*drive,-37+6*load,.04*idle-.22*snap+.12*step,1+.16*load,1-.08*lash,()=>{
      p('M-22 -13 Q-26 18 0 18 Q27 14 22 -16Z',grad(-14,18,ivory,'#cc95ea','#50266a'),ink,1.9);
      both(14,-2,0,()=>{
        p('M-10 0 L7 -6 8 7 -3 11Z',dark(-4,15),ink,1.2);
        o(2,-6,3.5,3.6,red,ink,1.4);o(2,-7,1,1,white);
      });
      eyes(0,3,8,1.37,true,d);grin(0,9,.82,true);
      both(22,-15,.6+idle*.16+.71*drive+.2*rage,()=>{
        p('M-5 5 L-2 -10 3 -11 5 5Z',ivory);
        p('M-12 -8 Q-4 -26 3 -21 Q9 -18 13 -8Z',hue(-22,-8));o(-3,-16,3,2.3,d);
        tassel(6,-8,-.61,.8,b);
      });
      p('M-30 -9 C-31 -16 -19 -40 1 -36 Q20 -39 31 -11 Q30 -5 0 -7 Q-26 -5 -30 -9Z',hue(-36,-7),ink,2);
      both(0,0,0,()=>{
        l('M0 -32 L13 -22 16 -11 M12 -29 L21 -19 22 -10 M6 -21 L25 -14',d,1.2);
        o(11,-27,3.2,2.1,ivory);o(19,-20,2.5,2,d);
      });
      p('M-10 -11 L-14 -28 -5 -23 0 -35 5 -23 14 -28 10 -11Z',brass(-34,-11));
      gem(0,-20,5.5,c);
      cord('M-28 -9 Q0 -12 28 -9');gem(0,-9,5.6,d);
    });
  },true);
}
function warHelm(crest=true){
  p('M-23 -4 Q-23 -24 0 -25 Q23 -24 23 -4 L29 2 Q2 -5 -27 2Z',dark(-26,0),ink,2);
  both(0,0,0,()=>{
    l('M6 -21 Q14 -18 16 -8 M10 -20 Q17 -17 19 -9',b,1.5);
    p('M3 -8 Q13 -10 21 -17 L19 -12 Q26 -14 29 -22 Q26 -3 4 -4Z',brass(-19,-4),ink,1.3);
    o(19,-2,2.1,1.8,gold,ink,1.2);
  });
  p('M-6 -11 L-3 -25 3 -25 6 -12 8 -4 0 3 -8 -4Z',brass(-24,1),ink,1.45);
  gem(0,-8,5,crest?b:red);
  l('M-23 -1 L-7 -4 M7 -4 L23 -1',gold,1.55);
}
function generalCrab(){
  crabFeet(16,-16,1.5);
  body(()=>{
    both(18,-21-5*lash,.58+flap*.14+.24*snap,sg=>{
      p('M-4 2 L9 -24 20 -21 7 8Z',hue(-23,6));
      at(15,-24-5*sg*step,sg*(.12+flap*.15)+snap*.47-.19*lash,1+.18*rage,1+.15*load,()=>{
        pinch(0,0,-.3,1.61,true);
        p('M-11 5 L-14 -3 Q-2 4 14 -1 L11 8Z',brass(-2,7),ink,1.45);
        gem(-1,4,4,red);
      });
    });
    p('M-25 -22 L-29 -40 -20 -38 Q-7 -58 16 -44 L28 -41 24 -24 Q16 -9 2 -8 Q-14 -6 -25 -22Z',hue(-42,-9),ink,1.9);
    p('M-18 -17 L-11 -10 11 -10 19 -17 11 -13 -4 -16Z',brass(-19,-9));
    both(15,-37,.21,()=>{
      o(0,0,11,12,bone(-12,12),ink,1.85);
      tassel(8,8,-.22,.85);
    });
    eyes(0,-38,11,1.36,true,'#f78339');
    both(0,-25,idle*.13+.41*drive,()=>{
      p('M-1 0 Q9 -8 20 0 Q28 6 33 -3 Q35 8 25 8 Q15 7 8 4 L2 5Z',dark(-7,6),ink,1.3);
      l('M4 0 Q12 -2 18 2','#8891a4',1.2);
    });
    p('M-9 -21 L0 -24 9 -21 4 -16 -4 -16Z',ivory,ink,1.3);
    gem(0,-18,3,red);
    at(0,-44+load*3,idle*.04-.16*drive,1,1,()=>{
      at(0,-21,-.42+flap*.14-.47*drive,.85,.85+.45*rage,()=>{
        p('M-5 3 Q-19 -1 -12 -18 Q-7 -13 -5 -18 Q0 -20 5 0Z',grad(-18,3,'#f66a36',red,'#991838'));
        l('M-3 -5 L-9 -13','#ff9e65',2);
      });
      warHelm(false);
    });
  },true);
}
function kingScorpion(){
  crabFeet(12,-17,1.38);
  body(()=>{
    if(rage)at(6,-29,.46,-1,1,()=>sting(-5,-2,1.19));sting(-2,-30,1.3);
    o(0,-28,23,21,dark(-49,-10),ink);
    both(18,-24,.39+idle*.13+.62*snap,sg=>{
      p('M-2 2 Q-5 -12 5 -17 L17 -11 Q6 -2 11 8Z',brass(-15,6));
      at(12,-14-6*lash,.26+flap*.16+sg*(.16+.26*step)+.49*snap,1,1,()=>{
        p('M-10 4 Q-24 -11 -11 -27 L-5 -18 -7 -12 Q2 -29 16 -27 L13 -21 17 -18 8 -15 13 -11 4 -3 4 5Z',brass(-25,6),ink,1.9);
        l('M-13 -18 L-14 -11 M-1 -13 L10 -23',ivory,1.9);
        p('M-14 -4 Q-5 3 7 -3 L6 4 -10 7Z',c);
        gem(-4,1,3.5,d);
      });
    });
    both(0,-40,0,()=>{
      p('M0 -9 L12 -9 24 -17 21 -5 27 3 18 8 14 21 8 19 7 8 0 2Z',brass(-12,16));
      l('M10 3 L21 -3 M14 10 L20 2 M8 0 L17 -6',rust,1.65);
      l('M15 -7 L21 -11',lightGold,2);
    });
    p('M-10 -49 L0 -63 10 -49 1 -31Z',brass(-60,-35));gem(0,-48,6,d);
    eyes(0,-32,8,1.27,true,'#ff5923');
    p('M-12 -24 Q-16 -15 -2 -10 L-4 -22Z M12 -24 Q16 -15 2 -10 L4 -22Z',bone(-23,-11));
    cord('M-10 -27 Q0 -24 10 -27');gem(0,-22,4,b);
  },true);
}
function foxQueen(){
  feet(9,0,1.1,ivory);
  body(()=>{
    for(let i=-3;i<=3;i++)at(0,-16,i*(.46-.17*load+.044*lash+.049*rage)+.14*sin(clock*3+i)+.27*drive,1,1+.18*rage+.08*sin(clock*4+i),()=>{
      p('M-3 -1 C-16 -25 1 -33 -6 -54 Q17 -40 10 -21 Q7 -12 -3 -1Z',grad(-50,0,ivory,a,c),ink,1.65);
      p('M-2 -45 L-5 -51 Q9 -42 10 -28 L6 -33 3 -30 3 -35 -4 -32Z',white,null);
      l('M-4 -23 L-1 -31',b,1.75);
    });
    p('M-14 -40 L14 -40 21 -9 12 -5 4 -9 -3 -5 -10 -10 -22 -5Z',hue(-40,-6));
    p('M-17 -36 L-12 -38 15 -14 8 -11Z M17 -36 L12 -38 -15 -14 -8 -11Z',ivory,ink,1.2);
    p('M-16 -20 Q0 -16 16 -20 L17 -14 Q0 -11 -17 -14Z',c);
    both(13,-23,flap*.23+snap*.83,()=>{
      p('M-5 1 Q1 -6 12 -9 L16 6 12 5 11 10 -1 9Z',bone(-8,9),ink,1.5);
    });
    at(0,-45+5*load,idle*.055-.29*drive,1,1,()=>{
      both(15,-8,.23+idle*.07+.42*snap,()=>{
        p('M-10 2 Q-5 -17 9 -28 Q16 -9 9 2 L5 -2 4 4Z',bone(-24,0));
        p('M-3 -4 L7 -20 Q11 -7 6 -2L3 -6 2 -1Z',b,null);
      });
      p('M-21 -3 Q-11 -23 10 -16 Q18 -13 22 -3 L27 -4 21 2 27 6 17 10 20 13 9 14 0 20 -10 14 -19 14 -14 10 -25 9 -21 3 -27 -2Z',grad(-16,20,white,ivory,b),ink,1.85);
      both(0,0,0,()=>{
        p('M1 -5 L10 -12 7 -5 13 -7 8 -2Z M9 6 L21 2 14 7 18 7 12 10Z',c,null);
      });
      if(haunt)eyes(1,1,9,1.2,true,'#a5ffff');
      else both(10,2,0,()=>p('M-6 1 Q4 0 8 -5 Q5 4 -6 2Z',ink,null));
      o(1,8,3.3,1.9,ink);grin(1,10,.8);
      p('M-9 -14 Q1 -19 3 -25 L5 -19 12 -21 7 -11Z',bone(-22,-12));
      gem(1,-11,4.1,b,c);
      flower(-18,-11,6.1);flower(-22,-5,3.7,ivory);
      seal(20,-8,-.16,.79,true);
      cord('M-13 15 Q-3 26 14 15');bell(1,21,5);
    });
  },true);
}
function forge(){
  feet(13,0,1.48,slate);
  body(()=>{
    at(33+3*lash,-30-4*lash-8*load,.29+lash*1.43-load*.42-.26*trail-.35*stagger+.14*step,1+.12*rage,1+.13*rage,()=>{
      p('M-2 15 L-2 -24 2 -24 2 15Z',rust);
      p('M-15 -19 L-14 -33 -10 -37 13 -35 16 -29 16 -20 12 -16 -10 -16Z',dark(-37,-16));
      l('M-11 -33 L12 -31 M-10 -19 L13 -19',gold,1.5);
      l('M-9 -34 L-7 -20 M9 -34 L10 -20',b,2);gem(1,-26,5,d);
    });
    both(21,-35,-.28+.49*snap+.21*step,()=>{
      p('M-9 -3 Q0 -16 14 -14 L20 -2 14 10 -4 8Z',dark(-14,9));
      p('M-3 7 L11 4 17 11 14 20 -2 20 -8 12Z',dark(4,20));
      l('M14 -9 L8 -4 12 0 -1 5 M-3 14 L2 16 3 19',b,2.2);
      l('M-3 -7 L9 -12 13 -8',gold,1.7);
      p('M1 21 L0 13 8 10 17 13 21 23 17 29 3 28Z',dark(10,29));
      l('M5 25 L5 20 M10 26 L10 19 M15 25 L15 21',black,1.9);
    });
    p('M-20 -37 L-14 -49 10 -49 21 -37 17 -10 6 -7 -10 -8 -18 -17Z',dark(-43,-8));
    o(0,-24,12,12,brass(-35,-12),ink,1.8);o(0,-24,9,9,b,ink,1.6);
    plume(0,-16,0,.74+.38*load+.26*rage,true);glow(0,-24,14+load*10+rage*5,'#ffa31c');
    both(0,0,0,()=>l('M6 -10 L9 -14 16 -14 M12 -27 L20 -30',b,1.45));
    at(0,-51+4*lash,idle*.06+.15*drive,1,1,()=>{
      both(8,-4,idle*.16,()=>plume(0,0,.15,.77,true));
      plume(0,-1,-.17-.34*drive,1.12+.47*rage,true);
      p('M-21 -10 L-11 -17 0 -15 10 -18 22 -9 16 6 7 13 -8 13 -17 4Z',dark(-16,13),ink,1.9);
      p('M-20 -10 L-7 -14 2 -5 11 -14 20 -9 15 -5 0 1 -18 -5Z',hue(-14,-1));
      eyes(0,1,9,1.1,true,lightGold);
      p('M-9 6 L-4 7 0 5 6 8 9 5 6 11 -7 10Z',a,null);
      gem(0,-9,4,hue(-12,-6));
    });
  },true);
}
function ascetic(){
  feet(9,0,1.1,rust);
  body(()=>{
    both(14,-31,-.49+.44*flap+.98*snap,()=>{
      wing(0,0,-.26,1.58+.41*rage,ivory,slate);
      wing(0,0,.26+.22*drive,1.46+.35*rage,ivory,c);
      wing(-2,2,.58+.31*drive,1.28+.25*rage,ivory,slate);
    });
    staff(.22+snap*.91+.1*step,28+6*lash,-34-6*load,true);
    p('M-12 -45 L16 -43 19 -26 28 -11 14 -14 7 -7 1 -11 -12 -4 -21 -11 -29 -6 -23 -21Z',hue(-40,-5));
    l('M-17 -28 L-24 -12 -20 -15 -13 -10 -8 -11 M7 -11 L12 -16 20 -15',lightGold,1.6);
    p('M-15 -38 L-5 -41 17 -28 10 -22Z M16 -39 L8 -41 -12 -22 -6 -21Z',bone(-38,-21));
    p('M-15 -25 Q0 -23 16 -26 L18 -20 Q0 -15 -16 -18Z',dark(-25,-17));
    both(19,-25,.27+flap*.26,sg=>{
      at(0,0,sg>0?-1.45-.55*snap:.28+.74*snap,1,1,()=>{
        p('M-5 -9 Q4 -10 10 -2 L15 12 -4 10Z',hue(-9,12),ink,1.6);
        p('M-4 8 L14 10 14 14 -6 12Z',ivory,ink,1.4);
      });
    });
    gem(0,-21,4,gold);tassel(-9,-19,.35,.8);
    at(1+3*drive,-51,.075*idle+.22*snap,1,1,()=>{
      p('M-17 -8 Q-8 -18 10 -12 L17 -8 19 6 11 10 12 18 7 16 3 27 -1 23 -7 28 -5 15 -12 18 -13 11 -22 12 -18 5 -26 4Z',grad(-11,23,white,ivory,b),ink,1.9);
      p('M-14 6 L-10 11 -3 10 1 20 5 10 11 13 8 7Z',white,null);
      p('M-6 -7 Q-15 -12 -21 -21 Q-7 -20 -2 -27 Q9 -21 9 -10Z',grad(-25,-9,'#ff9572',red,'#961234'));
      both(0,0,.07,()=>{
        p('M0 -2 Q-6 -8 0 -13 L15 -12 13 -4 17 -6 10 4 2 7Z',slate,ink,1.3);
      });
      eyes(0,-1,8,1.06,true,d);
      both(0,0,idle*.05,()=>p('M1 -2 Q5 -12 21 -11 L28 -15 23 -8 14 -5 16 -3 7 -4Z',bone(-12,-2),ink,1.45));
      p('M-4 4 L3 -1 22 9 7 9 2 13Z',brass(1,12));l('M3 8 L15 8',rust,1.2);
      gem(1,-11,4,b);l('M-13 8 L-19 13 M-3 13 L-2 19',c,1.2);
    });
  },true);
}
function judge(){
  body(()=>{
    at(0,-38,idle*.16+.31*drive,1+.16*load,1-.16*load,()=>{
      plume(0,-11,.1-.36*drive,1.51+.43*rage);
      both(15,-13,.43+flap*.18,()=>plume(0,0,-.05,1.05));
      both(22,1,.24+flap*.31+.74*snap,sg=>{
        l('M0 -6 Q8 21 18 4',ink,3.1);
        l('M0 -6 Q8 21 18 4',rust,1.25);
        for(let i=1;i<5;i++)o(i*3,3+sin(i*.5)*5,2.6,2.6,gold,ink,1.2);
        at(18,2,-.42-snap*.94,.65+.23*rage,.65+.23*rage,()=>{
          o(0,0,10,8,dark(-9,8),ink);
          plume(0,4,-sg*.21,1.27);gem(0,-3,5,ivory);
        });
      });
      tassel(0,23,idle*.25,1.34,red);
      both(13,20,.38+flap*.23,()=>tassel(0,0,-.16,.84,c));
      at(0,0,0,1.13,1.05,lanternShell);
      p('M-26 -5 Q0 -14 26 -5 L18 8 10 11 0 16 -13 9 -20 8Z',dark(-12,13),ink,1.6);
      eyes(0,0,9,1.36,true,d);
      p('M-8 8 L-2 5 1 8 4 6 10 8 4 11 0 9 -4 11Z',d,null);
      p('M-23 -25 L-12 -32 0 -26 12 -32 23 -25 18 -14 -18 -14Z',dark(-31,-14));
      both(14,-19,.1+flap*.12+.42*drive,()=>{
        p('M0 -4 Q10 -4 22 -10 L26 -6 24 0 1 4Z',dark(-8,3));
        l('M3 -1 L21 -5',gold);
      });
      cord('M-25 -16 Q0 -11 26 -16');
      p('M-6 -26 L7 -26 6 -9 0 -4 -6 -8Z',brass(-26,-4),ink,1.4);
      l('M-3 -20 L2 -20 -2 -17 3 -17 2 -14 -3 -14 M0 -22 L0 -10',red,1.55);
    });
  },true,4.5);
}
function demon(){
  feet(13,0,1.3,slate);
  body(()=>{
    at(-14,-35,idle*.15-.34*snap-.25*step,1+rage*.31+lash*.16,1,()=>{
      p('M11 -19 Q-20 -13 -20 -1 L-34 4 -25 8 Q-34 13 -39 25 L-19 21 -20 30 Q-11 26 4 30 L23 23 33 27 31 17 45 25 31 -16Z',hue(-21,29),ink,2);
      l('M-21 4 L-13 7 -26 19 -14 16 -12 24 1 21 M28 10 L35 18',gold,1.55);
    });
    at(30+5*lash,-25-11*load-6*lash,.76+.94*lash-.86*load-.24*trail+.14*step-.27*stagger-.15*lash,1+.25*rage,1+.17*rage,()=>{
      p('M-2 -15 L2 -15 2 18 -2 18Z',rust);
      p('M-6 -5 L-5 -38 Q-3 -49 5 -57 L4 -47 10 -52 6 -32 6 -7Z',grad(-53,-7,white,'#99bbd2','#4f4f77'),ink,1.8);
      p('M-4 -8 L-3 -39 4 -50 0 -37 2 -10Z',c,null);
      l('M2 -9 L3 -34 7 -47',white,1.5);
      p('M-13 -6 L-10 -11 -4 -9 0 -14 6 -9 11 -12 13 -7 0 -2Z',brass(-13,-3));
      gem(0,-8,3,b);tassel(0,15,.55,.6);
    });
    armor();
    both(19,-32,0,sg=>{
      at(0,0,sg>0?-.68-snap*.66:.15+flap*.18+snap*.86,1,1,()=>{
        o(2,14,8,9,dark(5,23),ink);
        p('M-7 5 L9 3 11 15 -5 15Z',hue(4,16));
        l('M-4 8 L8 7 M-3 12 L8 11',gold,1.6);
        p('M-7 -4 L12 -13 9 -7 16 -6 18 1 8 7 -10 4Z',dark(-9,6));
        l('M-6 0 L7 -3 14 -1 8 3 -5 2',gold,1.42);
        gem(4,0,3,b);
      });
    });
    at(1,-46+4*load,idle*.055+.23*drive,1,1,()=>{
      p('M-20 -7 L-31 -17 -27 -5 -34 -7 -24 3 -29 8 -21 8 -23 16 -12 11 -6 18 7 16 17 10 24 13 20 4 27 -2 21 -8 22 -14Z',hue(-19,16));
      both(0,0,.08,()=>{
        p('M14 -5 L23 -8 28 14 18 18 10 3Z',dark(-8,16));
        l('M15 0 L22 -3 M17 5 L24 2 M18 10 L25 8 M20 15 L26 12',gold,1.5);
      });
      at(0,1,0,1.13,1.12,maskFace);
      at(0,-7,0,1,1,warHelm);
      both(11,-17,.23+.12*drive+.12*rage,()=>{
        p('M-4 2 Q3 -5 8 -25 Q11 -12 4 4Z',brass(-24,4),ink,1.65);
        l('M-1 2 L5 -13',ivory,1.45);
      });
      cord('M-17 14 Q0 26 15 13');gem(1,20,3.75,gold);
    });
  },true);
}
const fiends=[peach,cat,straw,frog,mushroom,crab,scorpion,rabbit,fireball,crane,lantern,masked];
const leaders=[deer,panda,raven,toad,spider,generalCrab,kingScorpion,foxQueen,forge,ascetic,judge,demon];
const sizes=[1.6,1.72,1.75,1.82,1.8,1.72,1.68,1.78,1.75,1.75,1.44,1.64];
// 狂怒时各地首领散落不同的物件。全部是随身饰物，不参与弹道或碰撞。
const tokens=[
 'M0 8Q-12 -1 -6 -7L-2 -5L1 -9Q9 -4 0 8Z',
 'M-9 5Q-7 -6 9 -5Q6 3 -9 5Z',
 'M-2 10L-5 -2L-3 1L-5 -8Q8 -9 4 -1L1 4L1 -1Z',
 'M0 7Q-9 4 -10 -3L-4 0L0 -10L4 0L10 -3Q8 4 0 7Z',
 'M-10 0Q0 -16 10 0L2 1L4 8H-3L-2 1Z',
 'M-9 7L-7 -6L-1 0L3 -9L9 -6L3 4Z',
 'M-9 4L-5 -7L2 -9L9 -3L4 6L-1 2L3 0L2 -4L-3 -3Z',
 'M0 -10L3 -3L10 0L3 3L0 10L-3 3L-10 0L-3 -3Z',
 'M-6 7L-10 -5L-5 -2L0 -10L3 -2L7 -6L6 6Z',
 'M-8 2Q-13 -6 -3 -4Q4 -13 6 -3Q16 4 1 4L-3 9Z',
 'M-5 -8L4 -9L5 4L2 8L0 5L-4 10Z',
 'M-5 -8Q14 -2 0 9L3 0L-2 4L0 -1L-7 2Z'
];
const hues=['#ff91a8','#bdff80','#ffe284','#ffa2cb','#d488ff','#7efafa','#ffd16a','#a7edff','#ff7131','#dafffb','#8fffe2','#ff504a'];
function bossTell(m){
  const col=hues[species], q=charge, phase=q||release;
  if(rage||phase){
    const turn=clock*.86+q*2.5+release;
    // 符片停在左右，不让疾飞的亮点混进真正的飞火。
    for(let i=0;i<(rage?8:4);i++){
      const side=i%2?1:-1,u=(turn*.5+(i>>1)*.25)%1,k=Math.sin(PI*u);
      const x=side*(44+sin(u*6.28+i)*8+release*12),y=-2-84*u;
      const size=(.42+.36*k)*(rage?1:phase);
      at(x,y,turn+i,size,size,()=>{
        g.globalAlpha*=.86*k;p(tokens[species],col,ink,1.35);l('M0 4L0 -3',white,1.2);
      });
    }
    if(rage){
      const swell=1+.05*sin(clock*7);
      at(0,-39,0,swell,swell,()=>{
        const arc='M-45 21Q-63 -10 -36 -37Q-9 -60 23 -46 M44 -24Q62 14 29 40 M-22 43L-32 36';
        l(arc,'#b9253799',5);l(arc,col,1.4);
        both(40,-28,.23,()=>p('M-3 2L-10 -17L1 -10L6 -20L5 5Z',grad(-17,5,col,'#a92534'),ink,1.35))
      });
    }
  }
  if(!phase)return;
  // 五种招式复用战斗层的赤金预警色，真实范围仍由场景层绘制。
  const power=.38+phase*.62;
  g.save();g.globalAlpha*=Math.min(1,phase*3);
  if(mode===0){
    both(28,-59,0,()=>{
      at(0,-2,0,power,power,()=>{
        p('M-8 0L3 -24L0 -10L11 -16L-6 14L-2 -2Z',gold,'#a8312d',3);
        l('M2 -18L-4 -5L5 -9L-4 9',ivory,1.8);
      })
    })
  }else if(mode===1){
    const aim=Number.isFinite(m.target)&&Number.isFinite(m.ty)&&Number.isFinite(m.x)&&Number.isFinite(m.y)?
      Math.atan2(m.ty-40-(m.y-75),Math.max(42,Math.abs(m.target-m.x))):0;
    const n=rage?3:2;
    at(0,-75/sizes[species],aim,1,1,()=>{
      for(let i=-n;i<=n;i++)at(0,0,i*.235,1,1,()=>{
        const x=43+11*phase;
        at(x,0,0,power,power,()=>{
          p('M-10 -3L1 -2L6 0L1 3L-10 3L-6 0Z','#ff7131','#7d1d34',1.45);
          l('M-5 0L2 0',ivory,1.5)
        })
      })
    })
  }else if(mode===2){
    for(let i=0;i<3;i++)at(-39-i*10-5*phase,-30,.02,power,power,()=>{
      l('M-10 -12L0 0L-10 12','#891e35',7);l('M-10 -12L0 0L-10 12',i===0?ivory:'#ff972e',3.8)
    })
  }else if(mode===3){
    both(57,-18,.1+idle*.14,()=>at(0,0,0,power,power,()=>{
      p('M-12 11L-9 -4L-12 -16L-4 -10L4 -10L12 -16L9 0L13 10L2 6L0 12L-2 5Z',hollow,gold,1.4);
      both(4,-3,-.29,()=>o(0,0,2,3,lightGold));seal(0,1,0,.7)
    }))
  }else if(mode===4){
    both(32,-5,0,()=>at(0,0,0,power,power,()=>{
      p('M-14 1L-6 -13L-3 -5L2 -18L7 -4L23 -11L17 -4L36 -1Z','#ef5832',gold,1.7);
      l('M-4 -2L2 -8L3 -3L13 -6',ivory,1.5);
    }))
  }
  g.restore();
}
function bruise(){
  const side=species%2?1:-1;
  at(16,-height[species]-(leader?7:0),side*stagger*.46,1,1,()=>{
    g.globalAlpha*=.63*stagger;
    p('M-10 -5L-17 -18L-3 -8L1 -23L5 -9L18 -16L9 -4L24 1L8 5L13 16L1 9L-5 16L-4 6L-15 3Z',white,null);
    for(let i=0;i<3;i++)at(9+5*i,-9+(i-1)*11,(i-1)*.62,1,1,()=>l('M0 0L10 0',gold,2.1))
  });
}
const height=[33,34,32,28,31,24,24,31,32,32,33,34];
// 躯干和挂饰都要留出名牌下方的血条位置。
const clearance=[.945,.966,.992,.94,.947,.994,.989,.91,.99,.93,.95,.92];
// 频率、步高、重心侧摆、蓄力下蹲量、发力俯仰、横向送身、受击仰角。
const motion=[
 [10,4.2,.12,.19,.21,5,.22],[14,2.8,.063,.115,.19,4,.19],[9,3.4,.115,.09,.15,3,.16],
 [7,7.5,.06,.22,.23,6,.21],[11,3,.093,.16,.16,4,.14],[17,1.5,.042,.08,.09,5,.17],
 [15,1.7,.065,.12,.15,6,.19],[8,6.7,.055,.19,.14,4,.18],[6,1.5,.11,.13,.18,4,.21],
 [11,3.5,.066,.08,.21,4,.15],[6,.55,.091,.11,.16,4,.15],[5,1,.13,.14,.22,4,.19]
];
const bigMotion=[
 [10,4,.07,.10,.18,4,.115],[8,2.7,.104,.14,.16,3,.14],[10,5,.06,.12,.13,6,.19],
 [6,6,.09,.23,.14,5,.2],[16,2,.065,.12,.13,5,.12],[15,1.8,.053,.08,.19,4,.1],
 [13,2,.066,.12,.17,5,.13],[8,2.4,.07,.11,.09,6,.16],[7,2,.08,.15,.15,4,.115],
 [7,4,.065,.09,.12,5,.15],[5,1.8,.13,.12,.12,4,.21],[10,2,.067,.09,.18,5,.14]
];
function pose(m,attack){
  const j=species, profile=(leader?bigMotion:motion)[j];
  const stamp=leader?1:.9+((zone*7+j*3)%11)*.024;
  const impact=(!leader&&m.mode===0)?.86:.66;
  const delta=attack-impact;
  const prep=attack/impact;
  charge=attack>0&&delta<0?prep:0;
  release=Math.max(0,1-Math.abs(delta-.005)/.21)*(delta>=0);
  load=Math.max(0,Math.min(1,prep*1.55,-delta/.082));
  // .66 正好是判定时刻。0.08 秒爆发，随后腕、尾和衣袖短促反向回弹。
  lash=Math.max(0,Math.min(1,1+delta/.069,1-(delta-.022)/.252));
  lash=lash*lash*(3-2*lash);
  trail=delta>.12?sin(Math.min(1,(delta-.12)/.22)*PI):0;
  wind=lash-load;
  rage=m.rage?1:0;
  const hurt=m.hurt?Math.min(1,Math.max(0,(m.hurtTm??.073)/.105)):0;
  stagger=hurt?Math.sin(hurt*2.48):0;
  walk=m.run&&!attack?1:0;
  beat=clock*profile[0]*stamp;
  idle=sin(clock*3.8);
  flap=sin(clock*(walk?12:6)+j*.12);
  step=walk*sin(beat);
  gaitWave=walk*cos(beat);
  stride=m.air?.78:step;
  lift=Math.abs(step);fall=Math.max(0,gaitWave*step*2);
  hop=m.air?2:profile[1]*lift;
  snap=Math.max(-1.14,wind-.27*trail-.73*stagger);
  drive=.82*snap+.26*step+.13*flap+.1*rage;
  breathe=.026*idle+.014*rage*sin(clock*9);
  let pitch=profile[4]*wind;
  let squat=profile[3]*load;
  let push=profile[5]*wind;
  if(leader){
    switch(mode){
      case 0: pitch=-.125*load+.105*lash;squat=.085*lash-.035*load;push*=.2;break;
      case 1: pitch=.075*load-.132*lash;push=-4*lash;break;
      case 2: pitch=-.133*load+.239*lash;push=6*wind;break;
      case 3: pitch=.108*load-.071*lash;squat=.144*load;push=0;break;
      case 4: pitch=-.085*load+.156*lash;squat=.22*lash-.024*load;push=1.6*wind;break;
    }
  }else if(mode===1){pitch=.064*load-.133*lash;push=2*load-6*lash}
  else if(mode===2){pitch=.227*lash-.105*load;push=6*wind}
  roll=Math.max(-.24,pitch+step*profile[2]-stagger*profile[6]-.049*trail);
  lean=push-2.5*stagger+.78*step+sin(clock*31)*load*load*.49;
  brace=squat+.077*stagger+.032*trail+.041*fall+.011*rage;
  rest=idle*.83-hop+(leader&&mode===4?-2.2*load:0);
}
// 金边肩饰与悬赏令分别挂在怪物身后，双生领主用两种令牌。
function livery(m){
  const shade=m.bounty?'#fc5846':m.sealBit===2?'#76e5fd':m.guard?'#ff8538':d;
  const y=-height[species]-4+rest*.4;
  at(0,y,.035*idle,1,1,()=>{
    const ribbon='M-27 -14Q-8 -40 22 -20 M-30 -7Q-34 9 -19 22 M27 -10Q37 9 22 20';
    l(ribbon,'#5a2538',3.7);l(ribbon,'#ffe184',1.35);
    both(26,-16,-.12+.08*flap,()=>{
      if(zone===0||zone===10){
        p('M-3 4L12 -13 9 1 15 -2 8 11 2 12Z',grad(-11,7,lightGold,shade,red),ink,1.75);
        seal(7,4,-.18,.92,zone===10);
      }else if(zone===1||zone===2||zone===3){
        plumeLeaf(-3,3,.2,.91,shade);plumeLeaf(3,6,.86,.78,gold);
      }else if(zone===4||zone===7){
        gem(4,-3,8.4,shade);gem(10,5,4.8,white,c);
      }else if(zone===6||zone===8||zone===11){
        p('M-3 -1L6 -15 7 -4 14 -9 8 8 3 10Z',brass(-13,10));
        l('M0 2L5 -5 4 3 10 -3',red,1.7);
      }else{
        wing(-6,2,-.02+.12*flap,.82,shade,gold);
      }
      gem(1,3,4.4,shade);
    });
    if(m.bounty){
      at(-34,-10,-.32+.055*flap,1,1,()=>{
        p('M-6 -5L0 -10 6 -5 6 12 0 16 -6 12Z',grad(-10,11,'#ff8345',red,'#95243b'),ink,1.5);
        l('M0 -7 L0 -3 M-4 4L0 -1 4 4 0 10Z',lightGold,1.8);
        tassel(0,14,.11,.62,gold)
      })
    }
  })
}
// 非首领攻击的姿势按实际伤害生效时间对齐。守灯和护送另走破坏物件的计时。
function threat(m){
  const y=-height[species],col=mode===1?'#ffad50':mode===2?'#ff523d':'#ffa348';
  if(charge>.02){
    const n=charge,r=.48+.52*n;
    if(mode===1){
      const a=Number.isFinite(m.target)?Math.atan2(m.ty-40-(m.y-36),Math.max(42,Math.abs(m.target-m.x))):0;
      at(0,y,a,1,1,()=>{
        const cast=m.elite?1:0;
        for(let i=-cast;i<=cast;i++){
          at(0,0,i*.235,1,1,()=>{
            const x=35+3*n,mul=i?.61:1;
            glow(x,0,r*17*mul,col);o(x,0,7*r*mul,7*r*mul,'#ff6f3a','#fff1ab',1.25);
            o(x,0,4*r*mul,4*r*mul,white);
          })
        }
      })
    }else if(mode===2){
      at(-32+3*n,y,.05*flap,r,r,()=>{
        p('M-32 -12Q-9 -17 2 -8L7 -1 -3 10Q-11 15 -31 10L-9 6 -14 3 -39 -1 -22 -4 -6 -5Z',col,ink,1.2);
        p('M-17 -10L-1 -5 3 0 -3 6 -17 10 -7 3 -29 -1 -6 -3Z',lightGold,null)
      })
    }else{
      at(34-4*n,y-9*n,-.51*n,r,r,()=>{
        p('M-5 12Q-11 -2 -6 -14L-4 -3Q-3 -11 3 -18L2 -3Q7 -12 12 -12Q8 1 3 9Z',grad(-13,9,lightGold,col,'#b83438'),ink,1.5);
        l('M-6 -1L-4 6M0 -4L0 5M6 -3L3 5',white,1.15);
      })
    }
  }
  if(release>.04&&mode!==1){
    const old=g.globalAlpha;g.globalAlpha*=release;
    if(mode===2){
      at(-22,y,0,1,1,()=>p('M0 -12L-47 -9 -8 -5 -64 -1 -14 3 -52 11 0 12Z','#ffd36d',null));
    }else{
      at(12,y,-.34+(.9-lash)*.43,1,1,()=>{
        p('M10 -22 Q48 -22 44 17Q39 -9 10 -22Z M18 -28 Q53 -23 51 8Q43 -13 18 -28Z M0 -13 Q36 -13 33 17Q24 -4 0 -13Z',grad(-24,22,'#ff592e','#ffe791',white),null)
      })
    }
    g.globalAlpha=old;
  }
}
window.drawMob=function(ctx,x,y,m,time=0,scale=1){
  const j=(m.kind|0)%12,z=(m.zone|0)%12,boss=!!m.boss,dir=m.dir<0?-1:1;
  const attack=Math.max(0,Math.min(1,m.attack||0));
  g=ctx;
  [a,b,c,d]=(!boss&&regional[z]?.[j])||schemes[z]||schemes[0];
  zone=z;
  species=j;leader=boss;
  mode=boss?(m.mode??1):m.mode===1||m.mode===2?m.mode:5;
  ember=z===8||z===4||z===7||z===10?'#ffd46b':z===11?'#ff8260':soul;
  clock=time*(m.rage?1.22:1)+j*1.37+(m.phase||0);
  pose(m,attack);
  hot=attack>.16&&attack<.86;
  hit=m.hurt;angry=hot||m.rage;
  haunt=!!(hot||m.rage||hit||m.elite||(m.hp>0&&m.hp<m.max*.37));
  if(haunt&&boss){
    a=b;b=c;c='#2b2543';d=ember;
  }else if(haunt&&!m.elite){
    a=b;b=c;c='#34203d';
  }
  blink=!hot&&cos(clock*1.94)>.997;
  if(boss)scale*=sizes[j]||1.68;
  const headroom=j===7&&zone===9?.865:j===0&&!zone?.907:j===9&&zone===2?.89:j===3&&zone===5?.891:1;
  const sy=boss?1:Math.min(m.elite?.924:1,headroom,clearance[j]||1);
  g.save();g.translate(x,y);g.scale(dir*scale,scale*sy);g.lineJoin='round';g.lineCap='round';
  if(!boss&&m.elite)livery(m);
  if(hot||m.rage)glow(0,boss?-38:-30,boss?55:36,m.rage?'#ff3300':ember);
  if(haunt&&j!==1&&j!==9&&j!==10&&!boss){
    wisp(-24,-33,.72,ember,-1);
  }
  if(boss){
    bossTell(m);
    wisp(-36,-50,haunt?1.22:.8,ember,-1);
    if(haunt)wisp(32,-47,1.13,ember);
  }
  const draw=(boss?leaders:fiends)[j]||peach;draw();
  if(!boss&&attack>0)threat(m);
  if(hit){
    bruise();
    g.globalAlpha*=.68;
    glow(0,boss?-28:-18,boss?39:25,'#ffffff');
  }
  g.restore();
};
window.drawMob.gait=j=>motion[j%12][0];
})();
