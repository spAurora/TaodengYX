'use strict';
// 2.7 持续心法。时间、朝向、位置均来自传入的场景，不生成战斗实体。
window.Aura27=(()=>{
 const {PI,sin,cos,floor,min,max}=Math,tau=2*PI;
 const colors=[
  ['#42f9d0','#148096'],['#ffce68','#914831'],['#69ffa7','#177268'],['#a5deff','#5862db'],
  ['#5de6ff','#2650b4'],['#ffc350','#cc452a'],['#dda5ff','#6833bd'],['#ff763c','#943245'],
  ['#ffe064','#ac5331'],['#7cffe2','#156e87'],['#72d3ff','#354eb4'],['#ff9146','#bc3f2b'],
  ['#ffcf85','#485e84'],['#ff7853','#aa273d'],['#55cfff','#175397'],['#ff6098','#932754']
 ];
 const silk='#fffad5',ink='#182135',paths=new Map();
 function emblem(c,L,n,t,full){
  const [lit,base]=colors[n],v=sin(t*3),w=sin(t*5),pulse=(1+v)/2;
  function path(d,f,s,width=1.25){
   let a=paths.get(d);if(!a){a=new Path2D(d);paths.set(d,a)}
   if(f){c.fillStyle=f;c.fill(a)}
   if(s){c.lineWidth=width;c.strokeStyle=s;c.stroke(a)}
  }
  function oval(x,y,rx,ry,f,s,angle=0,width=1){
   c.beginPath();c.ellipse(x,y,rx,ry,angle,0,tau);
   if(f){c.fillStyle=f;c.fill()}
   if(s){c.strokeStyle=s;c.lineWidth=width;c.stroke()}
  }
  function mirror(fn){for(let i=-1;i<=1;i+=2){c.save();c.scale(i,1);fn(i);c.restore()}}
  function spark(x,y,r=5){L.star(c,x,y,r,.2*w,silk,.84)}
  switch(n){
   case 0: // 踏波
    c.rotate(-.09*v);
    path('M-22 7Q-8 11 -4 -3C1 -18 16 -14 15 -4Q9 -11 7 -3Q7 9 18 7Q1 18 -22 7Z',base,lit);
    path('M-18 6Q-6 9 -3 -5Q6 -20 15 -6Q7 -12 3 -4Q-2 9 -18 6M-8 9Q2 13 7 7Q3 14 -8 9',silk);
    oval(9+5*v,-13+3*w,4,1.6,lit,silk,-.6);
    oval(-4,-12-3*v,1.5,2.8,silk,null,.45);
    c.translate(5*v,0);path('M-23 12Q-1 17 18 11M-15 16L4 17',null,lit);break;
   case 1: // 藏锋
    c.translate(0,-2*v);
    path('M-21 10L-11 -6L-6 0L1 -15L7 -2L12 -8L19 10L0 15Z',base,lit);
    path('M-19 9L-11 -6L-13 6L1 -15L-3 11L12 -8L10 6Z',lit);
    path('M-2 -14L-1 -22L1 -22L2 -14L7 -16V-12H2L0 6L-2 -12H-7V-16Z',silk,ink,1);
    mirror(i=>{c.translate(14,i*4*w);path('M0 -9L2 -12L0 -16L-2 -12Z',lit)});break;
   case 2: // 青萍诀
    mirror(()=>{
     c.rotate(v*.13);
     path('M0 9Q9 -2 21 2Q16 13 0 9',base,lit);
     path('M0 7Q-2 -6 14 -12Q15 4 0 7',lit,silk);
     path('M0 6L12 -8L6 4Z',base);
    });
    path('M0 5Q-11 -4 0 -19Q11 -4 0 5',silk,lit);
    oval(0,-7,2.5,6,lit);spark(0,5,6+3*v);oval(0,13+v,13-4*v,2,null,lit);break;
   case 3: // 白虹照胆
    c.rotate(.28+.08*v);
    if(full)mirror(()=>{c.rotate(.33+.08*v);path('M-2 7L0 -19L2 7Z',base,lit)});
    path('M0 -26L4 -16L2 8H-2L-4 -16Z',silk,base);
    path('M0 -24L3 -16L2 6L0 6Z',lit);
    path('M-9 4L-2 7L0 4L2 7L9 4L7 9L2 10L1 19H-1L-2 10L-7 9Z','#ffc166',ink,1);
    spark(1,-5-11*v,7);
    if(full)path('M-11 10Q-24 -3 -5 -14M9 -5Q22 -10 11 -16',null,'#fccaff');break;
   case 4: // 涌泉
    oval(0,14,15+2*v,3,null,lit);
    path('M-10 11Q8 5 -4 -8Q-7 -13 2 -20Q-1 -12 5 -9Q19 6 -10 11Z',base,lit);
    path('M-4 9Q16 5 2 -11Q22 5 -4 9Z',silk);
    mirror(i=>{c.translate(11,3*w*i);oval(0,-6,2.4,3.4,base,silk);oval(5,-12,1.3,2,lit)});
    c.translate(v*3,0);path('M-14 -8Q-13 7 -1 11Q-11 4 -14 -8Z',lit);break;
   case 5: // 明烛
    c.rotate(v*.13);c.translate(0,-3);
    path('M-6 -11L0 -18L6 -11M0 9V17',null,lit,2);
    path('M-8 -11H8L12 -4L9 8L5 11H-5L-9 8L-12 -4Z',base,lit);
    path('M-8 -10H8L6 8H-6Z',lit);
    path('M-7 -12H7M-7 10H7',null,ink,3);
    c.save();c.scale(1,1+.12*w);path('M0 6Q-7 3 0 -4L2 -9Q9 5 0 6',silk);c.restore();
    c.translate(0,14);c.rotate(.24*w);path('M0 -2L3 10H-3Z',lit);oval(0,-1,2,2,silk);break;
   case 6: // 替身符
    c.rotate(v*.23);c.translate(0,-1);
    mirror(i=>{c.rotate(w*i*.22);path('M2 -5L16 -9L14 0L7 1L10 14L2 17L0 6Z',lit,base)});
    path('M-6 -6L0 -3L6 -6L4 6L0 10L-4 6Z',silk);
    path('M-7 -14L-4 -20L6 -18L7 -10L0 -5L-6 -8Z','#fff1ff',base);
    path('M-3 -13L-2 -11M3 -13L2 -11M-5 -5L4 4M5 -5L-3 3',null,base,1.6);
    spark(0,1,3+2*pulse);break;
   case 7: // 丹炉借火
    mirror(()=>{path('M6 3L17 -1L15 6L10 7M6 11L9 17',null,'#ffca69',3)});
    path('M-11 1H11Q15 15 0 15Q-15 15 -11 1Z',ink,'#ffca69');
    path('M-12 1L0 -5L12 1Z',base,lit);
    oval(0,7,5,4,lit);spark(0,7);
    c.scale(1,1+.12*w);c.rotate(v*.11);
    path('M0 0Q-11 -2 -8 -15L-4 -10Q2 -17 -1 -24Q11 -15 6 -8L10 -11Q10 -1 0 0',lit,'#ffbf46');
    path('M0 0Q-6 -2 2 -13Q7 -2 0 0',silk);break;
   case 8: // 凝神
    oval(0,0,14,14,null,lit);
    c.save();c.rotate(.32*v);for(let i=0;i<4;i++){c.rotate(PI/2);path('M0 10V18',null,silk,1.7)}c.restore();
    c.scale(1,.84+.16*w);
    path('M-15 0Q-1 -16 14 -4L21 -10L16 1Q-1 15 -15 0',base,lit);
    path('M-11 0Q-1 -10 13 -1Q-1 10 -11 0',silk);
    oval(2*v,0,4.3,6,ink,lit);spark(2*v,-1,4);break;
   case 9: // 飞燕步
    path('M-25 6Q-13 7 -6 3M-18 10Q-6 12 8 6',null,lit);
    c.rotate(-.23+.13*v);
    c.save();c.scale(1,.55+.44*sin(8*t));
    path('M-4 0Q-13 -13 -19 -18Q-2 -16 4 -2L7 -1Q4 16 -15 18Q-4 9 -4 0',base,lit);
    path('M-6 -4L-16 -15L-6 -10M-3 9L-12 16L-3 13',silk);c.restore();
    path('M-18 -5L-6 -2Q6 -3 8 -6Q13 -8 16 -4L21 -3L15 -2Q8 4 -3 2L-19 8L-11 1Z',ink,lit);
    path('M-5 1Q8 1 13 -3Q10 5 -5 1',silk);oval(12,-4,1,1,silk);break;
   case 10: // 烟蓑
    c.rotate(.32+.1*v);
    path('M0 -17V13Q0 20 -5 15',null,silk,2);
    path('M-20 -1Q-17 -11 0 -14Q16 -11 20 -1Q14 -4 9 0Q3 -4 0 0Q-5 -3 -10 0Q-15 -3 -20 -1Z',base,lit);
    path('M-10 -1Q-9 -8 0 -14Q8 -10 10 -1M0 -14V-2',null,silk);
    mirror(i=>{c.translate(16,i*2*v);path('M-3 4V10M0 1V5',null,lit);oval(-3,12,1.4,2,silk)});break;
   case 11: // 贯日满弓
    oval(-2,0,10+pulse,10+pulse,base,lit);
    oval(-2,0,7,7,'#ffd252');
    c.rotate(-.33);path('M-5 -20Q19 0 -5 20Q11 0 -5 -20',lit,silk);
    c.translate(-4*pulse,0);path('M-16 0H15L13 -4L23 0L13 4L15 0',silk,silk,1.6);
    path('M-18 -4L-10 0L-18 4',null,lit,2);
    spark(15,0,6+3*v);break;
   case 12: // 铁衣
    path('M-13 -12L0 -19L13 -12L16 6L0 18L-16 6Z',ink,lit);
    for(let i=0;i<3;i++){
     c.save();c.translate(0,5-7*i+(1-i)*v);c.scale(1-i*.08,1);
     path('M-16 0L-13 -9L0 -2L13 -9L16 0L0 8Z',base,lit);
     path('M-11 -5L0 0L0 5L-12 -1',silk);
     oval(10,-1,1.5,1.5,lit);c.restore();
    }
    path('M0 -14L6 -5L0 4L-6 -5Z',lit,ink);
    spark(0,-6,5+3*v);break;
   case 13: // 鼓劲
    c.rotate(-.22);
    for(let i=0;i<2;i++){
     c.save();c.translate(i?-7:8,-3);c.rotate((i?-1:1)*(.6+.65*(i?w:-w)));
     path('M0 3V-15',null,silk,2);oval(0,-14,3,3,lit,silk);c.restore();
    }
    path('M-14 1Q-17 6 -13 12Q0 21 13 12Q17 6 14 1Z',base,'#ffd167');
    path('M-11 7L-5 14L0 9L6 14L11 7',null,lit,2);
    oval(0,1,14,6,'#ffe6ac',ink);oval(0,1,9,3+v,null,lit);
    if(full)oval(0,1,17+3*w,8+2*w,null,lit);
    spark(w*8,-2,6);break;
   case 14: // 调息
    c.rotate(1.7*t);c.scale(1+.08*v,1+.08*v);
    oval(0,0,14,14,base,silk);
    path('M0 -14A14 14 0 0 0 0 14A7 7 0 0 0 0 0A7 7 0 0 1 0 -14',lit);
    oval(0,-7,2.7,2.7,silk);oval(0,7,2.7,2.7,base);
    for(let i=0;i<2;i++){c.rotate(PI);path('M-18 2Q-18 -16 3 -19Q-14 -15 -18 2',silk);oval(7,-18,1.4,1.4,lit)}break;
   case 15: // 赤脉周天
    c.scale(.9+.1*pulse,.9+.1*pulse);
    path('M0 -21C4 -10 13 -3 12 5C10 19 -9 19 -12 5Q-14 -1 0 -21Z',base,lit,2);
    path('M0 -18L6 2L0 13L-7 3Z',lit);
    path('M-1 -6L0 5L-5 3Z',silk);
    c.rotate(.34*w);oval(0,2,19,5,null,silk,-.38);spark(16,-3,5);spark(0,3,6+v*3);break;
  }
 }
 // Ribbon traces ride above the boots. Both endpoints and dust use local time.
 function pin(c,L,k,side,row,count,t,full){
  const pair=count>2&&(count===4||side===-1);
  const z=t*2.3+side*1.1+k,drift=sin(z);
  // Keep the envelope stable when turning. Sword and staff need extra clearance.
  const x=(k<4?84:k<8?76:68)+4*cos(.8*z);
  const y=(pair?(row?-36:-78):(k===0?-34:-55))+3*drift;
  const lit=colors[k][0],size=(pair?.74:count>1?.9:1)*(full?1:.84);
  c.save();c.scale(side,1);
  if(full){
   c.save();c.globalAlpha*=count>2?.42:.62;
   const x1=x*.78,x2=x+13+6*drift;
   c.beginPath();c.moveTo(20,-14);c.bezierCurveTo(x1,-17,x2,y+17,x,y);
   c.bezierCurveTo(x2-4,y+20,x1,-20,20,-14);c.fillStyle=lit;c.fill();
   const a=t*.83+k*.37+side*.18,u=a-floor(a),m=1-u;
   L.star(c,m*m*m*20+3*m*u*(m*x1+u*x2)+u*u*u*x,
    m*m*m*(-14)+3*m*u*(-17*m+u*(y+17))+u*u*u*y,
    5*sin(PI*u),.7*drift,silk);
   c.restore();
  }
  c.translate(x,y);c.scale(size,size);
  if(full)L.glow(c,0,0,34,30,lit,.4+.06*drift);
  if(full)for(let i=0;i<(count>2?3:6);i++){
   const a=t*(.63+.08*(i%3))+i*.3819+.04*z,u=a-floor(a);
   const dx=(15+10*sin(i*19+z*.5))*(i%2?-1:1),dy=(.5-u)*48*(k===10?-1:1);
   const r=sin(PI*u);
   if(i%3===0)L.star(c,dx,dy,4*r,z*.24,lit,.95*r);
   else{
    c.save();c.globalAlpha*=r;c.translate(dx,dy);
    c.rotate(k===10?.2:i+.45*z);
    c.fillStyle=i%2?lit:silk;c.fillRect(-1,-2,1.8,k===10?7:3.5);c.restore();
   }
  }
  c.rotate(.055*drift);emblem(c,L,k,t+.22*side,full);c.restore();
 }
 function draw(c,p,time,list,preview=false){
  const L=window.Luster27;if(!L||!list?.length)return;
  const quality=L.quality();if(!quality)return;
  const job=p.job|0;if(job<0||job>3)return;
  let bits=0,count=0;
  for(const a of list){
   const index=a.id-21;
   if(index>=0&&index<4&&!(bits&1<<index)){bits|=1<<index;count++}
  }
  if(!count)return;
  c.save();c.translate(p.x,p.y);c.lineCap='round';c.lineJoin='round';
  const full=quality>.5;
  c.globalAlpha*=(full?1:.85)*(preview?min(1,max(0,(time-.48)*2.9)):count>2?.84:.94);
  let pos=0;

  for(let i=0;i<4;i++)if(bits&1<<i){
   const kind=job*4+i;
   pin(c,L,kind,pos%2?1:-1,pos>1,count,time,full);
   if(count===1)pin(c,L,kind,1,false,1,time,full);
   pos++;
  }
  c.restore();
 }
 return Object.freeze({draw});
})();
