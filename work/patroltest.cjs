// Node gameplay regression tests. Example: node work/patroltest.cjs 0,1,2,3 all 73
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm');
const [jobsArg='0,1,2,3',regionsArg='all',seedArg='73',options='']=process.argv.slice(2);
const zones=regionsArg==='all'?Array.from({length:12},(_,z)=>z):regionsArg.split(',').map(Number);
const scripts=fs.readFileSync(path.join(__dirname,'build.py'),'utf8').match(/names=['"]([^'"]+)/)[1].split(/\s+/)
  .filter(n=>!['wind','sound','resonance'].includes(n))
  .map(f=>[f,fs.readFileSync(path.join(__dirname,f+'.js'),'utf8')]);
const output=[];
for(const job of jobsArg.split(',').map(Number)){
 const no=()=>{},ev={},data={},math=Object.create(Math);
 let state=Number(seedArg);
 math.random=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
 const fake=new Proxy({createLinearGradient:()=>({addColorStop:no}),measureText:()=>({width:50})},{get:(o,k)=>k in o?o[k]:String(k).startsWith('create')?()=>fake:no});
 const el={addEventListener:(k,f)=>ev[k]=f,getContext:()=>fake,focus:no,getBoundingClientRect:()=>({left:0,top:0,width:1280,height:720})};
 const ctx=vm.createContext({console,Math:math,setInterval:no,Wind:fake,SFX:fake,document:{querySelector:()=>el,addEventListener:no},localStorage:{getItem:k=>data[k],setItem:(k,v)=>data[k]=v},addEventListener:(k,f)=>ev[k]=f,ready:{then:()=>({catch:no})},ev,hero:job,zones,output,options});
 ctx.window=ctx;
 ctx.document.createElement=()=>({getContext:()=>fake,style:{}});
 ctx.Path2D=class{};ctx.setTimeout=no;ctx.performance=performance;
 for(const [f,code] of scripts)vm.runInContext(code,ctx,{filename:f+'.js'});
 vm.runInContext('('+test.toString()+')()',ctx,{timeout:80000});
}
const errors=output.filter(x=>x.issue);
console.table(['飞檐追信','小鬼过桥','守夜长明','双影会武'].map((name,i)=>{
 const rows=output.filter(a=>a.r===6+i),won=rows.filter(a=>!a.issue);
 return {challenge:name,passed:won.length,tested:rows.length,seconds:won.length?[Math.min(...won.map(a=>a.sec)),Math.max(...won.map(a=>a.sec))].join('–'):'—',minProtect:(i===1||i===2)&&won.length?Math.min(...won.map(a=>a.protect)):'—'};
}));
if(errors.length||options.includes('verbose'))console.table(options.includes('verbose')?output:errors);
if(errors.length)process.exitCode=1;
function test(){
 enabled=false;
 const dt=1/90,hold=(code,on)=>{if(!!keys[code]!==!!on)ev[on?'keydown':'keyup']({code,preventDefault(){}})},tap=k=>{hold(k,true);hold(k,false)};
 function check(a,msg){if(!a)throw Error(msg+' ['+[hero,sc.zone,sc.room,menu,sc.elapsed,goalText()]+']')}
 const point=(x,y)=>ev.pointerdown({clientX:x,clientY:y,button:0});
 function start(r,z){
  if(menu!=='patrol')tap('KeyY');
  check(menu==='patrol','Y to open');
  clicks=[];patrolPanel();
  if(z<11){point(188+80*(z+1),160);check(patrolZ===z,'unlocked too soon')}
  point(188+80*z,160);clicks=[];patrolPanel();
  point(516,238+96*(r-6));
  check(!menu&&sc.zone===z&&sc.room===r&&sc.patrol&&s.pos[1]===4,'open challenge');
  const age=sc.elapsed;
  tap('KeyP');tick(.03);tap('KeyP');
  check(!menu&&sc.elapsed===age,'pause');
 }
 function prepare(z,basic=false){
  begin(hero);tap('Escape');
  if(!basic){
   s.level=z*4+4;s.clear=z*4+3;s.tier=s.level<12?0:z%2+1;
   for(let j=0;j<13;j++)Gear.drop(s,Math.max(1,s.level-(j%4)),j%3+1);
   for(let j=0;j<s.level;j++)s.arts.r[[0,5,1,4,3,2][j%6]]++;
   s.arts.bond=Math.min(12,z);s.arts.vow=z>=3?2:0;
   Gear.auto(s);s.intros[z]=1;stats();village(z)
  }
 }
 function moveTo(dx,tolerance){
  hold('KeyA',dx<-tolerance);hold('KeyD',dx>tolerance)
 }
 function drive(r){
  if(options.includes('soul')){hold('KeyZ',true);if(s.soul>=100)tap('Digit0')}
  if(s.hp<st.hp*.52&&s.pots&&p.potCd<=0)tap('KeyH');
  if(r===6){
   const a=sc.pages.find(v=>!v.got);if(!a)return;
   const dx=a.x-p.x,dy=(p.y-43)-a.y;
   moveTo(dx,7);
   if(Math.abs(dx)<171&&dy>54&&!p.air)tap('Space');
   if(Math.abs(dx)<160&&p.air&&p.jumps===1&&p.vy>=-78&&dy>40)tap('Space');
   if(Math.abs(dx)<72&&dy<-58&&!p.air){hold('KeyS',true);tap('Space')}
   return;
  }
  const focus=r===7?sc.kidX:r===8?sc.width/2:p.x;
  let target=sc.mobs.filter(m=>m.hp>0).sort((a,b)=>(b.boss-a.boss)||(Math.abs(a.x-focus)-Math.abs(b.x-focus)))[0];
  if(!target){moveTo(focus-p.x,24);for(const k of ['KeyJ','KeyK','KeyL','KeyU'])hold(k,false);return}
  const dx=target.x-p.x,reach=hero===1||hero===2?355:70;
  const step=r===9?target.x:clamp(target.x,focus-255,focus+255);
  moveTo(step-p.x,reach);
  if(p.y<G&&!p.air){hold('KeyS',true);tap('Space')}
  if(r===9&&sc.hazards.some(a=>a.t>.5&&a.t<.72&&Math.abs(a.x-p.x)<a.r+24&&Math.abs(a.y-p.y)<84)&&p.dashCd<=0)tap('ShiftLeft');
  for(let i=0;i<4;i++){
   const skill=Arts.info(s,i);
   hold(['KeyJ','KeyK','KeyL','KeyU'][i],s.level>=skill.unlock&&Math.abs(dx)<skill.range+17&&(r===9||skill.type!=='dash'))
  }
 }
 function play(r,z,replay=false){
  const id=4*z+r-6,bit=1<<(r-6),pilotBefore=s.clear,recordBefore=s.record[id]||Infinity;
  let bosses=[],guard=false,f=0;
  const oldGold=s.gold,oldOre=s.ore;
  for(;!menu&&f<90*130;f++){
   if(sc.mobs.some(m=>m.boss&&!bosses.includes(m.zone)))bosses.push(sc.mobs.find(m=>m.boss).zone);
   if(sc.hazards.length)guard=true;
   if(f%3===0)drive(r);
   t+=dt;tick(dt);hold('KeyS',false);
   if(sc.result){check(!menu,'early result');tap('KeyF');check(menu==='talk','boss interaction')}
   if(!Number.isFinite(p.x+p.y+s.hp+s.mp+sc.elapsed))throw Error('nonfinite');
  }
  const sec=Math.ceil(sc.elapsed);
  const issue=menu==='dead'?'knockout':menu!=='talk'?'stuck':!(s.lit[z]&bit)||dialog.title==='夜巡未竟'?'failed':'';
  output.push({hero,z,r,replay,sec,protect:sc.protect,issue,hp:Math.round(s.hp),down:sc.down});
  check(s.clear===pilotBefore,'campaign changed');
  if(issue){if(options.includes('verbose'))console.log('problem',z,r,goalText(),p.x,p.y,sc.kidX);village(z);return}
  check(sc.done&&s.record[id]===Math.min(recordBefore,sec),'record');
  check(s.gold-oldGold>=(replay?80:260)&&s.ore-oldOre>=(replay?2:6),'rewards');
  if(r===6)check(sc.down===12&&sc.pages.every(a=>a.got)&&guard,'letters collected');
  if(r===7)check(sc.kidX>=sc.gate&&sc.protect>0&&sc.group===6,'escort');
  if(r===8)check(sc.wave===5&&sc.mobs.length===0&&sc.protect>0,'ward');
  if(r===9)check(sc.down===2&&bosses.length===2&&bosses[1]===(z+5)%12,'two real bosses defeated');
  tap(replay?'Escape':'Enter');
  if(replay&&sc.result){
   check(!menu&&sc.room===9,'leave result open in arena');
   tap('KeyF');check(menu==='talk','reopen arena result');
   tap('Enter');check(menu==='patrol','return to patrol after replay');tap('Escape')
  }
  check(sc.room===4&&sc.zone===z&&(replay?!menu:menu==='patrol'),'return from challenge');
  const reloaded=JSON.parse(localStorage.getItem(saveKey(slot)));
  loadSlot(slot,reloaded);
  check(sc.room===4&&sc.zone===z&&s.lit[z]&bit&&s.record[id]===Math.min(recordBefore,sec),'persisted record')
 }
 if(hero===0){
  if(options.includes('boundary')){
   // Isolate the one-frame tie between the last boss kill and trap damage.
   prepare(0);start(9,0);sc.down=2;sc.mobs.length=0;
   p.ifr=0;s.hp=1;sc.hazards.push({x:p.x,y:p.y,r:93,t:.69});
   updatePatrol(dt);
   if(sc.result)interact();
   console.log('Last boss vs trap', {menu, hp:s.hp, deaths:s.deaths, result:dialog.title, awarded:s.lit[0]});
   village(0)
  }
  for(let r=6;r<10;r++){
   prepare(0,true);start(r,0);
   for(let f=0;!menu&&f<90*100;f++){t+=dt;tick(dt)}
   check((menu==='talk'&&dialog.title==='夜巡未竟'||menu==='dead')&&!s.lit[0],'idle fails without prize');
   tap('Enter');
   check(!menu&&sc.room===r&&sc.elapsed===0&&sc.protect===100&&sc.down===0&&s.hp===st.hp,'retry resets');
   tap('KeyT');check(sc.room===4,'T to exit')
  }
  console.log('Idle, retry and T tests passed.');
 }
 for(const z of zones){
  prepare(z,options.includes('basic'));
  for(let r=6;r<=9;r++){start(r,z);play(r,z)}
  if(z===0&&s.lit[z]===15)for(let r=6;r<=9;r++){start(r,z);play(r,z,true)}
 }
}


