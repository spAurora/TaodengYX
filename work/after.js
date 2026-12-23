// 桃灯夜行 · 十二件旧物。街景由交还记录和一个回访位推导。
;(() => {
'use strict';
const tales=[
 ['兔耳朵响了','系颗小铃',
  '西门的兔灯补好啦。阿铃盯着那只红耳朵，连打三个喷嚏。',
  '汤圆婶摸出颗铃铛。“给它系上，瞧谁还敢偷咬！”',
  '风一吹，小铃响了。阿铃连忙张嘴，两排牙齿干干净净。',
  '婶子笑弯了腰。“这回不冤你，给你留了碗没放辣的。”'],
 ['散学的哨子','吹两长一短',
  '小笋在门前教小鬼吹竹哨。长音倒不难，短音总有人拖尾巴。',
  '“我没拖！”小鬼捂着嘴。山那头果然还在响。',
  '哨声刚落，墙头冒出个脑袋。“阿瓢！回家吃饭了！”',
  '小鬼蹦下墙，跑了两步又折回来。这回他规规矩矩走的门。'],
 ['借一把稻草','垫个鸟窝',
  '满仓给草人戴上补丁帽，帽檐底下探出一颗小脑袋。',
  '麻雀衔着草人的一绺胡子，左右为难。眼看就要下蛋啦。',
  '窝在帽檐下安好了。草人一宿没挪，膀子借它们靠着。',
  '满仓把一把谷子放在草人手里。“爹，这回有人陪你站岗啦。”'],
 ['小船也要出门','升起布帆',
  '菱嫂把小木桨搁进了玩具船。桨把上的牙印还在。',
  '“这船是闺女削的，非说也要教我点儿什么。你会升帆吗？”',
  '布帆兜住了风，船绕着木盆转。菱嫂跟着它转。',
  '岸边传来女儿的大嗓门。“娘！教你看风向，没让你跟着划！”'],
 ['量一量阿铃','刻下爪印',
  '阿秀把半截门框嵌回墙边，最下头几道刻痕空着。',
  '阿铃踮着后爪站得笔直。“耳朵算个头，尾巴也得算！”',
  '阿秀刻了两枚爪印。矮的那枚叫“站着”，高的那枚叫“吹牛”。',
  '阿铃对着木头比了半天，悄悄又把尾巴竖高了一寸。'],
 ['海底的叫卖声','冲螺口喊话',
  '虾小九抱着花螺等了半天。那头卖糖葫芦的正要收摊。',
  '“我喊得太轻，他听不见。帮我喊一串，要山楂个儿大的！”',
  '一串红山楂打着旋儿沉下来。虾小九抢在糖化之前咬了一口。',
  '他又往螺里塞了枚珍珠。“跟他说，多的给我存着，明儿还来！”'],
 ['关外的甜井','浇一瓢水',
  '马老七把水囊挂在井边。石缝里埋着一颗从故乡带来的枣核。',
  '“四十年没舍得吃的那颗枣，昨儿还是让骆驼给嚼了。”',
  '一瓢水下去，石缝里顶出两片新叶。马老七把缰绳挪远了些。',
  '“回头结了枣，头一个给骆驼。它也跟我走了四十年。”'],
 ['两头暖','添个萝卜鼻子',
  '绒儿堆了两个雪人，把红手笼从中间一套。大小两只手就牵上了。',
  '“奶奶那只总找不着回家的路。给她安个认路的鼻子吧！”',
  '萝卜尖朝着灶房。小雪人偏把自己的鼻子也拧了过去。',
  '绒儿摇头。“怪不得爷爷说，我俩闻见烤地瓜，谁也走不动。”'],
 ['第一锅粥','端两只空碗',
  '小炭头架起一口旧铁锅，把歪勺往锅沿一搭，竟然严丝合缝。',
  '“师父说我可以收徒了。怎么一个来喝粥的都没有？”',
  '粥刚盛好，师父就带着个比风箱还矮的娃娃坐下了。',
  '老头伸手要了第二碗。“他学打铁，我跟你学熬粥。”'],
 ['捎一片叶子','把线放长些',
  '云童的风筝往山下飞。线轴咕噜噜地转，只剩最后一圈。',
  '“树梢就在底下。能不能把你的腰带借我接一截？”',
  '线一收，风筝尾巴上挂着片槐叶。上头还粘着两粒米饭。',
  '云童一下就乐了。“我们家那棵树，开饭时正好够得着窗台。”'],
 ['枕边的木梳','替婆婆编辫儿',
  '卖梦婆枕着一截花布睡着了，手里的枣木梳还攥得紧紧的。',
  '阿铃小声嘀咕。“她说了，编两条，左边那条得比右边长。”',
  '梦里有人说，编歪了，娘给你重来。婆婆笑着摇了摇头。',
  '“娘，就是这个样子。左边的红绳还够我系朵花。”'],
 ['还有一副碗筷','敲三声碗沿',
  '守钟人把长竹筷摆在钟架下，迟迟没敢动手。',
  '“我师兄以前敲三声。我要是贪玩不理他，他就盛两碗。”',
  '叮，叮，叮。大钟轻轻应了一声。钟架下摆着两碗热饭。',
  '守钟人拿起筷子，扭头朝山门嚷了一声。“听见啦！这就来！”']
];
const x=z=>z===0?430:3000;
const hint=z=>(z===0?'西门内':'东门内')+' · '+tales[z][0];
const done=(d,z)=>!!((d.after||0)&(1<<z));
function count(d){let n=d.after||0,a=0;while(n){n&=n-1;a++}return a}
function valid(d){
 if(!d)return false;
 if(d.after===undefined)return true;
 return Number.isInteger(d.after)&&d.after>=0&&d.after<4096&&tales.every((_,i)=>!done(d,i)||d.side?.[i]===2)
}
const eligible=(a,d)=>a?.room===4&&d?.side?.[a.zone]===2&&!!tales[a.zone];
function near(){
 if(typeof sc==='undefined'||typeof s==='undefined'||typeof p==='undefined'||!p||!eligible(sc,s))return null;
 const z=sc.zone,object=tales[z],d=s;
 if(Math.abs(p.x-x(z))>46||p.y<524)return null;
 return {label:done(d,z)?'再看':'回访',fn:()=>{
  if(d!==s||!eligible(sc,d)||sc.zone!==z)return;
  if(done(d,z)){say('旧物 · '+object[0],[object[4],object[5]],'继续逛逛',back);return}
  say('回访 · '+object[0],[object[2],object[3]],object[1],()=>{
   if(d!==s||!eligible(sc,d)||sc.zone!==z||done(d,z))return;
   d.after=(d.after||0)|(1<<z);d.ore+=2;d.pots++;
   const all=d.after===4095;
   if(all){d.gold+=300;d.ore+=5}
   sound(all?'win':'lamp');save();
   say('街坊回礼 · '+count(d)+' / 12',[object[4],object[5],'收下 2 块锻石和 1 份金疮药。'],all?'打开百家包袱':'收下回礼',()=>{
    if(all)say('百家灯 · 十二地回礼',[
     '阿铃叼来一只花布包袱。十二块布头，十二种针脚。',
     '最里头绣着两行小字。“走到哪家都行。饭还温着。”',
     '另得 300 铜钱和 5 块锻石。各地的旧物旁亮起十二盏小灯。'
   ],'收起包袱',back);
    else back();
   })
  },'等会儿再来')
 }}
}

const {sin,cos,PI}=Math,ink='#38222c',wood='#985334',cream='#fff2c8',amber='#ffcb68',
red='#d64034',jade='#3f9e86',brown='#613628',blue='#4082a2',black='#231b2c';
const paths=new Map();let c;
function D(d,f,b=ink,w=2){
 if(!paths.has(d))paths.set(d,new Path2D(d));const p=paths.get(d);
 if(f){c.fillStyle=f;c.fill(p)}if(b){c.strokeStyle=b;c.lineWidth=w;c.stroke(p)}
}
function line(x,y,u,v,b=ink,n=2){c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.lineWidth=n;c.strokeStyle=b;c.stroke()}
function box(x,y,w,h,f,b=ink,n=2){
 c.fillStyle=f;c.fillRect(x,y,w,h);if(b){c.strokeStyle=b;c.lineWidth=n;c.strokeRect(x,y,w,h)}
}
function ring(x,y,w,h,q,b=ink,n=1.8,a=0){
 c.beginPath();c.ellipse(x,y,w,h,a,0,PI*2);
 if(q){c.fillStyle=q;c.fill()}if(b){c.strokeStyle=b;c.lineWidth=n;c.stroke()}
}
function at(x,y,a=0,r=1,v=r){c.save();c.translate(x,y);c.rotate(a);c.scale(r,v)}
function end(){c.restore()}
function glow(x,y,r,q){
 const g=c.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,q+'ad');g.addColorStop(.53,q+'45');g.addColorStop(1,q+'00');
 box(x-r,y-r,r*2,r*2,g,null)
}
function twinkle(x,y,r,q){at(x,y,0,r/6);D('M0 -8L1 -2L6 0L1 1L0 8L-1 1L-6 0L-1 -2Z',q,null);end()}
function beam(x,y,u,v,w=7){
 line(x,y,u,v,ink,w+3);line(x,y,u,v,wood,w);line(x-1,y-1,u-1,v-1,'#e89e57',1.6)
}
function cord(x,y,u,v){line(x,y,u,v,ink,4);line(x,y,u,v,red,2)}
function bench(y=-32){
 for(const i of [-1,1]){beam(i*43,y,i*46,-3,9);beam(i*45,y+14,i*28,y+2,5)}
 box(-51,y,102,14,brown);box(-58,y-5,116,10,wood);line(-55,y-3,55,y-3,amber,2);
 for(const i of [-1,1])ring(i*48,y,1.8,1.8,amber,null)
}
function pole(a=-40,y=-137){
 beam(a,-3,a,y-6,9);beam(a,y+31,a+30,y,5);beam(a-13,y,a+84,y,8);
 for(let j=0;j<3;j++)line(a-6,y+7+j*3,a+6,y+6+j*3,amber,2);
 box(a-12,-10,24,9,'#8a8383')
}
function bell(x,y,r=1){
 at(x,y,0,r);ring(0,0,8,8,'#ef9a29');ring(-2,-3,4,2,cream,null);
 line(-5,2,5,2,brown,1.5);line(0,2,0,7,brown,1.5);end()
}
function bow(x,y,v=1){
 at(x,y,0,v);D('M0 0Q-12 -13 -10 -3Q-13 6 0 0Q13 6 10 -3Q12 -13 0 0L5 11L1 10L0 4L-3 11L-7 10Z',red,ink,1.1);ring(0,0,3,3,amber,ink,1);end()
}
function steam(x,y,t){
 for(let i=0;i<4;i++){
  const f=(t*.48+i*.25)%1;
  c.save();c.globalAlpha*=.60*sin(PI*f);
  ring(x+sin(t*3+i*3+f*4)*10,y-38*f,4+f*8,6+f*8,'#ffefd4',null);c.restore()
 }
}
function bowl(x,y,r,t,hot){
 at(x,y,0,r);D('M-21 -9Q-20 5 -8 8V11H8V8Q20 5 21 -9Z','#e4ece3');ring(0,-9,21,5,cream);
 D('M-17 -5Q0 2 17 -5M-13 3Q0 7 13 3',null,blue,2);
 if(hot){ring(0,-12,16,5,'#fff9ea','#cdb898',.9);steam(0,-14,t)}end()
}
function littleGhost(x,y,t,r=.8,asleep=false){
 at(x,y+sin(t*3)*4,.09*sin(t*2),r);glow(0,0,38,'#5cfedf');
 D('M-15 4C-22 -25 23 -22 17 4L15 13L21 21L8 18L4 23L-3 18L-14 20Z','#bfefe4','#193b45',2.2);
 ring(-5,-7,8,4,'#f4fff5',null,0,-.3);
 for(let j of [-1,1]){
  if(asleep)line(4*j,-2,10*j,0,black,2);else ring(6*j,-1,2,3,ink,null);
  ring(j*10,4,3,1.6,'#ff9b9d',null)
 }
 ring(0,5,2.4,2.9,'#b54d52',ink,1);end()
}
function waves(x,y,t,col){
 for(let j=0;j<3;j++){
  let u=(t*.9+j/3)%1;c.save();c.globalAlpha*=sin(PI*u);
  c.beginPath();c.arc(x,y,9+22*u,-.9,.34);c.lineWidth=2.6;c.strokeStyle=col;c.stroke();end()
 }
}
function rabbit(t,ok){
 pole(-49,-145);at(6,-145,sin(t*1.9)*.09);cord(0,0,0,57);
 glow(0,78,73+sin(3*t)*3,'#ffb337');
 ring(0,83,34,29,'#f3aa5f',ink,2.5);ring(-30,81,11,11,cream);ring(-2,80,27,24,'#ffefac','#d59344');
 for(let j=-1;j<=1;j++)ring(j*7,83,12,26,null,'#c477433b',1.3);
 ring(5,35,9,21,cream,ink,2,-.25);ring(5,35,4.3,15,'#ff9d90',null,1,-.25);
 ring(26,35,9,21,'#f8c384',ink,2,.5);ring(26,35,5,16,red,null,1,.5);
 for(let i=0;i<4;i++)line(14+i*4,37+i*2,17+i*4,33+i*2,ink,1.6);
 ring(16,65,26,21,'#ffefb7',ink,2.4);ring(10,61,13,9,'#fffadc',null);
 for(const j of [5,28]){ring(j,64,3,4,'#923333',null);ring(j-1,63,1,1,'#ffeb97',null)}
 D('M11 71Q14 76 17 71Q19 76 22 71',null,ink,1.6);bow(9,87,1.1);
 if(ok){cord(9,88,9,101);bell(9,104,1.15);twinkle(19,99,4+sin(t*6)*2,cream)}
 for(let i of [-1,1]){ring(i*16,110,11,5,cream);cord(i*16,114,i*16,126)}
 end()
}
function whistle(t,ok){
 // 竹哨课的回声按两个长拍、一个短拍出现。
 const beat=t%3.6,on=beat<.78||beat>1.1&&beat<1.88||beat>2.2&&beat<2.52;
 for(const j of [-1,1]){line(-29+j*8,-33,-29+j*11,-9,'#2b3448',10);ring(-27+j*11,-6,9,5,'#233346')}
 at(-27,-52,sin(t*3)*.035);
 D('M-12 -10H10L21 29L-20 29Z',jade);D('M-10 -6L0 9L11 -8M-16 19H16',null,cream,4);
 ring(-5,-56,10,11,black);bow(-2,-51);
 ring(0,-29,25,24,black);ring(4,-25,22,20,'#ffc68f');
 D('M-23 -24Q-28 -52 0 -54Q27 -50 27 -31L17 -40L9 -29L7 -39Q1 -28 -9 -24L-14 -14Z','#302438');
 for(let j of [-4,15]){ring(j,-23,2.3,on?1:3,ink,null);ring(j,-18,4,2,'#ec8b73',null)}
 ring(8,-16,3,2.6,brown,null);
 line(9,-15,42,-19,ink,10);line(9,-15,42,-19,'#d6b53c',7);
 for(let j of [23,33])ring(j,-15.8-(j-16)*.12,1.9,1.9,ink,null);
 line(0,1,22,-10,ink,13);line(0,1,22,-10,jade,10);ring(22,-12,6,6,'#ffd099');
 if(on)waves(42,-19,t,'#f8ffac');end();
 littleGhost(46,-50,t,.86);
 if(ok){littleGhost(24,-120,t+1,.74);if(!on)waves(37,-118,t,'#93fffa')}
}
function straw(t,ok){
 beam(0,-6,0,-117,8);beam(-61,-55,61,-55);
 D('M-25 -69L-48 -66L-46 -43L-20 -46L-25 -15L0 -21L26 -15L21 -46L47 -43L49 -65L20 -69Z','#497d82');
 D('M-17 -65L1 -46L18 -65M-23 -37H23',null,amber,3);
 ring(0,-87,24,22,'#d4aa57');
 for(let i=-1;i<=1;i+=2)ring(9*i,-88,2.5,3,ink,null);
 D('M-10 -78Q0 -73 10 -78M-6 -80L-7 -74M4 -80L3 -74',null,ink,1.6);
 at(0,-103,.08+.02*sin(t*2));ring(0,0,42,8,'#bd853b');
 D('M-41 -1Q-22 -7 -13 -20L0 -24L13 -20Q23 -7 41 -1Q0 7 -41 -1Z','#ffcb67');
 D('M-23 -9L-9 -2L0 -23M9 -4L5 -21',null,'#a16131',1);box(6,-14,12,10,red,brown,1.5);line(5,-8,9,-8,cream,1.3);end();
 at(35,ok?-103:-67+sin(t*4)*3);
 if(ok){ring(0,0,20,8,'#ac672e');for(let j=-1;j<=1;j++)ring(j*8,-5,4,6,'#dcfff1',ink,1)}
 ring(2,ok?-14:-3,12,8,'#ab6733');ring(-5,ok?-19:-9,8,7,'#f3bc77');
 at(-5,ok?-19:-9);ring(-2,-1,1.5,1.5,black,null);D('M-6 0L-15 2L-6 4Z',amber,ink,1);ring(10,5,8,4,brown,null,1,-.25);end();end()
}
function boat(t,ok){
 D('M-63 -40L-50 -7Q0 5 50 -7L63 -40Z',wood);
 for(let i=-4;i<=4;i++)line(i*13,-38,i*11,-8,brown,1);
 ring(0,-40,63,13,'#388aa8',ink,3);ring(0,-40,59,10,null,'#acfffc',2);
 D('M-57 -18Q0 -6 57 -18',null,'#383846',4);
 at(12*sin(t*1.4),-50+2*cos(t*2),sin(t*2)*.055);
 D('M-43 -9Q0 3 46 -13L32 7L-28 7Z','#bd6539');line(-34,-4,35,-7,amber,3);
 beam(-3,0,-3,-73,4);
 if(ok){D('M0 -69Q27 -58 32 -19L0 -15Z',cream);D('M1 -60Q19 -47 23 -27L1 -23Z',red,brown,1);
  ring(12,-34,6,6,amber,null);D('M-4 -73L-21 -73L-13 -68L-23 -62L-4 -64Z',red,ink,1)}
 at(-22,-7,-.62+.09*sin(2*t));beam(0,-33,0,7,4);
 D('M-3 3L-7 16L-5 29L5 29L7 16L3 3Z','#ffbd66');line(0,6,0,25,brown,1);end();end()
}
function measure(t,ok){
 box(-27,-138,56,137,'#874229');box(-24,-135,47,135,'#c87e42',brown);
 D('M-35 -140L18 -142L35 -130L-35 -128Z',wood);
 line(-20,-130,-20,-1,amber);line(18,-126,18,-1,brown,1);
 D('M-15 -118Q-4 -70 -11 -44T-10 -9M8 -105Q3 -84 12 -65',null,'#97522c',1.5);
 for(let i=0;i<10;i++)line(-22,-114+10*i,-17+(i%3===0?10:3),-114+10*i,cream,1.4);
 for(let i of [-114,-98,-79,-71,-41])line(-17,i,-2,i,brown,2.5);
 if(ok)for(let i of [-86,-38]){
  at(8,i,-.28);ring(0,3,5,4,cream,brown,1);
  for(let j=-1;j<2;j++)ring(j*5,-3+Math.abs(j)*2,1.9,2.6,cream,brown,.8);end()
 }
 for(let [u,r] of [[35,1.25],[50,.78],[-38,.9]]){
  at(u,-1,0,r);glow(0,-26,32+3*sin(t*2+u),'#75ffc0');
  D('M-7 0L-4 -19H3L7 0Z','#dbedb0');
  D('M-14 -16C-19 -40 15 -43 15 -16Q0 -11 -14 -16Z','#28b69a');
  ring(-5,-28,4,2,cream,null,1,-.6);ring(7,-23,2,2,cream,null);end()
 }
}
function conch(t,ok){
 bench(-28);
 for(let j=0;j<4;j++){
  const f=(j*.25+.27*t)%1;
  ring(-45+9*cos(t*3+f*9),-51-f*92,2+4*f,2+4*f,'#dbffee52','#e3ffff',1)
 }
 at(-38,-34);D('M-4 0Q-10 -12 -15 -14Q-26 -16 -19 -32Q-16 -38 -15 -30Q-16 -20 -7 -21Q-6 -25 -10 -38Q-9 -50 -4 -42L1 -23L7 -29Q12 -31 10 -23L2 -13L6 -1Z','#ed7160');end();
 if(ok){at(35,-34,.12);beam(0,-4,0,-111,3);for(let i=0;i<5;i++){
  ring(0,-99+i*16,9,9,'#d63532');ring(-3,-102+i*16,3,2,'#fff2ba',null,0,-.6)
 }end()}
 at(-5,-57,-.14);glow(0,-6,48,'#ef917a');
 D('M-32 5L-41 -15L-29 -17L-27 -42L-12 -35L3 -53L13 -36L25 -41Q22 -15 41 -8Q32 26 -12 22Z','#f1a27e');
 D('M21 13Q33 -10 4 -29C-24 -44 -44 0 -18 14C10 31 27 -7 0 -16C-17 -22 -24 -4 -11 3Q0 8 2 -2',null,'#8d4043',5);
 D('M21 10Q30 -10 4 -26C-20 -40 -40 0 -17 11Q3 21 9 4',null,cream,3);
 ring(32,4,10,21,'#8e3e45',cream,4,.52);end();waves(22,-58,t,'#fff7aa')
}
function well(t,ok){
 pole(-41,-133);
 for(let j=0;j<3;j++){
  box(-51,-48+15*j,102,15,['#776e68','#a29988','#8a837c'][j]);
  for(let i=-1;i<=1;i++)line(i*30+(j%2?7:-7),-48+15*j,i*30+(j%2?7:-7),-34+15*j,ink,1.6)
 }
 ring(0,-51,56,10,'#c5b59a');ring(0,-51,44,6,'#1d5567');ring(5,-49,20,1.7,'#8cecea',null);
 line(22,-131,22,-83,brown,3);
 at(22,-65);ring(0,-9,14,13,null,ink,3);D('M-15 -10L-12 11H12L15 -10Z','#a8592e');ring(0,-10,15,4,'#387e9a');line(-13,4,13,4,amber);end();
 at(-27,-130,.06*sin(2*t));
 cord(0,0,0,18);D('M-5 10H5L7 19Q30 60 0 60Q-25 59 -8 25Z','#db903c');
 D('M-6 24Q-20 56 -3 56Q12 56 10 41',null,brown,1.7);
 box(-7,8,14,6,'#b44333',ink,1.4);ring(-3,37,4,8,'#f2bb60',null,0,.27);end();
 D('M26 -18L37 -10L46 -13L52 -6L61 -1H17Z','#be9569');
 if(ok){at(43,-11,.09*sin(3*t));line(0,0,0,-23,'#406324',3);
  D('M0 -16Q-18 -13 -19 -29Q-5 -29 0 -16Q8 -36 22 -32Q22 -15 0 -16Z','#8ace44');
  line(0,-16,14,-28,'#ecee7d',1.6);twinkle(13,-30,4+2*cos(t*4),cream);end()}
}
function snow(t,ok){
 for(let j=0;j<2;j++){
  at(j?32:-26,0,0,j?.8:1);
  ring(0,-25,33,25,'#a8dcec');ring(0,-29,30,20,'#fffefd',null);
  for(let y of [-26,-12])ring(0,y,3,3,ink,null);
  ring(0,-55,23,10,j?red:jade);ring(0,-75,27,24,'#f8ffff');
  for(let i of [-1,1]){ring(i*10,-76,2.6,3.1,ink,null);ring(i*17,-69,4,2,'#fcacab',null)}
  D('M-5 -65Q0 -61 6 -65',null,ink,1.4);
  if(j){at(0,-89,.26);D('M-18 0L-14 -24H14L18 0Z','#ce4945');beam(-20,0,20,0,3);end()}
  else{ring(-2,-95,24,16,jade);ring(-3,-111,7,7,amber);ring(0,-90,27,6,'#e6edcf')}
  if(ok)D('M-2 -76L21 -71L-2 -68Z','#f47c20',ink,1.5);end()
 }
 at(4,-32,.14);D('M-23 -12Q0 -8 23 -12V12Q0 8 -23 12Z',red);
 for(let j of [-1,1])ring(j*21,0,6,13,cream);
 twinkle(0,0,6,cream);end();
 for(let j=0;j<7;j++)ring(sin(13*j+.75*t)*56,-132+128*((t*.25+j/7)%1),1.8,1.9,'#ffffff',null)
}
function porridge(t,ok){
 glow(0,-25,60,'#ff673b');beam(-30,-3,26,-13,9);beam(33,-3,-24,-12,9);
 for(let i=-2;i<=2;i++){
  let h=10+4*sin(i*7+t*9);
  ring(i*9,-19,7,h+7,'#f3681e',brown,1,.14*i);
  ring(i*9,-16,5,h,'#ffca39',null)
 }
 for(let i of [-1,1])ring(41*i,-58,9,8,null,ink,5);
 D('M-43 -60Q-39 -24 -25 -24H25Q39 -24 43 -60Z','#303345');
 D('M-36 -53Q-33 -35 -26 -32',null,'#767a8e',3);
 ring(0,-61,43,11,'#787b89');ring(0,-61,38,8,'#ffe195');
 for(let i=0;i<9;i++)ring((i-4)*7,-62+3*cos(i*4+t*2),2,1.6,cream,null);
 steam(-17,-67,t);steam(3,-65,t+.6);
 at(15,-58,-.32);D('M-4 -3L-6 -43L1 -53V-79H9L8 -50L3 -40V-3Z','#81757a');
 ring(4,-73,2,3,ink,null);ring(-2,-4,12,6,'#686876');ring(-2,-6,9,3,cream,null);end();
 if(ok){bowl(-40,-10,.84,t,true);bowl(40,-10,.84,t+.72,true)}
}
function kite(t,ok){
 const w=5+11*cos(t*1.2),h=-114+8*sin(t*1.73);
 c.beginPath();c.moveTo(-24,-21);c.quadraticCurveTo(0,-40,w,h);c.lineWidth=1.7;c.strokeStyle=cream;c.stroke();
 at(-24,-21,.17);beam(-17,0,17,0,7);box(-12,-15,24,30,'#f4e9ca');
 for(let i=-12;i<15;i+=4)line(-11,i,11,i-2,wood,1.2);
 for(let i of [-1,1])beam(13*i,-16,13*i,16,6);end();
 at(w,h,.12*sin(t*2)+.18);
 for(let i of [-1,1]){
  at(0,0,0,i,1);
  D('M0 -13Q25 -25 43 -9L34 -8L39 -2L27 -3Q22 12 6 6L21 34L0 18Z','#114958');
  D('M5 -10Q24 -19 35 -11L14 -5Q26 -2 20 1Q8 5 5 -10Z','#72d0b6',ink,1.1);
  D('M6 9L18 30L5 15Z',red,null);
  at(17,28,.13*sin(3*t+i));D('M0 0Q21 12 12 25Q6 33 14 41L7 40Q-2 35 8 22Q15 13 -3 1Z',i===1?amber:red,ink,1);
  if(i===1&&ok){
   D('M11 39Q34 30 31 51Q8 56 11 39Z','#8cce45');line(10,39,27,48,'#53662b',1);
   ring(21,40,3.5,1.7,cream,brown,.7);ring(24,45,3.5,1.7,cream,brown,.7,.8)
  }
  end();end()
 }
 ring(0,0,8,13,'#ffe8a5');ring(0,-12,9,9,'#193647');
 for(let i of [-1,1])ring(4*i,-13,2,2,cream,null);
 D('M-4 -9L0 -5L4 -9Z',amber,null);bow(0,6,.75);end()
}
function pillow(t,ok){
 bench(-26);glow(5,-89,70,'#dbaefc');
 at(19+sin(t)*4,-116+4*cos(t*2),-.38);
 D('M7 -23A24 24 0 1 0 25 10Q-11 11 7 -23Z','#ffde8b',brown,1.6);
 twinkle(13,-8,6+sin(t*3)*2,cream);end();
 D('M-45 -36Q-55 -50 -45 -64Q0 -57 45 -64Q56 -49 46 -36Q0 -29 -45 -36Z','#dd7175');
 for(let i=0;i<6;i++)twinkle(i*15-38,-45,4,cream);
 at(-9,-70+sin(t*2)*1.5,-.14);
 ring(-1,-2,33,30,'#695361');ring(0,2,27,21,'#f9cc9c');
 D('M-25 1Q-29 -16 -9 -23Q20 -32 27 -1Q20 -5 15 -15Q8 -1 -12 -4Q-17 -9 -17 -13Z','#dac1b9');
 for(let j of [-1,1]){
  at(0,0,0,j,1);D('M4 3Q8 7 14 4',null,ink,2.2);ring(15,10,6,2.5,'#f9907d',null);
  if(ok){let n=j===1?3:5;for(let i=0;i<n;i++)ring(27+(i%2)*4,4+i*6,5.5,6.5,'#d6bebb',ink,1.5);bow(29,n*6+5,.8)}
  else ring(28,0,5,11,'#e1cbc6');end()
 }
 D('M-3 12Q0 14 3 12',null,ink,1.6);end();
 at(29,-45,-.22);for(let u=-14;u<=14;u+=4)line(u,0,u,9,brown,2.8);
 D('M-17 0Q-16 -22 15 -8L18 0Z','#b15333');line(-10,-4,11,-4,amber,1.2);end()
}
function chime(t,ok){
 pole(-47,-143);bench(-25);
 at(-3,-140,ok?.055*sin(5*t):0);ring(0,10,7,7,null,brown,5);
 D('M-30 67Q-21 62 -21 34Q-21 16 0 16Q21 16 21 34Q21 62 30 67Z','#4c8876');
 ring(0,67,30,6,'#14394a',amber,2);line(-20,36,20,36,amber,2);
 for(let j=-1;j<2;j++)ring(j*12,49,4,4,'#edb658',brown,1);
 D('M-17 31Q-12 21 -5 21',null,'#bde5a7',2);bell(0,70,.72);
 if(ok)waves(27,57,t,cream);end();
 bowl(-22,-42,.88,t,ok);if(ok)bowl(24,-42,.88,t+.67,true);
 at(-15,-53,ok?.20+.07*sin(t*5):.07);
 for(let j of [0,6]){line(-33,j,27,j,ink,4);line(-33,j,27,j,amber,2);line(-28,j,-20,j,red,2)}
 end()
}
const scenes=[rabbit,whistle,straw,boat,measure,conch,well,snow,porridge,kite,pillow,chime];
function garland(t){
 at(0,-265);D('M-78 0Q0 29 78 0',null,ink,2.3);
 for(let i=0;i<12;i++){
  let u=i*12-66;
  at(u,14.5*(1-u*u/6084),.12*sin(t*2+u));
  glow(0,6,14,i%2?'#fca825':'#ff744f');ring(0,6,5,6,i%2?amber:'#ff8255',brown,1.4);
  ring(-1,5,2,4,cream,null);line(-2,0,2,0,brown);line(0,12,0,15,amber,1.4);end()
 }
 end()
}
function plaque(name,ok,t){
 const w=16+8*name.length;
 at(0,-218+(ok?0:2*sin(t*3)));
 c.beginPath();c.roundRect(-w,-13,w*2,26,6);
 c.fillStyle='#1d2231ef';c.fill();c.lineWidth=1.55;c.strokeStyle=ok?'#64ceba':'#ffcb6a';c.stroke();
 c.font='bold 15px "Microsoft YaHei",sans-serif';c.fillStyle=ok?'#97f4d6':'#ffeda7';
 c.textAlign='center';c.textBaseline='middle';c.fillText(name,0,.6);
 for(let i of [-1,1])twinkle(i*(w-8),0,ok?3:3+sin(t*4),ok?'#82efce':amber);
 if(!ok)D('M-6 14L0 22L6 14Z',amber,ink,1.4);end()
}
function draw(ctx,a,t=0){
 const d=a?.owner||(typeof s==='undefined'?null:s);
 if(!eligible(a,d))return;
 const z=a.zone,u=x(z),ok=done(d,z);
 if(u<a.cam-100||u>a.cam+1380)return;
 c=ctx;at(u,574);c.lineJoin=c.lineCap='round';
 ring(0,-1,63,7,'#2c13266b',null);
 scenes[z](t,ok);
 if(d.after===4095)garland(t);
 plaque(tales[z][0],ok,t);
 end()
}
window.After={draw,near,valid,done,count,x,hint};
})();
