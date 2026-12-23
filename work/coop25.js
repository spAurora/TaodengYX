'use strict';
window.Coop25=(()=>{
 let opened=false,prevMenu='',room=null,jobId=0,zone=0,mode=0,invite='',warning='',leaving=false;
 let down=new Set(),latched=0,notice='',until=0;
 const controls=['KeyA','KeyD','Space','KeyS','Power','ShiftLeft','KeyJ','KeyK','KeyL','KeyU','KeyI','KeyO','Digit7','Digit8','Digit9','KeyF','KeyH'];
 const aliases={ArrowLeft:0,ArrowRight:1,ArrowUp:2,KeyW:2,ArrowDown:3,ShiftRight:5,Digit1:16};
 const modes=['房间码','手动直连','自建中继'];
 const labels=['攻守相济','冰雷疗愈','远程疾射','近身护阵'];
 const recordKey=i=>'taodeng.25.duo.'+i;
 const field=id=>document.querySelector('#duo-'+id);
 const record=i=>{const n=Number(getLocal(recordKey(i)));return n>0&&n<=180?n.toFixed(1)+' 秒':'未通关'};
 function alert25(text){notice=text;until=t+2.2}
 function resetInput(){down.clear();latched=0}
 function clear(){
  resetInput();clicks=[];keys={};
  for(const id of ['url','entry','share']){const el=field(id);el.style.display='none';el.blur()}
  canvas.focus()
 }
 function change(){
  clear();invite='';leaving=false;field('entry').value='';field('share').value='';
  if(typeof Team25!=='undefined')Team25.reset?.()
 }
 function open(){
  if(opened||!['title','game'].includes(screen)||menu&&menu!=='pause')return;
  if(s)save();
  prevMenu=menu;opened=true;jobId=s?.job??0;menu='coop25';mode=zone=0;warning=notice='';change()
 }
 function cancel(){
  room?.close();room=null;warning=notice='';change()
 }
 function exit(){
  cancel();opened=false;field('url').value='';menu=prevMenu;notices=[];clicks=[]
 }
 function close(){
  if(!room||room.phase==='closed')exit();
  else if(room.phase==='game'){leaving=!leaving;resetInput()}
  else cancel()
 }
 function key(e){
  if(e.code==='F9'&&!opened&&!e.altKey&&!e.ctrlKey&&!e.metaKey){
   if(!e.repeat)open();
   if(opened)e.preventDefault();return opened
  }
  if(!opened)return false;
  if(e.code==='Escape'){e.preventDefault();if(!e.repeat)close();return true}
  if(e.target?.classList?.contains('duo25'))return true;
  if(e.altKey||e.metaKey)return true;
  e.preventDefault();
  if(e.repeat||room?.phase!=='game'||leaving)return true;
  SFX.unlock();
  down.add(e.code);latched|=mask();
  return true
 }
 function mask(){
  let v=0,ctrl=false;
  for(const k of down){
   const i=aliases[k]??controls.indexOf(k);
   if(i>=0)v|=1<<i;
   if(k==='ControlLeft'||k==='ControlRight')ctrl=true
  }
  if(ctrl&&(down.has('KeyW')||down.has('ArrowUp')))v=(v&~4)|16;
  return v
 }
 function result(value){
  resetInput();leaving=false;clicks=[];
  if(value.done!==1||!(value.t>0))return;
  const key=recordKey(value.zone);
  if(!(+getLocal(key)>0&&+getLocal(key)<=value.t)){
   try{localStorage.setItem(key,String(value.t))}catch{}
  }
 }
 function connect(host){
  if(room)return;
  const entry=field('entry').value.trim();
  const code=host?Array.from(crypto.getRandomValues(new Uint8Array(6)),x=>x.toString(16).padStart(2,'0')).join('').toUpperCase():entry.toUpperCase().replace(/[\s-]+/g,'');
  if(!host&&mode!==1&&!/^[0-9A-F]{12}$/.test(code)){warning='请先填写房主发来的 12 位房间码';field('entry').focus();return}
  if(!host&&mode===1&&!entry.startsWith('TD25A-')){warning='请先粘贴好友发来的完整邀请';return}
  const url=field('url').value;
  if(mode===2&&!url.trim()){warning='请先填入双方约定的中继地址';return}
  clear();field('entry').value='';warning='';
  room=Party25.create({host,code,mode,url,invite:entry,jobId,zone,
   share:str=>{invite=str;field('share').value=str},notify:change,over:result})
 }
 function update(dt){
  if(!room)return;
  if(room.phase==='closed'){
   const text=room.note;cancel();warning=text;return
  }
  if(room.phase==='lobby'){zone=room.zone;jobId=room.me}
  const held=leaving?0:mask();
  room.step(dt,held|latched);latched=0
 }
 function input(id,x,y,w,h,hint,value){
  const a=field(id);
  a.placeholder=hint;
  if(value!==undefined&&a.value!==value)a.value=value;
  const style=a.style;
  style.display='block';
  style.left='calc(50vw + min(1vw, 1.7777778vh) * '+((x-640)/12.8)+')';
  style.top='calc(50vh + min(1vw, 1.7777778vh) * '+((y-360)/12.8)+')';
  style.width='min('+w/12.8+'vw,'+w/7.2+'vh)';style.height='min('+h/12.8+'vw,'+h/7.2+'vh)'
 }
 async function copy(){
  const a=field('share');a.focus();a.select();
  try{
   if(!document.execCommand('copy'))await navigator.clipboard.writeText(a.value);
   alert25('已复制，请私发给好友');canvas.focus()
  }catch{alert25('已选中，按 Ctrl + C 复制')}
 }
 function partyLeft(){
  const ready=room?.phase==='lobby',pickable=!room||ready&&!room.ready;
  txt('一　选择职业',89,148,22,gold,'left',true);
  txt('合作专用招式　·　不读取单机装备',711,148,15,muted,'right');
  for(let i=0;i<4;i++){
   const x=89+i*158,on=jobId===i;
   const h=pickable&&hot(x,174,148,178,()=>{jobId=i;room?.role(i)});
   box(x,174,148,178,grad(x,174,352,on?'#265356':h?'#28405a':'#192f47','#0a1828'),on?gold:h?mint:'#426071',8);
   if(on){rule(x+15,186,118,'#c5a364');jewel(x+74,186,5,gold)}
   shadow(x+74,277,35);drawHero(c,x+72,277,{job:i,look:0,attack:0,dir:1,run:false,air:false,vy:0,tier:0,rank:0},t+i,.96);
   center(jobs[i],x+74,301,20,on?gold:cream,true);center(labels[i],x+74,330,15,on?mint:muted)
  }
  txt('二　选择秘境',89,388,22,gold,'left',true);
  txt('由房主选择　·　每场 3 波，限时 180 秒',711,388,15,muted,'right');
  for(let i=0;i<3;i++){
   const x=89+211*i,on=zone===i,hotspot=pickable&&(!room||room.host)&&hot(x,412,201,123,()=>{zone=i;room?.map(i)});
   box(x,412,201,123,'#0b2031',on?gold:hotspot?mint:'#426071');
   panorama([1,5,11][i],x+5,417,191,75,.45,true);rect(x+5,417,191,75,grad(x,417,492,'#07152a10','#07152ae8'));
   center(Raid25.maps[i],x+100,471,20,on?gold:cream,true,3);
   center('最快　'+record(i),x+100,513,15,on?mint:muted);
   if(on){rule(x+12,423,177,'#e5c479');jewel(x+100,423,6,gold)}
  }
 }
 function vacant(){
  for(let i=0;i<3;i++)btn(763+i*135,144,128,41,modes[i],()=>{mode=i;change();warning=''},mode===i?'gold':'normal',17);
  if(mode===2)input('url',765,201,396,42,'wss://你的域名/relay');
  else{
   txt(mode?'双方互发邀请和回信，无需公共信令。':'用 12 位房间码邀请另一位玩家。',766,215,17,cream);
   txt(mode?'房主先发邀请，再粘贴好友回信。':'房间只容纳两人，连接后由房主开战。',766,244,15,muted)
  }
  btn(764,267,398,56,mode===1?'生成邀请':'创建房间',()=>connect(true),'jade',21);
  rule(771,348,384,'#496575');box(911,335,102,26,'#102335',null);
  center('或加入',962,348,15,muted);
  input('entry',765,374,396,48,mode===1?'粘贴房主发来的邀请':'输入房间码，如 8E27 5AF3 B182');
  btn(764,437,398,49,mode===1?'生成回信':'加入房间',()=>connect(false),'gold',19);
  txt(warning||['双方使用相同版本，房间码 5 分钟内有效。','邀请和回信含网络地址，仅发给信任的好友。','先在服务器部署中继，两人使用同一地址。'][mode],
   964,515,15,warning?'#ffa790':muted,'center',false,sans,0,400)
 }
 function waiting(){
  const host=room.host,manual=mode===1;
  txt(modes[mode]+'　·　'+(host?'我是房主':'加入队伍'),767,167,21,gold,'left',true);
  if(manual&&invite||!manual&&host){
   const value=manual?invite:room.code.match(/.{4}/g).join(' ');
   txt(manual?(host?'① 把邀请发给队友':'将回信发回房主'):'复制后发给一位好友',766,219,16,muted);
   input('share',766,243,287,48,'',value);btn(1062,243,98,48,'复制',copy,'jade');
   if(manual&&host){
    input('entry',766,314,394,44,'② 粘贴好友的回信');
    btn(766,370,394,43,'确认回信，建立直连',()=>room.answer(field('entry').value),'gold',17)
   }
  }
  txt(manual&&invite&&!room.note.includes('有误')?(host?'请粘贴回信后确认':'请等待房主确认回信'):room.note,963,manual&&host?434:368,16,mint,'center',false,sans,0,395);
  btn(766,465,394,49,'取消连接',cancel,'normal')
 }
 function paired(){
  const host=room.host;
  txt('队伍已连接',766,166,21,mint,'left',true);
  txt(room.ping+' ms',1157,166,16,muted,'right');
  for(let i=0;i<2;i++){
   const self=host===!i,j=self?room.me:room.other,y=201+i*90;
   box(764,y,398,77,'#102036',self?'#599690':'#49667c');
   txt(i?'队友':'房主',787,y+39,18,i?mint:gold,'left',true);
   txt(jobs[j]+(self?'  ·  我':''),866,y+39,21,cream,'left',true);
   txt(i?(room.ready?'已准备':'选择中'):'带队',1137,y+39,16,room.ready?mint:muted,'right')
  }
  center(room.note,962,401,16,muted);
  btn(765,426,395,52,host?(room.ready?'进入'+Raid25.maps[room.zone]:'等待队友准备'):room.ready?'取消准备':'准备好了',
   host?room.begin:room.prepare,host&&!room.ready?'off':'gold',20);
  btn(765,490,395,40,'离开队伍',cancel,'normal',16)
 }
 function draw(){
  if(room&&['game','result'].includes(room.phase)){
   const state=room.state();
   if(state)Team25.draw(state,room.host?0:1,room.ping);
   else center('正在进入秘境…',640,360,25,gold);
   btn(1140,9,126,40,'离开  Esc',close,'normal',16);
   if(room.phase==='result'){
    if(room.host)btn(404,483,225,51,'再战一场',room.rematch,'gold',20);
    else btn(404,483,225,51,'等待房主再战',null,'off',18);
    btn(650,483,225,51,'退出副本',cancel,'jade',20)
   }else if(leaving){
    shade(.5);plate(400,245,480,217);center('离开会结束双方的挑战',640,309,22,gold,true);
    center('战斗仍在进行',640,343,16,muted);
    btn(434,376,190,48,'继续战斗',close,'jade');btn(653,376,190,48,'确认离开',cancel,'red')
   }else if(room.late())banner('等待队友恢复连接…',640,245,gold,19);
   return
  }
  panorama([1,5,11][zone],0,0,1280,720,.43,true);shade(.53);plate(53,39,1174,641);
  brush('并 肩 守 灯',91,86,38,gold,'left');
  txt('双人合作　 /　独立副本',364,86,19,mint,'left',true);
  txt('不消耗单机物资　·　战绩仅保存在本机',1106,86,16,muted,'right');
  btn(1145,63,48,44,'×',exit,'normal',25);rule(87,116,1102);
  partyLeft();box(743,127,441,421,'#102335','#456779',10);
  if(!room)vacant();else if(room.phase==='lobby')paired();else waiting();
  rule(88,569,1099,'#6b7e76');
  txt((window.chrome?.webview?'A D 移动     Ctrl + W 或 Ctrl + ↑ 大跳':'A D 移动     Ctrl + ↑ 大跳')+'     Shift 闪身     J K L U I O 7 8 9 出招     H 喝药     靠近倒地队友按住 F 救援',90,597,17,cream,'left',true,sans,0,1095);
  txt(['房间码使用 PeerJS 公共信令与 STUN / TURN。直连可能向对方显示网络地址，请只邀请信任的好友。','手动直连使用 STUN 获取网络地址。受网络限制时，可切换自建中继。','仅连接你填写的服务器。中继能看到双方网络地址和战斗数据，请选可信服务器。'][mode],90,635,16,muted);
  if(until>t)banner(notice,640,84,gold,17)
 }
 return {open,close,active:()=>opened,key,release:k=>down.delete(k),resetInput,update,draw,
  dispose:()=>{room?.close();room=null}}
})();
