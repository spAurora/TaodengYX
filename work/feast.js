'use strict';
// 送影夜只增添摊位和送行队。原地图仍由 World 管理。
window.Feast=(()=>{
 const nights=[
  ['糖人过桥','糖三叔','#ff9075','我捏了十二个糖人，过桥时却听见十三双脚。',
   [['没有骨头，日头一晒就长腿','影','鞋'],['里头是风，外头裹一层甜壳','糖','鼓'],['弯背趴水上，让大伙踩着过河','桥','船']],
   '借鞋一道，过桥不退','影子踩着糖稀回来了，你走过哪儿，哪儿就招蚂蚁。','你掰开糖桥，找到了躲在底下偷舔的第十三位客人。','半座糖桥'],
  ['竹筒叫卖','篁四娘','#8ce7a8','这筒里装着我亡夫的吆喝，偏要挑半夜叫卖棺材。',
   [['肚里空空，一生都有节','竹','笛'],['我在山里喊，它把原话还给我','声','雷'],['给竹筒堵嘴，拔开才能听见','塞','钉']],
   '买一送一，附赠喊身','收据卷好往筒里一塞，里头立刻吆喝起你的大名。','你请他对山谷喊了一声收摊，满山的回声都肯歇了。','收摊竹筒'],
  ['谷仓吃席','米阿秤','#ffc263','守仓鬼摆了三桌酒。奇了，筷子夹得响，米没少一粒。',
   [['风一吹，满田金黄低了头','稻','葱'],['两根细竹，合力搬菜','筷','勺'],['人吃饭，祖先只闻这一缕','香','酒']],
   '请影入席，饭后结胀','影子吃撑了。天一亮，地上横着个比你胖两圈的家伙。','你开了谷仓的气窗，三桌客人闻饱米香，齐声打了个嗝。','一穗席米'],
  ['水上花轿','莲嫂子','#ff91ba','新娘等到绣鞋都生了根。谁去替她跟河伯退亲？',
   [['圆盘托水珠，鱼在底下歇','荷','伞'],['生在淤泥里，折断了丝还连','藕','绳'],['红纸写着两姓，退亲就得还','帖','钱']],
   '今收新凉一名','花轿认错了人。阿铃把影子倒提起来，抖出两条小泥鳅。','你把婚帖翻了个面，底下竟是河伯招人捞藕的告示。','退亲红帖'],
  ['井底看戏','矿灯伯','#b19dff','井下唱完最后一折，台上还剩个没摘脸的角儿。',
   [['人敲我才响，一开戏就咣咣叫','锣','帘'],['画了眉眼，换张脸就换了人','面','冠'],['戏已散场，落下我就看不见台','幕','梯']],
   '押影一条，戏散退牙','影子演了半出吊死鬼，回来还伸着舌头跟你讨工钱。','你掀开戏幕，一个小矿工正踩着木箱，学他爹谢幕。','谢幕铜锣'],
  ['蚌壳寄信','寄居公','#61e3dd','那封信寄了六十年。每逢退潮，收信的门牌就挪了窝。',
   [['背着屋子爬，沿途留黏痕','螺','鱼'],['海水涨又退，每天准时来','潮','雾'],['两扇硬壳一张口，嘴里藏颗珠','蚌','虾']],
   '影已签瘦，恕不重寄','影子瘦成一根线。原来寄居公把它从门缝里塞进去了。','你认出了壳背的旧门牌。寄居公拆开信，是娘催他换大房。','旧壳门牌'],
  ['骆驼赶集','胡驼子','#ffae66','驼队数来数去多出一头。它不喝水，只肯吃人的脚印。',
   [['脚掌一踩，沙地就记住我的样子','印','字'],['背上有山，走在沙丘不怕渴','驼','马'],['驼队还隔一座山，就听我叮当响','铃','旗']],
   '领回驼疯一座，欠沙两斤','影子回来时多了个大鼓包，拍一下就往外漏沙子。','你摇了摇最后一枚驼铃，掉队多年的小驼跟着娘走了。','驼铃舌'],
  ['雪人怕冷','绒掌柜','#9adfff','这雪人每夜敲窗喊冷。我给它织了围脖，今儿只剩围脖了。',
   [['白片从天降，手心留不住','雪','棉'],['替脖子挡风，两头垂胸前','巾','帽'],['白天照窗，雪人见我直冒汗','日','月']],
   '雪人一位，保暖不保命','影子守着暖炉睡了一夜。早上，雪人全装进茶壶里了。','你把围巾挪到窗外，里头钻出一只冻得打嗝的雪兔。','兔毛围巾'],
  ['铜钱开口','焦师傅','#ff7862','新铸的钱会咬手。你听，它们嚼的可都是我老茧。',
   [['烧得通红，铁在肚里变成水','炉','井'],['铁脑袋木身子，一头敲得火星跳','锤','钳'],['外圆内方，串起来叮当响','钱','环']],
   '工前已付，少一根指头','影子捂着手回来，数了半天，幸好是收据上少写了一笔。','你把钱眼里的铜渣敲干净，三百枚小嘴一起说了声多谢。','会笑的铜钱'],
  ['风筝认亲','云婆婆','#efb5ff','风筝见人就喊娘，昨晚还追着月亮叫了十里地。',
   [['有翅无羽，放得越高线越长','鸢','雁'],['捏在指间，另一头牵着天','线','云'],['天上一轮圆，水里捞不着','月','日']],
   '领养亲儿一纸，凭线来认','风筝改口叫你爹。影子倒好，装成一根竹竿，连头也不回。','你解开线头，里头缠着一封小纸条，写着娘教的头一个字。','家书线团'],
  ['今夜典梦','梦牙郎','#60f0c9','客官典个影子？换一场美梦，醒来按枕头上的口水算利钱。',
   [['夜里闭眼上路，天亮还在床上','梦','船'],['横在床头，一宿托住一个脑袋','枕','鞋'],['天还没亮就扯着脖子催人醒','鸡','猫']],
   '本梦免息，按滴收睡','影子梦见整条街都卖烧鸡。阿铃一看账单，当场把它叫醒了。','你把画在当票上的鸡叫醒，店里十二个噩梦全吓跑了。','纸公鸡'],
  ['两扇门神','泥脸僧','#fe827d','左门神年年独自看灯，他说右边那位，早被人揭下来卖了。',
   [['天天两兄弟，一开各站一边','门','窗'],['软毫蘸了墨，能给门神添眉毛','笔','刀'],['贴在两边守门，鬼见我绕着走','神','客']],
   '今补门伸半扇，日出自揭','影子替了半夜班。日出揭下时，它的胡子比你师父还长。','你把两扇门合上了。两位老伙计隔了三十年，总算碰了杯。','同饮门帖']
 ].map(([title,seller,color,pitch,riddles,receipt,sold,kept,token])=>({title,seller,color,pitch,riddles,receipt,sold,kept,token}));
 const stall=z=>z?1800:2830;
 const open=(a,z)=>Number.isInteger(z)&&z>=0&&z<12&&a?.clear>=(z+1)*4;
 const active=(a,z)=>!!(open(a,z)&&a.feast?.z===z);
 const fresh=()=>({z:-1,runs:nights.map(()=>({route:0,steps:0,blocked:false,marks:0}))});
 const state=()=>s.feast??=fresh();
 const size=r=>r.route===1?1:3;
 const ready=r=>r.route!==0&&r.steps===size(r);
 const int=(x,lo,hi)=>Number.isInteger(x)&&x>=lo&&x<=hi;
 function valid(a){
  const q=a?.feast;
  if(q===undefined)return true;
  if(!q||!(q.z===-1||open(a,q.z))||!Array.isArray(q.runs)||q.runs.length!==12)return false;
  for(let z=0;z<12;z++){
   const r=q.runs[z];
   if(!r||!int(r.route,0,2)||!int(r.marks,0,3)||!int(r.steps,0,r.route?size(r):0)||typeof r.blocked!=='boolean')return false;
   if(r.blocked&&r.route!==1||!open(a,z)&&(r.route||r.marks))return false;
  }
  return true
 }
 const tabs=new WeakMap();
 function tab(){
  if(!tabs.has(s))tabs.set(s,{z:state().z<0?sc.zone:state().z,side:1});
  return tabs.get(s)
 }
 function market(z){
  const d=state();d.z=z;tab().z=z;World.goto(z,4,0,stall(z));save();sound('festival');
  toast(BOOK[z].name+' · '+nights[z].title+'　靠近摊主按 F',gold)
 }
 function end(){
  state().z=-1;back();toast('灯市已散 · 灯历保留各地的送行进度',mint)
 }
 function depart(z,route){
  const r=state().runs[z];
  if(!r.route){r.route=route;r.steps=0;r.blocked=false}
  World.goto(z,0,1,'left');save();sound('festival')
 }
 function block(m,dot){
  if(!sc||dot||!m||m.hp<=0||sc.branch!==1||!active(s,sc.zone))return false;
  const r=s.feast.runs[sc.zone];
  if(r.route!==1||r.blocked||ready(r))return false;
  r.blocked=true;burst(m.x,m.y-50,'#9bb3ff',15);
  float(m.x,m.y-95,'影子挡招','#d8cbff',25);toast('阿铃：白养你这么多年，你替谁挡招呢！');
  save();return true
 }
 function reset(r){r.route=0;r.steps=0;r.blocked=false}
 function settle(z){
  const r=state().runs[z],a=nights[z],route=r.route;
  if(!ready(r))return;
  const first=!(r.marks&route),pair=first&&!!r.marks;
  r.marks|=route;
  if(first){
   if(route===1)s.gold+=180;else s.ore+=4;
   if(pair){s.gold+=120;s.ore+=2}
  }
  reset(r);tab().side=route;save();sound('win');burst(p.x,G-60,a.color,19);
  const result=first?((route===1?'铜钱 +180':'锻石 +4')+(pair?'　·　两签齐备，另得 120 铜钱、2 锻石':'')):'此签已入册，重游不重复领奖。';
  say(a.title+'　·　'+(route===1?'借影归来':'影不离身'),[route===1?'摊主的收据写着「'+a.receipt+'」。':'送行礼「'+a.token+'」已收进灯历。',route===1?a.sold:a.kept,result],'结束节夜',end,'再逛逛')
 }
 function bargain(z){
  const r=state().runs[z],a=nights[z],road=ROADS[z][0].name;
  if(ready(r)){settle(z);return}
  if(r.route){
   say(a.seller+'　·　送行未完',['送行队还在'+road+'等你。',r.route===1?'到第一盏灯取回借影单，就能回来领钱。':'按谜面选灯，已点对 '+r.steps+' / 3 对。','若想换一条路，可在灯历撤下这一趟。'],'回到背街',()=>depart(z,r.route),'再逛逛');return
  }
  say(a.seller+'　·　'+a.title,[a.seller+'：'+a.pitch,'阿铃：咱们到'+road+'送行，猜三对灯谜就能办妥。','摊主：赶时间？借我影子用一夜，一盏灯就够。'],'自己送行',()=>depart(z,2),'问问影价');
  dialog.altFn=()=>say('一影换一路',['摊主：借一夜，去第一盏灯拿单子，回来还你影子。','阿铃：这契上还有小字！你进巷的第一招，','它得替摊主的爪牙挡下来。就这一回。'],'成交，借出影子',()=>depart(z,1),'不借了')
 }
 function slots(z,r,map){
  if(!r.route||ready(r))return [];
  const i=r.steps,x=Math.round(map.width*[.113,.239,.421][i]);
  if(r.route===1)return [{x,word:'契',right:true}];
  const q=nights[z].riddles[i],flip=((z*7+i*3+(z>>i))%5)<2;
  return [-1,1].map(dir=>{const right=dir===(flip?-1:1);return {x:x+dir*122,word:q[right?1:2],right}})
 }
 function light(z,o){
  const r=state().runs[z];
  if(!o.right){toast('阿铃：噗，灯灭了！试试同一对的另一盏。','#ffb699');burst(o.x,G-68,'#7d8a9d');return}
  r.steps++;save();burst(o.x,G-68,nights[z].color,15);sound('lamp');
  if(!ready(r)){toast('「'+o.word+'」对了！　跟着送行队找下一对灯 →',gold);return}
  const a=nights[z];
  say(a.title+'　·　送到巷口',r.route===1?
   ['阿铃：拿到借影单了，墨还没干呢。','纸背慢慢浮出一行字「'+a.receipt+'」。',r.blocked?'阿铃：回头得跟你的影子好好谈谈。':'阿铃：趁它没机会挡招，快把影子讨回来！']:
   ['三盏灯连成一线　'+a.riddles.map(q=>q[1]).join('　·　'),'送行队从你脚边飘过，纸钱落地，变成了萤火。','阿铃：数过了，你一个，我一个，影子都在。'],'回摊前交单',()=>market(z),'继续探巷')
 }
 function near(){
  const z=sc.zone;if(!active(s,z)||p.y<G-82)return null;
  const r=s.feast.runs[z];
  if(sc.room===4&&Math.abs(p.x-stall(z))<=74)return {label:ready(r)?'交单领签':nights[z].seller+' · 送影夜',fn:()=>bargain(z)};
  if(sc.branch===1){
   const o=slots(z,r,sc).find(v=>Math.abs(v.x-p.x)<77);
   if(o)return {label:r.route===1?'取借影单':'点「'+o.word+'」灯',fn:()=>light(z,o)}
  }
  return null
 }
 function panel(){
  const d=state(),u=tab(),z=u.z,a=nights[z],r=d.runs[z],ok=open(s,z);
  const tally=d.runs.reduce((v,k)=>v+(k.marks&1)+(k.marks>>1),0);
  frame('灯历　·　送影夜','已亮 '+Math.floor(s.clear/4)+' / 12 地　　灯签 '+tally+' / 24　　随时重游');
  txt('择地赴会',165,153,20,gold,'left',true);
  txt('◆ 借影单　◇ 送行签',552,153,15,muted,'right');
  for(let j=0;j<12;j++){
   const k=d.runs[j],x=162+(j%2)*200,y=179+Math.floor(j/2)*61;
   const tag=(k.marks&1?'◆':'·')+(k.marks&2?'◇':'·');
   btn(x,y,190,51,(j===d.z?'夜 ':k.route?'续 ':'')+BOOK[j].name+'  '+(open(s,j)?tag:'未亮'),()=>{u.z=j;u.side=k.marks===2?2:1},j===z?'gold':open(s,j)?'jade':'normal',16)
  }
  rule(165,555,384);
  txt('打败当地守灯人后，挑个夜晚逛灯市。',166,580,16,cream);
  txt('换地或散场会保留送行进度，重游不重复发奖。',166,610,16,muted,'left',false,sans,0,380);
  box(573,139,542,403,'#09222e','#796041',10);
  c.save();panorama(z,582,148,524,104,.48,true);
  rect(582,148,524,104,grad(582,148,252,'#06142132','#071620ee'));
  cord(c,1054,159,1.16,a.color,'夜',0);
  brush(a.title,600,191,34,gold,'left',5);
  txt(BOOK[z].name+'　·　'+a.seller+'　 /　'+ROADS[z][0].name,601,230,17,cream,'left',true,sans,3,390);c.restore();
  txt(ok?a.pitch:'此处尚未亮灯，击败当地守灯人后再来。',596,276,17,cream,'left',false,sans,0,493);
  for(let i=1;i<=2;i++){
   const own=r.marks&i;
   btn(594+(i-1)*254,300,244,40,(i===1?'◆ 借影单':'◇ 送行签')+(own?'　已入册':'　未收录'),()=>{u.side=i},i===u.side?'gold':'normal',16)
  }
  const sale=u.side===1,got=r.marks&u.side;
  const lines=got?[sale?'摊主亲笔「'+a.receipt+'」':'送行礼「'+a.token+'」',sale?a.sold:a.kept]:
   sale?['借影走近路　·　首得 180 铜钱','去第一盏灯取单。影子会替巷中妖怪挡你一招。']:
   ['自己送行　·　首得 4 块锻石','沿背街猜对三道灯谜。走到答案旁按 F，猜错可重试。'];
  txt(lines[0],597,368,18,sale?gold:mint,'left',true,sans,0,493);
  txt(lines[1],597,399,16,cream,'left',false,sans,0,493);
  txt('双签齐备另得 120 铜钱、2 块锻石',597,428,15,muted);
  rule(596,451,494);
  const info=!ok?'尚未开放':ready(r)?'送行已毕　·　回摊前按 F 交单':r.route===1?'已借影　·　取第一盏灯的契单':r.route===2?'自己送行　·　已猜中 '+r.steps+' / 3 对灯':'前往灯市，靠近摊主按 F 商议';
  txt(info,597,478,18,gold,'left',true);
  txt(d.z<0?'眼下没有灯市开张':BOOK[d.z].name+' 正在过节　·　同一时刻只开一处灯市',597,512,16,muted);
  btn(575,561,196,54,!ok?'尚未亮灯':d.z===z?'回到摊前':r.route?'续逛灯市':'前往灯市',()=>market(z),ok?'gold':'off',18);
  btn(783,561,157,54,'撤下此趟',()=>confirmAction('撤下'+BOOK[z].name+'这次送行？已收灯签会保留。',()=>{reset(r);save();back();toast('已撤下此趟送行，可重新商议')}),r.route?'normal':'off',17);
  btn(952,561,158,54,'结束节夜',end,d.z<0?'off':'jade',17)
 }
 // 灯笼、摊位和纸人队伍均用当前画布绘制，镜头外不画。
 function halo(ctx,x,y,r,col){
  const h=ctx.createRadialGradient(x,y,0,x,y,r);
  h.addColorStop(0,col+'a6');h.addColorStop(.46,col+'42');h.addColorStop(1,col+'00');
  ellipse(x,y,r,r,h)
 }
 function cord(ctx,x,y,k,col,word,angle){
  ctx.save();ctx.translate(x,y);ctx.scale(k,k);ctx.rotate(angle);
  line(0,0,0,20,'#d4ae6a',1.7);halo(ctx,0,34,48,col);
  ellipse(0,35,18,21,'#56202c');ellipse(0,35,16,20,col);
  ellipse(0,35,11,19,'#fff0aa65');ellipse(-5,28,4,7,'#fff8c760');
  for(const dy of [15,54]){box(-10,dy-2,20,5,'#79383a','#f3be68',1)}
  for(const dx of [-2,0,2])line(dx,57,dx,72-Math.abs(dx),'#fd9d54',1.6);
  if(word)brush(word,0,35,20,'#53202d');ctx.restore()
 }
 function paper(ctx,x,y,col,big,blink){
  ctx.save();ctx.translate(x,y);
  if(big)ctx.scale(1.3,1.3);
  ctx.beginPath();ctx.moveTo(-14,9);ctx.lineTo(14,9);ctx.lineTo(24,41);ctx.lineTo(6,34);ctx.lineTo(-4,45);ctx.lineTo(-21,35);ctx.closePath();ctx.fillStyle=col;ctx.fill();ctx.strokeStyle='#451f35';ctx.lineWidth=2;ctx.stroke();
  ellipse(0,0,21,18,'#421c29');ellipse(0,0,19,16,'#fff0cd');
  for(let i of [-1,1]){ellipse(i*10,5,5,3,'#ff9079');ellipse(i*7,-2,2.1,blink?1:4,'#391e34')}
  ctx.beginPath();ctx.arc(0,3,4,.15,3);ctx.stroke();
  ctx.beginPath();ctx.moveTo(-23,-8);ctx.lineTo(0,-27);ctx.lineTo(23,-8);ctx.closePath();ctx.fillStyle=big?'#821f32':'#eee1c6';ctx.fill();ctx.stroke();
  jewel(0,-16,4,col);ctx.restore()
 }
 function booth(ctx,x,col,time,name){
  ctx.save();ctx.translate(x,G);
  halo(ctx,0,-74,114,col);
  ellipse(0,-1,90,9,'#13092890');
  for(const dx of [-68,68]){rect(dx-4,-144,8,142,'#432338');rect(dx-3,-144,2,142,'#b67044')}
  box(-71,-130,142,89,'#4e2030','#c4734a',3);
  for(let j=-2;j<=2;j++)rect(j*25-1,-128,2,75,'#6b2c35');
  paper(ctx,-39,-79+Math.sin(time*2)*2,col,true,Math.sin(time*2.5)>.96);
  box(-78,-46,156,42,'#64262f','#eeb267',3);
  box(-83,-51,166,10,'#cd8254','#412031',3);
  for(let j=-1;j<=1;j++)jewel(j*50,-24,8,col);
  for(let j=-3;j<=3;j++){
   const xx=j*24;ctx.beginPath();ctx.moveTo(xx*.82-10,-155);ctx.lineTo(xx*.82+10,-155);ctx.lineTo(xx+12,-127);ctx.lineTo(xx-12,-127);ctx.closePath();
   ctx.fillStyle=j%2?'#912039':col;ctx.fill();ellipse(xx,-127,12,7,ctx.fillStyle)
  }
  box(-49,-159,98,31,'#3d1428','#ffce7a',4);brush(name,0,-144,20,'#fff0b8');
  for(let dir of [-1,1])cord(ctx,dir*78,-130,.86,col,'',Math.sin(time*2+dir)*.08);
  ctx.restore()
 }
 function draw(ctx,map,time){
  const z=map.zone;
  if(!active(s,z)||!(map.room===4||map.branch===1))return;
  const r=s.feast.runs[z],a=nights[z],town=map.room===4,col=a.color,cam=map.cam;
  ctx.save();
  const gap=town?360:480;
  for(let j=Math.floor(cam/gap);j<=(cam+W)/gap;j++){
   const x=j*gap,y=town?137:116;
   ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+gap/2,y+116,x+gap,y);ctx.strokeStyle='#3b2027c7';ctx.lineWidth=2;ctx.stroke();
   for(let i=0;i<3;i++){
    const f=(i+.5)/3;cord(ctx,x+gap*f,y+232*f*(1-f),i===1?.82:.55,(i+j)%2?col:'#ff935a','',Math.sin(j+i+time*1.5)*.12)
   }
  }
  for(let i=0;i<30;i++){
   const x=cam+((i*139+time*(7+i%8)-cam*.51)%(W+36)+W+36)%(W+36)-18;
   const y=535-((i*73+time*14)%302);
   ctx.save();ctx.translate(x,y);ctx.rotate(i+time);ellipse(0,0,1.75,3.2,i%3?col+'a5':'#ffe691be');ctx.restore()
  }
  let goal='',dest=stall(z);
  if(town){
   if(Math.abs(dest-cam-W/2)<W/2+130)booth(ctx,dest,col,time,a.seller);
   goal=a.title+'　·　'+(ready(r)?'交单领签':'找'+a.seller)+'　·　F 交谈'
  }else if(r.route&&!ready(r)){
   const points=slots(z,r,map);dest=points.reduce((sum,v)=>sum+v.x,0)/points.length;
   for(let i=0;i<4;i++){
    const x=dest-315+i*55+Math.sin(time)*8,y=G-48+Math.sin(time*3+i)*5;
    if(x<cam-32||x>cam+W+32)continue;
    ellipse(x,G-3,19,4,'#11091e55');
    ctx.save();ctx.globalAlpha=.78;paper(ctx,x,y,col,false,false);ctx.restore()
   }
   for(const o of points){
    if(o.x<cam-70||o.x>cam+W+70)continue;
    line(o.x,G-128,o.x,G-5,'#391929',7);line(o.x,G-128,o.x,G-5,'#cf8057',2);
    ellipse(o.x,G-5,22,7,'#612b36');ellipse(o.x,G-8,18,5,'#ecb65e');
    cord(ctx,o.x,G-133,1.42,col,o.word,Math.sin(time*1.6)*.035);
    banner('「'+o.word+'」',o.x,G-154,gold,18)
   }
   goal=r.route===1?'借影　·　到契灯前按 F 取单'+(r.blocked?'　·　影已挡招':''):'送行 '+(r.steps+1)+'/3　·　'+a.riddles[r.steps][0]+'　·　选一盏按 F'
  }else {dest=p.x;goal=ready(r)?'送行已毕　·　按 4 回摊交单':'按 4 去灯市找'+a.seller}
  const dx=dest-p.x,arrow=Math.abs(dx)<(town?74:205)?'':dx<0?'　← 左行':'　右行 →';
  const rows=typeof notices==='undefined'?0:notices.filter(n=>n.end>t).length;
  banner(goal+arrow,cam+W/2,181+Math.min(3,rows)*32,'#ffedb0',17);ctx.restore()
 }
 return {panel,active,draw,near,valid,block}
})();
