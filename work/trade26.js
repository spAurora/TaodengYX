/* 桃灯夜行 · 两人交易。发起方负责决定，受邀方先托管。每次只提交一个角色存档键。 */
;(()=>{
 'use strict';
 let net=null,owner=null,view=null,due=0;
 const id=x=>typeof x==='string'&&/^[a-f0-9]{24}$/.test(x);
 const int=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max;
 const nonce=()=>Array.from(crypto.getRandomValues(new Uint8Array(12)),b=>b.toString(16).padStart(2,'0')).join('');
 const obj=a=>a!==null&&typeof a==='object'&&Object.getPrototypeOf(a)===Object.prototype;
 const exact=(a,fields)=>obj(a)&&Object.keys(a).length===fields.length&&fields.every(k=>Object.hasOwn(a,k));
 const token=['peer','tx','tag'];
 const same=(a,b)=>!!a&&a.peer===b.peer&&a.tx===b.tx&&a.tag===b.tag;
 const ref=a=>({peer:a.peer,tx:a.tx,tag:a.tag});
 const copy=i=>i===null?null:JSON.parse(JSON.stringify(i));
 const base=['slot','level','q','bonus','rank','make','mods'];
 const seal=['k','r','level','q','from','src'];
 // Never accept caller-computed stats, references into another inventory, bound prizes or worn items.
 function item(i){
   if(!obj(i)||i.rank!==0||!int(i.make,2)||!Array.isArray(i.mods)||i.mods.length>3)return false;
   const fields=base.slice();
   if(Object.hasOwn(i,'lock')){if(i.lock!==false)return false;fields.push('lock')}
   if(Object.hasOwn(i,'sigil20')){
     if(!exact(i.sigil20,seal)||!seal.every(k=>Number.isInteger(i.sigil20[k])))return false;
     fields.push('sigil20')
   }
   return exact(i,fields)&&Armory.good(i)&&Sigil20.good(i)
 }
 const optional=i=>i===null||item(i);
 const ticket=a=>obj(a)&&token.every(k=>id(a[k]));
 function valid(d){
   const z=d.trade26;if(z===undefined)return true;
   if(!id(d.uid26)||!exact(z,['wait','pending','mail','log'])||!optional(z.mail))return false;
   const w=z.wait;
   if(w!==null&&(!ticket(w)||w.peer===d.uid26||!exact(w,[...token,'give','take'])||
      !optional(w.give)||!optional(w.take)||(!w.give&&!w.take)||z.mail))return false;
   if(!Array.isArray(z.pending)||z.pending.length>64||!z.pending.every(r=>exact(r,token)&&ticket(r)&&r.peer!==d.uid26))return false;
   if(new Set(z.pending.map(a=>a.peer)).size!==z.pending.length||w&&z.pending.some(a=>a.peer===w.peer))return false;
   return Array.isArray(z.log)&&z.log.length<=32&&z.log.every(r=>ticket(r)&&r.peer!==d.uid26&&
     exact(r,[...token,'result','time','give','take'])&&['sent','received','returned'].includes(r.result)&&
     Number.isSafeInteger(r.time)&&r.time>=0&&optional(r.give)&&optional(r.take))
 }
 const here=()=>net&&screen==='game'&&owner===s&&s.uid26===net.me;
 const live=peer=>here()&&id(peer)&&peer!==net.me&&net.online(peer);
 const near=peer=>live(peer)&&(!net.near||net.near(peer));
 const journal=()=>s.trade26||{pending:[],wait:null,mail:null,log:[]};
 const available=()=>!menu||menu==='crew26';
 const now=()=>Date.now();
 function tell(text,bad=false){toast(text,bad?'#ffb397':mint)}
 function send(a,op,extra={}){
   if(!live(a.peer))return;
   const packet={op,tx:a.tx,...extra};
   if(a.tag)packet.tag=a.tag;
   try{net.send(a.peer,packet)}catch{ /* durable messages are retried by tick */ }
 }
 // Keep the old in-memory state unless the exact new bag AND journal have reached storage.
 function persist(z,bag=s.gear.bag){
   try{
     if(screen!=='game'||!id(s.uid26)||!valid({...s,trade26:z}))return false;
     const key=saveKey(slot),stored=getLocal(key);
     if(stored&&Hub20.read(stored)?.uid26!==s.uid26)return false;
     World.saveHere();
     const next={...s,gear:{...s.gear,bag},trade26:z,saved:now()};
     if(!validHero(next)||!putLocal(key,Hub20.pack(next)))return false;
     s.gear.bag=bag;s.trade26=z;s.saved=next.saved;slotData[slot]=s;
     return true
   }catch{return false}
 }
 function log(z,a,result){
   return [{...ref(a),result,time:now(),give:copy(a.give),take:copy(a.take)},...z.log].slice(0,32)
 }
 function put(bag,i,z){
   if(!i)return;
   if(bag.length===80)z.mail=copy(i);else bag.unshift(copy(i))
 }
 function mail(){
   const z=s?.trade26;
   if(!z?.mail||s.gear.bag.length>=80)return;
   if(persist({...z,mail:null},[z.mail,...s.gear.bag]))tell('交易暂存装备已放入行囊')
 }
 function leave(){
   view=null;
   if(menu==='trade26'){menu='';keys={};clicks=[]}
 }
 function cancel(msg){
   const a=view;if(!a)return;
   leave();
   if(!a.waiting)send(a,a.tag?'cancel':'no');
   if(msg)tell(msg,true)
 }
 function close(){cancel(view?.waiting?'装备已托管，联网后自动结算':'交易已取消')}
 function stop(){cancel();owner=net=null}
 function offline(peer){
   if(view?.peer===peer)cancel(view.waiting?'重连后将核对交易结果':'队友离线，交易已取消')
 }
 function receipt(a){
   const z=journal();
   return z.pending.some(e=>same(e,a))||z.log.some(e=>same(e,a)&&e.result==='sent')
 }
 function vote(w){
   send(w,'vote',{terms:JSON.stringify([w.take,w.give])})
 }
 function resume(peer){
   if(!live(peer))return;
   const z=journal();
   if(z.wait?.peer===peer)vote(z.wait);
   for(const r of z.pending)if(r.peer===peer)send(r,'done')
 }
 function retry(){
   const z=journal();
   if(z.wait)vote(z.wait);
   for(const r of z.pending)send(r,'done')
 }
 function tick(){
   if(screen!=='game'||!s)return;
   if(view&&(!here()||menu!=='trade26'||!near(view.peer)))offline(view.peer);
   if(now()<due)return;
   due=now()+2500;
   if(s.trade26?.mail)mail();
   if(!here())return;
   if(view&&!view.waiting&&now()>view.deadline)cancel('交易超时，未交换装备');
   if(s.trade26)retry()
 }
 function init(options){
   stop();
   if(!id(options?.me)||!s||s.uid26!==options.me||!valid(s))return false;
   owner=s;net=options;due=0;tick();return true
 }
 function blocked(peer){
   const z=journal();
   if(z.mail)return '请先腾出一格行囊领取暂存装备';
   if(z.wait)return '有已托管的交易，请先与原队友重连结算';
   if(z.pending.length>=64||z.pending.some(r=>r.peer===peer))return '上笔交易正在等队友回执';
   return ''
 }
 function show(peer,tx,phase,other){
   if(menu==='crew26'&&typeof Crew26!=='undefined')Crew26.hide();
   clicks=[];keys={};menu='trade26';
   return view={peer,tx,phase,host:phase==='ask',tag:null,n:s.gear.bag.length,other,
     pick:null,give:null,take:null,r:0,q:0,locked:false,partner:false,confirmed:false,voted:false,
     page:0,deadline:now()+120000}
 }
 function open(peer){
   if(!near(peer)||s.hp<=0)return tell('请与同一地图的在线队友交易',true);
   if(view||!available())return;
   const reason=blocked(peer);
   if(reason){resume(peer);return tell(reason,true)}
   const a=show(peer,nonce(),'ask',null);
   send(a,'ask',{n:a.n,job:s.job})
 }
 function accept(a){
   if(view!==a||a.phase!=='invite'||!near(a.peer)||menu!=='trade26')return;
   a.tag=nonce();a.phase='offer';a.n=s.gear.bag.length;a.deadline=now()+120000;
   send(a,'accept',{n:a.n,job:s.job})
 }
 const terms=a=>JSON.stringify(a.host?[a.give,a.take]:[a.take,a.give]);
 const safe=i=>!i||!s.gear.slots.includes(i)&&s.gear.bag.includes(i)&&item(i);
 const changed=a=>!safe(a.pick)||JSON.stringify(a.pick)!==JSON.stringify(a.give)||a.n!==s.gear.bag.length;
 function problem(a){
   if(!near(a.peer)||s.hp<=0)return '请与队友留在同一地图';
   if(changed(a))return '行囊已变化，请取消后重新发起';
   if(!a.give&&!a.take)return '请至少放入一件装备，也可以单方赠送';
   if(a.n+(a.take?1:0)-(a.give?1:0)>80)return '我的行囊已满，请先腾出一格';
   if(a.other.n+(a.give?1:0)-(a.take?1:0)>80)return '对方行囊已满，无法收下赠品';
   return ''
 }
 function offer(a,i){
   if(view!==a||a.phase!=='offer'||a.confirmed||a.locked||a.voted||!safe(i))return;
   a.pick=i===a.pick?null:i;a.give=copy(a.pick);a.n=s.gear.bag.length;
   a.partner=false;a.deadline=now()+120000;
   send(a,'offer',{r:++a.r,n:a.n,item:a.give})
 }
 function lock(a){
   if(view!==a||a.locked||a.confirmed||a.phase!=='offer'||problem(a))return;
   a.locked=true;a.deadline=now()+120000;
   send(a,'lock',{r:a.r,q:a.q,terms:terms(a)})
 }
 function extracted(a){
   const bag=s.gear.bag.slice();
   if(a.pick)bag.splice(bag.indexOf(a.pick),1);
   return bag
 }
 // Only the initiator can choose commit. A committed transaction remains answerable until ACK.
 function commit(a){
   if(!a.host||!a.voted||!a.confirmed||view!==a)return;
   if(problem(a)||menu!=='trade26')return cancel('交易条件有变，未成交');
   const z=journal(),next={...z,pending:[...z.pending,ref(a)],log:log(z,a,'sent')},bag=extracted(a);
   put(bag,a.take,next);
   if(!persist(next,bag))return cancel('存档失败，已取消交易');
   leave();tell('交易完成，已写入角色存档');send(a,'done')
 }
 function confirm(a){
   if(view!==a||!a.locked||!a.partner||a.confirmed||menu!=='trade26')return;
   if(problem(a))return cancel('交易条件已变化，请重新发起');
   if(a.host){a.confirmed=true;commit(a);return}
   const wait={...ref(a),give:copy(a.give),take:copy(a.take)};
   if(!persist({...journal(),wait},extracted(a)))return cancel('无法保存托管记录，交易已取消');
   a.waiting=a.confirmed=true;vote(wait)
 }
 function settle(a,done){
   const z=journal(),w=z.wait;
   if(!same(w,a)){
     // A lost ACK may arrive long after the 32-entry display log rotated. A valid
     // commit always follows a durable wait, so no matching wait means no new grant.
     if(done&&!same(view,a))send(a,'ack');
     return
   }
   const bag=s.gear.bag.slice(),next={...z,wait:null,log:log(z,w,done?'received':'returned')};
   put(bag,done?w.take:w.give,next);
   if(!persist(next,bag))return tell('结算未写入，托管保留，稍后自动重试',true);
   if(same(view,a))leave();
   tell(next.mail?'装备已暂存，腾出一格后自动入包':done?'交易完成，已写入角色存档':'交易取消，托管已解除',!done);
   if(done)send(a,'ack')
 }

 function receive(peer,msg){
   if(!live(peer)||!obj(msg)||!id(msg.tx)||typeof msg.op!=='string')return;
   const op=msg.op,tx=msg.tx,a=view,trial=['op','tx'],basic=[...trial,'tag'];
   const meta=()=>int(msg.n,80)&&int(msg.job,3);
   const current=a&&a.peer===peer&&a.tx===tx;
   if(op==='ask'){
     if(!exact(msg,[...trial,'n','job'])||!meta())return;
     if(current)return;
     if(a||!available()||!near(peer)||s.hp<=0||blocked(peer)||journal().log.some(r=>r.peer===peer&&r.tx===tx))
       return send({peer,tx},'no');
     show(peer,tx,'invite',{n:msg.n,job:msg.job});return
   }
   if(op==='no'&&exact(msg,trial)){
     if(current&&(!a.tag||!a.host&&!a.waiting)){leave();tell('交易已取消或队友正忙',true)}
     return
   }
   if(!id(msg.tag))return;
   const key={peer,tx,tag:msg.tag};
   if(op==='accept'){
     if(current&&a.phase==='ask'&&near(peer)&&exact(msg,[...basic,'n','job'])&&meta()){
       a.other={n:msg.n,job:msg.job};a.tag=msg.tag;a.phase='offer';clicks=[]
     }
     return
   }
   if(op==='done'||op==='abort'||op==='ack'){
     if(!exact(msg,basic))return;
     if(op!=='ack')return settle(key,op==='done');
     const z=journal();
     if(z.pending.some(r=>same(r,key)))persist({...z,pending:z.pending.filter(r=>!same(r,key))});
     return
   }
   if(op==='vote'){
     if(!exact(msg,[...basic,'terms'])||typeof msg.terms!=='string'||msg.terms.length>1200)return;
     if(receipt(key))return send(key,'done');
     // Missing live initiator + no durable commit means a definite abort, even after restart.
     if(!same(a,key)||!a.host)return send(key,'abort');
     if(!a.locked||!a.partner||msg.terms!==terms(a)||!near(peer))return cancel('交易清单已变化，交易取消');
     a.voted=true;commit(a);return
   }
   if(!same(a,key)||a.phase!=='offer'||a.waiting)return;
   if(op==='cancel'&&exact(msg,basic)){leave();tell('队友取消了交易',true);return}
   if(!near(peer)||menu!=='trade26')return cancel('交易中断');
   if(op==='offer'){
     if(!exact(msg,[...basic,'r','n','item'])||!int(msg.n,80)||!int(msg.r,1e7)||
       !optional(msg.item)||msg.item&&msg.n===0)return cancel('装备数据异常，已取消交易');
     if(msg.r<=a.q)return;
     if(a.confirmed||a.voted)return cancel('对方修改了已确认清单，交易作废');
     a.q=msg.r;a.other.n=msg.n;a.take=copy(msg.item);
     a.locked=a.partner=false;a.deadline=now()+120000;clicks=[];return
   }
   if(op==='lock'){
     if(!exact(msg,[...basic,'r','q','terms'])||!int(msg.r,1e7)||!int(msg.q,1e7))return;
     if(msg.r!==a.q||msg.q!==a.r)return;
     if(msg.terms!==terms(a)||problem(a))return cancel('双方清单不一致，交易作废');
     a.partner=true;a.deadline=now()+120000
   }
 }
 const paper='#fff0ce',warm='#ffcc8f',quiet='#a9bfd1',bad='#ffad96';
 const parts=['兵器','衣袍','轻靴','玉佩'];
 const text=(str,x,y,w,size,col=paper,bold=false,align='left')=>txt(str,x,y,size,col,align,bold,sans,0,w);
 const name=peer=>String(net.name(peer)||'队友').replace(/[\u0000-\u001f<>\u202a-\u202e]/g,'').slice(0,12);
 function invitation(a){
   const invite=a.phase==='invite';
   plate(315,165,650,383);
   brush('行囊交易',640,217,35,gold);
   rule(360,253,560);
   text(invite?name(a.peer)+' 邀你交易':'等待 '+name(a.peer)+' 接受邀请',640,302,530,24,mint,true,'center');
   center('双方各放一件，或一方留空作为赠送。',640,350,18,cream);
   center('先锁定清单，再逐人确认。接受邀请不会交出装备。',640,387,16,quiet);
   btn(invite?384:514,449,250,48,invite?'谢绝':'取消邀请',close,'normal',18);
   if(invite)btn(649,449,247,48,'接受邀请',()=>accept(a),'gold',18)
 }
 function inventory(a){
   const bag=s.gear.bag,n=Math.max(1,Math.ceil(bag.length/6)),x=47;
   a.page=Math.min(n-1,a.page);
   box(x,106,354,520,'#0a2133','#617789',9);
   txt('我的行囊',x+18,135,20,gold,'left',true);
   txt(bag.length+' / 80',x+334,135,16,cream,'right',true);
   if(!bag.length)center('行囊为空，可以接受赠送',x+177,347,17,quiet);
   for(let j=0;j<6;j++){
     const i=bag[a.page*6+j];if(!i)break;
     const y=161+67*j,on=a.pick===i;
     const why=i.outfit20?'配装保护':i.lock?'已锁定':i.rank||s.gear.slots.includes(i)?'已穿戴':
       i.make===3?'任务绑定':!item(i)?'不可交易':on?'已放入':'';
     const active=!a.locked&&!a.confirmed&&safe(i),hover=active&&hot(x+11,y,332,61,()=>offer(a,i));
     box(x+11,y,332,61,on?'#533727':hover?'#204459':'#142c40',on?gold:hover?mint:'#3e566c',6);
     Gear.icon(c,x+43,y+30,48,Gear.art(s,i),i.q);
     text(Gear.name(s,i),x+76,y+18,168,17,Gear.quality[i.q],true);
     text(parts[i.slot]+' · '+i.level+' 级　'+(i.sigil20?'含器魂印':'无印记'),x+76,y+42,171,14,quiet);
     text(why||(!a.locked?'放入':''),x+330,y+30,75,15,on?gold:why?quiet:mint,true,'right')
   }
   btn(x+12,576,92,36,'上页',()=>a.page--,a.page?'normal':'off',15);
   center((a.page+1)+' / '+n,x+177,594,16,paper,true);
   btn(x+250,576,92,36,'下页',()=>a.page++,a.page+1<n?'normal':'off',15)
 }
 function detail(a,own,x){
   const i=own?a.give:a.take,tone=own?warm:mint,locked=own?a.locked:a.partner,confirmed=own?a.confirmed:a.voted;
   const receiver=own?{job:a.other.job}:s;
   box(x,106,395,449,grad(x,106,555,own?'#3c3135':'#163e43','#0a1e30'),own?'#a68161':'#548d88',9);
   text(own?'我交出':'我收到',x+19,135,173,21,tone,true);
   text(confirmed?'已确认':locked?'已锁定':'选取中',x+377,135,115,16,locked?mint:quiet,true,'right');
   rule(x+19,162,357,own?'#916644':'#478781');
   if(!i){
     jewel(x+197,280,23,own?'#805441':'#1c6862');
     jewel(x+197,280,14,'#102636');
     center(own?'我不交出装备':'对方未放入装备',x+197,351,21,cream,true);
     center(own?'从左侧选一件，或留空接受赠送':'若此栏留空，确认后将无偿送出',x+197,393,16,quiet);
     return
   }
   box(x+17,179,79,79,'#081524',Gear.quality[i.q],7);
   Gear.icon(c,x+57,218,76,Gear.art(receiver,i),i.q);
   text(Gear.label(receiver,i),x+111,194,266,20,Gear.quality[i.q],true);
   text(parts[i.slot]+'　'+i.level+' 级　'+(i.slot===0?'按收件人职业显示':'强化随原部位保留'),x+111,223,267,15,quiet);
   text('未计部位强化与套装加成',x+111,247,267,14,quiet);
   const p=Gear.attributes(i,0);
   box(x+17,269,361,39,'#0a1728','#4a5f6c',5);
   text('攻 '+p.atk+'　血 '+p.hp+'　防 '+p.def+'　暴击 '+p.crit+'%',x+197,288,345,16,cream,true,'center');
   const rows=Armory.details(i,0);
   rows.forEach(([label,value],j)=>{
     text(label,x+18,330+24*j,138,16,quiet);
     text(value,x+376,330+24*j,209,16,paper,true,'right')
   });
   rule(x+19,456,357,'#405c72');
   text(Sigil20.describe(s,i)||'无器魂印',x+18,483,353,16,i.sigil20?mint:quiet,true);
   if(i.sigil20)text(Sigil20.explain(i),x+18,517,355,15,paper)
 }
 function draw(){
   const a=view;
   if(!a||!here()){leave();return}
   if(a.phase!=='offer')return invitation(a);
   plate(24,15,1232,687);
   brush('行囊交易',52,58,33,gold,'left');
   text('与 '+name(a.peer)+' 交易',246,58,310,19,cream,true);
   txt('① 选装备　　 ② 双方锁定　　 ③ 分别确认',1209,58,17,quiet,'right');
   rule(53,89,1172);
   inventory(a);detail(a,true,417);detail(a,false,829);
   const ready=a.locked&&a.partner,err=a.confirmed?'':problem(a);
   const warning=a.waiting?'装备已托管，等待对方结算。退出界面不会取消托管。':
     a.confirmed?'我已确认，等待对方确认':err||(
     ready?(a.give&&!a.take?'这是无偿赠送。确认后无法撤回。':'核对双方物品后确认。确认后无法撤回。'):
     a.locked?'已锁定，等待对方锁定。更改物品会解除双方锁定。':
     '再次点选可撤下。锁定、已穿戴和任务装备不能交易。');
   text(warning,420,582,786,17,err||ready&&a.give&&!a.take?warm:cream,true);
   text('断线后请用原角色重新组队核对。满包可一换一。',420,612,780,15,quiet);
   btn(48,641,169,40,a.waiting?'收起':'取消交易',close,'normal',16);
   text('交易单　'+a.tx.slice(-8).toUpperCase(),244,662,250,14,quiet);
   btn(654,638,258,43,a.locked?'我已锁定':'锁定双方清单',()=>lock(a),!err&&!a.locked?'jade':'off',17);
   btn(930,638,294,43,a.confirmed?'已确认':!a.take&&a.give?'确认无偿赠送':a.give?'确认交换':'确认接收',()=>confirm(a),ready&&!err&&!a.confirmed?(a.give&&!a.take?'red':'gold'):'off',17)
 }
 window.Trade26={init,receive,offline,resume,open,draw,close,stop,tick,valid}
})();
