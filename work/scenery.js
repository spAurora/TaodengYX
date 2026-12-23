// Detached canvas bitmaps can be discarded independently of their JS objects.
// A one-pixel sentinel in the unused bleed checks this without reading the game canvas.
const Raster21=(()=>{
 const map=new WeakMap();
 function clock(){return typeof performance==='undefined'?0:performance.now()}
 function mark(im){
  const ctx=im.getContext('2d',{willReadFrequently:true});if(!ctx?.getImageData)return;
  let state=map.get(im);
  if(!state){
   state={};map.set(im,state);
   const stale=()=>{state.bad=true};
   im.addEventListener?.('contextlost',stale);
   im.addEventListener?.('contextrestored',stale)
  }
  state.bad=!!ctx.isContextLost?.();state.due=clock()+250;
  ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.fillStyle='#102431';ctx.fillRect(0,0,1,1);ctx.restore()
 }
 function intact(im){
  const state=map.get(im);if(!state)return true;
  if(state.bad)return false;
  const now=clock();if(now<state.due)return true;state.due=now+250;
  try{return im.getContext('2d').getImageData(0,0,1,1).data[3]>0}catch{return false}
 }
 return {mark,intact}
})();
/* 桃灯夜行 · 十二境。世界坐标下烘焙静态近景，粒子单独按时间采样。 */
(() => {
  'use strict';
  const TAU = 2 * Math.PI, G = 576, W = 1280, H = 720;
  const themes = [
    // stones / wood, depth, metal bands, foliage and flowers, paper lantern
    'ffebc7 e4bb9e 967775 5d4c5c 352c42 211d30 ffc16e a04a34 344f36 78953f c3d86c ff9bb4 fff39b ff5b2e b61c32',
    'f2fdba c7c57d 6a883f 34573c 163838 101e28 eecd7d 895934 124538 3b9451 badd5d fff7c4 fffbbe ffe260 e57529',
    'fff7b4 f0ba62 b96935 7c4329 492c24 2a1922 ffe682 af5127 4d5b23 95a836 ffda40 fff0a6 fffcb3 ff9f3c ce4721',
    'fff1c2 eeb276 b86d54 834354 482e45 291e34 ffd567 bd5a35 135149 3b9a64 cbe371 ffb4d2 fff6b5 f66088 d32045',
    'c6f2ff 86a1d2 536099 353767 1c1a48 140f31 ae8aff 6941b0 193571 4163a4 48d9f1 cf9eff c5ffff 78dfff 5b3ffe',
    'cafff5 85e9e4 418aaa 295689 193767 132242 ffe080 ad6740 0a6368 24a695 62ffcc ff8874 fffaca ffbe5e ee3a55',
    'fff4c4 f7c682 cd7942 965030 5c3023 361b24 90ffff 196f76 8a3f25 d67b27 ffdf64 ff7156 fffab7 fd9b4d be3730',
    'ffffff e3fcff 92b9dc 53729f 2a426d 192a53 ffe5b3 a86759 193d59 478092 e6ffff fffbda fffbd0 ff9231 db3344',
    'ffe0a3 c18969 6c4241 442834 32182a 180d21 ffc654 a95f38 8c211f e24314 ff9b00 ffe530 fff898 ff7c00 eb2304',
    'fffdeb ffe6bf c99b78 717398 4c507d 292d55 ffe47d c17832 167068 4cb395 a2f6ce ffffff ffffe0 93fffb 0699ad',
    'cdfbff 74b7bd 435a71 303650 19192f 0d1024 fcca77 9a4f38 16557b 1999ae 74ffff bcf3ff daffff 13ecfc 0472c4',
    'ffd7af cf9382 865569 4e2c46 2f1832 180f26 ffb654 a5392f 6c1e32 d52e2d ff8440 f66443 fff58e ff4f28 b4122e'
  ].map(s=>s.split(' ').map(a=>'#'+a));
  function rng(seed) {
    return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0; return seed/4294967296;};
  }
  // A viewport covers two or three adjacent strips. A small overlap is painted
  // but never composited twice. Recycle strips instead of allocating a map-sized canvas.
  const STRIP=640, BLEED=4, MAX_STRIPS=5;
  const buffers=[];
  let active=null;
  function sameLayout(s,v){
    if(!v||s.zone!==v.zone||s.room!==v.room||s.width!==v.width||(s.branch||0)!==v.branch)return false;
    const a=s.platforms||[], b=v.platforms;
    if(a.length!==b.length)return false;
    for(let i=0;i<a.length;i++)if(a[i].x!==b[i].x||a[i].w!==b[i].w||a[i].y!==b[i].y)return false;
    return true;
  }
  function layout(s){
    const {zone,room,width}=s,branch=s.branch||0;
    const platforms=(s.platforms||[]).map(({x,y,w,highway})=>({x,y,w,highway}));
    return {zone,room,width,branch,platforms,tiles:new Map(),lights:new Map(),vigils:new Map(),paleLamps:new Map(),
            first:0,last:0,cam:0,dir:1,queued:false};
  }
  function strip(v,i){
    let node=v.tiles.get(i);
    if(node&&Raster21.intact(node))return node;
    if(node)v.tiles.delete(i);
    const used=new Set(v.tiles.values());
    node=buffers.find(a=>!used.has(a));
    if(!node&&buffers.length<MAX_STRIPS){
      node=document.createElement('canvas');node.width=STRIP+2*BLEED;node.height=H;
      buffers.push(node);
    }
    if(!node){
      let choice=-1,best=-1;
      for(const key of v.tiles.keys()){
        if(key>=v.first&&key<=v.last)continue;
        const dist=Math.abs(2*key-v.first-v.last);
        if(dist>best){best=dist;choice=key;}
      }
      node=v.tiles.get(choice);v.tiles.delete(choice);
    }
    build(v,node,i);
    Raster21.mark(node);v.tiles.set(i,node);
    return node;
  }
  function warm(v){
    if(v.queued)return;
    const a=v.first-1,b=v.last+1;
    const need=i=>i>=0&&i*STRIP<v.width&&!v.tiles.has(i);
    if(!need(a)&&!need(b))return;
    const work=()=>{
      if(v!==active)return;
      v.queued=false;
      const next=v.dir>0?v.last+1:v.first-1, other=v.dir>0?v.first-1:v.last+1;
      if(need(next))strip(v,next);
      else if(need(other))strip(v,other);
    };
    v.queued=true;
    if(typeof requestIdleCallback==='function')requestIdleCallback(work,{timeout:180});
    else if(typeof setTimeout==='function')setTimeout(work,20);
  }
  // Cool pigment on the roads only. Leave a sharp edge along walkable surfaces.
  const night=themes.map(t=>t.map((q,i)=>{
    const f=[.79,.62,.49,.52,.56,.67,.63,.55,.49,.47,.51,.59,.7,.6,.58][i];
    return '#'+[1,3,5].map((a,j)=>Math.round(parseInt(q.slice(a,a+2),16)*f*[.8,.92,1][j]+[1,6,14][j]).toString(16).padStart(2,'0')).join('');
  }));
  function build(s,baked,index) {
    const {zone:z,branch}=s;
    const w = Math.max(W,Math.ceil(s.width)), town=s.room===4, arena=s.room===3||s.room===5||s.room>=8;
    const left=index*STRIP-BLEED,right=left+STRIP+2*BLEED;
    const touches=(x,r)=>x+r>=left&&x-r<right;
    const seed=(431590+z*9967+s.room*981+branch*84181)>>>0;
    // Reset the stream per object. Work skipped outside the strip must not
    // change any other object, including the other half of a crossing platform.
    let noise=seed;
    function reseed(group,i){
      let a=(seed^Math.imul(group,73856093)^Math.imul(i,19349663))>>>0;
      a=Math.imul(a^(a>>>16),0x7feb352d);a=Math.imul(a^(a>>>15),0x846ca68b);noise=(a^(a>>>16))>>>0;
    }
    const R=()=>{noise=(Math.imul(noise,1664525)+1013904223)>>>0;return noise/4294967296;};
    const rand=(a,b)=>a+R()*(b-a);
    // A software-backed buffer keeps thousands of tiny paths cheap on scene changes.
    const c=baked.getContext('2d',{willReadFrequently:true});
    c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,baked.width,H);
    c.translate(-left,0);
    const [rim,top,face,shade,deep,ink,gold,brass,leaf,green,bud,fl,light,fire,ember]=(town?themes:night)[z];
    const wood=[1,2,3,10].includes(z), rocks=[4,7,8].includes(z), ornate=[0,5,9,11].includes(z);
    const post=!town?'#362635':[3,11].includes(z)?'#7c2829':z===10?'#513052':wood?'#70412a':deep;
    c.lineJoin='round';c.lineCap='round';
    function grad(x,y,x1,y1,...stops) {
      const a=c.createLinearGradient(x,y,x1,y1);
      stops.forEach((q,i)=>a.addColorStop(i/(stops.length-1),q));
      return a;
    }
    const V=(a,b,...cols)=>grad(0,a,0,b,...cols), X=(a,b,...cols)=>grad(a,0,b,0,...cols);
    function fill(q,x,y,a,b){c.fillStyle=q;c.fillRect(x,y,a,b);}
    function end(q,stroke,n) {
      if(q){c.fillStyle=q;c.fill();}
      if(stroke){c.strokeStyle=stroke;c.lineWidth=n||1;c.stroke();}
    }
    function path(q,pts,stroke,n) {
      c.beginPath();c.moveTo(pts[0],pts[1]);
      for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);
      if(q)c.closePath();
      end(q,stroke,n);
    }
    const line=(q,n,...pts)=>path(null,pts,q,n);
    function oval(q,x,y,a,b=a,rot=0,stroke,n) {
      c.beginPath(); c.ellipse(x,y,a,b,rot,0,TAU);end(q,stroke,n);
    }
    function glow(x,y,r,q,alpha) {
      const g=c.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,q);g.addColorStop(.4,q+'58');g.addColorStop(1,q+'00');
      const a=c.globalAlpha;c.globalAlpha*=alpha;fill(g,x-r,y-r,2*r,2*r);c.globalAlpha=a;
    }
    function strokeCurve(q,n,x,y,b,d,e,f) {
      c.beginPath(); c.moveTo(x,y); c.quadraticCurveTo(b,d,e,f);end(null,q,n);
    }
    function beam(x,y,b,d,r,q) {
      line(ink,r+2,x,y,b,d);line(q,r,x,y,b,d);
      line(rim+'62',r*.16,x-r*.24,y-r*.24,b-r*.24,d-r*.24);
    }
    function lashing(x,y,w,n=4) {
      for(let i=0;i<n;i++) {
        const j=y+2.65*i;
        line(ink,3.5,x-w/2,j,x+w/2,j+1.5);
        line(brass,2.7,x-w/2,j,x+w/2,j+1.2);
        line(gold,1.4,x-w/2,j-.4,x+w/4,j+.65);
        line(rim,.9,x-w/3,j-.7,x-w/6,j-.3);
      }
    }
    function flower(x,y,l) {
      oval(leaf+'cc',x,y+1,l*1.6,l);
      for(let i=0;i<5;i++){
        const a=i*1.257;
        oval(i===4||i===3?rim:fl,x+Math.cos(a)*l,y+Math.sin(a)*l,.86*l,.62*l,a);
      }
      oval('#fff099',x,y,l*.55);
    }
    function grass(x,y,size,bloom) {
      for(let i=0;i<23;i++) {
        const j=rand(-1,1), f=x+j*size*.58, a=f+j*size*rand(.2,1), b=y-size*rand(.21,1)*(1-j*j*.53);
        const l=rand(.05,.13)*size, k=i<9?leaf:i<17?green:bud;
        c.beginPath(); c.moveTo(f-l,y); c.quadraticCurveTo(f,b+1,a,b);c.quadraticCurveTo(f,b+6,f+l,y);end(k);
        if(i<17)strokeCurve(i<9?green:bud,.7,f,y,f,b+4,a,b);
        if(bloom && i%4===3 && i<17)flower(a,b,rand(1.3,2.9));
      }
    }
    function rice(x,y,size) {
      grass(x,y,size*.75,false);
      for(let i=0;i<10;i++) {
        const h=size*rand(.65,1.3),dx=rand(-.88,.88)*h, sx=x+dx*.45;
        strokeCurve(leaf,1.5,sx,y,sx,y-h*1.2,x+dx,y-h*.85);
        strokeCurve(bud,.85,sx-1,y,sx-1,y-h*1.2,x+dx-1,y-h*.85);
        for(let j=0;j<7;j++){
          const a=x+dx+j*1.05*Math.sign(dx)+(j%2?1:-1),b=y-h*.85+j*j*.31;
          oval('#8c4920',a,b+1,1.6,2.55,-dx*.018);oval(j%2?gold:'#fff785',a-.45,b,1.25,2.3,-dx*.018);
        }
      }
    }
    function lotus(x,y,h) {
      for(let i=-2;i<=2;i++) {
        const r=rand(13,24),a=x+i*16,b=y-rand(4,16);
        oval(leaf,a,b,r,r*.38,i*.18,leaf,1.5);
        oval(V(b-r*.4,b+r*.38,bud,green,leaf),a,b-2,r,r*.38,i*.18);
        for(let j=-3;j<=3;j++)line(bud+'88',1,a,b,a+r*.3*j,b-6+Math.abs(j)*1.4+j*i);
      }
      line(leaf,4,x-4,y,x,y-h+1);line(bud,1,x-4,y,x,y-h);
      for(let j=0;j<2;j++)for(let i=-3;i<=3;i++) {
        const l=16-j*5;
        c.save();c.translate(x,y-h+1);c.rotate(i*(.42+j*.12));
        c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-10,-6,0,-l-6);c.quadraticCurveTo(10,-6,0,0);
        end(V(-l-6,0,'#ff669f','#ffb7d7','#fff2da'),'#b8396f',.65);c.restore();
      }
      oval('#ffe886',x,y-h,5,2.5);
    }
    function stone(x,y,w,h,gem=false) {
      const a=x+rand(-.38,.38)*w, b=y-h;
      path(V(b,y,gem?bud:face,shade,deep),[x-w*.52,y,x-w*.46,y-h*.48,a,b,x+w*.45,y-h*.6,x+w*.56,y],ink,1.2);
      path(gem?fl:top,[x-w*.46,y-h*.48,a,b,x+w*.45,y-h*.6,x+w*.17,y-h*.56,x-w*.1,y-h*.62]);
      path(ink+'75',[x+w*.17,y-h*.56,x+w*.45,y-h*.6,x+w*.56,y,x+w*.22,y]);
      line(gem?bud:rim,1.1,x-w*.46,y-h*.48,a,b,x+w*.15,y-h*.82);
      if(gem) {
        line(rim,1.5,a,b,x+w*.15,y-h*.6,x+w*.15,y-4);
        glow(a,b,25,fl,.65);
      }
      if(z===7)oval('#edffff',x,b+h*.17,w*.44,h*.19);
    }
    function fungi(x,y,h) {
      const a=x+rand(-.2,.2)*h,b=y-h,r=h*.53;
      glow(a,b,r*2.8,bud,.32);
      strokeCurve('#60afdf',h*.25,x,y,x,b+7,a,b);
      strokeCurve('#d7ffff',h*.07,x-2,y,x-2,b+7,a-2,b);
      oval(bud,a,b,r,.32*r,0,ink,1.2);
      c.beginPath();c.moveTo(a-r,b);c.bezierCurveTo(a-r,b-r*1.15,a+r,b-r*1.15,a+r,b);
      c.quadraticCurveTo(a,b+r*.11,a-r,b);end(V(b-r,b,rim,fl,'#5651ce'),ink,1);
      for(let i=-2;i<=2;i++)oval(rim,a+r*i*.32,b+r*(-.48+i*i*.065),rand(.7,r*.16));
    }
    function coral(x,y,h) {
      const branch=(a,b,l,t,d)=>{
        const ax=a+Math.sin(t)*l,by=b-Math.cos(t)*l;
        line('#933764',d*2+2,a,b,ax,by);line(fl,d*2+.5,a,b,ax,by);line('#ffdbc1',d*.52,a-1,b,ax-1,by);
        if(d>1)for(const m of [-1,1])branch(ax,by,l*.75,t*.45+m*rand(.25,.82),d-1);
      };
      branch(x,y,h*.4,rand(-.45,.45),4);
    }
    function fringe(x,y,sz) {
      if(z===3){lotus(x,y,sz);return;}
      if(z===2){rice(x,y,sz);return;}
      if(z===5)coral(x,y,sz);
      if(z===4)for(let i=0;i<5;i++)fungi(x+rand(-28,28),y,sz*rand(.35,1.1));
      if([4,5,6,7,8].includes(z))for(let i=0;i<6;i++)stone(x+rand(-34,34),y,rand(14,29),rand(.12,.46)*sz,z===4);
      if(z!==8)grass(x-16,y,rand(.3,.78)*sz,z!==4 && z!==6);
      if(z===8)glow(x,y,sz,fire,.44);
    }
    function pendent(x,y,h) {
      line(brass,1.5,x,y,x,y+h*.4);oval(gold,x,y+h*.33,3,3,0,brass,1);
      path(z===5||z===9?green:'#bb2332',[x-2,y+h*.43,x+2,y+h*.43,x+4,y+h,x,y+h-2,x-3,y+h],ink,.7);
      line(z===5||z===9?bud:'#ff704e',1.2,x-1,y+h*.47,x-2,y+h-2);
      line(gold,2,x-2,y+h*.45,x+2,y+h*.45);
    }
    // Varnished ridge detail and barrel-tile ends.
    function eave(x,y,w,thick) {
      const roof = z===11?'#694b68':z===5||z===9?'#368487':'#4d6771';
      const h=thick?13:7;
      fill(ink,x,y+1,w,h+8);
      fill(V(y+h,y+h+7,brass,'#743035',ink),x+3,y+h+1,w-6,6);
      fill(gold,x+2,y+h+1,w-4,1.8);
      const n=Math.max(2,Math.round(w/(thick?14:11))), a=w/n;
      fill(V(y,y+h,top,roof,deep),x,y,w,h);
      for(let i=0;i<n;i++){
        const b=x+(i+.5)*a;
        fill(X(b-3,b+4,ink,roof,rim,roof,ink),b-3,y,7,h);
        oval(ink,b,y+h-.5,a*.43,a*.33);
        oval(roof,b,y+h-1,a*.36,a*.29);
        oval(deep,b,y+h,a*.27,a*.23);
        oval(gold,b,y+h-1,a*.12,a*.12);
        strokeCurve(rim+'ae',.85,b-a*.37,y+h,b,y+h-8,b+a*.34,y+h);
      }
      fill(rim,x,y,w,1.7);
      for(const f of [-1,1]) {
        c.save();c.translate(f<0?x+w:x,y);c.scale(f,1);
        path(roof,[0,-4,3,-2,9,0,5,h+2,-2,h-3],ink,1);
        line(gold,2,0,-4,2,-1,10,0);
        line(brass,1.5,0,-2,2,h-3,6,h+1);
        c.restore();
      }
    }
    function lamp(x,y,scl) {
      c.save();c.translate(x,y);c.scale(scl,scl);
      glow(0,0,84,fire,.57);
      glow(0,1,43,light,.6);
      oval(X(-21,21,ember,fire,light,fire,ember),0,0,20,24,0,'#531c2f',1.8);
      oval('#fff8a931',-2,-3,12,18);
      for(let i=-2;i<=2;i++) {
        strokeCurve(ember+'aa',1.3,i*4,-21,i*12,0,i*4,21);
        strokeCurve(light+'6b',1,i*4+1,-21,i*12+2,0,i*4+1,21);
      }
      for(const f of [-1,1]) {
        strokeCurve(gold,1.5,-15,f*16,0,f*20,15,f*16);
        fill(ink,-11,f*23-3,22,6);fill(X(-10,10,brass,gold,brass),-10,f*23-2,20,4);
        fill(light,-9,f*23-2,13,1.2);
      }
      pendent(0,25,30);
      c.restore();
      s.lights.set(x,[x,y,scl]);
    }
    function lanternPost(x,y,scl,dir) {
      c.save(); c.translate(x,y);c.scale(dir*scl,scl);
      const beamColor=z===10?'#305770':z===7?'#856173':'#a73b28';
      fill(ink,-9,-222,18,218);
      fill(X(-8,8,deep,beamColor,beamColor,deep),-8,-222,16,212);
      fill(gold+'66',-5,-222,1.5,216);
      for(let j=0;j<32;j++)fill(ink+'44',rand(-7,7),rand(-220,-20),1,rand(4,18));
      for(const a of [-217,-204,-178,-172,-60,-42,-27]){
        fill(ink,-11,a,22,5);fill(X(-10,10,brass,gold,brass),-10,a,20,3);fill(rim,-8,a,10,1);
      }
      path(X(-18,18,deep,face,shade,deep),[-18,0,-15,-21,-11,-35,11,-35,15,-21,18,0],ink,2);
      fill(top,-13,-35,26,3);fill(shade,-19,-9,38,8);fill(top,-19,-9,38,2);
      oval(gold,0,-226,5,7,0,brass,1.5);
      beam(7,-180,37,-202,6,beamColor);beam(-19,-205,81,-205,10,beamColor);
      strokeCurve(gold,1.6,10,-179,28,-178,40,-200);
      line(gold,1,-16,-208,82,-208);
      fill(deep,73,-213,5,16);fill(gold,74,-212,2,14);
      eave(-20,-221,103,false);
      line(ink,2.5,56,-200,56,-175);line(gold,1.2,55,-200,55,-175);
      oval(brass,56,-190,3,4,0,gold,1);
      c.restore();lamp(x+56*dir*scl,y-151*scl,scl);
    }
    function rail(x1,x2,y) {
      if(x2<left-25||x1>right+25)return;
      const side=x2-x1;
      const n=Math.max(1,Math.round(side/135));
      if(wood||rocks) {
        for(let i=0;i<=n;i++) {
          const x=x1+side*i/n;
          if(!touches(x,side/n+25))continue;
          reseed(101,x*5);const h=rand(38,52),r=rand(6,9);
          fill(ink,x-r-1,y-h-1,r*2+2,h+1);fill(X(x-r,x+r,shade,face,shade,deep),x-r,y-h,r*2,h);
          oval(ink,x,y-h,r+1,3.25);oval(top,x-.5,y-h-.6,r-1,2.1);
          lashing(x,y-34,2*r+1,3);
          if(i===n)break;
          const b=x+side/n;
          if(z===1||z===3) {
            beam(x,y-31,b,y-31,7,face);beam(x,y-13,b,y-13,5,shade);
          } else if(z===8) {
            const count=Math.floor((b-x)/10);
            for(let j=0;j<count;j++) {
              const p=(j+.5)/count;
              oval(null,x+(b-x)*p,y-32+Math.sin(p*Math.PI)*15,6,j%2?3.4:1.7,(.5-p)*.7,ink,3);
              line(top,1,x+(b-x)*p-2,y-35+Math.sin(p*Math.PI)*15,x+(b-x)*p+1,y-35+Math.sin(p*Math.PI)*15);
            }
          } else {
            strokeCurve(ink,5,x,y-32,(x+b)*.5,y+4,b,y-32);
            strokeCurve(brass,3.5,x,y-33,(x+b)*.5,y+3,b,y-33);
            strokeCurve(gold,1,x,y-34,(x+b)*.5,y+2,b,y-34);
          }
        }
        return;
      }
      for(const a of [y-38,y-13]){
        fill(ink,x1,a-1,side,9);fill(V(a,a+7,face,shade,deep),x1,a,side,7);
        fill(top,x1,a,side,1.8);
      }
      for(let i=0;i<=n;i++){
        const x=x1+side*i/n, a=y-58;
        if(!touches(x,side/n+25))continue;
        fill(ink,x-9,a,18,58);fill(X(x-8,x+8,shade,face,shade,deep),x-8,a,16,58);
        fill(top,x-7,a+2,1.4,55);
        fill(deep,x-12,a+2,24,6);fill(top,x-12,a+1,24,2);
        path(V(a-7,a+1,top,face,shade),[x-13,a+1,x-7,a-4,x,a-8,x+7,a-4,x+13,a+1],deep,1.5);
        oval(top,x-1,a-8,3.3,3,0,shade,1);
        fill(deep,x-11,y-12,22,12);fill(face,x-11,y-13,22,3);
        if(i===n)break;
        const b=side/n;
        for(let j=0;j<4;j++) {
          const dx=x+b*.2*(j+1);
          line(shade,4,dx,y-30,dx,y-14);
          line(face,1.2,dx-1,y-30,dx-1,y-14);
        }
      }
    }
    // Stone slabs overlap the supporting arch by one pixel so no seams appear in motion.
    function slab(x,y,l,d) {
      fill(ink,x,y,l,d);
      path(V(y,y+d,top,face,shade),[x+1,y+2,x+5,y+1,x+l-4,y+1,x+l-1,y+4,x+l-1,y+d-4,x+l-4,y+d-1,x+4,y+d-1,x+1,y+d-4]);
      path(top+'58',[x+1,y+2,x+l*.51,y+2,x+l*.32,y+d*.34,x+l*.19,y+d*.39,x+1,y+d-3]);
      path(deep+'53',[x+l*.45,y+d-1,x+l*.69,y+d*.72,x+l*.75,y+d*.78,x+l-1,y+d*.35,x+l-2,y+d-2]);
      line(rim+'a0',1.2,x+2,y+d-6,x+2,y+4,x+6,y+2,x+l-7,y+2);
      line(deep,2,x+4,y+d-2,x+l-4,y+d-2,x+l-2,y+d-4);
      for(let i=0;i<l*.24;i++){
        const a=rand(x+3,x+l-9),b=rand(y+4,y+d-4);
        oval(i%2?ink+'32':rim+'4b',a,b,rand(.6,5),rand(.3,1.1),rand(-.17,.07));
      }
      if(R()>.62){
        const a=x+l*rand(.28,.75);
        path(deep,[a,y,a-8,y+6,a-6,y+7,a-11,y+d*.57,a-4,y+7,a-5,y+6,a+3,y]);
        line(top,1,a+3,y+1,a-4,y+6,a-3,y+7);
      }
    }
    function medallion(x,y,r) {
      oval(deep,x,y+1.5,r+1);
      oval(V(y-r,y+r,gold,brass),x,y,r);
      oval(deep,x,y,r*.79);
      for(let i=0;i<6;i++){
        const a=TAU*i/6;
        oval(i<3?brass:gold,x+Math.cos(a)*r*.46,y+Math.sin(a)*r*.46,r*.27,r*.13,a);
      }
      oval(rim,x,y,r*.24);
    }
    function arches() {
      fill(ink,0,G+19,w,150);
      for(let j=0;j<4;j++)for(let x=j%2?-51:0;x<w;x+=104){
        if(!touches(x+52,56))continue;
        reseed(102+j,x);slab(x,G+25+32*j,104,32);
      }
      const count=Math.ceil(w/268),l=w/count;
      for(let i=0;i<count;i++){
        const x=l*(i+.5),r=l*.41, y=G+58+r;
        if(!touches(x,r+25))continue;
        reseed(106,i);
        c.save();c.translate(x,y);
        c.beginPath(); c.arc(0,0,r,Math.PI,TAU);end(V(-r,5,ink,deep,z===9?'#92bbc9':'#253550'));
        c.save();c.clip();
        for(let j=0;j<38;j++)oval((j%4?face:gold)+'60',rand(-r,r),rand(-r+38,1),rand(2,24),1);
        c.restore();
        for(let j=0;j<15;j++){
          c.save(); c.rotate((j-7)*Math.PI/15);
          const a=r*.102,b=(r+18)*.102, h=j===7?7:0;
          path(V(-r-17,-r,j===7?top:face,shade,deep),[-b,-r-18-h,b,-r-18-h,a,-r+h,-a,-r+h],deep,1.5);
          line(top+'c8',1.4,-b+2,-r-16-h,b-2,-r-16-h);
          line(face,1,-a,-r+h,-b,-r-14);
          if(j===7)medallion(0,-r-9,8);
          c.restore();
        }
        c.restore();
      }
      fill(V(G+18,G+55,ink,ink+'00'),0,G+18,w,37);
    }
    function stoneLip(x,y,l,small) {
      const d=small?4:8, a=small?14:21, n=Math.max(1,Math.round(l/(small?65:94)));
      fill(ink,x,y-d-2,l,d*2+a+6);fill(V(y-d,y+d,face,top,rim,top),x,y-d,l,2*d);
      for(let i=0;i<n;i++) {
        const b=x+i*l/n, e=x+(i+1)*l/n;
        if(!small){
          if(!touches((b+e)*.5,l/(2*n)+9))continue;
          reseed(107,i);
        }
        slab(b,y+d,l/n,a);
        if(i>0){
          line(shade,1.8,b,y+d+1,b+6,y-d);
          line(rim,1,b+2,y+d,b+8,y-d);
        }
        for(let j=0;j<7;j++)fill(R()<.5?rim:face+'8d',rand(b+4,e-21),rand(y-d+1,y+d-2),rand(2,17),1);
        fill(rim,b+1,y+d-1,l/n-2,2.4);
      }
      fill(deep,x,y+d+a,l,5);fill(face,x,y+d+a+1,l,1.7);
      if(z===6||z===9||z===11){
        fill(brass,x,y+d+a,l,3);
        fill(gold,x,y+d+a,l,1);
        for(let u=x+21;u<x+l-16;u+=48) {
          if(!small&&!touches(u,22))continue;
          const b=y+d+a-7;
          line(ink+'9f',1.75,u-17,b,u-6,b,u,b-5,u+6,b,u+17,b);
          line(gold,1.2,u-17,b-1,u-6,b-1,u,b-6,u+6,b-1,u+17,b-1);
        }
      }
    }
    function pier() {
      fill(V(G+20,H,ink,'#242439','#243d4a'),0,G+20,w,130);
      for(let i=left-36;i<right+36;i++)if(i%5===0){
        reseed(108,i);oval((R()>.15?face:gold)+'66',i+R()*5,rand(G+44,H),rand(3,29),.8);
      }
      for(let x=-100;x<w+100;x+=154){
        if(!touches(x+77,100))continue;
        reseed(109,x);
        beam(x,G+17,x+153,G+141,13,shade);
        beam(x,G+141,x+153,G+17,13,shade);
        fill(ink,x-17,G+12,34,144);
        fill(X(x-14,x+14,deep,face,shade,deep),x-14,G+12,28,144);
        for(let i=0;i<8;i++)fill(ink+'69',rand(x-11,x+11),rand(G+35,G+110),rand(1,2),rand(7,52));
        lashing(x,G+49,31,5);lashing(x,G+111,31,3);
      }
      fill(V(G+22,G+64,ink,ink+'00'),0,G+22,w,42);
    }
    function timber(x,y,l,small) {
      const d=small?4:8, n=Math.max(1,Math.round(l/(z===1?17:43)));
      fill(ink,x+5,y+7,l-10,small?20:29);
      fill(V(y+10,y+32,deep,face,shade,deep),x+7,y+10,l-14,small?15:23);
      const count=Math.floor(l/27);
      for(let j=0;j<count;j++){
        if(!small){
          if(!touches(j*27,56))continue;
          reseed(110,j);
        }
        const b=small?x+rand(10,l-36):x+j*27+rand(2,20);
        fill((j%2?ink:top)+'65',b,y+rand(18,small?23:32),rand(5,22),1);
      }
      if(small) {
        for(const f of [-1,1]) {
          c.save();c.translate(f===1?x:x+l,y);c.scale(f,1);
          path(V(20,39,deep,face,shade),[13,25,57,25,31,41,25,41,19,32,13,32],ink,2);
          line(top,1,26,38,31,38,44,30);
          medallion(29,32,4.2);
          c.restore();
        }
      }
      fill(ink,x,y-d-2,l,2*d+13);
      for(let i=0;i<n;i++){
        const a=x+l*i/n,b=x+l*(i+1)/n;
        if(!small){
          if(!touches((a+b)*.5,l/(2*n)+3))continue;
          reseed(111,i);
        }
        const h=y+rand(-.95,.95);
        path(V(y-d,y+d,face,top,rim,top),[a+.5,h-d,b-1,h-d,b-2,h+d,a+1,h+d]);
        fill(V(y+d,y+d+11,face,shade,deep),a+1,h+d,b-a-2,9.5);
        if(z===1) {
          oval(ink,(a+b)*.5,h+d+3,(b-a)*.5,6);
          oval(face,(a+b)*.5,h+d+3,(b-a)*.43,5.3);
          oval(top,(a+b)*.5,h+d+2,(b-a)*.35,4);
          oval(shade,(a+b)*.5,h+d+2,(b-a)*.26,2.7);
          fill(rim,a+4,h-d,3,d*1.5);
        } else {
          fill(rim,a+1,h+d-1,b-a-2,1.8);
          oval(shade,a+7,h+1,1.9,1.1);oval(ink,a+7,h,1.25,.7);
          oval(shade,b-7,h+1,1.9,1.1);
          for(let j=0;j<7;j++){
            const r=rand(a+1,b-3);
            line(face+'8c',rand(.55,1.6),r,h-d+1,r-1,h+rand(-1,d));
          }
          fill(top+'88',a+2,h+d+2,1,7);
        }
      }
      for(let u=x+18;u<x+l-9;u+=small?Math.max(49,l-36):154){
        if(!small&&!touches(u,20))continue;
        c.save();c.translate(u,y+10);c.rotate(Math.PI*.5);
        lashing(0,-4,small?31:44,4);c.restore();
      }
    }
    function cliff(x,y,l,small) {
      const n=Math.max(2,Math.round(l/(small?38:63)));
      if(!small) fill(V(y,H,shade,deep,ink),x,y,l,H-y);
      for(let j=small?0:2;j>=0;j--)for(let i=0;i<n+(j%2);i++) {
        const b=x+(i-(j%2)*.5)*l/n, f=l/n, a=y+j*48;
        if(!small){
          if(!touches(b+f*.5,f*.5+32))continue;
          reseed(112+j,i);
        }
        const base=a+rand(small?25:53,small?44:77);
        path(V(a,base,face,shade,deep,ink),[b,a,b+f,a,b+f-3,base-14,b+f*.47,base,b+3,base-11],ink,1.8);
        path(face+'77',[b+4,a+3,b+f*.58,a+7,b+f*.32,base-13,b+6,base-19]);
        path(ink+'77',[b+f-2,a+10,b+f-6,base-15,b+f*.47,base,b+f*.55,base-17]);
        if(z===8||z===4){
          const q=z===8?fire:bud;
          line(q+'9b',2,b+f-1,a+4,b+f-4,base-15,b+f*.65,base-8);
          glow(b+f-5,base-17,29,q,.48);
        }
      }
      if(z===7){
        const n=small?11:20;
        if(!small)reseed(115,0);
        for(let b=x+6;b<x+l-4;b+=rand(n*.5,n*1.7)){
          const v=rand(10,small?38:61);
          if(!small&&!touches(b,7))continue;
          path(V(y+8,y+v,face,top,rim),[b-5,y+8,b+5,y+7,b-1,y+v],shade,1);
          line(rim,1,b-2,y+9,b-1,y+v);
        }
      }
      if(z===8){
        fill(ink,x,y-4,l,19);fill(V(y-3,y+12,top,face,shade,deep),x,y-3,l,16);
        for(let a=x+6;a<x+l-6;a+=33)if(touches(a,8))medallion(a,y+6,4);
        fill(gold,x,y-4,l,2);fill(fire,x,y+14,l,2);
        if(!town){
          fill(V(y-4,y+2,'#b96737','#edb778','#6d3b2f'),x,y-4,l,6);
          for(let a=x+6;a<x+l-7;a+=66){
            if(!touches(a,48))continue;
            fill('#ffe2a88f',a,y-1,Math.min(40,x+l-a),1);
            fill('#392535',a-1,y-4,1.5,6);
          }
        }
      }else{
        if(!small)reseed(116,0);
        for(let b=x;b<x+l;){
          const h=Math.min(rand(25,52),x+l-b),a=y+rand(7,17);
          if(!small&&!touches(b,h+3)){b+=h;continue;}
          path(V(y-5,a,rim,top,face),[b,y-4,b+h,y-4,b+h,a-4,b+h*.67,a,b+h*.22,a-1,b,a-4],shade,1);
          b+=h;
        }
        fill(V(y-5,y+4,top,rim,top),x,y-5,l,9);fill(rim,x,y+3,l,2);
      }
    }
    function hangingVine(x,y,h) {
      const v=rand(-9,9);
      strokeCurve(leaf,1.7,x,y,x-v,y+h*.5,x+v,y+h);
      for(let j=0;j<12;j++){
        const a=j/12, b=x-v*2*a*(1-a)+v*a*a,f=j%2?1:-1;
        oval(leaf,b+f*3,y+h*a+1,rand(4,9),2.9,f*.68);
        oval(j%3?green:bud,b+f*3,y+h*a,rand(3,7),2,f*.7);
      }
      if(z===0||z===3)flower(x+v,y+h-2,2.5);
    }
    // Charms are frayed strips carrying brush strokes, distinct from the patrol letters.
    function seal(x,y,angle,size) {
      c.save();c.translate(x,y);c.rotate(angle);c.scale(size,size);
      path(V(0,30,'#b68236','#e2bd69','#8e6839'),[-5,0,5,-1,6,15,5,28,2,30,0,26,-2,31,-5,30,-4,17],'#251e21',1);
      line('#87302a',1,-3,3,3,2,3,5,-2,6,-3,3);
      line('#842d25',1.5,-3,10,3,8,1,12,-2,12,3,17,-3,20,2,20,0,24);
      line('#642022',.9,-1,8,0,17,-2,24);
      line('#fcd99394',.8,-4,1,-3,16,-4,27);
      c.restore();
    }
    function grave(x,y,lean,size,marked) {
      c.save();c.translate(x,y);c.rotate(lean);c.scale(size,size);
      path('#1c2630',[-20,3,-21,-55,-14,-65,-7,-67,7,-67,16,-62,21,-55,21,-42,17,-36,19,-35,20,-1],ink,2);
      path(V(-67,1,'#738584','#344552','#172530'),[-19,4,-20,-55,-14,-62,-8,-65,5,-65,13,-60,16,-55,17,-43,13,-39,15,-33,16,2],ink,1.4);
      path('#9eb1a1',[-20,-55,-16,-61,-10,-66,3,-67,9,-64,-7,-64,-16,-59]);
      path('#1e3040',[-15,-3,-16,-51,-10,-58,-2,-60,6,-58,12,-51,12,-2],'#7c908fff',1);
      path(V(-54,-5,'#526779','#243242'),[-13,0,-14,-50,-8,-56,-1,-58,6,-56,10,-50,10,0]);
      for(let i=0;i<16;i++)oval(i%2?'#b4c5b645':'#0c112352',rand(-16,12),rand(-56,-2),rand(.3,1.6),rand(.4,2.6));
      line('#25364a',1.25,-13,-62,-9,-56,-13,-52,-6,-45,-7,-42);
      line('#788684',1,-18,-49,-16,-20);
      // Worn engraving.
      line('#1a2937',3,-2,-44,-2,-15);
      for(let j=0;j<4;j++) {
        const a=-44+j*8;
        line('#1b2938',1.8,-5,a,1,a-1,-1,a+2,-4,a+3,0,a+4);
        line('#8a9f9b6d',.9,-5,a+1,-2,a+1);
      }
      if(marked)seal(3,-54,.19,.94);
      c.restore();
    }
    function cairn(x,y,size,full) {
      c.save();c.translate(x,y);c.scale(size,size);
      if(full)grave(-33,2,-.36,.65,false);
      if(full||R()>.5)grave(28,3,.34,.68,false);
      grave(0,3,-.11,.97,true);
      for(let i=0;i<10;i++) {
        const a=rand(-57,59),r=rand(7,16),h=rand(4,13)+6*(1-Math.abs(a/62));
        path(V(-h,0,'#344947','#13242d'),[a-r,3,a-r*.76,-h*.68,a-r*.3,-h,a+r*.61,-h*.8,a+r,3],ink,1.3);
        line('#566860',1.3,a-r*.69,-h*.68,a-r*.28,-h,a+r*.52,-h*.8);
      }
      for(let i=0;i<3;i++){
        const u=i*4-20;
        line('#26242a',2.5,u,1,u+2*i-2,-26+i*2);
        line('#9a6847',.85,u,1,u+2*i-2,-26+i*2);
        oval('#e17942',u+2*i-2,-26+i*2,1.1);glow(u+2*i-2,-26+i*2,6,'#f86226',.5);
      }
      grass(38,2,19,false);grass(-40,3,15,false);c.restore();
      if(!s.vigils.has(x))s.vigils.set(x,{x:x+35*size,y:y-59*size,seed:rand(0,TAU),last:-100});
    }
    function withered(x,y,dir,size) {
      c.save();c.translate(x,y);c.scale(size*dir,size);
      function limb(a,r) {
        for(let i=2;i<a.length;i+=2){
          const d=r*.5*(1-(i-2)/(a.length-2)),f=Math.max(.08,r*.5*(1-i/(a.length-2)));
          const sx=a[i-2],sy=a[i-1],ex=a[i],ey=a[i+1],l=Math.hypot(ex-sx,ey-sy);
          const nx=(ey-sy)/l,ny=(sx-ex)/l,wind=Math.sin(sy*3+ex)*l*.21;
          const ax=(sx+ex)*.5+wind*nx,ay=(sy+ey)*.5+wind*ny;
          const ribbon=(color,p,q)=>{
            const e=(d+f)*.39;
            c.beginPath();c.moveTo(sx+nx*d*p,sy+ny*d*p);
            c.quadraticCurveTo(ax+nx*e*p,ay+ny*e*p,ex+nx*f*p,ey+ny*f*p);
            c.lineTo(ex+nx*f*q,ey+ny*f*q);
            c.quadraticCurveTo(ax+nx*e*q,ay+ny*e*q,sx+nx*d*q,sy+ny*d*q);
            end(color);
          };
          oval('#101723',sx,sy,d*.96);
          ribbon('#101723',-1,1);
          if(d>1.2)ribbon('#2a2733',-.39,.84);
          if(d>2.3)ribbon('#756c7a99',.57,.75);
          if(d>5)ribbon('#131929',.03,.26);
        }
      }
      limb([-1,-3,-8,-58,9,-109,-8,-157,1,-186,-26,-214,-18,-240],33);
      limb([-10,-153,-42,-175,-53,-200,-83,-198,-119,-209,-123,-229],15);
      limb([-61,-199,-77,-221,-74,-241,-83,-257],6);
      limb([-74,-228,-62,-241,-60,-250],3);
      limb([-115,-209,-133,-202,-159,-205],3);
      limb([-135,-203,-143,-193,-155,-190],1.9);
      limb([-91,-201,-94,-216,-89,-229],2.7);
      limb([-53,-195,-41,-204,-41,-215],2.5);
      limb([-9,-163,-6,-198,12,-217,22,-245,19,-263],9);
      limb([13,-216,43,-230,61,-225,71,-237],4);
      limb([-21,-211,-37,-226,-42,-250],4);
      limb([7,-107,32,-142,60,-153,72,-177,90,-184,113,-205],14);
      limb([41,-146,53,-176,45,-199],5);
      limb([72,-177,103,-168,117,-178],4);
      limb([102,-169,115,-161,126,-163],1.8);
      limb([89,-184,96,-203,94,-209],2.1);
      limb([33,-144,55,-140,69,-146],2.9);
      limb([9,-100,47,-111,58,-123,80,-126],7);
      limb([-3,-51,-30,-84,-50,-87,-67,-108],9);
      limb([-30,-84,-37,-105,-31,-121],5);
      limb([-2,-28,18,-12,40,-6,51,1],14);
      limb([-1,-22,-19,-9,-40,-6,-62,1],15);
      path('#171925',[-20,1,-16,-43,-9,-69,1,-80,4,-64,2,-33,8,-16,32,0]);
      for(let i=0;i<6;i++){
        const b=rand(-14,-3);
        strokeCurve(i%2?'#5c5260':'#070f1d',rand(.5,1.6),b-1,-13,b-4,-41,b+5,rand(-73,-56));
      }
      for(let i=0;i<4;i++)line(i%2?'#665047':'#947564',1.4,-5,-106+i*2.5,22,-100+i*2.6);
      seal(2,-101,-.36,.95);
      // A sparse web inside the fork, with a torn outer edge.
      const strands=[[52,-191],[48,-177],[38,-149],[24,-134],[6,-142],[1,-166],[3,-187]];
      for(const point of strands)line('#c3dfed52',.8,22,-164,...point);
      for(let j=1;j<=3;j++){
        const k=j*.238;
        const lines=strands.map(([a,b])=>[22+(a-22)*k,-164+(b+164)*k]);
        for(let i=1;i<lines.length;i++)if(j!==3||i!==4){
          const [a,b]=lines[i-1],[d,e]=lines[i];
          strokeCurve('#cfebf252',.74,a,b,(a+d)*.5,(b+e)*.5+2.4,d,e);
        }
      }
      if(z===7){
        strokeCurve('#afd2df',3.8,-107,-207,-88,-202,-57,-203);
        strokeCurve('#e2f4ef',2,-106,-209,-88,-204,-59,-205);
        strokeCurve('#bfd8e3',3,34,-147,44,-148,58,-156);
        path('#b7eaf3b6',[-73,-196,-68,-196,-71,-182]);
        path('#b7eaf3c4',[-69,-195,-65,-196,-69,-187]);
      }
      if(z===4||z===5) {
        oval('#738bc7',7,-68,8,2,-.17);oval('#b4d2fd',4,-73,6,1.5);
        glow(5,-69,21,'#70d9eb',.3);
      }
      c.restore();
      s.paleLamps.set(x,{x:x-87*dir*size,y:y-199*size,size,phase:rand(0,TAU)});
    }
    function roadside(){
      // Anchor trunks in the gaps between jump platforms. The shrine at the
      // entrance has an open silhouette even before the first enemy moves.
      const variation=(z*5+s.room+branch*2)%6;
      const starts=[[269,1,1],[78,-1,1.06],[231,1,.84],[244,1,1.04],[90,-1,.84],[272,1,.9]];
      const trees=arena?[[92,-1,.84+.03*variation],[w-89,1,.89]]:[starts[variation]];
      const roll=rng(seed+2957);
      for(let a=1320+roll()*385;a<w-490;a+=1580+roll()*650) {
        const at=(s.platforms||[]).find(p=>p.x>a-138 && p.y>G-190);
        const tx=at&&at.x<a+348?at.x-90:a;
        if(tx<w-260)trees.push([tx,roll()>.4?1:-1,.71+roll()*.27]);
      }
      for(const [a,d,l] of trees)if(touches(a,210)){
        reseed(117,a*23);withered(a,G-6,d,l);
      }
      const graves=[];
      const mound=(x,size,full)=>{
        graves.push(x);
        if(!touches(x,140))return;
        reseed(118,x*9);cairn(x,G-6,size,full);
      };
      if(arena){
        mound(195,1,true);mound(w-198,.75,false);
      }else{
        mound([333,245,298,190,238,208][variation],1.01-.045*variation,variation%3!==2);
        for(let u=950+roll()*215;u<w-217;u+=810+roll()*430){
          const near=trees.find(t=>Math.abs(t[0]-u)<145);
          const ax=near?near[0]+78:u;
          mound(ax,.62+roll()*.33,roll()>.62);
        }
      }
      if(s.room<4&&w>3200)roadMarks(trees,graves);
    }
    // Roadside relics are silhouettes in gaps between playable ledges. They
    // never provide a horizontal surface that could look like a jump target.
    function bell(x,y,d){
      c.save();c.translate(x,y);c.scale(d,d);
      oval(null,0,-27,7,9,0,'#887056',3);
      path(X(-25,26,'#243845','#677866','#9c8963','#45544d','#1a2c36'),
        [-24,16,-19,7,-17,-16,-10,-24,10,-24,17,-16,19,7,24,16,20,21,-20,21],ink,2);
      for(const a of [-13,10,14])strokeCurve('#c4a86e',1.35,-18,a,0,a+4,18,a);
      for(const a of [-10,0,10])oval('#4b453d',a,-7,2.1,2.7,0,'#b5a576',.7);
      oval('#11222a',0,20,22,4,0,'#a9956a',1.5);
      oval('#755943',0,22,4,6,0,'#242229',1.4);
      c.restore();
    }
    function rack(kind){
      const red=branch===1?'#366368':branch===2?'#61415a':'#73322f';
      const dark='#3c3030',high='#997861';
      for(const f of [-1,1]){
        const x=56*f;
        beam(x,2,x,-169,11,red);
        beam(x,-94,x-f*32,-130,6,dark);
        lashing(x,-152,13,3);
        path(X(x-10,x+10,shade,face,deep),[x-12,1,x-9,-22,x+9,-22,x+12,1],ink,1);
        fill(brass,x-11,-22,22,3);
      }
      beam(-71,-134,71,-134,8,dark);
      path(V(-164,-146,high,dark,ink),[-91,-168,-67,-160,-30,-158,21,-157,69,-160,90,-167,83,-153,39,-147,-38,-147,-84,-153],ink,2);
      strokeCurve('#927d66',2,-90,-167,-4,-147,90,-167);
      if(kind===0){
        line('#9a7652',4,0,-134,0,-115);
        bell(0,-83,1.45);
        for(const f of [-1,1]){
          line('#b8a380',1.4,42*f,-133,42*f,-104);
          bell(42*f,-90,.5);
          pendent(42*f,-80,23);
        }
      }else{
        strokeCurve('#a37c5a',1.9,-57,-121,-5,-80,57,-123);
        for(let i=-3;i<=3;i++) {
          const h=-101-i*i*1.52;
          if((i+kind)%2===0)seal(i*14,h,.2*Math.sin(i),rand(.6,1.24));
          else {
            const a=i*14,l=rand(29,53);
            path(i&1?'#afa990':red,[a-4,h,a+4,h,a,h+l,a-3,h+l-5,a-8,h+l],ink,.7);
            line('#88785d',.9,a+1,h+5,a-3,h+l-7);
          }
        }
      }
      if(z===7)strokeCurve('#b9d9df',6,-80,-165,-8,-146,80,-165);
      grass(-51,0,23,false);grass(50,0,16,false);
    }
    function parasol(x,y,tilt,l,shade1,shade2){
      c.save();c.translate(x,y);c.rotate(tilt);c.scale(l,l);
      beam(0,7,0,-114,3,'#825335');
      oval('#342b3b',0,-98,65,14,0,ink,1.7);
      for(let i=-4;i<4;i++){
        const a=i*16,b=a+16,h=-94+.69*i*i,k=-94+.69*(i+1)*(i+1);
        path(V(-144,-83,shade1,shade2,deep),[0,-143,a,h,(a+b)/2,(h+k)/2-4,b,k],ink,1);
        line(shade1+'6e',.9,0,-139,a,h-3);
      }
      oval('#c19c5e',0,-144,3.5,6,0,ink,1.2);
      for(const f of [1,-1])pendent(62*f,-84,19);
      c.restore();
    }
    function pagoda(){
      for(let i=0;i<3;i++){
        const a=28-i*5,y=3-i*10;
        fill(ink,-a,y-10,a*2,11);fill(V(y-10,y-1,top,face,deep),-a,y-10,2*a,8);
      }
      fill(X(-11,11,shade,face,deep),-12,-86,24,61);
      path(V(-87,-63,top,face,deep),[-33,-91,-24,-78,-9,-66,9,-66,24,-78,33,-91],ink,1.5);
      fill('#162333',-24,-129,48,40);
      for(let j=-1;j<=1;j++){
        fill(V(-125,-96,'#716e6c','#e6a66b','#fbd394'),-5+j*13,-125,10,30);
        fill('#463434',-5+j*13,-112,10,3);
      }
      path(V(-151,-122,face,shade,deep),[-40,-122,-19,-140,0,-151,19,-140,40,-122,21,-126,0,-127,-21,-126],ink,1.5);
      oval(face,0,-154,7,8,0,ink,1.7);
      glow(0,-106,50,'#ffd287',.4);
      if(z===7){
        line('#b6cfdc',6,-35,-126,-22,-136,-8,-146,0,-147,31,-130);
        line('#deedef',3,-33,-130,-13,-145,2,-150,27,-135);
        line('#d8e7ed',4,-31,-91,30,-91);
        for(let i=0;i<5;i++){
          const x=rand(-29,29);path('#a2cfe4',[x,-90,x+5,-90,x+1,-90+rand(10,35)]);
        }
      }else seal(-7,-64,-.14,.93);
    }
    function wheel(){
      c.save();c.translate(0,-66);c.rotate(rand(-.22,.22));
      oval(null,0,0,70,70,0,ink,10);oval(null,0,0,70,70,0,'#584033',7);
      oval(null,0,0,73,73,0,'#96634c',1.5);
      for(let j=0;j<12;j++){
        c.rotate(TAU/12);
        if(j===8||j===9)continue;
        beam(0,0,0,-70,4,'#73513f');
        path('#624537',[-12,-66,-10,-80,11,-81,13,-70],ink,1.5);
        line('#a8835c',1.4,-8,-79,9,-80);
      }
      medallion(0,0,12);c.restore();
      beam(-26,1,-5,-56,8,'#4d332c');beam(30,2,6,-57,8,'#4d332c');
      rice(-52,0,38);rice(61,0,27);
    }
    function standard(){
      c.rotate(.12);
      beam(0,4,0,-207,7,'#674435');beam(-12,-178,53,-178,4,brass);
      path(brass,[0,-223,-6,-206,0,-191,6,-206],ink,1.2);
      const color=branch===1?'#327a82':branch===2?'#875274':'#9f392f';
      path(V(-176,-76,color,'#612f35',deep),[7,-178,47,-178,39,-150,46,-121,42,-107,44,-84,33,-105,22,-66,21,-90,11,-77,7,-110,12,-133,4,-156],ink,1.5);
      line('#c69964',1.4,9,-169,44,-169,36,-149,42,-122,39,-111);
      line('#c69964',1.5,26,-151,36,-137,27,-120,16,-137,26,-151,27,-121);
      lashing(0,-179,11,4);
      bell(-9,-157,.34);
      stone(-4,0,58,21);
      for(let i=-1;i<=1;i++)stone(i*37,0,34,rand(10,22));
    }
    function altar(id,variant){
      if(id===0) {
        pagoda();grass(5,0,19,false);
        for(let j=0;j<12;j++)flower(rand(-43,48),rand(-16,-3),rand(1.3,3));
      }else if(id===1){
        for(let j=-2;j<=2;j++){
          c.save();c.translate(j*19,1);c.rotate(rand(-.16,.16)+j*.07);
          const n=2+Math.floor(R()*4);
          for(let k=0;k<n;k++){
            const y=-43*(k+1);fill(X(-9,9,'#10202b','#27604c','#19403a','#0f2328'),-9,y,18,44);
            fill('#182932',-11,y,22,6);fill('#789171',-11,y+1,20,2);
            if((k+j)%3===0)for(const f of [-1,1]){
              strokeCurve('#214a3d',2,f*5,y,f*26,y-24,f*55,y-13);
              for(let t=0;t<4;t++)oval(t%2?green:'#164e39',f*(16+9*t),y-11+rand(-10,10),17,3,f*rand(-.8,.82));
            }
          }
          oval('#627459',0,-43*n,10,3,0,ink,1);oval(ink,0,-43*n,6,1.5);
          if(j===0)seal(-3,-70,.14,1.08);
          c.restore();
        }
      }else if(id===2)wheel();
      else if(id===3){
        for(let j=-1;j<=1;j++){
          const a=j*37,b=-rand(86,154);
          strokeCurve('#26554b',4,j*16,4,j*29,-72,a,b);
          oval('#542f39',a,b,27,12,j*.4,ink,1.4);
          oval('#b57c63',a,b-3,26,10,j*.4,ink,1.2);
          for(let k=-2;k<=2;k++)oval('#352e37',a+k*9,b-3+k*j*3.1,3.2,2.1);
        }
        lotus(0,0,43);
      }else if(id===4){
        fungi(-16,0,103);fungi(39,0,65);
        for(let k=-2;k<=2;k++)stone(k*18,0,22,rand(25,66),true);
      }else if(id===5){
        for(let f of [-1,1])for(let j=0;j<3;j++){
          const x=f*(53-11*j),h=149-28*j;
          c.beginPath();c.moveTo(x+f*6,2);
          c.bezierCurveTo(x+f*38,-h*.56,x+f*53,-h*.91,f*16,-h);
          c.bezierCurveTo(x+f*29,-h*.81,x+f*25,-h*.58,x-f*6,2);
          end(V(-h,0,'#bfc4a0','#658587',deep),ink,1.7);
        }
        coral(-46,0,59);coral(44,0,46);stone(0,0,49,22);
      }else if(id===6)standard();
      else if(id===7)pagoda();
      else if(id===8){
        for(const f of [-1,1]){
          beam(f*38,0,f*48,-148,8,'#362635');
          for(let k=0;k<9;k++)oval(null,f*(49-k*4),-139+6*k,5,k%2?7:3,.4*f,'#160f19',2.3);
        }
        path(V(-89,-50,'#854229','#492b30',ink),[-36,-88,36,-88,18,-53,-17,-53],ink,2);
        oval('#f68229',0,-87,37,6,0,ink,2);
        for(let j=0;j<9;j++){
          const a=rand(-28,28);path(j%2?'#f65b0e':'#ffc035',[a-6,-87,a+6,-87,a+rand(-3,9),-rand(100,126)]);
        }
        glow(0,-96,83,'#ff5420',.68);stone(0,0,57,28);
      }else if(id===9)rack(0);
      else if(id===10){
        parasol(-16,-2,-.33,1.13,'#a44249','#65354a');
        parasol(10,0,.36,.89,'#569b9f','#265470');
        glow(35,-69,56,'#58fff3',.3);
      }else{
        for(let j=-1;j<=1;j++){
          c.save();c.translate(j*23,0);c.rotate(j*.29);
          const h=j===0?152:94;
          path(X(-7,8,'#688093',rim,'#47525b','#344551'),[-6,-h,7,-h,4,-8,-2,0],ink,1.2);
          beam(0,-h-36,0,-h,7,'#812739');beam(-17,-h,17,-h,5,brass);
          medallion(0,-h-34,6);pendent(13,-h,38);
          c.restore();
        }
        stone(0,0,74,36);grass(12,0,31,false);
      }
      if(variant%3===1)seal(-8,-35,.33,.87);
    }
    function litter(){
      // An empty bridal sedan, its bearers' poles still resting in the weeds.
      beam(-101,-22,101,-22,6,'#683126');
      path(X(-57,57,'#481d29','#9b3134','#531425'),[-51,-10,-48,-127,48,-127,51,-10],ink,2);
      fill('#150f1f',-31,-112,62,93);
      for(const f of [-1,1]){
        c.save();c.scale(f,1);
        path(V(-111,-18,'#c5483b','#662135','#421c26'),[1,-110,34,-114,34,-18,20,-19,29,-53,15,-71],ink,1);
        line('#d79d55',1.7,1,-109,17,-72,29,-55,21,-22);
        fill('#bf7b42',41,-115,3,98);pendent(52,-118,43);
        fill(deep,36,-13,9,13);c.restore();
      }
      path(V(-155,-114,'#d45e42','#912a35','#372333'),[-65,-117,-30,-138,0,-153,28,-140,65,-117,46,-110,0,-117,-46,-110],ink,2);
      line('#d29955',2,-65,-118,-45,-115,0,-121,45,-115,65,-118);
      for(let j=-2;j<=2;j++)line('#ba6845',1,j*24,-118,j*5,-146);
      medallion(0,-151,7);medallion(0,-118,8);fill('#341d24',-56,-18,112,7);fill('#b8764d',-56,-18,112,2);
      grass(-47,1,21,false);grass(45,1,14,false);
    }
    function silhouettes(){
      rack(1);
      strokeCurve('#ae6860',2,-58,-93,0,-63,60,-95);
      for(let i=-1;i<=1;i++){
        c.save();c.translate(29*i,-72-i*i*6);c.rotate(i*.13);
        const sheet=i?'#9d3540':'#d6bc99';
        oval(sheet,0,0,8,8,0,ink,1);
        path(sheet,[-5,7,-17,16,-14,19,-6,16,-10,30,-6,30,-7,42,-2,42,0,31,3,42,8,42,7,30,10,30,6,16,14,19,17,16,5,7],ink,.8);
        oval(ink,-3,0,1.2);oval(ink,3,0,1.2);c.restore();
      }
    }
    function balance(){
      beam(0,0,0,-167,8,'#77503b');
      beam(-70,-146,65,-120,5,'#a38452');
      medallion(0,-133,8);
      for(const f of [-1,1]){
        const a=f*57,b=-133+f*11;
        line('#b5916f',1.5,a-22,b+58,a,b,a+22,b+58);
        path(V(b+55,b+72,'#ab8959','#553d30'),[a-25,b+57,a+25,b+57,a+16,b+67,a,b+71,a-16,b+67],ink,1.5);
        if(f===1)stone(a,b+56,34,22);
      }
      stone(0,0,60,21);lashing(0,-27,12,3);
    }
    function shrineMeal(){
      beam(-47,0,-47,-51,9,'#6b2d26');beam(47,0,47,-51,9,'#6b2d26');
      beam(-62,-52,62,-52,8,'#844432');
      for(let i=-1;i<=1;i++){
        const a=i*36;
        path(V(-76,-58,'#b9cfd9','#235276'),[a-15,-74,a+15,-74,a+8,-57,a-8,-57],ink,1.4);
        oval('#2b3847',a,-74,15,4,0,'#d5d4b6',2);
        line('#e1a66c',1.8,a-4,-74,a+1,-114);line('#e1a66c',1.8,a,-74,a+6,-113);
      }
      for(const a of [-55,55]){
        fill('#ab2933',a-3,-93,6,35);oval('#fedb8c',a,-99,3,7);glow(a,-98,27,'#fa743c',.64);
      }
    }
    function branchRelic(){
      if(z===0){if(branch===1)silhouettes();else litter();return;}
      if((z===2&&branch===1)||(z===10&&branch===2)){balance();return;}
      if(z===11&&branch===2||z===8&&branch===2){shrineMeal();return;}
      if(z===3&&branch===2){
        path(V(-60,0,'#79614e','#442f2e','#172230'),[-90,-7,-66,-30,-43,-53,71,-45,97,-12,58,-6,-42,-4],ink,2);
        for(let j=1;j<=4;j++)line('#917054',1,-43-j*8,-54+j*10,71+j*5,-46+j*8);
        for(const a of [-34,29])beam(a,-50,a-7,-6,4,shade);
        beam(-58,-6,52,-92,4,'#997859');lotus(57,0,28);return;
      }
      if(z===4&&branch===2){
        beam(0,0,0,-93,8,'#765c37');
        oval(X(-48,48,'#233646','#9aafb2','#315667'),0,-101,44,55,0,'#271e25',8);
        oval(null,0,-101,44,55,0,'#ac935d',4);
        line('#233341',1.5,14,-152,8,-126,14,-116,-12,-102,-18,-75,-4,-47);
        line('#b9e6e6',1,15,-152,9,-126,15,-116,-11,-102,-17,-75,-3,-47);stone(0,0,64,17);return;
      }
      if(z===1&&branch===1||z===9&&branch===2){rack(0);return;}
      if(z===3||z===9||z===7&&branch===2){rack(1);return;}
      if(z===8||z===11){altar(11,0);return;}
      altar(z,0);
    }
    function roadMarks(trees,graves){
      const roll=rng(seed+5813);
      const low=s.platforms.filter(p=>p.y>G-189).sort((a,b)=>a.x-b.x);
      let lastAt=50,serial=0;
      for(let i=1;i<low.length;i++){
        const start=low[i-1].x+low[i-1].w,end=low[i].x;
        const x=Math.round((start+end)*.5);
        if(x<495||x>w-270||end-start<76||x-lastAt<644)continue;
        if(trees.some(([a])=>Math.abs(a-x)<159)||graves.some(a=>Math.abs(a-x)<73))continue;
        if(!arena&&[.24,.36,.545,.66].some(k=>Math.abs(w*k-x)<119))continue;
        lastAt=x;serial++;
        const variant=(serial+s.room+branch)%5;
        const mirror=roll()>.5?1:-1;
        const size=Math.min(1.02,(end-start-12)/157,.78+roll()*.3);
        if(!touches(x,254))continue;
        reseed(126,x);
        c.save();c.translate(x,G-7);c.scale(mirror*size,size);c.globalAlpha=.92;
        if(branch&&(serial===1||serial%4===0))branchRelic();
        else if(variant===0||branch&&variant===2)rack(branch===1?0:1);
        else if(variant===3&&z!==6)standard();
        else if(variant===4&&z!==7&&z!==0)pagoda();
        else altar(z,variant);
        c.restore();
      }
    }
    function ledge(p) {
      const {x,y,w:l}=p;
      if(wood)timber(x,y,l,true);
      else if(rocks)cliff(x,y,l,true);
      else if(ornate){
        fill(ink,x+8,y+8,l-16,19);fill(V(y+10,y+26,brass,post,deep),x+9,y+10,l-18,15);
        fill(gold,x+10,y+22,l-20,1.4);
        for(const f of [-1,1]) {
          c.save();c.translate(f===1?x:x+l,y);c.scale(f,1);
          path(V(20,37,brass,post,deep),[15,22,64,22,52,27,40,31,33,39,21,39,21,29,15,29],ink,1.8);
          strokeCurve(gold,1.8,23,36,24,26,44,26);
          medallion(28,31,5.2);
          pendent(27,39,18);
          c.restore();
        }
        eave(x,y-3,l,true);
        fill(V(y-5,y+3,top,rim,top),x+4,y-5,l-8,6);
        fill(rim,x+3,y,l-6,1.6);
      }else{
        stoneLip(x,y,l,true);
        for(const a of [x+15,x+l-15]){medallion(a,y+11,6);pendent(a,y+22,24);}
      }
      if(z===1||z===3||z===4) {
        const u=x+rand(.15,.85)*l;
        for(let i=0;i<3;i++)hangingVine(u+i*7,y+13,rand(18,44));
      }
      if(wood&&!town)fill(z===1?'#ecffb38d':z===10?'#b9f2ff75':'#ffdfaa81',x+2,y-1,l-4,1.5);
      if(z!==8&&z!==9&&z!==10&&R()>.32)grass(x+(R()<.5?17:l-17),y-2,rand(11,20),z===0||z===3);
      if(!town&&R()<.27)seal(x+rand(.18,.82)*l,y+6,rand(-.5,.38),rand(.68,.91));
    }
    // Keep kiosks between traders. In the wild, leave long breaks in the fence.
    if(!town&&typeof Vista!=='undefined')for(const ledge of s.platforms)if(!ledge.highway&&touches(ledge.x+ledge.w/2,ledge.w/2+58))Vista.pier(c,ledge,z,s.room,branch);
    if(town){
      const capital=z===0&&w>1800;
      if(w<=1800)rail(-10,w+10,G-7);
      else if(capital){
        for(const [l,r] of [[210,487],[4408,4476],[4990,5070],[5635,5795],[6121,6190]])rail(l,r,G-7);
      }else{
        for(const [l,r] of [[427,508],[722,807],[1070,1167],[1737,1848],[2106,2201],[2495,2570],[2974,3112]])rail(l,r,G-7);
      }
      if(!capital&&![4,5,8].includes(z)){
        const posts=w>1800?[[458,.73,1],[768,.8,-1],[1790,.74,1],[3030,.76,-1]]:[[26,1.04,1],[383,.83,1],[875,.87,-1],[w-155,1.04,-1]];
        for(const [a,l,d] of posts)if(touches(a,160)){
          reseed(119,a);lanternPost(a,G-6,l,d);
        }
      }
      const gardens=[13,63,205,344,372,419,632,660,839,878,1070,1118,w-17];
      const roll=rng(seed+3381);
      for(let a=1310;a<w-110;a+=140+roll()*139)gardens.push(a);
      for(const a of gardens)if(touches(a,146)){
        reseed(120,a*7);fringe(a,G-6,rand(31,capital?42:58));
      }
    } else {
      const roll=rng(seed+4548);
      if(arena) {
        if(!rocks) {
          rail(-15,235,G-6);rail(w-235,w+15,G-6);
        }
      } else {
        for(let a=-65+roll()*190;a<w-100;a+=530+roll()*294) {
          if(![4,5,7].includes(z))rail(a,a+216+roll()*168,G-6);
        }
      }
      for(let a=8;a<w;a+=130+roll()*180) {
        if(!touches(a,195))continue;
        reseed(121,a*17);
        fringe(a,G-6,rand(25,53));
        if(R()>.36)fringe(a+41,G-6,rand(19,37));
      }
      roadside();
    }
    if(wood){pier();timber(0,G,w,false);}
    else if(rocks)cliff(0,G,w,false);
    else {arches();stoneLip(0,G,w,false);}
    if([0,1,2,3,9,11].includes(z)){
      const roll=rng(seed+5372);
      for(let a=20;a<w;a+=120+roll()*255){
        if(!touches(a,75))continue;
        reseed(122,a*11);
        for(let j=0;j<rand(2,5);j++)hangingVine(a+j*9,G+15,rand(22,80));
        grass(a+8,G+17,rand(10,19),z===0||z===3);
      }
    }
    if([0,3,7,11].includes(z)){
      for(let i=left-22;i<right+22;i++)if(i%13===0) {
        reseed(123,i);const a=i+R()*13,b=G+rand(-5,6);
        oval(deep+'66',a,b+1,rand(2,5),1);
        oval(z===7?rim:fl,a,b,rand(1.5,4.5),1.25,rand(-.4,.4));
      }
    }
    for(let i=left-15;i<right+15;i++)if(i%7===0) {
      reseed(124,i);const a=i+R()*7,b=rand(G+12,H);
      oval((i%4?ink:rim)+'4a',a,b,rand(.5,3),rand(.35,1.05));
    }
    fill(V(G+18,H,'#15132a00','#100f2342','#090924a6'),0,G+18,w,H-G-18);
    if(!town){
      fill(V(G+3,H,'#07101c00','#0307187d','#0306199c'),0,G+3,w,H-G-3);
      fill(z===8?'#ffae6d69':'#b5f0f464',0,G+2,w,1.25);
    }
    for(const p of s.platforms)if(!p.highway&&p.w>0&&p.y<G&&touches(p.x+p.w/2,p.w/2+64)){
      reseed(125+p.y,p.x*9);ledge(p);
    }
  }
  function makeHaze() {
    const sprite=document.createElement('canvas');sprite.width=sprite.height=132;
    const pen=sprite.getContext('2d'),g=pen.createRadialGradient(66,66,0,66,66,66);
    g.addColorStop(0,'#aff6fd');g.addColorStop(.26,'#90d4e6ae');g.addColorStop(.69,'#78b6d13b');g.addColorStop(1,'#4d8dbc00');
    pen.fillStyle=g;pen.fillRect(0,0,132,132);
    return sprite;
  }
  const haze=makeHaze();
  function mourning(c,l,cam,t,px) {
    const dx=l.x-cam;
    if(dx< -75||dx>W+75)return;
    const f=t+l.phase, breeze=Math.sin(f*1.4)+Math.sin(f*.68)*.57, near=Math.max(0,1-Math.abs(px-l.x)/145);
    const glow=.51+.09*Math.sin(f*3.7)+.07*Math.sin(f*8)+near*.11;
    c.save();c.translate(dx,l.y);c.scale(l.size,l.size);
    c.rotate(.053*breeze+Math.sin(f*3)*near*.065);
    c.strokeStyle='#222331';c.lineWidth=2;c.beginPath();c.moveTo(0,-3);c.lineTo(0,21);c.stroke();
    c.fillStyle='#807058';c.fillRect(-1,-1,1,22);
    c.translate(0,44);
    c.globalAlpha=glow*.57;c.drawImage(haze,-66,-66);c.globalAlpha=1;
    const white=c.createLinearGradient(-15,1,15,0);
    white.addColorStop(0,'#586b73');white.addColorStop(.18,'#a2b2ab');white.addColorStop(.5,'#f0ebd1');white.addColorStop(.82,'#b4bfb5');white.addColorStop(1,'#4d656d');
    c.beginPath();c.roundRect(-14,-22,28,43,8);c.fillStyle=white;c.fill();c.strokeStyle='#182630';c.lineWidth=1.5;c.stroke();
    for(let i=-17;i<19;i+=4){
      c.strokeStyle='#4b504c71';c.lineWidth=.68;c.beginPath();c.moveTo(-13,i);c.quadraticCurveTo(0,i+1.4,13,i);c.stroke();
    }
    c.strokeStyle='#252933';c.lineWidth=1.6;
    c.beginPath();c.arc(0,-1,8.2,0,TAU);c.stroke();
    c.fillStyle='#222532';c.fillRect(-10,-24,20,5);c.fillRect(-10,19,20,4);
    c.beginPath();c.moveTo(0,-6);c.lineTo(3,0);c.lineTo(0,5);c.lineTo(-3,0);c.fill();
    c.globalAlpha=glow*.26;c.drawImage(haze,-34,-42,68,84);c.globalAlpha=1;
    for(let j=0;j<3;j++){
      const a=(j-1)*5,h=44-j*4,d=5*Math.sin(f*2+j*.28)+3*breeze;
      c.beginPath();c.moveTo(a,23);c.quadraticCurveTo(a+1,32,a+d,h);c.lineTo(a+d+3,h+1);
      c.quadraticCurveTo(a+4,31,a+3,23);c.fillStyle=j===1?'#4f6971':'#c7cfbe';c.fill();
    }
    c.restore();
  }
  function wildLights(c,cam,t,px) {
    for(const l of active.paleLamps.values())mourning(c,l,cam,t,px);
    c.save();c.globalCompositeOperation='lighter';
    for(const a of active.vigils.values()){
      if(a.x<cam-100||a.x>cam+W+100)continue;
      const d=Math.abs(px-a.x);
      if(d<82)a.last=t;
      const age=Math.max(0,t-a.last);
      const rise=Math.min(1,age*1.3)*Math.max(0,1-age*.25);
      const pause=.5+.5*Math.sin(t*.79+a.seed);
      const alpha=Math.max(0,(pause-.44)*.74)+Math.max(0,1-d/330)*.23+rise*.42;
      if(alpha<.025)continue;
      const f=t+a.seed,x=a.x+Math.sin(f*1.6)*7-15*rise,y=a.y+5*Math.sin(f*2.1)-41*rise;
      c.save();c.translate(x,y);c.globalAlpha=alpha*.74;c.drawImage(haze,-50,-50,100,100);
      c.globalAlpha=alpha*.64;c.drawImage(haze,-20,-20,40,40);
      const wind=Math.sin(f*4)*4;
      c.globalAlpha=Math.min(1,alpha*1.3);c.fillStyle='#2dbdfb';
      c.beginPath();c.moveTo(0,5);c.bezierCurveTo(-12,4,0,-12,wind,-20);
      c.bezierCurveTo(wind+4,-8,3,-7,7,-9);c.quadraticCurveTo(9,4,0,5);c.fill();
      c.fillStyle='#aefffe';c.beginPath();c.ellipse(0,-1,3,5.7,wind*.08,0,TAU);c.fill();
      c.globalAlpha=alpha*.75;c.fillRect(-4+wind,-24+5*Math.sin(f*2),2,2);c.fillRect(-10,-16+wind,1.7,1.7);
      c.restore();
    }
    c.restore();
  }
  window.drawTerrain = (ctx,scene,time=0,heroX) => {
    const z=scene.zone,cam=Math.max(0,Math.min(Math.round(scene.cam||0),scene.width-W));
    if(!sameLayout(scene,active))active=layout(scene);
    const v=active;
    if(cam!==v.cam)v.dir=cam>v.cam?1:-1;
    v.cam=cam;v.first=Math.floor(cam/STRIP);v.last=Math.floor((cam+W-1)/STRIP);
    ctx.save();
    for(let i=v.first;i<=v.last;i++){
      const x=i*STRIP, start=Math.max(x,cam),span=Math.min(x+STRIP,cam+W)-start;
      ctx.drawImage(strip(v,i),BLEED+start-x,0,span,H,start-cam,0,span,H);
    }
    warm(v);
    if(scene.room!==4)wildLights(ctx,cam,time,heroX??scene.playerX??(typeof p!=='undefined'&&p?p.x:cam+360));
    ctx.globalCompositeOperation='lighter';
    for(const [x,y,r] of v.lights.values()) {
      if(x<cam-58||x>cam+W+58)continue;
      const a=x-cam,g=ctx.createRadialGradient(a,y,0,a,y,60*r);
      g.addColorStop(0,themes[z][12]);g.addColorStop(.56,themes[z][13]+'4f');g.addColorStop(1,themes[z][13]+'00');
      ctx.globalAlpha=.13+.055*Math.sin(time*2+x)+.023*Math.sin(time*6);
      ctx.fillStyle=g;ctx.fillRect(a-60*r,y-60*r,120*r,120*r);
    }
    ctx.restore();
  };
  const rnd=rng(927147),particles=Array.from({length:76},()=>[rnd(),rnd(),rnd(),rnd(),rnd()*TAU]);
  const mod=(x,n)=>(x%n+n)%n;
  function groundMist(c,scene,t){
    const cam=scene.cam||0;
    c.save();
    for(let i=0;i<11;i++){
      const [u,v,a,b,p]=particles[33+i];
      const w=288+a*396,h=22+b*52;
      const x=mod(u*1870-cam*(.76+b*.4)+t*(14+v*14),1870)-300;
      const y=G-10-v*40+7*Math.sin(t*.66+p);
      c.globalAlpha=(.075+.072*a)*(.85+.15*Math.cos(t*.5+p));
      c.drawImage(haze,x-w/2,y-h/2,w,h);
    }
    // Small pieces of folded joss paper. Keep the letter-collection run clear.
    if(scene.room!==6)for(let j=0;j<4;j++) {
      const [u,v,a,b,p]=particles[54+j],stage=mod(v+t/(13+8*a),1);
      if(stage>.57)continue;
      const k=stage/.57, f=t+p;
      const x=mod(u*1460-cam*.74+440*k+24*Math.sin(f*1.8),1460)-90;
      if(x< -20||x>W+20)continue;
      const y=G-19-165*Math.sin(k*Math.PI)*(.5+.48*a)+17*Math.sin(f*1.4);
      c.save();c.translate(x,y);c.rotate(f*.94+Math.sin(f*.45));c.scale(.65+a*.41,.22+.71*Math.abs(Math.cos(f*1.4)));
      c.globalAlpha=.64*Math.sin(k*Math.PI);
      c.fillStyle=b>.48?'#cec8ab':'#bbaf7d';c.beginPath();c.rect(-6,-7,12,14);c.rect(-2,-3,4,5);c.fill('evenodd');
      c.fillStyle='#e1dcbd';c.fillRect(-6,-7,12,1.6);c.fillStyle='#826e61';c.fillRect(-6,5,12,1.6);
      c.restore();
    }
    c.restore();
  }
  window.drawWeather = (ctx,scene,time=0) => {
    const z=scene.zone,cam=scene.cam||0;
    const petal=z===0||z===3||z===11, flying=z===1||z===2||z===4||z===9||z===10;
    const color=['#ffb2c9','#f7ff79','#fff398','#ffb7d4','#86f5ff','#aeffff','#ffe1ae','#f7ffff','#ff9638','#fff6c1','#64fff6','#ff6341'][z];
    const count=(z===7?76:z===8||flying?52:petal?35:30)*(scene.room===4?1:.57);
    ctx.save();
    if(scene.room!==4)groundMist(ctx,scene,time);
    for(let i=0;i<count;i++){
      const [u,v,a,b,p]=particles[i],size=.58+a*1.45;
      const vy=z===5?-32:z===8?-46:z===6?8:flying?-6:28;
      const vx=z===6?88:flying?4:petal?21:10;
      const f=time*(.52+b*.93)+p;
      const x=mod(u*1370-cam*(.24+.82*b)+vx*time*size+Math.sin(f)*18,1370)-45;
      const y=mod(v*690+vy*time*size+(flying?22*Math.sin(f*.68):6*Math.cos(f)),690)-48;
      if(x< -9||x>W+9||y< -9||y>G+9)continue;
      const alpha=Math.min(1,(G+10-y)*.033)*(.52+a*.37);
      ctx.fillStyle=color;
      if(petal&&i%3!==0) {
        const roll=Math.sin(f*1.4), r=size*3.15;
        ctx.globalAlpha=alpha;
        ctx.beginPath();ctx.ellipse(x,y,r,r*(.13+Math.abs(roll)*.32),Math.sin(f)*1.2-.42,0,TAU);ctx.fill();
        ctx.strokeStyle=z===11?'#7f182a97':'#ca3f7286';ctx.lineWidth=.85;ctx.stroke();
        ctx.fillStyle=z===11?'#ffc278':'#ffe7e6';
        ctx.beginPath();ctx.ellipse(x-r*.24,y-.7,r*.48,r*.12,Math.sin(f)*1.2-.42,0,TAU);ctx.fill();
      } else if(z===5) {
        ctx.globalAlpha=alpha*.7;ctx.strokeStyle=color;ctx.lineWidth=1;
        ctx.beginPath();ctx.arc(x,y,size*2.9,0,TAU);ctx.stroke();
        ctx.fillStyle='#f3ffff';ctx.beginPath();ctx.arc(x-size,y-size,size*.66,0,TAU);ctx.fill();
      } else if(z===6) {
        ctx.globalAlpha=alpha*.55;ctx.fillRect(x,y,size*5,size*.72);
      } else if(z===7) {
        ctx.globalAlpha=alpha;ctx.beginPath();ctx.arc(x,y,size,0,TAU);ctx.fill();
      } else {
        const pulse=alpha*(.55+.45*Math.sin(f*1.93));
        ctx.globalAlpha=pulse*.12;ctx.beginPath();ctx.arc(x,y,size*4.5,0,TAU);ctx.fill();
        ctx.globalAlpha=pulse*.25;ctx.beginPath();ctx.arc(x,y,size*2.2,0,TAU);ctx.fill();
        ctx.globalAlpha=pulse;ctx.beginPath();ctx.ellipse(x,y,size,size*(z===8?1.9:1),.33,0,TAU);ctx.fill();
        if(i%4===0) {
          ctx.fillStyle='#fffce4';ctx.fillRect(x-size*2.4,y-.5,size*4.8,1);ctx.fillRect(x-.5,y-size*3,1,size*6);
        }
      }
    }
    ctx.restore();
  };
})();


