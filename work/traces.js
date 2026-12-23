'use strict';
// 二十四闻的回声各不相同。木、水、铃既有音色，也有字形和颜色。
window.Traces=(()=>{
 const entries=[
  ['空剪子','空悬铜剪','002',939,'有人替没影子的人剪窗花，只收半幅。','剪柄自己合了三回，地上多了一截狐狸尾巴。','阿铃：快还给我！我拿它掸灰，才刚洗过！'],
  ['没脚的新娘','一双红鞋','120',13003,'花轿过去好一会儿，巷子里才响起脚步。','绣鞋一只往前，一只往后，抢着跨同一道门槛。','鞋底写着两行字。一个要出嫁，一个要回娘家。'],
  ['竹筒点名','三节青竹','010',10641,'那簇竹子逢人就低头，像个爱打听的小书童。','竹节里传出点名声，点到一个，竹梢就矮一截。','阿铃代答了声到。第二天，门口多了三份功课。'],
  ['竹篮打水','漏底背篓','211',7273,'上山一篮雾，下山半篮雨。谁还敢说这篓子没底？','你伸手往漏眼里摸，一根凉冰冰的须子卷住了手指。','篾匠掀开篓盖，小龙正拿胡须钓你呢。'],
  ['耗子分账','歪杆金秤','202',18240,'碓房关门后，地底还在拨算盘，一笔一笔都记得清。','秤盘里爬出来一只戴瓜皮帽的老鼠，问你是哪家佃户。','你报了阿铃的名字。鼠账房连夜把欠条啃了。'],
  ['打盹的替身','草帽稻人','110',2916,'稻草人只值白班，替它值夜的那位从来不露脸。','草帽底下鼾声大作。你挑开帽檐，里头还有一顶。','挑到第七顶，一小捆麦子翻了个身，嘟囔着要加钱。'],
  ['藕里有耳','九孔白藕','101',7830,'藕塘里说过的悄悄话，明早市集上就传遍了。','你对着藕眼说阿铃怕水。其余八个孔一起倒吸凉气。','第二天满街都在传，阿铃一口能喝干八个塘。'],
  ['船吃了月亮','独眼乌篷','201',14665,'岸上只剩半轮月，另一半让船捞去了。','空船打了个饱嗝，篷底滚出来一串银光。','阿铃：这分明是腌鸭蛋。谁把咸菜缸画成了月亮？'],
  ['矿灯请假','带笼矿灯','021',6291,'有一盏灯照着自己的影子，谁来提也不肯走。','灯后压着张假条。落款是个黑指印，往下数有六根。','井底的爹明天过寿，借一晚上火，好看清他的脸。'],
  ['眉毛招领','半张笑脸','220',14938,'潭边挂了张脸。天一黑，两道眉毛就自个儿上街去了。','你按住那两条蠕动的黑线，面具咯咯笑得喘不上气。','阿铃：放生吧。谁拿两条蚂蟥当眉毛贴上去的！'],
  ['隔夜闲话','螺旋海螺','112',6887,'靠近螺口，听见的是明天才有人说的话。','一个声音叮嘱你，回去务必把炉子上的锅拿下来。','阿铃转身就跑。你这才想起，出门时她说汤已经关火了。'],
  ['鲸骨打更','一副鱼骨','001',2914,'海底没有天光，全靠这副大骨头报时。','鱼肋一根根敲响。敲到尾巴，有人从骨头缝里伸手讨钱。','原来三十年前的更夫还在当差，连休沐都按潮水算。'],
  ['旗杆写家书','破角军旗','212',15389,'军旗总朝故乡倒，连风停了也不肯直起来。','一阵沙掠过旗尖，地上写出三个歪歪扭扭的字。','添件衣。阿铃把你的旧围巾系了上去，旗杆终于直了。'],
  ['没上弦的箭','弯弓短矢','012',11644,'听见弓弦响，别低头。这里的箭总往回飞。','一支短箭钉回箭袋，箭头扎着半块还冒热气的烧饼。','守关人：嘘，瞒着马买的。上回它连缰绳都嚼了。'],
  ['来客留步','一只毡靴','210',6318,'进屋时多一只靴子，出屋时就少一串脚印。','一只靴子朝你行了个礼，鞋口露出一排整齐的小牙。','它问雪地里丢的那串脚印算不算干粮，已经吃了半串。'],
  ['被窝打架','方格棉被','100',17242,'两床被子只剩一床，可夜里还听得见两个人抢被窝。','你捏住两头一抖，抖出来一团乌云，一团白云。','乌云闷声说，论先来后到，该它先下场雪。'],
  ['磨刀挑客','缺刃大刀','022',9193,'这口刀讲究得很，非要挑个顺眼的才肯开刃。','刀背一弯，在地上划出四个字，工钱日结。','它在灶房切了十年葱，终于等到有人来替它讨薪。'],
  ['熄不灭的灶','三足炉灶','221',5874,'小炭头说，往这口冷灶里扔块冰，能听见春雷。','一声闷响。灶门缓缓张开，露出里头一条红舌头。','阿铃：再给块冰吧。它烫着自己，足足疼了十年。'],
  ['辫子放风筝','纸鸢长尾','121',948,'风筝线的另一头并不在山下。别拽，怕扯痛人家。','风筝一低头，半空垂下来一把木梳，梳齿还挂着云。','天上传来一声喷嚏。原来你拉的线是老天爷的胡须。'],
  ['门环借宿','兽首门环','020',13974,'云阶上捡到门环，记得问问门在哪里。','你只敲了一下，四面八方都有人把门开了一条缝。','一只门环拱进你的袖子。它说今晚谁家都不想回。'],
  ['枕头当票','方枕旧签','102',17955,'有只枕头只许侧着睡，翻个身就得另交一份租。','枕头滚了半圈，底下露出一座两进的小院。','阿铃：快翻回去！那家人正吃饭，汤都洒房梁上了。'],
  ['臼齿叫卖','裂纹白牙','011',6885,'换下的乳牙丢在巷口，夜里就有人挑担来收。','白牙开口喊价，一开腔，整条巷子的牙都跟着发酸。','阿铃拔腿就跑。它们按颗论斤，偏偏最爱收尖的。'],
  ['铁盔理发','牛角铁盔','200',10836,'上过阵的老盔有个毛病，逢初一十五要找人剃头。','铁盔自己掀了起来。下面空空的，只有一缕花白的头发。','理发匠叹了口气，给那缕头发仔仔细细编了个小辫。'],
  ['多余的座位','红漆矮凳','122',3300,'散席后别把最后一张凳子收起来。有人走得慢。','空凳朝你挪了一寸。底下钻出来个拄着筷子的小纸人。','它踮起脚，把最后一粒饭放进袖口。娘还没吃呢。']
 ].map(([title,sign,notes,x,tale,turn,end])=>({title,sign,notes,x,tale,turn,end}));
 const tones=['木','水','铃'],colors=['#ffb36a','#81ebdf','#e1abff'],fx=['click','pot','lamp'];
 const users=new WeakMap(),areas=new WeakMap(),all=0xffffff;
 const id=a=>a.zone*2+a.branch-1, bit=i=>1<<i,has=(n,i)=>!!(n&bit(i));
 const known=(d,i)=>!!(i>=0&&i<24&&(i>>1)*4<=d.clear);
 const count=n=>{let v=0;while(n){n&=n-1;v++}return v};
 const state=()=>s.traces??={heard:0,prints:0,focus:-1};
 function valid(d){
  const q=d?.traces;if(q===undefined)return true;
  if(!q||![q.heard,q.prints].every(x=>Number.isInteger(x)&&x>=0&&x<=all)||(q.prints&~q.heard))return false;
  if(!Number.isInteger(q.focus)||!(q.focus===-1||known(d,q.focus)))return false;
  for(let i=0;i<24;i++)if(has(q.heard,i)&&!known(d,i))return false;
  return true
 }
 const area=i=>BOOK[i>>1].name,road=i=>ROADS[i>>1][i%2].name;
 const leftRoad=i=>!!(i&1)&&!s.world?.records?.[48+i]&&!s.world?.records?.[47+i]?.done;
 function page(){
  if(!users.has(s))users.set(s,{i:state().focus>=0?state().focus:sc.branch?id(sc):Math.min(sc.zone,Math.floor(s.clear/4))*2,task:null});
  return users.get(s)
 }
 function locate(a){
  let cache=areas.get(a);if(cache)return cache;
  const i=id(a),x=entries[i].x;
  cache={x,i,last:-1};areas.set(a,cache);return cache
 }
 const region=pos=>pos<.37?'前段，驿碑左侧':pos<.545?'驿碑前一段':pos<.65?'过驿碑，未到宝箱':pos<.84?'高台宝箱右侧':'末段，右门之前';
 function focus(i){
  const q=state();q.focus=q.focus===i?-1:i;back();
  toast(q.focus<0?'已收起异闻路签':'已标记「'+road(i)+'」　'+(leftRoad(i)?'先解开'+road(i-1)+'的怪谈':'从'+area(i)+'西门入巷'),mint)
 }
 function trip(i){
  const q=state(),z=i>>1;
  if(!known(s,i))return;
  q.focus=i;
  if(has(q.prints,i)&&s.world?.records?.[48+i]){
   World.goto(z,i%2,1+i%2,entries[i].x);
  }else if((i&1)&&s.world?.records?.[48+i])World.goto(z,1,2,'left');
  else if((i&1)&&!leftRoad(i))World.goto(z,0,1,'right');
  else World.goto(z,4,0,145);
  save();toast('追踪 '+road(i)+'　·　'+(sc.room===4?'在西门按 F 入巷':sc.branch===1&&i%2?'按 F 进下一条背街':'沿地面找'+entries[i].sign),gold)
 }
 const mark=(n,i)=>has(n.prints,i)?'◆':has(n.heard,i)?'◇':'·';
 const way=i=>region(entries[i].x/World.size(i>>1,i%2,i%2+1));
 function hear(i){
  const u=page(),q=state();u.i=i;q.heard|=bit(i);
  if(!has(q.prints,i))q.focus=i;
  u.task={map:sc,i,start:t,last:-1,input:'',miss:0};
  openPanel('traces')
 }
 function near(){
  if(!sc?.branch||p.y<G-66)return null;
  const {x,i}=locate(sc);
  if(Math.abs(p.x-x)>81)return null;
  return {label:'听听'+entries[i].sign,fn:()=>hear(i)}
 }
 function answer(a,k){
  if(menu!=='traces'||a!==page().task||a.map!==sc)return;
  const i=a.i,e=entries[i],q=state();
  if(t-a.start<1.98)return;
  sound(fx[k]);
  if(+e.notes[a.input.length]!==k){a.miss++;a.input='';a.start=t+.16;a.last=-1;return}
  a.input+=k;
  if(a.input.length<3)return;
  const first=!has(q.prints,i),pair=first&&has(q.prints,i^1);
  if(first){
   q.prints|=bit(i);s.gold+=90;s.ore++;
   if(pair)Vessels.init(s).wards++;
  }
  if(q.focus===i)q.focus=-1;
  page().task=null;save();sound('chest');burst(p.x,G-81,mint,15);
  const reward=first?'爪印 '+count(q.prints)+' / 24　铜钱 +90　锻石 +1'+(pair?'　两闻齐，护封符 +1':''):'这则异闻已在册中，重听不重复领奖。';
  say('街角异闻　·　'+e.title,[e.turn,e.end,reward],first&&q.prints===all?'翻到扉页':'收好异闻',first&&q.prints===all?epilogue:back)
 }
 function epilogue(){
  say('异闻簿　·　第二十五声',['二十四枚爪印串成一条路，从桃花津走到红月寺。','合上册子，封皮底下又响了一声。阿铃飞快缩回爪子。','阿铃：你写了这么多家，怎么偏把咱们家给忘啦？'],'合上册子',back)
 }
 // 每一拍只触发一次。弹窗内用界面时间，世界暂停时也能播放。
 function pulse(a,clock){
  const n=Math.floor((clock-a.start)/.62);
  if(n<0||n>=3)return -1;
  const k=+entries[a.i].notes[n];
  if(n!==a.last){a.last=n;sound(fx[k])}
  return clock-a.start-n*.62<.52?k:-1
 }
 function task(a){
  const e=entries[a.i],k=pulse(a,t),playing=t-a.start<1.98;
  frame('异闻　·　'+e.title,area(a.i)+'　/　'+road(a.i)+'　·　听声或看字都能答');
  box(166,143,948,242,'#0e2333','#7e6955',11);
  c.save();panorama(a.i>>1,174,151,932,226,.40,true);rect(174,151,932,226,'#03101d8c');
  paint(c,a.i,369,343,1.65,t,k);c.restore();
  txt(e.tale,506,191,20,cream,'left',true,sans,3,581);
  txt(playing?'记住亮起的三个字，等回音结束。':'依次点下面三个音，可以重复点同一音。',506,235,17,mint,'left',true,sans,3);
  for(let n=0;n<3;n++){
   const x=559+n*165,y=307,j=a.input[n]??(k>=0&&a.last===n?k:-1);
   box(x-48,y-34,96,68,'#0b1c2ded',j>=0?colors[j]:'#98826b',12);
   brush(j>=0?tones[j]:'·',x,y,36,colors[j]||muted)
  }
  center(a.miss?(a.miss>1?'阿铃在地上写下　'+Array.from(e.notes,j=>tones[j]).join('　·　'):'阿铃：差一点！听，它又响了。'):'木是叩击，水是冒泡，铃声最长。关掉声音可记亮字。',640,417,18,gold);
  for(let j=0;j<3;j++)btn(257+j*267,452,232,63,tones[j]+'　'+['笃','咕','叮'][j],()=>answer(a,j),playing?'off':['gold','jade','normal'][j],23);
  btn(376,561,239,48,'再听一遍',()=>{a.input='';a.last=-1;a.start=t+.18},'jade');
  btn(658,561,239,48,'先记下线索',back)
 }
 function panel(){
  const u=page(),q=state();
  if(u.task&&u.task.map===sc){task(u.task);return}
  u.task=null;
  const i=u.i,z=i>>1,e=entries[i],got=has(q.prints,i),ok=known(s,i),pos=e.x/World.size(z,i%2,i%2+1);
  frame('异闻簿','听过 '+count(q.heard)+' / 24　　爪印 '+count(q.prints)+' / 24　　'+(q.focus<0?'尚未标记':'追踪 '+road(q.focus)));
  txt('十二地背街',166,155,19,gold,'left',true);
  txt('◇ 已听　◆ 已收',510,155,16,mint,'right');
  for(let j=0;j<12;j++){
   const n=j*2,unlocked=known(s,n);
   btn(162+j%2*180,180+Math.floor(j/2)*61,172,50,area(n)+'　'+(unlocked?mark(q,n)+' '+mark(q,n+1):'未至'),()=>{u.i=n+(has(q.prints,n)&&!has(q.prints,n+1)?1:0)},j===z?'gold':unlocked?'jade':'normal',16)
  }
  for(let j=0;j<2;j++){
   const n=z*2+j;btn(541+j*292,143,281,41,(j?'下篇　':'上篇　')+road(n)+'　'+mark(q,n),()=>u.i=n,i===n?'gold':'normal',17)
  }
  box(541,196,573,345,'#09222e','#896c49',10);
  panorama(z,550,205,555,118,.37,true);rect(550,205,555,118,'#06172580');
  paint(c,i,625,319,1,t,-1);
  brush(e.title,716,244,30,gold,'left',4);
  txt('找「'+e.sign+'」　·　'+way(i),715,290,16,cream,'left',true,sans,4,377);
  txt(e.tale,559,347,17,cream,'left',true,sans,0,540);
  if(got){
   txt(e.turn,559,382,16,mint,'left',false,sans,0,540);
   txt(e.end,559,409,16,cream,'left',false,sans,0,540)
  }else{
   txt(!ok?'先走到第'+nums[z]+'章。':leftRoad(i)?'先从西门入'+road(i-1)+'，解开怪谈后走右门。':i%2?'由'+road(i-1)+'的右门进入，或从舆图返回。':'从'+area(i)+'西门出发，进入'+road(i)+'。',559,382,17,mint);
   txt('沿地面找青焰下的怪物件，靠近按 F，依亮字顺序点三次。',559,409,16,muted)
  }
  const x=582,w=481,y=474;
  line(x,y,x+w,y,'#6b968e',4);
  for(let [v,name] of [[0,'左门'],[.545,'驿碑'],[1,'右门']]){jewel(x+w*v,y,6,gold);center(name,x+w*v,y+26,14,cream)}
  const loc=x+w*pos;
  if(has(q.heard,i))paw(c,loc,y-14,got?mint:gold);
  else{line(loc-24,y-10,loc+24,y-10,'#8bddd990',5);center('？',loc,y-23,17,mint,true)}
  if(sc.branch&&id(sc)===i)ellipse(x+w*p.x/sc.width,y,5,5,'white');
  txt('每则首得 90 铜钱、1 锻石。',167,574,16,cream);
  if(q.prints===all)btn(166,595,331,36,'重读扉页　·　第二十五声',epilogue,'jade');
  else txt('每地集齐两枚爪印，另得 1 张护封符。',166,609,16,muted);
  btn(542,564,260,56,q.focus===i?'取消追踪':'标记此闻',()=>focus(i),ok?'jade':'off');
  btn(818,564,295,56,!ok?'尚未抵达':got?'循爪印重访':(i%2&&!leftRoad(i))?'去下篇入口':'到'+area(i)+'西门',()=>trip(i),ok?'gold':'off')
 }
 function paw(ctx,x,y,col){
  ctx.save();ctx.translate(x,y);ctx.rotate(-.35);ellipse(0,3,7,5,col);
  for(let j=-1;j<=1;j++)ellipse(6*j,-6+Math.abs(j)*2,2.5,3.2,col);
  ctx.restore()
 }
 function paint(g,i,x,y,k,time,beat){
  const ink='#281c32',bone='#ffe6b3',wood='#a85b37',red='#c7403a',silk='#fed06e',jade='#67d4b2',ice='#c2e8f7',iron='#576180',black='#10202e',a=Math.sin(time*2+i),b=Math.cos(time*3.1)*3;
  const E=ellipse,L=line,R=(x,y,w,h,f,r=4)=>box(x,y,w,h,f,ink,r);
  function path(f,...v){g.beginPath();g.moveTo(v[0],v[1]);for(let j=2;j<v.length;j+=2)g.lineTo(v[j],v[j+1]);g.closePath();g.fillStyle=f;g.fill();g.strokeStyle=ink;g.lineWidth=2;g.stroke()}
  function ring(x,y,r,col=bone,w=5){g.beginPath();g.arc(x,y,r,0,7);g.lineWidth=w+3;g.strokeStyle=ink;g.stroke();g.lineWidth=w;g.strokeStyle=col;g.stroke()}
  function pair(fn){for(let j of [-1,1]){g.save();g.scale(j,1);fn(j);g.restore()}}
  function eyes(y=0){pair(()=>{E(10,y,7,5,ink);E(11+a,y,3,3,'#ff9855');E(12+a,y-1,1,1,bone)})}
  g.save();g.translate(x,y);g.scale(k,k);g.lineJoin='round';g.lineCap='round';
  E(0,0,51,7,'#0516268c');g.translate(0,-52+a*3);
  let col=colors[beat]||jade;
  const glow=g.createRadialGradient(0,0,1,0,0,59);
  glow.addColorStop(0,col+(beat>=0?'e4':'9f'));glow.addColorStop(1,col+'00');E(0,0,59,59,glow);
  for(let j=0;j<4;j++){const t=(time*.48+j*.27)%1;E((j%2?-1:1)*(39+6*Math.sin(j+t*5)),40-82*t,2,4,col)}
  switch(i){
   case 0:pair(()=>{const dx=13+a*6;path(ice,0,8,-dx,-38,7,-2);ring(dx,22,10,silk);L(0,1,dx-6,16,silk,5)});jewel(0,0,6,red);break;
   case 1:pair(j=>{g.translate(0,j*b*2+j*12);path(red,5,-9,31,3,46,-2,42,12,0,12);E(14,-3,9,4,ink);jewel(32,4,5,silk);L(6,10,41,10,bone,3)});break;
   case 2:for(let j=-1;j<=1;j++){let d=j*23,h=-34+Math.abs(j)*16;R(d-9,h,18,69-Math.abs(j)*16,'#448562');E(d,h,10,5,jade);E(d,h,7,3,ink);for(let n=0;n<2;n++)L(d-9,8+17*n,d+9,8+17*n,silk,2)}path(jade,0,-18,14,-37,36,-33);eyes(-4);break;
   case 3:ring(0,-8,29,wood,7);path(wood,-38,-12,38,-12,27,33,-27,33);for(let j=-2;j<=2;j++)L(15*j,-8,10*j,31,silk,3);for(let j=0;j<4;j++)L(-34+j*2,j*10-6,34-j*2,j*10-6,bone,2);E(0,-12,39,8,silk);E(0,-12,35,5,ink);eyes(-10);break;
   case 4:L(0,-30,0,31,ink,9);R(-20,29,40,7,wood);g.rotate(a*.19);L(-39,-19,39,-19,wood,7);pair(()=>{L(29,-19,12,14,bone,2);L(29,-19,45,14,bone,2);path(silk,11,13,46,13,38,24,19,24)});jewel(0,-19,7,silk);break;
   case 5:L(0,4,0,36,wood,7);L(-39,11,39,11,wood,6);path('#a9894d',-16,8,16,8,27,36,-27,30);E(0,-6,20,22,bone);eyes(-5);path(silk,-42,-13,0,-38,42,-13);L(-36,-13,36,-13,wood,4);break;
   case 6:E(0,0,38,37,'#ab5637');E(0,-2,35,34,bone);E(0,-2,6,6,ink);for(let j=0;j<8;j++){g.rotate(Math.PI/4);E(0,21,5,8,ink);if(j===1||j===6)E(0,20,2,3,red)}break;
   case 7:R(-27,-22,54,34,wood,13);for(let n=-2;n<3;n++)L(n*10,-20,n*10,7,silk,2);path(wood,-48,1,0,10,48,-6,32,26,-32,26);E(28,4,11,7,bone);E(28+a,4,5,5,ink);L(-39,32,40,32,jade,3);break;
   case 8:ring(0,-26,12,wood);R(-26,-16,52,44,'#ffe48a');for(let j=-1;j<=1;j++)L(j*19,-18,j*19,26,iron,5);R(-30,-21,60,9,iron);R(-30,23,60,12,iron);E(0,9,8,13+b,red);E(0,13,4,7,bone);break;
   case 9:path(bone,-30,-32,29,-28,24,-9,7,0,17,20,0,37,-28,13);path(red,-28,-15,-4,-8,-16,2);eyes(-10);L(-16,13,-2,18,ink,3);break;
   case 10:path('#e39775',-42,24,-12,-31,34,-23,42,13,-4,34);for(let j=25;j>=5;j-=5){E(9,-4,j,j,j%2?bone:'#b8685b')}E(-26,22,12,6,ink);break;
   case 11:L(-39,0,35,0,bone,6);path(bone,-28,0,-45,-22,-45,22);for(let j=0;j<4;j++)L(-18+j*10,-20+j*2,-10+j*10,20-j*2,bone,5);path(bone,12,-25,35,-16,48,4,16,15);E(27,-8,6,7,ink);E(28,-8,2,3,red);break;
   case 12:L(-27,-38,-27,39,wood,6);jewel(-27,-38,7,silk);path(red,-25,-33,42,-29+b,28,-6,40,13+b,8,6,-25,10);brush('驿',0,-11,24,bone);break;
   case 13:g.rotate(-.47);L(-33,-21,32,-21,bone,2);g.beginPath();g.moveTo(-34,-22);g.quadraticCurveTo(0,57,34,-22);g.strokeStyle=wood;g.lineWidth=8;g.stroke();L(0,-35,0,30,bone,4);path(ice,-8,20,0,38,8,20);break;
   case 14:path(iron,-24,-29,12,-29,10,5,36,13,36,29,-25,29);R(-30,-33,48,15,bone);L(-21,23,32,23,black,4);for(let j=0;j<4;j++)path(bone,-20+j*8,-20,-13+j*8,-20,-16+j*8,-9);break;
   case 15:g.rotate(a*.09);R(-40,-29,80,57,'#337981');for(let j=0;j<4;j++)for(let h=0;h<3;h++)if((j+h)%2)R(j*19-38,h*18-27,19,18,'#dc8564',1);eyes(-1);break;
   case 16:g.rotate(.56);path(ice,-11,9,-11,-42,12,-29,7,-14,14,-12,12,9);L(0,2,0,35,wood,10);R(-20,7,40,7,silk);L(-6,-30,-6,2,'white',2);break;
   case 17:L(-19,10,-24,37,ink,8);L(19,10,24,37,ink,8);R(-35,-16,70,44,iron);R(-40,-23,80,9,ink);R(-23,-6,46,28,ink);path(red,-19,17,-13,0,-5,8,2,-6,16,17);E(0,13,8,6,silk);break;
   case 18:L(0,18,b,45,bone,2);jewel(b,37,6,red);path('#e68251',0,-38,-41,-9,0,27,41,-9);L(0,-36,0,25,bone,2);L(-37,-10,37,-10,bone,2);eyes(-14);break;
   case 19:R(-32,-36,64,72,'#852e31');pair(()=>path(silk,8,-20,24,-33,25,-4,0,5));eyes(-12);ring(0,12,17,silk,6);jewel(0,-6,8,wood);break;
   case 20:R(-43,-25,86,48,'#724f85',18);R(-31,-25,62,47,'#bb7898',13);jewel(-5,-2,13,bone);g.rotate(.18);R(8,-17,22,48,bone);brush('当',19,5,16,red);break;
   case 21:path(bone,-32,-25,-19,-35,0,-30,22,-37,32,-24,24,11,13,38,1,6,-17,36,-25,5);L(0,-30,-6,-16,wood,2);L(-6,-16,4,-10,wood,2);eyes(-4);break;
   case 22:pair(()=>path(bone,23,-8,42,-32,39,-3,20,12));E(0,0,28,32,iron);R(-33,-4,66,33,black);eyes(7);L(0,-28,0,1,silk,5);R(-35,-9,70,8,iron);break;
   case 23:pair(()=>{L(22,0,29,33,'#a3362f',9);L(21,0,13,24,wood,6)});L(-22,20,22,20,red,6);R(-41,-12,82,15,red);L(-37,-10,37,-10,silk,2);E(0,-18,11,6,bone);break;
  }
  g.restore()
 }
 function wisp(ctx,x,y,clock){
  ctx.save();ctx.translate(x,y+Math.sin(clock*2.5)*3);
  const h=ctx.createRadialGradient(0,0,1,0,0,21);
  h.addColorStop(0,'#95ffdeba');h.addColorStop(1,'#60dcd800');
  ellipse(0,0,21,21,h);
  ctx.beginPath();ctx.moveTo(5*Math.sin(clock*4),-16);
  ctx.bezierCurveTo(0,-7,-11,-4,-7,6);ctx.bezierCurveTo(-1,15,16,3,5*Math.sin(clock*4),-16);
  ctx.fillStyle='#32ebcf';ctx.fill();ellipse(0,3,4,5,'#efffff');ctx.restore()
 }
 function draw(ctx,map,clock){
  if(!map.branch)return;
  const a=locate(map),i=a.i,x=a.x,e=entries[i],q=s.traces,got=has(q?.prints||0,i);
  if(menu!=='traces'&&users.get(s)?.task)users.get(s).task=null;
  if(Math.abs(x-map.cam-W/2)<W/2+100){
   let k=-1;
   if(Math.abs(x-p.x)<440&&!menu){
    if(a.start===undefined||clock-a.start>=5){a.start=clock;a.last=-1}
    k=pulse(a,clock)
   }else if(!menu)a.start=undefined;
   paint(ctx,i,x,G-7,1,clock,k);
   if(k>=0)banner(tones[k],x,G-177,colors[k],18);else wisp(ctx,x,G-176,clock);
   if(got)paw(ctx,x+39,G-95,gold)
  }
  if(menu||!q||q.focus<0||q.focus>>1!==map.zone)return;
  const goal=q.focus,x0=map.cam+27,y=204;
  const here=goal===i,txt2=here?(Math.abs(p.x-x)<96?'落地按 F 听回音':Math.abs(p.x-x)<495?'就在附近　·　留意青焰':way(i)+(p.x<x?'　→':'　←')):(goal>i?'过关后走最右边的门 →':'← 从左门折回上篇');
  box(x0,y,310,66,'#0b1d2cef','#a48656',9);
  txt('7　'+road(goal)+'　·　'+entries[goal].sign,x0+14,y+19,16,gold,'left',true);
  txt(txt2,x0+14,y+46,16,mint);
  paw(ctx,x0+282,y+20,has(q.prints,goal)?gold:mint)
 }
 return {panel,near,draw,valid,point:()=>sc.branch?entries[id(sc)].x:0}
})();
