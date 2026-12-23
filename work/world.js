'use strict';
// 一条正街，一条背街。每个传送点写明另一头落脚的位置。
const World=(()=>{
 const key=(z,r,b=0)=>b?48+z*2+b-1:r===4?72+z:z*4+r;
 const size=(z,r,b=0)=>r===14?1920:r===12||r===13?6096+((z*11+r)%6)*144:r===11?10240:b?(7200+((z*7+b*5)%20)*160)*2:r===4?(z?5000:9600):r===3?5400:r>4?1540:(12800+((z*7+r*9)%26)*160)*1.5;
 const blank=()=>({down:0,elite:0,lights:0,box:false,post:false,done:false});
 function init(s){
  if(!s.world){
   s.world={layout:2,branch:0,x:0,records:{}};
   for(let n=0;n<s.clear;n++)s.world.records[n]={...blank(),done:true,box:!!s.chests[n]};
  }
  return s.world
 }
 function valid(d){
  const w=d.world;if(w===undefined)return false;
  const int=(x,m)=>Number.isInteger(x)&&x>=0&&x<=m;
  const [z,r]=d.pos;
  if(!w||w.layout!==2||!int(w.branch,2)||w.branch&&(r!==w.branch-1||z*4>d.clear)||
    !Number.isFinite(w.x)||w.x<0||w.x>size(z,r,w.branch)||typeof w.records!=='object'||!w.records||Array.isArray(w.records))return false;
  return Object.entries(w.records).every(([k,a])=>String(+k)===k&&int(+k,83)&&a&&int(a.down,1e9)&&int(a.elite,3)&&int(a.lights,7)&&['box','post','done'].every(f=>typeof a[f]==='boolean'))
 }
 function saveHere(){
  if(!sc||!s?.world||!p)return;
  const w=s.world;
  Climb.saveHere();w.branch=sc.branch||0;w.x=sc.room>4?0:Math.round(p.x);
  if(sc.room>4)return;
  const a=w.records[sc.key];if(!a)return;
  a.down=sc.down;
  a.lights=sc.lamps.reduce((n,b,i)=>n+(b.open?1<<i:0),0);
  a.box=!!sc.chest?.open;
  if(sc.done)a.done=true
 }
 const name=(z,r,b)=>r===11?'矿洞':b?ROADS[z][b-1].name:r===4?BOOK[z].name:BOOK[z].maps[r];
 function villagePeople(z){
  const kinds=['task','shop','seal','arts','fish','heal','post','tower'];
  const labels=[BOOK[z].npc+' · 委托','石头叔 · 铁铺','阿篆 · 封印','陆先生 · 武学','翁伯 · 垂钓','茶婆婆 · 药铺','驿使 · 舆图','守门人 · 百鬼楼'];
  const xs=z?[1300,1990,2360,930,320,620,1610,2860]:[2470,3650,4220,1950,725,1320,3130,5480];
  return kinds.map((kind,i)=>({kind,x:xs[i],label:labels[i],id:[0,1,2,3,1,2,3,0][i]}))
 }
 function build(z,r,b=0){
  let seed=(17+z*5551+r*743+b*1921)>>>0;
  const roll=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
  const width=size(z,r,b),k=key(z,r,b),w=init(s),rec=r<=4?(w.records[k]??=blank()):blank();
  let platforms=[],lamps=[],chest=null,spots=[],citizens=[],ports=[],road=b?ROADS[z][b-1]:null,post=0;
  const port=(x,Z,R,B,land,tag,need=false)=>ports.push({x,z:Z,r:R,b:B,land,tag,need,label:name(Z,R,B)});
  if(r===4){
    citizens=villagePeople(z);
    citizens.push({id:3,x:z?3500:5800,label:'锦娘 · 霓裳阁',kind:'wardrobe'},{id:1,x:z?4440:8500,label:'艄公 · 远航渡',kind:'ferry'});
    port(width-123,z,0,0,'left','东');
    port(123,z,0,1,'left','西');
    if(z||s.clear===48)port(z?2650:4790,z?z-1:11,3,0,'right','返')
  }else if(r<3){
    if(!b){
      port(120,z,r?r-1:4,0,'right','左');
      port(width-120,z,r+1,0,'left','右',true);
      if(r===0)port(Math.round(width*.36),z,0,1,'fork','岔');
      if(r===2)port(Math.round(width*.24),z,1,2,'right','岔')
    }else if(b===1){
      port(120,z,4,0,'left','左');
      port(width-120,z,1,2,'left','右',true);
      port(Math.round(width*.36),z,0,0,'fork','岔')
    }else{
      port(120,z,0,1,'right','左');
      port(width-120,z,2,0,'fork','右',true)
    }
    const link=(frac,Z,R,B,dest,tag,req=4*Z+R)=>{
      port(Math.round(width*frac),Z,R,B,typeof dest==='number'?Math.round(size(Z,R,B)*dest):dest,tag);
      ports[ports.length-1].reach=req
    };
    if(!b&&r===0)link(.115,z,11,0,'left','矿',4*z);
    if(!b&&r===2)link(.889,z,11,0,'right','矿',4*z);
    if(!b&&r===1){link(.219,z,0,1,.79,'巷');link(.733,z,1,2,.31,'巷')}
    if(b===1){link(.79,z,1,0,.219,'街');if(z||s.clear===48)link(.18,(z+11)%12,1,2,.89,'渡')}
    if(b===2){link(.31,z,1,0,.733,'街');link(.89,(z+1)%12,0,1,.18,'渡',4*(z+1))}
    post=Math.round(width*.545);
    const n=Math.floor((width-680)/480),step=(width-750)/n;
    const lightAt=[Math.floor(.14*n),Math.floor(.46*n),Math.floor(.83*n)],treasure=Math.floor(n*.68);
    for(let j=0;j<n;j++){
      const x=Math.round(340+j*step)+roll(61)-30, y=G-115-roll(35),len=213+roll(127);
      const special=lightAt.includes(j)&&(road?road.rule===0:r===1);
      platforms.push({x,y,w:len});
      if((j+z+r+b)%3!==0||j===treasure){
        const high={x:x+62+roll(86),y:y-104-roll(42),w:180+roll(91)};
        platforms.push(high);
        if(j===treasure)chest={x:high.x+high.w/2,y:high.y,open:b?rec.box:!!s.chests[k]};
        else if(!special&&j%2)spots.push({x:high.x+high.w/2,y:high.y,w:high.w});
        if(j%6===z%6&&j!==treasure){
          platforms.push({x:x-64,y:high.y-99,w:226},{x:x+193,y:high.y-84,w:208})
        }
      }
      if(special)lamps.push({x:x+len/2,y,open:!!(rec.lights&(1<<lamps.length))||rec.done});
      else if(j%3===1)spots.push({x:x+len/2,y,w:len});
    }
  }else if(r===3){
    port(125,z,2,0,'right','左');
    port(width-125,(z+1)%12,4,0,'return','右',true);
    for(let j=0;j<9;j++)platforms.push({x:420+j*560,y:G-125-roll(24),w:260});
  }else if(r===11){
    port(125,z,0,0,Math.round(size(z,0)*.115),'左');
    port(width-125,z,2,0,Math.round(size(z,2)*.889),'右');ports[1].reach=z*4+2
  }else platforms=[{x:250,y:438,w:226},{x:1060,y:438,w:226}];
  return {key:k,zone:z,room:r,branch:b,road,rec,width,platforms,lamps,chest,spots,citizens,ports,post,cam:0,gate:width-120}
 }
 function landing(a,land){
  if(typeof land==='number'&&land>0)return clamp(land,32,a.width-32);
  if(land==='right')return a.width-177;
  if(land==='left')return 175;
  if(land==='post')return a.post;
  if(land==='return'||land==='fork')return a.ports.find(v=>v.tag===(land==='return'?'返':'岔'))?.x||a.width/2;
  return a.room===4?(a.zone?1720:3260):a.room===3?430:150
 }
 function ready(g){if(g.reach!==undefined)return s.clear>=g.reach;return !g.need||sc.done||sc.room===3&&sc.rec.done}
 function goto(z,r,b=0,land=''){
  const fresh=b&&!s.world.records[key(z,r,b)];
  enter(z,r,b,land);
  if(r===4){s.hp=st.hp;s.mp=st.mp;save();if(!s.intros[z])intro(z,true)}
  else if(fresh)story(false);
  else if(!b&&r===2)clue(z)
 }
 function split(line){
  const a=[];while(line.length>35){let n=35;while(n>23&&!/[，。？！、；…]/.test(line[n-1]))n--;if(n<=23)n=35;a.push(line.slice(0,n));line=line.slice(n)}return a.concat(line)
 }
 function story(end){
  const d=sc.road;
  say((end?'怪谈已解　':'背街怪谈　')+d.title,split(end?d.ending:d.opening).concat(end?['获得 '+(160+sc.lv*8)+' 铜钱、4 块锻石、1 张护封符。']:[goalText()]),end?'收下谢礼':'进巷查探',back)
 }
 function pass(g){
  if(sc.delay>0)return;
  if(!ready(g)&&g.reach!==undefined){toast('沿主线开放至 '+g.label+' 后可通行');return}
   if(!ready(g)){toast('路还未开　·　'+goalText());return}
  goto(g.z,g.r,g.b,g.land)
 }
 function approachHere(){
   if(sc.room>4&&sc.room!==11)return null;
   if(sc.room===4){
    let citizen=sc.citizens.find(a=>Math.abs(p.x-a.x)<(a.kind==="post"?58:90));
    if(citizen){
      if(citizen.kind==='ferry')return {label:'乘船过境',fn:()=>openPanel('ferry')};
      const panes={wardrobe:'wardrobe',task:'journal',shop:'shop',seal:'seal',arts:'arts',fish:'fish',heal:'shop',post:'map'};
      if(citizen.kind==='heal')return {label:'药铺与集市',fn:()=>{
       say('茶婆婆　·　山货换器',['路上捡到的山货可以来换空器。集齐各地特产，再来接幽灯市的大单。',Market.note(s)],'看订单',()=>openPanel('market'),'买药');dialog.altFn=()=>openPanel('shop')
      }};
      if(citizen.kind==='arts'&&sc.zone===1)return {label:'竹栈道与武学',fn:()=>{
       say('陆先生　·　踏竹入云',['送药要认路，守门要会换层。头一回来，先到山里逛逛吧。'],'进竹栈道',()=>openPanel('bamboo'),'修习武学');dialog.altFn=()=>openPanel('arts')
      }};
      return {label:citizen.label.split(' · ')[1],fn:()=>citizen.kind==='tower'?tower():openPanel(panes[citizen.kind])}
    }
   }
   const g=sc.ports.find(a=>Math.abs(a.x-p.x)<106&&p.y>G-95);
   if(g)return {label:ready(g)?'去'+g.label:'查看路障',fn:()=>pass(g)};
   if(sc.post&&Math.abs(p.x-sc.post)<80&&p.y>G-90)return {label:'驿碑 · 舆图',fn:()=>openPanel('map')};
   return null
 }
 function tickPost(){
   if(p.y<G-88||!sc.post||sc.rec.post||Math.abs(p.x-sc.post)>90)return;
   sc.rec.post=true;toast('驿碑已亮　·　以后按 M 可直达这里',mint);sound('lamp');save()
 }
 function placeMobs(){
   const {room:r,zone:z,road,rec,width}=sc;
   const n=Math.floor(width/340);
   const elites=road?(road.rule===1?2:road.rule===0?1:0):r===2?2:0;
   const marks=elites===2?[Math.floor(.28*n),Math.floor(.77*n)]:elites?[Math.floor(.86*n)]:[];
   for(let j=0;j<n;j++){
     const index=marks.indexOf(j),x=445+(width-856)*j/(n-1)+rand(-43,43);
     if(index>=0&&(rec.elite&(1<<index))&&!rec.done)continue;
     const m=addMob(x,G,(j+z+r+sc.branch)%3,index>=0);
     if(index>=0){m.sealBit=1<<index;if(road)m.name=road.elite+(elites===2?(index?' · 阴':' · 阳'):'')}
   }
   for(let j=0;j<sc.spots.length;j++){let a=sc.spots[j];addMob(a.x,a.y,(j+2)%3,false,false,a.w)}
   if(road&&road.rule===2){
     sc.ward={x:Math.round(width*.66),y:G,open:rec.done};
     if(!rec.done)spawnWard()
   }
 }
 function spawnWard(){
   for(let j=sc.down;j<8;j++){
    const leader=j===7&&!(sc.rec.elite&1);const m=addMob(sc.ward.x+(j%2?1:-1)*(130+Math.floor(j/2)*146),G,j%3,leader);if(leader)m.sealBit=1;
    m.guard=true;m.name=leader?sc.road.elite:'围灯·'+m.name
   }
 }
 function record(m){
   if(m.sealBit)sc.rec.elite|=m.sealBit;
   if(sc.ward){if(m.guard)sc.down++}
   else if(m.boss||!m.elite)sc.down++;
   if(m.elite&&!m.bounty)sc.elite++
 }
 function complete(){
   const n=sc.zone*4,first=!sc.rec.done;
   sc.done=sc.rec.done=true;
   if(sc.ward)sc.ward.open=true;
   s.clear=Math.max(s.clear,n+(sc.branch||sc.room+1));
   if(first){
     awardExp(Math.ceil(expNeed(sc.lv)*(sc.branch?.55:.36)));
     if(sc.branch){s.gold+=160+sc.lv*8;s.ore+=4;s.vessels.wards++;let gift=Armory.quest(s,sc.zone,sc.branch);if(gift)toast(gift,gold);story(true)}
     else s.gold+=35+sc.lv*2
   }
   sound('gate');if(!sc.branch)toast('关口已开　·　前往右侧光门按 F','#9fffe0');save()
 }
 return {size,key,name,init,valid,saveHere,build,landing,ready,goto,pass,approachHere,tickPost,placeMobs,record,complete,story}
})();
