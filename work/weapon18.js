/* 桃灯夜行 · 行囊兵器原画。所有笔画都是本地 Canvas 路径。 */
;(()=>{
 'use strict';
 const outline='#171427',white='#fff9dc';
 // Light face, dark face, edge, fitting, silk, soul stone.
 const materials=[
  ['#e5a25c','#843e2e','#ffe3a1','#975732','#cf4430','#fccc77'],
  ['#81cb7c','#236353','#e1ffb3','#bea65e','#ca413a','#71ffdf'],
  ['#e59537','#864223','#ffefaa','#d49a42','#853633','#57f4d7'],
  ['#ffe1e4','#965a80','#fffafb','#d79c48','#f15278','#f969ab'],
  ['#9568ec','#352355','#f3c6ff','#bd98fb','#6643c6','#70ffce'],
  ['#3db7e6','#234c91','#c1ffff','#f8c356','#00a6ab','#64effa'],
  ['#ffa642','#773226','#fff6ad','#ffba46','#ce472e','#28f5cd'],
  ['#77ddff','#3157b1','#e7ffff','#b6d7ff','#3370cb','#7ceaff'],
  ['#ff6034','#651d36','#ffe080','#ffba23','#ef2333','#fff177'],
  ['#fff2c6','#4f90b5','#fffdf0','#ffca66','#06a79e','#3affd9'],
  ['#d962fe','#3a175f','#ffd2ff','#c281ff','#8243e2','#37faef'],
  ['#ffc235','#9f3a20','#fffbd7','#fca527','#f23043','#2fffe2']
 ];
 const cut=['#dce6ed','#75fb93','#43ddff','#f282ff','#ffdf45'];
 // Outer blades, pointing up in the maker's coordinates.
 const blades=[
  'M-4 12L-4 -17L0 -24L4 -17L4 12Z',
  'M-3 12Q-7 -8 1 -27Q7 -17 4 11Z',
  'M-5 12L-6 4L-4 -3L-6 -19L0 -29L6 -19L4 -3L6 4L5 12Z',
  'M-4 11Q-12 -9 6 -30Q1 -17 7 -7L3 12Z',
  'M-5 12L-9 -1L-4 -4L-9 -13L0 -30L9 -13L4 -4L9 -1L5 12Z',
  'M-4 12Q-10 0 -1 -14L-6 -13Q-4 -24 7 -32Q4 -23 9 -20Q9 -14 4 -10L10 -13L5 11Z',
  'M-6 13L-10 0L-6 1L-11 -12L-6 -12L-9 -21L6 -32L10 -17L6 -10L10 -9L6 11Z',
  'M-4 12L-10 -7L-5 -4L-7 -16L-3 -15L0 -34L5 -16L8 -23L7 -7L11 -12L5 12Z',
  'M-6 12Q-16 5 -10 -10L-5 -3Q-12 -15 -2 -26L0 -35Q10 -24 5 -15L11 -19Q14 -11 6 -4L12 -6L6 11Z',
  'M-4 12L-7 1L-5 -5L-7 -22L0 -34L7 -22L5 -5L7 1L4 12Z',
  'M-6 12L-12 -3L-6 0L-12 -17L-6 -12L-4 -27L0 -34L4 -26L6 -14L13 -21L9 -5L13 -9L6 12Z',
  'M-7 12L-12 -1L-7 -2L-12 -14L-7 -11L-9 -22L-5 -18L0 -35L6 -18L10 -24L8 -10L13 -16L9 -2L13 -5L6 12Z'
 ];
 const guards=[
  'M-10 7H10V12H-10Z',
  'M-13 5Q-5 3 0 8Q4 3 13 5L6 12H-6Z',
  'M-12 3L-3 7H4L12 3L10 12H-10Z',
  'M-14 10Q-13 2 -5 5L0 0L5 5Q13 2 14 10L5 13H-5Z',
  'M-14 1L-6 6L0 2L6 6L14 1L9 12L0 15L-10 12Z',
  'M-16 3Q-7 9 -2 3L6 7L16 0Q14 12 5 12L-5 14Q-14 12 -16 3Z',
  'M-17 1L-9 5L-9 0L0 7L8 0L9 4L17 1L13 12L4 10L0 15L-6 10L-13 12Z',
  'M-17 -2L-7 5L-9 -4L0 5L9 -4L7 5L17 -2L11 10L0 15L-11 10Z',
  'M-18 -3Q-14 3 -6 4L-10 -5L0 4L10 -5L6 4Q14 3 18 -3L14 10L0 16L-14 10Z',
  'M-16 -5L0 7L16 -5L12 8L0 15L-12 8Z',
  'M-18 -9L-6 4L-9 -8L0 4L9 -8L6 4L18 -9L12 11L0 16L-13 10Z',
  'M-19 -7L-10 0L-8 -6L0 4L8 -6L10 0L19 -7L17 5L13 11L6 10L0 16L-6 10L-13 11L-17 5Z'
 ];
 const limbs=[
  'M10 5Q15 -14 -11 -23L-10 -20Q7 -11 4 2Z',
  'M10 4L13 -6L6 -17L-8 -21L-14 -26L-12 -18L3 -12L5 3Z',
  'M12 4Q9 -13 -2 -14Q-12 -15 -11 -25L-17 -22Q-17 -10 -4 -9Q6 -6 5 4Z',
  'M10 4Q19 -15 -2 -23L-16 -25L-12 -18Q6 -15 3 3Z',
  'M11 5L16 -7L8 -7L9 -17L-6 -18L-16 -27L-14 -14L1 -11L4 3Z',
  'M12 4Q23 -6 6 -14Q-10 -17 -6 -25Q-19 -23 -18 -13Q-11 -17 -4 -8L5 -5L4 2Z',
  'M12 5L16 -11L10 -17L9 -11L-10 -26L-16 -25L-13 -17L-6 -17L1 -10L-2 -7L4 -5L4 4Z',
  'M10 5L17 -12L10 -8L9 -20L5 -14L-2 -25L-2 -19L-17 -27L-11 -14L0 -9L4 2Z',
  'M12 4Q21 -4 16 -17L12 -10Q12 -23 -4 -24L-1 -19L-16 -27L-11 -14L-6 -11L-8 -17L2 -7L4 2Z',
  'M10 4Q17 -12 4 -18L-2 -22L-7 -19L-17 -26L-14 -17L-3 -14Q4 -5 3 3Z',
  'M11 4L17 -14L10 -11L11 -21L1 -17L-4 -26L-8 -19L-18 -26L-15 -15L0 -9L-4 -5L4 -5L4 3Z',
  'M12 3L17 -12L12 -11L12 -22L6 -16L1 -26L-2 -20L-14 -28L-18 -25L-13 -14L-5 -13L0 -6L5 -6L4 4Z'
 ];
 function draw(c,type,level=1,q=0,make=0){
   level=Math.min(60,Math.max(1,level|0));
   q=Math.min(4,Math.max(0,q|0));make=Math.min(3,Math.max(0,make|0));
   const t=Math.floor((level-1)/5),k=(level-1)%5,rare=make===3;
   const [base,shade,light,trim,silk,gem]=materials[t],gold=rare?'#ffc546':make===2?'#e89558':trim;
   const accent=q?cut[q]:gem,ink=outline;
   const p=(d,f,s=ink,w=2.15)=>{
     const path=new Path2D(d);
     if(f){c.fillStyle=f;c.fill(path)}
     if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke(path)}
     return path
   };
   function at(x,y,r,z,fn){c.save();c.translate(x,y);c.rotate(r);c.scale(z,z);fn();c.restore()}
   function both(fn){fn();c.save();c.scale(-1,1);fn();c.restore()}
   function dot(x,y,r,f,s=ink,w=1.5){
     c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=f;c.fill();
     if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke()}
   }
   function shine(x,y,r=4){
     at(x,y,0,r/5,()=>p('M0 -6L1 -1L5 0L1 1L0 6L-1 1L-5 0L-1 -1Z',white,accent,1))
   }
   function gradient(x,y,X,Y,...colors){
     const g=c.createLinearGradient(x,y,X,Y);
     colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));return g
   }
   const metal=gradient(-7,-8,8,14,white,gold,shade,gold);
   function jewel(x,y,r=5,hue=gem){
     at(x,y,0,r/6,()=>{
       p('M0 -7L6 0L0 7L-6 0Z',hue,ink,1.8);
       p('M-5 0L0 -6L-1 -1L4 0Z',white,null);
       p('M0 6L0 2L5 0Z','#2d235895',null)
     })
   }
   function ribbon(x,y,a,scale=1){
     at(x,y,a,scale,()=>{
       p('M0 -1Q-3 7 -13 5L-8 10L-15 13Q0 14 4 1Z',silk,ink,1.65);
       p('M1 1Q-3 10 -10 10',null,'#ffd67e',1.25)
     })
   }
   function feather(x,y,a=0,r=1){
     at(x,y,a,r,()=>{
       p('M0 0Q-3 -10 12 -21L10 -12L15 -17Q15 -9 9 -6L13 -7Q11 1 0 2Z',t===10?base:light,ink,1.9);
       p('M1 0L10 -15L7 -5L12 -10L8 -3Z',t===10?light:base,null);
       p('M0 0L7 -9',null,gold,1.4)
     })
   }
   function crown(x,y,r=1){
     at(x,y,0,r,()=>{
       p('M-12 -10L-6 -5L0 -14L6 -5L12 -10L9 1L0 5L-9 1Z',gold,ink,1.8);
       p('M-9 -6L-5 -2L0 -10L4 -2L9 -6',null,white,1.45);
       jewel(0,-1,5,gem)
     })
   }
   // Dragon-bone scrollwork. Crest, brow and inlaid eyes stay readable at 36px.
   function mask(x,y,scale){
     at(x,y,0,scale,()=>{
       both(()=>{
         p('M0 -6L5 -7L15 -19L12 -8L16 -10L11 1L7 4L5 10H0',gold,ink,2);
         p('M3 -3L12 -13L8 -3L13 -5L7 2Z',white,null);
         p('M1 -2L11 -6L7 2L3 2Z',ink,null);
         p('M2 0L9 -4L6 0Z',gem,null)
       });
       p('M-6 4H6L3 10H-3Z',light,ink,1.6);
       p('M-4 6L-1 7M4 6L1 7',null,ink,1.5);
       jewel(0,-5,4.3,accent)
     })
   }
   function sword(){
     c.translate(0,1.1);c.rotate(.76);
     if(k===2||k===4||rare)ribbon(-2,19,.72,.87);
     if(k===3||k===4||t>7)ribbon(1,21,-.34,.77);
     p('M-3 7H3L4 24L0 28L-4 24Z',make===1?accent:silk);
     for(let j=0;j<3;j++)p('M-3 '+(13+j*4)+'l6 -2',null,white,1.45);
     if(k>0||rare)jewel(0,25,4+q*.3,accent);
     else dot(0,24,3.6,gold);
     if(t===9||rare)both(()=>feather(3,7,.12,t===9?1:.74));
     const stretch=.91+.026*k+(t<3?.045:0);
     c.save();c.scale(.91+k*.045,stretch);
     const face=gradient(-7,-13,6,-10,light,base,shade,base);
     const blade=p(blades[t],face,ink,2.7);
     c.save();c.clip(blade);
     p('M-15 11L-12 -37L1 -36L-1 12Z',t<2?light:gradient(0,-34,0,8,white,light,base),null);
     p('M1 -34L2 6L-3 7Z',shade,null);
     if(t>=3){
       p('M1 -25L-2 -7L1 -2L0 11',null,light,1.8);
       if(t===8||t>=10)p('M5 -19L3 -12L8 -15L3 -4L5 -6L1 6',null,t===10?gem:'#ffeb66',1.8)
     }
     c.restore();p(blades[t],null,ink,2.1);
     if(k===1||k===4||t===4||make===2)jewel(0,-7,3.4,q>2?accent:gem);
     if(k===3||k===4||t>=8)p('M0 -22L2 -14L0 -11L-2 -14Z',light,shade,1);
     c.restore();
     at(0,0,0,k===0?.88:k>=3?1.08:1,()=>{
       p(guards[t],metal,ink,2.2);
       p('M-9 8L0 10L9 8',null,light,1.55);
       if(t===11)mask(0,7,.74);
       else if(t>=2||q||make>0)jewel(0,9,rare?7:t>4?5.6:4.6,rare?gem:accent)
     });
     if(k===2)both(()=>dot(9,9,2.1,light));
     if(rare)jewel(0,-17,3.7,gem)
   }
   function bow(){
     c.translate(0,-1.2);c.rotate(-.25);c.scale(.93, .84+.027*k);
     const nx=[-11,-14,-11,-16,-16,-10,-13,-17,-16,-17,-18,-15][t];
     const ny=[22,25,24,24,26,23,25,26,26,25,25,26][t];
     const rope='M'+nx+' '+(-ny)+'L-20 0L'+nx+' '+ny;
     p(rope,null,ink,3.1);p(rope,null,t>6?light:'#f9cca3',1.5);
     if(k===2||k===4||make===1)ribbon(5,5,.23,.96);
     for(let s of [-1,1]){
       c.save();c.scale(1,s);
       if(t===9||rare)feather(6,-6,.35,.9);
       p(limbs[t],gradient(-7,-22,4,1,light,base,shade,base),ink,2.45);
       p('M6 1Q9 -12 -7 -17',null,light,1.7);
       if(k===1||k>=3||q>1){
         p('M3 -4L9 -5L11 -1L5 2Z',gold,ink,1.3);
         if(t>=5||q>2)jewel(8,-9,4.2,accent)
       }
       if(t>=2||k===3||rare)dot(nx,-ny+1,3,gold,ink,1.7);
       if(t===10||t===11)p('M7 -3L10 -16L5 -13L1 -21',null,t===11?gem:light,1.4);
       c.restore()
     }
     p('M4 -7L12 -8L12 8L4 7Z',silk);
     p('M5 -6L11 -3L5 0L11 3L5 6',null,white,1.4);
     if(t===11)at(9,0,-1.57,.68,()=>mask(0,0,1));
     const point=k===0?22:k===1?24:k===2?26:k===3?28:29;
     function arrow(y,z){
       at(0,y,0,z,()=>{
         p('M-25 -5L-14 -4L-10 0L-15 4L-25 5L-21 0Z',base);
         p('M-21 0H'+(point-4),null,ink,4.8);
         p('M-21 0H'+(point-4),null,white,2.35);
         const d=point-13;
         p('M'+point+' 0L'+d+' -7L'+(d+2)+' 0L'+d+' 7Z',t>=7||rare?gem:light);
         p('M'+(point-2)+' 0L'+(d+3)+' 0L'+(d+2)+' 4Z',t>=8?shade:base,null)
       })
     }
     if(k===4){
       for(const sign of [-1,1])at(-9,sign*7,sign*.19,.78,()=>{
         p('M-12 0L8 -3L14 0L8 3Z',gem,ink,1.8);
         p('M-6 0L8 -2L11 0Z',white,null)
       })
     }
     arrow(0,1);
     if(k===3||rare)jewel(8,0,4.4,accent)
   }
   function slip(x,y,rot,scale,paper,gemColor){
     at(x,y,rot,scale,()=>{
       const w=9+(k===1||k===4?2:0);
       const edge='M-'+w+' -19H'+w+'V14L'+(k%2?0:w)+' 21H-'+w+'Z';
       p(edge,paper);
       p('M-'+(w-2)+' -13V14M'+(w-2)+' -13V12',null,t<2?shade:gold,1.15);
       p('M-5 -3L0 -10L5 -3L0 5Z',t>=3?base:silk,ink,1.5);
       jewel(0,-3,3.8,gemColor);
       p('M-5 4L0 10L5 4M-4 9L0 14L4 9',null,t<3?silk:shade,2.1);
       if(k===2||k>=3||t>=5)p('M-8 -17L0 -11L8 -17Z',gold,ink,1.5)
     })
   }
   function talisman(){
     c.translate(1,-1);c.scale(.95,.95);c.rotate(-.16);
     const paper=gradient(0,-19,0,22,t<2?'#ffe0a4':white,light,t<2?'#da9155':base);
     const cards=()=>both(()=>slip(-10,1,-.54,.87,gradient(0,-20,0,20,base,shade),accent));
     if(t===2||t===5||t===8||t===11||rare)cards();
     if(t===3||t===9||t===10)both(()=>feather(7,1,.28,t===9?1.14:.94));
     if(t===4||t===7||t===10){
       dot(0,-5,18,shade,ink,2.3);
       dot(0,-5,15,base,light,2);
       for(let j=0;j<6;j++)at(0,-5,j*Math.PI/3,1,()=>jewel(0,18,4.8,accent))
     }
     if(t===6||t===11){
       both(()=>p('M5 -15L19 -24L16 -13L23 -15L17 -3L21 6L13 15L8 10Z',metal));
     }
     if(t===1||t===6||k>=2){
       ribbon(-2,13,-.35,.92);
       if(k>=3||t===6)at(0,0,0,1,()=>{c.scale(-1,1);ribbon(-3,12,-.27,1)})
     }
     const a=t===0||t===1?.24:t===3?.08:t===8?-.08:0;
     slip(0,1,a,k===0?.88:1,paper,q?accent:gem);
     if(k===1||k===3||t>1){
       p('M-15 -18L15 -18L13 -12H-13Z',metal);
       p('M-11 -16H11',null,white,1.3);
       if(t===1)both(()=>p('M2 -14Q5 -26 19 -25Q13 -13 2 -14Z',base))
     }
     if(t===0&&!rare){dot(2,-16,3,silk)}
     else if(t===11)mask(0,-10,.86);
     else if(t===3||t===8||t===9||rare)crown(0,-14,.83);
     else jewel(0,-15,t>=4?6.2:4.8,gem);
     if(t>=4||k===4||rare){
       jewel(0,20,5.4,gem);
       if(k===4||rare)both(()=>dot(9,16,3,accent))
     }
     if(t===7)both(()=>p('M8 6L20 0L14 11L18 10L8 20Z',light));
     if(t===10)both(()=>p('M9 -5Q23 0 13 19L14 10Q7 13 9 -5Z',gem));
   }
   function glove(){
     c.rotate(.36);c.scale(.87,.87);
     if(t===9||rare)both(()=>feather(13,10,.03,.9));
     if(t===10||t===11||t===6){
       both(()=>p('M13 15L25 11L21 8L29 0L23 -2L27 -14L14 -9Z',metal))
     }
     if(t===8)both(()=>p('M9 13Q24 16 22 -6L28 0Q30 -11 19 -21Q21 -10 13 -7Z',base));
     const casing=gradient(-17,-16,17,18,light,base,shade);
     p('M-18 -8L-14 -16L8 -16L17 -8L18 4L11 15L13 24L-13 25L-12 16L-20 6Z',casing,ink,2.7);
     for(let i=0;i<4;i++){
       const x=-17+i*8.9,dy=[-16,-21,-20,-15][i]-(k===1||k>=3?2:0);
       at(x,dy,0,1,()=>{
         if(t===7||t===10||t===11)p('M0 4L6 -8L10 4Z',t===10?gem:light);
         else if(k===4)p('M-1 4L2 -4L8 -4L11 4Z',gold,ink,1.7);
         p('M0 4L3 0H8L10 4L9 17L1 18L0 14Z',gradient(1,0,9,16,light,base,shade),ink,1.85);
         p('M2 6L5 3H8',null,light,1.6);
         if(k>=2||t>3)p('M1 11L9 10',null,ink,1.6);
         if(t===2||t===5||t===9||make===2)dot(5,6,2.25,gold,ink,1)
       })
     }
     // Folded thumb overlaps the first two knuckles.
     p('M-20 -1Q-18 -8 -11 -7L4 -4Q10 -1 4 5L-5 5L-8 12L-16 10L-21 5Z',base,ink,2.4);
     p('M-17 -2L-12 -4L-6 -2L-7 3H-15Z',light,null);
     if(t===1||t===3||t===5||k===2||k===4)ribbon(-12,12,.44,.8);
     const left=k===0?12:16,high=k===3||k===4||rare?28:24;
     p(`M-${left} 11L${left} 8L${left+1} ${high-3}L-${left} ${high}Z`,t===0?silk:metal);
     p(`M-${left-1} 14L${left-2} 11M-${left-1} ${high-3}L${left-2} ${high-6}`,null,light,1.9);
     if(t===1)both(()=>p('M-1 19Q-7 6 -19 6Q-16 20 -1 19Z',base));
     if(t===2||t===6)both(()=>p('M2 22L4 10L10 4L16 10L14 19Z',gold));
     if(t===3||t===9)both(()=>p('M0 20Q6 4 17 4L12 11L20 10Q13 22 0 20Z',light));
     if(t===4||t===5){
       dot(0,14,11,shade,gold,2);
       if(t===5)p('M-11 16Q-7 1 10 10Q-1 11 0 20Z',light);
     }
     if(t===11||t===10)mask(0,12,.98);
     else if(t>=7||rare)crown(0,17,1.15);
     else if(t>0||q>0||k>2)jewel(0,16,t>=3?7:5,accent);
     if(k===1||k===4)both(()=>dot(11,17,2.2,light));
     if(k===4)both(()=>p('M8 23L13 19L20 20L15 26L10 28Z',gold,ink,1.5))
   }
   c.save();c.lineCap=c.lineJoin='round';
   if(type==='sword')sword();
   if(type==='talisman')talisman();
   if(type==='bow')bow();
   if(type==='glove')glove();
   c.restore();
   if(q>=2||make===3){
     c.save();
     if(q>2||rare)shine(-20,-17,rare?4.6:3.7);
     shine(21,15,3.4);
     if(q===4||rare)shine(19,-20,4.4);
     c.restore()
   }
 }
 window.Weapon18={draw}
})();
