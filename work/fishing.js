/* 桃灯夜行 · 临水垂钓、鱼谱和野炊 */
(() => {
  'use strict';
  const species=[
    ['桃花鳜','#ff9980','#b42f4c',38],['竹叶青','#87d877','#32785d',25],
    ['稻花鲤','#ffbf52','#bc5629',55],['荷衣鲫','#ff9bc3','#af377c',31],
    ['夜明鳅','#b8a1ff','#46599f',20],['琉璃鲷','#70e9ed','#2052ac',65],
    ['流金沙鳅','#ecd990','#b06827',26],['霜鳞鲑','#b4edff','#568bc7',73],
    ['炭火鲶','#ff713f','#792f44',52],['云翅白鲂','#ffecc5','#869ab3',42],
    ['幽灯鮟鱇','#9eb2ff','#563f8a',33],['月纹锦鲤','#ff645c','#90283c',88]
  ];
  const foods=['山椒烤鱼','白玉鱼羹','荷叶鱼饭'],clock=[120,180,300];
  const gold='#ffda8b',muted='#abcaca',cream='#fff3d9',green='#83f2c4';
  const data=new WeakMap(),clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
  const whole=(n,high=1e9)=>Number.isInteger(n)&&n>=0&&n<=high;
  const limit=s=>Math.min(11,s.clear>>2);
  const known=f=>f.caught.filter(n=>n>0).length;
  const silent=()=>({atk:0,hp:0,def:0,name:'',until:0});
  function sound(name) {if(window.SFX)window.SFX.play(name);}
  function valid(s){
    const f=s.fish;if(f===undefined)return true;
    return !!f&&whole(f.stock)&&[f.caught,f.best].every(a=>Array.isArray(a)&&a.length===12&&a.every(n=>whole(n)))&&
      (!f.meal||(whole(f.meal.id,2)&&whole(f.meal.level,60)&&Number.isFinite(f.meal.end)&&f.meal.end>=0));
  }
  function state(s,t){
    if(!valid(s)||!s.fish)s.fish={stock:0,caught:Array(12).fill(0),best:Array(12).fill(0)};
    let v=data.get(s);
    if(!v||t-v.last>1.5||v.z>limit(s)){
      v={z:clamp(s.pos[0],0,limit(s)),phase:'ready',msg:'',last:t};data.set(s,v);
    }
    v.last=t;return v;
  }
  function values(id,l){
    return {atk:id===1?0:8+Math.floor(l*.35),hp:id===0?0:60+l*8,def:id===0?0:3+Math.floor(l/5)};
  }
  function bonus(s){
    const m=s?.fish?.meal;
    return m&&whole(m.id,2)&&whole(m.level,60)&&Number.isFinite(m.end)&&m.end>s.play?
      {...values(m.id,m.level),name:foods[m.id],until:m.end}:silent();
  }
  function cook(s,id,t,ui){
    const f=s.fish, cost=id+1;
    if(f.stock<cost){ui.toast('还需 '+(cost-f.stock)+' 尾鲜鱼');return;}
    const now=bonus(s);
    f.stock-=cost;
    f.meal={id,level:s.level,end:s.play+clock[id]+(known(f)===12?60:0)};
    const change=bonus(s).hp-now.hp;
    if(change>0)s.hp+=change;
    const v=state(s,t);v.steam=t;v.dish=id;
    sound('coin');ui.toast('吃下'+foods[id]+'，增益已生效',green);
  }
  function aim(v,t){
    return .5-.5*Math.cos(Math.max(0,t-v.bite)*(2.32+v.z*.063));
  }
  function advance(v,t){
    if(v.phase==='wait'&&t>=v.bite){v.phase='bite';sound('lamp');}
    if(v.phase==='bite'&&t>v.bite+5){
      v.phase='ready';v.msg='鱼溜走了，下一次看准青色区提竿。';v.won=false;
    }
  }
  function key(code,s,ui,t){
    if(code!=='Space'&&code!=='KeyF')return;
    const v=state(s,t),f=s.fish,z=v.z;
    advance(v,t);
    if(v.phase==='ready'){
      v.phase='wait';v.cast=t;v.bite=t+1.1+Math.random()*1.6;
      v.center=.31+Math.random()*.38;v.radius=.175-z*.003;v.msg='';v.won=false;
      sound('lamp');return;
    }
    if(v.phase==='wait')return;
    const d=Math.abs(aim(v,t)-v.center);
    v.phase='ready';v.pulled=t;
    if(d>v.radius){v.won=false;v.msg='提空了！等白针移进青色区再提竿。';return;}
    const perfect=d<=v.radius*.27, first=!f.caught[z], extra=(first?30:0)+(perfect?15:0);
    const cm=Math.round(species[z][3]*(perfect?.91+Math.random()*.19:.48+Math.random()*.43));
    const record=cm>f.best[z];
    f.stock++;f.caught[z]++;f.best[z]=Math.max(f.best[z],cm);s.gold+=extra;
    v.won=true;
    v.msg=(first?'新鱼种':perfect?'正中金心':record?'新纪录':'钓到了')+'！'+species[z][0]+'  '+cm+' 厘米'+(extra?'  铜钱 +'+extra:'');
    if(first&&known(f)===12)ui.toast('鱼谱集齐！此后每道菜增益延长 1 分钟',gold);
    sound(first||perfect?'gate':'coin');
  }

  function ellipse(c,x,y,w,h,fill,line=null,weight=1){
    c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);
    if(fill){c.fillStyle=fill;c.fill();}
    if(line){c.lineWidth=weight;c.strokeStyle=line;c.stroke();}
  }
  const paths=new Map();
  function path(c,d,fill,outline=null,w=1.6){
    if(!paths.has(d))paths.set(d,new Path2D(d));
    const p=paths.get(d);
    if(fill){c.fillStyle=fill;c.fill(p);}
    if(outline){c.strokeStyle=outline;c.lineWidth=w;c.stroke(p);}
  }
  function grad(c,y1,y2,...cols){
    let g=c.createLinearGradient(0,y1,0,y2);
    cols.forEach((col,j)=>g.addColorStop(j/(cols.length-1),col));return g;
  }
  function fish(c,x,y,z,time,scale=1,dir=1,shadow=false){
    const [,hi,lo]=species[z],ink='#15232f',slim=[1,4,6,7].includes(z);
    c.save();c.translate(x,y);c.scale(dir*scale,scale*(slim?.72:z===10?1.18:1));
    c.lineCap='round';c.lineJoin='round';
    const color=shadow?'#0c3040':lo;
    c.save();c.translate(-19,0);c.rotate(.23*Math.sin(time*4+z));c.scale(1+.09*Math.sin(time*5),1);
    path(c,'M3 0 Q-6 -12 -17 -14 Q-15 -5 -11 0 Q-14 3 -18 13 Q-6 12 3 0Z',shadow?color:grad(c,-13,12,hi,lo,hi),shadow?null:ink);
    if(!shadow)path(c,'M-12 -8L-5 -2M-12 8L-5 2',null,'#fff8d7a0',1.2);
    c.restore();
    path(c,z===9?'M-14 -7Q-32 -25 -8 -18Q2 -17 8 -9Z':'M-13 -6L-10 -17L-6 -15L0 -19L3 -15L10 -16L13 -9Z',color,shadow?null:ink);
    path(c,'M-22 0C-6 -20 17 -18 25 -2Q31 -2 26 2C15 17 -5 18 -22 0Z',
      shadow?color:grad(c,-13,13,lo,hi,z===11?'#ffe0bb':hi,'#fff6d7'),shadow?null:ink,1.9);
    if(shadow){c.restore();return;}
    if(z%3===1)path(c,'M-18 0Q-6 -4 7 -2',null,lo,3);
    else if(z%3===2)path(c,'M-11 -8Q-9 3 -5 4L-5 -11ZM-2 -12L3 2L5 -12Z',lo);
    else for(const [a,b] of [[-11,0],[-6,-5],[0,-3],[-2,4]])ellipse(c,a,b,2.1,2.1,lo);
    path(c,'M7 0Q-2 2 -8 11Q6 13 7 0Z',hi,lo,1.5);
    path(c,'M11 -6Q5 3 14 8',null,lo,1.5);
    ellipse(c,16,-3,4.6,4.8,'#fff6d5',ink,1.3);ellipse(c,16.6,-3,2.9,3.4,ink);
    ellipse(c,17.9,-4.5,1.2,1.2,'white');
    path(c,'M21 2Q24 4 26 2',null,ink,1.1);
    if([2,8,11].includes(z))path(c,'M22 2Q32 3 31 11M21 3Q26 5 26 13',null,'#ffd284',1.2);
    if(z===10){
      path(c,'M8 -12Q18 -26 26 -12',null,hi,1.7);
      ellipse(c,26,-12,5,5,'#7fffff75');ellipse(c,26,-12,3,3,'#c9ffab');
    }
    if(z===4||z===5)for(let i=0;i<4;i++)ellipse(c,-12+i*5,-2+Math.cos(i)*2,1.7,1.7,'#aaffff');
    path(c,'M-8 -8Q-1 -13 9 -10',null,'#fff4c784',1.9);
    c.restore();
  }

  function scene(c,s,ui,t,v) {
    const {box,text}=ui,z=v.z,waiting=v.phase==='wait',biting=v.phase==='bite';
    const age=t-v.pulled;
    c.save();c.beginPath();c.roundRect(160,136,586,207,9);c.clip();
    panorama(z,160,136,586,198);
    c.fillStyle=grad(c,276,343,'#23556237','#1a6272d8','#0b354cf9');
    c.fillRect(160,276,586,68);
    for(let j=0;j<41;j++){
      const wave=j*2.131+1.6*t;
      c.fillStyle=j%3?'#7dd6cd44':'#ffda936e';
      c.fillRect(160+j*97%592+7*Math.sin(wave),285+j*37%58+1.6*Math.cos(wave),6+j%16,1.6);
    }
    for(let j=0;j<3;j++){
      const a=t*.34+2.06*j;
      c.save();c.globalAlpha=.37;
      fish(c,485+192*Math.sin(a),316+j*8+4*Math.cos(a*6),z,t,.61,Math.cos(a)>0?1:-1,true);
      c.restore();
    }
    c.save();c.translate(276,300);
    const ink='#311f26';
    for(let i=-1;i<2;i++){
      box(i*74-20,-6,17,47,'#5d3730',ink,3);box(i*74-20,-6,5,47,'#8c5840',null,2);
    }
    box(-135,-2,217,19,'#633e30',ink,3);
    for(let i=0;i<6;i++){
      path(c,'M-23 8L-15 -5H17L23 8Z',i%2?'#bf8055':'#d69362',ink,1.9);
      path(c,'M-14 -1L7 -1M-9 4L14 4',null,'#ffd88496',1.5);
      c.translate(-35,0);
    }
    c.restore();
    if(window.drawFox)window.drawFox(c,207,302,1,t,1);
    c.save();c.translate(287,300);
    // A little angler sits on the dock, leaning back with the catch.
    const cast=waiting?clamp((t-v.cast)/.42,0,1):1;
    const lift=age<.9?Math.sin(Math.PI*age/.9):0;
    const angle=-.48*(1-cast)-lift*.42+(biting?.042*Math.sin(t*26):0);
    c.rotate(-lift*.08);
    c.lineCap='round';c.lineJoin='round';
    path(c,'M-19 -8Q-7 -21 18 -16L30 -11L32 3L39 8Q30 16 19 9L15 -1L-7 3Z','#273341',ink,2.8);
    path(c,'M19 5L31 3',null,'#d7bf98',3);
    path(c,'M-17 -44Q-36 -28 -27 -6Q-5 5 18 -10L10 -45Z','#27655e',ink,2.6);
    path(c,'M-21 -39Q-43 -47 -53 -31L-36 -34L-45 -23L-8 -33Z','#d43830',ink,2);
    ellipse(c,-7,-57,24,25,'#301f2a',ink,2);
    ellipse(c,1,-55,20,21,'#ffc999',ink,2);
    path(c,'M-23 -60Q-20 -36 -9 -40L-8 -53L-2 -49L5 -70Z','#332431');
    ellipse(c,11,-56,2.4,4.3,ink);
    ellipse(c,9,-49,4,2.1,'#d46256aa');
    path(c,'M-23 -41Q-1 -29 12 -40L10 -29Q-5 -25 -23 -34Z','#cd3e2b',ink,1.5);
    path(c,'M-8 -87Q-31 -79 -49 -66Q-20 -57 34 -64Q15 -79 -8 -87Z','#e8b761',ink,2.7);
    for(let i=0;i<9;i++){
      c.beginPath();c.moveTo(-7,-84);c.lineTo(-41+8.45*i,-66+2*Math.sin(.36*i));
      c.strokeStyle='#a16831';c.lineWidth=1.1;c.stroke();
    }
    path(c,'M-43 -66Q-17 -60 29 -65',null,'#fff5b0',2.3);
    path(c,'M-11 -28Q2 -36 25 -25L19 -12Q-5 -15 -13 -19Z','#439b83',ink,2);
    path(c,'M18 -25L13 -15',null,'#ffdca4',4);
    c.translate(25,-22);c.rotate(angle+lift*.08);
    path(c,'M-8 5Q108 -91 234 -77',null,ink,5);
    path(c,'M-8 5Q108 -91 234 -77',null,'#e0a150',2.7);
    ellipse(c,0,0,6,5,'#ffce99',ink,1.4);
    c.restore();
    const tipX=312+234*Math.cos(angle)+77*Math.sin(angle);
    const tipY=278+234*Math.sin(angle)-77*Math.cos(angle);
    const fx=waiting||biting?338+234*cast+Math.sin(t*3)*3:558;
    const fy=waiting?305-(1-cast)*85-55*Math.sin(Math.PI*cast)+2*Math.sin(t*4):
      biting?308+3*Math.sin(t*24):288-85*lift+2*Math.cos(t*4);
    c.beginPath();c.moveTo(tipX,tipY);c.quadraticCurveTo(fx+3,tipY+23,fx,fy);
    c.lineWidth=1.35;c.strokeStyle='#fff4cf';c.stroke();
    if(biting||waiting&&cast>=1){
      for(let j=0;j<3;j++){
        const p=(t*(biting?1.5:.7)+j/3)%1;
        ellipse(c,fx,309,5+p*42,2+p*8,null,'rgba(220,255,248,'+(.96-p*.96)+')',1.5);
      }
    }
    if(v.won&&age<.9)fish(c,fx-12,fy+18,z,t,1.13);
    else{
      ellipse(c,fx,fy,5,8,'#fff7bf',ink,1.2);
      ellipse(c,fx,fy-4,5.1,4.3,'#eb463a');
    }
    if(biting) {
      ellipse(c,fx,fy-35+2*Math.cos(t*8),13,14,'#e55b36','#ffedaa',2);
      text('!',fx,fy-34+2*Math.cos(t*8),22,'white','center',true);
    }
    box(172,148,128,32,'#0c2131de','#efd49c90',7);
    text(BOOK[z].name+'  ·  钓点',236,164,16,gold,'center',true);
    c.restore();
    box(160,136,586,207,null,'#ad8751',9);
  }

  function panel(c,s,ui,t){
    const v=state(s,t),f=s.fish,count=known(f),z=v.z;
    const {frame,text,box,btn,hit}=ui;
    advance(v,t);
    const act=()=>key('Space',s,ui,t),waiting=v.phase==='wait',biting=v.phase==='bite';
    c.save();
    frame('溪畔小憩','空格、F 或点击水面  ·  选择图鉴中的鱼可切换已解锁钓点');
    scene(c,s,ui,t,v);hit(160,136,586,207,act);
    box(160,353,586,100,'#0a242f','#527079',9);
    const message=biting?'白针进青色区就提竿，金心有额外铜钱':waiting?'等浮漂沉下去，鱼儿就要咬钩了……':
      v.msg||'抛竿后等鱼咬钩，再看准时机提竿。';
    text(message,178,380,17,biting?gold:v.won?green:cream,'left',true);
    if(biting){
      const left=183,w=373,y=409,a=aim(v,t);
      box(left-4,y-3,w+8,23,'#061622','#587981',5);
      box(left+w*(v.center-v.radius),y,2*w*v.radius,17,'#26bc97',green,3);
      box(left+w*(v.center-v.radius*.27),y,.54*w*v.radius,17,'#ffc44c',cream,2);
      box(left+w*a-3,y-6,6,29,'#ffffff','#14384a',3);
      c.fillStyle=gold;c.fillRect(left,y+24,w*clamp(1-(t-v.bite)/5,0,1),2.2);
    }else if(waiting){
      box(178,410,385,13,'#041c28','#356371',6);
      box(180,412,Math.max(2,381*(t-v.cast)/(v.bite-v.cast)),9,'#55c9ae',null,5);
    }else text('每种鱼首次钓获 +30 铜钱，正中金心 +15 铜钱',178,420,15,muted);
    btn(580,373,150,60,waiting?'等鱼咬钩':biting?'提竿  ·  空格':'抛竿  ·  空格',act,waiting?'off':biting?'gold':'jade',17);

    box(160,465,586,161,'#0a242f','#527079',9);
    const buff=bonus(s);
    text('野炊   ·   鲜鱼 '+f.stock+' 尾',177,489,18,gold,'left',true);
    text(buff.name?buff.name+'   剩余 '+Math.ceil(buff.until-s.play)+' 秒  ·  再吃会替换':
      '做完即食，战斗与行走时计时',729,489,15,buff.name?green:muted,'right');
    const boost=values(2,s.level);
    for(let j=0;j<3;j++){
      const x=174+j*188,h=clock[j]/60+(count===12?1:0);
      box(x,510,181,104,buff.name===foods[j]?'#184846':'#14343e',buff.name===foods[j]?'#62dec3':'#385562',7);
      text(foods[j],x+10,529,17,cream,'left',true);
      text(h+' 分钟',x+168,529,15,gold,'right');
      text(['攻击 +'+boost.atk,'气血 +'+boost.hp+'  防御 +'+boost.def,'兼具前两道效果'][j],x+90,556,15,green,'center');
      btn(x+10,574,161,32,'用 '+(j+1)+' 尾鱼烹饪',()=>cook(s,j,t,ui),f.stock>j?'jade':'off',15);
      if(v.dish===j&&t-v.steam<1.3){
        const p=(t-v.steam)/1.3;
        c.save();c.globalAlpha=1-p;
        for(let k=0;k<5;k++)ellipse(c,x+55+18*k+Math.sin(9*p+k)*8,579-68*p-k*4,3+p*5,4+p*7,'#fff6d4b3');
        c.restore();
      }
    }
    box(758,136,362,490,'#0a242f','#527079',10);
    text('河鲜图鉴',775,163,20,gold,'left',true);
    text(count+' / 12 种',1102,163,17,green,'right');
    for(let j=0;j<12;j++){
      const x=772+(j%3)*113,y=190+Math.floor(j/3)*85;
      const locked=j>limit(s),seen=!!f.caught[j];
      const hover=!locked&&hit(x,y,107,79,()=>{
        if(j===v.z)return;
        v.z=j;v.phase='ready';v.msg='';v.won=false;v.pulled=-2;
      });
      box(x,y,107,79,locked?'#0b1d28':j===z?'#285159':hover?'#224550':'#123440',
        j===z?gold:hover?green:'#32515b',7);
      c.save();c.globalAlpha=locked?.35:seen?1:.7;
      fish(c,x+55,y+29,j,t+j,seen||j===z?.94:.82);
      c.restore();
      text(locked?'第 '+(j+1)+' 章':species[j][0],x+53,y+62,15,
        locked?'#718c94':seen?green:cream,'center',j===z);
      if(seen)text('✓',x+11,y+12,14,green,'center',true);
    }
    box(774,536,330,1,'#32515b',null,0);
    text(BOOK[z].name+'  ·  '+species[z][0],775,558,17,gold,'left',true);
    text('钓获 '+f.caught[z]+' 尾',1103,558,16,cream,'right');
    text(f.best[z]?'最长纪录   '+f.best[z]+' 厘米':'此处尚无纪录，试试抛竿吧',775,583,15,muted);
    text(count===12?'鱼谱已齐，所有菜肴延长 1 分钟':'集齐 12 种鱼，所有菜肴延长 1 分钟',775,607,15,count===12?green:muted);
    c.restore();
  }
  window.Fishing={panel,key,bonus,valid};
})();
