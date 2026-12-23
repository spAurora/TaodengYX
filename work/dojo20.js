'use strict';
const Dojo20=(()=>{
 const styles=['单体','群怪','首领'],D=15;
 let mode=1,free=false,low=false,owner;
 function sync(){if(owner!==s){owner=s;mode=1;free=low=false}}
 function init(d){d.dojo20=Array(12).fill(null)}
 const index=()=>mode+(free?3:0)+(low?6:0);
 function valid(d){
  return Array.isArray(d.dojo20)&&d.dojo20.length===12&&d.dojo20.every(q=>q===null||
   (Number.isSafeInteger(q.total)&&q.total>0&&q.total<1e12&&Number.isSafeInteger(q.peak)&&q.peak>0&&q.peak<=q.total&&
    Number.isSafeInteger(q.hits)&&q.hits>0&&q.hits<1e6&&Number.isSafeInteger(q.crit)&&q.crit>=0&&q.crit<=q.hits&&
    Number.isSafeInteger(q.super)&&q.super>=0&&q.super<=q.crit&&Number.isInteger(q.lv)&&q.lv>0&&q.lv<=60&&
    Array.isArray(q.parts)&&q.parts.length===31&&q.parts.every(v=>Number.isSafeInteger(v)&&v>=0)&&q.parts.reduce((a,b)=>a+b,0)===q.total))
 }
 function setup(){
  sync();p.x=439;p.fx=358;p.petCd=1e6;sc.cam=0;sc.lv=s.level;
  s.hp=st.hp;s.mp=st.mp;
  const k=index();sc.drill={k,free,low,mode,last:s.dojo20[k],elapsed:0,
   run:{hits:0,crit:0,super:0,total:0,peak:0,lv:s.level,parts:Array(31).fill(0)}};
  for(let j=0;j<(mode===1?5:1);j++){
   const m=addMob(529+83*j,G,j%3,false,mode===2);
   m.dummy=true;m.max=1e9;m.hp=low?2e8:1e9;m.name='纸偶 · '+nums[j]
  }
 }
 function note(m,v,crit,sup,dot,id){
  const a=sc.drill;m.hp=a.low?2e8:1e9;
  if(a.elapsed>=D)return;
  const r=a.run;r.total+=v;r.peak=Math.max(r.peak,v);r.hits++;r.crit+=+crit;r.super+=+sup;
  r.parts[!dot&&Number.isInteger(id)&&id>=0&&id<30?id:30]+=v
 }
 function tick(dt){
  const a=sc.drill;if(a.free)s.mp=st.mp;
  if(a.run.hits&&a.elapsed<D){
   a.elapsed=Math.min(D,a.elapsed+dt);
   if(a.elapsed>=D-1e-7){a.elapsed=D;s.dojo20[a.k]=a.run;save();sound('level');toast('演武结束　·　F8 查看分招战报或重试')}
  }
 }
 function draw(c){
  c.save();
  for(const x of [215,1038]){
   rect(x-4,G-274,8,274,'#3a2521');box(x-38,G-263,76,157,'#811f2eeb','#fed995',5);
   rule(x-26,G-245,52);rule(x-26,G-124,52);
   [...(x===215?'听雨台':'试锋处')].forEach((ch,j)=>brush(ch,x,G-221+36*j,30,cream));
   for(let j=-1;j<=1;j++)rect(x+j*24-2,G-106,4,28,'#e7a54b')
  }
  for(const m of sc.mobs){ellipse(m.x,G-2,41,10,'#ffc95147');ellipse(m.x,G-2,35,7,'#1a3946a6')}
  c.restore()
 }
 const rate=(r,e=D)=>Math.round(r.total/Math.max(.1,e));
 function hud(){
  const a=sc.drill,r=a.run;
  box(389,89,502,94,'#071c2cf5','#e5bf81',9);
  center(!r.hits?'命中后开始计时　·　'+styles[a.mode]+(a.free?'　无限内力':'　正常耗内'):a.elapsed===D?'演武结束　·　按 F8 复盘':'剩余 '+(D-a.elapsed).toFixed(1)+' 秒　·　'+r.hits+' 段　·　暴击 '+r.crit,640,111,17,gold,true);
  bar(414,130,452,10,1-a.elapsed/D,'#77f4d1','#228c80');
  center('总伤害 '+r.total+'　　秒伤 '+rate(r,a.elapsed)+'　　最高一击 '+r.peak,640,161,17,cream);
  btn(984,145,244,36,'F8 战报　·　重新演武',()=>openPanel('dojo20'),'jade',16)
 }
 function panel(){
  sync();frame('听雨演武场','首击计时 15 秒　·　纸偶不掉落，不计击杀与师门进度');
  const a=sc.room===16&&sc.drill.k===index()?sc.drill:null,r=a?.run||s.dojo20[index()],last=a?.last;
  for(let j=0;j<3;j++)btn(162+j*128,140,119,42,[ '单体纸偶','五怪一列','首领镜像'][j],()=>{mode=j},mode===j?'gold':'normal',17);
  btn(559,140,156,42,free?'无限内力':'正常耗内',()=>{free=!free},free?'jade':'normal',17);
  btn(725,140,168,42,low?'残血 · 20%':'满血 · 100%',()=>{low=!low},low?'red':'normal',17);
  btn(910,140,202,42,sc.room===16?'重新开始':'入场演武',()=>enter(sc.zone,16),'gold',19);
  box(162,202,433,337,'#0e2636','#456374',9);box(607,202,505,337,'#0e2636','#456374',9);
  txt(a?a.elapsed===D?'本轮战报':a.run.hits?'计时中':'等待首击':'最近一轮',185,233,22,gold,'left',true);txt(r?r.lv+' 级  /  '+(a?a.elapsed.toFixed(1):D)+' 秒':'无记录',570,233,16,muted,'right');
  rule(185,259,383);brush('分招伤害',635,234,25,gold,'left');txt('按伤害排序　·　前六项',1089,234,15,muted,'right');rule(635,259,450);
  const rows=['总伤害','每秒伤害','命中段数','暴击（含超暴）','超级暴击','最高一击'];
  const metrics=(q,e)=>[q.total,rate(q,e),q.hits,q.crit,q.super,q.peak];
  rows.forEach((label,i)=>{
   const y=290+i*36;txt(label,185,y,17,muted);
   const val=r?metrics(r,a?a.elapsed:D)[i]:0;
   txt(r?val:'—',460,y,19,i<2?gold:cream,'right',true);
   if(last&&a.elapsed===D){const delta=val-metrics(last,D)[i];txt((delta>0?'+':'')+delta,570,y,16,delta<0?'#ff977d':mint,'right')}
  });
  center(last&&a.elapsed===D?'右列为本轮相对上轮的变化':'同一设置再打满一轮可对比',378,505,15,mint);
  if(!r?.hits){
   center('第一击命中时开始计时',860,328,21,cream,true);
   center('按住 J 连击，试试 '+Spell.keys.join(' '),860,384,17,mint);
   center('E 切换快捷栏　·　F8 随时查看战报',860,430,16,muted);
   center('材料、转职与掉落请前往真实猎场',860,480,16,muted)
  }else{
   r.parts.map((v,i)=>[v,i]).filter(a=>a[0]).sort((a,b)=>b[0]-a[0]).slice(0,6).forEach(([v,i],j)=>{
    const y=288+41*j;
    txt(i===30?'持续伤害':i>=25?'师门招式 '+(i-24):Spell.list()[i].name,635,y,16,cream,'left',true,sans,0,132);
    bar(774,y-6,159,13,v/r.total,j?'#77f4d1':'#ffdc78',j?'#228c80':'#bd6528');
    txt(v,1013,y,16,cream,'right');txt((v/r.total*100).toFixed(1)+'%',1086,y,15,mint,'right')
   })
  }
  center('入场会离开当前场景。每种设置各存一份完整战报，重开时读取上一轮作比较。',640,559,15,muted);
  for(let j=0;j<5;j++)btn(163+193*j,585,179,42,['B 调整配装','C 修习武学','自由配招',sc.room===16?'回到镇上':'留在原地',sc.room===16?'继续练习':'返回'][j],()=>j<3?openPanel(['bag','arts','folio'][j]):j===3&&sc.room===16?village(sc.zone):back(),j===4?'jade':'normal',17)
 }
 function start(z,k){
  sync();mode=k%3;free=!!(Math.floor(k/3)%2);low=k>=6;enter(z,16)
 }
 return {init,valid,setup,note,tick,draw,hud,panel,start}
})();

