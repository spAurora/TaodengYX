/* 桃灯夜行 · 百器谱。装备只存造法、词条编号与任务编号，数值从本表计算。 */
;(()=>{
 'use strict';
 const words=s=>s.split(' ');
 const titles=[
  [
   '青杏 雨笋 风麦 水镜 幽菇 铜贝 鸣沙 冰凌 炉烟 白翎 游萤 灯花',
   '渡口短褂 竹青衫 穗纹布袍 荷叶蓑 洞苔衣 鲛绫褂 行沙披风 鹿裘大衣 耐火皮袍 云丝衫 夜摊长褂 僧舍棉衣',
   '渔家草屐 竹编高履 踏穗鞋 蒲叶履 攀岩钉靴 澄波屐 驼绒靴 暖炉鞋 铁底履 鹤行靴 赶市鞋 朝山屐',
   '桃木牌 竹叶坠 谷粒珠 红菱环 小萤灯 珍贝串 风砾坠 冰梨玉 熔芯石 卷云牌 旧铜钱 香火扣'
  ],[
   '渡雁斜阳 问竹听泉 千顷金 菱波拂月 万壑鸣 龙宫夜雨 关山破 朔风寒 烈日烬 碧落九霄 起夜渡 荒寺惊雷',
   '十里绯霞 映竹禅衣 千禾甲 浮莲水袖 蛛丝夜袍 碧海护心 黄沙战铠 寒星雪貂衣 铁山烈甲 天风鹤氅 万鬼绣衣 焚灯法袍',
   '踏花寻鹿 林间飞叶 逐雀靴 浮萍靴 洞天流光 鲛影履 踏阵铁靴 千里冰痕 飞火轮履 步虚云靴 夜游无声 金刚踏月',
   '照影玦 玉笛扣 望秋铃 含露珠 银蛛鉴 镇潮印 大漠孤星 冻泉璧 开炉印 归鸿佩 长街命钱 千灯轮'
  ],[
   '鸣泉 锻竹 金粟 绣波 碎星 断潮 驱风 霜裂 丹心 云裁 幽篁 却邪',
   '百缀护衣 竹节皮甲 粟金战衣 锦纹莲甲 暗铆衣 银鳞护袍 铁砂链甲 凝霜铠 熔铁重铠 轻云绣袍 暮影绫甲 月轮宝衣',
   '软金行靴 精竹登履 铜扣短靴 银波踏水 蜂纹玄靴 螺旋护履 披沙重靴 百缝茸靴 火纹战靴 白绫云履 乌金锁靴 紫金定山履',
   '锻花扣 千锤竹环 流金玦 并蒂玉 刻光石 碧海银链 磨砂虎符 透雪玲珑 赤铜炼心 金线云章 青焰骨珠 刻经金印'
  ]
 ].map(f=>f.map(words));
 const unique=[
  '缺耳兔坠 双孔笛佩 百补草扣 桨心玉 环门石 潮歌螺 哨关水玉 暖雪环 铁勺印 纸鸢绳结 枣花梳坠 十二箸佩',
  '伞下听雨 竹影留痕 草人夜走 分水菱鞋 孤灯寻路 逐浪夜屐 行军不息 风雪同归 残炭暖履 白云无迹 鬼街轻踏 闻钟登阶',
  '纸影藏春 青篾护心 田神蓑衣 绯绳袍 当铺旧衣 掌灯客衣 驿使尘衣 霜夜絮衣 未寄征袍 云间剪影 赊梦披风 孤魂袈裟',
  '鹿鸣还春 破笠 清野惊鸦 莲心震泽 菌火千丝 蟹爪分潮 断蝎尾 雪狐吟 虎啸炉心 鹤唳九天 灯判敕令 将军归夜',
  '喜轿嫁衣 空钟僧袍 丰年戏衣 沉船客衫 提灯矿衣 螺钟水甲 归营号衣 冰河火衣 裂锁礼袍 倒塔云袍 三面锦袍 末席客衣',
  '双喜余烬 空山三响 金谷伏兵 血莲回舟 九影归一 鲛钟鸣夜 七旗破风 薪火渡川 断契双锋 倒悬明月 千面如一 忘川诀'
 ].map(words);
 const parts=words('兵器 衣袍 轻靴 玉佩'),weapons=words('剑 符 弓 拳'),labels=words('攻击 气血 防御 暴击');
 const source=words('拾遗委托 背街怪谈一 背街怪谈二 主线首领 普通副本 夜战副本');
 const slots=[3,2,1,0,1,0],quality=[4,3,3,4,4,4];
 const perks=words('破军 长生 铁壁 流星'),base=words('锋刃 温玉 厚甲 追光');
 const effects=[
  ['裂空',2,0,0,0],['锦心',0,19,0,0],['沉壁',0,0,2,0],['照夜',0,0,0,1],
  ['猎风',1,7,0,0],['守拙',0,8,1,0],['灵犀',0,5,0,1],['穿云',1,0,1,0],
  ['掠影',1,0,0,1],['定星',0,0,1,1],['养元',0,14,0,0],['断浪',1,4,0,0]
 ];
 const signatures=[
  ['故人心',1,21,0,0],['踏幽径',0,0,1,1],['护归人',0,16,1,0],
  ['平山海',2,0,1,0],['谢幕礼',1,0,2,0],['斩长夜',2,0,0,1]
 ];
 const int=(v,max,min=0)=>Number.isInteger(v)&&v>=min&&v<=max;
 const tier=i=>Math.floor((i.level-1)/5);
 const level=(d,z,k)=>k===5?Math.max(d.level,z*4+4):z*4+4;
 const primary=i=>(tier(i)+i.slot+i.make)%4;
 const totalMods=q=>Math.max(0,q-1);
 function name(d,i){
  const text=i.make===3?unique[i.sig%6][Math.floor(i.sig/6)]:titles[i.make][i.slot][tier(i)];
  return text+(i.slot===0?weapons[d.job]:'')
 }
 function roll(i,make=i.q>=3?1:0){
  i.make=make;i.mods=[];
  const bag=effects.map((_,j)=>j);
  for(let n=0;n<totalMods(i.q);n++){
   const k=bag.splice(Math.floor(Math.random()*bag.length),1)[0];
   i.mods.push(k*3+Math.floor(Math.random()*3))
  }
  return i
 }
 function extra(i,lines){
  const result=[0,0,0,0],n=1+Math.floor((i.level-1)/20);
  function add(tag,values){
   for(let j=0;j<4;j++)result[j]+=values[j];
   if(lines)lines.push([tag,values.map((x,k)=>x?labels[k]+' +'+x+(k===3?'%':''):'').filter(Boolean).join('　')])
  }
  if(i.make!==undefined){
   const k=primary(i),v=[0,0,0,0];v[k]=[n,n*10,n,1][k];
   add('器胚 · '+base[k],v)
  }
  if(lines&&i.bonus>=0)lines.push([perks[i.bonus],labels[i.bonus]+' +'+Gear.primary(i,lines.rank)+(i.bonus===3?'%':'')]);
  for(const code of i.mods||[]){
   const q=code%3,fx=effects[Math.floor(code/3)];
   const stats=fx.slice(1).map((x,j)=>j===3?x:Math.round(x*(1+.25*(n-1))));
   const first=stats.findIndex(x=>x>0);
   stats[first]+=q*(first===1?5:1);
   add(fx[0]+' '+['Ⅰ','Ⅱ','Ⅲ'][q],stats)
  }
  if(i.make===3){
   const fx=signatures[i.sig%6];
   add('专属 · '+fx[0],fx.slice(1).map(x=>x*n))
  }
  return result
 }
 function done(d,id){
  const z=Math.floor(id/6),k=id%6;if(d.clear<z*4)return false;
  if(!k)return d.side?.[z]===2;
  if(k<3)return !!d.world?.records?.[48+2*z+k-1]?.done;
  if(k===3)return d.clear>=4*z+4;
  return (k===4?d.raid?.wins?.[z]:d.raid?.night?.wins?.[z])>0
 }
 function good(i){
  if(!i||typeof i!=='object'||Array.isArray(i))return false;
  if(i.make===undefined)return i.mods===undefined&&i.sig===undefined;
  if(!int(i.make,3)||!int(i.level,60,1)||!int(i.slot,3)||!int(i.q,4)||!int(i.bonus,3,i.q?0:-1)||
    !i.q&&i.bonus!==-1||!Array.isArray(i.mods)||i.mods.length!==totalMods(i.q)||
    !Array.from(i.mods).every(v=>int(v,35))||new Set(i.mods.map(n=>Math.floor(n/3))).size!==i.mods.length)return false;
  if(i.make!==3)return i.sig===undefined&&(i.make===0?i.q<=2:i.make===1?i.q>=3:i.q===2||i.q===3);
  const k=i.sig%6,z=Math.floor(i.sig/6);
  return int(i.sig,71)&&i.bonus===(z+k)%4&&i.slot===slots[k]&&i.q===quality[k]&&(k===5?i.level>=z*4+4:i.level===z*4+4)
 }
 function valid(d){
  const book=d.armory?.prizes;
  if(d.armory!==undefined&&(!Array.isArray(book)||book.length!==72))return false;
  if(book)for(let id=0;id<72;id++){
   const item=book[id];if(item===null)continue;
   if(!done(d,id)||item!==1&&(!good(item)||item.sig!==id||item.lock!==true||item.rank!==0))return false
  }
  const seen=new Set();
  for(const i of [...d.gear.slots,...d.gear.bag]){
   if(!good(i))return false;
   if(i.make===3){
    if(book?.[i.sig]!==1||seen.has(i.sig))return false;
    seen.add(i.sig)
   }
  }
  for(const i of d.haul?.spare||[])if(!good(i)||i.make===3)return false;
  for(const a of d.haul?.queue||[])if(a.item&&(!good(a.item)||a.item.make===3))return false;
  return true
 }
 function prize(d,z,k){
  return Sigil20.roll(roll({slot:slots[k],level:level(d,z,k),q:quality[k],bonus:(z+k)%4,rank:0,sig:6*z+k,lock:true},3))
 }
 function quest(d,z,k){
  if(!int(z,11)||!int(k,5))return '';
  const id=z*6+k;
  if(!done(d,id))return '';
  const a=d.armory??={prizes:Array(72).fill(null)};
  if(a.prizes[id]!==null)return '';
  const i=prize(d,z,k);
  if(Gear.init(d).bag.length>=80){a.prizes[id]=i;return Gear.label(d,i)+'（图鉴待领）'}
  a.prizes[id]=1;return Gear.take(d,i)
 }
 function claim(d,z,k){
  if(d!==s||!done(d,z*6+k))return;
  if(d.gear.bag.length>=80){toast('请先腾出一格行囊，装备会留在图鉴。');return}
  const id=z*6+k,p=d.armory?.prizes[id];if(p===1)return;
  let result;
  if(p){d.armory.prizes[id]=1;result=Gear.take(d,p)}
  else result=quest(d,z,k);
  if(result){toast('已领取并锁定　'+result,gold);sound('coin')}
 }
 const views=new WeakMap(),edge='#506f80';
 const state=d=>{
  if(!views.has(d))views.set(d,{page:0,item:d.gear.bag[0]||d.gear.slots[0],tab:0,z:Math.min(11,d.pos[0]),kind:0,level:Math.floor((d.level-1)/5),slot:0,family:0});
  return views.get(d)
 };
 function select(d,i){
  const u=state(d);u.tab=0;u.item=i;u.page=Math.max(0,Math.floor(d.gear.bag.indexOf(i)/12))
 }
 function route(d,i){
  if(i.make===3){
   const z=Math.floor(i.sig/6),k=i.sig%6;
   return BOOK[z].name+' · '+source[k]+(k===0?' · '+BOOK[z].npc:k===3?' · '+BOOK[z].boss:'')
  }
  if(i.make===undefined)return '原有装备 · 保留旧词条和属性';
  return ['退妖、宝箱、巡夜等 · 凡品至灵品','首领、精英、宝箱及戏牌兑换 · 玄品或绝品','铁铺定部位打造 · 灵品或玄品'][i.make]
 }
 function tabs(u){
  const a=s.armory?.prizes;
  const held=Array.from({length:72},(_,j)=>j).filter(j=>a?.[j]!==1&&done(s,j)).length;
  frame('百器谱','十二级段　·　144 件常规装备　·　72 件任务珍品　·　已领 '+(a?.filter(x=>x===1).length||0)+' / 72');
  ['随身装备','分级图鉴',held?'任务珍品 · 待领 '+held:'任务珍品'].forEach((v,j)=>btn(164+192*j,142,182,44,v,()=>u.tab=j,u.tab===j?'gold':'normal',17));
  btn(738,142,99,44,'观器',()=>u.tab=3,u.tab===3?'gold':'jade',17);btn(847,142,98,44,'铁铺  U',()=>openPanel('shop'),'normal',17);
  btn(954,142,158,44,'行囊  B',()=>{if(u.tab===0)Gear.inspect(s,u.item);openPanel('bag')},'jade',17)
 }
 function current(u){
  const g=s.gear,n=Math.max(1,Math.ceil(g.bag.length/12));
  if(!g.slots.includes(u.item)&&!g.bag.includes(u.item))select(s,g.bag[0]||g.slots[0]);
  u.page=Math.min(u.page,n-1);
  for(let j=0;j<4;j++){
   const x=164+124*j,i=g.slots[j],on=i===u.item;
   const h=hot(x,204,116,80,()=>u.item=i);
   box(x,204,116,80,on?'#655035':h?'#225767':'#122e43',on?gold:edge,6);
   Gear.icon(c,x+58,229,47,Gear.art(s,i),i.q);
   center(parts[j]+' +'+i.rank,x+58,266,16,on?gold:cream,true)
  }
  for(let j=0;j<12;j++){
   const x=164+j%2*248,y=295+Math.floor(j/2)*45,i=g.bag[12*u.page+j];
   const h=i&&hot(x,y,240,40,()=>u.item=i);
   box(x,y,240,40,i===u.item?'#514035':h?'#284c59':'#0e2436',i===u.item?gold:edge,5);
   if(!i)continue;
   Gear.icon(c,x+23,y+20,34,Gear.art(s,i),i.q);
   txt(nameOrOld(i),x+46,y+20,16,Gear.quality[i.q],'left',true,sans,0,126);
   txt((i.lock?'锁 ':'')+i.level+'级',x+230,y+20,14,i.lock?gold:muted,'right')
  }
  if(!g.bag.length)center('行囊空空，可查看上方四件穿戴装备。',408,428,18,cream,true,4);
  btn(164,575,124,43,'上一页',()=>u.page--,u.page?'normal':'off',16);
  center('行囊　'+(u.page+1)+' / '+n,408,597,17,cream);
  btn(528,575,124,43,'下一页',()=>u.page++,u.page+1<n?'normal':'off',16);
  return u.item
 }
 const nameOrOld=i=>Gear.name(s,i);
 function sample(slot,level,make,q,sig){
  return {slot,level,make,q,sig,rank:0,bonus:sig===undefined?-1:(Math.floor(sig/6)+sig%6)%4,mods:[]}
 }
 function library(u){
  for(let j=0;j<12;j++)btn(164+j%6*82,205+Math.floor(j/6)*40,77,35,(j*5+1)+'–'+(j*5+5),()=>u.level=j,u.level===j?'gold':'normal',16);
  const lv=u.level*5+5;let selected;
  for(let f=0;f<3;f++){
   const x=164+165*f;
   center(['野外 · 灵品','宝藏 · 绝品','铁铺 · 玄品'][f],x+78,304,16,cream,true);
   for(let j=0;j<4;j++){
    const y=325+j*73,i=sample(j,lv,f,[2,4,3][f]),on=f===u.family&&j===u.slot;
    const hover=hot(x,y,158,65,()=>{u.slot=j;u.family=f});
    box(x,y,158,65,on?'#544038':hover?'#205264':'#132f42',on?gold:edge,7);
    Gear.icon(c,x+27,y+32,46,Gear.art(s,i),i.q);
    txt(name(s,i),x+53,y+22,16,Gear.quality[i.q],'left',true,sans,0,99);
    txt(parts[j],x+53,y+45,14,muted);
    if(on)selected=i
   }
  }
  return selected
 }
 function relics(u){
  for(let z=0;z<12;z++){
   const x=164+82*(z%6),y=204+Math.floor(z/6)*41;
   btn(x,y,77,36,BOOK[z].name,()=>u.z=z,z===u.z?'gold':'normal',15);
   if(source.some((_,k)=>done(s,6*z+k)&&s.armory?.prizes[z*6+k]!==1))jewel(x+69,y+7,6,mint)
  }
  const z=u.z;let selected;
  for(let k=0;k<6;k++){
   const x=164+248*(k%2),y=295+110*Math.floor(k/2),id=z*6+k,got=s.armory?.prizes[id];
   const item=got===1?[...s.gear.slots,...s.gear.bag].find(i=>i.sig===id):got;
   const i=item||sample(slots[k],level(s,z,k),3,quality[k],id);
   const h=hot(x,y,240,102,()=>u.kind=k),on=u.kind===k,can=done(s,id);
   box(x,y,240,102,on?'#4e3e34':h?'#265566':'#122d42',on?gold:edge,8);
   Gear.icon(c,x+40,y+48,63,Gear.art(s,i),i.q);
   txt(source[k],x+79,y+23,15,muted);
   txt(name(s,i),x+79,y+50,18,Gear.quality[i.q],'left',true);
   txt(got===1?'已领取':can?'待领取':'尚未完成',x+79,y+79,15,can&&got!==1?mint:muted);
   if(on)selected={item:i,real:!!item,got,can}
  }
  return selected
 }
 function describe(i,real){
  const equipped=s.gear.slots[i.slot],rank=equipped.rank;
  const lines=[];lines.rank=rank;extra(i,lines);
  const hue=Gear.quality[i.q],on=i===equipped;
  box(669,204,443,415,grad(0,204,619,'#203d51','#102335'),edge,9);
  Gear.icon(c,726,255,81,Gear.art(s,i),i.q);
  txt(Gear.label(s,i),778,236,20,hue,'left',true,sans,0,179);
  txt(i.level+' 级　'+parts[i.slot]+'　同部位强化 +'+rank,778,268,16,cream);
  center(route(s,i),891,305,16,mint);
  rule(690,327,401,edge);
  const old=Gear.stats(s),next=Gear.stats(s,i);
  ['atk','hp','def','crit'].forEach((k,j)=>{
   const x=731+106*j,v=n=>j===3?Math.round(100*n)+'%':String(n);
   center(labels[j],x,350,15,muted);
   txt(on?v(old[k]):v(old[k])+'→'+v(next[k]),x,376,16,next[k]>old[k]?mint:next[k]<old[k]?'#ffa288':cream,'center',true,sans,0,98)
  });
  center(on?'当前全部装备加成':real?'全部装备加成　·　当前 → 换上后':'图鉴样品　·　当前 → 仅计固定属性',890,405,15,gold);
  rule(690,425,401,edge);
  if(!real){
   const n=totalMods(i.q)+Number(i.make!==3);
   lines.push(['随机词条',n+' 条　·　获得时确定'])
  }
  if(!lines.length)lines.push(['初始装备','没有额外词条']);
  lines.forEach(([tag,val],j)=>{
   const x=687+Math.floor(j/3)*207,y=453+(j%3)*52;
   box(x,y-19,201,48,'#0b2133',null,4);
   txt(tag,x+10,y-6,14,tag.includes('专属')?gold:muted,'left',true);
   txt(val,x+10,y+14,15,cream,'left',false,sans,0,181)
  })
 }
 function panel(){
  const u=state(s);tabs(u);let i,real=false,pr;
  if(u.tab===3)return Gallery18.panel();if(u.tab===0){i=current(u);real=true}
  if(u.tab===1)i=library(u);
  if(u.tab===2){pr=relics(u);i=pr.item;real=pr.real}
  describe(i,real);
  if(u.tab===2&&pr.got!==1){
   const d=s,z=u.z,k=u.kind;
   if(pr.can)btn(967,217,130,38,'领取并锁定',()=>claim(d,z,k),'gold',16)
  }else if(real&&s.gear.bag.includes(i)){
   btn(967,217,130,38,'直接换上',()=>{Gear.equip(s.gear,i);Gear.inspect(s,i);toast('换上了'+nameOrOld(i),mint)},'jade',16)
  }else if(u.tab===1&&u.family===2){
   btn(967,217,130,38,'铁铺打造',()=>{Gear.inspect(s,s.gear.slots[i.slot]);openPanel('shop')},'jade',16)
  }
 }
 window.Armory={good,details:(i,rank=i.rank)=>{const lines=[];lines.rank=rank;extra(i,lines);return lines},name,roll,extra,quest,valid,select,panel}
})();
