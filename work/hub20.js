'use strict';
const Hub20=(()=>{
 const keys={F2:'hub20',F3:'sigil20',F4:'farm20',F5:'artsBase',F6:'realm20',F7:'costume20',F8:'dojo20'};
 // Large offline fox bags are stored as column-indexed rows. Exports stay ordinary, self-contained JSON.
 function pack(d){
  const q=d.looter20?.hold;
  if(!q||q.length<160)return JSON.stringify(d);
  const columns=[...new Set(q.flatMap(i=>Object.keys(i)))];
  return JSON.stringify({...d,looter20:{...d.looter20,hold:{columns,rows:q.map(i=>columns.map(k=>i[k]))}}})
 }
 function read(v){
  const d=JSON.parse(v),h=d?.looter20?.hold;
  if(h&&Array.isArray(h.columns)&&Array.isArray(h.rows))d.looter20.hold=h.rows.map(a=>Object.fromEntries(h.columns.flatMap((k,n)=>a[n]==null?[]:[[k,a[n]]])));
  return d
 }
 let page=0;
 const groups=['夜行必备','寻宝锻造','修行切磋','山海历练','灯市闲游'];
 const cards=[
 [['bag','行囊配装','B','看全词条 · 切换三套配装'],['arts','百技修习','C','修习招式 · 选择变式'],['farm20','百鬼连猎','F4','连续追击 · 迎战异种'],
 ['haul','灵狐拾遗','逗号','拾取优先级 · 分解与找回'],['sigil20','器魂印','F3','萃取 · 刻印 · 升阶'],['realm20','异界试炼','F6','点亮镜印 · 限时挑战'],
 ['costume20','试衣镜','F7','十二阶造型 · 动作预览'],['dojo20','听雨演武','F8','比较两轮十五秒伤害'],['map','山河图','M','选一处已抵达的目的地']],
 [['forage','掉落图鉴','Alt 1','按地域查找战利品'],['bounty18','悬赏令','Alt 2','狩猎 · 领取委托奖励'],['storage18','仓库','Alt 4','整理装备 · 批量收纳'],
 ['seal','封印物','2','收集紫魂 · 强化装备'],['forge18','铸魂','Alt 3','打造与洗炼器物'],['armory','任务装备','\\','专属词条与收集进度'],
 ['temper','镶嵌玉工','[','继续打磨心仪装备'],['regalia','套装','−','查阅套装与激活条件'],['shop','铁匠铺','U','买药 · 锻造与补给']],
 [['folio','招式谱',"'",'配置三页快捷栏'],['artsBase','被动加点','F5','灵犀诀 · 增加攻击与暴击'],['lineage','师门转职','','考校 · 选择流派'],
 ['scroll','师门秘卷','Alt 5','进阶流派绝学'],['spirit','经脉','Tab','查看魂力与战斗增益'],['fox','灵狐','V','培养同行伙伴'],
 ['honor','称号','X','佩戴称号 · 获得加成'],['journal','手记','Q','查看任务与故事进度'],['book','百鬼图','N','查看已遭遇的妖怪']],
 [['hunt','寻珍',']','选定目标与猎场'],['raid','首领战','/','赴约挑战强敌'],['climb','登高','.','山中秘径与探索进度'],
 ['fells','巡猎',';','高处猎场与索道'],['mine','矿洞','Alt 9','深入矿脉寻宝'],['patrol','夜巡','Y','巡守与百鬼楼'],
 ['bamboo','竹林','5','竹林深处的机关'],['wish18','祈签寻宝','Home','抽签 · 追踪线索'],['traces','旧迹','Alt 7','寻访散落的故事']],
 [['market','夜市','3','摊位与街市委托'],['feast','灯宴','4','查看节令与夜宴'],['guild','帮会','Alt 8','查看行会进度'],
 ['wardrobe','衣橱','Alt 6','更换衣装与发饰'],['craft','扎彩','=','点亮旅途的灯火'],['fish','垂钓','G','钓鱼 · 料理'],
 ['score','曲目','Alt 0','选择旅途配乐'],['display18','画面设置','','分辨率与显示选项'],['pause','系统','Esc','存档 · 难度 · 操作说明']]];
 function town(){
  for(let n=0;n<5;n++){
   const [k,label,key]=cards[0][[0,2,5,7,8][n]];
   btn(365+n*111,88,106,34,n===0?'F2  万象':key+' '+['','连猎','试炼','演武','地图'][n],()=>openPanel(n?k:'hub20'),n?'normal':'gold',16)
  }
 }
 function quickPassive(){
  const n=Arts.points(s);
  btn(100,589,168,28,'F5  被动加点  ·  '+n,()=>openPanel('artsBase'),n?'gold':'normal',15);
  if(inside(100,589,168,28))banner('灵犀诀加攻击与暴击　·　金钟功加气血与防御',250,565,mint,15)
 }
 function panel(){
  plate(56,31,1168,619);
  brush('万 象 录',99,74,35,gold,'left');txt('桃灯夜行  /  2.3',265,77,15,muted);
  for(let j=0;j<5;j++)btn(443+j*139,54,131,40,groups[j],()=>{page=j},j===page?'gold':'normal',18);
  btn(1155,54,42,40,'×',back,'normal',24);rule(89,111,1102);
  box(86,131,309,485,'#0d2130','#ad935c',9);
  c.save();c.beginPath();c.rect(90,135,301,278);c.clip();panorama(sc.zone,90,135,301,278,.49,true);
  rect(90,135,301,278,grad(0,150,410,'#030b1744','#0d2130eb'));
  shadow(242,365,82);drawHero(c,226,365,{...p,dir:1,attack:0,run:false,hurt:false,dash:false,air:false,vy:0},t,1.92);
  c.restore();
  banner(BOOK[sc.zone].name,240,164,gold,16);center(s.alias+'　·　'+st.title+' '+s.level+' 级',240,413,20,cream,true);
  for(let j=0;j<4;j++){const i=s.gear.slots[j];Gear.icon(c,141+j*67,470,56,Gear.art(s,i),i.q)}
  rule(111,515,257);center('攻击 '+st.atk+'　防御 '+st.def+'　暴击 '+Number((st.crit*100).toFixed(2))+'%',240,540,16,mint);
  const spare=Arts.points(s);
  btn(110,560,260,40,'F5  被动加点　·　悟性 '+spare,()=>openPanel('artsBase'),spare?'gold':'jade',17);
  banner('铜钱 '+s.gold+'　·　锻石 '+s.ore,240,384,gold,14);
  cards[page].forEach(([m,name,key,desc],n)=>{
   const x=416+n%3*261,y=131+Math.floor(n/3)*154,over=hot(x,y,249,142,()=>openPanel(m));
   box(x,y,249,142,grad(x,y,y+142,over?'#34596a':'#1f4053',over?'#1e4041':'#102133'),over?gold:'#52717e',8);
   const xx=x+45,yy=y+48;
   const badge={bag:0,haul:2,fox:2,shop:3,market:3,arts:1,book:5,map:6,pause:7,journal:4,bounty18:4,storage18:0,display18:7,forage:5,guild:4,climb:6,fells:6,patrol:4,traces:5};
   const slot={costume20:1,wardrobe:2,armory:0,regalia:1,sigil20:3,temper:3,forge18:0}[m];
   if(badge[m]!==undefined||slot!==undefined){
    box(xx-27,yy-27,54,54,grad(xx,yy-27,yy+27,'#2a324f','#121827'),'#dcbb76',8);
    if(slot!==undefined){const i=s.gear.slots[slot];Gear.icon(c,xx,yy,48,Gear.art(s,i),i.q)}
    else{c.save();c.translate(xx,yy);c.scale(1.14,1.14);Deck.emblem(badge[m],0,0);c.restore()}
   }else if(['fish','craft','feast','mine','wish18','seal'].includes(m))Forage.icon(c,xx,yy,57,(n+page*3)%12);
   else Folio.icon(c,xx,yy,57,1+(page*9+n+6)%24);
   txt(name,x+89,y+38,22,over?gold:cream,'left',true);txt(key||'点此进入',x+90,y+67,15,mint);
   line(x+17,y+92,x+231,y+92,'#7290946b');txt(desc,x+17,y+116,16,'#cee0df','left',false,sans,0,216)
  });
  center('第 '+nums[sc.zone]+' 章　·　'+BOOK[sc.zone].title+'　　　行囊 '+s.gear.bag.length+'/80　　　狐囊暂存 '+s.looter20.hold.length+' 件',801,601,17,muted);
 }
 const links=[['hub20','F2 万象'],['bag','B 配装'],['haul','拾取'],['sigil20','F3 器魂印'],['arts','C 修习'],['farm20','F4 连猎'],['artsBase','F5 被动'],['realm20','F6 试炼'],['dojo20','F8 演武']];
 function nav(){
  if(screen!=='game'||!menu||['talk','confirm','dead','pairs','pause','fish','guide','display18'].includes(menu))return;
  if(!cards.flat().some(a=>a[0]===menu)&&menu!=='hub20')return;
  links.forEach(([m,label],j)=>btn(72+j*127,666,120,37,label,()=>openPanel(m),m===menu?'gold':'jade',16))
 }
 return {pack,read,panel,nav,town,keys,quickPassive}
})();

