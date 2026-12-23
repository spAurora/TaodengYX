'use strict';
function makeMap(z,r,b=0){return World.build(z,r,b)}
function enter(z,r,b=0,land=''){
  Haul.flush(s);clicks=[];menu='';keys={};notices=[];if(sc?.owner===s)World.saveHere();stats();let old=p;
 sc={owner:s,returns:[],wildKills:0,untilNext:24,...makeMap(z,r,b),id:4*z+r,mobs:[],shots:[],fx:[],sparks:[],floats:[],drops:[],marks:[],done:false,elapsed:0,down:0,elite:0,delay:0,lock:0,spawnTimer:0};
 Souls.init(sc);sc.lv=r===5?Math.min(88,4+Math.floor(s.tower*.85)):lvAt(z,r);sc.floor=s.tower+1;
 sc.goal=r===0?7+Math.min(3,Math.floor(z/3)):r===1?4:r===2?2:1;
 if(sc.road){
  sc.relic=['纸影','篾条','','红绳','当票','','军信','棉絮','','发辫','药包',''][z];
  sc.lv=z*4+b;sc.goal=[1,2,8][sc.road.rule]
 }
 if(r<3){
  sc.done=sc.rec.done;
  sc.down=sc.rec.down;sc.elite=(sc.rec.elite&1)+(sc.rec.elite>>1)
 }
 p={items20:s.gear.slots,style:s.style,look:s.look||0,x:World.landing(sc,land),y:G,vy:0,dir:1,run:false,air:false,jumps:0,job:s.job,combo:0,skill:0,attack:0,comboTm:0,stun:0,ifr:.9,hurt:false,hurtTm:0,dash:false,dashTm:0,dashCd:0,cd:Array(30).fill(0),potCd:old?.potCd||0,petCd:0,buffer:0,jumpBuffer:0,drop:0,hang:.1,fx:48,fy:G,chain:0,chainTm:0,rank:st.rank,ranks:s.gear.slots.map(i=>i.rank),tier:s.tier};
 p.fx=p.x-69;if(land==='right')p.dir=-1;
 sc.cam=clamp(p.x-(r===4?640:526),0,sc.width-W);
 if(r===3||r===5){
  addMob(r===3?Math.min(sc.width-550,p.x+845):1010,G,0,false,true);
  if(r===5&&sc.floor%5===0)addMob(1230,G,1,true,false);
  sc.quote=3;sound('boss')
 }else if(r<3){
  World.placeMobs();Shrine.setup()
 }
 Climb.setup(land);Fells.setup(land);Footholds.setup();if(r===14)Raid.setup();else if(r===11)Mine.setup();else if(r===10)Bamboo.setup();else if(r>=6&&r<10)setupPatrol(z,r);Wish18.setup();Ledge22.setup();
 if(r===4){s.hp=st.hp;s.mp=st.mp}else if(typeof land!=='number'){s.hp=Math.min(st.hp,s.hp+st.hp*.12);s.mp=Math.min(st.mp,s.mp+st.mp*.25)}
 if(r===15)Realm20.setup();if(r===16)Dojo20.setup();
 s.pos=[z,r>=6?4:r];fog=1;shake=0;hurtTint=0;stopTime=0;save();Online26.entered()
}
function addMob(x,y,idx=0,elite=false,boss=false,w=0,summon=false){
 let zone=sc.zone,kind=boss?zone:mobTypes[zone][idx],lv=sc.lv;
 let base=44+lv*12+lv**1.54*1.8;
 let hp=Math.round((s.hard?1.6:1)*base*(boss?12+zone*.52+(sc.room===5?sc.floor*.10:0):elite?3.4:summon?.55:1)*(idx===2?1.08:1));
 const m={x,y,home:x,gy:y,zone,kind,idx,lv,elite,boss,hp,max:hp,dir:-1,run:false,attack:0,air:false,hurt:false,hurtTm:0,stun:0,slow:0,burn:0,cd:rand(.65,1.45),seq:0,mode:0,aggro:false,rage:false,limit:w/2-20,phase:rand(0,6),summon,knock:0,
 name:boss?BOOK[zone].boss:(elite?'精英·':'')+BOOK[zone].mobs[idx]};
 Farm20.spawn(m);sc.mobs.push(m);return m
}
function float(x,y,msg,color='#ffeead',size=22){sc.floats.push({x,y,msg,color,size,t:0})}
function burst(x,y,color,n=8,v=160){
 for(let i=0;i<n;i++){let a=rand(0,Math.PI*2),u=rand(v*.2,v);
 sc.sparks.push({x,y,color,vx:Math.cos(a)*u,vy:Math.sin(a)*u-60,l:rand(.18,.52),r:rand(1.5,4)})}
}
function shakeIt(n){if(screenShake)shake=Math.max(n,shake)}
function loot(m){
 if(!Loot26.begin(m))return;
 let z=sc.zone,r=sc.room,lv=m.lv;
 let id=m.zone*4+(m.boss?3:m.idx);
 s.seen[id]=(s.seen[id]||0)+1;s.kills++;
 Souls.drop(sc,m);if(m.summon)return;Farm20.kill(s,m,sc);Lineage.kill(s,m,sc);Forage.kill(s,m,sc);Bounty18.kill(s,m,sc);Wish18.kill(s,m);
 if(!m.farm20&&m.ridge==null)World.record(m);Fells.kill(m);
 const prize=Hunt.kill(s,m,sc);if(prize)toast(prize,'#ffeaa2');
 const errand=Guild.kill(s,m,sc);if(errand)toast(errand,mint);
 const pair=Pairs.kill(s,m,sc);if(pair)toast(pair,mint);
 const shipment=Market.kill(s,m,sc);if(shipment)toast(shipment,'#ffe3a7');
 const vessel=Vessels.loot(s,m);if(vessel)toast(vessel,'#e3caff');
 let amount=m.boss?100+15*lv:m.elite?45+4*lv:6+lv,ore=m.boss?6:m.elite?2:Math.random()<.12?1:0;
 if(s.hard)amount=Math.round(amount*1.45);
 if((r<3||Climb.hidden(r))&&!m.summon&&!m.farm20){
  if(!m.elite&&!m.guard)sc.returns.push({at:sc.elapsed+(m.ridge!=null?rand(11,15):rand(18,24)),ridge:m.ridge,site:m.site,x:m.home,y:m.gy,idx:m.idx,w:Math.max(0,2*m.limit+40)});
  if(m.ridge==null)sc.wildKills++;
  if(m.bounty){amount+=180+12*lv;ore+=6;toast('悬赏已结　·　额外锻石 +6','#ffd97e')}
  if(!Loot26.replaying()&&sc.wildKills>=sc.untilNext&&p.y>=G-90){sc.untilNext+=24;let a=addMob(clamp(p.x+(p.x>sc.width/2?-290:290),90,sc.width-120),G,(m.idx+2)%3,true);a.hp*=2;a.max=a.hp;a.bounty=true;a.name='悬赏·'+BOOK[z].mobs[a.idx];toast('附近有悬赏精英出没！','#ffb756')}
 }
 const pots=Math.random()<.048||m.boss?(m.boss?3:1):0;
 let quality=-1;
 if(m.boss||m.elite||Math.random()<.105)quality=m.bounty?4:m.boss?(Math.random()<.23?4:3):m.elite?(Math.random()<.16?3:2):Math.floor(rand(0,2.4));
 Haul.toss(m,amount,ore,pots,Farm20.quality(m,quality));
 let xp=Math.ceil(Fells.bonus(m)*expNeed(Math.min(lv,60))*(m.boss?.86:m.elite?.19:.062)*clamp(1+(lv-s.level)*.12,.18,1.65));awardExp(xp);
 if(r===15)return Realm20.kill(m);if(r===14)return Raid.kill(m);
 if(m.boss&&sc.patrol){sc.shots=[];sc.marks=[];shakeIt(7);return}
 if(m.boss){sound('win');shakeIt(9);sc.delay=0;sc.done=true;sc.shots=[];sc.marks=[];for(let a of sc.mobs)a.hp=0;finishBoss();recap();return}
 if(!sc.done&&r<3&&goalMet())clearField();
 if(m.elite)save()
}
function goalMet(){
 if(sc.road)return sc.ward?sc.down>=8:sc.elite>=sc.goal&&sc.lamps.every(a=>a.open);
 return sc.room===0?sc.down>=sc.goal:sc.room===1?sc.down>=4&&sc.lamps.every(a=>a.open):sc.room===2?sc.elite>=2:sc.done
}
function clearField(){World.complete()}
function finishBoss(){
 if(sc.room===5){s.tower=Math.max(s.tower,sc.floor);s.gold+=100;s.ore+=3}
 else if(sc.id===s.clear){s.clear++;s.gold+=150;sc.first=true;let gift=Armory.quest(s,sc.zone,3);if(gift)toast(gift,gold)}
 s.hp=st.hp;s.mp=st.mp;save()
}
function recap(){
 let z=sc.zone,d=BOOK[z];sc.delay=0;
 if(sc.room===5){
    Victory.offer('百鬼楼　·　第 '+sc.floor+' 层',['守楼人：这一层的妖影散了。','额外获得 100 铜钱、3 块锻石。'+(sc.floor===100?'百层尽破，楼顶的风里传来一声铃响。':'继续上楼，迎战更强的守将。')],sc.floor===100?'返回城镇':'再上一层',()=>sc.floor===100?village(z):tower());return
 }
 Victory.offer('点亮第'+nums[z]+'盏灯　·　'+d.name,d.outro,z===11?'看结局':'下一章',()=>{
   if(z===11){say('上元散席　·　终',FINALE,'回桃花津',()=>village(0));return}
   World.goto(z+1,4,0,'return')
 });
}
function tower(){if(s.clear<4){toast('点亮第一盏引魂灯后开启');return}if(s.tower>=100){toast('百鬼楼已全部通关');return}enter((s.tower*7+3)%12,5)}
function retry(){let {zone,room,branch,post,rec}=sc;s.hp=st.hp;s.mp=st.mp;enter(zone,room,branch,room<3&&rec.post&&p.x>post-240?'post':'')}
function chest(){
 const b=sc.chest;if(!b||b.open)return;
 b.open=true;if(!sc.branch)s.chests[sc.id]=1;let d=BOOK[sc.zone];s.gold+=70+sc.lv*4;s.ore+=3;
 let name=Gear.drop(s,sc.lv,Math.random()<.35?3:2);sound('chest');burst(b.x,b.y-45,'#ffcc51',20);
 if(!sc.branch&&!s.side[sc.zone]){s.side[sc.zone]=1;toast('寻得「'+d.item+'」　按 Q 交还委托人','#ffdf88')}
 toast(name+'　·　锻石 +3');save()
}
function collect(z){
 let d=BOOK[z];if(s.side[z]!==1)return;
 s.side[z]=2;s.ore+=8;s.gold+=240;let name=Armory.quest(s,z,0)||'珍品已记入百器谱';sound('win');save();
 say('委托完成　·　'+d.side,[d.npc+'：'+d.thanks,'获得 '+name+'、240 铜钱和 8 块锻石。'],'收下谢礼',back)
}
function approach(){
 if(sc.room===15)return Realm20.near();if(sc.room===16)return null;
 if(sc.room===14)return Raid.near();
 const door=Fells.near()||Climb.near();if(door)return door;
 if(sc.room===4&&p.y<G-96||sc.climb&&p.y<G-416)return null;
 if(sc.room===11)return Mine.near()||World.approachHere();
 if(sc.room===10)return Bamboo.near();
 if(sc.room>4)return null;
 const visit=Feast.near()||(sc.room===4&&(After.near()||Bowl.near()));if(visit)return visit;
 let a=sc.lamps.find(v=>!v.open&&Math.abs(v.x-p.x)<72&&Math.abs(v.y-p.y)<88);
 if(a)return{label:sc.road?'拾'+sc.relic:'点灯',fn:()=>{a.open=true;sound('lamp');burst(a.x,a.y-74,'#ffd263',14);if(!sc.done&&goalMet())clearField();save()}};
 let b=sc.chest;
 if(b&&!b.open&&Math.abs(b.x-p.x)<78&&Math.abs(b.y-p.y)<88)return{label:'开宝箱',fn:chest};
 if(Shrine.near())return {label:'灯谜',fn:()=>openPanel('shrine')};
 if(sc.branch){const secret=Traces.near();if(secret)return secret}
 return World.approachHere()
}
function interact(){
 if(sc.result&&!(sc.room===3&&World.approachHere())){Victory.show();return}
 let o=approach();if(o){if(!Route26.interact(o))o.fn()}else if(sc.room===4&&p.y>G-90)openPanel('map');else if(sc.room<4)toast(goalText())
}
function goalText(){
 if(sc.room===15)return Realm20.goal();if(sc.room===16)return '按 F8 查看战报';
 if(sc.room===14)return Raid.goal();if(Climb.hidden(sc.room))return Climb.goal();
 if(sc.room===11)return Mine.goal();if(sc.room===10)return Bamboo.goal();if(sc.patrol)return patrolGoal();
 if(sc.room===4)return sc.zone?'西入怪谈 · 东出驿村 · M 舆图':'西入怪谈 · 东过石桥 · M 舆图';
 if(sc.done)return sc.room<3?'已完成　前往右侧光门 →':'引魂灯重新亮起';
 if(sc.road){
   if(sc.ward)return '除围灯妖 '+Math.min(sc.down,8)+'/8 · 橙色灯标';
   if(!sc.road.rule)return (sc.relic||'遗物')+' '+sc.lamps.filter(a=>a.open).length+'/3　领主 '+Math.min(sc.elite,1)+'/1';
   return '击败双生领主　'+sc.elite+' / 2'
 }
 switch(sc.room){
 case 0:return '击退山妖　'+Math.min(sc.down,sc.goal)+' / '+sc.goal;
 case 1:return '点灯 '+sc.lamps.filter(a=>a.open).length+'/3　退妖 '+Math.min(4,sc.down)+'/4';
 case 2:return '击败精英　'+sc.elite+' / 2';
 default:return '击败'+BOOK[sc.zone].boss
 }
}
function dash(){
 if(p.dashCd>0||p.stun>0||sc.delay>0)return;
 if(keys.KeyA||keys.ArrowLeft)p.dir=-1;else if(keys.KeyD||keys.ArrowRight)p.dir=1;
 p.dashLedge=null;p.dashTm=.154;p.dashV=1120;p.ifr=Math.max(.26,p.ifr);p.dashCd=1.15;sound('dash')
}
function potion(){
 if(p.potCd>0||sc.delay>0)return;
 if(!s.pots){toast('药已用完，按 6 去铁铺买药');return}
 if(s.hp>=st.hp&&s.mp>=st.mp){toast('气血和内力已满');return}
 s.pots--;s.hp=Math.min(st.hp,s.hp+st.hp*.45);s.mp=Math.min(st.mp,s.mp+st.mp*.25);p.potCd=4;burst(p.x,p.y-45,'#72ff99',14);sound('pot')
}
function nearest(x,y,range,dir=0){
 let best=null,d=range;
 for(let m of sc.mobs){if(m.hp<=0)continue;
 let a=m.x-x,b=m.y-(m.boss?68:34)-y,len=Math.hypot(a,b);
 if((!dir||a*dir>-26)&&len<d){d=len;best=m}}
 return best
}
function fire(i){
 if(Spell.cool(i)>0||(i>0&&Spell.shared()>0)||p.stun>0||p.attack&&p.attack<.72||p.dashTm>0)return false;
 let a=Spell.list()[i];if(!a)return false;if(i>=25&&!Spell.ready(i)){if(p.buffer>.175)toast(Spell.need(i));p.buffer=0;return false}if(s.level<a.unlock||s.mp<a.mp){if(p.buffer>.175)toast(s.level<a.unlock?a.unlock+' 级解锁':'内力不足，普攻可以回气');p.buffer=0;return false}
 if(!keys.KeyA&&!keys.KeyD&&!keys.ArrowLeft&&!keys.ArrowRight){let m=nearest(p.x,p.y-46,a.range+45);if(m)p.dir=Math.sign(m.x-p.x)||p.dir}
 p.combo=i?0:p.comboTm>0?(p.combo+1)%3:0;p.comboTm=.78;p.attack=.001;p.skill=i<4?i:a.type==='lunge'?1:a.type==='buff'?3:2;p.anim=i>3?(a.type==='buff'?.32:clamp(a.span*.65,.30,.54)):i?.36:Math.min(.31,a.cd);p.castDir=p.dir;Spell.commit(a);p.buffer=0;
 s.mp=Math.min(st.mp,s.mp-a.mp+(i?0:4));
 if(i<=3&&a.effect==='heal'){s.hp=Math.min(st.hp,s.hp+st.hp*.15);burst(p.x,p.y-46,'#92ffaa')}
 if(i>3||a.special24){Spell.start(a);if(sc.room!==16)Lineage.cast(s,i);return true}
 let e={...a,x:p.x,y:p.y,dir:p.dir,i,combo:p.combo,job:s.job,t:0,dur:a.type==='rain'?.85:a.type==='nova'?.64:a.type==='dash'?.24:p.anim,hit:false,damage:st.atk*a.mult*(i===0&&p.combo===2?1.35:1)};
 Tech23.begin(e);sc.fx.push(e);if(i){if(enabled)Resonance.cast({...e,id:i})}else sound('swing',s.job);if(sc.room!==16)Lineage.cast(s,i);
 if(a.type==='dash'){
  p.dashLedge=(sc.climb||sc.room===15)&&!p.air&&!keys.KeyA&&!keys.KeyD&&!keys.ArrowLeft&&!keys.ArrowRight?
   (sc.ground22||sc.platforms).find(q=>q.y===p.y&&p.x>=q.x-6&&p.x<=q.x+q.w+6):null;
  p.dashTm=.195;p.dashV=a.range/.195;p.ifr=Math.max(.3,p.ifr)}
 return true
}
function bolt(x,y,vx,vy,r,color,damage,job,i,effect,life,cast23=null){
 sc.shots.push({x,y,vx,vy,r,color,damage,job,i,effect,life,cast23,used:new Set()})
}
function resolveCast(e){
 if(e.type==='shot'){
  let y=e.y-44,m=nearest(e.x,y,e.range+35,e.dir),angle=m?Math.atan2(m.y-(m.boss?68:34)-y,Math.abs(m.x-e.x)+1):0;
  angle=clamp(angle,-.56,.56);
  for(let k=0;k<e.count;k++){let a=angle+(k-(e.count-1)/2)*.089;bolt(e.x+e.dir*22,y,e.dir*Math.cos(a)*900,Math.sin(a)*900,e.i?13:8,e.color,e.damage,e.job,e.i,e.effect,e.range/900,e.tech23?e:null)}
  return
 }
 for(const m of sc.mobs.slice()){
  if(m.hp<=0)continue;
  if(e.tech23){if(Tech23.inside(e,m,0))Spell.strike(e,m,e.damage);continue}
  // Automatic lineage follow-ups have their own damage and do not count as casts.
  const dx=(m.x-e.x)*e.dir,dy=m.y-e.y,r=m.boss?62:31;
  if(e.type==='nova'?Math.hypot(dx,dy*.84)<=e.range+r:dx>=-r-14&&dx<=e.range+r&&dy>-(e.type==='rain'?420:92)&&dy<(e.type==='rain'?155:m.boss?158:91))hit(m,e.damage,e.effect,e.dir,false,e.i)
 }
}
// Followers predict their own recovery and contact, but only the map leader owns monster HP.
function hit(m,base,effect,dir,dot=false,source=-1,bonus=null,cast=null){
 if(m.hp<=0)return;
 const net=window.Strike26?.begin(m,dot);
 if(net===false||(!net?.guest&&Feast.block(m,dot)))return;
 const reward=bonus?.tech23.gain;
 if(reward==='power')base*=1.15;
 base=Sigil20.before(m,base,effect,dir,dot);
 const roll=dot?1:Math.random(),crit=!dot&&roll<st.crit+(reward==='crit'?.15:0),superCrit=crit&&roll<st.crit*(Spell.has('edge')?.45:.16);
 const v=Math.max(1,Math.round(base*(m.fracture>0?1.18:1)*(superCrit?2.85:crit?1.78:1)*rand(.93,1.07)));
 if(!net?.guest)m.hp-=v;
 contact26(m,base,effect,dir,dot);
 if(effect==='drain')s.hp=Math.min(st.hp,s.hp+v*.12);
 if(!dot){
  p.chainTm=1.65;p.chain++;s.hp=Math.min(st.hp,s.hp+v*st.leech);
 }
 impact26(m,v,effect,dir,dot,source,s.job,crit,superCrit,false);
 if(bonus)Tech23.grant(bonus,m);
 Sigil20.after(m,v,crit,superCrit,dot);
 if(m.dummy){Dojo20.note(m,v,crit,superCrit,dot,source);return true}
 if(net)Strike26.record(net,m,v,effect,dir,dot,source,crit,superCrit,cast);
 if(!net?.guest)finishStrike26(m);
 return true
}
function contact26(m,base,effect,dir,dot){
 m.aggro=true;m.hurtTm=.105;
 if(effect==='burn'){m.burn=1.6;m.burnCd=.4;m.fire=base*.2}
 if(effect==='freeze'){m.chill=m.slow=2;if(!m.boss){m.stun=2;m.attack=0;m.knock=0}}
 if(effect==='bind'){m.slow=2;if(!m.boss){m.stun=1.25;m.attack=0}}
 if(effect==='slow')m.slow=2;
 if(effect==='shatter')m.fracture=4;
 if(effect==='stun'&&!m.boss){m.stun=1;m.attack=0}
 if(!dot&&!m.boss&&!m.elite&&!(m.chill>0))m.knock=dir*160
}
function impact26(m,v,effect,dir,dot,source,job,crit,superCrit,remote){
 if(!dot){
  m.hurt=true;
  Strike25.hit(m,job,source,effect,crit,superCrit,dir,remote);
  if(enabled&&(!remote||Math.abs(m.x-p.x)<820))Resonance.hit25(job,source,effect,crit,superCrit,dir);
 }
 if(crit)Impact.mark(m,v,superCrit);
 else{
  const y=m.y-(m.boss?166:m.elite?145:120),x=m.x+rand(-9,9);
  const f=m.lastFloat;
  if(f&&f.t<.18&&f.dot===dot&&f.hits<6){f.msg+=v;f.hits++;f.t=0;f.size=27;f.x=x;f.y=y}
  else{
   if(f&&f.t<.43&&Math.abs(f.y-y)<28)f.y=y-29;
   m.lastFloat={x,y,msg:v,dir,color:dot?'#ff924b':'#fff9de',size:24,t:0,dot,hits:1};
   sc.floats.push(m.lastFloat)
  }
 }
}
function finishStrike26(m){
 if(m.hp<=0){burst(m.x,m.y-46,m.boss?'#ffca4a':'#abffdc',m.boss?42:16,244);if(!m.boss)sound(m.elite?'elite':'mob');loot(m)}
}
function injure(dmg,dir){
 if(menu||p.ifr>0||p.dashTm>0||sc.done&&sc.room>=3||s.hp<=0)return;
 if(Spell.has('veil')&&Math.random()<.20){p.ifr=.42;float(p.x,p.y-92,'闪避',mint);return}
 const v=Math.max(2,Math.round(Math.max(dmg*.28,dmg-st.def)*(Spell.has('guard')?.75:1)*(p.guard18>s.play?.82:1)*rand(.94,1.06)));
 s.hp=Math.max(0,s.hp-v);p.ifr=.75;p.hurtTm=.26;p.stun=.105;p.x=clamp(p.x+dir*16,26,sc.width-26);
 shakeIt(7);hurtTint=.25;float(p.x,p.y-102,'−'+v,'#ff7964',29);sound('hurt');p.chain=0;
 if(s.hp<=0){s.deaths++;sound('lose');openPanel('dead')}
}


