'use strict';
// The shortcut illustrations stay independent of the equipment being worn.
const Deck=(()=>{
 const ink='#11172a',shine='#fff5ca';
 function emblem(index,x,y){
  c.save();c.translate(x,y);
  function d(path,fill,stroke=ink,lw=1.7){
   let a=new Path2D(path);if(fill){c.fillStyle=fill;c.fill(a)}
   if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.lineJoin='round';c.stroke(a)}
  }
  function leather(col='#c56633',hi='#ffcd70'){return grad(0,-16,17,hi,col)}
  if(index===0){
    d('M-7 -6L-11 -17L-4 -15L0 -19L6 -15L12 -17L6 -5Q28 16 6 17L-9 17Q-27 11 -7 -6Z',leather('#9c342c','#ffd46d'));
    d('M-8 -5L8 -6M-7 -8L8 -9',null,'#5c2431',3);
    d('M-8 -7L8 -8M6 -7Q11 -9 12 3',null,'#ffe58d',1.7);
    ellipse(-1,6,8,8,'#772b18');ellipse(-1,5,7,7,'#ffd55b');rect(-3,3,4,4,'#833521')
  }else if(index===1){
    c.rotate(.57);d('M0 -22L5 -13L4 7H-4L-5 -13Z',leather('#70a4be','#edffff'));d('M0 -18L0 5',null,'#4694ae',1.3);
    d('M-3 7H3V20H-3Z','#82313c');d('M-12 3L-4 6L0 3L5 6L12 3L10 10H-10Z',leather());jewel(0,7,3,'#60fff3');
    d('M0 18Q-5 22 -12 17L-10 24Q-2 25 0 18Z','#ec5539')
  }else if(index===2){
    d('M-12 3L-18 -14L-6 -8Q0 -10 7 -8L18 -14L13 3L17 6Q1 24 -17 6Z',leather('#e5b99c','#fffef0'));
    for(let k of [-1,1]){c.save();c.scale(k,1);d('M9 -6L15 -10L12 -1Z','#e17d6d',null);d('M4 4L11 0L8 6Z',ink);d('M5 8L11 5',null,'#b63121');c.restore()}
    jewel(0,-3,3,'#be3832');ellipse(0,8,2,1.6,ink)
  }else if(index===3){
    d('M-14 -5H14V15H-14Z',leather('#692a2a','#efbc6e'));rect(-10,0,20,11,ink);
    for(let i=0;i<5;i++){
      const a=i*7-17;d('M'+(a*.76)+' -14h6L'+(a+7)+' -4q-3 8 -7 0Z',i%2?shine:'#db5338')
    }
    d('M-18 11H18V16H-18Z','#ffca66');Gear.icon(c,1,7,14,'gold')
  }else if(index===4){
    c.rotate(.4);d('M-11 -14H11V15H-11Z',leather('#e4ae69','#fffae9'));
    for(let i of [-1,1]){box(-16,13*i-2,32,6,'#8a4f3b',ink,2);rect(-14,13*i-1,27,1,'#ffc277')}
    for(let i=-7;i<9;i+=5)line(-6,i,4,i,'#9a643b',1.5);
    jewel(6,7,6,'#c73430');jewel(6,7,3,'#ff9f5a')
  }else if(index===5){
    d('M-17 -13L0 -16L16 -11V15L0 13L-17 16Z','#e8b965');
    d('M-16 -14L-1 -18L12 -14V10L-1 8L-16 12Z',leather('#283968','#708fb7'));
    rect(-13,-11,5,16,'#f7ddaf');for(let i=-12;i<8;i+=5)line(9,i,15,i+2,shine,1.4);
    jewel(1,-2,6,'#acd4df');jewel(1,-2,3,'#29446e')
  }else if(index===6){
    d('M-18 -12L-5 -17L6 -11L18 -16L16 11L5 16L-6 11L-18 15Z',leather('#b6894c','#fff2af'));
    d('M-15 4L-8 -9L1 -1L8 -7L15 0Z','#4d9679',null);d('M-15 9Q-12 2 0 6T13 -4',null,'#7ed0e1',2);
    d('M3 4Q-6 -10 3 -11Q12 -10 3 4Z','#e3472a');ellipse(3,-6,2,2,shine)
  }else{
    for(let i=0;i<8;i++){c.rotate(Math.PI/4);box(-4,-18,8,10,'#bac9db',ink,2)}
    ellipse(0,0,14,14,ink);ellipse(0,0,12,12,leather('#728099','#fbf7ee'));ellipse(0,0,7,7,ink);jewel(0,0,4,'#ffc26a')
  }
  c.restore()
 }
 function shortcuts(){
  const items=[['行囊','B','bag'],['武学','C','arts'],['灵狐','V','fox'],['铁铺','U','shop'],['委托','Q','journal'],['图鉴','N','book'],['舆图','M','map'],['菜单','Esc','pause']];
  for(let j=0;j<8;j++){
   const x=(j<4?14:925)+(j%4)*86,y=621, [label,key,panel]=items[j],selected=hot(x,y,82,81,()=>openPanel(panel));
   box(x,y,82,81,grad(0,y,y+81,selected?'#a66a28':'#43546d','#162137'),selected?'#fff499':'#a9afbd',4);
   box(x+3,y+3,76,50,grad(0,y+3,y+50,'#0e1729',selected?'#7c4833':'#283346'),'#071629',3);
   line(x+4,y+54,x+77,y+54,'#8c97ab');
   emblem(j,x+43,y+29);
   txt(key,x+5,y+11,12,gold,'left',true,sans,3);
   center(label,x+41,y+66,15,selected?gold:cream,true,3);
   if(j===1&&Arts.points(s)>0||j===4&&(s.side[sc.zone]===1||s.side[sc.zone]===2&&!After.done(s,sc.zone))){ellipse(x+70,y+9,5,5,'#d94230');ellipse(x+69,y+8,2,2,shine)}
  }
 }
 function rim(x,y,w,h){
   box(x,y,w,h,grad(x,y,y+h,'#23324bf5','#0e1729ed'),'#091325',5);
   box(x+1,y+1,w-2,h-2,null,'#bcc0bc',5);
   box(x+3,y+3,w-6,h-6,null,'#626e84',4);
   for(let i of [-1,1])for(let j of [-1,1]){
    c.save();c.translate(i===1?x+3:x+w-3,j===1?y+3:y+h-3);c.scale(i,j);
    line(0,17,0,0,'#f8d496',1.6);line(0,0,19,0,'#f8d496',1.6);
    jewel(3,3,4,'#b7905e');jewel(3,3,2,shine);c.restore()
   }
 }
 function radar(){
   const a=966,y=76,w=281;
   box(a,y,w,54,'#071622','#4d6274',2);
   const span=Math.min(3300,sc.width),l=clamp(p.x-span*.5,0,sc.width-span);
   const X=x=>a+5+(x-l)*(w-10)/span,top=sc.fells?clamp(G-p.y-640,0,Math.max(0,sc.climb.peak-1240)):0,
   Y=y=>120-(G-y-top)*(sc.fells?.030:sc.climb?37/(sc.climb.peak+55):.089);
   c.save();c.beginPath();c.rect(a+3,y+2,w-6,51);c.clip();
   rect(X(sc.cam),y+3,X(W)-X(0),48,'#56789235');
   for(let v of (sc.ground22||sc.platforms)){if(v.x+v.w<l||v.x>l+span)continue;line(X(v.x),Y(v.y),X(v.x+v.w),Y(v.y),v.ledge22?v.ledge22==='branch'?'#a2f99b':'#ffb375':v.terrace?['#9ae6c2','#91d8ff','#ffda83'][v.row]||'#ab9287':v.highway?'#78d8cc':'#a4b0b2',2)}
   if(!top)line(a,121,a+w,121,'#9b8568',2);
   for(let v of sc.mobs)if(v.hp>0)ellipse(X(v.x),Y(v.y)-3,v.elite?3:1.7,v.elite?3:1.7,v.elite?'#ff5948':'#de9771');
   for(let v of sc.citizens)jewel(X(v.x),115,4,'#ffdf91');
   if(!top)for(let v of sc.ports){line(X(v.x),110,X(v.x),119,World.ready(v)?mint:'#856c73',3);jewel(X(v.x),106,4,v.tag==='岔'?'#d182ff':mint)}
   for(let v of sc.climb?.points||[])jewel(X(v.x),Y(v.y)-2,4,v.bit?gold:v.need>s.clear?muted:mint);
   for(let v of sc.lamps)if(!v.open)jewel(X(v.x),Y(v.y)-5,4,'#ffab3e');
   if(sc.chest&&!sc.chest.open)jewel(X(sc.chest.x),Y(sc.chest.y)-5,4,gold);
   if(sc.shrine)jewel(X(sc.shrine.x),Y(sc.shrine.y)-5,4,'#8dcfff');
   // Highlight the precise landing surface the collision code is using.
   const foot=!p.air&&(sc.ground22||sc.platforms).find(v=>v.y===p.y&&p.x>v.x-6&&p.x<v.x+v.w+6);
   if(foot){
     const start=X(foot.x),end=X(foot.x+foot.w),fy=Y(foot.y);
     line(start,fy,end,fy,'#112332',4);
     line(start,fy,end,fy,'#ffdf79',2.4)
   }
   const px=X(p.x),py=Math.max(y+7,Y(p.y)-6);
   ellipse(px,py,5,5,'#112332');ellipse(px,py,4,4,'#fff');ellipse(px,py,2,2,'#59efbb');
   c.restore();c.save();c.translate(-9,47);Journey.radar();c.restore();
   if(hot(954,74,304,79,()=>openPanel('map')))banner('白点是自己 · 金线是脚下踏板 · M 舆图',1088,181,mint,14)
 }
 function sign(title,sub){
   const x=503,y=13;
   c.save();
   for(let i of [535,745]){line(i,-1,i,30,'#392531',6);line(i-1,0,i-1,30,'#d4a44b',2)}
   box(x,y,274,60,grad(0,y,y+60,'#563834','#251b29'),'#231623',4);
   box(x+3,y+3,268,54,'#122a38','#dfa863',3);
   for(let dir of [-1,1]){
    c.save();c.translate(640+dir*116,y+28);c.scale(dir,1);
    for(let j=0;j<3;j++){line(-8,-6+j*6,8,-6+j*6,'#b58d57',1);jewel(0,-6+j*6,2,'#f2d892')}
    c.restore()
   }
   brush(title,640,34,26,gold,'center',2);center(sub,640,58,13,'#c4dce1');c.restore()
 }
 function towns(){
   const actions=[['集市','3','market'],['灯历','4','feast'],['竹道','5','bamboo'],['换装','6','wardrobe'],['异闻','7','traces'],['帮会','8','guild'],['矿洞','9','mine'],['原声','0','score']];
   for(let j=0;j<actions.length;j++){
     const [title,key,index]=actions[j],x=352+j*72;
     btn(x,80,68,31,(j<3?key+' ':'Alt+'+key+' ')+title,()=>openPanel(index),j===1&&Feast.active(s,sc.zone)?'gold':j<3?'jade':'normal',j<3?15:12)
   }
   
 }
 return {emblem,rim,shortcuts,radar,sign,towns}
})();
