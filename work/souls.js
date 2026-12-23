;(() => {
  'use strict';
  const {PI,cos,sin,hypot,min,max}=Math, tau=2*PI;
  const hues=['#ff7260','#52dcff','#79fb94','#d196ff'];
  const shades=['#cc343f','#007fba','#228b57','#8041cb'];
  const names=['百灯阵','续命符','阴阳眼'],colors=['#ffcb61','#8bffce','#d8b2ff'];
  function init(sc){
    sc.orbs=[];sc.soulFX=[];sc.orbBlink=0;sc.orbFlow=0;sc.orbCount=0;
  }
  function drop(sc,m){
    if(!sc.orbs)init(sc);
    const n=m.elite||m.boss||Math.random()<.22?2:1;
    const novice=typeof s!=='undefined'&&s&&[1,4,8].includes(s.kills);
    const first=m.boss||m.elite||novice?3:Math.floor(Math.random()*4);
    for(let i=0;i<n;i++){
      const k=i?(first+1+Math.floor(Math.random()*3))%4:first;
      const x=m.x,y=m.y-(m.boss?70:35),turn=(++sc.orbCount%2)?1:-1;
      sc.orbs.push({x,y,k,age:0,origin:x,base:y,dx:turn*(28+Math.random()*34),turn,
        phase:Math.random()*tau,pull:null,tail:[]});
    }
  }
  function collect(sc,p,s,st,o){Mastery20.collect(s,o.k);
    const old=s.soul||0,k=o.k;
    s.soul=min(100,max(0,old)+(k===3?0:k?15:25));
    let gift='';
    if(k===1){
      const dm=min(st.mp*.2,st.mp-s.mp);s.mp=min(st.mp,s.mp+dm);
      if(dm>=1)gift='内力 +'+Math.round(dm);
    }else if(k===2){
      const dh=min(st.hp*.07,st.hp-s.hp);s.hp=min(st.hp,s.hp+dh);
      if(dh>=1)gift='气血 +'+Math.round(dh);
    }else if(k===3){gift=Vessels.feed(s,1);if(gift.includes('已满')){sound('sealed');toast(gift+' · 6 强化','#e1bbff')}save();}
    const msg=[s.soul>old?'魂火 +'+(s.soul-old):'',gift].filter(Boolean).join('  ');
    if(msg)float(p.x,p.y-127-23*(sc.orbBlink%3),msg,hues[k],17);
    sc.orbBlink++;sc.orbFlow=.44;
    burst(p.x,p.y-39,hues[k],7,125);sound('lamp');
    if(s.soul===100&&old<100)toast('魂火已满　·　按 0 或 '+String.fromCharCode(96)+' 释放「'+names[s.soulType||0]+'」','#ffdb76');
  }
  function tick(sc,p,s,st,dt,active){
    if(!sc.orbs)init(sc);
    if(sc.orbFlow>0)sc.orbFlow-=dt;else sc.orbBlink=0;
    for(let i=sc.soulFX.length-1;i>=0;i--){
      const f=sc.soulFX[i];f.t+=dt;if(f.t>=f.dur)sc.soulFX.splice(i,1);
    }
    if(!sc.orbs.length)return;
    if(!s.soulTip){
      s.soulTip=true;
      const o=sc.orbs[0];float(o.x,o.y-123,'按住 Z 或 Ctrl 吸魂','#b2ffee',20);
    }
    const px=p.x,py=p.y-41;
    for(let i=sc.orbs.length-1;i>=0;i--){
      const o=sc.orbs[i];o.age+=dt;
      if(o.age>=12){sc.orbs.splice(i,1);continue;}
      const dx=o.x-px,dy=o.y-py,d=hypot(dx,dy);
      if(active&&!o.pull&&o.age>.08&&d<=510){
        o.pull={radius:d,angle:Math.atan2(dy,dx),u:0,dur:.21+d/1490};
      }
      if(!active&&o.pull){
        o.pull=null;o.origin=o.x;o.base=max(-3700,min(559,o.y+16));o.dx=0;o.tail.length=0;
      }
      if(o.pull){
        const a=o.pull;
        a.u+=dt/a.dur;
        if(a.u>=1){collect(sc,p,s,st,o);sc.orbs.splice(i,1);continue;}
        o.tail.push([o.x,o.y]);if(o.tail.length>10)o.tail.shift();
        const u=a.u,r=a.radius*(1-u)**1.7+44*sin(PI*u),theta=a.angle+o.turn*(u*.7+u*u*3.6);
        o.x=px+r*cos(theta);o.y=py+r*sin(theta);
      }else{
        const q=o.dx?min(1,o.age/.54):1,wave=o.age*3.2+o.phase;
        o.x=max(18,min((sc.width||4000)-18,o.origin+o.dx*(2-q)*q+6*sin(wave)*q));
        o.y=o.base-16*q-62*4*q*(1-q)+7*cos(wave*1.27)*q;
      }
    }
  }
  function cast(sc,p,s,st){
    if(!sc||!p||!s||s.hp<=0||sc.delay>0||(typeof menu!=='undefined'&&menu))return false;
    if(!(s.soul>=100)){toast('魂火未满　·　按住 Z 或 Ctrl 吸魂','#96f4e7');return false;}
    if(!sc.orbs)init(sc);
    const k=s.soulType===1||s.soulType===2?s.soulType:0;
    s.soul=0;
    sc.soulFX.push({k,t:0,dur:[1.22,3,1.6][k],x:p.x,y:p.y-42});
    if(k===0){
      for(const m of sc.mobs){
        if(m.hp>0&&hypot(m.x-p.x,m.y-p.y)<=550)hit(m,st.atk*9,'none',p.dir);
      }
      if(typeof shakeIt==='function')shakeIt(7);
    }else if(k===1){
      s.hp=min(st.hp,s.hp+.75*st.hp);s.mp=st.mp;p.ifr=max(p.ifr||0,3);
    }else s.eyeUntil=s.play+20;
    float(p.x,p.y-150,names[k],colors[k],32);
    burst(p.x,p.y-43,colors[k],25,255);sound(k===1?'pot':'gate');
    if(typeof save==='function')save();
    return true;
  }
  const paths=new Map();
  function shape(c,d,f,l,w=1){
    if(!paths.has(d))paths.set(d,new Path2D(d));
    const a=paths.get(d);
    if(f){c.fillStyle=f;c.fill(a);}
    if(l){c.strokeStyle=l;c.lineWidth=w;c.stroke(a);}
  }
  function oval(c,x,y,rx,ry,f,l,w=1){
    c.beginPath();c.ellipse(x,y,rx,ry,0,0,tau);
    if(f){c.fillStyle=f;c.fill();}
    if(l){c.strokeStyle=l;c.lineWidth=w;c.stroke();}
  }
  function halo(c,x,y,r,col){
    const g=c.createRadialGradient(x,y,1,x,y,r);
    g.addColorStop(0,col+'d0');g.addColorStop(.4,col+'77');g.addColorStop(1,col+'00');
    c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
  }
  function ghost(c,o){
    const t=o.age,k=o.k,col=hues[k],face='#183142';
    c.save();
    if(o.tail.length){
      const n=o.tail.length;
      c.strokeStyle=col;
      for(let i=0;i<n;i++){
        let [x,y]=o.tail[i],[u,v]=o.tail[i+1]||[o.x,o.y];
        c.globalAlpha=.75*(i+1)/n;c.lineWidth=1+8*i/n;
        c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke();
      }
    }
    c.globalAlpha=min(1,(12-t)*1.5);c.translate(o.x,o.y);
    const z=o.pull?1-.57*o.pull.u:1+.035*sin(t*6+o.phase);c.scale(z,z);
    halo(c,0,0,32,col);
    c.save();c.rotate(.24*sin(t*5+o.phase));
    shape(c,'M-9 2C-20 -11 -3 -15 -9 -25Q0 -22 1 -12Q8 -17 7 -24C19 -14 8 -10 11 -4L12 -9Q18 -5 10 5Z',col,'#fffbdc',1.1);
    c.restore();
    oval(c,0,0,12.8,11.5,shades[k],'#122842',1.5);
    oval(c,0,-2,12,10.2,col,'#fff9df',1.3);
    oval(c,0,.4,9.6,7.6,'#ffffdfbd');
    if(k===2||cos(t*2+o.phase)>.983){
      shape(c,'M-7 -1Q-5 -5 -3 -1M3 -1Q5 -5 7 -1',null,face,1.7);
    }else{
      for(const q of [-1,1]){
        oval(c,q*4.9,-1.1,1.75,2.5,face);
        oval(c,q*4.9-.4,-2.3,.61,.73,'#fffeda');
      }
      if(k===0)shape(c,'M-7 -5L-3 -3M3 -3L7 -5',null,face,1.5);
    }
    if(k===1)oval(c,0,3,1.7,2,face);
    else shape(c,'M-2.2 2.4Q0 5.8 2.2 2.4',null,face,1.6);
    for(const q of [-1,1])oval(c,q*7.1,2.1,1.9,1,'#ff857c');
    c.restore();
  }
  function gather(c,x,y,t,full){
    c.save();c.translate(x,y);c.rotate(-.18);
    const col=full?'#ffde86':'#92fff2';
    for(let i=0;i<3;i++){
      const u=(t*1.62+i/3)%1,r=15+83*(1-u),a=t*8+i*2.09;
      c.globalAlpha=.77*sin(PI*u);
      c.beginPath();c.ellipse(0,0,r,r*.54,0,a-2.6,a);c.strokeStyle=col;c.lineWidth=1+2*u;c.stroke();
      oval(c,r*cos(a),r*.54*sin(a),3,3,'#fffce6');
    }
    c.restore();
  }
  function lights(c,f,cam){
    const u=f.t/f.dur;
    c.save();c.fillStyle='rgba(64,20,16,'+(.28*sin(PI*u))+')';c.fillRect(cam,0,1280,720);
    c.translate(f.x,f.y);c.globalAlpha=min(1,(1-u)*2);
    const r=45+505*(1-(1-min(1,u*2.6))**3);
    oval(c,0,21,r,r*.24,'#ffb83222','#ffcf68',4);
    oval(c,0,21,r*.95,r*.23,null,'#fff8bb',1.8);
    for(let j=0;j<16;j++){
      const a=j*PI/8+u*.6;
      c.save();c.translate(r*.92*cos(a),20+r*.23*sin(a)-u*(170+(j*83)%290));
      const k=.8+.26*sin(a);c.scale(k,k);c.rotate(.2*sin(6*u+j));
      halo(c,0,0,56,'#ff9e37');
      shape(c,'M-10 -16Q-22 -1 -10 16H10Q22 -1 10 -16Z','#f04c24','#ffeb82',2);
      shape(c,'M-5 -16Q-11 -1 -5 16H5Q11 -1 5 -16Z','#ffcb49');
      shape(c,'M-10 -17H10M-10 17H10M0 18V31',null,'#ffefa4',2.4);
      oval(c,0,0,4,9,'#fff7b4');c.restore();
    }
    c.restore();
  }
  function ward(c,x,y,f){
    const t=f.t;
    c.save();c.translate(x,y);c.globalAlpha=min(1,(3-t)*3);
    const r=61+2*sin(t*7);
    oval(c,0,0,r,r,'#61ffc52b','#bcffcd',2);oval(c,0,0,r+5,r+5,null,'#66eec984',1.4);
    for(let i=0;i<5;i++){
      const a=t*3+i*tau/5;
      c.save();c.translate(cos(a)*64,sin(a)*23+5);c.rotate(.25*sin(a));
      shape(c,'M-7 -13H7V13H-7Z','#fff8bf','#43c89b',2);
      shape(c,'M-4 -10H4M0 -8V3M-4 -4H4L-4 6L4 3L2 9',null,'#328863',1.6);c.restore();
    }
    c.restore();
  }
  function awaken(c,x,y,f){
    const u=f.t/f.dur;
    c.save();c.translate(x,y-76-38*u);c.globalAlpha=min(1,(1-u)*3);
    halo(c,0,0,103,'#aa73ff');
    shape(c,'M-71 0Q0 -71 71 0Q0 71 -71 0Z','#eee5ff','#692788',3);
    shape(c,'M-55 -19Q0 -66 55 -19M-55 19Q0 66 55 19',null,'#e6beff',2.4);
    c.rotate(tau*u);oval(c,0,0,32,32,'#331c56','#ba64ff',2.3);
    shape(c,'M0 -31A31 31 0 0 0 0 31A15.5 15.5 0 0 0 0 0A15.5 15.5 0 0 1 0 -31','#fff9d6');
    oval(c,0,-15.5,6,6,'#fff9d6');oval(c,0,15.5,6,6,'#331c56');c.restore();
  }
  function draw(c,sc,p,s,live,active){
    if(!sc.orbs||(!active&&!sc.soulFX.length&&!sc.orbs.length))return;
    const cam=sc.cam||0;
    c.save();c.lineCap=c.lineJoin='round';
    for(const f of sc.soulFX){
      if(f.k===0)lights(c,f,cam);
      if(f.k===1)ward(c,p.x,p.y-44,f);
      if(f.k===2)awaken(c,p.x,p.y-44,f);
    }
    if(active)gather(c,p.x,p.y-41,live,s.soul>=100);
    for(const o of sc.orbs)if(o.x>cam-64&&o.x<cam+1344)ghost(c,o);
    c.restore();
  }
  window.Souls={init,drop,tick,draw,cast};
})();
