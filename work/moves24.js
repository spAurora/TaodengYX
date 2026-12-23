'use strict';
// Each cast owns its simulation. Only this adapter can deliver hits to the combat scene.
// Replaying on a private timeline keeps scrubbing independent of the live map and save.
window.Moves24=(()=>{
 const registry=new Map(),state=new WeakMap(),stepSize=1/120;
 function register(job,id,spec){
  const key=job*100+id;
  if(registry.has(key)||!spec.title||!spec.desc||!(spec.dur>0)||!spec.init||!spec.step||!spec.draw)
   throw Error('Invalid technique '+job+'/'+id);
  registry.set(key,Object.freeze(spec))
 }
 function find(job,id){return registry.get(job*100+id)}
 function decorate(a,job){
  const spec=find(job,a.id);if(!spec)return a;
  a.special24=spec;
  a.tech23={...a.tech23,desc:spec.desc};
  a.desc=spec.desc;
  return a
 }
 function init(e,targets=null){
  const preview=!!targets,room=preview?null:sc;
  const u={preview,time:0,player:preview?{x:e.x,y:e.y,dir:e.dir,hp:100,job:e.job}:p,
   width:preview?4096:room.width,
   get mobs(){return preview?targets:room.mobs},
   get shots(){return preview?empty:room.shots},
   hit(m,coef){
    if(!m||!(m.hp>0)||!(coef>0)||!Number.isFinite(coef)||!u.mobs.includes(m))return false;
    if(preview){m.beats.push(u.time);return true}
    if(sc!==room||p!==u.player)return false;
    const ok=Spell.strike(e,m,e.damage*coef);
    if(ok&&enabled&&u.time-lastSound>.085&&!(e.job===1&&e.id===5)){
     Resonance.impact(e,n++);lastSound=u.time
    }
    return !!ok
   }};
  const empty=[];let lastSound=-1,n=0;
  state.set(e,u);e.t=0;e.dur=e.special24.dur;
  e.special24.init(e,u);return e
 }
 function pulse(e){
  const u=state.get(e);if(!u)return;
  const goal=Math.min(1,e.t)*e.dur;
  // Fixed-size substeps prevent a fast projectile from tunnelling during a long frame.
  while(u.time+1e-9<goal){
   const dt=Math.min(stepSize,goal-u.time);
   u.time+=dt;e.t=u.time/e.dur;e.special24.step(e,u,dt)
  }
  e.t=goal/e.dur
 }
 function paint(c,e,band=false){
  c.save();try{e.special24.draw(c,e,band)}finally{c.restore()}
 }
 function simulate(e,mobs,age){
  const targets=mobs.map(m=>({...m,x:m.home,y:e.y,hp:1e6,max:1e6,beats:[],home:m.home,limit:1e4}));
  const actor=init({...e,damage:100,targets:[]},targets);
  actor.t=Math.min(1,Math.max(age/actor.dur,0));pulse(actor);
  return {actor,targets}
 }
 function demo(e,mobs){
  const {targets}=simulate(e,mobs,e.dur);
  targets.forEach((m,i)=>mobs[i].beats=m.beats)
 }
 function preview(e,mobs,age){
  const {actor,targets}=simulate(e,mobs,age);
  targets.forEach((m,i)=>{mobs[i].x=m.x;mobs[i].y=m.y});
  return actor
 }
 return {register,find,decorate,init,pulse,paint,demo,preview}
})();
