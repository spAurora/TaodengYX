// node work/towertest.cjs [jobs] [tier] [vow] [seed] [firstFloor] [grade]
// All inputs are in a local VM. The test never touches real game saves.
const fs=require('node:fs'), path=require('node:path'), vm=require('node:vm');
const [jobSet='0,1,2,3',tier='1',vow='1',seed='73',from='1',grade='4']=process.argv.slice(2);
const names=fs.readFileSync(path.join(__dirname,'build.py'),'utf8').match(/names=['"]([^'"]+)/)[1].split(/\s+/)
 .filter(n=>!['wind','sound','resonance'].includes(n));
const modules=names.map(name=>[name,fs.readFileSync(path.join(__dirname,name+'.js'),'utf8')]);
function test(hero){
  const nil=()=>{},data={},events={},math=Object.create(Math);let rnd=+seed;
  math.random=()=>((rnd=(Math.imul(rnd,1664525)+1013904223)>>>0)/4294967296);
  const ctx=vm.createContext({hero,pathTier:+tier,vow:+vow,from:+from,grade:+grade,Math:math,console,events,
    Wind:{unlock:nil,update:nil},ready:{then:()=>({catch:nil})},performance,
    document:{addEventListener:nil,hasFocus:()=>true,querySelector:()=>({addEventListener:nil,getContext:()=>({})})},
    addEventListener:(name,handler)=>events[name]=handler,setInterval:nil,
    SFX:{unlock:nil,set:nil,play:nil},localStorage:{getItem:k=>data[k],setItem:(k,v)=>data[k]=v}});
  ctx.window=ctx;
  const fake=new Proxy(nil,{get:(_,k)=>String(k).startsWith('create')?()=>fake:nil});
  ctx.document.createElement=()=>({getContext:()=>fake,style:{}});
  ctx.Path2D=class{};ctx.setTimeout=nil;
  for(const [name,code] of modules)vm.runInContext(code,ctx,{filename:name+'.js'});
  vm.runInContext('('+driver.toString()+')()',ctx,{timeout:90000});
}
function driver(){
  enabled=false;
  const hold=(code,yes)=>{if(!!keys[code]!==!!yes)events[yes?'keydown':'keyup']({code,preventDefault(){}})};
  const tap=code=>{hold(code,true);hold(code,false)};
  const check=(v,msg)=>{if(!v)throw Error(msg+' floor='+sc.floor+' s.tower='+s.tower+' room='+sc.room+' menu='+menu)};
  const read=()=>JSON.parse(localStorage.getItem(saveKey(slot)));
  const dt=1/60;
  screen='job';tap('Digit'+(hero+1));tap('Enter');tap('Escape');
  tower();check(sc.room!==5,'entered locked tower');
  s.clear=4;tower();check(sc.floor===1&&sc.room===5,'unlock');
  const first=sc.zone;
  for(let i=0;i<4800&&menu!=='dead';i++){t+=dt;tick(dt)}
  check(menu==='dead'&&s.deaths===1&&s.hp===0,'failed deliberate non-combat death');
  const fallen=read();tap('Enter');
  check(sc.room===5&&!menu&&sc.zone===first&&sc.floor===1&&s.hp===st.hp&&s.mp===st.mp&&!s.tower,'retry');
  loadSlot(slot,fallen);check(sc.room===5&&s.hp===st.hp&&sc.floor===1,'load dead save');
  tap('KeyT');check(sc.room===4,'return to town');s.clear=48;s.level=60;s.tier=pathTier;
  s.arts={r:[10,10,10,10,10,10],bond:12,vow};
  s.gear.slots=s.gear.slots.map((_,i)=>({...Gear.rollSlot(60,grade,i),rank:5,bonus:grade?i:-1}));
  s.tower=from-1;s.play=0;s.deaths=0;s.pots=8;stats();village(0);
  check(Gear.valid(s),'invalid test loadout');tower();
  let potsUsed=0,deaths=0,ticks=0,wins=0,hpRatio=1,seconds=0,maxSeconds=0,lateSec=0,heroic=0,allGold=0,allOre=0;
  let actualFloor=from,startGold=s.gold,startOre=s.ore,eliteKills=0;
  const origLoot=loot;
  loot=m=>{
    Haul.flush(s);
    const gold=s.gold,ore=s.ore,pots=s.pots;
    origLoot(m);
    if(m.summon)return;
    if(sc.drops.length){
      const g=s.gold,awaiting=s.haul.queue.reduce((n,a)=>n+a.gold,0);
      check(read().gold===g&&read().haul.queue.reduce((n,a)=>n+a.gold,0)===awaiting,'pending tower loot');
      Haul.flush(s);check(s.gold===g+awaiting,'loot conservation');save()
    }
    if(m.boss){
      check(s.gold-gold===200+15*m.lv&&s.ore-ore>=9&&s.pots-pots===3,'boss reward');
      check(sc.done&&s.tower===actualFloor&&s.hp===st.hp&&s.mp===st.mp,'floor completion');
      check(read().tower===s.tower&&read().gold===s.gold,'boss save');
      allGold+=s.gold-gold;allOre+=s.ore-ore;
    }else if(m.elite){
      check(s.gold-gold===45+4*m.lv&&s.ore-ore>=2,'elite reward');eliteKills++;
    }
  };
  const oldInjure=injure;
  injure=(...args)=>{oldInjure(...args);hpRatio=Math.min(hpRatio,s.hp/st.hp)};
  let attempts=0,clear100,failed=[];
  while(++ticks<60*4500){
    t+=dt;
    if(sc.result){check(!menu,'early result');tap('KeyF');check(menu==='talk','floor interaction')}
    if(menu==='dead'){
      failed.push(actualFloor);deaths++;attempts++;if(attempts>=3)break;
      tap('Enter');check(sc.floor===actualFloor&&!menu&&s.hp===st.hp,'retry after defeat');continue
    }
    if(menu==='talk'){
      check(s.tower===actualFloor&&sc.floor===actualFloor&&sc.done,'wrong recap');
      check(Gear.valid(s)&&s.gear.bag.length<=80,'bag');wins++;
      seconds+=sc.elapsed;if(actualFloor>=91)lateSec+=sc.elapsed;
      if(maxSeconds<sc.elapsed){maxSeconds=sc.elapsed;heroic=actualFloor}
      if(actualFloor===100)clear100=read();
      if(actualFloor===29||actualFloor===84)loadSlot(slot,read());
      else{
        tap(actualFloor===47?'Escape':'Enter');
        if(actualFloor===47&&sc.result){
          check(!menu&&sc.floor===47,'stay after Escape');tap('KeyF');
          check(menu==='talk'&&s.tower===47,'reopen without double credit');tap('Enter')
        }
      }
      if(actualFloor===100){
        check(sc.room===4&&!menu&&s.tower===100,'end of tower');
        tower();check(sc.room===4,'floor 101');
        loadSlot(slot,clear100);check(sc.room===4&&s.tower===100,'end save reload');
        break;
      }
      actualFloor++;attempts=0;
    }
    check(sc.room===5&&sc.floor===actualFloor&&sc.zone===((actualFloor-1)*7+3)%12,'wrong floor');
    if(sc.elapsed===0){
      check(sc.mobs.length===(sc.floor%5===0?2:1)&&sc.mobs[0].boss,'wrong mob count');
      check(sc.lv===Math.min(88,4+Math.floor((actualFloor-1)*.85)),'wrong level');
    }
    if(sc.elapsed>118)throw Error('timeout floor '+sc.floor);
    const boss=sc.mobs.find(m=>m.boss);
    if(boss){
      const dx=boss.x-p.x, dist=Math.abs(dx),reach=hero===2?295:hero===1?189:72;
      const turn=dist>reach?Math.sign(dx):0;
      hold('KeyD',turn>0);hold('KeyA',turn<0);
      hold('KeyJ',dist<reach+80);
      hold('KeyK',dist<reach+122);
      hold('KeyL',dist<(hero===2?410:hero===3?212:208));
      hold('KeyU',dist<(hero===3?300:435));
      if(s.hp<st.hp*.5&&s.pots&&p.potCd<=0){
        const before=s.pots;tap('KeyH');potsUsed+=before-s.pots;
      }
    }
    tick(dt);
  }
  console.log(JSON.stringify({job:jobs[hero],tier:pathTier,vow,grade,from,wins,final:s.tower,hp:st.hp,atk:st.atk,
    deaths,failed,potsUsed,potsLeft:s.pots,minHPpct:Math.round(100*hpRatio),sec:Math.round(seconds),
    mean91to100:+(lateSec/(101-Math.max(from,91))).toFixed(2),maxSec:+maxSeconds.toFixed(2),maxAt:heroic,
    eliteKills,bossGold:allGold,ore:allOre,netGold:s.gold-startGold,netOre:s.ore-startOre,bag:s.gear.bag.length}));
  if(hero===0&&clear100){
    // Simultaneous lethal incoming and outgoing shots landing on the same frame.
    loot=origLoot;
    s.tower=99;tower();s.hp=1;p.ifr=0;
    let m=sc.mobs[0];m.hp=1;
    bolt(p.x,G-42,0,0,12,'white',999,5,1,'none',1);
    bolt(m.x,G-72,0,0,12,'white',999,1,1,'none',1);
    projectiles(dt);
    console.log('Simultaneous final shots',JSON.stringify({floor:sc.floor,tower:s.tower,hp:s.hp,menu,done:sc.done}));
    if(menu==='dead'){
      tap('Enter');
      console.log('Retry same frame result',JSON.stringify({floor:sc.floor,tower:s.tower,room:sc.room}));
    }
  }
}
for(const hero of jobSet.split(','))test(Number(hero));



