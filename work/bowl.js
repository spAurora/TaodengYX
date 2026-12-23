'use strict';
window.Bowl=(()=>{
 const shops=[
  {x:1000,name:'张家伞铺',cut:3,day:'张伯：怎么是热的？我娘说，底下送上来的饭一向是凉的。',eve:'伞下躲着两双脚。一双踩在地上，另一双踩着伞面。'},
  {x:1650,name:'小满茶坊',cut:5,day:'小满：劳你跑腿。隔壁那家，总问一个碗能不能拿三份饭。',eve:'茶博士倒出一碗灯油。油面朝下，一滴也没洒出来。'},
  {x:2200,name:'三更渡口',cut:7,day:'门里伸出三只手，接走同一只碗。门闩从外头锁着。'}
 ];
 // 顺时针八等分，零在三点钟。水面只颠倒上下。
 const route=[1,0,2,0,1,2],doors=[{x:2090,cut:5},{x:2200,cut:7},{x:2310,cut:1}];
 const scene=d=>d?.bowl?.step&&!d.bowl.pause;
 const night=(d,z)=>!!(z===0&&scene(d)&&d.bowl.step>=4);
 const label=d=>d?.bowl?.step?'续探河中门':d?.bowl?.done?'重游河中门':'河中门';
 function valid(d){
  const b=d?.bowl;
  if(b===undefined)return true;
  return !!b&&Number.isInteger(b.step)&&b.step>=0&&b.step<=6&&typeof b.done==='boolean'&&typeof b.pause==='boolean'&&
   Number.isInteger(b.miss)&&b.miss>=0&&b.miss<4&&(b.step===6||!b.miss)&&(b.step!==0||!b.pause)
 }
 const pull=()=>s.bowl??={step:0,done:false,pause:false,miss:0};
 const keep=()=>{save();sound('lamp')};
 function go(){
  const b=pull(),start=!b.step;
  const resume=()=>{
   b.step||=1;b.pause=false;
   enter(0,4,0,[0,1160,1200,1800,852,1120,1810][b.step]);keep()
  };
  if(start){
   say('桃花津　·　河中门',['汤圆婶：三只碗，劳你给西街三家送去。','碗沿磕掉的那一块，跟人家招牌上的一模一样。','阿铃：最后一家三更才开门。婶，您这汤圆放得住吗？'],'提篮送碗',resume,'稍后再来');
  }else{
   say('河中门　·　'+(b.step<4?'送碗':'收碗'),['阿铃：上回咱们走到'+(b.step<4?'送第'+b.step+'只碗':'收第'+(b.step-3)+'只碗')+'了。','回西街接着走。暂放竹篮也行，进度都记着。'],'回到西街',resume,'暂放竹篮');
   dialog.altFn=()=>{b.pause=true;back();toast('竹篮寄在汤圆婶家，按 Q 可续探。')}
  }
 }
 function knock(i){
  const b=s.bowl,h=shops[i],k=b.step-1;
  if(route[k]!==i){
   toast('阿铃：缺口对不上，敲错门可得赔人家一碗。','#ffd59f');return
  }
  burst(h.x,G-78,k<3?'#ffd180':'#80efdd',14);
  b.step++;keep();
  if(k===2){
   // 不在对白中间切换位置，存档此时已经可从灯下续探。
   say('第三只碗　·　三更渡口',[h.day,'更鼓一响，汤圆婶催你收碗，从伞铺那头再走一趟。','阿铃：方才这儿有扇门，对吧？你也看见了吧？'],'回西街收碗',()=>enter(0,4,0,852));return
  }
  const tip=['阿铃：剩下两家，一家在左，一家在右。','阿铃：最后一家在右手边，记住它的招牌。','','阿铃：第一只碗自己跳进篮子了。再往右走！','阿铃：第三家只剩块招牌！往右，门在水里。'][k];
  say(h.name+'　·　'+(k<3?'送碗':'收碗'),[k<3?h.day:h.eve,tip],k<3?'接着送':'沿河走',back)
 }
 function choose(i){
  const b=s.bowl;
  if(doors[i].cut!==(8-shops[2].cut)%8){
   const seen=b.miss&(1<<i);b.miss|=1<<i;
   enter(0,4,0,1810);save();sound('lamp');
   say('桥头　·　又绕回来了',[seen?'阿铃：都钉上木板了，你怎么还往里钻？':i===0?'阿铃：左脚先进去，出来两只右鞋。哪只算我的？':'阿铃：水下那位说你进了他家茅房，快跑！','刚才那扇门钉上了木板，门后还有人悄悄敲。','阿铃：倒影会上下颠倒，左边可还在左边。'],'回去再瞧瞧',back);return
  }
  const first=!b.done;
  if(first){s.gold+=120;s.ore+=3}
  b.step=0;b.miss=0;b.done=true;b.pause=false;save();sound('win');burst(p.x,G-70,'#fff2b0',24);
  say('河中门　·　添双筷子',['门后，三个纸人挤在一条船上，拿同一个碗分汤圆。','阿铃：他们给了三份碗钱。咦，篮子里怎么多双湿筷子？',first?'初次送还三只碗，得到 120 铜钱和 3 块锻石。':'这趟算老街坊串门，碗钱已经结过了。'],'回到街上',back)
 }
 function near(){
  if(sc.zone!==0||sc.room!==4||p.y<G-75||!scene(s))return null;
  const b=s.bowl;
  if(b.step===6){
   const i=doors.findIndex(a=>Math.abs(a.x-p.x)<=47);
   return i<0?null:{label:(b.miss&(1<<i))?'看封门':'试倒影门',fn:()=>choose(i)}
  }
  const i=shops.findIndex(a=>Math.abs(a.x-p.x)<=76);
  return i<0?null:{label:(b.step<4?'送碗':'收碗')+' · '+shops[i].name,fn:()=>knock(i)}
 }
 // 侧面削掉一口的青花瓷盘。缺口留深色三角，尖端朝向圆心。
 function bowl(ctx,x,y,cut,r=23){
  ctx.save();ctx.translate(x,y);ctx.rotate(cut*Math.PI/4);ctx.scale(r/22,r/22);
  ellipse(0,0,24,24,'#1c1325');ellipse(0,0,22,22,'#f9e6bd');
  ellipse(0,0,20,20,'#296594');ellipse(0,0,18,18,'#fff6d4');
  ellipse(0,0,11,11,'#88b4c2');ellipse(0,0,9,9,'#ffefc5');
  for(let j=0;j<4;j++){ellipse(4,0,3.5,2,'#286087');ctx.rotate(Math.PI/2)}
  ctx.beginPath();ctx.moveTo(23,-10);ctx.lineTo(8,0);ctx.lineTo(23,10);
  ctx.strokeStyle='#e28042';ctx.lineWidth=2;ctx.stroke();ctx.closePath();ctx.fillStyle='#1c1325';ctx.fill();ctx.restore()
 }
 function door(ctx,x,y,w,h,lit){
  box(x-w/2,y,w,h,lit?'#7e3e2a':'#192d45',lit?'#ffb259':'#8dc6bf',4);
  for(let d of [-1,1]){
   const xx=x+d*w*.232;
   box(xx-w*.21,y+5,w*.42,h-10,lit?'#493032':'#15223a','#b57b54',2);
   for(let j=-1;j<=1;j++)rect(xx+j*w*.11-3,y+9,6,h*.33,lit?'#f3ad52':'#73b6bd');
   jewel(x+d*9,y+h*.63,4,'#efbd72')
  }
  box(x-w*.57,y-5,w*1.14,9,'#512739','#efbb6c',3);
  for(let d of [-1,1]){
   line(x+d*w*.49,y+4,x+d*w*.49,y+h-2,'#a7613e',3);
   line(x+d*w*.56,y+1,x+d*w*.61,y-5,'#d2aa68',2)
  }
  line(x-w*.52,y+h,x+w*.52,y+h,'#6b4437',5)
 }
 function pool(ctx,t,b){
  const x=shops[2].x;
  // 水面只映出三道门。有人隔着水面看向行人，走近就沉下去。
  const drift=Math.sin(t*1.32)*3;
  for(let j=0;j<6;j++)ellipse(x,G-8+j*3,211-j*6+drift,21-j,'#07213642');
  ctx.save();
  ctx.beginPath();ctx.moveTo(x-209,G+5);
  for(let j=0;j<=18;j++){
   const y=G+5-8.5*j,xx=x-202+Math.sin(t*2+j)*6+j*1.8;
   ctx.lineTo(xx,y)
  }
  ctx.quadraticCurveTo(x,G-139,x+168,G-148);
  for(let j=18;j>=0;j--)ctx.lineTo(x+202-Math.sin(t*1.75+j)*5-j*1.8,G+5-8.5*j);
  ctx.quadraticCurveTo(x,G+39,x-209,G+5);ctx.fillStyle=grad(x,G-146,G+16,'#18565bcc','#06132af5');ctx.fill();
  ctx.clip();
  for(let j=0;j<13;j++){
   const v=G-140+11*j;
   line(x-214,v,x+214,v,'#529fa829',5);
   for(let a of [-1,1])line(x+157*a,v,x+(181+Math.sin(t*1.5+j)*19)*a,v,'#89e4d797',2)
  }
  for(let j=0;j<36;j++){
   const xx=x-165+j*73%294+Math.sin(t*2+j)*7,y=G-136+j*29%141;
   line(xx,y,xx+15+j%19,y,'#93ffe145',2)
  }
  for(let i=0;i<3;i++){
   const d=doors[i],y=G-127+Math.sin(t*1.9+i)*2;
   ctx.save();ctx.translate(d.x,y+109);ctx.scale(1,-1);door(ctx,0,0,83,109,false);ctx.restore();
   bowl(ctx,d.x,y+32,d.cut,24);
   if(b.miss&(1<<i)){
    line(d.x-36,y+50,d.x+36,y+90,'#cf8554',10);line(d.x+36,y+50,d.x-36,y+90,'#81412a',11)
   }
  }
  for(let j=0;j<17;j++){
   const y=G-132+8*j,xx=x-162+Math.sin(t*2.5+j)*9;
   line(xx,y,xx+301+Math.cos(j+t)*18,y,'#87e9eb23',2);
   line(xx+((j*43+t*14)%242),y,xx+32+((j*43+t*14)%242),y,'#ccfff784',1)
  }
  ctx.restore();
  const surf=G-145;
  for(let j=0;j<17;j++){
   const yo=surf+Math.sin(2.7*t+j)*1.6,xx=x-170+j*20;
   line(xx,yo,xx+21,yo,'#95ffda',1.8)
  }
  const fade=Math.max(0,Math.min(1,(Math.abs(p.x-x)-126)/135));
  if(fade>0){
   ctx.save();ctx.globalAlpha=fade*.94;
   let sx=x+Math.sin(t*.6)*8,sy=surf-6+Math.sin(t*1.5)*2;
   ellipse(sx,sy,19,12,'#06101e');
   for(let a of [-1,1]){
    ellipse(sx+7*a,sy-1,1.8,1.9,'#f9e3af');
    for(let j=0;j<3;j++)ellipse(sx+a*(27+4*j),surf-1,2.1,4.8-j*.7,'#071526')
   }
   ctx.restore()
  }
  for(let j=0;j<7;j++){
   const xx=x-177+(j*73)%354,yy=G+8+Math.sin(t+j)*5;
   ellipse(xx,yy,17,2.2,'#7cefd446');line(xx-9,yy,xx+6,yy,'#cafff095')
  }
 }
 function draw(ctx,map,t){
  if(map.zone!==0||map.room!==4||!scene(s))return;
  const b=s.bowl,k=b.step-1,aim=shops[route[k]],dark=k>=3,cx=map.cam;
  ctx.save();
  for(let i=0;i<shops.length;i++){
   const h=shops[i],x=h.x;
   if(x<cx-190||x>cx+W+190)continue;
   const gone=dark&&i===2,finished=route.slice(dark?3:0,k).includes(i);
   if(gone)pool(ctx,t,b);
   else{
    for(let side of [-1,1]){
     const px=x+side*66;
     line(px,G-195,px,G-6,'#34192b',9);line(px-2,G-195,px-2,G-6,'#9e6343',2);
     box(px-7,G-14,14,10,'#425165','#c29f79',2)
    }
    door(ctx,x,G-135,117,131,!dark||finished)
   }
   box(x-89,G-254,178,64,'#25192a','#e9ae68',9);
   box(x-85,G-250,170,56,'#392633','#865135',6);
   bowl(ctx,x-54,G-222,h.cut,23);
   brush(h.name,x+27,G-222,21,finished?mint:gold);
   if(finished)banner(dark?'已收碗':'已送达',x,G-149,mint,14)
  }
  const dir=aim.x-p.x,doorway=k===5,advice=doorway?'照水翻转缺口，选门按 F':(dark?'同样的缺口在何处？':'找招牌上同样的缺口')+'　F';
  const first=k===0&&p.x>925&&p.x<1225;
  const way=first?'西街三铺':Math.abs(dir)<(doorway?177:97)?'就在附近':dir>0?'往右走 →':'← 往左走';
  const x=cx+27,y=206;
  box(x,y,313,82,'#0d2234f5','#dda45c',9);
  bowl(ctx,x+43,y+41,aim.cut,28);
  txt('河中门　'+(dark?'收碗':'送碗')+' '+(k%3+1)+'/3',x+85,y+24,17,gold,'left',true);
  txt(way,x+300,y+24,14,mint,'right',true);
  txt(advice,x+85,y+55,16,cream,'left',false,sans,0,218);
  ctx.restore()
 }
 return {go,near,draw,valid,night,label}
})();
