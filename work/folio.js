'use strict';
// The spell book and shortcut strip share the same icons and live Spell data.
window.Folio=(()=>{
 const paper='#fff0cd',amber='#ffdb8a',jade='#86f3cc',sky='#91dfff',faded='#a6bfca';
 const pages=['壹','贰','叁'];
 const elements={ice:'冰',thunder:'雷',fire:'火',wind:'风',light:'光',shadow:'影',earth:'土',water:'水'};
 const effects={slow:'减速',shatter:'破甲',stun:'眩晕',burn:'灼烧',bind:'定身',drain:'汲血',freeze:'冰冻',heal:'回血',pierce:'贯穿',guard:'减伤',focus:'暴击',edge:'超级暴击',spring:'回蓝',haste:'提速',fury:'攻击',blood:'吸血',veil:'闪避'};
 const types={fan:'散击',lunge:'突袭',vortex:'聚敌',frost:'冰脊',arc:'跳雷',sky:'天降',shot:'飞射',nova:'周身',rain:'落阵',dash:'突进',melee:'近击',wave:'气浪',burst:'爆发',summon:'召唤',guard:'护身',buff:'增益',trap:'陷阱',beam:'贯射',orb:'灵珠',heal:'疗伤',line:'直线'};
 const widthText=(str,x,y,w,size,col=paper,align='left',bold=false)=>txt(String(str),x,y,size,col,align,bold,sans,0,w);
 const flip=()=>Spell.flipKey||'E';
 const has=(list,id)=>Number.isInteger(id)&&id>0&&!!list[id];
 const short=(n)=>Number((+n).toFixed(2));
 const keys=()=>Spell.keys;
 const stages=[12,18,28,32,38];
 const stageLabel=id=>id===29?'秘卷绝招':id>=27?'二转绝招':'一转绝招';
 const ready=id=>id===0||Spell.ready(id);
 const need=(id,a)=>Spell.need(id)||(a?a.unlock+' 级解锁':id<27?'完成一转':'完成二转');
 function openScroll(){
   if(typeof Scroll18!=='undefined')Scroll18.current();
   openPanel('scroll')
 }
 let owner=null,pick=1,notice='',until=0,schoolMode=false,basePick=1,schoolPick=25;
 function init(list){
   if(owner!==s){
     owner=s;schoolMode=false;schoolPick=25;
     pick=basePick=Spell.bar().find(id=>id<25&&has(list,id)&&ready(id))||1;
     notice='';until=0
   }
 }
 function note(text){notice=text;until=t+2.7}
 function select(id){
   pick=id;notice='';schoolMode=id>=25;
   if(schoolMode)schoolPick=id;else basePick=id
 }
 function school(id=25){
   init(Spell.list());select(Number.isInteger(id)&&id>=25&&id<=29?id:25);
   if(menu!=='folio')openPanel('folio')
 }
 function turn(page){
   if(Spell.page()!==page)Spell.switchTo(page);
   notice=''
 }
 function bind(i){
   const a=Spell.list()[pick];
   if(!a||!ready(pick)){note(need(pick,a));return}
   const old=Spell.bar().indexOf(pick);
   if(old===i){note(a.name+' 已在 '+keys()[i]+' 键');return}
   Spell.set(i,pick);
   if(Spell.bar()[i]===pick)note(a.name+' 已放到 '+keys()[i]+' 键'+(old>=0?'，原招式移至 '+keys()[old]+' 键':''))
 }
 function wrap(text,x,y,w,size,col,limit){
   c.font=size+'px '+sans;
   let line='',row=0;
   for(let char of String(text||'')){
     if(c.measureText(line+char).width>w||char==='\n'){
       if(row===limit-1){txt(line.slice(0,-1)+'…',x,y+row*(size+6),size,col);return}
       txt(line,x,y+row*(size+6),size,col);row++;line=''
     }
     if(char!=='\n')line+=char
   }
   if(line)txt(line,x,y+row*(size+6),size,col)
 }
 function tabStrip(x,y,w,h){
   const active=Spell.page();
   for(let i=0;i<3;i++){
     const xx=x+i*(w+6),on=i===active;
     const hover=hot(xx,y,w,h,()=>turn(i));
     box(xx,y,w,h,on?grad(xx,y,y+h,'#ffeab1','#d99b4d'):grad(xx,y,y+h,hover?'#47607a':'#2e465f','#14263b'),on||hover?'#ffdda4':'#68828c',5);
     if(h>=30&&on)box(xx+3,y+3,w-6,h-6,null,'#996831',4);
     center((h>=30?'招式卷 · ':'卷 ')+pages[i],xx+w/2,y+h/2,h>=30?16:14,on?'#422915':paper,on)
   }
 }
 function detail(a,bar){
   const x=875,y=111,w=320,locked=!ready(pick),key=bar.indexOf(pick);
   const col=a.color||sky;
   box(x,y,w,375,grad(x,y,y+375,'#213b54','#0b1b2e'),'#9d8e72',9);
   const halo=c.createRadialGradient(x+70,y+64,0,x+70,y+64,70);
   halo.addColorStop(0,col+'73');halo.addColorStop(1,col+'00');
   rect(x,y,151,139,halo);
   c.save();c.translate(x+66,y+63);
   for(let i=0;i<12;i++){
     c.rotate(Math.PI/6);
     line(0,48,0,i%3===2?54:51,col+'97',1.4)
   }c.restore();
   paint(c,x+66,y+63,86,a,pick);
   widthText(a.name,x+127,y+35,181,25,paper,'left',true);
   const type=types[a.type]||(/[^\x00-\x7F]/.test(a.type)?a.type:'招式');
   widthText(type+'  ·  '+a.unlock+' 级'+(locked?(pick===29?'秘卷':'解锁'):'已学'),x+128,y+69,178,16,locked?'#ffba91':col);
   widthText(key<0?'本卷未配置':'已配置到 '+keys()[key]+' 键',x+128,y+96,177,15,key<0?faded:jade);
   rule(x+20,y+125,w-40,'#597283');
   const art=Preview21.describe(a);
   widthText(art.title+'　'+a.tech23.desc,x+18,y+143,w-36,16,paper,'left',true);
   widthText(art.why,x+18,y+166,w-36,15,jade);
   const status=effects[a.effect];
   const tags=[(elements[a.element]||'灵')+'系',status||'直接伤害',a.cd?'冷却 '+short(a.cd)+' 秒':'无冷却'];
   for(let j=0;j<3;j++){
     const xx=x+18+j*97;
     box(xx,y+180,89,25,'#122337',j?'#526475':col,5);
     widthText(tags[j],xx+44.5,y+192.5,81,14,j?paper:col,'center',true)
   }
   const values=[['内力',a.mp],[a.type==='buff'?'持续':'动作',Number.isFinite(a.span)?short(a.span)+' 秒':'—'],['威力',a.mult?Math.round(a.mult*100)+'%':'—'],['范围',a.range||'自身']];
   for(let j=0;j<4;j++){
     const xx=x+17+j%2*146,yy=y+213+Math.floor(j/2)*40;
     box(xx,yy,140,34,'#0d2033','#334a62',5);
     widthText(values[j][0],xx+9,yy+17,48,15,faded);
     widthText(values[j][1],xx+130,yy+17,75,16,j===0?sky:amber,'right',true)
   }
   const cd=Spell.cool(pick);
   if(cd>0)center('冷却剩余 '+(Math.ceil(cd*10-1e-6)/10).toFixed(1)+' 秒',x+160,y+310,15,amber);
   else if(Spell.shared()&&!locked)center('招间等待 '+(Math.ceil(Spell.shared()*10-1e-6)/10).toFixed(1)+' 秒',x+160,y+310,15,amber);
   else if(!locked&&s.mp<a.mp)center('内力不足　当前 '+Math.floor(s.mp)+' / 需要 '+a.mp,x+160,y+310,15,'#ffac90');
   else if(locked)widthText(need(pick,a),x+160,y+310,282,15,'#ffa481','center');
   else if(a.type==='buff')widthText(a.desc,x+160,y+310,282,15,col,'center');
   else if(a.effect==='freeze')center('可冻住精英，首领只会减速',x+160,y+310,15,col);
   else if(a.count>1)center('每次施放 '+a.count+' 段',x+160,y+310,15,col);
   else center('当前内力 '+Math.floor(s.mp)+'　·　消耗 '+a.mp,x+160,y+310,15,muted);
   btn(x+17,y+330,137,32,'动画预览',()=>Preview21.open(pick),'gold',16);
   if(pick===29)btn(x+162,y+330,141,32,locked?'查看秘卷':'秘卷 · '+Scroll18.rank(s)+' 重',openScroll,'jade',15);
   else btn(x+162,y+330,141,32,'C  武学修炼',()=>openPanel('arts'),'jade',15)
 }
 function card(a,id,bar){
   const x=83+(id-1)%6*131,y=144+Math.floor((id-1)/6)*87,w=123,h=81;
   const assigned=bar.indexOf(id),locked=!ready(id),sel=pick===id;
   const hover=hot(x,y,w,h,()=>select(id)),edge=sel?amber:hover?paper:assigned>=0?'#53b7a4':'#405774';
   box(x,y,w,h,grad(x,y,y+h,sel?'#78552f':hover?'#3e536f':assigned>=0?'#214f51':'#20334d',sel?'#3f3024':'#0c192b'),edge,6);
   if(sel||hover)box(x+3,y+3,w-6,h-6,null,sel?'#f7c97089':'#ffe5aa60',4);
   const xx=x+33,yy=y+29;
   c.save();if(locked&&!sel)c.globalAlpha=.55;
   paint(c,xx,yy,47,a,id);c.restore();
   const label=locked?a.unlock+' 级':assigned>=0?keys()[assigned]:'内力';
   if(assigned>=0&&!locked)box(x+68,y+9,42,21,'#123239','#59baa6',4);
   widthText(label,x+89,y+19,53,assigned>=0?15:13,locked?'#efbf9b':assigned>=0?jade:faded,'center',assigned>=0);
   widthText(locked?'未解锁':assigned>=0?a.mp+' 内力':a.mp+' 点',x+89,y+42,54,13,locked?faded:assigned>=0?jade:sky,'center');
   widthText(a.name,x+w/2,y+64,w-10,16,sel?amber:locked?'#c0c9d4':paper,'center',sel||assigned>=0)
 }
 // Five transmission cards share the existing loadout strip. A sealed card
 // is only a preview and can never acquire a place in the saved skill order.
 function mount(x,y,w,h,fill,stroke){
   c.beginPath();c.moveTo(x+9,y);c.lineTo(x+w-9,y);c.lineTo(x+w,y+9);
   c.lineTo(x+w,y+h-9);c.lineTo(x+w-9,y+h);c.lineTo(x+9,y+h);
   c.lineTo(x,y+h-9);c.lineTo(x,y+9);c.closePath();
   if(fill){c.fillStyle=fill;c.fill()}
   if(stroke){c.lineWidth=1;c.strokeStyle=stroke;c.stroke()}
 }
 function sealed(x,y,color){
   c.save();c.translate(x,y);
   const roll=grad(0,-27,29,'#a9987b','#f9e5b0');
   box(-24,-26,48,52,roll,'#221c32',3);
   for(let k=-1;k<=1;k++)for(let j=0;j<4;j++)
     rect(-14+k*12+13,-21+j*10,4+(k+j+4)%3,7,'#83604077');
   for(let d of [-1,1]){
     box(-31,d*26-5,62,10,'#5b3240','#241e30',4);rect(-29,d*26-3,58,2,'#b4744e');
     for(let u of [-1,1])rect(24*u-2,d*26-5,4,10,'#d4a66a')
   }
   rect(-24,-4,48,8,'#983833');rect(-24,-2,48,1,'#dd8161');
   jewel(0,0,17,'#361f34');jewel(0,0,15,color);jewel(0,0,13,'#8d3541');
   brush('封',0,0,16,paper);
   c.restore()
 }
 function schoolCard(a,id,bar){
   const i=id-25,x=83+i*157,y=151,w=147,h=241,cx=x+w/2;
   const sel=pick===id,locked=!a||!ready(id),slot=bar.indexOf(id);
   const hover=hot(x,y,w,h,()=>select(id));
   const color=a?.color||'#c2ac8c',special=id===29;
   const edge=sel?amber:hover?paper:locked?'#5b6e83':special?'#ebad63':'#718c9e';
   c.save();
   mount(x,y,w,h,grad(x,y,y+h,sel?'#644135':a?'#29425c':'#23344b','#0a1829'),edge);
   c.clip();
   const halo=c.createRadialGradient(cx,y+87,1,cx,y+87,105);
   halo.addColorStop(0,color+(sel?'ac':'76'));halo.addColorStop(1,color+'00');
   rect(x,y,w,185,halo);
   // Fine silhouette of mountain ridges below the scroll crest.
   for(let k=0;k<2;k++){
     c.beginPath();c.moveTo(x,y+h);
     for(let n=0;n<=18;n++){
       const y0=y+119+k*16+12*Math.sin(n*.61+i+1.2*k)+5*Math.cos(n*3+k);
       c.lineTo(x+n*8.5,y0)
     }
     c.lineTo(x+w,y+h);c.fillStyle=k?'#0e1c30a6':'#1a284b62';c.fill()
   }
   for(let k=0;k<2;k++){
     const xx=cx+(k?1:-1)*55;
     line(xx,y+7,xx,y+32,edge,1.4);jewel(xx,y+33,3,edge);
     line(xx,y+h-32,xx,y+h-6,edge)
   }
   mount(x+4,y+4,w-8,h-8,null,sel?'#ffd896b8':'#d4c99436');
   widthText(stageLabel(id),cx,y+23,w-30,15,special?amber:sel?paper:faded,'center',true);
   c.save();c.translate(cx,y+88);
   for(let k=0;k<16;k++){
     c.rotate(Math.PI/8);line(0,45,0,k%2?51:55,color+'7a',1.2)
   }c.restore();
   if(a){
     c.save();if(locked)c.globalAlpha=.65;
     paint(c,cx,y+87,84,a,id);c.restore()
   }else sealed(cx,y+87,color);
   widthText(a?.name||['入门第一式','入门第二式','亲传第一式','亲传第二式','秘卷终式'][i],cx,y+151,132,20,sel?amber:a?paper:faded,'center',true);
   widthText(a?.school||(id<27?'完成一转':'完成二转'),cx,y+178,132,15,a?color:faded,'center');
   const label=slot>=0?'已配 '+keys()[slot]:!locked?'可配置':s.level<(a?.unlock||stages[i])?stages[i]+' 级':id===29?'待研读':'待转职';
   box(cx-48,y+199,96,27,locked?'#192c40':slot>=0?'#155349':'#112c43',locked?'#746d6c':slot>=0?'#6ac7aa':color,4);
   widthText(label,cx,y+212,88,14,locked?'#edc698':jade,'center',true);
   c.restore()
 }
 function schoolPanel(list,bar){
   const a=list[pick],primary=list[25]?.school,second=list[27]?.school;
   const status=primary?primary+'　→　'+(second||'待选二转'):'尚未拜师';
   txt('①  选择绝招',85,126,18,amber,'left',true);
   widthText(jobs[s.job]+'  ·  '+s.level+' 级　　'+status,858,126,615,17,jade,'right',true);
   for(let id=25;id<=29;id++)schoolCard(list[id],id,bar);
   box(83,404,778,82,'#0e2236','#577185',7);
   const about=a?Spell.tip(a):'一转可学两招，二转再添三招。最后一招需研读秘卷。';
   const chain=a?.chain||Lineage.hint(s);
   widthText(a?'附效':'获取',102,427,47,16,amber,'left',true);
   widthText(about,157,427,523,16,paper);
   widthText(a?'连招':'考校',102,462,47,16,amber,'left',true);
   widthText(chain,157,462,523,16,jade);
   btn(698,411,152,30,'流派考校',()=>openPanel('lineage'),'normal',15);
   btn(698,448,152,30,'研读秘卷',openScroll,'jade',15)
 }
 function preview(id){
   const x=875,y=111,level=stages[id-25],tier=id<27?1:2;
   box(x,y,320,375,grad(x,y,y+375,'#304059','#101b2d'),'#9d8e72',9);
   sealed(x+61,y+57,amber);
   txt(stageLabel(id),x+116,y+41,24,paper,'left',true);
   txt(level+' 级　·　'+(tier===1?'一转':'二转')+(id===29?'和秘卷':''),x+116,y+78,16,amber);
   rule(x+21,y+108,277,'#597283');
   const rows=[
     ['一转入门','12 级起完成实战考校',!!s.tier],
     ['二转亲传','28 级起选择本门流派',!!s.lineage?.path],
     ['秘卷终式','38 级后研读本门秘卷',false]
   ];
   for(let i=0;i<3;i++){
     const yy=y+135+i*64;
     const on=i===(id===29?2:tier-1),done=rows[i][2];
     if(i<2)line(x+34,yy+7,x+34,yy+57,'#55667d',2);
     jewel(x+34,yy,7,done?jade:on?amber:'#597183');
     widthText(rows[i][0],x+55,yy,224,17,on?amber:done?jade:paper,'left',true);
     widthText(done?'已完成':rows[i][1],x+55,yy+25,225,15,faded)
   }
   btn(x+17,y+327,137,36,'动画预览',()=>Preview21.open(id),'gold',16);
   btn(x+162,y+327,141,36,id===29?'查看秘卷':'查看流派考校',id===29?openScroll:()=>openPanel('lineage'),'jade',16)
 }
 function panel(){
   const list=Spell.list(),bar=Spell.bar(),active=Spell.page();
   init(list);c.save();
   plate(52,30,1176,635);
   brush('自由配招',84,70,36,amber,'left');
   const n=list.slice(1,25).filter(a=>ready(a.id)).length;
   btn(254,52,129,36,'基础招式',()=>select(basePick),schoolMode?'normal':'gold',17);
   btn(392,52,139,36,'师门绝招',()=>select(schoolPick),schoolMode?'gold':'normal',17);
   const learned=schoolMode?list.slice(25).filter(a=>ready(a.id)).length:n;
   widthText('已学 '+learned+' / '+(schoolMode?5:24)+' 招',650,70,198,17,jade,'center');
   tabStrip(772,52,115,36);btn(1156,52,41,35,'×',closeMenu,'normal',24);
   rule(83,99,1111);
   if(schoolMode)schoolPanel(list,bar);
   else{
     txt('①  选择招式',85,123,18,amber,'left',true);
     txt('主动间隔 0.5 秒　·　同按 J 穿插普攻　·　心法点按',858,123,15,faded,'right');
     for(let id=1;id<=24;id++)card(list[id],id,bar)
   }
   if(list[pick])detail(list[pick],bar);else preview(pick);
   rule(83,501,1111);txt('②  选择快捷键',85,524,18,amber,'left',true);
   const locked=!list[pick]||!ready(pick);
   widthText('卷'+pages[active]+'　·　'+(list[pick]?.name||stageLabel(pick))+(locked?' 尚未解锁':'　→　点击下方任一格'),1194,524,740,16,locked?'#ffb58c':jade,'right',true);
   for(let i=0;i<8;i++){
     const id=bar[i],a=has(list,id)?list[id]:null;
     const x=83+i*140,y=545,w=132,h=77;
     const on=id===pick,hover=hot(x,y,w,h,()=>bind(i));
     box(x,y,w,h,grad(x,y,y+h,on?'#856438':hover?'#387176':'#27425a','#0a1b2f'),hover?paper:on?amber:'#647d91',6);
     if(a)paint(c,x+32,y+38,49,a,id);
     else{
       box(x+10,y+16,44,44,'#0a1828','#61758a',5);
       center('＋',x+32,y+38,26,jade)
     }
     box(x+71,y+11,42,23,'#0c1b2b',on?amber:'#789694',4);
     widthText(keys()[i],x+92,y+23,38,16,amber,'center',true);
     widthText(a?a.name:'空位',x+92,y+53,72,15,on?amber:a?paper:faded,'center',true);
     if(a&&!ready(id)){
       box(x+9,y+20,46,36,'#07192bca',null,5);
       widthText(s.level<a.unlock?a.unlock+'级':'未解锁',x+32,y+38,42,15,amber,'center',true)
     }
   }
   const hint=notice&&t<until?notice:'本卷内重复配置会交换位置　·　J 键固定普攻　·　战斗中按 '+flip()+' 切卷';
   widthText(hint,86,642,752,16,notice&&t<until?jade:faded);
   btn(854,627,152,32,'重置本卷',()=>confirmAction('恢复本卷的八招初始配置？另外两卷会保留。',()=>{
     Spell.resetBar();menu='folio';note('本卷已恢复初始配置')
   }),'normal',16);
   btn(1017,627,178,32,'完成配招',closeMenu,'gold',17);
   c.restore()
 }
 // Draw at 2x resolution once per class and tint. Scale down again in the
 // battle bar so matching skills retain their signature silhouette.
 function paint(ctx,x,y,size,a,id){
   if(id<4){Arts.icon(ctx,x,y,size,s.job,id);return}
   // Keep the action bar independent of offscreen textures, including after display resets.
   ctx.save();ctx.translate(x-size*.5,y-size*.5);ctx.scale(size/72,size/72);
   emblem(ctx,a,id,s.job);ctx.restore()
 }
 function emblem(g,a,id,job){
   const hue=a.color||'#84f8bc',white='#ffffee',dark='#181931',sun='#ffe389';
   const low={ice:'#205d9f',thunder:'#5f35b5',fire:'#b73732',wind:'#127662',light:'#bd7225',shadow:'#803989',earth:'#9d4e2a',water:'#225cab'}[a.element]||'#245379';
   function P(d,f,s,w=1.5){const path=new Path2D(d);if(f){g.fillStyle=f;g.fill(path)}if(s){g.lineWidth=w;g.strokeStyle=s;g.stroke(path)}}
   function dot(x,y,r,f,s,w=1.5){
     g.beginPath();g.arc(x,y,r,0,Math.PI*2);
     if(f){g.fillStyle=f;g.fill()}if(s){g.lineWidth=w;g.strokeStyle=s;g.stroke()}
   }
   function at(x,y,r,k,fn){g.save();g.translate(x,y);g.rotate(r);g.scale(k,k);fn();g.restore()}
   function wheel(n,r,k,fn){for(let j=0;j<n;j++)at(0,0,r+Math.PI*2*j/n,k,fn)}
   function star(x,y,k){at(x,y,0,k,()=>P('M0 -9L2 -2L7 0L2 2L0 9L-2 2L-7 0L-2 -2Z',white))}
   g.lineCap=g.lineJoin='round';
   const edge=g.createLinearGradient(0,0,7,72);
   ['#ffedaf','#dfa358','#71432e','#f3c579'].forEach((s,i)=>edge.addColorStop(i/3,s));
   g.beginPath();g.roundRect(1,1,70,70,11);g.fillStyle=edge;g.fill();g.strokeStyle=dark;g.lineWidth=2;g.stroke();
   g.beginPath();g.roundRect(4.5,4.5,63,63,8);g.clip();
   g.translate(36,36);
   const halo=g.createRadialGradient(0,1,3,0,1,37);
   halo.addColorStop(0,hue);halo.addColorStop(.43,low);halo.addColorStop(1,'#10192e');
   g.fillStyle=halo;g.fillRect(-36,-36,72,72);
   wheel(12,id*.23,1,()=>P('M-2 -36L1 -8L4 -36Z',hue+'29'));
   dot(0,0,26,null,hue+'62',1.1);dot(0,0,23,null,hue+'42',.8);
   const blade=()=>{P('M-4 13V-17L0 -30L5 -17L4 13Z',white,dark,1.9);P('M0 -27L4 -16L3 12H0Z',hue);P('M-3 12H3V27H-3Z',low,dark);P('M-10 9L0 12L10 9L8 15H-8Z',sun,dark,1.6);dot(0,13,2.4,white,dark);dot(0,26,3,sun,dark)};
   const spike=()=>{P('M0 -27L7 -12L0 2L-7 -12Z',hue,dark,1.6);P('M0 -26L0 0L-5 -11Z',white);P('M0 -7L6 -12L0 1Z',low)};
   const petal=()=>{P('M0 -26Q18 -9 0 4Q-18 -9 0 -26Z',hue,dark,1.6);P('M0 -23Q-12 -9 0 -2Q-4 -12 0 -23Z',white)};
   const bolt=()=>{P('M-2 -25L-15 5L-4 3L-11 28L17 -9L3 -6L14 -27Z',white,dark,2);P('M11 -25L-2 -2L12 -6L-7 21L-1 1L-10 3Z',sun)};
   const curl=()=>{P('M-28 6Q-22 -24 5 -21Q-16 -19 -15 0L-7 -6L-15 12Z',hue,dark,1.5);P('M-25 1Q-18 -14 -9 -15L-18 -4Z',white)};
   const flame=()=>{P('M-16 20Q-31 6 -16 -12Q-16 -2 -11 -2Q6 -18 -1 -29Q17 -19 13 -5L20 -13Q31 8 14 20Q0 30 -16 20Z',low,dark,2);P('M-10 19Q-23 8 -13 -4L-9 4Q4 -5 5 -17Q12 -11 8 5L17 -3Q20 21 3 23Z',hue,white,1.3);P('M-6 20Q-10 13 2 1Q0 7 8 14Q6 24 -6 20Z',white)};
   const arrow=()=>{P('M-6 26L-7 13L-2 8V-12L-9 -9L0 -30L9 -9L2 -12V9L7 15L6 26L0 21Z',white,dark,1.9);P('M0 -26L7 -12L0 -16ZM0 10L5 16V23L0 19Z',hue)};
   const seal=()=>{P('M-10 22L-13 -23H10L12 22Z',sun,dark,2);P('M-8 -19H6L9 18H-7ZM-6 -14L5 -14L-4 -7L6 -1L-1 5L3 13M-5 4H7',null,low,2.3)};
   const fist=()=>{P('M-17 -11L-12 -17L-6 -16L-2 -21L5 -20L6 -16L12 -18L17 -13L16 3L10 15L11 23H-10L-11 13L-19 4Z',hue,dark,2);P('M-11 -12V-3M-4 -17V-4M4 -16V-4M11 -12V-3M-17 3L-11 -3L4 -1L6 5L-3 6L-7 11',null,dark,2);P('M-12 13H12V23H-12Z',sun,dark);P('M-11 16H11M-15 -6V-11L-13 -13M-7 -8V-12M0 -10V-16',null,white,2)};
   const shot=[blade,seal,arrow,fist][job];
   if(a.school){
     // Keep the basic attack silhouette, but add the school seal and give the
     // rune its own glyph. These marks travel with a skill into the small HUD.
     wheel(id<27?4:6,id*.52,1,()=>P('M-13 -29L1 -25L10 -27L2 -20Z',hue+'85',white+'8a',.95));
     g.save();g.translate(-2,-1);g.scale(.9,.9)
   }
   if(a.type==='buff'){
     switch(a.effect){
       case 'guard':
         P('M0 -25L24 -16Q23 13 0 28Q-23 14 -24 -16Z',low,sun,2.8);
         P('M0 -20L19 -13Q18 8 0 23Z',hue,white,1.2);
         P('M0 -14L10 0L0 15L-10 0Z',sun,dark);star(0,-1,.86);break;
       case 'focus':
         for(let j of [21,12])dot(0,0,j,null,white,2.5);
         wheel(4,0,1,()=>P('M-3 -28L0 -12L3 -28Z',sun,dark));dot(0,0,6,hue,dark);star(0,0,.84);break;
       case 'edge':
         wheel(8,.38,1,()=>P('M0 -29L5 -7L-5 -7Z',sun,dark,1.4));
         at(0,0,.6,1,blade);star(-1,1,1.35);break;
       case 'haste':
         P('M-26 22L-14 -8L4 -13L28 -26Q25 -11 12 -7L23 -9Q16 4 4 4L14 5Q5 16 -9 14L-18 25Z',hue,dark,2);
         P('M-20 19Q-15 -8 19 -16L-3 -3L10 -4L-8 4L1 6Z',white);break;
       case 'blood':
         P('M0 -28C-5 -19 -30 1 -15 19Q0 34 15 19C30 2 7 -16 0 -28Z','#d33253',dark,2);
         P('M-12 12Q-18 5 -4 -13Q-10 5 -7 10Z',white);
         P('M2 -3V16M-7 6H11',null,sun,5);break;
       case 'spring':
         for(let i=-2;i<=2;i++)at(0,16,i*.63,1.2,petal);
         P('M-24 16Q0 24 24 16M-16 23H16',null,white,2);star(0,-8,1);break;
       case 'veil':
         P('M-25 -20L-5 -9H6L25 -20L22 6L0 26L-22 6Z',hue,dark,2);
         P('M-18 -6L-4 2L-10 5ZM18 -6L4 2L10 5ZM0 7L5 11L0 15L-5 11Z',dark,dark);
         P('M-20 -11L-4 -5M20 -11L4 -5M0 -8L0 3',null,white,2.1);break;
       default:flame();break
     }
   }else switch(a.type){
     case 'vortex':
       wheel(3,id*.7,.96,curl);
       if(a.effect==='drain')P('M0 15Q-20 -2 -10 -8Q-5 -12 0 -5Q11 -15 12 -4Q14 2 0 15Z','#ed5b78',white,1.7);
       else dot(0,0,6,white,low,2);
       break;
     case 'frost':
       if(a.count>3)wheel(6,.23,.93,spike);
       else for(let j=-1;j<=1;j++)at(j*6,18,j*.48,j?1.25:1.78,spike);
       star(-12,-7,.66);break;
     case 'arc':
       if(a.school&&job===2){
         P('M-24 -2L-14 -17L-15 -1L-5 -9L-14 11L-22 16L-16 1Z M5 13L15 -6L14 7L26 -7L21 12L16 16L9 24L12 10Z',sun,dark,1.7);
         at(0,-1,.63,1.08,arrow)
       }
       else if(a.count>=5){wheel(3,.35,.78,bolt);dot(0,0,6,sun,dark);star(0,0,1.5)}
       else{for(let i=0;i<a.count;i++){let r=i*2*Math.PI/a.count;dot(Math.cos(r)*20,Math.sin(r)*20,5,hue,white,1.8)}bolt()}
       break;
     case 'trap':
       if(a.element==='fire')at(0,-4,0,.77,flame);
       else wheel(4,.76,.88,petal);
       P('M-21 -18L21 18H-21L21 -18ZM-22 0H22M0 -20V19',null,sun,2.4);
       dot(0,0,6,low,white);star(0,0,.7);break;
     case 'wave':
       if(a.element==='fire')at(0,-6,.64,.87,flame);
       else at(0,-6,1.15,.85,shot);
       for(let i=0;i<2;i++)at(0,7+i*9,0,.96-i*.1,()=>P('M-27 3Q-12 -13 6 -5Q16 -2 27 -8Q11 13 -6 5Q-16 0 -27 3Z',hue,white,1.6));
       break;
     case 'line':
       for(let i=-1;i<=1;i++)at(i*8,i*8,1,.88,()=>P('M-3 25L0 -21L2 13Z',hue,white,1.2));
       if(a.count>2){for(let j=-1;j<=1;j++)at(j*10,j*10,1,.73,shot)}
       else at(1,-2,1,1.03,shot);
       if(a.effect==='drain')dot(-10,5,6,'#ff6384',white);break;
     case 'lunge':
       for(let j=0;j<3;j++)at(-17+j*9,1,0,.86,()=>P('M-11 -15L10 0L-11 15L-3 0Z',hue,white));
       at(11,-3,.6,.84,shot);break;
     case 'sky':
       for(let i=-1;i<=1;i++)at(i*15,5-Math.abs(i)*7,3.6,.76,job===2?arrow:spike);
       P('M-24 17Q-12 26 24 16Q18 29 1 28Q-16 29 -24 17Z',hue,white);break;
     case 'nova':
       if(a.element==='fire')at(0,0,0,.76,flame);
       else at(0,0,.3,.68,shot);
       wheel(6,id,1,()=>P('M-5 -16L0 -30L5 -16Z',hue,white,1.2));
       star(0,0,1.2);break;
     default:{
       const n=Math.min(5,Math.max(1,a.count));
       for(let j=0;j<n;j++){
         const angle=(j-(n-1)*.5)*(n>3?.42:.68);
         at(Math.sin(angle)*14,5,angle,n===1?1.07:.75,shot)
       }
       if(n>3)star(0,7,1.1);
       break
     }
   }
   star(-22,-18,.58);star(20,17,.53);
   P('M-29 -17Q-29 -29 -17 -29M29 17Q29 29 17 29',null,'#ffffd6b5',1.5)
   if(a.school){
     g.restore();
     const trim=id===29?'#ffe28e':id>=27?'#ffe8b7':'#adebff';
     const marks={
       mend:'M-1 -6H2V-2H6V1H2V6H-1V1H-6V-2H-1Z',
       pierce:'M-7 4L1 -3L-1 -6L7 -6L5 2L3 0L-4 7Z',
       shield:'M0 -6L6 -4Q6 4 0 7Q-6 4 -6 -4Z',
       focus:'M-7 0Q0 -9 7 0Q0 9 -7 0Z',
       echo:'M-7 -5L-1 0L-7 5L-3 5L3 0L-3 -5ZM0 -5L5 0L0 5L3 5L8 0L3 -5Z',
       ignite:'M0 -7Q6 -3 4 0L6 -2Q8 6 0 7Q-8 5 -5 -3L-3 0Q-3 -4 0 -7Z',
       snare:'M-7 -5L-4 -6L0 -2L5 -6L7 -4L3 0L7 4L4 6L0 2L-4 6L-7 4L-3 0Z',
       execute:'M-6 -6L1 -1L6 -6L3 0L6 6L0 2L-6 6L-2 0Z'
     };
     if(id===29)P('M-12 -31L-5 -23L0 -28L5 -23L12 -31Z',sun,'#d67b35');
     else P('M-27 9Q-29 28 -10 28M11 -28Q28 -27 28 -10',null,trim,2.1);
     at(20,20,0,1,()=>{
       P('M0 -13L13 0L0 13L-13 0Z',dark,trim,1.7);
       P(marks[a.rune]||marks.focus,trim);
       if(a.rune==='focus')dot(0,0,2.55,dark)
     })
   }
 }
 function hud(){
   const list=Spell.list(),bar=Spell.bar();
   const hotkeys=['J',...keys(),'H','Shift'];
   c.save();
   Deck.rim(365,588,550,125);
   tabStrip(375,596,65,25);
   txt(flip()+' 切卷',590,609,14,amber,'left',true);
   const shared=Spell.shared();
   txt('同按 J 补普攻',650,608,14,faded);
   rect(650,619,105,3,'#0b1b2f');
   rect(650,619,105*(1-clamp(shared/Spell.gap,0,1)),3,shared?amber:jade);
   btn(780,596,124,25,"'  自由配招",()=>openPanel('folio'),'jade',14);
   let tip=null;
   for(let j=0;j<11;j++){
     const x=395+49*j,y=656,id=j===0?0:j<9?bar[j-1]:-1;
     const a=j<9&&list[id]?list[id]:null,k=hotkeys[j];
     const name=a?a.name:j===9?'金疮药':j===10?'闪身':'空位';
     const locked=a&&!ready(id),noMP=a&&s.mp<a.mp;
     const cd=a?Spell.cool(id):j===9?p.potCd:j===10?p.dashCd:0;
     const hover=hot(x-24,626,48,79,()=>a?Spell.cast(id):j===9?potion():j===10?dash():openPanel('folio'));
     box(x-23,632,46,47,'#0a1929',hover?paper:locked?'#475a6b':j>8?'#cea564':'#526477',5);
     if(a)Render23.tile(['skill',s.job,id,a.name,a.rune,a.color].join('/'),x-24,y-24,48,48,()=>paint(c,x,y,44,a,id));
     else if(j===9){
       Gear.icon(c,x,y,35,'pot');txt(s.pots,x+19,y+14,14,cream,'right',true,sans,3)
     }else if(j===10){
       for(let n=-1;n<=1;n++){const xx=x+n*9;line(xx-5,y-7,xx+4,y+2,jade,3.3);line(xx+4,y+2,xx-5,y+11,jade,3.3)}
     }
     if(locked||noMP||cd>.001){
       if(!locked&&cd>.001){
         const span=a?a.cd:j===10?1.15:4;
         const h=45*clamp(cd/span,0,1);
         c.save();c.beginPath();c.roundRect(x-22,633,44,45,5);c.clip();
         rect(x-22,633,44,45,'#07182b63');rect(x-22,678-h,44,h,'#030918bf');
         line(x-22,678-h,x+22,678-h,'#ffde9199',1.5);
         c.restore();
         if(j!==0)center(cd>=10?Math.ceil(cd-1e-6):Math.max(.1,Math.ceil(cd*10-1e-6)/10).toFixed(1),x,659,16,amber,true,3)
       }else{
         box(x-22,633,44,45,'#051322ba',null,5);
         center(locked?(s.level<a.unlock?a.unlock+'级':'未解锁'):'缺内力',x,659,13,locked?paper:sky,true,3)
       }
     }
     if(a?.type==='buff'&&s.spells?.until?.[id-21]>s.play){
       const left=s.spells.until[id-21]-s.play;
       rect(x-20,674,40,3,'#091423');
       rect(x-20,674,40*Math.min(1,left/a.span),3,jade)
     }
     const kw=j===10?38:20;
     box(x-23,626,kw,18,'#0b1e2f','#bca269',4);
     center(k,x-23+kw/2,635,j===10?12:13,amber,true);
     if(j>0)line(x-24,687,x-24,700,'#506481');
     widthText(name,x,694,43,13,hover?amber:locked?faded:noMP?sky:paper,'center',false);
     if(hover&&!menu){
       let desc=a?a.tech23.desc+'　'+Tech23.describe(a):j===9?'回复气血 45% 和内力 25%':'向前冲刺，短时免伤';
       if(a?.school)desc+=' · '+Spell.tip(a);
       let info=locked?need(id,a):a?(noMP?'内力不足　':'')+'内力 '+a.mp+(a.span?(a.type==='buff'?'　持续 ':'　动作 ')+short(a.span)+' 秒':''):'';
       if(a&&id>0&&!locked)info+=a.cd?'　冷却 '+short(a.cd)+' 秒':'　无冷却';
       tip={x,name,desc,info}
     }
   }
   if(tip){
     // Prefer the side away from the player. Popup is never over either foot.
     const px=p.x-sc.cam,xx=px<640?801:69;
     box(xx,487,410,91,'#0a1b2af2','#c4a36a',8);
     widthText(tip.name,xx+16,509,140,17,amber,'left',true);
     widthText(tip.info,xx+394,509,238,14,sky,'right');
     wrap(tip.desc,xx+16,535,378,15,paper,2)
   }
   c.restore()
 }
 function icon(ctx,x,y,size,id){
   const a=Spell.list()[id];if(a)paint(ctx,x,y,size,a,id)
 }
 return {panel,hud,icon,school,paint}
})();
