;(() => {
  'use strict';
  const names=['小灵葫','中玉瓶','大金壶'];
  const capacity=[2,4,6], price=[18,36,54], extra=[0,15,30];
  const goldCost=[35,70,110,160,230,320,440,600,800,1050];
  const oreCost=[1,1,2,2,3,4,5,6,8,10];
  const rate=[100,100,100,90,85,75,65,55,45,35];
  const wardPrice=140,limit=10;
  const sum=a=>a.reduce((x,y)=>x+y,0),count=x=>Number.isSafeInteger(x)&&x>=0;
  const size=i=>Number.isInteger(i)&&i>=0&&i<3;
  const rows=(a,n,fn)=>Array.isArray(a)&&a.length===n&&a.every(fn);
  // 每一阶独立记录投入的封印物，归属装备部位。2.0/2.1 未记录用料，默认为小灵葫。
  const steps=[75,80,85,90,100,110,120,140,170,210], flats=[1,1,1,2,2,2,3,4,5,7];
  const strength=[100,125,150];
  function track(s,slot){
    const rank=s.gear.slots[slot].rank;
    return s.vessels?.steps22?.[slot]??Array(rank).fill(0)
  }
  // inc 按十万分之一计。主词条取部位阶数，基础属性还会吃到材料品质。
  function power(rank,history){
    let inc=0,flat=0;
    for(let j=0;j<rank;j++){
      const i=history?.[j]??0;
      inc+=steps[j]*strength[i];flat+=flats[j]+i
    }
    return {factor:1+inc/100000,flat,percent:inc/1000}
  }
  function valid(s){
    if(!s)return false;
    const v=s.vessels;
    if(v===undefined)return true;
    return !!v&&typeof v==='object'&&!Array.isArray(v)&&
      (v.active===-1||size(v.active))&&typeof v.paused==='boolean'&&(!v.paused||v.active===-1)&&
      rows(v.empty,3,count)&&rows(v.full,3,count)&&rows(v.charge,3,(n,i)=>count(n)&&n<capacity[i])&&
      (v.steps22===undefined||rows(v.steps22,4,(a,j)=>rows(a,s.gear.slots[j].rank,size)))&&
      rows(v.misses,4,n=>count(n)&&n<=2)&&count(v.wards)&&typeof v.protect==='boolean'&&
      (v.active>=0||v.paused||sum(v.empty)+sum(v.charge)===0);
  }
  function init(s){
    // active 所指的那件不计入备用空器。每种规格可暂停一件未满的封印物。
    if(s.vessels===undefined)s.vessels={
      active:0,paused:false,charge:[0,0,0],empty:[3,0,0],full:[0,0,0],
      misses:[0,0,0,0],wards:1,protect:true
    };
    return s.vessels;
  }
  function hud(s){
    const v=init(s),i=v.active;
    return {label:i<0?'未佩戴':names[i],pct:i<0?0:Math.floor(100*v.charge[i]/capacity[i]),
      full:sum(v.full),empty:sum(v.empty)};
  }
  function available(v,i){
    return size(i)&&(v.charge[i]>0||v.empty[i]>0);
  }
  function equip(s,i){
    const v=init(s),old=v.active;
    if(i===old||i!==-1&&!available(v,i))return false;
    if(old>=0&&v.charge[old]===0)v.empty[old]++;
    v.active=i;v.paused=i===-1;
    if(i!==-1&&!v.charge[i])v.empty[i]--;
    return true;
  }
  function refill(v,prefer=-1){
    if(v.paused||v.active>=0)return;
    let i=available(v,prefer)?prefer:v.charge.findIndex(n=>n>0);
    if(i<0)i=v.empty.findIndex(n=>n>0);
    if(i>=0){
      v.active=i;
      if(!v.charge[i])v.empty[i]--;
    }
  }
  function feed(s,amount=1){
    const v=init(s);
    if(!count(amount)||!amount)return '';
    if(v.active<0)return v.paused?'未佩戴 · 按 2 装备':'无空器 · 按 2 补充';
    const start=v.active;
    let left=amount,filled=0;
    // 一次结算同一规格的所有连续满器，批量吸取也无需逐颗循环。
    while(left>0&&v.active>=0){
      const i=v.active,cap=capacity[i],need=cap-v.charge[i];
      if(left<need){v.charge[i]+=left;left=0;break;}
      left-=need;
      const more=Math.min(v.empty[i],Math.floor(left/cap));
      left-=more*cap;v.empty[i]-=more;v.charge[i]=0;
      v.full[i]+=1+more;filled+=1+more;v.active=-1;refill(v,i);
    }
    if(filled){
      const note=filled===1?names[start]+'已满':'满器 +'+filled;
      return note+(v.active<0?' · 按 2 补空器':' · 已换'+names[v.active]);
    }
    return names[start]+' '+hud(s).pct+'%';
  }
  function buy(s,i){
    const v=init(s),cost=i===3?wardPrice:price[i];
    if((i!==3&&!size(i))||!count(s.gold)||s.gold<cost)return false;
    s.gold-=cost;
    if(i===3)v.wards++;
    else {v.empty[i]++;refill(v,i);}
    return true;
  }
  function loot(s,m){
    if(!m||m.summon)return '';
    const v=init(s),p=Math.random();
    if(m.boss){
      v.empty[2]++;v.wards++;refill(v,2);
      return '大金壶 +1  ·  护封符 +1';
    }
    const i=m.elite?(p<.25?0:p<.8?1:2):(p<.08?0:p<.10?1:p<.11?2:-1);
    if(i===-1)return '';
    v.empty[i]++;refill(v,i);
    return names[i]+' +1';
  }
  function quote(s,slot,i,step=s.gear.slots[slot].rank){
    const v=init(s),rank=s.gear.slots[slot].rank,miss=v.misses[slot],refine=step<rank;
    if(!count(step)||step>rank||step>=limit||!size(i))return {maxed:true,rank};
    const old=track(s,slot),next=old.slice(),prev=old[step];
    if(refine&&prev>=i)return {maxed:true,rank};
    next[step]=i;
    const chance=refine||miss===2?100:Math.min(100,rate[rank]+extra[i]);
    const guard=chance<100&&v.protect&&v.wards>0;
    return {maxed:false,rank,step,refine,prev,next,miss,chance,guard,ore:oreCost[step],gold:goldCost[step],material:names[i]};
  }
  function upgrade(s,slot,i,step){
    const v=init(s);
    const refuse=message=>({ok:false,success:false,message});
    if(!size(i)||!count(slot)||slot>=4)return refuse('请选择装备部位和一种满器');
    const q=quote(s,slot,i,step);
    if(q.maxed)return refuse(step===undefined?'该部位已满阶':'补炼需选择更大的满器');
    if(!v.full[i])return refuse('需要一件已满的'+names[i]+'，按 2 查看封印物');
    if(s.gold<q.gold||s.ore<q.ore)return refuse(s.gold<q.gold?'铜钱不足':'锻石不足，可分解闲置装备');
    const success=q.chance===100||Math.random()*100<q.chance;
    s.gold-=q.gold;
    if(!success&&q.guard)v.wards--;
    else {v.full[i]--;s.ore-=q.ore;}
    if(success){
      v.steps22??=[0,1,2,3].map(j=>track(s,j).slice());
      v.steps22[slot]=q.next;
      if(!q.refine){s.gear.slots[slot].rank++;v.misses[slot]=0}
      return {ok:true,success:true,message:(q.refine?'补炼成功，第 '+(q.step+1)+' 阶':'强化成功，升至 +'+(q.rank+1))+' · '+q.material};
    }
    v.misses[slot]++;
    const info=q.guard?'护封符保住了满器和锻石':'消耗满器和锻石，装备不降阶';
    return {ok:true,success:false,message:'强化失败，'+info+(v.misses[slot]===2?'。该部位下次必成':'')};
  }

  const cache=new Map();
  function shape(c,d,fill,line,width=1.5){
    if(!cache.has(d))cache.set(d,new Path2D(d));
    const path=cache.get(d);
    if(fill){c.fillStyle=fill;c.fill(path);}
    if(line){c.strokeStyle=line;c.lineWidth=width;c.stroke(path);}
    return path;
  }
  function dot(c,x,y,r,tint){
    c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=tint;c.fill();
  }
  const outlines=[
    'M-9 -35C-9 -31 -20 -28 -18 -17Q-17 -10 -12 -7Q-35 5 -24 25Q-19 35 0 35Q19 35 24 25Q35 5 12 -7Q17 -10 18 -17C20 -28 9 -31 9 -35Z',
    'M-11 -35Q-7 -19 -19 -10C-34 2 -29 19 -17 26L-21 34H21L17 26C29 19 34 2 19 -10Q7 -19 11 -35Z',
    'M-18 -26L-23 -18Q-36 -13 -30 12L-23 28L-16 34H16L23 28L30 12Q36 -13 23 -18L18 -26Z'
  ];
  const colors=['#afd6ff','#78efd1','#ffce6d'];
  function vessel(c,x,y,i,n,fraction,t=0){
    const edge='#261634',tint=colors[i],gold='#f6c060';
    c.save();c.translate(x,y);c.scale(n/96,n/96);c.lineJoin='round';c.lineCap='round';
    const gradient=(y0,y1,...cols)=>{
      const g=c.createLinearGradient(0,y0,0,y1);
      cols.forEach((v,j)=>g.addColorStop(j/(cols.length-1),v));return g;
    };
    const metal=gradient(-37,-24,'#ffefa6','#e8a44e','#813c2a');
    if(i===2){
      const handles='M-20 -11Q-42 -27 -41 -3Q-40 7 -22 11 M20 -11Q42 -27 41 -3Q40 7 22 11';
      shape(c,handles,null,edge,9);shape(c,handles,null,gold,5);
      shape(c,'M-5 -28L-7 -40L0 -45L7 -40L5 -28Z',metal,edge,2);
    }else shape(c,'M-7 -31L-9 -43H9L7 -31Z','#a04b37',edge,2);
    const outline=shape(c,outlines[i],gradient(-35,35,tint,'#334163','#241c44','#585785'),edge,4);
    c.save();c.clip(outline);
    if(fraction>0){
      const h=34-70*fraction;
      c.beginPath();c.moveTo(-35,40);
      for(let u=-35;u<=35;u+=2)c.lineTo(u,h+1.25*Math.sin(u*.16+t*3.6)+Math.sin(u*.25-t*1.9));
      c.lineTo(35,40);c.closePath();
      c.fillStyle=gradient(h,37,'#f7cfff','#ce6eff','#7c37c1','#44137b');c.fill();
      c.strokeStyle='#ffeaff';c.lineWidth=1.6;c.stroke();c.clip();
      for(let j=0;j<16;j++)dot(c,18*Math.sin(j*13.4+t*.8),36-((j*17+t*11)%75),.6+j%3*.45,'#fff8ffbd');
    }
    c.restore();
    shape(c,outlines[i],null,tint,1.5);
    if(i===0)shape(c,'M-14 -8Q1 -5 14 -8L14 -4Q1 -1 -14 -4Z',gold,edge,1);
    if(i===2)shape(c,'M-23 -31L-15 -36H15L23 -31V-24H-23Z',metal,edge,2);
    else shape(c,'M-13 -37H13V-30H-13Z',metal,edge,2);
    shape(c,'M-17 29Q0 33 17 29L14 36Q0 39 -14 36Z','#bd773c',edge,1.6);
    shape(c,'M-15 30Q0 34 15 30',null,'#ffe394',1.6);
    shape(c,'M-15 1Q-23 7 -20 16',null,'#fffefaac',3.3);
    shape(c,'M-12 -27Q-1 -19 14 -19L22 -14Q23 -9 21 -6',null,'#b3353e',3);
    shape(c,'M20 -9L27 -6L22 12L18 7L14 9Z','#f2c66e','#6d3c29',1.5);
    shape(c,'M19 -4L24 -2M20 2L22 0',null,'#9b272b',1.5);
    shape(c,'M0 -4L13 10L0 25L-13 10Z','#241331c2','#f9d994',1.7);
    shape(c,'M0 -1Q-2 6 4 8L5 5Q11 16 0 18Q-8 17 -7 9L-5 11Q-4 3 0 -1Z',fraction?'#ee9fff':'#a4b6c5');
    shape(c,'M2 8Q7 15 0 16Q-5 14 -1 11L0 13Z','#fff9e7');
    c.restore();
  }

  const ink='#0c2530',line='#48656c',muted='#a8c8c8',cream='#fff0d6',gold='#ffda8c',
        mint='#85efc9',violet='#e6b7ff';
  function panel(c,s,ui,t=0){
    const {frame,btn,text,box,open,toast}=ui;
    const v=init(s),h=hud(s),a=v.active;
    const middle=(str,x,y,n=16,col=cream,b=false)=>text(str,x,y,n,col,'center',b);
    function buyOne(i){
      if(!buy(s,i)){toast('铜钱不足','#ff988a');return;}
      toast((i===3?'护封符':names[i])+' +1',gold);
    }
    c.save();
    frame('封印物','吸入紫魂装满封印物，消耗满器强化穿戴部位');
    btn(160,139,104,42,'行  囊',()=>open('bag'),'normal',18);
    btn(275,139,116,42,'铁铺药坊',()=>open('shop'),'normal',17);
    btn(402,139,128,42,'封印物  2',()=>{},'gold',17);
    Gear.icon(c,584,160,29,'gold');
    text('铜钱  '+s.gold,605,160,17,gold,'left',true);
    text('备用空器  '+h.empty,785,160,16,muted);
    text('已满  '+h.full,946,160,17,violet,'left',true);

    box(160,195,305,428,ink,line,10);
    const center=312;
    const glow=c.createRadialGradient(center,333,10,center,333,125);
    glow.addColorStop(0,a>=0?'#a058dc8c':'#53779166');glow.addColorStop(1,'#3b264200');
    c.fillStyle=glow;c.fillRect(165,203,292,266);
    middle(a<0?'未佩戴':names[a]+'  ·  已佩戴',center,225,21,a<0?muted:gold,true);
    c.save();c.translate(center,331);c.rotate(t*.13);
    c.lineWidth=1;
    for(const r of [79,85]){
      c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.strokeStyle='#d5a8f277';c.stroke();
    }
    for(let j=0;j<24;j++){
      c.rotate(Math.PI/12);c.fillStyle=j%3===0?gold:'#baa6d5cc';
      c.fillRect(-.8,-85,1.6,j%3===0?8:3);
      if(j%3===0)dot(c,0,-85,2.3,gold);
    }
    c.restore();
    if(a>=0){
      for(let j=0;j<19;j++){
        let phi=2.4*j+t*.31;
        dot(c,center+Math.sin(phi)*(93+j%3*6),331+Math.cos(phi)*73,1.15+.62*Math.sin(j+t*2),'#ffe1fc');
      }
      vessel(c,center,333+3*Math.sin(t*2),a,151,v.charge[a]/capacity[a],t);
    } else {
      c.save();c.globalAlpha=.22;vessel(c,center,334,0,143,0);c.restore();
      box(226,314,172,36,'#102431ea','#706782',6);middle('紫魂无法收存',center,332,17,cream,true);
    }
    middle(a<0?'从右侧选择一件封印物':('紫魂  '+v.charge[a]+' / '+capacity[a]+'   ·   '+h.pct+'%'),center,444,17,violet,true);
    box(187,465,250,13,'#081923','#745789',6);
    if(h.pct)box(190,468,244*h.pct/100,7,'#d994ff',null,4);
    middle('按住 Z 或 Ctrl 吸取紫魂',center,509,16,cream);
    middle('满器自动入库，优先续装同款',center,537,15,muted);
    btn(183,562,259,43,a>=0?'卸下并保留进度':'请从右侧佩戴',()=>{
      if(equip(s,-1))toast('已卸下，重新佩戴后才能收存紫魂');
    },a>=0?'normal':'off',17);

    for(let i=0;i<3;i++){
      const y=195+104*i,on=a===i,charged=v.charge[i]>0;
      const canEquip=!on&&available(v,i);
      box(479,y,641,95,on?'#1c3f4d':ink,on?'#dba7fd':line,9);
      vessel(c,525,y+49,i,78,v.charge[i]/capacity[i],t);
      text(names[i],569,y+25,19,colors[i],'left',true);
      text('紫魂 '+v.charge[i]+'/'+capacity[i],646,y+26,15,cream);
      text('成功率 +'+extra[i]+'%',748,y+26,14,i?mint:muted);
      text('空 '+v.empty[i],569,y+64,15,cream);
      text('满 '+v.full[i],644,y+64,15,violet);
      text('本阶倍率 ×'+[1,1.25,1.5][i],741,y+64,14,colors[i],'left',true);
      btn(868,y+25,92,44,on?'已佩戴':charged?'续装':'佩戴',()=>{
        if(equip(s,i))toast('已佩戴'+names[i]+'，紫魂 '+v.charge[i]+'/'+capacity[i],mint);
      },canEquip?'jade':'off',16);
      btn(972,y+25,132,44,price[i]+' 铜买空器',()=>buyOne(i),'normal',16);
    }
    box(479,508,641,115,ink,line,10);
    text('护封符  × '+v.wards,497,533,18,gold,'left',true);
    text('强化失败时替你保住满器与锻石',651,533,16,muted);
    btn(943,516,161,35,wardPrice+' 铜买一张',()=>buyOne(3),'normal',16);
    text('换器不丢进度，空器也可打怪获得。',497,584,16,cream);
    btn(842,563,262,44,'前往强化  ·  6',()=>open('shop'),'gold',18);
    c.restore();
  }
  window.Vessels={power,track,strength,init,valid,hud,feed,loot,panel,equip,buy,quote,upgrade,vessel,names};
})();
