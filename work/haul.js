'use strict';
const Haul=(()=>{
 const relics=('桃核牙 缺角糕 油灯芯 鹿铃/嫩笋壳 伞菌盖 蛙鸣囊 竹王节/草绳结 半颗桃 鹤尾翎 谷金印/荷叶包 断蟹钳 鱼骨簪 水月绡/荧光粉 蝎尾刺 白耳绒 洞天石/铆钉壳 泡泡珠 半脸贝 鲛人泪/双尾针 草甲片 风眼砂 关城砖/雪球心 绒掌印 雪鹤羽 玄冰玉/炭火种 熔铁尾 炉钳齿 火山髓/残书页 云兔毫 仙果肉 云纹简/青灯穗 梦菌丝 笑面具 无字钱/哭脸谱 离魂焰 旧灯骨 将军符').split('/').map(a=>a.split(' '));
 const names='桃枝护身 竹影追风 麦芒破阵 莲心回露 菌火引路 潮生珠泪 黄沙铁衣 雪影渡江 朱炉百炼 云笺寄意 无常夜渡 红月照胆'.split(' ');
 const boosts=['气血 +30','移速 +14','攻击 +4','吸血 +0.8%','暴击 +2%','灵狐伤害 +10%','防御 +5','移速 +17','攻击 +5','气血 +40','吸血 +1%','暴击 +3%'];
 const colors=['#ffc573','#83dfab','#9deaff','#e291ff'];
 const blank=()=>({auto:1,strict:true,pet:true,counts:Array(48).fill(0),ranks:Array(12).fill(0),wear:-1,queue:[],picked:0,melt:0,ores:0,log:[]});
 const state=d=>d.haul??=blank(), int=(x,n)=>Number.isSafeInteger(x)&&x>=0&&x<=n;
 const valid=d=>{
  const h=d.haul;if(h===undefined)return false;
  const arr=(a,n,k)=>Array.isArray(a)&&a.length===n&&a.every(x=>int(x,k));
  const good=i=>i&&int(i.slot,3)&&int(i.q,4)&&Number.isInteger(i.level)&&int(i.level-1,59)&&Number.isInteger(i.bonus)&&int(i.bonus+1,4)&&i.rank===0&&(i.lock===undefined||typeof i.lock==='boolean')&&(!window.Sigil20||Sigil20.good(i));
  return !!h&&Number.isInteger(h.auto)&&int(h.auto+1,3)&&typeof h.strict==='boolean'&&typeof h.pet==='boolean'&&arr(h.counts,48,1e9)&&arr(h.ranks,12,3)&&
   (h.wear===-1||int(h.wear,11)&&h.ranks[h.wear]>0)&&[h.picked,h.melt,h.ores].every(x=>int(x,1e12))&&
   Array.isArray(h.log)&&h.log.length<=30&&h.log.every(x=>typeof x==='string'&&x.length<=180)&&
   Array.isArray(h.queue)&&h.queue.length<=128&&h.queue.every(a=>a&&int(a.id,47)&&int(a.gold,50000)&&int(a.ore,100)&&int(a.pots,3)&&int(a.n,5)&&
    (a.item===null||good(a.item))&&(a.hunt===undefined||!!window.Hunt&&Hunt.dropOK(a.hunt)))
 };
 function bonus(d){
  const h=d.haul,i=h?.wear??-1,n=h?.ranks[i]||0;
  return {atk:n*(i===2?4:i===8?5:0),hp:n*(i===0?30:i===9?40:0),def:i===6?n*5:0,speed:n*(i===1?14:i===7?17:0),crit:n*(i===4?.02:i===11?.03:0),leech:n*(i===3?.008:i===10?.01:0),pet:i===5?.10*n:0}
 }
 function credit(d,a){
  const h=state(d),idx=h.queue.indexOf(a);if(idx<0)return '';
  h.queue.splice(idx,1);
  const i=a.item,z=a.id>>2,j=a.id%4,before=d.ore;
  d.gold+=a.gold;d.ore+=a.ore;d.pots+=a.pots;h.picked++;
  h.counts[a.id]+=a.n;
  let l=(a.n?relics[z][j]+' ×'+a.n:'');
  if(i){
   const reason=Looter20.reason(d,i);
   if(!reason){
    const n=Looter20.melt(d,i);
    l+='  '+Gear.label(d,i)+' → 锻石+'+n
   }else{
    const label=d.gear.bag.length>=80?Looter20.deposit(d,i):Gear.take(d,i);
    if(i.q>=3)toast(label,i.q===4?'#ffcf58':'#e8afff');
    l+='  '+label+(h.auto>=0?' · '+reason:'')
   }
  }
  const prize=window.Hunt?Hunt.receive(d,a,Math.max(0,d.ore-before-a.ore)):'';
  if(prize)l+='  '+prize;
  h.log.unshift((j===3?BOOK[z].boss:BOOK[z].mobs[j])+'　'+a.gold+'文'+(a.ore?'　锻石+'+a.ore:'')+(a.pots?'　药+'+a.pots:'')+'　'+l.trim());
  if(h.log.length>30)h.log.pop();
  return prize||l.trim()
 }
 function flush(d){
  if(!d?.haul?.queue.length)return;
  for(let a of d.haul.queue.slice())credit(d,a);
  if(sc?.owner===d)sc.drops=[]
 }
 function toss(m,gold,ore,pots,q){
  const h=state(s),id=m.zone*4+(m.boss?3:m.idx),k=s.seen[id];
  if(h.queue.length>=120)flush(s);
  const a={id,gold,ore,pots,n:m.boss?1:m.elite?2:k===1||k%5===0||Math.random()<.32?1:0,item:q<0?null:Gear.roll(Math.min(60,m.lv),q)};
  if(m.huntPrize){a.hunt=m.huntPrize;delete m.huntPrize}
  h.queue.push(a);
  sc.drops.push({a,x:m.x,y:m.y-25,base:m.y,age:0})
 }
 function hunt(dt){
  const l=Looter20.init(s),pri=l.priority;
  let a=null,best=Infinity;
  // Let drops rise first. Stop pursuing old loot when the owner has sprinted away.
  if(s.haul.pet)for(const b of sc.drops){
   if(b.age<.16||Math.hypot(p.x-b.x,p.y-b.base)>1120)continue;
   if(pri===2){a=b;break}
   const i=b.a.item,bonus=pri===1?(b.a.hunt||i?.sigil20?7:i?1+i.q:0):0;
   const w=Math.hypot(b.x-p.fx,b.base-p.fy)-bonus*4096;
   if(w<best){best=w;a=b}
  }
  const dx=(a?a.x:p.x-p.dir*69)-p.fx,dy=(a?a.base:p.y)-p.fy,dist=Math.hypot(dx,dy);
  // The leash speeds up only on the way back, never while running for loot.
  const pace=Looter20.speed(l,s),cap=a?pace:Math.min(900,pace+Math.max(0,dist-68)*2.05);
  const turn=Math.abs(dx)>3&&p.foxDir&&Math.sign(dx)!==p.foxDir;
  const goal=Math.min(cap,dist*(a?9:6.5)),speed=turn?0:p.foxSpeed23||0;
  p.foxSpeed23=Math.min(cap,speed+clamp(goal-speed,-dt*2400,dt*(a?1550:2250)));
  const q=Math.min(1,dt*p.foxSpeed23/Math.max(.001,dist));
  p.fx+=dx*q;p.fy+=dy*q;p.scent=!!a||dist>36;
  if(Math.abs(dx)>3)p.foxDir=Math.sign(dx)
 }
 function tick(dt){
  if(!sc.drops.length)return;
  const h=s.haul,l=Looter20.init(s);
  for(let a of sc.drops){
   a.age+=dt;
   a.y=a.base-18-50*Math.abs(Math.sin(Math.min(1,a.age/.51)*Math.PI))+.9*Math.sin(5*a.age);
   if(a.age<.27-l.petRank*.02)continue;
   const catchMe=Math.abs(p.x-a.x)<60&&Math.abs(p.y-a.base)<84;
   // Preserve the full toss animation. A remote pickup still settles a stranded drop.
   const fox=h.pet&&a.age>=.52&&(Math.hypot(a.x-p.fx,a.base-p.fy)<Looter20.radius(l)||
     a.age>6.5-.25*l.petRank||a.age>3.2&&Math.hypot(p.x-a.x,p.y-a.base)>1120);
   if(!catchMe&&!fox)continue;
   const msg=credit(s,a.a);
   a.got=true;
   if(msg)float(a.x,a.y-50,msg,a.a.hunt?Hunt.tint(a.a.hunt.k):colors[a.a.id%4],15);
   else float(a.x,a.y-18,'+'+a.a.gold+'文',gold,14);
   sound('coin');if(fox)burst(a.x,a.y,'#f8dc90',5,88)
  }
  sc.drops=sc.drops.filter(a=>!a.got)
 }
 function gem(x,y,j,r,col){
  c.save();c.translate(x,y);c.scale(r/18,r/18);c.rotate(-.19);
  ellipse(0,1,17,17,'#070d24c9');c.beginPath();c.arc(0,0,16,0,Math.PI*2);c.strokeStyle=col;c.lineWidth=1.5;c.stroke();
  if(j===3){rect(-8,-9,16,20,'#e3af40');rect(-6,-7,12,16,'#962343');brush('令',0,1,13,'#fff2af')}
  else if(j===0){for(let i=0;i<5;i++){c.rotate(1.257);ellipse(0,-6,4.7,7,col)}ellipse(0,0,3.5,3.5,'white')}
  else if(j===1){c.rotate(.83);ellipse(1,-3,6,11,col);line(0,-10,0,13,'#f8fff8',1.5);line(-1,-1,-5,-6,'#d9fff3',1)}
  else{jewel(0,0,12,col);jewel(0,0,8,'#256e97');jewel(-2,-3,4,'white')}
  c.restore()
 }
 function draw(){
  const labels=[];
  for(let b of sc.drops){
   if(Math.abs(b.x-sc.cam-640)>770)continue;
   const a=b.a,x=b.x,y=b.y,i=a.item;
   Gear.icon(c,x-10,y,28,'gold',1);
   if(a.n)gem(x+13,y-9,a.id%4,15,colors[a.id%4]);
   if(a.pots)Gear.icon(c,x-36,y-6,26,'pot',1);
   if(a.ore)Gear.icon(c,x+35,y-12,23,'ore',1);
   if(a.hunt)Hunt.draw(a.hunt,x+(i?42:0),y-44);
   if(i){
    const col=Gear.quality[i.q];
    if(i.q>=2)rect(x-8,y-115,16,96,grad(x,y-115,y-19,col+'00',col+'cc'));
    Gear.icon(c,x,y-41,38,Gear.art(s,i),i.q);
    if(i.q>=2||i.sigil20){
     const xx=clamp(x,sc.cam+86,sc.cam+W-86);
     let yy=y-81;
     while(yy+sc.lift>206&&labels.some(a=>Math.abs(a.x-xx)<166&&Math.abs(a.y-yy)<29))yy-=30;
     if(yy+sc.lift>198){labels.push({x:xx,y:yy});if(yy<y-82)line(x,y-61,xx,yy+11,col+'b0',1);banner((i.sigil20?'印 · ':'')+Gear.label(s,i)+' '+i.level+'级',xx,yy,col,14)}
    }
   }
  }
 }
 const reset=()=>Looter20.reset(s);
 function history(v,h){
  const z=v.zone,page=v.page;
  if(v.tab===1){
   for(let i=0;i<12;i++)btn(166+i*79,198,73,35,BOOK[i].name,()=>v.zone=i,z===i?'gold':'normal',15);
   const rank=h.ranks[z],need=rank+1;
   for(let j=0;j<4;j++){
    const x=166+j*240,n=h.counts[4*z+j],qty=j===3?1:need;
    box(x,253,226,165,'#10243a','#536a76');
    gem(x+113,296,j,28,colors[j]);
    center(relics[z][j]+'　× '+n,x+113,346,18,n>=qty?mint:cream,true);
    center((j===3?BOOK[z].boss:BOOK[z].mobs[j])+(rank===3?'':'　需 '+qty),x+113,390,15,muted)
   }
   brush(names[z],177,467,30,gold,'left');
   txt('第 '+rank+' / 3 阶　　每阶 '+boosts[z],550,466,18,mint);
   txt('每境三种妖物材料加一件守灯人信物，合为一枚可佩戴的灵印。一次只能佩戴一枚。',175,511,16,cream);
   txt('当前佩戴　'+(h.wear<0?'无':names[h.wear]+'　'+h.ranks[h.wear]+' 阶'),175,583,17,mint);
   const ready=()=>rank<3&&[0,1,2,3].every(j=>h.counts[4*z+j]>=(j===3?1:need));
   btn(627,555,234,49,rank===3?'已满阶':ready()?rank?'升阶':'合成并佩戴':'材料不足',()=>{
    if(!ready()||rank!==h.ranks[z])return;for(let j=0;j<4;j++)h.counts[4*z+j]-=j===3?1:need;
    h.ranks[z]++;if(!rank)h.wear=z;stats();save();sound('forge')
   },ready()?'gold':'off');
   btn(875,555,225,49,h.wear===z?'卸下':'佩戴',()=>{h.wear=h.wear===z?-1:z;stats();save()},rank?'jade':'off');
  }else{
   if(!h.log.length)center('打败第一只山妖后，阿铃会在这里记一笔。',640,335,20,cream);
   h.log.slice(page*8,page*8+8).forEach((l,i)=>{const y=205+42*i;box(168,y,944,38,i%2?'#132d3e':'#192f45',null,3);txt(l,184,y+19,17,l.includes('→')?mint:cream,'left',false,sans,0,914)});
   btn(403,567,152,43,'上一页',()=>v.page--,page?'normal':'off');center((page+1)+' / '+Math.max(1,Math.ceil(h.log.length/8)),640,588,17,cream);
   btn(725,567,152,43,'下一页',()=>v.page++,page*8+8<h.log.length?'normal':'off')
  }
 }
 return {init:state,toss,flush,hunt,tick,draw,bonus,reset,history,panel:()=>Looter20.panel(),valid}
})();


