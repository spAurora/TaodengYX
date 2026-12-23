// 十二境衣饰。图标原点在中心，设计框 60 × 60。路径轮廓、绦结和宝石独立组合。
;(()=>{
'use strict';
const dark='#19152b',shadow='#342036',white='#fffde6',gold='#ffda60',ivory='#fff2c3',red='#dc2242';
const swatches=[
 // 高光、主材、背光、里衬、配石、天然边饰
 ['#ffe6bb','#dd9573','#a1543d','#612d2b','#51d4bb','#ffddae'],
 ['#cfff80','#56bb63','#277859','#0a383d','#ffb731','#f0dd8c'],
 ['#fff39a','#ffb42d','#c1612c','#652925','#56efab','#ffe7a2'],
 ['#ffe9e2','#ff8ab4','#b34694','#531d65','#44eec5','#fffffb'],
 ['#e6b5ff','#a271fc','#5938af','#251341','#a3ff72','#ffcf74'],
 ['#a7fffe','#29cce6','#1869b0','#102c60','#ff6c7a','#ffe9a2'],
 ['#ffcf81','#d78239','#96401e','#3f2640','#57ffeb','#ffe889'],
 ['#ffffff','#a6e4ff','#468dda','#192c72','#91ffff','#faffff'],
 ['#ffcf4d','#ff6930','#bd213b','#510f34','#faff71','#ffdf68'],
 ['#fffff4','#addbff','#547bd7','#241d72','#ff5986','#ffd86b'],
 ['#cea3ff','#8856c9','#392461','#110d2d','#68ffd5','#aeffed'],
 ['#ffffa6','#ffbd30','#cf571a','#520e36','#70ffff','#fff9ac']
];
const jewels=['#dafffa','#72ff87','#66dfff','#f59bff','#ff5d63'];
const memo=new Map();
let g,z,j,q,make,top,base,shade,low,stone,edge,silk,band,metal,enamel,cuirass,luxe,quest;
function at(x=0,y=0,r=0,s=1,v=s){g.save();g.translate(x,y);if(r)g.rotate(r);if(s!==1||v!==1)g.scale(s,v)}
function done(){g.restore()}
function duo(fn){for(const n of [-1,1]){at(0,0,0,n,1);fn(n);done()}}
function grad(x,y,X,Y,...s){
 const p=g.createLinearGradient(x,y,X,Y);
 s.forEach((col,i)=>p.addColorStop(i/(s.length-1),col));return p
}
function p(key,f,c,w=1.6){
 let path=memo.get(key);if(!path){path=new Path2D(key);memo.set(key,path)}
 if(f){g.fillStyle=f;g.fill(path)}
 if(c){g.strokeStyle=c;g.lineWidth=w;g.stroke(path)}
}
const l=(key,c=white,w=1.7)=>p(key,null,c,w);
function b(key,f=silk,trim,w=1.4){
 l(key,dark,trim?w+3.4:4.1);p(key,f,trim,w)
}
function dot(x,y,r,v,f,c,w=1.4){
 g.beginPath();g.ellipse(x,y,r,v,0,0,6.284);
 if(f){g.fillStyle=f;g.fill()}if(c){g.lineWidth=w;g.strokeStyle=c;g.stroke()}
}
function flare(x,y,r,col=white){
 at(x,y,0,r/5);p('M0 -6Q1 -1 5 0Q1 1 0 6Q-1 1 -5 0Q-1 -1 0 -6',col);done()
}
function stoneAt(x,y,r,col=stone){
 at(x,y,0,r/5);
 p('M-5 -1L0 -6L5 -1L0 6Z',grad(-3,-4,4,3,white,col,low),dark,2.8);
 l('M-5 -1L0 -6L5 -1L0 6Z',edge,1.1);
 p('M-4 -1L0 -4L4 -1L0 1Z',col);p('M-3 -1L0 -4L1 -2L-2 0Z',white);done()
}
function bead(x,y,r,col=stone){
 dot(x,y,r,r,col,dark,1.55);dot(x-r*.25,y-r*.32,r*.38,r*.34,white)
}
function wing(x,y,r,k,v=1){
 at(x,y,r,k,k*v);
 b('M0 3Q4 -9 17 -21Q19 -16 12 -7L17 -10Q17 -5 10 0L15 -1Q8 6 0 6Z',grad(0,5,15,-17,low,base,top),edge,1.4);
 p('M1 1L15 -17Q11 -7 1 1M2 3L14 -7L8 0Z',white);
 l('M3 4L13 0',edge);done()
}
function dragon(x,y,r,k){
 at(x,y,r,k);
 b('M-2 6L2 -3L-2 -11L4 -9L9 -17L10 -8L17 -4L19 2L16 3L6 1L11 6L17 5L12 10L6 8L4 14Z',metal,ivory);
 p('M2 -3L14 -4L15 0L7 0Z',dark);
 p('M7 -3L13 -3L12 -1L8 -1Z',red);
 l('M8 6L3 3L4 7',shade,1.4);done()
}
function lotus(x,y,k){
 at(x,y,0,k);
 for(let n of [-2,2,-1,1,0]){
  at(0,0,n*.48,1,1-.115*Math.abs(n));
  p('M0 0Q-10 -7 0 -17Q10 -7 0 0Z',n%2?shade:base,edge,1.5);
  p('M0 -1L-2 -7L0 -14L2 -7Z',top);done()
 }
 stoneAt(0,-2,3.8);done()
}
function flame(x,y,k,r=0){
 at(x,y,r,k);
 b('M0 6Q-12 2 -7 -12L-4 -7Q1 -13 -3 -22Q8 -15 5 -8L9 -12Q11 1 0 6',grad(0,6,0,-19,low,red,'#ff8432'),gold);
 p('M0 5Q-5 1 -1 -9L1 -4L5 -8Q7 0 0 5Z',gold);
 p('M0 4L2 -3L4 0Z',white);done()
}
function fur(x,y,r,k){
 at(x,y,r,k);
 b('M-12 -4L-8 -3L-5 -7L1 -4L6 -7L11 -4L13 3L10 2L7 6L3 3L-2 7L-5 4L-12 5L-10 1Z',grad(0,-5,0,5,white,top,base));
 l('M-9 0L-6 -2L-2 2L0 0M5 -2L8 0',white);done()
}
function crest(x,y,k=1){
 at(x,y,0,k);
 if(j===0)bead(0,0,3.3,luxe?stone:edge);
 if(j===1)b('M-6 -3H6V3H-6Z',enamel,edge,1.1);
 if(j===2){p('M-7 -4L0 -1L7 -4L4 3L0 1L-4 3Z',band,dark,1.7);bead(0,0,2.4)}
 if(j===3)stoneAt(0,0,4.3);
 if(j===4){
  p('M-10 -5L0 -1L10 -5L7 1L3 3H-3L-7 1Z',metal,dark,1.7);
  stoneAt(0,0,4.35)
 }
 done()
}
// 同阶的最后两级加一层不同形状的底饰，缩到行囊大小仍保留轮廓差异。
function knot(x,y,k=1){
 if(j<2)return;
 at(x,y,0,k);
 if(j===2){
  p('M-2 0L-6 6L-2 5L0 8L2 5L6 6L2 0Z',edge,dark,1.15)
 }else if(j===3){
  p('M-5 0Q-12 2 -11 9L-7 6L-5 11Q-1 5 -1 1Z',z===8?gold:red,dark,1.4)
 }else{
  duo(()=>p('M0 -1L9 -6L7 2L10 8L5 6L3 10L0 2Z',z===8?stone:band,dark,1.25))
 }
 done()
}
function robe(){
 const sleeve=[
  'M8 -16L17 -14L25 2L16 6L10 -1L9 6Z',
  'M8 -17L17 -16L23 -8L22 6L14 7L8 1Z',
  'M8 -18L20 -13L24 6L17 12L12 3L7 0Z',
  'M7 -18Q21 -14 21 -6L26 11L15 19L10 2L4 -1Z',
  'M8 -16L22 -17L20 -11L25 6L19 3L16 15L10 -2Z',
  'M7 -17L19 -13L24 -4L22 9L14 6L8 -3Z',
  'M6 -19L22 -12L20 -5L25 2L22 12L13 6L10 -1Z',
  'M6 -19L19 -15L23 -3L21 10L14 11L9 -2Z',
  'M8 -16L22 -16L21 -7L26 3L23 12L14 7L9 2Z',
  'M7 -20L20 -14L21 0L26 18L19 15L16 24L10 -4Z',
  'M8 -20L23 -12L21 1L26 12L20 9L17 18L8 -1Z',
  'M6 -21L19 -14L23 0L26 14L18 10L17 21L8 -3Z'
 ][z];
 const hem=[
  'M-10 -16H10L9 1L14 17L0 19L-14 17L-9 1Z',
  'M-11 -18H11L9 3L16 17L9 22L0 18L-8 22L-15 16L-9 4Z',
  'M-12 -16H12L10 2L16 16L7 22L0 21L-11 20L-15 14L-10 0Z',
  'M-10 -16H10L8 1Q14 8 19 19Q0 28 -19 19Q-14 8 -8 1Z',
  'M-11 -19H11L7 0L17 22L8 19L0 26L-8 19L-17 22L-7 0Z',
  'M-13 -17H13L9 2L16 15L12 21L6 20L0 25L-6 20L-12 21L-16 15L-9 2Z',
  'M-12 -16H12L11 1L17 17L11 22L0 19L-11 22L-17 17L-11 1Z',
  'M-12 -18H12L9 1L16 18L0 23L-16 18L-9 1Z',
  'M-13 -19H13L10 2L17 22L8 17L0 26L-8 17L-17 22L-10 2Z',
  'M-12 -18H12L8 1L17 18L8 24L3 20L0 25L-3 20L-8 24L-17 18L-8 1Z',
  'M-11 -22H11L8 1L19 18L10 16L6 26L0 20L-6 26L-10 16L-19 18L-8 1Z',
  'M-12 -19H12L10 1L18 20L10 24L0 22L-10 24L-18 20L-10 1Z'
 ][z];
 if(quest||z===6||z===8||z===11)duo(()=>{
  b('M7 -12L17 -10Q15 10 25 23L13 18L6 24L1 2Z',grad(0,-10,0,21,low,red,'#ff724a'),gold,1.25)
 });
 if(j>=3&&z!==6&&z!==8&&z!==11&&!quest)duo(()=>{
  b('M4 0L15 9L20 22L12 18L6 23Z',band,edge,1.2)
 });
 duo(()=>{
  b(sleeve,grad(8,0,25,2,low,shade,base,top),z>2?edge:null);
  if(z<3)l(['M15 3L23 -1','M14 3L22 1','M16 7L23 2'][z],edge,2.7);
  if(z>=3)p('M14 -7L22 0L15 -2L17 5Z',edge)
 });
 b(hem,silk,cuirass?edge:null);
 duo(()=>{
  p('M3 0L10 2L14 16L10 19Z',shade);
  p('M9 -12L10 -2L6 -5L2 -2Z',low);
  if(j>0||z>=3)l('M6 4L10 16L7 18',edge,1.55);
  if(j>=2||luxe)l('M1 3L2 17',top,1.3)
 });
 b('M-7 -16L-6 -22Q0 -25 6 -22L7 -16L0 -7Z',low,edge,1.35);
 if(z<5||z===7||z===9){
  l('M-8 -18L2 -7M8 -18L-8 1',dark,6.3);
  l('M-8 -18L2 -7M8 -18L-8 1',z===4?gold:ivory,4.15);
  l('M7 -18L-8 0',shade,1.35)
 }else{
  b('M-12 -16L0 -10L12 -16L9 -5L0 0L-9 -5Z',band,edge,1.42);
  p('M-9 -12L0 -7L9 -12L6 -6L0 -3L-6 -6Z',low);
  stoneAt(0,-8,4.2)
 }
 if(z>=5&&z!==7&&z!==9)duo(()=>{
  b('M4 5L11 4L16 16L10 21L5 17Z',band,edge,1.25);
  l('M7 7L13 10M8 12L14 15',low,2);
  p('M6 6L10 6L9 9Z',white)
 });
 if(z===3)lotus(0,22,.9);
 if(z===4)stoneAt(0,15,5.2);
 if(z===5||z===9)duo(()=>{l('M0 14Q6 15 8 8M0 19Q7 20 11 14',edge,1.8)});
 if(z===7){fur(0,19,0,1.15);duo(()=>fur(18,5,-.27,.56))}
 if(z===8)flame(0,19,.68);
 if(z===10||z===11){
  b('M-5 3H5L7 17L0 26L-7 17Z',enamel,edge,1.45);
  p('M-4 9L0 13L4 9L0 21Z',white);stoneAt(0,12,3.3)
 }
 duo(()=>{
  switch(z){
   case 0:
    if(quest||j>2){p('M12 -16L17 -11L12 -8L9 -12Z',red);dot(13,-12,2,2,ivory)}break;
   case 1:l('M14 -14L19 0M13 -6L17 -9M17 -3L19 -8',top,2.2);break;
   case 2:b('M10 -17L19 -16L22 -8L13 -10L10 -6Z',band,ivory);break;
   case 3:lotus(15,-9,.66);break;
   case 4:
    b('M8 -14L22 -22L18 -11L13 -8Z',enamel,edge);bead(15,-14,2.2);break;
   case 5:
    b('M10 -16Q21 -25 25 -5L18 -8L12 -3Z',band,edge);
    l('M14 -13L21 -15M15 -9L22 -11',white);break;
   case 6:
    b('M9 -16L17 -22L25 -15L24 -6L17 -3L12 -7Z',metal,edge);
    b('M13 -12L23 -10L19 -4L16 -5Z',low);bead(18,-15,3.7);break;
   case 7:fur(13,-15,.32,.98);break;
   case 8:
    flame(16,-8,.86,.48);
    b('M10 -11L24 -7L18 -4L22 -1L11 0Z',band,gold);break;
   case 9:wing(9,-9,.17,.89);break;
   case 10:
    b('M8 -13L20 -25L17 -16L26 -17L23 -7L14 -4Z',grad(11,-19,23,-6,top,low),stone);
    p('M12 -13L23 -14L16 -9Z',stone);dot(16,-12,1,1,dark);break;
   case 11:dragon(10,-12,-.08,.83);break
  }
  if(quest||make===2){
   b('M12 -3L18 -5L21 1L16 5Z',make===2?band:metal);
   bead(17,0,2.1)
  }
 });
 if(quest&&z<9)duo(()=>wing(9,-14,.07,.56));
 b('M-11 -2L-5 -1L11 -3V4L-11 5Z',make===2?band:low,z>1||q>1?edge:null);
 if(j>=1||z>=3)l('M-9 1L8 0',edge,1.45);
 if(j===2||quest)p('M-5 3L-7 14L-4 11L-1 15V4Z',z===8?top:red,dark,1.15);
 knot(0,2,z<5?.93:.7);
 crest(0,1,z>5?1.01:.89)
}

function boots(){
 const contour=[
  'M-25 13Q-23 7 -13 6Q-4 5 1 -8L11 -11L19 -6L19 16Q-6 25 -25 18Z',
  'M-24 9Q-22 6 -14 6L-4 0L-5 -17L16 -18L18 18L8 18L5 15L-1 19L-24 19Z',
  'M-26 4Q-17 12 -7 2L-3 -9L-6 -14L8 -18L20 -14L16 1L21 17L12 20L5 17Q-22 29 -26 4Z',
  'M-25 10Q-9 7 -5 2L0 -14L19 -16L16 -2L20 13L16 20L5 20L3 16L-5 20L-25 18Z',
  'M-25 12L-19 7L-8 4L-6 -4L-11 -18L-1 -16L10 -23L18 -15L13 -4L21 12L17 20L8 19L4 16L-7 20L-25 17Z',
  'M-26 10Q-16 8 -10 1L-7 -21Q6 -15 18 -20L12 -4Q20 5 17 19L9 19L7 15L-1 18L-24 16Z',
  'M-26 10L-19 4L-7 3L-3 -16L19 -16L15 3L21 11L21 20L10 20L5 17L-1 20L-24 20Z',
  'M-26 12Q-24 3 -12 5L-6 0L-8 -20L15 -20L17 16L9 20L-18 21Q-25 20 -26 12Z',
  'M-26 4L-17 7L-11 4L-6 -4L-9 -14L-1 -12L7 -22L17 -21L14 1L19 14L13 21L5 17L-9 20Q-25 20 -26 4Z',
  'M-26 6L-17 10Q-3 7 -6 -20L10 -15L19 -20L12 0L19 16L12 19L7 15Q-19 27 -26 6Z',
  'M-26 14L-16 6L-10 6L-5 0L-12 -17L-3 -15L9 -24L19 -13L14 -1L22 13L18 20L10 17L6 21L3 17L-13 21Z',
  'M-26 11L-14 3L-8 -4L-9 -19L0 -16L12 -22L17 -16L14 -3L20 13L17 20L8 20L4 17L-3 21L-23 20Z'
 ][z];
 b(contour,grad(3,-19,7,19,top,base,shade,low,base),z===0?null:edge);
 if(!z){
  b('M-25 13Q-7 16 19 11L20 18Q0 25 -25 20Z',grad(0,13,0,21,'#ffe89c','#bb6e32','#633626'));
  p('M-23 11L-9 7L-13 12Z',top);
  l('M-14 13L-9 6L-1 13L4 4L10 12L15 1',ivory,2.9);
  b('M0 -3L1 -11Q9 -15 20 -9L18 -3L8 0Z',base);
  l('M3 -7L15 -3M15 -7L5 -3',top,2.3)
 }else{
  p('M-4 -10L7 2L13 -5L12 8L8 12L2 8L-9 4Z',low);
  p('M-21 12Q-17 9 -11 9L0 3L-5 10L-15 14Z',top);
  if(z===2||z===8||z===9){
   b('M-25 6Q-14 21 6 13L16 12L18 19L11 21L5 17Q-22 30 -25 6Z',z===2?band:metal);
   p('M-23 12Q-15 21 1 16Q-16 24 -23 12',edge)
  }else{
   b('M-25 14Q-11 17 2 13L18 12L19 20L10 21L5 17L-3 21L-23 20Z',z===6?band:low);
   l('M-22 17H-5L2 15L16 15',edge,2.15)
  }
  if(z!==10&&z!==11){
   l('M-12 7L-7 11M-8 4L-2 8',dark,3.7);l('M-12 7L-7 11M-8 4L-2 8',edge,1.85)
  }
 }
 switch(z){
 case 1:
  b('M-8 -16L0 -21L19 -18L18 -11L-5 -10Z',band);
  l('M-2 -10L4 1L12 -11M11 -11L3 -4L0 -8L11 -2',top,2.5);
  p('M11 -9Q24 -12 26 -23Q12 -21 11 -9',top,dark);l('M13 -11L21 -17',shade);break;
 case 2:
  b('M-7 -12Q2 -24 20 -14L16 -7L6 -10L-5 -6Z',band,ivory);
  l('M-2 -3L4 -7L12 -3',top,2.5);
  b('M-25 4Q-18 13 -11 7L-10 14L-19 15Z',metal);break;
 case 3:
  lotus(9,-4,1.12);
  l('M-19 12Q-4 14 2 5Q4 12 16 8',stone,2.6);
  p('M-24 13L-21 8L-14 8L-17 13',base,edge);break;
 case 4:
  b('M-10 -18L-1 -16L10 -23L19 -15L11 -8L5 -11L-4 -4Z',band,edge);
  stoneAt(6,-13,5.2);p('M15 -10L24 -16L21 -3L24 0L15 4Z',base,dark);break;
 case 5:
  b('M-9 -21Q5 -16 18 -21L15 -14L3 -10L-8 -13Z',band,ivory);
  l('M-5 -8L6 -5L12 -9M-23 11Q-17 7 -12 12Q-7 16 0 10',white,2.4);
  wing(12,6,-.08,.83);break;
 case 6:
  b('M-8 -15L7 -21L21 -15L19 -7L3 -9L-7 -4Z',metal,edge);
  b('M-24 10L-16 5L-9 5L-6 14L-23 13Z',band,edge);
  p('M-4 -6L10 -7L13 0L0 1Z',shade,edge);
  for(let k=0;k<3;k++)bead(k*8-4,-13,1.75,low);
  b('M13 -5L20 -1L19 11L13 11Z',band);
  break;
 case 7:
  fur(4,-17,.02,1.2);fur(4,3,-.1,.91);
  l('M-3 -11L10 -4M8 -11L-2 -4',edge,2.7);
  l('M-17 6V14M-21 10H-13M-20 7L-14 13',white,1.5);break;
 case 8:
  flame(11,3,1.12,.48);
  b('M-8 -14L7 -9L15 -16L10 -3L-2 1Z',band,gold);
  flame(-13,12,.72,-.56);break;
 case 9:
  b('M-7 -19L4 -13L18 -19L13 -10L3 -6L-5 -9Z',band,gold);
  wing(8,4,.08,1,1.19);
  p('M-25 6Q-14 4 -10 14Q-22 11 -25 6Z',white,base,2);break;
 case 10:
  b('M-11 -17L-2 -16L8 -24L18 -15L14 -6L9 -8L4 -3L-4 -6Z',band,stone);
  p('M-6 -13L2 -12L4 -8L1 -8ZM7 -9L12 -15L14 -15L11 -8',stone);
  b('M13 6Q28 2 23 -16Q21 -3 11 -5Z',base,stone);
  l('M-21 13Q-7 9 -4 5',stone,2.4);break;
 case 11:
  wing(9,3,0,1.03,1.24);
  b('M-9 -18L3 -13L16 -19L13 -10L3 -5L-8 -9Z',metal,white);
  stoneAt(2,-12,4.7);
  at(-6,7,-.16,-.96,.81);dragon(0,0,0,1);done();break
 }
 if(make===2){
  b('M12 5L19 3L19 11L14 12Z',band,ivory);
  bead(16,8,1.9)
 }
 if(quest){
  wing(12,1,.13,.77);
  b('M7 4L19 6L25 13L19 13L21 20L13 14Z',red,gold)
 }
 if(j>=1)l('M-6 3L4 8L13 4',edge,2);
 if(j>=3)l('M-6 0L5 4L14 0',top,1.6);
 knot(5,4,.7);
 crest(5,4,1.07)
}
function tassel(x,y,r,k){
 at(x,y,r,k);
 l('M0 -5V5',dark,4);l('M0 -5V5',edge,2);
 p('M-2 2L-5 12L-1 10L1 15L4 11L3 2Z',quest?red:base,dark,1.8);
 l('M0 4L-1 10',top,1.3);bead(0,1,2.65,edge);done()
}
function jade(){
 const loop=[
 'M0 -22V-11',
 'M0 -11Q-12 -26 0 -23Q12 -26 0 -11',
 'M-8 -12L0 -24L8 -12',
 'M0 -11L-7 -18L0 -24L7 -18Z',
 'M-7 -11L-10 -19L-2 -16L0 -24L3 -16L10 -19L7 -11'
 ][j];
 l(loop,dark,5.1);l(loop,luxe?gold:red,2.6);
 if(z===0&&j<2&&!quest){tassel(0,15,0,.79)}
 else if(z!==11&&z!==7){
  if(j===2||j===4||quest)duo(()=>tassel(8,13,-.32,.91));
  tassel(0,13,0,.94)
 }
 if(j===3||j===4)duo(()=>{
  l('M9 -8Q23 -5 21 12',dark,3.6);l('M9 -8Q23 -5 21 12',edge,1.8);
  if(j===3)bead(21,12,3.5);else stoneAt(21,12,4.65)
 });
 if(quest||make===2)duo(()=>{
  l('M11 -7Q22 -1 16 12',dark,3.6);l('M11 -7Q22 -1 16 12',gold,1.8);
  bead(17,11,3.4)
 });
 const body=grad(-8,-14,4,16,white,top,base,shade,low);
 switch(z){
 case 0:
  // 素面桃玉。最低阶留白，升阶后再封边镶石。
  b('M0 18C-4 13 -22 8 -14 -6Q-10 -15 0 -9Q11 -15 15 -4C20 7 5 12 0 18Z',body,luxe?gold:top);
  p('M-11 -6Q-2 -12 0 -2Q-4 -6 -10 5Q-14 1 -11 -6Z',white);
  l('M1 -7Q8 1 3 8',shade,1.8);
  p('M0 -9Q0 -18 15 -18Q11 -8 0 -9Z','#88dc5c',dark);
  if(j>2||luxe)stoneAt(0,6,4);break;
 case 1:
  at(0,0,.18);
  b('M-9 -15L9 -15L8 14L-6 17L-9 12Z',grad(-8,0,8,0,low,top,base,shade),edge);
  for(const r of [-13,0,13]){
   at(0,r);p('M-11 -2L0 -1L11 -2V2L-1 4L-11 2Z',gold,dark);done()
  }
  done();
  p('M3 3Q13 -11 21 -10Q18 2 3 3M5 3Q18 1 20 12Q13 11 5 3Z',top,dark);
  if(j>=1||luxe)bead(0,0,3.8);break;
 case 2:
  b('M-18 3Q-14 12 -19 12Q0 18 19 12Q14 11 16 3Q16 -12 0 -15Q-16 -12 -18 3Z',body,edge);
  p('M-12 -3L0 -11L13 -3L12 1L0 -5L-13 2Z',shade);
  l('M-15 8Q0 11 15 8',white,2.6);stoneAt(0,1,6.4);break;
 case 3:
  b('M0 -19C-5 -12 -18 -6 -13 6Q0 26 13 6C18 -6 5 -12 0 -19Z',body,white);
  p('M1 -10Q-2 -4 -8 -1Q-11 7 -5 7Q-5 0 1 -10',white);
  lotus(0,15,1.39);break;
 case 4:
  b('M-17 -4L-8 -13L8 -13L17 -4L13 11L0 18L-13 11Z',low,edge);
  duo(()=>{l('M0 -3L15 -11M1 3L21 1M3 6L17 14',top,2.4);p('M2 -8L7 -19L10 -13L6 0Z',stone,dark)});
  dot(0,2,11,12,enamel,edge,1.7);stoneAt(0,1,7.6);break;
 case 5:
  duo(()=>{
   b('M0 6Q-5 -8 8 -15Q8 -6 16 -12Q24 -2 15 8L3 16Z',body,ivory);
   l('M2 11Q3 1 16 -7M4 11Q8 7 17 4',white)
  });
  dot(0,0,10,10,grad(-5,-10,7,9,white,ivory,stone,'#b9346b'),gold,2.4);
  dot(-3,-5,3.6,2.8,white);p('M-12 8L0 11L13 7L0 17Z',metal,dark);break;
 case 6:
  b('M-17 -11L0 -18L17 -11L15 8L0 19L-15 8Z',metal,edge);
  b('M-12 -6L0 -11L12 -6L10 6L0 13L-10 6Z',low);
  duo(()=>{p('M4 -6L13 -16L21 -13L16 -6L11 -9L9 -2Z',band,dark);bead(16,3,2.6)});
  stoneAt(0,1,8);break;
 case 7:
  dot(0,0,16,16,low,dark,4);
  for(let k=0;k<6;k++){
   at(0,0,Math.PI*k/3);
   b('M-4 -13L0 -24L4 -13L9 -15L5 -7L0 -4L-5 -7L-9 -15Z',body,white);
   l('M0 -9V-20',white,2.2);done()
  }
  dot(0,0,10,10,shade,dark);stoneAt(0,0,8.1);break;
 case 8:
  b('M-17 -9L0 -16L17 -9L17 8L0 18L-17 8Z',low,gold);
  duo(()=>{flame(11,7,1.07,.51);p('M0 17Q12 4 22 13L10 13L12 17Z',metal,dark)});
  flame(0,4,1.09);stoneAt(0,6,7);break;
 case 9:
  duo(()=>wing(4,2,.21,1.01,.92));
  dot(0,0,15,15,low,dark,4);dot(0,0,14,14,null,edge,3);
  duo(()=>b('M0 7Q6 2 8 9Q15 3 18 9Q27 13 15 17L4 16L0 20Z',grad(0,5,0,18,white,base,shade),edge));
  p('M0 -15Q-15 0 0 11Q15 -1 0 -15Z',body,dark);stoneAt(0,-2,5.5);break;
 case 10:
  duo(()=>{
   b('M0 -16L8 -10L20 -23L18 -8L23 -5L15 7L8 9L3 17L0 11Z',body,stone);
   p('M2 0L16 -6L11 4L4 4Z',dark);p('M5 1L13 -4L10 1Z',stone);
   p('M18 3L23 -4L21 9L15 13Z',stone,dark)
  });
  stoneAt(0,-8,4.5);p('M0 14L-4 8L0 4L4 8Z',low,edge);break;
 case 11:
  duo(()=>wing(7,1,-.1,.98,1.12));
  dot(0,0,18,18,low,dark,4);dot(0,0,17,17,null,gold,3);
  duo(()=>{
   at(0,0,0,-1,1);dragon(-21,2,.15,.89);done();
   b('M17 5Q17 16 3 22L9 15L5 14L12 9Z',metal,ivory)
  });
  b('M0 -19L7 -12L5 -5L10 3L0 16L-10 3L-5 -5L-7 -12Z',metal,ivory);
  stoneAt(0,1,8.5);stoneAt(0,20,4.9);break
 }
 if(j===3||j===4)stoneAt(0,-16,3.6);
 if(quest){
  if(z<9)duo(()=>wing(10,-3,.18,.73));
  stoneAt(0,-14,4.8,jewels[q])
 }else if(make===1){duo(()=>bead(13,7,2.7))}
 else if(make===2)duo(()=>bead(13,-4,2.6,edge))
}

function draw(c,type,level,quality,origin){
 const form=type==='robe'?robe:type==='boots'?boots:type==='jade'?jade:null;
 if(!form)return;
 const n=Math.min(59,Math.max(0,(level|0)-1));
 g=c;z=Math.floor(n/5);j=n%5;
 q=Math.min(4,Math.max(0,quality|0));make=Math.min(3,Math.max(0,origin|0));
 [top,base,shade,low,stone,edge]=swatches[z];
 quest=make===3;luxe=quest||make===1||q>=3;
 cuirass=z>=5||make===2||luxe;
 const alt=jewels[q];
 if(q>=1&&z<10)stone=alt;
 if(quest)edge='#fff48d';
 if(make===2)edge='#ffdf96';
 const shine=make===2?'#d7ecff':make===1?'#fffce0':top;
 const cut=make===0?shade:make===1?base:make===2?low:'#b5133c';
 at(0,0,0,.91+j*.0225);g.lineJoin='round';g.lineCap='round';
 metal=grad(-12,-22,6,12,'#ffb822','#fff9ad','#df721b','#ffe658','#fff9db','#d16823');
 enamel=grad(-5,-7,5,8,white,stone,shade,low);
 silk=grad(-10,-18,10,22,shine,base,shade,base,cut);
 band=grad(0,-19,6,9,shine,base,cut,alt,shade);
 form();
 if(q>0||make>0){
  const px=type==='boots'?-14:12,py=type==='robe'?7:type==='jade'?5:8;
  if(make===1)l(type==='boots'?'M-10 10L-4 7':type==='jade'?'M-10 -3L-7 -6':'M-9 -1L-7 4',gold,2.2);
  if(q===1)bead(px,py,1.95,alt);
  if(q===2)stoneAt(px,py,2.85,alt);
  if(q>=3){
   stoneAt(px,py,3.25,alt);
   flare(-17,-16,q===4?4.1:3.1,white)
  }
  if(q===4||quest){
   flare(21,-18,4.9,white);
   flare(24,-12,2.3,gold);
   flare(-19,15,3.28,ivory)
  }
 }
 done()
}
window.Raiment18=Object.freeze({draw});
})();
