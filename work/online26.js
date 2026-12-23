'use strict';
// The host owns the roster and elects one simulation for each occupied map.
// A hero's inventory, input, position and save stay on that player's machine.
window.Online26=(()=>{
 const clock=()=>performance.now();
 const uid=x=>typeof x==='string'&&/^[a-f0-9]{24}$/.test(x);
 const hex=(n=12)=>Array.from(crypto.getRandomValues(new Uint8Array(n)),v=>v.toString(16).padStart(2,'0')).join('');
 const nick=x=>typeof x==='string'?x.replace(/[\u0000-\u001f<>\u202a-\u202e\u2066-\u2069]/g,'').trim().slice(0,12)||'小侠':'小侠';
 const maps=new Map(),members=new Map(),seats=new Map(),groups=new Map();
 let room=null,net=null,zone=null,scene=null,visit='',map=null,wait=false,lastWorld=0,warning='',reconnecting=false;
 let lastFrame=0,lastList=0,lastUpdate=0,lastWarn=0,stalledAt=0,crewInput=false;
 const here=m=>!!(m?.online&&map&&m.place.key===map.key);
 const self=()=>room?.me||s?.uid26||'';
 const host=()=>room?.host===self();
 const online=id=>!!(room?.connected&&members.get(id)?.online);
 const near=id=>online(id)&&here(members.get(id))&&current();
 const current=()=>scene===sc&&members.get(self())?.visit===visit;
 function resetField(next,take=false){
  if(zone?.epoch===next?.epoch&&zone?.key===next?.key){zone=next;return}
  const old=zone;zone=next;
  if(take&&old&&old.leader!==self())Swarm26.takeover();
  else Swarm26.reset();
  Route26.reset();Strike26.reset();Loot26.reset();Avatars26.reset();
  wait=!!next&&next.leader!==self();lastWorld=clock();lastUpdate=0
 }
 function entered(){
  if(!room||!sc||!s)return;
  scene=sc;visit=hex();map=Route26.place();resetField(null);
  Avatars26.reset();lastFrame=0;lastList=0;
  // Announce a new visit before any attack or kill can use the previous address.
  announce()
 }
 function local(){
  return {visit,name:nick(s.alias),place:map,av:Avatars26.pack(),atk:Math.max(1,Math.round(st.atk)),busy:!!menu||s.hp<=0||!!document.hidden}
 }
 function valid(m){
  return m&&uid(m.visit)&&typeof m.name==='string'&&m.name===nick(m.name)&&
   m.place&&typeof m.place.key==='string'&&m.place.key.length<=80&&typeof m.place.label==='string'&&m.place.label.length<=48&&
   Route26.valid(m.place)&&Avatars26.valid(m.av)&&Number.isInteger(m.atk)&&m.atk>0&&m.atk<=1e7&&typeof m.busy==='boolean'
 }
 const actor=m=>({...m.av,id:m.id,name:m.name,atk:m.atk,busy:m.busy,visit:m.visit});
 function roster(list,boss){
  if(!room||!uid(boss)||!Array.isArray(list)||list.length>4||list.length===0||
   !list.every(m=>valid(m)&&uid(m.id)&&typeof m.online==='boolean'&&uid(m.epoch)&&uid(m.leader)))return;
  const table=new Map(list.map(a=>[a.id,a])),mine=table.get(self());
  if(!mine?.online||mine.visit!==visit||!table.get(boss)?.online||list.length!==table.size||mine.place.key!==map.key)return;
  const active=list.filter(m=>m.online&&m.place.key===map.key);
  if(!active.some(m=>m.id===mine.leader)||!active.every(m=>m.epoch===mine.epoch&&m.leader===mine.leader))return;
  const joined=[],left=[];
  for(const [id,m] of members)if(id!==self()&&m.online&&!table.get(id)?.online)left.push(id);
  for(const m of list)if(m.id!==self()&&m.online&&!members.get(m.id)?.online)joined.push(m.id);
  members.clear();for(const m of list)members.set(m.id,m);
  room.host=boss;if(boss!==self())room.connected=true;room.last=clock();
  if(reconnecting){room.status='已重新连接队伍';toast('已重新入队，正在同步战况','#7de6c6');reconnecting=false}
  const next=active.length>1?{me:self(),key:map.key,leader:mine.leader,epoch:mine.epoch,peers:active.map(actor)}:null;
  resetField(next,!next||mine.leader===self());
  for(const id of left){Trade26.offline(id);Avatars26.remove(id)}
  for(const m of list)if(m.id!==self()){
   if(here(m))Avatars26.update(m.id,m.av,m.name);
   else Avatars26.remove(m.id)
  }
  for(const id of joined)Trade26.resume(id)
 }
 function updateSeat(id,q){
  if(!valid(q)||id!==self()&&!uid(id))return false;
  const old=seats.get(id),now=clock(),change=!old?.online||old.visit!==q.visit||old.place.key!==q.place.key;
  if(!old&&seats.size>=4){
   const expired=[...seats.values()].find(m=>!m.online&&!net.connected(m.id));
   if(!expired)return false;
   seats.delete(expired.id)
  }
  seats.set(id,{id,visit:q.visit,name:q.name,place:q.place,av:q.av,atk:q.atk,busy:q.busy,online:true,
   idle:q.busy?old?.idle||now:0,last:now,leader:old?.leader||id,epoch:old?.epoch||q.visit});
  return change
 }
 function publish(force=false){
  if(!room||!host()||!seats.has(self()))return;
  const now=clock(),all=[...seats.values()];
  maps.clear();
  for(const m of all){
   if(m.id!==self()&&m.online&&now-m.last>8500){m.online=false;force=true}
   if(!m.online){if(now-m.last>93000&&!net?.connected(m.id))seats.delete(m.id);continue}
   const key=m.place.key;
   if(!maps.has(key))maps.set(key,[]);
   maps.get(key).push(m)
  }
  for(const key of groups.keys())if(!maps.has(key))groups.delete(key);
  for(const [key,players] of maps){
   const old=groups.get(key);
   let leader=players.find(a=>a.id===old?.leader&&a.visit===old?.visit);
   // Keep a stable owner while anyone is fighting. A paused owner can yield to a live teammate.
   const moving=players.find(m=>!m.busy&&now-m.last<1250);
   if(!leader){
    // Re-entering the same map must not replace another player's live encounter.
    const stay=players.filter(a=>a.id!==old?.leader);
    leader=stay.find(a=>!a.busy)||stay[0]||players[0]
   }else if(moving&&(leader.idle&&now-leader.idle>1000||now-leader.last>1750))leader=moving;
   if(!old||old.leader!==leader.id||old.visit!==leader.visit){
    groups.set(key,{leader:leader.id,visit:leader.visit,epoch:hex()});force=true
   }
   for(const m of players){m.epoch=groups.get(key).epoch;m.leader=leader.id}
  }
  if(!force&&now-lastList<64)return;
  lastList=now;
  const list=[...seats.values()].map(({last,idle,...m})=>m);
  for(const a of list)if(a.id!==self()&&net?.connected(a.id))net.send(a.id,['list',self(),list],!force);
  roster(list,self())
 }
 function announce(){
  if(!room||!scene||!net)return;
  const q=local();lastFrame=clock();
  if(host())publish(updateSeat(self(),q));
  else if(net.connected('host'))net.send('host',['at',q],current())
 }
 function gone(id,voluntary=false){
  if(!room)return;
  if(host()){
   const m=seats.get(id);
   if(m){
    if(voluntary)seats.delete(id);
    else{m.online=false;m.last=clock()}
    publish(true)
   }
  }else{
   room.connected=false;reconnecting=true;
   for(const m of members.values())if(m.id!==self()&&m.online){m.online=false;Trade26.offline(m.id)}
   Avatars26.reset()
  }
 }
 const kinds=['state','fight','loot','route','trade'];
 function allowed(k,a,b,epoch,toVisit,data){
  if(!kinds.includes(k)||!a?.online||!b?.online||a.id===b.id||!data||typeof data!=='object')return false;
  if(k==='trade')return !['ask','accept','offer','lock'].includes(data.op)||a.place.key===b.place.key;
  if(a.place.key!==b.place.key||epoch!==a.epoch||b.epoch!==epoch||toVisit!==b.visit)return false;
  if(k==='state'||k==='loot')return a.id===a.leader;
  if(k==='route')return b.id===b.leader;
  return true
 }
 function deliver(id,k,data,epoch,toVisit){
  const a=members.get(id),b=members.get(self());
  if(!allowed(k,a,b,epoch,toVisit,data))return false;
  if(k==='trade'){Trade26.receive(id,data);return true}
  if(!zone||!current()||epoch!==zone.epoch||toVisit!==visit)return false;
  if(k==='state'){
   if(!Array.isArray(data)||data.length!==2||!Swarm26.apply(data[0]))return false;
   lastWorld=clock();wait=false;
   Route26.apply(data[1])
  }else if(k==='fight')Strike26.receive(id,data);
  else if(k==='route')Route26.accept(data,actor(a));
  else if(k==='loot')Loot26.receive(id,data);
  return true
 }
 function route(from,to,k,data,epoch,toVisit){
  const a=seats.get(from),b=seats.get(to);
  if(!allowed(k,a,b,epoch,toVisit,data))return false;
  if(to===self())return deliver(from,k,data,epoch,toVisit);
  return net.send(to,['event',from,k,data,epoch,toVisit],k==='state')
 }
 function send(to,k,data){
  if(!room?.connected||!net||!online(to)||!kinds.includes(k))return false;
  const target=members.get(to),stamp=zone?.epoch||'',v=target.visit;
  if(k!=='trade'&&(!current()||!zone||!here(target)))return false;
  // Flush position before a deliberate interaction even over a slow relay.
  if(k==='route'){
   if(host()){updateSeat(self(),local());publish(true)}
   else net.send('host',['at',local(),true])
  }
  if(host())return route(self(),to,k,data,stamp,v);
  return net.send('host',['forward',to,k,data,stamp,v],false)
 }
 function broadcast(k,data){
  if(!zone||!current())return;
  // Upload a single snapshot even when a guest leads a map with three teammates.
  if(k==='state'&&!host()&&zone.leader===self()){
   net.send('host',['world',zone.epoch,data],true);return
  }
  for(const a of zone.peers)if(a.id!==self())send(a.id,k,data)
 }
 function incoming(id,q){
  if(!room||!Array.isArray(q)||q.length>6||!s||!sc)return;
  const [op,a,b,d,e,v]=q;
  if(host()){
   if(id===self()||!uid(id))return;
   if(op==='at'){if(updateSeat(id,a)||b===true&&clock()-lastList>10)publish(true)}
   else if(op==='forward'&&uid(a))route(id,a,b,d,e,v);
   else if(op==='world'&&seats.get(id)?.leader===id)
    for(const m of seats.values())if(m.id!==id)route(id,m.id,'state',b,a,m.visit);
   else if(op==='bye')gone(id,true)
  }else if(id==='host'){
   if(op==='list'&&(!room.host||a===room.host))roster(b,a);
   else if(op==='event'&&uid(a))deliver(a,b,d,e,v);
   else if(op==='end'){leave(false);notice('队长已解散队伍，回到单机')}
  }
 }

 function notice(text){warning=text;if(room)room.status=text;toast(text)}
 function open(){
  if(!s||screen!=='game'||Coop25.active()||['trade26','talk','dead','confirm'].includes(menu))return;
  if(menu==='crew26'){Crew26.hide();back();return}
  openPanel('crew26');crewInput=true
 }
 function start(isHost,code){
  if(room||!s||screen!=='game'||!sc||!p||!st)return;
  if(!/^[A-F0-9]{12}$/.test(code))return notice('请输入队长发来的 12 位房间码');
  if(!uid(s.uid26))s.uid26=hex();
  save();
  if(badSave||!validHero(s))return notice('当前角色无法保存，请先检查存档');
  warning='';reconnecting=false;
  const me=s.uid26,token={me,code,host:isHost?me:'',status:'正在连接…',connected:false,last:clock()};
  room=token;
  if(!Trade26.init({me,send:(id,q)=>send(id,'trade',q),name:id=>members.get(id)?.name||'队友',online,near})){
   room=null;return notice('交易记录异常，请先检查存档')
  }
  try{
   net=Net26.open({host:isHost,code,id:me,
    onJoin:id=>{if(room===token&&!isHost)announce()},
    onDrop:(id,voluntary)=>{if(room===token)gone(id,voluntary)},
    onNote:text=>{
     if(room!==token)return;
     room.status=text;
     if(text==='已被移出队伍'){leave(false);notice(text);return}
     if(isHost&&/房间已创建|队友已加入|已恢复/.test(text))room.connected=true
    },
    onData:(id,data)=>{if(room===token)incoming(id,data)}
   });
   entered()
  }catch(err){leave(false);notice('无法启动联机，请检查网络环境');console.warn(err)}
 }
 function leave(signal=true){
  if(!room)return;
  const link=net,drain=host()&&link?.peers().length;
  if(drain){for(const id of link.peers())link.send(id,['end'])}
  else if(!host())link?.send('host',['bye']);
  Trade26.stop();resetField(null,true);Avatars26.reset();
  room=null;zone=null;scene=null;map=null;wait=false;reconnecting=false;
  net=null;
  if(drain)setTimeout(()=>link.close(),350);else link?.close();
  members.clear();seats.clear();groups.clear();maps.clear();
  if(s&&screen==='game')save();
  if(signal)notice('已退出队伍，可继续单机游玩')
 }
 function kick(id){
  if(!room||!host()||id===self()||!uid(id))return;
  net.kick(id);seats.delete(id);publish(true)
 }
 function follow(id){
  const m=members.get(id);
  if(!m||!online(id)||id===self()||!['crew26',''].includes(menu)||m.av.hp<=0||s.hp<=0)return notice('队友暂时无法会合');
  if(Route26.follow(m.place,m.av)){
   if(menu==='crew26')back();
   if(scene!==sc)entered();
   announce();toast('已与 '+m.name+' 会合')
  }
 }
 function trade(id){
  if(!near(id)||id===self())return notice('请先与队友在同一张地图会合');
  Trade26.open(id)
 }
 function info(){
  let peers=[];
  if(room){
   peers=Array.from(members.values(),m=>({...actor(m),place:m.place,online:m.online,here:here(m),lead:m.id===m.leader}));
   if(!peers.some(a=>a.id===self()))peers.unshift({...Avatars26.pack(),id:self(),name:nick(s.alias),place:map,online:true,here:true})
  }
  return {me:self(),host:room?.host||'',code:room?.code||'',active:!!room,connected:!!room?.connected,
   reconnecting,status:room?.status||warning,peers}
 }
 function frame(){
  if(crewInput&&menu!=='crew26'){Crew26.hide();crewInput=false}
  if(!s||screen!=='game')return;
  Trade26.tick();
  if(!room)return;
  if(scene!==sc||Route26.place().key!==map.key)entered();
  const now=clock();
  if(now-lastFrame>=66)announce();
  if(!host()&&room.connected&&now-room.last>9000){
   gone('host');room.status='等待队长恢复，正在重连…';net.retry()
  }
  if(zone&&room.connected&&current()&&zone.leader===self()&&now-lastUpdate>=100){
   lastUpdate=now;broadcast('state',[Swarm26.pack(),Route26.pack()])
  }
  if(!stall())stalledAt=0;
  else if(!stalledAt)stalledAt=now;
  if(!menu&&stalledAt&&now-stalledAt>850&&now-lastWarn>=3000){
   lastWarn=now;toast(reconnecting?'正在重连 · F10 可退出队伍':'等待地图同步 · 按 F10 查看队伍','#ffcb7f')
  }
 }
 function stall(){
  if(!room||host()&&!zone)return false;
  if(!room.connected||!current())return true;
  return !!(zone&&zone.leader!==self()&&(wait||clock()-lastWorld>2400))
 }
 function key(e){
  if(screen!=='game'||Coop25.active())return false;
  if(menu==='trade26'){
   if(e.code==='Escape'&&!e.repeat)Trade26.close();
   if(!e.altKey&&!e.metaKey)e.preventDefault();return true
  }
  if(e.code==='F10'&&!e.ctrlKey&&!e.altKey&&!e.metaKey){e.preventDefault();if(!e.repeat)open();return true}
  if(menu==='crew26'){
   if(e.code==='Escape'){e.preventDefault();if(!e.repeat)open();return true}
   if(Crew26.key(e))return true;
   if(!e.altKey&&!e.metaKey)e.preventDefault();
   return true
  }
  if(e.code==='F9'&&room){e.preventDefault();if(!e.repeat)notice('请先按 F10 退出队伍，再进入双人挑战');return true}
  if(!menu&&stall()&&e.code!=='Escape'&&!e.altKey&&!e.metaKey){e.preventDefault();return true}
  return false
 }
 return {info,open,key,frame,entered,stall,leave,follow,trade,kick,send,broadcast,
  field:()=>room?.connected&&zone&&current()?zone:null,
  active:()=>!!room,follower:()=>!!(zone&&zone.leader!==self()),
  host:()=>start(true,hex(6).toUpperCase()),
  join:code=>start(false,String(code||'').toUpperCase().replace(/[\s-]/g,'')),
  retry:()=>{if(room){room.status='正在重连…';net.retry()}}
 }
})();
