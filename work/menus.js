'use strict';
function titleBG(){
 c.drawImage(images[screen==='title'?9:1],0,0,W,H);
 let a=c.createLinearGradient(0,0,720,0);a.addColorStop(0,'#00152263');a.addColorStop(1,'#02142800');rect(0,0,720,H,a);
 for(let i=0;i<64;i++){
  let u=(i*43.6+t*(11+ i%15))%1370-36,v=(i*109+t*(9+i%9))%775-20;
  c.save();c.translate(u,v);c.rotate(i+t*.8);c.globalAlpha=.42+Math.sin(t*2+i)*.32;
  if(i%5===0)ellipse(0,0,6,2,'#ffb9ae');else jewel(0,0,1.5+i%3*.7,'#ffe6a1');c.restore()
 }
}
function loadRecent(){let a=+(getLocal(slotKey+'last')||0);return slotData[a]?a:slotData.findIndex(Boolean)}
function startDefault(){let i=loadRecent();if(i>=0)loadSlot(i);else startPicker(0)}
function chooseSlot(i){slot=i;if(slotData[i])loadSlot(i);else startPicker(i)}
function title(){
 const x=308;
 c.save();c.shadowBlur=20;c.shadowColor='#011522';c.translate(x,248);c.rotate(-.065);
 const offset=[0,12,-3,15],sizes=[148,130,142,128];
 for(let i=0;i<4;i++){
  let v='桃灯夜行'[i],xx=-184+i*123,y=offset[i];brush(v,xx+4,y+6,sizes[i],'#974f2a');brush(v,xx,y,sizes[i],grad(0,-60,72,'#fffce4','#f9be67'))
 }
 c.restore();
 let ruby='#a02d28';box(552,224,32,67,ruby,'#ffc791',5);box(555,227,26,61,null,'#ffc791',3);
 brush('双',568,244,22,'#ffe5b2');brush('侠',568,271,22,'#ffe5b2');
 rule(138,344,82,'#d6b475');rule(397,344,82,'#d6b475');brush('万 象 流 光',309,344,32,'#ffdf9c');center('2.7　·　按 C 预览招式　·　F10 组队',309,387,16,'#ffedc9');
 let idx=loadRecent();
 btn(171,418,274,60,idx>=0?'继续冒险':'踏入江湖',startDefault,'gold',25);
 btn(171,493,132,44,'角色存档',()=>{slot=Math.max(0,idx);screen='slots'},'normal',17);
 btn(313,493,132,44,'操作指南',()=>openPanel('guide'),'normal',17);
 if(idx>=0){let q=slotData[idx];center(jobs[q.job]+'  ·  '+q.level+' 级    '+BOOK[q.pos[0]].name,308,570,17,cream,false,3)}
 else center('按 Enter 开始',308,570,16,cream,false,3);
 btn(171,596,274,45,'F9　双人挑战',Coop25.open,'jade',20);
 btn(24,659,104,39,enabled?'音效　开':'音效　关',toggleSound,'normal',16);
 btn(380,659,126,39,'画面设置',()=>openPanel('display18'),'normal',16);btn(138,659,82,39,'全屏',full,'normal',16);btn(231,659,139,39,'桃灯原声集',()=>openPanel('score'),'jade',16)
}
function charSelect(){
 shade(.69);brush('初 入 江 湖',640,77,52,gold);
 center('挑一门趁手的功夫　·　十二级可选转职流派',640,134,19,cream);
 let sub=['近身剑法  ·  进退自如','远攻咒法  ·  狐火灼敌','百步穿杨  ·  连珠穿透','贴身搏击  ·  震慑群妖'];
 let paths=['踏风剑侠  /  定澜剑宗','赤练天师  /  掌灯灵使','风弦游侠  /  霜月猎手','破军武师  /  铁衣罗汉'];
 for(let i=0;i<4;i++){
  let x=102+i*272,y=178,sel=job===i,hover=hot(x,y,258,370,()=>job=i);
  box(x,y,258,370,grad(x,y,y+370,sel?'#1f6663f7':'#193840f2','#0a202afc'),sel||hover?'#ffd77c':'#789290',14);
  box(x+5,y+5,248,360,null,sel?'#bf9a58':'#314d4e',10);
  center('壹贰叁肆'[i],x+30,y+28,18,sel?gold:muted);
  if(sel)jewel(x+226,y+27,8,gold);
  let xx=x+129;
  let light=c.createRadialGradient(xx,306,1,xx,306,123);light.addColorStop(0,jobcolors[i]+'69');light.addColorStop(1,jobcolors[i]+'00');ellipse(xx,306,130,130,light);
  shadow(xx,380,71);drawHero(c,xx-10,380,{job:i,look,attack:0,dir:1,run:false,air:false,vy:0,tier:0,rank:0},t+i,1.77);
  brush(jobs[i],xx,418,39,sel?gold:cream);center(sub[i],xx,460,17,jobcolors[i]);rule(x+35,482,188);
  center(paths[i],xx,509,16,muted)
 }
 btn(102,558,96,52,'返回',()=>{clearInput();screen='title'});
 btn(436,558,203,52,'装束 · '+['青衫少侠','双髻侠女','白发游侠','紫衣侠女'][look],()=>look=(look+1)%4,'jade',17);
 btn(651,558,207,52,hard?'险路 · 强敌':'寻常 · 轻松',()=>hard=!hard,hard?'red':'normal',18);
 btn(873,555,304,58,'选择'+jobs[job]+'　·　出发',()=>begin(job),'gold',22);
 center(hard?'险路　敌人气血增加六成、伤害增加四成，铜钱更多。可在歇脚时切换。':'← → 选择职业　·　点击装束换造型　·　Enter 确定',640,661,17,cream,false,3)
}
function drawSlots(){
 shade(.64);plate(165,83,950,594);brush('江 湖 名 册',640,153,47,gold);
 for(let i=0;i<4;i++){
  let y=196+i*101,d=slotData[i];
  box(226,y,828,96,slot===i?'#205151':'#102f3b',slot===i?'#e8c680':'#41626a',10);
  brush('壹贰叁肆'[i],267,y+49,36,gold);
  if(d){
   drawHero(c,342,y+86,{dir:1,mask20:d.costume20?.mask??15,items20:d.gear.slots,job:d.job,style:d.style,look:d.look,tier:d.tier,ranks:d.gear.slots.map(a=>a.rank),attack:0},t,.73);
   txt((d.alias||'小侠')+'  ·  '+Arts.stats(d).title+'  '+d.level+'级  '+BOOK[d.pos[0]].name,397,y+32,19,cream,'left',true,sans,0,359);
   txt('灯火 '+Math.floor(d.clear/4)+'/12      '+new Date(d.saved).toLocaleString('zh-CN',{hour12:false}),407,y+65,15,muted);
   btn(773,y+26,142,44,'继续',()=>chooseSlot(i),'gold');
   btn(927,y+26,96,44,'重建',()=>{slot=i;confirmAction('重建第 '+(i+1)+' 栏角色会覆盖存档，确定继续？',()=>{menu='';startPicker(i)})},'red',16)
  }else{txt('虚位以待',346,y+47,21,muted);btn(774,y+26,247,44,'创建新角色',()=>chooseSlot(i),'jade')}
  hot(226,y,540,96,()=>slot=i)
 }
 btn(228,610,136,42,'返回',()=>screen='title');btn(794,610,259,42,'导入存档到第 '+(slot+1)+' 栏',()=>file.click(),'normal',16)
}
function pausePanel(){
 plate(399,66,482,588);brush('歇 一 歇',640,122,45,gold);
 center('第 '+(slot+1)+' 栏　·　'+st.title+' '+s.level+' 级　·　'+Math.floor(s.play/60)+' 分钟',640,170,16,muted);
 let items=[['继续游戏',back],['操作指南',()=>openPanel('guide')],['导出存档',exportSave],['返回城镇',()=>village(sc.room===5?maxStage()>>2:sc.zone)],['音效  '+(enabled?'开':'关'),toggleSound],['震屏  '+(screenShake?'开':'关'),()=>{screenShake=!screenShake;putLocal(slotKey+'shake',screenShake?'1':'0')}],['画面设置',()=>openPanel('display18')],['保存并回标题',goTitle]];
 for(let i=0;i<items.length;i++)btn(444+i%2*203,205+Math.floor(i/2)*65,190,54,...items[i],i===0?'gold':'normal');
 for(let j=0;j<4;j++)btn(444+j*100,472,93,45,['F2 万象','F4 连猎','F6 异界','F8 演武'][j],()=>openPanel(['hub20','farm20','realm20','dojo20'][j]),'jade',16);
 btn(444,526,190,38,'F9　双人挑战',()=>Online26.active()?toast('请先按 F10 退出队伍'):Coop25.open(),'jade',17);
 btn(647,526,190,38,'F10　主线组队',Online26.open,'gold',17);
 if(badSave)center('自动保存受限，请导出存档',640,189,14,'#ff865f');
 btn(444,579,392,42,(s.hard?'险路 · 强敌':'寻常 · 轻松')+'　切换难度并回镇',()=>{s.hard=!s.hard;village(Math.min(maxStage()>>2,sc.zone))},s.hard?'red':'jade',16)
}
function guide(){
 frame('操作指南','F2 万象录　·　五类菜单均可直接点选');
 let rows=[['A D  /  ← →','左右移动'],['空格  /  W  /  ↑','二段跳 · Ctrl + W 或 ↑ 大跳'],['S + 空格','从平台落下'],['Shift / 双击方向','轻功闪身，短暂免疫伤害'],['J','按住自动连击，回复内力'],['K L U I O 7 8 9','绝招与心法，按 E 切换三卷'],['H  /  1','金疮药，回复气血与内力'],['F  /  回车','互动或查看战果，Esc 留场'],['B  /  R','打开行囊 / 一键换装'],['C  /  V','武学与转职 / 灵狐培养'],['Q  /  N','寻物委托 / 妖怪图鉴'],['M  /  T','驿站 / 回城 · 点小地图放大'],['Z 或 Ctrl  /  0','按住吸魂 / 满魂后放魂术'],['Esc  /  P','暂停、导出存档、回标题']];
 for(let i=0;i<rows.length;i++){
  let x=i<7?169:650,y=163+i%7*48;
  box(x,y-18,152,36,'#0a222d','#476871',6);center(rows[i][0],x+76,y,16,gold,true);txt(rows[i][1],x+166,y,17,cream)
 }
 rule(177,497,922);center('2 封印物　·　紫魂填满后按 6 去铁铺强化　·　Tab 经脉　·　小地图白点是你，金色是宝箱，红色是精英。',640,535,17,cream);
 center('单引号 自由配招　·　反斜杠 百器谱　·　Ctrl 或 Z 可边吸魂边出招，点击左上魂条开启自动吸魂。',640,570,17,muted);
 center('3 集市　4 灯历　5 竹道　Alt 加 6～0 换装 / 异闻 / 帮会 / 采矿 / 原声　逗号 拾取分解',640,600,17,mint);center('F2 万象录　 F3 器魂印　 F4 连猎　 F5 被动　 F6 异界试炼　 F7 试衣镜　 F8 听雨演武场',640,630,15,cream)
}
function talk(){
 let a=dialog;plate(155,365,970,293);
 brush(a.title,205,412,35,gold,'left');rule(197,438,873);
 for(let j=0;j<a.lines.length;j++)txt(a.lines[j].replace(/^小侠：/,(s.alias||'小侠')+'：'),207,472+j*36,21,j===0?cream:'#bae5d9','left',false,sans,0,864);
 if(a.result)txt(sc.drops.length?'尚有 '+sc.drops.length+' 份掉落，离场时自动收取':'F 或 Esc 留下，随时可再看战果',205,602,17,mint);
 if(a.alt)btn(665,578,164,48,a.alt,a.altFn||back);
 btn(842,578,226,48,a.action+'  ↵',a.fn,'gold',19)
}
function confirmPane(){
 plate(311,224,658,270);center(ask.msg,640,317,21,cream,true);
 btn(399,385,228,53,'取消',closeMenu);btn(653,385,228,53,'确定',ask.fn,'gold')
}
function dead(){
 plate(341,202,598,316);brush('胜败乃兵家常事',640,268,47,gold);center('阿铃把你叼了回来。装备和经验都还在。',640,332,19,cream);center('先到镇里补药、强化兵器，也可以满血重试。',640,365,16,muted);
 btn(401,414,215,54,'回镇歇息',()=>village(sc.room===5?maxStage()>>2:sc.zone));btn(636,414,241,54,'再战一次  ↵',retry,'gold')
}
function chapterTabs(k,set){
 for(let j=0;j<12;j++)btn(164+j*80,146,72,36,BOOK[j].name,()=>set(j),j===k?'gold':j*4>maxStage()?'off':'normal',15)
}
function mapPanel(){Journey.map()}
let recall=-1;
function journalPanel(){
 frame('拾遗簿','已交还 '+s.side.filter(n=>n===2).length+' / 12　 正街宝箱 '+Object.keys(s.chests).length+' / 36　 背街宝箱 '+Object.entries(s.world.records).filter(([k,v])=>k>=48&&k<72&&v.box).length+' / 24');
 chapterTabs(journal,j=>{journal=j;recall=-1});
 let z=journal,d=BOOK[z],stage=s.side[z];
 box(167,207,945,155,'#0b2933','#55797d',11);
 brush('第'+nums[z]+'章　'+d.title,195,243,30,gold,'left');
 const end=s.clear>=z*4+4,mid=!!s.clues?.[z]||end;
 let page=recall>=0?recall:end?2:mid?1:0;
 txt('本章进度  '+clamp(s.clear-z*4,0,4)+' / 4',674,243,16,mint,'right');
 for(let i=0;i<3;i++)btn(723+120*i,222,112,37,['起因','线索','后话'][i],()=>recall=i,i===1&&!mid||i===2&&!end?'off':page===i?'gold':'normal',16);
 let a=[d.intro,CLUES[z],d.outro][page];
 txt(a[0].replace(/^小侠：/,(s.alias||'小侠')+'：'),196,290,19,cream);txt(a[1].replace(/^小侠：/,(s.alias||'小侠')+'：'),196,327,19,cream);
 brush(d.side,185,411,31,gold,'left');txt(d.npc+' 的委托',1084,410,18,muted,'right');
 txt(stage===2?d.thanks:d.request,187,465,20,cream);
 txt(stage===2?(After.done(s,z)?'已回访 · '+d.npc:After.hint(z)):stage===1?'已找到「'+d.item+'」':'登上本章正街任一野外地图的高台，靠近宝箱按 F。',187,509,18,mint);
 txt('谢礼　绝品装备 × 1',186,568,18,gold);txt('锻石 × 8　铜钱 × 240',186,596,17,cream);
 if(z===0)btn(525,554,145,55,Bowl.label(s),()=>Bowl.go(),'normal',17);
 btn(680,554,156,55,Pairs.label(s,z),()=>openPanel('pairs'),'jade',16);
 btn(851,554,233,55,stage===2?(After.done(s,z)?'已回访':'回镇探望'):stage===1?'交还纪念物':'前往寻宝',()=>stage===2?World.goto(z,4,0,After.x(z)):stage===1?collect(z):travel(z*4),stage===2&&After.done(s,z)?'off':'gold')
}
function bestiary(){
 frame('百妖图鉴','已遇 '+Object.keys(s.seen).length+' / 48　　累计退妖 '+s.kills);
 chapterTabs(bookPage,j=>bookPage=j);
 let d=BOOK[bookPage];
 for(let j=0;j<4;j++){
  let x=166+j*240,v=s.seen[bookPage*4+j],boss=j===3;
  box(x,212,226,356,grad(x,212,568,boss?'#5a3736':'#214e51','#0c222e'),boss?'#f6ae62':'#548087',12);
  center(v?'点击演示 · '+(boss?'首领':'山妖'):boss?'守 灯 人':'山 野 妖 灵',x+113,248,17,boss?gold:mint);
  shadow(x+113,430,51);
  c.save();if(!v)c.globalAlpha=.2;
  Extras.pose(x+113,430,j,boss,bookPage,!!v);
  c.restore();
  brush(v?(boss?d.boss:d.mobs[j]):'未相逢',x+113,476,30,v?cream:muted);
  center('击退  '+(v||0)+' 次',x+113,529,17,muted)
 }
 center(d.name+'　·　'+(s.seen[bookPage*4+3]?d.quote:'打败妖怪后，图鉴会记下它的模样。'),640,609,18,cream)
}
function menus(){
 if(!menu)return;
 clicks=[];shade(menu==='talk'?.25:.57);
 if(menu==='crew26')Crew26.draw();
 else if(menu==='trade26')Trade26.draw();
 else if(menu==='display18')Display18.panel();
 else if(menu==='scroll')Scroll18.panel();
 else if(menu==='wish18')Wish18.panel();
 else if(menu==='forage')Forage.panel();
 else if(menu==='storage18')Storage18.panel();
 else if(menu==='bounty18')Bounty18.panel();
 else if(menu==='forge18')Forge18.panel();
 else if(menu==='folio')Folio.panel();
 else if(menu==='armory')Armory.panel();
 else if(menu==='lineage')Lineage.panel();
 else if(menu==='wardrobe')Wardrobe.panel();
 else if(menu==='traces')Traces.panel();
 else if(menu==='guild')Guild.panel();
 else if(menu==='mine')Mine.panel();
 else if(menu==='fells')Fells.panel();
 else if(menu==='regalia')Regalia.panel();
 else if(menu==='craft')Craft.panel();
 else if(menu==='climb')Climb.panel();
 else if(menu==='hunt')Hunt.panel();
 else if(menu==='temper')Temper.panel();
 else if(menu==='raid')Raid.panel();
 else if(menu==='haul')Haul.panel();
 else if(menu==='score')Extras.score();
 else if(menu==='ferry')Extras.ferry();
 else if(menu==='patrol')patrolPanel();
 else if(menu==='market')Market.panel();
 else if(menu==='pairs')Pairs.panel();
 else if(menu==='feast')Feast.panel();
 else if(menu==='bamboo')Bamboo.panel();
 else if(menu==='music')LocalMusic.panel();else if(menu==='shrine')Shrine.panel();
 else if(menu==='seal')Vessels.panel(c,s,ui,t);
 else if(menu==='spirit')Spirit.panel(c,s,ui,t);
 else if(menu==='fish')Fishing.panel(c,s,ui,t);
 else if(menu==='honor')Honor.panel(c,s,ui,t,st);
 else if(menu==='guide')guide();
 else if(menu==='confirm')confirmPane();
 else if(menu==='pause')pausePanel();
 else if(menu==='talk')talk();
 else if(menu==='dead')dead();
 else if(menu==='atlas23')Atlas23.panel();
 else if(menu==='map')mapPanel();
 else if(menu==='journal')journalPanel();
 else if(menu==='book')bestiary();
 else if(menu==='preview21')Preview21.panel();
 else if(menu==='hub20')Hub20.panel();
 else if(menu==='dojo20')Dojo20.panel();
 else if(menu==='bag')Satchel20.panel();
 else if(menu==='sigil20')Sigil20.panel();
 else if(menu==='farm20')Farm20.panel();
 else if(menu==='realm20')Realm20.panel();
 else if(menu==='costume20')Costume20.panel();
 else if(menu==='arts')Mastery20.panel();
 else if(menu==='artsBase')Arts.panel(c,s,'arts',ui);
 else if(menu==='shop')Gear.panel(c,s,menu,ui);
 else if(menu==='fox')Arts.panel(c,s,menu,ui)
}
function render(){Frame22.paint(paintScene22)}
function paintScene22(){
 if(aliasBox?.style)aliasBox.style.display=screen==='job'&&!menu?'block':'none';
 // Repaint an opaque base even if a panorama is unavailable during GPU recovery.
 c.fillStyle='#071621';c.fillRect(0,0,canvas.width,canvas.height);
 clicks=[];c.lineCap='round';c.save();if(Display18.scale()!==1)c.scale(Display18.scale(),Display18.scale());
 if(Coop25.active())Coop25.draw();
 else if(screen==='game'){Victory.backdrop();if(!menu){hud();if(Online26.active())Avatars26.arrows();Crew26.hud()}}
 else{titleBG();if(screen==='title')title();else if(screen==='job')charSelect();else drawSlots()}
 if(!Coop25.active()){menus();Hub20.nav()}
 notices=notices.filter(a=>a.end>t);
 for(let i=0;i<notices.length;i++){let a=notices[i];c.globalAlpha=Math.min(1,(a.end-t)*3);banner(a.str,640,(menu?34:176)+i*32,a.color,17)}
 if(badSave)banner('浏览器无法自动保存，请按 Esc 导出存档',640,133,'#ffb890',16);
 c.restore();canvas.style.cursor=clicks.some(b=>inside(b.x,b.y,b.w,b.h))?'pointer':'default'
}
let last=0;
function loop(now){
 if(Frame22.blocked()){last=now;requestAnimationFrame(loop);return}
 let dt=last?Math.min(.085,(now-last)/1000):.016;last=now;t+=dt;fog=Math.max(0,fog-dt*2.6);
 if(!Coop25.active())Online26.frame();
 if(Coop25.active())Coop25.update(dt);
 else for(let n=0;n<dt;n+=1/90)tick(Math.min(dt-n,1/90));
 LocalMusic.update();Extras.update();Wind.update(sc?.zone||0,sc?.room??4,!!s&&!menu&&enabled&&!document.hidden);render();requestAnimationFrame(loop)
}
ready.then(()=>{
 Display18.restore();enabled=getLocal(slotKey+'audio')!=='0';screenShake=getLocal(slotKey+'shake')!=='0';SFX.set(enabled);refresh();document.querySelector('#splash').remove();canvas.focus();requestAnimationFrame(loop)
}).catch(e=>{console.error(e);document.querySelector('#splash').textContent='读取失败，请重新打开完整的游戏文件。'})



