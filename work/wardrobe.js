;(()=>{
 'use strict';
 const count={hair:8,face:6,coat:8,hat:8,back:6,dye:8,weapon:6};
 const captions={hair:'发式',face:'面容',coat:'衣裳',hat:'头饰',back:'背饰',dye:'染色',weapon:'兵器'};
 const keys=Object.keys(count),chapters={hat:4,back:8,weapon:12},slots=['甲','乙','丙'];
 const object=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
 const copy=a=>Object.fromEntries(keys.map(k=>[k,a?.[k]??0]));
 const equal=(a,b)=>keys.every(k=>(a?.[k]??0)===(b?.[k]??0));
 const chapter=(k,j)=>j===count[k]-1?chapters[k]||0:0;
 const locked=(d,k,j)=>4*chapter(k,j)>d.clear;
 const unavailable=(d,a)=>keys.find(k=>locked(d,k,a[k]));
 function valid(d){
  if(!object(d))return false;
  const suit=a=>object(a)&&Object.keys(a).length===keys.length&&keys.every(k=>
   Object.prototype.hasOwnProperty.call(a,k)&&Number.isInteger(a[k])&&a[k]>=0&&a[k]<count[k]&&!locked(d,k,a[k]));
  return (d.style===undefined||suit(d.style))&&(d.wardrobe===undefined||
   (Array.isArray(d.wardrobe)&&d.wardrobe.length===slots.length&&slots.every((_,i)=>d.wardrobe[i]===null||suit(d.wardrobe[i]))))
 }
 // 试穿状态永不写入角色。切换角色或重新进衣橱时，重新从身上读取。
 let owner,draft,part,motion,dir,near,night,actor,started;
 const imagesByStyle=new Map();
 function reset(){
  owner=null;draft=null;part='hair';motion=0;dir=1;near=false;night=false;
  actor={};started=0;imagesByStyle.clear()
 }
 function tryOn(a){draft=copy(a);actor={}}
 function shuffle(){
  const a=copy();
  for(const k of keys){
   const n=count[k]-(locked(s,k,count[k]-1)?1:0);
   a[k]=Math.floor(Math.random()*n)
  }
  if(equal(a,draft))a.hair=(a.hair+1)%count.hair;
  tryOn(a)
 }
 function wear(){
  if(owner!==s||unavailable(s,draft)||equal(s.style,draft))return;
  s.style=copy(draft);
  sound('lamp');toast('已经换上，装备和属性保持不变。',mint)
 }
 function keep(i){
  if(owner!==s||unavailable(s,draft))return;
  const d=s,a=copy(draft),old=d.wardrobe?.[i];
  if(old&&equal(a,old))return;
  const store=()=>{
   if(d!==s||owner!==d||old!==d.wardrobe?.[i]||unavailable(d,a))return;
   d.wardrobe??=[null,null,null];d.wardrobe[i]=a;
   sound('coin');toast('搭配已存入「'+slots[i]+'」栏。',gold)
  };
  if(!old)store();
  else confirmAction('用试穿的搭配替换「'+slots[i]+'」栏原来的造型？',()=>{closeMenu();store()})
 }
 function hero(a){
  return {items20:s.gear.slots,job:s.job,tier:s.tier,look:s.look||0,style:a,ranks:s.gear.slots.map(g=>g.rank)}
 }
 // 各部件的小像取自同一套人物画法。仅在真实搭配变化时重绘，按最近使用限制缓存。
 function miniature(a,focus,x,y,w,h){
  const id=[focus,w,h,s.costume20?.mask,...s.gear.slots.map(g=>g.level),s.job,s.tier,s.look||0,...keys.map(k=>a[k]),...s.gear.slots.map(g=>g.rank)].join('/');
  let image=imagesByStyle.get(id);
  if(!image){
   image=document.createElement('canvas');image.width=w*2;image.height=h*2;
   const g=image.getContext('2d');
   g.scale(2,2);g.lineCap='round';
   let scale,offset=0,feet=h-4;
   if(focus==='face'){scale=1.66;feet=h*.5+95}
   else if(focus==='hair'||focus==='hat'){scale=1.28;feet=h*.5+86}
   else if(focus==='coat'){scale=1.61;feet=h*.5+48}
   else if(focus==='weapon'){scale=.91;offset=s.job===0?-w*.09:0;feet=h-2}
   else if(focus==='back'){scale=1.07;offset=12;feet=h+1}
   else {scale=(h-3)/100;offset=s.job===0?-w*.075:0}
   drawHero(g,w/2+offset,feet,hero(a),0,scale);
   if(imagesByStyle.size>=32)imagesByStyle.delete(imagesByStyle.keys().next().value);
   imagesByStyle.set(id,image)
  }
  c.drawImage(image,x,y,w,h)
 }
 function stage(changed){
  const z=s.pos[0],x=164,y=143,w=405,h=280,clock=t-started;
  c.save();c.beginPath();c.roundRect(x,y,w,h,10);c.clip();
  panorama(z,x,y,w,h,.5,night);
  rect(x,y,w,h,grad(x,y,y+h,'#0d193a62','#10172ec9'));
  const under=c.createRadialGradient(361,283,15,361,283,190);
  under.addColorStop(0,night?'#a6d7ff59':'#ffe19b65');under.addColorStop(1,'#111c3200');
  rect(x,y,w,h,under);
  for(let i=0;i<19;i++){
   const px=x+18+(i*99)%373+Math.sin(t*.73+i*2)*12;
   const py=y+269-((t*(6+i%5)+i*71)%259);
   const r=1.45+.85*Math.sin(i+t*1.8);
   ellipse(px,py,r+1.7,r+1.7,'#f6d47d29');ellipse(px,py,r,r,'#ffebb5c4')
  }
  const sword=s.job===0,wide=draft.back===5;
  const mid=x+w*.5,shift=motion===3&&sword?43:wide&&sword?8:[23,8,1,0][s.job];
  const centerX=mid-dir*(near?shift*.32:shift);
  const speed=motion===1?1:0,air=motion===2;
  const jump=air?Math.max(0,Math.sin(clock*4.2)):0;
  const comboTime=clock%3.1,attack=motion===3&&comboTime<2.4?(comboTime%.8)/.8:0;
  const scale=near?3.22:air?1.92:motion===3&&sword?1.66:motion===3||wide?2.04:2.23;
  const foot=(near?484:395)-jump*46;
  if(!near){
   ellipse(mid,395,152,21,'#0c1626ae');ellipse(mid,394,142,17,night?'#96f8ff5c':'#f6ce814d');
   ellipse(mid,394,139,16,'#1e2546b0');ellipse(mid,394,100,11,'#fff7b326');
   shadow(centerX,395,54-20*jump);
   for(let j=0;j<6;j++){let a=j*Math.PI/3+t*.32;jewel(mid+142*Math.cos(a),394+17*Math.sin(a),3.6,night?mint:gold)}
  }
  Object.assign(actor,hero(draft),{dir,run:!!speed,attack,combo:Math.floor(comboTime/.8)%3,air:jump>0,vy:-370*Math.cos(clock*4.2)});
  drawHero(c,centerX,foot,actor,t,scale);
  c.restore();
  box(x,y,w,h,null,'#ccb077',10);
  box(x+9,y+10,72,31,'#071728cd',changed?'#b99867':'#538780',6);
  center(changed?'试 穿':'已穿着',x+45,y+26,15,changed?gold:mint,true);
  btn(x+w-73,y+10,63,32,near?'全身':'近看',()=>near=!near,near?'gold':'normal',15);
  btn(x+w-73,y+h-42,63,32,night?'日景':'夜景',()=>night=!night,'normal',15);
  ['站立','奔跑','腾空','出招','转身'].forEach((v,i)=>{
   btn(x+82*i,432,77,36,v,()=>{if(i===4)dir=-dir;else{motion=i;started=t}actor={}},i===motion?'jade':'normal',16)
  })
 }
 function tile(i,cols,w){
  const x=586+(w+8)*(i%cols),y=194+141*Math.floor(i/cols),h=133,mid=x+w*.5;
  const active=draft[part]===i,selected=(s.style?.[part]||0)===i,lock=locked(s,part,i);
  const over=hot(x,y,w,h,()=>{draft[part]=i;actor={}});
  const tone=active?gold:over?'#93e2da':selected?'#66a89c':'#506980';
  box(x,y,w,h,grad(x,y,y+h,active?'#795338':over?'#355974':'#263e5b',active?'#392829':'#0c1a2e'),tone,8);
  if(active)box(x+3,y+3,w-6,h-6,null,'#e7bd7399',6);
  const suit=copy(draft);suit[part]=i;
  miniature(suit,part,x+5,y+4,w-10,96);
  line(x+8,y+100,x+w-8,y+100,active?'#e8bc75a3':'#5a788999');
  if(part==='dye'){
   box(x+10,y+106,20,20,FashionArt.colors[i],'#fff4d7',5);
   center(FashionArt.names[part][i],mid+9,y+116,16,active?gold:cream,active)
  }else center(FashionArt.names[part][i],mid,y+116,16,active?gold:cream,active);
  if(selected||lock){
   const ww=lock?64:41;
   box(x+6,y+6,ww,23,lock?'#322346e8':'#0a433fe6',lock?'#9777a6':'#55998d',4);
   center(lock?'第'+chapter(part,i)+'章':'在穿',x+6+ww/2,y+18,13,lock?'#efdbff':mint,true)
  }
  if(active){
   jewel(x+w-17,y+17,11,'#473329');jewel(x+w-17,y+17,8,'#ffd779');jewel(x+w-17,y+17,3,'#ab5526')
  }
 }
 function rack(i,block){
  const x=164+321*i,y=482,a=s.wardrobe?.[i],same=a&&equal(a,draft);
  box(x,y,307,77,same?'#214747':'#14283e',same?'#6dd2ba':'#435e75',7);
  brush(slots[i],x+23,y+39,25,gold);
  if(a)miniature(a,'saved',x+42,y+3,86,71);
  else{rule(x+45,y+39,72,'#466176');jewel(x+81,y+39,7,'#628394')}
  btn(x+132,y+18,73,41,a?'试穿':'空栏',()=>tryOn(a),a&&!same?'normal':'off',16);
  btn(x+213,y+18,83,41,same?'已存入':a?'替换':'存入',()=>keep(i),block||same?'off':'jade',16)
 }
 function panel(){
  if(owner!==s){reset();owner=s;tryOn(s.style);started=t}
  const changed=!equal(s.style,draft),block=unavailable(s,draft);
  frame('霓裳阁','随意试穿　·　换装不改变属性　·　按 Alt+6 或 Esc 离开');
  stage(changed);
  keys.forEach((k,j)=>btn(586+j*76,143,70,41,captions[k],()=>part=k,k===part?'gold':'normal',17));
  const cols=count[part]/2,w=cols===4?126:170;
  for(let i=0;i<count[part];i++)tile(i,cols,w);
  slots.forEach((_,i)=>rack(i,block));
  btn(164,575,126,47,'随机搭配',shuffle,'jade',17);
  btn(302,575,126,47,'初始造型',()=>tryOn(),equal(draft,null)?'off':'normal',17);
  btn(440,575,129,47,'撤销试穿',()=>tryOn(s.style),changed?'normal':'off',17);
  if(block){
   const ch=chapter(block,draft[block]);
   txt('「'+FashionArt.names[block][draft[block]]+'」通关第 '+ch+' 章后解锁',595,598,17,'#ffd09e');
  }else{
   txt(changed?'存入可留样，点「换上」才会穿出门。':'点上方图样试穿，喜欢的搭配可存三套。',595,598,17,muted)
  }
  btn(959,575,154,47,block?'仅供试穿':changed?'换上':'已穿着',wear,changed&&!block?'gold':'off',19)
 }
 reset();
 window.Wardrobe={panel,valid,reset}
})();
