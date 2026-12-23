'use strict';
// The ridge of each perch is exactly [x,x+w] at world y.  Nothing here
// adjusts the camera or the collision surface.
window.Perch=(()=>{
 const ink='#17192c',bronze='#b67e50',shine='#ffd898',cache=new Map();
 const tones=[
 // glint, lacquer, leaf or crystal, shade, petal
 ['#ffe7b3','#ac4541','#82b964','#32594b','#ff928e'],
 ['#d2ffb6','#217467','#9ac953','#17574a','#ffdc8a'],
 ['#ffdf88','#ad4c2c','#f6ad42','#86402f','#ff7851'],
 ['#b0ffdd','#2e716a','#64d3a2','#1e5555','#ffa3c1'],
 ['#ebd9ff','#663e92','#ce98ff','#453887','#ffacd9'],
 ['#b6ffff','#217d90','#61e2ed','#205581','#feb594'],
 ['#ffe99b','#c45134','#ffc269','#934735','#ff7756'],
 ['#e4fcff','#457198','#ace9ff','#3c6091','#fffaf4'],
 ['#ffe19f','#be4d29','#ff8a47','#882e3e','#ffd278'],
 ['#fff0ba','#426ca2','#9be1f5','#345688','#ffaf99'],
 ['#bcfff6','#1b7786','#60ddcb','#21537a','#ffda85'],
 ['#ffe5a2','#ad3542','#f47a51','#81314b','#ffb563']
 ];
 const shape=(c,d,f,s,b=1)=>{
   const p=new Path2D(d);
   if(f){c.fillStyle=f;c.fill(p)}
   if(s){c.strokeStyle=s;c.lineWidth=b;c.stroke(p)}
 };
 function rect(c,x,y,w,h,f){c.fillStyle=f;c.fillRect(x,y,w,h)}
 function oval(c,x,y,r,h,f,s,b=1){
   c.beginPath();c.ellipse(x,y,r,h,0,0,Math.PI*2);c.fillStyle=f;c.fill();
   if(s){c.lineWidth=b;c.strokeStyle=s;c.stroke()}
 }
 function ramp(c,y,h,...colors){
   const g=c.createLinearGradient(0,y,0,y+h);
   colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s));
   return g
 }
 function light(c,x,y,r,f){
   const g=c.createRadialGradient(x,y,0,x,y,r);
   g.addColorStop(0,f+'ad');g.addColorStop(.36,f+'42');g.addColorStop(1,f+'00');
   rect(c,x-r,y-r,r*2,r*2,g)
 }
 function ends(c,w,fn){
   for(let side=0;side<2;side++){
     c.save();if(side){c.translate(w,0);c.scale(-1,1)}fn(side);c.restore()
   }
 }
 function tile(c,w,col,seed){
   const cool=seed%2;
   // Lacquer frame, tapered brackets and mortises.
   ends(c,w,()=>{
     shape(c,'M9 10L10 38H26V33L36 32L65 19Z','#2d2133',ink,2);
     shape(c,'M15 20V34H23L28 29L46 23','#8a4340',bronze,1.6);
     shape(c,'M19 26V30H23L28 25H39',null,'#f0b46a',1.5);
     rect(c,10,35,15,3,ink);rect(c,10,35,15,1,bronze)
   });
   rect(c,5,10,w-10,16,ink);rect(c,7,14,w-14,10,ramp(c,14,10,'#402034','#a73d31','#64263a'));
   rect(c,9,21,w-18,1.2,bronze);
   rect(c,1,0,w-2,16,ink);
   const count=Math.round(w/14),pitch=(w-2)/count;
   const glaze=ramp(c,0,13,col[0],cool?'#54858c':'#626b8a','#24273e');
   for(let i=0;i<count;i++){
     const x=1+i*pitch;
     rect(c,x,0,pitch-.7,12,glaze);
     rect(c,x+pitch*.25,1,pitch*.21,8,'#defbfd47');
     oval(c,x+pitch*.5,12,pitch*.42,4.9,'#263549',ink,1.5);
     oval(c,x+pitch*.5,11.5,3.2,2.9,'#303047',i%3===1?bronze:'#a2c3c6',1);
     oval(c,x+pitch*.5,11.2,1.4,1.3,i%3===1?shine:'#617792')
   }
   ends(c,w,()=>{
     shape(c,'M30 19Q4 19 0 14Q-7 8 -5 -13L1 -6Q2 6 11 12Z',ramp(c,-12,30,'#87c1b9','#254160','#162338'),ink,1.8);
     shape(c,'M-4 -8Q-6 16 18 17M-2 -1Q-1 6 3 8',null,shine,1.2);
     oval(c,-4,-11,3.2,3.2,bronze,ink,1.2);
     oval(c,-5,-12,1.4,1.4,shine);
     shape(c,'M-4 -14L-7 -18L-4 -23L-1 -18Z',col[0],ink)
   })
 }
 function leaves(c,x,y,a,r,col,flower){
   c.save();c.translate(x,y);c.rotate(a);c.scale(r,r);
   for(let j=0;j<5;j++){
     c.save();c.rotate(-1.3+.69*j);
     const h=j%2?10:14;
     shape(c,`M-1 1Q-7 -7 1 -${h}Q6 -6 1 1Z`,j%2?col[3]:col[2],ink,1);
     shape(c,'M0 0L1 -9L3 -4Z','#ffffbd68');c.restore()
   }
   if(flower){
     for(let j=0;j<5;j++){
       c.rotate(Math.PI*.4);oval(c,0,-3.6,2.4,3.5,col[4],'#5e2d46',.8)
     }
     oval(c,0,0,2,2,'#ffe79e','#ab6032')
   }
   c.restore()
 }
 function bough(c,w,col,seed){
   // Crooked fork with bark and a separate, moss-covered saddle.
   c.save();
   if(seed%2){c.translate(w,0);c.scale(-1,1)}
   shape(c,`M7 7Q28 43 60 35L${w*.63} 26Q${w-42} 21 ${w-48} 43L${w-37} 36L${w-33} 29L${w-20} 27L${w-1} 7Z`,ramp(c,6,34,'#815044','#583235','#2f2034'),ink,2);
   shape(c,`M8 8L43 26Q62 34 ${w*.62} 18L${w-30} 25L${w-48} 18L42 18Z`,'#9a6245');
   shape(c,`M25 19Q55 38 ${w*.62} 19M85 17Q65 32 41 26M${w-76} 22L${w-54} 25L${w-42} 30`,null,'#402333',1.7);
   shape(c,'M40 28L23 29L14 38L1 41L11 36L16 26L30 21ZM12 9L-5 3L-13 -10L-2 -2L11 1Z','#784737',ink,1.6);
   shape(c,'M1 7L-7 -9L-4 -23M7 7L-12 -1L-21 -14M-11 -2L-21 1',null,ink,3);
   leaves(c,-6,-14,-.22,1,col,seed%3===0);leaves(c,-16,-3,-1,.86,col,true);
   const count=Math.round(w/40);
   for(let j=0;j<count;j++){
     const x=(j+.6)*w/count,y=12+(seed+3*j)%10;
     if((j+seed)%2){
       const len=24+(seed+j*17)%20;
       const tendril=`M${x} 8q-9 13 0 ${len*.6}t-4 ${len*.4}`;
       shape(c,tendril,null,ink,3.3);
       shape(c,tendril,null,col[2],1.1);
       leaves(c,x-4,len+7,3.4,.58,col,false)
     }
     leaves(c,x,y,Math.PI,.8+(j%3)*.12,col,j%3===0)
   }
   rect(c,0,-1,w,14,ink);rect(c,1,0,w-2,10,ramp(c,0,10,col[0],col[2],col[3]));
   for(let j=3;j<w-4;j+=7){
     const h=3+(j*7+seed)%6;
     shape(c,`M${j-3} 6l4 ${h} 5 -8 -6 2 -3 -2Z`,col[3]);
     rect(c,j,3,3,1.5,'#fff6ba8a')
   }
   leaves(c,w-5,1,.45,.9,col,seed%2===1);
   c.restore()
 }
 function rope(c,d){
   shape(c,d,null,ink,5);shape(c,d,null,'#926446',3);
   c.setLineDash([1.7,3]);shape(c,d,null,'#ffcc80',2);c.setLineDash([])
 }
 function bridge(c,w,col,seed){
   const sag=seed%2?28:41;
   rope(c,`M10 -19Q${w*.5} ${sag-16} ${w-10} -19`);
   rope(c,`M14 8Q${w*.5} ${sag+19} ${w-14} 8`);
   for(let n=-1;n<=1;n++){
     const x=w*.5+n*(w-28)*.25;
     shape(c,`M${x} 10V${8+(sag+11)*(n?.375:.5)}`,null,'#35282e',2.6)
   }
   ends(c,w,()=>{
     rect(c,5,-25,11,50,ink);rect(c,7,-21,7,46,'#713e32');rect(c,8,-20,2,44,'#c08054');
     shape(c,'M4 -22V-26L10 -31L17 -26V-22Z',col[1],ink,1.6);rect(c,5,-24,11,1.5,shine);
     for(let j=0;j<3;j++)shape(c,`M4 ${-18+j*3}l13 -1`,null,j===1?'#a86644':shine,2.2);
     // Suspended wind-carved stone, with an inset spiral.
     shape(c,'M-2 10H48L45 23L33 30L25 39L3 32Z',ramp(c,10,28,'#83afc7','#506580','#2a324c'),ink,2);
     shape(c,'M3 14L10 22L11 33L23 37L8 33Z','#a9c7d958');
     shape(c,'M1 16H46M11 27Q14 18 20 26Q24 16 33 20C44 26 26 34 27 26Q27 23 32 25',null,'#d2fbff9c',1.6)
   });
   rect(c,1,0,w-2,16,ink);
   let count=Math.round(w/23),d=(w-1)/count;
   for(let j=0;j<count;j++){
     const x=1+j*d,h=(j*3+seed)%4;
     rect(c,x,0,d-1.5,14+h,ramp(c,0,14,'#fed28b','#bf8251','#663338'));
     rect(c,x,7,d-1,1.5,'#61332c');
     rect(c,x+1,8,d-4,1,'#ffc473');
     rect(c,x+d*.33,3+h*.54,d*.46,1,'#7e432c92');
     oval(c,x+d*.5,11.6,1.5,1.4,bronze,ink)
   }
   ends(c,w,()=>{
     for(let i=0;i<3;i++)shape(c,`M${7+i*4} 0l-2 15`,null,i===1?'#a76137':'#efd294',2.3)
   })
 }
 function gem(c,x,y,a,h,col){
   c.save();c.translate(x,y);c.rotate(a);c.scale(h/30,h/30);
   shape(c,'M-7 2L-6 -19L1 -30L7 -20L6 1Z',col[3],ink,1.8);
   shape(c,'M-6 -19L1 -30L7 -20L0 -16Z',col[0]);
   shape(c,'M-6 -19L0 -16L-1 1L-6 1Z',col[2]);shape(c,'M0 -16L1 -30L-5 -19Z','#fff');
   shape(c,'M0 -16L-1 1M7 -20L6 -8',null,col[0],.9);c.restore()
 }
 function geode(c,w,col,seed){
   const n=Math.round(w/35),d=(w-6)/n;
   for(let j=0;j<n;j++){
     const h=20+((j+seed)*29)%19;
     c.save();c.translate(3+j*d,5);
     shape(c,`M0 0H${d}l-2 ${h-10} -${d*.55} 10 -${d*.45-5} -13Z`,ramp(c,0,h,'#5d6386','#303756','#111c33'),ink,2);
     shape(c,`M3 6H${d*.42}L${d*.45-2} ${h-2}L4 ${h-13}Z`,'#93ddff2e');
     shape(c,`M${d-3} 7l-1 ${h-18} -10 7 7 -10Z`,col[2]+'64');
     if((j+seed)%3===1){light(c,14,19,28,col[2]);gem(c,12,8,3.45,h+8,col);gem(c,18,8,2.74,h-2,col)}
     c.restore()
   }
   ends(c,w,i=>{
     light(c,0,-4,25,col[2]);gem(c,3,4,-.72,18,col);
     gem(c,4,3,-.2,(seed+i)%2?29:20,col);gem(c,6,3,.62,15,col)
   });
   rect(c,0,-1,w,14,ink);rect(c,1,0,w-2,11,ramp(c,0,12,col[0],col[2],col[3],'#20283e'));
   for(let j=0;j<n;j++){
     const x=3+j*d;shape(c,`M${x} 1l3 6 -1 4`,null,'#2d294ea1',1.2);
     rect(c,x+5,5,d*.45,1,col[0]+'99')
   }
 }
 // Ornate ends and darker lower edges keep the landing strip uncluttered.
 function flora(c,x,z,col,seed,s){
   c.save();c.translate(x,0);c.scale((seed%2?-1:1)*s,s);
   // Reed, mushroom, coral, frost bamboo, flowering bough, or glowing grass.
   if(z===4||z===8){
     for(let i=0;i<3;i++){
       c.save();c.translate((i-1)*10,1);c.rotate((i-1)*.31);
       const h=[14,25,10][i]+seed%4,rr=h*.45;
       shape(c,`M-2 1L0 -${h}L2 -${h}L2 1`,'#ecc8ab',ink);
       c.translate(0,-h);light(c,0,0,rr*1.8,col[2]);
       oval(c,0,2,rr,3,col[0],ink);
       c.scale(rr/12,rr/12);
       shape(c,'M-12 1Q-9 -15 2 -11Q10 -10 12 1Z',ramp(c,-12,13,col[2],col[3]),ink,1.4);
       for(let j=-1;j<2;j++)oval(c,j*6,-7+Math.abs(j)*3,1.8,1.5,col[0]);
       c.restore()
     }
   }else if(z===5){
     for(let d of ['M-3 2L-5 -14L4 -23V-31M-4 -11L-15 -14L-14 -20M4 -23L12 -24L14 -27','M10 0L11 -8L18 -15M11 -7L6 -13']){
       shape(c,d,null,ink,6);shape(c,d,null,'#cf686b',4);shape(c,d,null,col[4],1.4)
     }
     for(let i=0;i<5;i++)oval(c,-6+i*3,-4-i%2*3,2.3,2.3,col[0],col[3]);
   }else if(z===1||z===7){
     for(let j=0;j<2;j++){
       c.save();c.translate(j*9,0);c.rotate(j?.32:-.15);c.scale(1,j?.66:1);
       rect(c,-2,-34,4,34,ink);rect(c,-1,-33,2,33,col[3]);
       for(let i=1;i<=3;i++){
         rect(c,-2,-i*10,4,1,col[0]);c.save();c.translate(0,-i*10);
         c.scale(i%2?1:-1,1);
         shape(c,'M0 0Q15 -7 21 4Q9 3 0 0M1 0Q8 -9 13 -10Q9 -2 1 0',col[2],ink,.9);
         shape(c,'M4 -1Q10 -4 17 0',null,col[0]);c.restore()
       }c.restore()
     }
   }else if(z===2||z===6||z===9){
     for(let j=-3;j<=3;j++){
       c.save();c.rotate(j*.3);
       const h=18+((seed*3+j*7+15)%13);
       shape(c,`M-2 0L-2 -${h}L1 0`,col[2],ink,.9);
       if(Math.abs(j)<2){
         c.translate(-2,-h);c.rotate(-.3);
         for(let k=0;k<4;k++)oval(c,k%2*3-1,-k*2,1.8,2.8,col[0],col[3],.8)
       }
       c.restore()
     }
   }else{
     shape(c,'M7 0Q2 -25 -15 -30M0 -11L-16 -15M-5 -20L3 -25',null,ink,3.5);
     shape(c,'M7 0Q2 -25 -15 -30M0 -11L-16 -15',null,'#8f5840',1.5);
     leaves(c,-15,-27,-.82,.81,col,true);leaves(c,-12,-14,-1,.76,col,false);
     leaves(c,4,-23,.93,.72,col,true);leaves(c,14,-4,.74,.66,col,seed%3>0)
   }
   leaves(c,-5,-2,-.7,.72,col,false);
   c.restore()
 }
 // A deep second tier distinguishes wide rest areas from narrow footholds.
 function base(c,w,col,seed,theme){
   c.save();c.translate(w*.5,0);
   const m=w*.5-12;
   if(theme===0){
     rect(c,-m,11,2*m,28,ink);rect(c,-m+4,20,2*m-8,15,'#523039');
     for(let x=-m+10;x<m-4;x+=13){
       rect(c,x,21,4,17,'#9e4e34');rect(c,x,22,1,15,bronze)
     }
     rect(c,-m,35,m*2,2,bronze);
     shape(c,'M-29 25L0 53L29 25Z',col[1],ink,2);
     shape(c,'M-20 28L0 46L20 28',null,shine,1.5);oval(c,0,33,4,4,col[0],bronze,1.5)
   }else if(theme===1){
     const side=seed%2?1:-1;
     c.scale(side,1);
     shape(c,`M-${m} 9Q-51 24 -31 42L-49 62L-26 51L-2 65L-8 46Q35 28 ${m} 8Z`,ramp(c,10,50,'#a35b35','#362030'),ink,2);
     shape(c,'M-50 25Q-25 31 -26 46L-13 36Q6 24 57 20M-14 38L-10 51',null,'#be8051',2.1);
     leaves(c,-5,39,2,.9,col,true);leaves(c,-30,47,-2,.68,col,false)
   }else if(theme===2){
     shape(c,`M-${m} 7H${m}L${m-14} 27L33 43L-7 60L-48 40L-${m-19} 29Z`,ramp(c,9,46,'#779aaa','#2c344f'),ink,2);
     shape(c,'M-63 16L-32 37L-10 51L-41 39ZM24 40L7 42L19 15L47 14Z','#94c4c8a8');
     shape(c,'M-52 27Q-42 19 -30 27C-15 7 -4 28 -16 31Q-24 32 -20 26M-20 23Q-8 12 0 23Q9 30 28 24Q16 38 -8 27',null,'#bad5ce',1.6);
     shape(c,'M-76 16L-57 30L-26 34M44 33L51 23L83 19',null,'#252b42',2)
   }else{
     for(let i=-2;i<=2;i++){
       c.save();c.translate(i*m*.30,0);c.rotate(i*-.07);
       let h=62-Math.abs(i)*8-(seed+i+3)%4;
       shape(c,`M-22 9L-15 ${h-14}L1 ${h}L22 18Z`,ramp(c,10,h,'#4c475f',ink),ink,2);
       shape(c,`M-15 19L-12 ${h-16}L1 ${h-4}L-7 40Z`,col[2]+'79');
       if(i===1||i===-2)gem(c,1,24,3+i*.2,35,col);c.restore()
     }
   }
   c.restore()
 }
 function stoneCap(c,w,col,seed){
   const n=Math.round(w/43),d=w/n;
   rect(c,0,0,w,18,ink);
   for(let i=0;i<n;i++){
     c.save();c.translate(i*d,0);
     rect(c,1,0,d-2,15,ramp(c,0,16,col[0],'#6f8793','#334259'));
     rect(c,2,8,d-4,1,'#1221379e');
     rect(c,3,9,d-12,1,'#cbe4da99');
     if((i+seed)%3===1)shape(c,'M12 2L15 6L10 10L11 14M15 6L19 5',null,'#30354a',1.3);
     c.restore()
   }
   ends(c,w,()=>{
     shape(c,'M2 1H24L21 19L13 25L4 18Z',col[1],ink,1.4);
     shape(c,'M6 3L8 16L13 20L18 16L20 3',null,shine,1.3);
     oval(c,13,10,3,3,shine,bronze)
   })
 }
 function tuft(c,w,z,col,seed,theme){
   // Leave the central 60% entirely open for mobs, portals and the player.
   c.save();if(seed%2){c.translate(w,0);c.scale(-1,1)}
   const x=Math.min(42,w*.16);
   if(seed%4===2)leaves(c,x,-1,-.42,.91,col,true);
   else if(seed%4!==3||w>246)flora(c,x,z,col,seed,(w>210?.87:.66)+(seed%3)*.08);
   const n=Math.floor(w/17);
   for(let j=0;j<n;j++){
     const t=(j*29+seed*11)%31;
     if(t<8)continue;
     const u=4+(j+.5)*(w-8)/n;
     if(u<w*.2||u>w*.8){
       for(let k=-2;k<=2;k++){
         const h=3+(k*3+t+11)%9;
         shape(c,`M${u+k*2-2} 1l${k*3} -${h}L${u+k*2+1} 1Z`,k%2?col[3]:col[2],ink,.7)
       }
       if(t%3===0)oval(c,u-3,-8,2,2,col[4],ink,.8)
     }
   }
   if(seed%4===1||theme===1)leaves(c,w-x+4,-2,.4,.91,col,true);
   c.restore()
 }
 // Choose the nearest structurally plausible lower ledge. End points stay on
 // the ledges but hug the outer thirds so lower occupants are easy to read.
 const braceInfo=new WeakMap();
 function footing(a,arr){
   const old=braceInfo.get(a);
   if(old&&old.arr===arr&&old.n===arr.length)return old.v;
   let target=null,best=Infinity;
   for(const b of arr){
     const rise=b.y-a.y;
     const tower=a.terrace&&a.row>=1&&b.terrace&&b.site===a.site&&b.row===a.row-1&&b.step===a.step&&a.step%2;
     if(!b.highway||rise<72||rise>(tower?620:a.terrace?314:176))continue;
     if(!a.terrace&&b.route!==a.route)continue;
     const gap=Math.max(a.x-b.x-b.w,b.x-a.x-a.w,0);
     if(gap>86)continue;
     const rate=rise+gap*1.8+Math.abs(a.x+a.w/2-b.x-b.w/2)*.15;
     if(rate<best){target=b;best=rate}
   }
   let v=null;
   if(target){
     const b=target,dir=a.x+a.w/2<b.x+b.w/2?1:-1;
     const x=a.x+(dir===1?a.w-28:28);
     const left=b.x+25,right=b.x+b.w-25;
     const end=Math.abs(left-x)<Math.abs(right-x)?left:right;
     v={x,y:a.y+10,dx:end-x,dy:b.y-a.y-6,dir}
   }
   braceInfo.set(a,{v,arr,n:arr.length});return v
 }
 function brace(c,a,arr,cam,lift,z){
   const theme=a.theme|0;
   if(!a.terrace&&(a.route===3||(a.step+a.route)%3===0))return;
   const q=footing(a,arr);if(!q)return;
   const {x,y,dx:d,dy:h,dir}=q,r=dir*20;
   if(y+lift>734||y+h+lift<-10||Math.max(x,x+d)<cam-85||Math.min(x,x+d)>cam+1365)return;
   c.save();c.translate(x,y);c.lineCap='round';c.lineJoin='round';
   c.globalAlpha*=h>330?.54:a.anchor?.93:.79;
   const col=tones[z];
   if(theme===0){
     // Bracket with an inset beam running from one real deck to the next.
     const len=Math.hypot(d,h);
     const bracket=`M${-dir*43} 1L${d*58/len} ${h*58/len}`;
     shape(c,bracket,null,ink,12);
     shape(c,bracket,null,'#844c3a',7);
     c.rotate(-Math.atan2(d,h));
     rect(c,-10,0,20,len,ink);rect(c,-8,0,16,len,'#633539');
     rect(c,-6,2,3,len-3,'#ab6550');
     for(const yy of [15,len-17]){
       rect(c,-13,yy,26,13,ink);rect(c,-12,yy+1,24,2,bronze);
       rect(c,-12,yy+5,24,3,col[1]);rect(c,-11,yy+10,22,1,shine)
     }
   }else if(theme===1){
     const mid=d*.52-r;
     const line=`M0 0Q${mid+r*1.4} ${h*.26} ${mid} ${h*.51}T${d} ${h}`;
     shape(c,line,null,ink,24);shape(c,line,null,'#54363a',20);
     c.translate(-4,0);shape(c,line,null,'#905839',5);
     c.translate(7,0);shape(c,line,null,'#3c2431',3);
     shape(c,`M${mid} ${h*.53}l${-r} -8 ${-.75*r} -16`,null,ink,7);
     shape(c,`M${mid} ${h*.53}l${-r} -8 ${-.75*r} -16`,null,'#754437',4);
     leaves(c,mid-r*1.75,h*.53-24,-dir,.95,col,true);
     leaves(c,mid,h*.54,dir*1.5,.87,col,false)
   }else if(theme===2){
     const curve=`M0 0Q${d*.66-r} ${h*.58} ${d} ${h}`;
     rope(c,curve);c.translate(-dir*12,0);
     shape(c,curve,null,'#312537',3.4);
     shape(c,curve,null,'#896041',1.25);
     for(let k=1;k<5;k++){
       const t=k/5,u=1-t;
       const xx=2*t*u*(d*.66-r)+d*t*t,yy=h*(2*t*u*.58+t*t);
       c.save();c.translate(xx,yy);c.scale(-dir,1);
       shape(c,'M0 -4L19 8L12 8L15 16L0 5Z',k%2?col[1]:bronze,ink,1.1);
       shape(c,'M1 0L9 6L1 3Z',shine);c.restore()
     }
   }else{
     const mid=d*.5+r*.55;
     shape(c,`M-35 0L${mid-15} ${h*.42}L${d-27} ${h}H${d+25}L${mid+17} ${h*.44}L34 0Z`,ramp(c,0,h,'#29253b','#574563','#19203a'),ink,2);
     shape(c,`M-30 0L${mid-13} ${h*.42}L${d-24} ${h}L${d-4} ${h}L${mid} ${h*.52}L-3 0Z`,col[2]+'54');
     shape(c,`M${mid-10} ${h*.38}l9 11 -6 6 8 15`,null,col[2],1.2);
     gem(c,mid+8,h*.56,.75,24,col);gem(c,mid+10,h*.56,1.15,18,col)
   }
   c.restore()
 }
 const painters=[tile,bough,bridge,geode];
 // One static raster per visible design. Recycle even across scene changes.
 // Repaint after a renderer reset. WebView can keep the canvas object
 // alive but discard its pixels, so also check an opaque point on the lip.
 function usable(item,now){
   const g=item.ctx;
   if(!g||g.isContextLost?.()||item.dirty)return false;
   if(now<item.checkAt)return true;
   try{
     if(g.getImageData(54,44,1,1).data[3]!==255)return false
   }catch{return false}
   item.checkAt=now+240;
   return true
 }
 function surface(w,theme,z,seed,role,now){
   const k=[w,theme,z,seed,role].join('/');
   let item=cache.get(k);
   if(item){
     cache.delete(k);cache.set(k,item);
     if(usable(item,now))return item.cv
   }else{
     if(cache.size>=56){
       const first=cache.keys().next().value;
       item=cache.get(first);cache.delete(first)
     }else{
       const cv=document.createElement('canvas');
       item={cv,ctx:cv.getContext('2d',{willReadFrequently:true}),dirty:true};
       const stale=()=>{item.dirty=true};
       cv.addEventListener?.('contextlost',stale);
       cv.addEventListener?.('contextrestored',stale)
     }
     cache.set(k,item)
   }
   const {cv,ctx:g}=item;
   if(!g||g.isContextLost?.())return null;
   cv.width=Math.ceil(w)+80;cv.height=120;
   g.translate(40,44);
   paint(g,w,theme,z,seed,role);
   item.dirty=false;item.checkAt=0;
   return usable(item,now)?cv:null
 }
 function paint(c,w,theme,z,seed,role){
   const col=tones[z];
   c.lineJoin=c.lineCap='round';
   const anchor=role===5,wide=role>=2||role===0&&w>=252;
   if(wide)base(c,w,col,seed,theme);
   if(wide&&(anchor||theme>=2&&(seed+role)%3!==1))stoneCap(c,w,col,seed);
   else painters[theme](c,w,col,seed);
   if(role||seed%4!==1)tuft(c,w,z,col,seed,theme);
   if(anchor){
     ends(c,w,()=>{
       rect(c,7,-29,8,32,ink);rect(c,9,-25,4,25,bronze);
       shape(c,'M11 -42L19 -32L11 -22L3 -32Z',col[1],ink,2);
       shape(c,'M11 -39L16 -32L11 -25L6 -32Z',col[0],shine,1.4);
       rect(c,5,-19,12,3,ink);rect(c,6,-18,10,1,shine);
       light(c,11,-32,10,col[0])
     })
   }
   rect(c,0,-1,w,3,ink);rect(c,0,0,w,2,col[0]);
   rect(c,2,0,w-4,1,'#fffeeabf');
   if(role){
     rect(c,0,-2,w,2,ink);rect(c,0,2,w,1,shine);
     if(wide){
       rect(c,w*.5-36,2,72,1,'#fffceb');
       shape(c,`M${w/2-15} 3l15 8 15 -8 -15 4Z`,anchor?shine:col[0],ink,.9)
     }
   }
   ends(c,w,()=>{
     shape(c,'M0 1L6 7L13 1Z',col[1],ink);
     shape(c,'M4 1L6 4L9 1Z',shine)
   });
 }
 function chime(c,x,col,t){
   c.save();c.translate(x,14);c.rotate(.16*Math.sin(t*2)+.05*Math.sin(t*4));
   rect(c,-1,0,2,17,ink);rect(c,0,1,1,14,bronze);
   oval(c,0,10,2.6,3,col[1],ink);
   light(c,0,20,14,col[0]);
   oval(c,0,25,2.6,3,shine,ink);
   shape(c,'M-7 24C-3 20 -7 14 0 13C6 13 4 20 7 24Z','#b2682f',ink,1.5);
   shape(c,'M-4 21L-3 16L0 14L-1 21ZM-6 23H6',shine,shine,1);
   c.translate(0,27);c.rotate(.22*Math.sin(2.8*t));
   shape(c,'M-1 0Q-5 8 -4 19L0 16L3 20L2 1Z',col[1],ink);
   rect(c,-2,4,1,10,'#ffcf87');rect(c,-2,2,5,2,shine);c.restore()
 }
 // Guide is hung below the lip so both feet and enemy silhouettes stay clear.
 function guide(c,x,col,t,dir){
   const blink=1.25*Math.sin(t*3);
   c.save();c.translate(x,20);
   shape(c,'M-9 0L-8 23L0 18L8 23L9 0Z',col[1],ink,1.5);
   shape(c,'M-7 0L-6 19L0 15L6 19L7 0',null,bronze,1);
   shape(c,'M-12 -7L0 -12L12 -7V6L0 14L-12 6Z','#1d2035',ink,3);
   shape(c,'M-11 -6L0 -11L11 -6V6L0 13L-11 6Z','#112634',shine,1.35);
   light(c,0,0,11+blink,col[2]);c.rotate(dir*.7);c.translate(0,blink);
   shape(c,'M-6 -1L0 -7L6 -1L6 2L0 -2L-6 2ZM-5 5L0 1L5 5V7L0 5L-5 7Z','#fffae2');
   c.restore()
 }
 function draw(c,sc,live){
   const arr=sc.platforms,cam=sc.cam||0,lift=sc.lift||0,z=tones[sc.zone]?sc.zone:0;
   if(!arr)return;
   const now=typeof performance!=='undefined'?performance.now():Date.now();
   for(const a of arr){
     if(a.highway&&a.x+a.w>=cam-240&&a.x<cam+1520&&a.y+lift>=-630&&a.y+lift<720)
       brace(c,a,arr,cam,lift,z)
   }
   for(const a of arr){
     if(!a.highway||a.x+a.w<cam-42||a.x>cam+1322||a.y+lift< -77||a.y+lift>765)continue;
     const w=a.w,step=a.step|0,theme=a.theme|0;
     const role=a.terrace?(a.anchor?5:a.row>=0?2+a.row:1):0;
     const seed=Math.abs(z*7+step*5+(sc.room|0)+(a.route|0)*3+(role?Math.floor(a.x/127)+role:0))%12;
     const col=tones[z],t=live+seed*1.71;
     const custom=a.terrace&&Number.isFinite(a.arrow);
     const next=!custom&&a.route!==3&&arr.find(v=>v.highway&&v.route===a.route&&v.step===step+1&&v.y<a.y);
     const dx=next?next.x+next.w*.5-a.x-w*.5:0;
     const turn=custom?Math.sign(a.arrow):Math.abs(dx)>36?Math.sign(dx):0;
     const right=turn?turn>0:seed%2===0;
     c.save();c.translate(Math.round(a.x-cam)+cam,Math.round(a.y+lift)-lift);
     c.lineJoin='round';
     // Keep the collision edge visible even if a cached bitmap goes
     // transparent between probes. The full art is drawn above this line.
     rect(c,0,-1,w,3,ink);rect(c,0,0,w,2,col[0]);
     const sprite=surface(w,theme,z,seed,role,now);
     if(sprite)c.drawImage(sprite,-40,-44);
     else{c.save();paint(c,w,theme,z,seed,role);c.restore()}
     if(a.anchor||theme===0||theme===2||step%3===1)chime(c,right?18:w-18,col,t);
     if(custom?turn:next)guide(c,right?w-30:30,col,t,turn);
     for(let j=0;j<3;j++){
       const f=(t*.28+j*.33)%1,lightness=Math.sin(f*Math.PI);
       const x=9+(w-18)*((seed*.27+j*.39)%1)+6*Math.sin(t+j*2.1),y=1-32*f;
       c.save();c.globalAlpha*=lightness*.81;
       light(c,x,y,6,col[2]);rect(c,x-1,y-1,2,2,col[0]);c.restore()
     }
     c.restore()
   }
 }
 return {draw}
})();
