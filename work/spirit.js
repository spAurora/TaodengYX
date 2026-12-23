;(() => {
  'use strict';
  // 仅存入已分配的潜能。可用点数随等级推算，旧角色可以一次领回历级潜能。
  const limit=s=>Math.max(1,Math.min(60,Math.floor(Number(s.level)||1)))*3;
  const used=p=>p[0]+p[1]+p[2]+p[3];
  function read(s){
    if(!Array.isArray(s.core)||s.core.length!==4||s.core.some(v=>!Number.isInteger(v)||v<0)||used(s.core)>limit(s))
      s.core=[0,0,0,0];
    if(!Number.isInteger(s.soulType)||s.soulType<0||s.soulType>2)s.soulType=0;
    if(!Number.isFinite(s.soul))s.soul=0;
    if(s.soul<0||s.soul>100)s.soul=Math.max(0,Math.min(100,s.soul));
    return s.core;
  }
  const free=s=>limit(s)-used(read(s));
  const red=s=>!!s&&free(s)>0;
  function bonus(s){
    const [a,h,d,v]=read(s);
    return {atk:a,hp:h*9+d*2,def:d*6/10,crit:v/500,speed:v*8/10};
  }
  const view=new WeakMap();
  const gold='#ffdb8c',jade='#77efd1',cream='#fff1d4',soft='#b2cfcc',ink='#09212c';
  const meridians=[
    ['臂力','力','#ff9673','每点增加 1 攻击',n=>'攻击 +'+n],
    ['根骨','体','#81e8b7','每点增加 9 气血',n=>'气血 +'+n*9],
    ['护体','守','#ffcf6a','每点增加 0.6 防御、2 气血',n=>'防御 +'+n*6/10+'　气血 +'+n*2],
    ['身法','敏','#85d5ff','每点增加 0.2% 暴击、0.8 移速',n=>'暴击 +'+n/5+'%　移速 +'+n*8/10]
  ];
  const arts=[
    ['百灯阵','#ffbd67','百灯齐燃，瞬间攻击周围敌人。','半径 550，伤害为攻击力的 900%。'],
    ['续命符','#78f2bb','恢复 75% 最大气血和全部内力。','接下来 3 秒免受伤害。'],
    ['阴阳眼','#cea4ff','开眼识破弱点，持续 20 秒。','暴击率增加 40%，吸血增加 10%。']
  ];
  function circle(c,x,y,r,fill,stroke,width=1){
    c.beginPath();c.arc(x,y,r,0,Math.PI*2);
    if(fill){c.fillStyle=fill;c.fill()}
    if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}
  }
  function ray(c,x,y,r,color){
    c.save();c.translate(x,y);c.scale(r,r);
    c.fillStyle=color;c.beginPath();c.moveTo(0,-1);c.lineTo(.16,-.21);c.lineTo(.81,0);
    c.lineTo(.16,.21);c.lineTo(0,1);c.lineTo(-.16,.21);c.lineTo(-.81,0);c.lineTo(-.16,-.21);
    c.closePath();c.fill();c.restore();
  }
  function glow(c,x,y,r,light){
    const grad=c.createRadialGradient(x,y,0,x,y,r);
    grad.addColorStop(0,light+'b0');grad.addColorStop(.64,light+'35');grad.addColorStop(1,light+'00');
    circle(c,x,y,r,grad);
  }
  const shapes=new Map();
  function draw(c,d,fill,stroke,lw=1.4){
    if(!shapes.has(d))shapes.set(d,new Path2D(d));
    const p=shapes.get(d);
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke(p)}
  }
  function stone(c,x,y,type,t,active){
    const col=arts[type][1];
    c.save();c.translate(x,y);c.lineCap='round';c.lineJoin='round';
    circle(c,0,0,36,ink,active?gold:'#68838a',1.3);
    circle(c,0,0,32.5,['#452434','#103e40','#282040'][type],col+'bc');
    glow(c,0,0,32,col);
    for(let k=0;k<8;k++){
      c.save();c.rotate(k*Math.PI*.25+(active?t*.16:0));
      ray(c,0,-34.5,k%2===0?4:2.5,active?gold:col);c.restore();
    }
    if(type===0){
      // 左右两片灯焰托起一盏六棱宫灯。
      for(let j of [-1,1]){
        c.save();c.scale(j,1);
        draw(c,'M12 22Q30 17 23 2Q22 7 19 7Q26 -1 18 -13Q21 -2 16 1Q24 9 12 22','#fe7231','#ffcd63',1);
        draw(c,'M11 -16Q15 -16 19 -21Q12 -19 13 -26Q10 -21 11 -16','#fed073');c.restore();
      }
      draw(c,'M-10 -14Q-20 0 -10 13L10 13Q20 0 10 -14Z','#f2572f','#ffde88',1.7);
      draw(c,'M-6 -12Q-10 -1 -6 11H6Q10 -1 6 -12Z','#ffb53f');
      draw(c,'M0 -28V-19M-8 -18H8M-12 -14H12M-11 13H11M-7 17H7M0 19V26M-3 21L-4 26M3 21L4 26',null,'#ffcf69',2.5);
      glow(c,0,0,15,'#ffde68');ray(c,0,0,10,'#fffbd0');
    }else if(type===1){
      draw(c,'M-11 22Q-29 15 -26 1Q-14 8 -11 22M10 22Q27 18 27 3Q13 8 10 22','#3bd497','#cdffbc');
      draw(c,'M-12 21Q-34 -5 -9 -22M12 21Q34 -5 9 -22',null,col,1.3);
      c.save();c.rotate(.18);
      draw(c,'M-11 -20L11 -21Q7 -4 14 18L-9 22Q-14 0 -11 -20Z','#fff2ae','#825135',2);
      draw(c,'M-8 -17H8M-6 18L11 15M-6 -10L0 -14L6 -10M-7 -6H6L-2 2L8 -1L2 12L-3 7M0 -14L0 2',null,'#bd4527',1.7);
      c.restore();ray(c,-19,-13,7,'#efffe7');ray(c,17,9,5,'#efffe7');
    }else{
      draw(c,'M-27 0Q0 -30 27 0Q0 30 -27 0Z','#e5ceff','#331642',2);
      draw(c,'M-22 -11Q0 -33 22 -11M-22 11Q0 33 22 11',null,col,1.6);
      c.save();c.rotate(t*.5);
      circle(c,0,0,14,'#211a3b','#ae75ff',1.5);
      draw(c,'M0 -13A13 13 0 0 0 0 13A6.5 6.5 0 0 0 0 0A6.5 6.5 0 0 1 0 -13','#fff8dc');
      circle(c,0,-6.5,2.4,'#fff8dc');circle(c,0,6.5,2.4,'#211a3b');c.restore();
      ray(c,0,22,6,gold);ray(c,0,-22,6,gold);
    }
    if(active)ray(c,24,-24,5+2*Math.sin(t*3),cream);
    c.restore();
  }
  function soulWell(c,x,y,t,f){
    // 以灵火水位配合数字和进度条显示蓄力。
    const full=f>=1,light=full?'#ffcc70':'#50f4dd';
    c.save();c.translate(x,y);c.lineJoin='round';c.lineCap='round';
    glow(c,0,0,66,light);circle(c,0,0,48,ink,'#d1a565',1.5);
    circle(c,0,0,43,'#0c2431','#6c9490',1.3);
    c.save();c.clip();
    const grad=c.createLinearGradient(0,-44,0,44);
    grad.addColorStop(0,light);grad.addColorStop(.79,full?'#b24a31':'#17698c');grad.addColorStop(1,'#182f53');
    const y0=49-98*f;
    c.beginPath();c.moveTo(-44,50);
    for(let k=-45;k<=45;k+=2){
      c.lineTo(k,y0+Math.sin(k*.077+2.5*t)*3+Math.sin(k*.13-t)*2);
    }
    c.lineTo(45,50);c.closePath();c.fillStyle=grad;c.fill();c.strokeStyle=light;c.lineWidth=1.5;c.stroke();
    for(let k=0;k<17;k++){
      const a=(k*41+t*(8+k%7))%91;
      circle(c,(k*33)%76-38+Math.sin(a*.08+k)*3,44-a,1+(k%3)*.35,light+'a0');
    }
    c.save();c.translate(0,Math.cos(t*2.7)*2);c.rotate(.059*Math.sin(3*t));
    glow(c,0,0,32,light);
    draw(c,'M-3 26C-27 22 -28 6 -15 -9Q-17 0 -11 2C-20 -12 5 -16 -2 -32Q14 -26 12 -6Q17 -10 17 -15C34 6 19 29 -3 26Z',full?'#f4712d':'#179ea7',light,2.4);
    draw(c,'M0 23C-13 22 -21 11 -11 2Q-11 11 -5 9C-10 -3 9 -6 5 -18Q12 -11 10 6L15 2Q18 19 0 23',light);
    draw(c,'M0 22Q-12 17 0 4L1 10L6 6Q13 19 0 22','#fffad7');
    c.restore();c.restore();
    for(let n=0;n<12;n++){c.save();c.rotate(Math.PI*n/6+t*.13);ray(c,0,-48,n%3===0?6.5:3,gold);c.restore()}
    for(let j of [-1,1]){
      c.save();c.scale(j,1);
      draw(c,'M0 49Q27 44 40 29L55 19Q45 43 26 46L37 48Q20 57 0 49Z','#876540',gold,1.3);
      draw(c,'M11 48L27 42L44 32',null,'#ffedba',1.2);c.restore();
    }
    ray(c,0,49,9,light);c.restore();
  }
  function training(c,s,ui,t,m){
    const {box,text,btn,toast}=ui;
    const p=read(s), remaining=free(s), spent=used(p), fee=30+2*s.level;
    const amount=Math.min(remaining,m.step);
    box(160,137,494,489,'#102e38','#547174',10);
    text('可用潜能',179,171,18,cream,'left',true);
    text(remaining+' / '+limit(s),272,171,20,gold,'left',true);
    [1,5,180].forEach((n,i)=>{
      btn(391+84*i,151,75,40,['1 点','5 点','全部'][i],()=>{
        m.step=n;m.confirm=0;
      },m.step===n?'gold':'normal',16);
    });
    for(let i=0;i<4;i++){
      const y=206+87*i, [name,sigil,col,unit,label]=meridians[i],n=p[i];
      box(174,y,466,79,n?'#193e49':'#12333e',n?col+'80':'#385965',7);
      if(i!==3){
        c.fillStyle='#b58e55';c.fillRect(209,y+60,2,47);
        ray(c,210,y+83,6,gold);
      }
      const cy=y+39;
      glow(c,210,cy,34,col);
      circle(c,210,cy,25,ink,col,1.4);circle(c,210,cy,21,col+'27',col+'a0');
      c.save();c.textAlign='center';c.textBaseline='middle';c.font='bold 27px STKaiti,KaiTi,serif';c.fillStyle=col;
      c.fillText(sigil,210,cy);c.restore();
      if(n)ray(c,228,cy-17,4.5+2*Math.cos(t*3+i),cream);
      text(name,247,y+23,18,cream,'left',true);text(''+n,298,y+23,19,col,'left',true);
      text(label(n),349,y+23,15,col);
      text(unit,247,y+54,15,soft);
      btn(540,y+18,86,43,remaining?'＋ '+amount:'＋',()=>{
        const add=Math.min(m.step,free(s));
        if(!add)return;
        p[i]+=add;m.confirm=0;
        if(m.step===180)m.step=1;
        toast(name+' +'+add+'　·　'+label(p[i]),col);
      },remaining?'jade':'off',18);
    }
    const confirm=m.confirm>t;
    text(confirm?'将返还全部 '+spent+' 点潜能':'每升一级获得 3 点潜能',179,576,16,confirm?gold:cream);
    text(confirm?'再次点击确认洗点':'加点立即生效',179,601,15,soft);
    btn(394,565,245,47,(confirm?'确认洗点':'洗点')+'  ·  '+fee+' 铜钱',()=>{
      if(!used(p))return;
      if(s.gold<fee){toast('铜钱不足，洗点需要 '+fee+' 铜钱');return;}
      if(!confirm){m.confirm=t+4;return;}
      s.gold-=fee;p.fill(0);m.confirm=0;m.step=1;
      toast('经脉重修，潜能已全部返还',gold);
    },!spent?'off':confirm?'red':'normal',17);
  }
  function soul(c,s,ui,t){
    const {box,text,btn,toast}=ui,f=s.soul/100;
    box(667,137,453,145,'#0c2935',f===1?'#f7c26b':'#587677',10);
    soulWell(c,735,207,t,f);
    text('魂火',803,164,20,cream,'left',true);
    text(Math.floor(s.soul)+' / 100',863,164,19,f===1?gold:jade,'left',true);
    text(f===1?'可以释放':'积攒中',1100,164,16,f===1?gold:soft,'right',true);
    box(803,184,297,13,ink,'#67898a',7);
    if(f>0)box(805,186,293*f,9,f===1?gold:jade,null,5);
    for(let n=1;n<=9;n++){c.fillStyle='#0a283c80';c.fillRect(805+n*29.3,186,1,9);}
    for(let i=0;i<2;i++){
      box(803,208+i*33,30,26,ink,'#688784',5);text(i?'0':'Z',818,221+i*33,17,gold,'center',true);
      text(i?'消耗 100 魂火，释放已选魂术':'吸收附近散落的魂火',843,221+i*33,16,cream);
    }
    for(let i=0;i<3;i++){
      const [name,col,d1,d2]=arts[i], y=292+114*i,on=s.soulType===i;
      box(667,y,453,105,on?'#1b4248':'#112e39',on?col:'#47666c',9);
      stone(c,716,y+52,i,t,on);
      text(name,770,y+23,20,col,'left',true);
      text(d1,770,y+55,15,cream);
      text(d2,770,y+81,15,soft);
      btn(1004,y+9,103,34,on?'已装备':'装备',()=>{
        s.soulType=i;toast('已装备「'+name+'」',col);
      },on?'off':'jade',16);
    }
  }
  function panel(c,s,ui,t=0){
    read(s);
    if(!view.has(s))view.set(s,{step:1,confirm:0});
    c.save();c.lineJoin='round';c.lineCap='round';
    ui.frame('经脉与魂术','等级 '+s.level+'　·　铜钱 '+s.gold+'　·　Tab 关闭');
    training(c,s,ui,t,view.get(s));soul(c,s,ui,t);c.restore();
  }
  window.Spirit={panel,bonus,red};
})();
