'use strict';
// A deliberate Ctrl+↑ or Ctrl+W press gets one stronger takeoff, never another airborne charge.
const Jump23=(()=>{
 const taught=new WeakSet();
 function press(k,ctrl){
  if(k==='ControlLeft'||k==='ControlRight'){
   if(!taught.has(s)){taught.add(s);toast('按住 Ctrl 吸魂　·　再按 W 或 ↑ 大跳，空中还能再跳一次','#a2ffe4')}
   return
  }
  if(k!=='ArrowUp'&&k!=='Space'&&k!=='KeyW')return;
  const up=k==='ArrowUp',boost=(up||k==='KeyW')&&(ctrl||keys.ControlLeft||keys.ControlRight);
  if(up&&!boost&&!p.air&&sc.ports.some(a=>Math.abs(p.x-a.x)<24)&&p.y>G-90){interact();return}
  if(boost&&p.jumps>=2)return;
  p.boost23=boost&&p.jumps===0&&p.hang>0?keys:null;
  p.jumpBuffer=.14
 }
 function launch(){
  if(p.hang<=0&&p.jumps===0)p.jumps=1;
  const high=p.boost23===keys&&p.jumps===0&&p.hang>0;
  p.vy=high?-1170:p.jumps===0?-830:-758;
  p.jumps++;p.jumpBuffer=0;p.boost23=null;p.hang=0;p.air=true;
  sound('jump');burst(p.x,p.y,high?'#8affe1':'#c2feff',high?15:8,high?185:95);
  if(high){
   p.jump23={x:p.x,y:p.y,time:0,path:[{x:p.x,y:p.y,t:0}]};
   burst(p.x,p.y,'#ffe29c',6,135)
  }
 }
 function advance(dt){
  const a=p.jump23;
  if(a){
   a.time+=dt;
   if(!p.air||a.time>.71)p.jump23=null;
   else{
    const q=a.path;
    while(q.length&&q[0].t<a.time-.19)q.shift();
    if(!q.length||a.time-q[q.length-1].t>=.012)q.push({x:p.x,y:p.y,t:a.time})
   }
  }
  // Fixed-arena maps have no climbing camera. Only lift at the top of a high arc.
  if(!sc.climb&&(p.y<185||sc.lift>0)){
   const goal=Math.max(0,185-p.y);
   sc.lift=clamp(sc.lift+(goal-sc.lift)*(1-Math.exp(-dt*16)),Math.max(0,124-p.y),Math.max(0,G-p.y));
   if(sc.lift<.2)sc.lift=0
  }
 }
 function draw(){
  const a=p.jump23;if(!a)return;
  const u=a.time,f=clamp(1-u/.47,0,1);
  c.save();c.lineCap='round';
  if(f>0){
   c.globalAlpha=f;const r=33+57*(1-f);
   for(let i=0;i<2;i++){
    c.beginPath();c.ellipse(a.x,a.y-3-i*4,r-12*i,10+i*3,0,0,Math.PI*2);
    c.strokeStyle=i?'#fff4bb':'#83ffe3';c.lineWidth=i?2:3;c.stroke()
   }
   for(let j=0;j<8;j++){
    const q=j*Math.PI/4+u*3;
    jewel(a.x+Math.cos(q)*r,a.y-5+Math.sin(q)*11-(1-f)*(j%3)*26,3+2*f,j%2?'#ffda81':'#bbfffa')
   }
  }
  const trail=a.path,k=clamp((.7-u)*4,0,1);
  for(let j=0;j<3;j++){
   let last=null;
   for(const q of trail){
    const v=Math.max(0,1-(u-q.t)/.19),ang=16*q.t+j*2.094;
    const x=q.x+Math.cos(ang)*(29+9*(1-v)),y=q.y-6+Math.sin(ang)*7;
    if(last){
     c.globalAlpha=v*k*.23;line(last.x,last.y,x,y,'#4cdad6',v*12+.01);
     c.globalAlpha=v*k;line(last.x,last.y,x,y,j===1?'#ffe79a':'#d2fffc',v*3+.01)
    }
    last={x,y}
   }
  }
  c.restore()
 }
 return{press,launch,advance,draw}
})();
