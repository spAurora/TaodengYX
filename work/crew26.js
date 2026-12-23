'use strict';
// Room data stays in Online26. This view keeps only transient input, confirmation and folding state.
window.Crew26=(()=>{
 const ink='#091929',faded='#a7c1cd',warn='#ffad92',edges='#58728b';
 const label=(s,x,y,w,size=16,color=cream,bold=false,align='left')=>txt(String(s||''),x,y,size,color,align,bold,sans,0,w);
 const nameOf=a=>String(a.name||'小侠').replace(/[\u0000-\u001f\u202a-\u202e\u2066-\u2069]/g,'').slice(0,16);
 const loc=a=>String(a.place?.label||'行路中');
 const browser=()=>typeof document!=='undefined'&&!!document.body&&typeof document.createElement==='function'&&canvas?.ownerDocument===document;
 let field=null,editing='',fold=false,confirm=null,notice='',until=0,wasActive=false;
 function message(str,delay=2.8){notice=str;until=t+delay}
 function hideField(){
  if(field&&editing){field.style.display='none';field.blur();field.value=''}
  editing=''
 }
 function hide(){hideField();confirm=null;notice='';until=0}
 function input(type,x,y,w,h,value=''){
  if(!browser())return;
  if(!field){
   field=document.createElement('input');
   field.type='text';field.id='crew-code';field.className='duo25 crew26';
   field.spellcheck=false;field.autocomplete='off';field.maxLength=38;
   field.style.textAlign='center';field.style.textTransform='uppercase';
   field.addEventListener('input',()=>{notice='';until=0});
   field.addEventListener('focus',()=>{if(field.readOnly)field.select()});
   document.body.appendChild(field)
  }
  const read=type==='share',changed=editing!==type;
  if(changed){
   editing=type;field.readOnly=read;field.value=value;
   field.setAttribute('aria-label',read?'本队房间码':'输入队长发来的十二位房间码');
   field.placeholder=read?'正在连接':'输入或粘贴 12 位房间码';
   const style=field.style;
   style.left='calc(50vw + min(1vw,1.7777778vh) * '+((x-640)/12.8)+')';
   style.top='calc(50vh + min(1vw,1.7777778vh) * '+((y-360)/12.8)+')';
   style.width='min('+w/12.8+'vw,'+w/7.2+'vh)';style.height='min('+h/12.8+'vw,'+h/7.2+'vh)';
   style.fontSize=read?'min(2.35vw,4.18vh)':'min(1.8vw,3.2vh)';
   style.letterSpacing=read?'min(.14vw,.25vh)':'normal';
   style.display='block'
  }
  if(read&&field.value!==value)field.value=value
 }
 function join(){
  if(!field||editing!=='join'||Online26.info().active)return;
  const code=field.value.normalize('NFKC').toUpperCase().replace(/[\s-]+/g,'');
  if(!/^[0-9A-F]{12}$/.test(code)){
   message('请填 12 位房间码，只含数字和 A 至 F');field.focus();field.select();return
  }
  field.value=code;field.blur();canvas.focus();notice='';until=0;
  Online26.join(code)
 }
 function key(e){
  if(menu!=='crew26'||e.code==='Escape'||e.code==='F10')return false;
  if(e.target===field&&field){
   if(!e.isComposing&&(e.code==='Enter'||e.code==='NumpadEnter')){
    e.preventDefault();if(!e.repeat&&editing==='join')join()
   }
   // Let the native field handle selection, Unicode composition, copy and paste.
   return true
  }
  return false
 }
 async function copy(){
  if(!field||editing!=='share'||!field.value)return;
  const value=field.value;
  field.focus();field.select();
  try{
   if(!document.execCommand?.('copy'))await navigator.clipboard.writeText(value);
   if(editing==='share'&&field.value===value){message('已复制，私发给信任的好友');canvas.focus()}
  }catch{if(editing==='share')message('已选中，按 Ctrl + C 复制')}
 }
 function lantern(x,y,k){
  c.save();c.translate(x,y);c.scale(k,k);
  line(0,-120,0,0,'#47252c',3);line(0,17,0,45,'#b02f2c',3);
  const light=c.createRadialGradient(0,0,2,0,0,62);
  light.addColorStop(0,'#ffb94793');light.addColorStop(1,'#f4753100');
  ellipse(0,0,62,62,light);
  ellipse(0,0,18,25,'#6c2731');ellipse(0,0,16,23,'#eb5933');ellipse(0,0,11,23,'#ffab45');ellipse(0,0,5,23,'#ffdf89');
  for(let y of [-23,20]){rect(-10,y,20,5,'#542739');rect(-9,y+1,18,1.8,gold)}
  jewel(0,34,4,gold);c.restore()
 }
 function portrait(a,x,y,me){
  const j=clamp(a.job|0,0,3);
  ellipse(x,y,37,37,ink);ellipse(x,y,35.5,35.5,a.online?jobcolors[j]:edges);
  c.save();c.beginPath();c.arc(x,y,34,0,Math.PI*2);c.clip();
  rect(x-35,y-35,70,70,grad(x,y-35,y+35,'#1d3a50','#09182c'));
  if(!a.online)c.globalAlpha=.45;
  drawHero(c,x,y+60,me?{...p,air:false,dir:1,attack:0,run:false,vy:0,hurt:false,dash:false}:{job:j,dir:1},0,1.12);
  c.restore()
 }
 function badge(x,y,w,str,col=gold){
  box(x,y,w,23,ink,col+'99',5);
  label(str,x+w/2,y+12,w-5,13,col,true,'center')
 }
 function idle(a,d){
  box(75,127,706,414,ink,edges,9);
  c.save();c.beginPath();c.roundRect(77,129,702,266,8);c.clip();
  panorama(sc.zone,77,129,702,266,.45,true);
  rect(77,129,702,266,grad(0,129,395,'#09203910','#091528a8'));
  lantern(135,192,.82);lantern(189,156,.53);
  const x=271,y=352;
  shadow(x,y,62);drawHero(c,x,y,{...p,dir:1,air:false,run:false,attack:0,hurt:false,vy:0,dash:false},t,1.71);
  box(410,170,330,181,'#091c2def','#819191',8);
  badge(432,187,65,'本机角色');
  label(loc(a),715,199,195,16,mint,true,'right');
  label(nameOf(a),432,242,162,23,cream,true);
  label(jobs[a.job]+'  ·  '+a.lv+' 级',715,242,117,16,jobcolors[a.job],true,'right');
  bars(a,432,268,282);
  c.restore();
  for(let i=0;i<2;i++){
   const x=102+i*344;
   jewel(x+6,435,5,i?gold:mint);
   txt(i?'当面交易':'同图集合',x+22,435,19,i?gold:mint,'left',true);
   txt(i?'和同一张地图的队友发起交易。':'点击跟队，前往队友所在的位置。',x,474,16,cream);
   txt(i?'交易前请仔细核对双方物品。':'也可以分头探索，再会合。',x,504,15,faded)
  }
  line(425,420,425,517,'#496273');
  txt('创建队伍',834,162,21,gold,'left',true);
  txt('邀请最多 3 位好友一起闯荡。',834,196,16,faded);
  btn(834,220,340,50,'创建房间',()=>{notice='';Online26.host()},'gold',20);
  rule(840,298,326,'#486171');box(974,282,59,30,'#102337',null,0);center('或',1004,298,16,muted);
  txt('加入队伍',834,337,21,cream,'left',true);
  input('join',834,360,340,48);
  btn(834,422,340,48,'加入房间',join,'jade',19);
  label(until>t?notice:d.status||'支持粘贴房间码，按回车加入',1004,501,346,15,until>t?warn:muted,false,'center')
 }
 function bars(a,x,y,w){
  const hp=Math.max(0,Math.ceil(a.hp||0)),mp=Math.max(0,Math.floor(a.mp||0));
  for(let i=0;i<2;i++){
   const v=i?mp:hp,max=Math.ceil((i?a.maxmp:a.max)||0);
   bar(x,y,w,20,max?v/max:0,i?'#6ccbff':'#ff9272',i?'#315ea1':'#a12e41');
   label((i?'气':'血')+' '+v+' / '+max,x+w*.5,y+10,w-7,13,'#ffffff',true,'center');y+=25
  }
 }
 function row(a,i,d){
  const y=127+i*105,me=a?.id===d.me,host=a?.id===d.host;
  if(!a){
   box(75,y,706,99,'#0b1e2c9e','#3d5366',9);
   ellipse(129,y+49,23,23,'#162e41');center('＋',129,y+49,23,'#77929e');
   txt('空位',186,y+49,18,faded,'left',true);txt('等待好友加入',319,y+49,16,'#86a0ab');return
  }
  const on=!!a.online,ready=!confirm&&on&&d.connected&&a.hp>0&&s.hp>0,other=!me;
  const color=host?gold:me?mint:edges;
  box(75,y,706,99,grad(0,y,y+99,me?'#1c444b':on?'#203d56':'#213040','#0b1c2d'),color,9);
  portrait(a,125,y+50,me);
  label(nameOf(a),176,y+29,142,18,on?cream:faded,true);
  if(host)badge(176,y+52,46,'队长');
  if(me)badge(176+(host?51:0),y+52,29,'我',mint);
  label(jobs[a.job]+' '+a.lv+'级',176+(host?51:0)+(me?34:0),y+64,host&&me?61:81,14,jobcolors[a.job],true);
  bars(a,331,y+27,123);
  label(loc(a),472,y+31,123,16,on?cream:faded,true);
  const state=!on?'已掉线':a.hp<=0?'已倒地':a.busy&&other?'菜单中':a.lead?'地图领队':a.here?'同图':'异图';
  label(state,472,y+64,119,14,!on||a.hp<=0?warn:a.lead?gold:a.here?mint:muted);
  if(me){label('当前角色',682,y+49,141,16,mint,true,'center');return}
  const canKick=d.host===d.me,kY=canKick?y+12:y+31;
  if(on){
   btn(607,kY,72,36,'跟队',ready?()=>Online26.follow(a.id):null,ready?'jade':'off',16);
   const trade=ready&&a.here&&!a.busy;
   btn(687,kY,76,36,'交易',trade?()=>Online26.trade(a.id):null,trade?'gold':'off',16)
  }else label('等待重连',685,kY+18,149,15,faded,false,'center');
  if(canKick)btn(607,y+55,156,31,'移出队伍',confirm?null:()=>{confirm={id:a.id,name:nameOf(a),code:d.code}},'normal',15)
 }
 function connected(d){
  const host=d.host===d.me;
  for(let i=0;i<4;i++)row(d.peers[i],i,d);
  if(confirm){
   hideField();
   const q=confirm;
   txt(q.id?'移出队友':'离开队伍',834,180,23,gold,'left',true);
   label(q.id?'确认移出「'+q.name+'」？':host?'离开将中断队友的连接。':'是否退出当前队伍？',834,244,338,18,cream,true);
   label(q.id?'对方将离开当前房间。':'角色存档仍保留在本机。',834,283,336,16,faded);
   btn(834,368,340,47,'取消',()=>{confirm=null},'jade',18);
   btn(834,431,340,47,q.id?'确认移出':'确认离开',()=>{
    confirm=null;
    const a=Online26.info();
    if(!a.active||a.code!==q.code)return;
    if(q.id){if(a.me===a.host&&a.peers.some(v=>v.id===q.id))Online26.kick(q.id)}
    else Online26.leave()
   },'red',18);return
  }
  txt('房间码',834,163,21,gold,'left',true);
  badge(1080,151,94,d.connected?'已连接':d.reconnecting?'重新连接中':'正在连接',d.connected?mint:warn);
  if(d.code){
   input('share',834,193,340,54,d.code.replace(/(.{4})(?=.)/g,'$1 '));
   btn(834,260,340,44,'复制房间码',copy,'jade',18);
  }else{hideField();center('等待房间码…',1004,229,18,muted)}
  label(until>t?notice:d.status||(d.connected?'房间码仅发给信任的好友':'正在连接…'),1004,330,342,15,d.connected?mint:warn,false,'center');
  rule(843,352,321,'#587079');
  if(!d.connected&&d.reconnecting)btn(834,370,340,43,'重新连接',()=>Online26.retry(),'gold',17);
  else if(!d.connected)center('正在连接，按 Esc 可收起面板',1004,388,16,muted);
  else{
   label('跟队可在同图集合或前往队友地图。',834,381,340,16,cream);
   label('交易需要双方在线且身处同一张地图。',834,411,340,15,faded)
  }
  btn(834,453,340,49,!d.connected&&!d.reconnecting?'取消连接':host?'解散队伍':'离开队伍',()=>{confirm={code:d.code}},'normal',18)
 }
 function draw(){
  const d=Online26.info();
  if(!d.active||confirm&&(confirm.code!==d.code||confirm.id&&!d.peers.some(a=>a.id===confirm.id)))confirm=null;
  const own=d.peers.find(a=>a.id===d.me)||{id:d.me,name:s.alias,lv:s.level,job:s.job,hp:s.hp,max:st.hp,mp:s.mp,maxmp:st.mp,place:window.Route26?.place()||{label:BOOK[sc.zone].name}};
  c.save();
  plate(45,33,1190,654);
  brush('结伴夜行',82,76,34,gold,'left',2);
  badge(251,65,52,'F10');
  label(d.active?'同行队伍　'+d.peers.length+' / 4':'主线联机　·　最多四人',330,77,286,19,mint,true);
  label('F9 双人副本单独进入',1040,77,278,15,muted,false,'right');
  btn(1060,54,140,43,'Esc  返回',()=>{hide();back()},'normal',17);
  rule(80,110,1115,'#897b62');
  box(804,127,396,414,'#102337','#667e91',9);
  if(d.active)connected(d);else idle(own,d);
  rule(80,566,1115,'#6d786c');
  badge(81,588,70,'存档',mint);
  txt('使用当前角色、装备和进度，存档保存在本机。关闭面板后可以继续游戏。',170,600,16,cream);
  badge(81,628,70,'隐私');
  label('联机会共享角色状态和地图，直连可能向队友显示网络地址。请只把房间码发给信任的好友。',170,640,1016,16,faded);
  c.restore()
 }
 function hud(){
  if(menu||!s)return;
  const d=Online26.info(),x=1038,y=392;
  if(!d.active){
   wasActive=false;
   btn(x+98,y,120,30,'F10  组队',()=>Online26.open(),'jade',15);return
  }
  if(!wasActive){fold=false;wasActive=true}
  const mates=d.peers.filter(a=>a.id!==d.me).slice(0,3);
  const h=fold?31:33+mates.length*35;
  const border=d.connected?'#5da99d':'#dc825b';
  box(x,y,218,h,'#081a2ee8',border,6);
  const open=()=>Online26.open();
  const hover=hot(x,y,183,h,open);
  label(d.connected?'F10　队伍 '+d.peers.length+' / 4':d.reconnecting?'F10　重连中':'F10　连接中',x+12,y+16,158,15,hover?gold:d.connected?mint:warn,true);
  btn(x+182,y+3,32,25,fold?'＋':'－',()=>{fold=!fold},'normal',16);
  if(fold)return;
  mates.forEach((a,i)=>{
   const top=y+34+35*i;
   if(a.id===d.host)jewel(x+8,top+9,4,gold);
   label(nameOf(a),x+16,top+9,85,13,a.online?cream:faded,true);
   label(a.online?loc(a):'已掉线',x+204,top+9,96,13,!a.online?warn:a.here?mint:faded,false,'right');
   bar(x+13,top+20,193,9,a.online?a.hp/Math.max(1,a.max):0,'#ff8f76','#af3d48');
   hot(x+183,top,35,31,open)
  })
 }
 return {draw,hud,key,hide}
})();
