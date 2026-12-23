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
 // Copper armour and jade satchel identify the two collections even when empty.
 const wornCol={x:36,w:382,ink:'#ffdda0',edge:'#c79a58',top:'#664534',base:'#251f28',card:'#252839',rim:'#665454'};
 const packCol={x:433,w:435,ink:'#91f5da',edge:'#4ba99b',top:'#145759',base:'#0b232a',card:'#102d3a',rim:'#375a61'};
 const rowY=n=>161+n*109;
 function crest(col,x,y,scale=1){
   const dark='#0f1b29',ink=col.ink;
   c.save();c.translate(x,y);c.scale(scale,scale);c.lineJoin='round';
   const shape=(d,fill,border=ink,weight=1.2)=>{
     const path=new Path2D(d);
     c.fillStyle=fill;c.fill(path);c.lineWidth=weight;c.strokeStyle=border;c.stroke(path)
   };
   if(col===wornCol){
     shape('M-9 -12L-14 -10L-17 -2L-11 0L-8 -4H8L11 0L17 -2L14 -10L9 -12Z','#d98146');
     shape('M-10 -11L-5 -14Q0 -8 5 -14L10 -11L8 3L11 11L0 15L-11 11L-8 3Z','#88422e');
     shape('M-9 -9L0 -4L9 -9L8 1L0 6L-8 1Z','#dda454');
     shape('M-5 -13Q0 -10 5 -13L0 -6Z',dark);
     line(-9,6,-1,10,ink,1.5);line(9,6,1,10,ink,1.5);
     jewel(0,0,5,'#682c2b');jewel(0,0,3,'#aaeede')
   }else{
     shape('M-6 -7L-10 -13Q-4 -16 0 -12Q5 -16 10 -13L6 -7Z','#127374');
     shape('M-6 -6C-24 12 -9 14 0 14C13 14 21 9 6 -6Z','#128778');
     shape('M-6 -5Q-11 -1 -12 6Q-9 10 0 10Q10 10 12 6Q11 0 6 -5Z','#115252','#32b399');
     line(-7,-6,7,-6,gold,3);line(5,-6,10,1,gold,1.7);
     jewel(0,3,6,gold);jewel(0,3,3,'#823e26');jewel(10,1,2,gold)
   }
   c.restore()
 }
 function section(col,title){
   const {x,w,ink,edge,top,base}=col;
   box(x,74,w,567,base,edge,10);
   box(x+3,77,w-6,561,null,edge+'5e',8);
   box(x+5,79,w-10,43,grad(x,79,122,top,base),null,7);
   crest(col,x+28,100);
   txt(title,x+53,100,21,ink,'left',true);
   rule(x+14,121,w-28,edge+'ab');
   line(x+13,595,x+w-13,595,edge+'78')
 }
 function card(i,col,y,v,hovered,pair){
   const {x:edgeX,w:outer}=col,x=edgeX+10,w=outer-20,equipped=col===wornCol;
   const selected=v.pick===i,q=Gear.quality[i.q],rank=s.gear.slots[i.slot].rank;
   const hover=hovered===i,matched=pair===i;
   const edge=selected?gold:hover?mint:matched?wornCol.edge:i.make===3?bronze:col.rim;
   box(x,y,w,103,selected?'#403336':hover?'#1d4152':col.card,edge,7);
   if(selected)box(x+3,y+3,w-6,97,null,'#baa06e70',5);
   line(x+2,y+11,x+2,y+92,q,3);
   box(x+9,y+7,46,43,'#081927',q+'80',6);
   Gear.icon(c,x+32,y+28,45,Gear.art(s,i),i.q);
   const nm=Gear.name(s,i)+(equipped&&rank?' +'+rank:'');
   const code=sets(i);
   const sign=(code?'配'+code+' ':i.lock?'锁 ':'')+grades[i.q]+' · '+i.level+'级';
   const gain=equipped?0:Gear.score(s,i)-Gear.score(s,s.gear.slots[i.slot]);
   txt(nm,x+63,y+17,17,q,'left',true,sans,0,w-(gain>0?259:matched?238:198));
   if(gain>0)txt('↑ '+gain+'分',x+w-129,y+17,14,mint,'right',true,sans,0,61);
   if(matched){
     box(x+w-167,y+7,39,20,'#433126','#9c724b',5);
     center('对照',x+w-148,y+17,13,wornCol.ink,true)
   }
   txt(sign,x+w-10,y+17,14,i.lock?gold:quiet,'right',false,sans,0,112);
   const seal=window.Sigil20?.describe(s,i)||'',sum=summary(i,rank);
   txt(sum,x+63,y+39,14,cream,'left',true,sans,0,seal?w-207:w-78);
   if(seal)txt(seal,x+w-10,y+39,13,mint,'right',false,sans,0,128);
   const rows=affixes(i,rank);
   rows.forEach(([label,val],n)=>{
     const hue=label.includes('专属')?gold:label.includes('器胚')?quiet:label.includes('Ⅲ')?mint:'#d5e6ef';
     txt(brief(label)+'  '+brief(val),x+12+n%2*(w-16)/2,y+59+16*Math.floor(n/2),14,hue,'left',false,sans,0,(w-32)/2)
   });
   if(!rows.length)txt('素装 · 无额外词条',x+12,y+69,14,quiet);
 }

 function focus(i,v,hover){
   const x=883,w=360,q=Gear.quality[i.q],worn=s.gear.slots[i.slot],r=worn.rank,body=worn===i;
   const before=Gear.stats(s),after=Gear.stats(s,i),a=Gear.score(s,i),b=Gear.score(s,worn);
   const draw=(s,x,y,l,col=cream,max=315)=>txt(s,x,y,l,col,'left',false,sans,0,max);
   box(x,74,w,567,grad(0,74,641,'#1f3847',bg),'#638197',9);
   const tone=body?wornCol:packCol;
   txt(body?'穿戴详情':'换装比较',x+16,95,16,tone.ink,'left',true);
   txt(hover?'悬停预览 · 点击卡片选定':body?'当前属性':'与身上同部位装备比较',x+w-16,95,14,quiet,'right');
   box(x+14,113,78,77,'#081928',q,9);Gear.icon(c,x+53,151,75,Gear.art(s,i),i.q);
   txt(Gear.label(s,i),x+105,125,19,q,'left',true,sans,0,228);
   const inc=Vessels.power(r,Vessels.track(s,i.slot)).percent;
   draw(parts[i.slot]+' '+i.level+'级　强化 +'+r+(r?'　基础 +'+inc+'%':''),x+105,151,15,cream,222);
   draw(body?'已穿戴　·　装备现值':'对比 '+Gear.name(s,worn),x+105,176,14,tone.ink,220);
   rule(x+18,197,w-36,edges);
   draw(body?'装备合计':'换装后装备合计',x+17,218,16,gold);
   txt('单件评分 '+b+(body?'':' → '+a),x+w-16,218,15,a>b?mint:a<b?red:quiet,'right');
   keys.forEach((key,n)=>{
     const xx=x+16+(n%2)*170,yy=237+Math.floor(n/2)*34;
     box(xx,yy,158,30,'#091e30',null,4);
     txt(statsCN[n],xx+8,yy+15,14,quiet);
     const fmt=v=>n===3?Math.round(v*100)+'%':v;
     txt(body?fmt(before[key]):fmt(before[key])+' → '+fmt(after[key]),xx+150,yy+15,15,after[key]===before[key]?cream:after[key]>before[key]?mint:red,'right',true,sans,0,102)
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
   rule(x+18,478,w-36,edges);
   draw(seal||'印记',x+16,499,15,seal?mint:quiet,216);
   draw(seal?Sigil20.explain(i):'无附加战斗效果',x+16,530,14,quiet,w-32);
   btn(x+237,485,107,31,'查看印记',()=>Sigil20.select(i),window.Sigil20?'jade':'off',15);
   const jump=()=>{Gear.inspect(s,i);openPanel('shop')};
   btn(x+16,548,180,40,body?'强化此部位':'换上'+parts[i.slot],body?jump:()=>{
     if(!s.gear.bag.includes(i))return;
     Gear.equip(s.gear,i);v.pick=i;finish('已换上 '+Gear.name(s,i))
   },'gold',17);
   btn(x+206,548,138,40,i.outfit20?'配装保护':i.lock?'解除锁定':'锁定',()=>{
     if(i.outfit20)return toast('先清除配装「'+sets(i)+'」');
     i.lock=!i.lock;finish(i.lock?'已锁定该装备':'已解除锁定')
   },i.lock?'jade':'normal',16);
   if(body){
     btn(x+16,596,158,34,'镶嵌与洗炼',()=>{Temper.select(s,i.slot);openPanel('temper')},'jade',15);
     btn(x+186,596,158,34,'铸魂',()=>openPanel('forge18'),'normal',15)
   }else{
     const style=i.lock||i.outfit20?'off':'normal';
     btn(x+16,596,158,34,'出售 '+Gear.sale(i)+' 钱',()=>remove(s,v,i,true),style,16);
     btn(x+186,596,158,34,'分解 '+Gear.yieldOre(i)+' 石',()=>remove(s,v,i,false),style,16)
   }
 }
 function panel(){
   const v=state(s),g=s.gear,list=filtered(s,v),pages=Math.max(1,Math.ceil(list.length/4));
   v.page=Math.min(v.page,pages-1);
   const page=list.slice(v.page*4,v.page*4+4);
   if(!g.slots.includes(v.pick)&&!page.includes(v.pick))v.pick=page[0]||g.slots[0];
   const current=v.pick;
   plate(18,10,1244,647);
   brush('行 囊',48,44,31,gold,'left');txt(g.bag.length+' / 80',148,44,18,g.bag.length===80?red:cream,'left',true);
   Gear.icon(c,246,44,24,'gold');txt(s.gold,264,44,16,gold,'left',true,sans,0,73);
   Gear.icon(c,366,44,23,'ore');txt(s.ore,382,44,16,cream,'left',true,sans,0,65);
   Gear.icon(c,467,44,23,'pot');txt(s.pots,483,44,16,cream,'left',true,sans,0,62);
   [['铁铺 6','shop'],['封印 2','seal'],['镶嵌 [','temper'],['套装','regalia'],['拾取','haul'],['仓库','storage18'],['百器谱','armory']].forEach(([name,id],j)=>{
     btn(548+j*91,27,84,35,name,()=>{
       if(id==='armory')Armory.select(s,current);
       if(id==='temper')Temper.select(s,current.slot);
       if(id==='shop')Gear.inspect(s,current);
       openPanel(id)
     },j===6?'jade':'normal',15)
   });
   btn(1194,27,40,35,'×',closeMenu,'normal',24);
   section(wornCol,'身上装备');
   const load=group(s,v.kit);
   marks.forEach((name,j)=>{
     const x=185+j*44;
     btn(x,85,39,30,name,()=>v.kit=j,v.kit===j?'gold':'normal',16);
     if(group(s,j).length)jewel(x+34,89,4,mint)
   });
   btn(318,85,90,30,'换配装',()=>wearKit(s,v),load.length?'jade':'off',15);
   const stock=load.filter(i=>s.storage18?.items.includes(i)).length;
   txt('配装 '+marks[v.kit],50,141,15,wornCol.ink,'left',true);
   txt(load.length?'已记录四件'+(stock?' · '+stock+' 件在仓库':' · 全部在身边'):'记录身上四件后自动锁定',406,141,14,quiet,'right');
   section(packCol,'随身行囊');
   const sort=['原顺序','提升优先','品质优先','等级优先','评分优先'],filters=['全类型','玄品以上','任务珍品','锁定件','带印记','可批拆','有提升'];
   const reset=()=>{v.page=0;v.pick=null};
   txt(list.length+' 件',579,101,15,cream,'left',true);
   btn(625,85,91,30,filters[v.filter]+' ▸',()=>{v.filter=(v.filter+1)%filters.length;reset()},v.filter?'jade':'normal',15);
   btn(722,85,91,30,sort[v.sort]+' ▸',()=>{v.sort=(v.sort+1)%sort.length;reset()},v.sort?'jade':'normal',15);
   btn(819,85,39,30,'清',()=>clear(v),'normal',14);
   ['全部',...parts].forEach((name,j)=>btn(443+84*j,128,79,26,name,()=>{v.slot=j-1;reset()},v.slot===j-1?'jade':'normal',14));
   // The current comparison follows the preview, while actions stay pinned to a click.
   let hover=null;
   function register(i,col,y){
     if(i&&hot(col.x+10,y,col.w-20,103,()=>{v.pick=i}))hover=i
   }
   for(let j=0;j<4;j++){
     register(g.slots[j],wornCol,rowY(j));
     register(page[j],packCol,rowY(j))
   }
   const preview=hover||current;
   const pair=g.bag.includes(preview)?g.slots[preview.slot]:null;
   for(let j=0;j<4;j++){
     const y=rowY(j);
     card(g.slots[j],wornCol,y,v,hover,pair);
     const i=page[j];
     if(i)card(i,packCol,y,v,hover);
     else if(page.length){
       box(443,y,415,103,'#0b1d29','#22434a',7);
       jewel(650,y+51,4,'#375863')
     }
   }
   if(!page.length){
     box(443,161,415,430,grad(443,161,591,'#0d3037','#0b1e2b'),'#234953',7);
     crest(packCol,650,318,2.1);
     center(g.bag.length?'当前筛选没有装备':'行囊里还没有装备',650,380,20,cream,true);
     center(g.bag.length?'试试其他部位或类型':'击败精英或按 Home 祈签寻宝',650,414,15,quiet);
     if(g.bag.length)btn(577,443,146,35,'清除筛选',()=>clear(v),'jade',16)
   }
   btn(46,600,108,32,load.length?'覆盖配装':'记录配装',()=>record(s,v,false),'jade',15);
   btn(162,600,105,32,'清除配装',()=>record(s,v,true),load.length?'normal':'off',15);
   btn(275,600,133,32,'一键换装  R',()=>{
     const n=Gear.auto(s);v.pick=g.slots[0];finish(n?'按评分更换 '+n+' 件':'已穿戴高评分装备')
   },'normal',15);
   btn(443,600,62,32,'上页',()=>{v.page--;v.pick=null},v.page?'normal':'off',15);
   center((v.page+1)+' / '+pages,541,616,15,cream,true);
   btn(577,600,62,32,'下页',()=>{v.page++;v.pick=null},v.page+1<pages?'normal':'off',15);
   const n=list.filter(i=>eligible(s,i)).length;
   btn(649,600,209,32,'批量分解 · 可拆 '+n+' 件',()=>recycle(s,v,list),n?'normal':'off',15);
   const at=clicks.length;focus(preview,v,preview!==current);if(preview!==current)clicks.length=at
 }
 window.Satchel20={panel,valid,enter,highlight}
})();
