'use strict';
const gold='#ffe4a0',cream='#fff3d9',muted='#9fc5bd',mint='#78f2cb',dim='#071d26',kai='"STXingkai","KaiTi","STKaiti","Kaiti SC",serif',sans='"Microsoft YaHei","PingFang SC","Noto Sans CJK SC",sans-serif';
function inside(x,y,w,h){return mouse.x>=x&&mouse.y>=y&&mouse.x<x+w&&mouse.y<y+h}
function hot(x,y,w,h,fn){if(fn)clicks.push({x,y,w,h,fn});return inside(x,y,w,h)}
function grad(x,y,yy,a,b){let f=c.createLinearGradient(x,y,x,yy);f.addColorStop(0,a);f.addColorStop(1,b);return f}
function box(x,y,w,h,fill='#143742',stroke='#557277',r=8){
 c.beginPath();c.roundRect(x+.5,y+.5,w-1,h-1,Math.min(r,w*.5,h*.5));
 if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.lineWidth=1;c.strokeStyle=stroke;c.stroke()}
}
function rect(x,y,w,h,fill){c.fillStyle=fill;c.fillRect(x,y,w,h)}
function txt(str,x,y,size=18,color=cream,align='left',bold=false,font=sans,outline=0,max=1600){
 c.textAlign=align;c.textBaseline='middle';c.font=(bold?'bold ':'')+size+'px '+font;c.fillStyle=color;
 if(outline){c.lineJoin='round';c.lineWidth=outline;c.strokeStyle='#071a24e0';c.strokeText(str,x,y,max)}
 c.fillText(str,x,y,max)
}
function center(str,x,y,size=18,color=cream,bold=false,outline=0){txt(str,x,y,size,color,'center',bold,sans,outline)}
function brush(str,x,y,size,color=gold,align='center',outline=0){txt(str,x,y,size,color,align,false,kai,outline)}
function line(x,y,xx,yy,color,width=1){c.beginPath();c.moveTo(x,y);c.lineTo(xx,yy);c.strokeStyle=color;c.lineWidth=width;c.stroke()}
function jewel(x,y,r,color=gold){c.save();c.translate(x,y);c.rotate(Math.PI/4);rect(-r*.7,-r*.7,1.4*r,1.4*r,color);c.restore()}
function rule(x,y,w,color='#8c815b'){line(x,y,x+w,y,color);jewel(x,y,4,color);jewel(x+w,y,4,color)}
function btn(x,y,w,h,label,fn,style='normal',size=18){
 const ok=style!=='off'&&!!fn,hover=ok&&hot(x,y,w,h,fn),bright=style==='gold';
 let [a,b,d,fg]=({gold:['#ffe7a0','#de9640','#fff0b1','#442817'],off:['#213a40','#162e36','#40575a','#74908f'],red:['#963c32','#5e2526','#e88457','#ffe2ba'],jade:['#21746b','#12504d','#70cbbb','#cdffe2'],normal:['#526580','#24324a','#849ebc','#fff6dc']})[style]||['#294850','#122833','#709794','#fff1cb'];
 c.save();if(hover){c.shadowColor=bright?'#ffce69':'#6cf6d7';c.shadowBlur=10}
 box(x,y,w,h,grad(x,y,y+h,a,b),hover?'#fffbd1':d,Math.min(4,h*.18));c.shadowBlur=0;
 if(h>30&&w>52)box(x+3,y+3,w-6,h-6,hover?'#ffffff15':null,bright?'#83502190':'#ebcea921',3);
 if(h>23&&ok){line(x+3,y+2,x+w-4,y+2,'#fff5dc6b');line(x+3,y+h-3,x+w-4,y+h-3,'#100b2545')}
 if(w>182&&h>=43&&ok){jewel(x+17,y+h/2,4,bright?'#ac6626':'#ad9661');jewel(x+w-17,y+h/2,4,bright?'#ac6626':'#ad9661')}
 txt(label,x+w/2,y+h/2+.3,size,fg,'center',bright||hover,sans,0,w-14);c.restore()
}
function shade(a=.60){rect(0,0,W,H,'rgba(3,12,21,'+a+')')}
function plate(x,y,w,h){
 c.save();c.shadowColor='#000a';c.shadowBlur=30;c.shadowOffsetY=8;box(x,y,w,h,grad(0,y,y+h,'#213958','#101a2a'),'#edc47b',16);c.restore();
 box(x+5,y+5,w-10,h-10,null,'#a88c58',12);
 for(let i of [1,-1])for(let j of [1,-1]){let a=x+(i===1?14:w-14),b=y+(j===1?14:h-14);jewel(a,b,4,'#e4c68b');line(a+7*i,b,a+32*i,b,'#9b835d');line(a,b+7*j,a,b+32*j,'#9b835d')}
}
function frame(title,sub=''){
 plate(130,66,1020,588);brush(title,165,100,34,gold,'left');txt(sub,1100-40,100,17,muted,'right');rule(162,123,948);btn(1084,80,41,36,'×',closeMenu,'normal',26)
}
const ui={frame,box,text:txt,btn,hit:hot,toast,open:openPanel,get mx(){return mouse.x},get my(){return mouse.y}};
function bar(x,y,w,h,frac,light,dark){
 box(x,y,w,h,'#08171e','#030f12',h*.5);
 let ww=(w-4)*clamp(frac,0,1);if(ww>2){box(x+2,y+2,ww,h-4,grad(x,y,y+h,light,dark),null,h*.5);rect(x+4,y+3,Math.max(0,ww-7),1,'#ffffff50')}
}
function ellipse(x,y,w,h,col){c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,0,0,2*Math.PI);c.fill()}
function shadow(x,y,w=33){ellipse(x,y,w,7,'#12102066');ellipse(x,y,w*.68,4,'#0a0c1c60')}
function panorama(zone,x,y,w,h,pos=.5,dark=false){
 let [id,row]=backdrop[zone],im=images[dark?(id===0?5:id+4):id],ih=im.height/3-5,iw=im.width;
 let sw=Math.min(iw,ih*w/h),sh=Math.min(ih,iw*h/w);
 c.drawImage(im,(iw-sw)*pos,row*im.height/3+2+(ih-sh)/2,sw,sh,x,y,w,h)
}
function banner(label,x,y,color=cream,sz=15){
 c.font='bold '+sz+'px '+sans;let w=Math.ceil(c.measureText(label).width)+28;box(x-w/2,y-13,w,26,'#071e2bcc','#ebd3958c',9);center(label,x,y,sz,color,true)
}
function world(){Render23.scenePass(drawWorld23)}
function targetSeal23(m){
 const remaining=m.brand23-s.play;
 if(!(remaining>0))return;
 const x=m.x+(m.boss?67:39),y=m.y-(m.boss?94:49);
 c.save();c.translate(x,y);ellipse(0,0,13,13,'#2c1421ed');
 c.strokeStyle='#ffda68';c.lineWidth=2;c.beginPath();
 c.arc(0,0,11,-Math.PI/2,-Math.PI/2+Math.min(1,remaining/4)*2*Math.PI);c.stroke();
 jewel(0,0,10,'#b72936');center('痕',0,0,12,'#fff1ba',true);c.restore()
}
function drawWorld23(){
 Luster27.begin(sc);
 let z=sc.zone,r=sc.room,d=BOOK[z],cam=sc.cam;
 let pos=r===4?.10+.80*cam/(sc.width-W):r===6||r===7||r===10||r===11?.15+.68*cam/(sc.width-W):r>=3?.54:.03+.16*r+.58*cam/(sc.width-W);
 c.save();if(shake&&screenShake)c.translate(rand(-shake,shake),rand(-shake,shake));
 Strike25.camera(c);
 if(r===14)Theatre.draw(c,sc,live);else if(Climb.hidden(r))Skyline.draw(c,sc,live);else panorama(z,-10,-8,W+20,667,pos,r!==4||Feast.active(s,z)||Bowl.night(s,z));
 rect(-10,-8,W+20,690,grad(0,0,600,'#0620341a','#2018281d'));
 if(r<=3)Horizon.draw(c,sc,live);
 if(r===4&&sc.lift>0){c.save();c.globalAlpha=Math.min(1,sc.lift/360);Horizon.draw(c,{...sc,room:0},live);c.restore()}
 Fells.sky();
 c.save();c.translate(0,sc.lift*.7);
 if(r===11){Mine.back(c,sc,live)}else if(!Climb.hidden(r)&&r!==4&&r!==14){Vista.back();Landmarks.draw(c,sc,live);Haunt(c,sc,p,live)}else if(r===4){drawCity(c,sc,live);if(Feast.active(s,z)||Bowl.night(s,z))rect(-10,-10,W+20,610,'#10225053')}
 c.restore();c.save();c.translate(0,sc.lift);if(sc.lift<712)drawTerrain(c,sc,live,p.x);c.restore();
 c.save();c.translate(-cam,sc.lift);Ledge22.draw(c);Footholds.draw(c,sc,live);
 if(sc.climb){Perch.draw(c,sc,live);Climb.draw();Fells.draw()}
 if(r===3||r===5)Boss23.draw(c);
 if(r===14)Raid.draw(c,sc,live);if(r===15)Realm20.draw(c);if(r===16)Dojo20.draw(c);Farm20.draw(c);
 if(sc.patrol)patrolObjects();
 if(r===4){After.draw(c,sc,live);Bowl.draw(c,sc,live)}
 if(r===10)Bamboo.draw(c,sc,live);
 if(r===11)Mine.draw(c,sc,live);
 if(sc.branch)Traces.draw(c,sc,live);
 if(r===4||sc.branch)Feast.draw(c,sc,live);
 if(sc.road)drawGhostRoad(c,sc,live);if(r<=4||r===11)Journey.points();Shrine.draw();
 for(let a of sc.lamps){if(sc.road)drawRelic(c,a,sc,live);else FX.lamp(c,a.x,a.y,a.open,live);if(!a.open)banner(sc.road?'F 拾'+sc.relic:'F 点灯',a.x,a.y-132,'#ffe292',15)}
 if(sc.chest){let b=sc.chest;FX.chest(c,b.x,b.y,b.open,live);if(!b.open)banner('F 开宝箱',b.x,b.y-69,gold)}
 for(let a of sc.marks){
  let k=Math.min(1,a.age/a.dur);
  if(a.hit){c.save();c.globalAlpha=1-(a.age-a.dur)/.3;rect(a.x-a.r,a.y-230,a.r*2,232,grad(a.x,a.y-230,a.y,'#ff221100','#fff491'));c.restore()}
  else{ellipse(a.x,a.y-4,a.r,15,'#ff362e91');ellipse(a.x,a.y-4,k*a.r,12,'#fede7388');center('！',a.x,a.y-122,26,'#fff097',true,5)}
 }
 // Keep hostile silhouettes visible when the fox and an enemy coincide.
 shadow(p.fx,p.fy,19);Render23.fox();
 for(let m of sc.mobs){
  if(m.y+sc.lift<-60||m.y+sc.lift>H+240||m.x<cam-130||m.x>cam+1410||m.hp<=0)continue;
  let x=m.x,y=m.y,h=m.boss?165:m.elite?105:81;
  shadow(x,y,m.boss?73:m.elite?43:31);
  if(!m.art23&&m.attack>0&&m.attack<.66){
   if(m.mode===2){const w=m.boss?390:180;rect(x-(m.dir<0?w:0),y-8,w,9,'#ff3b2bcc')}
   if(m.mode===5)ellipse(x+m.dir*45,y-4,52,8,'#ff593d91');
   center(['落雷','飞火','突进','唤妖','震地','!'][m.mode],x,y-h-38,18,'#ffcb68',true,4)
  }
  if(m.keeper&&!m.attack)Fells.crest(m);
  if(m.elite)ellipse(x,y-38,43,44,'#ffad4429');
  c.save();Strike25.recoil(c,m);
  if(r===14&&m.boss)Overlord.draw(c,x,y,m,live,m.elite?1.32:1);else Render23.creature(m);if(m.chill>0)Impact.frozen(m);
  c.restore();
  targetSeal23(m);
  if(m.slow>0)ellipse(x,y-33,34,36,'#50ebff4f');
  if(m.stun>0&&!m.ritual)center('✦ ✦',x,y-h-33,18,'#ffe248',true,3);
  if(!m.boss){
    // Give the hero's head some clearance in close combat. Move the
    // name and health together, leaving the actual hitbox untouched.
    const gap=Math.min(110,43+Math.max(34,(m.name?.length||0)*8));
    let nx=x;
    if(Math.abs(x-p.x)<gap&&Math.abs(y-h-(p.y-76))<52){
      const side=x>=p.x?1:-1;
      nx=p.x+side*gap;
      if(nx<cam+42||nx>cam+W-42)nx=p.x-side*gap
    }
    center(m.name,nx,y-h-8,15,m.elite?'#ffe274':'#fff3cc',true,4);
    if(m.hp<m.max||m.elite)bar(nx-34,y-h+4,68,8,m.hp/m.max,'#ffc66d','#cc2823')
  }else if(r!==14&&r!==16&&sc.elapsed<2.85){banner(BOOK[m.zone].quote,x,y-201,gold,16)}
 }
 Haul.draw();Jump23.draw();
 Craft.carried();
 Luster27.residue(c,sc);for(const e of sc.fx)Luster27.windup(c,e);
 if(Online26.active())Avatars26.draw();
 if(!p.air)shadow(p.x,p.y,31);
 c.save();if(p.ifr>0&&p.ifr<.68&&Math.floor(t*16)%2)c.globalAlpha=.65;
 const buffs27=Spell.active();
 if(buffs27.length){Flourish.aura(c,p,live,buffs27);Aura27.draw(c,p,live,buffs27)}
 Strike25.followThrough(c);Render23.character();c.restore();
 for(const e of sc.fx){if(e.tech)Spell.draw(e);else FX.cast(c,e);Luster27.cast(c,e)}
 for(const b of sc.shots){Luster27.flight(c,b,live);FX.bolt(c,b,live)}
 Souls.draw(c,sc,p,s,live,absorbing());Scroll18.draw();
 for(const f of sc.soulFX)Luster27.soul(c,p,f);
 for(let a of sc.sparks){c.globalAlpha=Math.min(1,a.l*5);jewel(a.x,a.y,a.r,a.color)}c.globalAlpha=1;
 Strike25.draw(c);
 for(const a of sc.floats)if(!a.grade){
  c.globalAlpha=Math.min(1,(.87-a.t)*4);
  if(a.hits&&!a.dot)Impact.number(a);else center(a.msg,a.x,a.y,a.size,a.color,true,4)
 }
 for(const a of sc.floats)if(a.grade){c.globalAlpha=Math.min(1,(.87-a.t)*4);Impact.paint(a)}c.globalAlpha=1;
 let o=approach();if(!o&&sc.soulFX.length===0&&(s.alias||st.badge))center((st.badge?'「'+st.badge+'」':'')+(s.alias||'小侠'),p.x,p.y-122,15,gold,true,4);if(o&&!menu)banner((sc.result?'↑  ':'F  ')+o.label,clamp(p.x,cam+95,cam+W-95),p.y-(r===4&&p.y>G-96?183:121),mint,17);
 c.restore();drawWeather(c,sc,live);c.restore();
 if(hurtTint>0)rect(0,0,W,H,'rgba(230,32,5,'+hurtTint*.52+')');
 if(fog>0)rect(0,0,W,H,'rgba(255,239,201,'+fog*.48+')')
}
function hud(){
 let z=sc.zone,r=sc.room,d=BOOK[z],title=r===16?'听雨演武场':r===15?Realm20.title():r===14?Raid.title():Climb.hidden(r)?Climb.title():r===11?Mine.title():r===10?Bamboo.title():sc.road?sc.road.name:sc.patrol?circuits[r-6]:r===4?d.name:r===5?'百鬼楼  ·  '+sc.floor+' 层':d.maps[r];
 Deck.rim(20,18,328,100);
 Render23.portrait(()=>{
 c.save();c.beginPath();c.arc(69,67,39,0,Math.PI*2);c.fillStyle=grad(0,30,108,'#b56a47','#533037');c.fill();c.clip();drawHero(c,62,141,{...p,dir:1,attack:0,run:false,hurt:false,dash:false,air:false},0,1.38);c.restore();
 c.beginPath();c.arc(69,67,40,0,Math.PI*2);c.lineWidth=2;c.strokeStyle='#f1cd87';c.stroke();
 });
 txt(st.title+'  ·  '+s.level+' 级',120,39,18,gold,'left',true,sans,0,124);Gear.icon(c,258,38,20,'gold');txt(s.gold,330,39,15,gold,'right');
 bar(119,55,214,18,s.hp/st.hp,'#fa8964','#aa1e39');bar(119,77,214,16,s.mp/st.mp,'#72deff','#2166cb');
 center(Math.ceil(s.hp)+' / '+st.hp,226,64,13,'white',true,2);center(Math.floor(s.mp)+' / '+st.mp,226,85,13,'white',true,2);
 bar(119,98,214,8,s.level===60?1:s.xp/expNeed(s.level),'#ffe777','#b56923');hot(20,18,328,100,()=>openPanel('honor'));
 box(26,118,316,32,'#081c27ed',absorbing()?mint:'#b79963',9);txt('魂',39,134,15,gold);
 bar(60,124,126,19,s.soul/100,'#f296ff','#8131aa');center(s.soul+'/100',123,134,13,cream,true,2);
 center(p.awake?'化身 '+Math.ceil(s.eyeUntil-s.play)+'秒':s.soul>=100?'0 施术':autoSoul?'自动吸魂':absorbing()?'吸魂中':'Ctrl 吸魂',222,134,13,s.soul>=100?gold:mint,true);
 if(hot(26,118,230,32,toggleSoul))banner(autoSoul?'点击关闭自动吸魂':'点击开启自动吸魂',147,169,mint,15);
 btn(261,122,77,24,'Tab 经脉',()=>openPanel('spirit'),'normal',13);if(Spirit.red(s))ellipse(334,122,4,4,'#ff9e59');
 Journey.meter();
 Deck.sign(title,r===5?'试炼  ·  '+sc.lv+' 级':r===4?(Feast.active(s,z)?'灯市  ·  节夜':Bowl.night(s,z)?'河中门  ·  夜':z?'江湖驿村':'主城  ·  桃溪两岸'):d.name+'   /   '+(sc.road?'怪谈  ·  ':'')+sc.lv+' 级');
 if(r===3||r===5||r===9||r===14||r===15){
  let boss=sc.mobs.find(m=>m.boss);if(boss){bar(419,96,442,21,boss.hp/boss.max,'#f98660','#b62030');center(boss.name+'　'+Math.ceil(boss.hp/boss.max*100)+'%',640,106,15,cream,true,3)}
 }
 Deck.rim(950,18,313,r<=4||r===10||r===11||Climb.hidden(r)?143:100);
 txt('第'+nums[z]+'章  ·  '+d.title,966,36,16,gold,'left',true);
 txt(Fells.goal(),966,60,15,mint,'left',true,sans,0,280);hot(956,19,304,55,()=>openPanel(Fells.high()?'fells':'journal'));
 if(r<=4||r===10||r===11||Climb.hidden(r))Deck.radar();else if(r!==6)txt('引魂灯  '+Math.floor(s.clear/4)+' / 12',976,99,14,muted);
 if(sc.patrol)patrolNotes();
 if(sc.words>0)banner('阿铃　'+WHISPERS[z][r],640,218,'#ffebb8',17);
 if(s.hard)banner('险路',397,40,'#ff9871',16);
 if(sc.room<3&&sc.done&&!Fells.high())banner('悬赏　'+sc.wildKills+' / '+sc.untilNext,1114,182,gold,15);
 if(st.buff)banner(st.buff+'　'+Math.max(0,Math.ceil(st.until-s.play))+'秒',158,202,mint);
 if(p.chain>1&&!menu)txt(p.chain+' 连击',46,242,31,gold,'left',true,kai,4);
 if(r===4)Hub20.town();if(r===15)Realm20.hud();if(r===16)Dojo20.hud();Farm20.hud();Climb.hud();
 if(s.craft?.lamp?.end>s.play){let y=r===4?238:197;
  if(st.buff)y+=34;
  btn(28,y,152,27,(s.craft.lamp.fine?'锦灯':'素灯')+'　'+Math.ceil(s.craft.lamp.end-s.play)+' 秒',()=>openPanel('craft'),'jade',14)
 }
 if(r===4&&!Bowl.night(s,z)&&!s.bowl?.step)btn(28,190,147,28,'灵狐拾取 · 逗号',()=>openPanel('haul'),'normal',14);
 rect(0,591,W,129,grad(0,591,720,'#11152900','#0a1121f7'));
 Render23.shortcuts();Hub20.quickPassive();
 Folio.hud();Spell.hud();Scroll18.hud();Victory.hud();Render23.meter()
}
