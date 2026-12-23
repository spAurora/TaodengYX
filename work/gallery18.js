'use strict';
const Gallery18=(()=>{
 const kinds=['剑','符','弓','拳套','衣袍','轻靴','玉佩'];
 const family=['素木','翠竹','谷金','莲银','紫萤','海潮','沙铜','寒晶','熔火','云羽','幽魂','龙骨'];
 let selected=0,level=1,make=1,keep=null;
 function panel(){
  if(keep!==s){keep=s;selected=s.job;level=s.gear.slots[0].level;make=1}
  const ref={job:selected<4?selected:s.job},slot=selected<4?0:selected-3,q=[2,4,3][make];
  const item=lv=>({slot,level:lv,make,q,rank:0});
  const paint=(lv,x,y,size)=>Gear.icon(c,x,y,size,Gear.art(ref,item(lv)),q);
  const n=Math.floor((level-1)/5);
  for(let i=0;i<7;i++)btn(164+137*i,203,126,36,kinds[i],()=>selected=i,selected===i?'jade':'normal',16);
  box(164,254,276,368,grad(0,254,622,'#192436','#08141f'),'#a58956',9);
  center(Gear.label(ref,item(level)),302,285,21,Gear.quality[q],true,3);
  for(const [radius,color] of [[99,'#917344'],[94,'#44515d']]){
   c.beginPath();c.arc(302,404,radius,0,Math.PI*2);c.lineWidth=1;c.strokeStyle=color;c.stroke()
  }
  paint(level,302,404,189);
  btn(177,517,53,36,'‹',()=>level=level===1?60:level-1,'normal',23);
  btn(375,517,53,36,'›',()=>level=level===60?1:level+1,'normal',23);
  center('第 '+level+' 级',302,535,19,gold,true);
  for(let i=0;i<3;i++)btn(175+86*i,572,82,36,['野外','宝藏','铁铺'][i],()=>make=i,i===make?'gold':'normal',16);
  const tile=(x,y,w,h,lv,label)=>{
   const hi=hot(x,y,w,h,()=>level=lv),on=lv===level||!label&&Math.floor((lv-1)/5)===n;
   box(x,y,w,h,on?'#4a3831':hi?'#2c5664':'#122b39',on?gold:hi?mint:'#416072',6);
   paint(lv,x+w/2,y+41,76);
   center(label||family[(lv-5)/5],x+w/2,y+90,15,on?gold:cream,true)
  };
  for(let j=0;j<12;j++)tile(454+j%6*111,254+Math.floor(j/6)*111,104,105,(j+1)*5);
  txt(family[n]+' · 逐级看细节',456,490,17,gold,'left',true);
  txt('上排取每阶最高等级　·　点击可放大',1107,490,15,muted,'right');
  for(let i=0;i<5;i++)tile(454+i*133,511,126,108,n*5+i+1,(n*5+i+1)+' 级')
 }
 return {panel}
})();
