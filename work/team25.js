// 桃灯夜行 · 双人秘境。两端共享同一个镜头，不读写单人角色或关卡。
window.Team25=(()=>{
 'use strict';
 const inks=['#75ffdf','#ffcb73'],night='#081626ee',warn='#ff8260';
 const pi=Math.PI,tau=2*pi,{cos,sin,min,max,abs}=Math;
 const keys=['J','K','L','U','I','O','7','8','9'],zones=[1,5,11];
 const books=[];
 function book(j,k){
  if(!books[j])books[j]=Codex17.list({job:j,tier:0}).map(a=>Tech23.decorate({...a,job:j},j));
  return books[j][Raid25.icons[j][k]]||books[j][0]
 }
 function art(q,f){
  const a=book(q.players[f.owner].job,f.kind);
  return {...a,x:f.x,y:f.y,dir:f.dir,t:f.t,dur:a.span||.45,
   range:clamp(abs(f.X-f.x)||a.range,80,620),targets:[{x:f.X,y:f.Y}]}
 }
 let lastFx=-1,lastHit=-1,clock=-1,pulse=false;
 function reset(){lastHit=lastFx=-1;clock=-1;pulse=false}
 function sounds(q){
  // Both repeated draws and sparsely sampled network frames must play each cue only once.
  if(q.t<clock-.5)reset();
  clock=q.t;
  let fmax=lastFx,hmax=lastHit;
  const play=enabled&&!q.done, danger=q.zones.find(a=>!a.live&&a.kind<3);
  if(play&&danger&&!pulse)SFX.play('warn',danger.kind);
  pulse=!!danger;
  for(const f of q.fx){
   fmax=max(fmax,f.id);
   if(!play||f.id<=lastFx)continue;
   if(f.owner===0||f.owner===1)Resonance.cast(art(q,f));
   else if(f.owner===2)SFX.play('pot')
  }
  for(const h of q.sparks){
   hmax=max(hmax,h.id);
   if(!play||h.id<=lastHit)continue;
   if(![0,1].includes(h.side))SFX.play('hurt');
   else {
    const a=q.players[h.side],f=q.fx.findLast(v=>v.owner===h.side);
    const m=book(a.job,f?.kind??a.skill);
    Resonance.hit25(a.job,m.id,m.effect,false,false,f?.dir??a.castDir)
   }
  }
  lastFx=fmax;lastHit=hmax
 }
 function ring(x,y,w,h,ink,width=2,from=0,to=tau){
  c.beginPath();c.ellipse(x,y,w,h,0,from,to);c.strokeStyle=ink;c.lineWidth=width;c.stroke()
 }
 function halo(x,y,r,ink){
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,ink+'b0');g.addColorStop(1,ink+'00');rect(x-r,y-r,2*r,2*r,g)
 }
 function field(q){
  const z=zones[q.zone],scene={zone:z,room:3,width:1280,cam:0,lift:0,
   platforms:q.platforms.map(({x,y,w},i)=>({x,y,w,theme:[1,2,3][q.zone],step:i,route:3,highway:true}))};
  panorama(z,0,0,1280,670,.5,true);
  rect(0,0,1280,670,grad(0,0,580,'#080f2366','#0a151c18'));
  drawTerrain(c,scene,q.t,640);drawWeather(c,scene,q.t);Perch.draw(c,scene,q.t)
 }
 function mark(a,now){
  const {x,y,w,h,kind:k,live}=a,t=clamp(a.t,0,1),l=x-w/2,r=x+w/2,b=y-h;
  const safe=k>=3,ink=safe?(k===4?'#70ffad':'#68feff'):live?'#ff6226':'#ff4328';
  c.save();
  rect(l,b,w,h,grad(x,b,y,ink+(safe?'20':live?'36':'06'),ink+(safe?'77':live?'df':'7e')));
  line(l,b,r,b,ink+'bb',2);
  for(const side of [l,r])line(side,b,side,y,ink,2);
  rect(l,y-6,w,6,ink+'cf');rect(l,y-5,w*(live?1-t:t),3,'#fff1ae');
  if(!live){
   c.beginPath();c.rect(l,b,w,h);c.clip();
   for(let i=0;i<min(55,w/24+3);i++){
    const xx=l+i*24-44+(now*45)%24;
    line(xx,y-6,xx+15,y-21,'#ffbd739c',7)
   }
  }else if(safe){
   for(let i=0;i<7;i++){
    const a=(now*.67+i*.381)%1,X=l+w*(.5+.405*sin(i*4.8)),Y=y-h*a;
    c.globalAlpha=sin(a*pi);line(X-5,Y,X+5,Y,'#efffff',3);line(X,Y-5,X,Y+5,'#efffff',3)
   }
  }else if(k===2){
   let X=x,Y=b;
   for(let i=1;i<=9;i++){
    const u=x+min(30,w*.31)*sin(i*5+t*12),v=b+h*i/9;
    line(X,Y,u,v,'#ffc47e',10);line(X,Y,u,v,'#fffdee',4);X=u;Y=v
   }
  }else{
   for(let i=0;i<min(38,w/32+1);i++){
    const u=l+16+i*32;
    rect(u-6,b,12,h,grad(u,b,y,'#ffc46800','#fff7ac'))
   }
  }
  c.restore();
  if(safe||!live){
   const label=['离开','大跳避浪','避雷','安全区','回血'][k],Y=clamp(b-12,167,551);
   box(x-40,Y-12,80,24,night,safe?ink:warn,5);
   center(label,x,Y,15,safe?ink:'#ffcb94',true)
  }
 }
 function monster(m,now){
  if(m.hp<=0)return;
  const {x,y,boss}=m,h=boss?171:m.elite?103:78;
  shadow(x,y,boss?76:36);
  drawMob(c,x,y,m,now,m.elite&&!boss?1.25:1);
  if(!boss)bar(x-31,y-h-8,62,8,m.hp/m.max,'#ffad68','#d43330');
  if(m.mark>0){
   const X=x+(boss?66:34),Y=y-h+24;
   ellipse(X,Y,13,13,night);ring(X,Y,13,13,'#ffe073',2);
   center('印',X,Y,16,gold,true)
  }
  if(m.stun>0)center('✦ ✦',x,y-h-21,15,gold,true,4);
  if(m.slow>0)ring(x,y-9,boss?60:33,9,'#8aefff',3)
 }
 function hero(a,i,now,self){
  let {x,y,job,air,dash,down}=a;
  const col=inks[i],dir=a.attack?a.castDir:a.dir;
  const pose={job,dir,run:a.run,air,vy:a.vy,dash,hurt:a.hurt||down,attack:a.attack,
   skill:min(3,book(job,a.skill).id),look:i+1,rank:2,tier:1};
  c.save();
  if(!air)shadow(x,y,38);
  if(down){
   c.translate(x,y-6);c.rotate(-1.42*dir);c.globalAlpha=.63;
   drawHero(c,0,26,pose,now,.95);c.restore();
   ring(x,y-8,65,15,col,2);halo(x,y-22,41,col);
   return
  }
  if(a.ifr>0||a.guard>0){
   ring(x,y-46,47,57,col+'ce');ellipse(x,y-46,47,57,col+'22')
  }
  if(a.buff>0){
   for(let j=0;j<8;j++)jewel(x+37*cos(now*4+j),y-80*((now+j*.43)%1),4,gold)
  }
  if(dash){
   for(let h=2;h;h--){
    c.globalAlpha=.37/h;drawHero(c,x-dir*h*33,y,pose,now-.06*h,1.05)
   }
   c.globalAlpha=1;
   for(let j=0;j<5;j++)line(x-16*dir,y-14-j*12,x-dir*(78+43*sin(j*21)),y-14-j*12,col,2)
  }else if(air&&a.vy<0){
   ring(x,y+5,29,6,col);ring(x,y+18,21,5,col+'99');
   for(let j=-2;j<=2;j++)line(x+j*14,y+8,x+j*13,y+36-j*j*5,col+'88',2)
  }
  if(!air)ring(x,y-2,38,7,col,self?2.5:1.5);
  drawHero(c,x,y,pose,now,1.05);
  c.restore()
 }
 function name(a,i,self,overlap){
  const x=clamp(a.x,56,1224),y=max(37,a.y-(a.down?70:122)-(overlap&&!self?32:0));
  if(a.down){
   banner(a.revive>0?'救援中 '+Math.round(a.revive*100)+'%':self?'等待救援':'靠近按住 F',x,y,warn,15);
   bar(x-54,y+14,108,10,a.revive,'#e8fffa','#1cbca6');
   return
  }
  const col=inks[i];
  box(x-41,y-11,82,22,night,col,5);
  center((i+1)+'P '+(a.help?'救援':self?'我':Arts.jobs[a.job]),x,y,14,col,true);
  if(self)jewel(x,y+12+2*sin(t*5),5,col)
 }


 // Distinguish projectile travel from impact. Only the host reports a successful hit.
 function shot(b,q){
  const foe=![0,1].includes(b.owner),j=foe?-1:q.players[b.owner].job;
  const ink=foe?'#ff5131':book(j,b.kind).color,r=b.r;
  c.save();c.translate(b.x,b.y);c.rotate(Math.atan2(b.vy,b.vx));
  halo(-r,0,r*3.2,ink);
  const len=foe?39:j===2?75:49;
  line(-len,0,0,0,ink+'8f',r*.9);line(-len*.7,0,0,0,'#fff7c8',3);
  if(j===2){
   for(const h of [-1,1]){
    line(7,0,-9,h*7,ink,5);line(-38,0,-52,h*6,ink,4)
   }
  }else{
   ellipse(0,0,r,r,ink);ring(0,0,r+1,r+1,foe?'#651637':'#fcf4dc',2);
   jewel(0,0,r*.8,'#ffffcc')
  }
  c.restore()
 }
 function beam(x,y,X,Y,ink,p,thunder=false){
  let u=x,v=y;
  const n=thunder?10:1;
  for(let i=1;i<=n;i++){
   const a=x+(X-x)*i/n,b=y+(Y-y)*i/n+(i===n?0:14*sin(i*4.39+p*18));
   line(u,v,a,b,ink+'82',12);line(u,v,a,b,ink,5);line(u,v,a,b,'#fffde3',1.6);
   u=a;v=b
  }
 }
 function effect(q,f){
  const {x,y,X,Y,kind:k,owner:i,dir:d}=f,p=clamp(f.t,0,1);
  if(![0,1,2].includes(i))return;
  c.save();c.globalAlpha=clamp((1-p)*3,0,1);
  if(i===2){
   const color=k===4?'#67ffba':'#ffbb54';
   beam(x,y-48,X,Y-52,color,p);
   halo(X,Y-57,41,color);ring(X,Y-50,20+p*65,20+p*65,color,3);
   center(k===4?'归阵':'合击',X,Y-77-p*27,23,color,true,5);
   c.restore();return
  }
  const a=art(q,f),j=a.job,ink=a.color,hero=q.players[i];
  if(k===3){
   beam(x,y-46,X,Y-46,gold,p,j===1);ring(X,Y-44,64-p*48,64-p*48,gold,3);
   jewel(X,Y-44,11,gold)
  }else if(k===4||k===6||j===0&&k===5){
   const hue=j===1?mint:ink;
   for(const a of q.players){
    if(a.down||k===4&&j===1&&a!==hero)continue;
    ring(a.x,a.y-6,25+p*63,13,hue,3);halo(a.x,a.y-32,48,hue);
    for(let v=0;v<6;v++)jewel(a.x+41*sin(v*9),a.y-96*p-16*cos(v),6,hue)
   }
   if(k===6&&j!==1)for(let v=0;v<2;v++){
    const r=55+(v?171:248)*p;
    ring(x,y-19,r,r*.32,hue,3)
   }
  }else if(k===8){
   const cx=j===3?x:X,cy=j===3?y:Y;
   if(j!==3){
    for(let b=0;b<11;b++){
     const u=cx+40*(b-5),v=cy-265+251*((p*2.7+b*.61)%1),r=j===2?48*d:0;
     beam(u-r,v-83,u,v,ink,p,j===1);jewel(u,v,7,gold)
    }
   }else ring(cx,cy-11,380*((2*p)%1),50,ink,5);
   halo(cx,cy-50,90,ink)
  }else if((j===1&&k===7)||(j===3&&k===2)||(j===0&&k===1)||(j===3&&k===5)){
   beam(x,y-48,X,Y-45,ink,p,j===1);
  }else if(j===1&&k===2){
   for(let v=-3;v<=3;v++)beam(X+v*51,Y,X+v*63,Y-120*sin(pi*p),a.color,p)
  }else if(j===0||j===3){
   const r=k===1||k===2?210:127,b=(p-.56)*2.5;
   c.translate(x,y-37);c.scale(d,1);
   for(let n=0;n<2;n++)ring(0,0,r+6*n,73,n?'#fffbd6':ink,n?3:11,b-1.36,b+.67);
   c.scale(d,1);c.translate(-x,37-y)
  }
  if(k!==3&&k!==4&&k!==6&&k!==8)Art23.draw(c,a);
  c.restore()
 }
 function hit(h,duo){
  const p=clamp(h.t,0,1),enemy=h.side===-1,col=enemy?warn:inks[h.side];
  c.save();c.translate(h.x,h.y-44);c.globalAlpha=clamp((1-p)*4,0,1);
  if(duo?.active(h.side)&&[0,1].includes(h.side))duo.impact(h);
  else if(p<.52){
   halo(0,0,45*(1-p),col);
   for(let n=0;n<8;n++){
    const r=n*2.4+h.id,w=p*58;
    line(w*cos(r),w*sin(r),(w+26-48*p)*cos(r),(w+26-48*p)*sin(r),n%2?col:'#fffef2',3)
   }
  }
  const X=(h.id%5-2)*(24+p*18),Y=-88-71*p-(h.id%3)*19;
  center((enemy?'−':'')+h.v,X,Y,h.v>=300?30:22,col,true,5);
  c.restore()
 }
 function dial(x,y,r,frac){
  c.beginPath();c.moveTo(x,y);c.arc(x,y,r,-pi*.5,tau*clamp(frac,0,1)-pi*.5);c.closePath();
  c.fillStyle='#050c22d1';c.fill()
 }
 const glyphs=[
  'M-17 13L11 -17L17 -18L14 -10L-11 15M-16 3L-6 14',
  'M-15 6Q-5 10 15 -10M-12 -5L13 -13M-13 14L16 -1',
  'M-13 7Q-22 -13 -1 -12Q18 -12 14 6Q8 19 -6 12Q-13 7 0 -2L3 4M8 -17L15 -13L12 -6',
  'M0 -18L17 0L0 18L-17 0ZM0 -8L7 0L0 8L-7 0Z',
  'M-2 -6Q-19 -20 -17 -2Q-15 5 0 16Q18 4 17 -5Q14 -19 0 -6ZM0 -1L0 7M-4 3H4',
  'M-17 11L2 -5L-1 -12L17 -16L14 2L8 -1L-11 15M-16 -9H-7M5 11H14',
  'M-15 -11L0 -16L15 -11Q16 10 0 17Q-16 10 -15 -11ZM0 -10V11M-8 -4L0 0L8 -4',
  'M-1 -16L-5 -5L-16 -4L-9 4L-12 15L0 9L12 15L8 4L16 -4L5 -5Z',
  'M-16 -4L-5 -16L-9 -3L-5 6L0 -10L5 6L9 -3L5 -16L16 -4L11 10L0 17L-11 10Z'
 ].map(s=>new Path2D(s));
 function icon(a,k,x,y){
  const id=Raid25.icons[a.job][k],cool=a.cd[k],cost=Raid25.cost[a.job][k],ink=book(a.job,k).color;
  const low=cost>a.mp,active=a.attack&&a.skill===k;
  box(x-28,y-28,56,56,grad(x,y-27,y+27,'#303b55','#080d20'),active?gold:'#658591',7);
  if(id<4)Arts.icon(c,x,y,53,a.job,id);
  else{
   halo(x,y,28,ink);c.save();c.translate(x,y);c.rotate([-.14,.15,-.08,0][a.job]);
   c.lineCap=c.lineJoin='round';
   for(const [w,u] of [[8,'#0e1028'],[5,ink],[2,'#ffffe6']]){
    c.lineWidth=w;c.strokeStyle=u;c.stroke(glyphs[k])
   }
   c.restore()
  }
  if(cool>0){
   dial(x,y,27,cool/Raid25.cool[a.job][k]);
   center(cool<1?cool.toFixed(1):Math.ceil(cool),x,y,19,cream,true,4)
  }else if(low)box(x-27,y-27,54,54,'#162338af',null,6);
  box(x-37,y-28,24,23,night,'#dcb376',5);center(keys[k],x-25,y-17,15,gold,true);
  if(cost)txt(cost,x+32,y+21,14,low?'#ff826d':'#9de7ff','right',true,sans,4);
  txt(Raid25.names[a.job][k],x,y+40,15,cool>0?muted:cream,'center',true,sans,3,86)
 }
 function belt(a){
  rect(0,581,1280,139,grad(0,581,686,'#06122000','#061220fa'));
  box(197,594,886,95,'#081527e8','#bea575',10);
  for(let i=0;i<9;i++)icon(a,i,244+99*i,628);
  for(let i=0;i<2;i++){
   const x=i?1179:101,cd=i?a.dashCd:a.potCd;
   box(x-77,609,154,59,night,'#9b855e',8);
   box(x-68,621,58,35,'#1e3a4a','#877b5f',5);
   center(i?'Shift':'H',x-39,639,18,gold,true);
   center(i?'闪身':'药瓶 ×'+a.pot,x+31,627,16,cream,true);
   center(cd>0?cd.toFixed(1)+' 秒':!i&&!a.pot?'耗尽':'就绪',x+31,649,14,cd>0?muted:mint,true)
  }
 }


 function timeLabel(value){
  const s=max(0,Math.ceil(value));
  return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')
 }
 function status(a,i,seat){
  const x=14,y=10+i*63,col=inks[i],self=i===seat;
  box(x,y,313,58,night,self?col:'#62757b',7);
  txt((i+1)+'P',x+10,y+16,17,col,'left',true);
  txt(Arts.jobs[a.job],x+43,y+16,16,cream,'left',true);
  const state=a.down?'倒地':a.help?'救助中':a.guard>0?'减伤 '+Math.ceil(a.guard):a.buff>0?'增益 '+Math.ceil(a.buff):self?'本人':'同伴';
  center(state,x+43,y+39,14,a.down?warn:col,true);
  bar(x+85,y+8,218,22,a.hp/a.max,'#ff9863','#b11b32');
  center(a.hp+' / '+a.max,x+194,y+19,14,cream,true,3);
  bar(x+85,y+32,218,18,a.mp/a.maxmp,'#64dafa','#186299');
  center(a.mp+' / '+a.maxmp,x+194,y+41,13,'#effaff',true,3)
 }
 function hud(q,seat,ping){
  const boss=q.mobs.find(m=>m.boss);
  for(const i of [0,1])status(q.players[i],i,seat);
  box(444,9,392,46,night,'#c6a565',7);
  brush(Raid25.maps[q.zone],523,32,26,gold);
  jewel(598,32,4,gold);
  center('第 '+q.wave+' / 3 波',654,32,17,cream,true);
  center(timeLabel(q.limit-q.t),764,32,21,q.limit-q.t<30?warn:mint,true);
  if(boss){
   box(393,60,494,39,night,'#c88059',5);
   txt(['竹笠禅师','镇海蟹将','鬼面将军'][q.zone],406,80,17,boss.rage?warn:gold,'left',true);
   bar(485,70,310,20,boss.hp/boss.max,'#ff9853',boss.rage?'#c60738':'#9e2739');
   center(boss.hp+' / '+boss.max,640,80,14,cream,true,3);
   center(boss.rage?'狂怒':'首领',841,80,16,boss.rage?warn:gold,true)
  }else{
   center(q.wait>0?'休整   '+q.wait.toFixed(1)+' 秒':'剩余妖物  '+q.mobs.length,640,76,16,cream,true,4)
  }
  if(q.msg){
   const w=clamp(q.msg.length*18+50,270,522),y=boss?119:108;
   box(640-w*.5,y-16,w,32,night,'#af925b',6);
   txt(q.msg,640,y,17,gold,'center',true,sans,0,w-16)
  }
  const value=Math.round(ping||0),color=value>180?warn:value>90?gold:mint;
  box(992,10,136,38,night,'#577277',6);
  for(let i=0;i<4;i++)rect(1006+i*6,38-i*4,4,3+i*4,i<4-(value>90)-(value>180)-(value>360)?color:'#557171');
  center(value+' ms',1077,30,16,color,true);
  belt(q.players[seat]);
  center('← → 移动     ↑ 跳跃     Ctrl + ↑ 大跳     ↓ 下落     U 刻印     I 支援     靠近倒地同伴按住 F 救助',640,704,15,muted,true,3)
 }
 function result(q,seat){
  const won=q.done===1;
  shade(.66);plate(302,149,676,417);
  brush(won?'并肩破阵':'守灯失利',640,200,42,won?gold:warn);
  const text=won?'通关':q.t>=q.limit?'时限已到':'全员倒地';
  center(Raid25.maps[q.zone]+'  ·  '+text+'  ·  第 '+q.wave+' 波  ·  '+timeLabel(q.t),640,245,18,cream,true);
  rule(344,272,592);
  const xs=[449,629,766,879];
  ['同行侠士','总伤害','击败','救援'].forEach((label,j)=>center(label,xs[j],299,16,muted,true));
  q.players.forEach((a,i)=>{
   const y=345+i*63;
   box(343,y-25,594,50,i===seat?'#203b48':'#132436',i===seat?inks[i]:'#314957',6);
   [(i+1)+'P  '+Arts.jobs[a.job]+(i===seat?' · 我':''),a.dmg,a.kills,a.saves].forEach((v,j)=>center(v,xs[j],y,19,j===0?inks[i]:cream,true))
  });
  rule(344,457,592)
 }
 function draw(q,seat,ping){
  if(!q||q.platforms.some(b=>b.w<32||b.w>1280))return;
  sounds(q);
  c.save();c.lineCap=c.lineJoin='round';
  field(q);
  // Large silhouettes stay behind warning areas, combatants and damage numbers.
  const duo=window.Duo27?.frame(c,q,seat);
  if(duo)duo.under();
  // Show the earliest pulse only when several warning rectangles share the same floor.
  for(const a of q.zones){
   if(a.kind===1&&q.zones.some(b=>b.kind===1&&b.x===a.x&&b.w===a.w&&
    (b.live&&!a.live||b.live===a.live&&b.t>a.t)))continue;
   mark(a,q.t)
  }
  for(const m of q.mobs){
   if(m.attack>0&&m.mode===5)ellipse(m.x,m.y-6,109,9,'#ff431490');
   if(m.attack>0&&m.mode===1){
    c.save();c.setLineDash([7,7]);line(m.x,m.y-(m.boss?76:41),m.aim,m.ty-39,'#ff8348cf',2);c.restore()
   }
   monster(m,q.t)
  }
  const a=q.players[seat],b=q.players[1-seat],overlap=abs(a.x-b.x)<84&&abs(a.y-b.y)<30;
  for(const i of [1-seat,seat])hero(q.players[i],i,q.t,i===seat);
  if(duo)duo.front();
  for(const f of q.fx)if(!duo?.active(f.owner))effect(q,f);
  for(const s of q.shots)if(duo?.active(s.owner)&&(s.owner===0||s.owner===1))duo.shot(s);else shot(s,q);
  for(const h of q.sparks)hit(h,duo);
  for(const i of [1-seat,seat])name(q.players[i],i,i===seat,overlap);
  if(q.done)result(q,seat);else hud(q,seat,ping);
  c.restore()
 }
 return Object.freeze({draw,reset})
})();
