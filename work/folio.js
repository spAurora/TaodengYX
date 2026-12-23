'use strict';
// The spell book and shortcut strip share the same icons and live Spell data.
window.Folio=(()=>{
 const paper='#fff0cd',amber='#ffdb8a',jade='#86f3cc',sky='#91dfff',faded='#a6bfca';
 const pages=['壹','贰','叁'];
 const elements={ice:'冰',thunder:'雷',fire:'火',wind:'风',light:'光',shadow:'影',earth:'土',water:'水'};
 const effects={slow:'减速',shatter:'破甲',stun:'眩晕',burn:'灼烧',bind:'定身',drain:'汲血',freeze:'冰冻',heal:'回血',pierce:'贯穿',guard:'减伤',focus:'暴击',edge:'超级暴击',spring:'回蓝',haste:'提速',fury:'攻击',blood:'吸血',veil:'闪避'};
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
 function open24(id){
   init(Spell.list());
   select(Number.isInteger(id)&&id>=1&&id<=29?id:1);
   if(menu!=='folio')openPanel('folio')
 }
 function lock(x,y,scale=1){
   c.save();c.translate(x,y);c.scale(scale,scale);
   c.beginPath();c.arc(0,-6,7,Math.PI,Math.PI*2);c.strokeStyle='#8295a6';c.lineWidth=3;c.stroke();
   box(-11,-6,22,17,'#43586b','#92a6b7',4);
   ellipse(0,0,2.6,2.6,'#122237');line(0,0,0,5,'#122237',3);c.restore()
 }
 function stamp(x,y,w,label,active){
   box(x,y,w,25,active?'#0f453f':'#162738',active?'#488c81':'#405365',5);
   widthText(label,x+w*.5,y+12.5,w-8,14,active?jade:faded,'center',true)
 }
 function gate(id,a){
   if(id<25)return a.unlock+' 级解锁';
   if(id===29)return '38 级、完成二转并研读秘卷';
   return stages[id-25]+' 级，完成'+(id<27?'一转':'二转')
 }
 function lockedDetail(a,bar){
   const key=bar.indexOf(pick);
   const title=a?.name||stageLabel(pick);
   widthText(title,1037,148,277,25,paper,'center',true);
   lock(1037,215,2.1);
   center(gate(pick,a),1037,276,18,amber,true);
   center('当前 '+s.level+' 级',1037,308,16,faded);
   rule(897,339,280,'#41586b');
   center(key<0?'未解锁，暂不能配键':'本卷 '+keys()[key]+' 键为预留位，解锁后可用',1037,375,16,faded);
   center(key<0?'可以先看招式动画':'可先换成其他已解锁招式',1037,401,15,faded);
   if(pick<25)btn(884,433,306,39,'动画预览',()=>Preview21.open(pick),'normal',17);
   else{
    btn(884,433,144,39,'动画预览',()=>Preview21.open(pick),'normal',16);
    const scroll=pick===29&&s.level>=38&&s.lineage?.path;
    btn(1038,433,152,39,scroll?'查看秘卷':'查看转职条件',scroll?openScroll:()=>openPanel('lineage'),'normal',16)
   }
 }
 function detail(list,bar){
   const a=list[pick],key=bar.indexOf(pick);
   box(861,97,353,392,grad(861,97,489,'#1c364b','#0b1b2b'),'#6e8180',10);
   if(!a||!ready(pick)){lockedDetail(a,bar);return}
   const buff=a.type==='buff',art=Preview21.describe(a),move=a.special24;
   paint(c,920,155,74,a,pick);
   widthText(a.name,977,138,152,23,paper,'left',true);
   stamp(1132,125,62,key<0?'未配':keys()[key]+' 键',key>=0);
   widthText((a.school||Tree24.branch(pick))+'  ·  '+ (move?.title||art.title)+'  ·  '+a.unlock+' 级',977,174,211,15,faded);
   rule(885,205,305,'#566f7d');
   wrap(move?.desc||a.tech23.desc,883,226,308,17,paper,2);
   widthText(art.why,883,271,308,16,jade,'left',true);
   if(buff)widthText(a.desc,883,296,308,15,sky);
   else if(pick>=25)widthText('师门附效　'+Spell.tip(a),883,296,308,15,sky);
   else widthText((elements[a.element]||'灵')+'系　'+(effects[a.effect]||'直接伤害')+'　·　范围 '+a.range,883,296,308,15,faded);
   const stats=[['耗内',a.mp+' 点'],['冷却',short(a.cd)+' 秒'],[buff?'持续':'威力',Mastery20.power(a)]];
   box(883,314,308,58,'#0a1b2d','#3b5360',6);
   stats.forEach(([label,n],i)=>{
    if(i)line(883+i*102,327,883+i*102,360,'#334953');
    center(label,934+i*102,330,14,faded);
    center(n,934+i*102,354,17,i===2?amber:paper,true)
   });
   const prev=Tree24.parent(pick),bonus=buff?'时长 +8%':'伤害 +8%';
   if(prev>=1){
    const linked=Mastery20.linked24(pick);
    widthText((linked?'已联动　':'修至一重　')+list[prev].name+' → 本招'+bonus,1037,400,310,15,linked?jade:amber,'center',true)
   }else{
    const next=list.find(b=>Tree24.parent(b.id)===pick);
    widthText(next?'本招修至一重，'+next.name+(next.type==='buff'?'时长':'伤害')+' +8%':'本招为分支起点',1037,400,310,15,amber,'center',true)
   }
   btn(884,433,144,39,'动画预览',()=>Preview21.open(pick),'normal',17);
   btn(1038,433,152,39,'去修炼',()=>Mastery20.open24(pick),'jade',17)
 }
 function schoolPanel(list,bar){
   const sect=list[25]?.school,path=list[27]?.school;
   box(63,130,780,359,'#102236','#405767',8);
   txt('一转  ·  '+(sect||'尚未拜师'),93,166,19,sect?amber:faded,'left',true);
   txt('二转  ·  '+(path||'尚未分派'),395,166,19,path?amber:faded,'left',true);
   rule(93,190,259,'#856e52');rule(395,190,423,'#856e52');
   for(let i=0;i<5;i++){
    const id=25+i,a=list[id],x=154+i*150,y=264,ok=!!a&&ready(id),on=pick===id;
    const over=hot(x-66,y-56,132,169,()=>select(id));
    const col=on?amber:over?paper:ok?'#69969b':'#435467';
    if(i>0){
     const lit=ok&&Mastery20.linked24(id),link=lit?jade:'#576776';
     line(x-99,y,x-53,y,link,2);line(x-60,y-5,x-53,y,link,2);line(x-60,y+5,x-53,y,link,2);
     if(lit)center('+8%',x-77,y-18,14,jade,true)
    }
    box(x-48,y-48,96,96,on?'#523b2a':'#132a3b',col,12);
    if(ok)paint(c,x,y,78,a,id);else lock(x,y,1.67);
    const k=bar.indexOf(id);
    widthText(ok?a.name:stages[i]+' 级',x,y+75,135,18,ok?(on?amber:paper):faded,'center',true);
    widthText(ok?(k<0?'待配置':keys()[k]+' 键'):id===29?'二转 · 秘卷':id>=27?'完成二转':'完成一转',x,y+102,132,15,ok&&k>=0?jade:faded,'center')
   }
   line(87,390,820,390,'#3b5569');
   const chosen=list[pick],known=chosen&&ready(pick);
   widthText(known?'推荐连招':'晋阶路径',89,421,112,16,amber,'left',true);
   widthText(known?chosen.chain:'12 级一转　→　28 级二转　→　38 级研读秘卷',89,456,553,16,paper);
   btn(672,403,150,32,'转职考校',()=>openPanel('lineage'),'normal',15);
   btn(672,445,150,32,'师门秘卷',openScroll,'normal',15)
 }
 function assignments(list,bar){
   const a=list[pick],can=!!a&&ready(pick),current=bar.indexOf(pick);
   txt('②  点键位配招',66,525,20,amber,'left',true);
   tabStrip(230,508,93,34);
   let advice=can?(a.name+'　→　点下方键位'+(current<0?'放入':'交换位置')):'该招尚未解锁，请先选其他招式';
   for(let i=0;i<8;i++){
    const id=bar[i],item=list[id],active=!!item&&ready(id),chosen=active&&pick===id;
    const x=63+i*145,y=555,w=136,h=73;
    const hover=hot(x,y,w,h,()=>bind(i));
    const edge=hover&&can?paper:chosen?amber:active?'#658894':'#384959';
    if(hover&&can){
     if(i===current)advice=a.name+' 已在 '+keys()[i]+' 键';
     else if(current>=0)advice=keys()[current]+' 与 '+keys()[i]+' 键交换位置';
     else advice=a.name+' → '+keys()[i]+' 键'+(active?'，替换'+item.name:'，替换预留位')
    }
    box(x,y,w,h,chosen?'#533d2a':active?'#1a3548':'#101f30',edge,6);
    if(active)paint(c,x+33,y+37,46,item,id);else lock(x+33,y+37,1.2);
    box(x+69,y+10,43,24,'#0b1825',active?'#ad9060':'#425366',4);
    center(keys()[i],x+90,y+22,16,active?amber:faded,true);
    widthText(active?item.name:(item?.unlock??stages[id-25])+'级预留',x+90,y+51,79,15,active?paper:faded,'center',active)
   }
   widthText(notice&&t<until?notice:advice,725,525,372,16,can?jade:faded,'center');
   btn(929,507,130,36,'重置本卷',()=>confirmAction('恢复本卷的初始配置？其余两卷会保留。',()=>{
     Spell.resetBar();menu='folio';note('本卷已恢复初始配置')
   }),'normal',16);
   btn(1069,507,145,36,'完成配招',closeMenu,'gold',17)
 }
 function panel(){
   const list=Spell.list(),bar=Spell.bar();
   init(list);c.save();
   plate(31,15,1216,639);
   brush('自由配招',61,55,33,amber,'left');
   btn(236,36,136,39,'本门招式',()=>select(basePick),schoolMode?'normal':'gold',18);
   btn(382,36,136,39,'师门绝招',()=>select(schoolPick),schoolMode?'gold':'normal',18);
   widthText('J 普攻　·　'+keys().join(' ')+' 配招　·　E 切卷　·　心法点按',1150,55,606,16,faded,'right');
   btn(1172,36,42,39,'×',closeMenu,'normal',25);
   rule(63,87,1151);
   txt('①  选招式',66,110,20,amber,'left',true);
   const n=list.filter(a=>a.id>0&&(a.id>=25)===schoolMode&&ready(a.id)).length;
   widthText('可用 '+n+' / '+(schoolMode?5:24),187,110,114,16,paper);
   widthText(!schoolMode&&s.level===1?'1 级可用三招攻击、一招心法　·　灰锁到级开启':'沿线修至一重，下一招伤害或心法时长 +8%',840,110,520,15,faded,'right');
   if(schoolMode)schoolPanel(list,bar);
   else Tree24.draw(63,126,780,363,pick,select);
   assignments(list,bar);detail(list,bar);
   c.restore()
 }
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
 return {panel,hud,icon,school,paint,open24}
})();
