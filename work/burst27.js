// 桃灯夜行 · 命中瞬间。输入只有当前帧动作和位置，倒放或拖动预览时不会创建战斗事件。
;(()=>{
 'use strict';
 const {sin,cos,PI,min,max}=Math,turn=2*PI;
 const clamp=t=>max(0,min(1,t)),ease=t=>1-(1-clamp(t))**2;
 const ivory='#fffbd6',golden='#ffcb60',red='#f53421',ink='#24142c';
 // Each motif has its own silhouette, specular facet and secondary trail.
 // Local X points away from the impact. Geometry is immutable and shared across all actors.
 const motifs={
  ice:['#affaff','#287fff','#e4ffff',
    'M-13 0L-2 -5L15 -1L4 4L-4 5Z','M-13 0L-2 -5L15 -1L0 -1Z','M-12 0L15 -1L1 2Z'],
  thunder:['#cdabff','#7628ee','#fcfaff',
    'M-20 2L-4 -6L-3 -1L19 -5L1 5L0 1Z','M-18 2L-5 -5L-4 0L17 -5L-1 3L-1 0Z','M-9 -2L-5 -5L-4 0L17 -5L-3 2Z'],
  fire:['#ffb233','#f53616','#fff799',
    'M-15 2Q-12 -5 1 -8L-1 -4Q6 -5 14 0Q7 8 0 4L4 7Q-10 7 -15 2','M-12 2Q-5 -5 8 -2L5 0L13 0Q7 5 -1 2L-5 4Z','M-7 1Q-1 -1 11 0L2 2Z'],
  water:['#60d9ff','#0569bc','#e1ffff',
    'M-13 0Q2 -5 6 -5C15 -4 15 5 6 6Q2 6 -13 0','M-12 0Q9 -7 11 0Q9 5 -12 0','M2 -2Q9 -6 10 -1Q7 -3 2 -2'],
  earth:['#ffd070','#ac5128','#fff6be',
    'M-10 -2L0 -7L10 -3L9 4L0 7L-10 5Z','M-10 -2L0 -7L10 -3L3 1L-8 2Z','M0 -7L10 -3L3 -3L-8 -2Z'],
  wind:['#8effc4','#009889','#e7ffce',
    'M-15 3Q-4 -9 16 -4Q3 9 -15 3','M-15 3Q-4 -9 16 -4Q2 -4 -15 3','M-13 3Q2 -3 14 -4Q5 -1 -13 3'],
  light:['#ffdf6f','#fc8d22','#ffffde',
    'M-15 0L-3 -3L0 -8L3 -3L16 0L3 3L0 8L-3 3Z','M-15 0L0 -2L0 -7L3 -2L16 0L-2 1Z','M-12 0L0 -2L12 0L0 2Z'],
  shadow:['#fa9dff','#7136cd','#ffddfc',
    'M-15 1Q-6 -9 5 -6L1 -3Q9 -5 14 2Q1 0 -2 6L-1 2Q-7 5 -15 1','M-14 1Q-6 -6 3 -6L0 -2Q6 -4 14 2Q4 -2 -14 1','M-10 0Q-6 -4 2 -6L-3 -3Z']
 };
 const fallback={burn:'fire',freeze:'ice',stun:'thunder',bind:'wind',drain:'shadow',slow:'water',shatter:'earth',pierce:'light'};
 const base=['wind','fire','wind','earth'],books=[],paths=new Map();
 const quality=remote=>window.Luster27?.quality?.(remote)||0;
 function tone(a){
   let name=a.element;
   if(!name&&a.source>=0&&a.source<25&&window.Codex17){
     const row=books[a.style]??=Codex17.list({job:a.style,tier:0}).map(e=>e.element);
     name=row[a.source]
   }
   if(!name&&a.source>=25&&!a.remote&&window.School&&s?.job===a.style)
    name=School.list(s)[a.source-25]?.element;
   return motifs[name]||motifs[fallback[a.effect]]||motifs[base[a.style]]||motifs.light
 }
 // A fixed budget for the whole frame, not one budget per monster. Within a cluster,
 // favor a high-grade, fresh, local hit. All other hits retain their small weapon contact.
 function select(list,own,ally,visible){
   let mask=0,remaining=max(own,ally)<1?2:4;
   for(let local=1;local>=0;local--){
     const grade=local?own:ally;
     if(!grade)continue;
     let allowance=grade<1?2:4;
     for(let rank=2;rank>=0&&allowance;rank--)for(let j=list.length-1;j>=0&&allowance;j--){
       const a=list[j];
       if(a.rank!==rank||a.style===4||!!a.remote===!!local||!visible(a.x,a.y))continue;
       let overlap=false;
       for(let b=mask;b;b&=b-1){
         const n=list[31-Math.clz32(b&-b)],dx=a.x-n.x,dy=a.y-n.y;
         if(dx*dx+dy*dy<(rank||n.rank?14400:9604)){overlap=true;break}
       }
       if(overlap)continue;
       mask|=1<<j;allowance--;
       if(!--remaining)return mask
     }
   }
   return mask
 }
 function path(c,d,color){
   let p=paths.get(d);
   if(!p){p=new Path2D(d);paths.set(d,p)}
   c.fillStyle=color;c.fill(p)
 }
 function stroke(c,d,color,w){
   let p=paths.get(d);
   if(!p){p=new Path2D(d);paths.set(d,p)}
   c.lineWidth=w;c.strokeStyle=color;c.stroke(p)
 }
 // Split, tapered crests break up the pressure ring. A second cinnabar crest follows a killing blow.
 const crest='M-28 -28Q-5 -48 25 -31Q2 -43 -28 -28';
 const rim='M-29 -28Q-1 -50 28 -28Q0 -55 -29 -28';
 const spur='M-38 -23Q-22 -40 1 -41Q-25 -38 -38 -23';
 const flare='M-59 0L-21 -1L-7 -4L-4 -2L0 -20L3 -4L13 -8L9 -2L71 0L7 3L10 5L3 4L0 15L-3 3L-14 7L-11 3Z';
 const wing='M14 -6Q49 -4 73 -29L63 -14L85 -19L63 -8L71 -7Q42 2 14 -6';
 function wave(c,q,seed,pal,rank,rich){
   const speed=ease(q*1.18),radius=12+(48+rank*5)*speed;
   c.save();
   c.rotate(.19*sin(seed));c.scale(radius/40,radius*.83/40);
   c.rotate(seed*.35+speed*.47);
   c.globalAlpha*=(1-q)*.94;
   for(let i=0;i<4;i++){
     path(c,rim,rank===2?red:pal[1]);
     path(c,crest,rank?golden:pal[0]);
     if(rich)path(c,spur,rank?ivory:pal[2]);
     c.rotate(PI/2)
   }
   c.restore();
   if(rank!==2||q<.09)return;
   const k=ease((q-.09)*1.54);
   c.save();c.rotate(-.24);c.scale(k,k*.69);
   c.globalAlpha*=1-q*.81;
   for(let side=0;side<2;side++){
     path(c,wing,red);
     stroke(c,'M18 -6Q49 -6 67 -23M36 -4Q58 -6 78 -16',golden,1.65);
     stroke(c,'M33 -8Q48 -11 58 -16',ivory,1.2);
     c.rotate(PI)
   }
   c.restore();
   if(!rich)return;
   // Delayed gold fragments sweep outwards after the main red cut fades.
   const time=clamp((q-.17)/.74),v=ease(time);
   c.save();c.globalAlpha*=sin(time*PI)*.95;
   c.rotate(seed*.19+.45*v);
   for(let j=0;j<6;j++){
     c.rotate(PI/3);c.save();c.translate(19+54*v,0);
     c.scale(1-time*.59,1-time*.42);
     path(c,'M-17 2L-4 -7L11 0L-6 6L-2 1Z',red);
     path(c,'M-16 2L-4 -7L11 0L-5 -3Z',golden);
     path(c,'M-7 -4L10 0L-3 1Z',ivory);
     c.restore()
   }
   c.restore()
 }
 const crackA='M4 0L28 -8L22 2L48 -5L41 3L68 -8';
 const crackB='M23 1L31 9L46 9L52 16';
 // An energy front opens as the weapon mark contracts. Each element breaks differently.
 const fronts=new Map([
  [motifs.fire,[4,1.78,
   'M11 4Q18 -5 35 -7L30 -11Q44 -13 50 -3L47 -9Q59 -8 67 9Q56 3 46 5L49 9Q35 7 32 3L35 8Q25 2 11 4',
   'M12 3Q24 -4 36 -4L31 -8Q47 -7 51 0L50 -5Q59 0 64 7Q50 1 40 3L45 6Q33 1 12 3',
   'M20 1Q40 -5 52 2Q40 0 20 1']],
  [motifs.water,[3,2.51,
   'M-27 12Q21 -27 49 -5Q60 5 45 11Q53 0 38 0Q47 4 41 9Q35 -4 -27 12',
   'M-27 12Q21 -21 49 -4Q55 0 50 5Q37 -8 -27 12',
   'M4 0Q30 -12 45 -5Q33 -13 4 0']],
  [motifs.wind,[3,-2.79,
   'M-41 13Q-7 -20 46 -5Q15 -6 -4 4L7 -3Q-28 1 -41 13',
   'M-41 13Q-7 -20 46 -5Q-5 -12 -41 13',
   'M-29 5Q-1 -14 38 -6Q0 -12 -29 5']],
  [motifs.shadow,[2,2.96,
   'M-62 33Q-16 -28 54 -1L34 2L50 9Q22 -2 0 11L18 0Q-24 0 -62 33',
   'M-62 33Q-16 -28 54 -1Q-9 -18 -62 33',
   'M-36 12Q-8 -11 44 -3Q3 -15 -36 12']],
  [motifs.ice,[6,.35,
   'M10 -1L27 -5L39 -3L65 0L31 6L11 2Z',
   'M10 -1L30 -5L65 0L34 1L29 4Z',
   'M15 0L31 -3L65 0L27 1Z']],
  [motifs.earth,[5,.28,
   'M32 -4L43 -8L54 -1L53 6L43 9L36 3L35 7L26 2Z',
   'M32 -4L43 -8L54 -1L41 1L36 3L26 2Z',
   'M32 -4L43 -8L54 -1L44 -4L35 -1Z']],
  [motifs.light,[8,.52,
   'M12 0L22 -5L66 0L22 5Z','M17 0L22 -4L66 0L26 2Z','M22 0L32 -2L66 0L32 2Z']]
 ]);
 function signature(c,pal,q,seed,rich){
   const k=ease(q*2.38);
   c.save();c.globalAlpha*=clamp(1.08-q*1.52);c.rotate(seed*.6);
   if(pal===motifs.thunder){
     c.scale(.47+.64*k,.61+.43*k);
     const count=rich?3:2;
     for(let i=0;i<count;i++){
       c.rotate(turn/count);
       stroke(c,crackA,pal[1],4.7);stroke(c,crackA,pal[0],3);
       stroke(c,crackA,pal[2],1.45);
       if(rich)stroke(c,crackB,pal[0],1.45)
     }
   }else{
     const [count,spin,shell,glint,facet]=fronts.get(pal);
     const twist=Math.abs(spin)>2;
     c.rotate(q*spin);
     for(let j=0;j<count;j++){
       c.rotate(turn/count);c.save();
       const long=j%2===0||count<4;
       if(twist)c.translate(0,-11-34*k);
       c.scale((long?1:.67)*(.36+.69*k),.76+(.46-q*.6)*k);
       path(c,shell,pal[1]);path(c,glint,pal[0]);path(c,facet,pal[2]);
       if(pal===motifs.ice)stroke(c,'M34 -9L43 0L34 9',pal[0],1.8);
       if(pal===motifs.earth)stroke(c,'M13 1L27 -3L24 3L31 2M50 -1L67 -5',pal[0],1.4);
       c.restore()
     }
   }
   c.restore()
 }
 // Debris is evaluated at the timeline position, so the preview is deterministic under scrubbing.
 const trail='M-28 0L-2 -1.6L4 0L-2 1.6Z';
 function fragments(c,q,pal,seed,rank,rich){
   const n=(rich?9:5)+rank*(rich?2:1),rot=seed*1.129,rock=pal===motifs.earth;
   const d=ease(q),lift=pal===motifs.fire?-30:rock?-4:-14;
   for(let i=0;i<n;i++){
     const h=rot+i*2.39996,k=.5+.5*cos(h*4.34);
     const dist=12+(37+29*k+rank*4)*d;
     const x=cos(h)*dist+13*d,y=sin(h)*dist*.88+lift*q+(rock?34:19)*q*q;
     const size=(.61+.54*k)*(1-q*.52);
     c.save();c.translate(x,y);c.rotate(h);
     if(rich&&q<.64&&i%2===0){
       c.save();c.globalAlpha*=.59*(1-q);
       c.scale(.56+.5*d,.88);path(c,trail,pal[0]);c.restore()
     }
     c.rotate((rock?5.3:pal===motifs.water?.24:1.18)*q*(i%2?1:-1));
     c.scale(size,size);
     if(rank&&i%4===1){
       path(c,motifs.light[3],rank===2?red:golden);path(c,motifs.light[5],ivory)
     }else{
       path(c,pal[3],pal[1]);path(c,pal[4],pal[0]);path(c,pal[5],pal[2])
     }
     c.restore();
     if(rich&&i%3===1&&y>-46){
       const f=.56+.44*sin(h*3+q*9);
       Luster27.star(c,x*1.21,y*1.16,3.2+3.6*f,h+.7*q,rank?golden:pal[2],.45+.45*f)
     }
   }
 }
 function paint(c,a,q,grade,pal){
   const rank=a.rank,rich=grade>=1;
   const seed=a.seq*.713+a.style*.37+(a.source||0)*.127;
   c.save();
   // Keep extra effects below overhead names, including on enlarged critical contacts.
   c.translate(0,3);c.scale(1,min(.93,.87/a.weight));
   c.globalAlpha*=(rich?.93:.73)*(a.remote?.71:1);
   const core=clamp(1-q*1.8);
   if(core>0){
     Luster27.glow(c,0,0,65+12*rank,54+7*rank,rank===2?red:pal[1],core*.71);
     Luster27.glow(c,0,0,41,30,rank?golden:pal[0],core*.63)
   }
   wave(c,q,seed,pal,rank,rich);
   if(rich||pal===motifs.thunder)signature(c,pal,q,seed,rich);
   fragments(c,q,pal,seed,rank,rich);
   if(rank&&q<.61){
     c.save();c.globalAlpha*=1-q/.61;c.rotate(rank===2?-.27:.15);
     c.scale((rank===2?1.48:1.1)*(.83+q*.41),1-q);
     stroke(c,flare,rank===2?red:ink,3.4);path(c,flare,golden);
     c.scale(.86,.55);path(c,flare,ivory);c.restore()
   }
   c.restore()
 }
 function preview(c,e,m,elapsed){
   const grade=quality();
   if(!grade||!window.Strike25?.paintSample)return false;
   if(!(elapsed>=0&&elapsed<.27))return true;
   const style=e.job??0,source=e.id??e.i??0,sign=m.x<(e.x||0)?-1:1;
   const lift=elapsed<.2?sin(PI*elapsed/.2)*5:0;
   const a={x:m.x-sign*9,y:m.y-35-lift,style,source,sign,seq:Math.round((m.phase||0)*1.1),
     element:e.element,effect:e.effect,rank:0,weight:source===0?.92:1.08};
   const grouped=e.targets?.some(o=>o.m!==m&&o.m&&o.m.x<m.x&&m.x-o.m.x<96);
   c.save();c.lineCap=c.lineJoin='round';
   Strike25.paintSample(c,a,elapsed,grouped,grouped?.4:grade);
   c.restore();return true
 }
 window.Burst27={quality,tone,select,paint,preview}
})();
