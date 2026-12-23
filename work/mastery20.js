/* 武学 · 角色专属的五重修习，原有悟性和师门专精在本层之前结算。 */
;(()=>{
 'use strict';
 const size=41, fresh=()=>Array(size).fill(0), views=new WeakMap();
 // 25 个公用位、2 门各 2 个一转位、4 派各 3 个二转位。转派时原页留在对应门下。
 const slot=(d,id)=>id<25?id:!d.tier?-1:id<27?25+2*(d.tier-1)+id-25:!d.lineage?.path?-1:29+3*((d.tier-1)*2+d.lineage.path-1)+id-27;
 const group=k=>k<25?0:k<29?1:2;
 const start=k=>k<25?0:k<29?k-(k-25)%2:k-(k-29)%3;
 const names=['本门','一转','二转'];
 const capacity=(d,g)=>g===0?2+d.level:g===1?(d.level<12?0:Math.min(8,4+Math.floor((d.level-12)/6))):(d.level<28?0:Math.min(12,4+Math.floor((d.level-28)/4)));
 const used=(m,k)=>{const x=start(k);return m.rank.slice(x,x+[25,2,3][group(k)]).reduce((t,n)=>t+n,0)};
 const left=(d,k)=>capacity(d,group(k))-used(d.mastery20,k);
 function init(d){
   return d.mastery20??={rank:fresh(),path:fresh(),seal:fresh(),souls:0}
 }
 function collect(d,kind){
   const m=init(d);
   m.souls=Math.min(999999999,m.souls+(kind===3?2:1))
 }
 function valid(d){
   const m=d.mastery20;
   if(!m||!Number.isInteger(m.souls)||m.souls<0||m.souls>999999999||
     ![m.rank,m.path,m.seal].every(a=>Array.isArray(a)&&a.length===size))return false;
   for(let k=0;k<size;k++){
     const n=m.rank[k],r=m.path[k],b=m.seal[k];
     if(![n,r,b].every(Number.isInteger)||n<0||n>5||r<0||r>2||b<0||b>2||
       n>3+b||n<3&&r||b>0&&d.level<8||b===2&&d.level<16)return false;
     if(k===start(k)&&left(d,k)<0)return false
   }
   // 已洗点的招式可以保留突破。转派后仍按原来的门派编号校验终式。
   const lv=[1,1,5,10,1,1,3,5,7,9,11,13,15,17,19,22,25,28,32,36,40,1,5,15,30,12,18,12,18];
   for(let k=0;k<size;k++)if(m.rank[k]||m.seal[k]){
     if(d.level<(k<29?lv[k]:[28,32,38][(k-29)%3]))return false;
     if(k>=29&&(k-29)%3===2&&!d.scroll18?.r?.[d.job*4+Math.floor((k-29)/3)])return false
   }
   return true
 }
 function token(d){
   const m=d.mastery20;
   return m?m.rank.join('')+m.path.join(''):''
 }
 const paths=a=>a.type==='buff'?[['长明','再延长 8 秒'],['静心','消耗减少 30%']]:
   a.id===0?[['疾风','出手间隔缩短 15%'],['追影','攻击范围增加 25%']]:
   [['破势','额外增伤 14%'],['周流','省内力 25% · 范围 +12%']];
 function apply(a,n,r){
   const buff=a.type==='buff';
   if(buff){
     a.span=Math.min(100,a.span+3*n+(r===1?8:0));
     a.desc=a.desc.replace(/\d+ 秒$/,a.span+' 秒');
     if(r===2)a.mp=Math.max(1,Math.round(a.mp*.7))
   }else{
     a.mult*=1+.04*n;
     if(a.id===0){
       if(r===1){a.cd*=.85;a.span=a.cd}
       if(r===2)a.range=Math.round(a.range*1.25)
     }else{
       if(r===1)a.mult*=1.14;
       if(r===2){a.mp=Math.max(1,Math.round(a.mp*.75));a.range=Math.round(a.range*1.12)}
     }
   }
   return a
 }
 function modify(d,a){
   const m=d.mastery20,k=slot(d,a.id);
   if(!m||k<0||k>=size)return a;
   const n=m.rank[k],r=m.path[k];
   if(!a.before20)Object.defineProperty(a,'before20',{value:{...a}});
   else Object.assign(a,a.before20);
   return apply(a,n,r)
 }
 function requirements(d,a){
   const m=d.mastery20,k=slot(d,a.id),n=m.rank[k],next=n+1,opened=next<=3+m.seal[k];
   const souls=opened?0:next===4?12:24;
   const teeth=!opened&&next===5?(a.id>=25?2:1):0;
   const blocked=!Spell.ready(a.id)?Spell.need(a.id):n===5?'已满重':left(d,k)<=0?'该栏修为不足':
    next>=4&&d.level<(next===4?8:16)?(next===4?8:16)+' 级可突破':
    m.souls<souls?'魂悟不足 · 按住 Ctrl 吸魂':teeth>Forage.amount(d,12)?'魁牙不足 · 点材料追踪':'';
   return {n,next,souls,teeth,blocked,k}
 }
 function levelup(d,a){
   if(d!==s||menu!=='arts'||a!==Spell.list()[a.id])return;
   const {k,blocked,teeth,souls,next}=requirements(d,a);
   if(blocked){toast(blocked);return}
   const m=d.mastery20;
   if(teeth&&!Forage.spend(d,12,teeth))return;
   m.souls-=souls;m.rank[k]=next;m.seal[k]=Math.max(m.seal[k],next-3);
   sound('lamp');save()
 }
 function reset(d,a){
   if(d!==s||menu!=='arts')return;
   const k=slot(d,a.id),m=d.mastery20,n=m.rank[k];
   if(!n)return;
   confirmAction('返还「'+a.name+'」的 '+n+' 点修为？突破保留，材料不返。',()=>{
     if(s!==d||slot(d,a.id)!==k||m.rank[k]!==n)return closeMenu();
     m.rank[k]=0;m.path[k]=0;openPanel('arts');toast('修为已返还，再练此招保留突破',mint)
   })
 }
 function choose(d,a,j){
   const k=slot(d,a.id),m=d.mastery20;
   if(s!==d||menu!=='arts'||k<0||m.rank[k]<3||!Spell.ready(a.id))return;
   if(m.path[k]===j)return;
   m.path[k]=j;save()
 }
 const accent='#f5c977',jade='#83efd3',ink='#102234',sky='#9fdcff',lav='#ddadff',pale='#e7edeb',foggy='#a5bdc9';
 const power=a=>a.type==='buff'?a.span+' 秒':Math.round(a.mult*(a.type==='shot'?a.count:1)*100)+'%';
 const lookup=(a)=>a.id===0?'J':Spell.keys[Spell.bar().indexOf(a.id)]||'';
 const val=(x,y,label,max=132,sz=16,col=pale,bold=false)=>txt(label,x,y,sz,col,'left',bold,sans,0,max);
 function card(v,a,id){
   const x=43+146*(id%5),y=119+77*Math.floor(id/5),on=v.id===id;
   const k=slot(s,id),n=s.mastery20.rank[k]||0;
   const ok=a&&Spell.ready(id),h=hot(x,y,140,71,()=>v.id=id),hotkey=a&&lookup(a);
   box(x,y,140,71,grad(x,y,y+71,on?'#6a4830':h?'#244c5f':!ok?'#1a3041':id>=25?'#373452':hotkey?'#16504e':'#22405b',on?'#3d2a25':'#0a1e2d'),on?gold:h?mint:!ok?'#364f60':id>=25?'#997ebc':hotkey?'#4aa39c':'#41637c',7);
   if(!a){
     const isFirst=id<27;
     center(isFirst?'一转亲传':'二转亲传',x+70,y+23,17,foggy,true);
     center([12,18,28,32,38][id-25]+' 级 · '+(isFirst?'拜师':'选派'),x+70,y+48,14,foggy);return
   }
   c.save();if(!ok)c.globalAlpha=.55;
   Folio.icon(c,x+25,y+26,39,id);
   val(x+49,y+17,a.name,84,16,a.color,true);
   if(ok){
    val(x+49,y+38,power(a),49,14,pale,true);
    val(x+100,y+38,a.mp?'耗'+a.mp:'回4',37,13,sky)
   }else val(x+49,y+38,id===29&&s.level>=38?'未研习':a.unlock+' 级',80,14,foggy);
   c.restore();
   for(let j=0;j<5;j++)box(x+9+j*17,y+55,14,6,n>j?(j<3?jade:gold):'#081624',n>j?null:'#42576a',2);
   const branch=s.mastery20.path[k];
   if(branch)jewel(x+96,y+58,4,branch===1?accent:jade);
   if(hotkey){box(x+111,y+48,22,19,'#0b1b29',on?gold:'#526c78',4);center(hotkey,x+122,y+58,13,on?gold:jade,true)}
 }
 function statsRow(a,i,y){
   const buff=a.type==='buff',values=[power(a),a.mp,buff?'自身':a.range,a.id===0?Math.round(a.cd*1000)+'ms':buff?'心法':a.count+' 段'];
   const labels=[buff?'持续':'全中倍率','耗内','范围',a.id===0?'间隔':'段数'];
   val(806,y,['','现有','练后'][i],53,15,i===2?jade:foggy,true);
   for(let j=0;j<4;j++)center(i?values[j]:labels[j],906+j*89,y,i?16:14,i===2?jade:i?pale:foggy,!!i)
 }
 function detail(a,id){
   box(787,119,450,456,grad(787,119,575,'#1d394c','#0d1b2a'),'#6d897f',9);
   if(!a){
    const stage=id<27?1:2;
    brush(stage===1?'一转亲传':'二转亲传',1012,210,34,gold);
    center(stage===1?'十二级起完成考校，择一门拜师。':'二十八级起通过考校，可从两脉择一。',1012,263,17,pale);
    center(Lineage.hint(s),1012,311,16,mint);
    center('离开流派后，修为和突破仍为原招保留。',1012,347,16,foggy);
    btn(833,401,357,46,'去转职与专精',()=>openPanel('lineage'),'gold',19);
    btn(833,470,357,46,'预览师门秘卷',()=>openPanel('scroll'),'jade',18);return
   }
   const d=s,m=d.mastery20,{k,n,next,souls,teeth,blocked}=requirements(s,a),r=m.path[k],ok=Spell.ready(id);
   const upgrade=apply({...a.before20},Math.min(5,next),r),styles=paths(a);
   Folio.icon(c,841,166,65,id);
   brush(a.name,895,154,29,a.color,'left');
   txt((a.school||jobs[s.job])+'  ·  '+a.unlock+' 级',895,190,16,pale);
   txt(n===5?'五重圆满':n+' / 5 重',1212,154,17,gold,'right',true);
   txt(lookup(a)?'卷 '+(Spell.page()+1)+'　'+lookup(a):'未装入本卷',1212,190,15,foggy,'right');
   const art=Preview21.describe(a);
   val(807,216,art.title+'　'+a.tech23.desc,407,16,cream,true);
   val(807,237,art.why+(a.type==='buff'?'　'+a.desc:''),407,15,jade);
   rule(809,249,404,'#5a7478');
   statsRow(a,0,271);statsRow(a,1,297);statsRow(upgrade,2,324);
   val(807,354,n>=3?'三重变式 · 可随时切换':'三重后可二选一',270,16,gold,true);
   txt(n>=3?r?'已选 '+styles[r-1][0]:'请选变式':a.type==='buff'?'每重 +3 秒':'每重威力 +4%',1214,354,14,n>=3?jade:foggy,'right');
   for(let j=0;j<2;j++){
     const x=806+j*212,y=373,chosen=r===j+1,active=n>=3&&ok;
     const hover=active&&hot(x,y,199,64,()=>choose(d,a,j+1));
     box(x,y,199,64,chosen?'#245953':hover?'#35516c':'#162c41',chosen?jade:hover?cream:'#435f70',6);
     center((chosen?'◆  ':'')+styles[j][0],x+99,y+19,17,chosen?jade:active?gold:foggy,true);
     center(styles[j][1],x+99,y+44,14,active?cream:foggy)
   }
   if(n===5)val(807,458,'已通两关 · 返还修为后突破永久保留',409,16,accent);
   else if(!ok)val(807,458,Spell.need(id),409,16,accent);
   else{
     val(807,458,'所需　'+names[group(k)]+'修为 1',165,15);
     if(souls)val(966,458,'魂悟 '+souls,90,15,m.souls>=souls?lav:'#ffa490');
     else val(964,458,next>3?'突破已保留':'',122,15,lav);
     if(teeth){
       const have=Forage.amount(d,12),over=hot(1065,443,156,31,()=>{Forage.track(d,12,teeth);openPanel('forage')});
       box(1065,443,156,31,over?'#2d5357':ink,have>=teeth?jade:'#c17c5b',5);
       center('魁牙 '+have+'/'+teeth+'  ›',1143,459,15,have>=teeth?jade:'#ffb191')
     }
   }
   const info=blocked&&n!==5?blocked:!n?'每重花 1 点修为，单招可免费重置。':n===5?'可改选变式，或把修为转给其他招式。':next>3?'已突破的重数，再修不重复扣材料。':'前三重仅用修为，三重可选变式。';
   val(807,489,info,410,15,blocked&&n!==5?'#ffc195':foggy);
   const book=id===29&&s.level>=38&&!ok;
   btn(806,513,261,46,book?'查看秘卷':n===5?'已满重':(souls?'突破至':'修炼至')+'第 '+next+' 重',book?()=>openPanel('scroll'):()=>levelup(d,a),book||!blocked?'gold':'off',18);
   btn(1076,513,141,46,'返还修为',()=>reset(d,a),n?'normal':'off',17)
 }
 function panel(){
   const m=init(s),book=Spell.list();
   if(!views.has(s))views.set(s,{id:s.job===1?4:1});
   const v=views.get(s);
   plate(22,15,1236,634);
   brush('武学研修',48,53,34,gold,'left');
   const pools=[0,slot(s,25),slot(s,27)];
   for(let g=0;g<3;g++){
    const k=pools[g],x=216+g*175;
    box(x,35,166,36,'#10283a','#506f7e',6);
    val(x+12,53,names[g]+'修为',80,15,foggy);
    txt(k<0?'未入门':left(s,k)+' / '+capacity(s,g),x+152,53,16,k<0?foggy:jade,'right',true)
   }
   box(786,35,388,36,'#23283e','#635879',6);
   jewel(805,53,6,lav);val(820,53,'魂悟 '+m.souls,146,16,lav,true);
   txt('普通魂 +1　紫魂 +2',1157,53,15,pale,'right');
   btn(1191,34,44,37,'×',closeMenu,'normal',25);
   val(44,96,'第 '+(Spell.page()+1)+' 卷　·　'+book.filter(a=>Spell.ready(a.id)).length+' 招可用',240,17,jade,true);
   txt('短柱表示修习重数',381,96,15,foggy,'right');
   btn(402,79,370,34,'F5  被动加点　灵犀诀 · 攻击与暴击',()=>openPanel('artsBase'),Arts.points(s)?'gold':'normal',16);
   const watched=book[v.id];txt(!watched?'未入门也可预览':v.id===0?'普攻间隔 '+Math.round(watched.cd*1000)+' ms':watched.cd?'冷却 '+watched.cd+' 秒':'无独立冷却',803,96,16,pale,'left',true);btn(1042,79,191,34,'动画预览',()=>Preview21.open(v.id),'jade',17);
   for(let id=0;id<30;id++)card(v,book[id],id);
   detail(book[v.id],v.id);
   const tabs=[['转职与专精','lineage'],['师门秘卷','scroll'],['被动 · 悟性 '+Arts.points(s),'artsBase'],['灵狐','fox'],['掉落图鉴','forage'],['自由配招','folio']];
   for(let i=0;i<6;i++){
    const [label,target]=tabs[i];
    btn(43+i*200,590,193,40,label,()=>{if(target==='folio'&&v.id>=25)Folio.school(v.id);else openPanel(target)},i===5?'gold':i===2||i===0?'jade':'normal',17)
   }
 }
 window.Mastery20={panel,init,valid,collect,modify,token};
})();
