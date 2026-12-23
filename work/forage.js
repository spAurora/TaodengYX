// 拾珍簿 · 袋、追踪目标和各类保底计数仅随角色存档。
window.Forage=(()=>{
 'use strict';
 const names=['桃花绒','竹露','穗金砂','莲心珠','萤菌粉','龙鳞屑','风蚀铜','寒玉','赤炉渣','云蚕丝','青灯芯','月魄石','魁牙','将魂印','武诀残页','夜明髓'];
 const colors=['#ffafbd','#83efba','#ffd675','#feaae6','#b0ec84','#62f0ec','#fca37a','#bde7ff','#ff9272','#e4cdff','#69f3d5','#ff839a','#ffba71','#ff8374','#ffe28a','#93eeff'];
 const hues=['#bf5377','#227764','#cc751a','#ba5494','#589441','#267b9c','#ac5931','#437bbf','#a83322','#715cb1','#1f8594','#9e244d','#c07538','#bd3e35','#af6629','#3259ba'];
 const preferred=[0,0,2,0,0,2,0,0,1,1,0,2],den=[55,7,2],cap=[88,12,3],classes=['普通','精英','首领'];
 const views=new WeakMap(),arr=()=>Array(16).fill(0),num=n=>Number.isSafeInteger(n)&&n>=0,slot=z=>num(z)&&z<16;
 const init=d=>d.forage??={stock:arr(),found:arr(),miss:arr(),page:[0,0,0],target:-1,goal:0};
 const name=z=>slot(z)?names[z]:'', amount=(d,z)=>slot(z)?d?.forage?.stock?.[z]||0:0;
 function valid(d){
  if(!d||typeof d!=='object')return false;
  const q=d.forage;if(q===undefined)return true;
  if(!q||typeof q!=='object'||![q.stock,q.found,q.miss].every(a=>Array.isArray(a)&&a.length===16)||!Array.isArray(q.page)||q.page.length!==3)return false;
  for(let i=0;i<16;i++){
   if(!num(q.stock[i])||!num(q.found[i])||q.found[i]<q.stock[i]||!num(q.miss[i])||q.miss[i]>=(i<12?12:i===12?4:i===15?8:1))return false;
  }
  for(let i=0;i<3;i++)if(!num(q.page[i])||q.page[i]>=cap[i])return false;
  return q.target===-1?q.goal===0:slot(q.target)&&num(q.goal)&&q.goal>0
 }
 function spend(d,z,n=1){
  if(!slot(z)||!num(n)||amount(d,z)<n)return false;
  if(n)init(d).stock[z]-=n;
  return true
 }
 function track(d,z,n=1){
  if(z===-1){const q=init(d);q.target=-1;q.goal=0;return true}
  if(!slot(z)||!num(n)||!n)return false;
  const q=init(d);q.target=z;q.goal=n;views.set(d,{id:z,want:n});return true
 }
 function kill(d,m,scene){
  if(!m||m.summon)return;
  const z=m.zone??scene?.zone;
  if(!num(z)||z>=12)return;
  const q=init(d),cls=m.boss?2:m.elite?1:0,room=scene?.room;
  const hidden=room===12||room===13,night=room===14&&scene?.raid?.night;
  function award(id){
   if(q.found[id]<Number.MAX_SAFE_INTEGER)q.found[id]++;
   if(q.stock[id]<Number.MAX_SAFE_INTEGER)q.stock[id]++;
   if(id>=12){if(typeof Scroll18!=='undefined')Scroll18.rare?.(m,id)}
   else if(scene?.floats&&Number.isFinite(m.x)&&Number.isFinite(m.y)){
    scene.floats.push({x:m.x+28,y:m.y-(cls===2?194:cls===1?135:110),msg:names[id]+' +1',color:colors[id],size:16,t:0})
   }
   if(q.target===id&&q.stock[id]===q.goal&&typeof toast==='function')toast('拾珍达成　'+names[id]+' ×'+q.goal,'#93ffcc')
  }
  function roll(i,odds,limit){
   if(++q.miss[i]>=limit||odds===1||Math.random()<1/odds){q.miss[i]=0;award(i)}
  }
  roll(z,cls===2?1:cls===1?2:hidden||night?3:m.idx===preferred[z]?4:6,12);
  if(cls===2)award(13);else if(cls===1)roll(12,2,4);
  if(++q.page[cls]>=cap[cls]||Math.random()<1/den[cls]){q.page[cls]=0;award(14)}
  if(cls===2&&night)roll(15,1,8);
  else if(cls===1&&(hidden||night))roll(15,night?3:6,8)
 }
 // 绘图以 44×44 为基准。轮廓、暗部、纹理、亮面分别绘制，复用已解析路径。
 const art=[
  ['M0 13Q-19 14-16-2Q-7-2-11-14Q-2-19 3-7Q11-16 16-10Q21 4 6 11Z','M-16-2Q-2 8 0 13Q-9 17-16-2M0 13Q6 1 16-10Q21 4 0 13','M0 13L-5-6M0 13L10-4M-10 11Q-14 14-7 17','M-8-12Q-3-14-1-8L-4-8Z'],
  ['M0-18Q24 6 7 15Q-11 22-14 5Q-14-2 0-18Z','M4-9Q18 12-10 13Q-1 21 10 13Q19 7 4-9','M-10 8Q-1 0 9 3Q5 14-10 8ZM-10 8L4 6','M-8-5Q-2-9-7 2Q-13 5-8-5'],
  ['M-18 8L-11-3L-7-1L0-15L7-7L9 0L15 1L18 11L-1 16Z','M-1 16L0-15L7-7L5 8L15 1L18 11Z','M-18 8L-4 5L-1 16M0-15L-4 5L7-7M5 8L9 0','M-15-7L-11-11L-8-7L-12-4ZM10-13L13-16L16-12L13-9Z'],
  ['M-1 15Q-20 12-18-3L-9 1Q-13-15 0-17Q11-16 10 0L18-4Q18 13-1 15Z','M0 15Q-17 11-18-3Q-3 1 0 15M0 15Q4 0 18-4Q18 11 0 15','M0 15Q-12 5 0-5Q13 7 0 15','M-6-11Q-2-16 3-13L-4-7Z'],
  ['M-15-3Q-15-15-3-16Q13-17 16-4Q17 3 5 2L11 13Q-2 19-10 12L-4 2Q-17 3-15-3Z','M-15-1Q-1-5 16-2Q11 4 4 3L8 10Q-1 12-4 2Q-14 3-15-1','M-12 7L-16 11M13-11L17-14M-2 7L-3 12','M-10-8L-7-12L-4-10L-6-6ZM1-9L3-13L8-10L6-6Z'],
  ['M-14-11Q0-19 15-10Q15 8 0 17Q-15 8-14-11Z','M-14-11Q0 12 15-10Q15 8 0 17Q-15 8-14-11','M-13-5Q0 13 14-5M-13 1Q0 18 13 1M0 6V16','M-9-9Q0-15 9-9Q-1-11-6-5Z'],
  ['M-17-6L-7-16L8-14L16-6L17 7L5 16L-10 13L-17 5Z','M-17 2L-5 9L12 5L16-6L17 7L5 16L-10 13ZM-5-5H4V4H-5Z','M-9-6L-2-11L8-8M-9 2L-6 7L4 9L10 4','M-15-6L-7-14L-4-12L-10-7Z'],
  ['M-2-18L9-10L9 0L17-6L15 8L5 16L-10 14L-17 1L-11-6L-8 0Z','M-2-18L9-10L5 16L-1 7ZM-17 1L-8 0L-6 13ZM5 16L17-6L15 8Z','M-8 0L-1 7L9 0M-6 13L-1 7','M-1-14L-1-3L-6 1Z'],
  ['M-17-3L-10-11L-1-16L8-12L14-5L17 8L6 16L-12 12Z','M-17-3L-5-2L5 10L17 8L6 16L-12 12ZM4-9L14-5L12 5L2 2Z','M-11-10L-5-2L3 1L5 10L-3 14M3 1L6-9M5 10L15 4','M-13 0L-8 2L-6 8Z'],
  ['M-15-2Q-16-8-10-9Q-6-20 4-15L11-9Q20-6 12 4Q9 19-5 14Q-18 11-15-2Z','M-15-2Q6 5 11-9Q22-3 12 4Q10 18-5 14Q-17 11-15-2','M-15-2Q9 11 13-8M-13 5Q6 14 12 4Q13 17 19 11M-9-10Q-6-4 5-4','M-7-9Q-6-14 0-13Q3-11-7-9'],
  ['M-12 8Q-18 0-7-11Q-9-3-5-4Q2-10 0-18Q16-10 9-3L15-7Q19 9 8 11L5 16H-7Z','M-10 11Q-11 4-2 1L3-8Q13 6 6 13L4 16H-7Z','M-9 8L6 12M-7 12L6 15M-3 8L2-1','M-2 6Q-5 1 2-4L4 4Z'],
  ['M10-15Q-4-6 8 3L17 3Q7 22-10 12Q-23-3-7-14Q-1-18 10-15Z','M-14-8Q-15 10 8 3L17 3Q7 22-10 12Q-20 4-14-8','M-11-2L-7 2L-10 6M-7 2L-3 1L-1 7','M10-12L12-8L17-6L12-5L10-1L9-5L5-6L9-8Z'],
  ['M-16-6Q-4-4-6-16L3-12Q6-6 0 1L6-3L6-10L17-4Q13 12-5 17Q3 9 1 3Q-6 11-17 10Q-8 5-16-6Z','M-17 10Q-1 2-6-16L3-12Q6 7-17 10M-5 17Q11 9 12-5L17-4Q13 12-5 17','M-12-2L-6 0L0-6M4 2L12 5','M-5-10L0-9L-4-6ZM8-7L14-4L8-3Z'],
  ['M-16-3L-6-8L-7-14L0-17L7-13L5-8L16-3L16 10L0 17L-16 10Z','M-16-3L0 3L16-3L16 10L0 17L-16 10ZM0-17L7-13L5-8L-1-6Z','M-16 6L0 13L16 6M0 3V13M-6-8L0-4L5-8M-7-14L0-11L7-13','M-13-3L-7-6L0-2L-5 0Z'],
  ['M-16-10L10-16L16 9L8 13L6 10L3 14L-4 13L-9 17Z','M-16-10L10-16L11-12L-15-6ZM-13-1L-9 10L-5 8L-6 15L-9 17Z','M-9-4L6-8M-7 0L-1-2M-5 4L-1 3M1-2L8-3L8 4L3 5Z','M-12-10L8-14L5-12L-11-8Z'],
  ['M-11-9L2-19L12-11L15 5L3 18L-12 11L-16 0Z','M-11-9L-3-5L2-19L12-11L9 4L3 18L-12 11L-16 0L-8 5Z','M-11-9L3-6L12-11M-12 11L1 7L3 18M1 7L15 5','M0-11L3-3L11 0L4 2L1 12L-2 3L-11 1L-3-2Z']
 ];
 const paths=[];
 function icon(ctx,x,y,size,z){
  if(!slot(z)||!(size>0))return;
  const [body,shade,ink,glint]=paths[z]??=art[z].map(a=>new Path2D(a));
  ctx.save();ctx.translate(x,y);ctx.scale(size/44,size/44);ctx.lineJoin='round';ctx.lineCap='round';
  ctx.strokeStyle='#091424';ctx.lineWidth=4;ctx.stroke(body);ctx.fillStyle=colors[z];ctx.fill(body);
  ctx.fillStyle=hues[z];ctx.fill(shade);ctx.strokeStyle=z===14?'#90401e':'#fff4ba';ctx.lineWidth=1.65;ctx.stroke(ink);
  ctx.fillStyle='#fffdeb';ctx.fill(glint);ctx.strokeStyle='#fff2bd';ctx.lineWidth=.9;ctx.stroke(body);ctx.restore()
 }
 const nice=n=>n<10000?String(n):n<1e8?(n/1e4).toFixed(1)+'万':(n/1e8).toFixed(1)+'亿';
 const region=i=>i<12?BOOK[i].name:['各地精英','各地首领','各类妖物','隐境与夜战'][i-12];
 const draft=(i,q)=>({id:i,want:i===q.target?q.goal:i===14?6:i===15?2:i<12?4:1});
 function guide(id,z){
  const b=BOOK[z],a=b.maps;
  if(id<12)return [b.name+' · '+a.slice(0,3).join(' / ')+' 均有出没','隐境、夜战普通怪 1/3　精英 1/2　首领必出','铸魂一、二、四阶各耗 1、2、4 份，重铸耗 1 份。'];
  if(id===12)return ['到'+b.name+'的'+a[2]+'寻找精英，或沿高台进入隐境。','各地精英均有 1/2 机会，悬赏精英同样有效。','铸魂三阶耗 1 份，五阶耗 2 份。'];
  if(id===13)return ['前往'+b.name+' · '+a[3]+'，挑战'+b.boss+'。','百鬼楼、十二折及各地主线首领均必出 1 枚。','铸魂六阶耗 1 枚，秘卷各重耗 2、2、3、4 枚。'];
  if(id===14)return ['优先挑战'+a[3]+'的'+b.boss+'，也可在百鬼楼连战。','各类保底独立累计，掉落后仅重计对应一类。','初学秘卷耗 6 页，三次精修各耗 3、5、7 页。'];
  return ['登高前往'+Climb.title(z,12)+'或'+Climb.title(z,13)+'，寻找高台精英。','隐境精英 1/6　夜战精英 1/3　夜战首领必出','秘卷三、四重精修各耗 1、2 份。夜战在十二折开启。']
 }
 function panel(){
  const q=init(s);
  if(!views.has(s))views.set(s,draft(q.target===-1?sc.zone:q.target,q));
  const v=views.get(s),id=v.id,z=id<12?id:sc.zone,b=BOOK[z],on=q.target===id;
  frame('拾珍簿','已得 '+q.found.filter(Boolean).length+' / 16 种　　击杀后自动入袋　·　召唤物除外');
  txt('十二境物产与奇珍',160,147,18,cream,'left',true);
  txt(q.target<0?'选择材料查看来源':'追踪中　'+name(q.target)+'  '+nice(q.stock[q.target])+' / '+nice(q.goal),629,147,15,mint,'right');
  for(let i=0;i<16;i++){
   const x=157+i%2*242,y=165+(i>>1)*58,sel=i===id;
   const hover=hot(x,y,235,53,()=>views.set(s,draft(i,q)));
   box(x,y,235,53,sel?'#355663':hover?'#294b59':i>=12?'#312d43':'#12283c',sel?gold:i>=12?'#806174':'#375062',6);
   if(sel||i===q.target)rect(x+2,y+7,3,39,sel?gold:mint);
   icon(c,x+30,y+26,43,i);txt(name(i),x+57,y+17,17,sel?gold:i>=12?colors[i]:cream,'left',true);
   txt(region(i),x+57,y+38,14,muted);
   if(i===q.target)txt('追踪',x+215,y+38,13,mint,'right');
   txt(nice(q.stock[i]),x+216,y+(q.target===i?17:27),18,q.stock[i]?cream:'#768f9f','right',true,sans,0,73)
  }
  box(652,136,471,489,grad(0,136,625,'#192f44','#0f1c2d'),'#846f55',8);
  icon(c,691,172,58,id);brush(name(id),730,172,29,colors[id],'left');
  txt('现有 '+nice(q.stock[id])+'　共得 '+nice(q.found[id]),1101,172,16,cream,'right',false,sans,0,225);
  c.save();c.beginPath();c.roundRect(669,208,436,117,6);c.clip();
  panorama(z,669,208,436,117,.48,true);
  rect(669,208,436,117,grad(0,208,325,'#001a2240','#020d1be8'));
  for(let i=0;i<3;i++){
   const x=742+i*145,k=id===14?i:id===12?1:id===13?2:id===15?(i===2?2:1):0;
   const mob={idx:i,zone:z,kind:k===2?z:mobTypes[z][i],elite:k===1,boss:k===2,dir:i===2?-1:1,attack:0};
   if(id===13&&i!==1)continue;
   shadow(x,292,k===2?43:29);
   if(id===15&&i===2&&window.Overlord)Overlord.draw(c,x,292,{...mob,raidHard:true},t,.46);
   else drawMob(c,x,292,mob,t,k===2?.48:k===1?1.02:.91);
   const label=id<12?b.mobs[i]+' '+(preferred[z]===i?'1/4':'1/6'):id===12?'精英·'+b.mobs[i]:id===13?b.boss+'　必出':id===14?classes[i]+' 1/'+den[i]:['隐境精英','夜战精英','夜战首领'][i];
   center(label,x,309,15,id<12&&i!==preferred[z]?cream:gold,true,3)
  }
  c.restore();
  const info=guide(id,z);
  txt(info[0],672,347,16,cream,'left',false,sans,0,429);txt(info[1],672,373,16,muted,'left',false,sans,0,429);
  rule(675,393,425,'#60737a');
  if(id===14){
   for(let i=0;i<3;i++){
    let x=676+144*i,n=cap[i]-q.page[i];
    txt(classes[i]+'保底',x,415,15,cream);txt(n+'只内',x+130,415,14,n===1?gold:mint,'right');
    bar(x,431,130,9,q.page[i]/cap[i],gold,'#c77f35')
   }
  }else{
   const max=id<12?12:id===12?4:id===13?1:8;
   txt(id<12?'本地妖物保底':id===12?'精英保底':id===13?'首领必掉':'隐境与夜战精英共享保底',675,415,16,cream);
   txt('再击败 '+(max-q.miss[id])+' 只以内',1098,415,15,mint,'right');
   bar(675,431,425,10,id===13?1:q.miss[id]/max,colors[id],hues[id])
  }
  txt('用途　'+(id===13?'铸魂  Alt+3　秘卷  Alt+5':id<14?'铸魂  Alt+3':'秘卷  Alt+5'),675,466,15,gold,'left',true);
  txt(info[2],675,491,16,cream,'left',false,sans,0,428);
  rule(675,511,425,'#60737a');
  const met=q.stock[id]>=v.want,same=on&&v.want===q.goal;
  txt('目标库存',675,540,16,cream);btn(766,522,37,36,'−',()=>v.want--,v.want>1?'normal':'off',21);
  txt(nice(v.want),850,540,20,gold,'center',true,sans,0,80);
  btn(897,522,37,36,'+',()=>v.want++,v.want<9999?'normal':'off',21);
  btn(942,522,52,36,'+5',()=>v.want=Math.min(9999,v.want+5),v.want<9999?'normal':'off',17);
  txt(met?'已备齐':'还缺 '+nice(v.want-q.stock[id]),1100,540,16,met?mint:gold,'right',true,sans,0,102);
  bar(674,568,425,9,q.stock[id]/v.want,mint,'#339b9b');
  btn(673,585,426,32,same?'停止追踪':on?'更新目标':'追踪'+name(id)+'　× '+nice(v.want),()=>{
   track(s,same?-1:id,v.want);save()
  },same?'jade':'gold',17)
 }
 function hud(){
  const q=s.forage;if(!q||q.target<0||menu)return;
  const id=q.target,got=q.stock[id],ok=got>=q.goal;
  const hover=hot(22,435,288,64,()=>openPanel('forage'));
  box(22,435,288,64,'#081c2dee',hover?gold:ok?mint:'#617487',7);
  icon(c,49,464,42,id);
  txt(name(id),76,453,16,colors[id],'left',true);
  txt(nice(got)+' / '+nice(q.goal),295,453,15,ok?mint:cream,'right',true,sans,0,126);
  const route=id<12?BOOK[id].name+' · '+BOOK[id].mobs[preferred[id]]:id===12?BOOK[sc.zone].maps[2]+' · 精英':id===13?BOOK[sc.zone].maps[3]+' · 首领':id===14?'保底余 '+q.page.map((n,i)=>cap[i]-n).join(' / '):'隐境精英 · 十二折夜战';
  txt(ok?'已备齐':route,76,476,14,ok?mint:muted,'left',false,sans,0,170);
  txt('Alt+1',295,476,14,gold,'right');bar(34,487,264,7,got/q.goal,mint,'#328481')
 }
 return {init,valid,name,amount,spend,track,kill,icon,panel,hud}
})();
