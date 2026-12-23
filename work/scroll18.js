'use strict';
const Scroll18=(()=>{
 const price=[[6,2,0],[3,2,0],[5,3,1],[7,4,2]],types=[14,13,15];
 const tabs=['forage','bounty18','forge18','storage18','scroll','wish18'];
 const captions=['掉落图鉴','悬赏令','铸魂','仓库','师门秘卷','祈签寻宝'];
 const notes={ignite:'灼烧中的敌人多受 30% 伤害',execute:'目标血量低于 35% 时增伤 35%',echo:'已有 8 连击时增伤 22%',pierce:'命中破甲目标增伤 25%',mend:'首次命中回复 8 点内力',snare:'目标冰冻、减速或眩晕时增伤 25%',focus:'对精英和首领增伤 18%',shield:'首次命中后 3 秒内减伤 18%'};
 const tip=a=>notes[a?.rune]||'';
 const sect=d=>d.tier?2*d.job+d.tier-1:-1;
 const branch=d=>d.tier&&d.lineage?.path?sect(d)*2+d.lineage.path-1:-1;
 const rank=(d,b=branch(d))=>d.scroll18?.r?.[b]||0;
 const num=(x,n)=>Number.isInteger(x)&&x>=0&&x<=n;
 function valid(d){
  const q=d.scroll18;
  return q===undefined||!!q&&Array.isArray(q.r)&&q.r.length===16&&q.r.every((v,i)=>num(v,4)&&(!v||Math.floor(i/4)===d.job&&d.level>=38))
 }
 function allowed(d,id){
  if(!num(id,29))return false;
  if(id<=24)return true;
  if(!d.tier||d.level<[12,18,28,32,38][id-25])return false;
  return id<=26||branch(d)>=0&&(id!==29||rank(d)>0)
 }
 function need(id){
  if(id>=25&&!s.tier)return '12 级后按 C 拜师';
  if(id>=27&&branch(s)<0)return '28 级后按 C 二转';
  const a=Spell.list()[id];
  if(!a)return '尚未学会';
  if(s.level<a.unlock)return a.unlock+' 级解锁';
  return id===29&&!rank(s)?'在秘卷中研习':''
 }
 function attach(e){
  e.branch=branch(s);e.sect=sect(s);
  if(enabled)Chime18.cast(e)
 }
 function rune(e,m){
  switch(e.rune){
   case 'ignite':return m.burn>0?1.3:1;
   case 'execute':return m.hp<m.max*.35?1.35:1;
   case 'echo':return p.chain>=8?1.22:1;
   case 'pierce':return m.fracture>0?1.25:1;
   case 'snare':return m.chill>0||m.slow>0||m.stun>0?1.25:1;
   case 'focus':return m.boss||m.elite?1.18:1
  }
  return 1
 }
 function benefit(e){
  if(e.blessed)return;e.blessed=true;
  if(e.rune==='mend'){s.mp=Math.min(st.mp,s.mp+8);float(p.x,p.y-116,'回气 +8','#91deff',17)}
  if(e.rune==='shield'){p.guard18=s.play+3;float(p.x,p.y-116,'护身','#ffea9e',18)}
 }
 function rare(m,z){
  sc.motes??=[];if(sc.motes.length>=18)sc.motes.shift();
  sc.motes.push({x:m.x,y:m.y,t:0,z});if(enabled)Chime18.drop(z)
 }
 function tick(dt){
  if(sc.motes?.length){
   for(let a of sc.motes)a.t+=dt/1.1;
   sc.motes=sc.motes.filter(a=>a.t<1)
  }
  Wish18.pickup()
 }
 function draw(){
  if(sc.motes)for(const a of sc.motes)Crest18.drop(c,{...a,tx:p.x,ty:p.y});
  Wish18.draw()
 }
 function bonus(d,st){
  for(const add of [Storage18.bonus(d),Forge18.bonus(d)]){
   for(const k of ['atk','def','hp','speed','leech','crit'])st[k]+=add[k]||0
  }
  st.crit=Math.min(.96,st.crit)
 }
 let peek=-1;
 function current(){peek=branch(s)>=0?branch(s)%4:s.tier?(s.tier-1)*2:0}
 function open(id){openPanel(id);if(id==='scroll')current()}
 function study(b,r){
  if(b!==branch(s)||s.level<38||r!==rank(s,b)||r>=4)return;
  const ok=()=>price[r].every((n,i)=>Forage.amount(s,types[i])>=n);
  if(!ok()){toast('材料不足，点材料即可追踪');return}
  const who=s;
  confirmAction('消耗所列材料，将「'+Spell.list()[29].name+'」修至第 '+(r+1)+' 重？',()=>{
   if(s!==who||branch(s)!==b||rank(s,b)!==r||!ok())return closeMenu();
   price[r].forEach((n,i)=>{if(n)Forage.spend(s,types[i],n)});
   (s.scroll18??={r:Array(16).fill(0)}).r[b]++;
   if(enabled)Chime18.win('scroll');
   openPanel('scroll');toast(r?'秘卷精修完成':'已学会终式 · 点自由配招装上新招',gold)
  })
 }
 function panel(){
  if(peek<0)current();
  const b=s.job*4+peek,r=rank(s,b),own=b===branch(s);
  frame('师门秘卷','流派进度永久保留　·　选派后可修习该派终式');
  for(let j=0;j<4;j++){
   const a=School.list({job:s.job,tier:1+(j>>1),lineage:{path:1+j%2}});
   const x=166+j*239;
   btn(x,140,230,46,(branch(s)===4*s.job+j?'◆ ':'')+a[2].school,()=>peek=j,j===peek?'gold':(branch(s)===4*s.job+j?'jade':'normal'),18)
  }
  const all=School.list({job:s.job,tier:1+(peek>>1),lineage:{path:1+peek%2}}),last=all[4];
  box(166,205,541,414,'#0c2635','#567982');
  txt(all[0].school+'  ›  '+last.school,188,232,20,gold,'left',true);
  txt('等级　 /　附加效果',682,232,14,muted,'right');
  for(let i=0;i<5;i++){
   const a=all[i],y=275+i*54;
   box(182,y-23,507,47,i===4?'#473338':'#193847',i===4?'#bb9466':'#345560',6);
   jewel(201,y,6,a.color);txt(a.name,215,y,18,a.color,'left',true);
   txt(a.unlock+' 级',328,y,15,cream);txt(tip(a),397,y,15,cream,'left',false,sans,0,282)
  }
  txt('推荐连招',188,548,16,gold,'left',true);txt(last.chain,188,583,16,mint,'left',false,sans,0,495);
  box(722,205,390,414,'#172935','#897659');
  brush(last.name,748,243,29,last.color,'left');txt(r?'第 '+r+' 重':'未习得',1087,242,17,gold,'right',true);
  txt(last.desc,747,286,17,cream);
  txt('二至四重　每重威力 +8%　内力消耗 −2',747,322,16,mint);
  rule(745,349,340);
  const due=price[r];
  txt(due?'第 '+(r+1)+' 重材料　·　点击追踪':'已精修至第四重',747,377,17,gold);
  if(due)due.forEach((n,i)=>{
   const z=types[i],got=Forage.amount(s,z),y=415+36*i;
   if(n===0)return;
   const over=hot(741,y-16,352,32,()=>{Forage.track(s,z,n);openPanel('forage')});
   if(over)box(741,y-16,352,32,'#27505b',mint);
   Forage.icon(c,762,y,25,z);txt(Forage.name(z),787,y,16,cream);
   txt(got+' / '+n,1082,y,17,got>=n?mint:'#ffac91','right',true)
  });
  const action=!own?'去师门考校':s.level<38?'38 级可研习':!due?'已满重':r?'继续精修':'研习终式';
  const ok=own&&s.level>=38&&!!due;
  btn(742,523,168,49,action,!own?()=>openPanel('lineage'):ok?()=>study(b,r):null,!own||ok?'gold':'off',17);
  btn(921,523,172,49,'自由配招',()=>Folio.school(own?29:25),'jade',17);
  center(!own?'这是流派预览，拜入该派后可学习。':'首领掉将魂印，残页可从普通妖怪身上获得。',917,596,14,muted)
 }
 function nav(){
  if(![...tabs,'lineage','armory','haul','bag','shop','arts','pause','hunt','raid','journal','map'].includes(menu))return;
  for(let i=0;i<tabs.length;i++)btn(141+i*167,665,160,38,(i<5?'Alt+'+(i+1)+'  ':'Home  ')+captions[i],()=>open(tabs[i]),tabs[i]===menu?'gold':'jade',16)
 }
 function hud(){
  if(p.guard18>s.play)banner('护身　'+Math.ceil(p.guard18-s.play)+' 秒',276,257,gold,15);
  Bounty18.hud?.();Forage.hud?.();Wish18.hud()
 }
 return {valid,sect,branch,rank,tip,allowed,need,attach,rune,benefit,rare,draw,tick,panel,open,nav,hud,bonus,tabs,current}
})();
