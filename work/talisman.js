// 夜巡 · 飞书、豆儿、鬼棘阵和长明灯
(() => {
'use strict';
const {PI,sin,cos,min,max}=Math, ink='#26182b', bronze='#8e431e', gold='#ffbc3e', cream='#fff6c0', red='#ed3e28';
const paths=new Map();
let c;
function push(x=0,y=0,a=0,s=1,v=s){
 c.save();c.translate(x,y);if(a)c.rotate(a);if(s!==1||v!==1)c.scale(s,v)
}
function start(ctx,x,y){c=ctx;push(x,y);c.lineCap=c.lineJoin='round'}
function end(){c.restore()}
function paint(p,f,b,w=1.5){
 if(f){c.fillStyle=f;p?c.fill(p):c.fill()}
 if(b){c.lineWidth=w;c.strokeStyle=b;p?c.stroke(p):c.stroke()}
}
function D(s,f,b=ink,w){
 if(!paths.has(s))paths.set(s,new Path2D(s));
 paint(paths.get(s),f,b,w)
}
function L(s,b,w){D(s,null,b,w)}
function dot(x,y,r,h,f,b,w){c.beginPath();c.ellipse(x,y,r,h,0,0,PI*2);paint(null,f,b,w)}
function grad(a,b,...colors){
 const g=c.createLinearGradient(0,a,0,b);
 colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));return g
}
function glow(x,y,r,color,a=.6,v=1){
 push(x,y,0,1,v);c.globalAlpha*=a;
 const g=c.createRadialGradient(0,0,0,0,0,r);
 g.addColorStop(0,color);g.addColorStop(.35,color+'af');g.addColorStop(1,color+'00');
 c.fillStyle=g;c.fillRect(-r,-r,2*r,2*r);end()
}
function star(x,y,r,b=cream,a=0){
 push(x,y,a,r);
 D('M0 -1Q.04 -.06 .78 0Q.06 .06 0 1Q-.07 .07 -.78 0Q-.07 -.07 0 -1Z',b,null);
 end()
}
function tassel(x,y,a,s){
 push(x,y,a,s);
 L('M0 0V6',ink,2.1);
 D('M-2 4Q-2 9 -4 15L-1 14L1 16L4 15Q2 11 2 4Z',red,ink,1.1);
 L('M-1 6L-2 13M1 8L1 14','#ff9654',1.1);
 dot(0,4,2.5,2.5,gold,bronze,.9);dot(-.7,3.4,.9,.9,cream);end()
}
function letter(){
 D('M-21 -12H21V12H-21Z',grad(-12,12,cream,gold,'#e18434'),ink,1.8);
 D('M-20 11L0 -3L20 11Z','#ffcd5e',bronze,1.2);
 D('M-20 -11L0 4L20 -11Z',grad(-11,4,'#fffbd4','#ffdc76'),bronze,1.4);
 L('M-16 -9H17M-17 9H17',cream,1.2);
 D('M0 -5L6 1L0 7L-6 1Z','#c92825','#a22721',1.2);
 D('M0 -3L4 1L0 5L-4 1Z',red,cream,.9);
 dot(0,1,1.4,1.4,cream)
}
function page(ctx,x,y,t){
 start(ctx,x,y);
 const a=t*3.75+x*.018,p=sin(a);
 glow(0,0,42+3*p,'#ffc438',.68,.88);
 push(0,p*3-4,-.12+sin(a+.6)*.12);
 tassel(14,11,.16+.3*cos(a),.83);
 letter();
 star(-17,-10,5+p*2,'white',.27);
 star(20,8,4-p*2,cream,-.38);end();
 for(let i=0;i<5;i++){
  const q=(i*.22+t*.58)%1;
  star((i%2?1:-1)*(21+5*sin(i+a)),19-q*42,3.3*sin(q*PI),cream,i*.67)
 }
 end()
}
function kid(ctx,x,y,t){
 start(ctx,x,y);
 const a=sin(t*4.2),b=sin(t*4.2+1),blink=t%3.27<.12;
 dot(0,0,17-2*a,3,'#2d102b62');
 push(0,-1+a*3);
 glow(-3,-29,40,'#59ffbc',.6,1.18);
 // 尾焰先扬起，发辫和流苏滞后一拍。
 push(-7,-17,.15*b);
 D('M20 -1Q15 21 -11 13Q-21 11 -22 3Q-19 7 -14 6Q-22 1 -15 -8Q-17 0 -8 0L-1 -7Z',grad(-4,16,'#33c9ab','#dffff5'),'#18314b',1.35);
 D('M10 7Q-4 16 -13 9Q-5 12 -1 7Z','#f4fff8',null);end();
 D('M-8 -33Q-13 -19 -22 -17Q-14 -10 -3 -13L10 -8L15 -18L8 -32Z',grad(-34,-10,'#286e7c','#2e9f8e','#88f7c6'));
 L('M-16 -16L-4 -15L8 -11M-4 -30L8 -17M3 -26L-7 -17',cream,1.7);
 L('M-11 -18L5 -16',ink,4);L('M-11 -18L5 -16',red,2.5);
 tassel(-8,-17,.65+.2*b,.67);
 // 包子头小辫和红绳。
 push(-8,-53,-.23+.14*b);
 D('M-2 0Q-9 0 -11 -4Q-15 -4 -15 -9Q-18 -12 -23 -9Q-20 -18 -12 -13Q-8 -14 -7 -10Q-2 -10 0 -6L4 -4Z','#214453');
 L('M-20 -12Q-16 -15 -13 -12M-11 -11Q-8 -10 -9 -8M-8 -7Q-6 -8 -4 -6','#64cbbe',1.6);
 L('M-14 -8L-12 -14M-9 -4L-5 -10',red,2.4);
 D('M-4 -2L-10 -7L-8 -8L-11 -12Q-4 -13 1 -7Q5 -12 8 -11L7 -5L2 -3Z',red,ink,1.15);
 dot(0,-5,2.8,2.8,gold,bronze,1);end();
 D('M-18 -45Q-19 -58 -4 -58Q13 -61 19 -49L20 -40Q24 -26 4 -25Q-15 -22 -18 -34Q-25 -33 -23 -40Q-26 -44 -26 -49L-19 -44Z',grad(-60,-26,'#82efc7','#e4fff4','#acffdf'),ink,1.8);
 D('M-17 -34Q-23 -42 -17 -52Q-13 -59 0 -59Q18 -61 21 -46Q15 -46 12 -51L13 -47Q9 -48 7 -53Q4 -47 -3 -46L-2 -50Q-7 -44 -12 -44L-11 -40L-15 -42Z',grad(-59,-34,'#345d68','#16374d'));
 L('M-16 -52Q-8 -60 3 -57M6 -57Q11 -57 16 -52','#80e1cb',1.35);
 D('M-12 -40Q-19 -46 -20 -40Q-19 -34 -13 -35','#e6ffec',ink,1.2);
 for(let u of [-3,12]){
  dot(u+(u>0?2:-3),-34,3.4,1.5,'#ff9b91');
  if(blink){push(u,-38);L('M-3 0Q0 -3 3 0',ink,1.7);end()}
  else{
   dot(u,-39,2.95,4.35,ink);
   dot(u+.35,-37,1.8,1.35,'#278d87');
   dot(u+.9,-41,1.16,1.23,'white');dot(u-.8,-38,.55,.56,cream)
  }
 }
 D('M2 -34Q5 -33 8 -34Q5 -27 2 -34Z','#fd7669',ink,1.2);
 D('M4 -48L6 -45L4 -43L2 -45Z',red,null);
 // 两手抱家书。
 push(7,-20,-.18+.04*b,.5);letter();end();
 D('M-13 -28Q-18 -24 -14 -20Q-10 -16 -4 -17L-2 -24Z','#339a88',ink,1.4);
 L('M-6 -24L-8 -18',cream,2.5);
 dot(-3,-21,3.7,3.4,'#d5ffdf',ink,1.3);dot(17,-23,3.2,3.1,'#dbffe9',ink,1.2);
 star(-23,-26+a*5,3.4+b,'#eeffbd',.3);
 end();end()
}
function hazard(ctx,x,y,r,a,t){
 if(a<0||a>=1||r<=0)return;
 start(ctx,x,y);
 const n=max(3,Math.ceil(r/15)*2-1), step=r*2/n;
 const v=min(1,.85+max(0,(a-.6)*8),max(0,(1-a)*10));
 const pulse=.5+.5*sin(a*44);
 c.globalAlpha*=min(1,(1-a)*10);
 glow(0,-3,r*1.18,'#ff291b',.72,.16);
 dot(0,-2,r,7,'#6e0b29d9','#490e24',2.5);
 dot(0,-2,r,6,null,'#ff3d35',2.3);
 dot(0,-2,r*(.3+.7*min(1,a/.6)),4,'#ff633c',cream,1.15);
 if(a<.6){
  // 预警两端标记真实危险区，内圈扩到边缘时发动。
  for(let d of [-1,1]){
   push(d*r,-3,0,d,1);
   D('M0 4V-23L-8 -17L-5 -15L-9 -6L-4 -7Z','#ed2430','#5b1720',1.5);
   L('M-2 -18V-5',cream,1.2);end()
  }
  for(let k=0;k<n;k++){
   const z=-r+(k+.5)*step;
   push(z,-6-a*7-pulse*4,0,min(step/24,.92));
   D('M-8 1L0 -8L8 1L0 -2Z','#ff4b32','#70162e',1.4);
   L('M-6 -1L0 -7L6 -1',cream,1.3);end()
  }
  push(0,-31-a*15,0,1+.09*pulse);
  D('M0 -14L13 0L0 14L-13 0Z','#da2032',ink,2);
  L('M0 -12L11 0L0 12L-11 0Z','#ffcc76',1.2);
  L('M0 -7V1',cream,3);dot(0,5,1.7,1.7,cream);end()
 }else if(v>0){
  for(let k=0;k<n;k++){
   const d=(k-(n-1)/2)/n, h=v*(1-.5*Math.abs(d)-.1*(k%2));
   push(-r+(k+.5)*step,-2,.05*sin(t*13+k),step/27,h);
   D('M-14 0L-10 -37L-6 -31L-9 -54L-5 -49L0 -79L8 -48L4 -42L10 -33L8 -26L14 0Z',grad(-79,0,'#ffcf58','#e6342d','#62133b','#390e35'),ink,1.8);
   D('M0 -78L3 -50L-1 -44L5 -29L1 -37L0 -23L-5 -43Z','#ff8733',null);
   D('M0 -78L0 -50L-3 -43L-4 -50Z',cream,null);
   L('M-8 -34L-5 -19L-2 -24L-2 -10M8 -24L6 -14L9 -7','#ff4932',1.7);
   if(k%2===0)star(-2,-59+sin(8*t+k)*11,4,cream,.43);
   end()
  }
  glow(0,-5,r,'#ff4123',.69,.22);
  for(let k=0;k<n*2;k++){
   const b=((a-.6)*3+.23*k)%1;
   dot(-r+step*.5*(k+.5),-5-b*74,1.5,3, k%2?'#ffef89':'#ef4244')
  }
 }
 end()
}
function ward(ctx,x,y,t,hp=1){
 start(ctx,x,y);
 hp=max(0,min(1,hp));
 const p=sin(4*t), hurt=hp<.35, shine=hurt?'#ff713c':'#5effdd', pale=hurt?'#fff79d':'#e3fff3';
 dot(0,-1,50,5,'#27182c88');
 if(hp>0)glow(0,-66,87,shine,.35+.12*p);
 const stone=grad(-49,-4,'#627783','#27304a','#576172','#212a48');
 D('M-32 -46H32L25 -34L18 -31L21 -20L32 -15L40 -7V0H-40V-7L-32 -15L-21 -20L-18 -31L-25 -34Z',stone,ink,2.3);
 L('M-30 -15H30M-35 -8H35M-17 -30H17','#a5b1a5',2);
 L('M-24 -36H24M-21 -21H21M-36 -4H36',gold,1.8);
 for(let d of [-1,1]){
  push(0,0,0,d,1);
  D('M6 -21H19L13 -27H7L11 -24H6Z','#acb8aa',ink,1);
  D('M5 -7L15 -15H26L19 -7Z','#303552',ink,1);
  L('M18 -13H23L19 -9H15','#babfaf',1.1);end()
 }
 D('M-28 -89H28V-46H-28Z',hp?grad(-87,-45,'#2a284a',hurt?'#923344':'#186579',shine):'#34304b',ink,2);
 if(hp>0){
  glow(0,-62,42,shine,.63);
  push(0,-62,.09*p,.78+hp*.22,.86+.12*p);
  D('M0 16Q-22 9 -12 -11L-8 -5Q-4 -7 -6 -22Q7 -19 6 -8L11 -13Q22 8 0 16Z',shine,pale,1.6);
  D('M1 12Q-10 4 -1 -10Q0 -3 5 -2Q9 7 1 12Z',cream,null);
  star(1,1,11,'white',p*.15);end()
 }
 for(let d of [-1,1]){
  push(0,0,0,d,1);
  D('M20 -89H29V-46H20Z','#a73329',ink,1.8);
  L('M22 -81V-53','#ff9448',1.6);
  D('M18 -89H31V-81L25 -77L18 -81ZM18 -46V-53L24 -57L31 -53V-46Z',gold,ink,1.4);
  L('M19 -83H29M20 -51L24 -54L29 -52',cream,1.2);
  tassel(36,-84,.15*sin(t*3+d),1.24);
  end()
 }
 D('M-38 -49H38L33 -40H-33Z',grad(-48,-40,'#a6c3b3','#34415c'),ink,2);
 L('M-35 -47H35M-31 -40H31',gold,1.5);
 D('M-46 -101Q-34 -89 -6 -108H6Q34 -89 46 -101L38 -86Q0 -79 -38 -86Z',grad(-105,-84,'#84989a','#34415e','#172a44'),ink,2);
 for(let d of [-1,1]){
  push(0,0,0,d,1);
  L('M7 -105Q25 -93 42 -98M10 -102L16 -89M18 -99L24 -89M28 -97L33 -90','#8bb9b0',1.7);
  L('M0 -85Q21 -85 38 -88L45 -99',gold,2.2);
  L('M5 -107Q34 -89 45 -100',cream,1.2);
  end()
 }
 D('M-14 -103L0 -120L14 -103L7 -100H-7Z',gold,ink,1.8);
 dot(0,-106,6,6,hp?shine:'#62334a',ink,1.5);
 D('M0 -100L11 -89L0 -77L-11 -89Z',gold,ink,1.8);
 D('M0 -97L7 -89L0 -81L-7 -89Z',hp?shine:'#70334d',bronze,1.3);
 D('M0 -53L12 -43L0 -30L-12 -43Z',gold,ink,1.7);
 dot(0,-42,6,6,hp?shine:'#49304b',bronze,1.7);
 if(hp){
  star(0,-90,6+p,'white',.3);
  star(0,-43,4-p,'white',-.4);
  for(let i=0;i<12;i++){
   const b=(t*.47+i*.37)%1;
   star((i%2?1:-1)*(32+sin(i+t*2)*9),-5-119*b,sin(b*PI)*3.4,i%2?cream:shine,i)
  }
 }
 if(hp<.75)L('M-23 -16L-17 -12L-21 -7L-16 -3L-17 0M-18 -11L-12 -12L-7 -7',ink,1.9);
 if(hp<.5)L('M18 -101L20 -95L15 -91L20 -88L18 -83L26 -79L21 -70M17 -91L25 -89',ink,2.2);
 if(hp<.25)L('M-29 -72L-22 -65L-28 -57L-22 -51L-24 -45L-16 -39L-22 -33M-24 -45L-31 -46',ink,2.2);
 end()
}
window.Seal={page,kid,hazard,ward};
})();
