;(()=>{
 'use strict';
 // 每地六张令，共用晋阶记录。出战前可以看到下一份报酬，撤令不换目标或装备。
 const types=['巡街令','缉凶令','点将令','探幽令','破阵令','追魂令'];
 const tags=['竹','铜','银','玉','金','血'];
 const ink=['#87e0bd','#f1b78b','#abdfff','#bea7ff','#ffdc7b','#ff9e91'];
 const rank=['白身','捕快','缉事','巡检','夜游使','提灯使','判官'];
 const parts=['兵器','衣袍','轻靴','玉佩'],grades=['凡品','良品','灵品','玄品','绝品'];
 const generals='轿中纸妃 背钟刑僧 提线戏魁 渡魂舟翁 吞灯矿魇 螺钟鲛后 无足旗将 驭鲤雪姥 双刃锁娘 倒塔仙官 三面掌柜 忘川席主'.split(' ');
 const cases=[
  ['借脸出阁','喜轿抬进了井里，出来的新娘都长着茶婆婆的脸。'],
  ['香灰缉凶','竹林里每敲一声钟，捕快手里的通缉像就老一岁。'],
  ['稻草替身','昨夜验过的三具草人，今早全来衙门领俸。'],
  ['过河买命','船翁说船票只收半张，另外半张得压在舌底。'],
  ['矿工夜班','矿下有人打了四十年更，灯油钱却记在你名下。'],
  ['满潮鸣冤','退潮后露出一面堂鼓，鼓皮底下有人喊冤。'],
  ['空靴军令','驿卒送来两百双军靴，点兵时它们自己站好了。'],
  ['雪地红鳞','雪上两串脚印通向冰湖，回来时只剩一溜鱼鳞。'],
  ['铸铁婚书','炉中烧出一把同心锁，锁眼里有人朝外眨眼。'],
  ['倒塔失窃','塔影一夜倒悬，连县印都盖到了天上。'],
  ['半张欠条','掌柜一张嘴叫冤，两张嘴作证，算是凑齐了人。'],
  ['席间少客','筷子备了十二双，最后一双却在棺材里夹菜。']
 ];
 const lines=['先替衙门认认脸。拿错了妖，伙食你出。','金光压在头顶的才是头目，莫抓跑腿的顶数。','灯台上那位占了个好位置，街坊们想请它挪挪。','山灯昨晚少了几盏。往高处找，地面上也别漏。','四个把门的说戏散了。奇怪，里头谁在叫好？'];
 const stepTitles=['搜秘境','斩守灯人','夜战擒魁'];
 const weak=new WeakMap(),credited=new WeakSet();
 const empty=()=>({wins:Array(72).fill(0),active:[]});
 const init=d=>d.bounty18??=empty();
 const getTier=a=>{for(let k=0;k<6;k++)if(!a.wins.some((w,i)=>w&&i%6===k))return k;return 6};
 const eligible=(d,id)=>4*Math.floor(id/6)+([2,5].includes(id%6)?3:0)<=d.clear;
 const num=(x,max)=>Number.isSafeInteger(x)&&x>=0&&x<=max;
 const active=(a,id)=>a.active.find(q=>q.id===id);
 function terms(id,w){
   const z=Math.floor(id/6),k=id%6,idx=(z+w)%3,sky=12+(z+w)%2;
   const zone=BOOK[z],secret=Climb.title(z,sky);
   const mob=zone.mobs[idx],boss=zone.boss;
   const field=[0,'普通·'+mob,4+w%3,zone.maps[0]+' 等正街、背街、两处秘境'];
   const elite=[1,'精英妖怪',2,'街巷或秘境，街上每退妖 24 只也能引出'];
   const chief=[2,boss,1,zone.maps[3]+' · 主线首领'];
   const hidden=[sky,'秘境退妖',k===5?6:9+w%4,secret+' · '+(sky===12?'云路':'地宫')+'，精英也计数'];
   const guards=[4,'副本守卫',4,'普通或夜战 · 机关与首领前的守卫'];
   const play=[5,generals[z],1,'副本首领 · 普通或夜战'];
   const night=[6,generals[z],1,'夜战副本 · 普通难度不计'];
   return {z,k,idx,w,sky,name:k===5?cases[z][0]:[mob+'出没','捉拿头目','缉拿'+boss,secret,generals[z]+'登台'][k],
    steps:[[field],[elite],[chief],[hidden],[guards,play],[hidden,chief,night]][k]}
 }
 function valid(d){
  const a=d.bounty18;
  if(a===undefined)return true;
  if(!a||typeof a!=='object'||Array.isArray(a)||!Array.isArray(a.wins)||a.wins.length!==72||!Array.isArray(a.active)||a.active.length>3)return false;
  const tier=getTier(a);
  if(!a.wins.every((n,i)=>num(n,1e8)&&(!n||i%6<tier&&eligible(d,i))))return false;
  const unique=new Set();
  for(const q of a.active){
   if(!q||typeof q!=='object'||Array.isArray(q)||!num(q.id,71)||unique.has(q.id)||!eligible(d,q.id)||q.id%6>tier)return false;
   const steps=terms(q.id,a.wins[q.id]).steps;
   if(!num(q.step,steps.length-1)||!num(q.n,steps[q.step][2])||q.step!==steps.length-1&&q.n===steps[q.step][2])return false;
   unique.add(q.id)
  }
  return true
 }
 const termsFor=(a,id)=>terms(id,a.wins[id]);
 const done=(a,q)=>q.n===termsFor(a,q.id).steps[q.step][2];
 const view=(d,a)=>{
  if(!weak.has(d))weak.set(d,{id:a.active[0]?.id??6*Math.min(11,Math.floor(d.clear/4),sc.zone),slot:0});
  return weak.get(d)
 };
 function match(c,q,m,scene){
  if(c.z!==scene.zone||m.zone!==scene.zone)return false;
  const r=scene.room,street=r>=0&&r<=2,hidden=r===12||r===13;
  switch(c.steps[q.step][0]){
   case 0:return (street||hidden)&&!m.elite&&!m.boss&&m.idx===c.idx;
   case 1:return (street||hidden)&&m.elite&&!m.boss;
   case 2:return r===3&&m.boss;
   case 4:return r===14&&m.raidGuard&&!m.boss;
   case 5:return r===14&&m.boss&&scene.raid?.boss===m;
   case 6:return r===14&&m.boss&&scene.raid?.boss===m&&scene.raid.night;
   default:return r===c.sky&&!m.boss
  }
 }
 function kill(d,m,scene){
  const a=d.bounty18;if(!a?.active.length||!m||m.summon||m.hp>0||credited.has(m))return;
  credited.add(m);
  let dirty=false;
  for(const q of a.active){
   if(done(a,q))continue;
   const task=termsFor(a,q.id);
   if(!match(task,q,m,scene))continue;
   q.n++;
   if(done(a,q)){
    dirty=true;
    if(q.step+1<task.steps.length){
     q.step++;q.n=0;
     toast(types[task.k]+' · 下一步 '+task.steps[q.step][1],mint)
    }else toast(BOOK[task.z].name+' · '+types[task.k]+' 可领赏　Alt+2',gold)
   }
  }
  if(dirty)save()
 }
 function pay(d,o,slot){
  const {w,z,k}=o;
  const coins=[35,60,90,105,135,245][k]+(k+2)*z;
  const ore=[1,2,3,3,4,7][k];
  const level=k===5?Math.min(60,d.level):Math.min(d.level,4*z+4);
  const q=[0,2,3,3,w%3===2?4:3,4][k];
  const result={coins,ore,ward:k===5&&w%3===2,item:null};
  if(q){
   const n=(z*5+k*7+w*11)%12;
   const mod=j=>3*((n+5*j)%12)+(k===5||j===0&&k>=2?2:(w+j+z)%2);
   result.item={q,slot,level,rank:0,bonus:(w+k+z)%4,make:q===2?0:1,
     mods:Array.from({length:q-1},(_,j)=>mod(j))}
  }
  return result
 }
 function receive(d,a,q,slot,breakdown=false){
  if(s!==d||menu!==(breakdown?'confirm':'bounty18')||!a.active.includes(q)||!done(a,q))return;
  const o=termsFor(a,q.id),gift=pay(d,o,slot),item=gift.item;
  if(item&&!breakdown&&d.gear.bag.length>=80){toast('行囊已满，悬赏会保留。腾出一格或选折石。');return}
  if(item&&!breakdown){
   const made=Object.assign(Gear.roll(item.level,item.q),item);
   Gear.take(d,made);Gear.inspect(d,made)
  }
  const before=getTier(a);
  d.gold+=gift.coins;d.ore+=gift.ore+(breakdown&&item?Gear.yieldOre(item):0);
  if(gift.ward)Vessels.init(d).wards++;
  a.active.splice(a.active.indexOf(q),1);a.wins[q.id]++;
  if(breakdown)openPanel('bounty18');
  save();
  if(enabled)window.Chime18?.win('quest');
  const award=item&&!breakdown?'　'+Gear.label(d,item):'　锻石 +'+(gift.ore+(item?Gear.yieldOre(item):0));
  toast('领赏　铜钱 +'+gift.coins+award,gold);
  if(getTier(a)>before)toast('升为'+rank[before+1]+'　'+(before===5?'六令尽通':types[before+1]+'已开放'),mint)
 }
 function cancel(d,a,q){
  if(!a.active.includes(q)||done(a,q))return;
  confirmAction('撤令将清空这张令的进度，目标和报酬不变。',()=>{
   if(s!==d||!a.active.includes(q)||done(a,q)||menu!=='confirm')return;
   a.active.splice(a.active.indexOf(q),1);openPanel('bounty18')
  })
 }
 function pursue(d,a,q){
  if(s!==d||!a.active.includes(q)||done(a,q))return;
  const o=termsFor(a,q.id),r=o.steps[q.step][0],z=o.z;
  function go(){
   if(s!==d||!a.active.includes(q))return;
   if(r===0||r===1||r===2){travel(z*4+(r===2?3:r===1&&d.clear>=z*4+2?2:0));return}
   if(r>=12){
    if(d.climb?.marks?.[z*2+r-12]>=8)enter(z,r,0,'bank0');
    else{enter(z,4,0,r===12?'foot':'foot2');toast('沿头顶踏板跳到顶，按 F 进入'+Climb.title(z,r),mint)}
    return
   }
   const ledger=()=>({wins:Array(12).fill(0),best:Array(12).fill(0)});
   const h=d.raid??={...ledger(),spent:0};
   h.mode=r===6?1:0;d.hp=st.hp;d.mp=st.mp;enter(z,14)
  }
  if(sc.room>4&&!sc.done&&sc.room!==12&&sc.room!==13)confirmAction('离开当前挑战并前往悬赏地点？',go);
  else go()
 }

 function seal(x,y,title,col,size=32){
  c.save();c.translate(x,y);c.rotate(-.08);
  box(-size/2,-size/2,size,size,'#502b2a',col,5);
  box(-size/2+3,-size/2+3,size-6,size-6,null,col,3);
  txt(title,0,1,size*.64,col,'center',true,kai);c.restore()
 }
 function portrait(o,q){
  const x=494,y=184,w=624,h=134,z=o.z,night=o.k===5;
  const paper=night?'#fdac85':gold;
  box(x,y,w,h,'#192737','#ba955e',8);
  c.save();c.beginPath();c.roundRect(x+3,y+3,w-6,h-6,5);c.clip();
  panorama(z,x,y,w,h,.5,true);
  const fade=c.createLinearGradient(x,y,x+w,y);
  fade.addColorStop(0,night?'#40181fef':'#132632f4');fade.addColorStop(.61,'#081b27dd');fade.addColorStop(1,'#081b2711');
  rect(x,y,w,h,fade);
  const m={kind:o.k===2?z:mobTypes[z][o.idx],boss:o.k===2,zone:z,dir:-1,attack:0,elite:o.k===1,phase2:night,raidHard:night};
  if(o.k>=4)Overlord.draw(c,1028,y+h-5,m,t,.62);
  else drawMob(c,1024,y+h-8,m,t,o.k===2?.75:1.35);
  c.restore();
  brush(o.name,x+24,y+34,31,paper,'left',3);
  txt((o.k===5?cases[z][1]:lines[o.k]),x+23,y+73,16,cream,'left',false,sans,2,423);
  txt(BOOK[z].name+'　·　'+types[o.k]+'　　第 '+(o.w+1)+' 回'+(q?'　·　已接令':''),x+24,y+108,16,mint,'left',true,sans,2,423)
 }
 function progress(o,q){
  const n=q?.step||0;
  box(494,326,624,83,'#102d3b','#385e6c',7);
  const step=o.steps[n],ready=q&&q.n===step[2];
  txt((ready?'已办妥':step[1])+'　'+(q?.n||0)+' / '+step[2],511,347,18,ready?mint:cream,'left',true);
  if(o.steps.length>1){
   const labels=o.k===4?['击败守卫','缉拿首领']:stepTitles,start=1098-labels.length*91;
   labels.forEach((label,i)=>{
    const x=start+i*91;
    if(i)txt('›',x-9,347,18,muted,'center');
    center(label,x+37,347,15,i===n?gold:i<n?mint:muted,i===n)
   })
  }
  bar(511,366,586,8,(q?.n||0)/step[2],ready?'#a3ffd9':'#ffdf88',ready?'#33997e':'#bd7030');
  const undiscovered=step[0]>=12&&!(s.climb?.marks?.[2*o.z+step[0]-12]>=8);
  txt(ready?'已可就地领赏，领完能再接同一张令。':step[3]+(undiscovered?'　·　先从镇内起跳点登顶':''),
   511,391,15,muted,'left',false,sans,0,590)
 }
 function reward(o,u){
  const g=pay(s,o,u.slot),it=g.item;
  box(494,417,624,110,'#162a3b','#616154',7);
  txt('赏银 '+g.coins+'　锻石 '+g.ore+(g.ward?'　护封符 ×1':''),511,439,17,gold,'left',true);
  if(!it){
   txt('领完一张巡街令，下一张会换一种小妖。',511,472,17,cream);
   txt('从缉凶令起可自选装备部位，领赏前随时能换。',511,501,16,muted);return
  }
  for(let j=0;j<4;j++)btn(851+j*63,425,58,28,parts[j],()=>u.slot=j,j===u.slot?'gold':'normal',15);
  Gear.icon(c,539,489,52,Gear.art(s,it),it.q);
  txt(Gear.label(s,it)+'　'+it.level+' 级',576,473,17,Gear.quality[it.q],'left',true,sans,0,305);
  txt('部位自选　·　'+['破军','长生','铁壁','流星'][it.bonus],1098,473,15,muted,'right');
  const lines=[];Armory.extra(it,lines);
  txt(lines.slice(-it.mods.length).map(row=>row[0]).join('    /    '),576,502,16,cream,'left',true);
  if(s.gear.bag.length>=80)txt('包满，暂存中',1098,502,15,'#ffbb91','right')
 }
 function panel(){
  const d=s,a=init(d),u=view(d,a),id=u.id,q=active(a,id),o=termsFor(a,id),z=o.z,k=o.k,tier=getTier(a),ready=q&&done(a,q);
  const colors=ink;
  frame('悬赏令',rank[tier]+'　·　已结 '+a.wins.reduce((x,y)=>x+y,0)+' 令　·　首结 '+a.wins.filter(Boolean).length+' / 72　·　同接 '+a.active.length+' / 3');
  for(let j=0;j<12;j++){
   const x=160+j*80,can=d.clear>=4*j;
   btn(x,135,76,37,BOOK[j].name,()=>{u.id=j*6+k},!can?'off':j===z?'gold':'normal',16);
   if(a.active.some(v=>Math.floor(v.id/6)===j))jewel(x+68,139,5,'#7cfcd0')
  }
  for(let j=0;j<6;j++){
   const i=6*z+j,b=active(a,i),y=184+j*58,can=tier>=j&&eligible(d,i);
   const hi=hot(160,y,322,53,()=>u.id=i);
   box(160,y,322,53,j===k?grad(160,y,y+53,'#60543f','#443226'):hi?'#254958':'#11283a',j===k?'#ffdb7f':hi?mint:'#3e5669',6);
   seal(187,y+26,tags[j],colors[j]);
   txt(types[j],215,y+26,18,j===k?gold:can?cream:muted,'left',true);
   const text=b?done(a,b)?'可领赏':(b.step+1)+' 段 · '+b.n+'/'+termsFor(a,i).steps[b.step][2]:!can?tier<j?'待升阶':'待开灯台':a.wins[i]?'已结 '+a.wins[i]+' 次':'未接';
   txt(text,467,y+26,15,b?mint:can?colors[j]:muted,'right',!!b)
  }
  portrait(o,q);progress(o,q);reward(o,u);
  const report=tier<6?'下一阶　结一次'+types[tier]+'，升为'+rank[tier+1]:'六阶已满　·　各地均可反复领赏';
  txt(report,162,551,16,gold,'left',true,sans,0,320);
  txt('令可同办，召唤物不计。撤令不换奖。',162,574,15,muted);
  if(!q){
   const why=tier<k?'先结一次'+types[tier]:!eligible(d,id)?'先抵达本地主线灯台':a.active.length===3?'手上三张令已满':'';
   btn(494,538,291,42,why||'接下'+types[k],()=>{
    if(menu!=='bounty18'||d!==s||a.active.length>=3||active(a,id)||getTier(a)<k||!eligible(d,id)||o.w!==a.wins[id])return;
    a.active.push({id,step:0,n:0});u.id=id;save();toast('已接'+BOOK[z].name+' · '+types[k],mint)
   },why?'off':'gold',17);
   btn(795,538,154,42,'寻珍簿',()=>openPanel('hunt'),'normal',16);
   btn(959,538,159,42,'百器谱',()=>openPanel('armory'),'jade',16)
  }else if(ready){
   const item=pay(d,o,u.slot).item;
   btn(494,538,270,42,item?'领取银两与装备':'领取赏银与锻石',()=>receive(d,a,q,u.slot),'gold',18);
   if(item)btn(774,538,172,42,'装备折 '+Gear.yieldOre(item)+' 石',()=>{
    if(a.active.includes(q)&&done(a,q))confirmAction('只领取银两和材料？装备会直接折成锻石。',()=>receive(d,a,q,u.slot,true))
   },'normal',16);
   btn(956,538,162,42,'整理行囊',()=>openPanel('bag'),'jade',16)
  }else{
   const r=o.steps[q.step][0];
   const destination=r===6?'前往夜战副本':r===4||r===5?'前往普通副本':r>=12&&!(s.climb?.marks?.[2*o.z+r-12]>=8)?'前往秘境起跳点':'前往目标地点';
   btn(494,538,263,42,destination,()=>pursue(d,a,q),'gold',17);
   btn(767,538,164,42,'继续赶路',back,'jade',16);
   btn(941,538,177,42,'撤销此令',()=>cancel(d,a,q),'normal',16)
  }
  for(let i=0;i<3;i++){
   const x=160+323*i,b=a.active[i],ok=b&&done(a,b);
   const entry=b&&termsFor(a,b.id);
   const desc=b?BOOK[entry.z].name+' · '+types[entry.k]+'　'+(ok?'可领赏':b.n+'/'+entry.steps[b.step][2]):'未接令';
   btn(x,594,312,38,desc,b?()=>u.id=b.id:null,ok?'gold':b?.id===id?'jade':b?'normal':'off',16)
  }
 }
 function hud(){
  const a=s?.bounty18;
  if(!a?.active.length)return;
  const runs=a.active,h=4+runs.length*21;
  box(20,357,290,h,'#061829d9','#897659',6);
  for(let i=0;i<runs.length;i++){
   const b=runs[i],y=370+21*i,o=termsFor(a,b.id),ok=done(a,b),step=o.steps[b.step];
   const hover=hot(20,y-11,290,21,()=>{view(s,a).id=b.id;openPanel('bounty18')});
   txt(i?'令 '+(i+1):'Alt+2',29,y,13,hover?mint:gold,'left',true);
   txt(BOOK[o.z].name+' · '+(ok?types[o.k]:step[1]),76,y,14,hover?gold:cream,'left',false,sans,0,167);
   txt(ok?'可领赏':b.n+'/'+step[2],299,y,14,ok?mint:gold,'right',true)
  }
 }
 window.Bounty18={panel,valid,hud,kill};
})();
