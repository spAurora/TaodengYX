/* 桃灯夜行 2.0 · 器魂印。印随物品，萃取后由角色保管。 */
;(()=>{
'use strict';
const slots=['兵器','衣袍','轻靴','玉佩'],grade=['凡','良','灵','玄','绝'],numeral=['','Ⅰ','Ⅱ','Ⅲ','Ⅳ','Ⅴ'];
const dyes=['#ff977c','#95eece','#a6d9ff','#e8b4ff'],odds=[0,.08,.20,.45,.75];
const list=[
 [['薪火','灼烧增伤',12,5,'%','目标正在燃烧时，直击增伤'],
  ['裂鳞','四击破甲',40,10,'%','同一目标每第 4 击增伤 {v}，并破甲 3 秒'],
  ['凝霜','控场增伤',9,3,'%','冰冻、眩晕或减速中的目标受到直击增伤'],
  ['惊岳','强敌增伤',5,2,'%','对精英与首领的直击增伤']],
 [['续命','低血回复',5,2,'%','半血以下命中，回气血上限 {v}，间隔 6 秒'],
  ['镇灯','暴击护身',1.2,.3,'秒','暴击后减伤 18%，持续 {v}，间隔 5 秒'],
  ['回风','药冷却−',.6,.2,'秒','击败精英或首领减少药品冷却'],
  ['寒甲','缚足',.8,.2,'秒','近身命中减速 {v}，非首领同时眩晕，间隔 4 秒']],
 [['踏云','空中增伤',9,3,'%','人在空中时直击增伤'],
  ['追影','闪身增伤',15,5,'%','轻功冷却期间直击增伤'],
  ['归燕','轻功恢复',.25,.1,'秒','暴击减少轻功冷却 {v}，间隔 1 秒'],
  ['飞絮','续连击',.2,.1,'秒','每次命中延长连击保持时间']],
 [['月露','暴击回气',3,1,'点','暴击回复内力 {v}，间隔 1 秒'],
  ['流萤','群攻回气',1,1,'点','每 6 次直击回复内力'],
  ['追魂','斩杀增伤',12,4,'%','目标剩余气血不到三成时直击增伤'],
  ['血玉','击败回复',1,1,'%','击败非召唤怪回气血上限 {v}，间隔 1 秒']]
];
const num=(x,n)=>Number.isInteger(x)&&x>=0&&x<=n;
function ok(a){
 return !!a&&typeof a==='object'&&!Array.isArray(a)&&num(a.k,3)&&num(a.r-1,4)&&Number.isInteger(a.r)&&
   num(a.level,60)&&a.level>0&&num(a.q,4)&&num(a.from,4)&&num(a.src,72)&&
   (a.from===3)===(a.src>0)
}
const good=i=>!!i&&(i.sigil20===undefined||ok(i.sigil20));
function valid(d){
 const w=d.sigil20;
 if(w!==undefined&&(!w||!Array.isArray(w.box)||w.box.length!==16||!w.box.every((a,k)=>a===null||ok(a)&&a.k===k%4)))return false;
 if(!d.gear||![...d.gear.slots,...d.gear.bag,...(d.haul?.spare||[]),...(d.storage18?.items||[])].every(good))return false;
 return (d.haul?.queue||[]).every(q=>!q.item||good(q.item))&&(d.armory?.prizes||[]).every(x=>x===1||x===null||good(x))
}
const protect=i=>!!i?.sigil20&&(i.sigil20.r>1||i.make===3);
const imprint=(i,k,r,from)=>({k,r,level:i.level,q:i.q,from,src:from===3?i.sig+1:0});
function roll(i){
 if(!i||i.sigil20||!num(i.make,3))return i;
 const task=i.make===3;
 if(task||Math.random()<odds[i.q]){
  const u=Math.random(),r=task?(u<.15?3:2):i.q>=3&&u<.04?3:u<.24?2:1;
  i.sigil20=imprint(i,Math.min(3,Math.floor(Math.random()*4)),r,i.make)
 }
 return i
}
const val=(slot,a)=>{const l=list[slot][a.k];return Math.round(100*(l[2]+(a.r-1)*l[3]))/100};
const name=(slot,a)=>list[slot][a.k][0]+numeral[a.r];
function desc(slot,a,long=false){
 if(!a)return '';
 const l=list[slot][a.k],v=val(slot,a)+l[4];
 if(!long)return name(slot,a)+'·'+l[1]+v;
 return l[5].includes('{v}')?l[5].replace('{v}',v):l[5]+' '+v
}
const describe=(d,i)=>desc(i.slot,i.sigil20),explain=i=>desc(i.slot,i.sigil20,true);
const bonus=()=>({atk:0,hp:0,def:0,crit:0,speed:0,leech:0});
const equipped=j=>s.gear.slots[j].sigil20;
function effect(j,a,m){
 const now=s.play;
 if(!sc?.floats||!m||now<(p.markFX??-1))return;
 p.markFX=now+.42;
 float(m.x,m.y-(m===p?147:m.boss?201:137),name(j,a),dyes[j],16);
 burst(m.x,m.y-29,dyes[j],5,115)
}
function before(m,base,type,dir,dot){
 if(dot)return base;
 let plus=0;
 function add(j,a){plus+=val(j,a);effect(j,a,m)}
 const w=equipped(0),b=equipped(2),t=equipped(3);
 if(w){
  if(w.k===1){
   m.split20=((m.split20||0)+1)%4;
   if(!m.split20)add(0,w)
  }else if(w.k===0&&m.burn>0||w.k===2&&(m.slow>0||m.stun>0||m.chill>0)||w.k===3&&(m.elite||m.boss))add(0,w)
 }
 if(b&&(b.k===0&&p.air||b.k===1&&p.dashCd>0))add(2,b);
 if(t&&t.k===2&&m.hp<m.max*.3)add(3,t);
 return base*(1+plus/100)
}
function after(m,v,crit,superCrit,dot){
 if(dot||s.hp<=0)return;
 const w=equipped(0),h=equipped(1),b=equipped(2),t=equipped(3);
 const next=(j,n)=>{const marks=p.sigilCd??={};if(s.play<(marks[j]||0))return false;marks[j]=s.play+n;return true};
 if(w?.k===1&&m.split20===0)m.fracture=Math.max(m.fracture||0,3);
 if(h){
  const x=val(1,h);
  if(h.k===0&&s.hp<st.hp*.5&&next(1,6)){s.hp=Math.min(st.hp,s.hp+st.hp*x/100);effect(1,h,p)}
  if(h.k===1&&crit&&next(1,5)){p.guard18=Math.max(p.guard18||0,s.play+x);effect(1,h,p)}
  if(h.k===2&&m.hp<=0&&!m.summon&&(m.elite||m.boss)&&p.potCd>0){p.potCd=Math.max(0,p.potCd-x);effect(1,h,p)}
  if(h.k===3&&m.hp>0&&Math.hypot(m.x-p.x,m.y-p.y)<166&&next(1,4)){
   m.slow=Math.max(m.slow||0,x);if(!m.boss){m.stun=Math.max(m.stun||0,x);m.attack=0}effect(1,h,m)
  }
 }
 if(b?.k===2&&crit&&p.dashCd>0&&next(2,1)){p.dashCd=Math.max(0,p.dashCd-val(2,b));effect(2,b,p)}
 if(b?.k===3)p.chainTm+=val(2,b);
 if(t){
  if(t.k===1)p.pearl20=((p.pearl20||0)+1)%6;
  if(t.k===0&&crit&&next(3,1)||t.k===1&&!p.pearl20){s.mp=Math.min(st.mp,s.mp+val(3,t));effect(3,t,p)}
  if(t.k===3&&m.hp<=0&&!m.summon&&next(3,1)){s.hp=Math.min(st.hp,s.hp+st.hp*val(3,t)/100);effect(3,t,p)}
 }
}
const views=new WeakMap();
const state=d=>{if(!views.has(d))views.set(d,{slot:0,item:null,page:0,k:0});return views.get(d)};
const all=(d,j)=>[d.gear.slots[j],...d.gear.bag.filter(i=>i.slot===j)];
function select(i){
 const v=state(s);
 if(i&&all(s,i.slot).includes(i)){
  v.slot=i.slot;v.item=i;v.page=Math.floor(all(s,i.slot).indexOf(i)/5);v.k=i.sigil20?.k??0
 }
 if(menu!=='sigil20')openPanel('sigil20')
}
const read=d=>d.sigil20?.box||Array(16).fill(null);
function source(a){
 if(!a)return '';
 let tag=['野外','宝藏','铁铺','任务','自刻'][a.from];
 if(a.src)tag=BOOK[Math.floor((a.src-1)/6)].name+'·'+['拾遗','巷一','巷二','首领','戏阵','夜战'][(a.src-1)%6];
 return tag+' / '+a.level+' 级'+grade[a.q]+'品'
}
function actions(d,i,k){
 const a=i.sigil20,j=i.slot,b=read(d),l=4*j+k,saved=b[l],origin=4*j+(a?.k||0);
 const zone=Math.min(11,Math.floor((i.level-1)/5));
 const out=[];
 if(a){
  const r=a.r;
  out.push({op:'up',title:'升印',gold:60*r,ore:r+1,z:r<3?12:13,n:r<5?Math.ceil(r/2):0,why:r===5?'已满五重':'',
    sub:r===5?'五重满阶':'下重 '+desc(j,{...a,r:r+1}),do(){a.r++}});
  out.push({op:'take',title:'萃取',gold:40,ore:1,why:i.lock?'请在行囊解锁':b[origin]?'同名印已存':'',
    sub:'移入印匣，保留原装备',do(){b[origin]=a;delete i.sigil20}})
 }else{
  out.push({op:'new',title:'刻印',gold:60,ore:2,z:zone,n:1,sub:'刻入 '+name(j,{k,r:1}),do(){i.sigil20=imprint(i,k,1,4)}})
 }
 if(saved)out.push({op:'swap',title:a?'交换':'传承',gold:60,ore:2,why:i.lock&&a?'请在行囊解锁':a&&origin!==l&&b[origin]?'原印格已满':'',
  sub:(a?'原印送回匣中':'使用印匣藏印')+' · '+name(j,saved),
  do(){b[l]=null;if(a)b[origin]=a;i.sigil20=saved}});
 return out.map(q=>{
  if(!q.why){
   if(d.gold<q.gold)q.why='铜钱不足';
   else if(d.ore<q.ore)q.why='锻石不足';
   else if(q.n&&Forage.amount(d,q.z)<q.n)q.why='缺'+Forage.name(q.z)
  }
  q.price=q.title==='升印'&&a.r===5?'':q.gold+' 钱  '+q.ore+' 石'+(q.n?'  '+Forage.name(q.z)+' ×'+q.n:'');
  return q
 })
}
function ask(v,i,q){
 const d=s,k=v.k,key=()=>JSON.stringify([i.sigil20,i.lock,read(d),i.level,i.slot,i.q]),guard=key();
 if(q.why){if(q.n&&Forage.amount(d,q.z)<q.n){Forage.track(d,q.z,q.n);openPanel('forage')}else toast(q.why);return}
 let spent=false;
 confirmAction(q.title+'「'+Gear.name(s,i)+'」？ '+q.price,()=>{
  if(spent)return;spent=true;
  if(s!==d||v.k!==k||v.item!==i||!all(s,i.slot).includes(i)||key()!==guard){closeMenu();toast('装备状态改变，请重新选择');return}
  d.sigil20??={box:Array(16).fill(null)};
  const line=actions(d,i,k).find(a=>a.op===q.op);
  if(!line||line.why||line.n&&!Forage.spend(d,line.z,line.n)){closeMenu();toast('材料不足');return}
  d.gold-=line.gold;d.ore-=line.ore;const old=i.sigil20?.k;
  line.do();v.k=i.sigil20?.k??old??k;
  openPanel('sigil20');save();toast(line.title+'成功 · '+(describe(s,i)||'已存入印匣'),mint);
  if(enabled)window.Chime18?.win('forge')
 })
}

function crest(x,y,j,k,r,size){
 const col=dyes[j];c.save();c.translate(x,y);c.scale(size/70,size/70);
 const glow=c.createRadialGradient(0,0,8,0,0,35);glow.addColorStop(0,col+'5d');glow.addColorStop(1,col+'00');
 ellipse(0,0,35,35,glow);c.lineWidth=1.8;c.strokeStyle=col;
 for(let h=0;h<2;h++){
  c.beginPath();for(let a=0;a<=6;a++){const n=Math.PI/3*a+Math.PI/6,rad=22+h*3.8;c.lineTo(Math.cos(n)*rad,Math.sin(n)*rad)}c.stroke()
 }
 for(let n=0;n<6;n++){
  const b=n*Math.PI/3+t*.22;jewel(30*Math.cos(b),30*Math.sin(b),2.5,n%2===0?gold:col)
 }
 brush(list[j][k][0][1],0,-1,27,col,'center',2);
 if(r)for(let n=0;n<r;n++)jewel((n-(r-1)/2)*7,24,3,gold);
 c.restore()
}
function panel(){
 const v=state(s),j=v.slot,b=read(s),items=all(s,j),max=Math.ceil(items.length/5);
 v.page=Math.min(v.page,max-1);
 if(!items.includes(v.item)||Math.floor(items.indexOf(v.item)/5)!==v.page){v.item=items[v.page*5];v.k=v.item.sigil20?.k??0}
 const i=v.item,a=i.sigil20,k=v.k,saved=b[j*4+k];
 frame('器魂印','F3　·　铜钱 '+s.gold+'　锻石 '+s.ore+'　印匣 '+b.filter(Boolean).length+'/16');
 for(let n=0;n<4;n++){
  const e=s.gear.slots[n];
  btn(161+n*201,139,193,42,slots[n]+' · '+(e.sigil20?name(n,e.sigil20):'无印'),()=>select(e),n===j?'gold':'normal',17)
 }
 btn(974,139,144,42,'B　行囊',()=>{Gear.inspect(s,i);openPanel('bag')},'jade',16);
 box(161,194,292,429,'#0a2230','#567880');
 txt('随身'+slots[j],177,217,18,gold,'left',true);txt('共 '+items.length+' 件',434,217,15,muted,'right');
 items.slice(v.page*5,v.page*5+5).forEach((item,n)=>{
  const y=238+n*65,on=i===item,hover=hot(170,y,274,60,()=>select(item));
  box(170,y,274,60,on?'#4b3d35':hover?'#245466':'#193649',on?gold:'#37566b',6);
  Gear.icon(c,200,y+30,50,Gear.art(s,item),item.q);
  txt(Gear.name(s,item),231,y+17,17,Gear.quality[item.q],'left',true,sans,0,143);
  txt((item.lock?'锁 ':'')+(item===s.gear.slots[j]?'穿戴':item.level+'级'),437,y+17,14,muted,'right');
  txt(describe(s,item)||'无印 · 可刻印',231,y+42,15,item.sigil20?cream:muted)
 });
 btn(174,572,76,36,'上页',()=>v.page--,v.page?'normal':'off',15);
 center((v.page+1)+' / '+max,307,590,16,cream);
 btn(364,572,76,36,'下页',()=>v.page++,v.page<max-1?'normal':'off',15);
 box(462,194,358,429,grad(0,194,624,'#1b3544','#0c2032'),'#9b835d',9);
 crest(516,250,j,a?.k??k,a?.r||0,84);
 brush(a?name(j,a):'无印',577,228,26,a?dyes[j]:muted,'left');
 txt(a?source(a):'从右侧选择印式',577,264,16,cream,'left',false,sans,0,227);
 txt(a?explain(i):'持有印匣藏印时可直接传承。',641,308,16,mint,'center',false,sans,0,328);
 rule(476,332,327);
 const ops=actions(s,i,k);
 ops.forEach((q,n)=>{
   const y=351+n*86,missing=q.why==='缺'+Forage.name(q.z)&&q.n;
   box(472,y,339,77,'#081c29',null,5);
   txt(q.sub,485,y+21,15,cream,'left',true,sans,0,207);
   txt(q.price,485,y+51,14,muted,'left',false,sans,0,207);
   btn(698,y+16,103,45,q.why||q.title,()=>ask(v,i,q),missing?'jade':q.why?'off':'gold',15)
 });
 if(ops.length<3){
  const y=ops.length===1?467:550;
  txt('同部位传承　·　印匣每种存一枚',641,y,16,gold,'center');
  center('萃取不毁装备，交换会把原印收回。',641,y+28,15,muted);
  if(ops.length===1)center('穿戴后触发，印记随装备移动。',641,y+68,15,muted)
 }
 box(829,194,289,429,'#0c2331','#567880',8);
 txt('印匣 · '+slots[j],844,217,18,gold,'left',true);
 txt('点选印式',1103,217,14,muted,'right');
 for(let h=0;h<4;h++){
  const stored=b[4*j+h],y=238+h*68,on=h===k;
  const hover=hot(839,y,269,63,()=>v.k=h);
  box(839,y,269,63,on?'#21535c':hover?'#234356':'#172f42',on?mint:'#365560',6);
  crest(869,y+31,j,h,stored?.r||0,51);
  txt(list[j][h][0],903,y+18,18,dyes[j],'left',true);
  txt(stored?'已藏 '+numeral[stored.r]:'空位',1097,y+18,14,stored?gold:muted,'right');
  txt(stored?source(stored):'可刻一重 · '+list[j][h][1],903,y+44,15,cream,'left',false,sans,0,193)
 }
 const peek=saved||{k,r:1};
 txt(saved?'匣中效果':'初刻效果',845,535,15,muted);
 txt(desc(j,peek,true),845,561,15,cream,'left',false,sans,0,258);
 txt('满阶　'+desc(j,{k,r:5}),845,592,15,gold);
 center('任务珍品必带印　·　玄品 45%　绝品 75%　·　选缺少的材料追踪出处　·　锁定件先解锁再萃取',640,638,14,muted)
}
window.Sigil20={roll,good,valid,protect,describe,explain,select,panel,bonus,before,after};
})();
