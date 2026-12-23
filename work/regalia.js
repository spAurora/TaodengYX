/* 桃灯夜行 · 十二境套装谱。织成的套件绑定部位，不写普通装备，也不占行囊。 */
;(()=>{
 'use strict';
 const sets=[
  ['飞红','桃枝渡春',0,1,'#ffafac'],['竹音','篁里听风',1,3,'#81e5ab'],
  ['金穗','满仓有年',1,2,'#ffda82'],['菱舟','莲塘夜渡',2,0,'#ffabd0'],
  ['萤火','洞中星河',3,1,'#c1b4ff'],['潮生','海市蜃楼',1,0,'#71f0ef'],
  ['飞沙','驼铃逐日',0,2,'#ffac6c'],['霜雪','雪落无声',2,3,'#ade9ff'],
  ['炉心','百炼丹霞',0,3,'#ff9170'],['鹤羽','云外孤鸿',3,0,'#a9d2ff'],
  ['青灯','长街归梦',3,2,'#91fee0'],['红月','古刹闻钟',2,1,'#ff978a']
 ];
 const gear=['兵器','衣袍','轻靴','玉佩'],attrs=['攻击','气血','防御','暴击'];
 const one=[2,20,1,1],two=[3,30,2,2],four=[5,50,3,3],cost=[2,3,5],spent=[0,2,5,10];
 const empty=()=>({earned:Array(12).fill(0),trades:Array(12).fill(0),rank:Array(48).fill(0),wear:Array(4).fill(-1)});
 const int=(n,limit,lo=0)=>Number.isSafeInteger(n)&&n>=lo&&n<=limit;
 const list=(a,n,limit,lo=0)=>Array.isArray(a)&&a.length===n&&Array.from(a).every(k=>int(k,limit,lo));
 const opened=(d,z)=>int(z,11)&&z*4<=d.clear;
 const owned=(a,z)=>a.rank.slice(z*4,z*4+4);
 const left=(a,z)=>a.earned[z]-3*a.trades[z]-owned(a,z).reduce((sum,r)=>sum+spent[r],0);
 const count=a=>a.filter(x=>x>0).length;
 const cap=9999999,views=new WeakMap();
 function valid(d){
  if(!d)return false;
  const a=d.regalia;
  if(a===undefined)return true;
  if(!a||Array.isArray(a)||!list(a.earned,12,cap)||!list(a.trades,12,cap)||
     !list(a.rank,48,3)||!list(a.wear,4,11,-1))return false;
  for(let z=0;z<12;z++){
   if(a.earned[z]&&!opened(d,z)||left(a,z)<0||a.trades[z]&&owned(a,z).some(r=>r!==3))return false
  }
  return a.wear.every((z,i)=>z===-1||a.rank[z*4+i]>0)
 }
 function grant(d,z,n=1){
  if(!d||!opened(d,z)||!int(n,cap,1))return 0;
  const a=d.regalia??empty(),qty=Math.min(n,cap-a.earned[z]);
  if(qty>0){a.earned[z]+=qty;d.regalia=a}
  return qty
 }
 // 同套先按阶数从高到低排列。第二件、第四件分别承接该档套装效果。
 function effects(a,wear=a.wear,up=-1){
  const rows=gear.map(()=>[0,0,0,0]),active=new Map();
  for(let i=0;i<4;i++){
   const z=wear[i];if(z<0)continue;
   const j=4*z+i,rank=a.rank[j]+Number(j===up);
   rows[i][i]=one[i]*rank;
   if(!active.has(z))active.set(z,[]);
   active.get(z).push({i,rank})
  }
  for(const [z,items] of active){
   items.sort((a,b)=>b.rank-a.rank||a.i-b.i);
   for(const [n,base,id] of [[2,two,2],[4,four,3]]){
    const item=items[n-1],k=sets[z][id];
    if(item)rows[item.i][k]+=base[k]*item.rank
   }
  }
  const total=gear.map((_,i)=>rows.reduce((n,row)=>n+row[i],0));
  return {rows,active,total}
 }
 function bonus(d,slot){
  const a=d?.regalia;
  if(!a)return {atk:0,hp:0,def:0,crit:0};
  const e=effects(a),[atk,hp,def,crit]=int(slot,3)?e.rows[slot]:e.total;
  return {atk,hp,def,crit:crit/100}
 }
 function tag(d,i){
  const a=d.regalia,z=a?.wear[i];return int(z,11)?sets[z][0]+['','Ⅰ','Ⅱ','Ⅲ'][a.rank[4*z+i]]:''
 }
 function improve(d,z,i,old){
  const a=d.regalia,j=z*4+i;
  if(s!==d||!opened(d,z)||a.rank[j]!==old||old>=3||left(a,z)<cost[old])return;
  a.rank[j]++;
  const put=a.wear[i]===-1;
  if(put)a.wear[i]=z;
  sound('forge');toast(sets[z][0]+gear[i]+'升至 '+(old+1)+' 阶'+(put?'，已自动穿上':''),gold)
 }
 function equip(d,wear){
  if(s!==d||!wear.every((z,i)=>z===-1||opened(d,z)&&d.regalia.rank[z*4+i]))return;
  d.regalia.wear=wear.slice();sound('lamp')
 }
 function trade(d,z,old){
  const a=d.regalia;
  if(s!==d||a.trades[z]!==old||left(a,z)<3||owned(a,z).some(r=>r!==3))return;
  if(Temper.grant(d,2,'dust')!==2){toast('洗炼砂已满');return}
  a.trades[z]++;sound('coin');toast('本地织纹 −3　·　洗炼砂 +2',mint)
 }
 const border='#4e6977',unit=i=>i===3?'%':'';
 const stat=(i,v)=>attrs[i]+' +'+v+unit(i);
 function crest(x,y,z,color){
  c.save();c.translate(x,y);
  ellipse(0,0,31,31,'#071729de');ellipse(0,0,28,28,color);ellipse(0,0,26,26,'#17223b');
  const petals=4+z%5;
  for(let j=0;j<petals;j++){
   c.rotate(Math.PI*2/petals);
   const n=22+Math.sin(t*2+j)*1.4;
   c.beginPath();c.moveTo(0,-2);
   c.quadraticCurveTo(-10+z%4,-14,0,-n);
   c.quadraticCurveTo(9,-15,0,-2);c.fillStyle=color;c.fill();
   line(0,-8,0,-16,'#2f314b9e',1.4)
  }
  jewel(0,0,10,'#3c2638');jewel(0,0,7,gold);jewel(0,0,3,'#fffbe4');c.restore()
 }
 function panel(){
  const d=s,a=d.regalia??=empty();
  if(views.get(d)?.origin!==d.pos[0])views.set(d,{origin:d.pos[0],z:Math.min(11,d.pos[0],Math.floor(d.clear/4))});
  const v=views.get(d),z=v.z,ownedHere=owned(a,z),qty=left(a,z),full=ownedHere.every(r=>r===3);
  const [short,name,, ,color]=sets[z],now=effects(a),local=now.active.get(z)||[];
  const setCount=sets.filter((_,k)=>count(owned(a,k))===4).length;
  frame('十二境套装谱','已织 '+count(a.rank)+' / 48　·　齐套 '+setCount+' / 12　·　更换普通装备时自动传承');
  chapterTabs(z,j=>v.z=j);
  const change=j=>{if(opened(d,j))v.z=j};
  for(let j=0;j<12;j++)if(opened(d,j)){
   for(let i=0;i<4;i++){
    const r=a.rank[j*4+i];
    box(168+j*80+i*17,187,14,5,a.wear[i]===j?gold:r?mint:'#365065',null,2)
   }
  }
  box(164,205,554,350,'#0c2232',border,9);
  c.save();c.beginPath();c.roundRect(166,207,550,78,8);c.clip();
  panorama(z,166,207,550,78,.54,true);
  rect(166,207,550,78,grad(0,207,285,'#0e1f3577','#0e1f35ed'));
  crest(210,246,z,color);c.restore();
  brush(name,258,233,27,cream,'left',4);
  txt('收集 '+count(ownedHere)+' / 4　·　穿戴 '+local.length+' / 4',260,265,16,mint,'left',true,sans,3);
  txt('本地织纹 × '+qty,698,235,18,gold,'right',true,sans,3);
  txt(BOOK[z].name+'　·　仅限当地使用',698,264,15,cream,'right',false,sans,3);
  let after=null,hint='';
  const trial=(wear,msg,up=-1)=>{after=effects(a,wear,up);hint=msg};
  const outfit=a.wear.map((old,i)=>ownedHere[i]?z:old);
  const all=outfit.every((w,i)=>w===a.wear[i]);
  const batch=all?a.wear.map(w=>w===z?-1:w):outfit;
  if(count(ownedHere)&&inside(164,571,183,49))trial(batch,all?'卸下本套所有部位':'换上本套已织成的部位');
  for(let i=0;i<4;i++){
   const r=ownedHere[i],on=a.wear[i]===z,y=292+i*65,can=r<3&&qty>=cost[r];
   box(173,y,536,59,on?'#214544':r?'#193747':'#122739',on?mint:border,6);
   box(181,y+5,50,49,'#101f30',r?color:border,6);
   c.save();if(!r)c.globalAlpha=.55;
   Gear.icon(c,206,y+29,45,Gear.art(d,d.gear.slots[i]),r+1);c.restore();
   txt(short+gear[i],242,y+19,17,r?cream:muted,'left',true);
   for(let k=0;k<3;k++)jewel(251+k*23,y+42,7,k<r?gold:'#415a6a');
   txt(r?stat(i,one[i]*r):'尚未织成',337,y+18,16,r?mint:muted);
   txt(r===3?'已到三阶':(r?'下阶 ':'织成 ')+stat(i,one[i]*(r+1)),337,y+42,14,r===3?gold:muted);
   const price=r<3?(r?'升阶':'织造')+' · '+cost[r]+' 纹':'已满阶';
   if(i===0&&full){
    const old=a.trades[z];
    btn(470,y+9,123,41,'3 纹换 2 砂',()=>trade(d,z,old),qty>=3?'gold':'off',15)
   }else{
    btn(470,y+9,123,41,price,()=>improve(d,z,i,r),can?'gold':'off',16);
    if(inside(470,y+9,123,41)&&r<3){
     const wear=a.wear.slice();if(wear[i]===-1)wear[i]=z;
     trial(wear,(r?'升阶':'织造')+(a.wear[i]===-1?'后自动穿上':on?'后直接生效':'后需换上才生效')+
      (can?'':'，还缺 '+(cost[r]-qty)+' 枚织纹'),z*4+i)
    }
   }
   const next=a.wear.slice();next[i]=on?-1:z;
   btn(602,y+9,97,41,on?'卸下':a.wear[i]===-1?'穿上':'替换',()=>equip(d,next),!r?'off':on?'normal':'jade',16);
   if(r&&inside(602,y+9,97,41))trial(next,(on?'卸下':'换上')+short+gear[i]+'后的总加成')
  }
  box(731,205,382,350,grad(0,205,555,'#21374c','#0d2032'),border,9);
  txt('本套效果',749,229,18,gold,'left',true);
  txt('四件同时享有两档效果',1095,229,15,muted,'right');
  for(const [n,id,base,y] of [[2,2,two,265],[4,3,four,299]]){
   const k=sets[z][id],tier=local[n-1]?.rank||0;
   const hypothetical=ownedHere.slice().sort((a,b)=>b-a)[n-1]||1;
   box(745,y-15,354,31,tier?'#1c524e':'#112638',null,5);
   txt(n+' 件',758,y,16,cream,'left',true);
   txt(stat(k,base[k]*(tier||hypothetical)),826,y,16,tier?mint:muted,'left',true);
   txt(tier?tier+' 阶生效':'还差 '+(n-local.length)+' 件',1086,y,15,tier?mint:muted,'right')
  }
  const combo=[...now.active].filter(([,items])=>items.length>=2).map(([j,items])=>sets[j][0]+' '+items.length+' 件');
  txt('当前穿搭',749,342,17,gold,'left',true);
  txt(combo.join('　＋　')||'穿同套两件可激活',1095,342,16,mint,'right',true);
  for(let i=0;i<4;i++){
   const j=a.wear[i],x=746+i*90;
   const hover=j>=0&&hot(x,362,82,77,()=>change(j));
   box(x,362,82,77,hover?'#295765':'#102637',j<0?border:sets[j][4],5);
   if(j>=0){
    Gear.icon(c,x+41,385,40,Gear.art(d,d.gear.slots[i]),a.rank[j*4+i]+1);
    center(tag(d,i),x+41,421,15,sets[j][4],true)
   }else{
    center(gear[i],x+41,386,15,muted);center('未穿',x+41,418,15,muted)
   }
  }
  rule(751,451,340,border);
  center(after?'试算　·　当前 → 调整后':'全身套装总加成',922,472,16,after?gold:cream,true);
  now.total.forEach((num,i)=>{
   const x=787+90*i,val=after?after.total[i]:num;
   center(attrs[i],x,501,15,muted);
   center((after?num+'→':'+')+val+unit(i),x,529,16,val<num?'#ffa998':val>num?mint:cream,true)
  });
  btn(164,571,183,49,count(ownedHere)&&all?'卸下本套':'穿上已织套件',()=>equip(d,batch),count(ownedHere)?all?'normal':'jade':'off',17);
  const msg=hint||(full?'本套已满阶，可用 3 枚本地织纹换 2 份洗炼砂。':'猎场首胜 6 纹，复刷 3 纹，主线与副本首领各 1 纹。');
  txt(msg,362,582,15,hint?gold:cream,'left',true,sans,0,452);
  txt('两件取第二高阶，四件取最低阶。不同套可混搭 2 + 2。',362,609,15,muted);
  btn(822,571,133,49,'行囊  B',()=>openPanel('bag'),'normal',17);
  btn(964,571,149,49,'前往猎场  ;',()=>typeof Fells!=='undefined'&&Fells.open?Fells.open(z):openPanel('fells'),'gold',17)
 }
 window.Regalia={panel,valid,grant,bonus,stats:bonus,tag}
})();
