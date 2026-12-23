'use strict';
// 三峰各一座猎场，各层战报共用，进度按道路保存。
const Fells=(()=>{
 const regions='桃枝惊鹊 竹林狐火 白鹭啄金 渡口悬舟 伞菌夜话 潮头卷雪 雁行绝壁 霜灯照夜 流火飞轮 风雷鹤阵 歌哭无常 红莲落月'.split(' ');
 const side=['西','中','东'], tiers=['飞檐','回廊','天台'];
 const palette=['#9ae6c2','#91d8ff','#ffda83'],mid=a=>a.x+a.w/2;
 const id=(z,r,b)=>7*z+(r>=12?r-7:b?b+2:r);
 const dest=k=>k<3?[k,0]:k<5?[k-3,k-2]:[k+7,0];
 const mapname=(z,k)=>k<5?World.name(z,...dest(k)):Climb.title(z,k+7);
 const ok=(z,k)=>s.clear>=4*z+(k<3?k:k===4?1:0)&&(k<5||s.climb?.marks[z*2+k-5]>=8);
 const record=()=>s.fells??={book:{},last:null,stone:null};
 const blank=()=>({flags:0,tally:[0,0,0],wins:0});
 const row=k=>record().book[k]??=blank();
 const full=b=>b.tally.every(v=>v>=4),num=(x,m=1e9)=>Number.isSafeInteger(x)&&x>=0&&x<=m;
 function valid(d){
  const q=d.fells;if(q===undefined)return true;
  if(!q||!q.book||typeof q.book!=='object'||Array.isArray(q.book))return false;
  for(let [k,b] of Object.entries(q.book)){
   if(!num(+k,83)||String(+k)!==k||!b||!num(b.flags,7)||!num(b.wins)||!Array.isArray(b.tally)||b.tally.length!==3||!b.tally.every(n=>num(n,4)))return false
  }
  let u=q.last,w=q.stone;
  return (!u||Array.isArray(u)&&u.length===2&&num(u[0],83)&&num(u[1],510)&&q.book[u[0]]!==undefined)&&
    (!w||Array.isArray(w)&&w.length===2&&num(w[0],83)&&Number.isFinite(w[1])&&w[1]>=0&&w[1]<=d.play+361)
 }
 function saveHere(){
  if(s.fells)s.fells.last=sc.fells&&sc.fells.at!=null?[sc.fells.key,sc.fells.at]:null
 }
 function setup(land){
  if(!sc.climb||sc.room===4)return;
  const {zone:z,room:r,branch:b,width:w}=sc,key=id(z,r,b),hidden=r>=12;
  const prior=sc.platforms.slice(),H=sc.climb.peak;
  const f=sc.fells={key,hidden,sites:[],walks:[[],[],[]],stairs:[],gates:[],at:null,awakened:false,all:[],base:H};
  const old=prior.filter(a=>a.highway&&a.route===3),tops=sc.climb.routes.map(v=>v.at(-1));
  function add(x,h,width,theme,route,step,i,t,arrow=0){
   const v={x:Math.round(x-width/2),w:width,y:G-Math.round(h),theme,highway:true,terrace:true,site:i,row:t,arrow,route,step};
   v.index=sc.platforms.length;sc.platforms.push(v);f.all.push(v);sc.climb.peak=Math.max(sc.climb.peak,G-v.y);return v
  }
  for(let i=0;i<3;i++){
   const cx=hidden?Math.round(w*(2*i+1)/6):mid(old[i*7+3]);
   const foot=hidden?tops.concat(old).sort((a,b)=>Math.abs(mid(a)-cx)-Math.abs(mid(b)-cx))[0]:old[i*7+3];
   const theme=hidden?r===12?2:3:(tops[i].theme+(key+i)%3)%4;
   const site={cx,foot,rows:[],theme};f.sites.push(site);
   const baseline=hidden?H+460:G-foot.y+488;
   for(let t=0;t<3;t++){
    const arr=[],rid=4+3*i+t,seed=key*31+t*17+i*71;
    for(let j=0;j<7;j++){
      const phase=(j-3)*Math.PI/3;
      const h=baseline+t*482+Math.sin(phase)*(66+24*Math.cos(seed+j*.7))*(seed%2?1:-1);
      const x=cx+(j-3)*248+Math.round(14*Math.sin(seed+j*2));
      const q=add(x,h,j===3?238:j===0||j===6?210:186+12*((seed+j)%4),theme,rid,j,i,t);
      arr.push(q);f.walks[t].push(q)
    }
    site.rows.push(arr);
    const ramp=(from,to,sign)=>{
     const x=mid(from),y=G-from.y,rise=from.y-to.y;
     const first=add(x+sign*148,y+279,174,theme,16+f.stairs.length,0,i,-1,-sign);
     const second=add(mid(to)+sign*42,y+(rise+279)*.5,186,theme,16+f.stairs.length,1,i,-1,-sign);
     f.stairs.push([from,first,second,to]);
    };
    if(!t)ramp(foot,arr[3],Math.sign(cx-mid(foot))||((i+key)%2?-1:1));
    else for(let j of [0,6])ramp(site.rows[t-1][j],arr[j],j?-1:1);
   }
  }
  for(let t=0;t<3;t++){
   for(let i=0;i<3;i++){
    const a=f.sites[i].rows[t];
    if(!hidden||!i)gate(a[0],(i+2)%3,6);
    if(!hidden||i===2)gate(a[6],(i+1)%3,0);
    if(hidden&&i<2){
     const left=a[6],right=f.sites[i+1].rows[t][0],distance=mid(right)-mid(left);
     const n=Math.ceil(distance/289);
     for(let j=1;j<n;j++){
      const h=G-left.y+Math.sin((key+t+i)*9+j)*74;
      const v=add(mid(left)+distance*j/n,h,198,left.theme,40+t,j,i,t);
      f.walks[t].push(v)
     }
    }
   }
   f.walks[t].sort((a,b)=>a.x-b.x)
  }
  function gate(a,i,j){a.anchor=true;f.gates.push({a,to:f.sites[i].rows[a.row][j]})}
  let q=record(),stored=q.last;row(key);
  if(typeof land==='string'&&land.startsWith('ridge')){
    const [i,t]=land.slice(5).split(',').map(Number);
    const a=f.sites[i];if(a)drop(t>=0?a.rows[t][3]:a.foot)
  }else if((land==='cliff'||String(land).startsWith('rest:'))&&stored?.[0]===key&&sc.platforms[stored[1]]?.terrace)drop(sc.platforms[stored[1]]);
 }
 function drop(v){
  p.x=mid(v);p.y=v.y;p.fx=p.x-62;p.fy=p.y;p.vy=0;p.air=false;p.hang=.1;p.jumps=0;p.drop=0;p.dashTm=0;p.ifr=1.35;p.jumpBuffer=0;
  sc.anchor=G-p.y;sc.lift=Math.max(0,434-p.y);sc.cam=clamp(p.x-612,0,sc.width-W);
  sc.fells.at=v.terrace?v.index:null;sc.rest=sc.platforms.indexOf(v)+1;
 }
 function near(){
  const f=sc.fells;if(!f||p.air)return null;
  const link=f.gates.find(({a})=>a.y===p.y&&Math.abs(mid(a)-p.x)<85);
  if(link)return {label:'乘索去'+side[link.to.site]+'峰',fn:()=>{
    drop(link.to);keys={};sound('gate');burst(p.x,p.y-30,mint,18);save()
  }}
 }
 function awaken(f){
  f.awakened=true;
  for(const [i,v] of f.sites.entries())for(const [t,arr] of v.rows.entries()){
   const idx=(Hunt.target(sc.zone)+t)%3;
   for(let j of [1,2,4,5]){
    const a=arr[j];let m=addMob(mid(a),a.y,idx,false,false,a.w);m.ridge=t;m.site=i;
    if(j===2||j===5){
     m.home-=32;m.x=m.home;m.limit=40;
     let n=addMob(mid(a)+45,a.y,idx,false,false,110);n.ridge=t;n.site=i
    }
   }
  }
 }
 function keeper(f,i){
  let a=f.sites[i].rows[2][3],m=addMob(mid(a),a.y,(Hunt.target(sc.zone)+1)%3,true,false,a.w);
  m.ridge=2;m.site=i;m.keeper=true;m.hp=m.max=Math.floor(m.hp*1.75);
  m.name='守猎·'+BOOK[sc.zone].mobs[m.idx];f.keeper=m;burst(m.x,m.y-46,gold,18)
 }
 function tick(){
  const f=sc.fells;if(!f)return;
  if(!p.air){
   let a=G-p.y>f.base?f.all.find(a=>a.y===p.y&&p.x>=a.x-6&&p.x<=a.x+a.w+6):null;
   f.at=a?.index??null;if(a){
    let b=row(f.key);f.focus=a.site;
    if(a.row>=0&&!(b.flags&(1<<a.site))){
     b.flags|=1<<a.site;toast(side[a.site]+'峰已记下　·　分号键可重返',mint);save()
    }
   }
  }
  if(window.Route26?.guest()||G-p.y<f.base+100&&!window.Route26?.above(G-f.base-100))return;
  if(!f.awakened)awaken(f);
  if(!f.keeper&&full(row(f.key)))keeper(f,f.focus??1)
 }
 function kill(m){
  if(m.boss&&(sc.room===3||sc.room===14)){
    if(Regalia.grant(s,sc.zone,1))toast('首领掉落　·　织纹 +1',gold);
  }
  if(m.ridge==null)return;
  const f=sc.fells,b=row(f.key),j=m.ridge;
  if(m.keeper){
   if(f.keeper!==m||!full(b))return;
   const n=Regalia.grant(s,sc.zone,b.wins?3:6);
   b.wins++;b.tally.fill(0);f.keeper=null;s.ore+=3;
   sound('win');toast('三层巡猎完成　·　织纹 +'+n+'　锻石 +3',gold)
  }else if(b.tally[j]<4){
    b.tally[j]++;
    if(full(b)&&!window.Route26?.guest()){keeper(f,m.site);toast('守猎精英现身　·　'+side[m.site]+'峰天台正中',gold)}
    else if(b.tally[j]===4)toast(tiers[j]+'已清　·　沿两端金牌登高',mint)
  }
 }
 function bonus(m){const a=s.fells?.stone;return a&&sc.fells?.key===a[0]&&a[1]>s.play&&m.ridge!=null?1.35:1}

 // The region's light, drifting strata and moon are independent of combat RNG.
 function sky(){
  const f=sc.fells;if(!f||f.hidden||sc.lift<1100)return;
  const z=sc.zone,l=sc.lift,phase=f.key*13,dx=sc.cam*.094;
  const tones=[['#193759','#e9a899'],['#173c46','#7dbfad'],['#603a68','#ffc779'],['#1b3555','#89d3d6'],['#22164b','#ac89d7'],['#123568','#5abbbb'],['#4e2e49','#eb885e'],['#293361','#9cddec'],['#451d47','#ed705c'],['#252e62','#e3a4c3'],['#242340','#9880bc'],['#2a1933','#df6e71']][z];
  c.save();c.globalAlpha=.84*clamp((l-1100)/1090,0,1);
  rect(-8,-8,W+16,H+16,grad(0,0,H,tones[0]+'e0',tones[1]+'85'));
  let x=750+250*Math.sin(phase*.4)-dx%240,y=184+92*Math.cos(z)+l*.05;
  let bg=c.createRadialGradient(x,y,0,x,y,158);bg.addColorStop(0,'#fff4be9e');bg.addColorStop(1,'#fffcce00');ellipse(x,y,160,160,bg);
  ellipse(x,y,55+z*2,55+z*2,z===11?'#ff7a58':'#fff5d7dd');
  for(let i=0;i<46;i++){
   let px=((i*563.5+phase*7-dx*.46)%1400+1400)%1400-58,py=(i*359.6+z*67+l*.058)%440;
   jewel(px,py,1.6+1.4*Math.sin(live*1.35+i),i%4?'#fffbdbba':'#a3e6f8ae')
  }
  for(let j=0;j<3;j++){
   const dist=1260+256*j,off=sc.cam*(.082+.06*j);
   for(let i=-1;i<5;i++){
    const cx=((i*353+phase*76+live*(3+j*2)-off)%dist+dist)%dist-200;
    const cy=100+(i*92+phase*27+dist)%250+120*j+l*(.044+j*.022);
    for(let k=0;k<5;k++)ellipse(cx+k*47,cy+Math.cos(i*12+k)*14,88+32*Math.sin(i+k),9+j*4,'#fff9dd1c')
   }
   let base=450+82*j+(l-1840)*.043;
   c.beginPath();c.moveTo(-24,740);
   for(let px=-24;px<=1312;px+=9){
    let t=(px+off+phase*91)/171;
    c.lineTo(px,base+80*Math.sin(t)+39*Math.sin(3*t+j)+11*Math.cos(9*t+z)+4*Math.sin(31*t))
   }
   c.lineTo(1312,740);c.fillStyle=tones[0]+['52','71','9b'][j];c.fill()
  }
  c.restore()
 }
 function draw(){
  const f=sc.fells;if(!f||sc.lift<f.base-620)return;
  const vis=a=>Math.abs(mid(a)-sc.cam-640)<790&&a.y+sc.lift>0&&a.y+sc.lift<880;
  for(const [a,b,d,e] of f.stairs){
   if(!vis(a))continue;
   const x=mid(a),y=a.y;
   for(let j=1;j<=6;j++){
    const f=(j+live*.86)%6/6;
    const at=x+(mid(b)-x)*f;
    jewel(at,y-44-f*167,2+3*Math.sin(f*Math.PI),'#fff4b5c7')
   }
   if(!a.terrace&&Math.abs(p.x-x)<415&&!near()&&Math.abs(p.y-y)<170)
    banner('二段跳　'+(mid(b)>x?'↗':'↖')+'　'+side[b.site]+'峰猎场',x,y-148,gold,15)
  }
  for(const {a,to} of f.gates){
   if(!vis(a))continue;
   const col=palette[a.row];
   c.save();c.translate(mid(a),a.y);
   for(let j of [-1,1]){
    line(j*24,-101,j*108,-158,'#3c292c',4);line(j*24,-102,j*108,-159,'#e4b879',1);
    line(j*25,-94,j*30,-22,'#513437',3);
    ellipse(j*25,-98,9,9,'#47393a');ellipse(j*25,-98,5,5,'#e5b575')
   }
   box(-35,-86,70,31,'#172838',col,4);
   center(side[to.site]+'峰',0,-70,16,col,true);jewel(0,-36,6+Math.sin(live*3),col);
   if(Math.abs(p.x-mid(a))>85)center('F 乘索',0,-120,14,cream,true,4);
   c.restore()
  }
  for(let v of f.sites){
   for(let t=0;t<3;t++){
    const a=v.rows[t][3];if(!vis(a))continue;
    let x=mid(a),y=a.y,clr=palette[t],q=row(f.key);
    c.save();c.translate(x,y);line(-84,-1,-84,-117,'#312839',6);line(-83,-4,-83,-116,'#ba8b5b',2);jewel(-84,-122,8,clr);
    box(-100,-109,32,71,'#112733e3',clr,4);center(tiers[t][0],-84,-91,17,clr,true);center(tiers[t][1],-84,-70,17,clr,true);
    for(let i=0;i<4;i++)jewel(-94+i*7,-49,3,q.tally[t]>i?gold:'#6c767e');
    c.restore()
   }
  }
 }
 function hud(){
  const f=sc.fells;if(!f||G-p.y<f.base+115)return false;
  const q=row(f.key);
  let str=f.keeper?'守猎精英　·　'+side[f.keeper.site]+'峰天台中央':tiers.map((v,i)=>v+' '+q.tally[i]+'/4').join('　');
  banner(side[f.focus??1]+'峰 '+Math.round((G-p.y)/10)+' 丈　·　'+str+'　　; 巡猎',640,102,full(q)?gold:mint,15);
  if(hot(408,88,464,31,()=>openPanel('fells')))banner('查看巡猎进度与立碑加成',640,138,cream,14);
  if(bonus({ridge:1})>1)banner('经验 +35%　'+Math.ceil(s.fells.stone[1]-s.play)+' 秒',1098,190,gold,14);
  return true
 }
 let area=0,k=0;
 function reset(){area=sc.zone;k=sc.fells?sc.fells.key%7:0}
 function open(z){openPanel('fells');area=z;k=0}
 function panel(){
  const z=area,key=7*z+k,q=record(),b=q.book[key]||blank();
  const base=ok(z,k),here=sc.fells?.key===key,sec=q.stone?.[0]===key?Math.ceil(q.stone[1]-s.play):0;
  frame('三峰巡猎','三层各退妖四只，引出守猎精英　·　织纹首胜 6 枚，重刷 3 枚');
  btn(160,141,50,40,'‹',()=>{area=area>0?area-1:Math.min(11,s.clear>>2);k=0},'normal',22);
  center(BOOK[z].name,289,161,22,gold,true);
  btn(368,141,50,40,'›',()=>{area=area>=Math.min(11,s.clear>>2)?0:area+1;k=0},'normal',22);
  for(let j=0;j<7;j++){
   const v=q.book[7*z+j],name=mapname(z,j);
   btn(160,194+j*52,258,45,(j<3?'正街':j<5?'背街':'秘境')+'  ·  '+name+(v?.wins?'  ◆':''),()=>k=j,j===k?'gold':ok(z,j)?'jade':'normal',16)
  }
  box(437,140,686,405,'#0e2432','#8d7a54',7);
  brush(regions[z]+'  ·  '+mapname(z,k),461,173,23,gold,'left');txt('已讨伐 '+b.wins+' 次',1097,173,16,mint,'right');
  rule(463,201,630);
  for(let j=0;j<3;j++){
   let x=761+j*141;center(side[j]+'峰',x,225,16,cream,true);
   for(let v=0;v<2;v++)line(x,264+v*64,x,326+v*64,'#88745b',2);
   for(let t=0;t<3;t++){
    let y=392-64*t;
    if(j)line(x-136,y,x,y,k>4?'#7eb7aa':'#936846',2)
   }
  }
  for(let t=0;t<3;t++){
   let y=392-64*t,clr=palette[t];
   txt(tiers[t]+' · '+BOOK[z].mobs[(Hunt.target(z)+t)%3],460,y-10,16,clr,'left',true);
   for(let i=0;i<4;i++)jewel(470+i*21,y+13,7,b.tally[t]>i?gold:'#576573');
   txt(b.tally[t]+'/4',564,y+13,15,cream);
   for(let j=0;j<3;j++){
     let x=761+j*141;
     const hereNow=here&&sc.fells.at!=null&&sc.platforms[sc.fells.at]?.row===t&&sc.platforms[sc.fells.at].site===j;
     ellipse(x,y,40,10,'#071321');line(x-39,y,x+39,y,clr,5);jewel(x,y,hereNow?11:6,hereNow?'#fff':clr);
     if(t===2&&full(b)&&(!here||!sc.fells.keeper||sc.fells.keeper.site===j))center('守',x+25,y-10,14,'#ffba85',true,2)
   }
  }
  txt('前往猎场',466,444,18,gold,'left',true);
  for(let i=0;i<3;i++){
   let visited=b.flags&(1<<i);
   btn(703+i*141,422,115,43,visited?'重返飞檐':'去起跳点',()=>{
    if(!ok(z,k))return;enter(z,...dest(k),'ridge'+i+','+(visited?0:-1))
   },!base?'off':visited?'gold':'jade',15)
  }
  txt(base?'光点处二段跳。两侧可登高或乘索，清满三层后到天台迎战。':k>=5?'先从登高图找到本地秘境。':'沿主线开放此段后可前往。',460,490,16,cream);
  txt('战报按地图保存。经验碑仅本图三层猎场生效，持续六分钟。',460,520,15,muted);
  btn(161,567,257,48,'-　套装谱',()=>openPanel('regalia'),'normal');
  btn(439,567,167,48,'=　扎彩匠',()=>openPanel('craft'),'normal');
  btn(618,567,161,48,'.　登高图',()=>openPanel('climb'),'jade');
  const cost=60+z*10;
  btn(791,567,331,48,sec>0?'经验 +35%　剩 '+sec+' 秒':s.level>=60?'等级已满':!here?'到达本图后可立碑':'立经验碑　'+cost+' 铜钱',()=>{
   if(!here||s.gold<cost||sec>0||s.level>=60)return;
   const fn=()=>{if(s.gold<cost||sc.fells?.key!==key)return;s.gold-=cost;q.stone=[key,s.play+360];sound('lamp');toast('经验碑已立，猎场经验 +35%',gold);if(menu==='confirm')menu='fells';save()};
   if(q.stone&&q.stone[1]>s.play)confirmAction('另立经验碑会替换旧碑，确定迁移？',fn);else fn()
  },!here||sec>0||s.level>=60||s.gold<cost?'off':'gold',17)
 }
 function high(){return sc.fells&&G-p.y>sc.fells.base+115}
 function goal(){
   const f=sc.fells;if(!high())return goalText();
   const a=sc.platforms[f.at];
   if(f.keeper)return '守猎精英　·　'+side[f.keeper.site]+'峰天台';
   if(!a||a.row<0)return '向光点二段跳　·　两侧登高';
   return tiers[a.row]+'　·　'+BOOK[sc.zone].mobs[(Hunt.target(sc.zone)+a.row)%3]+'　·　F 乘索'
 }
 function crest(m){
   const x=m.x,y=m.y-133+Math.sin(live*4)*3;
   c.save();c.translate(x,y);
   for(let d of [-1,1]){
     c.save();c.scale(d,1);c.beginPath();c.moveTo(7,1);c.lineTo(39,-12);c.lineTo(31,-1);c.lineTo(18,5);c.lineTo(30,5);c.lineTo(13,10);c.closePath();c.fillStyle='#d55031';c.strokeStyle='#ffc468';c.lineWidth=1.7;c.fill();c.stroke();c.restore()
   }
   jewel(0,0,19,'#ffcc74');jewel(0,0,16,'#872b35');center('猎',0,0,15,cream,true);c.restore()
 }
 return {high,goal,crest,setup,tick,draw,sky,hud,valid,saveHere,near,kill,bonus,panel,open,reset}
})();



