'use strict';
// Stable spell IDs keep the same ranks, unlock levels and saved key bindings across layouts.
window.Tree24=(()=>{
 const schools=[
  [
   ['追风','#81e6bc',[1,7,13,14,18]],
   ['破阵','#ffac87',[4,9,11,17,19]],
   ['寒潮','#8fdfff',[5,2,8,12,20]],
   ['聚控','#d4b3ff',[6,3,10,15,16]]
  ],[
   ['朱火','#ffac87',[1,7,8,12,16]],
   ['冰潮','#8fdfff',[4,9,15,17,20]],
   ['雷光','#e0b5ff',[5,3,13,18,19]],
   ['镇魂','#92e7cc',[6,2,10,11,14]]
  ],[
   ['连矢','#8ceccf',[1,7,3,11,16]],
   ['近射','#f4b391',[4,8,10,13,15]],
   ['穿云','#ffdc81',[5,9,12,18,20]],
   ['冰网','#9ddaff',[6,2,14,17,19]]
  ],[
   ['雷震','#c6c3ff',[1,7,3,12,19]],
   ['崩山','#ffc190',[4,10,11,17,20]],
   ['潮汐','#89dcee',[5,8,13,14,18]],
   ['迅袭','#ff9c88',[6,2,9,15,16]]
  ]
 ];
 for(const a of schools)a.push(['心法','#ffe3a0',[21,22,23,24]]);
 const rows=(job=s.job)=>schools[job].map(a=>a[2].slice());
 const find=(job,id)=>schools[job]?.find(a=>a[2].includes(id));
 function parent(id,job=s.job){
  if(id>=26&&id<=29)return id-1;
  const row=find(job,id)?.[2];
  return row?.[row.indexOf(id)-1]??-1
 }
 function branch(id,job=s.job){return id>=25&&id<=29?'师门':find(job,id)?.[0]||''}
 const pearl='#fff5d9',honey='#ffda81',muted='#abbdce',night='#0a1729';
 function connect(x,y,w,col,active,linked){
  const tint=linked?honey:active?col:'#788aa0';
  c.save();c.translate(x,y);
  line(0,0,w-4,0,night,5);line(0,0,w-4,0,tint,active?2.4:1.6);
  c.beginPath();c.moveTo(w-8,-5);c.lineTo(w-2,0);c.lineTo(w-8,5);
  c.strokeStyle=tint;c.lineWidth=active?2.5:1.8;c.stroke();
  if(linked){jewel(7,0,6,night);jewel(7,0,4.8,honey);jewel(7,0,2,pearl)}
  c.restore()
 }
 function label(x,y,name,col,selected){
  c.save();c.translate(x,y);
  // Branch seals and a common vertical spine distinguish the five different starting skills.
  line(0,0,53,0,col,1.6);
  c.beginPath();c.moveTo(5,0);c.lineTo(12,-18);c.lineTo(28,-23);c.lineTo(43,-18);
  c.lineTo(51,0);c.lineTo(43,18);c.lineTo(28,23);c.lineTo(12,18);c.closePath();
  c.fillStyle=grad(0,-21,21,selected?'#624326':'#294260',night);c.fill();
  c.strokeStyle=selected?honey:col+'9a';c.lineWidth=selected?1.7:1;c.stroke();
  for(const d of [-1,1]){line(21,15*d,35,15*d,col+'9c',1);jewel(28,15*d,3,col)}
  center(name,28,0,16,selected?pearl:col,true,2);
  c.restore()
 }
 function padlock(x,y){
  c.save();c.translate(x,y);
  c.beginPath();c.arc(0,-2,4,Math.PI,0);c.strokeStyle=muted;c.lineWidth=2;c.stroke();
  box(-6,-2,13,10,'#a8bdcf',null,2);rect(-.7,1,2,4,night);c.restore()
 }
 function node(x,y,w,h,a,id,key,rank,ok,col,on,training,onPick){
  const hover=hot(x,y,w,h,()=>onPick(id));
  const edge=on?honey:hover?pearl:ok?col+'b5':'#4a5b72';
  const top=on?'#664828':hover?'#365575':ok?'#23465c':'#1b2d43';
  box(x,y,w,h,grad(0,y,y+h,top,on?'#39291f':ok?'#10273a':'#101c2c'),edge,7);
  if(ok)line(x+4,y+11,x+4,y+h-11,on?honey:col,2.3);
  if(on||hover){
   box(x+3,y+3,w-6,h-6,null,on?'#ffce757d':'#d7e8ff56',5);
   if(on)for(const d of [-1,1])jewel(x+w/2,y+(d>0?h-1:1),4,honey)
  }
  const mid=y+h/2,px=x+9,icon=Math.min(37,Math.round(w*.295));
  const left=px+icon+5,right=x+w-8;
  c.save();
  if(!ok)c.globalAlpha=.51;
  Folio.icon(c,px+icon/2,mid-(training?3:0),icon,id);
  c.restore();
  txt(a.name,left,mid-(training?14:11),15.5,ok||on||hover?pearl:'#b7c5d6','left',true,sans,0,right-left);
  const base=mid+(training?7:11);
  if(!ok){
   padlock(left+6,base-1);
   txt(a.unlock+' 级',left+18,base,14,muted,'left',false,sans,0,right-left-18)
  }else{
   txt(a.unlock+'级',left,base,13,on?'#ffe5b9':'#c0deeb','left',false,sans,0,right-left-29);
   if(training)txt(rank+'重',right,base,13.5,rank?honey:muted,'right',true);
   else if(key){
    box(right-23,base-10,24,21,night,on?honey:col,4);
    center(key,right-11,base,15,on?honey:col,true)
   }
  }
  if(training){
   const d=(w-20)/5;
   for(let i=0;i<5;i++)box(x+10+i*d,y+h-11,d-3,5,i<rank?(i<3?col:honey):night,i<rank?null:ok?'#4d667d':'#2e4055',2)
  }
 }
 function draw(x,y,w,h,selected,onPick){
  const training=menu==='arts',book=Spell.list(),bar=Spell.bar(),group=schools[s.job];
  const step=h/5,gap=21,start=x+60,width=(w-60-gap*4-2)/5;
  const pos=i=>Math.round(start+i*(width+gap));
  const cy=j=>Math.round(y+(j+.5)*step);
  let count=0;
  c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.lineJoin=c.lineCap='round';
  line(x+5,cy(0),x+5,cy(4),'#7793a7',1.6);
  for(let j=0;j<group.length;j++){
   const [name,col,ids]=group[j],mid=cy(j),height=Math.round(step-10);
   const present=ids.includes(selected);
   if(present)rect(x,mid-height/2,w,height,col+'08');
   label(x+5,mid,name,col,present);
   jewel(x+5,mid,5,night);jewel(x+5,mid,3.5,col);
   for(let i=0;i<ids.length;i++){
    const id=ids[i],a=book[id],ok=Spell.ready(id);
    const key=ok?Spell.keys[bar.indexOf(id)]:'',rank=s.mastery20?.rank[id]||0;
    const l=pos(i),cw=pos(i+1)-gap-l;
    if(i){
     const linked=ok&&training&&Mastery20.linked24?.(id);
     if(linked)count++;
     connect(l-gap,mid,gap,col,ok,linked)
    }
    node(l,Math.round(mid-height/2),cw,height,a,id,key,rank,ok,col,id===selected,training,onPick)
   }
  }
  const ux=pos(4)+width/2,uy=cy(4);
  if(training){
   jewel(ux-42,uy-10,5,honey);txt('联动 '+count+'/19',ux-30,uy-10,14,honey,'left',true)
  }else center('跨系自由配招',ux,uy-10,14,mint,true);
  center('按等级解锁',ux,uy+11,14,muted);
  c.restore()
 }
 return {draw,rows,branch,parent}
})();
