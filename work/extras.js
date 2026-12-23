'use strict';
const Extras=(()=>{
 let demo=-1,start=0;
 function pose(x,y,j,boss,z,met){
  if(met&&hot(x-113,212,226,355,()=>{demo=z*4+j;start=t;sound('click')}))box(x-109,216,218,347,'#ffe99912',gold);
  const show=demo===z*4+j&&t-start<4;
  let a=met?(show?t-start:(t*.86+j*.53)%5):0,attack=a>1.25&&a<2.45?(a-1.25)/1.2:0;
  const m={x,y,kind:boss?z:mobTypes[z][j],idx:j,boss,zone:z,dir:-1,run:a>.3&&a<1.2,air:false,attack,hurt:a>2.56&&a<2.82,hurtTm:Math.max(0,(2.82-a)*.4),mode:boss?patterns[z][Math.floor(t/5)%patterns[z].length]:j===2?1:5,phase:j,rage:boss&&show,target:x-66,ty:y};
  c.save();c.beginPath();c.rect(x-111,259,222,195);c.clip();drawMob(c,x,y,m,t,boss?.93:1.64);c.restore()
 }
 function ferry(){
  frame('远航渡','已开启 '+(1+(maxStage()>>2))+' / 12 座码头　·　到达后往右走就是东门');
  for(let z=0;z<12;z++){
   const x=164+z%4*240,y=145+Math.floor(z/4)*143,ok=s.clear>=z*4;
   c.save();box(x,y,228,129,'#122735','#657380');c.clip();panorama(z,x,y,228,129,.63,z%4===3);
   rect(x,y,228,129,grad(0,y,y+129,ok?'#14233816':'#091625bb','#081026f5'));
   brush(BOOK[z].name,x+114,y+48,28,ok?cream:muted,'center',4);c.restore();
   btn(x+30,y+78,168,38,ok?'乘船到'+BOOK[z].name:'先点亮上境引魂灯',()=>World.goto(z,4,0,z?4340:8400),ok?z===sc.zone?'gold':'jade':'off',16)
  }
  center('沿背街渡口可通邻境。正街中段的紫门通往两条背街，矿道连接正街两头。',640,602,17,mint)
 }
 function update(){
  Score.update({room:sc?.room??4,zone:sc?.zone||0,title:screen!=='game',festival:!!s&&!!sc&&Feast.active(s,sc.zone)&&(sc.room===4||sc.branch===1),on:enabled&&!document.hidden,local:LocalMusic.playing||!!s&&LocalMusic.occupied&&menu!=='score',menu})
 }
 function score(){
  frame('桃灯原声集','按场景自动换曲　·　点曲名试听，离开后恢复');
  const i=Score.current??14,track=Score.tracks[i];
  c.save();box(164,145,312,384,'#162635','#cea976',12);c.clip();
  panorama(i<12?i:i===13?11:0,164,145,312,384,.55,i!==12);rect(164,145,312,384,grad(0,145,530,'#0f163b05','#031824f8'));
  for(let j=0;j<27;j++){
   const h=Score.playing?6+26*Math.abs(Math.sin(t*3+j*.7)*Math.sin(j*.3+t*2)):3;
   rect(199+j*9,443-h,4,h,j%4?mint:gold)
  }
  brush(track.name,320,347,35,gold,'center',4);center(track.area+'   /   '+track.bpm+' BPM',320,388,17,cream,true,3);
  center(!enabled?'总声音已关闭':!Score.enabled?'内置音乐已关闭':Score.previewId!==null?'正在试听':'自动选曲',320,487,17,mint,true);c.restore();
  Score.tracks.forEach((a,j)=>{
   let x=496+j%2*311,y=145+Math.floor(j/2)*49;
   btn(x,y,300,41,String(j+1).padStart(2,'0')+'　'+a.name+'　·　'+a.area,()=>{if(!enabled)toggleSound();Score.setEnabled(true);if(!Score.volume)Score.setVolume(38);Score.preview(j)},i===j?'gold':j>11?'jade':'normal',16)
  });
  btn(166,559,137,49,Score.enabled?'音乐　开':'音乐　关',()=>Score.setEnabled(!Score.enabled),Score.enabled?'jade':'normal',16);
  btn(317,559,46,49,'−',()=>Score.setVolume(Score.volume-5));bar(380,575,155,16,Score.volume/100,mint,'#297d77');hot(380,558,155,49,()=>Score.setVolume((mouse.x-380)/1.55));
  center(Score.volume+'%',573,583,16,cream);
  btn(609,559,46,49,'＋',()=>Score.setVolume(Score.volume+5));
  btn(679,559,192,49,'恢复场景音乐',()=>Score.preview(null),'jade',17);
  btn(889,559,217,49,s?'选择本地配乐':'返回标题',()=>s?openPanel('music'):closeMenu(),'normal',17)
 }
 return {score,ferry,pose,update}
})();

