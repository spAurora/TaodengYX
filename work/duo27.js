// 双人秘境的画层直接采样同一帧。起手、飞行、实击三份信号彼此独立。
window.Duo27=(()=>{
 'use strict';
 const {PI,sin,cos,abs,max,min,hypot,atan2,floor}=Math,T=2*PI;
 const jade='#60ffdc',mist='#79dbff',pearl='#fffbe2',gold='#ffda78',ruby='#ff778c',
  ice='#baffff',violet='#c299ff',amber='#ffaf48',lime='#adff80',deep='#132342';
 const palette=[
  [mist,lime,ruby,gold,jade,mist,ice,amber,jade],
  [ruby,amber,mist,violet,jade,ice,mist,violet,amber],
  [lime,mist,jade,gold,ice,mist,lime,violet,gold],
  [pearl,gold,jade,amber,mist,gold,amber,ruby,gold]
 ];
 const cap=v=>max(0,min(1,v)),sweep=v=>1-(1-cap(v))**3;
 const paths=new Map();
 function frame(c,q,seat){
  const L=window.Luster27,own=L?.quality?.()||0,remote=L?.quality?.(true)||0;
  if(!(own||remote)||q.done)return null;
  const danger=q.zones.some(a=>a.kind<3),crowded=q.fx.length>4||q.sparks.length>9||q.shots.length>14;
  const levels=seat?[remote,own,own]:[own,remote,own],active=i=>!!levels[i];
  let rich=false,detail=false;
  function budget(i){rich=levels[i]>.5&&!crowded;detail=rich&&!danger}
  const time=q.t;
  function block(x,y,a,sx,sy,fade,paint){
   if(fade<=0||!sx||!sy)return;
   c.save();c.translate(x,y);if(a)c.rotate(a);c.scale(sx,sy);c.globalAlpha*=cap(fade);
   paint();c.restore()
  }
  function stroke(col,w){c.strokeStyle=col;c.lineWidth=w;c.stroke()}
  function fill(col){c.fillStyle=col;c.fill()}
  function wash(y,Y,light,mid,dark){
   if(!rich)return mid;
   const g=c.createLinearGradient(0,y,0,Y);
   g.addColorStop(0,light);g.addColorStop(.42,mid);g.addColorStop(1,dark);return g
  }
  function line(x,y,X,Y,col,w=2){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);stroke(col,w)}
  function curve(x,y,h,v,X,Y,col,w=2){
   c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(h,v,X,Y);stroke(col,w)
  }
  function loop(x,y,w,h,col,l=2,start=0,span=T){
   c.beginPath();c.ellipse(x,y,w,h,0,start,start+span);stroke(col,l)
  }
  function shape(d,base,outline,w=1.6){
   if(!paths.has(d))paths.set(d,new Path2D(d));
   const path=paths.get(d);
   if(base){c.fillStyle=base;c.fill(path)}
   if(outline){c.strokeStyle=outline;c.lineWidth=w;c.stroke(path)}
  }
  function glow(x,y,w,h,col,a=.6){L.glow(c,x,y,w,h,col,a)}
  function star(x,y,r,a,col,v=1){L.star(c,x,y,r,a,col,v)}
  function gem(x,y,r,col){
   c.beginPath();c.moveTo(x,y-r);c.lineTo(x+r*.64,y);c.lineTo(x,y+r);c.lineTo(x-r*.64,y);c.closePath();fill(col)
  }
  function sprigs(x,y,R,p,col,n,seed,leaves=false){
   if(!rich)n=Math.ceil(n*.44);
   for(let i=0;i<n;i++){
    const u=(p+.117*i)%1,a=i*2.4+seed,r=R*(.18+u*.83),dx=cos(a),dy=sin(a);
    const X=x+r*dx,Y=y+r*dy*.7-29*u,h=sin(PI*u);
    if(leaves)block(X,Y,a+u*4,h,h,h,()=>shape('M-11 0Q-1 -7 13 0Q0 5 -11 0',i%2?col:pearl));
    else if(i%3)line(X,Y,X+9*dx*h,Y+9*dy*h,col+'b5',1.8*h);
    else star(X,Y,6*h,a,pearl,h)
   }
  }
  function flare(x,y,X,Y,col,w=1){
   line(x,y,X,Y,col+'40',12*w);line(x,y,X,Y,col,4*w);line(x,y,X,Y,pearl,1.5*w)
  }
  function scroll(x,y,r,a,len,col,thick=12,flat=1){
   block(x,y,0,r,r*flat,1,()=>{
    c.beginPath();c.arc(0,0,1,a,a+len);
    const N=rich?22:10;
    for(let i=N;i>=0;i--){
     const u=i/N,s=a+len*u,k=1-min(.86,thick/r)*sin(PI*u)*(.48+u);
     c.lineTo(k*cos(s),k*sin(s))
    }
    c.closePath();
    fill(col+'ac');loop(0,0,1,1,pearl,2/r,a+.1,len-.1);
    if(rich)loop(0,0,1.046,1.046,col,1.3/r,a-.16,len-.36)
   })
  }
  // 雕花剑格、双色锋、流苏。剑尖在原点，向 +x 刺出。
  function blade(x,y,a,k,col){
   block(x,y,a,k,k,1,()=>{
    shape('M0 0L-24 -7L-88 -6L-96 0L-88 6L-24 7Z',wash(-2,8,ice,col,'#32607f'),deep,3);
    shape('M0 0L-24 -7L-88 -6L-80 0Z',pearl);
    line(-84,0,-29,0,deep,1.6);line(-86,0,-115,0,gold,5);
    shape('M-76 -19L-91 -12L-98 0L-91 12L-76 19L-85 6L-82 0L-85 -6Z',gold,deep,2);
    gem(-89,0,6,deep);gem(-89,0,3,col);
    if(rich){
     line(-101,-3,-101,3,deep);line(-108,-3,-108,3,deep);
     shape('M-112 0Q-129 -13 -142 -4Q-128 -6 -138 8Q-128 2 -112 0',ruby);
     gem(-115,0,6,gold)
    }
   })
  }
  function frost(x,y,h,w,col){
   block(x,y,0,w/28,h/132,1,()=>{
    shape('M-5 0L-28 -72L0 -132L28 -72L10 0Z',col+'cb',ice,2);
    shape('M-28 -72L0 -132L-4 -57L-5 0Z',pearl);
    shape('M-4 -57L28 -72L10 0L-5 0Z',wash(-69,0,'#80f5ff','#477bfe','#37247f'));
    shape('M-4 -57L0 -132L28 -72Z',ice+'be');gem(-4,-57,7,pearl)
   })
  }
  function lotus(x,y,k,p,col){
   block(x,y,0,k,k,1,()=>{
    const n=rich?4:2;
    for(let i=-n;i<=n;i++){
     const w=1-.19*abs(i/n);
     block(0,0,i/n*(.7+.78*sweep(p)),w,w,1,()=>{
      shape('M0 0Q-31 -26 0 -62Q31 -26 0 0',i%2?col+'be':'#269ab5bd',ice,2);
      shape('M0 -56Q-8 -29 0 -12Q8 -29 0 -56',pearl+'bb')
     })
    }
    star(0,-10,12,p*2,gold);loop(0,0,59,9,col,2)
   })
  }
  function feather(x,y,a,k,col,fold=1){
   block(x,y,a,k,k*fold,1,()=>{
    shape('M-48 -4Q-16 -35 35 -2Q17 13 -8 16L-3 10L-21 12L-13 6L-32 5L-25 1Z',col,deep,2);
    shape('M-52 -4Q-9 -7 35 -2Q-11 2 -52 -4',pearl);line(-4,3,-27,20,pearl,1.5)
   })
  }
  function wing(x,y,k,p,col){
   for(const d of [-1,1])block(x,y,0,d*k,k,1,()=>{
    const n=rich?5:3;
    for(let i=n-1;i>=0;i--){
     const a=-.6+i*.22+.34*cos(p*PI);
     feather(59*cos(a),59*sin(a),a+PI,1.14-i*.115,i%2?pearl:col,.7)
    }
   })
  }
  // 兽面绘在角色后方，避免展开时遮挡人物、首领动作与地面判定。
  function beast(x,y,k,p,tiger){
   block(x,y,0,k,k,.94,()=>{
    glow(0,-16,143,117,amber,.67);
    const hide=tiger?wash(-65,54,'#ffdc7d','#e58835','#80362d'):wash(-54,48,'#ffbc41','#d14d36','#672241');
    for(const d of [-1,1])block(0,0,0,d,1,1,()=>{
     if(!tiger)shape('M0 -76L38 -101L43 -73L90 -89L77 -61L119 -28L93 -18L111 24L78 18L67 62L35 50L9 90L0 47Z','#9f3932',gold,4);
     shape('M0 -68L34 -61Q90 -93 65 -32L81 -5L65 -5L75 22L55 19L42 43L19 51L0 65Z',hide,pearl,3);
     if(rich)shape('M0 -21Q15 -31 55 -33Q17 -24 0 -11M9 -54Q26 -67 53 -47Q23 -58 9 -54',gold);
     shape('M38 -54L63 -68L54 -41ZM10 -29L38 -42L29 -51ZM35 5L70 -15L48 10L68 7L35 27Z',deep);
     shape('M0 15L29 2L53 14Q42 39 17 39L0 26Z',pearl);
     shape('M11 -4Q24 -17 57 -25Q41 9 15 2Z',deep);
     shape('M16 -7L47 -18Q36 -2 16 -7',ice);glow(29,-9,25,15,jade);star(26,-9,7+p*3,0,pearl);
     if(!tiger){
      loop(43,-35,15,13,gold,4);loop(43,-35,6,6,pearl,3)
     }else shape('M0 -65L26 -57L5 -52L4 -44L23 -42L3 -34L0 -15Z',deep);
     shape('M0 12L16 7L13 16L0 22Z',deep);
     shape('M15 32L34 29Q30 47 11 59Z',pearl,deep,2);
     for(let i=0;i<3;i++)curve(20,19+i*4,61,5+i*11,94,1+i*16,pearl,1.8)
    });
    gem(0,-27,10,pearl);gem(0,-27,6,ruby)
   })
  }
  function seal(x,y,r,p,col,n=8){
   block(x,y,p*.9,r/66,r/66,1,()=>{
    loop(0,0,66,66,col,3);loop(0,0,59,59,pearl,1.3);
    for(let i=0;i<n;i++){
     const a=i*T/n;gem(cos(a)*66,sin(a)*66,6,gold);
     if(rich){
      loop(0,0,50,50,col,4,a+.04,T/n-.08);
      line(cos(a)*58,sin(a)*58,cos(a)*79,sin(a)*79,col,1.3)
     }
    }
   })
  }
  function tag(x,y,a,k,col){
   block(x,y,a,k,k,1,()=>{
    shape('M-11 -21L11 -21L11 17L0 24L-11 17Z',gold,deep,2);
    shape('M-8 -17H8V14L0 20L-8 14Z','#c73736',pearl,1);
    shape('M-5 -12H5M0 -15V-8L-5 -4H5L-4 5L4 2L0 13',null,pearl,2);
    gem(0,-20,5,col)
   })
  }
  function bolt(x,y,X,Y,p,col,seed){
   let u=x,v=y;
   for(let i=1;i<=7;i++){
    const dx=X-x,dy=Y-y,k=i/7,f=i===7?0:sin(i*3.79+floor(p*9)*1.83+seed)*17/norm(dx,dy);
    const a=x+dx*k-dy*f,b=y+dy*k+dx*f;
    flare(u,v,a,b,col,.82);
    if(detail&&i%3===0)line(a,b,a+(i-4)*21,b+34,ice,2);
    u=a;v=b
   }
  }
  function norm(x,y){return max(1,hypot(x,y))}


  function mark(j,X,Y,p,col){
   const r=68-25*sweep(p);
   glow(X,Y,r*1.45,r*1.45,col,.65);seal(X,Y,r,p,col,[6,8,4,5][j]);
   block(X,Y,0,r/46,r/46,1,()=>{
    if(j===0)shape('M-2 -32A32 32 0 1 0 31 3Q-5 26 -2 -32',gold,pearl,2);
    if(j===1){bolt(0,-132,0,-6,p,col,5);tag(0,0,-.16,1.35,col)}
    if(j===2){
     star(0,0,33,.4+p,col);star(0,0,19,-p,pearl);
     for(let i=0;i<4;i++){const a=i*PI*.5+p;line(31*cos(a),31*sin(a),64*cos(a),64*sin(a),pearl,2)}
    }
    if(j===3){
     shape('M-26 -3L-13 -25L15 -27L27 -3L19 18L-5 29L-24 11Z','#bf7342',gold,3);
     shape('M4 -27L-8 -7L7 -2L-5 27M-7 -7L-26 -3M6 -2L20 17',null,pearl,3)
    }
   })
  }
  function blessing(j,x,y,X,Y,p,col){
   if(j===1){
    glow(x,y-41,263,95,jade,.65);
    for(let i=0;i<(rich?5:3);i++){
     const v=i-(rich?2:1);
     lotus(x+v*(rich?94:152),y-6,(1.28-.29*abs(v))*sweep(p+.23),p,jade)
    }
    loop(x,y-9,260,43,ice,2);loop(x,y-9,249,34,jade,2);return
   }
   curve(x,y-47,(x+X)/2,min(y,Y)-149,X,Y-47,col+'88',5);
   for(const a of q.players){
    if(a.down)continue;
    block(a.x,a.y-55,0,1,1,1,()=>{
     glow(0,0,97,84,col,.55);
     if(!j){
      for(const d of [-1,1])blade(d*(64-19*p),-67,d>0?-.89:-2.25,1.25,col);
      star(0,-12,21,p,gold)
     }else if(j===2)wing(0,-5,1.38,p,col);
     else{
      for(let i=0;i<6;i++){
       const a=i*T/6+p*.46;
       block(cos(a)*49,sin(a)*51,a,1,1,1,()=>{
        shape('M-12 -19L12 -19L23 0L12 19L-12 19L-23 0Z','#326995bc',ice,2);
        gem(0,0,10,gold)
       })
      }
     }
     loop(0,52,68,13,col,3)
    })
   }
  }
  function ultimate(j,x,y,X,Y,p,d,col){
   const up=sweep(p*3+.13);
   if(j===0){
    // 四次落剑，剑身沿天河排列，起落以实际延迟为准。
    const t=p*.78;
    loop(X,Y-9,245*up,38*up,jade,2);
    loop(X,Y-13,215*up,27*up,pearl,1.5);
    glow(X,Y-105,236,178,jade,.45);
    curve(X-200,Y-183,X,Y-317,X+200,Y-183,ice,2);
    for(let i=0;i<4;i++){
     const a=t-(.08+i*.21),b=i===3?0:i===1?148:i===2?-154:52;
     const h=Y-210-55*cos(b/108),u=sweep((a+.125)/.18);
     const cx=X+b+d*(1-u)*44,cy=h+(Y-h-21)*u;
     const alpha=a<-.1?.33:cap(1-max(0,a)*3.4);
     block(cx,cy,0,1,1,alpha,()=>{
      glow(0,-58,52,176,jade);
      blade(0,0,PI*.5+d*.17,i===3?2.18:1.47,i===3?gold:jade);
      if(detail&&a>-.07&&a<.20)for(const s of [-1,1]){
       const h=36+22*sin(i*4+p*12);
       blade(46*s,-h,PI*.5+s*.23,.76,ice)
      }
      if(a>-.09)star(0,0,24,p*2,pearl)
     });
     if(abs(a)<.17){
      for(const k of [-1,1])flare(cx,cy,cx+k*38,cy-101,ice,.62);
      scroll(cx,cy,38+abs(a)*465,p*6,4.2,jade,8,.19)
     }
    }
   }else if(j===1){
    // 三重火印，朱砂符贴着法环旋转。
    const v=p*.78,beat=cap(1-abs(v-(v<.35?.20:v<.65?.50:.80))/.17);
    const r=up*(112+19*beat),z=Y-159;
    glow(X,z,187,168,ruby,.72);seal(X,z,r,p,amber);
    block(X,z,-p,up,up,1,()=>{
     shape('M0 -95L84 48H-84ZM0 95L84 -48H-84Z',null,gold,2.3);
     for(let i=0;i<(rich?6:3);i++){
      const a=i*T/(rich?6:3);tag(98*cos(a),98*sin(a),a+PI/2,.88,gold)
     }
    });
    for(const d of [-1,1]){
     const dx=169*d;
     curve(X+dx,Y-242,X+dx*.45,Y-107,X+dx,Y-17,ruby+'bc',13);
     curve(X+dx,Y-242,X+dx*.45,Y-107,X+dx,Y-17,pearl,2)
    }
    glow(X,Y-36,241,80,amber,.6);
    for(let i=-2;i<=2;i++){
     const x0=X+99*i,h=(80+149*beat)*(1-abs(i)*.21);
     block(x0,Y-9,0,.95,h/131,.67,()=>{
      shape('M-21 0Q-48 -47 -18 -89L-14 -64Q6 -87 -5 -131Q41 -90 24 -24L32 -52L20 0',ruby,amber,2);
      shape('M-6 -1Q-27 -24 7 -75L10 -10L16 -26L9 0',pearl)
     })
    }
   }else if(j===2){
    const v=p*.78;
    glow(X,Y-40,206,63,gold,.47);
    loop(X,Y-12,221,22,amber,2);
    for(let i=0;i<6;i++){
     const a=v-.13*i;
     if(a<-.24||a>.23)continue;
     const dx=[-72,142,-145,22,183,-12][i]*d;
     const cx=X+dx,cy=Y-15;
     const u=cap(1+a/.24),X0=cx-d*152*(1-u),Y0=cy-287*(1-u);
     block(X0,Y0,0,1,1,1-max(0,a)/.23,()=>{
      const len=1-cap(a*7);
      if(len>0){
       flare(0,0,-d*147*len,-282*len,gold,1.4);
       if(rich)for(const s of [-1,1])line(0,-4,-d*(135+s*23)*len,-208*len,amber,2);
       blade(0,0,atan2(287,d*152),.78,gold)
      }
      glow(0,0,56,49,amber);star(0,0,25,p*5,pearl);
      if(a>=0)scroll(0,0,24+a*340,p*6,5,amber,7,.24)
     })
    }
   }else{
    const v=cap((p-.51)*5);
    const cx=x+d*93,cy=y-139+v*61;
    glow(cx,y-25,263,84,gold,.46);
    for(let i=-3;i<=3;i++){
     const w=1-abs(i)/4;
     block(x+111*i,y,0,1,up*(.44+w*.54)*(1-.68*v),.78,()=>{
      shape('M-89 0L-69 -69L-61 -57L-13 -123L-6 -111L21 -168L47 -71L62 -88L98 0',wash(-148,0,'#72637e','#263456','#0d162d'),amber,2);
      shape('M-6 -111L21 -168L47 -71L19 -107L12 -83L-21 -28L2 -96',wash(-169,-46,pearl,gold,'#aa6b4277'));
      if(detail)shape('M-60 -57L-12 -123L-39 -52L-33 -75ZM22 -78L45 -66L73 -19L37 -63L50 -29Z','#c6dbef80')
     })
    }
    beast(cx,cy,up*1.43,p,true);
    for(const i of [0,1]){
     const u=cap((p-i*.55)*2.5);
     if(u>0&&u<1)scroll(x,y-12,52+346*sweep(u),u*4,5.9,i?amber:pearl,21,.15)
    }
   }
  }
  function sword(k,x,y,X,Y,p,d,col){
   const u=sweep(p);
   if(!k){
    block(x,y-47,0,d,1,1,()=>scroll(0,0,103+55*u,-1.94+1.16*u,1.96,col,19,.64))
   }else if(k===1){
    flare(x,y-40,X+d*56,Y-42,col,1.25);
    for(let i=0;i<3;i++)line(x,y-17-i*24,X+d*83,Y-40+i*4,ice,1.8);
    sprigs((x+X)/2,y-52,119,p,col,12,1,true);
    blade(X+d*67,Y-45,d>0?0:PI,1.22,lime)
   }else if(k===2){
    for(const a of [p*5,p*5+PI])scroll(x,y-36,189+34*u,a,2.54,jade,20,.34);
    for(let i=0;i<5;i++){
     const a=p*5+i*T/5,r=183*(1-p);
     glow(x+r*cos(a),y-54+r*sin(a)*.37,22,22,ruby);
     gem(x+r*cos(a),y-54+r*sin(a)*.37,9,ruby)
    }
   }else if(k===5){
    const a=atan2(Y-y,X-x);
    flare(x,y-45,X,Y-50,ice,.93);
    blade(x+(X-x)*u,y+(Y-y)*u-50,a,1.28,ice);
    wing(X,Y-46,1.18,p,mist);loop(X,Y-46,70,65,ice,2)
   }else if(k===6){
    const n=rich?9:5;
    for(let i=0;i<n;i++){
     const a=i*T/n+p*1.72;
     blade(x+193*cos(a),y-79+39*sin(a),-1.54+.37*cos(a),.86,ice)
    }
    scroll(x,y-34,208,p*4,5.8,col,11,.23);
    loop(x,y-46,132,117,col+'a4',2,PI,PI)
   }else if(k===7){
    const xx=X-d*(1-u)*98;
    block(X,Y-8,0,d,1,1,()=>{
     for(const a of [-1,1])block(a*49*u,0,a*.26*u,a,1,.87,()=>{
      shape('M0 0L11 -49L-4 -65L9 -126L51 -109L67 -11Z','#334565',gold,2);
      shape('M11 -49L-4 -65L9 -126L18 -119L10 -69L19 -59Z',amber)
     })
    });
    blade(xx,Y-28-81*(1-u),PI/2-d*.19,1.58,gold);glow(X,Y-26,82,45,amber)
   }
  }
  function rune(k,x,y,X,Y,p,d,col){
   if(k<=1){
    const r=k?.95:.66;tag(x+d*43,y-60,d*.28,r,pearl);
    if(k)wing(x,y-63,.89,p,amber);
    seal(x+d*42,y-61,22+29*p,p,col,4)
   }else if(k===2){
    for(let i=-3;i<=3;i++){
     const u=cap(1.85*p-abs(i)*.16),h=(151-21*abs(i))*sin(u*2.55);
     if(h>1)frost(X+i*53,Y+5,h,27,col)
    }
    glow(X,Y-57,199,87,col,.55)
   }else if(k===5){
    const cx=max(30,min(1250,x-d*163));
    for(let i=0;i<5;i++){
     const a=i*.25;
     frost(cx+(x-cx)*a,y,29+52*sin(a*PI+.12+p),16,ice)
    }
    scroll(cx,y-32,130,p*7,4.8,col,14,.27);
    star(cx,y-93,16,p,ice)
   }else if(k===6){
    for(const a of q.players)if(!a.down){
     const X=a.x,Y=a.y-13;
     for(const e of [-1,1]){
      curve(X+e*52,Y,X-e*89,Y-61,X+e*30,Y-131,jade,4);
      star(X+e*51*cos(p*6),Y-125*p,12,p*5,pearl)
     }
     lotus(X,Y,.87,p,jade);glow(X,Y-52,62,91,mist)
    }
   }else if(k===7){
    bolt(x,y-47,X,Y-63,p,violet,1);
    bolt(X+36*d,Y-219,X,Y-53,p,mist,2);
    seal(X,Y-48,53,p*4,col,5);
    if(rich)for(const e of [-1,1])bolt(X,Y-57,X+e*70,Y-9,p,ice,1)
   }
  }


  function bow(k,x,y,X,Y,p,d,col){
   if(k===6){
    const r=34+246*sweep(p);
    block(x,y-56,0,r,r*.36,.83,()=>{
     loop(0,0,1,1,lime,3/r);c.beginPath();c.arc(0,0,1,0,T);c.clip();
     for(let i=-5;i<=5;i++)for(let e of [-1,1])
      line(-1,i*.44-e,1,i*.44+e,i%2?lime:ice,1.6/r)
    });
    if(rich)for(let i=-3;i<=3;i++)gem(x+i*r*.28,y-53,7,pearl);
    return
   }
   if(k===5){
    block(x-d*123*sweep(p),y-72,0,d,1,1,()=>{
     wing(0,0,1.12,p,col);
     shape('M0 -31L13 -6L6 4L19 35L-1 17L-23 41L-6 3L-13 -9Z',deep,ice,2);
     gem(0,-17,6,pearl)
    })
   }else if(k===7){
    const y1=y-45,y2=Y-42,angle=atan2(y2-y1,X-x);
    line(x,y1,X,y2,col+'90',1.6);
    for(let i=0;i<2;i++){
     const u=.17+.36*i;
     block(x+(X-x)*u,y1+(y2-y1)*u,angle,.46,1,1,()=>seal(0,0,42-p*16,p,col,4))
    }
    star(x+d*67,y1,33,p,col)
   }else if(k===2){
    for(const e of [-1,1]){
     curve(x,y-34,x+d*124,y-47,x+d*47,y-47+e*60,col,4);
     feather(x+d*55,y-47+e*47,e*.64,.65,lime)
    }
   }else if(k===1){
    wing(x,y-61,1.33,p,ice);
    for(const e of [-1,1])star(x+d*41,y-46+e*10,12,p,col)
   }else sprigs(x+d*35,y-50,65,p,lime,7,d,true);
   block(x+d*38,y-45,0,d,1,1,()=>{
    curve(-11,-57,63,0,-11,57,col,5);
    line(-11,-57,-25+32*p,0,pearl,1);
    line(-11,57,-25+32*p,0,pearl,1);
    gem(14,0,8,gold)
   })
  }
  function punch(x,y,a,k,col){
   block(x,y,a,k,k,.91,()=>{
    shape('M-96 -7L-30 -20L-25 -34L10 -35L30 -19L28 16L10 28L-17 20L-76 26L-46 9Z',col,deep,2);
    shape('M-44 -20L-25 -11L-29 7L-16 20L-30 25ZM12 6L-11 1L-5 -9L17 -4L26 -14L27 -1Z',deep);
    shape('M-12 -29L12 -27L26 -18L20 -6L5 -21L-18 -19Z',pearl);
    gem(-35,0,7,pearl)
   })
  }
  function fist(k,x,y,X,Y,p,d,col){
   const u=sweep(p);
   if(!k){
    for(let i=0;i<3;i++)loop(x+d*(35+41*i),y-41,22+11*u,35-i*3,ice,3,p*5+i,4.4);
    punch(x+d*137*u,y-48,d>0?-.2:PI+.2,.81,col)
   }else if(k===1){
    beast(x+d*53,y-101,1.09,p,false);
    for(let i=0;i<3;i++)scroll(x,y-43,65+i*46+113*p,p*2,5.6,gold,7,.27)
   }else if(k===2){
    for(let i=-1;i<=1;i++){
     const o=(X-x)*(1-u);
     curve(x+d*35,y-55,(x+X)/2,Y-88+i*61,X,Y-29+i*20,jade,3);
     block(x+d*47+o*.74,y-61+i*24,0,d,1,1,()=>{
      shape('M-47 0Q12 -23 49 10L21 6L26 11L0 5Z',ice,col)
     })
    }
   }else if(k===5){
    const a=atan2(Y-y,X-x);
    flare(x,y-54,X+d*56,Y-51,col,1.46);
    punch(x+(X-x)*u+d*58,y+(Y-y)*u-43,a,1.14,gold);
    for(let i=0;i<6;i++)star(x+(X-x)*i/6,y-65+sin(i*3)*41,7,p,gold)
   }else if(k===6){
    block(x,y-9,0,.94+u*.19,.91+u*.12,1,()=>{
     glow(0,-72,124,139,gold);
     shape('M-105 -4Q-74 -13 -74 -83C-74 -144 -38 -158 -7 -158H7C38 -158 74 -144 74 -83Q74 -13 105 -4Q0 28 -105 -4Z','#fdc4564f',gold,4);
     loop(0,-161,13,15,gold,5);
     for(const v of [-118,-108,-37,-21])curve(-74,v,0,v+19,74,v,pearl,2);
     for(let i=-2;i<=2;i++)gem(29*i,-63,18,gold);
     loop(0,-5,104,16,gold,4)
    })
   }else if(k===7){
    for(let i=0;i<5;i++){
     const u=cap((p-i*.205+.12)*2.4);
     if(!u||u>=1)continue;
     const cx=x+(46+132*sweep(u))*d,cy=y-65+sin(i*4.21)*47;
     block(cx,cy,0,1,1,min(1,(1-u)*2.4),()=>{
      const hue=i%2?ruby:gold;
      glow(0,0,71,52,hue,.77);
      flare(-d*106,-13,0,0,hue,.8);
      punch(0,0,(d>0?0:PI)+sin(i*1.45)*.26,1.16-.34*u,hue);
      star(14*d,0,17,u,pearl)
     })
    }
   }
  }
  function duo(f){
   const {x,y,X,Y,kind:k}=f,p=cap(f.t),col=k===4?jade:gold;
   const cy=Y-48,u=sweep(p);
   for(const d of [-1,1]){
    const a=y-40,b=(a+cy)/2+d*65;
    const xx=x+(X-x)*u,yy=a*(1-u)**2+2*b*u*(1-u)+cy*u*u;
    curve(x,a,(x+X)/2,b,X,cy,(d>0?jade:col)+'a0',3);
    star(xx,yy,15,p*3,d>0?ice:gold)
   }
   if(k===4){lotus(X,Y,1.43,p,col);wing(X,Y-84,1.22,p,ice)}
   else{
    seal(X,cy,62+p*29,p*3,col,6);
    for(const d of [-1,1])blade(X+d*46,cy-57,d>0?-.9:-2.24,1.23,d>0?gold:jade)
   }
   glow(X,cy,82,74,col);sprigs(X,cy,115,p,col,11,k)
  }
  function outline(f){
   const {x,y,X,Y,kind:k,dir:d,owner:i}=f,p=cap(f.t);
   if(i===2){duo(f);return}
   const j=q.players[i].job,col=palette[j][k];if(!col)return;
   if(k===3)mark(j,X,Y-53,p,col);
   else if(k===4)blessing(j,x,y,X,Y,p,col);
   else if(k===8)ultimate(j,x,y,X,Y,p,d,col);
   else [sword,rune,bow,fist][j](k,x,y,X,Y,p,d,col)
  }
  function under(){
   for(const f of q.fx){
    if(!active(f.owner)||f.kind>8||f.kind<0)continue;
    budget(f.owner);
    const dim=(danger?.73:1)*(crowded?.73:1);
    block(0,0,0,1,1,dim*min(1,(1-f.t)*4),()=>outline(f))
   }
   for(const a of q.players){
    if(!a.down||!a.revive||!active(2))continue;
    budget(2);const r=a.revive;
    block(a.x,a.y-9,0,1,1,.38+.58*r,()=>{
     glow(0,-32,104,93,jade);lotus(0,0,.6+r*.72,r,jade);
     loop(0,-16,62,62,ice,3,-PI*.5,T*r)
    })
   }
  }
  function front(){
   for(const f of q.fx){
    const {x,y,X,Y,owner:i,kind:k,dir:d}=f,p=cap(f.t);
    if(!active(i)||k<0||k>8)continue;
    budget(i);
    if(i===2){
     const rise=Y-92-32*p;
     c.save();c.globalAlpha*=cap((1-p)*5);
     center(k===4?'归阵':'合击',X,rise,23,k===4?jade:gold,true,5);
     c.restore();continue
    }
    const j=q.players[i].job,col=palette[j][k];
    if(!col)continue;
    block(x,y-49,0,d,1,cap((1-p)*3)*(danger?.62:.9),()=>{
     const u=cap(1-p*2.1);
     glow(33,-2,43*u,43*u,col);star(34,-1,14*u,p*3,pearl);
     if(detail&&p<.72)sprigs(34,-2,56,p,col,7,f.id);
     if(k===0&&(j===0||j===3))scroll(0,0,70+79*sweep(p),p*1.45-1.73,1.75,col,7,.52)
    });
    if(k===8||k===3||j===0&&k===7||j===1&&k===2){
     const cx=k===8&&j===3?x:X,cy=k===8&&j===3?y:Y;
     block(cx,cy-47,0,1,1,cap((1-p)*4)*(danger?.38:.74),()=>{
      sprigs(0,0,k===8?178:79,p,col,k===8?18:8,f.id);
      if(k===8)scroll(0,33,104+76*p,p*4,3.1,col,6,.16)
     })
    }
   }
  }
  function shot(b){
   budget(b.owner);
   const j=q.players[b.owner].job,k=b.kind,col=palette[j][k]||ice;
   const a=atan2(b.vy,b.vx),phase=time*7+b.y*.021;
   block(b.x,b.y,a,1,1,danger?.83:1,()=>{
    const trail=j===2?(k===7?151:85):68;
    glow(-15,0,52,27,col);
    if(rich){
     for(let i=1;i<8;i++){
      const v=(i/8+time*2.8)%1,xx=-v*trail;
      star(xx,(4+9*v)*sin(i*4.32+phase),4*(1-v),phase,i%2?col:pearl)
     }
    }
    if(j===1){
     if(k===0){
      curve(-87,12,-40,-19,0,0,ruby,3);tag(-2,0,1.45+sin(phase)*.17,.73,ruby)
     }else{
      shape('M-81 -6Q-37 3 -50 -17Q-12 -4 -8 -14C21 -19 24 21 -8 15Q-34 19 -50 8L-35 6Z','#ff683a',gold,2);
      shape('M-40 0Q-14 5 -13 -7Q10 -12 10 0Q10 11 -7 8Z',pearl);
      star(0,0,9,phase,pearl)
     }
    }else{
     flare(-trail,0,0,0,col,k===7?1.26:.62);
     shape('M14 0L-11 -8L-6 0L-11 8Z',pearl,col);
     if(k===2){
      curve(-94,-9,-51,23,-5,-4,lime,2);feather(-48,0,.3,.4,lime)
     }else if(k===5||k===1){
      for(const sign of [-1,1])feather(-47,sign*10,sign*.45,.48,col)
     }else if(k===7){
      for(const e of [-1,1])curve(-127,0,-39,e*20,6,0,col,2);
      star(-4,0,15,phase,pearl)
     }else{
      line(-48,0,-64,-8,col,4);line(-48,0,-64,8,col,4)
     }
    }
   })
  }
  // Called in hit-local coordinates. No predicted impacts for shots still in flight.
  function impact(h){
   const p=cap(h.t/.57);if(p>=1)return;
   budget(h.side);
   const j=q.players[h.side].job,col=[jade,amber,lime,gold][j],a=h.id*2.39996;
   const size=h.v>=300?1.35:1;
   block(0,0,a,size,size,(1-p)*(danger?.61:.9)*(crowded?.66:1),()=>{
    glow(0,0,48,48,col,.88);
    star(0,0,32*(1-p),p,col);star(0,0,18*(1-p),-p,pearl);
    const r=12+36*sweep(p);
    if(!j){flare(-r,0,r,0,ice,.74);line(-r*.54,-r*.54,r*.54,r*.54,pearl,3)}
    else if(j===1)for(let i=0;i<4;i++)gem(r*cos(i*PI/2),r*sin(i*PI/2),7,col);
    else if(j===2)sprigs(0,0,54,p,col,5,a,true);
    else scroll(0,0,r,p*3,5.3,col,6,.82);
    if(detail)sprigs(0,0,60,p,col,7,h.id)
   })
  }
  return {under,front,shot,impact,active}
 }
 return Object.freeze({frame})
})();
