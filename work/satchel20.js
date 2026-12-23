/* 桃灯夜行 · 装备行囊。记录实际物件的配装标志，不复制装备和部位强化。 */
;(()=>{
 'use strict';
 const parts=['兵器','衣袍','轻靴','玉佩'],grades=['凡','良','灵','玄','绝'];
 const keys=['atk','hp','def','crit'],statsCN=['攻击','气血','防御','暴击'],marks=['甲','乙','丙'];
 const bg='#0d2134',edges='#425d6c',quiet='#aac3c5',red='#ffa18d',bronze='#b49a6c';
 const states=new WeakMap(),all=d=>d.gear.slots.concat(d.gear.bag,d.storage18?.items||[]);
 const given=(i,k)=>!!(i.outfit20&(1<<k)),sets=i=>marks.filter((v,j)=>given(i,j)).join('');
 const group=(d,k)=>all(d).filter(i=>given(i,k));
 const jewelItem=i=>i.make===3||i.q>=3||window.Sigil20?.protect?.(i);
 const eligible=(d,i)=>!(i.lock||i.outfit20||i.rank||jewelItem(i)||i.sigil20)&&Gear.score(d,i)<=Gear.score(d,d.gear.slots[i.slot]);
 function valid(d){
   if(!d?.gear)return false;
   const seen=[0,0,0];
   for(const i of all(d)){
     if(!i)return false;
     if(i.outfit20===undefined)continue;
     const n=i.outfit20;
     if(!Number.isInteger(n)||n<1||n>7||i.lock!==true)return false;
     for(let j=0;j<3;j++)if(given(i,j)){
       if(seen[j]&(1<<i.slot))return false;
       seen[j]|=1<<i.slot
     }
   }
   return seen.every(mask=>mask===0||mask===15)
 }
 function state(d){
   if(!states.has(d))states.set(d,{kit:0,page:0,slot:-1,filter:0,sort:0,pick:null,next:null});
   return states.get(d)
 }
 function clear(v){Object.assign(v,{slot:-1,filter:0,sort:0,page:0,pick:null})}
 function highlight(d,i){if(d)state(d).next=i}
 function enter(d){
   if(!d)return;
   const v=state(d);clear(v);
   if(v.next){
     const n=d.gear.bag.indexOf(v.next);
     if(n>=0||d.gear.slots.includes(v.next)){v.pick=v.next;v.page=Math.max(0,Math.floor(n/4))}
     v.next=null
   }
 }
 function finish(msg){
   if(menu==='confirm')closeMenu();
   clicks=[];stats();save();toast(msg,mint)
 }
 function confirm(d,msg,fn){
   confirmAction(msg,()=>{
     if(s!==d||menu!=='confirm')return;
     fn()
   })
 }
 function record(d,v,forget){
   const k=v.kit,b=1<<k;
   confirm(d,forget?'清除配装「'+marks[k]+'」？装备仍保持锁定。':'用身上四件装备记录配装「'+marks[k]+'」并锁定？',()=>{
     for(const i of group(d,k)){
       i.outfit20&=~b;
       if(!i.outfit20)delete i.outfit20
     }
     if(!forget)for(const i of d.gear.slots){i.lock=true;i.outfit20=(i.outfit20||0)|b}
     finish('配装「'+marks[k]+'」'+(forget?'已清除，原件仍锁定':'已记录，四件均已锁定'))
   })
 }
 function wearKit(d,v){
   const items=group(d,v.kit),g=d.gear;
   if(items.length!==4)return toast('请先记录身上四件');
   const missing=items.find(i=>!g.bag.includes(i)&&!g.slots.includes(i));
   if(missing)return toast('请先从仓库取出「'+Gear.name(d,missing)+'」',gold);
   for(const i of items)if(g.bag.includes(i))Gear.equip(g,i);
   v.pick=g.slots[0];finish('换好配装「'+marks[v.kit]+'」 · 强化随部位保留')
 }
 function recycle(d,v,list){
   const items=list.filter(i=>eligible(d,i));
   if(!items.length)return toast('当前筛选没有安全可拆的装备');
   const ore=items.reduce((n,i)=>n+Gear.yieldOre(i),0);
   confirm(d,'分解筛选内全部 '+items.length+' 件低分灵品及以下装备，得 '+ore+' 锻石？',()=>{
     if(!items.every(i=>d.gear.bag.includes(i)&&eligible(d,i)))return finish('装备已变动，请重新确认');
     d.gear.bag=d.gear.bag.filter(i=>!items.includes(i));d.ore+=ore;v.pick=null;
     finish('已分解 '+items.length+' 件 · 锻石 +'+ore)
   })
 }
 function remove(d,v,i,sell){
   if(i.lock||i.outfit20||!d.gear.bag.includes(i))return;
   const amt=sell?Gear.sale(i):Gear.yieldOre(i);
   confirm(d,(sell?'出售':'分解')+'「'+Gear.label(d,i)+'」，得 '+amt+(sell?' 铜钱':' 锻石')+'？',()=>{
     const n=d.gear.bag.indexOf(i);
     if(n<0||i.lock||i.outfit20)return finish('装备已变动，请重新确认');
     d.gear.bag.splice(n,1);d[sell?'gold':'ore']+=amt;v.pick=null;
     finish((sell?'铜钱':'锻石')+' +'+amt)
   })
 }
 function filtered(d,v){
   const fs=[()=>true,i=>i.q>=3,i=>i.make===3,i=>!!i.lock,i=>!!i.sigil20,i=>eligible(d,i),i=>Gear.score(d,i)>Gear.score(d,d.gear.slots[i.slot])];
   const list=d.gear.bag.filter(i=>(v.slot<0||v.slot===i.slot)&&fs[v.filter](i));
   const by=[null,i=>Gear.score(d,i)-Gear.score(d,d.gear.slots[i.slot]),i=>i.q,i=>i.level,i=>Gear.score(d,i)][v.sort];
   if(by)list.sort((a,b)=>by(b)-by(a));
   return list
 }
 function affixes(i,rank){
   if(Armory.details)return Armory.details(i,rank);
   const a=[];a.rank=rank;Armory.extra(i,a);return a
 }
 function summary(i,rank){
   const p=Gear.attributes(i,rank,s);
   return keys.map((k,n)=>p[k]?(n===1?'血':statsCN[n][0])+p[k]+(n===3?'%':''):'').filter(Boolean).join('  ')
 }
 function brief(label){
   return label.replace('器胚 · ','').replace('专属 · ','◆').replace(/攻击 |防御 |暴击 |气血 /g,m=>m.startsWith('气血')?'血':m[0]).replace(/　/g,' ')
 }
 function card(i,x,y,w,equipped,v){
   const selected=v.pick===i,q=Gear.quality[i.q],rank=s.gear.slots[i.slot].rank;
   const hover=hot(x,y,w,106,()=>{v.pick=i});
   const edge=selected?gold:hover?mint:i.make===3?bronze:edges;
   box(x,y,w,106,selected?'#313743':hover?'#1d4152':'#11293c',edge,7);
   if(selected)box(x+3,y+3,w-6,100,null,'#baa06e70',5);
   line(x+2,y+12,x+2,y+94,q,3);
   box(x+9,y+8,48,43,'#081927',q+'70',6);
   Gear.icon(c,x+33,y+29,46,Gear.art(s,i),i.q);
   const nm=Gear.name(s,i)+(equipped&&rank?' +'+rank:'');
   txt(nm,x+65,y+18,17,q,'left',true,sans,0,w-216);
   const code=sets(i);
   const sign=(code?'配'+code+' ':i.lock?'锁 ':'')+grades[i.q]+' · '+i.level+'级';
   txt(sign,x+w-10,y+18,14,i.lock?gold:quiet,'right',false,sans,0,112);
   const seal=window.Sigil20?.describe(s,i)||'',sum=summary(i,rank);
   txt(sum,x+65,y+40,14,cream,'left',true,sans,0,seal?w-214:w-80);
   if(seal)txt(seal,x+w-10,y+40,13,mint,'right',false,sans,0,134);
   const rows=affixes(i,rank);
   rows.forEach(([label,val],n)=>{
     const col=label.includes('专属')?gold:label.includes('器胚')?quiet:label.includes('Ⅲ')?mint:'#d5e6ef';
     txt(brief(label)+'  '+brief(val),x+12+n%2*(w-16)/2,y+61+17*Math.floor(n/2),14,col,'left',false,sans,0,(w-32)/2)
   });
   if(!rows.length)txt('素装 · 无额外词条',x+12,y+69,14,quiet);
   if(!equipped&&Gear.score(s,i)>Gear.score(s,s.gear.slots[i.slot])){
     txt('↑',x+w-131,y+17,18,mint,'center',true)
   }
   return hover
 }

 function focus(i,v,hover){
   const x=882,w=354,q=Gear.quality[i.q],worn=s.gear.slots[i.slot],r=worn.rank,body=worn===i;
   const before=Gear.stats(s),after=Gear.stats(s,i),a=Gear.score(s,i),b=Gear.score(s,worn);
   const draw=(s,x,y,l,col=cream,max=315)=>txt(s,x,y,l,col,'left',false,sans,0,max);
   box(x,88,w,547,grad(0,88,635,'#1f3847',bg),'#877d63',9);
   box(x+14,104,78,77,'#081928',q,9);Gear.icon(c,x+53,142,75,Gear.art(s,i),i.q);
   txt(Gear.label(s,i),x+105,119,19,q,'left',true,sans,0,228);
   const inc=Vessels.power(r,Vessels.track(s,i.slot)).percent;
   draw(parts[i.slot]+' '+i.level+'级　+'+r+(r?'　基础 +'+inc+'%':''),x+105,147,15,cream,222);
   draw(hover?'悬停预览 · 点击卡片选定':body?'已穿戴　·　装备现值':'对比 '+Gear.name(s,worn),x+105,172,14,mint,220);
   rule(x+18,197,w-36,edges);
   draw(body?'装备合计':'换装后装备合计',x+17,218,16,gold);
   txt('单件评分 '+b+(body?'':' → '+a),x+w-16,218,15,a>b?mint:a<b?red:quiet,'right');
   keys.forEach((key,n)=>{
     const xx=x+16+(n%2)*166,yy=237+Math.floor(n/2)*34;
     box(xx,yy,155,30,'#091e30',null,4);
     txt(statsCN[n],xx+8,yy+15,14,quiet);
     const fmt=v=>n===3?Math.round(v*100)+'%':v;
     txt(body?fmt(before[key]):fmt(before[key])+' → '+fmt(after[key]),xx+147,yy+15,15,after[key]===before[key]?cream:after[key]>before[key]?mint:red,'right',true,sans,0,102)
   });
   const rows=affixes(i,r);
   draw('固有词条',x+17,324,16,gold);
   txt(rows.length+' 条　·　'+(i.make===3?'任务珍品':i.make===2?'铁铺打造':i.make===1?'珍藏':'常规'),x+w-16,324,14,quiet,'right');
   rows.forEach(([label,val],n)=>{
     const yy=352+n*22,col=label.includes('专属')?gold:label.includes('Ⅲ')?mint:cream;
     draw(label,x+17,yy,15,col,122);txt(val,x+w-16,yy,15,col,'right',false,sans,0,188)
   });
   if(!rows.length)draw('尚无额外词条',x+17,356,15,quiet);
   const seal=window.Sigil20?.describe(s,i)||'';
   rule(x+18,481,w-36,edges);
   draw(seal||'印记',x+16,499,15,seal?mint:quiet,216);
   draw(seal?Sigil20.explain(i):'无附加战斗效果',x+16,520,13,quiet,216);
   btn(x+237,492,101,37,'查看印记',()=>Sigil20.select(i),window.Sigil20?'jade':'off',15);
   const jump=()=>{Gear.inspect(s,i);openPanel('shop')};
   btn(x+16,542,179,40,body?'强化此部位':'换上'+parts[i.slot],body?jump:()=>{
     if(!s.gear.bag.includes(i))return;
     Gear.equip(s.gear,i);v.pick=i;finish('已换上 '+Gear.name(s,i))
   },'gold',17);
   btn(x+206,542,132,40,i.outfit20?'配装保护':i.lock?'解除锁定':'锁定',()=>{
     if(i.outfit20)return toast('先清除配装「'+sets(i)+'」');
     i.lock=!i.lock;finish(i.lock?'已锁定该装备':'已解除锁定')
   },i.lock?'jade':'normal',16);
   if(body){
     btn(x+16,590,155,34,'镶嵌与洗炼',()=>{Temper.select(s,i.slot);openPanel('temper')},'jade',15);
     btn(x+183,590,155,34,'铸魂',()=>openPanel('forge18'),'normal',15)
   }else{
     const style=i.lock||i.outfit20?'off':'normal';
     btn(x+16,590,155,34,'出售 '+Gear.sale(i)+' 钱',()=>remove(s,v,i,true),style,16);
     btn(x+183,590,155,34,'分解 '+Gear.yieldOre(i)+' 石',()=>remove(s,v,i,false),style,16)
   }
 }
 function panel(){
   const v=state(s),g=s.gear,list=filtered(s,v),pages=Math.max(1,Math.ceil(list.length/4));
   v.page=Math.min(v.page,pages-1);
   const page=list.slice(v.page*4,v.page*4+4);
   if(!g.slots.includes(v.pick)&&!page.includes(v.pick))v.pick=page[0]||g.slots[0];
   const current=v.pick;
   plate(22,19,1236,635);
   brush('行 囊',49,55,32,gold,'left');txt(g.bag.length+' / 80',149,54,18,g.bag.length===80?red:cream,'left',true);
   Gear.icon(c,246,54,24,'gold');txt(s.gold,264,54,16,gold,'left',true,sans,0,73);
   Gear.icon(c,366,54,23,'ore');txt(s.ore,382,54,16,cream,'left',true,sans,0,65);
   Gear.icon(c,467,54,23,'pot');txt(s.pots,483,54,16,cream,'left',true,sans,0,62);
   [['铁铺 U','shop'],['封印 2','seal'],['镶嵌 [','temper'],['套装','regalia'],['拾取','haul'],['仓库','storage18'],['百器谱','armory']].forEach(([name,id],j)=>{
     btn(548+j*91,37,84,35,name,()=>{
       if(id==='armory')Armory.select(s,current);
       if(id==='temper')Temper.select(s,current.slot);
       if(id==='shop')Gear.inspect(s,current);
       openPanel(id)
     },j===6?'jade':'normal',15)
   });
   btn(1194,37,40,35,'×',closeMenu,'normal',24);
   rule(47,82,1184,bronze);
   txt('身上装备',45,107,19,gold,'left',true);
   txt('配装',150,107,15,quiet);
   const load=group(s,v.kit);
   marks.forEach((name,j)=>{
     const x=190+j*43;
     btn(x,92,38,30,name,()=>v.kit=j,v.kit===j?'gold':'normal',16);
     if(group(s,j).length)jewel(x+33,96,4,mint)
   });
   btn(326,92,92,30,'换配装',()=>wearKit(s,v),load.length?'jade':'off',15);
   txt(load.length?'已记录 · '+load.filter(i=>s.storage18?.items.includes(i)).length+' 件在仓库':'选一格记录全身四件，自动锁定',45,136,14,quiet);
   const sort=['原顺序','提升优先','品质优先','等级优先','评分优先'],filters=['全类型','玄品以上','任务珍品','锁定件','带印记','可批拆','有提升'];
   const reset=()=>{v.page=0;v.pick=null};
   txt('随身行囊',435,107,19,gold,'left',true);
   txt(list.length+' 件',532,107,15,quiet);
   btn(595,92,117,29,filters[v.filter]+' ▸',()=>{v.filter=(v.filter+1)%filters.length;reset()},v.filter?'jade':'normal',15);
   btn(719,92,101,29,sort[v.sort]+' ▸',()=>{v.sort=(v.sort+1)%sort.length;reset()},v.sort?'jade':'normal',15);
   btn(826,92,43,29,'清',()=>clear(v),'normal',14);
   ['全部',...parts].forEach((name,j)=>btn(432+88*j,126,83,26,name,()=>{v.slot=j-1;reset()},v.slot===j-1?'jade':'normal',14));
   let hover=null;
   for(let j=0;j<4;j++){
     const y=158+j*111;
     if(card(g.slots[j],44,y,374,true,v))hover=g.slots[j];
     const i=page[j];
     if(i){if(card(i,432,y,437,false,v))hover=i}
     else{
       box(432,y,437,106,'#0d2031','#36536b',7);
       if(!j){
         center(g.bag.length?'筛选范围内没有装备':'暂无装备',650,y+37,19,quiet,true);
         center(g.bag.length?'点上方「清」恢复全部':'击败精英或按 Home 祈签寻宝',650,y+72,15,quiet)
       }else jewel(650,y+53,4,edges)
     }
   }
   btn(44,604,113,32,load.length?'覆盖配装':'记录配装',()=>record(s,v,false),'jade',15);
   btn(165,604,103,32,'清除配装',()=>record(s,v,true),load.length?'normal':'off',15);
   btn(276,604,142,32,'一键换装  R',()=>{
     const n=Gear.auto(s);v.pick=g.slots[0];finish(n?'按评分更换 '+n+' 件':'已穿戴高评分装备')
   },'normal',15);
   btn(432,604,62,32,'上页',()=>{v.page--;v.pick=null},v.page?'normal':'off',15);
   center((v.page+1)+' / '+pages,534,620,15,cream,true);
   btn(575,604,62,32,'下页',()=>{v.page++;v.pick=null},v.page+1<pages?'normal':'off',15);
   const n=list.filter(i=>eligible(s,i)).length;
   btn(647,604,222,32,'批量分解 · 可拆 '+n+' 件',()=>recycle(s,v,list),n?'normal':'off',15);
   const at=clicks.length;focus(hover||v.pick,v,hover&&hover!==v.pick);if(hover&&hover!==v.pick)clicks.length=at
 }
 window.Satchel20={panel,valid,enter,highlight}
})();