// 每位守灯人的起手顺序不同。红圈、扇形弹道、冲刺、唤妖、震地。
const patterns=[[0,2,1,0],[2,4,0,2],[1,3,2,1],[4,0,1,4],[3,1,0,3],[2,1,2,4],[0,0,2,3],[1,2,1,0],[4,0,4,2],[1,4,3,1],[3,0,1,4],[2,1,0,4,3,0]];
function startWind(m,aim=p){
 if(m.boss&&(sc.room===3||sc.room===5))return Boss23.start(m,aim);
 m.mode=m.boss?patterns[m.zone][m.seq%patterns[m.zone].length]:m.elite&&m.seq%2===1?2:m.idx===2?1:5;
 m.seq++;m.attack=.001;m.wind=(m.boss?1.16:.94)*(m.rage?.79:1);m.target=clamp(aim.x,36,sc.width-36);m.ty=aim.y;m.pre=m.x;m.run=false;
 if(m.mode===0){
  for(let i=-1;i<=1;i++)if(!i||m.rage||m.zone>4)sc.marks.push({x:m.target+i*218,y:m.ty,r:88,age:0,dur:m.wind*.66,dmg:power(m)*1.16})
 }
 if(m.boss)sound('warn',m.mode)
}
function power(m){return (s.hard?1.4:1)*(15+2.75*m.lv)*(m.boss?1.5:m.elite?1.3:1)*(m.rage?1.16:1)*Farm20.power(m)}
function launch(m){
 let y=m.y-(m.boss?75:36),d=power(m),dir=m.dir;
 switch(m.mode){
  case 1:{
   let count=m.boss?(m.rage?7:5):m.elite?3:1;
   const slope=Math.atan2(m.ty-40-y,Math.max(42,Math.abs(m.target-m.x)));
   for(let j=0;j<count;j++){let a=slope+(j-(count-1)/2)*.235,v=m.boss?382:306;bolt(m.x,y,dir*v*Math.cos(a),v*Math.sin(a),m.boss?15:10,m.rage?'#ff5036':'#ff9152',d,5,m.mode,'none',2.4)}
   break
  }
  case 3:if(sc.mobs.length<7)for(let i of [-1,1]){const x=clamp(m.x+150*i,66,sc.width-66);addMob(x,G,i+1,false,false,0,true);burst(x,G-45,'#ff8b6b',15)}break;
  case 4:for(let i of [-1,1])bolt(m.x,G-22,i*(m.rage?550:418),0,22,'#ff7448',d*1.22,5,4,'none',3.6);burst(m.x,G,'#ff7754',26,280);shakeIt(6);break;
  case 5:if(Math.abs(m.x-p.x)<92&&Math.abs(m.y-p.y)<76&&(p.x-m.x)*dir>-24)injure(d,dir);burst(m.x+dir*49,y,'#ff914d',5);break;
 }
}
function ai(m,dt){
 if(m.hp<=0)return;
 m.hurtTm-=dt;m.hurt=m.hurtTm>0;m.stun-=dt;m.slow-=dt;if(m.chill>0)m.chill-=dt;if(m.fracture>0)m.fracture-=dt;m.cd-=dt;
 if(m.burn>0){m.burn-=dt;m.burnCd-=dt;if(m.burnCd<=0){m.burnCd=.47;hit(m,m.fire,'none',0,true);if(m.hp<=0)return}}
 if(m.dummy)return;
 const aim=window.Strike26?.target(m)??p;
 let dx=aim.x-m.x,dy=aim.y-m.y,dist=Math.abs(dx),face=dx>=0?1:-1;
 if(m.boss&&m.hp<m.max*.5&&!m.rage){m.rage=true;burst(m.x,m.y-68,'#ff4532',28,270);toast(m.name+' 进入狂怒！','#ff9b75')}
 if(!m.boss&&(dist>880||Math.abs(dy)>580)){m.aggro=false;m.attack=0;return}
 if(m.knock){m.x+=m.knock*dt;m.knock*=Math.exp(-dt*13)}
 if(m.stun>0){m.run=false;return}
 if(m.art23)return Boss23.step(m,dt);
 const slow=m.slow>0?.52:1;
 if(m.attack){
  let was=m.attack;m.attack+=dt/m.wind;
  if(was<.66&&m.attack>=.66)launch(m);
  if(m.mode===2&&m.attack>=.66){
    m.x=clamp(m.pre+m.dir*(m.boss?390:180)*Math.min(1,(m.attack-.66)*3.7),44,sc.width-44);
    if(Math.abs(m.x-p.x)<(m.boss?89:61)&&Math.abs(m.y-p.y)<(m.boss?110:73))injure(power(m),m.dir)
  }
  if(m.attack>=1){m.attack=0;m.cd=m.boss?(m.rage?.55:.92):rand(.8,1.6)}
  return
 }
 if(m.boss||dist<320&&Math.abs(dy)<115)m.aggro=true;
 if(m.aggro){
  m.dir=face;
  let reach=m.boss?630:m.idx===2?330:68;
  m.run=dist>reach*.71;
  if(m.run)m.x+=face*(m.boss?158:m.elite?116:85)*slow*dt;
  if(m.cd<=0&&dist<reach&&(m.boss||m.idx===2||Math.abs(dy)<74))startWind(m,aim)
 }else{
  let want=m.home+Math.sin(live*1.05+m.phase)*Math.min(m.limit>0?m.limit:102,102);
  m.dir=want>m.x?1:-1;m.run=Math.abs(want-m.x)>1.5;if(m.run)m.x+=44*m.dir*dt
 }
 m.x=m.limit>0?clamp(m.x,m.home-m.limit,m.home+m.limit):clamp(m.x,40,sc.width-40)
}
function move(dt){
 for(let key of ['dashCd','dashTm','ifr','hurtTm','stun','petCd','potCd','jumpBuffer','hang','drop','buffer','comboTm','chainTm'])p[key]-=dt;
 if(p.chainTm<0)p.chain=0;
 p.cd[0]=Math.max(0,p.cd[0]-dt);
 p.dash=p.dashTm>0;p.hurt=p.hurtTm>0;p.tier=s.tier;p.rank=st.rank;p.ranks=s.gear.slots.map(i=>i.rank);p.awake=s.eyeUntil>s.play;
 if(p.attack){p.attack+=dt/p.anim;if(p.attack>=1)p.attack=0}
 let dir=+(!!(keys.KeyD||keys.ArrowRight))-(!!(keys.KeyA||keys.ArrowLeft));
 p.run=!!dir&&!p.dash&&p.stun<=0;
 if(p.run)p.dir=dir;
 if(p.jumpBuffer>0&&p.stun<=0){
  if((keys.KeyS||keys.ArrowDown)&&p.y<G-1&&!p.air){
   p.drop=.17;p.y+=4;p.jumpBuffer=0;p.air=true;p.hang=0
  }else if(p.hang>0||p.jumps<2){
   Jump23.launch()
  }
 }
 if(p.dash){
  if(dir)p.dashLedge=null;
  p.x+=p.dir*p.dashV*dt;
  const q=p.dashLedge;if(q)p.x=clamp(p.x,q.x+7,q.x+q.w-7)
 }
 else if(p.run){
  p.stride=!p.attack&&p.lastDir===dir?(p.stride||0)+dt:0;p.lastDir=dir;
  const factor=(sc.room<=4||sc.room===11||Climb.hidden(sc.room))&&p.y>G-86?1+clamp((p.stride-.48)*1.1,0,sc.room===3?.22:sc.room===4?1.15:.78):1;
  p.x+=dir*st.speed*factor*dt*(p.attack&&!p.air?.76:1)
 }else if(!p.dash)p.stride=0;
 p.x=clamp(p.x,30,sc.width-32);
 let prev=p.y;
 if(!p.dash){p.vy=Math.min(1130,p.vy+2000*dt);p.y+=p.vy*dt}
 let floor=G;
 if(p.drop<=0&&p.vy>=0)for(let a of (sc.ground22||sc.platforms))if(p.x>a.x-6&&p.x<a.x+a.w+6&&prev<=a.y+.01)floor=Math.min(floor,a.y);
 if(p.y>=floor&&p.vy>=0){
  if(p.air&&p.vy>545){sound('land');burst(p.x,floor,'#fff5db',5,72)}
  p.y=floor;p.air=false;p.hang=.10;p.jumps=0;p.vy=0
 }else p.air=true;
 if(sc.delay<=0){
  Spell.input()
 }
 Haul.hunt(dt);
 if(p.petCd<0&&sc.room!==4){
  let m=nearest(p.fx,p.fy-36,345);
  if(m){let a=Math.atan2(m.y-(m.boss?75:33)-p.fy+36,m.x-p.fx);bolt(p.fx,p.fy-36,Math.cos(a)*588,Math.sin(a)*588,10,'#ffbf66',st.atk*st.pet,4,1,'none',.92);p.petCd=1.42}
 }
 sc.cam+= (clamp(p.x-(sc.room===4?640:526),0,sc.width-1280)-sc.cam)*(1-Math.exp(-dt*9));Climb.follow(dt);Jump23.advance(dt)
}
function projectiles(dt){
 for(let e of sc.fx){
  if(e.t<1&&e.t+dt/e.dur>=1)Luster27.finish(sc,e);
  e.t+=dt/e.dur;if(e.tech){Spell.pulse(e);continue}
  if(!e.hit&&e.t>=(e.tech23?.times[0]??(e.type==='rain'?.43:.26))){e.hit=true;resolveCast(e)}
 }
 for(let b of sc.shots){
  if(menu==='dead'||s.hp<=0)return;
  if(b.remote26||b.life<=0)continue;
  b.life-=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;
  if(b.job===5){
   if(Math.abs(b.x-p.x)<22+b.r&&Math.abs(b.y-p.y+42)<38+b.r){injure(b.damage,Math.sign(b.vx));b.life=0}
  }else for(let m of sc.mobs){
   if(m.hp<=0||b.used.has(m))continue;
   if(Math.abs(m.x-b.x)<(m.boss?58:29)+b.r&&Math.abs(m.y-b.y-(m.boss?72:34))<(m.boss?67:35)+b.r){
    b.used.add(m);
    if(b.cast23)Spell.strike(b.cast23,m,b.damage);
    else hit(m,b.damage,b.effect,Math.sign(b.vx),false,b.job<4?b.i:-1);
    if(b.job<4)sc.fx.push(FX.contact(b,m));if(b.effect!=='pierce'){b.life=0;break}
   }
  }
 }
 for(let a of sc.marks){
  if(a.remote26)continue;
  a.age+=dt;if(a.age>a.dur&&!a.hit){a.hit=true;burst(a.x,a.y-35,'#ff563c',26,250);shakeIt(5);if(Math.abs(p.x-a.x)<a.r&&Math.abs(p.y-a.y)<110)injure(a.dmg,p.x>a.x?1:-1)}
 }
 sc.shots=sc.shots.filter(b=>b.life>0);sc.marks=sc.marks.filter(a=>a.age<a.dur+.29);
 sc.fx=sc.fx.filter(a=>a.t<1)
}
function tick(dt){
 if(!s||screen!=='game'||menu||Online26.stall())return;
 if(stopTime>0){stopTime-=dt;return}
 live+=dt;s.play+=dt;sc.elapsed+=dt;statsAge+=dt;
 if(statsAge>1)stats();
 shake=Math.max(0,shake-dt*28);hurtTint=Math.max(0,hurtTint-dt);
 s.mp=Math.min(st.mp,s.mp+dt*(Spell.has('spring')?18:6));if(sc.room===4)s.hp=Math.min(st.hp,s.hp+dt*st.hp*.25);
 if(sc.delay>0){sc.delay-=dt;if(sc.delay<=0){recap();return}}
 const following=Online26.follower();
 move(dt);Fells.tick();World.tickPost();
 if(following){Swarm26.tick(dt);Route26.tick(dt)}else
 for(let m of sc.mobs){if(sc.room===7||sc.room===8)runGuard(m,dt);else ai(m,dt);if(m.limit>0&&m.gy<G)m.x=clamp(m.x,m.home-m.limit,m.home+m.limit)}
 if(menu)return;
 projectiles(dt);if(menu)return;Souls.tick(sc,p,s,st,dt,absorbing());sc.mobs=sc.mobs.filter(m=>m.hp>0);
 if(!following){
 if(sc.patrol&&!menu&&!sc.done)updatePatrol(dt);if(sc.room===10&&!menu)Bamboo.tick(dt);if(sc.room===14&&!menu)Raid.tick(dt);if(!menu){if(sc.room===15)Realm20.tick(dt);if(sc.room===16)Dojo20.tick(dt);Farm20.tick(dt)}
 }else if(sc.room===16&&!menu)Dojo20.tick(dt);
 if(sc.room<3||Climb.hidden(sc.room)){
   if(sc.room<3&&!sc.road&&sc.elapsed>5.4&&p.x>860&&!sc.spoke){sc.spoke=true;sc.words=4.6}
   sc.words=Math.max(0,(sc.words||0)-dt);
   if(!following)for(let i=sc.returns.length-1;i>=0;i--){let v=sc.returns[i];if(v.at>sc.elapsed)continue;
    let a=addMob(v.x,v.y,v.idx,false,false,v.w);a.ridge=v.ridge;a.site=v.site;a.cd=1.75;sc.returns.splice(i,1);if(Math.abs(p.x-v.x)<700)burst(v.x,v.y-30,'#9af6ee',10)
   }
 }
 for(let a of sc.sparks){a.x+=a.vx*dt;a.y+=a.vy*dt;a.vy+=525*dt;a.l-=dt}
 Haul.tick(dt);Scroll18.tick(dt);
 for(let f of sc.floats){f.t+=dt;f.y-=dt*83}
 sc.floats=sc.floats.filter(a=>a.t<.87);sc.sparks=sc.sparks.filter(a=>a.l>0)
}



