;(()=>{
 'use strict';
 // 两份委托同用一份退妖记录，谢礼分开签收。每地的最后一句在两封回信齐备后出现。
 const letters=[
  ['伞骨','渡船','阿铃那把纸伞又折了，借点灰煨软伞骨。','谁还记得桃花津末班船的橹声？','伞能撑开啦。我往伞柄里藏了个小铃。','船一靠岸，阿铃就在梦里跳上了码头。','渡口叮铃一响，最后一班船又多等了半刻。'],
  ['竹簧','口哨','来点细灰，我给哑了的竹笛磨片新簧。','找一声穿过竹林的口哨，我记不清调了。','簧片薄得透光，吹一口就响。','这调我认得，是挑药郎小时候喊狗的。','笛子只响了半句，篱笆后钻出三条小黄狗。'],
  ['弯镰','午睡','麦秆缠了镰口，得拿灰把锈擦干净。','帮我拾个在稻草垛上午睡的梦。','镰刃磨好了，割下一捆也不费劲。','稻草扎得我鼻子痒，连着打了三个喷嚏！','草垛里跟着响了第四个喷嚏。原来还睡着个人。'],
  ['船钉','菱歌','采菱船漏水啦，急等一炉船钉。','梦里有人教我唱采菱歌，就差最后一句。','船钉一打牢，舱底连滴水都没了。','原来末一句要对岸的人接唱呀。','隔水有人接了歌，船上的姑娘便把桨收了。'],
  ['灯罩','星光','洞里太暗，我给矿灯打个带孔的罩子。','有个孩子想在洞里看看星星。','我照着北斗，凿了七个小孔。','孩子数着数着就睡着了，还攥着颗小菇。','灯灭了，七朵小菇沿着洞顶一朵朵亮起来。'],
  ['铜锁','潮声','海底捞上个空匣子，铜锁都锈死啦。','我想听一听退潮后留在贝壳里的声音。','锁开了。谁说是空的？里头有颗小海螺！','听见啦，螺里有个小姑娘在喊爹。','老船工捧着海螺答了一句，浪就静了。'],
  ['驼铃','归路','风沙磨穿了驼铃，得给它补个舌头。','替我找找商队迷路前的那场梦。','铃声够亮，隔两道沙丘也听得见。','商队记错了，要朝那棵歪脖子树走。','树下的人刚系好水囊，远处就响起了驼铃。'],
  ['暖炉','雪人','灰别抖散啦，装进手炉正好捂一夜。','找个堆雪人的梦，得有根红萝卜。','手炉塞给小丫头了，可别拿去烫雪人。','这萝卜真长，雪人一低头就能舔着。','天亮了，雪人没化，手炉旁多了一排兔脚印。'],
  ['长钳','火龙','我那把长钳断了，炉里还有块红铁呢。','小徒弟老梦到火龙，捎来我瞧瞧。','夹出来啦！这铁怎么还会打呼噜？','哪有火龙，是只爱趴在炉边的红猫。','从那天起，开炉前师徒俩总要先学一声猫叫。'],
  ['风筝','白鹤','帮我烘干线轴，山风正好放纸鸢。','我要找一只总爱飞到云上睡觉的白鹤。','线轴转得飞快，快来搭把手！','白鹤醒了，说云上有只鸟不会拍翅膀。','纸鸢落下时，尾巴上别着一根雪白的羽毛。'],
  ['灯钩','摊位','市上多了个空摊，打只灯钩留给老摊主。','谁还梦见过街角那家糖画摊？','灯挂好了。怪了，炉灰怎么有股甜味？','老摊主回来了，问你要糖兔还是糖龙。','灯下的糖龙晃了晃尾巴，悄悄咬掉了半个月亮。'],
  ['钟舌','晨钟','古钟缺个舌头，就等这最后一炉灰。','收齐这几缕梦，听听寺里的早钟吧。','轻些敲吧，山下还有人没睡醒。','我听见十二处人家，开门的响动各不同。','钟声走遍十二地，最后化作桃花津的一声铃响。']
 ];
 const goal=4,idx=(n,max=11)=>Number.isInteger(n)&&n>=0&&n<=max;
 const unlocked=(d,z)=>idx(z)&&4*z<=d.clear;
 function valid(d){
  if(!d)return false;
  const a=d.pairs;
  if(a===undefined)return true;
  if(!a||Array.isArray(a)||![a.count,a.taken].every(v=>Array.isArray(v)&&v.length===12))return false;
  for(let z=0;z<12;z++){
   const n=a.count[z],k=a.taken[z];
   if(!idx(n,goal)||!idx(k,3)||(k&&n<goal)||(n&&!unlocked(d,z)))return false;
  }
  return true
 }
 function init(d){
  if(!d.pairs){
   // 老存档沿用已走完的街道与尚未打完的野图记录。
   const r=d.world?.records||{};
   d.pairs={count:letters.map((_,z)=>!unlocked(d,z)?0:d.clear>4*z?goal:Math.min(goal,
    [4*z,4*z+1,4*z+2,4*z+3,48+2*z,49+2*z].reduce((n,id)=>n+(r[id]?.down||0),0))),taken:Array(12).fill(0)};
  }
  return d.pairs
 }
 function kill(d,m,sc){
  const z=sc?.zone;
  if(!m||m.summon||!unlocked(d,z)||!idx(sc.room,3))return '';
  const a=init(d);
  if(a.count[z]>=goal)return '';
  const n=++a.count[z];
  if(n===goal)return BOOK[z].name+' · 灰和梦收齐了，按 Q 领两份谢礼';
  return n===1?'炉灰 +1　旧梦 +1　·　按 Q 看双委托':''
 }
 function label(d,z){
  if(!unlocked(d,z))return '灰和梦 · 未至';
  const a=init(d),k=a.taken[z];
  return '灰和梦 '+(k===3?'已回信':k?'余一礼':a.count[z]===goal?'领双礼':a.count[z]+'/'+goal)
 }
 const rewards=['锻石 × 2','金疮药 × 2'];
 function claim(d,z,i){
  if(d!==s||journal!==z||!unlocked(d,z))return;
  const a=init(d),bit=1<<i;
  if(a.count[z]!==goal||a.taken[z]&bit)return;
  const key=i?'pots':'ore';
  if(d[key]>1e12-2){toast('行囊已满，腾出位置再来领吧。');return}
  a.taken[z]|=bit;d[key]+=2;sound('coin');toast('收下'+(i?'卖梦婆':'铁匠')+'的谢礼　'+rewards[i],gold)
 }
 function panel(){
  const d=s,z=journal,a=init(d),n=a.count[z],k=a.taken[z],story=letters[z];
  const total=a.taken.reduce((sum,b)=>sum+(b===3),0);
  frame('灰和梦','双委托　·　两封回信都收齐的地方　'+total+' / 12');
  chapterTabs(z,j=>journal=j);
  brush(BOOK[z].name,166,215,26,gold,'left');
  txt('在本地正街或背街退妖，每只同时收得一撮炉灰和一缕旧梦。',308,215,17,cream);
  txt('自动收集　'+n+' / '+goal,1108,215,17,n===goal?mint:gold,'right',true);
  for(let i=0;i<2;i++){
   const x=164+i*484,w=464,got=!!(k&(1<<i)),tone=i?'#acf2ea':'#ffce8d',edge=i?'#599eaa':'#b58c60';
   const dark=i?'#112a3d':'#382535';
   box(x,247,w,291,grad(0,247,538,dark,'#101d2a'),edge,11);
   c.save();c.beginPath();c.roundRect(x+2,249,w-4,112,9);c.clip();
   panorama(z,x+2,249,w-4,112,i?.88:.12,!!i);
   rect(x,249,w,112,grad(0,249,361,'#0d17212a',dark));
   shadow(x+61,350);drawNPC(c,x+61,351,i+1,t,1.02);
   c.restore();
   brush((i?'卖梦婆':'铁匠')+' · '+story[i],x+124,286,27,cream,'left',5);
   txt(i?'旧梦':'炉灰',x+125,333,18,tone,'left',true,sans,4);
   for(let j=0;j<goal;j++){
    const xx=x+192+29*j;
    jewel(xx,333,12,'#081925');jewel(xx,333,9,j<n?tone:'#556271');
    if(j<n)jewel(xx,333,4,'#fffcee')
   }
   txt(got?'回 信':n===goal?'待收礼':'委 托',x+w-22,333,16,tone,'right',true,sans,4);
   center(story[(got?4:2)+i],x+w/2,399,17,got?tone:cream);
   rule(x+28,439,w-56,edge);
   Gear.icon(c,x+43,486,40,i?'pot':'ore');
   txt(rewards[i],x+75,486,18,gold,'left',true);
   btn(x+224,462,216,48,got?'已收下谢礼':n===goal?'收礼 · 读回信':(i?'旧梦':'炉灰')+'　'+n+' / '+goal,
    ()=>claim(d,z,i),got||n<goal?'off':i?'jade':'gold',18)
  }
  jewel(176,588,7,k===3?gold:mint);
  txt(k===3?story[6]:k?'另一封回信也到了。收下谢礼，看看后来发生了什么。':
   n===goal?'两份谢礼都到了，点两位委托人的收礼按钮即可读回信。':'每地各有两份谢礼。可在这里直接领取，无需回镇。',195,588,18,k===3?gold:muted);
  btn(936,563,176,50,'返回拾遗簿',()=>{openPanel('journal');journal=z},'normal')
 }
 window.Pairs={panel,kill,valid,label}
})();
