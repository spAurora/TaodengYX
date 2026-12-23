/* 桃灯夜行 · 玉工坊。镶孔与洗炼记录随装备部位传承。 */
;(()=>{
 'use strict';
 const parts=['兵器','衣袍','轻靴','玉佩'];
 const names=['赤焰石','青蕊石','玄岩石','流星石'],fields=['atk','hp','def','crit'],labels=['攻击','气血','防御','暴击'];
 const pale=['#ffac99','#75f3b8','#90daff','#edb4ff'],deep=['#e4493f','#17996e','#2184c8','#a153d1'];
 const grades=['一','二','三','四','五'],tints=['#c1d9dd','#8de7b9','#84cbff','#ddb0ff','#ffda81'];
 const values=[[1,3,5,8,12],[12,28,50,80,120],[1,2,3,5,7],[1,2,3,4,5]];
 const rolls=[[1,2,3,4,5],[10,20,30,40,50],[1,2,3,4,5],[1,2,3,4,5]];
 const limit=99999,layouts=new WeakMap();
 const int=(v,max,min=0)=>Number.isInteger(v)&&v>=min&&v<=max;
 // 0 为空，1…20 分组存放四类五阶。镶嵌与词条使用同一编码，取值分别查表。
 const type=id=>Math.floor((id-1)/5),rank=id=>(id-1)%5;
 const label=id=>grades[rank(id)]+'阶'+names[type(id)];
 const value=(id,table)=>table[type(id)][rank(id)];
 const describe=(id,table)=>labels[type(id)]+' +'+value(id,table)+(type(id)===3?'%':'');
 const fresh=()=>({dust:3,stock:Array.from({length:20},(_,j)=>j===0?3:j%5===0?1:0),
  slots:parts.map(()=>({g:[0,0],a:[0,0],lock:-1,offer:null}))});
 const init=d=>d.temper??=fresh();
 const view=d=>{
  if(!layouts.has(d))layouts.set(d,{slot:0,hole:0,id:1,wash:false});
  return layouts.get(d)
 };
 function select(d,i){
  if(!int(i,3))return;
  const v=view(d),item=init(d).slots[i];
  v.slot=i;v.hole=item.g[0]&&!item.g[1]?1:0;v.id=item.g[v.hole]||v.id;
  if(item.offer)v.wash=true
 }
 function valid(d){
  if(!d)return false;
  const a=d.temper;if(a===undefined)return true;
  const obj=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
  const list=(x,n,fn)=>Array.isArray(x)&&x.length===n&&Array.from(x).every(fn);
  const pair=(x,min)=>list(x,2,id=>int(id,20,min))&&(!x[0]||!x[1]||type(x[0])!==type(x[1]));
  return obj(a)&&int(a.dust,limit)&&list(a.stock,20,n=>int(n,limit))&&list(a.slots,4,b=>
   obj(b)&&pair(b.g,0)&&pair(b.a,0)&&!!b.a[0]===!!b.a[1]&&int(b.lock,1,-1)&&
   (b.lock<0||!!b.a[b.lock])&&(b.offer===null||pair(b.offer,1)&&(b.lock<0||b.offer[b.lock]===b.a[b.lock])))
 }
 // 由掉落和兑换系统调用。返回实际入库数量，失败不创建存档字段、不部分扣款。
 function grant(d,qty,k,grade=1){
  if(!d||!int(qty,limit,1)||!int(grade,5,1)||k!=='dust'&&!int(k,3))return 0;
  const a=d.temper??fresh(),dust=k==='dust',bag=dust?a:a.stock,index=dust?'dust':k*5+grade-1;
  if(bag[index]+qty>limit)return 0;
  bag[index]+=qty;d.temper=a;return qty
 }
 function sum(ids,table){
  const a=[0,0,0,0];
  for(const id of ids)if(id)a[type(id)]+=value(id,table);
  return a
 }
 function bonus(d,slot){
  const b={atk:0,hp:0,def:0,crit:0};
  if(!d?.temper)return b;
  for(let i=0;i<4;i++){
   if(slot!==undefined&&i!==slot)continue;
   const a=d.temper.slots[i];
   for(const id of a.g)if(id)b[fields[type(id)]]+=value(id,values);
   for(const id of a.a)if(id)b[fields[type(id)]]+=value(id,rolls)
  }
  b.crit/=100;
  return b
 }
 function buy(k){
  const dust=k==='dust',money=dust?35:65,ore=dust?0:1;
  if(s.gold<money||s.ore<ore){toast('铜钱或锻石不足');return}
  if(!grant(s,1,k)){toast('材料已满');return}
  s.gold-=money;s.ore-=ore;
  if(!dust)view(s).id=k*5+1;
  toast((dust?'洗炼砂':'一阶'+names[k])+' +1',gold);sound('coin')
 }
 function fit(i,j,id){
  const a=init(s),b=a.slots[i],old=b.g[j];
  if(old===id||id&&(!a.stock[id-1]||type(b.g[1-j])===type(id)))return;
  if(old&&a.stock[old-1]>=limit){toast('同阶库存已满，请先合成');return}
  if(old)a.stock[old-1]++;
  if(id)a.stock[id-1]--;
  b.g[j]=id;
  const v=view(s);v.hole=id&&!b.g[1-j]?1-j:j;
  if(old&&!id)v.id=old;
  sound('lamp');toast(id?label(id)+'已镶嵌'+(old?'，原石已归还':''):label(old)+'已归还',mint)
 }
 function combine(id,all,hole=-1){
  const a=init(s),v=view(s),b=a.slots[v.slot];
  if(rank(id)===4)return;
  if(hole>=0){
   if(b.g[hole]!==id||a.stock[id-1]<2)return;
   a.stock[id-1]-=2;b.g[hole]++;v.id=id+1;v.hole=b.g[1-hole]?hole:1-hole;
   toast('孔内升阶　'+label(id+1),gold)
  }else{
   const n=Math.min(all?limit:1,Math.floor(a.stock[id-1]/3),limit-a.stock[id]);
   if(n<1)return;
   a.stock[id-1]-=3*n;a.stock[id]+=n;v.id=id+1;
   toast(label(id+1)+' × '+n,gold)
  }
  sound('lamp')
 }
 function drawAffix(exclude){
  const available=[0,1,2,3].filter(k=>k!==exclude);
  const kind=available[Math.floor(Math.random()*available.length)],n=Math.random();
  return 5*kind+(n<.40?1:n<.70?2:n<.89?3:n<.97?4:5)
 }
 function wash(i){
  const a=init(s),b=a.slots[i],cost=b.lock<0?1:2;
  if(b.offer||s.gold<cost*20||a.dust<cost)return;
  s.gold-=cost*20;a.dust-=cost;
  const first=b.lock===0?b.a[0]:drawAffix(b.lock===1?type(b.a[1]):-1);
  const second=b.lock===1?b.a[1]:drawAffix(type(first));
  b.offer=[first,second];sound('lamp')
 }
 function decide(b,offer,keep){
  if(!offer||b.offer!==offer)return;
  if(!keep)b.a=offer;
  b.offer=null;sound('coin');toast(keep?'保留原词条':'新词条已生效',mint)
 }
 function stone(x,y,k,r){
  c.save();c.translate(x,y);c.scale(r/18,r/18);
  const n=[6,4,8,5][k],pts=Array.from({length:n},(_,j)=>{
   const theta=-Math.PI*.5+Math.PI*2*j/n;
   return [17*Math.cos(theta),18*Math.sin(theta)]
  });
  const poly=(v,color,edge)=>{
   c.beginPath();for(const [x,y] of v)c.lineTo(x,y);c.closePath();c.fillStyle=color;c.fill();
   if(edge){c.strokeStyle=edge;c.lineWidth=1.6;c.stroke()}
  };
  const inner=pts.map(([x,y])=>[x*.51,y*.49-2]);
  poly(pts,deep[k],'#041824');
  for(let i=0;i<n;i++){
   const j=(i+1)%n;poly([pts[i],pts[j],inner[j],inner[i]],i>=n/2?i%2?pale[k]:deep[k]:i%2?'#27143380':'#fff6af55')
  }
  poly(inner,grad(0,-8,10,deep[k],pale[k]),pale[k]);jewel(-5,-8,4,'#fffdf2');c.restore()
 }
 function left(v,b){
  const item=s.gear.slots[v.slot];
  box(164,205,303,418,grad(0,205,620,'#1c4050','#0c1f30'),'#6e807d',9);
  Gear.icon(c,205,247,61,Gear.art(s,item),item.q);
  txt(Gear.label(s,item),241,235,17,Gear.quality[item.q],'left',true,sans,0,211);
  txt('强化 +'+item.rank+'　·　换装自动传承',241,262,15,muted);
  for(let i=0;i<2;i++){
   const y=289+i*66,id=b.g[i],active=v.hole===i&&!v.wash;
   const hover=hot(176,y,id?197:278,58,()=>{v.hole=i;v.wash=false;if(id)v.id=id});
   box(176,y,278,58,hover?'#26485b':active?'#443830':'#102938',active?gold:meld,6);
   if(id){
    stone(203,y+29,type(id),20);
    txt(label(id),230,y+18,16,pale[type(id)],'left',true);
    txt(describe(id,values),230,y+40,15,cream);
    btn(376,y+11,68,36,'取下',()=>fit(v.slot,i,0),'normal',15)
   }else{
    jewel(204,y+29,17,'#506576');jewel(204,y+29,13,'#0a1828');
    txt('空孔 '+(i+1),234,y+29,17,active?gold:muted);
    txt(active?'待镶嵌':'选择',430,y+29,15,active?gold:muted,'right')
   }
  }
  const hover=hot(176,424,278,57,()=>v.wash=true);
  box(176,424,278,57,hover?'#2c455c':'#162a40',v.wash?gold:meld,6);
  center('洗炼词条',315,440,15,muted);
  if(b.a[0])b.a.forEach((id,i)=>center((b.lock===i?'锁 · ':'')+describe(id,rolls),246+i*138,464,15,tints[rank(id)],true));
  else center('尚未洗炼',315,463,16,cream);
  rule(189,500,252,meld);
  center('四部位镶嵌与洗炼总加成',315,525,17,gold,true);
  const stats=bonus(s);
  fields.forEach((k,i)=>{
   const x=184+(i%2)*138,y=562+Math.floor(i/2)*33;
   txt(labels[i],x,y,16,muted);txt('+'+(i===3?Math.round(stats[k]*100)+'%':stats[k]),x+114,y,17,pale[i],'right',true)
  })
 }
 const meld='#486571';
 function gems(v,a,b){
  const id=v.id,k=type(id),lv=rank(id),stock=a.stock[id-1],top=lv===4;
  for(let j=0;j<4;j++){
   const y=272+51*j;
   txt(names[j],499,y+22,17,pale[j],'left',true);txt(labels[j],564,y+22,15,muted);
   for(let l=0;l<5;l++){
    const x=608+l*98,n=j*5+l+1,qty=a.stock[n-1],on=id===n;
    const hover=hot(x,y,92,44,()=>{v.id=n;const i=b.g.findIndex(g=>g&&type(g)===j);if(i>=0)v.hole=i});
    box(x,y,92,44,on?'#584027':hover?'#2d5162':qty?'#193847':'#111f2b',on?gold:hover?mint:meld,6);
    c.save();if(!qty&&!on)c.globalAlpha=.72;
    stone(x+18,y+22,j,15);
    txt(grades[l]+'阶',x+38,y+13,13,tints[l]);
    txt('×'+qty,x+38,y+31,14,qty?cream:muted,'left',true,sans,0,50);
    c.restore()
   }
  }
  const hole=b.g.findIndex(g=>g===id),other=b.g.findIndex(g=>g&&type(g)===k);
  const use=other>=0?other:v.hole,swap=!!b.g[use];
  rule(502,484,586,meld);
  txt(label(id)+'　'+describe(id,values),500,506,17,pale[k],'left',true);
  txt(top?'宝石已满阶':'下一阶　'+describe(id+1,values),1092,506,16,gold,'right');
  const combineOK=!top&&stock>=3&&a.stock[id]<limit;
  btn(495,529,135,41,'合成 1 颗',()=>combine(id,false),combineOK?'normal':'off',16);
  btn(637,529,133,41,'同阶全合',()=>combine(id,true),combineOK?'normal':'off',16);
  btn(777,529,136,41,'孔内升阶',()=>combine(id,false,hole),!top&&hole>=0&&stock>=2?'jade':'off',16);
  btn(920,529,177,41,hole>=0?'已镶在孔 '+(use+1):(swap?'替换':'镶入')+'孔 '+(use+1),()=>fit(v.slot,use,id),stock&&hole<0?'gold':'off',17);
  btn(495,577,221,35,'购一阶石 · 65 铜 + 1 锻石',()=>buy(k),s.gold>=65&&s.ore?'normal':'off',15);
  txt('三颗同阶同类合一颗，孔内升阶另用两颗。',1097,595,15,muted,'right')
 }
 function washPanel(v,a,b){
  const offer=b.offer,cost=b.lock<0?1:2;
  txt('当前生效',505,290,17,gold,'left',true);
  txt(offer?'替换后生效':'洗炼预览',835,290,17,mint,'left',true);
  txt('洗炼砂 × '+a.dust,1093,290,16,cream,'right');
  for(let i=0;i<2;i++){
   const y=310+i*65,old=b.a[i],lock=b.lock===i;
   box(497,y,275,56,lock?'#443828':'#192f43',lock?gold:meld,7);
   box(820,y,278,56,offer?'#163d42':'#102535',offer?'#6ecaba':meld,7);
   function row(id,x){
    if(id){
     stone(x+20,y+28,type(id),15);
     txt(grades[rank(id)]+'阶',x+43,y+28,16,tints[rank(id)]);
     txt(describe(id,rolls),x+87,y+28,17,cream,'left',true)
    }else txt('空词条 '+(i+1),x+17,y+28,17,muted)
   }
   row(old,500);
   btn(686,y+10,76,36,lock?'解锁':'锁定',()=>{if(!b.offer&&old)b.lock=lock?-1:i},offer||!old?'off':lock?'gold':'normal',15);
   center('→',796,y+27,23,muted,true);
   if(offer)row(offer[i],825);
   else if(lock)row(old,825);
   else center('随机一条新属性',960,y+28,17,muted);
   if(lock)txt('保留',1083,y+28,16,gold,'right')
  }
  if(offer){
   const prev=sum(b.a,rolls),next=sum(offer,rolls);
   prev.forEach((n,i)=>{
    const delta=next[i]-n;
    center(labels[i]+' '+(delta>0?'+':'')+delta+(i===3?'%':''),566+i*153,465,17,delta>0?mint:delta<0?'#ff9a88':muted,true)
   });
   btn(497,493,290,48,'保留原词条',()=>decide(b,offer,true),'normal',17);
   btn(802,493,296,48,'采用新词条',()=>decide(b,offer,false),'gold',17)
  }else{
   center('一至五阶概率　40%　30%　19%　8%　3%　·　两条属性不同',796,464,16,cream);
   btn(497,493,601,48,'洗炼一次　·　洗炼砂 × '+cost+'　铜钱 × '+20*cost,()=>wash(v.slot),
    a.dust>=cost&&s.gold>=cost*20?'gold':'off',18)
  }
  btn(497,565,183,40,'35 铜购洗炼砂',()=>buy('dust'),s.gold>=35?'jade':'off',16);
  center(offer?'未决定的结果会存档，保留旧词条不退材料。':'可锁一条，洗炼花费翻倍。新旧结果二选一。',895,586,16,muted)
 }
 function panel(){
  const v=view(s),a=init(s),b=a.slots[v.slot];
  frame('玉工坊',v.wash?'锁定一条可保留其属性和等阶　·　换装自动传承':'退妖与兑换可得宝石和洗炼砂　·　同部位同类宝石限一颗');
  for(let i=0;i<4;i++){
   const x=164+162*i,item=s.gear.slots[i];
   btn(x,141,153,49,'　　'+parts[i]+' +'+item.rank,()=>select(s,i),i===v.slot?'gold':'normal',17);
   Gear.icon(c,x+27,165,39,Gear.art(s,item),item.q);
   if(a.slots[i].offer)jewel(x+139,152,6,mint)
  }
  btn(817,141,95,49,'行囊  B',()=>openPanel('bag'),'normal',16);
  btn(918,141,95,49,'铁铺  6',()=>openPanel('shop'),'normal',16);
  btn(1019,141,94,49,'寻珍  ]',()=>openPanel('hunt'),window.Hunt?'jade':'off',16);
  left(v,b);
  btn(480,205,156,46,'镶嵌合成',()=>v.wash=false,v.wash?'normal':'gold',17);
  btn(645,205,161,46,b.offer?'洗炼 · 待选择':'洗炼锁定',()=>v.wash=true,v.wash?'gold':'normal',17);
  Gear.icon(c,838,228,30,'gold');txt(s.gold,860,228,17,gold,'left',true,sans,0,107);
  Gear.icon(c,984,228,30,'ore');txt(s.ore,1003,228,17,cream,'left',true,sans,0,107);
  box(480,261,633,362,'#0b2132','#52727b',9);
  if(v.wash)washPanel(v,a,b);else gems(v,a,b)
 }
 window.Temper={panel,valid,bonus,grant,select}
})();
