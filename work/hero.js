// 桃灯夜行 · 人物与白狐。局部坐标原点为脚下，角色朝右。
(()=>{
'use strict';
const {sin,cos,min,max,PI,atan2,hypot}=Math, clamp=n=>max(0,min(1,n)),mix=(a,b,f)=>a+(b-a)*f;
const ink='#201522',sepia='#713c2e',bronze='#995026',gold='#ffca53',ivory='#fff2cd',red='#ec3027',
 skin='#ffcf9f',russet='#e68961',hair='#201c28',lock='#443133',boot='#342637';
const coats=[['#0b4851','#198775','#65d3a4','#b6ffec'],['#443068','#8851af','#efa2fa','#ffcd6a'],['#15386d','#298bbb','#8de2ff','#7ffcff'],['#7c242a','#cd4725','#ff9134','#ffef95']];
// 衣橱索引固定，零号位由创建角色时的外观和职业决定。
const styles={
 hair:['原发式','乌墨散发','丹枫短发','雪绒双尾','桃花辫','青鸾髻','流金卷','月华长发'],
 face:['原面容','杏眼桃腮','笑眼弯弯','赤瞳战纹','青玉镜','狸猫妆'],
 coat:['原衣装','锦绣唐衫','霜羽大氅','金鳞战甲','竹叶衫','飞鱼劲装','百花裙','玄星法袍'],
 hat:['原头饰','青竹笠','白狐耳','锦鲤帽','墨玉官帽','桂兔冠','红莲花簪','星辉帝冠'],
 back:['原背饰','青竹书篓','醉仙葫','流云披风','团锦扇','冰凰羽翼'],
 dye:['原色','绯红','金橘','明黄','竹青','湖蓝','藤紫','桃粉'],
 weapon:['原兵器','青竹玉','朱雀翎','寒冰棱','桃花枝','天河龙纹']
};
const dyes=[null,['#721932','#e63544','#ff9e6f'],['#8a351e','#ef9040','#ffe498'],['#9a5421','#ffcd4b','#fffad5'],['#12454c','#29b280','#c4ff99'],['#19396a','#299ada','#aff8ff'],['#341957','#9250cf','#f1b3ff'],['#812647','#ea639d','#ffe2e9']];
window.FashionArt={names:styles,colors:dyes.map(x=>x?x[1]:'#c4ac83')};
function wardrobe(s){
 if(!s)return null;
 const result={};let n=0;
 for(const key in styles){const v=s[key];n+=result[key]=Number.isInteger(v)&&v>0&&v<styles[key].length?v:0}
 return n?result:null
}
const paths=new Map();
let c;
function start(ctx,x,y,dir,s) {
 c=ctx;c.save();c.translate(x,y);c.scale((dir<0?-1:1)*s,s); c.lineJoin=c.lineCap='round';
}
function local(x=0,y=0,a=0,k=1,v=k){c.save();c.translate(x,y);if(a)c.rotate(a);if(k!==1||v!==1)c.scale(k,v)}
function end(){c.restore()}
function paint(p,f,s,w){if(f){c.fillStyle=f;p?c.fill(p):c.fill()}if(s){c.lineWidth=w;c.strokeStyle=s;p?c.stroke(p):c.stroke()}}
function D(a,f,s=ink,w=1.6){let p=paths.get(a);if(!p){p=new Path2D(a);paths.set(a,p)}paint(p,f,s,w)}
function F(a,f){D(a,f,null)}
function L(a,s=ink,w=1){D(a,null,s,w)}
function oval(x,y,w,h,f,s=null,d=1.3,a=0){c.beginPath();c.ellipse(x,y,w,h,a,0,2*PI);paint(null,f,s,d)}
function grad(y,z,...cols){const g=c.createLinearGradient(0,y,0,z);cols.forEach((color,i)=>g.addColorStop(i/(cols.length-1),color));return g}
function bar(x,y,X,Y,w,s){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);paint(null,null,s,w)}
function glow(x,y,r,col){const a=c.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,col+'e0');a.addColorStop(.35,col+'64');a.addColorStop(1,col+'00');oval(x,y,r,r,a)}
function star(x,y,r,color=ivory){local(x,y,0,r);F('M0 -1 Q.06 -.07 .8 0 Q.06 .07 0 1 Q-.06 .07 -.8 0 Q-.06 -.07 0 -1Z',color);end()}
function tassel(x,y,a,col=red,k=1) {local(x,y,a,k);bar(0,0,0,4,1.4,ink);oval(0,3,2.1,2.1,gold,sepia,.8);D('M-1 5 Q-1 9 -3 14 L0 13 L2 15 Q3 11 1 5Z',col,sepia,.7);L('M-.5 6L-1 12','#ffb469',.9);end()}
// 后抛的发带和围巾。沿长度分段求风摆，相位差产生传递的波峰。
function ribbon(x,y,len,w,fall,t,colour=red,shade='#a41e23',r=0,clock=0) {
 const edge=(f,k)=>[x-len*f,y+fall*f+sin(t-7*f)*w*f*.72+sin(t*.61-3*f)*w*.44*f+k*w*(1-.55*f)*.5];
 c.beginPath(); c.moveTo(...edge(0,-1));
 for(let i=1;i<=12;i++)c.lineTo(...edge(i/12,-1));
 c.lineTo(...edge(.89,0));for(let i=12;i>=0;i--)c.lineTo(...edge(i/12,1));c.closePath();paint(null,colour,ink,1.1);
 c.beginPath(); c.moveTo(...edge(0,.42));for(let i=1;i<12;i++)c.lineTo(...edge(i/12,.42));paint(null,null,shade,w*.24);
 c.beginPath(); c.moveTo(...edge(.1,-.6));for(let i=2;i<10;i++)c.lineTo(...edge(i/12,-.6));paint(null,null,'#ffbe77',.8);
 if(r){
  if(r>=3){
   c.beginPath();c.moveTo(...edge(.15,-.45));
   for(let i=3;i<=12;i++)c.lineTo(...edge(i/12,-.45));
   paint(null,null,flow(r,clock,x,y,x-len,y+fall),.85+r*.07)
  }
  const u=cycle(.68*clock+.16);
  ember(...edge(.24+.74*u,-.5),2+r*.26,fire(r,clock,u),sin(u*PI),.1,r>=4)
 }
}
function eye(x,y,t,mood=0,rx=1,dir=1,col='#bf5920') {
 const intense=mood>=3;
 local(x,y,dir*(intense?.16:.05),rx*dir,mood===4?.71:intense?.88:1);
 if(mood===2||!intense&&t%4.4<.115){
  L(mood===2?'M-4 -3L3 0L-4 2':'M-4 1Q0 3.5 4 0',ink,1.65);
 }else{
  F('M-5 -3Q.5 -6 4 -1 Q4 5 0 5 Q-5 5 -5 -3','#fff9eb');
  oval(.3,.65,3.48,4.8,grad(-1.2,4,ink,col),ink,1);
  oval(.5+(intense?.5*dir:0),-.15,intense?1.62:1.86,3.1,ink);
  oval(-.95,-1.25,1.4,1.4,'white');oval(1.5,3.5,1.06,.77,'#fff482');oval(2.2,.96,.58,.58,ivory);
  F(intense?'M-7 -6L5 -2L5 .5L-6 -2L-4 -3Z':mood===0?'M-6 -5Q-3 -6 4 -3L5 -.5Q-2 -3 -5 -1L-4 -2Z':'M-6 -5Q.5 -6 5 -1 Q-2 -3 -4 0L-4 -2Z',ink);
 }
 end();
}
function blush(x,y,w=4){oval(x,y,w,1.95,'#fa664b7e');bar(x-1.7,y+.6,x-.8,y-.7,.7,'#db594b');bar(x+.4,y+.8,x+1.3,y-.5,.7,'#db594b')}
// 走阴时，长发和焰尾都从脑后同一个发结摆动。反向牵引模拟跑动与出招时的惯性。
const blueFire='#4feaff',ice='#d2ffff',night='#131c4b';
function wisp(x,y,s,t,a){
 local(x,y,a+.14*sin(t*7),s,s*(1+.12*sin(t*11)));
 glow(0,-4,14,'#22bfff');
 D('M-1 2Q-7 0-6 -8L-3 -6Q-5 -11 0 -18Q-2 -12 4 -8Q4 -12 6 -13Q4 -9 6 -6Q7 1 -1 2Z',grad(-18,1,'#244ab9','#1082f8',blueFire),blueFire,1.15);
 F('M0 1Q-4 0 -4 -5L-1 -3L0 -10Q7 0 0 1Z',ice);end()
}
function spectreHair(t,rush,after,tilt) {
 glow(-5,-19,55,'#4d9eff');
 local(-11,-33,-tilt*.4+.05*sin(t*4));
 const back=45+20*rush+10*after, drop=39-34*rush-14*after;
 // 发梢保持独立曲率，根部不随飘带拉伸。
 for(let i=0;i<4;i++){
  const f=i/3,len=back*(.66+.33*sin(f*2.6))+(i%2)*4;
  const tip=drop+17-30*f+sin(t*5+i*1.5)*6;
  const m=tip*.43+8*cos(t*3.3-i*1.66);
  c.beginPath();c.moveTo(5,-5);
  c.bezierCurveTo(-18,-20+7*(1-f),-len*.58,m+7,-len,tip-9);
  c.quadraticCurveTo(-len+2,tip-3,-len+12,tip-4);
  c.lineTo(-len+6,tip-1);
  c.bezierCurveTo(-len*.55,tip+1,-24,10,3,15);
  c.closePath();paint(null,grad(-9,tip,night,'#284087','#146aaa'),i===3?blueFire:'#101c4b',1.5);
  c.beginPath();c.moveTo(-5,0);
  c.bezierCurveTo(-24,-6,-len*.64,m+11,-len+10,tip-5);
  paint(null,null,i===3?ice:'#2cd1ff',1.3)
 }
 wisp(-back*.65,drop+9+sin(t*4)*3,.63,t-.32,-.91);
 wisp(-back*.93,drop-15+cos(t*5)*5,.72,t+.72,-.72);
 wisp(-18,-4,.86,t,-.51);
 end()
}
function spiritMask(t,mood) {
 // 御火白傩面，右眼保留本来神态。
 local(-16,-23,-.18);
 D('M-5 -3Q-10 -9 -6 -18Q-6 -10 4 -8L7 -1L0 5Z',grad(-16,0,ivory,gold,'#b85a21'),ink,1.35);
 L('M-6 -13Q-5 -8 1 -6',ivory,1.15);end();
 D('M-13 -9L-19 -18L-15 -17L-21 -28Q-13 -23 -7 -24L7 -20L10 -12L7 -5L1 -4L-6 0L-6 -5Z',grad(-25,-3,'#7fbad5','#faffff','#fff4dc','#add9e2'),ink,1.5);
 F('M-16 -21Q-7 -18 3 -19L-3 -17L-8 -17Z M-12 -9L-6 -10L1 -7L-6 -8L-4 -6Z','#bc2334');
 D('M-8 -17Q-2 -16 6 -11Q-1 -5 -5 -12Z','#10102d','#731c3d',.8);
 glow(.6,-11.6,9,'#ffb800');
 F('M-4 -14L5 -11Q-1 -7 -4 -14Z','#ffdb18');
 oval(1,-11.3,.7,1.9,ink);oval(-1,-12.2,1,.75,'white');
 L('M-14 -16L-9 -13L-13 -12','#237ab2',1.45);
 D('M7 -13L2 -21L4 -19L6 -29L12 -20Z','#bf1828',gold,1);
 F('M7 -16L6 -23L9 -20Z','#fffbc0');
 if(mood!==2&&(t+.3)%4.4>=.115){
  oval(16.4,-11.9,2.48,3.68,grad(-15,-9,'#df4b0b','#ffd136','#fffe92'));
  oval(16.9,-12,.84,2.67,ink);oval(15.5,-13.2,.8,.86,ivory)
 }
 F('M16 -6L22 -11L20 -7Z M16 -4L20 -6L18 -4Z','#c92d21');
 L('M-20 -26L-15 -21L-12 -22M-10 -22L-8 -24',ice,1.15);
 tassel(-14,-11,.3+.26*sin(5*t),blueFire,.81);
}
// 装束沿用职业兵器和上衣配色，另配发式、发饰、披帛和腰饰。
const outfits=[
 [red,'#a41e23','#ff9b58'],['#fa4d84','#9b1c51','#ffcfb2'],
 ['#265ac5','#223473','#75e5ff'],['#8643d2','#431660','#f3afff']
];
function longPony(t,rush,after,tilt){
 local(-10,-39,.72*rush+.23*after-.18*tilt+.08*sin(4*t));
 D('M4 1C-19 -19 -29 0 -25 14Q-22 30 -38 31Q-33 34 -28 33Q-33 43 -42 41Q-31 53 -18 41Q-14 40 -14 34Q-11 41 -15 47Q-1 39 -10 21Q-14 6 4 5Z',grad(-6,45,'#8242ba','#371d63','#9a51c9'),ink,1.9);
 F('M-2 -2Q-25 -13 -22 15Q-16 6 -15 9L-15 5L-10 8Q-10 1 -2 -2ZM-23 21Q-20 42 -36 42Q-25 46 -17 31Z','#af63e3');
 L('M-22 6L-20 1 M-18 3L-15 0 M-35 42Q-28 43 -25 40','#ffd2fa',1.35);
 ribbon(-2,0,21,4,15,t*7,'#f6b754','#eb6150');end()
}
// 五种新面容独立于刘海。眨眼、受击和蓄势在同一组局部坐标中绘制。
function features(face,t,mood,look){
 if(!face){
  if(look){
   const twin=look===1,white=look===2;
   blush(-5,-6.5);blush(19,-6.7,2.55);
   const colour=twin?'#d0224e':white?'#1f8ec5':'#b741d4';
   eye(0,-11.8,t+.3,mood>=2?mood:white?0:1,1.02,1,colour);
   eye(16.2,-12,t+.3,mood>=2?mood:white?0:1,.8,-1,colour);
   if(white)L('M-6 -19L4 -16M12 -16L19 -19','#5f5265',1.8);
   else L('M-6 -16Q-1 -20 4 -16 M12 -16Q16 -20 19 -17M-6 -13L-7 -15M20 -13L21 -15',ink,1.25);
   if(mood===2)L('M4 -4Q8 -6 11 -4',sepia,1.3);
   else if(mood===4)L('M5 -4L10 -5',ink,1.3);
   else if(mood===5)D('M3 -5Q9 -4 12 -7Q12 -3 6 -2Z',ivory,ink,1.05);
   else if(mood===3)D('M4 -6L11 -7Q11 -1 6 -2Z','#d94438',ink,1.14);
   else if(twin)D('M4 -5Q7 -4 11 -6Q8 0 4 -5Z','#e55450',sepia,.97);
   else L('M5 -5Q8 -2 11 -5.5',sepia,1.1);
  }else{
   blush(-5,-6.4);blush(19,-7,2.5);
   eye(1,-12.1,t+.3,mood);eye(16.4,-12.6,t+.3,mood,.75,-1);
   L('M-5 -21 L5 -17.3M12.5 -17.3L19 -21',ink,1.8);
   if(mood===2){L('M6 -3 Q8 -5 11 -4',ink,1.2)}
   else if(mood===3){D('M5 -6Q9 -5 13 -7 Q12 -1 8 -2Z','#c52a2c',ink,1.14);L('M7 -5.3L11.4 -5.8',ivory,1.12)}
   else if(mood===4){L('M6 -4L11 -5',ink,1.32)}
   else if(mood===5){D('M4 -5Q10 -4 13 -7Q13 -3 7 -2Z',ivory,ink,1.1);L('M7 -5L7 -4',sepia,.9)}
   else {L('M6 -5 Q8 -2.3 12 -5.7',sepia,1.12)}
  }
  return
 }
 const eyes=['#cb7425','#48a7d8','#cd6541','#ef361f','#068780','#ac4826'];
 const smile=face===2&&mood<2,sharp=face===3,cat=face===5;
 const iris=eyes[face];
 const f=face===1?1.14:sharp?.88:1;
 if(!sharp){blush(-5,-6.7);blush(18,-6.5,2.4)}
 if(smile){
  L('M-5 -10Q0 -17 4 -10M12 -10Q16 -16 20 -10',ink,2.25);
  L('M-6 -12L-8 -13M20 -12L22 -13',ink,1.3)
 }else{
  local(0,-12,0,1,f);
  const state=mood>=2?mood:sharp?4:1;
  eye(.1,0,t+.31,state,f,1,iris);eye(16,-.3,t+.31,state,.78*f,-1,iris);
  end()
 }
 L(sharp?'M-7 -19L4 -15 M12 -15L20 -19':'M-5 -17Q-2 -20 3 -17 M12 -17Q17 -20 19 -17',sharp?ink:sepia,sharp?1.85:1.12);
 if(face===1){
  F('M-8 -14L-6 -12L-3 -14L-4 -17Z M20 -14L22 -15L20 -12Z',ink);
  blossom(-8,-6,.42)
 }
 if(face===3)F('M-8 -15L-4 -8L-8 -4L-6 -9L-10 -10ZM-3 -7L-1 -6L-5 -2ZM17 -5L22 -11L19 -5Z','#d73725');
 if(face===4){
  for(let x of [0,16]){
   oval(x,-11.5,x?5.7:6.7,6.1,'#4bfae845',ink,1.45);
   oval(x,-11.5,x?5.1:6.1,5.5,null,'#67eed5',.93);
   bar(x-3,-12,x,-15,1.4,ivory)
  }
  L('M-7 -13L-11 -14M6 -12L10 -12',ink,1.4)
 }
 if(cat){
  F('M-11 -12L-4 -9L-10 -8L-3 -6L-10 -5Z M18 -7L23 -11L21 -7L23 -6L17 -5Z M6 -17L9 -21L11 -16L9 -14Z','#cc3928');
  L('M-5 -8L-10 -9 M-4 -6L-10 -6 M18 -7L21 -8',ivory,1.1);
  oval(8,-7,1.5,1.2,ink)
 }
 if(mood===2||mood===4)L('M5 -4Q9 -5 11 -4',ink,1.1);
 else if(cat&&mood!==3)L('M4 -5Q7 -2 8 -6Q10 -3 13 -6',sepia,1.12);
 else if(mood===3||smile)D('M3 -6Q8 -4 12 -7Q9 1 5 -3Z','#fa6161',ink,1.22);
 else if(sharp||mood===5)D('M4 -5Q9 -4 13 -7Q11 -2 6 -3Z',ivory,ink,1.1);
 else L('M5 -5Q8 -2 12 -6',sepia,1.09)
}
const tresses=[null,['#171728','#39304a','#746881'],['#591d24','#bd3626','#ff9761'],['#8882ae','#e0dfed','#fffde4'],['#75294e','#ed78a5','#ffcfbf'],['#13324b','#187682','#71ebc8'],['#9c4b22','#eaa443','#ffedaa'],['#39377c','#8799ec','#e4f8ff']];
function hairFall(h,t,rush,k){
 const [lo,md,hi]=tresses[h];
 if(h===3||h===4)for(let d of [1,-1]){
  local(17*d,-28,(d===1?-.21:.55)+.12*sin(t*5+d)+rush*.55+k*.28,d,1);
  if(h===3){
   D('M0 1Q13 -9 13 13Q12 23 20 23Q18 28 12 28Q15 33 19 33Q-4 42 1 8Z',grad(0,36,hi,md,lo),ink,2);
   F('M3 4Q8 1 10 11L7 9L8 16Q2 14 3 4',hi);L('M4 29Q12 33 14 29',md,1.5)
  }else{
   for(let i=0;i<5;i++){
    local(2+i*.88,5+i*6.4,.38*(i%2?1:-1),1-i*.058);
    D('M0 -6Q12 0 0 7Q-10 0 0 -6Z',grad(-6,5,hi,md,lo),ink,1.5);
    L('M-2 -1L0 -3',hi,1.5);end()
   }
   blossom(7,36,.96)
  }
  end()
 }
 if(h===1||h===7||h===5){
  local(-10,-31,.14+.11*sin(3*t)+.75*rush+.24*k,1,h===5?.82:1);
  D('M10 0Q-12 -8 -15 16Q-23 40 -35 34Q-34 40 -24 42L-32 47Q-21 51 -9 43L-15 50Q1 49 5 31L10 41L14 19Z',grad(-3,49,hi,md,lo),ink,1.9);
  L('M-14 24Q-18 38 -26 37 M-9 28Q-10 41 -18 43',hi,1.5);
  if(h===7)L('M-7 21Q-7 38 -23 48',ice,1.9);end()
 }
}
function newHair(h,face,look,mood,t,rush,hat){
 const [lo,md,hi]=tresses[h];
 const fill=grad(-42,-11,hi,md,lo);
 if(!hat&&h===5){
  local(-6,-38,.08*sin(3*t));oval(0,-8,12,10,fill,ink,1.9);
  L('M-8 -8Q-7 -16 5 -14M-9 -11L7 -8',hi,1.4);bar(-14,-2,17,-9,2.4,gold);
  blossom(-13,-3,1);end()
 }
 if(h===6)for(let i=0;i<6;i++){
  local(i<3?-20:17,-10-(i%3)*10);
  oval(0,0,9.4,9.4,grad(-10,9,hi,md,lo),ink,1.65);L('M-4 -3Q3 -8 5 -1Q6 5 1 4',hi,1.5);end()
 }
 D('M-19 -10Q-33 -38 -5 -42Q20 -47 23 -23L26 -7L23 -9L21 -3L-14 -6L-25 -2Z',fill,ink,1.9);
 D('M-15 -20Q0 -34 18 -26Q24 -22 22 -10Q20 0 7 0Q-6 1 -14 -8Q-24 -9 -20 -15Q-18 -17 -15 -14Z',grad(-22,0,'#e18a6b',skin,'#ffe7bd'),ink,1.9);
 features(face,t,mood,look);
 const edge=[
 '',
 'M-17 -11Q-27 -26 -18 -34Q-9 -46 10 -40Q24 -35 24 -17L16 -26Q13 -18 7 -16L9 -23Q3 -17 -4 -18Q-1 -19 0 -23Q-15 -18 -11 -3Q-17 -7 -15 -18Z',
 'M-17 -12L-29 -22L-24 -23L-34 -34L-19 -32L-26 -42L-12 -39L-14 -47L1 -41L7 -48L10 -40L23 -41L21 -35L31 -30L26 -25L29 -17L18 -23L15 -21L12 -27L6 -17L3 -22L-6 -16L-8 -22L-12 -10Z',
 'M-16 -13Q-22 -25 -17 -34Q-5 -45 12 -39Q25 -36 24 -18L18 -21L17 -18L12 -19L9 -24L8 -17L-2 -18L-3 -22L-9 -16L-10 -4L-15 -9Z',
 'M-15 -14Q-25 -26 -15 -35Q1 -50 18 -35Q24 -29 23 -17Q11 -18 10 -29Q10 -20 0 -17L2 -21L-6 -17Q-13 -13 -10 -8Q-15 -9 -15 -14Z',
 'M-15 -15Q-27 -31 -11 -39Q12 -48 21 -31L24 -18Q15 -18 9 -30Q1 -21 -8 -20L-12 -6Z',
 'M-19 -15Q-31 -31 -17 -34Q-11 -45 0 -40Q10 -45 17 -36Q27 -34 24 -18Q16 -17 13 -24Q6 -13 0 -20Q-7 -14 -11 -19L-13 -9Z',
 'M-15 -11Q-26 -26 -16 -36Q-1 -46 12 -39Q25 -35 26 -18Q20 -17 15 -27Q16 -15 8 -14L9 -21L1 -18L5 -27Q-9 -14 -11 -19L-12 -4L-16 -7Z'
 ][h];
 D(edge,fill,ink,1.8);
 F('M-14 -28Q-11 -37 4 -37Q-5 -34 -6 -29L-7 -31L-11 -28L-10 -30Z M11 -35L18 -30L16 -27Z',hi);
 L('M-16 -32L-11 -35 M-7 -37L-3 -38M14 -34L17 -32',ivory,1.28);
 if(h===6)L('M-6 -24Q2 -32 6 -27Q7 -22 3 -23L3 -25',hi,2.2);
 if(h===7)L('M17 -27Q20 -13 14 -11',hi,1.7);
 if(h===4)blossom(-17,-24,.98)
}
function headwear(h,t,rush){
 local(0,-35,-.065+.02*sin(3*t));
 if(h===1){
  D('M-36 6L-9 -18L-5 -21L1 -21L37 4Q-2 9 -36 6Z',grad(-21,7,'#ffe39c','#ce7a36','#7f3d2b'),ink,2);
  L('M-4 -18L-25 3 M-2 -17L-10 3 M0 -17L6 3 M3 -17L22 3',ivory,1.5);
  D('M-38 5Q-3 1 37 3L38 7Q-1 6 -37 9Z','#ffcc67',ink,1.8);
  L('M-12 -12L9 -12',red,3.3);tassel(-26,8,.32+rush*.46+sin(4*t)*.17,red,1.32)
 }else if(h===2||h===5){
  for(let d of [-1,1]){
   local(d*14,.6,(h===5?.37:.3)*d+.08*sin(t*5+d),d,1);
   if(h===2){
    D('M-8 -3Q-4 -15 8 -22Q12 -8 7 5Z',grad(-21,7,'#fffefa',ivory,'#eca585'),ink,1.95);
    F('M-4 -4Q1 -11 7 -17L6 -2L3 -7L1 -3Z','#ec765a');
    L('M4 -17L8 -21',red,2.2)
   }else{
    D('M-5 0C-13 -37 12 -37 6 0Z','#fff5ce',ink,1.8);oval(0,-12,2.9,9.6,'#ffaeb2')
   }end()
  }
  if(h===2){tassel(-20,4,.15+sin(t*5)*.2);oval(-20,2,4,4,gold,ink,1.2)}
  else{D('M-20 3Q0 -13 19 1L19 5Q0 -2 -19 8Z','#ffc48e',ink,1.45);blossom(-16,5,1.25)}
 }else if(h===3){
  D('M-17 -3L-32 -16L-30 -4L-36 3L-17 6Z','#ff743a',ink,1.75);
  D('M-11 -9L-6 -21L-2 -17L2 -20L11 -10Z',red,ink,1.7);
  D('M-23 4Q-16 -19 9 -15Q23 -12 26 6Q3 -1 -23 7Z',grad(-12,8,'#ffcd6c','#ff4e27','#9a1c2f'),ink,2);
  D('M-9 -13Q-12 -4 -4 -3Q1 -6 3 -14Z',ivory,sepia,1.1);
  oval(12,-6,5.1,5.1,ivory,ink,1.2);oval(14,-6,2.8,3.3,ink);oval(13,-7,1,1,ivory);
  D('M-4 -4Q-10 8 -20 1L-13 -7Z','#ffb050',ink,1.28)
 }else if(h===4){
  for(let d of [-1,1]){
   local(0,0,0,d,1);
   D('M15 -4Q42 -17 41 -7Q39 2 18 -1Z','#264b55',ink,1.8);L('M20 -4L34 -7','#63d8c9',1.6);end()
  }
  D('M-21 3L-14 -17Q1 -24 15 -17L22 5Z',grad(-18,6,'#347578',night),ink,2);
  L('M-13 -14L14 -14M-2 -13L-3 -1',gold,1.45);
  D('M-24 2Q0 -5 22 0L23 7Q0 3 -23 9Z',night,ink,1.7);
  L('M-22 4Q2 -2 21 2',gold,1.6);oval(2,3,5.8,6.1,'#5effce',gold,1.75);star(1,1,3.4)
 }else if(h===6){
  L('M-9 5L-29 -15',gold,2.25);
  for(let i=-2;i<3;i++){
   local(-14,3,.63*i-.6);D('M0 1Q-8 -8 0 -19Q9 -10 0 1Z',grad(-18,1,'#ffcc9c','#db164e'),ink,1.15);end()
  }
  blossom(-15,3,1.2);tassel(-20,6,.2+.27*sin(t*4),gold,1.45)
 }else{
  D('M-23 3L-31 -14L-16 -10L-19 -22L-6 -12L0 -26L8 -12L19 -21L17 -10L29 -15L21 2Z',grad(-22,3,ivory,gold,'#a6550d'),ink,1.9);
  D('M-18 -3L-22 -9L-10 -5L0 -20L10 -5L22 -9L16 2L0 7Z',grad(-22,6,ice,'#328cca','#202566'),bronze,1.5);
  L('M-21 3Q-2 -4 21 2',gold,3);
  D('M-7 -2L0 -14L8 -2L0 9Z','#32bce3',gold,2.1);star(0,-2,6.2,ivory);
  for(let d of [-1,1]){tassel(d*19,3,.17*sin(4*t+d),gold);star(d*17,-11,3.4+sin(4*t+d),ivory)}
 }
 end()
}
function backwear(h,t,rush,tilt){
 local(-13,-16,-tilt*.4+.08*sin(t*4)+rush*.2);
 if(h===1){
  local(-8,-5,-.36);
  for(let j=0;j<3;j++){
   local(-9+j*7,-3,j*.22-.4);D('M-3 1L-4 -23L3 -23L3 2Z',j===1?'#3b8e7a':'#dfc493',ink,1.4);oval(0,-23,3.6,2,ivory,ink,1.3);bar(-3,-17,3,-17,2.7,red);end()
  }
  D('M-16 -7L8 -7L8 23L-12 22Z',grad(-7,22,'#d19a53','#773e32'),ink,1.95);
  L('M-13 -4L-11 20M-8 -4L-7 19M-4 -5L-3 20',gold,1.6);L('M-17 -6L8 -6M-13 16L5 16','#42262c',3.9);end()
 }else if(h===2){
  local(-17,3,-.58+.08*sin(5*t));
  D('M-4 -24L4 -24L4 -18Q16 -12 8 -1Q23 13 10 20Q-3 26 -14 18Q-21 8 -8 -1Q-15 -11 -4 -18Z',grad(-21,22,'#ffe197','#de7431','#742830'),ink,2);
  bar(-5,-23,5,-23,4,ink);L('M-8 -2Q0 1 8 -2',red,4);oval(-7,7,2.6,4,ivory);
  D('M0 11L4 3L10 11L6 17Z',gold,bronze,1);end()
 }else if(h===3){
  local(2,0,.38*rush-.14);
  D('M7 -5Q-12 -23 -32 4Q-38 11 -51 7Q-52 16 -41 17L-45 20L-29 19L-37 24Q-7 22 3 10Z',grad(-11,21,'#ff7040','#c92432','#651839'),ink,1.85);
  L('M-45 13Q-30 14 -20 3 M-27 19Q-12 15 -8 8',gold,2);end()
 }else if(h===4){
  local(-18,-8,-.57);
  bar(0,1,0,30,5,ink);bar(0,1,0,30,2.6,gold);oval(0,0,22,22,'#ffedd3',ink,2.2);oval(0,0,19.6,19.6,null,'#ea688d',2);
  L('M-8 16L-5 1L3 -7L4 -18 M-5 0L-14 -9',sepia,2.1);blossom(-10,-6,1.2);blossom(3,-9,1.1);blossom(-5,2,.7);end()
 }else{
  local(-3,2,.04+.16*sin(t*4.9)+.1*rush);
  for(let i=0;i<6;i++){
   local(-2,0,-.83+.325*i,1-i*.071,1);
   D('M0 5Q-37 19 -61 -9Q-43 -2 -14 -10Q-4 -8 0 5Z',grad(-10,9,'#e3ffff','#82e7ff','#3373d1'),night,1.9);
   L('M-7 -4Q-25 2 -49 -5',ice,1.78);end()
  }
  D('M-4 0L-15 -20L-20 -7L-32 -10L-20 0L-24 8L-6 3Z','#214998',gold,1.5);
  star(-17,-5,6,ice);star(-39,-21,3+sin(5*t));end()
 }
 end()
}
const fabrics=[null,['#801e30','#d73738','#ff9862'],['#385078','#5ca7d9','#ddfffe'],['#73421b','#c48728','#fff598'],['#115148','#6fc591','#faffcd'],['#162740','#385e87','#83ceee'],['#8e174e','#ee76ad','#ffe8af'],['#171730','#462876','#b095ff']];
function outerwear(v,col,t,flutter){
 const [lo,md,hi]=col;
 local(0,0,flutter*.095);
 if(v===1){
  D('M-12 -16L11 -17L13 7L-3 9L-12 6Z',grad(-16,9,hi,md,lo),ink,1.5);
  L('M1 -14L1 7M-11 4L-2 7L12 5',gold,1.56);
  for(let y of [-10,-5,0]){bar(-3,y,6,y,1.8,gold);oval(2,y,1.5,1.5,ivory)}
 }else if(v===2){
  D('M-12 -16L9 -17L19 7L10 5L8 12L4 4L-3 13L-8 8L-22 12Z',grad(-14,11,lo,md,hi),ink,1.8);
  L('M-10 -8L-8 5M-4 -9L-2 7 M6 -10L11 5',ice,1.7)
 }else if(v===3||v===5){
  for(let d of [-1,1]){
   local(0,0,0,d,1);
   for(let j=0;j<3;j++){
    local(j*2,j*5);
    D('M-1 -13L12 -15L14 -9L5 -5L-1 -7Z',grad(-14,-6,hi,md,lo),ink,1.5);
    L('M0 -8L5 -7L13 -10',v===3?gold:ice,1.25);
    end()
   }
   end()
  }
  if(v===5)D('M-6 -1L3 -5L10 10L3 12Z',lo,gold,1.15)
 }else if(v===4){
  D('M-14 -17L10 -16L19 9L9 5L6 11L-3 7L-10 11L-23 8Z',grad(-16,10,hi,md,lo),ink,1.8);
  L('M-8 -16L8 6M10 -17L-4 6',ivory,2.3);F('M-15 7Q-18 2 -9 -3L-15 7M6 5L17 5Q10 2 6 5',hi)
 }else if(v===6){
  for(let j=-2;j<=2;j++){
   local(j*4,-4,-.35*j,.93,1);
   D('M0 -2Q14 10 0 18Q-13 11 0 -2Z',grad(1,18,lo,md,hi),ink,1.32);L('M0 6L0 14',ivory,1.23);end()
  }
  blossom(7,-6,1.18)
 }else{
  D('M-15 -17L15 -17L13 -5L21 13L4 10L0 15L-6 9L-23 12L-12 -4Z',grad(-14,14,hi,md,lo),ink,1.85);
  L('M-19 9L-8 5L0 11L8 5L17 10',gold,1.5);star(-11,4,4);star(10,0,3);star(2,4,3)
 }
 end();
 D('M-11 -6L10 -7L11 -2L-10 -1Z',lo,gold,1.2);oval(3,-4,3.2,2.5,hi,ink,1)
}
function capelet(v,col,t){
 const [lo,md,hi]=col;
 if(v===2)for(let i=-3;i<=3;i++)oval(i*4,-11.8-i*i*.38,3.65,3.83,i%2?ivory:'#fffcf2','#b1937d',1);
 else if(v===3||v===5){
  D('M-7 -17L-17 -23L-24 -15L-17 -9L-5 -12Z',grad(-22,-8,hi,md,lo),ink,1.6);
  L('M-21 -14L-16 -11L-9 -13',v===3?gold:ice,1.5)
 }else if(v===6)blossom(-10,-12,.94);
 else if(v===7){D('M-15 -21L0 -13L14 -20L11 -10L0 -6L-12 -11Z',lo,gold,1.2);star(-1,-10,4.8)}
 else if(v===4)D('M-5 -11Q-20 -7 -20 -21Q-9 -20 -5 -11Z',hi,lo,1.5);
 else if(v===1){bar(-17,-12,-8,-12,2,gold);oval(-12,-12,2.7,2.7,ivory,bronze,1)}
}
const alloys=[null,['#13574c','#4db581','#beffb3'],['#841e30','#f6491a','#ffbf40'],['#174571','#47bce6','#dffeff'],['#8c2444','#fc629a','#ffe8cc'],['#18387f','#0d95bd','#ffda57']];
function motif(v,x,y,a,k){
 local(x,y,a,k);
 const [lo,mid,hi]=alloys[v];
 if(v===1){
  D('M0 0Q-9 -10 -16 -5L-11 -1Q-13 3 -16 6Q-4 8 0 0Z',mid,ink,1.45);L('M-11 -4L-1 0L-12 4',hi,1.35);
 }else if(v===2){
  D('M1 0L-3 -6L-10 -13L-8 -7L-17 -11L-13 -4L-19 -5L-9 2Z',grad(-11,2,hi,mid,lo),ink,1.6);L('M-12 -7L-3 -1',hi,1.5)
 }else if(v===3){
  D('M4 0L-10 -11L-8 -4L-16 -7L-9 4Z',grad(-11,3,hi,mid,lo),ink,1.55);
  F('M0 0L-7 -8L-4 -2L-10 -3Z',ice)
 }else if(v===4){
  bar(-13,-6,2,0,2.5,sepia);blossom(-10,-6,1.22);blossom(-2,-3,.8)
 }else{
  D('M-13 -14L-7 -5L-14 -6L-19 3L-14 1L-13 7L-3 1L4 2L2 -6L-4 -6Z',grad(-8,6,hi,mid,lo),ink,1.6);
  L('M-13 -12L-8 -4L-13 -5M-11 2L-6 1L-1 -4',gold,1.62);
  oval(-8,-1,1.9,1.4,ivory)
 }
 end()
}
function styledHead(t,col,tier,mood,rush,look,face=0,hat=0){
 const twin=look===1,white=look===2,purple=look===3;
 const [base,mid,hi,gleam]=white?['#8794b4','#e1eafb','#fffbea','#ffffff']:twin?['#241526','#50273d','#8f4456','#ffaf97']:['#281744','#62218c','#be75df','#f7b7ff'];
 const wave=.16*sin(5*t)+rush*.25;
 if(twin){
  for(let d of [-1,1]){
   local(18*d,-38,d*(wave*.3+.15));
   ribbon(-3,5,12+rush*6,4,26-10*rush,7*t+2*d,'#ef427b','#ae2144');
   oval(0,0,11,11,grad(-11,9,hi,mid,base),ink,1.8);
   L('M-8 5Q-10 -8 1 -9M-4 5Q-7 -5 5 -7',hi,1.7);
   L('M-7 -6Q-4 -9 1 -9M3 -9L6 -6',gleam,1.3);
   D('M-9 1Q1 7 10 0L9 4Q1 10 -9 5Z','#ea2957',ink,1);
   L('M-8 3Q1 9 9 2',gold,1.1);
   end()
  }
 }else if(white){
  local(-10,-35,-.2*rush+.07*sin(3*t));
  D('M10 1Q-8 -21 -24 -8L-19 -9Q-26 -6 -26 4Q-32 11 -36 7Q-34 15 -27 15L-34 20Q-17 23 -13 10Q-6 3 9 7Z',grad(-12,19,gleam,mid,base));
  L('M-3 -6Q-18 -10 -23 0 M-18 3Q-20 10 -27 11',gleam,1.35);
  if(!hat)D('M-7 3L-11 -7L-7 -6L-4 -16L0 -10L7 -14L8 4Z',grad(-13,0,ivory,gold,bronze),ink,1.2);
  oval(-2,-8,2,3,col[2],sepia,.8);end()
 }else if(!hat){
  D('M-18 -32L-20 -49L-14 -45L-9 -54L-5 -45L2 -49L-2 -34Z',gold,ink,1.4);
  oval(-10,-45,3.9,5.1,'#f271cb',bronze,1.1);star(-11,-46,2.4)
 }
 D('M-21 -10Q-28 -38 -4 -41Q16 -44 22 -26Q25 -20 22 -12L26 -5L20 -6Q22 -1 18 -1L17 -6L-8 -4Q-19 2 -27 -3L-23 -7L-29 -6Z',grad(-38,-2,hi,mid,base),ink,1.8);
 D('M-17 -22Q0 -38 18 -26 Q25 -19 22 -9 Q19 0 7 0 Q-5 1 -16 -9 Q-22 -6 -21 -14Q-20 -18 -16 -15Z',grad(-21,-2,'#e88d6a',skin,'#ffe8c1'),ink,1.95);
 F('M-15 -22L21 -25L20 -17L14 -19L10 -16L7 -19L-6 -16L-9 -12L-12 -7Z','#e79875');
 features(face,t,mood,look);
 const fringe=twin?'M-19 -12Q-28 -23 -18 -34Q-8 -47 11 -40Q24 -37 24 -16L19 -20L18 -17L14 -18L12 -23L10 -17L4 -18L2 -22L0 -18L-7 -18L-8 -21Q-12 -14 -9 -5Q-16 -8 -16 -17Z':
 white?'M-18 -11L-25 -20L-29 -16L-26 -27L-32 -28Q-26 -37 -16 -37L-22 -42L-12 -41Q-2 -48 11 -40L8 -45Q19 -43 22 -35L27 -37L25 -32L32 -26L25 -27L24 -18L16 -26L13 -22L11 -28L3 -16L4 -23L-6 -17L-5 -24Q-12 -19 -12 -8L-15 -12L-16 -6Z':
 'M-15 -11Q-24 -14 -24 -25L-28 -18Q-27 -33 -16 -37Q1 -49 18 -36Q26 -32 25 -16Q20 -19 16 -29Q15 -17 4 -15L9 -24Q0 -16 -7 -17L-5 -20Q-12 -19 -9 -3Q-14 -5 -15 -11Z';
 D(fringe,grad(-42,-15,hi,mid,base),ink,1.55);
 F('M-17 -28Q-9 -39 3 -37L-5 -34L-8 -29L-8 -32L-13 -28L-12 -30Z M10 -36Q18 -34 21 -26L16 -29L15 -27Z',hi);
 L('M-18 -31L-13 -34M-10 -35L-5 -37 M12 -35L16 -32',gleam,1.7);
 if(twin){
  blossom(-19,-24,1.07);blossom(20,-26,.68);blossom(-14,-19,.65);
  tassel(-18,-19,wave,'#fd6782',.89)
 }else if(purple){
  local(-17,-24,-.4);D('M0 1Q-15 -10 -11 -3Q-11 3 -2 4Q-12 11 -2 10L1 5Q8 10 5 4L3 2Q9 -8 4 -8Z','#f8a8db',ink,1.05);
  oval(0,3,2.2,3.3,gold,bronze,1);end();tassel(-17,-17,wave,gold,.86);
  D('M8 -15L10 -19L12 -16L10 -13Z','#c83581',gold,.7)
 }else{
  D('M-22 -23L-17 -25L-10 -23L-10 -19L-18 -18Z','#315998',ink,1);L('M-20 -22L-13 -21',gold,1.3);
  tassel(-16,-12,wave,'#2e87ce',.8)
 }
 if(tier){D('M-9 -37L-3 -43L0 -37L-4 -33Z',tier===1?col[2]:red,gold,1.45)}
}
function heroHead(t,col,tier,mood,rush,awake,look,face=0,hat=0){
 if(look){styledHead(t,col,tier,mood,rush,look,face,hat);return}
 const a=sin(t*4)*.055;
 // 发髻、长发和额饰
 if(awake){
  wisp(-9,-37,1.17,t,-.35);
  D('M-18 -35L-26 -51Q-19 -45 -13 -46L-10 -55L-5 -46L9 -52L4 -36Z',night,blueFire,1.4);
  L('M-21 -46L-13 -41L-10 -49L-5 -42L5 -48',gold,1.8)
 }else if(!hat||hat===6){
 local(-8,-38,a-rush*.24);
 ribbon(0,-3,22+9*rush,5,12-12*rush,t*7);
 ribbon(1,0,17+7*rush,4,18-11*rush,t*7+1.4);
 D('M-7 3Q-18 -1 -13 -10 Q-21 -10 -22 -6 Q-21 -13 -10 -14 Q-6 -19 3 -16 Q7 -18 8 -20 Q9 -17 7 -15 Q17 -10 9 2Z',hair);
 F('M-12 -8Q-8 -16 3 -15Q-3 -13 -4 -7L-7 -9L-10 -5Z',lock);
 L('M-16 -12Q-10 -15 -7 -13 M-7 -15Q1 -19 6 -15 M10 -11Q12 -8 11 -6','#e39352',1.2);
 D('M-10 0Q-6 -6 7 -4L11 0L-7 5Z',red,ink,1.1);
 L('M-9 0Q-2 -4 5 -3','#ff9561',1.3);
 if(tier){
  D('M-6 0L-10 -8 L-3 -5 L1 -12 L5 -6 L10 -9 L8 -2Z',gold,sepia,1.3);
  oval(1,-5,2.6,3.5,tier===1?col[2]:red,bronze,1);
 }
 end();
 }
 D('M-22 -17 Q-29 -36 -11 -40 Q6 -47 19 -34 Q26 -29 22 -16 L27 -11 L22 -12 Q23 -6 27 -5 Q21 -3 17 -8 L-16 -3 Q-23 -3 -27 -8 L-23 -8 Q-28 -11 -29 -19 Q-25 -15 -22 -17Z',hair,ink,1.9);
 D('M-16 -24Q-4 -39 14 -30 Q21 -27 22 -15Q24 -3 8 0 Q-2 2 -14 -6Q-19 -12 -16 -24Z',grad(-22,-2,'#ffb47d',skin,'#ffe3b5'),ink,2);
 F('M-15 -22L20 -25L20 -15L16 -21L9 -17L10 -21L-1 -15L-8 -18L-10 -11L-15 -5Z','#e98a65');
 D('M-12 -12C-21 -24 -25 -7 -13 -6',skin,ink,1.4);L('M-18 -13Q-16 -14 -15 -10L-13 -10',sepia,.95);
 features(face,t,mood,look);
 // 刘海和头部受光
 D('M-15 -13Q-22 -17 -22 -23L-26 -19Q-27 -28 -20 -33Q-25 -34 -29 -29Q-27 -38 -15 -39Q-1 -48 14 -40Q21 -40 26 -36Q23 -37 21 -34Q30 -31 31 -22Q25 -28 22 -27Q26 -22 23 -17Q17 -22 16 -28Q15 -20 9 -16Q10 -22 7 -26Q6 -19 -2 -17Q1 -20 0 -25Q-9 -21 -8 -12Q-11 -12 -13 -16Q-13 -10 -10 -7Q-16 -8 -15 -13Z',awake?grad(-43,-16,'#1f6ecc',night,'#0d183b'):grad(-43,-16,'#51403d','#28212b','#181723'),awake?blueFire:ink,1.65);
 if(awake){
  F('M-23 -30Q-14 -46 10 -40Q-2 -40 -6 -31L-5 -36L-13 -27L-12 -32Z M13 -37Q20 -32 21 -27L18 -29L17 -32Z','#179fe5');
  L('M-19 -36L-9 -40 M-4 -39L1 -40 M19 -34L25 -32',ice,1.4);
  spiritMask(t,mood);return
 }
 F('M-19 -31Q-15 -39 -2 -40Q-13 -37 -13 -28L-15 -30L-20 -25Z M-9 -27Q-5 -38 7 -38Q-2 -35 -3 -29L-4 -31Z M9 -37Q15 -33 12 -25Q12 -32 7 -34Z M16 -36Q22 -36 26 -30L20 -32L19 -30Z','#584245');
 L('M-24 -35Q-19 -39 -15 -38Q-7 -44 5 -42 M13 -39Q18 -37 20 -38 M23 -32Q26 -30 28 -28 M-19 -30L-17 -32 M-14 -34L-10 -36','#ffcb80',1.2);
 L('M-6 -33L-2 -35 M9 -35L11 -32','#ad7354',1.25);
 L('M-6 -41L-2 -42 M17 -38L19 -38 M-17 -32L-14 -34','#ffe8a2',1.42);
 if(tier){local(-17,-24,-.26);D('M-3 0L1 -6L4 -1L1 5Z',gold,bronze,1);oval(.6,-.2,1.8,2.2,tier===1?col[1]:red);end()}
}
// 图形按关节绘制，腿由落脚点和屈膝高度求膝的位置。
function leg(ix,fx,fy,a,front=true,wide=1,r=0,t=0,rush=0,gear){
 const ky=fy*.53-1,kx=(ix+fx)/2+max(2,9-fy*.38);
 bar(ix,1,kx,ky,12*wide,ink);bar(ix,1,kx,ky,9*wide,front?'#554153':boot);
 bar(kx,ky,fx,fy-4*wide,9.7*wide,ink);bar(kx,ky,fx,fy-4*wide,7*wide,front?'#cc9973':'#92624f');
 for(let j=1;j<3;j++){
  let x=mix(kx,fx,.3*j),y=mix(ky,fy-2,.3*j);
  bar(x-2*wide,y-1,x+2*wide,y+.6,1.25,front?ivory:'#bd9279')
 }
 local(fx,fy,a,wide,1);
 D('M-5 -6L3 -6L4 -3Q10 -4 10 0Q7 2 -5 1Z',front?'#51343b':boot,ink,1.7);
 L('M-4 -.5Q1 0 9 -.5',front?'#edba70':'#9b6540',1.4);
 if(gear)Costume20.boot(c,gear,t,front,rush);
 if(r)bootFX(r,t,rush,front);
 end()
}
// 各门派的背饰落在手臂与披帛之间。箭箙、符纸和剑鞘都随腰转动。
function paperSeal(x,y,a,k=1){
 local(x,y,a,k);
 D('M-4 -8L4 -8L4 9L0 7L-4 9Z',grad(-8,9,'#fff5ac','#ffbe46'),ink,1.35);
 L('M-2 -5L2 -5M0 -6L0 -1L2 1L-1 2L1 5M-2 -2L0 0','#ab282c',1.35);
 end()
}
function backGear(job,col,t,rush,strike,load,tilt,awake){
 const [lo,mid,hi]=col;
 if(job===0){
  local(-5,-2,-.27+.18*rush+.057*sin(t*4)-.78*tilt);
  D('M0 -3L-33 -3Q-39 -1 -37 1L-32 3L0 3Z',grad(-3,3,'#42786d','#1e253d'),ink,1.7);
  D('M-30 -3L-31 3L-36 2L-38 -1L-35 -3Z',gold,ink,1.35);
  L('M-32 -2L-33 1 M-24 -2L-24 2 M-20 -2L-20 2',ivory,1.3);
  end()
 }else if(job===1){
  local(-12,-9,.18*sin(t*3)+rush*.43);
  D('M6 -13Q-14 -13 -15 11L-21 14L-17 14L-21 21Q0 19 6 6Z',grad(-7,20,hi,mid,lo),ink,1.85);
  L('M-18 19Q-2 16 1 6 M-15 10L-8 6',gold,1.5);
  end();
  if(!awake){
   const move=.5+.5*sin(t*3.25);
   paperSeal(-32-4*move-6*strike,-27+5*cos(t*3.25),-.37+.39*move-rush*.45,.84);
   paperSeal(-25-2*move,-6+2*move,.28+.26*sin(t*3.1),.64)
  }
 }else if(job===2){
  local(-16,-6,-.77-.09*rush+.065*sin(t*5)-.16*tilt);
  for(let d=-1;d<=1;d++){
   local(2.5*d,-10,-.17*d);
   const h=29-3*Math.abs(d);
   bar(0,-h,0,4,2.5,ink);bar(0,-h,0,4,1.1,'#dfae6b');
   local(0,-h);
   D('M0 1L-3 -2L-3 5L0 8L3 5L3 -2Z',d===0?'#ffbd50':'#a6f4ff',ink,1.08);
   L('M0 0L0 7',ivory,.85);
   end();end()
  }
  D('M-7 -15L7 -15L5 13L-4 13Z',grad(-15,11,'#984e30','#382c35'),ink,2);
  D('M-8 -17L8 -17L8 -13L-8 -13Z',gold,ink,1.25);
  L('M-5 -11L5 -6 M-5 -7L4 -2',ivory,1.3);
  end()
 }else{
  local(-9,-4,.22*sin(t*3)+rush*.32+strike*.58-load*.25);
  D('M-2 -3L-19 0L-14 4L-27 7L-19 10L-21 14L-9 11L4 2Z',grad(-2,12,'#ffcd5f','#a62d22'),ink);
  F('M-17 3L-10 4L-14 6ZM-21 8L-16 9L-19 12Z',ink);
  end()
 }
}
function hairPin(job,look,t,tier){
 if(job===0)return;
 if(job===1){
  local(look===1?11:-17,look===1?-32:-29,-.23);
  D('M3 -8Q-2 -1 7 1Q6 7 -1 6Q-11 3 -5 -6Z',grad(-8,5,'#fff9ab','#faa236'),ink,1.1);
  oval(2,-3,2.4,2.5,tier?ice:'#eaa7ff',bronze,1.05);
  tassel(-3,5,.32*sin(3*t),'#fff2aa',.77);end()
 }else if(job===2){
  local(look===1?-23:-17,-28,-.76+.064*sin(t*4));
  D('M0 4Q-7 -4 -3 -15L-1 -12L1 -20Q6 -13 5 -9L3 -8L5 -7Q4 0 0 4Z',grad(-18,4,ice,'#278cc4'),ink,1.5);
  L('M0 3L1 -13 M0 -4L3 -7',ivory,1.15);oval(0,4,2.8,2.8,gold,ink,1);end()
 }else{
  local(-1,-32,-.045);
  D('M-22 -2Q2 -7 21 -2L20 2Q8 -1 -20 3Z','#d6322c',ink,1.15);
  L('M-16 -1Q2 -5 18 -1','#ff964b',1.45);
  D('M0 -3L5 -8L10 -3L5 3Z',gold,sepia,1.3);
  F('M3 -4L5 -6L7 -4L5 0Z','#ae2820');end()
 }
}
function handsign(x,y,a){
 local(x,y,a);
 D('M-4 3L-5 -3L-2 -4L-2 -10Q0 -12 1 -10L1 -6L3 -9Q5 -10 5 -7L4 -4L6 0L2 4Z',skin,ink,1.6);
 L('M-3 -2L1 0L4 -2 M2 -3L0 -3',sepia,1.2);end()
}
function body(col,tier,flutter,t,r=0,job=0) {
 const [lo,mid,hi]=col;
 local(0,1,flutter*.17,job===1?1.13:job===3?.84:1,job===1?1.49:job===3?.72:1);
 D('M-10 -5 Q-14 2 -24 6 Q-13 12 -1 10 L5 2 L10 9 Q14 9 20 5 L10 -6Z',grad(-2,8,lo,mid,hi));
 L('M-20 6 Q-13 10 -3 8M8 3L11 7L17 5',ivory,2);F('M-8 0L-15 7L-7 0L-7 5L-2 1Z',lo);
 if(job===1){
  D('M-6 -2L0 12L6 8L9 -4Z','#fff1cc',lo,.95);
  F('M0 0L5 2L2 7Z',mid);L('M-18 3Q-14 7 -10 4 M9 2L13 4',gold,1.33)
 }else if(job===2){
  D('M-14 -1L-2 1L-7 9L-20 5Z',lo,ink,1.2);
  L('M-16 3L-9 6L-6 2 M-12 2L-13 4',hi,1.45)
 }else if(job===3){
  D('M-12 0L-7 8L4 11L12 0Z',gold,ink,1.65);
  F('M-9 1L-6 6L-5 1L-1 7L1 1L5 8L7 1Z',boot)
 }
 if(r)trimFX(r,t);
 end();
 D('M-9 -3L-13 -16L-3 -21L9 -19L14 -13L9 -1L1 2Z',grad(-18,0,hi,mid,lo));
 F('M-8 -16L-5 -5L0 -9L-4 -15Z',lo);
 if(job===2){
  L('M-8 -17L9 -4','#66312a',5.6);L('M-8 -17L9 -4','#cd7953',3.2);
  D('M0 -10L4 -13L8 -9L5 -6Z',gold,bronze,1)
 }else if(job===3){
  D('M-8 -17L2 -5L9 -15Z',skin,sepia,1.2);
  L('M-8 -15L1 -7L9 -14',boot,3.2);
  for(let i=-2;i<=2;i++)oval(i*3.8,-7.4-i*i*1.5,2.24,2.28,i===0?gold:'#9d4631',ink,1)
 }else{
  L('M-4 -18L6 -9M11 -17L-1 -4',ivory,3.3);
  L('M-4 -18L6 -9M11 -17L-1 -4',gold,.7)
 }
 D('M-11 -6Q1 -2 10 -6L11 -1Q1 3 -10 -1Z',boot,ink,1.15);
 L('M-10 -4Q2 0 10 -4',red,2);
 D('M0 -3L4 -6L8 -3L4 1Z',gold,bronze,1);
 oval(4,-2.5,1.4,1.4,tier===2?red:hi);
 tassel(-7,-2,flutter*.9+.25+.2*sin(6*t),red,.87);
 oval(-7,-1,3.1,3.6,'#5af4cd',bronze,1.3);
 oval(-7.6,-2,1.15,.9,ivory)
}
function sleeve(sx,sy,hx,hy,col,front,job=0) {
 const [lo,mid,hi]=col;
 const a=atan2(hy-sy,hx-sx),d=hypot(hx-sx,hy-sy);
 const bx=(sx+hx)/2,by=(sy+hy)/2+max(0,7-d*.26);
 bar(bx,by,hx,hy,job===3?12:10,ink);bar(bx,by,hx,hy,job===3?8.3:7.2,job===3?ivory:boot);
 bar(bx,by,hx-2*cos(a),hy-2*sin(a),3.7,job===3?'#dea27a':front?'#b88560':'#8a5541');
 local(sx,sy,atan2(by-sy+.1,bx-sx),max(.64,min(1.32,d/20)),1);
 if(job===1){
  D('M-4 -5Q3 -8 13 -9Q18 -1 14 13L4 9L0 11L-3 4Z',grad(-7,11,hi,mid,lo),ink,1.75);
  D('M9 -8L13 -10Q18 2 14 13L10 11Q13 0 9 -8Z',ivory,lo,1.2);
  L('M11 -6Q14 0 12 9M3 2L6 4L8 1',gold,1.45)
 }else if(job===2){
  D('M-5 -7L9 -8L13 -1L9 7L-5 5Z',grad(-8,7,ivory,mid,lo),ink,1.7);
  D('M-4 -5L4 -9L8 -4L5 4L-3 5Z',lo,ink,1.15);
  L('M4 -7L6 -3L3 2 M9 -6L10.5 -1L8 5',hi,1.7)
 }else if(job===3){
  D('M-4 -6Q1 -10 7 -6Q14 -5 12 3Q11 8 3 6Q-3 8 -4 3Z',grad(-6,7,skin,'#d57241'),ink,1.9);
  D('M-4 -6Q1 -10 5 -7L4 6L-3 6Z',mid,ink,1.35);
  L('M2 -6L1 5',gold,1.9)
 }else{
  D('M-3 -5Q4 -7 11 -8 Q15 -2 12 8Q5 8 -2 6Q-7 1 -3 -5Z',grad(-5,7,hi,mid,lo),ink,1.65);
  D('M8 -8L12 -9Q16 1 13 9L9 8Q11 0 8 -8Z',ivory,sepia,1.05);
  L('M10 -6Q12 1 11 7',gold,1.1); F('M7 3L1 1L5 4L0 5L7 6Z',lo)
 }
 end()
}
function palm(x,y,angle=0){
 local(x,y,angle);
 D('M-4 -4Q0 -7 4 -4Q7 -3 5 3Q4 6 -2 5L-5 2Z',skin,ink,1.45);
 F('M-4 1Q-1 4 5 1Q4 5 0 5L-3 4Z',russet);L('M3 -2Q-3 -3 0 1L3 1 M3 3L4 3',sepia,.9);end()
}
// 淬炼光效。火星在兵器的局部坐标内生灭，挥动残迹以场景坐标暂存。
const forgeColors=['#ffffff','#57acff','#389aff','#166aff','#00dcc4','#09ef70','#af48ff','#ffcb20','#ff6919','#ff123d'];
const band=['#ff2950','#ff8028','#ffe63b','#26f37b','#23e2fc','#5582ff','#cd4aff','#ff47bb'];
const cycle=u=>u-Math.floor(u);
const level=n=>max(0,min(10,n|0));
const spectrum=Array.from({length:256},(_,i)=>{
 const n=i>>5,a=parseInt(band[n].slice(1),16),b=parseInt(band[(n+1)%8].slice(1),16);
 return '#'+[16,8,0].map(j=>Math.round(mix((a>>j)&255,(b>>j)&255,(i%32)/32)).toString(16).padStart(2,'0')).join('')
});
function fire(r,t,u=0){return r===10?spectrum[(cycle(.83*u-.28*t)*256)|0]:forgeColors[r]}
function flow(r,t,x,y,X,Y){
 if(r!==10)return forgeColors[r];
 const g=c.createLinearGradient(x,y,X,Y);
 for(let i=0;i<=12;i++)g.addColorStop(i/12,fire(r,t,i/12));
 return g
}
// 原色粗边、浅色丝芯。光圈只画在轮廓外，保留兵器的明暗面。
function plasma(path,colour,r,t,k,half=1){
 const f=(.32+.055*r+.14*k)*(.9+.1*sin(t*3.7))*half;
 const opacity=c.globalAlpha;
 c.globalAlpha=opacity*f*.20;L(path,colour,6+r*.76);
 c.globalAlpha=opacity*f*.47;L(path,colour,3+r*.38);
 c.globalAlpha=opacity*min(1,.52+f);L(path,colour,1.48+r*.088);
 c.globalAlpha=opacity*f*.8;L(path,'#fffdef',.66);
 c.globalAlpha=opacity
}
function ember(x,y,radius,color,a,angle=0,bright=false){
 if(a<.025||radius<.08)return;
 local(x,y,angle);c.globalAlpha*=min(1,a);
 if(bright)glow(0,0,2.25*radius,color);
 star(0,0,radius,color);
 star(0,0,radius*.5,'#fffcea');
 end()
}
const wakeMemory=new WeakMap();
function wake(actor,base,channel,tipX,tipY,r,t){
 if(!base||!Number.isFinite(t))return;
 let traces=wakeMemory.get(actor);
 if(!traces){traces=[[],[]];wakeMemory.set(actor,traces)}
 const chain=traces[channel],m=base.inverse().multiply(c.getTransform());
 const x=m.a*tipX+m.c*tipY+m.e, y=m.b*tipX+m.d*tipY+m.f;
 if(!Number.isFinite(x+y))return;
 const before=chain[chain.length-1],life=.05+.00195*r*r;
 if(before&&(before.rank!==r||before.dir!==actor.dir||t<before.t||before.job!==actor.job||hypot(before.x-x,before.y-y)>146))chain.length=0;
 while(chain.length&&(t-chain[0].t>life||chain.length>=20))chain.shift();
 if(!chain.length||t>before.t+.003)chain.push({x,y,t,dir:actor.dir,job:actor.job,rank:r});
 if(chain.length<2)return;
 local();c.setTransform(base);
 const opacity=c.globalAlpha;
 for(let i=1;i<chain.length;i++){
  const u=chain[i-1],v=chain[i],age=(t-u.t)/life;
  const drift=hypot(v.x-u.x,v.y-u.y),f=(1-age)**1.16*min(1,drift/3)*(.4+.06*r);
  if(f<.045)continue;
  const shade=fire(r,t,1-age);
  const prev=i>=2?chain[i-2]:u;
  c.beginPath();c.moveTo((prev.x+u.x)/2,(prev.y+u.y)/2);
  c.quadraticCurveTo(u.x,u.y,(u.x+v.x)/2,(u.y+v.y)/2);
  if(i===chain.length-1)c.lineTo(v.x,v.y);
  c.globalAlpha=opacity*.23*f;paint(null,null,shade,(6+.1*r*r)*(1-age));
  c.globalAlpha=opacity*.82*f;paint(null,null,shade,(1.3+.2*r)*(1-age));
  c.globalAlpha=opacity*.78*f;paint(null,null,'#fff8db',.72)
 }
 end()
}
// 从刃背、杖头、弓梢或指节散出的淬火星。运动由时钟决定，暂停时不会闪烁。
function motes(kind,r,t,k,part=0){
 const n=[0,2,5,8,10,12,14,16,19,22,26][r],s=r*.1;
 if(!r)return;
 const count=kind===3?Math.ceil(n*(part?.33:.58)):n;
 for(let i=0;i<count;i++){
  const phase=cycle(t*(.66+.05*(i%5)+s*.18)+.21+i*.381966+part*.43);
  const a=sin(phase*PI),sig=i%2===0?-1:1;
  const u=cycle(.39+.619*i+part*.23+.25*phase);
  // Newly emitted sparks stay close to the metal. Outer sparks continue beyond the tip.
  const spread=phase*(4+7*s+34*s*s+6*k*s)*(1+.19*sin(i*3));
  const sway=sin(t*2.8+i*7.8)*phase*3;
  let x,y;
  if(kind===0){
   x=10+44*u+sway+spread*.68;y=sig*(3+spread*.71)+sin(i)*2-2*phase
  }else if(kind===1){
   const d=u*PI*2+phase*.74;
   x=33+cos(d)*(12+spread*.85)+sway;y=sin(d)*(9+spread*.87)
  }else if(kind===2){
   x=5-17*u*u+spread*1.22+sway;y=sig*(6+21*u+spread*.58)
  }else{
   const d=(u-.5)*4.7;
   x=2+cos(d)*(10+spread*.85)+spread*.45;y=sin(d)*(8+spread*.66)
  }
  const rad=(r===1?4.7:i%3===0?3.55:2.22)*(.81+.37*s+.12*k)*(.73+.27*a);
  const col=fire(r,t,u);
  if(r>=5&&i%3===0){
   const angle=kind===0?sig*.77:kind===1?u*PI*2+phase*.74:kind===2?sig*.54:(u-.5)*3.6;
   const length=(r-3)*a*1.43;
   bar(x,y,x-length*cos(angle),y-length*sin(angle),1.1,col+'a0')
  }
  ember(x,y,rad,col,a**.7,(t+i)*.59,i%4===0)
 }
 if(r>=5)crestFlare(kind,r,t,k,part)
}
// Curved wakes are bound to the sword edge, staff head, bow limbs or fists.
// Each arc follows a distinct orbit. All motion uses the caller's paused clock.
function streak(x,y,rx,ry,angle,arc,r,t,phase,dot=3){
 const col=fire(r,t,phase),a=c.globalAlpha;
 c.beginPath();c.ellipse(x,y,rx,ry,0,angle-arc,angle);
 c.globalAlpha=a*.18;paint(null,null,col,3.5);
 c.globalAlpha=a*.78;paint(null,null,col,1.18);
 c.globalAlpha=a;
 ember(x+rx*cos(angle),y+ry*sin(angle),dot,col,.95,angle,true)
}
function crestFlare(kind,r,t,k,part){
 const d=.32*r*r*(1+.25*k);
 const count=r<8||part?1:2;
 for(let i=0;i<count;i++){
  const a=t*2.6+i*PI+part;
  const q=.77+.1*cos(a*.8);
  if(kind===0){
   // Updraft swept back from the sword tip, leaving its face readable.
   local(47,0,-.26+.4*sin(a),1,i?-1:1);
   streak(0,0,9+d*.61,5+d*q*.68,.05+.92*sin(a),1.39,r,t,.22+i*.45,2.3+r*.21);end()
  }else if(kind===1)streak(35,0,9+d*q,10+d*.8,a,1.85,r,t,i*.36,3.7);
  else if(kind===2){
   for(let u of [-1,1]){
    local(0,0,0,1,u);
    streak(-7,0,10+d*q-i*5,23+d*.5-i*5,-.34+.77*sin(a),.85,r,t,.42+i*.41+u*.09,3.5);end()
   }
  }else streak(5,0,8+d*q*.83,7+d*.52,a,1.88,r,t,i*.39+part*.2,3.6)
 }
}
// Three distinct layers behind the silhouette. Keep the face and damage numbers clear.
function attireFX(robe,boots,jade,t,rush,air,y0){
 if(robe>=3){
  const reach=8+robe*robe*.55;
  const n=2+Math.floor(robe*.9);
  for(let i=0;i<n;i++){
   const u=cycle(t*(.54+.04*(i%3))+.618*i);
   const f=sin(PI*u),swing=sin(t*2.2+i);
   const x=-14-reach*(.26+.83*u+.16*swing+.25*rush);
   const y=y0+7-u*(reach*(.86+.19*cos(i*7))+8)+swing*4;
   const col=fire(robe,t,u+i*.13);
   if(robe>=5&&i%2===0){
    const b=f*(robe-2);
    c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+.18*b,y+b,x+b*1.3,y+b*1.42);
    paint(null,null,col+'8f',1.7)
   }
   ember(x,y,1.5+robe*.24+1.4*(i%3===1),col,f**.66,u*.7,i%4===0)
  }
  if(robe>=6){
   // Woven light flows up away from the hems.
   for(let i=0;i<(robe>=9?2:1);i++){
    const d=reach*(.74+.13*sin(t*2.35+i*PI)+.24*rush),h=d*(.6+i*.43);
    const base=flow(robe,t,-12,y0,-d-17,y0-h);
    c.beginPath();c.moveTo(-10,y0+8);
    c.bezierCurveTo(-17-d*.75,y0+2,-21-d*.69,y0-h*.75,-18-d,y0-h);
    local();c.globalAlpha*=.25;paint(null,null,base,4);end();
    paint(null,null,base,1.24);
    ember(-18-d,y0-h,4,fire(robe,t,i*.5),.92,.2,true)
   }
  }
 }
 if(jade>=3){
  const d=14+jade*jade*.53;
  const n=2+(jade>>1);
  // Encircle the wearer with a string of jade beads, not a solid disc.
  local(0,y0-10,.23*sin(t*1.5));
  for(let i=0;i<n;i++){
   const a=2*PI*i/n+t*1.12;
   const x=d*cos(a),y=.66*d*sin(a);
   const col=fire(jade,t,i/n);
   if(jade>=6){
    c.beginPath();c.ellipse(0,0,d,.66*d,0,a-.55,a);paint(null,null,col+'97',1.05)
   }
   const radius=1.1+jade*.3+.5*cos(t*3+i);
   local(x,y,a*.45,radius*.19);
   D('M0 -7L4 0L0 7L-4 0Z',col,'#fffbd4',1);end();
   if(i%2===0)ember(x,y,radius*1.3,col,.92,0,true)
  }
  if(jade>=8)streak(0,0,d+8,d*.7,-t*1.87,1.8,jade,t,.61,5);
  end()
 }
 if(boots>=3){
  const reach=7+boots*boots*.43;
  const n=2+Math.floor(boots*.71);
  const long=reach*(1+rush*.96);
  const h=air?-7:0;
  for(let i=0;i<n;i++){
   const f=cycle(.91*t+i*.618),side=i%3===2?1:-1;
   const x=side*(9+f*(side<0?long:reach*.94))-rush*f*12;
   const y=h+1-sin(PI*f)*(.17*reach+3+cos(i)*3);
   const col=fire(boots,t,f+i*.17);
   if(boots>=6)bar(x,y,x-side*boots*1.12,y+2*sin(t*2+i),1.25,col+'aa');
   ember(x,y,1.7+boots*.26,col,sin(f*PI)**.69,.16,i%3===0)
  }
  if(boots>=6&&!air){
   const x=-rush*reach*.37,w=15+reach*(.84+.28*rush);
   streak(x,0,w,4+.05*reach,t*3.4,2.14,boots,t,.8,3.8);
   if(boots>=8)streak(x,0,w,4+.05*reach,t*3.4+PI,1.93,boots,t,.3,3.8)
  }
 }
}
// 带有细尖的焰纹。沿法线起伏，不改变金属本体。
function tongues(x,y,X,Y,r,t,side,k,offset=0){
 const len=hypot(X-x,Y-y);
 local(x,y,atan2(Y-y,X-x),1,side);
 const opacity=c.globalAlpha;
 for(let i=0;i<2+(r>>2);i++){
  const f=cycle(.37*t+i*.273+offset);
  const pos=len*(.09+.87*f),size=(2+r*.74+k*2)*(.86+.19*sin(t*5+i));
  const width=3+len*.16;
  c.globalAlpha=opacity*min(1,.25+.06*r)*sin(f*PI)**.6;
  c.beginPath();c.moveTo(pos,0);c.bezierCurveTo(pos-2,-size*.78,pos-width*.68,-size*.29,pos-width,-size);
  c.quadraticCurveTo(pos-width*.64,-1,pos-width*.75,0);
  paint(null,fire(r,t,f),null,0)
 }
 end()
}
function bladeFX(r,t,k){
 if(!r)return;
 if(r>=2){
  const shade=flow(r,t,5,0,54,0);
  if(r>=3){
   tongues(8,-3,54,-.8,r,t,1,k);
   if(r>=5)tongues(12,3,54,.7,r,t,-1,k,.49)
  }
  plasma('M6 -3.4L43 -2.2L54 0L44 2.2L7 3.3',shade,r,t,k);
  if(r>=4){L('M11 .15L51 0',shade,1.42);L('M9 -1.7L46 -1.2','#fffbe8',.8)}
  const u=cycle(.66*t);
  ember(8+46*u,-2.7+u*2,2.8+r*.45,fire(r,t,u),sin(PI*u),.1,true);
  if(r>=3)ember(54,0,2.8+r*.26,fire(r,t,1),.85+.12*sin(t*4),.24,true)
 }
 motes(0,r,t,k)
}
function staffFX(r,t,k){
 if(!r)return;
 if(r>=2){
  const shade=flow(r,t,17,-5,45,5);
  plasma('M18 -2L24 -2Q26 -10 41 -10 M18 2L24 2Q26 10 41 10',shade,r,t,k);
  if(r>=3){
   tongues(24,-6,43,-9,r,t,1,k);
   tongues(24,6,43,9,r,t,-1,k,.48);
   L('M3 -1L19 -1',shade,1.8)
  }
  const f=t*3.6;
  ember(35+cos(f)*12,sin(f)*9,3.3+r*.38,fire(r,t,.5+.5*cos(f)),.87,0,true)
 }
 motes(1,r,t,k)
}
function bowFX(r,t,k,pull){
 if(!r)return;
 if(r>=2){
  const shade=flow(r,t,0,-28,0,28);
  plasma('M-13.6 -27Q-10 -20 -4 -16Q2 -10 0 -3 M-13.6 27Q-10 20 -4 16Q2 10 0 3',shade,r,t,k);
  if(r>=4){
   bar(-13.6,-27,-.68*pull,0,1.1,shade);bar(-13.6,27,-.68*pull,0,1.1,shade);
   tongues(-10,-22,2,-6,r,t,1,k);
   tongues(-10,22,2,6,r,t,-1,k,.43)
  }
  for(let d of [-1,1]){
   const u=cycle(.68*t+d*.24);
   ember(-13*u*u,27*u*d,3.3+r*.32,fire(r,t,.5+.5*u*d),sin(u*PI),.25,true)
  }
 }
 motes(2,r,t,k)
}
function knuckleFX(r,t,k,side){
 if(!r)return;
 if(r>=2){
  const shade=flow(r,t,0,-8,7,7);
  plasma('M-5 -7Q7 -10 9 -3L9 4Q6 9 -4 7',shade,r,t,k,side?.78:1);
  if(r>=3){
   tongues(-5,-7,10,-6,r,t,1,k);
   if(r>=6)tongues(-5,7,10,6,r,t,-1,k,.5);
   L('M-1 -5L3 -1L-1 4 M4 -6L7 -1L4 4',shade,1.7)
  }
  const u=t*4+side*PI;
  ember(7+3*cos(u),7*sin(u),2+r*.32,fire(r,t,.5+.5*sin(u)),.8,.15,true)
 }
 motes(3,r,t,k,side)
}
function trimFX(r,t){
 if(!r)return;
 if(r>=2)plasma('M-21 6 Q-13 10 -3 8M8 3L11 7L17 5',flow(r,t,-21,0,17,0),r,t,0,.56);
 for(let i=0;i<1+(r>>2);i++){
  const f=cycle(.57*t+.39*i+.49),x=i%2?10+7*f:-21+17*f;
  ember(x,(i%2?6:7)+sin(f*PI)*1.2,2.3+.2*r,fire(r,t,.5*(f+i%2)),sin(f*PI),.2,r>=4)
 }
}
function bootFX(r,t,rush,front){
 if(!r)return;
 const u=cycle(.85*t+(front?.5:0)),length=6+(.4+.06*r)*(6+25*rush)+r*r*(.105+.26*rush);
 if(r>=2){
  const color=flow(r,t,-length,0,8,0);
  plasma('M-4 0Q1 1 9 0',color,r,t,0,.41);
  if(r>=3){
   local(-4,-1.5,0,length/19,1);c.globalAlpha*=.72;
   F('M0 0Q-8 1 -19 -5Q-15 -1 -9 0L-13 1Q-4 3 0 1Z',color);
   end()
  }
 }
 for(let i=0;i<1+(r>>2);i++){
  const f=cycle(u+i*.37);
  ember(-3-f*length,-.5-f*(4+sin(t*3+.7*i)*2),2.1+r*.15,fire(r,t,f),sin(f*PI),.17,false)
 }
}
function jadeFX(r,t){
 if(!r)return;
 if(r>=3){
  // 系于腰间的玉坠飘向身后，与衣摆、双拳留出间距。
  local(-7,-1,.08*sin(t*4));
  const dx=-19-3*sin(2.7*t),dy=5+2.1*cos(t*3.8);
  c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-9,11,dx,dy);paint(null,null,fire(r,t,.25),.85);
  local(dx,dy,-.12*cos(t*4),.65+.045*r);
  glow(0,0,9+r*.35,fire(r,t,.55));
  D('M0 -5Q1 -2 4 0Q1 2 0 5Q-1 2 -4 0Q-1 -2 0 -5Z',flow(r,t,0,-5,0,5),ivory,.75);
  if(r>=6)L('M-3 -5L-6 0L-3 5M3 -5L6 0L3 5',fire(r,t,.72),1);
  star(0,0,2.2,'#fffdee');end();end()
 }
 local(-7,-1,.09*sin(3*t));
 if(r<=2){
  // 即使角色在腰间收拳，低阶玉佩仍能从流苏下沿看到独立的星火。
  ember(-1.2+sin(t*3)*2.3,7+1.7*cos(t*3),r===1?2.65:3.4,fire(r,t,.6),.79+.2*sin(5*t),.28,true)
 }
 const color=flow(r,t,-5,-5,5,5);
 if(r>=2){
  local();c.globalAlpha*=.48+.12*sin(t*4);glow(0,0,6+.8*r,fire(r,t,.25));end();
  oval(0,0,3.45,3.75,null,color,1.35)
 }
 if(r>=4){
  local(0,0,sin(3*t)*.28);
  L('M0 -6L5 0L0 7L-5 0Z',color,1.05);
  if(r>=7)L('M-7 -1L-8 0L-6 3 M7 -1L8 0L6 3 M-2 8L0 10L2 8',color,1);
  end()
 }
 for(let i=0;i<1+(r>>2);i++){
  const u=cycle(t*.42+.35*i);
  ember((4+.35*r)*cos(2*PI*u),(4+.25*r)*sin(2*PI*u),2.1+r*.18,fire(r,t,u),.75+.2*sin(t*3),.2,r>=4)
 }
 end()
}
function sword(rank,k,shine,t,a,up,stab,awake,w=0,gear){
 const blade=w?alloys[w][2]:awake?ice:'#e9fbff';
 // 亮点从护手滑到剑尖。切、挑、刺三式剑尖各有不同的余辉。
 const trail=clamp((a-.18)*9)*clamp((.61-a)*4.1);
 D('M-13 -2L7 -2L7 2L-13 2Z','#873029',ink,1.5);
 bar(-11,-2,-11,2,2,gold);
 local(5,0,0,1+k*.16+rank*.008,1+rank*.027);
 if(k>.05||awake){bar(1,0,49,0,11,shine+'44');glow(42,0,10,shine)}
 if(trail>0){
  local(0,0,0,1,(up?-1:1)*(.16+.84*trail));
  c.globalAlpha*=trail;
  if(stab){
   F('M55 0L5 -7L40 -2L11 4Z',shine+'a9');
   L('M54 0L12 -6 M53 0L21 4',ice,1.2)
  }else{
   F('M46 3Q48 -22 30 -41Q49 -30 55 0Z',shine+'97');
   F('M34 1Q37 -17 26 -28Q43 -16 44 1Z',shine+'53');
   L('M54 0Q51 -19 39 -31 M58 -6Q56 -17 53 -20',ice,1.6)
  }
  end()
 }
 if(gear)Costume20.sword(c,gear,t,k,rank);else{
 D('M0 -3.8L43 -2.5L54 0L43 2.5L0 3.8Z',blade,ink,1.92);
 F('M3 0L53 0L44 2L3 3Z',rank>=2?flow(rank,t,3,0,54,0):w?alloys[w][1]:awake?'#0795e5':'#40799c');
 L('M2 -3L43 -1.8L51 0','#fffde5',1.1);
 F('M14 -2.9L19 -2.8L15 -.1L11 0ZM22 -2.5L24 -2.4L20 0L18 0Z','#b6d6de');
 L('M10 0L24 0M27 0L41 0','#3d626f',.9);
 D('M0 -4L12 0L0 4Z',gold,sepia,1.1);oval(3,0,1.65,1.65,red);
 }
 if(w){
  L('M12 -1.4Q23 0 28 -1Q37 -3 43 -1',alloys[w][0],1.2);
  if(w===5)D('M11 0Q21 -9 37 -4Q27 -3 26 1L20 -2Z',gold,ink,1);
  if(w===3)D('M9 -1L17 -9L17 -5L24 -7L19 -1Z',ice,alloys[3][0],1.45)
 }
 if(rank)bladeFX(rank,t,k);
 if(trail>0){
  local(9+45*clamp((a-.18)/.16),0,.35);c.globalAlpha*=trail;
  glow(0,0,16,shine);star(0,0,4+5*trail,'white');end()
 }
 end();
 D('M3 -2L2 -8L7 -12L11 -11L8 -6L10 0L8 6L11 11L7 12L2 8L3 2Z',grad(-12,12,ivory,gold,bronze),ink,1.75);
 L('M6 -6L7 0L6 6',bronze,1.6);oval(7,0,2,2,shine,bronze,.8);
 oval(-13,0,2.84,3,gold,ink,1.2)
 if(w){
  local(10,-1,1.65);motif(w,0,0,0,.86);end();
  local(10,1,-1.65,1,-1);motif(w,0,0,0,.77);end();
  oval(9,0,3.7,3.6,alloys[w][1],ivory,1);star(8,-1,2.8)
 }
}
function staff(t,k,rank,shine,w=0,gear){
 D('M-20 -1.5L28 -2L30 2L-20 1.5Z','#783638',ink,1.9);L('M-16 -.65L28 -.85',gold,1.15);
 D('M-24 0L-20 -3L-15 0L-20 3Z',gold,ink,1.2);
 for(let d of [-1,1]){
  local(0,0,0,1,d);
  D('M16 0L20 -5L19 -12L26 -9L28 -3Z','#9a4fc3',ink,1.6);
  L('M19 -3L22 -7L24 -6',ivory,1.2);end()
 }
 D('M17 -3L24 -2Q24 -11 41 -10Q33 -6 34 0Q33 5 41 10Q25 12 24 2L17 3Z',gold,ink,1.35);
 L('M19 -1L25 0Q27 -7 35 -8 M25 0Q28 7 35 8',bronze,1.2);
 if(w){
  bar(5,0,21,0,2.65,alloys[w][1]);
  for(let d of [-1,1]){
   local(29,0,0,1,d);motif(w,4,-4,1.52,.94);
   L('M-3 -5L7 -10L13 -10',alloys[w][2],1.75);end()
  }
 }
 if(rank>=2||k>.02)glow(35,0,11+k*10+rank,shine);
 local(36+sin(t*4)*1.2,0,.22*sin(t*3),1+.27*k);
 D('M-6 0L0 -6L9 0L0 6Z',rank>=2?flow(rank,t,-6,0,9,0):w?alloys[w][1]:'#b353ec',ivory,1.2);
 F('M-5 0L0 -5L7 0L0 -1Z','#fff2fc');star(2,-1,3.7);end();
 if(gear)Costume20.staff(c,gear,t,k,rank);
 if(rank)staffFX(rank,t,k);
}
function bow(t,k,rank,shine,pull,arrow,w=0,gear){
 for(let d of [-1,1]){
  local(0,0,0,.68,.75*d);
  bar(-20,-36,-pull,0,2,ink);bar(-20,-36,-pull,0,1,ivory);
  if(gear)Costume20.bow(c,gear,t,k,rank,d);else{
  D('M-1 0Q6 -12 -13 -23Q-17 -29 -20 -36 Q-20 -29 -16 -19Q-3 -12 -5 0Z',grad(-34,0,ivory,'#58cdec','#1f4a63'),ink,2.5);
  D('M-5 -8L-4 -14L-12 -19L1 -15L6 -7L0 -10L1 -5Z',gold,ink,1.2);
  D('M-20 -36L-11 -33L-17 -28L-19 -24L-22 -32Z',gold,ink,1.7);
  F('M-19 -33L-14 -33L-18 -30Z',ivory);
 }
  if(w){
   L('M-17 -27Q-13 -20 -3 -17L-1 -6',alloys[w][1],3.65);
   motif(w,0,-10,2.24,1.24);
   oval(-2,-10,3.4,3.4,alloys[w][1],alloys[w][2],1.55)
  }
  end()
 }
 if(arrow>0){
  local(-pull*.68,0);c.globalAlpha*=arrow;
  bar(-3,0,52,0,3,ink);bar(-3,0,52,0,1.15,ivory);
  D('M-3 -4L6 -4L11 0L6 4L-3 4L1 0Z','#44bbd0',ink,1);
  D('M47 -4L60 0L47 4L50 0Z',shine,ink,1.5);
  glow(54,0,8+k*8+rank,shine);end()
 }
 if(rank)bowFX(rank,t,k,pull)
}
function glove(k,rank,shine,t,side,w=0,gear){
 if(k>.03||rank>=2)glow(4,0,9+12*k+rank,shine);
 D('M-9 -6L-1 -7Q7 -10 9 -3L9 4Q6 9 -3 7L-9 6Z',grad(-6,6,'#ffb33b','#ba4826','#68252a'),ink,2.1);
 D('M-3 -3L-5 -10L2 -6L7 -8L7 -3L4 3L1 4Z',grad(-8,3,'#ffea92','#fa8b23'),ink,1.12);
 D('M-11 -8L-5 -7L-4 7L-10 7Z',gold,ink,1.2);
 F('M-3 -5L1 -2L1 -1L-3 -2ZM4 -2L7 -5L7 -2L4 -1ZM1 -7L4 -7L2 -4Z',ink);
 L('M0 1L2 4L4 1',ivory,1.52);oval(-7.5,0,2.1,2.5,shine,bronze,.9);
 if(w){
  const [lo,mid,hi]=alloys[w];
  D('M-7 -7Q1 -10 8 -5L10 3L4 7L-6 7Z',grad(-6,7,hi,mid,lo),ink,1.64);
  motif(w,4,2,.25,.89);
  D('M2 0L4 -4L8 0L5 4Z',hi,ink,1);star(5,0,2.5)
 }
 if(gear)Costume20.glove(c,gear,t,k,rank);
 if(rank)knuckleFX(rank,t,k,side);
}
function swingCurve(a,from,wind,cut,follow=0) {
 const s=n=>(1-cos(PI*clamp(n)))*.5;
 if(a<.16)return mix(from,wind,s(a/.16));
 if(a<.35)return mix(wind,cut,s((a-.16)/.19));
 if(a<.51)return mix(cut,cut+follow,s((a-.35)/.16));
 return mix(cut+follow,from,s((a-.51)/.49))
}
window.drawHero=function(ctx,x,y,p={},time=0,scale=1){
 const {job=0,dir=1,run,air,vy=0,attack=0,combo=0,skill=0,hurt,dash,tier=0,ranks=[],awake=false}=p;
 const kit=p.items20&&window.Costume20?Costume20.parts(p):null;
 const weapon20=kit?.[0],coat20=kit?.[1],shoes20=kit?.[2],charm20=kit?.[3];
 const rank=level(p.rank??ranks?.[0]),robe=level(ranks?.[1]),boots=level(ranks?.[2]),jade=level(ranks?.[3]);
 const scene=rank>=3&&time>0&&ctx.getTransform?ctx.getTransform():null;
 const t=time,progress=clamp(attack),contact=skill===3&&job!==3?.43:.26;
 // 与战斗命中帧对齐，出手前转腰蓄势，接触后留出收势时间。
 const a=progress<contact?.35*progress/contact:.35+.65*(progress-contact)/(1-contact);
 const mage=job===1,bowman=job===2,boxer=job===3;
 const runT=t*(mage?17.6:bowman?16.4:boxer?13.5:15),foot=sin(runT),step=cos(runT);
 const breathe=sin(t*(mage?2.8:boxer?4.8:3.4));
 const k=swingCurve(a,0,0,1,-.06),load=swingCurve(a,0,1,0),walk=run&&!air&&!dash?1-k:0;
 const melee=(job===0||job===3)&&!hurt&&!dash;
 const kick=melee?swingCurve(a,0,-.4,1,-.58):0;
 const after=swingCurve(clamp((a-.07)/.93),0,-.17,1,-.33);
 const recoil=sin(PI*clamp((a-.5)*2))*sin(PI*clamp((a-.5)*2)*2);
 const {hair:h=0,face=0,hat=0,coat=0,back=0,weapon=0,dye=0}=wardrobe(p.style)||{};
 const rush=dash?1:max(walk,.44*k,air?.62:0),base=coats[job]||coats[0];
 const garb=dyes[dye]||fabrics[coat];
 const col=garb|| (coat20?.z&&!awake?coat20.cloth:awake?[night,'#2755a8',base[2],blueFire]:base);
 const shine=rank>=2?fire(rank,t,.72):awake?blueFire:weapon?alloys[weapon][2]:weapon20?weapon20.glint:base[3];
 const look=!awake&&[1,2,3].includes(p.look)?p.look:0;
 const [cloth,deep,bright]=garb?[garb[1],garb[0],garb[2]]:coat20?.z&&!look?[coat20.base,coat20.dark,coat20.top]:outfits[look];
 const upper=boxer&&(combo===2||skill===3),cross=boxer&&combo===1&&!skill;
 const crouch=dash?7:hurt?3:mage?load*2.7-k*2.2:boxer?load*(upper?5:3)+k*(upper?-4:1.6):load*2+k*(combo===2?4:1.4);
 const footbase=mage?-24:boxer?-19:-21;
 const y0=footbase+crouch+(air?0:walk?(1-(mage?1.8:boxer?4.3:3.3)*step*step)*walk:breathe*(mage?1.24:boxer?1.16:.76));
 const posture=mage?-.045:bowman?.065:boxer?.14+.026*breathe:.02;
 const stride=mage?.14:bowman?.3:boxer?.2:.225;
 const tilt=dash?(mage?.38:.56):hurt?-.28:posture+walk*stride+(air?.1:0)+k*(mage?.19:bowman?-.16:upper?-.2:boxer?.22:combo===2?.37:combo===1?.08:.28)-load*(mage?.13:bowman?.07:boxer?.25:.31)+.078*kick;
 const headY=-17+breathe*.37,headA=hurt?-.32:-tilt*.54+breathe*.024+.048*load-.037*k;
 // 半像素对齐脚底锚点，避免贴地时细轮廓随小数滚动反复发虚。
 const snap=v=>Math.round(v*2)*.5;
 start(ctx,snap(x),snap(y),dir,scale);
 if(robe>=3||boots>=3||jade>=3)attireFX(robe,boots,jade,t,rush,air,y0);
 local(k*(mage?1:bowman?-2:boxer?6:4)+3*kick,y0);
 if(back){
  local(0,0,tilt);backwear(back,t,rush,tilt);end()
 }
 if(awake||h||look===3){
  local(0,0,tilt);local(1,headY,headA);
  if(awake)spectreHair(t,rush,after,tilt);
  else if(h)hairFall(h,t,rush,k);
  else longPony(t,rush,after,tilt);
  end();end()
 }
 for(let side of [1,-1]){
  const j=side*step;
  const spread=mage?7:boxer?14.5:bowman?12:10.5;
  let X=side*(spread+k*(mage?3:bowman?3:combo===2?9:6)+load*2),Y=-y0-1,angle=0;
  if(air){
   X=side===1?(mage?7:15):(boxer?-19:-14);
   Y=side===1?(mage?15:10)+clamp(vy/500)*7:(mage?21:17)-clamp(vy/500)*10;
   angle=side===1?.16:-.65;
  }
  if(walk){
   X=mix(X,side*foot*(mage?14:boxer?21:19)-(bowman?5:2.5),walk);
   Y-=max(j,0)*(mage?9:boxer?12:13)*walk;
   angle=walk*(-max(j,0)*.82-side*foot*.13)
  }
  if(dash){X=side===1?13:-22;Y=side===1?12:7;angle=side===1?0:-.48}
  leg(side*4,X,Y,angle,side===-1,boxer?1.16:mage?.92:1,boots,t,rush,shoes20)
 }
 local(0,0,tilt);
 // 龙门短衫和飘带，动作先由腰传至肩，再由肩传到腕。
 const tail=after*14+recoil*3.7+(mage?7:boxer?-8:bowman?5:0),lift=after*6+recoil*7+(bowman?5:mage?-3:0);
 if(!back)backGear(job,col,t,rush,k,load,tilt,awake);
 if(awake){
  ribbon(-6,-19,47+24*rush+tail,8,17-20*rush-lift,t*9+1.6,'#245bcd',blueFire);
  ribbon(-4,-23,45+22*rush+tail,6,5-10*rush-lift,t*9.4,ice,'#31abff',robe,t)
 }else{
  ribbon(-6,-20,34+24*rush+tail,8,16-18*rush-lift,t*8+1.6,cloth,deep);
  ribbon(-5,-20,31+20*rush+tail,10,7-11*rush-lift*.76,t*8,cloth,deep,robe,t)
 }
 let x1=-16-11*walk*foot,y1=-4-3*walk,x2=21+5*walk*foot,y2=-6-3*walk;
 let wangle=-.34+breathe*.058-tilt-walk*.15;
 if(mage){
  x1=-16-4*foot*walk;y1=-7+breathe*1.3;x2=25+2*walk*foot;y2=-6+breathe;
  wangle=-1.09+.084*breathe-tilt+.34*walk
 }
 if(bowman){x1=-11-11*walk*foot;y1=-5;x2=35+3*walk*foot;y2=-11-3*walk;wangle=.18-tilt+.37*walk}
 if(boxer){
  x1=-10+2*breathe-6*foot*walk;y1=-8-1.6*breathe;
  x2=22-1.4*breathe+6*foot*walk;y2=-16+1.1*breathe;wangle=-.24-.1*breathe-tilt
 }
 if(air){x1=-22;y1=-16+clamp(vy/400)*13;x2=bowman?35:24;y2=-10}
 const up=combo===1||skill===2,stab=(combo===2||skill===3);
 let bowPull=20,arrow=0,arm1Angle=-.22;
 if(a>0&&job===0){
  x2=swingCurve(a,x2,up?16:24,stab?38:32,-4);
  y2=swingCurve(a,y2,up?-2:-16,-14,up?-5:3);
  wangle=swingCurve(a,wangle,up?.5:stab?-.35:-1.05,up?-.27:stab?-.01:.1,up?-.51:stab?0:.39)-k*tilt;
  x1=swingCurve(a,x1,-8,-25,-1);
  y1=swingCurve(a,y1,-9,up?-2:stab?-12:-8,-2)
 }else if(a>0&&mage){
  x2=swingCurve(a,x2,25,skill===3?31:33,-4);
  y2=swingCurve(a,y2,-19,skill===3?-21:-14,-1.8);
  wangle=swingCurve(a,wangle,-1.31,skill===3?-.92:skill===2?-.54:-.08,.08)-k*tilt;
  x1=swingCurve(a,x1,-14,-22,-2);y1=swingCurve(a,y1,-11,-3,.72);
 }else if(a>0&&bowman){
  // 左手持弓，右手贴弦。将弦点从弓的局部坐标映回肩部，松弦后手向后退。
  x2=swingCurve(a,x2,34,38,-3.5);
  y2=swingCurve(a,y2,-12,-15,1);
  wangle=swingCurve(a,wangle,-.11,skill===3?-.6:-.016,-.02)-k*tilt;
  const draw=clamp(a/.16),release=clamp((a-.31)/.04);
  const nock=mix(20,58,draw*(2-draw));
  bowPull=mix(nock,20,release);
  const hold=draw*clamp((.38-a)/.09);
  x1=mix(x1,x2-.68*nock*cos(wangle),hold);
  y1=mix(y1,y2-.68*nock*sin(wangle),hold);
  arrow=draw*(1-release)
 }else if(a>0&&boxer){
  const guard=skill===1||skill===3;
  x2=swingCurve(a,x2,cross?24:13,cross?-5:upper?32:39,cross?3:-6);
  y2=swingCurve(a,y2,upper?-2:-10,cross?-1:upper?-23:-16,upper?-3:2);
  wangle=swingCurve(a,wangle,-.18,upper?-.91:.05,.15)-k*tilt;
  x1=swingCurve(a,x1,cross?-15:-4,cross?32:guard?-27:-13,guard?1:-4);
  y1=swingCurve(a,y1,-5,cross?-13:guard?-14:-3,1);
  arm1Angle=swingCurve(a,arm1Angle,-.48,cross?-.23:guard?.22:-.51,.1)
 }
 if(dash){x1=-22;y1=-3;x2=boxer?31:bowman?32:24;y2=bowman?-17:-13;wangle=mage?-1:bowman?.25:-.55;arrow=0}
 if(hurt){x1=-24;y1=-12;x2=17;y2=-3;wangle=.24}
 // 脚下是单向平台。落地后限定有效剑尖角度与下弓梢高度，空中保留自由挥动。
 if(!air&&(bowman||job===0)){
  const palmHeight=-(y0+x2*sin(tilt)+y2*cos(tilt)),angle=tilt+wangle;
  if(bowman){
   const need=27*cos(angle)-13.6*sin(angle)+1.75;
   const raise=max(0,need-palmHeight)/cos(tilt);
   y2-=raise;y1-=raise*arrow
  }else if(angle>0){
   const reach=5+54*(1+k*.16+rank*.008);
   wangle=min(angle,Math.asin(clamp((palmHeight-1.5)/reach)))-tilt
  }
 }
 const cut=coat?[0,0,1,2,0,2,1,1][coat]:job;
 sleeve(7,-14,x2,y2,col,false,cut);
 const flutter=rush+after*.36+recoil*.16;
 body(col,tier,flutter,t,coat?0:robe,cut);
 if(coat){
  outerwear(coat,col,t,flutter);
  if(robe){
   local(0,1,flutter*.095,coat===3?.77:1,coat===6||coat===7?1.46:1);
   trimFX(robe,t);end()
  }
 }else if(look){
  D('M-9 -6Q0 -3 10 -6L9 -2L0 0L-10 -2Z',cloth,deep,1.2);
  if(look===1)blossom(3,-2,.64);
  else{D('M2 -3L6 -7L9 -3L6 1Z',bright,gold,1.15);tassel(6,0,rush*.55+.14*sin(t*4),cloth,.7)}
 }
 if(coat20)Costume20.hem(c,coat20,t,flutter,coat);
 if(charm20)Costume20.jade(c,charm20,t,flutter);
 if(jade)jadeFX(jade,t);
 if(job!==3){
  local(x2,y2,wangle);
  if(scene){
   if(job===0)wake(p,scene,0,5+54*(1+k*.16+rank*.008),0,rank,t);
   if(job===1)wake(p,scene,0,43+sin(t*4)*1.2,0,rank,t);
   if(job===2){wake(p,scene,0,-13.6,-27,rank,t);wake(p,scene,1,-13.6,27,rank,t)}
  }
  if(job===0){sword(rank,k,shine,t,melee?a:0,up,stab,awake,weapon,weapon20);tassel(-13,0,-wangle-tilt+.53*rush+sin(t*6)*.2+k*.5,awake?blueFire:weapon?alloys[weapon][1]:red,.88)}
  if(job===1){staff(t,k,rank,shine,weapon,weapon20);tassel(20,0,-wangle-tilt+.47*rush+sin(t*5)*.2,weapon?alloys[weapon][1]:red)}
  if(job===2){bow(t,k,rank,shine,bowPull,arrow,weapon,weapon20)}
  end();palm(x2,y2,wangle);
 }else{local(x2,y2,wangle,1.11);wake(p,scene,0,9,0,rank,t);glove(cross?.24*k:k,rank,shine,t,0,weapon,weapon20);end()}
 sleeve(-8+(cross?9*k:0),-14,x1,y1,col,true,cut);
 if(mage)handsign(x1,y1,-.42-.7*k);
 else if(!boxer)palm(x1,y1);
 else{local(x1,y1,arm1Angle,1.11);wake(p,scene,1,9,0,rank,t);glove(cross?k:k*.3,rank,shine,t+.28,1,weapon,weapon20);end()}
 D('M-14 -18 Q-6 -14 14 -21L15 -17Q13 -11 8 -10Q-8 -10 -14 -16Z',awake?grad(-19,-10,ice,'#2196ed',night):grad(-19,-10,look||garb?bright:'#ff6a3d',cloth,deep),ink,1.5);
 L('M-10 -16Q1 -14 11 -17',awake?ice:bright,1.3);
 if(coat)capelet(coat,col,t);
 if(coat20)Costume20.shoulder(c,coat20,t,flutter,cross?9*k:0,coat);
 if(charm20)Costume20.pin(c,charm20,t,flutter);
 local(1,headY,headA);
 const mood=hurt?2:load>.52?4:k>.64?(bowman?4:cross||job===0&&stab?5:3):0;
 if(!awake&&h)newHair(h,face,look,mood,t,rush,hat);
 else heroHead(t,col,tier,mood,rush,awake,look,awake?0:face,awake?0:hat);
 if(!awake){
  if(hat)headwear(hat,t,rush);
  else hairPin(job,h?0:look,t,tier)
 }
 end();end();end();end()
};
// 双耳、尾尖、四爪与颈铃分别摆动的小狐。
window.drawFox=function(ctx,x,y,dir=1,time=0,scale=1){
 const t=time,phase=t*9,wave=sin(t*3.7),bounce=1.6*cos(phase*2),iv='#fff7dc';
 start(ctx,x,y,dir,scale);
 local(0,-11+bounce);
 local(-9,-2,-.18*wave+.12);
 D('M0 1Q-25 8 -31 -10Q-35 -21 -26 -29Q-27 -26 -25 -24 Q-26 -33 -11 -35Q-16 -32 -15 -30Q-3 -32 -2 -21Q-7 -25 -13 -18Q-19 -12 -13 -8Q-7 -4 -2 -8Z',grad(-35,0,'#fffceb','#fff6e7','#edb49c'),ink,1.6);
 F('M-26 -27Q-27 -22 -21 -20L-23 -16Q-18 -17 -14 -23Q-7 -26 -3 -22Q-6 -30 -17 -29Q-17 -32 -14 -33Q-25 -31 -24 -22Z','#ef6637');
 F('M-30 -14Q-26 -3 -17 -4L-20 -8Q-23 -9 -24 -15L-25 -11Z','#fffef0');
 end();
 function paw(at,d,k){
  const a=sin(phase+d*PI*.5)*.5;
  const X=at+5*a,Y=9.5-bounce-max(0,d*cos(phase))*4;
  bar(at,0,X,Y-2,6,ink);bar(at,0,X,Y-2,3.3,k);
  oval(X+.6,Y-1,3.6,2.4,k,ink,1.25)
 }
 paw(-10,1,'#e4b196');paw(7,-1,'#e4b196');
 D('M-13 -6Q-6 -10 5 -10Q15 -10 14 0Q12 7 -2 5L-11 7Q-19 6 -13 -6Z',grad(-6,5,'#fffdf3','#f8c3a2'));
 paw(-12,-1,iv);paw(5,1,iv);
 F('M-14 1Q-16 -4 -9 -6L5 -8L11 0L9 2L5 1Q3 -1 -2 -1L-8 0L-8 4L-13 3Z',iv);
 local(6,-3);
 L('M-5 -5L-2 0L7 2',ink,5);L('M-5 -5L-2 0L7 2',red,3.1);
 local(4,2,-sin(phase)*.5);oval(0,2,3.6,3.6,gold,ink,1.15);L('M-3 2L3 2M0 2L0 4',bronze,.9);oval(-1,.5,1,.86,ivory);end();end();
 local(8,-12+.73*wave,wave*.055);
 for(let d of [-1,1]){
  local(9*d,-5,d*(.07+.13*sin(4*t+d)),d,.96);
  D('M-6 -3Q-3 -10 10 -16Q12 -2 5 3Z',iv,ink,1.5);
  F('M-2 -4Q0 -7 8 -13Q9 -7 6 -2L4 -4L2 -2L1 -5Z','#ee7763');end()
 }
 D('M-13 -3Q-11 -9 -4 -10L-6 -13L1 -11L2 -14L6 -10Q14 -9 15 -2L18 -1L16 1L20 3L16 5Q13 11 2 12Q-10 12 -14 6L-20 4L-15 1L-19 -2Z',grad(-10,11,'#fffdf3',iv,'#ffe4c7'),ink,1.45);
 F('M-12 -4Q-10 -9 0 -10L6 -9Q12 -8 14 -4L9 -3L3 -4L-5 -2Z',iv);
 F('M-4 -9L2 -5L7 -10L6 -6L2 -2L-3 -6Z M1 -11L3 -9L2 -7L0 -9Z M-14 1L-8 4L-15 3Z M-13 5L-7 6L-12 7Z M13 3L16 1L15 3Z','#e83424');
 local(-4,1,0,.68,.72);eye(0,0,t+1.7,1);end();local(10,.6,0,.62,.68);eye(0,0,t+1.7,1,1,-1);end();
 D('M0 6Q3 8 7 6Q4 14 0 6Z','#f05d49',ink,.93);oval(3.6,4.5,1.6,1.1,ink);
 end();end();end()
};
// 桃灯镇的灯娘、锻师、药婆和游学书生。
function blossom(x,y,k=1){
 local(x,y,.4,k);
 for(let i=0;i<5;i++){c.rotate(PI*.4);oval(0,-3,2.6,3.6,'#ff83a1',sepia,.7)}
 oval(0,0,2.4,2.4,gold,sepia,.9);end()
}
function paperLamp(x,y,t){
 local(x,y,sin(3*t)*.1);
 glow(0,10,33,'#ff9b32');
 L('M-4 5L0 -4L4 5',ink,1.2);
 D('M-4 4C-12 5 -11 20 -5 21L5 21C10 19 11 5 4 4Z',grad(4,21,'#cc251c','#ffae2e','#ffed7b','#f12f21'),sepia,1.55);
 L('M-2 4Q-6 12 -2 21M2 4Q6 12 2 21 M-8 8Q0 9 8 8 M-8 17Q0 18 8 17',red,.85);
 bar(-5,4,5,4,3.5,ink);bar(-4,21,4,21,3.5,ink);bar(-4,3,4,3,1.4,gold);bar(-3,21,3,21,1.6,gold);
 tassel(0,22,.06*sin(5*t),red,.68);end()
}
function apron(col,id,t){
 const [lo,mid,hi]=col;
 D('M-12 -21L-11 -7L-19 13 Q-2 19 17 13L10 -5L12 -17L6 -21Z',grad(-7,15,hi,mid,lo));
 D('M-1 -4L1 14L12 12L7 -4Z',id===2?lo:ivory,lo,.8);
 L('M-9 -4L-14 12M-6 1L-9 11M15 12Q1 16 -16 12',hi,1.5);
 L('M-7 -18L3 -9M9 -18L-1 -6',ivory,3.2);
 D('M-12 -8Q0 -5 11 -8L11 -3Q2 0 -11 -3Z',id===2?'#923a52':lo,ink,1);
 L('M-11 -7Q-2 -5 10 -7',gold,1.2);
 oval(-4,-5,3,3,hi,sepia,1);
 tassel(-4,-4,.21*sin(t*2),id===2?'#8ae282':red);
 if(id===0)blossom(7,8,.65)
}
function hammer(t){
 local(25,-12,.28+.04*sin(t*3));
 D('M-3 15L-2 -25L2 -25L3 15Z','#a35129',ink);
 bar(0,13,0,-23,.85,gold);
 D('M-17 -32L-12 -34L11 -34L15 -30L15 -18L11 -16L-12 -16L-17 -18Z',grad(-34,-16,'#f9f8d6','#95adbd','#475568','#21233a'),ink,1.8);
 D('M-6 -35L4 -35L4 -15L-6 -15Z','#ba6235',ink,1.2);
 D('M-1 -32L3 -25L-1 -19L-5 -25Z',gold,bronze,1);
 L('M-12 -32L-12 -19M11 -32L11 -18','#cad9d1',1.45);end()
}
function herbBasket(t){
 local(-18,-9);
 for(let i=0;i<7;i++){
  local(0,0,(i-4)*.32+.1*sin(t*3+i),.85,1+i%2*.26);
  D('M0 0Q-6 -9 0 -23Q6 -18 0 0Z',i%2?'#82c768':'#388460',ink,1.1);L('M0 0L0 -17',ivory,.6);end()
 }
 D('M-11 -10L8 -10L10 16L-6 15Z','#c78546');
 L('M-7 -8L-2 14M-3 -8L3 14 M-8 -4L4 -4M-7 2L5 2M-6 9L3 9','#74462a',1.5);
 bar(-11,-10,6,-10,4,ink);bar(-11,-10,6,-10,2.1,gold);blossom(-6,-12,.62);end()
}
function npcHead(id,t){
 const elder=id===2,smith=id===1,girl=id===0,base=elder?'#b7b0b1':smith?'#4d2a22':hair,flash=elder?'#fff4d8':smith?'#975537':'#6f4851';
 if(girl){
  D('M-20 -25Q-16 -40 0 -39Q21 -38 22 -16L17 -1L17 14Q13 18 9 14L8 -8L-13 -6L-20 13Q-29 9 -23 -1Z',base);
  for(let d of [-1,1]){
   local(d*18,-30);
   oval(0,0,10,10,base,ink,1.6);L('M-7 -3Q-3 -9 3 -7',flash,1.6);
   oval(1,-1,7.5,6.5,null,'#a74853',1.75);
   end()
  }
 }
 if(smith){oval(-6,-40,10,10,base,ink,1.8);bar(-14,-36,4,-37,5,gold)}
 if(elder){
  oval(-13,-32,13,12,base,ink,1.6);bar(-24,-24,-9,-45,2.4,sepia);
  oval(-9,-44,2.5,3.5,'#69dbbd',ink,1.1)
 }
 oval(0,-20,22.5,21,base,ink,1.7);
 D('M-15 -22Q0 -34 17 -28 Q25 -20 22 -9 Q19 0 5 0Q-15 -1 -16 -10Q-22 -8 -21 -15Q-20 -18 -16 -15Z',grad(-22,-2,smith?'#db7941':'#f69d71',smith?'#ffa763':skin),ink,1.7);
 if(girl||id===3){
  D('M-18 -15Q-26 -34 -9 -37Q8 -45 18 -33Q25 -30 24 -18Q19 -17 14 -26Q13 -20 8 -17L7 -25Q4 -18 -4 -17L-3 -22Q-9 -21 -10 -12L-12 -7Z',base,ink,1.15);
  L('M-17 -25Q-13 -31 -10 -31 M-8 -32Q-4 -34 1 -34M7 -33L12 -31',flash,2);
  L('M-18 -29L-14 -33M-12 -34L-8 -35','#ffba75',1.22);
  eye(-1,-11.5,t+1.3,1,.95,1,girl?'#ab273c':'#247497');
  eye(15,-12,t+1.3,1,.86,-1,girl?'#ab273c':'#247497');
  L('M-6 -16Q0 -19 3 -16 M12 -17Q16 -20 19 -17',sepia,1.25);
  blush(-6,-6);blush(18,-6,2.7);
  if(girl){D('M3 -5Q6 -4 10 -6Q7 1 3 -5Z','#d73e3d',sepia,.9);
   blossom(-17,-25,1.2);blossom(-22,-19,.73);tassel(-18,-16,.1*sin(t*4),gold,.95);blossom(19,-28,.88);
   D('M5 -17L7 -21L9 -17L7 -15Z',red,sepia,.55)
  }else{
   L('M5 -4 Q7 -2 10 -5',sepia,1);
   D('M-20 -31L-17 -45L-12 -48L6 -48L12 -45L17 -32Z',grad(-48,-32,'#335777',hair));
   D('M-22 -28L-22 -34Q0 -39 21 -32L21 -26Q1 -32 -22 -28Z','#244b74',ink,1.35);
   L('M-20 -31Q0 -36 19 -29',gold,1.1);
   D('M1 -33L5 -38L10 -32L5 -28Z','#77edda',bronze,1.3);
   oval(-2,-41,2,2,gold);
   oval(0,-10,7.1,6.4,'#c3f6fd55',sepia,1.25);oval(15,-10,6,5.9,'#c3f6fd55',sepia,1.25);bar(7,-11,9,-11,1.4,sepia);bar(-7,-12,-13,-14,1.45,sepia)
  }
 }else if(smith){
  D('M-18 -14L-20 -28L-9 -33L18 -28L23 -21Q17 -20 12 -24L13 -21L3 -25L-10 -21L-11 -12Z',base);
  D('M-24 -22L-24 -30Q1 -37 22 -30L23 -24Q0 -27 -24 -22Z',red,ink,1.3);
  L('M-21 -27Q2 -33 20 -27','#ffae47',1.5);
  D('M-9 -17L-5 -20L4 -15L4 -12L-5 -15Z M10 -15L18 -20L20 -17L11 -12Z',base,ink,1);
  oval(-1,-11,2,2.6,ink);oval(15,-11,2,2.5,ink);
  D('M-13 -10Q-8 -3 4 -7Q6 -9 10 -7L18 -5L21 -9L20 0L16 -1Q13 6 6 7L7 4Q-5 9 -13 -2L-12 1Z',base,ink,1.3);
  D('M-3 -4Q4 -2 15 -5Q8 4 -3 -4Z',ivory,ink,.88);
  L('M-8 -2L-5 1M-2 2L3 4M9 3L13 1',flash,1.6);oval(7,-8,3.6,2.25,'#dc7741');
  oval(-17,-9,2.45,3.25,null,gold,1.45);
 }else{
  D('M-17 -14Q-20 -30 -9 -35Q8 -41 20 -28L22 -20Q15 -20 10 -30Q5 -23 -8 -21L-13 -11Z',base,ink,1.2);
  L('M-16 -24Q-12 -33 1 -33M-8 -26Q-3 -25 5 -32M13 -31L18 -25',flash,1.55);
  L('M-6 -16Q-3 -20 3 -18M12 -18Q15 -20 18 -17',flash,2.2);
  L('M-4 -11 Q0 -15 4 -11M12 -11Q15 -14 18 -11 M4 -5Q8 -2 12 -6',ink,1.45);
  L('M-5 -10L-7 -9M-5 -8L-6 -7M18 -9L20 -8',sepia,.7);blush(-5,-6);blush(17,-6,2.3);
  oval(-1,-10,7,6.3,'#fcdea444',bronze,1.5);oval(15,-10,6.1,5.7,'#fcdea444',bronze,1.5);
  bar(6,-11,9,-11,1.45,sepia);bar(-8,-11,-14,-13,1.4,sepia);blossom(-16,-22,.8)
 }
}
function renderNPC(ctx,x,y,id=0,time=0,scale=1){
 id=id|0;
 if(id<0||id>3)id=0;
 const t=time+id*1.7,v=sin(2.4*t),smith=id===1,girl=id===0,elder=id===2;
 const col=[['#982448','#f2657c','#ffb7a4'],['#593432','#ae5830','#efd296'],['#245550','#3e9975','#a7ee9f'],['#28568d','#52aec9','#d6fbfa']][id];
 const y0=(smith?-25:elder?-18:-21)+.65*v;
 start(ctx,x,y,1,scale);
 local(0,y0,0,smith?1.12:1,1);
 for(let d of [-1,1])leg(d*4,d*(smith?12:8),-y0-1,0,d===-1,smith?1.32:.92);
 if(girl){ribbon(-8,-9,20,5,19,t*4,'#ffafae','#ee5266');ribbon(-14,-38,16,4,30,t*4.7,'#ffafae','#ee5266')}
 if(id===3)ribbon(-12,-50,23,6,32,t*4.25,'#458ca6','#205279');
 if(elder)herbBasket(t);
 if(smith){
  D('M-16 -23L1 -26L18 -20L14 1L-15 1Z','#eb8a53');
  D('M-13 -23L-7 -23L-6 -15L9 -15L11 -22L15 -20L13 8Q-1 14 -15 9Z',grad(-19,9,'#7d3f26','#9f4c2f','#582d27'));
  L('M-10 -13L-11 5L9 5L10 -12',gold,1.1);
  D('M-16 -7L16 -7L16 -1L-16 -1Z',boot,ink,1.2);D('M-3 -8L6 -8L6 0L-3 0Z',gold,sepia,1.2);
  sleeve(-13,-17,-20,-3,col,true);palm(-20,-3);sleeve(13,-17,25,-8,col,true);hammer(t);palm(25,-9,.24);
 }else{
  const hy=girl?-16+v*1.75:elder?-9:-6+v;
  sleeve(7,-15,22,hy,col,false);
  apron(col,id,t);
  if(girl){
   bar(18,hy+3,40,hy-8,3.4,ink);bar(18,hy+3,40,hy-8,1.45,gold);paperLamp(38,hy-4,t);
  }else if(elder){
   D('M22 18L22 -9Q27 -10 28 -16Q31 -23 26 -24Q22 -25 21 -19Q19 -19 20 -24Q21 -30 28 -29Q39 -25 32 -14L26 -7L25 18Z','#935135',ink,1.6);
   oval(26,-20,3,3.6,'#6de095',bronze,1);tassel(30,-13,-.32+v*.21);
  }else{
   local(5,-5+v,-.11);
   D('M-13 -10L0 -8L14 -12L16 3L2 8L-11 6Z','#fff2c8',sepia,1.15);
   D('M-13 -7L0 -5L15 -9L16 5L2 10L-11 8Z','#2e688e',ink,1.15);
   L('M0 -5L2 10 M-10 -3L-2 -2 M-9 0L-2 1 M4 -2L12 -5 M5 2L11 0 M5 5L9 4',ivory,1.15);end()
  }
  palm(id===3?20:23,hy+1);sleeve(-10,-14,id===3?-8:-14,id===3?-3+v:-2,col,true);
  palm(id===3?-8:-14,id===3?-3+v:-2)
 }
 local(elder?5:1,smith?-22:elder?-14:-17,.025*v+(elder?.1:0),smith?1.06:1,smith?1.06:1);
 npcHead(id,t);end();end();end()
}
// 街市人物驻足呼吸，缓存一个从吸气到呼气的往返动作，放大的对话头像仍直接描绘。
const townFrames=[[],[],[],[]];
window.drawNPC=function(ctx,x,y,id=0,time=0,scale=1){
 if(!townFrames[id]||scale>1.4||!ctx.canvas?.ownerDocument){
  renderNPC(ctx,x,y,id,time,scale);return
 }
 const u=(time+id*1.7)*2.4;
 const frame=Math.round(18*Math.acos(-sin(u))/PI);
 let sprite=townFrames[id][frame];
 if(!sprite){
  sprite=ctx.canvas.ownerDocument.createElement('canvas');
  sprite.width=192;sprite.height=168;
  renderNPC(sprite.getContext('2d',{willReadFrequently:true}),72,162,id,((1.5+frame/18)*PI)/2.4-id*1.7,1.5);
  townFrames[id][frame]=sprite
 }
 ctx.drawImage(sprite,x-48*scale,y-108*scale,128*scale,112*scale)
};
})();
