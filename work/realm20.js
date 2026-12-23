'use strict';
window.Realm20=(()=>{
 const names=['月下旧戏园','空山回声谷','禾垛藏灯夜','十里沉莲','井底照魂','鲸骨神龛','断旗残关','霜镜渡口','红炉心火','倒悬云门','百面幽市','檀香尽处'];
 const stories=[
  '台下坐满纸人。锣鼓起时，只有你的影子在鼓掌。',
  '风吹过竹林，第三声回音总比你先开口。',
  '稻草人的袖口里，藏着去年秋祭没送出的灯。',
  '船上没有桨。河心的花，一盏一盏往深处开。',
  '矿灯照见井底。再往下三丈，还有一轮月亮。',
  '海退了，巨兽的肋骨间传来一阵诵经声。',
  '旧旗上的血点落到沙里，又长出披甲的人。',
  '雪人排在桥边，等着谁从冰下收回他们的脸。',
  '冶炉的风箱不曾停过，一声叹息就吐出一把刀。',
  '城门倒垂云间，守门人却站在你脚下的影子里。',
  '每张面具后都是同一双眼。别让它们看见真名。',
  '最后一炉香灭了。守寺的石兽依旧望着山下。'
 ];
 const hues=['#ffacbf','#7ee8b9','#ffdb83','#ffa1db','#ab98ff','#64e5ff','#ffc187','#bce8ff','#ff9160','#a4d1ff','#8affd3','#fbb490'];
 const modes=['踏灯','问魂','照魇'],pos=['西','中','东'],parts=['兵器','衣袍','轻靴','玉佩'];
 const warning=['潮线 · 跳离地面','追雷 · 移出红柱','断空 · 落地躲避','锁足 · 切换高度'];
 const paths=[[0,1,2],[0,2,1],[1,2,0],[2,0,1],[1,0,2],[2,1,0]];
 const heights=[[2,3,1],[1,2,3],[3,1,2],[2,1,3],[1,3,2],[3,2,1]];
 const par=[75,95,125],cost=[4,8];
 const arr=()=>Array(36).fill(0);
 const init=d=>d.realm20??={wins:arr(),best:arr(),clean:arr(),spent:0,mode:0};
 const num=(n,hi=1e9)=>Number.isSafeInteger(n)&&n>=0&&n<=hi;
 const open=(d,z)=>z*4<=d.clear;
 const money=q=>q.wins.reduce((a,n,i)=>a+n*(1+i%3)+(n?3:0),-q.spent);
 const lv=(z,d)=>d===0?4*z+4:Math.min(60,Math.max(4*z+4,s.level)+(d===2?4:0));
 const time=v=>v?Math.floor(v/600)+':'+String(Math.floor(v/10)%60).padStart(2,'0')+'.'+v%10:'—';
 function valid(d){
  const a=d.realm20;if(!a||!num(a.mode,2)||!num(a.spent,1e12)||a.spent%4)return false;
  if(![a.wins,a.best,a.clean].every(l=>Array.isArray(l)&&l.length===36))return false;
  for(let i=0;i<36;i++){
   const n=a.wins[i],t=a.best[i];
   if(!num(n)||!num(t,1e12)||!!t!==!!n||!num(a.clean[i],n)||n&&!open(d,Math.floor(i/3)))return false
  }
  return money(a)>=0
 }
 const views=new WeakMap();
 function focus(){
  if(!views.has(s))views.set(s,{z:Math.min(sc.zone,Math.floor(s.clear/4),11),d:init(s).mode,tab:0,item:0});
  return views.get(s)
 }
 function setup(){
  const z=sc.zone,d=init(s).mode,route=paths[(z+d*2)%6],h=heights[(z+3*d)%6];
  sc.width=2816;sc.lv=lv(z,d);sc.cam=0;sc.gate=sc.width-100;
  sc.platforms=[];p.x=177;p.fx=112;p.y=p.fy=G;
  const a=sc.realm20={d,z,route,n:0,boss:null,clock:0,next:4,cycle:0,trap:null,hits:0,towers:[],angered:false,flash:null,done:false};
  function floor(x,k,w){const y=G-k*122;sc.platforms.push({x:x-w/2,w,y});return y}
  h.forEach((k,i)=>{
   const x=532+876*i+(z%2?1:-1)*(i===1?52:0);
   const y=floor(x,k,352),tower={x,y,i,alive:0,open:false};
   a.towers.push(tower);
   const set=(off,step,len)=>floor(x+off,step,len);
   for(let f=1;f<k;f++){
    const dx=f===2?164:273;
    set(-dx,f,196);set(dx,f,196)
   }
   if(k===1){set(-242,2,185);set(242,2,185)}
   if(k===2)set(224*(z%2?-1:1),3,195);
   function guard(x,y,kind,strong,w){
    const m=addMob(x,y,kind,strong,false,w);
    m.hp=m.max=Math.ceil(m.max*[.70,1.02,1.24][d]);m.seal20=i;
    m.name=pos[i]+'印·'+BOOK[z].mobs[kind];tower.alive++
   }
   guard(x,y,(z+i)%3,true,326);
   guard(x+(i%2?-55:55),G,(z+i+1)%3,false,420);
   if(d>0)guard(x-226,G,(z+i+2)%3,false,320);
   if(d>1)guard(x+165,G,(z+i+1)%3,true,342)
  });
  toast('击退守印妖，在亮起的灯台上按 F',gold)
 }
 function title(){return names[sc.zone]}
 function goal(){
  const a=sc.realm20;if(!a||sc.done)return '异界已平　·　F 查看战果';
  if(a.boss)return '击退镜身　·　躲避朱色印痕';
  const b=a.towers[a.route[a.n]];
  return pos[b.i]+'台　'+(b.alive?'守印妖还剩 '+b.alive+' 只':'登台按 F 揭印')+'　'+a.n+' / 3'
 }
 function near(){
  const a=sc.realm20;if(!a||sc.done||a.boss)return null;
  const b=a.towers.find(v=>!v.open&&Math.abs(v.x-p.x)<101&&Math.abs(v.y-p.y)<17);
  if(!b)return null;
  const msg=b.i!==a.route[a.n]?'先去'+pos[a.route[a.n]]+'台':b.alive?'先退尽'+pos[b.i]+'台守印妖':'揭开'+pos[b.i]+'印';
  return {label:msg,fn:()=>unseal(a,b,msg)}
 }
 function unseal(a,b,msg){
   if(sc.realm20!==a||b.open||sc.done)return;
   if(b.i!==a.route[a.n]||b.alive)return toast(msg);
   a.n++;b.open=true;burst(b.x,b.y-67,hues[a.z],25,185);sound('lamp');
   s.mp=Math.min(st.mp,s.mp+st.mp*.20);
   if(a.n<3)return toast('下一站　'+pos[a.route[a.n]]+'台',mint);
   a.trap=null;a.next=a.clock+3;sc.marks=[];sc.shots=[];
   const m=a.boss=addMob(clamp(p.x+(p.x>1408?-422:422),155,2661),G,0,false,true);
   m.name='镜身 · '+BOOK[a.z].boss;
   m.hp=m.max=Math.ceil(m.max*[1.04,1.70,2.35][a.d]);
   m.cd=1.7;sc.quote=2;
   s.hp=Math.min(st.hp,s.hp+st.hp*.30);
   sound('boss');toast('地面出现镜身　·　按 S + 空格下落',gold)
  }
 function kill(m){
  const a=sc.realm20;if(!a||sc.done||m.summon||m.counted20)return;
  m.counted20=true;
  if(m!==a.boss){
   if(m.seal20!=null){
    const b=a.towers[m.seal20];
    if(--b.alive===0)float(b.x,b.y-110,pos[b.i]+'台已净',mint,19)
   }
   return
  }
  const {z,d}=a,q=init(s),i=z*3+d,n=++q.wins[i];
  const t=Math.max(1,Math.round(a.clock*10)),record=!q.best[i]||q.best[i]>t;
  if(record)q.best[i]=t;if(!a.hits)q.clean[i]++;
  const ore=(d+1)*2+(!a.hits?2:0),goldPay=60*(d+1)+(t<=par[d]*10?140:0);
  s.ore+=ore;s.gold+=goldPay;a.trap=null;a.flash=null;
  const v=focus();v.z=z;v.d=d;v.tab=1;
  sound('win');
  Victory.offer(names[z]+' · '+modes[d],[
   (record?'新纪录！':'通关 ')+time(t)+'　最快 '+time(q.best[i])+'　'+(a.hits?'机关命中 '+a.hits+' 次':'躲过所有机关，额外得 2 锻石'),
   (n===1?'首通':'重游')+'　镜钱 +'+(d+1+(n===1?3:0))+'　锻石 +'+ore+'　铜钱 +'+goldPay,
   '按 F6 打开异界试炼，用镜钱兑换自选部位的装备。'
  ],'回镇兑宝',()=>{village(z);openPanel('realm20')})
 }
 function tick(dt){
  const a=sc.realm20;if(!a||sc.done||menu||s.hp<=0)return;
  a.clock+=dt;
  if(a.flash&&a.clock>=a.flash.end)a.flash=null;
  if(a.boss&&!a.angered&&a.boss.hp<a.boss.max*.5){
   a.angered=true;
   if(a.d){for(const dir of [-1,1]){const m=addMob(clamp(a.boss.x+dir*211,45,2761),G,(a.z+1)%3,false,false,0,true);m.name='镜中残影';m.aggro=true}}
   a.next=Math.min(a.next,a.clock+1.6)
  }
  if(a.trap){
   const u=a.trap;
   if(a.clock>=u.end){
    a.trap=null;a.flash={...u,end:a.clock+.32};
    if(exposed(u,p.x,p.y)&&p.ifr<=0&&p.dashTm<=0){
     a.hits++;injure((18+sc.lv*2.6)*[.95,1.32,1.72][a.d],p.dir)
    }
    a.next=a.clock+[4.2,3.25,2.7][a.d]-(a.angered?.6:0)
   }
  }else if(a.clock>=a.next){
   const kind=(a.z+(a.cycle++%2)*(a.z%3+1)+(a.angered?1:0))%4;
   const span=[1.65,1.35,1.14][a.d]-(a.angered?.13:0);
   a.trap={kind,x:p.x,y:p.y,r:a.d===2?116:88,end:a.clock+span,span};
   sound('warn',kind)
  }
 }
 function exposed(u,x,y){
  return [y>G-76,Math.abs(x-u.x)<u.r,y<G-65,Math.abs(y-u.y)<66][u.kind]
 }

 function warningArea(u,a,flash){
  const t=flash?(u.end-a.clock)/.32:1-(u.end-a.clock)/u.span;
  const x=u.kind===1?u.x-u.r:sc.cam-10,w=u.kind===1?u.r*2:1300;
  const top=[G-76,-24,-24,u.y-66][u.kind],h=[81,G+24,G-41,132][u.kind];
  c.save();c.beginPath();c.rect(x,top,w,h);c.clip();
  c.globalAlpha=flash?t*.49:.085+.09*t;
  rect(x,top,w,h,flash?'#ffe7ac':'#f1373e');
  c.globalAlpha=flash?t:.45+.5*t;
  for(let j=0;j<w+56;j+=46){
   const q=x-30+j;
   for(const y of [top+3,top+h-18]){
    line(q,y+11,q+12,y,'#ff8b64',3);
    line(q+12,y,q+24,y+11,'#ff8b64',3)
   }
  }
  if(u.kind===1){
   for(const xx of [x,x+w])line(xx,top,xx,top+h,'#ff6241',5);
   line(u.x,0,u.x,G,flash?'#fff4ad':'#fd774e',flash?15:2)
  }else{
   line(x,top,x+w,top,'#ff6842',4);line(x,top+h,x+w,top+h,'#ff6842',4)
  }
  c.restore()
 }
 function draw(c){
  const a=sc.realm20;if(!a)return;
  if(a.flash)warningArea(a.flash,a,true);
  if(a.trap)warningArea(a.trap,a,false);
  for(const b of a.towers){
   if(Math.abs(b.x-sc.cam-640)>825)continue;
   const lit=b.open,active=!lit&&a.route[a.n]===b.i,col=lit?'#72e7ce':active?gold:hues[a.z];
   c.save();c.translate(b.x,b.y);
   // Hollow paper lantern with a rotating astrolabe.
   const y=-67+3*Math.sin(live*2+b.i);
   for(const dir of [-1,1]){
    line(dir*125,0,dir*125,-49,'#201929',7);
    line(dir*125,0,dir*125,-49,'#996b51',3);
    jewel(dir*125,-50,9,col);line(dir*125,-48,dir*125,-32,col,2)
   }
   box(-104,-7,208,8,'#282133',col,3);
   c.save();c.translate(0,y);
   c.rotate(live*(active?.47:.15));
   for(const r of [42,35]){
    c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.strokeStyle=col;c.lineWidth=r===42?2:1;c.stroke()
   }
   for(let j=0;j<8;j++){c.rotate(Math.PI/4);jewel(0,42,j%2?4:7,col)}
   c.restore();
   ellipse(0,y,28,32,'#1c1728da');
   ellipse(0,y,26,30,lit?'#16695d':active?'#b14c35':'#403557');
   brush(lit?'灵':pos[b.i],0,y,30,col,'center',3);
   for(const k of [-1,1]){line(-17,y+k*29,17,y+k*29,'#1c182a',7);line(-16,y+k*29,16,y+k*29,col,2)}
   if(active)center(b.alive?'退妖 '+b.alive:'按 F 揭印',0,-128,15,col,true,4);
   c.restore()
  }
 }
 function hud(){
  const a=sc.realm20;if(!a||sc.done)return;
  const u=a.trap,x=964,y=180;
  box(x,y,286,164,'#081b29e6',u?'#f08063':'#a78e6a',10);
  txt(modes[a.d]+' · '+time(Math.floor(a.clock*10)),x+15,y+22,17,gold,'left',true);
  txt('赏限 '+par[a.d]+' 秒',x+269,y+22,14,muted,'right');
  const X=q=>x+20+246*q/sc.width;
  line(x+20,y+78,x+266,y+78,'#a28864',2);
  for(const b of a.towers){
   const on=a.route[a.n]===b.i;
   line(X(b.x),y+78,X(b.x),y+65,'#a28864',2);
   center(pos[b.i]+(b.open?' ✓':' '+b.alive),X(b.x),y+53,16,on?gold:b.open?mint:muted,true);
   jewel(X(b.x),y+78,on?7:4,b.open?mint:on?gold:muted)
  }
  if(a.boss)jewel(X(a.boss.x),y+78,8,'#ff7e69');
  ellipse(X(p.x),y+78,5,5,'#ffffff');
  center(u?warning[u.kind]+'  '+(u.end-a.clock).toFixed(1):a.boss?'镜身在地面 · S + 空格下落':'依次点灯　'+a.route.map(i=>pos[i]).join(' → '),x+143,y+110,17,u?'#ffae92':cream,true);
  if(u)bar(x+17,y+134,252,10,(u.end-a.clock)/u.span,'#ffd569','#e9472e');
  else center('机关命中 '+a.hits+' 次　·　F6 试炼簿',x+143,y+139,14,mint)
 }
 function exchange(j,q,v){
  const fee=cost[j],d=s,slot=v.item,lv=d.level;
  if(money(q)<fee)return toast('镜钱不足');
  if(d.gear.bag.length>=80)return toast('行囊已满，请先整理');
  confirmAction('用 '+fee+' 镜钱兑换 '+lv+' 级'+(j?'绝品':'玄品')+parts[slot]+'？',()=>{
   if(s!==d||money(q)<fee||s.gear.bag.length>=80)return closeMenu();
   const i=Gear.rollSlot(lv,j+3,slot);i.lock=true;
   const name=Gear.take(s,i);q.spent+=fee;
   openPanel('realm20');toast(name+' · 已锁定',gold);sound('chest');save()
  })
 }
 function panel(){
  const q=init(s),v=focus(),{z,d}=v,index=z*3+d;
  const n=q.wins[index],ready=open(s,z),currency=money(q);
  frame('异界试炼','三盏灯　·　十二重镜像　·　累计平定 '+q.wins.filter(Boolean).length+' / 36　　镜钱 '+currency);
  ['踏灯','问魂','照魇'].forEach((name,k)=>btn(163+k*134,143,125,42,name,()=>{v.d=k;v.tab=0},d===k?'gold':'normal',18));
  for(let j=0;j<12;j++){
   const x=163+j%2*202,y=199+Math.floor(j/2)*62;
   btn(x,y,194,53,(q.wins[j*3+d]?'✓ ':'')+BOOK[j].name+'　'+(open(s,j)?lv(j,d)+' 级':'未至'),()=>{v.z=j;v.tab=0},z===j?'gold':open(s,j)?'jade':'normal',16)
  }
  txt('抵达当地开放三档。重试沿用入场时的难度。',165,597,16,muted);
  for(const [i,label] of ['入镜','兑宝','战绩'].entries())btn(579+i*181,143,172,42,label,()=>v.tab=i,v.tab===i?'gold':'normal',18);
  box(579,198,535,423,'#102535','#65777c',9);
  if(v.tab===0){
   brush(names[z],600,232,29,hues[z],'left');
   txt(modes[d]+' · '+lv(z,d)+' 级',1093,232,18,gold,'right',true);
   txt(stories[z],601,274,17,cream,'left',false,sans,0,492);
   rule(602,300,486);
   const route=paths[(z+2*d)%6].map(j=>pos[j]).join(' → ');
   txt('点灯顺序　'+route,602,330,19,gold,'left',true);
   txt('击败每台附近和地面的守印妖，登台按 F，再下地战镜身。',602,365,16,cream,'left',false,sans,0,490);
   const desc=['按地区定级，每台 2 妖。机关预警 1.65 秒。','等级随角色上调，每台 3 妖。镜身半血追加两只残影。','每台 4 妖，等级额外 +4，最高 60。镜身半血召唤残影。'];
   txt(desc[d],602,395,16,mint,'left',false,sans,0,490);
   txt('本档首通 '+(4+d)+' 镜钱，重游 '+(1+d)+'。躲过全部机关多得 2 锻石。',602,440,16,cream);
   txt(par[d]+' 秒内额外 140 铜钱，超时仍可完成。',602,473,16,cream);
   txt('通关 '+n+' 次　·　最快 '+time(q.best[index])+'　·　无机关伤 '+q.clean[index]+' 次',602,514,16,muted);
   btn(600,552,247,51,ready?sc.room===15?'重新入镜':'开启试炼':'尚未抵达',()=>{
    const fn=()=>{q.mode=d;enter(z,15)};
    if(!ready)return;
    if(sc.room===15||[5,6,7,8,9,10,14].includes(sc.room))confirmAction('离开当前挑战并进入异界？',fn);else fn()
   },ready?'gold':'off',18);
   btn(860,552,230,51,sc.room===15?'退出试炼':'返回游戏',()=>sc.room===15?confirmAction('放弃这轮试炼，返回城镇？',()=>village(sc.zone)):back(),'normal',17)
  }else if(v.tab===1){
   brush('照影铺',602,232,28,gold,'left');
   txt('持有 '+currency+' 镜钱',1090,232,19,mint,'right',true);
   txt('按当前角色等级兑换，属性随机，直接放进行囊并锁定。',602,279,16,cream);
   for(const [i,name] of parts.entries()){
    const x=603+i*124;
    Gear.icon(c,x+55,347,88,Gear.art(s,{slot:i,level:s.level,make:1,q:4}),4);
    btn(x,403,111,41,name,()=>v.item=i,i===v.item?'gold':'normal',17)
   }
   txt('已选 '+s.level+' 级'+parts[v.item]+'　·　上方显示绝品外观',602,480,17,mint);
   txt('每个地区的三档首通奖励分别结算，可重复入镜。',602,516,16,muted);
   cost.forEach((price,j)=>btn(602+j*249,552,239,49,(j?'绝品':'玄品')+' · '+price+' 镜钱',()=>exchange(j,q,v),currency<price?'off':'gold',17))
  }else{
   brush(modes[d]+' · 个人竞速榜',601,234,26,gold,'left');
   txt('本角色各境最快时间',1091,234,16,muted,'right');
   const sorted=names.map((a,k)=>k*3+d).filter(j=>q.best[j]).sort((a,b)=>q.best[a]-q.best[b]);
   if(!sorted.length)center('完成一次本档试炼即可上榜',846,399,19,mint);
   for(const [i,j] of sorted.entries()){
    const y=278+i*27;
    txt(String(i+1).padStart(2,'0')+'　'+names[Math.floor(j/3)],608,y,16,i<3?gold:cream);
    txt(time(q.best[j]),838,y,16,mint);
    txt(q.wins[j]+' 胜　无机关伤 '+q.clean[j],1090,y,15,muted,'right',false,sans,0,150)
   }
  }
 }
 return {init,valid,setup,tick,kill,near,title,goal,panel,draw,hud,unseal,name:(z,d)=>modes[d]+'·'+names[z]}
})();
