/* 桃灯夜行 · 灵狐拾遗。战利品到手时只判一次，取回装备不重跑掉落与奖励。 */
;(()=>{
 'use strict';
 const slots=['兵器','衣袍','轻靴','玉佩'],aff=['攻击','气血','防御','暴击'],labels=['关闭','凡品','良品','灵品'];
 const cost=[120,260,500,880,1400],rock=[1,3,5,8,12],memo=new WeakMap();
 const init=d=>{
  if(!d.haul)Haul.init(d);
  return d.looter20??={petRank:0,priority:1,margin:0,slots:0,aff:0,all:false,hold:[],undo:[],rescued:0}
 };
 const danger=d=>(d.looter20?.hold?.length||0)>=5000;
 const view=d=>{if(!memo.has(d))memo.set(d,{tab:0,page:0,filter:0,sort:0,zone:Math.min(sc?.zone||0,11)});return memo.get(d)};
 const num=(x,n)=>Number.isSafeInteger(x)&&x>=0&&x<=n;
 function good(i){
  return !!i&&num(i.slot,3)&&num(i.q,4)&&num(i.level-1,59)&&Number.isInteger(i.level)&&Number.isInteger(i.bonus)&&num(i.bonus+1,4)&&
   i.rank===0&&i.outfit20===undefined&&(i.lock===undefined||typeof i.lock==='boolean')&&Armory.good(i)&&(!window.Sigil20||Sigil20.good(i))
 }
 function valid(d){
  const l=d.looter20;
  if(!l||!num(l.petRank,5)||!num(l.priority,2)||!num(l.margin,3)||!num(l.slots,15)||!num(l.aff,15)||typeof l.all!=='boolean'||
    !num(l.rescued,1e12)||!Array.isArray(l.undo)||l.undo.length>24||!Array.isArray(l.hold)||!l.hold.every(good)||
    !l.undo.every(i=>good(i)&&!protectedGear(i)))return false;
  const ids=new Set();
  for(const i of [...d.gear.slots,...d.gear.bag,...(d.storage18?.items||[]),...l.hold]){
   if(i.make!==3)continue;
   if(d.armory?.prizes?.[i.sig]!==1||ids.has(i.sig))return false;
   ids.add(i.sig)
  }
  return true
 }
 function protectedGear(i){
  return i.q>=3||i.lock||i.rank||i.outfit20!==undefined||i.sigil20!=null||i.set!=null||i.make===3||i.sig!==undefined||
   (i.mods||[]).some(code=>code%3===2)
 }
 function reason(d,i){
  const h=d.haul,l=init(d);
  if(protectedGear(i)||d.gear.slots.includes(i))return '珍品保护';
  if(i.q>h.auto)return '品质保护';
  if(l.slots&(1<<i.slot))return '部位保护';
  if(l.aff){
   const x=Armory.extra(i);
   let bits=i.bonus>=0?1<<i.bonus:0;
   for(let k=0;k<4;k++)if(x[k]>0)bits|=1<<k;
   if(l.all?(l.aff&bits)===l.aff:(l.aff&bits))return '词条保护'
  }
  const v=Gear.score(d,i)*10,cap=Gear.score(d,d.gear.slots[i.slot])*(10-l.margin);
  return v>cap||v===cap&&h.strict?'评分保护':''
 }
 function invalidate(d){const v=memo.get(d);if(v)v.cache=null}
 function melt(d,i){
  invalidate(d);
  const h=d.haul,l=init(d),n=Gear.yieldOre(i);
  d.ore+=n;h.melt++;h.ores+=n;l.undo.unshift(i);if(l.undo.length>24)l.undo.length=24;
  return n
 }
 function deposit(d,i){
  invalidate(d);
  const l=init(d);l.hold.push(i);
  const n=l.hold.length;
  if(n===1||n%100===0)toast(n>=5000?'狐囊积压 '+n+' 件！请按逗号清理并导出存档':'狐囊已收 '+n+' 件 · 逗号取回',n>=5000?'#ff9f85':mint);
  return Gear.label(d,i)+'（狐囊暂存）'
 }
 function train(d){
  const l=init(d),r=l.petRank;
  if(r>=5||d.ore<rock[r]||d.gold<cost[r])return;
  d.ore-=rock[r];d.gold-=cost[r];l.petRank++;save();sound('forge');
  toast('阿铃 · 拾取训练 '+l.petRank+' 阶',mint)
 }
 function take(i,recover=false){
  const bag=s.gear.bag,l=init(s),rows=recover?l.undo:l.hold,n=rows.indexOf(i);
  if(n<0)return false;
  if(bag.length>=80){toast('行囊已满，先按 Alt+4 存几件装备');return false}
  if(recover){
   const ore=Gear.yieldOre(i);
   if(s.ore<ore){toast('取回需要返还 '+ore+' 块锻石');return false}
   s.ore-=ore;l.rescued++;i.lock=true
  }
  rows.splice(n,1);bag.unshift(i);invalidate(s);return true
 }
 function grab(i,undo){if(take(i,undo)){save();sound('coin');toast(undo?'已找回并锁定':'已取回 '+Gear.label(s,i),mint)}}
 const switchTab=(v,j)=>{v.tab=j;v.page=0;v.filter=0;v.sort=0};
 function option(x,y,w,label,on,fn,h=33){
  btn(x,y,w,h,label,fn,on?'jade':'normal',16);
  if(on)jewel(x+10,y+h/2,4,mint)
 }
 function settings(h,l,v){
  const r=l.petRank;
  box(165,193,309,422,grad(0,193,615,'#173951','#0e2031'),'#6d8384');
  c.save();c.beginPath();c.roundRect(166,194,307,173,8);c.clip();
  panorama(sc.zone,166,194,307,173,.5,true);rect(166,194,307,173,'#0a16243f');
  shadow(320,342,63);drawFox(c,317,338,1,t,2.05);
  brush('阿铃',185,222,29,gold,'left',4);txt('拾取 '+r+' 阶',452,222,17,cream,'right',true,sans,3);
  for(let i=0;i<5;i++)jewel(393+13*i,246,6,i<r?gold:'#6b777e');
  c.restore();
  btn(180,377,279,36,h.pet?'自动拾取　开':'自动拾取　关',()=>h.pet=!h.pet,h.pet?'jade':'normal',17);
  ['就近','珍品','先落'].forEach((name,i)=>option(180+i*95,421,89,name,l.priority===i,()=>l.priority=i,32));
  txt('拾取半径 '+radius(l)+'　·　速度 '+speed(l,s),186,478,16,mint);
  txt(r<5?'下阶　半径 +20　速度 +100':'拾取训练已满阶',186,505,16,cream);
  const ready=r<5&&s.gold>=cost[r]&&s.ore>=rock[r];
  btn(180,526,279,40,r<5?'训练　'+cost[r]+' 钱　'+rock[r]+' 锻石':'训练已完成',()=>train(s),ready?'gold':'off',16);
  center(s.gold+' 钱　·　'+s.ore+' 锻石',318,588,15,muted);
  box(487,193,625,422,'#0d2635','#52727d');
  txt('自动分解上限',506,217,19,gold,'left',true);
  txt('仅处理新掉落　·　已分解 '+h.melt+' 件',1090,217,15,muted,'right');
  labels.forEach((label,i)=>btn(505+i*148,238,140,36,label,()=>h.auto=i-1,h.auto===i-1?'gold':'normal',17));
  txt('保留部位',505,309,16,cream);
  slots.forEach((label,i)=>option(594+i*127,291,119,label,l.slots&(1<<i),()=>l.slots^=1<<i));
  txt('保留词条',505,355,16,cream);
  aff.forEach((label,i)=>option(594+i*127,338,119,label,l.aff&(1<<i),()=>l.aff^=1<<i));
  btn(506,380,153,31,l.all?'须全部命中':'命中任一项',()=>l.all=!l.all,'normal',15);
  txt(l.aff?'按器胚、基础和附加词条判定。':'未勾选词条，跳过这一项。',678,395,15,muted);
  rule(509,425,575,'#38545f');
  txt('同部位评分',505,453,16,cream);
  ['100%','90%','80%','70%'].forEach((label,i)=>option(608+i*91,436,84,label,l.margin===i,()=>l.margin=i));
  btn(978,436,112,33,h.strict?'仅低于':'含等于',()=>h.strict=!h.strict,'normal',15);
  txt(h.auto<0?'分解已关闭，部位、词条和评分规则暂不生效。':'仅拆'+labels[h.auto+1]+'及以下，评分'+(h.strict?'低于':'不高于')+'当前穿戴的 '+(100-10*l.margin)+'%，命中保护则留。',505,494,16,mint);
  box(503,520,593,80,'#152e40','#3f596b',5);
  txt('永不自动拆　玄品、绝品、任务、锁定、配装、器魂印、Ⅲ级词条。',515,544,16,gold);
  txt('误拆可返还锻石找回最近 24 件。满包的新装备交给阿铃暂存。',515,574,15,cream);
  center('开菜单或离场会收回遗留战利品。游魂仍用 Ctrl 或 Z 吸取。',640,634,15,muted)
 }
 function ledger(v,h,l,undo){
  const src=undo?l.undo:l.hold,room=80-s.gear.bag.length;
  const key=[src.length,v.filter,v.sort,s.level,...s.gear.slots.map(i=>i.rank)].join(',');
  if(v.cache?.src!==src||v.cache.key!==key){
   const rows=src.filter(i=>!v.filter||i.slot===v.filter-1);
   if(!undo)rows.reverse();
   if(v.sort){
    const scores=new Map(rows.map(i=>[i,Gear.score(s,i)]));
    rows.sort((a,b)=>b.q-a.q||scores.get(b)-scores.get(a))
   }
   v.cache={key,src,rows}
  }
  const lines=v.cache.rows;
  const count=Math.max(1,Math.ceil(lines.length/8));
  v.page=Math.min(v.page,count-1);
  ['全部',...slots].forEach((k,j)=>btn(166+j*90,192,84,32,k,()=>{v.filter=j;v.page=0},v.filter===j?'jade':'normal',15));
  btn(621,192,140,32,v.sort?'品质优先':'最新优先',()=>{v.sort^=1;v.page=0},'normal',15);
  btn(776,192,156,32,'仓库　Alt+4',()=>openPanel('storage18'),'normal',15);
  txt('行囊空位 '+room,1105,208,16,room?mint:gold,'right');
  if(!lines.length)center(undo?'还没有符合条件的自动分解记录。':'行囊放满后，新装备会暂存在这里。',640,393,19,mint);
  lines.slice(v.page*8,v.page*8+8).forEach((i,j)=>{
   const x=166+475*(j%2),y=237+82*Math.floor(j/2);
   box(x,y,466,76,'#0c2537','#476372',7);
   Gear.icon(c,x+36,y+39,55,Gear.art(s,i),i.q);
   txt(Gear.label(s,i),x+70,y+18,16,Gear.quality[i.q],'left',true,sans,0,195);
   txt(i.level+'级 · '+Gear.score(s,i)+'分',x+360,y+18,14,muted,'right');
   const rows=[];rows.rank=s.gear.slots[i.slot].rank;Armory.extra(i,rows);
   const info=rows.map(a=>a[0].replace('器胚 · ','').replace('专属 · ',''));
   if(i.sigil20&&window.Sigil20)info.push(Sigil20.describe(s,i));
   const halves=[info.slice(0,3),info.slice(3)];
   for(let k=0;k<2;k++)txt(halves[k].join('　'),x+71,y+40+k*20,14,k?gold:cream,'left',false,sans,0,293);
   btn(x+370,y+17,85,42,undo?'返 '+Gear.yieldOre(i)+' 石':'取回',()=>grab(i,undo),room&&(!undo||s.ore>=Gear.yieldOre(i))?'jade':'off',16)
  });
  btn(166,569,112,35,'上一页',()=>v.page--,v.page?'normal':'off',16);
  center((v.page+1)+' / '+count,355,586,16,cream);
  btn(435,569,112,35,'下一页',()=>v.page++,v.page+1<count?'normal':'off',16);
  if(undo)txt('已找回 '+l.rescued+' 件　·　找回后自动锁定',1100,586,16,mint,'right');
  else btn(778,569,328,35,'按当前排序取回 '+Math.min(room,lines.length)+' 件',()=>{
   for(const i of lines.slice(0,room))take(i);save();sound('coin')
  },room&&lines.length?'jade':'off',16);
  center(undo?'只保留最近 24 件自动分解的装备。手动分解、手动出售无法在此撤销。':'暂存与找回不会重复发奖。可筛选部位，腾出行囊空位后再取回。',640,630,16,muted)
 }
 function panel(){
  const l=init(s),h=s.haul,v=view(s);
  frame('灵狐拾遗',danger(s)?'狐囊积压，请先取回整理并导出存档':'拾取 '+h.picked+' 份　·　累计获得 '+h.ores+' 锻石　·　狐囊 '+l.hold.length+' 件');
  ['拾取与分解','十二境信物','拾取记录','狐囊 '+l.hold.length,'找回 '+l.undo.length].forEach((name,i)=>{
   btn(165+i*142,134,134,42,name,()=>switchTab(v,i),v.tab===i?'gold':'normal',16)
  });
  btn(878,134,113,42,'寻珍簿  ]',()=>openPanel('hunt'),'jade',16);
  btn(998,134,112,42,'配装  B',()=>openPanel('bag'),'normal',16);
  if(v.tab===0)settings(h,l,v);
  else if(v.tab===3||v.tab===4)ledger(v,h,l,v.tab===4);
  else Haul.history(v,h)
 }
 const speed=(l,d)=>980+l.petRank*100+32*(d.arts?.bond||0),radius=l=>64+l.petRank*20;
 const reset=d=>{if(d)memo.delete(d)};
 window.Looter20={init,valid,deposit,danger,reason,melt,panel,speed,radius,reset}
})();
