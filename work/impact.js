'use strict';
const Victory=(()=>{
 let still=null,scene=null;
 function offer(title,lines,action,fn){
  sc.result={result:true,title,lines,action,fn,alt:'留在原地',altFn:back};
  sc.done=true;sc.delay=0;sc.marks=[];sc.shots=[];for(const m of sc.mobs)m.hp=0;
  shake=hurtTint=fog=stopTime=0;p.buffer=0;save()
 }
 function show(){
  if(!sc.result||menu)return;
  dialog=sc.result;menu='talk';keys={};clicks=[];notices=[];shake=hurtTint=fog=stopTime=0;scene=null
 }
 function hud(){
  if(sc.result)btn(490,102,300,41,'留场拾取中　·　F 查看战果',show,'jade',17)
 }
 function backdrop(){
  if(menu!=='talk'){scene=null;world();return}
  if(!still||still.width!==canvas.width){still=document.createElement('canvas');still.width=canvas.width;still.height=canvas.height;scene=null}
  if(scene!==dialog){
   shake=hurtTint=fog=stopTime=0;world();still.getContext('2d',{willReadFrequently:true}).drawImage(c.canvas,0,0);scene=dialog
  }else c.drawImage(still,0,0,W,H)
 }
 return {offer,show,hud,backdrop}
})();
const Impact=(()=>{
 const recent=new WeakMap();
 function mark(m,v,strong){
  const old=recent.get(m),grade=strong?2:1;
  // Combine simultaneous arrows of the same grade without hiding a super-critical.
  if(old&&old.t<.115&&old.grade===grade&&old.hits<6&&sc.floats.includes(old)){
   old.msg+=v;old.hits++;return
  }
  const y=m.y-(m.boss?195:m.elite?165:147);
  let yy=y;
  for(let i=0;i<3&&sc.floats.some(a=>a.grade&&Math.abs(a.x-m.x)<115&&Math.abs(a.y-yy)<48);i++)yy-=51;
  const a={grade,x:m.x,y:yy,msg:v,t:0,hits:1};
  recent.set(m,a);sc.floats.push(a)
 }
 function number(a){
  const q=Math.min(1,a.t/.16),pop=1+(1-q)**2*(a.hits>1?.23:.17);
  const drift=(a.dir||1)*Math.min(1,a.t*3)*9;
  center(a.msg,a.x+drift,a.y-6*q,a.size*pop,a.hits>1?'#ffda8b':a.color,true,4)
 }
 function paint(a){
  const strong=a.grade===2,hue=strong?'#ff4630':'#ffb02b',u=Math.min(1,a.t*6),pop=1+(1-u)**2*(strong?.32:.22);
  c.save();c.translate(a.x,a.y);c.scale(pop,pop);c.rotate(strong?-.13:-.08);
  c.fillStyle='#230f20';c.beginPath();
  for(let i=0;i<44;i++){let k=i*.1428,r=i%2?17:27+14*Math.sin(i*3.48);c.lineTo(-19+Math.cos(k)*r*1.33,Math.sin(k)*r*.82)}
  c.closePath();c.fill();
  for(let i=0;i<7;i++){
   const d=2.5+i*.25,rad=27+u*(12+i*3);
   line(-14+Math.cos(d)*rad,Math.sin(d)*rad,-14+Math.cos(d)*(rad+14),Math.sin(d)*(rad+14),hue,2)
  }
  c.shadowColor=hue;c.shadowBlur=0;
  const ink=c.createLinearGradient(0,-21,0,22);
  ink.addColorStop(0,strong?'#ffdeb0':'#fffad7');ink.addColorStop(.4,strong?'#ff6145':'#ffd032');ink.addColorStop(1,strong?'#ef1516':'#ff8e18');
  txt(strong?'杀':'煞',-20,-1,strong?57:49,ink,'center',false,'"KaiTi","STKaiti",serif',3);
  c.shadowBlur=0;txt(a.msg,7,4,strong?33:27,strong?'#fff3da':'#ffed86','left',true,sans,5);c.restore()
 }
 function frozen(m){
  c.save();c.translate(m.x,m.y);c.globalAlpha=Math.min(.8,m.chill*2);
  for(let i=-2;i<=2;i++){
   const x=i*13,h=(m.boss?25:60)-Math.abs(i)*6;
   c.beginPath();c.moveTo(x-10,0);c.lineTo(x+i*5,-h);c.lineTo(x+11,0);c.fillStyle='#58c9ff88';c.fill();
   line(x-9,-2,x+i*5,-h,'#defaff',2);line(x+3,-3,x+i*5,-h,'#7bf7ff',1)
  }c.restore()
 }
 return {mark,paint,frozen,number}
})();
