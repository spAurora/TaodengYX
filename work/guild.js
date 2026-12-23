/* 桃灯夜行 · 同舟会。由本地人物接差，沿途退妖开路。 */
;(()=>{
 'use strict';
 const crafts=['行脚','药理','木作'];
 // 名字、专长、招募所需完工数、盘缠、肖像、随身本事、对白
 const people=[
  ['陆小渡',0,0,0,3,'结算多带回 20 文','船到了，风还没到。等它做什么？'],
  ['杏娘',1,0,36,0,'结算多带回 1 份药','苦的留给我，甜的包进糖纸里。'],
  ['石砚',2,0,56,1,'结算多带回 1 块锻石','斧头是借的，手艺可没借。'],
  ['飞絮',0,4,120,4,'差事所需路程减 2','我翻过屋脊，才知道月亮也赶路。'],
  ['葛伯',1,6,165,2,'结算多带回 2 份药','睡前嚼两粒，梦里就不晕船了。'],
  ['墨七',2,8,210,5,'结算多带回 2 块锻石','做木鸟最难的，是教它回家。']
 ];
 const halls=[
  ['议事堂','添一席，能多招一位会众。','可容纳','人'],
  ['飞鸽亭','让信鸽先去探路，每级少走一程。','路程减',''],
  ['灯油坊','沿河各家来添油，每单多收十二文。','每单多收','文']
 ];
 const timber=[2,5,9],spent=[0,2,7,16];
 // 每地上下两篇。前篇的结果就是后篇的起因。
 const jobs=[
  [2,'解开空船','渡口有条闲船，缆绳里长满了白胡子。','胡子一松，船底滚出一枚写着“娘”的鸡蛋。'],
  [0,'送蛋过河','船夫说，对岸有只母鸡等得嗓子都哑了。','才靠岸，蛋壳就裂了。小鸡头一句喊的却是船夫。'],
  [1,'诊脉听竹','竹节里传来咳嗽声，一根传一根。','竹子没病，是竹鼠给隔壁说书，嗓子冒了烟。'],
  [2,'搭一座书台','竹鼠想搭个小台子，坐下慢慢讲。','醒木一敲，半座山的竹笋都探出了头。'],
  [0,'借一阵风','晒谷场上连片谷壳也不飞，风上哪儿了？','在谷仓找着了。风困在一只打了死结的袖筒里。'],
  [1,'风也怕冷','风钻出袖口，抖个不停。快煮碗姜汤。','喝罢一喷嚏，谷壳全落进了隔壁的簸箕。'],
  [2,'修好半座桥','桥修到河心，剩下的木料就会自己游走。','木板翻过来，底下钉着两只小小的船桨。'],
  [0,'追上木桥','顺着水草寻，问它着急去哪儿。','木桥想送孩子上学。两岸的人索性替它留了活扣。'],
  [1,'给萤火上药','矿工救起几只淋湿的萤火，怎么也点不亮。','翅膀干了，亮光却一颗颗留在了药碗里。'],
  [2,'做盏矿灯','把药碗嵌进灯托，留一道能进风的缝。','吹口气，整条矿道都亮了。萤火跟在后头乘凉。'],
  [0,'递一封哑信','一封没有字的信，只能送给听得见潮声的人。','莳花的蚌娘接过信，轻轻念出了三味药名。'],
  [1,'调一剂潮水','蚌娘想治旧疾，方里偏缺一勺初一的潮水。','药服下去，卡在嗓子里的那粒珍珠终于唱起了歌。'],
  [2,'缝起沙漏','关楼的沙漏漏了，三更总比别处长。','漏眼堵好了，地上却积着一小堆发亮的时辰。'],
  [0,'还给守卒','把那点误了的时辰，一户一户送回去。','每户灯下都多了一刻钟，够守卒给孩子编只草蝈蝈。'],
  [1,'雪里寻香','病中的孩子说，雪地里有一股烤栗子味。','翻开雪堆，十几只刺猬正围着一只小火盆。'],
  [2,'添个小凳','请木匠给孩子添个凳子，低一些。','孩子的脚碰着地，刺猬的刺再也够不着他的衣摆。'],
  [0,'押一车冷炭','这车炭只在半夜结霜。押它去赤炉边瞧瞧。','炉火一旺，炭里传来一声闷闷的“好烫”。'],
  [1,'敷一张凉贴','炭堆里钻出一头中暑的小火牛。','凉贴刚贴上，它便吐出一圈细烟，替大家熏走了蚊子。'],
  [2,'钉牢云梯','云梯最上头少了一级，谁也摸不着云。','刚钉好，云上便探下一颗梳着双髻的小脑袋。'],
  [0,'送客下山','云上的小客人挑了两桶雨，要去山下浇花。','走到半山腰只剩两只空桶。沿路的花全开了。'],
  [1,'买个好觉','更夫三个月没合眼，求一味能睡熟的药。','药铺里只有一把睡着的锯子，鼾声比更鼓还响。'],
  [2,'锯一床月光','锯子醒了，肯帮更夫打一张床。','床脚用四截月光垫稳了。今夜连影子也睡得安稳。'],
  [0,'送一席素面','山门里点了十二碗面，没说谁来吃。','桌旁摆着六双筷子，另一头空着六把椅子。'],
  [2,'添一张圆桌','把两张长桌拼圆，给赶路的人都留个座。','筷子一动，满桌都是熟人。原来这顿面是请咱们的。']
 ];
 const states=new WeakMap(),seal='#f5cd7c',sea='#8eeed4',wine='#913638';
 const int=(n,m)=>Number.isSafeInteger(n)&&n>=0&&n<=m;
 const open=(d,id)=>int(id,23)&&Math.floor(id/2)*4<=d.clear;
 const hired=(a,i)=>!!(a.roster&(1<<i));
 const pop=a=>people.reduce((n,_,i)=>n+Number(hired(a,i)),0);
 const total=a=>a.log.filter(Boolean).length;
 const count=(a,i)=>a.log.filter(v=>v&&(v-1)%6===i).length;
 const stock=a=>2*total(a)-a.levels.reduce((n,m)=>n+spent[m],0);
 const active=(a,id)=>!a.log[id]&&(!(id%2)||!!a.log[id-1]);
 const inc=(a,i)=>Math.min(2,Math.floor(count(a,i)/3));
 function goal(a,id,i){
  return Math.max(4,10+4*(id%2)-3*(people[i][1]===jobs[id][0])-inc(a,i)-a.levels[1]-(i===3?2:0))
 }
 function valid(d){
  if(!d)return false;
  const a=d.guild;
  if(a===undefined)return true;
  if(!a||Array.isArray(a)||!int(a.roster,63)||!hired(a,0)||
    !Array.isArray(a.levels)||a.levels.length!==3||!a.levels.every(v=>int(v,3))||
    !Array.isArray(a.log)||a.log.length!==24||pop(a)>3+a.levels[0])return false;
  for(let k=0;k<24;k++){
   const r=a.log[k];
   if(!int(r,12)||r&&(!open(d,k)||!hired(a,(r-1)%6)||(k%2&&!a.log[k-1])))return false
  }
  if(stock(a)<0||people.some((v,i)=>hired(a,i)&&total(a)<v[2]))return false;
  const q=a.run;
  return q===null||!!q&&typeof q==='object'&&!Array.isArray(q)&&open(d,q.id)&&
    active(a,q.id)&&int(q.i,5)&&hired(a,q.i)&&int(q.n,goal(a,q.id,q.i))
 }
 function init(d){
  return d.guild??={roster:1,levels:[0,0,0],log:Array(24).fill(0),run:null}
 }
 function kill(d,m,scene){
  const a=d?.guild,q=a?.run;
  if(!q||!m||m.summon||!int(scene?.room,3)||!int(scene.zone,11)||!open(d,scene.zone*2))return '';
  const n=goal(a,q.id,q.i);
  if(q.n>=n)return '';
  q.n=Math.min(n,q.n+1+(scene.zone===(q.id>>1)?1:0)+(m.boss?3:m.elite?1:0));
  return q.n===n?people[q.i][0]+'回会 · 按 Alt+8 收取「'+jobs[q.id][1]+'」回礼':''
 }
 function recommend(a,id){
  return people.map((_,i)=>i).filter(i=>hired(a,i)).sort((i,j)=>goal(a,id,i)-goal(a,id,j))[0]
 }
 function choose(a,u,id){
  u.id=id;u.page=0;
  u.i=a.log[id]?(a.log[id]-1)%6:a.run?.id===id?a.run.i:recommend(a,id)
 }
 function view(d,a){
  if(!states.has(d)){
   const u={},z=Math.min(sc?.zone||0,Math.floor(d.clear/4));
   const start=z*2;
   choose(a,u,a.run?.id??(a.log[start]?start+1:start));states.set(d,u)
  }
  return states.get(d)
 }
 function owner(d,a){return d===s&&d.guild===a&&menu==='guild'}
 function recruit(d,a,u,i){
  if(!owner(d,a)||hired(a,i))return;
  const [name,,need,cost]=people[i];
  if(total(a)<need||pop(a)>=3+a.levels[0]||d.gold<cost)return;
  d.gold-=cost;a.roster|=1<<i;
  if(!a.log[u.id]&&!a.run)u.i=i;
  sound('lamp');toast(name+'入会 · '+people[i][6],sea)
 }
 function improve(d,a,k,lv){
  if(!owner(d,a)||a.levels[k]!==lv||lv>=3||stock(a)<timber[lv])return;
  a.levels[k]++;
  const q=a.run;
  if(q)q.n=Math.min(q.n,goal(a,q.id,q.i));
  const full=lv===2;
  if(full){d.ore=Math.min(1e12,d.ore+3);d.gold=Math.min(1e12,d.gold+100)}
  sound(full?'win':'lamp');toast(halls[k][0]+'修成第'+(lv+1)+'级'+(full?' · 铜钱 +100  锻石 +3':''),seal)
 }
 function send(d,a,id,i){
  if(!owner(d,a)||a.run||!hired(a,i)||!active(a,id)||!open(d,id))return;
  a.run={id,i,n:0};sound('gate');toast(people[i][0]+'已去'+BOOK[id>>1].name+'，沿途退妖为同伴开路。',sea)
 }
 function reward(d,a,id,i,kind){
  const qty=1+id%2;
  return [28+(id>>1)*4+12*a.levels[2]+(i===0?20:0)+(d.after&(1<<(id>>1))?18:0),
   (kind?0:qty)+(i===2?1:i===5?2:0),(kind?qty:0)+(i===1?1:i===4?2:0)]
 }
 function settle(d,a,u,q,kind){
  if(!owner(d,a)||a.run!==q||!active(a,q.id)||q.n<goal(a,q.id,q.i))return;
  const {id,i}=q,[cash,ore,medicine]=reward(d,a,id,i,kind);
  if(d.gold+cash>1e12||d.ore+ore>1e12||d.pots+medicine>1e12){toast('行囊已满，留出空位再收礼。');return}
  // Store the worker and the chosen gift together. Both the stock of timber
  // and each member's seniority are derived from this one immutable receipt.
  a.log[id]=i+1+6*kind;a.run=null;
  d.gold+=cash;d.ore+=ore;d.pots+=medicine;
  const all=total(a)===24;
  const next=jobs.findIndex((_,k)=>open(d,k)&&active(a,k));
  choose(a,u,id%2===0?id+1:next<0?id:next);
  save();sound('win');
  say(people[i][0]+'回禀　·　'+jobs[id][1],[
   jobs[id][3],
   '带回 2 捆木料、'+cash+' 铜钱'+(ore?'、'+ore+' 块锻石':'')+(medicine?'、'+medicine+' 份药':'')+'。',
   all?'十二地的灯都亮了。会馆的屋脊上，挂起一串长明灯。':
   count(a,i)===3||count(a,i)===6?people[i][0]+'认熟了路，今后办差少走一程。':
   id%2?'这一地的事办妥了。翻开差簿，还能读到当年的回信。':'又来了一封信。原来这件事还没完。'
  ],'回同舟会',()=>openPanel('guild'))
 }
 // 会馆随三处营造逐层点亮。楼顶的信鸽和灯穗独立摆动。
 const paths=new Map();
 function path(d,color,edge='#311e2b',w=1.6){
  if(!paths.has(d))paths.set(d,new Path2D(d));
  const p=paths.get(d);
  if(color){c.fillStyle=color;c.fill(p)}
  if(edge){c.lineWidth=w;c.strokeStyle=edge;c.stroke(p)}
 }
 function local(x,y,r=1){c.save();c.translate(x,y);c.scale(r,r)}
 function lantern(x,y,scale=1){
  local(x,y,scale);c.rotate(.12*Math.sin(t*2+x));
  line(0,0,0,24,'#402531',2);line(0,18,0,23,'#ffb237',2);
  ellipse(0,10,7,9,'#662338');ellipse(0,10,6,8,'#f96639');ellipse(-1,10,3,7,'#ffe178');
  for(const v of [2,18])line(-3,v,3,v,seal,1.8);c.restore()
 }
 function hall(x,base,scale,lv,k){
  local(x,base,scale);
  const roof=[['#348388','#11384a'],['#6572aa','#2d3958'],['#a95850','#5c2936']][k];
  const col=lv?'#9b4732':'#62434a';
  ellipse(0,1,83,7,'#17182889');
  box(-61,-48,122,47,'#46222a','#1e1829',2);
  for(const u of [-43,43]){
   box(u-13,-42,26,33,grad(u,-42,-9,lv?'#fc9b4f':'#825748',lv?'#ffeb95':'#5b4140'),'#d28e52',1);
   for(let n=-1;n<=1;n++)line(u+n*7,-41,u+n*7,-10,'#64332d',2);
   line(u-12,-21,u+12,-21,'#64332d',2)
  }
  for(let j of [-60,-24,24,60]){
   box(j-4,-48,8,47,col,'#2e1e28',2);rect(j-3,-45,2,41,'#c77243');
   box(j-7,-10,14,10,'#ad8e74','#50292d',2)
  }
  box(-70,-4,140,7,'#a4856c','#50313b',1);
  box(-28,0,56,6,'#e1b17c','#462831',2);
  box(-19,-37,38,31,'#ad4731','#48202a',1);line(0,-36,0,-7,'#682526',2);
  for(let i of [-4,4])ellipse(i,-17,2,2,seal);
  const tiers=1+(lv>=2?1:0)+(lv===3?1:0);
  for(let j=tiers-1;j>=0;j--){
   local(0,-46-j*25,1-j*.19);
   if(j)box(-48,-4,96,23,col,'#261d2f',3);
   path('M-80 -12Q-51 -10 -35 -32L35 -32Q51 -10 80 -12L62 2H-62Z',grad(0,-32,1,roof[0],roof[1]));
   for(let i=-6;i<=6;i++)line(i*5.6,-29,i*10.3,-2,'#b1baaf84',1.35);
   path('M-79 -12Q-64 8 0 -1Q64 8 79 -12',null,'#e7bb79',2.3);
   path('M-42 -38Q-41 -30 -30 -32H30Q41 -30 42 -38',null,'#ffd278',3);
   if(j===tiers-1)jewel(0,-36,6,'#ffdd83');
   if(j)for(const n of [-31,-13,13,31])jewel(n,11,5,seal);
   c.restore()
  }
  box(-27,-53,54,19,'#142935','#e3b25e',3);
  center(k===0?'同舟会':k===1?'飞鸽亭':'灯油坊',0,-43,14,seal,true);
  if(lv||!k)for(let j of [-1,1])lantern(j*68,-46,1.14);
  c.restore()
 }
 function vista(a,z,x,y,w,h){
  box(x,y,w,h,'#132431','#d8b980',9);
  c.save();c.clip();panorama(z,x,y,w,h,.6,true);
  rect(x,y,w,h,grad(x,y,y+h,'#0b264234','#2c16319b'));
  local(x+w/2,y+h-19,w/440);
  for(let i=-4;i<5;i++){
   box(i*56-27,-22,5,24,'#8f6344','#4d3330',2);
   box(i*56-30,-17,56,6,'#a9754d','#4d3330',1)
  }
  hall(-135,-8,.78,a.levels[1],1);hall(135,-8,.78,a.levels[2],2);
  hall(0,0,1.08,a.levels[0],0);
  if(total(a)===24){
   path('M-220 -169Q0 -95 220 -169',null,'#442733',2);
   for(let i=0;i<12;i++){const u=i*36-198;lantern(u,-132-u*u*.00076,.92)}
  }
  if(a.run||a.levels[1]){
   local((t*50)%490-245,-119+Math.sin(t*3)*6);
   c.scale(1,Math.cos(t*7)*.7);
   path('M-16 -6Q-9 -9 0 -1Q9 -10 18 -6Q7 -5 0 5Q-7 -5 -16 -6Z','#fff6c8','#623c34',1);
   c.restore()
  }
  c.restore();c.restore()
 }
 function actor(i,x,y,r){
  const k=people[i][4];
  if(k<4)drawNPC(c,x,y,k,t+i,r);
  else drawHero(c,x,y,{dir:1,job:k===4?2:3,look:k===4?3:2,rank:0,tier:0,attack:0,vy:0},t+i,r)
 }
 function gem(x,y,n){
  for(let j=0;j<3;j++){
   jewel(x+j*19,y,8,'#141a26');jewel(x+j*19,y,6,j<n?seal:'#535765');
   if(j<n)jewel(x+j*19,y,2.6,cream)
  }
 }
 function members(d,a,u){
  const n=total(a);
  for(let i=0;i<6;i++){
   const x=165+i%3*319,y=192+Math.floor(i/3)*219;
   const [name,craft,need,price,,,story]=people[i],yes=hired(a,i);
   box(x,y,306,207,grad(x,y,y+207,yes?'#245358':'#304456','#101f32'),yes?'#bfa267':'#657887',10);
   c.save();c.clip();panorama(i*2,x,y,306,91,.4,true);
   rect(x,y,306,94,grad(x,y,y+94,'#19243935',yes?'#224246':'#25384d'));
   actor(i,x+50,y+96,.97);c.restore();
   brush(name,x+107,y+30,28,cream,'left',4);
   txt(crafts[craft],x+281,y+29,17,seal,'right',true,sans,3);
   txt(people[i][5],x+107,y+67,15,sea,'left',true,sans,3);
   center(story,x+153,y+115,15,cream);
   rule(x+16,y+137,274,'#817565');
   const full=pop(a)>=3+a.levels[0],ok=n>=need&&!full&&d.gold>=price;
   txt(yes?'办差 '+count(a,i)+' 次':n<need?'需办 '+need+' 件差':full?'请扩建议事堂':'盘缠 '+price+' 文',x+15,y+169,15,yes?sea:seal);
   btn(x+145,y+149,145,41,yes?(a.run?.i===i?'正在办差':'已入会  ·  熟路 '+inc(a,i)):n<need?'尚未结识':full?'席位已满':ok?'邀请入会':'铜钱不足',()=>recruit(d,a,u,i),yes||!ok?'off':'gold',15)
  }
 }
 function build(d,a){
  vista(a,0,165,192,454,270);
  brush('一盏灯，一家人',388,232,30,cream,'center',5);
  box(165,476,454,147,'#0f2736','#4c7279',9);
  txt('会馆家底',186,506,21,seal,'left',true);
  txt('可用木料  '+stock(a)+' 捆',598,506,19,sea,'right',true);
  rule(186,528,410);
  txt('每件差事带回两捆木料，先修哪一处由你定。',185,556,16,cream);
  txt('每座建满，街坊另赠 100 铜钱、3 块锻石。',185,590,16,cream);
  for(let k=0;k<3;k++){
   const y=192+k*148,n=a.levels[k],cap=n===3,can=!cap&&stock(a)>=timber[n];
   const info=halls[k];
   box(636,y,476,135,grad(636,y,y+135,'#244354','#112431'),'#768986',10);
   c.save();c.beginPath();c.roundRect(642,y+4,132,127,6);c.clip();hall(708,y+111,.78,n,k);c.restore();
   brush(info[0],790,y+28,24,seal,'left');
   gem(914,y+28,n);
   txt(info[1],790,y+62,16,cream);
   txt(info[2]+' '+[n+3,n,n*12][k]+info[3],790,y+102,15,sea,'left',true);
   btn(933,y+83,163,39,cap?'已建满':(n?'加盖':'开工')+' · '+timber[n]+' 捆木料',()=>improve(d,a,k,n),can?'gold':'off',16)
  }
 }
 function dispatch(d,a,u){
  const id=u.id,z=id>>1,i=u.i,q=a.run,here=q?.id===id,n=goal(a,id,i),done=a.log[id];
  const job=jobs[id],match=people[i][1]===job[0],ready=here&&q.n>=n;
  const town=BOOK[z].name,visitor=!!(d.after&(1<<z));
  vista(a,z,165,192,424,195);
  if(total(a)<24){
   box(177,202,143,32,'#122035e1','#bd9967',6);
   center(town+'  ·  '+(a.log[z*2+1]?2:a.log[z*2]?1:0)+' / 2',249,218,16,cream,true);
   if(visitor&&!done){box(440,202,137,32,'#0e3438ec','#58ada2',6);center('已回访  +18 文',508,218,15,sea)}
  }
  for(let k=0;k<12;k++){
   const x=165+k%4*107,y=400+Math.floor(k/4)*54;
   const chosen=z===k,ok=open(d,2*k),color=chosen?'gold':!ok?'off':a.log[2*k+1]?'jade':'normal';
   btn(x,y,101,48,BOOK[k].name,()=>choose(a,u,2*k+(a.log[2*k]?1:0)),color,17);
   for(let j=0;j<2;j++)jewel(x+45+12*j,y+40,3.8,a.log[2*k+j]?(chosen?'#206b5b':sea):'#243248');
   if(q&&(q.id>>1)===k)jewel(x+90,y+11,6,chosen?'#aa3934':seal)
  }
  txt('在正街或背街退妖开路，去办差地每只多走一程。',165,582,16,cream,'left',false,sans,0,421);
  txt('每只走 1 程，精英 2 程，守灯人 4 程。',165,609,15,muted);
  box(605,192,507,431,grad(605,192,623,'#1c4350','#0e2231'),'#8e9488',10);
  // Two seals switch between the follow-up and the original receipt.
  for(let j=0;j<2;j++){
   const k=2*z+j;
   btn(622+87*j,206,80,33,(j?'下篇':'上篇')+(a.log[k]?' ✓':''),()=>choose(a,u,k),!j||a.log[k-1]?id===k?'gold':'normal':'off',15)
  }
  txt(done?'已交差　·　回信':ready?'同伴归来　·　待收礼':here?'同伴在路上':'擅长'+crafts[job[0]]+'　路程减 3',1094,223,16,done||ready?sea:seal,'right',true);
  box(622,252,473,101,grad(622,252,353,'#ffedc3','#d7ba85'),'#f7d297',6);
  for(const x of [623,1093]){
   box(x-4,248,8,109,grad(x,248,357,'#b86837','#5b2828'),'#381f28',3);
   for(let y of [252,352])box(x-6,y-3,12,7,'#f2c266','#613b2a',2)
  }
  brush(town+' · '+job[1],643,281,25,'#632c25','left');
  box(1023,266,49,30,null,wine,4);box(1026,269,43,24,null,wine,3);center(crafts[job[0]],1047,281,15,wine,true);
  txt(done||ready?job[3]:job[2],643,325,17,'#44252b','left',false,sans,0,433);
  if(done){
   actor(i,699,492,1.22);
   brush(people[i][0]+'的行记',778,394,24,seal,'left');
   txt(job[2],778,433,16,cream,'left',false,sans,0,310);
   txt('当日带回了'+(done>6?'金疮药':'锻石')+'和两捆木料。',778,471,16,sea);
   rule(625,511,464);
   const next=jobs.findIndex((v,j)=>open(d,j)&&active(a,j));
   txt(total(a)===24?'十二地大功告成，屋檐下长明灯不灭。':next<0?'继续探路，新城镇会有新差事。':'可重读回信，谢礼已收。',625,565,16,cream,'left',false,sans,0,285);
   btn(920,540,172,51,next<0?'去修会馆':'下一件差事',()=>next<0?u.page=2:choose(a,u,next),'jade',17);
   return
  }
  for(let j=0;j<6;j++){
   const x=622+j*80,y=367,on=i===j,yes=hired(a,j);
   const over=!here&&hot(x,y,73,93,()=>{if(!yes)u.page=1;else u.i=j});
   box(x,y,73,93,on?'#775133':over?'#28535c':'#132534',on?seal:over?sea:'#516975',7);
   c.save();c.clip();if(!yes)c.globalAlpha=.45;
   actor(j,x+35,y+64,.64);c.restore();
   if(yes&&people[j][1]===job[0]){jewel(x+62,y+12,7,'#6e4729');jewel(x+62,y+12,5,seal)}
   center(yes?people[j][0]:'待招募',x+36,y+78,15,on?seal:yes?cream:muted,true)
  }
  const rough=reward(d,a,id,i,0);
  if(ready){
   const amt=id%2+1;
   center('两捆木料  ·  '+rough[0]+' 铜钱'+(rough[1]>amt?'  ·  另加锻石 '+(rough[1]-amt):rough[2]?'  ·  另加药 '+rough[2]:'')+'　任选一份回礼',858,500,17,seal,true);
   for(let k of [0,1])btn(627+k*240,540,223,57,'收'+(k?'金疮药':'锻石')+' × '+amt,()=>settle(d,a,u,q,k),k?'jade':'gold',19);
   return
  }
  txt(crafts[people[i][1]]+' · '+people[i][0]+'　'+people[i][5],623,484,16,match?seal:cream);
  txt('熟路减 '+inc(a,i),1094,484,15,sea,'right');
  if(here){
   bar(623,504,473,24,q.n/n,'#e8db7b','#3ba892');
   center('沿途开路  '+q.n+' / '+n,860,516,15,cream,true,3);
   btn(622,546,178,54,'撤回 · 清空路程',()=>{
    if(owner(d,a)&&q===a.run)confirmAction('召回'+people[i][0]+'？本趟已走的 '+q.n+' 程将清空。',()=>{
     if(s!==d||a.run!==q)return;
     a.run=null;save();openPanel('guild')
    })
   },'normal',16);
   btn(813,546,280,54,'去'+town+'退妖　→',()=>{if(owner(d,a)&&a.run===q)World.goto(z,0)},'gold',18);
  }else{
   txt('回礼　木料 2 捆、'+rough[0]+' 文，另选锻石或金疮药。',623,521,16,muted);
   txt('路程 '+n+' 程',623,574,20,seal,'left',true);
   btn(762,546,331,54,q?'先查看'+people[q.i][0]+'的差事':'派'+people[i][0]+'去'+town,()=>q?choose(a,u,q.id):send(d,a,id,i),q?'normal':'gold',19)
  }
 }
 function panel(){
  const d=s,a=init(d),u=view(d,a),q=a.run;
  frame('同舟会　·　帮会','会众 '+pop(a)+' / '+(3+a.levels[0])+'　　已办 '+total(a)+' / 24　　木料 '+stock(a)+' 捆　　铜钱 '+d.gold);
  for(let n=0;n<3;n++)btn(165+n*144,136,136,42,['出门办差','招贤入会','修缮会馆'][n],()=>u.page=n,u.page===n?'gold':'normal',17);
  if(q){
   const max=goal(a,q.id,q.i);
   btn(607,136,505,42,'「'+jobs[q.id][1]+'」  '+people[q.i][0]+'　'+(q.n>=max?'已归来  ·  领取回礼':'已走 '+q.n+' / '+max+' 程  ·  查看'),()=>choose(a,u,q.id),q.n>=max?'gold':'jade',17)
  }else txt(['选城镇和同伴，派人办差后亲自退妖开路。','办差满 3 次和 6 次，各少走一程。','各地差事所得木料正好能建满三座楼。'][u.page],1110,157,17,sea,'right');
  if(!u.page)dispatch(d,a,u);
  else if(u.page===1)members(d,a,u);
  else build(d,a)
 }
 window.Guild={panel,valid,kill};
})();
