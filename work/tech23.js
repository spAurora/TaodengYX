'use strict';
// The book is immutable. Cast-local state belongs to the effect (shared by its arrows), never to a save.
window.Tech23=(()=>{
 const book=new Map(),zones=new Set(['wave','rain','pillar','return']);
 const conditions={always:'',low:'自身气血≤50%',air:'空中出招',near:'近身≤160',far:'六成射程外',frozen:'命中冰冻',burn:'命中灼烧',weak:'命中破甲',
  chain:'已有8连击',execute:'敌血≤35%',elite:'精英或首领',dash:'闪身或突进后0.9秒内',third:'同招每第3次',opener:'命中满血',marked:'命中刻痕'};
 const rewards={power:'伤害+15%',mana:'回3内力',heal:'回血2%',mark:'刻痕4秒',break:'破甲2秒',slow:'减速2秒',burn:'灼烧1.6秒',guard:'减伤18%持续2秒',crit:'暴击率+15%'};
 function register(table){
  for(const [key,[shape,times,width,lift,when,gain,desc]] of Object.entries(table))
   book.set(key,Object.freeze({shape,times:Object.freeze(times.slice()),width,lift,when,gain,desc}))
 }
 register(window.Martial23);register(window.Mystic23);
 // 2.6 uses these strings as the on-wire IDs of marks on enemies.
 // Keep them out of the UI, but stable in snapshots and combat reports.
 const markIds=new Map(Object.entries({
  缚影:'纸鸢钉影',无痕剑:'过桥无痕',潮生:'潮生抱石',锁地桩:'石桩锁地',烈鞭腿:'鞭梢炸火',
  冰脊:'碎汀冰脊',火线:'灯芯一线',火燕:'纸燕衔炭',摄魂灯:'灯罩扣魂',
  三连矢:'三叶分梢',暮雨:'暮雨穿林',霜落:'寒潭芦雪',破竹箭:'穿竹留白',霜蹄:'霜蹄踏露'
 }));
 const markKey=name=>markIds.get(name)||name;
 function decorate(a,job){
  a.tech23=book.get(job+':'+a.name);
  return a
 }
 function describe(a){
  const q=a.tech23;if(!q)return '';
  return (conditions[q.when]||(a.type==='buff'?'施放':'命中'))+' · '+rewards[q.gain]
 }
 // All coordinates are measured at the feet. The same shapes and times drive the practice stage.
 function area(e,k=0){
  const {shape,times,width:w,lift:h}=e.tech23,n=times.length,r=e.range,d=e.dir;
  let x=r*.5,y=-h,rx=x,ry=Math.max(w,Math.abs(h)+12);
  if(zones.has(shape)){
   const steps=shape==='return'?Math.ceil(n/2):n;
   let slot=k;
   if(shape==='rain')slot=n-1-k;
   if(shape==='pillar')slot=k%2?n-1-(k>>1):k>>1;
   if(shape==='return')slot=Math.min(k,n-1-k);
   x=(slot+.5)*r/steps;
   rx=Math.max(r/(2*steps),Math.min(w,r*.32));
   if(shape==='pillar'||shape==='rain')ry+=110
  }else switch(shape){
   case 'ring':x=0;rx=r;ry=Math.max(ry,e.type==='nova'?r*.82:w);break;
   case 'pull':x=r*.55;rx=r*.51;break;
   case 'rise':y-=w*.46;ry+=w*.46;break;
   case 'chain':{
    const target=e.targets?.[k];
    if(target)return {x:target.x,y:target.y,rx:w,ry};
    break
   }
   case 'aura':x=0;rx=w;break
  }
  return {x:e.x+x*d,y:e.y+y,rx,ry}
 }
 function inside(e,m,k=0){
  const {shape}=e.tech23,b=m.boss?50:24;
  if(shape==='chain')return e.targets?.[k]?.m===m;
  const {x,y,rx,ry}=area(e,k),dx=Math.abs(m.x-x),dy=Math.abs(m.y-y);
  if(dx>rx+b)return false;
  if(shape==='ring'||shape==='pull')return (dx/(rx+b))**2+(dy/(ry+b))**2<=1;
  const f=Math.min(1,Math.max(0,(m.x-e.x)*e.dir/e.range));
  if(shape==='arc')return dy<=ry*(.68+.86*f)+b;
  if(shape==='rise')return m.y<=y+ry+b&&m.y>=y-ry*(.3+f)-b;
  return dy<=ry+b
 }
 // Each moving band covers part of the street. Allocate one full skill across the bands
 // containing a stationary target. Running alongside a wave cannot multiply the total.
 function share(e,m,k){
  const q=e.tech23,n=q.times.length;
  if(!zones.has(q.shape))return 1/n;
  const left=1-(e.spent23.get(m)||0);
  if(left<1e-8)return 0;
  let hits=1;for(let j=k+1;j<n;j++)if(inside(e,m,j))hits++;
  const portion=left/hits;
  e.spent23.set(m,1-left+portion);return portion
 }
 function begin(e){
  const counters=p.casts23??=Object.create(null);
  counters[e.name]=(counters[e.name]||0)+1;
  e.third23=counters[e.name]%3===0;
  e.air23=p.air;
  e.dash23=p.dashCd>=.25||p.rush23>s.play;
  if(e.type==='dash'||e.type==='lunge')p.rush23=s.play+.9;
  e.spent23=new Map();e.triggers23=new Set();
  if(e.type==='buff'&&check(e,null))grant(e,null)
 }
 function check(e,m){
  switch(e.tech23.when){
   case 'always':return true;
   case 'air':return e.air23;
   case 'low':return s.hp<=st.hp*.5;
   case 'chain':return p.chain>=8;
   case 'dash':return e.dash23;
   case 'third':return e.third23;
   case 'near':return Math.abs(m.x-e.x)<=160;
   case 'far':return Math.abs(m.x-e.x)>=.6*e.range;
   case 'frozen':return m.chill>0;
   case 'burn':return m.burn>0;
   case 'weak':return m.fracture>0;
   case 'execute':return m.hp<=m.max*.35;
   case 'elite':return m.boss||m.elite;
   case 'opener':return m.hp>=m.max;
   case 'marked':return m.brand23>s.play&&m.inscriber23!==markKey(e.name)
  }
 }
 // Evaluate before the original status or ice shatter, but pay only after a real hit.
 function eligible(e,m){return e.triggers23.has(m)||check(e,m)}
 function grant(e,m){
  if(e.triggers23.has(m))return;
  e.triggers23.add(m);
  const g=e.tech23.gain;
  switch(g){
   case 'mark':m.brand23=s.play+4;m.inscriber23=markKey(e.name);break;
   case 'break':m.fracture=Math.max(2,m.fracture||0);break;
   case 'slow':m.slow=Math.max(2,m.slow||0);break;
   case 'burn':const hot=m.burn>0;m.burn=1.6;m.burnCd=.4;m.fire=Math.max(hot?m.fire:0,e.damage*.08);break;
   case 'guard':p.guard18=Math.max(p.guard18||0,s.play+2);break;
   case 'heal':if(!e.paid23)s.hp=Math.min(st.hp,s.hp+st.hp*.02);break;
   case 'mana':if(!e.paid23)s.mp=Math.min(st.mp,s.mp+3);break
  }
  if(!e.paid23&&(e.tech23.when!=='always'||g==='mark'))
   float(p.x,p.y-151,rewards[g],'#ffe990',15);
  e.paid23=true
 }
 return {register,decorate,describe,area,inside,share,begin,eligible,grant,markKey}
})();
