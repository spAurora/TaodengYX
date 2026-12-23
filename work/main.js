'use strict';
const canvas=document.querySelector('canvas'), W=1280,H=720,G=576;
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v)), rand=(a,b)=>a+Math.random()*(b-a),choose=a=>a[Math.floor(Math.random()*a.length)];
const jobs=['剑客','符师','弓手','拳师'], jobcolors=['#74ead1','#e4a6ff','#ffd276','#ff8764'],nums='一二三四五六七八九十'.split('').concat(['十一','十二']);
const mobTypes=[[0,1,10],[1,4,3],[2,0,9],[3,5,9],[4,6,7],[5,3,11],[6,2,8],[7,1,9],[8,6,5],[9,7,0],[10,4,11],[11,8,10]];
const backdrop=[[0,0],[0,1],[4,0],[4,1],[2,2],[2,1],[3,0],[3,1],[3,2],[2,0],[4,2],[0,2]];
const slotKey='taodeng.YX.2.', saveKey=i=>slotKey+'hero'+i;
let t=0,live=0,screen='title',menu='',slot=0,job=0,s=null,p=null,sc=null,st=null,keys={},clicks=[],mouse={x:-1,y:-1},notices=[],badSave=false;
let fog=0,hurtTint=0,shake=0,stopTime=0,statsAge=0,slotData=[],dialog=null,ask=null,atlas=0,journal=0,bookPage=0,enabled=true,screenShake=true;
let look=0,hard=false;
const aliasBox=document.querySelector('#alias');
function readAlias(){return (typeof aliasBox.value==='string'?aliasBox.value:'').trim().replace(/[\x00-\x1f<>\u202a-\u202e]/g,'').slice(0,8)||'小侠'}
function startPicker(i){clicks=[];slot=i;screen='job';job=0;look=0;hard=false;aliasBox.value=''}
function clearInput(){if(aliasBox&&aliasBox.style)aliasBox.style.display='none'}
const getLocal=(key)=>{try{return localStorage.getItem(key)}catch{return null}};
let c=Frame22.attach();
function putLocal(k,v){try{localStorage.setItem(k,v);return true}catch{badSave=true;return false}}
function toast(str,color='#fff1c6'){notices.unshift({str,color,end:t+2.5});notices.length=Math.min(3,notices.length)}
function sound(name,i=0){if(enabled) SFX.play(name,i)}
function toggleSound(){enabled=!enabled;SFX.set(enabled);putLocal(slotKey+'audio',enabled?'1':'0');sound('click')}
function full(){if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});else document.documentElement.requestFullscreen().catch(()=>toast('请按 F11 切换全屏'))}
function maxStage(){return Math.min(47,s.clear)}
function lvAt(z,r){return z*4+Math.min(3,r)+1}
function expNeed(lv){return 80+lv*12}
function stats(estimate=null){
 if(p&&sc?.owner===s){p.style=s.style;p.items20=s.gear.slots}
 const extra=Haul.bonus(s),lantern=Craft.bonus(s);
 const g=Gear.stats(s),a=estimate||Arts.stats(s),h=Honor.bonus(s),b=Fishing.bonus(s),u=Spirit.bonus(s),eye=s.eyeUntil>s.play;
 const computed={atk:Math.round(lantern.atk+extra.atk+15+3*s.level+Shrine.pairs(s)*2+g.atk+a.atk+h.atk+b.atk+u.atk),hp:Math.round(lantern.hp+extra.hp+150+18*s.level+Shrine.count(s)*8+g.hp+a.hp+h.hp+b.hp+u.hp),mp:100+3*s.level,
 badge:h.name,buff:b.name,until:b.until,def:Math.floor(lantern.def+extra.def+g.def+a.def+h.def+b.def+u.def),crit:Math.min(.96,lantern.crit+extra.crit+.08+g.crit+a.crit+h.crit+u.crit+(eye?.4:0)),speed:lantern.speed+extra.speed+290+a.speed+u.speed,leech:extra.leech+a.leech+(eye?.1:0),pet:extra.pet+a.pet,title:a.title,rank:Gear.rank(s)};
 Scroll18.bonus(s,computed);Spell.amend(computed);if(estimate)return computed;st=computed;s.hp=Math.min(s.hp,st.hp);s.mp=Math.min(s.mp,st.mp);statsAge=0
}
function refresh(){slotData=[0,1,2,3].map(i=>{try{const d=Hub20.read(getLocal(saveKey(i)));return validHero(d)?d:null}catch{return null}})}
function save(){
 if(!s||screen!=='game'||Coop25.active())return;
 World.saveHere();s.saved=Date.now();
 if(putLocal(saveKey(slot),Hub20.pack(s))){badSave=false;putLocal(slotKey+'last',slot+'');slotData[slot]=s}
}
function loadSlot(i,data=slotData[i]){
 if(!data)return;
 slot=i;s=data;screen='game';menu='';keys={};stats();
 if(s.hp<=0){s.hp=st.hp;s.mp=st.mp}
 const w=World.init(s),rest=s.climb?.rest;if(rest){enter(rest[0],rest[1],0,rest[2]?'rest:'+rest[2]:rest[3])}else if(s.pos[1]===5){if(s.tower>=100)village(0);else tower()}else{enter(s.pos[0],s.pos[1],w.branch,s.fells?.last?'cliff':w.x);
  if(sc.room===2)clue(sc.zone);else if(!s.intros[sc.zone])intro(sc.zone,true)}save()
}
function begin(j){
 s={v:2,look,hard,alias:readAlias(),job:j,level:1,hp:9999,mp:9999,xp:0,gold:150,ore:4,pots:8,tier:0,soul:0,soulType:0,eyeUntil:0,clues:{},clear:0,pos:[0,4],side:Array(12).fill(0),chests:{},seen:{},kills:0,play:0,tower:0,lit:{},record:{},intros:{},deaths:0};
 clearInput();Gear.init(s);Arts.init(s);Looter20.init(s);Farm20.init(s);Realm20.init(s);Costume20.init(s);Mastery20.init(s);Dojo20.init(s);screen='game';menu='';stats();enter(0,4);intro(0)
}
function goTitle(){clicks=[];Online26.leave(false);save();s=null;p=null;sc=null;menu='';screen='title';notices=[];keys={};refresh()}
function back(){clicks=[];menu='';keys={};if(s){stats();save()}}
function openPanel(m){if(m==='scroll')Scroll18.current();clicks=[];if(m===menu){back();return}menu=m;keys={};if(s){Haul.flush(s);if(m==='bag')Satchel20.enter(s);if(m==='wardrobe')Wardrobe.reset();if(m==='climb')Climb.reset();if(m==='fells')Fells.reset();if(m==='haul')Haul.reset();stats();save();let z=Math.min(sc.zone,maxStage()>>2);if(m==='map')atlas=z;if(m==='journal'){journal=z;recall=-1}if(m==='book')bookPage=z;if(m==='patrol')patrolZ=z}}
function travel(id){id=clamp(id,0,maxStage());let z=Math.floor(id/4);enter(z,id%4);if(!s.intros[z])intro(z,true);else if(id%4===2)clue(z)}
function clue(z){s.clues??={};if(!s.clues[z]){s.clues[z]=1;say('夜行见闻　·　'+BOOK[z].maps[2],CLUES[z],'追查下去',back)}}
function village(z=Math.floor(maxStage()/4)){enter(z,4);s.hp=st.hp;s.mp=st.mp;save()}
function intro(z,inMap=false){
 s.intros[z]=1;save();
 say('第'+nums[z]+'章　'+BOOK[z].title,BOOK[z].intro,sc.room===4?'逛逛街市':'沿路寻灯',back,sc.room===4?'去东门':'');if(sc.room===4)dialog.altFn=()=>World.goto(z,0)
}
function say(title,lines,action,fn,alt=''){dialog={title,lines,action,fn,alt};if(menu!=='talk')openPanel('talk')}
function confirmAction(msg,fn){clicks=[];ask={msg,fn,prev:menu};menu='confirm';keys={}}
function awardExp(n){
 s.xp+=n;let gain=0;
 while(s.level<60&&s.xp>=expNeed(s.level)){s.xp-=expNeed(s.level);s.level++;gain++}
 if(s.level>=60)s.xp=0;
 if(gain){stats();s.hp=st.hp;s.mp=st.mp;burst(p.x,p.y-40,'#ffdd6c',24,210);sound('level');
 toast('升至 '+s.level+' 级  ·  '+({5:'已领悟 L 招式',10:'已领悟 I 招式',12:'按 C 接受一转考校',28:'按 C 查看二转'}[s.level]||'按 C 修习武学'),'#ffe186');save()}
}
function equipBest(){Haul.flush(s);const count=Gear.auto(s);stats();save();toast(count?'已换上 '+count+' 件装备':'已穿戴推荐装备')}
function pause(){if(screen==='game'&&!menu)openPanel('pause')}
function exportSave(){
 save();const u=URL.createObjectURL(new Blob([JSON.stringify({game:'桃灯夜行',edition:2,hero:s})],{type:'application/json'})),a=document.createElement('a');
 a.href=u;a.download='桃灯夜行2.7-'+jobs[s.job]+'-'+s.level+'级-'+Date.now()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),2000)
}
const file=document.querySelector('#restore');
file.onchange=async()=>{
 let f=file.files[0];if(!f)return;file.value='';
 try{
  if(f.size>33554432)throw 0;const raw=JSON.parse(await f.text()),d=raw.hero;
  if(d?.v===1)return toast('旧角色请在 1.8 中读取，2.x 使用独立存档。','#ffce8c');if(raw.edition!==2||raw.game!=='桃灯夜行'||!validHero(d))throw 0;
  confirmAction('将 '+d.level+' 级'+jobs[d.job]+'导入第 '+(slot+1)+' 栏并覆盖其进度？',()=>loadSlot(slot,d))
 }catch{toast('存档格式不符，请选择本游戏导出的 JSON 文件','#ffac8e')}
};
function pointer(e){
 const r=canvas.getBoundingClientRect();mouse.x=(e.clientX-r.left)*W/r.width;mouse.y=(e.clientY-r.top)*H/r.height
}
canvas.addEventListener('pointermove',pointer);
canvas.addEventListener('pointerdown',e=>{
 SFX.unlock();Wind.unlock();window.Score?.unlock();pointer(e);canvas.focus();if(e.button!==0)return;
 for(let i=clicks.length-1;i>=0;i--){let b=clicks[i];if(inside(b.x,b.y,b.w,b.h)){clicks=[];sound('click');b.fn();if(s&&!Coop25.active()){stats();save()}return}}
});
canvas.addEventListener('contextmenu',e=>e.preventDefault());
function closeMenu(){
 if(menu==='trade26')return Trade26.close();
 if(menu==='preview21')return Preview21.close();
 if(menu==='confirm'){menu=ask.prev;return}
 if(screen!=='game'){screen='title';menu='';return}
 if(menu==='dead'){village();return}
 if(menu==='talk'){if(dialog.alt&&sc&&!sc.done&&sc.room<5)back();else if(dialog.altFn)dialog.altFn();else if(dialog.alt)back();else dialog.fn();return}
 if(screen==='game'&&menu==='pairs'){menu='journal';recall=-1;clicks=[];save();return}
 if(screen==='game'&&(menu==='guide'||menu==='files'||menu==='display18')){openPanel('pause');return}
 back()
}
function primary(){
 if(menu==='talk'){dialog.fn();return}
 if(menu==='dead'){retry();return}
 if(menu==='confirm'){ask.fn();return}
 if(menu){closeMenu();return}
 if(screen==='title'){startDefault();return}
 if(screen==='job'){begin(job);return}
 if(screen==='slots'){chooseSlot(slot);return}
 if(screen==='game'){if(sc.result)Victory.show();else interact()}
}
const shortcut={Home:'wish18',Quote:'folio',Backslash:'armory',Semicolon:'fells',Minus:'regalia',Equal:'craft',BracketLeft:'temper',BracketRight:'hunt',Slash:'raid',Period:'climb',Comma:'haul',Digit6:'shop',Digit3:'market',Digit4:'feast',Digit5:'bamboo',Digit2:'seal',KeyB:'bag',KeyC:'arts',KeyV:'fox',KeyM:'map',KeyQ:'journal',KeyN:'book',KeyP:'pause',KeyG:'fish',KeyX:'honor',KeyY:'patrol',Tab:'spirit'};
const altShortcut={Digit6:'wardrobe',Digit7:'traces',Digit8:'guild',Digit9:'mine',Digit0:'score'};
const controlKeys=new Set(['ControlLeft','ControlRight']);
const playKeys=new Set([...Object.keys(shortcut),...Spell.codes,'KeyJ','KeyZ','Digit0','Backquote',
 'KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowLeft','ArrowDown','ArrowRight','Space','ShiftLeft','ShiftRight',
 'KeyH','Digit1','KeyF','KeyE','KeyT','KeyR','Enter','NumpadEnter','Escape']);
