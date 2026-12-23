'use strict';
// The guest only supplies an occupation and a bit mask. A match never reads or writes a hero.
window.Party25=(()=>{
 const protocol=25,pulse=1/20,job=n=>Number.isInteger(n)&&n>=0&&n<4;
 const valid=(n,max=100000)=>Number.isFinite(n)&&Math.abs(n)<=max;
 const index=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max;
 const vector=(a,n)=>Array.isArray(a)&&a.length<=n;
 const unit=n=>Number.isFinite(n)&&n>=0&&n<=1;
 const axis=n=>n===1||n===-1;
 const flags=(o,names)=>names.every(k=>typeof o[k]==='boolean');
 const row=o=>o&&typeof o==='object'&&!Array.isArray(o)&&valid(o.x,4096)&&valid(o.y,4096)&&
    Object.values(o).every(v=>typeof v==='boolean'||valid(v,1e7)||Array.isArray(v)&&v===o.cd);
 function safe(a){
  if(!a||!index(a.done,2)||!index(a.zone,2)||!index(a.wave,3)||!valid(a.t,181)||a.t<0||a.limit!==180||
    !valid(a.wait,20)||typeof a.msg!=='string'||a.msg.length>128)return false;
  if(!vector(a.players,2)||a.players.length!==2||!a.players.every(v=>row(v)&&job(v.job)&&index(v.skill,8)&&
    vector(v.cd,9)&&v.cd.length===9&&v.cd.every(d=>valid(d,40))&&v.max>0&&v.maxmp>0&&valid(v.hp)&&valid(v.mp)&&
    unit(v.attack)&&valid(v.dmg,1e7)&&axis(v.dir)&&axis(v.castDir)&&unit(v.revive)&&
    valid(v.potCd,30)&&valid(v.dashCd,30)&&index(v.pot,3)&&valid(v.kills)&&valid(v.saves)&&
    flags(v,['down','run','dash','air','help','hurt'])))return false;
  if(!vector(a.platforms,6)||!a.platforms.every(b=>row(b)&&b.w>=48&&b.w<=1280))return false;
  if(!vector(a.mobs,30)||!a.mobs.every(m=>row(m)&&index(m.zone,11)&&index(m.kind,11)&&m.max>0&&valid(m.hp)&&valid(m.phase,1000)&&unit(m.attack)&&axis(m.dir)&&index(m.id,1e7)&&index(m.mode,6)&&
    flags(m,['boss','elite','run','hurt','rage'])&&valid(m.aim,4096)&&valid(m.ty,4096)))return false;
  if(!vector(a.shots,80)||!a.shots.every(b=>row(b)&&valid(b.r,200)&&b.r>0&&[-1,0,1].includes(b.owner)&&index(b.kind,8)))return false;
  if(!vector(a.zones,60)||!a.zones.every(b=>row(b)&&b.w>0&&b.w<3000&&b.h>0&&b.h<2000&&index(b.kind,4)&&unit(b.t)&&typeof b.live==='boolean'))return false;
  if(!vector(a.fx,40)||!a.fx.every(b=>row(b)&&[-1,0,1,2].includes(b.owner)&&axis(b.dir)&&index(b.id,1e7)&&unit(b.t)&&index(b.kind,8)&&valid(b.X,4096)&&valid(b.Y,4096)))return false;
  return vector(a.sparks,64)&&a.sparks.every(b=>row(b)&&unit(b.t)&&index(b.id,1e7)&&[-1,0,1].includes(b.side)&&valid(b.v,1e6))
 }
 function create({host,code,mode,url,invite,jobId,zone,share,notify,over}){
  let link,world,latest,previous,arrived=0,wait=0,elapsed=0,seq=0,remoteSeq=-1,remoteMask=0,moveSeq=0,edges=0;
  let ack=0,heard=0,remoteTime=0,lastPing=0,epoch=0,hello=false,stamp=0,pushed=-1;
  let localEdge=0,lastMask=0;
  const room={host,code,mode,me:jobId,other:-1,zone,phase:'connecting',ready:false,ping:0,note:'正在连接…',result:null};
  const send=(kind,...args)=>link?.send(JSON.stringify([kind,protocol,...args]));
  const clock=()=>performance.now();
  function status(note){if(room.phase!=='closed')room.note=note}
  function quit(reason){
   if(room.phase==='closed')return;
   room.note=reason||'已离开房间';room.phase='closed';world=latest=previous=null;
   link?.close();link=null
  }
  function offer(){send('hello',host,room.me,room.zone)}
  function paired(){
   if(room.phase!=='connecting')return;
   heard=clock();lastPing=0;room.phase='pairing';status('确认副本版本…');offer()
  }
  function lobby(){
   room.ready=false;room.phase='lobby';room.result=null;latest=previous=world=null;
   room.note=host?'等待队友准备':'选好职业后点击准备';notify()
  }
  function start(i){
   epoch=i;elapsed=wait=moveSeq=seq=edges=remoteMask=0;remoteSeq=-1;pushed=-1;remoteTime=clock();
   localEdge=lastMask=0;previous=latest=null;room.result=null;room.phase='game';notify()
  }
  function finish(){
   room.phase='result';room.result=latest;previous=null;over(latest,host?0:1)
  }
  function receive(text){
   if(room.phase==='closed'||typeof text!=='string'||text.length>32768)return;
   let m;try{m=JSON.parse(text)}catch{return}
   if(!Array.isArray(m))return;
   const [key,v,a,b,d]=m;
   if(v!==protocol){quit('版本不同，请双方更新到相同版本');return}
   const now=clock();
   if(key==='hello'&&a===!host&&job(b)&&index(d,2)){
    if(!hello){
     hello=true;room.other=b;if(!host)room.zone=d;
     heard=now;offer();lobby()
    }
    return
   }
   if(!hello)return;
   if(key==='ping'&&valid(a,1e12))send('pong',a);
   else if(key==='pong'&&a===stamp)room.ping=Math.round(now-a);
   else if(key==='role'&&job(a)&&room.phase==='lobby'&&!room.ready)room.other=a;
   else if(key==='map'&&!host&&index(a,2)&&room.phase==='lobby'){
    room.zone=a;room.ready=false;status('房主已选地图，请准备')
   }
   else if(key==='ready'&&host&&room.phase==='lobby'&&typeof a==='boolean'&&b===room.zone&&job(d)){
    room.other=d;room.ready=a;status(a?'两人到齐，可以出发':'等待队友准备')
   }
   else if(key==='begin'&&!host&&room.phase==='lobby'&&a===epoch+1&&job(b)&&d===room.zone){
    // The guest may cancel or switch jobs while the host's start packet is in flight.
    if(!room.ready||room.me!==m[5]){
     epoch=a;send('decline',epoch,room.me);lobby();status('准备状态变化，请重新准备');return
    }
    room.other=b;start(a)
   }
   else if(key==='decline'&&host&&room.phase==='game'&&a===epoch&&job(b)){
    room.other=b;lobby();status('队友已取消准备')
   }
   else if(key==='move'&&host&&room.phase==='game'&&a===epoch&&index(b,1e7)&&b>remoteSeq&&index(d,131071)){
    remoteSeq=b;edges|=d&~remoteMask;remoteMask=d;remoteTime=now
   }
   else if((key==='state'||key==='end')&&!host&&room.phase==='game'&&a===epoch&&index(b,1e7)&&b>remoteSeq){
    if(!safe(d)||d.zone!==room.zone||d.players[1].job!==room.me||d.players[0].job!==room.other){quit('队伍战况格式错误，请检查双方版本');return}
    remoteSeq=b;previous=latest;latest=d;arrived=now;
    if(d.done)finish()
   }
   else if(key==='again'&&!host&&room.phase==='result'&&a===epoch)lobby();
   else if(key==='leave')return quit('队友已离开房间');
   else return;
   heard=now
  }
  function step(dt,mask){
   if(room.phase==='closed'||room.phase==='connecting')return;
   const now=clock();
   if(now-heard>15000){quit('队友连接超时，请重新组队');return}
   if(now-lastPing>1300){
    lastPing=now;stamp=now;
    if(!hello)offer();else send('ping',stamp)
   }
   if(room.phase!=='game')return;
   if(now-heard>1800){remoteMask=edges=localEdge=0;return}
   localEdge|=mask&~lastMask;lastMask=mask;
   if(!host){
    if(now-ack>=33&&((mask|localEdge)!==pushed||now-ack>=66)){
     pushed=mask|localEdge;send('move',epoch,++moveSeq,pushed);localEdge=0;ack=now
    }
    return
   }
   if(now-remoteTime>500)remoteMask=edges=0;
   elapsed+=Math.min(dt,.085);wait+=dt;
   let changed=false;
   while(elapsed>=1/60){
    elapsed-=1/60;world.step(1/60,mask|localEdge,remoteMask|edges);edges=localEdge=0;changed=true
   }
   if(!changed)return;
   latest=world.snap();
   if(wait>=pulse||latest.done){
    wait%=pulse;
    send(latest.done?'end':'state',epoch,++seq,latest);
    if(latest.done)finish()
   }
  }
  function state(){
   if(host||!previous||!latest||room.phase!=='game')return latest;
   const u=Math.min(1,(clock()-arrived)/50);
   if(u>=1)return latest;
   const lerp=(now,then)=>now.map((v,i)=>{
    const q=then[i];
    if(!q||q.id!==v.id||Math.abs(q.x-v.x)>65||Math.abs(q.y-v.y)>120)return v;
    return {...v,x:q.x+(v.x-q.x)*u,y:q.y+(v.y-q.y)*u}
   });
   return {...latest,players:lerp(latest.players,previous.players),mobs:lerp(latest.mobs,previous.mobs)}
  }
  Object.assign(room,{state,step,late:()=>hello&&clock()-heard>1800,
   role(id){if(room.phase==='lobby'&&job(id)&&!room.ready){room.me=id;send('role',id)}},
   map(z){if(host&&room.phase==='lobby'&&index(z,2)&&!room.ready&&z!==room.zone){room.zone=z;send('map',z)}},
   prepare(){
    if(room.phase!=='lobby'||host)return;
    room.ready=!room.ready;send('ready',room.ready,room.zone,room.me);status(room.ready?'已准备，等待房主开战':'请准备')
   },
   begin(){
    if(!host||room.phase!=='lobby'||!room.ready)return;
    world=Raid25.create(room.me,room.other,room.zone);
    start(epoch+1);send('begin',epoch,room.me,room.zone,room.other);
    latest=world.snap();send('state',epoch,++seq,latest)
   },
   rematch(){if(host&&room.phase==='result'){send('again',epoch);lobby()}},
   answer(text){link?.answer?.(text)},
   close(){send('leave');quit('已解散')}
  });
  const callbacks=[paired,receive,status,quit];
  try{
   link=mode===0?Peer25.open(host,code,...callbacks):mode===1?Direct25.open(host,invite,share,...callbacks):Relay25.open(url,host,code,...callbacks)
  }catch(err){quit(err.message||'连接初始化失败')}
  return room
 }
 return {create,safe}
})();
