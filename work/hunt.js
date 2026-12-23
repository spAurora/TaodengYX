/* 桃灯夜行 · 十二境寻珍。退妖定掉落，拾取后入账。 */
;(()=>{
 'use strict';
 const rare=[
  ['衔桃金锁',1,0,'锁眼里飘出一阵刚蒸熟的桃糕香。'],
  ['七孔竹笙',2,1,'六孔能吹曲子，余下一孔会接唱。'],
  ['百穗流苏',2,2,'风吹麦浪，穗上响起细碎的铃声。'],
  ['双鲤合符',1,3,'两尾鱼合在一起，才肯逆水而游。'],
  ['萤魄菌灯',0,3,'伞下住着一群赖床的小星星。'],
  ['鲛绡月盏',1,0,'盛一勺海水，就能看见故乡的月亮。'],
  ['驼队风盘',2,1,'盘针指着行囊里最后一滴甜水。'],
  ['霜花玉结',2,2,'贴紧手心，雪花会在掌中重新开过。'],
  ['炉心赤印',0,0,'往印面呵气，能看见一座小火山。'],
  ['归鹤云简',0,3,'展开云简，云上印着三行鹤脚印。'],
  ['半面青傩',2,2,'戴上它，影子便会冲你做个鬼脸。'],
  ['朱月宝轮',1,1,'轮间有十二颗星，少一颗便不肯转。']
 ];
 const gems=['赤焰石','青蕊石','玄岩石','流星石'],attr=['攻击','气血','防御','暴击'];
 const grades=['灵珍','玄珍','绝珍'],colors=['#87dcff','#e6a0ff','#ffcc63'],worth=[1,3,7];
 const ink='#261d31',creamInk='#52302c',silk='#fff1c2',azure='#95f5dc',cap=1e12,limit=66;
 const tabs=new WeakMap();
 const rows=n=>Array(n).fill(0);
 const int=(x,m=cap)=>Number.isSafeInteger(x)&&x>=0&&x<=m;
 const arr=(v,n,m)=>Array.isArray(v)&&v.length===n&&v.every(x=>int(x,m));
 const sum=v=>v.reduce((n,x)=>n+x,0);
 const seen=(a,z)=>a.keep.slice(3*z,3*z+3).some(Boolean);
 const unlocked=(d,z)=>int(z,11)&&z*4<=d.clear;
 const held=(a,z)=>a.keep.slice(3*z,3*z+3);
 function init(d){
  return d.hunt??={count:rows(12),pity:rows(12),won:rows(12),keep:rows(36),boss:0,
   zone:0,last:0,chain:0,best:0,auto:-1,shards:0,log:[],earn:rows(10),since:rows(10)}
 }
 function dropOK(v){
  return !!v&&!Array.isArray(v)&&int(v.z,11)&&int(v.k,2)&&int(v.g,2)&&int(v.why,2)&&
   (v.k===2?v.g===2:v.g<=1)&&(v.why!==2||v.k>0&&v.g>0)
 }
 function valid(d){
  if(!d)return false;
  const a=d.hunt;
  if(d.haul?.queue!==undefined&&!Array.isArray(d.haul.queue))return false;
  if(a===undefined)return !d.haul?.queue?.some(e=>e?.hunt!==undefined);
  if(!a||Array.isArray(a)||!arr(a.count,12)||!arr(a.pity,12,limit-1)||!arr(a.won,12)||
   !arr(a.keep,36)||!int(a.boss,4095)||!int(a.zone,11)||!Number.isFinite(a.last)||a.last<0||
   a.last>d.play||!int(a.best)||!int(a.chain,a.best)||![-1,0,1].includes(a.auto)||!int(a.shards)||
   !arr(a.earn,10)||!arr(a.since,10)||a.since.some((v,i)=>v>a.earn[i])||
   !Array.isArray(a.log)||a.log.length>20||a.log.some(v=>typeof v!=='string'||v.length>125))return false;
  const pending=rows(12);
  for(const e of d.haul?.queue||[])if(e?.hunt!==undefined){
   if(!dropOK(e.hunt))return false;
   pending[e.hunt.z]++
  }
  return a.chain<=a.count[a.zone]&&a.won.every((n,z)=>n<=a.count[z]&&
   sum(held(a,z))+pending[z]<=n&&(!(a.boss&(1<<z))||n>0)&&(!a.count[z]||unlocked(d,z)))
 }
 function record(a,i,n=1){a.earn[i]=Math.min(cap,a.earn[i]+n)}
 function note(a,msg){a.log.unshift(msg);a.log.length=Math.min(20,a.log.length)}
 function earn(a,n){a.shards=Math.min(cap,a.shards+n);record(a,5,n)}
 function kill(d,m,scene){
  if(!m||m.summon||!unlocked(d,scene?.zone)||![0,1,2,3,12,13,14].includes(scene?.room))return '';
  const a=init(d),z=scene.zone,r=scene.room,home=rare[z],target=!m.boss&&m.idx===home[1];
  a.chain=a.zone===z&&d.play-a.last<=18?a.chain+1:1;
  a.zone=z;a.last=d.play;a.best=Math.max(a.best,a.chain);a.count[z]++;record(a,0);
  const deep=r===14?2:r>=12?1:0;
  const step=(m.boss?6:m.elite?3:1)+Number(target)+deep+Number(a.chain>=8);
  const first=m.boss&&!(a.boss&(1<<z)),pity=a.pity[z]+step>=limit;
  if(!first&&!pity&&Math.random()>=1-Math.pow(.989,step)){
   a.pity[z]+=step;
   return a.chain===8?'连猎八只 · 本境每只额外积 1 点寻珍进度':''
  }
  if(first)a.boss|=1<<z;
  const seq=++a.won[z],v=Math.random();
  const k=seq%12===0||v<.035+.035*deep?2:first||seq%4===0||v<.25+.07*deep?1:0;
  const g=k===2?2:(m.boss||k===1||seq%3?1:0);
  a.pity[z]=0;
  // This is handed to exactly one queued drop by Haul.toss. It is never
  // awarded here, including when the player has disabled fox pickup.
  m.huntPrize={z,k,g,why:first?2:pity?1:0};
  return (first?'首胜':pity?'保底':'寻珍')+' · '+grades[k]+'「'+home[0]+'」　按 ] 查看'
 }
 function material(d,n,type,grade=1){
  if(!window.Temper||Temper.grant(d,n,type,grade)!==n)return false;
  record(init(d),type==='dust'?6:grade===1?7:8,n);return true
 }
 function receive(d,e,extraOre){
  const a=init(d);
  record(a,1,e.gold);record(a,2,e.ore+extraOre);record(a,3,e.pots);
  const v=e.hunt;
  if(!v)return '';
  const {z,k,g,why}=v,key=3*z+k,[name,,kind]=rare[z],fresh=!seen(a,z),auto=a.keep[key]>0&&k<=a.auto;
  record(a,4);
  if(!auto)a.keep[key]++;
  let shard=(fresh?1:0)+(auto?worth[k]:0),loot='';
  if(material(d,1,'dust'))loot+='砂 +1';else shard++;
  if(g){
   if(material(d,1,kind,g))loot+='　'+gems[kind]+(g===1?'Ⅰ':'Ⅱ');
   else shard+=g===1?3:7
  }
  if(shard){earn(a,shard);loot+='　碎玉 +'+shard}
  const label=grades[k]+'·'+name;
  note(a,BOOK[z].name+'　'+label+'　'+(auto?'已分解':fresh?'初获':['入藏','保底','首胜'][why])+'　'+loot);
  if(k===2||fresh)toast(label+'　'+loot,colors[k]);
  return label+(auto?' → 碎玉+'+worth[k]:'')
 }
 const entries=[
  ['洗炼砂 ×2',2],['一级宝石',3],['二级宝石',7],['护封符',5]
 ];
 function exchange(d,a,u,row,stamp){
  if(s!==d||menu!=='hunt'||a!==d.hunt||stamp!==a.shards)return;
  const [label,price]=entries[row],type=u.stone;
  if(a.shards<price)return;
  const ok=row===3?Vessels.init(d).wards<cap:material(d,row===0?2:1,row===0?'dust':type,row===2?2:1);
  if(!ok){toast('材料已满，请先到玉工坊使用。');return}
  if(row===3)d.vessels.wards++;
  const title=row===1||row===2?gems[type]+(row===1?'Ⅰ':'Ⅱ'):label;
  a.shards-=price;record(a,9,price);sound('coin');
  note(a,'宝铺　碎玉 −'+price+'　换得 '+title);toast('换得 '+title,azure)
 }
 function spare(a){
  return a.keep.reduce((n,v,k)=>n+Math.max(v-1,0)*worth[k%3],0)
 }
 function dismantle(d,a){
  const qty=spare(a);
  if(!qty)return;
  confirmAction('分解重复宝货，含绝珍，每种各留一件，得 '+qty+' 碎玉？',()=>{
   if(s!==d||d.hunt!==a||spare(a)!==qty)return;
   a.keep=a.keep.map(x=>Math.min(1,x));earn(a,qty);note(a,'分解重复宝货　碎玉 +'+qty);
   sound('forge');save();openPanel('hunt')
  })
 }
 const paths=new Map();
 function shape(v,col,b=ink,w=1.7){
  if(!paths.has(v))paths.set(v,new Path2D(v));
  const p=paths.get(v);
  if(col){c.fillStyle=col;c.fill(p)}
  if(b){c.strokeStyle=b;c.lineWidth=w;c.stroke(p)}
 }
 function icon(z,x,y,r,k){
  c.save();c.translate(x,y);c.scale(r/25,r/25);
  const tint=colors[k],brass=grad(0,-19,18,'#fff0a4','#c87a28'),jade=grad(0,-14,20,'#9fffe3','#0c8d80');
  const berry=grad(0,-17,13,'#ffb1a1','#c23846'),wood='#915335',ivory='#ffefc7';
  const shine=c.createRadialGradient(0,0,0,0,0,31);
  shine.addColorStop(0,tint+'cc');shine.addColorStop(.6,tint+'67');shine.addColorStop(1,tint+'00');
  ellipse(0,0,31,31,shine);
  switch(z){
   case 0:
    shape('M-10 -3V-10A10 10 0 0 1 10 -10V-3',null,ink,7);
    shape('M-10 -3V-10A10 10 0 0 1 10 -10V-3',null,brass,4);
    shape('M-16 -6Q0 -11 16 -6Q27 2 15 10Q6 11 0 20Q-6 11 -15 10Q-27 2 -16 -6Z',brass);
    shape('M-8 5Q-10 -2 0 -6Q12 -1 8 6Q3 10 0 8Q-5 10 -8 5Z',berry,wood,1);break;
   case 1:
    for(let i=-2;i<=2;i++){
     const top=-23+Math.abs(i)*5;
     box(i*6-3,top,6,30-top-19,jade,ink,1);
     ellipse(i*6,top+6,1.3,2,ink)
    }
    box(-17,0,34,9,brass,ink,3);shape('M6 10L4 20H11L9 10Z',berry);break;
   case 2:
    for(let i=-1;i<2;i++){
     c.save();c.rotate(.54*i);line(0,-4,0,14,wood,3);
     shape('M0 2Q-14 -8 0 -21Q14 -8 0 2Z',brass);
     shape('M0 0V-16M-4 -12L0 -8L4 -12M-4 -6L0 -2L4 -6',null,wood,1);c.restore()
    }
    shape('M-4 8L-8 22H8L4 8Z',berry);jewel(0,9,5,ivory);break;
   case 3:
    for(let i=0;i<2;i++){
     c.rotate(Math.PI);shape('M-18 3Q-14 -23 11 -15Q23 -11 13 0Q8 6 4 -1Q-6 -10 -10 3L-5 12L-15 9L-22 13Z',i?berry:brass);
     ellipse(10,-8,2,2,ink)
    }break;
   case 4:
    shape('M-7 -5Q-3 8 -10 14Q0 24 10 14Q3 3 7 -5Z',ivory);
    shape('M-21 -2Q-16 -24 1 -20Q16 -22 21 -2Q8 6 -21 -2Z',jade);
    for(let i=-1;i<=1;i++)ellipse(i*11,-13+Math.abs(i)*5,3,2.5,silk);
    jewel(0,9,4,'#22b8a2');break;
   case 5:
    shape('M-7 9L-13 18H13L7 9Z',brass);
    shape('M-21 -9Q-21 19 0 11Q21 19 21 -9Q0 -22 -21 -9Z','#81c7e4');
    ellipse(0,-8,19,5,'#1b6785');ellipse(0,-12,9,9,'#daffff');ellipse(-3,-15,3,2,'#ffffff');
    shape('M-11 0Q-6 9 0 3Q6 -4 13 2',null,ivory,2);break;
   case 6:
    ellipse(0,-18,7,6,brass);ellipse(0,-18,4,3,ink);
    ellipse(0,1,20,20,ink);ellipse(0,1,18,18,brass);ellipse(0,1,15,15,'#344356');
    for(let i=0;i<8;i++){c.rotate(.785398);ellipse(0,-12,1.3,2,ivory)}
    shape('M-11 13L-4 -3L11 -12L4 3Z',berry);jewel(0,0,4,silk);break;
   case 7:
    for(let i=0;i<6;i++){
     c.rotate(Math.PI/3);shape('M0 -24L6 -14L1 -4H-1L-6 -14Z',i%2?'#a6e4ff':'#5ea9ea');
     line(0,-17,0,-10,'#fff',1.6)
    }
    ellipse(0,0,7,7,brass);jewel(0,0,6,ivory);break;
   case 8:
    box(-17,0,34,16,berry,ink,2);box(-20,11,40,8,brass,ink,1);
    shape('M-10 1Q-22 -6 -9 -20L-6 -10Q3 -19 4 -23Q21 -9 12 1Z','#ff7431');
    shape('M-4 0Q-7 -8 3 -14L7 -2Z',ivory,null);jewel(0,6,4,silk);break;
   case 9:
    shape('M-17 -13Q0 -6 17 -13V15Q0 20 -17 15Z',ivory);
    for(let i of [-1,1])box(i*17-3,-17,6,35,brass,ink,3);
    shape('M-13 -6L0 0L12 -11L7 4L0 9L-5 3Z',jade);
    line(0,1,12,10,wood,1.6);break;
   case 10:
    shape('M-19 -22L-8 -15H9L19 -22L16 3Q14 16 0 20Q-14 15 -16 3Z',jade);
    shape('M-13 -5L-2 0Q-9 6 -13 -5M13 -5L2 0Q9 6 13 -5',ink);
    shape('M-8 7Q0 16 8 7',null,ink);jewel(0,-9,5,brass);break;
   default:
    ellipse(0,0,21,21,ink);ellipse(0,0,19,19,brass);ellipse(0,0,16,16,'#522940');
    shape('M6 -15A16 16 0 1 0 16 4Q-3 3 6 -15Z',berry);
    for(let i=0;i<12;i++){c.rotate(Math.PI/6);ellipse(0,-18,1.35,1.35,ivory)}
    jewel(7,-5,6,ivory)
  }
  shape('M-14 -21L-12 -16L-7 -14L-12 -12L-14 -7L-16 -12L-21 -14L-16 -16Z','#fffce1',null);
  c.restore()
 }
 function draw(v,x,y){
  const tint=colors[v.k];
  rect(x-8,y-104,16,107,grad(x,y-104,y,tint+'00',tint+'bb'));
  for(let j=0;j<3;j++){
   const phase=(live*.64+j/3)%1;
   jewel(x+Math.sin(7*phase)*13,y-phase*78,2+Math.sin(phase*3)*2,tint)
  }
  icon(v.z,x,y+3*Math.cos(4*live),23,v.k)
 }
 function collection(d,a,u){
  const z=u.z,[name,j,kind,story]=rare[z],ok=unlocked(d,z);
  const owned=held(a,z),hi=owned[2]?2:owned[1]?1:0;
  for(let i=0;i<12;i++){
   const x=165+i%4*146,y=196+Math.floor(i/4)*121,open=unlocked(d,i);
   const qty=held(a,i),k=qty[2]?2:qty[1]?1:0,on=z===i;
   const hv=hot(x,y,138,113,()=>{u.z=i;u.stone=rare[i][2]});
   box(x,y,138,113,grad(x,y,y+113,on?'#765237':'#263b54','#091a2a'),on?gold:hv?azure:'#557086',8);
   if(on)box(x+3,y+3,132,107,null,'#b38449',6);
   c.save();if(!open)c.globalAlpha=.59;
   center(BOOK[i].name,x+69,y+17,15,on?gold:cream,true);
   icon(i,x+68,y+51,24,k);
   center(rare[i][0],x+69,y+87,16,qty[k]?colors[k]:cream,true,3);
   for(let t=0;t<3;t++)jewel(x+55+14*t,y+103,4,qty[t]?colors[t]:'#516074');
   if(qty[k]){box(x+100,y+29,28,18,'#0a1c29',null,6);center(sum(qty),x+114,y+38,13,colors[k],true)}
   c.restore()
  }
  txt('各地首胜守灯人必出玄珍以上。每地第 4 件起逢四保玄，逢十二保绝。',166,578,16,cream,'left',false,sans,0,575);
  txt('同境退妖间隔不超 18 秒，连到 8 只后每只多积 1 点。切图不丢保底。',166,608,15,muted,'left',false,sans,0,574);
  box(757,196,355,427,'#10263b','#ad936b',9);
  c.save();c.clip();panorama(z,758,197,353,145,.54,true);rect(757,196,355,145,grad(757,196,341,'#0f203951','#11263b'));
  drawMob(c,819,329,{kind:mobTypes[z][j],boss:false,zone:z,dir:1,run:false,air:false,attack:0,hurt:false,rage:false},t,1.18);
  brush(name,880,231,26,colors[hi],'left',5);
  txt('追猎　'+BOOK[z].mobs[j],881,271,17,cream,'left',true,sans,4);
  txt('伴生　'+gems[kind]+' · '+attr[kind],881,305,15,azure,'left',true,sans,3);
  c.restore();
  center(story,934,361,15,gold);
  for(let k=0;k<3;k++){
   const x=774+108*k;
   box(x,382,101,33,'#0b1a2d',colors[k]+'ab',6);
   center(grades[k]+' × '+owned[k],x+50,399,15,colors[k],true);
  }
  txt('本境退妖 '+a.count[z],777,442,16,cream);
  txt('累计掉宝 '+a.won[z],1093,442,16,cream,'right');
  bar(775,461,320,24,a.pity[z]/limit,'#ffda81','#d5792a');
  center('寻珍保底  '+a.pity[z]+' / '+limit,934,473,15,silk,true,3);
  center('普通 +1　精英 +3　首领 +6　追猎目标另加 1',934,507,14,cream);
  center('秘境与副本积得更快，随机掉宝也会重置进度。',934,531,14,muted);
  btn(775,552,318,51,ok?'前往 '+BOOK[z].maps[0]+' 寻珍 →':'抵达'+BOOK[z].name+'后开放',()=>{if(unlocked(d,z)&&s===d)World.goto(z,0)},ok?'gold':'off',18)
 }
 function shop(d,a,u){
  box(165,196,419,426,grad(165,196,622,'#244856','#0f2134'),'#7a8c87',10);
  brush('碎玉入匣',189,234,28,gold,'left');
  txt('现有 '+a.shards+' 枚',558,234,18,azure,'right',true);
  for(let j=0;j<3;j++){
   const x=243+j*130;
   icon(u.z,x,302,34,j);center(grades[j]+'　'+worth[j]+' 玉',x,355,16,colors[j],true)
  }
  rule(188,382,369);
  txt('自动分解重复宝货',189,415,19,gold,'left',true);
  for(let i=0;i<3;i++)btn(187+i*125,438,116,41,['关闭','仅灵珍','灵珍和玄珍'][i],()=>a.auto=i-1,a.auto===i-1?'gold':'normal',15);
  center('各地每种品质留一件，绝珍只允许手动分解。',375,502,15,muted);
  center('每地初次入藏得 1 碎玉，拾到宝货另得洗炼砂。',375,527,15,azure);
  const extra=spare(a);
  btn(187,545,375,53,extra?'分解全部重复品　碎玉 +'+extra:'没有重复宝货',()=>dismantle(d,a),extra?'jade':'off',17);
  box(598,196,514,426,'#10273a','#9f8761',10);
  brush('挑选要换的宝石',622,234,25,gold,'left');
  for(let i=0;i<4;i++){
   const x=619+i*120;
   btn(x,262,111,44,gems[i],()=>u.stone=i,u.stone===i?'gold':'normal',17);
   center(attr[i]+'　'+(d.temper?.stock?.[i*5]??(i?1:3))+' 颗Ⅰ',x+55,328,14,azure)
  }
  const stamp=a.shards;
  for(let j=0;j<4;j++){
   const y=357+j*62,[label,price]=entries[j];
   box(618,y,476,54,j%2?'#172f43':'#1a3849',null,6);
   const q=j===1||j===2;
   jewel(645,y+27,10,q?colors[j-1]:gold);jewel(644,y+25,4,silk);
   txt(q?(j===1?'一阶':'二阶')+gems[u.stone]:label,670,y+27,17,cream,'left',true);
   txt(price+' 碎玉',941,y+27,16,gold,'right');
   btn(960,y+7,121,40,'兑换',()=>exchange(d,a,u,j,stamp),stamp>=price?'jade':'off',16)
  }
 }
 function journal(d,a,u){
  const shown=a.earn.map((v,i)=>v-(u.all?0:a.since[i]));
  const names=['退妖','拾铜钱','得锻石','金疮药','宝货','得碎玉','洗炼砂','一阶石','二阶石','花碎玉'];
  for(let j=0;j<10;j++){
   const x=165+j%5*191,y=196+Math.floor(j/5)*53;
   box(x,y,182,46,grad(x,y,y+46,'#224051','#112338'),'#516876',7);
   txt(names[j],x+12,y+23,15,muted);
   txt(shown[j],x+167,y+23,18,j===4||j===5?gold:cream,'right',true,sans,0,90)
  }
  txt('寻珍与兑换记录',167,328,20,gold,'left',true);
  txt('含自动分解所得锻石，普通战利品详见拾遗。',353,328,15,muted);
  btn(740,307,174,39,u.all?'显示本轮收益':'显示累计收益',()=>u.all=!u.all,'jade',15);
  btn(928,307,183,39,'从现在重新计数',()=>{a.since=a.earn.slice();u.all=false;toast('已开新账，累计记录仍保留')},'normal',15);
  if(!a.log.length)center('宝货交给阿铃后，来这里查看入账详情。',640,446,18,azure);
  a.log.slice(5*u.p,5*u.p+5).forEach((v,j)=>{
   const y=356+40*j;box(165,y,947,36,j%2?'#112840':'#1c3649',null,5);
   txt(v,184,y+18,16,v.includes('绝珍')?gold:cream,'left',false,sans,0,900)
  });
  btn(366,566,169,48,'上一页',()=>u.p--,u.p?'normal':'off');
  center((u.p+1)+' / '+Math.max(1,Math.ceil(a.log.length/5)),640,589,17,cream);
  btn(744,566,169,48,'下一页',()=>u.p++,5*(u.p+1)<a.log.length?'normal':'off')
 }
 function panel(){
  const d=s,a=init(d);
  if(!tabs.has(d)){
   const z=Math.min(sc.zone,Math.floor(d.clear/4));
   tabs.set(d,{page:0,z,stone:rare[z][2],all:false,p:0})
  }
  const u=tabs.get(d),chain=d.play-a.last<=18?a.chain:0;
  frame('十二境寻珍簿','图鉴 '+a.keep.filter(Boolean).length+' / 36　　碎玉 '+a.shards+'　　连猎 '+chain+'　　最高 '+a.best);
  ['宝货图鉴','分解与兑换','收益与记录'].forEach((v,i)=>btn(165+169*i,137,158,44,v,()=>{u.page=i;u.p=0},u.page===i?'gold':'normal',17));
  btn(757,137,167,44,'灵狐拾遗  ,',()=>openPanel('haul'),'normal',16);
  btn(935,137,177,44,'玉工坊  [',()=>openPanel(shortcut.BracketLeft||'temper'),'jade',16);
  [collection,shop,journal][u.page](d,a,u)
 }
 window.Hunt={target:z=>rare[z][1],panel,valid,kill,draw,receive,dropOK,tint:k=>colors[k]};
})();
