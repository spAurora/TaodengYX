"""用离线游戏的人物绘制与衣橱校验接口输出横版穿搭画册。"""
from pathlib import Path
from playwright.sync_api import sync_playwright

BASE = Path(__file__).resolve().parent
WIDTH, HEIGHT = 2560, 1600
LAYOUT = r"""() => {
 const cv=document.querySelector("canvas"),c=cv.getContext('2d'),W=cv.width,H=cv.height;
 const gold='#efcc8f',ivory='#fff1ca',silk='#a7caca',brush='STXingkai',kai='KaiTi',sans='Microsoft YaHei';
 const jobs=['剑客','符师','弓手','拳师'],jobcolor=['#75e9c3','#e3a6ff','#8cdafb','#ffac7a'];
 const role=['长剑','符杖','长弓','拳套'];
 // 依次指定发式、面容、衣裳、头饰、背饰、染色、兵器。强化等级只赋给兵器。
 const models=[
  ['竹笠听风',[1,0,4,1,1,4,1],4,1.34,0],
  ['墨香夜读',[5,4,7,4,1,5,1],3,1.77,0],
  ['桂兔追月',[3,1,6,5,4,7,4],2,1.27,1],
  ['锦鲤贺岁',[6,2,1,3,2,1,2],1,1.11,0],
  ['桃花照水',[4,2,6,6,4,7,4],6,1.27,1],
  ['白狐踏雪',[7,5,2,2,3,5,3],4,1.32,2],
  ['枫林惊羽',[2,3,5,0,0,2,2],8,2.19,0],
  ['金甲破阵',[1,3,3,0,3,3,3],7,1.52,0],
  ['天河龙吟',[7,3,3,7,5,5,5],10,2.24,2],
  ['星落莲台',[5,1,7,6,5,6,4],9,2.37,3],
  ['霜凰引弓',[1,0,2,7,5,4,5],10,1.72,1],
  ['紫电伏虎',[0,3,5,2,3,6,5],10,1.36,3]
 ];
 const keys=Object.keys(FashionArt.names);
 function path(d,fill,line,width=1){
  const p=new Path2D(d);
  if(fill){c.fillStyle=fill;c.fill(p)}
  if(line){c.strokeStyle=line;c.lineWidth=width;c.stroke(p)}
 }
 function mark(s,x,y,size,color=gold,font=sans,weight=400,align='center'){
  c.fillStyle=color;c.font=weight+' '+size+'px "'+font+'", "KaiTi", serif';
  c.textAlign=align;c.textBaseline='middle';c.fillText(s,x,y)
 }
 function box(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
 function line(x,y,X,Y,hue,width=1){
  c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=hue;c.lineWidth=width;c.stroke()
 }
 function dot(x,y,r,hue){ellipse(x,y,r,r,hue)}
 function ellipse(x,y,a,b,fill,edge=null,lw=1){
  c.beginPath();c.ellipse(x,y,a,b,0,0,Math.PI*2);
  if(fill){c.fillStyle=fill;c.fill()}
  if(edge){c.strokeStyle=edge;c.lineWidth=lw;c.stroke()}
 }
 function gradient(x,y,X,Y,...colors){
  let p=c.createLinearGradient(x,y,X,Y);
  colors.forEach((col,i)=>p.addColorStop(i/(colors.length-1),col));return p
 }
 function halo(x,y,r,a,b='00'){
  const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,a);g.addColorStop(1,a.slice(0,7)+b);
  dot(x,y,r,g)
 }
 function diamond(x,y,r,color=gold){
  c.save();c.translate(x,y);c.rotate(Math.PI*.25);box(-r*.5,-r*.5,r,r,color);c.restore()
 }
 function star(x,y,k,col=ivory){
  c.save();c.translate(x,y);c.scale(k,k);
  path('M-1 0Q-.1 -.08 0 -1.45Q.1 -.08 1 0Q.1 .08 0 1.45Q-.1 .08 -1 0Z',col);c.restore()
 }
 function rule(x,y,X){
  line(x,y,X,y,gradient(x,y,X,y,'#c1954f42','#f2d79db3','#c1954f42'),1.7);
  diamond(x,y,5);diamond(X,y,5)
 }
 function cloud(x,y,s,fill){
  c.save();c.translate(x,y);c.scale(s,Math.abs(s));
  path('M0 0Q85 -3 119 -15Q138 -25 167 -21Q187 -42 216 -37Q244 -28 291 -63Q284 -41 237 -29Q209 -22 238 -13Q261 -6 303 -8Q325 -11 366 -18Q351 -3 278 -2Q207 6 160 -6Q138 -13 93 0Q66 8 0 0Z',fill);
  c.restore()
 }
 function lamp(x,y,s){
  c.save();c.translate(x,y);c.scale(s,s);
  line(0,-180,0,-41,'#d8a157',2.4);halo(0,3,99,'#fd561f61');
  ellipse(0,0,32,40,gradient(0,-39,0,39,'#af2523','#f75c30','#fec256','#e84c1e','#8c2326'),'#ffc258',2);
  ellipse(0,0,18,40,null,'#ac2826',2.5);line(0,-41,0,41,'#ac2826',2.4);
  box(-16,-44,32,9,'#7a3521');box(-16,-37,32,3,gold);
  box(-16,35,32,7,'#7a3521');box(-16,35,32,3,gold);
  line(0,42,0,56,gold,3);dot(0,54,6,'#ffc447');
  path('M-3 58L-7 83L0 79L5 85L3 58Z','#f64728');
  diamond(0,0,24,'#ad2a20');star(0,0,12,ivory);
  c.restore()
 }
 function blossom(x,y,r,col){
  c.save();c.translate(x,y);c.rotate(x*.1);c.scale(r,r);
  for(let i=0;i<5;i++){
   c.rotate(2*Math.PI/5);ellipse(0,-.67,.49,.72,col)
  }
  dot(0,0,.32,'#ffdea5');c.restore()
 }
 function frame(){
  const sky=gradient(0,0,0,H,'#153749','#0c202f','#0b1827','#102b3d');
  box(0,0,W,H,sky);halo(W/2,-160,800,'#427d7e7f');
  for(let i=0;i<540;i++){
   const x=32+(i*1021)%2496,y=32+(i*i*71+i*11)%1536;
   dot(x,y,.38+(i%7)*.19,i%2?'#fdf5b647':'#ccf8ff36');
   if(i%23===0)star(x,y,3+i%5,'#f0dba26c')
  }
  for(let d=0;d<2;d++){
   c.save();if(d){c.translate(W,0);c.scale(-1,1)}
   cloud(25,143,1.54,'#81c7c433');cloud(433,138,.92,'#91b6b936');
   cloud(690,111,.66,'#8bbdb522');cloud(806,139,.53,'#95cec124');
   cloud(22,1534,1.81,'#9e80a415');cloud(550,1574,1.23,'#77cbcb14');
   c.restore()
  }
  for(let i=0;i<27;i++)star(690+i*43,56+Math.sin(i*99)*14,1+i%4,'#fce8af64');
  lamp(113,81,.83);lamp(179,68,.55);
  c.save();c.translate(W,0);
  path('M-21 40C-126 88 -86 52 -167 74Q-190 81 -233 63 M-86 64L-119 108L-152 127 M-122 67L-150 39L-174 43 M-113 104L-89 117',null,'#4e202e',9);
  path('M-166 73L-202 96L-241 94M-119 106L-170 100',null,'#4e202e',5);
  for(let [x,y,r] of [[86,66,16],[131,54,12],[164,42,15],[105,97,17],[128,112,13],[150,125,8],[178,74,12],[218,65,12],[197,93,9],[73,51,9],[159,100,10],[97,120,9],[230,103,6],[54,108,7],[276,96,5]])blossom(-x,y,r,r%2?'#f29994':'#e96277');
  c.restore();
  c.strokeStyle='#ae8d56';c.lineWidth=2.1;c.strokeRect(16,16,W-32,H-32);
  c.strokeStyle='#bc9f705e';c.lineWidth=1.1;c.strokeRect(24,24,W-48,H-48);
  for(let u=0;u<2;u++)for(let v=0;v<2;v++){
   c.save();c.translate(u*W,v*H);c.scale(u?-1:1,v?-1:1);
   path('M22 101V54H52V23H103 M33 69V34H69V61H44V47H81',null,'#edcd8acc',2.2);
   diamond(22,101,6);diamond(103,23,6);c.restore()
  }
  mark('桃灯夜行',218,98,53,ivory,brush,400,'left');
  mark('上 元 诡 宴',454,101,26,silk,kai,400,'left');
  mark('四种职业　·　十二套搭配',2213,99,32,gold,kai,400,'right');
  rule(790,95,1074);rule(1486,95,1770);star(1102,95,7);star(1458,95,7);
  mark('霓 裳 阁',1280,102,94,'#071720',brush);
  mark('霓 裳 阁',1280,96,94,gradient(1280,47,1280,137,'#fff7d6','#ffd990','#edaa65'),brush);
  rule(76,166,W-76)
 }
 function roleMark(x,i){
  const tint=jobcolor[i];
  c.save();c.translate(x,219);
  const m=gradient(-235,0,235,0,tint+'00',tint+'1f',tint+'00');
  box(-235,-30,470,60,m);
  line(-180,0,-115,0,tint+'a2',1.7);line(115,0,180,0,tint+'a2',1.7);
  diamond(-112,0,7,tint);diamond(112,0,7,tint);
  mark(jobs[i],-46,2,45,tint,kai,700);mark(role[i],57,2,28,'#c8d7d6',sans,500);
  line(11,-13,11,14,'#dbbc84ad',1.6);c.restore()
 }
 function podium(x,y,tint,n){
  halo(x,y-148,229,tint+'31');
  const u=tint+'2d';
  ellipse(x,y-133,166,166,null,u,1.8);
  c.beginPath();c.arc(x,y-133,172,-2.51,-.63);c.strokeStyle=tint+'40';c.lineWidth=1.7;c.stroke();
  const glintX=x+Math.sin(n*5)*139,glintY=y-133-Math.sqrt(166**2-(glintX-x)**2);
  star(glintX,glintY,8,'#fde4a4db');
  for(let j=0;j<17;j++){
   const px=x+Math.sin(9.13*j+n)*195,py=y-284+(j*41+n*7)%263;
   dot(px,py,2.5-j%3*.75,j%2?tint+'a7':'#f7e3b598');
   if(j%6===0)star(px,py,4.6,ivory)
  }
  ellipse(x,y+7,206,20,'#03121dc0');
  ellipse(x,y+3,192,16,tint+'15',tint+'88',1.7);ellipse(x,y+4,177,12,null,tint+'54',1.1);
  for(let d of [-1,1]){diamond(x+192*d,y+3,7,tint);diamond(x+209*d,y+3,4,gold)}
 }
 frame();
 const rows=3,cols=4,x0=365,dx=610,foot0=566,dy=436;
 for(let j=0;j<4;j++){
  roleMark(x0+j*dx,j);
  if(j)line(x0+(j-.5)*dx,195,x0+(j-.5)*dx,1527,gradient(0,195,0,1527,'#a9c8bd12','#a9c8bd58','#a9c8bd12'),1.35)
 }
 const used=new Set();
 for(let i=0;i<rows;i++){
  if(i)line(77,foot0+i*dy-317,W-77,foot0+i*dy-317,'#7bb5b73c',1.5);
  for(let j=0;j<cols;j++){
   const n=i*cols+j,[title,picks,rank,t,look]=models[n];
   const style=Object.fromEntries(keys.map((k,index)=>[k,picks[index]]));
   if(!Wardrobe.valid({job:j,style,clear:48}))throw Error('衣橱不接受该搭配 '+title);
   used.add(JSON.stringify(style));
   const x=x0+j*dx,y=foot0+i*dy,tint=jobcolor[j];
   podium(x,y,tint,n);
   const shift=style.back===5?[-14,35,58,58][j]:[-53,-11,7,20][j];
   const px=x+shift;
   ellipse(px,y+2,85,9,'#030812ba');
   drawHero(c,px,y,{job:j,dir:1,look,style,rank,ranks:[rank,0,0,0]},t,2.76);
   mark(title,x,y+54,42,ivory,kai,700);
   const key=n===10?'back':style.hat===0?'hair':'hat';
   const label=[FashionArt.names[key][style[key]],FashionArt.names.coat[style.coat],FashionArt.names.weapon[style.weapon]+' +'+rank].join('   ·   ');
   mark(label,x,y+93,24,'#b5d5d9',sans,400)
  }
 }
 if(used.size!==12)throw Error('搭配重复');
 return [...used].length
}"""

def main():
    with sync_playwright() as pw:
        browser=pw.chromium.launch(channel='chrome',headless=True)
        ctx=browser.new_context(viewport={'width':WIDTH,'height':HEIGHT},device_scale_factor=1,offline=True)
        p=ctx.new_page()
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.set_content(f'<meta charset="utf-8"><body style="margin:0"><canvas width="{WIDTH}" height="{HEIGHT}"></canvas>')
        for name in ('hero.js','wardrobe.js'):
            p.add_script_tag(content=(BASE/name).read_text(encoding='utf-8-sig'))
        count=p.evaluate(LAYOUT)
        if errors or count!=12:
            raise RuntimeError((count,errors))
        p.evaluate('() => document.fonts.ready')
        p.screenshot(path=str(BASE/'looks14.jpg'),type='jpeg',quality=97)
        browser.close()
        print('Validated',count,'outfits at',WIDTH,'x',HEIGHT)

if __name__=='__main__':
    main()
