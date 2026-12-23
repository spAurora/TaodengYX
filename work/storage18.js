/* 桃灯夜行 · 寄灯柜与四十八幅器拓 */
;(()=>{
 'use strict';
 const TITLE='storage18', BAG=80, BASE=48, STEP=48, PRICE=[260,560,980,1500], PAGE=18;
 const slots=['兵器','衣袍','轻靴','玉佩'], qualities=['凡品','良品','灵品','玄品','绝品'];
 const flags=['全部状态','未锁定','已锁定','任务珍品','待拓印','可升品'];
 const ink='#0c1f32',teal='#285365',edge='#3d6473',seal='#cf6149';
 const views=new WeakMap();
 const band=i=>Math.floor((i.level-1)/5), index=i=>4*band(i)+i.slot;
 const size=w=>BASE+STEP*w.stage;
 const count=w=>w?.prints?.reduce((a,b)=>a+(b>0),0)||0;
 const tier=w=>Math.floor(count(w)/8);
 function bonus(d){
  const n=tier(d?.storage18);
  return {atk:n,hp:n*6,def:n}
 }
 function valid(d){
  if(!d||typeof d!=='object'||Array.isArray(d))return false;
  const w=d.storage18;
  if(w===undefined)return true; // Loading an old slot must not mutate it.
  if(!w||typeof w!=='object'||Array.isArray(w)||!Number.isInteger(w.stage)||w.stage<0||w.stage>PRICE.length||
      !Array.isArray(w.items)||w.items.length>size(w)||!Array.isArray(w.prints)||w.prints.length!==48||
      !Array.from(w.prints).every(n=>Number.isInteger(n)&&n>=0&&n<=5))return false;
  try{
   const g=d.gear;
   if(!g||!Array.isArray(g.bag)||!Array.isArray(g.slots))return false;
   // Use the same schema as the bag, including relic ownership, affixes and rank.
   // Check every batch together with the equipped slots, then deduplicate sig
   // across ALL batches, the backpack and equipped items.
   for(let j=0;j<w.items.length;j+=BAG){
    if(!Gear.valid({...d,gear:{...g,bag:Array.from(w.items.slice(j,j+BAG))}}))return false
   }
   const seen=new Set();
   for(const i of [...g.slots,...g.bag,...w.items]){
    if(i.make===3){if(seen.has(i.sig))return false;seen.add(i.sig)}
   }
   return w.items.every(i=>w.prints[index(i)]>=i.q+1)
  }catch{return false}
 }
 function defaults(){return {stage:0,items:[],prints:Array(48).fill(0)}}
 function reset(v){Object.assign(v,{part:-1,quality:-1,filter:0,zone:-1,pages:[0,0],picked:null,side:0})}
 function labelFor(z){return (5*z+1)+'–'+(5*z+5)+'级'}
 function match(w,v,i){
  return (v.part<0||v.part===i.slot)&&(v.quality<0||v.quality===i.q)&&(v.zone<0||v.zone===band(i))&&
   (!v.filter||v.filter===1&&!i.lock||v.filter===2&&!!i.lock||v.filter===3&&i.make===3||
    v.filter===4&&!w.prints[index(i)]||v.filter===5&&w.prints[index(i)]>0&&w.prints[index(i)]<=i.q)
 }
 function commit(d,msg){
  if(d!==s)return;
  stats();save();toast(msg,mint)
 }
 // No call to Gear.take here. Its overflow salvage applies to freshly dropped loot.
 function move(d,v,from,items,bulk){
  if(!items.length||s!==d||menu!==TITLE)return;
  const w=d.storage18??defaults(),b=d.gear.bag;
  const src=from?w.items:b,dst=from?b:w.items;
  const room=(from?BAG:size(w))-dst.length;
  if(room<=0){toast(from?'行囊已满，装备仍在仓库':'仓库已满，请先扩容或取回');return}
  const chosen=[],ids=new Set(),marks=new Set();
  for(const i of items){
   if(chosen.length>=room)break;
   if(!src.includes(i)||ids.has(i)||dst.includes(i)||d.gear.slots.includes(i))continue;
   if(bulk&&(i.lock||!match(w,v,i)))continue;
   // "待拓印" needs only one copy of each missing picture.
   if(bulk&&v.filter===4&&marks.has(index(i)))continue;
   ids.add(i);marks.add(index(i));chosen.push(i)
  }
  if(!chosen.length){toast('没有符合条件的装备');return}
  const before=count(w);
  for(const i of chosen){
   src.splice(src.indexOf(i),1);
   if(!from)w.prints[index(i)]=Math.max(w.prints[index(i)],i.q+1)
  }
  dst.unshift(...chosen);d.storage18=w;
  // Clear previous bag comparison / pending dismantle after a transfer.
  Gear.inspect(d,b[0]||d.gear.slots[0]);
  v.pages[1-from]=0;
  v.picked=chosen.find(i=>match(w,v,i))||null;v.side=1-from;
  const added=count(w)-before;
  commit(d,(from?'取回 ':'存入 ')+chosen.length+' 件'+(added?'　新拓 '+added+' 幅':'')+
    (Math.floor(before/8)<tier(w)?'　收藏加成已提升':''))
 }
 function askTo(d,msg,action){
  if(s!==d||menu!==TITLE)return;
  confirmAction(msg,()=>{
   if(s!==d||menu!=='confirm'||ask.fn!==ok)return;
   closeMenu();action()
  });
  const ok=ask.fn
 }
 function expand(d,stage){
  const price=PRICE[stage];if(!price||d.gold<price)return;
  askTo(d,'花 '+price+' 铜钱，为此角色永久增加 '+STEP+' 格仓库？',()=>{
   const w=d.storage18??defaults();
   if(w.stage!==stage||d.gold<price){toast('铜钱或仓库容量已变化');return}
   d.gold-=price;++w.stage;d.storage18=w;
   commit(d,'寄灯柜已扩至 '+size(w)+' 格')
  })
 }
 function tune(v,key,a){
  const k=key==='filter'?0:1;
  v[key]=(v[key]+1+k)%a.length-k;
  v.pages=[0,0];v.picked=null
 }
 function filters(v){
  const cycle=(x,w,key,a)=>{
   const k=key==='filter'?0:1,n=v[key]+k;
   btn(x,136,w,35,a[n]+'  ›',()=>tune(v,key,a),n?'jade':'normal',16)
  };
  cycle(454,119,'part',['全部部位',...slots]);
  cycle(581,119,'quality',['全部品质',...qualities]);
  cycle(708,129,'filter',flags);
  cycle(845,137,'zone',['全部等级',...Array.from({length:12},(_,n)=>labelFor(n))]);
  btn(990,136,126,35,'重置筛选',()=>reset(v),'normal',16)
 }
 function padlock(x,y){
  c.save();c.beginPath();c.arc(x,y-1,4,Math.PI,Math.PI*2);c.lineWidth=2;c.strokeStyle=gold;c.stroke();
  box(x-6,y-1,12,10,gold,'#995a27',2);rect(x-1,y+2,2,4,'#644426');c.restore()
 }
 function shelf(d,w,v,side,all,rows){
  const x=side?647:164,limit=side?size(w):BAG,accent=side?mint:gold;
  const page=v.pages[side],pages=Math.max(1,Math.ceil(rows.length/PAGE));
  box(x,181,469,238,grad(0,181,419,side?'#1b4548':'#243e58','#0a192c'),side?'#567b73':'#506c83',8);
  brush(side?'寄灯柜':'随身行囊',x+14,204,21,accent,'left');
  txt(all.length+'/'+limit,x+110,204,17,cream,'left',true);
  if(all.length!==rows.length)txt('符合 '+rows.length,x+193,204,15,muted);
  btn(x+311,189,39,29,'‹',()=>{--v.pages[side];v.side=side;v.picked=null},page?'normal':'off',22);
  center((page+1)+' / '+pages,x+385,204,15,cream);
  btn(x+420,189,39,29,'›',()=>{++v.pages[side];v.side=side;v.picked=null},page+1<pages?'normal':'off',22);
  for(let j=0;j<PAGE;j++){
   const a=x+10+(j%6)*75,b=225+Math.floor(j/6)*63,i=rows[page*PAGE+j];
   if(!i){box(a,b,72,59,'#0b1e2ea8','#254052',5);jewel(a+36,b+29,4,'#264358');continue}
   const hue=Gear.quality[i.q],active=i===v.picked;
   const over=hot(a,b,72,59,()=>{v.picked=i;v.side=side});
   box(a,b,72,59,grad(a,b,b+59,hue+(active?'6a':'37'),'#0a192a'),active||over?'#fff8bf':hue+'a8',6);
   if(active)box(a+3,b+3,66,53,null,gold,4);
   Gear.icon(c,a+36,b+27,49,Gear.art(d,i),i.q);
   txt(i.level+'',a+65,b+48,14,hue,'right',true,sans,3);
   if(i.lock)padlock(a+12,b+12);
   if(!side&&!w.prints[index(i)])jewel(a+60,b+11,6,mint);
   if(i.make===3)txt('珍',a+6,b+48,13,gold,'left',true,sans,3)
  }
  if(!rows.length){
   box(x+42,282,385,68,'#0a1c2eef',edge,6);
   center(all.length?'没有符合筛选条件的装备':side?'寄灯柜空着，选中行囊装备即可存入':'行囊空空，可取回装备或去野外寻宝',x+234,316,17,muted)
  }
 }
 function detail(d,w,v){
  const i=v.picked;
  box(164,428,952,118,grad(0,425,546,'#18354a',ink),edge);
  if(!i){
   center('选择一件装备，可以对照当前穿戴的评分和词条。',640,466,18,cream);
   center('绿菱标记未拓印的部位。按「全部状态」切换到「待拓印」，一次收齐新拓。',640,507,16,muted);return
  }
  const hue=Gear.quality[i.q],worn=d.gear.slots[i.slot],rank=worn.rank;
  const diff=Gear.score(d,i)-Gear.score(d,worn);
  const lines=[];lines.rank=rank;Armory.extra(i,lines);
  Gear.icon(c,211,476,72,Gear.art(d,i),i.q);
  txt(Gear.label(d,i),255,453,20,hue,'left',true,sans,0,240);
  txt(i.level+' 级 '+slots[i.slot]+(i.lock?' · 已锁定':'')+'　'+(v.side?'柜中':'随身'),255,481,16,cream);
  txt('同部位评分 '+(diff>0?'+':'')+diff,255,508,16,diff>=0?mint:'#ffac95');
  txt('强化随部位 +'+rank,255,531,14,muted);
  const mark=w.prints[index(i)];
  txt(!mark?'待拓印':mark<=i.q?'可升品':'已拓印',211,523,15,mark?gold:mint,'center',true);
  if(!lines.length)center('这件旧装没有词条',808,487,17,muted);
  lines.forEach(([name,val],n)=>{
   const x=509+(n%2)*299,y=436+35*Math.floor(n/2);
   box(x,y,291,32,'#0a1d31',null,4);
   txt(name,x+9,y+16,14,name.includes('专属')?gold:muted,'left',true,sans,0,86);
   txt(val,x+282,y+16,15,cream,'right',false,sans,0,181)
  })
 }
 function stash(d,w,v){
  filters(v);
  const all=[d.gear.bag,w.items],rows=all.map(a=>a.filter(i=>match(w,v,i)));
  const shown=rows.map((a,k)=>{
   const j=v.pages[k]=Math.min(v.pages[k],Math.max(0,Math.ceil(a.length/PAGE)-1));
   return a.slice(j*PAGE,j*PAGE+PAGE)
  });
  if(!shown[v.side].includes(v.picked)){
   if(!shown[v.side].length)v.side=1-v.side;
   v.picked=shown[v.side][0]||null
  }
  for(const k of [0,1])shelf(d,w,v,k,all[k],rows[k]);
  detail(d,w,v);
  const i=v.picked,from=v.side,left=size(w)-w.items.length,bagRoom=BAG-all[0].length;
  btn(164,558,160,43,!i?'请选择装备':from?bagRoom?'取回行囊':'行囊已满':left?'存入寄灯柜':'仓库已满',
    ()=>move(d,v,from,[i],false),!i||!(from?bagRoom:left)?'off':'gold',18);
  btn(333,558,119,43,i?.lock?'解锁':'锁定',()=>{
   if(s!==d||menu!==TITLE||!all[from].includes(i))return;
   if(i.outfit20)return toast('请先解除配装绑定');i.lock=!i.lock;commit(d,i.lock?'已锁定，批量收纳将跳过此件':'已解除锁定')
  },i?'normal':'off',16);
  const wanted=rows[0].filter(i=>!i.lock);
  let batch=wanted;
  if(v.filter===4){
   const best=new Map();
   for(const a of wanted)if((best.get(index(a))?.q??-1)<a.q)best.set(index(a),a);
   batch=Array.from(best.values())
  }
  const n=Math.min(left,batch.length);
  btn(461,558,197,43,'批量存入 '+n+' 件',()=>{
   askTo(d,'存入符合筛选的 '+n+' 件装备？已跳过锁定件。',()=>move(d,v,0,batch.slice(0,n),true))
  },n?'jade':'off',17);
  const backBatch=rows[1].filter(i=>!i.lock).slice(0,bagRoom);
  btn(667,558,159,43,'批量取回 '+backBatch.length+' 件',()=>{
   askTo(d,'取回符合筛选的 '+backBatch.length+' 件装备？已跳过锁定件。',()=>move(d,v,1,backBatch,true))
  },backBatch.length?'normal':'off',16);
  const price=PRICE[w.stage];
  btn(836,558,280,43,price?'扩容 '+STEP+' 格　'+price+' 铜钱':'寄灯柜已扩至上限',()=>expand(d,w.stage),price&&d.gold>=price?'jade':'off',17);
  jewel(171,623,5,mint);
  txt('未拓印　·　存入即记录，取回仍保留。批量跨页，跳过锁定件。',185,624,15,muted);
  txt(n<batch.length?'柜中只余 '+left+' 格，其余留在行囊':'存取免费，满包不会分解。',1115,624,15,n<batch.length?gold:muted,'right')
 }
 function album(d,w,v){
  const n=count(w),b=bonus(d);
  txt('已拓 '+n+' / 48',465,154,18,cream,'left',true);
  bar(585,145,204,18,n/48,'#6fd9af','#258882');
  txt('攻击 +'+b.atk+'　气血 +'+b.hp+'　防御 +'+b.def,1115,154,17,mint,'right',true);
  center('首次存入即可拓印。同一等级段的同部位保留最高品质，每收齐 8 幅自动加攻击 1、气血 6、防御 1。',640,197,16,cream);
  let hint='';
  for(let z=0;z<12;z++){
   const x=164+(z%3)*321,y=219+Math.floor(z/3)*94;
   const marks=w.prints.slice(4*z,4*z+4),k=marks.filter(Boolean).length;
   box(x,y,310,87,grad(0,y,y+87,k===4?'#3a4f51':'#1c3f53',ink),k===4?'#c8a662':edge,7);
   brush(labelFor(z),x+53,y+27,19,k===4?gold:cream);
   txt(k+' / 4',x+53,y+58,16,k===4?gold:muted,'center',true);
   if(k===4){box(x+79,y+46,23,24,seal,'#ffc7a2',3);brush('全',x+90,y+59,17,cream)}
   for(let j=0;j<4;j++){
    const a=x+108+j*49,q=marks[j]-1,hue=Gear.quality[q];
    const hover=hot(a,y+8,46,71,()=>{
     reset(v);v.zone=z;v.part=j;v.tab=0
    });
    if(hover)hint=labelFor(z)+' · '+slots[j]+'　'+(hue?'最高拓印为'+qualities[q]:'尚未拓印')+'　点击在行囊和寄灯柜中查找';
    box(a,y+8,46,46,hue?hue+'16':ink,hover?gold:hue||teal,5);
    c.save();if(!hue)c.globalAlpha=.28;
    Gear.icon(c,a+23,y+31,41,Gear.art(d,{slot:j,level:5*z+5}),Math.max(q,0));c.restore();
    center(hue?qualities[q]:slots[j],a+23,y+68,14,hue||muted,!!hue)
   }
  }
  rule(173,601,934,edge);
  center(hint||'点选任一格可查找对应装备。取回、穿戴或分解都不会抹去已有拓印。',640,624,16,muted)
 }
 function panel(){
  const d=s,w=d.storage18??defaults();
  let v=views.get(d);
  if(!v){v={tab:0};reset(v);views.set(d,v)}
  frame('仓库与收藏','本角色专用　·　铜钱 '+d.gold+'　　Alt + 4');
  btn(164,136,125,35,'寄灯柜',()=>v.tab=0,v.tab?'normal':'gold',17);
  btn(298,136,143,35,'器拓册 '+count(w)+'/48',()=>v.tab=1,v.tab?'gold':'normal',16);
  if(v.tab)album(d,w,v);else stash(d,w,v)
 }
 window.Storage18={panel,valid,bonus}
})();