let autoSoul=getLocal(slotKey+'autoSoul')==='1';
function absorbing(){return autoSoul||!!(keys.KeyZ||keys.ControlLeft||keys.ControlRight)}
function toggleSoul(){
 autoSoul=!autoSoul;putLocal(slotKey+'autoSoul',autoSoul?'1':'0');
 toast(autoSoul?'已开启自动吸魂，再点魂条可关闭':'已切回手动吸魂，按住 Ctrl 或 Z');
}
// Handle shortcuts at capture time, including auto-repeat and keys held across a menu transition.
// Only gameplay keys are claimed, never text editing in the character name field.
window.addEventListener('keydown',e=>{
 if(Online26.key(e)||Coop25.key(e))return;
 if(screen==='title'&&slotData.length!==4)return;
 const k=e.code;
 if(e.isComposing&&screen!=='game')return;
 if(e.target===aliasBox&&screen==='job'){if(k==='Enter'||k==='Escape'){e.preventDefault();canvas.focus()}return}
 if(e.altKey&&!e.ctrlKey&&screen==='game'&&/^Digit[1-5]$/.test(k)&&!['talk','dead','confirm'].includes(menu)){e.preventDefault();if(!e.repeat)Scroll18.open(Scroll18.tabs[+k.slice(-1)-1]);return}
 if(e.altKey&&!e.ctrlKey&&screen==='game'&&altShortcut[k]&&!['talk','dead','confirm'].includes(menu)){e.preventDefault();if(!e.repeat)openPanel(altShortcut[k]);return}
 if(screen==='game'&&Hub20.keys[k]&&!e.altKey&&!e.metaKey&&!e.ctrlKey){
  e.preventDefault();if(!e.repeat&&!['talk','dead','confirm'].includes(menu))openPanel(Hub20.keys[k]);return
 }
 if(e.altKey||e.metaKey||/^F[0-9]/.test(k))return;
 if(e.ctrlKey||controlKeys.has(k)){
   if(screen!=='game'||(!controlKeys.has(k)&&!playKeys.has(k)))return;
   e.preventDefault();e.stopPropagation?.();
   if(menu&&k!=='Escape')return;
   // Never turn a held Ctrl into a command to leave the map, open a menu or confirm a dialog.
   if(shortcut[k]&&!Spell.codes.includes(k)||['KeyT','Enter','NumpadEnter'].includes(k))return;
 }
 if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Home','Tab'].includes(k))e.preventDefault();
 if(e.repeat)return;SFX.unlock();Wind.unlock();window.Score?.unlock();
 if(menu==='fish'&&(k==='KeyF'||k==='Space')){Fishing.key(k,s,ui,t);stats();save();return}
 if(k==='Escape'){clearInput();if(menu||screen!=='game')closeMenu();else pause();return}
 if(k==='KeyE'&&screen==='game'&&!menu){Spell.switchTo((Spell.page()+1)%3);return}
 if(menu==='talk'&&dialog?.result&&k==='KeyF'){back();return}
 if(k==='Enter'||k==='NumpadEnter'||k==='KeyF'||k==='KeyE'&&screen!=='game'){primary();return}
 if(screen!=='game'){
   if(!menu&&['ArrowRight','ArrowLeft','KeyA','KeyD'].includes(k)){
    let d=(k==='ArrowRight'||k==='KeyD')?1:-1;if(screen==='job')job=(job+d+4)%4;if(screen==='slots')slot=(slot+d+4)%4;
   }
   if(screen==='job'&&/^Digit[1-4]$/.test(k))job=+k.slice(-1)-1;
   return
 }
 if(shortcut[k]&&!Spell.codes.includes(k)&&(!menu||!['talk','dead','confirm'].includes(menu))){openPanel(shortcut[k]);return}
 if(menu)return;
 if(k==='KeyT'){village(0);return}
 if(k==='KeyR'){equipBest();return}
 if(k==='Digit0'||k==='Backquote'){Souls.cast(sc,p,s,st);stats();return}
 keys[k]=true;
 if(controlKeys.has(k)||k==='Space'||k==='ArrowUp'||k==='KeyW'){Jump23.press(k,e.ctrlKey);return}
 if(k==='ShiftLeft'||k==='ShiftRight')dash();
 if(['KeyA','KeyD','ArrowLeft','ArrowRight'].includes(k)){if(p.lastTap===k&&live-p.tapAt<.232){dash();p.lastTap=''}else{p.lastTap=k;p.tapAt=live}}
 if(k==='KeyH'||k==='Digit1')potion();
 Spell.key(k)
},{capture:true,passive:false});
window.addEventListener('keyup',e=>{keys[e.code]=false;Coop25.release(e.code)},{capture:true});
// Some browser shells reserve Ctrl+W before the page sees W. Ask only while Ctrl is held in combat.
window.addEventListener('beforeunload',e=>{
 if(screen!=='game'||menu||!(keys.ControlLeft||keys.ControlRight)||window.chrome?.webview)return;
 save();keys={};e.preventDefault();e.returnValue=true;
});
window.addEventListener('blur',()=>{Coop25.resetInput();keys={};Wind.update(0,4,false);pause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();save()}});
window.addEventListener('pagehide',()=>{save();Online26.leave(false);Coop25.dispose()});
setInterval(save,5000);


