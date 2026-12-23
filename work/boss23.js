/* 桃灯夜行 · 十二守灯人。章节与百鬼楼使用同一套预警、移动和判定。
   战斗状态只挂在当前首领上。所有高度从地面向上量，按角色脚底判定。 */
window.Boss23=(()=>{
'use strict';
const arts=[
 [['桃根破土','离开脚下的桃印'],['惊鹿踏春','跳过鹿角冲锋'],['十里桃林','站进青色花隙']],
 [['寸竹成林','穿过先起的竹节'],['金钟伏地','越过向外的钟波'],['空山合掌','留在两排竹林之间']],
 [['鸦羽钉影','横移躲开羽钉'],['低空掠食','从地面躲过高飞的鸦群'],['百鸦还巢','跳过低飞的领鸦，落地避群鸦']],
 [['莲叶扑水','离开蟾王落点'],['卷舌吞江','跳过伸出的长舌'],['三叠蛙鼓','连跳避开三次扑击']],
 [['盘丝落茧','从茧间穿过'],['地网天罗','先跳地网，再落地'],['织魂梭','躲开交织的飞梭']],
 [['潮头横剪','跳过合拢的双钳'],['蟹步回潮','两次跳过往返浪头'],['沧海分潮','随青色潮眼移动']],
 [['毒尾三刺','横移离开毒尾的落点'],['沙下追魂','离开脚下的翻沙'],['流沙陷阵','跳出向外扩散的毒沙']],
 [['檐下悬冰','从冰锥之间穿过'],['寒风过境','贴地避开风雪'],['霜镜照影','走进暖光，再跳过碎冰']],
 [['赤锤开山','跳过逐段裂开的地火'],['熔炉倾倒','远离熔岩落点'],['铁水涨潮','跳起或登上踏板']],
 [['鹤羽穿云','从交错的飞羽下走过'],['振翅回风','跳过双向风刃'],['九霄落羽','避开三束斜落的鹤羽']],
 [['生死点卯','按顺序避开判印'],['引灯过街','跟随青色灯火'],['阴阳两界','先入灯圈，再走出灯圈']],
 [['血刃拔刀','跳过刀锋'],['将令追斩','避开两次交叉斩击'],['红月赴宴','进阵，出阵，再跳过满月斩']]
];
const hues=['#ff95b0','#c7fc72','#ffe290','#ff97d8','#e699ff','#74edff','#ffbf54','#adfaff','#ff942c','#c6fff6','#68ffc1','#ff6866'];
function start(m,aim=p){
 const z=m.zone,r=m.rage;
 // 半血时完成当前读条，下一回合固定使出绝技。
 const n=r?(m.fury23||0):m.seq,k=r?[2,0,1][n%3]:n%2;
 if(r)m.fury23=n+1;
 const x=clamp(aim.x,32,sc.width-32),o=m.x,d=m.dir;
 const a=m.art23={k,z,r,t:0,events:[],gaps:[],moves:[],end:0,hit:false,dmg:power(m)*(k===2?1.14:.96)};
 m.seq++;m.target=x;m.ty=aim.y;m.pre=o;m.run=false;m.attack=.001;m.mode=6;
 const edge=(v,pad=48)=>clamp(v,pad,sc.width-pad);
 // 命中矩形中心横坐标由 u 平移到 v，下沿高度由 lo 平移到 last。
 const cast=(u,v,w,lo,hi,at=1,dur=.16,last=lo)=>{
   a.events.push({u,v,w,lo,h:hi-lo,at,dur,last});
   a.end=Math.max(a.end,at+dur)
 };
 const pillar=(u,w=60,at=1,dur=.17,h=400)=>cast(u,u,w,0,h,at,dur);
 const low=(u,v,at=1,dur=.76,w=40,h=70)=>cast(u,v,w,0,h,at,dur);
 const drop=(u,v,w,at,dur=.48)=>cast(u,v,w,347,445,at,dur,-28);
 const gap=(u,v,w,at,dur)=>{
   // 两扇幕共用一条移动安全带。两端留足退路，场地边缘也能躲避。
   a.gaps.push({u,v,w,at,dur});
   for(const sign of [-1,1])cast(u+sign*(w+440),v+sign*(w+440),440,0,430,at,dur);
 };
 const move=(u,v,at,dur,jump=0)=>a.moves.push({u,v,at,dur,jump});
 const pair=fn=>{fn(-1);fn(1)};
 // 若安全区会压到边墙，就反向展开，保证全程可走到。
 const side=(dir,w)=>x+dir*w<130||x+dir*w>sc.width-130?-dir:dir;
 const safe=edge(x+157*side(d,157),128),near=edge(x,129),other=edge(near+183*side(-d,190),129);
 const dash=edge(x+d*155),high=r?94:74;
 switch(z){
 case 0:
   if(!k){pillar(x,84,1.14);if(r)pair(i=>pillar(x+i*214,52,1.47))}
   if(k===1){low(o,dash,1,.56,74,high);move(o,dash,1,.56,43)}
   if(k===2)gap(safe,safe,119,1.28,.48);
   break;
 case 1:
   if(!k)for(let i=-2;i<=2;i++)pillar(x+i*d*108,52,1.28+i*.17,r?.45:.24,148);
   if(k===1)pair(i=>low(o,o+i*810,1,.98,40,high));
   if(k===2)pair(i=>{for(let j=0;j<4;j++)pillar(safe+i*(156+j*104),51,1.54-j*.21,.38+j*.21)});
   break;
 case 2:
   if(!k)for(let i=-1;i<=1;i++)drop(x+175*d+i*202,x+i*202,r?55:42,1+i*.1);
   if(k===1)for(let j=0;j<4;j++)cast(x-420*d,x+430*d,64,88+j*49,132+j*49,1+j*.16,1);
   if(k===2){low(x-360*d,x+450*d,.9,.96,58);for(let j=0;j<3;j++)cast(x-360*d,x+440*d,66,83+j*66,139+j*66,1.54+j*.1,.95)}
   break;
 case 3:
   if(!k){move(o,x,.1,.99,200);pillar(x,r?133:106,1.09,.21,123)}
   if(k===1){low(o,dash,1,.44,53,high);low(dash,o,1.56,.51,42,high)}
   if(k===2){
     let prev=o;
     for(let i=0;i<3;i++){
       const to=edge(x+[0,188,-112][i]*d);
       move(prev,to,i?.38+.62*i:.1,i?.62:.9,i?122:177);pillar(to,103,1+.62*i,.11,97);prev=to
     }
   }break;
 case 4:
   if(!k)for(let i=-2;i<=2;i++)pillar(x+i*205,r?64:50,1.02,.67);
   if(k===1){cast(x,x,421,0,68,1,.29);cast(x,x,421,92,445,1.81,.32)}
   if(k===2)pair(i=>{cast(x+i*392,x-i*392,42,0,87,1,1.16,290);cast(x+i*392,x-i*392,42,290,377,1,1.16,0)});
   break;
 case 5:
   if(!k)pair(i=>low(x+i*452,x-i*117,1,.93,66,high));
   if(k===1){low(x-d*341,x+d*292,.93,.65);low(x+d*292,x-d*341,1.87,.82)}
   if(k===2)gap(near,other,93,1.02,1.33);
   break;
 case 6:
   if(!k)for(let i=0;i<3;i++)pillar(x+d*i*124,r?74:61,1+i*.29,.21,192);
   if(k===1){move(o,x,.47,.79,-63);pillar(x,98,1.26,.33,240)}
   if(k===2)for(let i=0;i<=5;i++)for(let sign of (i?[-1,1]:[1]))pillar(x+sign*92*i,46,.98+i*.13,.48,82);
   break;
 case 7:
   if(!k)for(let i=-2;i<=2;i++)drop(x+i*183,x+i*183,r?59:42,1.06+.19*(i&1),.37);
   if(k===1)cast(x-d*500,x+d*500,178,81,413,1,1.13);
   if(k===2){gap(safe,safe,105,1.07,.31);low(safe-385*d,safe+410*d,1.71,.85,54)}
   break;
 case 8:
   if(!k)for(let i=-2;i<=3;i++)pillar(x+i*d*138,69,1.27+i*.16,.26,high);
   if(k===1){pillar(x,109,1.19,r?1.08:.79,214);drop(o,x,41,.85,.37)}
   if(k===2){pillar(x,820,1.23,.41,79);pair(i=>pillar(x+260*i,60,1.87,.25))}
   break;
 case 9:
   if(!k)pair(i=>cast(x+480*i,x-445*i,48,66,133,1,.92,282));
   if(k===1)pair(i=>low(x+i*400,x-i*400,1,.96,45,high));
   if(k===2)for(let i=-1;i<=1;i++)drop(x+300*d+i*216,x+i*216,56,1.26+i*.26,.52);
   break;
 case 10:
   if(!k)for(let i=0;i<3;i++)pillar(x+[0,205,-205][i]*d,73,1+i*.41,.24);
   if(k===1)gap(near,edge(near+side(d,240)*235,130),113,1.05,1.34);
   if(k===2){gap(safe,safe,118,1.1,.24);pillar(safe,112,2.19,.16)}
   break;
 case 11:
   if(!k){low(o,dash,.95,.37,87,94);move(o,dash,.95,.37);if(r){low(dash,o,1.94,.37,80,86);move(dash,o,1.94,.37)}}
   if(k===1)pair(i=>drop(x+320*i,x,72,i<0?.89:1.36,.41));
   if(k===2){gap(safe,safe,116,1.01,.17);pillar(safe,127,2,.16);pillar(x,830,2.96,.27,93)}
   break;
 }
 a.first=Math.min(...a.events.map(e=>e.at));m.wind=a.first/.66;
 sound('warn',z%5)
}
function phase(e,t){return clamp((t-e.at)/e.dur,0,1)}
function pose(e,t){
 const q=phase(e,t);
 return {x:e.u+(e.v-e.u)*q,y:e.lo+(e.last-e.lo)*q}
}
function step(m,dt){
 const a=m.art23,old=a.t,t=a.t+=dt;
 m.attack=t<a.first?.66*t/a.first:.66+.33*clamp((t-a.first)/(a.end+.16-a.first),0,1);
 for(const v of a.moves)if(t>=v.at){
   const q=phase(v,t);
   m.x=v.u+(v.v-v.u)*q;m.y=G-v.jump*Math.sin(q*Math.PI);m.dir=v.v>=v.u?1:-1
 }
 for(const e of a.events){
   if(t<e.at||old>e.at+e.dur)continue;
   const v=pose(e,t);
   if(old<e.at){
     if(!a.cue||t-a.cue>.22){sound('cast',a.z%4);a.cue=t}
     if(Math.abs(v.x-sc.cam-640)<790)burst(v.x,G-v.y-12,hues[a.z],8,135)
   }
   if(!a.hit&&p.ifr<=0&&p.dashTm<=0&&Math.abs(v.x-p.x)<=e.w&&G-p.y>=v.y-.1&&G-p.y<=v.y+e.h){
     a.hit=true;injure(a.dmg,p.x<v.x?-1:1)
   }
 }
 if(t>=a.end+.19){
   m.art23=null;m.attack=0;m.y=G;m.cd=m.rage?.44:.69
 }
}
const seals=[
 'M0 17L-6 6Q-22 9 -18 -11L-14 -16L-4 -10Q-10 -18 0 -24Q10 -18 4 -10L14 -16L18 -11Q22 9 6 6Z M-3 -4L0 -8L4 -4L0 1Z',
 'M-4 18L-3 3Q-19 1 -21 -13Q-6 -9 -3 -4L-4 -21L5 -19L3 3Q10 -10 21 -9Q15 4 3 7L4 18Z',
 'M-22 -18L-5 -11L0 -15L8 -10L23 -17L14 -4L9 -5L5 1L1 15L-6 1L-13 0L-11 -4Z',
 'M0 15Q-23 8 -21 -9L-9 -5L0 -22L9 -5L21 -9Q23 8 0 15Z M0 8L-5 -1L0 -10L5 -1Z',
 'M0 -22L8 -11L20 -17L17 -3L22 11L10 6L0 21L-10 6L-22 11L-17 -3L-20 -17L-8 -11Z M0 -13L-7 0L0 11L7 0Z',
 'M-18 -18Q-24 6 -8 9L-11 16L8 16L6 7Q25 2 13 -22L4 -5L0 -11L-5 -4Z',
 'M-17 10Q-25 -18 2 -20Q24 -17 17 2L21 14L1 8L14 -5Q8 -16 -4 -9L0 2L-10 0L-5 19Z',
 'M0 -24L4 -8L19 -12L8 0L19 12L4 8L0 24L-4 8L-19 12L-8 0L-19 -12L-4 -8Z',
 'M-2 -23Q12 -15 9 -4L17 -12Q26 9 1 19Q-22 15 -17 -10L-9 -4Z M0 14Q10 10 0 -4Q-9 10 0 14Z',
 'M-16 21L-11 9Q-19 -10 17 -23L13 -5L4 -3L11 -1L-2 9L-8 9Z',
 'M-10 -19L10 -19L8 -14Q24 -4 10 11L7 11L8 17L-8 17L-7 11Q-22 -1 -8 -14Z M-4 -12L0 10L5 -12Z',
 'M-18 -13Q-6 3 4 -18L2 -8L20 -16L13 -2L9 13L0 20L-11 11L-12 0Z M-9 -4L-7 4L-2 5Z M9 -4L2 5L7 4Z'
].map(s=>new Path2D(s));
function stamp(g,z,x,y,size,col,rot=0){
 g.save();g.translate(x,y);g.rotate(rot);g.scale(size,size);
 g.lineJoin='round';g.lineWidth=5;g.strokeStyle='#33162e';g.stroke(seals[z]);
 g.lineWidth=1.9;g.strokeStyle='#fff3bc';g.fillStyle=col;g.fill(seals[z],'evenodd');g.stroke(seals[z]);g.restore()
}
// 各章法相。图形按判定宽高缩放，不做整屏闪烁，窄招式仍保留地线。
const emblems=[
 'M-27 0L-10 -25L-24 -46L-8 -40L-20 -64L-10 -61L-3 -87L4 -100L2 -72L21 -82L3 -52L11 -37L27 -48L14 -23L23 0Z',
 'M-13 0L-11 -78L4 -100L12 -72L14 0Z M-12 -55Q-35 -55 -31 -70Z M10 -30Q29 -47 31 -41Z',
 'M-33 -85L-9 -70L0 -87L10 -70L32 -100L23 -44L12 -51L0 -1L-15 -55L-24 -43Z',
 'M-30 -2Q-41 -42 -22 -73L-15 -35Q5 -68 0 -100Q27 -85 13 -35L29 -58L32 -1Z',
 'M0 -100L24 -77L31 -34L17 -8L0 0L-16 -9L-30 -34L-24 -77Z M0 -84L-19 -54L0 -15L19 -54Z',
 'M-15 0L-11 -21Q-38 -42 -29 -100L-11 -70L0 -40L12 -73L19 -56L28 -93Q39 -49 15 -24L18 0Z',
 'M-17 0L-26 -33L-13 -27L-19 -68L-9 -57L-2 -100L11 -75L4 -69L21 -50L13 -33L27 -39L17 0Z',
 'M0 0L-18 -38L-9 -36L-30 -89L-13 -84L-8 -100L16 -94L30 -89L14 -26Z',
 'M-31 0Q-34 -25 -26 -75L-17 -49Q-8 -84 -15 -100Q6 -95 12 -49L19 -78L31 -24L25 0Z',
 'M-32 -4L-24 -21L-25 -55L-17 -51Q-17 -82 31 -100L23 -54L7 -48L18 -38L-17 -19Z',
 'M-3 -100L3 -100L3 -81L16 -81L16 -74Q40 -53 14 -26L14 -20L4 -20L3 -2L-4 -2L-4 -20L-14 -20L-14 -26Q-40 -53 -16 -74L-16 -81L-3 -81Z',
 'M-29 0L-8 -28L-26 -31L-24 -36L-9 -37L-9 -82L12 -100L8 -37L25 -35L24 -29L7 -28L22 0Z'
].map(s=>new Path2D(s));
function crest(g,z,x,y,w,h,f,r,flip){
 g.save();g.translate(x,y);g.scale((flip?-1:1)*w/35,h/100);
 const blade=grad(0,-100,0,'#fff9dc',f+'52');blade.addColorStop(.26,f);blade.addColorStop(.68,f+'c8');
 g.lineJoin='round';g.fillStyle=blade;g.fill(emblems[z],'evenodd');
 g.strokeStyle='#511a42';g.lineWidth=2.4;g.stroke(emblems[z]);g.strokeStyle='#fff0bd';g.lineWidth=1.15;g.stroke(emblems[z]);
 if(z===1)for(let j=0;j<4;j++)line(-14,-17-j*19,14,-17-j*19,'#fff4cb',2);
 if(z===4)for(let j=0;j<4;j++)for(let i of [-1,1])line(22*i,-18-j*15,-22*i,-34-j*15,f,1.4);
 if(z===10)for(let j=0;j<4;j++)line(-15+j*10,-66,-15+j*10,-33,'#17375866',2.6);
 g.restore()
}
function area(g,a,e){
 const t=a.t,delta=e.at-t;
 if(delta>1.35||delta<-e.dur-.11)return;
 if(a.gaps.length&&e.at>a.first&&t<a.gaps[0].at+a.gaps[0].dur)return;
 const v=pose(e,t),x=v.x,y=G-v.y,w=e.w,h=e.h;
 const dx=e.v-e.u,dy=e.lo-e.last,F=hues[a.z],active=delta<=0,fade=clamp((delta+e.dur+.11)/.11,0,1);
 const prog=clamp(1-delta,0,1),top=y-h;
 g.save();g.globalAlpha*=fade;
 if(!active&&(dx||dy)&&w<400){
   const x1=x+dx,y1=y+dy,angle=Math.atan2(dy,dx),py=y-h*.5;
   line(x,py,x1,py+dy,'#56122eba',7);
   g.setLineDash([11,6]);g.lineDashOffset=-t*38;line(x,py,x1,py+dy,'#ffcd8a',2.8);g.setLineDash([]);
   g.save();g.translate(x1,py+dy);g.rotate(angle);
   line(-19,-9,0,0,'#ffdf98',4);line(-19,9,0,0,'#ffdf98',4);g.restore();
   if(dy>0&&y1>=G)ellipse(x1,G-5,w,10,'#ff59349c')
 }
 if(x+w>=sc.cam-35&&x-w<=sc.cam+1315){
   const py=clamp(top+25,194,535);
   if(!active){
     const stripe=grad(x,top,y,'#fd39431e','#ff42355e');
     rect(x-w,top,2*w,h,stripe);
     for(const i of [-1,1])line(x+w*i,y,x+w*i,top,'#ff8a6ab0',1.7);
     rect(x-w,y-6,2*w,6,'#992540');rect(x-w*prog,y-6,2*w*prog,4,'#ffda82');
     if(w<190){
       ellipse(x,py,22,22,'#301329df');
       g.beginPath();g.arc(x,py,21,-Math.PI/2,Math.PI*(2*prog-.5));g.lineWidth=3;g.strokeStyle='#ffcb75';g.stroke();
       stamp(g,a.z,x,py,.65+.09*prog,F)
     }
   }else{
     const r=phase(e,t);
     rect(x-w,top,2*w,h,grad(x,top,y,F+'73','#ff461575'));
     for(const i of [-1,1])line(x+w*i,y,x+w*i,top,F,3);
     line(x-w,y-3,x+w,y-3,'#fff1ba',5);
     if((dx||dy)&&w<400){
       const theta=Math.atan2(dy,dx),px=y-h*.5;
       g.save();g.translate(x,px);g.rotate(theta);
       for(let j=-2;j<=2;j++){
         const l=Math.min(145,Math.hypot(dx,dy)*r);
         line(-l,j*12,14,j*8,F+'68',9);line(-l*.84,j*12,12,j*8,'#fff4c1',2)
       }
       g.restore()
     }
     const n=Math.max(1,Math.round(w/44));
     for(let j=0;j<n;j++){
       let xx=x+w*((2*j+1)/n-1);
       if(xx<sc.cam-49||xx>sc.cam+1329)continue;
       const wide=w>=400;
       crest(g,a.z,xx,y,w/n,h,F,r,j%2);
       if(!wide||j%3===1)stamp(g,a.z,xx,y-h*.47,.95+.21*Math.sin(Math.PI*r),F,Math.sin(r*6+j)*.13)
     }
   }
 }
 g.restore()
}
function draw(g){
 for(const m of sc.mobs){
   const a=m.art23;if(!a||m.hp<=0)continue;
   g.save();
   for(const e of a.events)area(g,a,e);
   for(const q of a.gaps)if(a.t<=q.at+q.dur){
     const x=q.u+(q.v-q.u)*phase(q,a.t);
     rect(x-q.w,G-395,2*q.w,395,grad(x,G-395,G,'#75ffd800','#75ffd852'));
     for(const i of [-1,1])line(x+i*q.w,G,x+i*q.w,G-380,'#81ffcf',4);
     banner(q.v===q.u?'安全':q.v>q.u?'跟随 →':'← 跟随',x,G-325,'#8affdd',16)
   }
   // 场景坐标转回固定读条，避免远离首领时看不见招式名。
   g.translate(sc.cam,-sc.lift);
   const [name,help]=arts[a.z][a.k],F=hues[a.z],rem=a.events.reduce((acc,e)=>e.at>a.t?Math.min(acc,e.at-a.t):acc,Infinity);
   const prev=a.events.reduce((n,e)=>e.at<=a.t?Math.max(n,e.at):n,0);
   const progress=rem===Infinity?1:clamp((a.t-prev)/(a.t+rem-prev),0,1);
   box(416,123,448,47,'#09182cf2',a.r?'#ff8667':'#d3ae69',8);
   stamp(g,a.z,441,146,.82,F);
   txt((a.r?'怒 · ':'')+name,468,144,18,F,'left',true,sans,0,109);
   txt(help,589,144,16,'#fff6d8','left',true,sans,0,197);
   txt(rem===Infinity?'出招':(Math.ceil(rem*10)/10).toFixed(1)+' 秒',847,144,16,'#ffe9a5','right',true);
   rect(468,161,379,3,'#52516c');rect(468,161,379*progress,3,F);
   g.restore()
 }
}
return Object.freeze({start,step,draw})
})();
