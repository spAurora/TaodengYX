'use strict';
// 一件旧物，三句口供。供桌总在第三段野外道路的高处。
const Shrine=(()=>{
 const rows=[
 ['谁偷吃了喜面','小碗边有一对尖牙印，白汤里浮着一根分成两色的细毛。阿铃把尾巴压在身后。','河蚌','阿铃','木头人','阿铃端来第二碗。碗底写着你的生辰，汤还是热的。'],
 ['谁在门外学人说话','樵夫一句也没说。风一进空心的节管，门外却有人吹起送亲调。','竹哨','石臼','铜锁','门轴里掉下一枚乳牙。小笋认得，前年他就是在这里掉的。'],
 ['田里的新娘','她只在日头下跟人走，云遮住太阳，她便藏进脚底。','纸鸢','禾苗','人影','影子掀起红盖头。里面是你明日的模样。'],
 ['船底的脸','有风时碎成一河银片，水面静下来，才又圆在一起。','铜钱','龟壳','月亮','月亮在水里眨了一次眼。菱嫂把船桨递给你，自己却没上船。'],
 ['不请自来的伞','撑开它的不是手。雨后它从烂木头里钻出来，夜里还会发青光。','萤菇','芭蕉叶','蓑衣','伞底躲着七只小鬼，各抱一朵比自己还小的伞。'],
 ['谁在耳边喊潮','把它贴在耳边就能听见大海。放在桌上，只剩一间旋着楼梯的空屋。','碎瓦','海螺','木鱼','海水从空屋里退去，露出一行越来越小的脚印。'],
 ['报信的风','是谁在沙岭上举着一截红布，风向一变，它第一个回头？','枯井','驿旗','石马','旗下埋了军书。落款那一栏只有个歪歪扭扭的“爹”。'],
 ['第十三双脚印','黑炭眼，萝卜鼻，入春只留一滩水。它昨夜走到了绒儿家。','雪人','年画','风筝','雪人脚底下藏着一双旧靴，靴里还有一点人气。'],
 ['越打越亮','我从铁砧上蹦出来，烫穿了新袍，落进水桶一响便没了。','铁屑上的霜','蜻蜓','火星','火星在水底排成一个姓。小炭头把水一勺勺舀回旧井。'],
 ['谁牵着云童','它没有羽毛，肚里只有竹骨。云童一松手，线断了，它就再也不肯回来。','燕子','纸鸢','信鸽','纸鸢绕着山崖飞了一圈。先前松手的孩子还站在另一座山顶。'],
 ['鬼市关门','三更一到它就开始吃自己的身子，天亮只剩一摊红泪。','红烛','朱砂','灯笼架','红泪里按着一枚小手印。卖梦婆数了数，一共有六根指头。'],
 ['夜半来客','不见人来，却先听见一声。晚钟停了，山壁还把那声原样送回。','香灰','木门','回声','山里传来一句“开饭了”。十二盏灯一齐向你的小碗低了低头。']
 ];
 const answers=[1,0,2,2,0,1,1,0,2,1,0,2];
 function setup(){
  if(sc.room!==2||sc.branch)return;
  const high=sc.platforms.filter(a=>a.y<=G-205&&a.y>G-310&&a.x>sc.width*.38&&a.x<sc.width*.53);
  const v=high[Math.floor(high.length/2)];
  if(!v)return;
  sc.shrine={x:Math.round(v.x+v.w*.5),y:v.y}
 }
 function lit(z){return !!((s.riddles||0)&(1<<z))}
 function count(state){
   let n=0;for(let z=0;z<12;z++)if((state.riddles||0)&1<<z)n++;return n
 }
 function paired(state,z){
   return !!((state.riddles||0)&1<<z)&&state.world?.records[48+z*2]?.done&&state.world?.records[49+z*2]?.done
 }
 function pairs(state){let n=0;for(let z=0;z<12;z++)if(paired(state,z))n++;return n}
 function draw(){
   if(!sc.shrine)return;
   let {x,y}=sc.shrine,ok=lit(sc.zone);
   if(x-sc.cam< -120||x-sc.cam>1400)return;
   c.save();c.translate(x,y);
   for(let d of [-1,1]){
     box(d*36-4,-29,8,29,'#452136','#301c26',2);
     box(d*32-3,-55,6,26,'#c67961','#541f36',1);
     ellipse(d*32,-57+Math.sin(live*6+d)*2,3.5,7,ok?gold:'#8bffdc')
   }
   box(-49,-34,98,9,'#9d4d37','#502c37',3);
   box(-19,-81,38,49,grad(0,-81,-40,'#ba5e40','#5b1823'),'#ebba6a',8);
   brush(ok?'愿':'谜',0,-57,25,cream);
   banner(ok?'回看灯谜':'F 猜灯谜',0,-106,gold,14);c.restore()
 }
 function near(){const a=sc.shrine;return a&&Math.abs(p.x-a.x)<72&&Math.abs(p.y-a.y)<65}
 function answer(i){
   const z=sc.zone;
   if(lit(z))return;
   if(i!==answers[z]){sc.mistake=i;sound('warn');toast('供桌下传来笑声。再猜一回。','#ffb59b');return}
   s.riddles=(s.riddles||0)|(1<<z);s.gold+=130;s.ore+=2;sound('win');burst(p.x,p.y-44,'#fff48c',24);stats();save();
 }
 function panel(){
   const z=sc.zone,a=rows[z],ok=lit(z);
   plate(226,129,828,454);
   center(BOOK[z].name+'   /   高台灯谜   '+count(s)+' / 12',640,174,18,mint);
   brush(a[0],640,237,42,gold);rule(285,273,710);
   txt(a[1],640,313,20,cream,'center',false,sans,0,735);
   if(ok){
     center('谜底  ·  '+a[answers[z]+2],640,369,23,gold,true);
     txt(a[5],640,417,18,cream,'center',false,sans,0,725)
   }else for(let i=0;i<3;i++)btn(278+i*247,360,228,60,a[i+2],()=>answer(i),sc.mistake===i?'off':'jade',20);
   center(ok?'本谜已解　·　气血上限 +8　·　首次另得 130 铜钱和 2 块锻石':'答对增加 8 点气血上限。再完成本地两则怪谈，永久增加 2 点攻击。',640,472,17,mint);
   btn(509,507,265,49,ok?'合上灯笺':'回头再来',back,'gold')
 }
 return {setup,lit,count,paired,pairs,draw,near,panel,rows,answers}
})();
