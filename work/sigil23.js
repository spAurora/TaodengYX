// 桃灯夜行 · 招式意象。纯绘制，所有动画由本次施法进度驱动，可暂停和反向拖动。
window.Art23=(()=>{
'use strict';
const {min,max,PI,cos,sin,abs,floor}=Math,TAU=2*PI;
const white='#fffdf1',gold='#ffdc80',ink='#161732',red='#d12842';
const tones={
 wind:['#6effcd','#098c82','#064654'],ice:['#76edff','#3089ec','#163e93'],
 thunder:['#f0afff','#9051ef','#372381'],shadow:['#fc98e3','#ab4fa6','#421957'],
 water:['#80daff','#287ede','#0c3e92'],light:['#ffed85','#eb9734','#934127'],
 earth:['#ffcb78','#c47436','#5f2b29'],fire:['#ffab56','#eb3538','#8a0d41']
};
let c,t,light,mid,dark,beat;
const sat=u=>max(0,min(1,u)),ease=u=>1-(1-sat(u))**3;
function push(x=0,y=0,a=0,s=1,h=s,f=1){
 c.save();c.translate(x,y);if(a)c.rotate(a);if(s!==1||h!==1)c.scale(s,h);c.globalAlpha*=sat(f)
}
const pop=()=>c.restore();
function paint(p,f,l,w){
 if(f){c.fillStyle=f;c.fill(p)}
 if(l){c.strokeStyle=l;c.lineWidth=w;c.stroke(p)}
}
const paths=new Map();
function P(d,f,l,w=1.4){
 let p=paths.get(d);if(!p){p=new Path2D(d);paths.set(d,p)}
 paint(p,f,l,w)
}
function O(x,y,a,b,f,l,w=1.3){
 c.beginPath();c.ellipse(x,y,a,b,0,0,TAU);
 if(f){c.fillStyle=f;c.fill()}if(l){c.strokeStyle=l;c.lineWidth=w;c.stroke()}
}
function grad(a=white,b=light,d=mid){
 const g=c.createLinearGradient(0,-22,0,17);
 g.addColorStop(0,a);g.addColorStop(.54,b);g.addColorStop(1,d);return g
}
function gleam(x,y,r,col=white){
 push(x,y,t*2,r,r);
 P('M0 -1L.17 -.16L.86 0L.14 .12L0 1L-.15 .13L-.92 0L-.17 -.16Z',col);pop()
}
function haze(x,y,r){
 const g=c.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,light+'a3');g.addColorStop(.5,mid+'59');g.addColorStop(1,mid+'00');
 c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
}
function bird(){
 const angle=.54*sin(14*t);
 push(-7,-2,.48-angle*.8,.84,.77);
 P('M2 4Q-4 -30 -34 -45L-23 -28L-35 -34L-28 -17Q-28 -6 0 6Z',grad(light,mid,dark),light);pop();
 P('M20 -3L39 -1L20 2Q9 14 -11 6L-51 16L-31 3L-54 -2L-8 -6Q15 -19 20 -3Z',grad(),dark,2);
 P('M19 -5L40 -1L19 0M-14 2L-46 12L-28 2Z',gold);
 P('M-2 -8Q13 -19 20 -4L5 0Z',dark);O(13,-6,2,2,white);
 push(-5,0,angle,1,.97);
 P('M6 0Q-11 -10 -16 -25Q-23 -41 -59 -51L-41 -36L-57 -41L-38 -25L-52 -30L-33 -15L-46 -19Q-26 5 6 0Z',grad(),dark,2);
 P('M-52 -46Q-27 -36 -21 -21M-43 -32Q-27 -21 -20 -14M-40 -22L-21 -9',null,mid,2.5);
 P('M4 0Q-25 -2 -34 -12Q-16 -9 -9 -16L-1 -9Z',light,white,1);pop()
}
function koi(){
 push(-23,1,.38*sin(15*t));
 P('M1 0Q-10 -20 -41 -23Q-23 -11 -26 -2L-40 12Q-16 14 1 1Z',grad(),dark,2);
 P('M-1 0Q-14 -7 -29 -18M-6 1L-29 7',null,white);pop();
 P('M-26 0Q-14 -23 14 -14Q41 -4 23 8Q-1 21 -26 0Z',grad(),dark,2);
 P('M2 -13Q-8 -17 -14 -7Q-4 -10 -7 2L3 -5L11 -3L8 -11Z',gold,red);
 P('M10 -9Q-2 -2 12 10M24 4Q39 11 46 3M-10 2Q-31 7 -23 19L2 8',null,white,2);
 O(18,-4,4,4,ink,gold);O(19,-5,1,1,white);
 for(let i=0;i<3;i++)O(37+i*9,-11-3*sin(i+13*t),2+i,2+i,light+'80',white,1)
}
function moon(){
 P('M14 -38A40 40 0 1 0 39 15Q-13 20 14 -38Z',grad(),dark,2);
 P('M10 -36Q-30 -8 -5 23Q-17 24 -29 14M2 14Q11 20 26 19',null,white,2);
 gleam(16,-8,11);gleam(30,-19,4,gold);
 push(6,25,.08*sin(9*t));
 P('M-59 8Q-63 1 -52 1H-31C-18 -8 -15 -3 -11 -4Q4 -28 17 -6H39Q50 -8 46 -14Q55 -8 43 0H20Q14 10 5 7H-43Q-55 8 -53 12Z',mid,white);
 P('M-32 1L-1 1Q13 0 7 -6Q1 -10 0 -3M9 5L25 5',null,light,2);pop()
}
function bell(){
 P('M-2 -36C-17 -49 -24 -30 -3 -32C22 -28 19 -52 0 -36M0 -35Q18 -31 24 -16M0 -35Q-20 -35 -24 -16',null,dark,4);
 P('M-2 -36C-17 -49 -24 -30 -3 -32C22 -28 19 -52 0 -36M0 -35Q18 -31 24 -16M0 -35Q-20 -35 -24 -16',null,gold,2.5);
 P('M-8 -22V-30A8 8 0 0 1 8 -30V-22',null,gold,5);
 P('M-26 15Q-17 7 -19 -9C-19 -32 19 -32 19 -9Q18 7 26 15Z',grad(gold,mid,dark),ink,2.2);
 P('M-16 -13L15 -13M-18 -1Q-12 -14 -7 -2Q-3 -14 2 -2Q6 -14 11 -2Q14 -11 17 -2M-21 8H20',null,gold,2);
 P('M-13 -14Q-9 -22 5 -21M-19 11Q0 9 19 11',null,white,1.7);
 P('M0 -8L6 0L0 8L-6 0Z',dark,gold);
 gleam(0,0,4);
 O(0,15,27,6,ink,gold,2.2);O(0,17,6,6,gold,white);
 push(0,21,.33*sin(18*t));P('M-4 -3L-8 26L-4 21L-1 27L2 18L7 26L4 -3Z',red,gold);pop();
 for(const h of [-1,1]){
  push(28*h,1,0,h,1,.45+beat*.45);
  P('M3 -14Q14 -2 3 11M11 -22Q27 0 14 17',null,white,2);pop()
 }
}
function lantern(){
 P('M0 -52V42',null,gold,2);
 O(0,0,23,29,grad(gold,mid,dark),ink,2);O(0,0,15,28,null,light);O(0,0,7,28,null,light);
 P('M-14 -28H14V-22H-14ZM-14 22H14V28H-14Z',dark,gold,2);
 P('M-4 30L-8 51L-3 48L0 54L4 48L8 51L4 30Z',red,gold);
 haze(0,0,25);P('M4 -17Q-10 -6 -5 -3L-10 -5Q-13 13 1 13Q17 11 5 -10L2 -3Z',gold,white);gleam(-2,2,7)
}
function lotus(){
 for(let i=-3;i<=3;i++){
  push(0,20,i*(.4+.12*ease(t*3)),.84,1-abs(i)*.08);
  P('M0 4Q-28 -17 0 -59Q28 -17 0 4Z',grad(white,mid,dark),light,2);
  P('M0 1L0 -46M0 -22L9 -31M0 -12L-9 -20',null,light);pop()
 }
 O(0,20,33,6,light+'aa',white);
 for(let i=0;i<5;i++)gleam(17*i-34,-25-16*sin(i+6*t),i%2?3:7,gold)
}
function antlers(){
 for(const h of [-1,1]){
  push(0,0,0,h,1);
  P('M4 7Q8 -16 30 -23Q37 -27 40 -44L30 -31L28 -46L23 -25L14 -23L7 -50L4 -30L-1 -36L7 -14L-2 1Z',grad(white,gold,mid),dark,1.5);
  P('M9 -2Q26 -12 31 -9Q26 4 11 6Z',white,mid,2);pop()
 }
 P('M-14 -7L0 -15L14 -7L12 8L5 24L0 28L-5 24L-12 8Z',grad(),dark,2);
 P('M-11 0L-5 6L-10 6M11 0L5 6L10 6M-4 20H4L0 24Z',dark,ink);
 P('M0 -9L4 -3L0 6L-4 -3Z',gold,white);
 for(let i=0;i<2;i++)gleam(i?30:-30,-33+7*sin(i+8*t),6)
}
function wheel(){
 push(0,0,t*4);
 for(let k=0;k<8;k++){
  c.rotate(PI/4);
  P('M-7 -19Q-14 -37 8 -48L4 -37L12 -40L7 -23Z',grad(white,mid,dark),light);
  P('M0 -23L4 -36',null,gold,2)
 }
 O(0,0,25,25,dark,gold,2);O(0,0,20,20,mid,light);
 for(let k=0;k<4;k++){c.rotate(PI/2);P('M0 0Q2 -19 14 -9Q6 -11 0 0Z',gold,white)}
 gleam(0,0,12);pop()
}
function lion(){
 for(const h of [-1,1]){
  push(0,0,0,h,1);
  P('M0 -29Q23 -42 34 -25L42 -30L39 -6L48 -9L39 11L43 15L27 26L32 31L0 39Z',grad(mid,dark,ink),light,2);
  P('M7 -24Q39 -40 32 -13L25 -18L31 1L25 17L17 29L0 34V-26Z',grad(),dark,1.6);
  P('M0 -17L16 -20L4 -13L9 -7L24 -15L25 -3L14 1L7 -2L0 7Z',dark);
  P('M9 -6L21 -10L21 -5L14 -3Z',white);O(16,-6,1.8,2.8,red);
  P('M23 2L33 -2L29 7L19 8L27 11L24 17L18 13Z',dark);pop()
 }
 P('M-12 10Q0 17 12 10L10 25Q0 32 -10 25Z',ink,red,2);
 P('M-12 11L-7 22L-5 13M12 11L7 22L5 13Z',white,gold);
 P('M-8 5Q0 0 8 5L0 12Z',dark,ink);
 P('M0 -29L5 -22L0 -12L-5 -22Z',gold,white);
 gleam(0,-21,6)
}
function bamboo(){
 for(let i=-1;i<=1;i++){
  push(13*i,21,i*.39,1,i?.75:1);
  P('M-3 5L-5 -35L-3 -33L-6 -76L3 -77L2 -31L5 -30L4 5Z',grad(),dark);
  P('M-5 -32H5M2 -19L21 -38M-3 -46L-26 -62',null,white,2);
  P('M-15 -53Q-38 -52 -43 -33Q-39 -50 -15 -53M9 -27Q20 -33 43 -23Q27 -21 9 -27M-7 -48Q-18 -37 -25 -23Q-24 -41 -7 -48M18 -37Q22 -51 38 -55Q27 -52 18 -37',light,dark,1.1);
  pop()
 }
}
function stele(){
 push(0,29-30*beat,.06);
 P('M-25 0V-49L-31 -60L0 -75L31 -60L25 -49V0Z',grad(mid,dark,ink),light,2);
 P('M-20 -5V-49L0 -62L20 -49V-5ZM-28 -53H28',null,gold,2);
 P('M-16 -37H14L-11 -20H12M-4 -48L4 -14',null,light,3.5);
 P('M6 -68L-17 -42L4 -45L-15 1L14 -51L-7 -47Z',white);
 for(const h of [-1,1]){
  push(h*(22+beat*18),-22,0,h,1);
  P('M1 -18L11 -30L15 -6L9 6ZM16 0L26 13L14 9Z',grad(),dark);pop()
 }
 pop()
}
function drum(){
 O(0,0,35,35,grad(red,dark,ink),gold,3);
 O(0,0,26,26,grad(),dark,2);
 for(let i=0;i<18;i++){const a=i*TAU/18;O(31*cos(a),31*sin(a),2,2,gold)}
 for(const h of [-1,1]){
  push(12*h,8,-h*(.52+beat*.55));
  P('M-3 38L-2 -19H2L3 38Z',gold,ink);O(0,-20,7,8,red,white,1.6);pop()
 }
 O(0,0,39+beat*13,39+beat*13,null,light+'ad',2)
}
function blades(){
 for(let i=-1;i<=1;i++){
  push(0,25,i*(.55+.35*beat),.95,i?.81:1);
  P('M-3 16V-4L-14 -11L-5 -10L-7 -56L0 -75L7 -56L5 -10L14 -11L3 -4V16Z',grad(white,mid,dark),dark,2);
  P('M0 -72L0 -10L5 -53Z',light);P('M-2 -64V-14',null,white,2.4);
  P('M-12 -12L0 -6L12 -12L10 -5L0 1L-10 -5Z',gold,dark);O(0,-7,3,3,light,white);pop()
 }
}
function star(){
 push(0,0,-t*3);
 for(let i=0;i<6;i++){
  c.rotate(PI/3);
  P('M-6 -7L-9 -25L0 -53L9 -25L6 -7Z',grad(),dark);
  P('M0 -8V-49L7 -25Z',mid);P('M0 -9L-7 -24L0 -43',null,white,2);
  P('M5 -4L18 -34L10 -5Z',gold,white,1)
 }
 O(0,0,11,11,light,white,2);gleam(0,0,20);pop()
}
function flame(){
 push(0,8,.09*sin(t*16),1,.94+.16*beat);
 P('M-9 22C-53 12 -18 -8 -32 -29Q-20 -25 -19 -18C-26 -42 7 -39 -9 -63C26 -51 9 -25 19 -18Q27 -23 25 -39C52 2 21 28 -9 22Z',grad(gold,mid,dark),light,2.6);
 P('M-8 18Q-26 7 -13 -13Q-11 -7 -7 -6Q3 -17 -1 -34Q30 7 6 18Z',gold,white);
 gleam(-1,6,11);pop()
}
function boat(){
 P('M-54 1Q-20 15 47 1L28 19H-31Z',grad(mid,dark,ink),gold,2);
 P('M0 -55V7M-15 8V18M21 7L17 19',null,gold,2.5);
 P('M-3 -53L-3 0H-38Q-12 -31 -3 -53ZM3 -50Q12 -24 30 -8H3Z',grad(),dark,2);
 P('M-7 -35L-17 -13H-6ZM5 -26L13 -12H6',null,mid,2.5);
 for(let i=0;i<3;i++){
  push(7*sin(t*12+i*3),20+i*5,0,1-i*.21,1);
  P('M-58 2Q-53 -4 -43 0H39Q47 1 54 -5L47 3H-39Z',light,white,1);pop()
 }
}
function blossom(){
 for(let k=0;k<5;k++){
  c.rotate(TAU/5);
  P('M0 0C-39 -36 -8 -53 0 -39C9 -53 36 -32 0 0Z',grad('#fffbf0','#ff8aa5',mid),white,1.6);
  P('M0 0L5 -22M0 0L-4 -13',null,red,1.3);O(2,-12,3,3,gold,white,1)
 }
 gleam(0,0,11)
}
// Named choreography also distinguishes side branches sharing the same skill number.
const motifs=new Map();
function set(fn,names){for(const name of names.split(' '))motifs.set(name,fn)}
set(bird,'逐风破 鹤唳穿云 纸鸢钉影 折纸迎风 双飞燕 霜翎破 白雁回身 雷雀探枝 碎瓦惊鸿 归巢引 长风万里 鸿雁投沙 白翎开剪 纸燕衔炭 金乌炼砂 破晓金鸡 金羽贯天 鸦羽织网 芦间穿燕 履水如飞');
set(koi,'回澜诀 石上听泉 饮露还锋 鱼鳞落雨 墨池涌夜 蝉翼掠水 潮头拍岸 伏潮归脉 潮生抱石 纸鱼引渡 息随潮生 砚底生泉');
set(moon,'月钩回鞘 雪映寒汀 古镜分辉 水月倒悬 乌藤饮月 抱月沉江 飞檐借月 水纹分月 霜镜鸣雷 踏月翻身 弯弓照夜 缺月补弦 青萍问心');
set(lantern,'孤灯照骨 倒海翻灯 夜网收灯 残灯缝影 灯船归渡 灯罩扣魂 灯河万盏 点火挑灯 烛心通明');
set(lotus,'朱砚回春 枯荷惊蛰 九转归丹 莲座听雨 石佛推门 金刚震 赤脉周天');
set(bell,'铜铃碎响 檐铃引电 镇魂印 司更巡电 铜钟抱柱 玉漏添水');
set(antlers,'霜蹄踏露 林下鹿哨 雪堆鹿角 银角引霆');
set(wheel,'朝阳开峡 金篆开山 风钻破楼 长虹渡关 曙色开弦 赤轮滚地 金轮伏魔 贯日满弓 白虹照胆');
set(lion,'石狮镇巷 开门两响 伏虎撼山 石狮蹬门 卧虎吞溪 雨打铜人 狐火咒 铁衣晨练');
set(bamboo,'双柳裁风 三叶分梢 竹节穿云 缠枝绊马 暮雨穿林 寒潭芦雪 柳堤试锋 穿竹留白 落叶知秋 烟蓑避雨');
set(stele,'断碑一字 石桩锁地 悬岩落杵 一矢空城 崩崖落斧 卸甲归田 雪岭封关 沉岳归根 孤峰藏锋');
set(drum,'铜鼓传电 惊堂裂鼓 百炉同铸 夜叩三更 擂鼓裂阵 雷鼓撼城 击节壮胆');
set(blades,'天河剑阵 横溪照影 万川入鞘 剪影遁形 过桥无痕 入夜无声 冻浦磨锋 雷书破阵 窗纸替身');
set(boat,'烟雨归帆 逆水摇橹 双桨平波 焚舟破釜');
set(blossom,'梅梢点穴 红绡绕指 花雨裁烟');
function motif(e){return motifs.get(e.name)||({ice:star,fire:flame,water:koi,light:wheel,earth:stele,shadow:moon,thunder:star,wind:bird})[e.element]||blades}

// Marks follow the combat centres in world space. Keep the creature's face visible.
function region(e,k){
 const {shape}=e.tech23;
 if(shape==='chain'){
  const v=e.targets?.[k];if(v)return [v.x,v.y-39]
 }
 const a=typeof Tech23!=='undefined'&&Tech23.area(e,k);
 if(a&&Number.isFinite(a.x+a.y))return [a.x,a.y-36];
 return [e.x+e.dir*e.range*.58,e.y-39]
}
function pulse(x,y,shape,d,age,rot){
 if(age<-.09||age>.24)return;
 const q=ease(age/.24),fade=sat((age+.09)/.075)*(1-q*.92),u=9+d*q;
 push(x,y,rot,1,1,.88*fade);
 if(shape==='rain'||shape==='pillar'||shape==='rise'){
  const h=shape==='rain'?1:-1;
  push(0,0,0,.48+q*.61,h*(.45+q));
  P('M0 -119L-12 -48L-7 -56L-2 4L7 -39L13 -35Z',grad(light+'00',mid,white));
  P('M0 -73L-3 -20L0 6L4 -22Z',white);pop();
  O(0,0,u,u*.26,null,light,3);
 }else{
  for(let i=0;i<2;i++){
   c.rotate(PI);
   c.beginPath();c.ellipse(0,0,u,u*.52,0,.31,2.71);
   c.strokeStyle=light;c.lineWidth=5-3*q;c.stroke();
   c.strokeStyle=white;c.lineWidth=1.4;c.stroke()
  }
 }
 for(let j=0;j<6;j++){
  c.rotate(TAU/6);
  push(0,-u*(1+.25*(j%2)),.12,1,.55+.5*q);
  P('M-2 0L0 -15L3 0L0 6Z',j%2?white:light);pop()
 }
 pop()
}
function draw(ctx,e){
 const spec=e.tech23;
 if(!spec||e.type==='contact'||!(e.t>0&&e.t<1)||!spec.times?.length)return;
 const {shape,times,width,lift}=spec,n=times.length,r=e.range,dir=e.dir<0?-1:1;
 if(!(e.id??e.i))return; // Preserve the compact silhouettes of rapid basic attacks.
 c=ctx;t=e.t;
 [light,mid,dark]=tones[e.element]||tones.wind;
 let k=0;
 while(k+1<n&&t>=times[k+1])k++;
 const age=t-times[k],last=times[n-1],first=times[0];
 beat=1-sat(abs(age)/.17);
 const u=sat((t-first)/max(.35,last-first)),v=ease(t/max(.16,first));
 const fn=motif(e),seed=(e.name?.charCodeAt(0)||0)%23;
 const fly=fn===bird||fn===koi||fn===boat,spin=fn===star||fn===blossom;
 const opacity=min(1,t*13,(1-t)*6.5);
 push(0,0,0,1,1,opacity);c.lineJoin=c.lineCap='round';
 let x=0,y=-113,a=.11*sin(7*t+seed),size=e.id>=25?1.06:.88;
 const [hx,hy]=region(e,k);
 if(shape==='shot'){
  x=52+73*ease(t);y=-83-18*sin(PI*t);size=.57
 }else if(shape==='ring'||shape==='aura'){
  y=-130-30*v+6*sin(t*7);x=22*sin(PI*2*t);
  if(shape==='aura')size=.7
 }else if(shape==='chain'){
  x=62+18*sin(t*PI);y=-116-42*v;a=.23*sin(25*t);
 }else if(shape==='pull'){
  x=(hx-e.x)*dir;y=hy-e.y-91-29*sin(t*PI);
 }else if(shape==='rain'||shape==='pillar'){
  x=(hx-e.x)*dir;y=min(-110,hy-e.y-77-17*cos(10*t));
 }else if(shape==='return'){
  x=41+(r-54)*sin(PI*t);y=-98-21*sin(PI*t);a+=.32*cos(PI*t)
 }else if(shape==='rise'){
  x=42+(r*.69-28)*v;y=-49-(63+lift*.37)*ease(t*1.7);a-=.26
 }else{
  x=36+(r-58)*(fly||shape==='wave'?sat((t+.04)/(.39+.61*last)):.45*v+.39*u);
  y=-97-29*sin(t*PI)-.20*lift;
  if(shape==='arc')y-=19
 }
 if(spin)a+=t*3;
 const weight=size*(.72+.28*v+.11*beat),out=size*31;
 push(e.x,e.y,0,dir,1);
 if(shape==='chain'){
  // Loop a fine conductor through the talisman and the active target.
  const dx=(hx-e.x)*dir,dy=hy-e.y;
  push(0,0,0,1,1,.57+.36*beat);
  c.beginPath();c.moveTo(32,-50);c.quadraticCurveTo(x+27,y+66,x,y);
  if(e.targets?.[k])c.bezierCurveTo(x+49,y-49,dx-20,dy-101,dx,dy);
  c.lineWidth=3.5;c.strokeStyle=mid;c.stroke();
  c.lineWidth=1.25;c.strokeStyle=white;c.stroke();pop()
 }
 if(fly){
  for(const h of [-1,1]){
   push(x-11,y,0,1,h,.77);
   P('M0 0Q-49 0 -79 -14Q-120 -29 -158 -2Q-113 -26 -75 -8Q-24 9 0 0Z',light);
   P('M-27 0Q-76 -15 -114 8',null,white,1);pop()
  }
 }
 // A small local aura and shed fragments only. No whole-screen flashes or blur filters.
 push(x,y,a,weight,weight,.94);haze(0,0,66);fn();pop();
 for(let i=0;i<7;i++){
  const z=(t*1.48+i*.618+seed*.09)%1,b=2.39*i+t;
  const dx=fly?-22-z*74:cos(b)*(out+z*35),dy=sin(b)*(out+z*24)-28*z;
  gleam(x+dx,y+dy,(4+i%4)*sin(z*PI),i%2?light:white)
 }
 pop();
 if(shape!=='shot'&&shape!=='aura'){
  for(let i=0;i<n;i++){
   const dt=t-times[i];if(dt<-.09||dt>.24)continue;
   let [px,py]=region(e,i);
   const w=min(81,max(32,width*.51));
   if(shape==='ring'){
    for(const h of [-1,1])pulse(e.x+h*r*.66,e.y-44,shape,w,dt,h*.41)
   }else if(shape==='arc'||shape==='line'){
    pulse(e.x+dir*r*.81,py,shape,w,dt,(i%2?-.51:.51)*dir)
   }else pulse(px,py,shape,w,dt,shape==='pillar'||shape==='rain'?0:.16*sin(i))
  }
 }
 pop()
}
return Object.freeze({draw})
})();
