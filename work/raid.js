'use strict';
// 副本只存通关记录。机关和首领随本次入场创建，不写进主线地图。
window.Raid=(()=>{
 const bosses=['轿中纸妃','背钟刑僧','提线戏魁','渡魂舟翁','吞灯矿魇','螺钟鲛后','无足旗将','驭鲤雪姥','双刃锁娘','倒塔仙官','三面掌柜','忘川席主'];
 const places=[
  ['红轿回廊','纸媒人送来一张喜帖。落款还没写，先按了你的手印。','跳上台子，依次按 F 揭开左、中、右三道喜封。','阿铃抽走轿底的名单，划掉了你的名字，顺手添了媒人的。','回轿扣'],
  ['空钟竹院','山风停了，三只铜钟里却各有一颗心在跳。','站在钟旁，等钟字变成「鸣」时按 F。三处次序不限。','钟舌落地，竟是三颗刚刚冒头的竹笋。','空心钟舌'],
  ['吞粮戏台','台上唱五谷丰登，台下的米袋却一个个瘪了。','左台和高台各有一袋粮，按 F 背起，再到右侧地面按 F 入仓。','傀儡吐出一串米粒。阿铃拨开谷堆，里面藏着半桌酒席。','谷穗戏筹'],
  ['翻船莲坞','水下有人喊开船，岸上的缆绳却越缠越紧。','地面三扣按 F 割断。见红浪先跳起来，或在台子上等退潮。','绳头松开，整座戏台顺流而去。岸上站着一排湿漉漉的观众。','沉船铜钩'],
  ['荧灯矿戏','矿工把一盏灯留在井下，每夜都少一点灯油。','在中间地面的灯圈里守满六秒。可以暂离，记得清掉增援。','井壁映出九条影子。最后一条伸了个懒腰，说总算能收工了。','矿灯罩'],
  ['潮汐钟楼','潮水淹没了三本钟谱，虾兵只记得开头三个字。','在三座台上按 F 轮转刻字。由左至右排成「潮、月、珠」。','翻到谱子背面，只见一行歪字，明日涨潮，免早课。','珠母钟盘'],
  ['风沙旗阵','风卷起四面旧军旗，旗影里走出一队没脚的兵。','碰旗收起，初次限时二十秒。超时只重放旗帜，下次加时。','四面旗子叠在一起，缝线合成了回营的路。','驼毛旗穗'],
  ['雪夜渡火','渡口冻实了，守夜的小鬼捧着一盆火，直打哆嗦。','护着火盆往右走，别离开太远。退掉拦路妖，送到右岸。','火盆往雪上一搁，冰下浮出一只铺着热褥子的小船。','渡火铜盆'],
  ['赤砧喜堂','一把锁拴了两把刀，办喜事的偏说这叫门当户对。','站到地面裂砧旁引雷，红柱出现后闪开。两座砧各引一次。','双刀出鞘，第一件事就是把那张婚书剁成了丝。','裂砧铁片'],
  ['云梯倒塔','塔顶挂在脚下，钟楼的台阶却一截比一截高。','依照发亮的数字，跳过五道云环。看清脚下的台阶。','钟绳一断，塔楼翻了个身。山脚的人都说今天月亮升了两回。','云纹踏板'],
  ['三面傀市','三张脸挤在一个脖子上，掌柜只肯付一份工钱。','依提示到笑脸、哭脸或怒脸前按 F。每问一次，它们会换座。','三张脸领到工钱，当场吵起谁出钱买胭脂。','换脸铜钱'],
  ['忘川末席','最后一桌客人散了，席主还在等一个不肯上船的人。','按 F 切换一盏灯及左右相邻灯。让三盏都亮起来。','灯火照见水底。等了整晚的客人，是席主年轻时的自己。','归舟尾灯']
 ].map(([title,story,hint,end,item])=>({title,story,hint,end,item}));
 const open=(d,z)=>z>=0&&z<12&&z*4<=d.clear;
 // 1.5 的 wins、best 直接作为普通档记录；已花戏牌和夜战共用一本账。
 const book=()=>({wins:Array(12).fill(0),best:Array(12).fill(0)});
 function init(){
  const q=s.raid??={...book(),spent:0};
  q.night??=book();q.mode??=0;return q
 }
 const issued=(b,factor)=>b.wins.reduce((a,n)=>a+factor*n+(n?2:0),0);
 const earned=q=>issued(q,1)+(q.night?issued(q.night,2):0);
 const money=q=>earned(q)-q.spent;
 const num=x=>Number.isSafeInteger(x)&&x>=0;
 function valid(d){
  const q=d?.raid;
  if(q===undefined)return true;
  if(!q||!num(q.spent)||q.spent%2||![undefined,0,1].includes(q.mode))return false;
  for(const record of q.night===undefined?[q]:[q,q.night]){
   if(!record||![record.wins,record.best].every(a=>Array.isArray(a)&&a.length===12))return false;
   for(let z=0;z<12;z++){
    const n=record.wins[z],b=record.best[z];
    if(!num(n)||n>1e9||!num(b)||!!n!==!!b||n&&!open(d,z))return false
   }
  }
  return money(q)>=0
 }
 const title=()=>(sc.raid?.night?'夜战 · ':'')+places[sc.zone].title;
 const level=(z,night)=>Math.max(z*4+4,night?s.level:0);
 const firstCash=(z,night)=>(night?460:260)+z*20;
 const elapsed=n=>Math.floor(n/600)+':'+String(Math.floor(n/10)%60).padStart(2,'0')+'.'+n%10;
 const selected=new WeakMap();
 const left=420,mid=960,right=1500;
 function spawn(a,x,y,j,elite=false){
  const m=addMob(x,y,j,elite,false,y<G?266:0);
  if(a.night)m.hp=m.max=Math.ceil(m.hp*1.3);
  m.raidGuard=true;m.name=(elite?'把关·':'守卫·')+BOOK[sc.zone].mobs[j];
  a.guards++;burst(x,y-28,'#deb878',8)
 }
 function setup(){
  const z=sc.zone,night=init().mode===1;selected.set(s,z);sc.lv=level(z,night);
  sc.platforms=[{x:267,y:440,w:306},{x:805,y:448,w:310},{x:1347,y:440,w:306},{x:817,y:314,w:286}];
  if(z===9||z===6)sc.platforms.push({x:568,y:326,w:195},{x:1157,y:326,w:195});
  const a=sc.raid={night,phase:0,guards:0,points:[],n:0,clock:0,sec:0,bag:false,heat:0,turn:0,mask:2,cast:null,boss:null,guardWave:0,flagTime:20};
  spawn(a,475,G,z%3);spawn(a,870,G,(z+1)%3,z>0);
  spawn(a,1230,G,0);spawn(a,right,440,2);
  if(z>=5)spawn(a,left,440,1,true);
  toast('副本 · '+title()+'　先击退守卫',gold)
 }
 function beginPuzzle(a,z){
  a.phase=1;a.sec=0;
  const pt=(x,y)=>({x,y,done:false}),ground=[pt(left,G),pt(mid,G),pt(right,G)],high=[pt(left,440),pt(mid,314),pt(right,440)];
  a.points=high;
  if(z===2)a.points=[high[0],high[1],ground[2]];
  if([3,10,11].includes(z))a.points=ground;
  if(z===4){a.points=[ground[1]];spawn(a,555,G,1);spawn(a,1360,G,0)}
  if(z===5)a.tones=[2,0,1];
  if(z===6)a.points=[high[0],pt(670,326),pt(1250,326),high[2]];
  if(z===7){a.fire=240;a.points=[]}
  if(z===8)a.points=[ground[0],ground[2]];
  if(z===9)a.points=[high[0],pt(665,326),high[1],pt(1255,326),high[2]];
  if(z===10)a.faces=[1,2,0];
  if(z===3)a.next=3.4;
  if(z===8)a.next=1.65;
  sound('gate');toast('阿铃：'+places[z].story,mint)
 }
 function summonBoss(a,z){
  a.phase=2;a.sec=0;a.points=[];a.cast=null;a.next=3.2;
  const x=p.x>mid?630:1290,m=a.boss=addMob(x,G,0,false,true);
  m.name=bosses[z];m.phase2=false;m.ritual=0;m.raidHard=a.night;m.cd=1.1;
  m.hp=m.max=Math.ceil(m.hp*(a.night?2.38:z===0?1.07:1.53));
  s.hp=Math.min(st.hp,s.hp+st.hp*.30);s.mp=Math.min(st.mp,s.mp+st.mp*.35);
  sound('boss');burst(x,G-77,'#ffad79',28);toast(m.name+'现身，气血与内力已部分恢复',gold)
 }
 function claim(a,z){
  const ledger=init(),q=a.night?ledger.night:ledger,first=!q.wins[z],time=Math.max(1,Math.round(a.clock*10));
  const best=q.best[z];q.wins[z]++;q.best[z]=best?Math.min(time,best):time;
  const cash=firstCash(z,a.night),ore=a.night?9:5,ward=a.night&&q.wins[z]%3===0;
  if(first){s.gold+=cash;s.ore+=ore}
  if(ward)Vessels.init(s).wards++;
  if(first){let gift=Armory.quest(s,z,a.night?5:4);if(gift)toast(gift,gold)}save();
  const prize=first?'首通「'+places[z].item+'」　戏牌 +'+(a.night?4:3)+'　铜钱 +'+cash+'　锻石 +'+ore:
   '重游　戏牌 +'+(a.night?2:1)+'　累计 '+q.wins[z]+' 次'+(ward?'　·　逢三胜，护封符 +1':'　·　离场自动收取');
  Victory.offer('破阵　·　'+title(),[places[z].end,prize,'用时 '+elapsed(time)+'　最快 '+elapsed(q.best[z])+'　·　按 / 查收或换戏牌'],'返回'+BOOK[z].name,()=>village(z))
 }
 function kill(m){
  const a=sc.raid;if(!a||sc.done||m.summon)return;
  if(m.raidGuard){m.raidGuard=false;a.guards=Math.max(0,a.guards-1)}
  if(m===a.boss){
   sc.done=true;a.phase=3;a.cast=null;sc.marks=[];sc.shots=[];
   for(const n of sc.mobs)n.hp=0;
   sound('win');shakeIt(8);claim(a,sc.zone)
  }
 }
 const lamp=(a,i)=>(a.sec+i*.94)%3.1<1.85;
 const face=['笑','哭','怒'],wants=[2,0,1],tide=['潮','月','珠'];
 const medal=(a,i)=>a.mask&(1<<i);
 const dot=(o,h=75)=>Math.abs(p.x-o.x)<h&&Math.abs(p.y-o.y)<62;
 function prompt(a,z,i){
  if(z===0)return ['揭左封','揭中封','揭右封'][i];
  if(z===1)return lamp(a,i)?'鸣钟':'等钟亮';
  if(z===2)return i===2?'交粮':'背粮';
  if(z===3)return '割缆';
  if(z===5)return '转动'+tide[a.tones[i]]+'字';
  if(z===10)return '问'+face[a.faces[i]]+'脸';
  return '拨动灯座'
 }
 function near(){
  const a=sc?.raid,z=sc.zone;
  if(!a||sc.done)return null;
  if(p.x<100&&p.y>G-68)return {label:'退出副本',fn:()=>confirmAction('退出副本并回镇？本次机关将重新开始。',()=>village(z))};
  if(a.phase!==1||![0,1,2,3,5,10,11].includes(z))return null;
  const i=a.points.findIndex(o=>!o.done&&dot(o));
  if(i<0)return null;
  return {label:prompt(a,z,i),fn:()=>act(a,z,i)}
 }
 function light(a,i){
  const o=a.points[i];o.done=true;a.n++;burst(o.x,o.y-32,mint,18);sound('lamp')
 }
 function act(a,z,i){
  if(a!==sc.raid||a.phase!==1||a.points[i].done)return;
  if(z===0&&i!==a.n)return toast('按左、中、右的顺序揭开喜封。');
  if(z===1&&!lamp(a,i))return toast('钟还暗着，等「鸣」字亮起再按 F。');
  if(z===2){
   if(i===2){
    if(!a.bag)return toast('粮袋在左台和中间高台。');
    a.bag=false;a.n++;sound('coin');burst(right,G-40,gold);return
   }
   if(a.bag)return toast('一次只能背一袋，先去右边地面入仓。');
   a.bag=true;a.points[i].done=true;sound('chest');return
  }
  if(z===5){a.tones[i]=(a.tones[i]+1)%3;sound('lamp');return}
  if(z===10){
   if(a.faces[i]!==wants[a.n])return toast('它闭嘴了，去找「'+face[wants[a.n]]+'」脸。');
   a.n++;a.faces.unshift(a.faces.pop());sound('lamp');return
  }
  if(z===11){a.mask^=[3,7,6][i];a.turn++;sound('lamp');return}
  light(a,i)
 }
 function warn(a,kind,x,duration){
  const m=a.boss;
  a.cast={kind,x,time:0,duration,hit:false};
  if(m){m.stun=1.32*duration;m.cd=m.stun+.14;m.attack=0;m.ritual=.001}
  sound('warn',[0,4,3,2][kind])
 }
 const dangers=['避开红纸柱，左右走出红区','钟声震地，跳起或登台','悬丝扫台，落回地面','渡船过浪，躲进青色船舱'];
 function zones(c){
  if(c.kind===0)return (sc.raid.phase===1?[c.x]:[c.x-304,c.x,c.x+304]).map(x=>[x-89,185,178,G-185]);
  if(c.kind===1)return [[0,G-80,sc.width,80]];
  if(c.kind===2)return [[0,180,sc.width,G-254]];
  return [[0,180,c.x-146,G-180],[c.x+146,180,sc.width-c.x-146,G-180]]
 }
 function advance(a,z,dt){
  const w=a.cast;if(!w)return;
  w.time+=dt/w.duration;
  if(a.boss)a.boss.ritual=Math.min(1.3,w.time);
  if(w.time>=1&&!w.hit){
   w.hit=true;
   if(z===8&&a.phase===1)for(let i=0;i<2;i++)if(!a.points[i].done&&Math.abs(a.points[i].x-w.x)<96)light(a,i);
   const bad=zones(w).some(([x,y,width,height])=>p.x>=x&&p.x<=x+width&&p.y>=y&&p.y<=y+height);
   if(bad)injure(a.boss?power(a.boss)*(a.night?1.22:1.04):(11+sc.lv*1.42)*(s.hard?1.4:1),p.x>w.x?1:-1);
   shakeIt(4);sound('mob')
  }
  if(w.time>=1.3){a.cast=null;if(a.boss)a.boss.ritual=0}
 }
 function puzzle(a,z,dt){
  if(z===4){
   if(dot(a.points[0],152)||window.Route26?.near(mid,G,152,62))a.heat=Math.min(6,a.heat+dt);
   return a.heat>=6&&a.guards===0
  }
  if(z===5)return a.tones.every((v,j)=>v===j);
  if(z===6){
   if(a.deadline&&a.sec>a.deadline){
    a.n=0;a.deadline=0;for(let o of a.points)o.done=false;
    a.flagTime=Math.min(35,a.flagTime+5);
    toast('军旗已归位，再碰一面起计时 '+a.flagTime+' 秒。')
   }
   for(let i=0;i<4;i++)if(!a.points[i].done&&touched(a.points[i],70)){a.deadline||=a.sec+a.flagTime;light(a,i)}
   return a.n===4
  }
  if(z===7){
   const x=a.fire;
   if(a.guardWave<2&&x>=460+a.guardWave*598){
    a.guardWave++;spawn(a,x+240,G,1);spawn(a,x+371,G,0)
   }
   if(!a.guards&&(Math.abs(p.x-x)<340||window.Route26?.near(x,G,340,700)))a.fire+=dt*133;
   return a.fire>=1660
  }
  if(z===3&&a.sec>a.next&&!a.cast){
   warn(a,1,p.x,1.16);a.next=a.sec+5.8
  }
  if(z===8&&a.sec>a.next&&!a.cast){
   const anvil=a.points.find(o=>!o.done&&touched(o,104));
   if(anvil){warn(a,0,anvil.x,1.36);a.next=a.sec+2.25}
  }
  if(z===9){if(a.n<5&&touched(a.points[a.n],72))light(a,a.n);return a.n>=5}
  if(z===11)return a.mask===7;
  return a.n>=(z===2||z===8?2:3)
 }
 function tick(dt){
  const a=sc.raid,z=sc.zone;
  if(!a||menu||s.hp<=0||sc.done)return;
  a.clock+=dt;a.sec+=dt;
  advance(a,z,dt);
  if(menu)return;
  if(a.phase===0){if(a.guards===0)beginPuzzle(a,z);return}
  if(a.phase===1){if(puzzle(a,z,dt))summonBoss(a,z);return}
  if(a.phase===2){
   const m=a.boss;if(!m)return;
   if(!m.phase2&&m.hp<m.max*.5){
    m.phase2=true;
    if(a.night){
     const x=clamp(p.x+(p.x>mid?-270:270),90,sc.width-90);
     const help=addMob(x,G,2,false,false,0,true);
     help.name='夜卫 · '+BOOK[z].mobs[2];help.aggro=true;
     burst(x,G-61,'#ffbc66',20);toast('夜卫现身　·　击败首领即可退敌',gold)
    }
   }
   if(a.sec>=a.next&&!a.cast&&!m.attack){
    const x=z%4===3?clamp(p.x+(p.x>mid?-186:186),180,sc.width-180):p.x;
    warn(a,z%4,x,a.night?(m.phase2?1.02:1.24):(m.phase2?1.21:1.52));
    a.next=a.sec+(a.night?(m.phase2?4.4:5.8):(m.phase2?5.4:7.2))
   }
  }
 }
 function goal(){
  const a=sc.raid,z=sc.zone;
  if(!a||sc.done)return '副本已破';
  if(a.phase===0)return '击退守卫　还剩 '+a.guards+' 名';
  if(a.phase===2)return '击败'+bosses[z]+(a.boss?.phase2?'　·　狂怒':'');
  return ['喜封 '+a.n+'/3 · 从左到右','铜钟 '+a.n+'/3 · 钟亮时鸣响','粮仓 '+a.n+'/2 · '+(a.bag?'送到右下':'登台背粮'),'割缆 '+a.n+'/3 · 当心涨潮','矿灯 '+a.heat.toFixed(1)+'/6 秒 · 余敌 '+a.guards,'调成 潮 · 月 · 珠','旗帜 '+a.n+'/4　'+(a.deadline?Math.max(0,a.deadline-a.sec).toFixed(1)+' 秒':''),'火盆 '+Math.min(100,Math.round((a.fire-240)/14.2))+'% · 余敌 '+a.guards,'雷击裂砧 '+a.n+'/2','穿云环 '+a.n+'/5','找「'+(face[wants[a.n]]||'笑')+'」脸 '+a.n+'/3','点亮三灯 '+[0,1,2].filter(i=>medal(a,i)).length+'/3'][z]
 }
 function glyph(a,z,i){
  if(z===0)return '喜';
  if(z===1)return lamp(a,i)?'鸣':'等';
  if(z===2)return i===2?'仓':'米';
  if(z===3)return '缆';
  if(z===4)return '火';
  if(z===5)return tide[a.tones[i]];
  if(z===6)return '旗';
  if(z===8)return '砧';
  if(z===9)return String(i+1);
  if(z===10)return face[a.faces[i]];
  return medal(a,i)?'明':'灭'
 }
 function target(a,z,i){
  switch(z){
   case 0:case 9:return a.n===i;
   case 1:return lamp(a,i);
   case 2:return a.bag?i===2:i!==2;
   case 5:return a.tones[i]!==i;
   case 10:return a.faces[i]===wants[a.n];
   case 11:return medal(a,i);
   default:return true
  }
 }
 function hint(a,z){
  if(a.cast)return a.phase===1?(z===3?'涨潮！跳起离地或站上台子':'雷已锁定！闪开红柱，雷落后再靠近'):dangers[a.cast.kind];
  if(!a.phase){
   const enemies=sc.mobs.filter(m=>m.raidGuard&&m.hp>0);
   const m=enemies.sort((x,y)=>Math.abs(x.x-p.x)-Math.abs(y.x-p.x))[0];
   return '守卫还剩 '+a.guards+' 名　·　'+(m?(m.x<p.x?'← 左侧':'右侧 →')+(m.y<G?'平台':'地面'):'机关开启')
  }
  if(a.phase===2)return bosses[z]+'　·　'+dangers[z%4];
  if(z===4&&a.heat>=6&&a.guards)return '灯芯已亮，打掉地面拦灯妖　·　还剩 '+a.guards+' 名';
  if(z===5)return '目标　潮 · 月 · 珠　　当前　'+a.tones.map(n=>tide[n]).join(' · ')+'　　靠近按 F 换字';
  if(z===6&&a.n>0){
   const next=a.points.filter(o=>!o.done).sort((x,y)=>Math.abs(x.x-p.x)-Math.abs(y.x-p.x))[0];
   if(next)return (next.x>p.x?'右侧 →':'← 左侧')+(next.y<400?' 高台':' 矮台')+'　·　还差 '+(4-a.n)+' 面旗，碰到就能收'
  }
  if(z===8&&a.n===1)return (a.points[0].done?'向右 →':'← 向左')+'　还剩一座裂砧，站到旁边引雷，红柱亮起就走';
  if(z===7)return a.guards?'火盆被拦下了，清掉地面拦路妖':Math.abs(p.x-a.fire)>=340?(p.x>a.fire?'← 向左靠近火盆':'向右靠近火盆 →'):'跟着火盆沿地面向右走 →';
  if(z===10)return '找「'+face[wants[a.n]]+'」脸　·　每问一次，三张脸就会换座';
  if(z===11&&a.turn>=5){
   for(let k=1;k<8;k++)if((a.mask^(k&1?3:0)^(k&2?7:0)^(k&4?6:0))===7)
    return '阿铃：试着各拨一次　'+['左灯','中灯','右灯'].filter((_,i)=>k&(1<<i)).join('、')
  }
  return places[z].hint
 }
 function lampArt(ctx,x,y,text,lit,time,z){
  ctx.save();ctx.translate(x,y);
  const col=lit?gold:'#95abc5';
  ellipse(0,-3,33,7,'#110f2390');
  box(-26,-12,52,10,'#512f32','#dda664',3);
  ctx.translate(0,-51+Math.sin(time*2+x)*3);
  if(lit){const glow=ctx.createRadialGradient(0,0,3,0,0,48);glow.addColorStop(0,'#ffda78d4');glow.addColorStop(1,'#f07a3300');ellipse(0,0,48,48,glow)}
  if(z===1||z===5){
   ellipse(0,-28,7,9,col);ellipse(0,24,7,8,col);
   ellipse(0,-4,25,27,lit?'#a35c27':'#495675');
   box(-25,-4,50,23,lit?'#965027':'#36465b',col,4);
   box(-31,16,62,8,'#703927',col,4);
  }else if(z===2){
   ellipse(0,0,30,31,'#cb8550');ellipse(0,-29,15,7,'#eac67e');
   line(-11,-24,11,-24,'#652636',5);
   for(let j of [-1,1])line(19*j,-17,24*j,11,'#edbc69',3)
  }else if(z===6){
   line(-21,-37,-21,44,'#bd844b',6);jewel(-21,-38,6,gold);
   ctx.beginPath();ctx.moveTo(-20,-29);ctx.lineTo(38,-22);ctx.lineTo(25,-5);ctx.lineTo(39,16);ctx.lineTo(-20,23);
   ctx.fillStyle='#b9342d';ctx.fill();ctx.strokeStyle=gold;ctx.lineWidth=2;ctx.stroke()
  }else if(z===8){
   box(-28,10,56,17,'#3c4250','#b49c8d',4);box(-17,-7,34,21,'#524960','#a89495',2);
   box(-36,-25,72,24,'#5d627a','#dfd5c4',5);line(-16,-23,-7,-5,'#ff9157',3)
  }else if(z===10){
   ellipse(0,0,29,33,'#501e2d');ellipse(0,1,26,30,'#fff3cf');
   for(let d of [-1,1]){jewel(d*22,-11,7,'#b53436');ellipse(d*18,13,5,3,'#dc5a43')}
  }else if(z===9){
   ctx.beginPath();ctx.ellipse(0,0,33,42,0,0,Math.PI*2);ctx.lineWidth=5;ctx.strokeStyle=col;ctx.stroke()
  }else{
   box(-23,-27,46,54,lit?'#902e2b':'#243b52',col,9);
   for(let j of [-1,1])box(-26,24*j-3,52,6,'#452236',col,3)
  }
  brush(text,0,0,27,col,'center',3);ctx.restore()
 }
 function draw(ctx,map,time){
  const a=map.raid,z=map.zone;
  if(!a||map.done)return;
  banner('归',64,G-84,muted,14);
  if(a.phase===1){
   if(z===4)ellipse(mid,G-6,152,15,'#6fffd47f');
   if(z===7){lampArt(ctx,a.fire,G,'火',true,time,z);banner('右岸',1660,G-86,gold)}
   for(let i=0;i<a.points.length;i++){
    const o=a.points[i];
    if(o.done){jewel(o.x,o.y-20,9,mint);continue}
    lampArt(ctx,o.x,o.y,glyph(a,z,i),target(a,z,i),time,z)
   }
  }
  if(a.cast){
   const w=a.cast;
   for(let [x,y,width,height] of zones(w)){
    rect(x,y,width,height,w.hit?'#ffab627a':'#ec304632');
    rect(x,y,width,4,'#ff8e69');rect(x,y+height-8,width,8,'#a0243a');
    rect(x,y+height-8,width*Math.min(1,w.time),8,'#ffce70');
    for(let p0=x+12;p0<x+width;p0+=34)line(p0,y+4,p0,y+height-8,'#ff595b55',2)
   }
   if(w.kind===3){rect(w.x-146,180,292,G-180,'#3be1bf32');banner('船舱 · 安全',w.x,237,mint,16)}
   const x=map.cam+480;bar(x,162,320,9,Math.min(1,w.time),'#ffe8aa','#ec4840')
  }
  if(!menu)banner(hint(a,z),map.cam+640,141,a.cast?'#ffab87':gold,16)
 }
 function buy(cost){
  const q=init();
  if(money(q)<cost)return;
  if(cost===4&&s.gear.bag.length>=80){toast('行囊已满，请留一格再换。');return}
  let label;
  if(cost===2){Vessels.init(s).wards++;label='护封符 ×1'}
  else label=Gear.drop(s,Math.min(48,s.level),4);
  q.spent+=cost;save();sound('chest');toast('换得 '+label+'　·　余 '+money(q)+' 牌',gold)
 }
 function panel(){
  const ledger=init(),night=ledger.mode===1,q=night?ledger.night:ledger;
  const z=selected.get(s)??Math.min(sc.zone,Math.floor(s.clear/4),11);
  const d=places[z],n=q.wins[z],ok=open(s,z),coins=money(ledger);
  frame('十二折　·　副本','普通 '+ledger.wins.filter(Boolean).length+'/12　　夜战 '+ledger.night.wins.filter(Boolean).length+'/12　　戏牌 '+coins+' 枚');
  const mode=n=>{ledger.mode=n;save()};
  txt('难度',165,154,18,gold,'left',true);
  btn(222,136,111,35,'普通',()=>mode(0),night?'normal':'gold',17);
  btn(344,136,111,35,'夜战',()=>mode(1),night?'gold':'normal',17);
  txt('◆ 已胜',561,154,16,mint,'right');
  for(let j=0;j<12;j++){
   const x=163+j%2*205,y=179+Math.floor(j/2)*59;
   btn(x,y,194,49,(q.wins[j]?'◆ ':'')+BOOK[j].name+'　'+(open(s,j)?level(j,night)+'级':'未至'),()=>selected.set(s,j),j===z?'gold':open(s,j)?'jade':'normal',16)
  }
  box(581,139,533,388,'#09202b','#95764b',11);
  panorama(z,590,148,515,119,.43,true);
  rect(590,148,515,119,grad(590,153,267,'#23132a35','#081720ed'));
  brush(d.title,612,190,35,gold,'left',5);
  txt(bosses[z]+'　·　'+(night?'夜战敌人 ':'建议 ')+level(z,night)+' 级',613,238,18,cream,'left',true,sans,4);
  if(window.Overlord)Overlord.draw(c,1028,262,{zone:z,dir:-1,phase2:!!n,raidHard:night},t,.55);
  else jewel(1045,202,31,n?'#af392d':'#3d2842');
  txt(d.story,601,291,16,cream,'left',false,sans,0,493);
  txt(night?'夜战　敌人随等级变强，预警缩短，半血召夜卫':'一　击退守卫　　·　　二　解开机关　　·　　三　战首领',601,321,16,gold,'left',true,sans,0,493);
  txt(d.hint,601,351,16,mint,'left',false,sans,0,493);
  txt('首领起招　'+dangers[z%4],601,381,16,cream);
  rule(601,403,490);
  txt(n?'已收藏「'+d.item+'」　胜 '+n+' 次　最快 '+elapsed(q.best[z]):'首通「'+d.item+'」　'+firstCash(z,night)+' 铜钱、'+(night?9:5)+' 锻石',601,429,17,gold,'left',true,sans,0,493);
  txt(night?'首胜 4 牌，再胜 2 牌。本地每赢 3 场夜战加 1 张护封符。':'首胜 3 牌，再胜 1 牌。两档分别记录成绩，共用戏牌。',601,462,16,muted,'left',false,sans,0,494);
  const note=sc.room===14?'本场'+(sc.raid.night?'夜战':'普通')+'，更换难度在下场生效。':night?'本地再赢 '+(3-n%3)+' 场夜战送符。':'退出时机关重置。';
  txt(note+(s.hard?'　险路加成同时生效。':''),601,495,15,mint,'left',false,sans,0,494);
  txt('凭戏牌换赏',165,554,17,gold,'left',true);txt('绝品部位随机，等级随人，最高 48 级。',566,554,14,muted,'right');
  btn(164,579,192,47,'2 牌 · 护封符',()=>buy(2),coins>=2?'jade':'off',16);
  btn(368,579,194,47,'4 牌 · 绝品装备',()=>buy(4),coins>=4?'jade':'off',16);
  btn(582,557,255,58,!ok?'到第'+nums[z]+'章开放':sc.room===14&&sc.zone===z?'重新开阵':n?'再次挑战':'进入副本',()=>{
   if(!open(s,z))return;
   const start=()=>{s.hp=st.hp;s.mp=st.mp;enter(z,14)};
   if(sc.room===14)confirmAction('离开当前副本并重新开阵？',start);else start()
  },ok?'gold':'off',20);
  btn(848,557,264,58,sc.room===14?'退出副本':'返回游戏',()=>sc.room===14?confirmAction('本次机关会重置，回镇吗？',()=>village(sc.zone)):back,'normal',17)
 }
 function touched(o,h){return dot(o,h)||window.Route26?.near(o.x,o.y,h,62)}
 return {setup,tick,draw,panel,valid,title,goal,near,kill,act,init,name:z=>places[z].title}
})();
