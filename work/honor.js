;(() => {
  'use strict';
  // 编号即存档中对应的位，已领奖的记录独立于当前佩戴的称号。
  const groups=['寻灯','奇遇','修行','百鬼'];
  const defs=[
    // 称号、印字、进度字段、目标、攻击、气血、防御、暴击百分数、铜钱、锻石
    ['初入江湖','初','clear',1, 2,0,0,0, 40,1],
    ['桃津掌灯人','桃','clear',4, 0,45,1,0, 80,2],
    ['稻香客','穗','clear',12, 6,0,0,2, 120,3],
    ['听潮踏浪','澜','clear',24, 0,105,4,0, 220,4],
    ['破夜流火','焰','clear',36, 15,0,0,4, 325,6],
    ['人间长明','灯','clear',48, 22,180,0,0, 600,10],
    ['梁上飞燕','燕','chests',1, 0,26,0,0, 45,1],
    ['踏云寻宝','云','chests',18, 0,60,0,5, 200,5],
    ['乾坤在袖','宝','chests',36, 10,0,0,10, 480,9],
    ['邻里小侠','侠','side',1, 1,0,1,0, 65,2],
    ['古道热肠','义','side',6, 6,75,0,0, 220,4],
    ['万家故人','归','side',12, 0,220,6,0, 480,8],
    ['少年意气','风','level',12, 5,0,0,3, 100,2],
    ['十里闻名','武','kills',100, 8,40,0,0, 160,3],
    ['百战不殆','战','kills',600, 26,0,0,0, 460,8],
    ['炉火纯青','铸','forge',20, 12,0,10,0, 380,6],
    ['铃响心知','铃','bond',12, 0,145,0,7, 400,6],
    ['一代宗师','宗','level',60, 18,0,0,6, 550,9],
    ['夜行笔客','墨','seen',12, 0,0,3,2, 120,2],
    ['志怪传人','录','seen',48, 15,0,0,8, 480,8],
    ['登楼试胆','胆','tower',1, 4,0,2,0, 100,2],
    ['独步危楼','影','tower',25, 9,0,0,4, 260,5],
    ['凌霄镇守','镇','tower',60, 0,220,12,0, 520,8],
    ['百鬼夜归','月','tower',100, 30,0,0,8, 1000,16]
  ].map(([name,seal,key,goal,atk,hp,def,crit,gold,ore],id)=>({
    id,name,seal,key,goal,atk,hp,def,crit:crit/100,gold,ore,bit:1<<id
  }));
  const labels={clear:'主线通关',chests:'开启宝箱',side:'完成委托',level:'人物等级',kills:'累计退妖',
    forge:'四槽强化总和',bond:'灵狐阶数',seen:'点亮图鉴',tower:'百鬼楼层数'};
  const gold='#ffdc8b',jade='#7ce5c6',ink='#102b34',light='#fff3d6',soft='#b1cbc8';
  const pages=new WeakMap();
  const rate=v=>Math.round(v*1000)/10+'%';
  function data(s){
    let h=s.honor;
    if(!h||typeof h!=='object'||Array.isArray(h))h=s.honor={claimed:0,equipped:-1};
    if(!Number.isInteger(h.claimed)||h.claimed<0||h.claimed>0xffffff)h.claimed=0;
    if(!Number.isInteger(h.equipped)||!defs[h.equipped]||!(h.claimed&defs[h.equipped].bit))h.equipped=-1;
    return h;
  }
  function counts(s){
    return {
      clear:s.clear||0,level:s.level||0,kills:s.kills||0,tower:s.tower||0,
      chests:Object.keys(s.chests||{}).length,seen:Object.keys(s.seen||{}).length,
      side:(s.side||[]).filter(z=>z===2).length,bond:s.arts?.bond||0,
      forge:(s.gear?.slots||[]).reduce((n,i)=>n+i.rank,0)
    };
  }
  function red(s){
    if(!s)return false;
    const h=data(s), n=counts(s);
    return defs.some(d=>!(h.claimed&d.bit)&&n[d.key]>=d.goal);
  }
  function bonus(s){
    const d=s&&defs[data(s).equipped];
    if(!d)return {atk:0,hp:0,def:0,crit:0,name:''};
    return {atk:d.atk,hp:d.hp,def:d.def,crit:d.crit,name:d.name};
  }
  function describe(d){
    return [d.atk&&'攻击 +'+d.atk,d.hp&&'气血 +'+d.hp,d.def&&'防御 +'+d.def,d.crit&&'暴击 +'+rate(d.crit)].filter(Boolean).join('   ');
  }
  function claim(s,ui,id){
    const h=data(s), n=counts(s);let m=0,coin=0,ore=0;
    for(const d of defs){
      if((id!==undefined&&d.id!==id)||(h.claimed&d.bit)||n[d.key]<d.goal)continue;
      h.claimed|=d.bit;
      m++;coin+=d.gold;ore+=d.ore;
    }
    if(!m)return;
    s.gold+=coin;s.ore+=ore;
    ui.toast((id===undefined?'领取 '+m+' 项成就':'获得称号「'+defs[id].name+'」')+'   铜钱 +'+coin+'   锻石 +'+ore,gold);
  }
  function dot(c,x,y,w,h,fill,stroke=null,lw=1){
    c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);
    if(fill){c.fillStyle=fill;c.fill();}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke();}
  }
  function stamp(c,x,y,d,ready,owned,equipped){
    const edge=equipped?jade:ready||owned?gold:'#6c898b';
    const back=equipped?'#16675c':ready||owned?['#a7392d','#147278','#8d5321','#614991'][Math.floor(d.id/6)]:'#233e49';
    c.save();c.translate(x,y);c.lineJoin='round';
    c.beginPath();c.moveTo(-14,6);c.lineTo(-15,26);c.lineTo(0,19);c.lineTo(15,26);c.lineTo(14,6);
    c.fillStyle=back;c.fill();c.lineWidth=1;c.strokeStyle=edge;c.stroke();
    dot(c,0,-2,21,21,ink,edge,1.6);dot(c,0,-2,18,18,back,edge);
    c.fillStyle=ready||owned?light:'#a3babb';c.textAlign='center';c.textBaseline='middle';
    c.font='bold 23px STKaiti, KaiTi, serif';c.fillText(d.seal,0,-2);
    c.restore();
  }
  function actor(c,s,ui,t,st,h){
    const {box,text}=ui;
    const d=defs[h.equipped],mx=318;
    const col=['#59d9b4','#ca9fff','#7cb8ff','#ff8c56'][s.job];
    box(160,137,316,489,'#102f39','#66858a',10);
    c.save();c.beginPath();c.roundRect(162,139,312,286,9);c.clip();
    const bg=c.createRadialGradient(mx,286,0,mx,286,160);
    bg.addColorStop(0,col+'8c');bg.addColorStop(1,'#0b222f');
    c.fillStyle=bg;c.fillRect(162,139,312,290);
    dot(c,mx,281,99,99,null,col+'80');
    dot(c,mx,281,91,91,col+'0e',col+'73',2);
    for(let i=0;i<24;i++){
      c.save();c.translate(mx,281);c.rotate(Math.PI*i/12+t*.07);
      c.fillStyle=i%3?'#ebda976a':'#ffe19eb6';c.fillRect(-1,-99,2,i%3?5:10);
      c.restore();
    }
    for(let i=0;i<19;i++){
      const x=170+(i*123)%298+Math.sin(t*.45+i*1.3)*6,y=378-(i*109+t*(5+i%9))%191;
      dot(c,x,y,1+i%3*.3,1+i%3*.3,i%2?gold:col);
    }
    dot(c,mx,379,113,15,'#071a238f',col+'95');
    dot(c,mx,378,82,10,'#08181e85',col+'6a');
    if(window.drawHero)window.drawHero(c,mx-10,373,{job:s.job,style:s.style,look:s.look||0,dir:1,rank:st.rank,ranks:s.gear.slots.map(i=>i.rank),tier:s.tier,attack:0},t,1.77);
    c.restore();
    box(177,148,282,39,'#0e2b34f2',d?'#bda366':'#466367',7);
    text(d?'「'+d.name+'」':'尚未佩戴称号',mx,168,d?21:17,d?gold:soft,'center',true);
    text(d?describe(d):'领奖后可佩戴一种称号',mx,406,16,d?jade:soft,'center');
    text(st.title+'  ·  '+s.level+' 级',mx,451,21,light,'center',true);
    const rows=[['气血',st.hp,'内力',st.mp],['攻击',st.atk,'防御',st.def],['暴击',rate(st.crit),'吸血',rate(st.leech)],['移速',st.speed,'狐火',rate(st.pet)]];
    rows.forEach(([a,b,e,f],i)=>{
      const y=492+i*34;
      if(i%2===0)box(172,y-16,292,32,'#22434b',null,5);
      text(a,184,y,16,soft);text(''+b,300,y,17,light,'right',true);
      text(e,334,y,16,soft);text(''+f,452,y,17,light,'right',true);
    });
  }
  function panel(c,s,ui,t,st){
    c.save();
    const {frame,box,text,btn,toast}=ui,h=data(s), n=counts(s);
    const pending=defs.filter(d=>!(h.claimed&d.bit)&&n[d.key]>=d.goal);
    const obtained=defs.filter(d=>h.claimed&d.bit).length;
    const page=pages.get(s)??Math.floor((pending[0]?.id??Math.max(0,h.equipped))/6);
    pages.set(s,page);
    frame('江湖名望','称号 '+obtained+' / 24　·　只有佩戴中的称号提供加成');
    actor(c,s,ui,t,st,h);
    for(let i=0;i<groups.length;i++){
      const x=492+114*i;
      btn(x,137,105,41,groups[i],()=>pages.set(s,i),page===i?'gold':'normal',18);
      if(pending.some(d=>Math.floor(d.id/6)===i))dot(c,x+98,144,5.8,5.8,'#f6453e','#ffe1a1',1.5);
    }
    btn(950,137,170,41,pending.length?'全部领取  '+pending.length:'暂无可领',()=>claim(s,ui),pending.length?'jade':'off',17);
    for(let i=0;i<6;i++){
      const d=defs[page*6+i],owned=!!(h.claimed&d.bit),on=h.equipped===d.id;
      const y=188+i*74,progress=Math.min(n[d.key],d.goal),ready=progress===d.goal&&!owned;
      box(492,y,628,68,on?'#174d49':ready?'#403d32':owned?'#193c47':'#122f38',on?jade:ready?'#d6aa61':'#48666c',8);
      stamp(c,530,y+33,d,ready,owned,on);
      text(d.name,566,y+21,18,on?jade:owned||ready?gold:light,'left',true);
      text(describe(d),566,y+47,15,owned||ready?jade:soft);
      text(labels[d.key],772,y+20,15,light);
      text(progress+' / '+d.goal,993,y+20,15,owned||ready?jade:soft,'right');
      if(!owned){
        text(d.gold+' 铜钱   '+d.ore+' 锻石',772,y+47,15,ready?gold:soft);
      }else{
        text(on?'称号加成生效中':'奖励已领取',772,y+47,15,on?jade:soft);
      }
      btn(1012,y+14,94,40,on?'卸下':owned?'佩戴':ready?'领取':'未达成',()=>{
        if(!owned){claim(s,ui,d.id);return;}
        if(!(h.claimed&d.bit)||on!==(h.equipped===d.id))return;
        h.equipped=h.equipped===d.id?-1:d.id;
        toast(h.equipped===-1?'已卸下称号':'已佩戴「'+d.name+'」',gold);
      },on?'normal':owned?'jade':ready?'gold':'off',16);
    }
    c.restore();
  }
  window.Honor={panel,bonus,red};
})();
