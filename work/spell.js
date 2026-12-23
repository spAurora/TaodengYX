'use strict';
const Spell=(()=>{
 const keys=['K','L','I','6','7','8','9','0'],codes=keys.map(k=>k>='0'&&k<='9'?'Digit'+k:'Key'+k);
 const initial=[[1,2,3,4,5,21,6,7],[4,5,8,9,10,11,12,13],[14,15,16,17,18,19,20,24]];
 const buffTips={fury:'攻击 +22%',guard:'减伤 25%',haste:'移速 +54',focus:'暴击率 +16%',edge:'暴击升杀率 45%',spring:'每秒多回 12 内力',blood:'吸血 +6%',veil:'闪避 20%'};
 // Seconds by spell id, independent of its hotkey or page. J keeps its own attack interval.
 const recovery=[0,1.2,2.2,2.6,1,1.1,1.2,1.4,1.5,1.6,1.6,1.7,1.9,2,2.2,2.6,3,3.4,4.2,4.8,6,8,10,12,14,2.4,3,4,5,8];
 // Independent spell timers plus a short interval between two different active casts.
 const gap=.5;
 function shared(){const r=(s.spells?.next22||0)-s.play;return r>1e-6?r:0}
 function duration(a){return a.id===0?a.cd:recovery[a.id]||0}
 function valid(d){
  const a=d.spells;if(a===undefined)return true;
  const int=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
  if(a?.next22!==undefined&&(!Number.isFinite(a.next22)||a.next22<0||a.next22>d.play+gap+.001))return false;
  if(a?.until21!==undefined&&(!Array.isArray(a.until21)||a.until21.length!==recovery.length||
   !a.until21.every((v,i)=>Number.isFinite(v)&&v>=0&&v<=d.play+recovery[i]+.001)))return false;
  return !!a&&int(a.page,0,2)&&Array.isArray(a.bars)&&a.bars.length===3&&a.bars.every(b=>Array.isArray(b)&&b.length===8&&new Set(b).size===8&&b.every(v=>int(v,1,29)&&Scroll18.allowed(d,v)))&&
  Array.isArray(a.until)&&a.until.length===4&&a.until.every(v=>Number.isFinite(v)&&v>=0&&v<=d.play+100)
 }
 function state(){return s.spells??={page:0,bars:initial.map(a=>a.slice()),until:[0,0,0,0]}}
 function page(){return state().page}
 function bar(){return state().bars[page()]}
 function clearSchool(d){
  if(!d.spells)return;
  for(const b of d.spells.bars)for(let i=0;i<8;i++)if(b[i]>=25){
   b[i]=[1,4,5,21,6,7,2,3,8,9,10,11,12,13,14,15,16,17,18,19,20,22,23,24].find(v=>!b.includes(v))
  }
  if(p)p.buffer=0
 }
 function ready(id){return Scroll18.allowed(s,id)&&list()[id]?.unlock<=s.level}
 let lastS=null,book=null,tag='';
 function list(){
  const key=[s.job,s.tier,s.level,Scroll18.rank(s),Mastery20.token(s),s.lineage?.path,s.lineage?.r?.join(),s.arts?.r?.join()].join('/');
  if(lastS!==s||key!==tag){
   book=Codex17.list(s).concat(School.list(s));lastS=s;tag=key;
   for(const a of book)if(a.id>3){
    Lineage.modify(s,a);
    if(a.id===29){const extra=Math.max(0,Scroll18.rank(s)-1);a.mult*=1+.08*extra;a.mp=Math.max(1,a.mp-2*extra)}
   }
   for(const a of book){
    a.cd=duration(a);Arts.applyBase(s,a);Mastery20.modify(s,a);
    if(a.type==='buff')a.desc=buffTips[a.effect]+' · '+a.span+' 秒'
   }
  }
  return book
 }
 function set(i,id){
  if(!Number.isInteger(i)||i<0||i>=8||!Number.isInteger(id)||id<1||!ready(id))return false;
  const b=bar(),j=b.indexOf(id);
  if(j>=0)b[j]=b[i];b[i]=id;save();return true
 }
 function switchTo(n){
  if(n<0||n>2||!Number.isInteger(n))return;
  state().page=n;p.buffer=0;for(const k of codes)delete keysDown()[k];
  p.lastHeld=-1;save();if(!menu)toast('招式 · 第 '+(n+1)+' 页',mint)
 }
 function cool(id){
  if(!id)return Math.max(0,p.cd[0]);
  const seconds=(s.spells?.until21?.[id]||0)-s.play;
  return seconds>1e-6?seconds:0
 }
 function commit(a){
  if(!a.id){p.cd[0]=a.cd;return}
  if(!a.cd)return;
  const timers=state().until21??=Array(recovery.length).fill(0);
  state().next22=s.play+gap;timers[a.id]=s.play+a.cd
 }
 function active(){
  if(!s?.spells)return [];
  const a=[];s.spells.until.forEach((end,i)=>{if(end>s.play)a.push(list()[21+i])});return a
 }
 function has(kind){return !!s?.spells?.until.some((v,i)=>v>s.play&&list()[21+i].effect===kind)}
 function amend(st){
  if(!s?.spells)return;
  for(const a of active()){
   if(a.effect==='fury')st.atk=Math.round(st.atk*1.22);
   if(a.effect==='focus')st.crit=Math.min(.96,st.crit+.16);
   if(a.effect==='haste')st.speed+=54;
   if(a.effect==='blood')st.leech+=.06;
  }
 }
 function resetBar(){state().bars[page()]=initial[page()].slice();save()}
 function cast(id){
  if(menu||!p||sc.delay>0)return false;
  p.pending=id;p.buffer=.30;return fire(id)
 }
 function input(){
  if(p.buffer>0&&fire(p.pending))return;
  if(p.attack&&p.attack<.72||p.stun>0||p.dashTm>0)return;
  const b=bar(),keyState=keysDown(),lock=shared();let soon=Infinity;
  for(let n=1;n<=8;n++){
   let slot=((p.lastHeld??-1)+n)%8;
   const id=b[slot];
   if(!keyState[codes[slot]]||id>=21&&id<25)continue;
   const wait=Math.max(cool(id),lock);
   if(wait>0){
    if(ready(id)&&s.mp>=list()[id].mp)soon=Math.min(soon,wait);
    continue
   }
   if(fire(id)){p.lastHeld=slot;return}
  }
  // Only J requests a basic attack. Don't let an automatic swing delay the next held skill.
  if(keyState.KeyJ&&soon>Math.min(.31,list()[0].cd)*.72)fire(0)
 }
 function key(k){
  const slot=codes.indexOf(k);
  if(slot<0&&k!=='KeyJ')return false;
  p.pending=slot<0?0:bar()[slot];p.buffer=.30;p.lastHeld=slot;return true
 }
 function start(a){
  const id=a.id,dir=p.dir,x=p.x,y=p.y,range=a.range;
  const e={...a,x,y,dir,job:s.job,t:0,i:id,tech:true,dur:a.type==='buff'?.70:a.span,damage:st.atk*a.mult,targets:[],next:0,
   cx:clamp(x+range*.60*dir,35,sc.width-35),cy:y,radius:range*.46};
  if(a.type==='buff'){
    state().until[id-21]=s.play+a.span;
    stats();float(x,y-130,a.name+'  '+a.span+'秒',a.color,20);save()
  }else if(a.type==='arc'){
    let from={x,y};const ring=[];
    for(let k=0;k<a.count;k++){
      let pick=null,dist=Infinity;
      for(const m of sc.mobs){
       if(m.hp<=0||Math.abs(m.x-x)>range*1.55||Math.abs(m.y-y)>330)continue;
       const d=Math.hypot(m.x-from.x,(m.y-from.y)*1.07);
       if(d>(k?Math.min(380,range):range))continue;
       const score=d+(ring.includes(m)?1800:0)+(from===m?1500:0)+(!k&&(m.x-x)*dir<0?140:0);
       if(score<dist){dist=score;pick=m}
      }
      if(!pick)break;
      ring.push(pick);from=pick;e.targets.push({x:pick.x,y:pick.y,m:pick})
    }
    e.count=Math.max(1,e.targets.length)
  }else{
   for(const m of sc.mobs)if(m.hp>0&&inside(e,m))e.targets.push({x:m.x,y:m.y,m,stage:0});
   e.targets.sort((a,b)=>Math.abs(a.x-x)-Math.abs(b.x-x));
   if(a.type==='lunge'){
    p.dashTm=.157;p.dashV=Math.min(246,range*.69)/p.dashTm;p.ifr=Math.max(.24,p.ifr);
    const d=keysDown();
    p.dashLedge=(sc.climb||sc.room===15)&&!p.air&&!d.KeyA&&!d.KeyD&&!d.ArrowLeft&&!d.ArrowRight?
     (sc.ground22||sc.platforms).find(v=>v.y===y&&x>=v.x-6&&x<=v.x+v.w+6):null
   }
  }
  sc.fx.push(e);if(enabled)Resonance.cast(e);if(e.id>=25)Scroll18.attach(e)
 }
 function inside(e,m){
  const dx=(m.x-e.x)*e.dir,dy=m.y-e.y,r=m.boss?50:24,l=e.range;
  switch(e.type){
   case 'frost':return Math.abs(dx)<=l+r&&Math.abs(dy)<132+(m.boss?50:0);
   case 'nova':return Math.hypot(dx,dy*.88)<l+r;
   case 'fan':return dx>=-42&&dx<=l+r&&Math.abs(dy)<101+Math.max(dx,0)*.35;
   case 'sky':return dx>=-55&&dx<=l+r&&dy>-380&&dy<173;
   case 'trap':case 'vortex':return Math.hypot(m.x-e.cx,(m.y-e.cy)*.84)<e.radius+r;
   case 'line':return dx>=-38&&dx<=l+r&&Math.abs(dy)<95+r;
   default:return dx>=-55&&dx<=l+r&&Math.abs(dy)<135+r
  }
 }
 function strike(e,m,base){
  if(!m||m.hp<=0)return;
  if(e.type==='vortex'&&!m.boss&&!m.elite){
   const reach=m.limit>0?m.limit:sc.width;
   m.x=clamp(m.x+(e.cx-m.x)*.47,Math.max(38,m.home-reach),Math.min(sc.width-38,m.home+reach))
  }
  if(e.rune)base*=Scroll18.rune(e,m);
  if(e.element==='thunder'&&m.chill>0){base*=1.32;m.chill=0;if(!m.boss)m.stun=0;burst(m.x,m.y-39,'#b2efff',9,170);float(m.x,m.y-125,'碎冰',mint,18)}
  const before=m.hp;hit(m,base,e.effect,m.x>=e.x?1:-1,false,e.id);if(e.rune&&m.hp<before)Scroll18.benefit(e);
 }
 function pulse(e){
  if(e.type==='buff')return;
  if(e.type==='frost'){
   for(const v of e.targets){
    const entry=.18+.47*Math.min(1,Math.abs(v.x-e.x)/e.range);
    while(v.stage<e.count&&e.t>=entry+v.stage*.23/e.count){
     strike(e,v.m,e.damage/e.count);v.stage++
    }
   }
  }
  while(e.next<e.count&&e.t>=.18+.47*e.next/Math.max(1,e.count-1)){
   const k=e.next++;if(enabled)Resonance.impact(e,k);
   if(e.type==='arc'){
    const target=e.targets[k];if(!target)continue;
    const first=!e.targets.slice(0,k).some(o=>o.m===target.m);
    strike(e,target.m,e.damage/e.count*(first?1.6:1))
   }else if(e.type!=='frost'){
    for(const m of sc.mobs.slice())if(m.hp>0&&inside(e,m))strike(e,m,e.damage/e.count)
   }
  }
 }
 function draw(e){
  if(e.type==='arc'||e.type==='frost')Sorcery.draw(c,e);else Flourish.draw(c,e);if(e.id>=25)Crest18.draw(c,e)
 }
 function hud(){
  let i=0;
  for(const a of active()){
   const x=32+i*64,y=278,rem=Math.ceil(s.spells.until[a.id-21]-s.play);
   box(x,y,60,52,'#0c2236bc',a.color,7);Folio.icon(c,x+30,y+19,29,a.id);
   center(rem+'s',x+30,y+43,13,cream,true,2);
   if(hot(x,y,60,52,()=>openPanel('folio')))banner(a.name+' · '+buffTips[a.effect],155,y+75,a.color,15);
   i++
  }
 }
 return {clearSchool,ready,need:id=>Scroll18.need(id),tip:a=>Scroll18.tip(a),keys,codes,flipKey:'E',page,bar,valid,list,set,switchTo,resetBar,active,has,amend,duration,cool,gap,shared,commit,input,key,cast,start,pulse,draw,hud}
})();
function keysDown(){return keys}

