// 十二境长卷。每幅有独立的天候、远山、对岸和临水景物，不参与碰撞。
;(()=>{
'use strict';
const {abs,sin,cos,PI,max,min,floor,round,pow}=Math,tau=PI*2;
// 每组依次为三段正街、守灯人、两段背街。
// 天边颜色 / 天候 / 远处轮廓 / 岸线 / 聚落 / 沿岸剪影
const settings=[
['112838 3a6266 f8b97d',
 'dba884 舟 峡 溪 宅 柳','f5a69b 花 丘 园 市 桃','91bec0 雨 峰 江 帆 桅','d87363 烟 峡 坛 塔 桃','b6cdd8 纸 崖 江 纸 柳','f4966b 灯 岭 巷 婚 结'],
['0b2530 347167 b3f1bd',
 'b3cbb3 雨 峡 瀑 楼 竹','80b986 叶 峰 坡 林 竹','dfba79 鸟 丘 溪 亭 松','68c6b8 雾 峡 坛 庙 竹','7d9fca 雾 崖 坡 林 竹','c1bd81 叶 岭 园 篾 竹'],
['362539 85544c ffc068',
 'ffb651 鸟 丘 田 仓 禾','f69768 叶 岭 溪 村 果','b4acac 雨 峡 瀑 碓 桅','dc7638 灰 峰 田 仓 旗','de9965 灯 崖 园 碓 禾','8dacc1 萤 丘 秧 村 禾'],
['241c39 684969 feb7af',
 'ef91ac 花 岭 荷 亭 柳','f6ba8c 雨 丘 江 楼 船','6eabc7 萤 峰 荷 林 柳','ffcc9e 鸟 峰 泽 庙 桃','d87c8a 雾 峡 荷 线 柳','b7a2c8 舟 崖 江 舟 桅'],
['12152f 574779 92caff',
 '7791df 雨 钟 瀑 矿 晶','8dceef 萤 洞 泽 菇 晶','c687bc 灰 柱 坡 穴 丝','be9ccb 纸 钟 坛 穴 丝','cea464 灯 洞 崖 矿 梁','9eaecd 雾 柱 泽 摊 晶'],
['092138 245269 7ce4da',
 '68cdc4 泡 礁 泽 珊 珊','71b4ff 萤 海 坛 宫 珠','a8c1a7 泡 鲸 坡 骨 骨','79e4d2 潮 海 瀑 宫 柱','eb9e83 泡 礁 崖 螺 珊','6f9ac7 潮 鲸 泽 沉 骨'],
['371f36 84403f ffb775',
 'eb9858 沙 沙 砂 帐 旗','88a9ab 鸟 崖 泽 驿 棕','ea7553 沙 壁 砂 堡 碑','b7363b 灰 峡 崖 堡 旗','cd8269 纸 壁 坡 驿 旗','be977d 沙 崖 砂 哨 碑'],
['15253e 506b8a cbdffd',
 'b0c0d7 雪 雪 坡 林 松','8bdee6 光 雪 冰 冰 晶','ffca89 雪 岭 园 村 松','b1bdff 光 峰 坛 庙 松','d3a881 烟 雪 巷 暖 松','a7bccb 雪 丘 坡 棉 松'],
['261729 79343c ff8645',
 'fa733c 火 刃 熔 桥 链','d06131 灰 崖 坡 炉 梁','c33e3b 火 峡 崖 索 链','ff8632 烟 刃 熔 炉 柱','cd8c60 灰 壁 坛 砧 梁','965d7f 烟 峰 溪 窑 链'],
['1b343c 658587 fff4b9',
 'd6deb1 鸟 浮 云 亭 松','94d6d4 雨 峰 瀑 岛 松','ffb977 光 岭 云 塔 松','f1dbaa 鸟 浮 坛 宫 鹤','9fafd6 叶 崖 云 筝 松','eea38d 光 浮 坡 阶 柱'],
['15192c 443459 6ef5d7',
 '8994b9 舟 峡 江 帆 桅','c38197 雨 岭 巷 市 结','7ec1d3 萤 峰 溪 桥 柳','9275bb 灯 崖 坛 楼 结','d9ad71 烟 丘 巷 当 旗','90bbbc 雾 峡 园 药 柳'],
['271326 672536 f45949',
 'd34e32 叶 峰 坡 庙 枫','dd8a63 烟 丘 园 楼 柱','af5955 雾 壁 坛 堡 旗','ff3724 火 刃 云 塔 枫','a28f93 纸 峡 崖 门 碑','f88c4c 灯 岭 巷 宴 结']
];
const U=1280,H=720;
let z,r,id=-1,g,S,F,L,C,D,K,weather,range,coast,town,edge,seed;
let rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296),R=(a,b)=>a+(b-a)*rand();
const has=(s,t)=>s.includes(t),water=()=>has('溪江瀑荷泽冰熔秧',coast);
function blend(a,b,t){let n=0;for(let i of [1,3,5])n=n*256+round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t);return '#'+n.toString(16).padStart(6,'0')}
function push(x,y,angle=0,w=1,h=w){g.save();g.translate(x,y);if(angle)g.rotate(angle);if(w!==1||h!==1)g.scale(w,h)}
function pop(){g.restore()}
function grad(y,Y,...q){let a=g.createLinearGradient(0,y,0,Y);q.forEach((col,i)=>a.addColorStop(i/(q.length-1),col));return a}
function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function oval(x,y,w,h,c,a=0){g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,a,0,tau);g.fill()}
function line(x,y,a,b,c,w=1){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.stroke()}
function ink(path,c,k,w=1){
 const p=new Path2D(path);if(c){g.fillStyle=c;g.fill(p)}if(k){g.strokeStyle=k;g.lineWidth=w;g.stroke(p)}
}
function halo(x,y,w,h,q,alpha=.6){
 push(x,y,0,w,h);g.globalAlpha*=alpha;let v=g.createRadialGradient(0,0,0,0,0,1);v.addColorStop(0,q);v.addColorStop(.51,q+'66');v.addColorStop(1,q+'00');rect(-1,-1,2,2,v);pop()
}
const sky={w:1730,top:240},hills={w:2420,top:420},bank={w:3360,top:570};
function layer(a,fn){
 const q=.72,w=a.w,h=H+a.top;
 if(!a.im){a.im=document.createElement('canvas');a.im.width=round(w*q);a.im.height=round(h*q)}
 const c=g=a.im.getContext('2d',{willReadFrequently:true});
 c.clearRect(0,0,a.im.width,a.im.height);
 c.save();c.scale(a.im.width/w,a.im.height/h);c.translate(0,a.top);c.lineCap=c.lineJoin='round';
 fn(w,a.top);
 // 低透明度飞白和纸粒只在换图时重绘。
 g.globalCompositeOperation='source-atop';
 for(let j=0;j<1560;j++){
  const x=R(0,w),y=R(-a.top,565);
  rect(x,y,R(1,5),R(1,3),j%3?'#060e190d':'#fffbe616')
 }
 g.restore();Raster21.mark(a.im)
}
function atmosphere(w,top){
 const night=has('灯纸光萤泡雾',weather),cave=z===4,sea=z===5;
 rect(0,-top,w,H+top,grad(-top,532,S+'ef',S+'ac',D+'78',C+'84',F+'24'));
 const x=R(385,1320),y=R(101,212);
 if(sea){
  halo(x,14,704,421,C,.7);
  for(let i=0;i<67;i++){
   const a=R(-185,w),d=R(8,80);
   push(a,-top,.27);rect(0,0,d,794,grad(0,780,'#caebe929','#d9f6ff00'));pop()
  }
  for(let j=0;j<148;j++)oval(R(0,w),R(-185,114),R(21,115),R(1,4),'#daffff21')
 }else if(cave){
  for(let j=0;j<12;j++)halo(R(-80,w),R(-144,222),R(90,300),R(124,418),j%2?C:F,.5)
 }else{
  halo(x,y,410,276,C,night?.46:.63);
  // 以细密云气区分高空、晚霞和逆光。
  for(let j=0;j<58;j++){
   const a=R(-150,w+120),b=R(-185,332);
   halo(a,b,R(57,390),R(13,67),j%3?F:C,j%3?.27:.18)
  }
  if(has('光',weather)){
   for(let i=0;i<136;i++){
    const a=i*13,y=93+31*sin(a*.017)+86*cos(a*.006);
    rect(a,y-207,13,207,grad(y-207,y,'#65e9d700','#75d9d52f','#9affe262'))
   }
  }
  // 主景已经有大月轮时只给远山染光。
  if(![0,3,7,15,17,22,23,25,27,29,31,38,39,40,42,47].includes(z*4+r)||r>=4){
   const radius=R(28,59);
   const q=night?'#ddecf1':'#ffdf9c';
   halo(x,y,radius*1.93,radius*1.93,q,.5);
   push(x,y);g.beginPath();g.arc(0,0,radius,0,tau);
   if(r===5){
    g.clip();g.beginPath();g.arc(0,0,radius,0,tau);
    g.moveTo(radius*1.22,-radius*.35);g.arc(radius*.31,-radius*.35,radius*.91,0,tau)
   }
   g.fillStyle=grad(-radius,radius,q+'e1',C+'90');g.fill('evenodd');pop();
   for(let j=0;j<9;j++)oval(x+R(-117,107),y+R(-34,57),R(32,200),R(1,6),D+'42')
  }
 }
 for(let j=0;j<240;j++){
  const a=R(0,w),b=R(-227,198);
  oval(a,b,R(.55,1.9),.9,j%5?'#fff4d767':'#fff4d7c2')
 }
 // 远山采用多个波段和碎笔，非重复贴图。
 for(let n=0;n<3;n++){
  const a=R(0,9),b=R(0,9),amp=range==='丘'?41:range==='沙'?50:89;
  g.beginPath();g.moveTo(-12,580);
  for(let x=-12;x<=w+16;x+=7){
   let y=195+64*n+amp*(cos(x*.012+a)*.49+sin(x*.004+b)+sin(x*.039+a)*.12)+R(-10,10);
   if(has('沙海',range))y=286+n*48+sin(x*.012+b)*57+sin(x*.006+a)*19;
   if(range==='壁')y=round(y/36)*36;
   g.lineTo(x,y)
  }
  g.lineTo(w+16,580);g.closePath();
  g.fillStyle=grad(105,540,blend(F,S,.46)+'b8',D+'8a',S+'00');g.fill()
 }
}
function pine(x,y,w,col,ice=false){
 push(x,y,0,w);
 line(0,4,-6,-159,col,4);
 for(let i=0;i<6;i++){
  let Y=-151+i*22,k=17+i*9;
  push(-1,Y,0,k/60,1);
  ink('M0 -23L-31 -3L-60 3L-33 9L-46 17L-1 11L37 14L25 6L59 9Q12 -5 0 -23Z',col);
  if(ice)ink('M0 -22L-33 -2L-55 1L-26 4L-3 -4L30 5L50 5L23 -4Z','#cee6f197');
  pop()
 }pop()
}
function peak(x,y,w,h,col,type){
 push(x,y,0,w/180,h/279);
 let s='M-126 83L-89 -31L-78 -114L-54 -158L-37 -246L-18 -277L8 -272L21 -251L31 -191L52 -163L63 -69L85 -38L110 83Z';
 if(has('峡崖',type))s='M-126 70L-82 -95L-71 -237L-51 -258L-41 -249L-28 -279L22 -273L39 -238L45 -155L73 -101L115 70Z';
 if(has('雪刃柱钟',type))s='M-129 61L-62 -154L-51 -126L-12 -284L22 -141L35 -168L109 61Z';
 if(type==='壁')s='M-114 94L-75 -163L-46 -171L-48 -242L-6 -271L48 -259L51 -139L78 -141L99 78Z';
 if(has('丘沙岭',type))s='M-195 23Q-55 -372 44 -250Q115 -183 190 32Z';
 const p=new Path2D(s);
 g.fillStyle=grad(-276,87,col,blend(col,F,.58),D+'21');g.fill(p);g.clip(p);
 ink('M-10 -298L12 -233L-7 -169L13 -132L-16 -72L-12 -49L-42 31L-165 46L-155 -315Z','#e5e9dc17');
 for(let j=0;j<49;j++){
  const a=R(-96,91),b=R(-268,12);
  line(a,b,a+R(-23,6),b+R(19,126),j%3?S+'40':C+'2a',R(.9,6))
 }
 if(type==='雪')ink('M-100 -106L-48 -180L-34 -132L-20 -169L-9 -142L6 -188L29 -117L47 -109L86 -143L98 -305H-128Z','#c6dbe2b1');
 if(type==='刃')ink('M-10 -252L-3 -189L-16 -158L-4 -112L-22 -54L-20 -113L-27 -155L-15 -204Z','#ff71399a');
 pop()
}
function island(x,y,k,col){
 push(x,y,0,k);ink('M-103 -14Q-7 -39 115 -6L78 62L43 38L25 89L-2 146L-16 98L-49 86L-61 38L-76 49Z',grad(-32,138,col,col+'35'));
 for(let i=0;i<19;i++){let a=R(-90,90);line(a,0,a-6,R(25,103),S+'46',2);oval(a,-13,18,8,col)}
 pine(-25,-15,.71,col);pine(35,-11,.52,col);pop()
}
function mountain(w,top){
 const cave=z===4,sea=z===5;
 const width=has('柱钟刃',range)?108:has('崖壁',range)?205:has('丘岭沙',range)?376:238;
 if(cave){
  rect(0,-top,w,top+140,grad(-top,135,S,S+'00'));
  for(let i=0;i<32;i++){
   const x=R(-44,w+32);peak(x,-top,R(112,263),-R(296,678),S,range)
  }
 }
 const far=blend(F,S,.57),light=blend(F,C,.37);
 for(let n=0;n<2;n++){
  for(let x=-140;x<w+140;x+=R(width*.65,width*1.04)){
   let q=R(115,379)+n*41;
   if(range==='峡')q=145+205*abs(sin(x*.0053+id));
   if(range==='沙')q=R(72,187);
   if(has('岭丘',range))q*=.62;
   if(range==='浮')q*=.42;
   if(has('晶雪壁',range))q*=1.15;
   const y=392+78*n+R(-26,42);
   const col=n?far+'e1':light+'c7';
   peak(x,y,width*R(.7,1.67),q,col,range);
   if(!sea&&!cave&&!has('刃沙壁',range)&&q>197)
    for(let j=0;j<4;j++)pine(x+R(-26,24),y-q+19,R(.13,.32),far+'bf',z===7);
   if(range==='浮')island(x+61,y-q-167,R(.46,1.14),far)
  }
  for(let i=0;i<12;i++)halo(R(-80,w+80),284+n*122+R(-61,83),R(114,521),R(16,52),C,.13)
 }
}
function lamp(x,y,k,col=L){
 push(x,y,0,k);
 line(0,-38,0,35,S,2);halo(0,0,47,47,col,.65);oval(0,0,14,18,col);oval(-2,0,7,15,'#fffada85');
 rect(-10,-20,20,5,S);rect(-10,15,20,4,S);line(0,18,0,38,col,2);pop()
}
function strand(x,y,X,Y,drop,mode){
 const l=X-x,n=max(2,round(l/56));
 for(let j=0;j<n;j++){
  let t=j/n,u=t+1/n,f=v=>y+(Y-y)*v+4*drop*v*(1-v);
  line(x+l*t,f(t),x+l*u,f(u),mode==='线'?'#c34449':S,mode==='索'?9:2);
  let a=x+l*t,b=f(t);
  if(mode==='棉'){
   rect(a,b,l/n-6,78,j%2?'#b9b4a8':'#8d7377');line(a,b+9,a+l/n-6,b+9,S,2);
   for(let i=0;i<4;i++)oval(a+10+i*9,b+25+(i%2)*19,5,5,F)
  }else if(mode==='索'){
   line(a,b,a,b+71,S,4);line(a,b+66,x+l*u,f(u)+66,S,7)
  }else if(mode==='门'||mode==='纸'){
   rect(a-9,b,19,38,'#ded4b7');oval(a,b+11,5,7,S);rect(a-5,b+18,10,14,S)
  }else if(j)lamp(a,b+29,.88,mode==='婚'||mode==='线'||mode==='宴'?'#f45c40':L)
 }
}
function hall(x,y,s,levels,q){
 push(x,y,0,s);const warm=has('婚宴门',q)?'#ff8551':z===7?'#ffc780':L;
 const white=has('纸暖药棉',q)||z===7,ice=z===7;
 // 江南的马头墙、西关夯土驿、北地木屋和铸坊各有独立的外轮廓。
 if(z===6){
  ink('M-154 25L-138 -121L-36 -121L-23 -252L84 -252L96 -92L147 -81L161 32Z',grad(-251,32,F,K),S,6);
  for(let i=-1;i<=2;i++)rect(i*26,-272,17,27,K);
  for(let j=0;j<27;j++)line(-98+R(-36,80),R(-77,-34),R(12,147),R(-39,22),S+'3a',2);
  for(let i=0;i<4;i++)rect(i*23-15,-206,8,35,i===1?L:S);
  oval(46,-34,31,48,S);rect(15,-34,62,73,S);
  line(-40,-125,-40,-208,S,6);ink('M-39 -202Q-67 -207 -107 -184L-81 -180L-102 -161L-39 -175Z',F);
  pop();return
 }
 if(z===7||has('仓碓篾',q)){
  ink('M-104 24V-79L-26 -170L91 -87L116 17Z',grad(-164,31,K,F));
  for(let i=0;i<10;i++)line(-103,8-i*10,104,8-i*10,K,4);
  rect(48,-184,28,105,K);rect(44,-192,36,18,F);
  ink('M-143 -65L-31 -191L90 -173L157 -74L116 -69L-32 -156L-102 -65Z',K,S,5);
  ink('M-145 -66L-31 -191L90 -173L156 -74',null,ice?'#bcd8e3':C+'9e',ice?14:5);
  for(let x of [-58,32]){
   rect(x-24,-78,52,62,S);rect(x-17,-71,38,40,warm+'b2');
   line(x+3,-71,x+3,-32,K,5);line(x-16,-51,x+22,-51,K,5)
  }
  if(ice)for(let i=0;i<9;i++)halo(66+11*i,-206-14*i,32+i*3,26+i,'#d4dcea',.3);
  else line(-79,-116,27,-56,K,6);
  pop();return
 }
 if(z===0||q==='药'){
  ink('M-149 72V-137H-118V-162H-55V-186H-4V-115L102 -107V-86H132V58Z',grad(-180,75,'#cca98b',D,K),S,6);
  ink('M-153 -137H-118V-162H-55V-186H0M-11 -117L109 -110V-86H142',null,K,11);
  for(let i=-2;i<=1;i++){
   let x=i*59+17;rect(x-23,-86,47,71,S);
   rect(x-18,-79,38,60,i%2?L+'9b':F);
   if(q==='纸'){oval(x,-58,8,11,K);oval(x,-31,15,18,K)}
   for(let j of [-10,1,12])line(x+j,-83,x+j,-21,K,3)
  }
  if(q==='婚')strand(-132,-119,112,-97,24,q);
  lamp(-137,-69,.71,warm);pop();return
 }
 if(has('矿炉窑暖砧',q)){
  for(let j=-1;j<2;j+=2){
   rect(j*54-17,-247,32,202,S);rect(j*54-22,-250,42,15,K);
   for(let i=0;i<8;i++)halo(j*54+i*14,-251-15*i,48+i*6,23+i,ice?'#e4edf0':K,.42)
  }
 }
 for(let i=0;i<levels;i++){
  push(0,-97*i,0,1-.09*i,1);
  rect(-110,-108,220,135,grad(-102,14,S,white?'#938c84':F,S));
  for(let j=-3;j<=3;j++){
   let a=j*30,lit=rand()<.4||has('纸婚灯',q);
   rect(a-13,-91,26,68,K);
   rect(a-11,-87,22,47,lit?warm+'c6':F);
   if(q==='纸'&&j%2===0){oval(a,-67,7,9,S);oval(a,-50,10,14,S)}
   else for(let k of [-6,0,6])line(a+k,-87,a+k,-39,S,2);
   for(let k of [-81,-49])line(a-12,k,a+12,k,S,2)
  }
  for(let a of [-112,-47,44,107]){
   rect(a,-109,9,137,S);rect(a,-105,3,125,warm+'5e')
  }
  rect(-119,-21,238,13,K);
  if(q==='当')for(let j=-1;j<=1;j++){
   rect(j*64-22,-95,39,77,'#843d32');rect(j*64-19,-93,32,71,K);
   oval(j*64-3,-55,10,15,L+'99')
  }
  if(has('仓暖村碓篾窑摊',q)){
   ink('M-134 -87L-59 -159L51 -155L135 -87Z',K,S,5);
   for(let j=-112;j<=112;j+=8)line(j,-89,j*.43,-151,C+'55',2)
  }else{
   ink('M-159 -122Q-60 -101 0 -184Q68 -101 159 -122L133 -95Q1 -72 -133 -95Z',grad(-174,-81,F,S,K),S,4);
   for(let j=-127;j<=127;j+=9)line(j,-91,j*.74,-166+55*abs(j/137)**.6,'#c5dacc27',2);
   ink('M-158 -122Q-60 -101 0 -182Q68 -101 158 -122',null,ice?'#d2e5f2':C+'72',ice?10:3);
   ink('M-139 -96Q0 -73 139 -96',null,ice?'#d2e5f2':F,5);
   rect(-3,-210,6,38,K);oval(0,-203,7,7,K)
  }
  if(i===0&&has('广楼庙塔宫亭宴',q))for(let k of [-104,102])rect(k,-33,14,135,K);
  if(has('市婚宴摊当药暖宅',q))strand(-91,-93,91,-93,18,q);
  if(q==='药')for(let j=-3;j<=3;j++){let u=j*29;oval(u,-7,11,13,'#a99d82');rect(u-8,-22,16,7,'#974941')}
  if(has('炉砧窑',q)){
   oval(0,-43,37,46,K);oval(0,-38,30,39,warm);halo(0,-42,115,95,warm,.68);
   for(let j=-3;j<=3;j++)rect(8*j,-88,4,105,S)
  }
  pop()
 }
 pop()
}
function craft(x,y,s,sunk=false){
 push(x,y,sunk?.34:0,s);
 ink('M-133 -43Q-61 -6 147 -39L84 -1H-74Z',K,S,4);
 line(-34,-23,-34,-251,S,8);line(63,-27,63,-178,S,5);
 if(!sunk){
  for(let j of [-1,1]){
   push(j===-1?-33:63,-33,0,j===-1?.79:-.52,j===-1?.79:.52);
   ink('M-8 -259Q-129 -161 -119 -5H27Q-12 -98 -8 -259Z',grad(-252,-5,C,F,K),S,2);
   for(let i=0;i<8;i++){let h=i/8;line(-119+110*h*h,-11-h*246,21-32*h,-9-h*236,S,3)}pop()
  }
 }else for(let i=0;i<9;i++){push(-105+25*i,-32,.14*i);ink('M-5 0Q-12 -83 35 -121Q3 -66 7 0Z','#b1b8aa');pop()}
 line(-126,-44,-34,-246,K,2);line(-34,-245,135,-40,K,2);lamp(18,-52,.7,L);
 if(town==='舟'){oval(94,-32,14,9,L);oval(94,-32,5,8,S)}pop()
}
function tree(x,y,s,q){
 push(x,y,R(-.14,.14),s);
 if(q==='松')pine(0,0,1,K,z===7);
 else if(q==='竹'){
  let a=R(165,336);rect(-6,-a,12,a,K);
  for(let h=35;h<a;h+=36){
   rect(-8,-h,16,4,S);rect(-8,-h,16,1,C+'82');
   if(h>73)for(let i=0;i<7;i++){let u=(h%2?1:-1)*(i*8+7);oval(u,-h+R(-12,12),17,3,i%3?K:F,R(-.8,.8))}
  }
 }else if(has('柳桃果枫棕珊',q)){
  ink('M-16 4Q4 -73 -27 -127L-70 -172L-16 -139L21 -196L2 -129L63 -178L56 -154L7 -113L12 7Z',K);
  let col=q==='桃'?'#d57b84':q==='枫'?'#aa4031':q==='果'?'#ffa348':q==='珊'?'#cf6761':F;
  if(q==='珊'||q==='棕'){
   for(let i=-5;i<=5;i++){push(-3,-129,i*.36);ink('M0 0Q-22 -82 5 -123Q-6 -83 17 -64L38 -99L26 -49L13 -33Z',q==='棕'?K:col);pop()}
  }else{
   for(let j=0;j<34;j++){
    let a=R(-73,72),b=-154+R(-55,9);
    oval(a,b,R(12,35),R(9,23),j%3?K:F);
    if(q==='柳')for(let i=0;i<2;i++){
     push(a+i*6,b,R(-.13,.13),1,R(.41,1.4));ink('M0 -6Q10 52 -10 144L-8 101Q-2 64 -4 19Z',K);pop()
    }
    if(q!=='柳')for(let i=0;i<6;i++)oval(a+R(-24,25),b+R(-14,18),R(3,12),R(3,9),col+'bb')
   }
  }
 }else if(has('骨晶',q)){
  for(let i=-3;i<=3;i++){
   push(i*17,0,i*.21,1,R(.46,1.26));
   if(q==='骨')ink('M-17 32Q-55 -156 31 -225Q-28 -129 12 16Z',blend(F,C,.58),K,3);
   else{ink('M-31 0L-25 -132L-5 -209L18 -159L28 13Z',grad(-207,10,C,F,K),K,3);line(-5,-202,-9,-24,C+'80',6)}
   pop()
  }
 }else if(q==='禾'){
  for(let j=0;j<19;j++){let a=R(-21,21),b=R(-129,-64);line(a,0,a*2,b,F,4);oval(a*2,b,4,17,L,.38)}
 }else{
  rect(-7,-196,14,199,K);
  if(has('柱碑',q)){
   rect(-21,-183,42,187,K);rect(-25,-192,50,23,F);rect(-30,-8,60,20,S);
   rect(-6,-156,12,117,L+'5f')
  }else if(q==='旗'||q==='桅')ink('M4 -187Q33 -153 105 -192L83 -149L100 -133L64 -109L6 -105Z',z===6?'#8d332e':D,S,3);
  else if(q==='结'||q==='丝'||q==='珠'){line(-37,-190,47,-190,S,7);lamp(36,-154,1.25,q==='结'?'#ef6855':L)}
  else {line(-46,-159,42,-159,K,12);line(-27,-160,-7,-99,K,7)}
 }
 pop()
}
function outpost(x,y,s){
 push(x,y,0,s);
 const q=town;
 if(has('帆沉舟',q))craft(0,0,1,q==='沉');
 else if(q==='林')for(let i=-2;i<=2;i++)tree(i*44,0,R(.84,1.39),edge);
 else if(q==='岛'||q==='筝'){
  island(0,-93,1,K);
  if(q==='筝')for(let i=-1;i<=1;i++){let a=111*i;line(0,-101,a,-386+i*28,S,2);push(a,-386+i*28,.16*i);ink('M0 -68L53 9L0 63L-54 10Z',i?C:F,S,3);line(-49,8,49,8,S,3);pop()}
 }else if(q==='矿'||q==='索'||q==='桥'){
  for(let a of [-115,123]){rect(a-7,-292,17,322,K);line(a-52,-258,a+58,-258,K,13);line(a,-144,a*.44,-39,K,12)}
  strand(-117,-213,123,-213,65,q==='桥'?'宴':'索');
  for(let j=-112;j<=120;j+=57)lamp(j,-112,.66)
 }else if(q==='菇'||q==='穴'){
  for(let j=-1;j<=1;j++){
   const h=j===0?234:145;
   let a=j*137;
   if(q==='菇'){
    rect(a-14,-h,28,h,grad(-h,0,C,K));oval(a,-h,92,24,L);halo(a,-h,181,74,L,.51);
    push(a,-h);ink('M-96 1Q0 -159 96 1Q0 -34 -96 1Z',K,C,3);
    for(let i=0;i<17;i++)oval(R(-52,52),R(-52,-22),R(1,7),3,C+'86');pop()
   }else{
    line(a,-489,a,-h,K,3);oval(a,-h,38,59,'#f0ddc17e');oval(a-13,-h-7,8,5,S);oval(a+13,-h-7,8,5,S);oval(a,-h+21,13,5,S)
   }
  }
 }else if(has('珊骨冰',q))tree(0,0,1.64,q==='冰'?'晶':q);
 else if(q==='螺'){
  for(let sign of [-1,1]){
   push(sign*97,-83,0,sign,1);ink('M-58 59Q-100 -21 -48 -79L-20 -156L36 -92Q132 17 57 73Z',grad(-131,64,C,F,K),S,4);
   ink('M-32 22Q-69 -38 4 -58Q87 -36 53 14Q19 52 -16 12Q-31 -13 11 -19Q29 -13 24 0',null,C,6);pop()
  }
 }else if(q==='帐'){
  for(let i=-1;i<=1;i++){
   push(i*155,0,0,i?.72:1);ink('M-128 0L-83 -91L-4 -172L77 -101L146 0Z',grad(-163,0,C,K),S,5);ink('M-41 0L0 -139L61 0Z',K);line(0,-81,0,-212,S,8);lamp(24,-48,.66);pop()
  }
 }else if(q==='堡'||q==='门'||q==='哨'){
  rect(-172,-124,344,161,grad(-119,6,F,K));
  for(let n=-8;n<=8;n++)rect(n*20-6,-145,12,24,F);
  for(let n=-1;n<=1;n++){rect(n*123-27,-229,54,163,K);rect(n*123-35,-225,70,16,F);lamp(n*123,-168,.64)}
  oval(0,-27,44,66,S);if(q==='门')hall(0,-199,.86,1,q)
 }else if(q==='线'||q==='棉'){
  for(let i=-1;i<=1;i++){tree(i*155,0,1.31,'梁');if(i<1)strand(i*155,-238,i*155+155,-224,39,q)}
 }else if(q==='阶'){
  for(let i=0;i<20;i++){let a=i*18-175;rect(a,-15*i,101,15,K);line(a,-i*15,a+104,-i*15,C,3)}
  hall(187,-279,.77,1,q)
 }else{
  let count=has('塔宫',q)?4:has('楼庙当市婚',q)?2:1;
  hall(0,0,1,count,q);
  if(q==='碓'){
   push(96,-86);for(let i=0;i<18;i++)line(0,0,113*cos(i*tau/18),113*sin(i*tau/18),S,8);
   g.beginPath();g.arc(0,0,107,0,tau);g.strokeStyle=K;g.lineWidth=14;g.stroke();pop()
  }
  if(q==='砧'){line(-121,-327,88,-230,K,15);line(-94,-271,-57,-363,K,44)}
  if(q==='宴')strand(-142,-220,147,-220,43,q)
 }
 pop()
}
function shore(w,top){
 const h=water()?417:470;
 const path=(a,height,n,f,col)=>{
  g.beginPath();g.moveTo(0,720);
  for(let x=0;x<w+40;x+=32){g.lineTo(x,a+sin(x*f+n)*height+cos(x*.007+id)*height*.57+R(-2,2))}
  g.lineTo(w,720);g.closePath();g.fillStyle=col;g.fill()
 };
 if(coast==='云')for(let j=0;j<14;j++){let x=R(0,w),y=R(-236,144);island(x,y,R(.34,.89),F)}
 if(coast==='崖'||coast==='瀑'||coast==='熔'){
  for(let j=0;j<13;j++){
   const a=R(0,w),b=R(90,310);
   peak(a,h+24,283,h-b,K,coast==='熔'?'刃':'崖');
   if(coast!=='崖'&&j%3===1)for(let i=0;i<16;i++)rect(a+R(-42,22),b,5+rand()*21,h-b,grad(b,h,L+'30',L+'87',L+'30'))
  }
 }
 // 岸边分疏密，入口可见屋顶，山脚形成聚落，中央露出水面和云岚。
 const cove=w*.49+sin(id*37)*85;
 const wild=has('舟帆沉骨岛线珊筝螺菇穴矿林冰索桥',town);
 for(const at of [cove-844,cove+850]){
  const count=wild?2:3+floor(rand()*3);
  for(let j=0;j<count;j++){
   let a=at+(j-count*.5)*139+R(-36,57),b=R(267,441);
   if(wild||z===4||z===5)peak(a,490,R(160,352),R(180,410),F,z===5?'礁':range);
   else if(j%3===0)tree(a,b+38,R(.88,1.44),edge);
   else hall(a,b,R(.5,.83),1+floor(R(0,2)),town)
  }
 }
 if(has('巷园坛',coast)){
  const roof=coast==='巷';
  for(let x=0;x<w+225;x+=148){
   rect(x-73,294,154,195,grad(294,453,F,K));
   rect(x-77,291,162,15,K);line(x-77,291,x+76,291,C+'ab',3);
   for(let i=0;i<8;i++)line(x-73,317+i*17,x+73,317+i*17,S+'77',2);
   if(roof){rect(x-49,338,98,87,S);rect(x-47,341,94,78,C+'7f');for(let i=-3;i<=3;i++)rect(x+12*i,341,4,78,S);lamp(x+61,346,.84)}
  }
 }
 for(let i=0;i<5;i++){
  let x=[146,cove-718,cove-433,cove+771,w-143][i],y=h+R(-21,16);
  if(i!==2){
   outpost(x,y,[.77,1.09,.52,.86,.65][i]);
   if(has('篾当婚市宴摊药',town)&&i===1)strand(x-211,y-154,x+204,y-177,46,town)
  }
  const size=R(.55,1.05),count=1+floor(rand()*4);
  for(let j=0;j<count;j++)tree(x+(i%2?1:-1)*R(134,331),y+R(-14,52),size*R(.51,1.29),edge)
 }
 path(h-4,13,3,.013,grad(h-25,610,K,K+'2b'));
 if(water()){
  rect(0,h,w,304,grad(h,666,coast==='熔'?C:F,K,S));
  push(0,2*h,0,1,-1);g.globalAlpha=.43;
  g.drawImage(bank.im,0,round((top+h-217)*bank.im.height/(top+H)),bank.im.width,round(216*bank.im.height/(top+H)),0,h-217,w,216);
  pop();
  for(let j=0;j<418;j++)oval(R(0,w),R(h,584),R(6,87),R(.7,2.1),j%3?C+'40':K+'82');
  if(coast==='荷')for(let i=0;i<91;i++){
   let x=R(0,w),y=h+R(-44,85);
   line(x,y,x+11,h+104,S,5);oval(x,y,49,13,F);
   if(i%4===0)for(let j=-2;j<=2;j++)oval(x+j*8,y-21+abs(j)*5,9,22,'#eaa5ae',j*.6)
  }
  if(coast==='秧'||coast==='冰')for(let k=0;k<26;k++){
   let x=k*139;line(x,h,x*1.23-343,626,coast==='冰'?L:K,coast==='冰'?3:14);
   if(coast==='秧')for(let m=0;m<8;m++){let a=x+(x*.23-343)*m/11;line(a,h+m*19,a+6,h+m*19-15,K,3)}
  }
 }
 if(has('砂坡田',coast)){
  for(let i=0;i<7;i++){
   path(362+i*31,coast==='砂'?42:21,i*.55,.009,grad(361+i*31,537+i*17,F,i%2?K:D))
  }
 }
 if(coast==='云')for(let j=0;j<63;j++)halo(R(-80,w+125),R(389,547),R(90,390),R(36,89),C,.56);
 if(z===4||edge==='链'||edge==='丝')for(let j=0;j<24;j++){
  let x=R(-128,w),y=R(-251,84);
  line(x,-top,x,y,K,R(3,7));lamp(x,y+12,R(.53,.91))
 }
 if(!has('海鲸礁钟洞柱',range))for(let j=0;j<9;j++){
  const a=j*443+R(-46,46),b=R(-310,-128);
  if(has('浮雪峰峡',range))island(a,b,.64,K);
  else{strand(a,b,a+363,b+16,78,town);line(a,b,a,-top,K,4);line(a+363,b+16,a+363,-top,K,4)}
 }
}
let mist;
function init(n){
 id=n;z=floor(n/6);r=n%6;seed=16535+n*1943;
 [S,F,L]=settings[z][0].split(' ').map(t=>'#'+t);
 [C,weather,range,coast,town,edge]=settings[z][1+r].split(' ');C='#'+C;
 D=blend(F,C,.38);K=blend(S,F,.29);
 layer(sky,atmosphere);layer(hills,mountain);layer(bank,shore);
 if(!mist){mist=document.createElement('canvas');mist.width=572;mist.height=129}
 g=mist.getContext('2d',{willReadFrequently:true});g.clearRect(0,0,572,129);
 for(let j=0;j<41;j++){
  const x=R(111,458),y=R(46,89);
  halo(x,y,R(18,100),R(4,38),j%3?D:blend(C,'#d7e0db',.54),.39)
 }
}
function draw(ctx,sc,t){
 if(!sc||sc.room>3||sc.room<0||sc.zone<0||sc.zone>11)return;
 const fade=ctx.globalAlpha;
 if(!fade)return;
 const n=sc.zone*6+(sc.branch?3+sc.branch:sc.room);
 if(n!==id||!Raster21.intact(sky.im)||!Raster21.intact(hills.im)||!Raster21.intact(bank.im))init(n);
 // 首领场地比街道短。同一幅长卷若仍从头扫到尾，岸线会比主景滑得更快。
 // 固定灯台的取景位置，天气依旧按时间流动。街道沿中心取一段，限制每层的视差。
 const arena=sc.room===3,cam=arena?0:sc.cam||0,lift=max(0,min(sc.lift||0,3200)),u=min(lift/1250,1);
 const above=max(0,(lift-1250)/1950),rise=above*above*(3-2*above);
 const width=max(1,sc.width-U);
 const q=arena?.5:.5+(max(0,min(width,cam))-.5*width)/max(26800,width);t=t||0;
 g=ctx;g.save();
 function plate(a,opacity,dy){
  if(opacity<=0)return;
  g.globalAlpha=fade*opacity;
  const y=dy*min(lift,1250)+(a===sky?31:a===hills?48:25)*rise-a.top;
  g.drawImage(a.im,-(a.w-U)*q,y,a.w,H+a.top)
 }
 // 越往高处，原画里的低处水岸和市街越淡。
 if(lift>10){
  g.globalAlpha=fade*(u*.75+rise*.25);rect(0,0,U,H,grad(0,542,S,D));
  g.globalAlpha=fade;rect(0,554,U,166,grad(554,652,D+'00',D))
 }
 plate(sky,.57+u*.4-rise*.37,.149);
 plate(hills,(.42+u*.38)*(1-rise),.288);
 plate(bank,((r>=4?.73:.57)+u*.13)*(1-min(1,above*2.6)),.43);
 for(let i=0;i<7;i++){
  const x=((t*(5+i*1.7)-cam*(.043+i*.007)+i*411+id*88)%2180+2180)%2180-675;
  const y=64+i*65+cos(t*.21+i)*12-41+min(lift,1250)*.13-rise*87;
  if(x>1310||x< -657)continue;
  g.globalAlpha=fade*((weather==='雾'?.61:.35)+u*.12);
  g.drawImage(mist,x,y,642,79+67*abs(sin(i*13.3)))
 }
 if(water()&&lift<480){
  g.globalAlpha=fade*.31*(1-lift/480);
  for(let i=0;i<29;i++){
   let x=(i*293+sin(i+t*.47)*31-q*2080+3900)%1350-34;
   const y=428+lift*.43+(i*317)%134;
   line(x,y,x+17+12*sin(t*1.2+i),y,C,1.6)
  }
 }
 const rain=weather==='雨',up=has('泡火萤灯烟',weather),bird=weather==='鸟';
 const N=bird?7:rain?89:weather==='沙'?54:26;
 g.globalAlpha=fade*(rain?.25:bird?.65:.44);
 for(let i=0;i<N;i++){
  const a=i*527.6+id*313,par=.053+i%5*.019;
  let x=((a-cam*par+t*(bird?35:rain?71:weather==='沙'?87:13)+17*sin(i+t*.43))%1420+1420)%1420-70;
  const y=bird?165+sin(i)*50+sin(t*.8+i)*13:((a*8+lift*par+t*(up?-23:rain?328:14+i%3*8))%702+702)%702-52;
  if(bird){let f=5*sin(3.7*t+i);line(x-9,y-f,x,y,K,2);line(x,y,x+8,y-f,K,2)}
  else if(rain||weather==='沙')line(x,y,x+(rain?4:47),y+(rain?18:2),L,1.3);
  else if(weather==='泡'){g.beginPath();g.arc(x,y,3+i%7,0,tau);g.strokeStyle=L;g.lineWidth=1.6;g.stroke()}
  else if(weather==='纸'||weather==='叶'||weather==='花')oval(x,y,5,2.3,C,t+i);
  else if(weather==='灯'){rect(x,y,7,11,L);rect(x+1,y+2,4,7,'#fff0c9')}
  else oval(x,y,1.5,2,L)
 }
 g.restore()
}
window.Horizon={draw};
})();
