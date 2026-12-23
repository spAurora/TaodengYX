'use strict';
// Paint supports into the same terrain strips as the walkable platform tops.
// The central opening is kept empty so enemies remain readable on the lower road.
const Vista=(()=>{
 const tones=['#203e48','#244444','#483629','#203b42','#172245','#1a4155','#442d35','#243552','#4f2026','#263044','#173045','#451e34'];
 function back(){
  if(sc.room>3&&sc.room!==10||sc.lift>1080)return;
  const z=sc.zone,r=sc.room,cam=sc.cam,seed=z*31+r*13+sc.branch*31,shade=tones[z];
  c.save();
  if(sc.branch){rect(-10,-10,1300,590,grad(0,0,525,sc.branch===1?'#21133670':'#620e273d','#17122a22'))}
  else if(r===1)rect(-10,-10,1300,590,grad(0,0,570,'#29104752','#7995a121'));
  else if(r===2)rect(-10,-10,1300,590,grad(0,0,570,'#13172f59','#c5e4bf20'));
  // Individual groups of tall silhouettes pass behind the player at a different speed.
  const shift=(r===3?0:cam*.355)+seed*139,step=1108;
  for(let j=Math.floor(shift/step)-1;j<=Math.floor((shift+W)/step)+1;j++){
   const x=j*step-shift+Math.sin(j*43)*226;
   if(x< -321||x>1601||j%7===2)continue;
   const k=(j*11+seed)%5,f=.74+.18*Math.sin(j*11.8+z);
   c.save();c.translate(x,G);c.scale(j%2?f:-f,f);c.globalAlpha=.48;
   if(z===2||z===3){
    for(let i=0;i<24;i++){
     const x=i*8,y=-131-74*Math.sin(j*5+i*.38)-12*(i%5),u=x+36*Math.sin(j+i*.21+live*.58);
     line(x,0,u,y,shade,3);
     c.save();c.translate(u,y);c.rotate((x-u)*.013);
     if(z===3&&i%7===1){ellipse(0,0,48,11,shade);line(-39,1,35,1,'#ccb0787a',2)}
     else{ellipse(0,0,i%2?4:6,z===2?24:17,i%3?shade:'#cf9959')}
     c.restore()
    }
   }else if(z===7||z===9){
    for(let n=0;n<3;n++){
     c.save();c.translate(n*115,0);c.scale(.74+n*.13,.69+Math.sin(j+n)*.22);
     line(0,0,9,-402,shade,16);
     for(let b=0;b<10;b++){
      const y=-360+b*32,w=36+b*8;
      c.fillStyle=shade;c.beginPath();c.moveTo(0,y-58);
      c.quadraticCurveTo(-18,y-19,-w,y+8);c.lineTo(-34,y+13);c.lineTo(-49,y+18);c.lineTo(12,y+6);c.lineTo(w,y+9);
      c.quadraticCurveTo(36,y-14,0,y-58);c.fill();
      if(z===7)line(-w*.91,y+6,-w*.23,y-21,'#d7e2ec9d',6)
     }
     c.restore()
    }
   }else if(z===5||z===8&&k%2){
    for(let i=0;i<6;i++){
     const x=i*34,h=248+96*Math.sin(3*j+i*7);
     c.save();c.translate(x,-h);
     if(z===5){
      c.beginPath();c.moveTo(3,h);c.quadraticCurveTo(-57,h*.27,65,0);c.quadraticCurveTo(-12,h*.4,22,h);
      c.fillStyle=shade;c.fill()
     }else{
      line(0,h,0,-118,shade,7);for(let b=-89;b<h;b+=32){
       c.beginPath();c.ellipse(0,b,10,17,0,0,Math.PI*2);c.lineWidth=7;c.strokeStyle=shade;c.stroke()
      }
     }c.restore()
    }
   }else if((z===0||z===10||z===11)&&k!==0){
    const h=210+89*Math.sin(13*j);
    for(let n of [-1,1]){
     line(n*101,0,n*101,-h,shade,14);line(n*119,4,n*38,-h*.56,shade,8)
    }
    for(let i=-5;i<=5;i++){
     const a=i*20,y=-h+74-2.7*i*i;
     line(a,y,a+20,-h+74-2.7*(i+1)*(i+1),shade,3);
     if(i%2===0)continue;
     line(a,y,a,y+39,shade,2);
     if(z===0){rect(a-8,y+22,16,37,'#dfc88b');rect(a-2,y+26,4,19,'#8b3439')}
     else{ellipse(a,y+38,12,18,z===10?'#74d9be':'#eb6544');rect(a-9,y+19,18,5,shade)}
    }
   }else if(z===1){
    for(let n=0;n<5;n++){
     c.save();c.translate(n*27,0);c.rotate(Math.sin(n*13+j*9)*.19);
     const h=220+Math.sin(n+j*2)*70+(z===1?250:0);
     for(let b=0;b<h;b+=50){
      rect(-5,-b-48,10,50,shade);rect(-7,-b-49,14,3,'#16232e');
      if(b>106){
       for(let k=0;k<4;k++){
        c.save();c.translate(1,-b-40);c.rotate(.68*k+b*1.8);
        c.fillStyle=shade;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(22,-14,62,0);c.quadraticCurveTo(32,-5,0,0);c.fill();c.restore()
       }
      }
     }
     c.restore()
    }
   }else if([4,5,6,8].includes(z)){
    for(let i=0;i<7;i++){
     let a=i*26,h=105+120*Math.abs(Math.sin(j*7+i*12))+(i===2?128:0);
     c.fillStyle=shade;c.beginPath();c.moveTo(a-55,0);c.lineTo(a-4,-h+35);c.lineTo(a+30,-h);c.lineTo(a+22,-h+84);c.lineTo(a+43,0);c.fill();
     line(a-3,-h+35,a+30,-h,'#a3b5c042',3)
    }
   }else{
    // Broken riverside pavilion, a few lit windows below a stacked roof.
    const n=2+Math.abs(j%4);c.scale(.85,.85);
    for(let k=0;k<n;k++){
     let w=103-8*k,y=-56-68*k;
     rect(-w,y-64,w*2,86,shade);rect(-w-5,y+4,w*2+10,8,'#121b26');
     for(let i=-2;i<=2;i++){
      let a=i*23;
      rect(a-8,y-38,14,36,(j+k*2+i)%7===0?(z===10?'#68c6c8':'#ff9767'):'#122133');
      line(a-2,y-38,a-2,y,shade,2);line(a-8,y-24,a+6,y-24,shade,2)
     }
     c.fillStyle='#11202b';c.beginPath();c.moveTo(-w-37,y-73);c.quadraticCurveTo(-w,y-54,0,y-109);c.quadraticCurveTo(w,y-54,w+37,y-73);c.lineTo(w+17,y-45);c.lineTo(-w-17,y-45);c.fill()
    }
    line(0,-n*68-65,0,-n*68-122,'#172637',5);
    jewel(0,-n*68-110,9,shade)
   }
   c.restore()
  }
  rect(-10,398,1300,182,grad(0,398,580,'#98bbd100',z===8?'#ac644238':'#8eabb246'));
  if(z===0&&r===0&&!sc.branch){
    const x=(live*37+607-sc.cam*.5)%1600;
    const cx=x< -90?x+1600:x,y=496+4*Math.sin(live*1.75);
    for(let i=0;i<5;i++)ellipse(cx-9*i,y+15+i*4,12+5*i,1.5,'#ebdc9b60');
    ellipse(cx,y,28,11,'#f8bd6380');ellipse(cx,y,14,11,'#fffab3');
    box(cx-16,y-25,32,25,'#efc475','#473146',4);
    for(let i=-2;i<=2;i++)line(cx+i*6,y-24,cx+i*6,y,'#ce7352',1);
    box(cx-22,y-30,44,6,'#3b242c','#241e27',1);box(cx-23,y-1,46,6,'#3b242c','#241e27',1)
  }
  c.restore()
 }
 function pier(g,a,z,r,branch){
  const x=a.x,y=a.y,w=a.w,h=576-y,k=(Math.floor(x/97)+z+r+branch)%7;
  // 短踏板只留檐口，空出下方跑道与攻击预警。
  if(r>3&&r!==10||h>180||w<206||k===6&&r!==10)return;
  g.save();g.translate(x,y);g.globalAlpha=.91;
  function fill(x,y,w,h,col){g.fillStyle=col;g.fillRect(x,y,w,h)}
  function edge(x,y,X,Y,col,size){g.strokeStyle=col;g.lineWidth=size;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()}
  function poly(path,color){g.fillStyle=color;g.fill(new Path2D(path))}
  const rock=[4,6,7,8].includes(z),wood=[1,2,3,10].includes(z);
  if(rock){
   const color=tones[z];let a=22;
   for(let pos=9;pos<w-14;pos+=42){
     if(pos>w*.26&&pos<w*.74)continue;
     const dep=pos<51||pos>w-60?h:50+Math.abs(Math.sin(pos))*63;
     g.save();g.translate(pos,12);
     poly('M-3 0L39 0L35 '+(dep*.6)+'L22 '+dep+'L4 '+(dep*.8)+'Z',color);
     poly('M-3 0L12 2L9 '+(dep*.52)+'L4 '+(dep*.8)+'Z','#b9dae22a');g.restore()
   }
  }else if(wood){
   for(let i of [19,w-19]){
     const dir=i<w/2?1:-1;
     edge(i,h*.78,i+dir*61,19,'#141a27',12);edge(i,h*.78,i+dir*61,19,'#634535',8);
     fill(i-8,19,17,h-20,'#211726');fill(i-6,20,12,h-21,'#493632');fill(i-4,20,3,h-21,'#856146');
     for(let y of [39,h-24])for(let j=0;j<4;j++)edge(i-9,y+2*j,i+9,y+2*j-2,j%2?'#927955':'#403028',1.8)
   }
   if(k<3)for(let i=0;i<7;i++){
    let px=36+Math.round((w-72)*i/6),py=29+Math.sin(i*.52)*17;
    edge(px,21,px,py+9,'#36282e',1);
    fill(px-3,py,6,16,(i+k)%2?'#c7ac77':'#b34735')
   }
  }else{
   const depth=y>430?4:7;
   g.save();g.translate(w/2,h);
   for(let j=0;j<3;j++){
    g.beginPath();g.ellipse(0,0,w*.5-23,h-27,0,Math.PI,2*Math.PI);
    g.strokeStyle=['#101925','#46404a','#695e5c'][j];g.lineWidth=[39,32,19][j];g.stroke()
   }
   for(let j=0;j<=16;j++){
    const th=j/16*Math.PI,cos=Math.cos(th),sin=Math.sin(th);
    edge((w*.5-40)*cos,-(h-46)*sin,(w*.5-4)*cos,-(h-10)*sin,'#1c2132',2);
    if(j%2===0)edge((w*.5-30)*cos+2,-(h-34)*sin,(w*.5-10)*cos+2,-(h-17)*sin,'#998975',1.3)
   }
   g.restore();
   for(let a of [15,w-15]){
    fill(a-9,14,19,h-15,'#261e2c');fill(a-7,24,14,h-24,'#48303a');fill(a-6,24,3,h-29,'#98583e');
    for(let j=0;j<3;j++)fill(a-17+j*3,h-7-j*6,34-6*j,6,j%2?'#5a5861':'#313140')
   }
  }
  g.restore()
 }
 return {back,pier}
})();
