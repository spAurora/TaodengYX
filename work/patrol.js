'use strict';
let patrolZ=0;
const circuits=['飞檐追信','小鬼过桥','守夜长明','双影会武'];
const circuitInfo=['二段跳收齐 12 封信，避开地火。','护送豆儿走过长桥，沿途击退拦路妖。','守住中央石灯，拦截两侧的五波山妖。','接连战胜两位守灯人，留意脚下的地火。'];
function patrolPanel(){
 let z=patrolZ,letter=LETTERS[z],flags=s.lit[z]||0,n=0;for(let i=0;i<4;i++)if(flags>>i&1)n++;
 frame('夜巡 · 河灯寄书','完成当地四项差事，拼回一封家书');
 chapterTabs(z,j=>patrolZ=j);
 box(165,205,441,410,'#0c2732','#537771',10);
 for(let j=0;j<4;j++){
  const y=231+j*96,on=flags&(1<<j),best=s.record[4*z+j];
  txt(circuits[j],184,y+6,21,on?mint:gold,'left',true);
  txt(on?(Number.isFinite(best)?'已收录  '+best+' 秒':'已收录'):'第 '+nums[j]+' 页',300,y+6,15,muted);
  txt(circuitInfo[j],184,y+39,15,cream);
  btn(483,y-10,100,36,on?'重温':'出发',()=>enter(z,6+j),on?'normal':'gold',16);
  if(j<3)line(185,y+70,582,y+70,'#416368')
 }
 box(623,205,490,410,grad(0,205,610,'#fff0c8','#e0c293'),'#f9da99',10);
 box(631,213,474,394,null,'#a47e4a',8);
 brush(letter.title,868,252,32,'#783927');center(letter.from+'  寄给  '+letter.to,868,294,16,'#80563b',true);
 rule(653,317,430,'#9e7248');
 if(!n)txt(letter.brief,653,365,17,'#4d3228','left',false,sans,0,425);
 for(let j=0;j<4;j++){
  let y=356+j*42;
  if(flags&(1<<j))txt(letter.body[j],650,y,17,'#3e2d26','left',false,sans,0,431);
  else if(n)txt('〔 还差「'+circuits[j]+'」这一页 〕',650,y,15,'#946e4e');
  line(651,y+18,1082,y+18,'#a779443f')
 }
 if(n===4)txt(letter.reply,649,538,17,'#93362b','left',true,sans,0,436);
 else if(!n)center('夜巡得信页，集齐后可读到回信。',868,508,16,'#86603c');
 center(BOOK[z].name+'　·　推荐 '+(z*4+4)+' 级　·　已找回 '+n+'/4 页',868,578,16,'#693e25',true)
}
function setupPatrol(z,r){
 let mode=r-6;sc.lv=z*4+4;sc.patrol=true;sc.hazards=[];sc.pages=[];sc.wave=0;sc.protect=100;sc.grace=0;sc.next=1;sc.trap=2.3;
 sc.goal=mode===0?12:mode===1?1:mode===2?5:2;
 if(mode===0||mode===1){
   sc.width=mode===0?4140:3720;sc.platforms=[];sc.gate=sc.width-90;
   const forms=[[1,2,1,0,1,2,1,2,0,1,2,1],[0,1,2,1,2,0,1,1,2,1,2,0],[1,2,2,1,0,1,2,1,2,1,0,1],[1,0,1,2,1,2,1,0,1,2,1,2]];
   for(let j=0;j<12;j++){
    let k=forms[z%4][j],x=342+j*307,y=G-k*131-(k?8*Math.sin(z+j):0);
    if(mode===0){
     if(k)sc.platforms.push({x:x-94,y,w:188});
     sc.pages.push({x,y:y-43,got:false});
     if(k===2)sc.platforms.push({x:x-191,y:y+129,w:125})
    }else if(j%2===0)sc.platforms.push({x:x-101,y:G-132,w:202});
   }
   if(mode===1){sc.kidX=149;sc.group=0}
   if(mode===0)sc.limit=65-Math.min(18,z*1.5)
 }else if(mode===2){
   sc.width=1480;sc.platforms=[{x:288,y:453,w:211},{x:981,y:453,w:211}];
   p.x=650;p.fx=570;sc.cam=100
 }else{sc.wave=1;patrolBoss(z)}
}
function patrolBoss(z){
 let a=addMob(p.x>sc.width/2?260:sc.width-260,G,0,false,true);
 a.zone=z;a.kind=z;a.name=BOOK[z].boss;a.hp=a.max=Math.round(a.max*.84);a.aggro=true;sc.spawned=true;sound('boss')
}
function patrolGoal(){
 switch(sc.room){
  case 6:return '书信 '+sc.down+'/12　剩余 '+Math.max(0,Math.ceil(sc.limit-sc.elapsed))+' 秒';
  case 7:return '护送豆儿 '+Math.min(100,Math.floor(sc.kidX/sc.gate*100))+'%　平安 '+Math.ceil(sc.protect);
  case 8:return '第 '+sc.wave+'/5 波　灯火 '+Math.ceil(sc.protect)+'%';
  case 9:return '守灯人 '+Math.min(2,sc.down)+'/2　避开地火'
 }
}
function runGuard(m,dt){
 if(m.hp<=0)return;
 let x=sc.room===7?sc.kidX:sc.width/2,d=x-m.x;
 m.hurtTm-=dt;m.hurt=m.hurtTm>0;m.stun-=dt;m.slow-=dt;
 if(m.burn>0){m.burn-=dt;m.burnCd-=dt;if(m.burnCd<=0){m.burnCd=.47;hit(m,m.fire,'none',0,true);if(m.hp<=0)return}}
 if(m.stun>0)return;
 m.dir=Math.sign(d)||1;m.run=Math.abs(d)>50;
 m.x+=m.knock*dt;m.knock*=Math.exp(-dt*13);
 if(m.run)m.x+=m.dir*(m.elite?69:91)*(m.slow>0?.51:1)*dt;
 if(Math.abs(d)<76){
  m.attack+=dt*.94;
  if(m.attack>=.86){m.attack=.005;sc.protect=Math.max(0,sc.protect-(m.elite?12:6));sound('hurt');burst(x,G-64,'#ff7b5a');if(Math.abs(p.x-x)<95&&p.y>G-90)injure(power(m),m.dir)}
 }else m.attack=0
}
function updatePatrol(dt){
 let r=sc.room,z=sc.zone;sc.next-=dt;sc.trap-=dt;
 if(r===6){
  for(let a of sc.pages)if(!a.got&&(Math.abs(a.x-p.x)<51&&Math.abs(a.y-p.y+42)<67||window.Route26?.near(a.x,a.y+42,51,67))){
   a.got=true;sc.down++;burst(a.x,a.y,'#ffdd71',16);sound('chest');float(a.x,a.y-45,sc.down+'/12',gold)
  }
  if(sc.down>=12){patrolResult(true);return}
  if(sc.elapsed>sc.limit){patrolResult(false,'更鼓响了，还有书信飘在半空。');return}
 }
 if(r===6||r===9){
  if(r===9&&sc.down>=2){patrolResult(true);return}
  if(sc.trap<=0){
    sc.trap=r===6?1.84:3.1;
    let x=clamp(p.x+(r===6?Math.sign(p.dir)*103:0),50,sc.width-50);
    sc.hazards.push({x,y:p.y,r:r===6?57:93,t:0})
  }
  for(let a of sc.hazards){a.t+=dt*.7;if(a.t>.6&&a.t<.9&&Math.abs(p.x-a.x)<a.r+12&&Math.abs(p.y-a.y)<83)injure(st.hp*.27+st.def,1)}
  sc.hazards=sc.hazards.filter(a=>a.t<1);
  if(r===9){
   if(sc.down===1&&sc.wave===1&&sc.spawned){sc.wave=2;sc.next=1.85;sc.spawned=false;toast('第二位守灯人就要现身！');s.hp=Math.min(st.hp,s.hp+.25*st.hp)}
   if(sc.down===1&&!sc.spawned&&sc.next<=0)patrolBoss((z+5)%12)
  }
 }else if(r===7){
  if(sc.protect<=0){patrolResult(false,'豆儿吓得躲了起来，陪他再走一回吧。');return}
  if((Math.abs(p.x-sc.kidX)<440||window.Route26?.near(sc.kidX,G,440,700))&&!sc.mobs.some(a=>Math.abs(a.x-sc.kidX)<77))sc.kidX+=114*dt;
  if(sc.kidX>=sc.gate){patrolResult(true);return}
  if(sc.kidX>=140+sc.group*647&&sc.group<6){
   for(let i=0;i<3;i++)addMob(clamp(sc.kidX+(i===2&&sc.group%2?-320:362+i*103),70,sc.width-50),G,(sc.group+i)%3,i===1&&sc.group%3===2);
   sc.group++
  }
 }else if(r===8){
   if(sc.protect<=0){patrolResult(false,'石灯熄了。下次试试先守住灯座两侧。');return}
   if(!sc.mobs.length&&sc.next<=0){
    if(sc.wave>=5){patrolResult(true);return}
    sc.wave++;sc.next=2.5;toast('第 '+sc.wave+' 波　·　守住石灯！');
    for(let i=0;i<3+Math.min(3,sc.wave);i++){
     let j=i*46+52,x=i%2?j:sc.width-j;
     addMob(x,G,(sc.wave+i)%3,i===0&&sc.wave>=3)
    }
   }
 }
}
function patrolResult(win,reason){
 if(sc.done)return;
 sc.done=true;sc.patrolWon=win;const z=sc.zone,k=sc.room-6,id=z*4+k,sec=Math.ceil(sc.elapsed);
 if(win){
  let first=!(s.lit[z]&(1<<k));s.lit[z]=(s.lit[z]||0)|(1<<k);
  s.record[id]=Math.min(s.record[id]||Infinity,sec);
  let n=first?260:80;s.gold+=n;s.ore+=first?6:2;const prize=Gear.drop(s,Math.min(60,Math.max(sc.lv,s.level)),first?4:2);
  awardExp(Math.ceil(expNeed(sc.lv)*(first?.45:.14)));sound('win');
  if(sc.room===9){Victory.offer(circuits[k]+'　·　'+sec+' 秒',[LETTERS[z].body[k],'获得 '+prize+'、'+n+' 铜钱和 '+(first?6:2)+' 块锻石。'],'翻看家书',()=>{village(z);openPanel('patrol')});return}
  say(circuits[k]+'　·　'+sec+' 秒',[LETTERS[z].body[k],'获得 '+prize+'、'+n+' 铜钱和 '+(first?6:2)+' 块锻石。'],'翻看家书',()=>{village(z);openPanel('patrol')},'回镇');dialog.altFn=()=>village(z)
 }else{sound('lose');say('夜巡未竟',[reason,'这次收集的装备和经验仍会保留。'],'再试一次',()=>retry(),'回镇');dialog.altFn=()=>village(z)}
 s.pos=[z,4];save()
}
function patrolObjects(){
 let r=sc.room;
 if(r===6){
  for(let a of sc.pages)if(!a.got&&a.x>sc.cam-50&&a.x<sc.cam+1330)Seal.page(c,a.x,a.y,live)
 }
 if(r===7||r===8){
  let x=r===7?sc.kidX:sc.width/2;
  shadow(x,G,32);
  if(r===7){Seal.kid(c,x,G,live);FX.gate(c,sc.gate,G,true,live)}
  else Seal.ward(c,x,G,live,sc.protect/100);
  let y=r===7?G-106:G-159;
  bar(x-45,y,90,12,sc.protect/100,'#80ffbb','#23995a');
  banner(r===7?'豆儿':'守夜灯',x,y-21,mint)
 }
 for(let a of sc.hazards)Seal.hazard(c,a.x,a.y,a.r,a.t,live)
}
function patrolNotes(){
 if(sc.elapsed<4)banner(circuitInfo[sc.room-6],640,202,gold,17);
 if(sc.room===7&&Math.abs(p.x-sc.kidX)>430)banner(sc.kidX<p.x?'← 往左回到豆儿身边，陪他走':'别走散啦，靠近豆儿 →',640,254,gold,17);
 if(sc.room===6){
  let a=sc.pages.filter(a=>!a.got).sort((u,v)=>Math.abs(u.x-p.x)-Math.abs(v.x-p.x))[0];
  if(a&&a.x<p.x-170)banner('← 后面还落了信！',183,226,gold);
  line(977,98,1236,98,'#68928b',3);
  for(let a of sc.pages)if(!a.got)jewel(977+259*a.x/sc.width,98,5,gold);
  ellipse(977+259*p.x/sc.width,98,5,5,'#fff')
 }
}

