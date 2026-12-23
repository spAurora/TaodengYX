/* 桃灯夜行 · 扎彩匠。灯骨、引火、成品与燃灯各自结算。 */
;(()=>{
 'use strict';
 const goods='桃花蜜 竹青笋 金丝穗 红菱角 萤光菇 鲛人珠 琥珀砂 雪梅枝 赤铜矿 云鹤翎 青灯芯 月纹瓦'.split(' ');
 const mats=['赤铜','水晶','星髓','鲜鱼'];
 const levels=['学徒','熟手','巧匠','大匠'];
 const statsName=['攻击','气血','防御','暴击','移速'];
 // 图样、辅料、灯纸、光晕、属性。每盏只作用于点灯中的角色。
 const plans=[
  ['桃枝报春',0,'#d33e48','#ffd19e',[4,0,0,0,0]],
  ['竹影听风',1,'#168567','#bbf787',[0,0,0,2,22]],
  ['稻浪千重',0,'#d38027','#ffeb6a',[0,56,3,0,0]],
  ['荷塘双鲤',3,'#c74568','#ffbf9b',[4,44,0,0,0]],
  ['流萤照路',1,'#554aa7','#b5fefa',[0,0,0,4,15]],
  ['沧海遗珠',3,'#197aac','#a4fff9',[0,70,4,0,0]],
  ['关山归雁',0,'#ae4e27','#ffda75',[0,0,3,0,38]],
  ['踏雪寻梅',3,'#4b75b1','#ffe8ec',[0,72,0,3,0]],
  ['炉火长明',2,'#ae2d26','#ffb249',[8,0,0,2,0]],
  ['云外飞鹤',1,'#4f72a3','#c4fff0',[6,0,0,0,32]],
  ['夜市青焰',2,'#286a6e','#81ffd3',[7,0,5,0,0]],
  ['满月团圆',2,'#972947','#ffbb77',[5,66,0,3,0]]
 ];
 const sessions=new WeakMap(),ink='#291f32',brass='#edb35b',jade='#8ae4cc';
 const int=(n,m)=>Number.isSafeInteger(n)&&n>=0&&n<=m;
 const sum=v=>v.reduce((n,x)=>n+x,0);
 const known=a=>a.done.filter(Boolean).length;
 const tier=a=>[3,6,10].filter(x=>x<=known(a)).length;
 const duration=(a,fine)=>(fine?420:240)+tier(a)*20;
 const open=(d,z)=>int(z,11)&&z*4<=d.clear;
 const size=z=>3+Math.floor(z/4);
 const active=(d,a)=>a.lamp&&a.lamp.end>d.play;
 function valid(d){
  if(!d)return false;
  const a=d.craft;
  if(a===undefined)return true;
  if(!a||Array.isArray(a)||![a.done,a.fine,a.bag,a.deluxe].every(v=>Array.isArray(v)&&v.length===12))return false;
  for(let j=0;j<12;j++){
   const n=a.done[j],q=a.fine[j];
   if(!int(n,1000000)||!int(q,n)||!int(a.bag[j],Math.min(n-q,99))||!int(a.deluxe[j],Math.min(q,99))||
     (n&&!open(d,j)))return false
  }
  const f=a.lamp,b=a.job;
  if(f!==null){
   if(!f||Array.isArray(f)||!open(d,f.z)||typeof f.fine!=='boolean'||
      !Number.isFinite(f.end)||f.end<0||f.end>d.play+duration(a,f.fine)+.01)return false;
   if(f.fine?a.deluxe[f.z]>=a.fine[f.z]:a.bag[f.z]>=a.done[f.z]-a.fine[f.z])return false
  }
  if(b===null)return true;
  if(!b||Array.isArray(b)||!open(d,b.z)||!Array.isArray(b.turn)||b.turn.length!==size(b.z)**2||
     !Array.from(b.turn).every(x=>int(x,999999))||!int(b.assist,sum(b.turn)))return false;
  const pat=pattern(b.z,a.done[b.z]);
  return b.turn.every((v,k)=>!v||!!pat.masks[k])
 }
 function init(d){return d.craft??={done:Array(12).fill(0),fine:Array(12).fill(0),bag:Array(12).fill(0),deluxe:Array(12).fill(0),lamp:null,job:null}}
 function bonus(d){
  const f=d?.craft?.lamp;
  const [atk,hp,def,rate,speed]=f&&f.end>d.play?plans[f.z][4]:[0,0,0,0,0];
  return {atk,hp,def,crit:rate/100,speed}
 }
 const effect=z=>plans[z][4].map((v,i)=>v?statsName[i]+' +'+v+(i===3?'%':''):'').filter(Boolean).join('　');
 // Clockwise bit order is up, right, down, left. The route visits each column
 // once. When moving vertically it never crosses a previously used segment.
 function pattern(z,serial){
  const n=size(z),masks=Array(n*n).fill(0),start=Array(n*n).fill(0),route=[];
  let seed=Math.imul(17713+z*379+serial*1871,1223)>>>0;
  const roll=max=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*max)};
  let row=roll(n),inlet=row,least=0;
  for(let x=0;x<n;x++){
   const next=(row+1+roll(n-1))%n,dy=Math.sign(next-row);
   for(let y=row;;y+=dy){
    const k=y*n+x,inMask=y===row?8:dy>0?1:4,outMask=y===next?2:dy>0?4:1;
    const m=masks[k]=inMask|outMask,period=m===5||m===10?2:4;
    route.push(k);
    const need=(roll(5)===0&&route.length>1)?0:1+roll(period-1);
    start[k]=(period-need)%period;least+=need;
    if(y===next)break
   }
   row=next
  }
  return {n,masks,start,route,inlet,outlet:row,least}
 }
 function analyse(a,b,pat){
  const masks=pat.masks.map((v,k)=>{
   const q=(pat.start[k]+b.turn[k])%4;
   return (v<<q|v>>(4-q))&15
  });
  const count=pat.route.findIndex(k=>masks[k]!==pat.masks[k]);
  const steps=sum(b.turn),allow=pat.least+2+tier(a);
  return {masks,next:pat.route[count],lit:count<0?pat.route.length:count,steps,allow,
   complete:count<0,fine:steps<=allow&&b.assist<=tier(a)}
 }
 function quote(d,a,z,buy){
  const gift=z===0&&!a.done[0],i=plans[z][1],extra=i===3?d.fish?.stock:d.mine?.stock?.[i];
  const local=d.market?.stock?.[z]||0,other=extra||0,n=gift?0:2+Math.floor(z/4),m=gift?0:1;
  const x=Math.min(local,n),y=Math.min(other,m),fee=(n-x)*15+(m-y)*[18,35,50,28][i];
  const ok=!fee||buy&&d.gold>=fee;
  return {gift,i,n,m,x,y,local,other,fee,ok}
 }
 function state(d,a){
  if(!sessions.has(d))sessions.set(d,{tab:a.job?1:0,z:a.job?.z??Math.min(sc.zone,Math.floor(d.clear/4)),buy:false});
  return sessions.get(d)
 }
 function owner(d,a){return d===s&&a===s.craft&&menu==='craft'}
 function beginJob(d,a,u,z){
  if(!owner(d,a)||!open(d,z)||a.done[z]>=1000000)return;
  const start=()=>{
   if(s!==d||d.craft!==a)return;
   a.job={z,turn:Array(size(z)**2).fill(0),assist:0};u.tab=1;u.z=z;
   if(menu==='confirm')openPanel('craft');
   sound('lamp')
  };
  if(a.job?.z===z){u.tab=1;return}
  if(a.job)confirmAction('另起新灯？上盏未完的灯骨会拆下，不扣材料。',start);
  else start()
 }
 function seal(d,a,u,b,pat,old){
  if(!owner(d,a)||a.job!==b)return;
  const v=analyse(a,b,pat),z=b.z,q=quote(d,a,z,u.buy);
  if(!v.complete||!q.ok||q.fee!==old.fee||q.x!==old.x||q.y!==old.y)return;
  const stock=v.fine?a.deluxe:a.bag;
  if(stock[z]>=99||a.done[z]>=1000000){toast('灯匣已满，先点一盏花灯。');return}
  if(q.x)d.market.stock[z]-=q.x;
  if(q.y){if(q.i===3)d.fish.stock-=q.y;else d.mine.stock[q.i]-=q.y}
  d.gold-=q.fee;stock[z]++;a.done[z]++;if(v.fine)a.fine[z]++;
  a.job=null;u.tab=2;u.z=z;u.buy=false;
  sound('win');toast('扎成'+(v.fine?'锦灯':'素灯')+'「'+plans[z][0]+'」　可在灯匣点亮。',gold)
 }
 function light(d,a,z,fine){
  const bin=fine?a.deluxe:a.bag;
  if(!owner(d,a)||!bin[z])return;
  const prev=a.lamp;
  const use=()=>{
   if(s!==d||d.craft!==a||prev!==a.lamp||!bin[z])return;
   bin[z]--;a.lamp={z,fine,end:d.play+duration(a,fine)};
   if(menu==='confirm')openPanel('craft');
   stats();save();sound('lamp');toast(plans[z][0]+'已亮　'+effect(z),jade)
  };
  if(active(d,a))confirmAction('改点'+plans[z][0]+'？原灯会熄灭，剩余时间不保留。',use);
  else use()
 }
 function lamp(z,x,y,r,dim=false){
  c.save();c.translate(x,y);c.scale(r/36,r/36);
  const [,,silk,col]=plans[z];
  if(dim)c.globalAlpha*=.54;
  else{
   const g=c.createRadialGradient(0,0,2,0,0,64);
   g.addColorStop(0,col+'ba');g.addColorStop(.57,silk+'6c');g.addColorStop(1,silk+'00');ellipse(0,0,64,64,g)
  }
  c.translate(0,-43);c.rotate(.044*Math.sin(t*1.6+z*1.8));c.translate(0,43);
  line(0,-46,0,-32,brass,2);jewel(0,-39,3,gold);
  for(let i=-1;i<=1;i++){
   line(13*i,29,15*i,50-5*Math.abs(i),silk,6);
   line(13*i,29,15*i,49-5*Math.abs(i),brass,2);
   ellipse(i*13,34,4,4,col);
  }
  c.beginPath();
  switch(z%4){
   case 0:c.ellipse(0,0,36,30,0,0,Math.PI*2);break;
   case 1:c.roundRect(-25,-31,50,62,9);break;
   case 2:c.moveTo(-16,-29);for(let [x,y] of [[16,-29],[37,0],[16,29],[-16,29],[-37,0]])c.lineTo(x,y);break;
   case 3:c.moveTo(-16,-29);for(let [x,y] of [[16,-29],[34,-13],[30,15],[16,29],[-16,29],[-30,15],[-34,-13]])c.lineTo(x,y)
  }
  c.closePath();c.strokeStyle=brass;c.lineWidth=3;c.stroke();
  const g=c.createRadialGradient(0,-3,8,0,0,38);
  g.addColorStop(0,'#fff9c4');g.addColorStop(.46,col);g.addColorStop(1,silk);
  c.fillStyle=g;c.fill();
  c.save();c.clip();
  for(let i=-2;i<=2;i++){
   c.beginPath();c.moveTo(i*6,-33);c.quadraticCurveTo(i*21,0,i*6,33);c.strokeStyle=silk+'82';c.lineWidth=1.5;c.stroke()
  }
  for(let j=-24;j<=24;j+=8)line(-39,j,39,j,silk+'4a',1);
  c.restore();
  for(let i of [-1,1]){
   box(-19,29*i-4,38,8,'#5f3941',brass,3);line(-17,29*i,17,29*i,gold,1.4);
   jewel(0,29*i,4,brass)
  }
  ellipse(0,0,16,16,'#fff0b4');ellipse(0,0,14,14,col);
  c.save();
  const petals=[5,3,8,2,6,8,3,6,3,4,7,1][z];
  for(let k=0;k<petals;k++){
   c.rotate(2*Math.PI/petals);
   if(z===11){ellipse(-2,0,10,11,silk);ellipse(2,-2,9,10,col);jewel(6,1,4,silk)}
   else {
    ellipse(0,-7,z===0||z===3?5:2.3,6,silk);jewel(0,-6,2,brass);
    if(z%3===1)jewel(4,-10,2,silk);
    if(z===3){c.beginPath();c.moveTo(-4,0);c.lineTo(0,-5);c.lineTo(4,0);c.fillStyle=silk;c.fill()}
   }
  }
  c.restore();if(z!==11)jewel(0,0,3,ink);
  c.restore()
 }
 function header(z,x,w){
  box(x,192,w,431,'#0c2230','#8b805d');
  c.save();box(x+2,194,w-4,129,null,null);c.clip();
  panorama(z,x+2,194,w-4,129,.51,true);rect(x,193,w,132,grad(0,192,325,'#10132846','#0c2230'));
  for(let i=0;i<13;i++)jewel(x+10+(121*i+11)% (w-20),309-(i*41+t*9)%109,1.4,'#fff6bfa0');
  c.restore();lamp(z,x+63,251,43);
  brush(plans[z][0],x+117,240,32,gold,'left',3);
  txt(effect(z),x+117,286,18,mint,'left',true,sans,2,w-130);
  rule(x+16,324,w-32)
 }
 function toggle(d,u,q,x,y,w){
  if(q.fee)btn(x,y,w,39,(u.buy?'已选代购':'代购缺料')+'　'+q.fee+' 铜'+(q.fee>d.gold?' · 钱不足':''),()=>u.buy=!u.buy,u.buy?'jade':'normal',17);
  else center(q.gift?'师傅备好首盏材料 · 免费':'材料齐备 · 不用花钱',x+w/2,y+20,17,mint)
 }
 function gallery(d,a,u){
  const stock=u.tab===2,z=u.z;
  for(let i=0;i<12;i++){
   const x=165+i%4*143,y=193+Math.floor(i/4)*123,yes=open(d,i),held=a.bag[i]+a.deluxe[i];
   const hover=hot(x,y,135,115,()=>{u.z=i;u.buy=false});
   box(x,y,135,115,grad(x,y,y+115,i===z?'#594442':hover?'#2b5361':'#1b3245','#0b1a2a'),i===z?gold:hover?jade:'#456074',6);
   if(i===z)box(x+3,y+3,129,109,null,'#cca56c88',5);
   lamp(i,x+67,y+44,30,!yes);
   txt((i+1+'').padStart(2,'0'),x+10,y+16,14,muted);
   if(yes)txt(stock?'×'+held:a.fine[i]?'锦':a.done[i]?'成':'',x+125,y+16,15,a.fine[i]?gold:jade,'right',true);
   center(plans[i][0],x+67,y+96,17,i===z?gold:yes?cream:muted,true)
  }
  const lv=tier(a);
  txt(lv===3?'大匠 · 十二州皆知你的手艺':'再扎成 '+([3,6,10][lv]-known(a))+' 种新灯晋为'+levels[lv],165,579,18,gold,'left',true);
  txt('每晋一阶，灯可多燃 20 秒，锦灯多容许一步、一次指点。',165,607,16,muted);
  header(z,747,365);
  if(stock){
   center('累计扎成 '+a.done[z]+' 盏　其中锦灯 '+a.fine[z]+' 盏',929,352,17,cream);
   for(let j=0;j<2;j++){
    const n=(j?a.deluxe:a.bag)[z];
    btn(766,380+j*62,326,49,'点'+(j?'锦':'素')+'灯 ×1　余 '+n+'　燃 '+duration(a,j)+' 秒',()=>light(d,a,z,!!j),n?j?'gold':'jade':'off')
   }
   center('点新灯会熄灭旧灯，菜单内不计时。',929,523,16,muted);
   btn(766,553,326,49,'查看图样',()=>u.tab=0);
  }else{
   const q=quote(d,a,z,u.buy),yes=open(d,z);
   txt(yes?size(z)+' × '+size(z)+' 灯骨　材料在收灯时扣除':'主线通关 '+z*4+' 关后解锁',765,351,17,yes?cream:gold);
   for(let j=0;j<2;j++){
    const y=377+j*47,n=j?q.m:q.n,v=j?q.other:q.local;
    txt(j?mats[q.i]:goods[z],766,y+17,18,gold);
    txt(v+' / '+n,935,y+17,17,v>=n?jade:'#ffaf92','right');
    btn(951,y,141,36,j?q.i===3?'去钓鱼 · G':'去矿道 · 9':'去集市 · 3',()=>openPanel(j?q.i===3?'fish':'mine':'market'),'normal',16)
   }
   toggle(d,u,q,766,482,326);
   btn(766,553,326,49,yes?a.job?.z===z?'继续扎灯':'摆开灯骨':'图样未解锁',()=>beginJob(d,a,u,z),yes?'gold':'off')
  }
 }
 function rotate(d,a,b,pat,k,help=false){
  if(!owner(d,a)||a.job!==b)return;
  const v=analyse(a,b,pat);
  if(help)k=v.next;
  if(v.complete||!pat.masks[k]||b.turn[k]>=999996)return;
  if(help)b.assist++;
  do{b.turn[k]++}while(help&&analyse(a,b,pat).masks[k]!==pat.masks[k]);
  sound(analyse(a,b,pat).complete?'win':'lamp')
 }

 function board(d,a,u){
  const b=a.job,z=b.z,pat=pattern(z,a.done[z]),v=analyse(a,b,pat),q=quote(d,a,z,u.buy);
  const n=pat.n,p=[0,0,0,114,89,73][n],x0=423-n*p/2,y0=406-n*p/2;
  box(165,192,516,431,'#0a1e2c','#927557');
  c.save();box(167,194,512,427,null,null);c.clip();panorama(z,167,194,512,427,.58,true);
  rect(165,192,516,431,'#0f1929b8');c.restore();
  const start=y0+(pat.inlet+.5)*p,end=y0+(pat.outlet+.5)*p;
  line(204,start,x0,start,brass,8);line(x0+n*p,end,645,end,v.complete?gold:'#846354',8);
  ellipse(207,start,22,22,'#ffad403e');ellipse(207,start,13,13,'#f98f3c');
  jewel(207,start-3,12,cream);center('火',207,start+35,16,gold,true,3);
  lamp(z,641,end,27,!v.complete);
  c.save();c.lineCap='round';
  for(let k=0;k<n*n;k++){
   const m=v.masks[k],x=x0+(k%n)*p,y=y0+Math.floor(k/n)*p,cx=x+p/2,cy=y+p/2;
   if(!m){
    box(x+2,y+2,p-4,p-4,'#09192b9c','#66574f',6);
    for(let i=1;i<=2;i++)for(let j=1;j<=2;j++)jewel(x+i*p/3,y+j*p/3,6,'#99847268')
   }
  }
  for(let j=0;j<pat.route.length;j++){
   const k=pat.route[j],m=v.masks[k],x=x0+(k%n)*p,y=y0+Math.floor(k/n)*p,cx=x+p/2,cy=y+p/2;
   const lit=j<v.lit,next=k===v.next,hover=hot(x,y,p,p,!lit?()=>rotate(d,a,b,pat,k):null);
   box(x+1,y+1,p-2,p-2,grad(x,y,y+p,lit?'#287269':next?'#855538':hover?'#525668':'#304456','#0f2434'),lit?mint:next?gold:hover?cream:'#877765',7);
   if(next)box(x+5,y+5,p-10,p-10,'rgba(255,183,73,'+(.08+.07*Math.sin(t*5))+')',brass,6);
   const col=lit?mint:next?gold:'#d6a571';
   for(const [w,color] of [[18,ink],[13,col],[6,lit?cream:'#763e2c']]){
    for(const [bit,dx,dy] of [[1,0,-1],[2,1,0],[4,0,1],[8,-1,0]])if(m&bit)line(cx,cy,cx+dx*(p*.5-5),cy+dy*(p*.5-5),color,w);
    ellipse(cx,cy,w/2,w/2,color)
   }
   ellipse(cx,cy,10,ink);jewel(cx,cy,8,col);jewel(cx,cy,4,lit?cream:ink);
   if(lit)ellipse(cx,cy,15+3*Math.sin(j-t*4),'#7afadf44')
  }
  c.restore();
  header(z,698,414);
  txt('引火 '+v.lit+' / '+pat.route.length,718,349,18,mint,'left',true);
  txt('转动 '+v.steps+' 步　指点 '+b.assist+' 次',1092,349,16,cream,'right');
  bar(718,367,374,10,v.lit/pat.route.length,mint,'#2e9d98');
  center(v.complete?'火已接通，收灯可得「'+(v.fine?'锦':'素')+'灯」':'点击灯骨顺时针旋转，从金框接到右侧。',905,402,17,v.complete?gold:cream,true);
  center(v.fine?'锦灯条件　至多 '+v.allow+' 步，指点不超过 '+tier(a)+' 次':'本盏为素灯，效力相同，燃时稍短。',905,435,16,v.fine?gold:muted);
  center(q.gift?'首盏免费 · 师傅赠料':goods[z]+' '+q.local+'/'+q.n+'　'+mats[q.i]+' '+q.other+'/'+q.m,905,470,17,cream);
  if(!q.gift)toggle(d,u,q,719,494,373);
  else center('请师傅指点一次，可转好一块灯骨。',905,513,16,muted);
  btn(719,553,149,49,'请师傅指点',()=>rotate(d,a,b,pat,v.next,true),v.complete?'off':'jade');
  btn(881,553,211,49,!v.complete?'尚未接通':!q.ok?'材料不足':'收灯入匣',()=>seal(d,a,u,b,pat,q),v.complete&&q.ok?'gold':'off')
 }
 function panel(){
  const d=s,a=init(d),u=state(d,a);
  if(u.tab===1&&!a.job)u.tab=0;
  frame('扎彩匠 · 十二花灯',levels[tier(a)]+'　已制 '+known(a)+' / 12 种　锦灯 '+sum(a.fine)+' 盏　铜钱 '+d.gold);
  ['花灯图样','接引灯火','成品灯匣'].forEach((label,i)=>btn(165+i*153,137,143,41,label,()=>{
   u.tab=i;if(i===1)u.z=a.job.z
  },u.tab===i?'gold':i===1&&!a.job?'off':'normal'));
  if(active(d,a)){
   const f=a.lamp;
   txt('燃灯中　'+plans[f.z][0]+'　'+effect(f.z)+'　'+Math.ceil(f.end-d.play)+' 秒',1110,157,17,jade,'right',true,sans,0,478)
  }else txt('选好图样，扎灯入匣后即可点亮。',1110,157,17,muted,'right');
  if(u.tab===1)board(d,a,u);else gallery(d,a,u)
 }
 function carried(){
  const f=s.craft?.lamp;if(!f||s.play>=f.end)return;
  const x=p.x-p.dir*57+Math.cos(live*2)*4,y=p.y-85+Math.sin(live*2.65)*5;
  lamp(f.z,x,y,f.fine?16:14);
  if(f.fine)for(let i=0;i<3;i++)jewel(x+19*Math.cos(i*2.09+live*1.7),y+19*Math.sin(i*2.09+live*1.7),2,'#fff0ad')
 }
 window.Craft={panel,valid,bonus,carried}
})();
