/* 桃灯夜行 · 试衣镜。手部与脚部的坐标及翻转由人物骨架传入。 */
;(()=>{
'use strict';
const edge='#1b1427',white='#fff9e3',golden='#ffd16c',wave=Math.sin;
const names='素木 翠竹 谷金 莲银 紫萤 海潮 沙铜 寒晶 熔火 云羽 幽魂 龙骨'.split(' ');
const swatches=[
 ['#ffe2a4','#dc905a','#6d322e','#fabe57'],
 ['#edff98','#51b45c','#104439','#81ffbb'],
 ['#fff8b4','#ee9e24','#772725','#53ffc1'],
 ['#fff9fe','#ef8aba','#682357','#ffffdd'],
 ['#efb7ff','#914eff','#301645','#8cf9bd'],
 ['#beffff','#29baed','#16417f','#44faff'],
 ['#ffde92','#d16b28','#50203c','#fb864a'],
 ['#ffffff','#7acffd','#22498c','#8af9ff'],
 ['#ffe888','#ff5129','#6f1430','#fff875'],
 ['#fffdd2','#aacaff','#305095','#33f6e1'],
 ['#ebc9ff','#9b52e4','#290f48','#77fff3'],
 ['#ffffbd','#ffbb27','#85243a','#38ffe0']
];
const sample=Array.from({length:60},(_,i)=>{
 const z=Math.floor(i/5),j=i%5,[top,base,dark,glint]=swatches[z];
 return {z,j,top,base,dark,glint,cloth:[dark,base,top,glint]}
});
const init=d=>d.costume20??={mask:15};
const valid=d=>!!d&&(!d.costume20?d.costume20===undefined:Number.isInteger(d.costume20.mask)&&d.costume20.mask>=0&&d.costume20.mask<16);
function parts(p){
 const mask=p.mask20??(typeof s!=='undefined'?s?.costume20?.mask:undefined)??15;
 return p.items20.map((item,i)=>item&&(mask&(1<<i))?sample[item.level-1]:null)
}
const memo=new Map();
function path(c,p,f,s=edge,w=1.15){
 let a=memo.get(p);if(!a){a=new Path2D(p);memo.set(p,a)}
 if(f){c.fillStyle=f;c.fill(a)}
 if(s){c.lineWidth=w;c.strokeStyle=s;c.stroke(a)}
}
function pos(c,x,y,a=0,k=1,v=k){c.save();c.translate(x,y);if(a)c.rotate(a);if(k!==1||v!==1)c.scale(k,v)}
function fill(c,p,f){path(c,p,f,null)}
function line(c,p,s,w=1){path(c,p,null,s,w)}
function shine(c,g,x,y,t,k=1){
 const r=(.87+.22*wave(5*t))*k;
 pos(c,x,y,.12*wave(4*t),r,r);
 fill(c,'M0 -5L1 -1L4 0L1 1L0 5L-1 1L-4 0L-1 -1Z',white);
 c.restore()
}
function jewel(c,g,x,y,k=1){
 pos(c,x,y,0,k);
 path(c,'M-3 0L0 -4L3 0L0 4Z',g.glint,edge,1.1);
 fill(c,'M-2 0L0 -3L.7 0Z',white);
 c.restore()
}
function flare(c,g,x,y,t,k=1){
 if(g.z<7)return;
 pos(c,x,y);
 const n=g.z>=10?3:2;
 for(let j=0;j<n;j++){
  const a=t*2.1+j*6.283/n,u=wave(a)*5.4,v=Math.cos(a)*8.2;
  pos(c,u*k,v*k,a,.25*k*(1.4+wave(a+t*4)));fill(c,'M0 -5L2 0L0 5L-2 0Z',g.glint);c.restore()
 }
 c.restore()
}
const blades=[
'M1 -3L45 -2L54 0L45 2L1 3Z',
'M0 -4Q29 -6 54 -1Q45 4 0 3Z',
'M0 -4H15L18 -3L23 -4L47 -3L54 0L47 3L23 4L18 3L15 4H0Z',
'M0 -4Q30 -8 54 -6Q43 6 0 3Z',
'M0 -5L12 -7L17 -4L34 -6L54 0L34 6L17 4L12 7L0 5Z',
'M0 -4Q13 -8 24 -5Q40 -2 54 -7Q48 2 39 3Q31 6 17 4L0 6Z',
'M0 -5L15 -9L13 -5L24 -7L45 -5L54 0L45 5L28 6L17 5L0 6Z',
'M0 -6L22 -5L19 -9L33 -5L41 -6L54 0L41 6L33 5L19 9L22 5L0 6Z',
'M0 -4Q11 -14 21 -8L16 -5Q29 -5 36 -10L34 -6Q44 -8 54 -2L44 4L31 6L34 9L13 5L0 6Z',
'M0 -6L22 -6L17 -11L39 -5L54 -2L39 4L17 10L20 5L0 6Z',
'M0 -6L18 -7L16 -10L32 -5L30 -11L54 0L29 10L32 5L17 9L18 5L0 6Z',
'M0 -6L12 -9L20 -6L30 -10L29 -6L47 -7L54 0L47 7L29 6L30 10L20 6L12 9L0 6Z'
];
const fins=[
 'M0 0L4 -4L9 -4L7 0Z',
 'M0 0Q1 -6 10 -8L6 -2L10 -4L7 0Z',
 'M0 0L4 -8L8 -7L11 -2L9 0Z',
 'M0 0Q-1 -6 7 -10Q10 -2 5 0Q11 -4 13 -3L10 1Z',
 'M0 0L2 -7L6 -3L12 -9L10 -2L7 1Z',
 'M0 0Q-4 -9 10 -9Q1 -4 7 -2L13 -6L10 1Z',
 'M0 0L1 -10L6 -6L11 -9L9 -3L14 -3L9 1Z',
 'M0 0L-1 -11L6 -4L12 -12L10 -2L16 -5L11 1Z',
 'M0 0Q-1 -8 8 -12L4 -5Q13 -11 16 -9L10 -2L16 -4L10 1Z',
 'M0 0Q-2 -5 14 -13L6 -5L17 -9L11 -3L16 -4L11 0Z',
 'M0 0L-2 -11L5 -6L14 -14L11 -6L18 -7L9 1Z',
 'M0 0L-2 -7L3 -12L5 -6L17 -14L11 -6L18 -7L10 1Z'
];
function fin(c,g,x,y,a,k=1){
 pos(c,x,y,a,k);
 path(c,fins[g.z],g.base,edge,1.45);
 if(g.z>=3){fill(c,'M1 -.5L3 -5L5 -2L9 -4L6 0Z',g.top);line(c,'M.4 0L6 -1L9 -3',g.dark,1.1)}
 if(g.z>=8)line(c,'M6 -4L10 -7',white,1.1);
 c.restore()
}
function sword(c,g,t,k,r){
 path(c,blades[g.z],g.base,edge,1.7);
 fill(c,g.z===3||g.z===5?'M3 0L47 -3L37 1L3 2Z':'M1 0L52 0L40 2L1 3Z',g.dark);
 line(c,'M9 -1.4L27 -2L42 -1.4',g.top,1.3);
 for(let d of [-1,1]){
  pos(c,4,0,0,1,d);
  if(g.z>=2)fin(c,g,1,-3,0,.7+g.j*.032);
  if(g.z>=7)line(c,'M10 -2L19 -4L29 -2L41 -4',g.top,1.05);
  if(g.z===11)path(c,'M18 -4L26 -7L23 -3L31 -4L37 -2L24 -1Z',white,g.dark,1);
  c.restore()
 }
 jewel(c,g,11,0,.8+g.j*.07);
 if(g.z>=4)jewel(c,g,31,-1,.65);
 if(g.z>=7){shine(c,g,21+(t*14)%24,-1,t,.75+k*.45);flare(c,g,38,-1,t)}
}
function staff(c,g,t,k,r){
 for(let side of [-1,1]){
  pos(c,21,side,0,1,side);
  fin(c,g,0,-4,0,.8+g.j*.046);c.restore()
 }
 pos(c,34+wave(t*4)*1.25,0,.11*wave(t*4),1+.1*k);
 path(c,'M-11 -7L10 -7L15 -2L13 6L-9 7L-6 3L-10 0Z',g.base,edge,1.55);
 path(c,'M-7 -5L9 -5L12 -2L11 4L-7 5Z',g.top,g.dark,.9);
 line(c,'M-5 -3L-5 3M-1 -3L2 2L5 -3L7 2',g.dark,1.45);
 jewel(c,g,10,0,.93);
 if(g.z>=6)shine(c,g,10,1,t,.78);
 flare(c,g,9,0,t);c.restore()
}
function bow(c,g,t,k,r,d){
 path(c,'M-1 0Q6 -12 -13 -23Q-17 -29 -20 -36Q-20 -29 -16 -19Q-3 -12 -5 0Z',g.base,edge,2.6);
 line(c,'M-2 -3Q-3 -16 -12 -20L-16 -26',g.top,1.7);
 fin(c,g,-3,-8,-.57,1+g.j*.055);
 fin(c,g,-18,-27,.01,.83);
 jewel(c,g,-1,-11,1.02);
 if(g.z>=7){shine(c,g,-16,-31,t+2*d,1.12);flare(c,g,-4,-14,t+2*d)}
}
function glove(c,g,t,k,r){
 path(c,'M-6 -7L2 -8L8 -5L10 -2L9 4L4 7L-4 6Z',g.base,edge,1.65);
 fin(c,g,-2,-3,-.15-.22*k, .68+g.j*.035);
 path(c,'M-7 -4L-5 2L2 5L7 1L3 6L-6 5Z',g.top,g.dark,.9);
 line(c,'M5 -5L5 -1M8 -3V1',g.dark,1.25);
 jewel(c,g,-1,-.1,.94);flare(c,g,3,-2,t,.84)
}
function boot(c,g,t,front,rush){
 path(c,'M-6 -8L3 -7L4 -4L10 -4L11 -.5L6 1L-5 1Z',front?g.base:g.dark,edge,1.4);
 fill(c,'M2 -5L4 -3L9 -3L6 -1L3 -1Z',g.top);
 line(c,'M-4 -.1L7 -.1L10 -1',g.top,1);
 if(g.z>=2){
  pos(c,-2,-4,-.2,-1,1);
  fin(c,g,0,0,0,.49+g.j*.03);
  c.restore();jewel(c,g,-1,-4,.53)
 }
 if(g.z>=7&&front){shine(c,g,-5,-6,t,.61);if(rush>.2)flare(c,g,-10,-3,t,.58)}
}
function hem(c,g,t,flutter,coat){
 pos(c,-2,0,flutter*.12,1,coat ? .82 : 1);
 if(g.z>=3){
  path(c,'M-4 -2L-11 5L-17 7L-10 10L-1 7L4 13L11 6L15 8L12 -3Z',g.dark,edge,1.4);
  fill(c,'M-10 4L-1 3L-3 6L-13 8ZM0 3L10 1L4 10ZM10 1L14 6L11 5Z',g.base);
  line(c,'M-12 8L-1 5L4 10L9 5',g.top,1.3)
 }
 path(c,'M-11 -6Q-1 -2 12 -6L11 -1L1 2L-11 -1Z',g.base,edge,1);
 line(c,'M-10 -3L3 0L10 -3',g.top,1.02);
 if(g.z>=7){
  pos(c,-6,-1,flutter*.16,-1,1);fin(c,g,0,-2,-.14,.81);c.restore();
  fin(c,g,10,-2,.36,.63)
 }
 c.restore()
}
function shoulder(c,g,t,flutter,dx,coat){
 pos(c,-9+dx,-11,.04*wave(4*t)+flutter*.1,coat ? .86 : 1);
 if(g.z>=1){
  pos(c,1,0,.01,-1,1);
  fin(c,g,0,-1,.29,.64+g.j*.043);
  c.restore()
 }
 path(c,'M-8 1L-5 -4L3 -4L6 1L2 5L-3 4Z',g.base,edge,1.24);
 fill(c,'M-7 1L-5 -3L2 -3L-1 -1L-5 0Z',g.top);
 if(g.z>=2)jewel(c,g,.7,.7,.73);
 if(g.z>=8)shine(c,g,-3,-2,t,.56);
 c.restore()
}
function pin(c,g,t,flutter){
 pos(c,7,-13,.12*wave(4*t)+flutter*.15);
 path(c,'M-5 -1L0 -4L5 -2L3 2L-1 4Z',g.base,edge,1.13);
 jewel(c,g,.2,-.4,.76);
 c.restore()
}
function jade(c,g,t,flutter){
 pos(c,5,-3,.15*wave(5*t)+flutter*.39);
 line(c,'M0 1L0 9',edge,2);
 line(c,'M0 1L0 9',golden,1);
 if(g.z>3){line(c,'M0 10L-2 15M1 10L1 16M2 10L4 14',g.base,1.4)}
 if(g.z>=8){fin(c,g,1,9,.21,.53);flare(c,g,1,9,t,.68)}
 path(c,'M-4 6Q0 2 4 6Q7 10 0 13Q-7 10 -4 6Z',g.base,edge,1.1);
 jewel(c,g,0,8.5,.79+g.j*.04);
 c.restore()
}
const views=new WeakMap();
function panel(){
 const d=init(s);
 if(!views.has(s))views.set(s,{pose:0,dir:1,lv:0,stop:false,shift:0,style:true,p:null});
 const v=views.get(s),list=s.gear.slots;
 const clock=(v.stop===false?t:v.stop)-v.shift;
 const time=clock%1.54;
 const use=v.lv?list.map(i=>({...i,level:v.lv*5})):list;
 frame('试衣镜','左侧查看上身效果　·　右侧可单独隐藏部件　·　显隐不改变战力');
 box(166,143,524,398,grad(0,143,541,'#152942','#174044','#081621'),'#9c8959',11);
 box(704,143,408,398,'#0d2636','#637988',11);
 txt(v.lv?names[v.lv-1]+' · '+v.lv*5+' 级试穿':'我的装备',189,171,18,v.lv?gold:mint,'left',true);

 c.save();c.beginPath();c.rect(170,189,515,343);c.clip();
 for(let j=0;j<3;j++){c.beginPath();c.arc(428,365,129+j*13,0,Math.PI*2);c.lineWidth=j===1?2:1;c.strokeStyle='#a9bdb833';c.stroke()}
 for(let j=0;j<24;j++)jewelMark(428+142*Math.sin(j*Math.PI/12),365+142*Math.cos(j*Math.PI/12),j%3?2:4);
 for(let j=0;j<25;j++)jewelMark(189+473*((j*.38)%1),488-255*((j*.111+clock*.069)%1),1.3+.67*wave(clock*3+j));
 ellipse(429-v.dir*(s.job===0?56:22),507,91,7,'#060e1c90');
 if(!v.p)v.p={};
 Object.assign(v.p,{mask20:d.mask,items20:use,style:v.style?s.style:null,job:s.job,look:s.look,tier:s.tier,dir:v.dir,rank:list[0].rank,ranks:list.map(i=>i.rank),
   attack:v.pose>1&&time<.98?time/.98:0,combo:0,skill:v.pose===3?2:0,run:v.pose===1});
 const swing=s.job===0&&v.pose>1;
 drawHero(c,429-v.dir*(s.job===0?56:22),504,v.p,clock,swing?2.45:3.04);
 c.restore();
 function jewelMark(x,y,k){pos(c,x,y,0,k);fill(c,'M-1 0L0 -1L1 0L0 1Z','#f7da8f83');c.restore()}
 ['站立','奔跑','普攻','绝招'].forEach((label,i)=>btn(179+i*124,555,116,38,label,()=>{v.pose=i;v.stop=false;v.shift=t},v.pose===i?'gold':'normal',16));
 btn(179,604,116,34,'转身',()=>{v.dir*=-1;v.p=null},'normal',15);
 btn(303,604,116,34,v.stop?'播放':'暂停',()=>{if(v.stop===false)v.stop=t;else{v.shift+=t-v.stop;v.stop=false}},'normal',15);
 btn(427,604,116,34,v.style?'时装 · 开':'时装 · 关',()=>v.style=!v.style,v.style?'jade':'normal',15);
 btn(551,604,116,34,'霓裳阁',()=>openPanel('wardrobe'),'normal',15);
 const labels=['兵器','衣袍','轻靴','玉佩'];
 for(let j=0;j<4;j++){
  const item=list[j],y=R(j),shown=d.mask&(1<<j);
  box(717,y,382,82,shown?'#173747':'#102936',shown?'#5a827d':'#354759',8);
  Gear.icon(c,758,y+40,65,Gear.art(s,item),item.q);
  txt(Gear.label(s,item),799,y+27,16,Gear.quality[item.q],'left',true,sans,0,181);
  txt(item.level+' 级 · '+names[Math.floor((item.level-1)/5)]+' · '+labels[j]+' +'+item.rank,799,y+55,15,muted);
  btn(993,y+21,95,39,shown?'显示中':'已隐藏',()=>{d.mask^=1<<j;save()},shown?'jade':'normal',15)
 }
 function R(j){return 154+j*92}
 center('部位显隐即时保存　·　下方试穿仅供预览',908,520,15,mint);
 for(let j=0;j<12;j++)btn(706+j%6*68,555+Math.floor(j/6)*44,63,38,names[j],()=>{v.lv=j+1;v.p=null},v.lv===j+1?'gold':'normal',15);
 btn(525,153,148,32,'看当前装备',()=>{v.lv=0;v.p=null},'jade',15)
}
window.Costume20={parts,boot,sword,staff,bow,glove,hem,shoulder,pin,jade,init,valid,panel}
})();

