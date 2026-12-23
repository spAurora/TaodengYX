/* 桃灯夜行 · 铸魂。每三阶为一炉，点亮的格子可逐格更换。 */
;(()=>{
 'use strict';
 const slots=['兵器','衣袍','轻靴','玉佩'],seal=['小灵葫','中玉瓶','大金壶'];
 const labels=['攻击','气血','防御','移速','暴击','吸血'];
 const names=['烬火','山岚','清泉'],color=['#ff9e74','#a6ea9f','#85dfff'];
 const focus=['攻击 +1','气血 +8','移速 +1'],triple=['暴击 +0.6%','防御 +1','吸血 +0.2%'];
 const base=['攻击 +1','气血 +9','移速 +1','暴击 +0.2%'];
 const levels=[1,4,8,15,25,36],prices=[50,100,180,260,420,680],stones=[1,2,3,4,5,7];
 const costs=[1,2,1,4,2,1],kinds=[-1,-1,12,-1,12,13],views=new WeakMap();
 const rows=d=>d.forge18||[[],[],[],[]];
 const lineColor='#55717b',tip='#afd1ca',rose='#ff9b90',ink='#0a202c';
 function valid(d){
   if(!d||typeof d!=='object')return false;
   const a=d.forge18;
   return a===undefined||Array.isArray(a)&&a.length===4&&Array.from(a).every(r=>
      Array.isArray(r)&&r.length<=6&&Array.from(r).every((b,j)=>
        Number.isInteger(b)&&b>=0&&b<3&&d.level>=levels[j]));
 }
 function pattern(r,j){
   if(r.length<j+3)return -1;
   const n=new Set(r.slice(j,j+3)).size;
   return n===1?r[j]:n===3?3:4
 }
 // 暴击、吸血在面板内以千分之一为单位。只在将加成交给战斗时转成比例。
 function tally(a){
   const v=[0,0,0,0,0,0];
   for(let i=0;i<4;i++){
     const r=a[i];
     v[[0,1,3,4][i]]+=r.length*[1,9,1,2][i];
     for(const b of r)v[[0,1,3][b]]+=[1,8,1][b];
     for(const j of [0,3]){
       const k=pattern(r,j);
       if(k===3){v[0]++;v[1]+=10}
       else if(k>=0&&k<3)v[[4,2,5][k]]+=[6,1,2][k]
     }
   }
   return v
 }
 function bonus(d){
   const [atk,hp,def,speed,crit,leech]=tally(rows(d));
   return {atk,hp,def,speed,crit:crit/1000,leech:leech/1000}
 }
 function select(d,v,i,j){
   const r=rows(d)[i];
   v.i=i;v.j=j??Math.min(r.length,5);v.b=r[v.j]??r[v.j-1]??[0,1,2,0][i];
   v.picker=false;v.confirm=false
 }
 function view(d){
   if(!views.has(d)){
     const v={zone:-1,vessel:0,flash:-9};
     select(d,v,0);views.set(d,v)
   }
   const v=views.get(d);
   if(v.zone!==d.pos[0]){
     v.zone=d.pos[0];v.mat=v.zone;v.picker=false;v.confirm=false;
     if(!Forage.amount(d,v.mat))for(let i=0;i<12;i++)
       if(Forage.amount(d,i)>Forage.amount(d,v.mat))v.mat=i
   }
   return v
 }
 function quote(d,v){
   const {i,j,b,vessel}=v,r=rows(d)[i],re=j<r.length;
   const z=re||kinds[j]===-1?v.mat:kinds[j],n=re?1:costs[j];
   const level=levels[j],pay=re?50+10*(j+1):prices[j],ore=re?0:stones[j],full=!re&&(j===2||j===5);
   const stock=Forage.amount(d,z),count=d.vessels?.full[vessel]??0;
   const why=r[j]===b?'请选择新方向':d.level<level?'需 '+level+' 级':stock<n?'缺'+Forage.name(z):
     full&&!count?'缺已满'+seal[vessel]:d.ore<ore?'锻石不足':d.gold<pay?'铜钱不足':'';
   return {i,j,b,z,n,level,pay,ore,full,vessel,stock,count,why,re,key:[i,j,b,z,vessel,r.join('')].join('/')}
 }
 function cast(d,v,expect){
   if(s!==d||menu!=='forge18'||v.picker||!valid(d))return;
   const q=quote(d,v);
   if(q.key!==expect||q.why)return;
   if(q.re&&(v.confirm!==expect||t>=v.until)){v.confirm=expect;v.until=t+6;return}
   const {i,j,b,z,n,pay,ore,vessel,full,re}=q;
   if(!Forage.spend(d,z,n)){toast('材料数量发生变化，请重试');v.confirm=false;return}
   d.gold-=pay;d.ore-=ore;
   if(full)d.vessels.full[vessel]--;
   const a=rows(d);a[i][j]=b;d.forge18=a;
   v.flash=t;select(d,v,i,re?j:undefined);
   if(enabled&&window.Chime18?.win)window.Chime18.win('forge');else sound('forge');
   toast(slots[i]+' · 第'+nums[j]+'阶'+(re?'重铸为':'铸入')+names[b],color[b])
 }

 function ring(x,y,r,fill,stroke,w=1){
   c.beginPath();c.arc(x,y,r,0,Math.PI*2);
   if(fill){c.fillStyle=fill;c.fill()}
   if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke()}
 }
 // 三种魂火的刻印各有轮廓，小图标也可凭形状辨认。
 const sigils=[
   ['M-12 5 Q-15 -1 -8 -10 Q-9 -3 -5 -2 Q2 -10 -2 -18 Q8 -12 8 -4 L12 -8 Q20 9 4 15 Q-8 17 -12 5Z','M-6 8 Q-6 3 1 -5 Q0 1 6 6 Q8 14 0 15 Q-5 14 -6 8'],
   ['M-18 11 L-10 -7 L-6 -2 L1 -17 L10 0 L14 -4 L19 11 L3 15Z','M-9 9 L1 -12 L8 3 L2 -2 L0 1 L-1 -2Z'],
   ['M0 -18 Q13 0 13 4 A13 12 0 0 1 -13 4 Q-13 -1 0 -18Z','M-9 5 Q0 9 8 1 Q4 10 -5 10 Q0 13 7 9 C0 18 -12 11 -9 5Z']
 ].map(a=>a.map(p=>new Path2D(p)));
 function glyph(x,y,b,k){
   c.save();c.translate(x,y);c.scale(k,k);
   c.lineJoin='round';c.fillStyle=color[b];c.strokeStyle='#091629';c.lineWidth=3;
   c.stroke(sigils[b][0]);c.fill(sigils[b][0]);c.fillStyle='#fff8d8';c.fill(sigils[b][1]);c.restore()
 }
 function furnace(d,v){
   const tint=color[v.b],x=593,y=234,fl=Math.max(0,1-(t-v.flash)*1.6);
   c.save();c.beginPath();c.roundRect(382,140,421,186,8);c.clip();
   panorama(v.zone,382,140,421,186,.52,true);
   rect(382,140,421,186,grad(0,140,326,'#091529b5','#091629f5'));
   const glow=c.createRadialGradient(x,y,0,x,y,148);
   glow.addColorStop(0,tint+'99');glow.addColorStop(.58,tint+'28');glow.addColorStop(1,tint+'00');
   rect(382,140,421,186,glow);
   for(let i=0;i<32;i++){
     const q=(i*.313+t*(.15+.02*(i%5)))%1;
     c.globalAlpha=Math.sin(q*Math.PI);
     jewel(392+(i*43%395)+Math.sin(q*5+i)*8,318-q*179,i%3+1,i%2?gold:tint)
   }
   c.globalAlpha=1;
   ring(x,y,81,'#08182f68',tint+'8f');ring(x,y,75,null,'#ffdb9788');
   ring(x,y,61,null,tint+'85');
   c.save();c.translate(x,y);c.rotate(t*.1);
   for(let j=0;j<36;j++){
     c.rotate(Math.PI/18);
     line(0,-75,0,j%3===0?-63:-70,tint+'9e',1.5);
     if(j%3===0)jewel(0,-81,3.5,gold)
   }
   c.restore();
   if(fl>0)ring(x,y,56+(1-fl)*54,null,tint,3*fl);
   const item=d.gear.slots[v.i];
   c.shadowBlur=12+fl*16;c.shadowColor=tint;
   Gear.icon(c,x,y+2.5*Math.sin(t*2),119,Gear.art(d,item),item.q);c.shadowBlur=0;
   brush(slots[v.i],446,213,28,gold,'center',4);
   center('每阶 '+base[v.i],446,246,15,cream,true,3);
   brush(names[v.b],739,213,28,tint,'center',4);
   center(focus[v.b],739,246,16,cream,true,3);
   c.restore()
 }
 function path(d,v,q){
   const r=rows(d)[v.i],after=r.slice();after[q.j]=q.b;
   box(381,139,423,297,ink,lineColor,9);furnace(d,v);
   for(let j=0;j<6;j++){
     const x=424+j*60+(j>2?38:0),y=359,chosen=v.j===j,open=j<=r.length;
     const hover=open&&hot(x-28,y-28,56,65,()=>select(d,v,v.i,j));
     if(j%3!==2)line(x,y,x+60,y,'#927e57',3);
     const h=chosen?gold:hover?cream:'#617483',b=chosen?v.b:r[j];
     ring(x,y,24,chosen?'#643d2b':'#102b39',h,chosen?2:1);
     if(b!==undefined){
       ring(x,y,20,color[b]+'1e',color[b]+'7a');glyph(x,y,b,.91)
     }else center(j+1,x,y,17,open?gold:muted,true);
     if(chosen)jewel(x,y-28,5.8,gold)
   }
   for(const j of [0,3]){
     const k=pattern(after,j),x=j?701:484;
     const text=k<0?(j?'后炉':'前炉')+' · 尚缺 '+Math.min(3,j+3-after.length)+' 阶':
       k===4?'双色 · 无额外加成':k===3?'三色 · 攻 +1 血 +10':names[k]+' · '+triple[k];
     box(x-96,393,192,33,k<0?'#122b38':'#193849',null,6);
     center(text,x,410,15,k>=0&&k<3?color[k]:k===3?gold:tip,true)
   }
   for(let b=0;b<3;b++){
     const x=381+144*b,active=b===v.b,col=color[b];
     const hover=hot(x,446,135,103,()=>{v.b=b;v.confirm=false;v.picker=false});
     box(x,446,135,103,grad(x,446,548,active?col+'5a':'#1a3846',ink),active?gold:hover?cream:lineColor,9);
     if(active){box(x+3,449,129,97,null,col+'a2',6);jewel(x+119,461,5,gold)}
     glyph(x+31,474,b,.94);txt(names[b],x+55,475,20,col,'left',true);
     center(focus[b],x+68,506,16,cream,true);center('三同 '+triple[b],x+68,530,14,col)
   }
   center('每三阶结一炉 · 三同得专长，三色加攻击和气血',593,576,16,cream);
   center('点已铸的格子可改色，仅替换该格，后续阶数保留',593,606,15,tip)
 }
 function compact(n){return n>=100000000?Math.floor(n/100000000)+'亿':n>=100000?Math.floor(n/10000)+'万':String(n)}
 function showSlots(d,v,q){
   if(v.picker){
     box(162,139,209,486,ink,lineColor,8);
     txt('自选地方材料',176,162,18,gold,'left',true);
     btn(323,147,38,31,'×',()=>v.picker=false,'normal',17);
     for(let z=0;z<12;z++){
       const y=187+36*z,n=Forage.amount(d,z);
       const hover=hot(170,y,193,33,()=>{v.mat=z;v.picker=false;v.confirm=false});
       box(170,y,193,33,v.mat===z?'#574331':hover?'#254b50':'#183741',v.mat===z?gold:null,4);
       txt(BOOK[z].name,176,y+17,13,muted,'left',false,sans,0,65);
       center(Forage.name(z),276,y+17,15,cream);
       txt(compact(n),355,y+17,14,n>=q.n?mint:rose,'right',true)
     }
     return
   }
   for(let i=0;i<4;i++){
     const y=139+102*i,item=d.gear.slots[i],r=rows(d)[i],active=v.i===i;
     const hover=hot(162,y,209,94,()=>select(d,v,i));
     box(162,y,209,94,grad(162,y,y+92,active?'#655137':'#1d404b',active?'#302a2a':ink),active?gold:hover?cream:lineColor,8);
     box(173,y+11,49,49,'#0a1c2d',Gear.quality[item.q],8);
     Gear.icon(c,197,y+36,45,Gear.art(d,item),item.q);
     txt(slots[i],233,y+21,18,active?gold:cream,'left',true);
     txt(r.length+' / 6',356,y+21,15,active?gold:tip,'right',true);
     txt(Gear.name(d,item),233,y+48,15,Gear.quality[item.q],'left',false,sans,0,126);
     for(let j=0;j<6;j++)box(176+j*31,y+72,25,8,color[r[j]]||'#38515e',null,4)
   }
   box(162,548,209,77,ink,lineColor,8);
   center('四位共 '+rows(d).flat().length+' / 24 阶',267,571,17,gold,true);
   center('换装备 · 铸魂自动继承',267,601,15,tip)
 }
 const stat=(j,n)=>'+'+(j<4?n:(n/10)+'%');
 function costLine(y,label,n,cost,fn){
   if(fn){
     const hover=hot(825,y-17,281,34,fn);
     box(825,y-17,281,34,hover?'#245558':'#183e48',hover?gold:'#42606b',5)
   }
   txt(label+(fn?' ▾':''),864,y,16,fn?gold:cream);
   txt(compact(n)+' / '+cost,1097,y,16,n<cost?rose:mint,'right',true)
 }
 function forecast(d,v,q){
   const a=rows(d),future=a.map(r=>r.slice());
   future[q.i][q.j]=q.b;
   const old=tally(a),next=tally(future);
   box(814,139,300,486,ink,lineColor,8);
   txt('铸魂总计',833,166,18,gold,'left',true);
   center('当前',965,166,16,tip);center('预览',1060,166,16,gold);
   rule(833,186,262,'#6b644c');
   for(let j=0;j<6;j++){
     const y=206+j*27,diff=next[j]-old[j],col=diff>0?mint:diff<0?rose:tip;
     if(diff)box(826,y-12,277,25,diff>0?'#183e3a':'#452735',null,4);
     txt(labels[j],837,y,16,cream);center(stat(j,old[j]),965,y,16,cream);
     center('→',1012,y,16,col);center(stat(j,next[j]),1060,y,16,col,!!diff)
   }
   rule(833,363,262,'#6b644c');
   txt(q.re?'单格重铸':'第'+nums[q.j]+'阶 · '+q.level+'级',833,386,17,gold,'left',true);
   txt('持有 / 消耗',1097,386,15,tip,'right');
   costLine(422,Forage.name(q.z),q.stock,q.n,q.z<12?()=>{v.picker=!v.picker;v.confirm=false}:null);
   if(Forage.icon)Forage.icon(c,845,422,26,q.z);else jewel(845,422,8,color[v.b]);
   costLine(459,'铜钱',d.gold,q.pay);Gear.icon(c,845,459,26,'gold');
   if(q.ore){costLine(494,'锻石',d.ore,q.ore);Gear.icon(c,845,494,26,'ore')}
   else center('仅更换当前格，不消耗锻石',964,493,15,tip);
   if(q.full){
     costLine(531,'满'+seal[v.vessel],q.count,1,()=>{v.vessel=(v.vessel+1)%3;v.confirm=false;v.picker=false});
     Gear.icon(c,845,531,24,'pot')
   }else center(q.z<12?'点材料名可换用其他地区的材料':'击败各地精英可得魁牙',964,531,15,tip);
   if(!v.picker&&q.stock<q.n&&q.why==='缺'+Forage.name(q.z)&&Forage.track){
     btn(828,564,272,48,'缺'+Forage.name(q.z)+' · 追踪材料',()=>{
       if(s!==d||menu!=='forge18'||quote(d,v).key!==q.key)return;
       Forage.track(d,q.z,q.n);openPanel('forage')
     },'jade',18);
     return
   }
   const confirm=v.confirm===q.key&&t<v.until;
   const label=q.re?(confirm?'确认重铸':'重铸第'+nums[q.j]+'阶'):'铸入第'+nums[q.j]+'阶';
   btn(828,564,272,48,q.why||label+' · '+names[q.b],()=>cast(d,v,q.key),
       q.why||v.picker?'off':confirm?'red':'gold',19)
 }
 function panel(){
   const d=s,v=view(d),q=quote(d,v);
   frame('铸魂炉','铸魂必成　·　选择部位与魂火，核对右侧预览后落锤');
   showSlots(d,v,q);path(d,v,q);forecast(d,v,q)
 }
 window.Forge18={panel,bonus,valid}
})();
