// Run with node work/sim.cjs 0 48 or 0,1,2,3 48; default simulates a keyboard-only casual.
const fs=require('fs'),vm=require('vm'),path=require('path');
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
const names=read('build.py').match(/names=['"]([^'"]+)/)[1].split(/\s+/);
for(const n of ['lore','letters','gear','skills','spirit','honor','fishing','souls'])if(!names.includes(n)&&fs.existsSync(path.join(__dirname,n+'.js')))names.unshift(n);
const scripts=names.filter(n=>!['wind','sound','resonance'].includes(n)).map(n=>new vm.Script(read(n+'.js'),{filename:n+'.js'}));
const [jobList='0,1,2,3',count='48',seed='73',strategy='simple']=process.argv.slice(2);
async function simulate(hero){
 const nil=()=>{},events={},data={},math=Object.create(Math);
 let state=+seed;
 math.random=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
 const stub=new Proxy(nil,{get:(_,name)=>name==='measureText'?v=>({width:String(v).length*18}):String(name).startsWith('create')?()=>stub:nil});
 const can={getContext:()=>stub,addEventListener:nil,remove:nil,focus:nil,style:{},click:nil};
 const ctx=vm.createContext({Math:math,console,setInterval:nil,setTimeout:nil,SFX:stub,Wind:stub,ready:{then(fn){fn();return {catch:nil}}},requestAnimationFrame:nil,Path2D:class{},images:[],document:{addEventListener:nil,querySelector:()=>can,createElement:()=>({...can})},localStorage:{getItem:k=>data[k],setItem:(k,v)=>data[k]=v},addEventListener:(k,f)=>events[k]=f,events,hero,count:+count,strategy,Blob,URL:{createObjectURL(blob){ctx.exported=blob;return 'blob:mock'},revokeObjectURL:nil}});
 ctx.window=ctx;
 ctx.performance=performance;
 ctx.images=Array.from({length:10},()=>({width:1254,height:1254,naturalWidth:1254,naturalHeight:1254}));
 for (const script of scripts)script.runInContext(ctx);
 await vm.runInContext('('+runner.toString()+')()',ctx,{timeout:180000});
}
async function runner(){
 enabled=false;
 const hold=(code,pressed)=>{if(!!keys[code]!==!!pressed)events[pressed?'keydown':'keyup']({code,preventDefault(){}})};
 const tap=code=>{hold(code,true);hold(code,false)};
 const expect=(ok,msg)=>{if(!ok)throw Error(jobs[hero]+' '+msg+' '+JSON.stringify([screen,menu,s?.clear,sc?.zone,sc?.room]))};
 const chooseAt=(x,y)=>{
   clicks=[];menus();
   const h=clicks.reverse().find(h=>x>=h.x&&x<h.x+h.w&&y>=h.y&&y<h.y+h.h);
   expect(h,'missing control '+x+','+y);h.fn();stats();save();
 };
 const talks={intro:0,clue:0,outro:0,end:0};
 const seenStages=new Set();
 const snap=()=>JSON.stringify([s.job,s.level,s.kills,s.gear,s.clear,s.gold,s.ore,s.pots,s.seen,s.pos,s.tower,s.intros,s.clues,s.arts,s.core,s.soul,s.soulType,s.lineage,s.spells]);
 tap('Enter');expect(screen==='job','title');tap('Digit'+(hero+1));tap('Enter');
 expect(s.job===hero,'selected job');
 const dt=1/90;
 let dead=0,pots=0,last=-1,roomStart=0,hits=0,hurt=0;
 let tickCount=0,route=[],deaths=[];
 let casts=[0,0,0];
 const oldHurt=injure;
 injure=(...args)=>{let hp=s.hp;oldHurt(...args);if(s.hp<hp){hits++;hurt+=hp-s.hp}};
 const oldPotion=potion;
 potion=()=>{let before=s.pots;oldPotion();pots+=before-s.pots};
 while(++tickCount<90*9500){
   t+=dt;
   if(tickCount%450===0)save();
   if(menu==='dead'){
     deaths.push(sc.id+1);dead++;if(dead>=8)break;
     tap('Enter');continue;
   }
   if(menu==='talk'){
     if(dialog.lines===FINALE)talks.end++;
     else if(dialog.lines===BOOK[sc.zone].intro)talks.intro++;
     else if(dialog.lines===BOOK[sc.zone].outro)talks.outro++;
     else if(dialog.lines===CLUES[sc.zone])talks.clue++;
     else console.log('extra dialogue',dialog.title);
     tap('Enter');
     if(talks.end)break;
     continue
   }
   expect(!menu,'unrecognized menu');
   if(sc.room===4){if(p.x>=sc.width-200)tap('KeyF');else{hold('KeyD',true);tick(dt)} continue}
   if(sc.id!==last){
     expect(sc.id===last+1,'room sequence');
     seenStages.add(sc.id);
     if(strategy==='resume'){
       const old=snap(), id=sc.id;goTitle();tap('Enter');
       expect(sc.id===id&&old===snap(),'room resume failed '+id);
     }
     if(strategy==='ui'&&sc.id===0)for(const [code,tag] of Object.entries(shortcut)){
       if(typeof Spell!=='undefined'&&Spell.codes.includes(code))events.keydown({code,altKey:true,preventDefault(){}});
       else tap(code);
       expect(menu===tag,'shortcut '+code);menus();tap('Escape');expect(!menu,'closing '+code);
     }
     last=sc.id;roomStart=s.play;hits=hurt=0;tap('KeyR');
   }
   if(sc.elapsed>234){console.log('STUCK',sc.id,goalText(),p.x,p.y,sc.mobs.map(o=>[o.x,o.hp,o.y,o.elite]));break}
   if(sc.done&&route.length===sc.id){
     route.push({stage:sc.id+1,lv:s.level,sec:+(s.play-roomStart).toFixed(1),hits,damage:Math.round(hurt),pots,dead,hp:Math.round(s.hp),max:st.hp,atk:st.atk,kills:s.kills});
     if(s.clear>=count&&(count<48||strategy==='check'))break;
   }
   if(sc.result){tap('KeyF');expect(menu==='talk','boss interaction');continue}
   let boss=sc.room>=3;
   let lamp=sc.lamps.find(x=>!x.open);
   let enemies=sc.mobs.filter(m=>!sc.done&&(m.boss||m.y===G&&(!sc.done&&m.x>p.x-120||m.elite))).sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x));
   let enemy=enemies[0],x=enemy?enemy.x:sc.gate,dx=x-p.x;
   let reach=hero===1||hero===2?315:80;
   let turn=Math.abs(dx)<=reach?0:Math.sign(dx);
   const hunt=strategy==='chests'&&sc.done&&sc.chest&&!sc.chest.open;
   if(hunt){
     dx=sc.chest.x-p.x; turn=Math.abs(dx)<8?0:Math.sign(dx);
     const visibleAbove=sc.chest.y<=p.y-78;
     if(Math.abs(dx)<40&&visibleAbove&&(!p.air||p.jumps===1&&p.vy>-90))tap('Space');
   } else if(lamp&&lamp.x-p.x<205||!enemy){
     dx=(lamp||{x:sc.gate}).x-p.x;turn=Math.abs(dx)<16?0:Math.sign(dx);
     if(lamp&&Math.abs(dx)<85&&p.y>lamp.y+90&&!p.air)tap('Space');
   }
   if(!hunt&&p.y<G-1&&!p.air&&(!lamp||Math.abs(lamp.x-p.x)>100)){
     hold('KeyS',true);tap('Space')
   }
   hold('KeyD',turn>0);hold('KeyA',turn<0);
   let canHit=enemy&&Math.abs(enemy.x-p.x)<reach+120;
   hold('KeyJ',canHit);
   hold('KeyK',canHit&&strategy!=='basic'&&(hero!==0||boss));
   hold('KeyL',canHit&&strategy!=='basic'&&s.level>=5&&(hero!==3||boss));
   hold('KeyU',canHit&&strategy!=='basic'&&s.level>=10);
   if(strategy==='souls'){
     hold('KeyZ',true);
     if(s.soul>=100&&enemy&&canHit){
       const wanted=casts.reduce((a,b)=>a+b,0)%3;
       if(s.soulType!==wanted){
         tap('Tab');chooseAt(1060,319+wanted*114);tap('Escape');
         expect(s.soulType===wanted,'equip soul skill');
       }
       tap(wanted===2?'Backquote':'Digit0');expect(s.soul===0,'charge consumed');casts[wanted]++;
     }
   }
   if(s.hp<st.hp*.47&&s.pots&&p.potCd<=0)tap('KeyH');
   let a=approach();
   if(hunt&&a?.label==='开宝箱'){
     tap('KeyF');
     if(s.side[sc.zone]===1){
       tap('KeyQ');expect(menu==='journal','journal');collect(sc.zone);expect(menu==='talk','reward');tap('Enter');
     }
   }else if(!hunt&&a&&(a.label==='点灯'||sc.done&&sc.room<3&&p.x>sc.width-225&&a.label.startsWith('去')))tap('KeyF');
   tick(dt);hold('KeyS',false)
 }
 console.log(jobs[hero],strategy,{clear:s.clear,kills:s.kills,lv:s.level,sec:Math.round(s.play),pots,deaths,bag:s.gear.bag.length,talks,seen:seenStages.size});
 if(strategy==='report'||count<=8)console.table(route.filter(d=>d.stage<=8||d.stage%4===0));
 expect(s.clear===count&&seenStages.size===count&&route.length===count,'missing stage');
 if(count===48&&strategy!=='check'){
   if(strategy==='chests'){
     expect(Object.keys(s.chests).length===36&&s.side.every(v=>v===2),'all chests & all side quests');
     console.log('PASS 36 chests & 12 requests',jobs[hero]);
   }
   expect(sc.zone===0&&sc.room===4&&talks.intro===12&&talks.clue===12&&talks.outro===12&&talks.end===1,'ending');
   if(strategy==='souls'){expect(casts.every(x=>x>0),'soul skills');console.log('PASS soul skills',casts)}
   const prior=snap();goTitle();tap('Enter');expect(prior===snap()&&sc.room===4,'localStorage resume');
   exportSave();file.files=[exported];await file.onchange();expect(menu==='confirm','JSON import prompt');tap('Enter');
   expect(prior===snap()&&sc.room===4,'JSON restore');
   console.log('PASS ending, resume, export, import',jobs[hero]);
   if(strategy==='tower'){
     tap('KeyC');
     if(typeof Lineage!=='undefined'){
       chooseAt(980,364);expect(menu==='lineage','promotion entry');
       chooseAt(434,460);expect(s.tier===2,'promotion');chooseAt(208,154)
     }else chooseAt(1050,395);
     for(const key of [0,4,1,2,5,3])for(let k=0;k<10&&Arts.points(s);k++)chooseAt(685,222+key*73);
     tap('Escape');
     if(shortcut.Tab){
       tap('Tab');chooseAt(590,170);chooseAt(570,245);tap('Escape');
     }
     tap('KeyM');chooseAt(919,606);
     for(let floor=1;floor<=100;floor++){
       expect(sc.room===5&&sc.floor===floor,'tower floor '+floor);
       tap('KeyR');
       for(let i=0;i<90*105&&!menu;i++){
         if(sc.result){tap('KeyF');break}
         t+=dt;
         const a=sc.mobs.find(m=>m.boss),dx=a?a.x-p.x:0;
         const dist=hero===1||hero===2?260:70;
         hold('KeyD',dx>dist);hold('KeyA',dx< -dist);
         for(const k of ['KeyJ','KeyK','KeyL','KeyU'])hold(k,!!a&&Math.abs(dx)<dist+100);
         if(s.hp<st.hp*.52&&s.pots&&p.potCd<=0)tap('KeyH');
         if(a&&a.attack>.35&&a.attack<.58&&[0,1,4].includes(a.mode)&&!p.air)tap('Space');
         tick(dt);
       }
       expect(menu==='talk'&&s.tower===floor,'tower result '+floor);
       tap('Enter');
     }
     expect(sc.room===4&&s.tower===100,'tower ending');goTitle();tap('Enter');expect(sc.room===4&&s.tower===100,'tower resume');
     console.log('PASS tower floors 1 to 100',jobs[hero],s.level,'Lv /',Math.round(s.play),'s');
   }
   if(strategy==='patrol') {
     const complete=[0,0,0,0],fails=[];
     for(let z=0;z<12;z++){
       for(let r=6;r<=9;r++){
         village(z);tap('KeyR');tap('KeyY');expect(menu==='patrol','patrol menu');enter(z,r);
         for(let i=0;i<90*115&&!menu;i++){
           if(sc.result){tap('KeyF');break}
           t+=dt;
           if(r===6){
             const page=sc.pages.find(v=>!v.got);if(!page)break;
             const dx=page.x-p.x,dy=page.y+42-p.y;
             hold('KeyD',dx>10);hold('KeyA',dx< -10);
             if(dy<-64&&Math.abs(dx)<125&&(!p.air||p.jumps===1&&p.vy>=-40))tap('Space');
             if(dy>80&&!p.air){hold('KeyS',true);tap('Space')}
           } else {
             const anchor=r===7?sc.kidX:sc.width/2;
             const enemy=sc.mobs.slice().sort((a,b)=>Math.abs(a.x-anchor)-Math.abs(b.x-anchor))[0];
             const dist=hero===1||hero===2?230:60;
             const dx=enemy?enemy.x-p.x:anchor-p.x;
             hold('KeyD',dx>dist);hold('KeyA',dx< -dist);
             const attack=!!enemy&&Math.abs(dx)<dist+95;
             hold('KeyJ',attack);hold('KeyK',attack&&(hero!==0||r===9));hold('KeyL',attack&&(hero!==3||r===9));hold('KeyU',attack);
             if(r===9&&sc.hazards.some(v=>Math.abs(v.x-p.x)<125&&v.t>.32&&v.t<.6)&&!p.air)tap('Space');
           }
           if(s.hp<st.hp*.55&&s.pots&&p.potCd<=0)tap('KeyH');
           tick(dt);hold('KeyS',false);
         }
         if(s.lit[z]&(1<<(r-6))){
           ++complete[r-6];expect(menu==='talk'&&dialog.lines[0]===LETTERS[z].body[r-6],'patrol letter');tap('Enter');expect(menu==='patrol','letter receipt');
         }else fails.push([z+1,r,menu,patrolGoal()]);
       }
     }
     console.log(jobs[hero],'patrol completions by mode',complete,'failed attempts',fails);
   }
 }
 if(strategy==='check'&&sc.room===3&&sc.done){
   for(let k=0;k<120&&!menu;k++)tick(dt);
   if(sc.result){expect(!menu,'unrequested recap');tap('KeyF');expect(menu==='talk','requested recap')}
   const reload=JSON.parse(localStorage.getItem(saveKey(slot)));
   tap('Escape');
   console.log('Escape after boss',menu||'world','room',sc.room,'interaction',approach()?.label);
   loadSlot(slot,reload);
   console.log('Load after boss',menu||'world','room',sc.room,'next stage',maxStage());
   // Isolated synthetic boundary-level fixture after the natural keyboard progression.
   s.tower=99;tower();finishBoss();loadSlot(slot,JSON.parse(localStorage.getItem(saveKey(slot))));
   console.log('Load after floor 100',menu||'world','room',sc.room,'floor',sc.floor);
 }
}
(async()=>{for(const job of jobList.split(','))await simulate(+job)})().catch(e=>{console.error(e);process.exitCode=1});
