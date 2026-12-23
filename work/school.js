/* 桃灯夜行 · 师门亲传。一转保留两式，二转择一支追加三式。
   书目只提供招式数据，等级、传承物、附加判定与专精由外层统一处理。 */
;(()=>{
 'use strict';
 const unlock=[12,18,28,32,38];
 const palette={wind:'#8af8be',water:'#78d6ff',light:'#ffec97',earth:'#f3c077',
   fire:'#ff855b',ice:'#9cf4ff',thunder:'#ccb6ff',shadow:'#df97ff'};
 // 每组首项是派名，次项以 0..4 对应 25..29，J 表示插入普攻。
 // 招名、招式形态、元素、命中效果、组合奖励、距离、段数、总倍率、内力、时长、说明。
 const branches=[
  [ // 剑客
   ['踏风剑侠','01',
    ['柳堤试锋','line','wind','shatter','mend',515,2,2.62,22,.51,'双剑气贯穿破甲'],
    ['过桥无痕','lunge','wind','none','pierce',254,3,3.52,24,.58,'穿步连斩甲裂处']],
   ['惊鸿剑仙','JJJ024',
    ['鸿雁投沙','sky','earth','shatter','focus',522,3,4.15,32,.84,'剑尖落下再破重甲'],
    ['白翎开剪','fan','wind','slow','echo',334,4,4.82,36,.76,'羽刃交剪拖慢来敌'],
    ['长虹渡关','line','light','none','pierce',686,5,5.80,44,1.03,'五重剑气穿透甲隙']],
   ['掠影剑主','JJ2034',
    ['残灯缝影','trap','shadow','bind','mend',438,4,3.88,32,1.28,'在前方布阵缚足'],
    ['飞檐借月','vortex','shadow','slow','pierce',402,4,4.14,35,.86,'月牙掠地收拢群妖'],
    ['入夜无声','sky','shadow','none','snare',548,6,5.63,43,1.12,'在受困敌群上方落剑']]
  ],[
   ['定澜剑宗','01',
    ['潮生抱石','vortex','water','slow','shield',337,3,2.55,21,.64,'潮心聚妖拖慢脚步'],
    ['水纹分月','nova','water','drain','snare',290,3,2.97,25,.67,'挥出环形剑气汲血']],
   ['寒潭剑隐','234',
    ['深潭含雪','frost','ice','freeze','mend',522,4,3.56,33,.87,'左右升起四排冰刺'],
    ['冻浦磨锋','wave','ice','shatter','snare',482,3,4.08,35,.75,'冰层横推割开护甲'],
    ['霜镜鸣雷','arc','thunder','none','pierce',514,5,4.52,45,1.03,'逐镜跳电引发碎冰']],
   ['归舟剑使','01J23J4',
    ['逆水摇橹','lunge','water','shatter','shield',255,2,4.00,30,.61,'挺剑冲身破甲护体'],
    ['双桨平波','fan','water','drain','pierce',326,2,4.14,35,.71,'两片浪刃汲取气血'],
    ['灯船归渡','wave','light','slow','execute',543,5,5.79,43,1.02,'灯影叠浪截住残敌']]
  ],[ // 符师
   ['赤练天师','01',
    ['纸燕衔炭','fan','fire','burn','mend',370,3,2.08,21,.57,'三只火燕散开点燃'],
    ['朱砂催焰','line','fire','none','ignite',599,2,3.42,24,.59,'两道赤符贯穿火场']],
   ['丹火符君','JJJ234',
    ['炉门引风','vortex','wind','shatter','focus',450,3,3.89,31,.82,'开炉吸敌削去护甲'],
    ['金乌炼砂','trap','fire','burn','pierce',462,5,3.55,36,1.40,'丹砂铺地反复引火'],
    ['九转归丹','nova','fire','drain','ignite',342,4,4.91,44,.96,'引燃丹气汲取群敌气血']],
   ['焚云天师','234',
    ['云脚藏烟','sky','fire','burn','echo',627,4,3.27,31,.91,'漫天符灰引燃远敌'],
    ['雷书破阵','arc','thunder','shatter','focus',612,4,3.61,35,.88,'跳电撕开精怪护甲'],
    ['天炉泼墨','sky','shadow','none','ignite',678,6,5.64,45,1.16,'六道焦墨落入火中']]
  ],[
   ['掌灯灵使','01',
    ['灯罩扣魂','trap','light','bind','shield',445,4,2.68,21,1.19,'金环缚足阻住去路'],
    ['纸鱼引渡','wave','water','drain','snare',482,3,2.93,25,.67,'纸鱼溯水汲取气血']],
   ['引魂灯主','JJ2034',
    ['夜叩三更','nova','shadow','stun','mend',294,3,3.71,31,.71,'三声更鼓震晕近敌'],
    ['井底垂丝','vortex','shadow','shatter','snare',423,4,4.27,35,.84,'灯丝收拢受困者破甲'],
    ['灯河万盏','line','light','none','pierce',625,6,5.82,44,1.05,'一线灯火洞穿甲隙']],
   ['守夜灵官','01J23J4',
    ['玉漏添水','frost','ice','freeze','mend',506,3,3.69,32,.80,'寒水滴落沿地凝冰'],
    ['司更巡电','arc','thunder','slow','shield',575,4,3.65,35,.87,'引电碎冰迟滞群敌'],
    ['破晓金鸡','fan','light','stun','focus',391,5,5.14,43,1.01,'金翎破晓照晕群敌']]
  ],[ // 弓手
   ['风弦游侠','01',
    ['穿竹留白','line','wind','shatter','mend',640,1,2.80,22,.51,'一箭穿竹凿开敌甲'],
    ['花雨裁烟','sky','wind','none','pierce',609,4,3.43,25,.74,'四重羽雨覆盖甲隙']],
   ['追日神射','JJJ0234',
    ['曙色开弦','fan','light','burn','focus',398,3,3.25,31,.70,'晨光成扇点燃强敌'],
    ['赤轮滚地','wave','fire','none','ignite',576,4,4.68,35,.88,'火轮疾滚追击燃敌'],
    ['金羽贯天','line','light','none','echo',700,6,6.08,46,1.06,'六支金箭连贯长空']],
   ['穿杨羽客','JJ0234',
    ['落叶知秋','sky','wind','slow','pierce',668,4,4.08,31,.84,'叶箭密落拖慢敌群'],
    ['鸦羽织网','trap','shadow','bind','snare',543,5,4.06,35,1.36,'鸦羽交叉结网缚足'],
    ['一矢空城','line','earth','none','execute',698,1,5.98,46,.99,'重箭穿阵收割残敌']]
  ],[
   ['霜月猎手','01',
    ['霜蹄踏露','frost','ice','freeze','shield',526,3,2.48,22,.72,'冰痕两边展开护身'],
    ['冷泉追响','line','ice','none','snare',643,3,3.41,24,.63,'三发寒箭追射冻敌']],
   ['白鹿箭侯','2034',
    ['林下鹿哨','vortex','wind','slow','mend',459,3,3.80,31,.82,'林风打旋收拢迟敌'],
    ['雪堆鹿角','trap','ice','shatter','snare',497,4,4.10,35,1.31,'鹿角伏阵刺开敌甲'],
    ['银角引霆','arc','thunder','none','pierce',644,6,4.56,46,1.10,'霜角间跳电破冰']],
   ['猎月巡使','02J31J4',
    ['踏月翻身','lunge','wind','bind','snare',252,3,3.88,30,.61,'突身放索缚住冻敌'],
    ['弯弓照夜','nova','light','shatter','echo',289,4,4.29,34,.75,'回身扫射近敌破甲'],
    ['缺月补弦','sky','ice','freeze','focus',654,5,4.94,44,1.13,'霜箭覆盖强敌脚下']]
  ],[ // 拳师
   ['破军武师','01',
    ['擂鼓裂阵','fan','earth','shatter','focus',279,2,2.94,21,.52,'沉肘正面打破重甲'],
    ['点火挑灯','lunge','fire','burn','pierce',253,3,2.62,25,.57,'欺身点燃甲隙']],
   ['赤炎拳宗','JJJ01234',
    ['赤蛇缠腕','vortex','fire','slow','ignite',327,3,3.83,31,.77,'赤练收紧聚拢燃敌'],
    ['星炭连珠','fan','fire','burn','echo',298,5,3.54,35,.78,'五记短拳续上灼烧'],
    ['焚舟破釜','nova','fire','none','ignite',355,4,5.80,45,1.02,'周身炸焰追击燃敌']],
   ['怒山武圣','0234',
    ['石狮蹬门','wave','earth','stun','pierce',408,2,3.80,32,.69,'双掌冲开重甲震晕'],
    ['崩崖落斧','sky','earth','shatter','snare',436,3,4.30,35,.87,'落肘砸开受困敌甲'],
    ['雷鼓撼城','nova','thunder','none','execute',366,6,6.12,46,1.09,'六声掌雷震散残敌']]
  ],[
   ['铁衣罗汉','01',
    ['铜钟抱柱','nova','earth','bind','shield',259,2,2.61,21,.55,'钟声缚足护身'],
    ['卸甲归田','fan','earth','shatter','snare',293,3,3.05,25,.60,'近身三掌剥去敌甲']],
   ['金身禅师','JJ01234',
    ['石佛推门','wave','light','none','pierce',442,3,4.40,32,.75,'佛光沿路穿过甲隙'],
    ['莲座听雨','trap','water','drain','mend',356,5,3.68,35,1.35,'莲池抽回气血和内力'],
    ['金轮伏魔','nova','light','stun','focus',361,5,5.29,44,1.01,'金轮横扫镇住群妖']],
   ['镇岳尊者','01J23J4',
    ['卧虎吞溪','vortex','water','slow','mend',342,3,3.79,30,.76,'回掌卷水聚敌减速'],
    ['雪岭封关','frost','ice','freeze','snare',472,4,4.02,36,.91,'冰棱合围迟滞之敌'],
    ['沉岳归根','fan','earth','drain','execute',345,2,5.33,45,.94,'双掌沉落汲取残血']]
  ]
 ];
 function list(s){
  if(!s||!Number.isInteger(s.job)||s.job<0||s.job>3||![1,2].includes(s.tier))return [];
  const group=branches[2*s.job+s.tier-1],path=s.lineage?.path,result=[];
  function add([school,seq,...rows]){
   for(const [name,type,element,effect,rune,range,count,mult,mp,span,desc] of rows){
    const id=25+result.length;
    result.push({id,name,type,element,effect,rune,range,count,mult,mp,span,desc,
      school,color:palette[element],cd:0,unlock:unlock[id-25]})
   }
   const chain=[...seq].map(k=>k==='J'?'J':result[Number(k)].name).join('→');
   for(let k=result.length-rows.length;k<result.length;k++)result[k].chain=chain
  }
  add(group[0]);if(path===1||path===2)add(group[path]);
  return result
 }
 window.School={list}
})();
