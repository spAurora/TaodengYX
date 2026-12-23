'use strict';
// Both maps share this read-only projection of live scene state. Coordinates are world foot positions.
const Atlas23=(()=>{
 const colors={灯:'#ffad47',箱:'#ffe475',谜:'#7fcaff',物:'#ffa58a',碑:'#9bbcff',人:'#ffe6b9',门:'#6ef3d4',境:'#dfadff',索:'#8db8ff',矿:'#91efff',敌:'#ff8374',铃:'#f8c272'};
 const mid=v=>v.x+v.w/2,ink='#081827',pageSize=8;
 let level=1,cx=0,cy=0,page=0,selected=-1;
 function points(){
  const out=[],z=sc.zone,r=sc.room;
  const add=(k,x,y,name,state,done=false,locked=false,to=null)=>out.push({k,x,y,name,state,done,locked,to});
  sc.lamps.forEach((v,i)=>add(sc.road?'物':'灯',v.x,v.y,(sc.road?sc.relic||'遗物':'路灯')+' '+(i+1),sc.road?v.open?'已拾取':'拾取':v.open?'已点亮':'待点亮',v.open));
  for(const a of sc.climb?.points||[])if(a.bit){
   const lit=!!(s.climb?.marks[z*2+r-12]&a.bit);
   add('灯',a.x,a.y,'山灯 '+(1+Math.log2(a.bit)),lit?'已点亮':'待点亮',lit)
  }
  if(sc.ward)add('灯',sc.ward.x,sc.ward.y,'围灯妖',sc.done?'已驱散':Math.min(8,sc.down)+'/8',sc.done);
  if(sc.chest)add('箱',sc.chest.x,sc.chest.y,'宝箱',sc.chest.open?'已开启':'未开启',sc.chest.open);
  if(sc.present)add('箱',sc.present.x,sc.present.y,'心愿礼物','拾取');
  if(sc.shrine)add('谜',sc.shrine.x,sc.shrine.y,'灯谜供桌',Shrine.lit(z)?'已解':'猜谜',Shrine.lit(z));
  if(sc.post)add('碑',sc.post,G,'驿碑',sc.rec.post?'已激活':'靠近激活',sc.rec.post);
  if(sc.branch){
   const heard=!!(s.traces?.prints&(1<<(2*z+sc.branch-1)));
   add('物',Traces.point(),G,'异闻回声',heard?'已聆听':'聆听',heard)
  }
  if(Feast.active(s,z)){
   const a=s.feast.runs[z];
   if(r===4)add('人',z?1800:2830,G,'送影夜摊','灯市');
   if(sc.branch===1&&a?.route&&a.steps<(a.route===1?1:3)){
    const x=Math.round(sc.width*[.113,.239,.421][a.steps]);
    if(a.route===1)add('物',x,G,'借影单','拾取');
    else for(const d of [-122,122])add('灯',x+d,G,'送影夜灯','辨认')
   }
  }
  if(r===4&&s.side?.[z]===2)add('物',After.x(z),G,'故人旧物',After.done(s,z)?'已回访':'回访',After.done(s,z));
  if(!z&&r===4&&s.bowl?.step&&!s.bowl.pause){
   if(s.bowl.step===6)[2090,2200,2310].forEach((x,i)=>{let shut=!!(s.bowl.miss&(1<<i));add('境',x,G,'倒影门 '+(i+1),shut?'封门':'试门',false,shut)});
   else [1000,1650,2200].forEach((x,i)=>add('人',x,G,['张家伞铺','小满茶坊','三更渡口'][i],s.bowl.step<4?'送碗':'收碗'))
  }
  for(const a of sc.citizens){const [who,what]=a.label.split(' · ');add('人',a.x,G,who,what||'交谈')}
  for(const a of sc.ports){const ok=World.ready(a);add('门',a.x,G,a.tag+' · '+a.label,ok?'可通行':'未开放',false,!ok)}
  for(const a of sc.climb?.points||[])if(!a.bit)add('境',a.x,a.y,a.tag+' · '+a.label,s.clear<a.need?'未开放':'可通行',false,s.clear<a.need);
  for(const v of sc.veins||[]){
   const w=Math.ceil((s.mine?.until[v.id]||0)-s.play);
   add('矿',v.x,v.y,['赤铜','水晶','星髓'][v.kind],w>0?w+' 秒':'采集',false,w>0)
  }
  if(sc.bamboo){
   const b=sc.bamboo;
   [811,2315,3840,5510,7030,7945].forEach((x,i)=>add('铃',x,300,'风铃 '+(i+1),b.lock>0?'回响中':Math.sin(sc.elapsed*1.01-i*1.85-.48)>0?'可鸣铃':'等逆风'));
   if(b.mode!==2){
    add('门',181,G,'竹栈试炼','入口');add('门',sc.gate,G,'山门',b.mode===1?'交药':'回村');
    for(const x of [550,3530,6920])add('人',x+Math.sin(sc.elapsed*.69+x*.72)*36,G,'行商','金疮药');
    for(const [x,end] of [[1140,3160],[4230,6580]])add('索',x,438,'后山飞索','乘索',false,false,{x:end,y:G})
   }else add('门',sc.gate,G,'山门','防守')
  }
  for(const v of sc.mobs)if(v.hp>0&&(v.elite||v.boss))add('敌',v.x,v.y,v.name,v.boss?'首领':'精英');
  for(const {a,to} of sc.fells?.gates||[])add('索',mid(a),a.y,'西中东'[a.site]+'峰 · '+['飞檐','回廊','天台'][a.row],'去'+'西中东'[to.site]+'峰',false,false,{x:mid(to),y:to.y});
  return out
 }
 function hue(a){return a.locked?'#96a0af':a.done?'#83dcc2':colors[a.k]}
 function symbol(a,x,y,tiny=false){
  const q=hue(a);
  if(tiny){
   if(a.k==='灯'||a.k==='箱'){
    rect(x-5,y-5,10,10,ink);rect(x-4,y-4,8,8,q);
    if(a.k==='灯'){rect(x-2,y-6,4,2,q);rect(x-.7,y+4,1.4,3,q);rect(x-1,y-3,2,6,a.done?ink:'#fff6c8')}
    else{rect(x-4,y-1,8,1,ink);rect(x-1,y,2,2,ink)}
    if(a.done){line(x-3,y,x,y+2,ink,1.5);line(x,y+2,x+3,y-3,ink,1.5)}
   }else{jewel(x,y,5,ink);jewel(x,y,3.8,q)}
   return
  }
  box(x-11,y-11,23,23,ink,q,6);center(a.k,x+.5,y+.5,15,q,true);
  if(a.done||a.locked){
   ellipse(x+9,y-9,6,6,ink);
   if(a.done){line(x+6,y-9,x+8,y-7,mint,2);line(x+8,y-7,x+12,y-12,mint,2)}
   else line(x+6,y-9,x+12,y-9,'#fd887b',2)
  }
 }
 function mini(X,Y){
  const marks=points();
  for(let i=marks.length-1;i>=0;i--){
   const a=marks[i],x=X(a.x),y=Y(a.y)-7;
   if(x>965&&x<1248&&y>75&&y<130)symbol(a,x,y,true)
  }
  return marks
 }
 // The lower strip spans the complete width, even if the upper terrain window is on a summit.
 function track(marks){
  const X=x=>978+x/sc.width*257;
  line(978,145,1235,145,'#738f99',3);rect(X(sc.cam),140,X(W)-X(0),10,'#b7fff54a');
  for(let i=marks.length-1;i>=0;i--){
   const a=marks[i];if(a.k==='索'||a.k==='矿')continue;
   symbol(a,X(a.x),145,true)
  }
  ellipse(X(p.x),145,5.5,5.5,ink);ellipse(X(p.x),145,4,4,'white');
  // Separate the player from a lamp or chest when standing in front of it.
  for(const a of marks)if(['灯','箱','物'].includes(a.k)&&Math.abs(X(a.x)-X(p.x))<9)symbol(a,X(a.x),137,true)
 }
 function hint(marks,X,Y){
  const near=marks.find(a=>mouse.y>130?Math.abs(mouse.x-(978+a.x/sc.width*257))<6:
   Math.abs(mouse.x-X(a.x))<7&&Math.abs(mouse.y-(Y(a.y)-7))<8);
  return near?near.name+' · '+near.state+' · 点击展开':'点击展开行路图 · 白点是自己'
 }
 function show(){level=1;cx=p.x;cy=p.y;selected=-1;page=0;openPanel('atlas23')}
 function focus(v){cx=v.x;cy=v.y}
 function panel(){
  const z=sc.zone,r=sc.room,all=points(),pages=Math.max(1,Math.ceil(all.length/pageSize));
  const name=r===11?Mine.title():r===10?Bamboo.title():Climb.hidden(r)?Climb.title():World.name(z,r,sc.branch);
  const A=60,B=142,U=824,V=356;
  const platforms=sc.ground22||sc.platforms;
  const peak=Math.max(430,G-p.y,...platforms.map(a=>G-a.y));
  const width=sc.width/level,height=peak/Math.sqrt(level);
  const left=clamp(cx-width/2,0,sc.width-width),top=clamp(cy-height/2,G-peak,G-height);
  const X=x=>A+(x-left)/width*U,Y=y=>B+(y-top)/height*V;
  const pos=(x,y)=>({x:left+(x-A)*width/U,y:top+(y-B)*height/V});
  const visible=a=>X(a.x)>=A-1&&X(a.x)<=A+U+1&&Y(a.y)>=B-1&&Y(a.y)<=B+V+1;
  const zoom=(factor,v)=>{if(v)focus(v);level=clamp(level*factor,1,8)};
  const goto=i=>{selected=i;focus(all[i]);level=Math.max(level,2);page=Math.floor(i/pageSize)};
  plate(21,20,1238,680);
  brush('行路图',58,65,32,gold,'left',2);line(178,48,178,81,'#a59067');
  txt(name,198,64,23,cream,'left',true,sans,0,244);
  btn(466,45,43,37,'－',level===1?null:()=>zoom(.5),level===1?'off':'normal',22);
  center(level+'×',544,64,18,gold,true);
  btn(578,45,43,37,'＋',level===8?null:()=>zoom(2),level===8?'off':'normal',22);
  btn(633,45,102,37,'定位自己',()=>{selected=-1;focus(p);level=Math.max(2,level)},'jade',16);
  btn(747,45,83,37,'全景',()=>{level=1;focus(p);selected=-1},level===1?'gold':'normal',16);
  btn(942,45,144,37,'M  十二境舆图',()=>openPanel('map'),'jade',16);
  btn(1098,45,125,37,'Esc  返回',back,'normal',16);
  box(43,101,859,426,grad(0,101,527,'#152f44','#061826'),'#66818b',7);
  c.save();c.beginPath();c.rect(45,103,855,422);c.clip();
  const gridH=Math.max(50,Math.ceil(height/450)*50);
  for(let i=0;i<=peak;i+=gridH){
   const yy=Y(G-i);line(45,yy,900,yy,'#a9deee15');
   if(i&&i%(gridH*2)===0)txt(Math.round(i/10)+'丈',53,yy-10,12,'#7397a9')
  }
  for(let i=0;i<=8;i++)line(A+U*i/8,102,A+U*i/8,526,'#92d6ee12');
  // The player's viewing window and continuous ground line.
  rect(X(sc.cam),Y(-sc.lift),W*U/width,H*V/height,'#60f4ce16');
  line(A,Y(G),A+U,Y(G),'#bd9962',3);
  function route(nodes,col){
   for(let i=1;i<nodes.length;i++){
    const a=nodes[i-1],b=nodes[i];line(X(mid(a)),Y(a.y),X(mid(b)),Y(b.y),col,1.5)
   }
  }
  c.setLineDash([3,4]);
  for(const v of sc.climb?.routes||[])route(v,'#73e2bc9c');
  for(const v of sc.fells?.stairs||[])route(v,'#f2d697bc');
  c.setLineDash([]);
  for(const a of platforms){
   const x=X(a.x),u=X(a.x+a.w),y=Y(a.y);
   if(x>900||u<44||y<103||y>524)continue;
   const shade=a.ledge22==='branch'?'#97d26d':a.ledge22?'#dea46c':a.terrace?['#91d4bf','#7eb8ec','#f6d389'][a.row]||'#cbb790':a.highway?'#7de1c3':'#849eb0';
   line(x,y+2,u,y+2,ink,3);line(x,y,u,y,shade,level===1?2.2:3)
  }
  for(const m of sc.mobs)if(m.hp>0&&!m.elite&&!m.boss&&visible(m))ellipse(X(m.x),Y(m.y)-4,2,2,'#e17d69');
  // Place dense groups in separate slots, retaining a pointer to the exact world position.
  const marks=[];
  for(const [i,a] of all.entries())if(visible(a)){
   const x=X(a.x),y=Y(a.y);
   let u=x,v=y-14;
   for(const [dx,dy] of [[0,0],[0,-27],[27,0],[-27,0],[27,-27],[-27,-27],[0,-54]]){
    const tx=x+dx,ty=y-14+dy;
    if(tx<56||tx>888||ty<117||ty>510||marks.some(m=>Math.abs(m.u-tx)<26&&Math.abs(m.v-ty)<26))continue;
    u=tx;v=ty;break
   }
   marks.push({i,a,u,v});line(x,y,u,v,hue(a),1.25)
  }
  const here=all[selected],over=marks.find(m=>inside(m.u-12,m.v-12,24,24))?.i;
  const info=all[over]||here||all.find(v=>!v.done&&['灯','物','箱'].includes(v.k))||all[0];
  if(info?.to){
   c.setLineDash([4,5]);line(X(info.x),Y(info.y)-13,X(info.to.x),Y(info.to.y)-13,gold,2);c.setLineDash([]);
   jewel(X(info.to.x),Y(info.to.y)-13,17,gold)
  }
  if(visible(p)){
   const x=X(p.x),y=Y(p.y);
   line(x,B,x,y,'#83f8dc42',1);line(A,y,x,y,'#83f8dc42');
   ellipse(x,y,8,8,ink);
   const tag=clamp(x,A+12,A+U-12);
   box(tag-16,y+6,32,20,'#0c4d47','#86f8cc',5);center('我',tag,y+16,13,'#c5ffdf',true)
  }
  hot(A,B,U,V,()=>zoom(2,pos(mouse.x,mouse.y)));
  for(const {i,a,u:x,v} of marks.reverse()){
   const y=v+14;
   if(info===a){box(x-15,y-28,31,30,'#ffce6635',gold,8)}
   symbol(a,x,y-14);
   hot(x-12,y-26,24,26,()=>goto(i))
  }
  if(visible(p)){
   ellipse(X(p.x),Y(p.y),6,6,'white');ellipse(X(p.x),Y(p.y),3,3,'#09b18e')
  }
  c.restore();
  box(922,101,309,559,'#0f2435','#61788a',7);
  txt('地点索引',942,129,19,gold,'left',true);
  txt('共 '+all.length+' 处',1211,129,14,muted,'right');
  rule(941,151,269,'#456273');
  page=Math.min(pages-1,page);
  all.slice(page*pageSize,(page+1)*pageSize).forEach((a,j)=>{
   const i=page*pageSize+j,y=162+53*j;
   const hover=hot(931,y,291,49,()=>goto(i));
   if(hover||a===info)box(932,y,289,48,hover?'#254760':'#263f4b',a===info?'#cba869':'#6aa2a0',5);
   else line(943,y+50,1209,y+50,'#203c4e');
   symbol(a,957,y+24);txt(a.name,982,y+24,16,cream,'left',true,sans,0,147);
   txt(a.state,1209,y+24,14,hue(a),'right',false,sans,0,73)
  });
  btn(942,601,75,39,'上一页',page?()=>page--:null,page?'normal':'off',15);
  center((page+1)+' / '+pages,1076,620,16,cream);
  btn(1135,601,75,39,'下一页',page+1<pages?()=>page++:null,page+1<pages?'normal':'off',15);
  const bar=x=>56+(x/sc.width)*833;
  line(56,550,889,550,'#557883',4);box(bar(left),541,833/level,19,'#34787d','#89d8cc',3);
  for(const a of all)if(['灯','物','箱','谜','门','人'].includes(a.k))symbol(a,bar(a.x),550,true);
  ellipse(bar(p.x),550,5,5,'#fff');
  hot(51,537,843,27,()=>{cx=clamp((mouse.x-56)/833,0,1)*sc.width;level=Math.max(level,2)});
  if(info){
   symbol(info,63,590);txt(info.name+'  ·  '+info.state,86,590,17,gold,'left',true,sans,0,309);
   const dx=info.x-p.x,dy=p.y-info.y;
   const delta=(v,d)=>Math.abs(v)<5?'':d[+(v>0)]+Math.round(Math.abs(v)/10)+'丈';
   txt([delta(dx,'左右'),delta(dy,'下上')].filter(Boolean).join('  ')||'就在脚下',408,590,16,mint);
  }
  txt('点击地点定位  ·  点击地形放大  ·  点击横条移图',889,590,14,muted,'right');
  rule(56,614,834,'#486270');
  const guide=[['灯','灯火'],['箱','宝箱'],['门','通道'],['境','秘境'],['索','飞索'],['人','人物']];
  guide.forEach(([k,n],i)=>{symbol({k},66+86*i,643);txt(n,84+86*i,643,14,cream)});
  txt('✓ 已完成　－ 未开放　·  虚线为登高路线',889,643,14,muted,'right');
  center('白点是自己　·　地图仅供查路，抵达后按 F 互动',640,678,14,muted)
 }
 return {show,panel,points,mini,track,hint}
})();
