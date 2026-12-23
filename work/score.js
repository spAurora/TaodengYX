/* 桃灯夜行  ·  十六景
 * Original instrumental scores. Notes and instrument models are local to this file.
 * One bar = 8 eighths. 1..7 are scale degrees, abcde are upper notes, '-' sustains.
 * Each row has 3 composed phrases of 4 measures and a matching harmonic plan.
 */
;(() => {
  'use strict';
  const scales = {
    major:[0,2,4,5,7,9,11], minor:[0,2,3,5,7,8,10],
    dorian:[0,2,3,5,7,9,10], mix:[0,2,4,5,7,9,10], east:[0,1,4,5,7,8,10]
  };
  const scores = [
    ['桃花津','桃溪浮灯',88,62,'major','flute','qin',1,'1645 6325 4151',
      '3-56-53- 6-3-21-- 4-6-a-65 2---.23-',
      '6-a-b-a6 5-32-35- 4-2-4-65 5---2---',
      'a-65-46- 5-3-1-23 2-5-7b-a 3-21----'],
    ['青篁坞','风穿竹隙',79,64,'dorian','qin','flute',0,'1421 7154 4751',
      '1--.35-2 4-6-54-- 2--.42-6 5-31----',
      '7-a-.75- 3-5-31-- 2--.57-b a-6-4---',
      '4--6a-65 7-5-42-- 5---.2-3 1--.1---'],
    ['金穗里','禾雀忙',108,60,'major','lute','flute',2,'1451 2645 6251',
      '3-3-5653 4-6a-64- 2-2-5352 31-3-1--',
      '4-2-4-6a 6-a6-3-- 4-6a-c-a b-75----',
      '6-6-a6-3 2-4-62-- 5-b-7-52 3-21-1--'],
    ['菱歌浦','荷底小舟',74,65,'major','flute','bell',1,'1524 3615 2451',
      '.35-6-5- 2---.32- .46-5-42 6---4---',
      '5-7-b-c- a-6-.5-3 3-5-61-3 2-------',
      '4-6-54-2 a--.65-4 5-2-7-52 3---1---'],
    ['萤菇窟','石隙微光',67,62,'minor','bell','bow',0,'1615 4367 6451',
      '5---3-.2 1-6----- ..13-5-2 2---.5--',
      '4-6-a--- 7--53--- 6---a-65 4-2-----',
      '3---16-- 4--.6-a- 7-5-.32- 1-------'],
    ['碧潮宫','潮汐琉璃',76,63,'dorian','bow','bell',3,'1425 6134 2751',
      '3---5-6- a---6-54 2-46--42 5---7---',
      '6-a-c-b- a--.5-3- 7-5-37-b a---6---',
      '4---6-42 7-4-2--- 5-b-7-52 1-------'],
    ['飞沙关','砂砾驼印',99,62,'east','lute','bow',4,'1217 4615 7251',
      '1-31.53- 2-42-42- 3-51-3-5 4-27----',
      '4-6a-64- 6--.a64- 5-31-35- 7-5-2---',
      '7-a7-42- 2-46.42- 5-7-5-32 31--1---'],
    ['落雪屯','雪落灶前',69,64,'minor','bow','qin',0,'1367 4156 4711',
      '1--2-35- 7---5-3- 6---.31- 2-------',
      '4-6-7-a- 5--3-21- 2-5-7-52 3---1---',
      '6-4-2-1- 2--.47-5 3---.2-3 1-------'],
    ['赤炉涧','百炼未息',112,60,'minor','lute','bow',4,'1715 4637 4151',
      '1.15-315 2.24-724 1-35-531 5---2-7-',
      '4.46-a64 6-a-631- 3.35-753 4-2-7---',
      '4-6-a-64 3.15-513 2.57-752 1---1---'],
    ['枕云山','天际纸鸢',83,60,'mix','flute','bow',3,'1741 5614 2751',
      '5--6-a-- 7---42-- 6-4-56-a a---5---',
      'b--7-5-- c--a-6-- a-56-53- 4---6---',
      '6--4-2-- 7-42-4-7 5---7-b- a-------'],
    ['幽灯市','纸伞背后',93,63,'minor','qin','bell',2,'1675 4157 6451',
      '.13-5-31 .16-3-16 2-47.42- 5---.7-5',
      '4-6.a-64 5-31.35- 7-52.57- 42-7----',
      '6-31.6-a 4-62.4-6 5-75.32- 1---.1--'],
    ['红月寺','北门月蚀',72,61,'minor','bow','flute',3,'1475 6317 4651',
      '1---5-31 4---6-4- 7-4-2--- 5---.2--',
      '6---a-6- 7-5-37-- a-53-1-- 2-------',
      '4-6-a-b- c-a-6--- 7---52-3 1-------'],
    ['城镇','桥头卖糖人',103,62,'major','qin','flute',2,'1625 4316 2451',
      '1-3-5.65 3-61-3-- 2-46-42- 5---.532',
      '4-6a-a65 3-5-73-- 1-35-6-a 6-31----',
      '2-46-42- 6-a6-4-- 5-27-b-5 3-21----'],
    ['首领 · 百鬼楼','破夜擂',124,62,'minor','bow','lute',5,'1675 4176 4751',
      '1-15.31- 6.6a-631 7-74.27- 5-2-7572',
      '4-46.a64 5-35.a53 7.24-7ab a-6-3---',
      '4-6a.6-a b-7-4-2- 5.57-b75 a---5---'],
    ['标题','十二灯归',86,60,'major','flute','bow',1,'1465 3625 4151',
      '1--35-6- a-6-4--- 3-6-a-c- b---5---',
      '7-5-32-3 6---a-6- 4-6-42-- 5---.23-',
      '4-a-6-45 3-5-1--- 5--27-b5 a-------'],
    ['节夜','上元游鱼',117,65,'major','lute','flute',2,'1451 6254 3651',
      '5-536531 4-6a-64- 52-5.72- 3-51----',
      '6-6a-c-a 4-62-42- 5-7b-75- 6-a-4---',
      '3-57-53- 6-31-6-a 5-27-b-5 a-53-1--']
  ];
  // Alternate four-bar cadences for the second, third and last passes.
  // Each resolves or leads into the bass note of the next phrase.
  const turns=[
    '2-356-5- 6-532--- 2.3-5-32','3-5-431- 3-21-.51 5-3---1-',
    '31.3-21- 6-53.321 5-323-1-','6--53-21 2-3-5--- 6-3.216-',
    '2-.53-2- 4-32---- 2---.532','5--4-27- a-65---- 5---.674',
    '4.27-5-2 2-47.542 4-246-7-','2-3-1--- 2--.35-2 2----.72',
    '5-2-.747 2-5-7-42 5.25--72','a-657-5- 5---.3-5 7---.2-5',
    '5-235.75 5-7-.325 5.7352-5','5--.2-75 2-5---7- 5----.72',
    '5-32.752 6-351--- 5.652-75','5-2.7452 a-6-3-21 5.27-542',
    'b-7-5-32 5---.72- 2-35--72','3-5.321- 6-a-65-3 3-51-351'
  ].map(s=>s.split(' '));
  const tracks = scores.map(([area,name,bpm],id)=>({id,area,name,bpm,seconds:7680/bpm}));
  const sequence = new Map();
  const mod = (a,n)=>(a%n+n)%n;
  const clamp = (v,a,b)=> Math.max(a,Math.min(v,b));
  const notes = '.1234567abcde';
  function rng(s) {
    return ()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);
  }
  // Form A B A' C | suspended bridge | B' C' A-coda.
  function compose(id,cycle=0) {
    const key=id*4+(cycle&3);
    if(sequence.has(key))return sequence.get(key);
    const [,,bpm,root,mode,lead,answer,groove,chords,...phrases]=scores[id];
    const line=phrases.map(p=>p.split(' ')), roots=chords.split(' ');
    const s=scales[mode], q=60/bpm, bright=groove===2, quiet=groove===0, force=groove>=4;
    const rnd=rng(3341+key*273), ev=[];
    const pitch=d=>root+s[mod(d-1,7)]+12*Math.floor((d-1)/7);
    const fit=(p,lo)=>lo+mod(p-lo,12);
    const barTime=4*q;
    let at=0,vol=1;
    function note(voice,step,pitch,len,gain,pan=0,scoop=0,span=0) {
      const swing=(bright? .081:groove===1? .045:0)*(step%2===1?1:0);
      const start=Math.max(0,at+(step+swing)*q*.5+(.009*rnd()-.003));
      ev.push([start,voice,pitch,Math.max(.06,len*q*.5),gain*vol*(.925+rnd()*.124),pan,scoop,span*q*.5]);
    }
    const [slow,falling]=[bpm<=80,id===4||id===7||id===11];
    for(let bar=0;bar<32;bar++) {
      at=bar*barTime;
      const section=bar>>2, k=bar%4, part=[0,1,0,2,0,1,2,0][section];
      const pause=section===4, ending=bar>=30, full=section===5||section===6;
      const leadA=section===0||section===3||section===5;
      const front=leadA?lead:answer, other=leadA?answer:lead;
      const roll=groove===1||groove===3||quiet?'qin':'lute';
      vol=[.81,.96,.81,.95,.57,1,1,.79][section]*(bar===31? .81:1);
      if(pause&&k===2)continue;
      const d=bar===31?1:bar===30||pause&&k===3?5:pause?[6,4,1,5][k]:+roots[part][k];
      const tone=(iv)=>pitch(d+iv);
      let voices=[0,2,4].map(v=>fit(tone(v),root-8)).sort((a,b)=>a-b);
      const accent=full||section===1, low=fit(tone(0),32), fifth=fit(tone(4),38);
      // Sustained common tones occupy the middle register, away from the bass.
      if(!(section===0&&k===0&&bright)){
        voices.forEach((v,j)=>{
          if(pause&&j===1)return;
          note('pad',.03*j,v,bar===31?6.4:8.1,full? .181:.149,(j-1)*.44);
        });
      }
      if(!pause||k===0){
        note('bass',0,low,force?3.36:5.8,force? .52:.42,-.03);
        if(!ending&&accent)note('bass',force?3.5:4,fifth,2.8,force? .34:.25,.03);
      }
      // Broken chords and pick-hand answers. Last bridge measure is a breath.
      let plucks = quiet ? [0,3,6] : bright?[0,1,3,4,6,7] : force?[0,1.5,3,4,5.5,7]:[0,2,3,5,6];
      if((bar+cycle)%2)plucks=quiet?[1,5]:[0,2,4,5,7];
      if(section===0&&k===0)plucks=[0,3,5];
      if(pause)plucks=k===3?[5,6,7]:[1,4];
      if(ending)plucks=bar===31?[0,1,2]:[0,2,4,6,7];
      const pattern=(k+cycle)%2?[0,2,1,3,2,1]:[0,1,2,1,3,2];
      plucks.forEach((step,j)=>{
        const x=pattern[j], v=voices[x%3]+(x>=3?12:0);
        note(roll,step,v,bright||force?1.9:3.9,j===0? .283:.209,-.4+.04*j);
      });
      if(pause){
        if(k!==3){
          note('bell',.5,fit(tone(4),70),5,.32,.36);
          note('flute',3.5,fit(tone(2),67),3,.33,-.17,-.45);
        }
        continue;
      }
      // Melody: tied and detached notes, breath marks, ornamental pickups.
      const turn=cycle&&k===3&&(section===0||section===2||section===5);
      const phrase=bar===31?'1-------':bar===30?'5-27-b75':
        turn?turns[id][(cycle-1+section)%3]:line[part][k];
      const main=(cycle&1)&&section===2?lead:front;
      const lift=main==='flute'||main==='bell'?12:main==='qin'&&full?12:0;
      for(let i=0;i<8;i++){
        let deg=notes.indexOf(phrase[i]);
        if(deg<1)continue;
        let dur=1;while(phrase[i+dur]==='-')dur++;
        const register=pitch(deg)+lift;
        const keyNote=register;
        const long=dur>=2;
        const grace=i>0&&(full||section===2||section===7)&&long&&rnd()<.46;
        if(grace)note(main,i-.32,keyNote+pitch(deg-1)-pitch(deg),.31,.39,.075);
        const legato=main==='flute'||main==='bow';
        const length=bar===31?5.2:legato?dur*(long? .926:.84):Math.max(1.8,dur*1.14);
        note(main,i,keyNote,length,(long? .749:.625)*(i===0?1.045:1),.07,
          legato&&long?(rnd()>.53?-.64:-.23):0,dur);
        if(full&&long&&i<=3&&k!==3){
          const third=fit(pitch(deg-2),root-4);
          note(other,i+.05,third+(other==='bell'?12:0),dur*.88,.213,-.26);
        }
        if(dur>=3&&bar<30&&k%2){
          note(other,i+dur-1.6,fit(tone(4),64),1.15,.275,.39);
          if(dur>=4)note(other,i+dur-.68,fit(tone(2),63),.98,.241,.39);
        }
      }
      // A separate answer at the phrase boundaries leads back into the next verse.
      if(k===3&&bar<29&&section!==3){
        const pick=force?'lute':'qin';
        [4,2,0].forEach((iv,j)=>note(pick,5.7+j*.73,fit(tone(iv),62),1.43,.269,.32));
      }
      if(ending||bar===0&&slow)continue;
      const drums=force?[0,3,4,6.5]:bright?[0,4,6]:[0,4];
      if(!quiet||accent){
        for(const step of drums)if(!step||accent||force)
          note('drum',step,48,.95,(!step? .45:.32)*(force?1:.68),-.05);
        const wood=force?[2,5,7]:bright?[2,6]:[3,6];
        if(accent||bright||force)for(const step of wood)
          note('wood',step,56,.6,(force? .183:.139),.28);
        if(full||bright||force)for(const step of [1,3,5,7])
          if(rnd()>.15)note('sand',step,62,.46,(force? .18:.128),-.36);
      }
      if(k===3&&accent&&!falling) {
        for(const j of [0,1,2])note('drum',6.6+.43*j,50,.68,.15+.052*j,.14);
      }
      if((k===0&&accent)||(force&&k===2))
        note('wash',0,63,4,.22,.31);
    }
    const out={ev:ev.sort((x,y)=>x[0]-y[0]),length:32*barTime};
    sequence.set(key,out);return out;
  }



  // Orchestrate the same tune for the three exploration spaces. Preserve the
  // underlying song id so selecting a song from the album always plays its
  // original arrangement. All dynamics are seeded, not tied to combat RNG.
  const sets=new Map();
  function perform(id,cycle,scene) {
    const round=cycle&3,key=id*64+scene*4+round;
    if(sets.has(key))return sets.get(key);
    const music=compose(id,round), beat=music.length/128;
    const rnd=rng(90631+key*337), events=[];
    const sky=scene===12,cave=scene===13,raid=scene===14;
    const speed=sky? .934:cave? .885:raid?1.096:1, force=raid||scores[id][7]>=4;
    const sway=[.99,.912,.961,.895,1.022,.935,.973,.917];
    const singing=v=>v==='flute'||v==='xiao'||v==='bow';
    let end=-8,lastPitch=63,lastVoice='',pluck=0,lastInhale=-10,lastRoll=-10;
    function put(start,v,p,length,gain,side,bend=0,color=0,depth=0) {
      events.push([Math.max(0,start)/speed,v,p,length/speed,gain,side,bend,color,depth]);
    }
    // Each instrument has a turn in the foreground. The pitch of a whole
    // phrase moves as a unit. Keep adjacent notes on the same side of a break.
    const solos=music.ev.filter(e=>e[5]===.07);
    const sections=Array.from({length:8},(_,i)=>{
      const members=solos.filter(e=>Math.floor((e[0]+.027)/(beat*16))===i);
      if(!members.length)return null;
      let voice=members[0][1];
      if(round===1&&(i===0||i===5))voice=scores[id][6];
      if(round===2&&(i===0||i===3||i===7))voice=force?'qin':'xiao';
      if(round===3&&(i===0||i===2||i===6))voice=force?'bow':i===2?'flute':'qin';
      if(sky)voice=i===1||i===5?'bell':round===2?'xiao':'flute';
      if(cave)voice=i===2||i===6?'bow':'xiao';
      if(raid)voice=i%2?'lute':'bow';
      if(voice==='flute'&&!scene&&[1,4,5,7,11].includes(id))voice='xiao';
      const lo=Math.min(...members.map(e=>e[2])),hi=Math.max(...members.map(e=>e[2]));
      const aim=voice==='flute'?sky?74:71:voice==='xiao'?(cave?58:61):
                voice==='bell'?71:voice==='bow'?64:voice==='qin'?66:65;
      const floor=voice==='flute'?60:voice==='xiao'?50:voice==='bow'?54:51;
      const shift=12*Math.max(Math.ceil((floor-lo)/12),Math.round((aim-(lo*.44+hi*.56))/12));
      return [voice,shift];
    });
    let m=0;
    for(const e of music.ev){
      let [time,v,p,length,g,side,bend,span]=e;
      const bar=Math.floor((time+.027)/(4*beat)),part=bar>>2;
      const pulse=mod(Math.round(time*2/beat),8), open=part!==4&&bar<30;
      const tune=side===.07,grace=side===.075,beatVoice=['wood','drum','sand','wash'].includes(v);
      const prev=solos[m-1],next=solos[m], close=next&&Math.abs(next[0]-time)<.038;
      const sparse=part===4||part===7||!part&&bar<2||round===2&&part!==6;
      let depth=sky?1:cave?2:raid?-1:0,color=0;
      if((tune||grace)&&sections[part]){
        const [voice,shift]=sections[part];
        p+=shift;v=voice;
        if(tune){
          const following=solos[++m];
          const step=Math.min(span,following?following[0]-e[0]:span);
          const breathPoint=!following||following[0]-time-span>.13||Math.floor((following[0]+.027)/(beat*8))!==bar>>1;
          // Stronger lift at a breath mark, slurred passing tones elsewhere.
          if(singing(v)){
            length=step*(breathPoint? .798:.964);
            if(bar===31)length*=.87;
          }else length=Math.max(.35,step*(v==='lute'?1.43:1.93));
          if(breathPoint&&bar!==31)g*=.9;
          if(!pulse&&!bar)g*=.93;
        }else if(!singing(v))g*=.68;
        if(sky||cave)g*=.91;
        if(raid)g*=.95;
      }else if(v==='pad'){
        // Roll the harmony in from the outside. Omit the middle string
        // beneath exposed attacks and leave room for short solo figures.
        if(!side&&(sparse||bar%2===0))continue;
        if(side>0&&sparse&&!(bar%2))continue;
        time+=.04+(side+.44)*.095;
        if(sky&&side>.2){p+=12;g*=.8}
        if(cave&&side<-.1)p-=12;
        if(raid)g*=.79;
        if(round===3&&side<-.1)p-=12;
        side*=1.32;
        length*=.919+rnd()*.066;
      }else if(v==='bass'){
        if(sky)g*=.54;
        if(open&&pulse===0){
          if(sky){
            put(time+.5*beat,'bell',p+36,beat*2.3,.17,.58,0,0,1);
            put(time+2.45*beat,'qin',p+31,beat*1.72,.136,-.55,.35,0,1);
          }else if(cave){
            put(time+beat*2.68,'drum',43,beat*.97,.21,.16,0,1,2);
            put(time+beat*3.26,'bell',p+31,beat*2,.124,-.47,0,0,2);
          }else if(raid){
            put(time+.016,'drum',42,beat*1.33,.378,0,0,0,-1);
            put(time+beat*1.74,'drum',51,beat*.75,.265,-.19,0,1,-1);
            put(time+beat*2.48,'lute',p+19,beat*.7,.268,.49,0,1,-1);
            put(time+beat*3.51,'wood',54,beat*.37,.193,.36,0,0,-1);
            if(bar%2)put(time+beat*3.77,'drum',52,beat*.38,.221,.13,0,0,-1);
          }
        }
      }else if(beatVoice){
        if(sky&&v!=='wash'||cave&&v!=='drum'||sparse&&v!=='drum')continue;
        if(sparse&&!force&&bar%2===0)continue;
        if(v==='drum'||v==='wood'){
          p+=rnd()*.86-.43;
          color=pulse!==0&&rnd()>.29?1:0;
          if(v==='drum'&&pulse===0&&bar%4===3)
            put(time-.048,'drum',p+2,.14,g*.33,-.14,0,1,depth);
        }
      }else{
        if(close&&(sparse||pulse===0||next[7]<.65*beat||v===next[1]))continue;
        if(side===-.26){
          if(round===2||!(bar%2))continue;
          time+=beat*.33;length*=.77;
        }
        if(side===.39&&prev&&prev[7]<beat*1.6&&close)continue;
        if(v==='lute'||v==='qin'){
          if(sky){v='qin';p+=12;g*=.76;side*=1.37}
          if(cave){
            if(pulse%2&&rnd()<.62)continue;
            v='bell';g*=.64;length*=1.4;
          }
          if(raid){v='lute';length*=.72}
          if(round===2&&side<0&&pulse%2)continue;
          if(close)time+=.047;
        }
      }
      const wind=v==='flute'||v==='xiao',bow=v==='bow';
      const sustained=length>.55*beat;
      if(tune&&(wind||bow)){
        const gap=time-end,joined=gap<.105&&v===lastVoice;
        if(!joined&&wind&&time>.21&&time-lastInhale>beat*4.5){
          const lead=clamp(gap+.063,.15,.29);
          put(time-lead,'breath',61+rnd()*6,lead+.047,.207+.076*rnd(),.16,0,0,depth);
          lastInhale=time;
        }
        color=joined?1:0;
        if(joined&&p!==lastPitch){
          bend=clamp((lastPitch-p)*(bow? .38:.16),bow?-1.95:-.77,bow?1.26:.45);
          time-=bow? .05:.029;
          length+=bow? .072:.042;
        }
        lastPitch=p;lastVoice=v;end=time+length;
        side=wind? .16:-.115;
        if(length>beat*1.8&&open&&bar%2&&Math.abs(bend)<.19)bend=-.32;
      }
      if(v==='qin'||v==='lute'){
        color=(++pluck)%2;
        if(tune&&sustained&&v==='qin'&&rnd()<.51)bend=rnd()<.54?-.55:.29;
        if(!tune)g*=.88+.25*rnd();
        // A left-hand press or an alternating finger roll. Each succeeding
        // strike has its own timing, damping, pressure and place on the string.
        if(tune&&span>.48&&time-lastRoll>beat*2.9&&
           (span>=beat*1.48||((bar+round)%3===0&&pulse===0))){
          const count=clamp(Math.floor(span/.115),3,6);
          let at=.093+.016*rnd();
          for(let k=1;k<count&&at<span-.083;k++){
            const u=k/count, pick=(k+color)%2, tail=(k===count-1);
            const a=(.297+.211*sin(u*.5-.08))*(pick? .894:1.065);
            put(time+at,v,p,tail? .61:.252+u*.171,g*a,side+.05*pick,.088*(rnd()-.58),pick,depth);
            at+=.107-.039*u+.027*rnd();
          }
          g*=.81;lastRoll=time;
        }
        if(tune)side=.108;
      }
      if(v==='bell'&&p>79)g*=.79;
      const variation=beatVoice? .009:tune? .018:.024;
      const phrasing=.013*sin(time/beat/4+.063*round)+.008*sin(time/beat/2);
      time+=variation*(rnd()-.39)+(tune? .014:0)+phrasing;
      g*=sway[pulse]*(.941+.121*rnd());
      put(time,v,p,length,g*(cave? .795:1),side,bend,color,depth);
    }
    // A double booking of one string should sound like a single firmer note.
    events.sort((a,b)=>a[0]-b[0]||b[4]-a[4]);
    const booked=new Map(), clean=[];
    for(const event of events){
      const [t,v,p]=event,k=v+':'+p;
      const prev=booked.get(k);
      if(prev&&t-prev[0]<.038&&(v==='qin'||v==='lute'||v==='bell')){
        if(event[4]>prev[4]){prev[3]=event[3];prev[4]=event[4];prev[5]=event[5]}
        continue;
      }
      booked.set(k,event);
      clean.push(event);
    }
    const data={length:music.length/speed,ev:clean};
    if(sets.size>=32)sets.delete(sets.keys().next().value);
    sets.set(key,data);
    return data;
  }

  // Close-miked modal models, rendered once per pitch region. The bridge,
  // resonant wood and the transient share an excitation but decay separately.
  const sr=24000, table=Float32Array.from({length:16384},(_,i)=>Math.sin(i*Math.PI/8192));
  const sin=a=>table[(a*16384)&16383];
  const sampleBank=new Map();
  const patch={
    flute:[76,4.3,.59],xiao:[64,4.4,.65],bow:[64,4.68,.62],pad:[58,5.9,.41],
    qin:[67,3.32,.835],lute:[62,2.12,.87],bell:[76,4.15,.61],bass:[40,3.11,.84],
    drum:[48,.68,.795],wood:[56,.32,.56],sand:[62,.203,.34],wash:[63,1.84,.27],
    breath:[64,.274,.215]
  };
  function sample(ac,v,oct=0,color=0) {
    const id=v+oct+'.'+color;
    if(sampleBank.has(id))return sampleBank.get(id);
    const [key,dur,volume]=patch[v],hz=440*2**((key+oct-69)/12);
    const b=ac.createBuffer(1,Math.ceil(sr*dur),sr),a=b.getChannelData(0);
    const random=rng(key*609+22291+oct*91+color*1439);
    const wind=v==='flute'||v==='xiao', bowed=v==='bow'||v==='pad';
    const qin=v==='qin', bass=v==='bass',lute=v==='lute',deep=v==='xiao';
    // Recurrence in the phase/energy domain for a decaying resonance.
    function mode(f,v,t,phase=0,detune=0) {
      if(f>10500||Math.abs(v)<.001)return;
      const inc=f/sr, loss=Math.exp(-1/(sr*t)), bend=1-6/sr;
      const n=Math.min(a.length,Math.ceil(t*sr*7.2));
      for(let j=0;j<n;j++){
        a[j]+=v*sin(phase);phase+=inc*(1+detune);
        v*=loss;detune*=bend;
      }
    }
    function friction(at,span,hz,width,level,att=.002) {
      const r=Math.exp(-Math.PI*width/sr),sn=sin(hz/sr)*r,cs=sin(.25+hz/sr)*r;
      const drive=Math.sqrt(6*(1-r*r)),n=Math.min(a.length,Math.ceil((at+span)*sr));
      const from=Math.round(sr*at),rise=Math.max(1,att*sr),loss=Math.exp(-5.8/(span*sr));
      let x=0,y=0;
      for(let i=from;i<n;i++){
        const z=x;x=x*cs-y*sn+(random()*2-1)*drive;y=z*sn+y*cs;
        a[i]+=y*level*Math.min(1,(i-from)/rise);level*=loss;
      }
    }
    if(qin||lute||bass){
      // A plucked string, bridge and soundboard exchange energy. The pick
      // point and the decay of each partial change with sounding length.
      const reg=clamp((hz-184)/570,0,1);
      const touch=(qin?(color? .197:.143):lute?(color? .26:.178):.224)+.037*reg;
      const base=(qin? .681:lute? .365:.498)*(1.09-.27*reg);
      for(let h=1;h<=18;h++){
        const f=hz*h*Math.sqrt(1+(qin? .000095:bass? .00018:.00017)*(h*h-1));
        const mag=sin(.5*touch*h)/Math.pow(h,bass?1.32:qin? .923:.86);
        const body=.7+.54/(1+((f-(bass?238:651))/248)**2)+.25/(1+((f-1690)/540)**2);
        const decay=base/(.961+.149*h+.039*h*h);
        const strength=mag*body*(1+.055*random())/(1+(f/4080)**2), ph=.03*random();
        mode(f,strength,decay,ph,qin? .004:.006);
        if(h<=6)mode(f*(1.0018+.0013*random()),strength*.344,decay*1.19,ph+.071,.004);
      }
      const t=bass?251:qin?562:824;
      friction(0,.062,t*1.7,t*.72,bass? .058:.071,.0028);
      friction(.002,.043,3010,1800,bass? .008:.032,.0023);
      mode(t,.061,.032,.08);mode(t*.61,.054,.05,-.09);
      // Undamped neighbours respond weakly after the bridge strike.
      mode(hz*1.997,.047,qin? .833:.371,.31);
      mode(hz*.998,.072,qin? .942:.437,.21);
      if(qin){mode(hz*3.003,.029,.432,.423);mode(hz*1.502,.022,.498,.55)}
    }else if(wind||bowed){
      const ensemble=v==='pad', lead=v==='bow',reg=clamp((hz-221)/650,0,1);
      const levels=wind?(deep?[1,.527,.312,.166,.09,.065,.038]:[1,.547,.345,.173,.157,.09,.053])
                        :lead?[1,.746,.514,.387,.254,.169,.098,.073,.052,.041,.032,.018,.014]
                             :[1,.52,.294,.232,.144,.087,.062,.04];
      // A low lip jet favours the second partial. Different bore resonances
      // enter as the player moves into the upper register.
      const weights=levels.map((g,h)=>{
        const f=(h+1)*hz;
        const centre=wind?(deep?846:1240):1070;
        const body=.75+.49/(1+((f-centre)/386)**2)+.31/(1+((f-(wind?1870:2190))/503)**2);
        return g*body*(.948+.112*random())/(1+(f/(lead?3060:3670))**2);
      });
      const phases=weights.map(()=>random()*.51);
      let phi=0,air=0,lp=0,roll=0,pressure=0,edge=0,vib=0,flutter=0;
      const attack=ensemble? .238:lead?(color? .041:.089):color? .031:deep? .087:.069;
      const gainLoss=Math.exp(-.097/sr),transLoss=Math.exp(-1/(sr*.081));
      let env=1,trans=1;
      const rate=wind?4.72:lead?5.43:4.32;
      const phase1=random(),phase2=random();
      for(let j=0;j<a.length;j++){
        const t=j/sr,n=random()*2-1;
        lp+=.36*(n-lp);air+=.092*(lp-air);
        roll+=.008*(n-roll);pressure+=.00073*(roll-pressure);
        const onset=Math.min(1,t/attack);
        vib+=(rate+.44*sin(.68*t+phase1)+.33*sin(1.84*t+phase2)+pressure*4)/sr;
        const vn=sin(vib)*Math.min(1,Math.max(0,(t-.145)*3.26));
        const delta=(wind? .0024:lead? .0052:.00175)*vn + .00158*sin(1.15*t+phase1)
                    + .00084*sin(2.81*t+phase2)+.033*pressure;
        phi+=hz/sr*(1+delta-(ensemble? .001:color? .003:.014)*trans);
        const intensity=.834+.067*vn+.089*sin(t*.83+.036)+.05*sin(t*1.78+.21)+pressure*1.9;
        const bite=(.986+.17*vn+.22*sin(t*2.03+phase1)+.153*sin(t*3.86+phase2)+.77*roll)
                 *(1-(color? .21:.52)*trans);
        let tone=0,shimmer=.009*sin(.64*t+phase2)+.018*roll;
        for(let h=0;h<weights.length;h++)
          tone+=weights[h]*(h?bite:1)*sin(phi*(h+1)+phases[h]+h*shimmer);
        if(ensemble){
          tone+=.62*sin(phi*1.0044+.11)+.52*sin(phi*.9941+.16)+.411*sin(phi*.9981+.47);
          tone+=.26*sin(phi*2.008+.05)+.29*sin(phi*1.989+.24);
        }else if(lead){
          tone+=.14*sin(phi*1.0014+.22+.01*sin(t*1.71));
          tone+=(lp-air)*(.163+.25*trans)*(.95+.62*sin(phi))+.23*roll;
        }else{
          // Turbulent air before stable pitch, plus a pressure-sensitive
          // membrane rattle in the upper octave of the transverse flute.
          flutter+=.068*(n-flutter);
          const jet=(lp-air)*(deep? .32:.217)+roll*.39;
          tone+=jet*(1.08+.47*sin(phi*2))+.172*sin(phi*2.006+.127)*trans;
          if(!deep)tone+=sin(3*phi+flutter*.119)*(.058+.147*reg)*bite;
        }
        edge+=(tone-edge)*(ensemble? .273:lead? .46:deep? .49:.593);
        a[j]=edge*onset*onset*(3-2*onset)*env*intensity;
        trans*=transLoss;env*=gainLoss;
      }
      if(!ensemble){
        friction(.001,wind? .215:.141,wind?1590:1280,wind?945:730,color? .034:wind? .142:.122,.022);
        if(wind)friction(.006,.267,638,339,color? .022:.097,.031);
      }
    }else if(v==='bell'){
      for(const [n,g,t] of [[1,1,.582],[2.015,.433,.39],[2.736,.209,.222],[4.21,.134,.109],[5.43,.11,.107],[6.81,.082,.073]])
        mode(hz*n,g,t,.08,.0007);
      mode(hz*.997,.39,.87,.213);mode(hz*2.011,.16,.41,.11);
      friction(0,.058,1920,1020,.112,.0034);
    }else if(v==='drum'){
      // Membrane modes (centre and edge strikes), a yielding head and a dry stick.
      const root=color?109:83;
      for(const [r,g,t] of [[1,1,.129],[1.59,.58,.081],[2.14,.36,.062],[2.3,.33,.05],[2.68,.226,.089],[3.64,.14,.043]]){
        let ph=0,mag=color&&r===1? .61:g,p=.69*root/sr;
        const drop=Math.exp(-1/(sr*.019)),loss=Math.exp(-1/(sr*t));
        for(let j=0;j<a.length;j++){
          a[j]+=sin(ph)*mag;mag*=loss;ph+=(root/sr+p)*r;p*=drop;
        }
      }
      friction(0,.066,color?1550:1090,859,color? .385:.253,.0032);
      friction(.003,.134,494,233,.182,.004);
      mode(412,.16,.063,.074,-.004);
    }else if(v==='wood'){
      const f=color?734:591;
      mode(f,1,.037);mode(f*1.83,.52,.023);mode(f*3.59,.31,.015);
      friction(.0004,.047,1570,1040,.425,.003);
    }else if(v==='breath'){
      friction(0,.273,1230,788,.72,.093);friction(.031,.237,2307,1204,.51,.093);
    }else if(v==='wash'){
      for(let j=0;j<25;j++)mode(1050+random()*5970,.079,.128+random()*.22,random());
      friction(.002,1.78,5510,3240,.53,.023);friction(.002,1.04,2160,1320,.319,.016);
    }else{
      for(let j=0;j<9;j++)
        friction(.003+random()*.085,.089,3480+random()*3440,2230,.19,.007);
    }
    let hi=0,last=0;
    const atk=qin||lute?(color? .009:.0068):v==='drum'? .006:bass? .011:v==='bell'? .013:.0045;
    for(let j=0;j<a.length;j++){
      last+=(a[j]-last)*(bass? .408:lute||qin? .667:.84);
      a[j]=last*Math.min(1,j/(sr*atk),(a.length-j)/(sr*.038));
      hi=Math.max(hi,Math.abs(a[j]));
    }
    const adj=volume/Math.max(.005,hi);
    for(let j=0;j<a.length;j++)a[j]*=adj;
    sampleBank.set(id,b);return b;
  }
  function room(ac) {
    const random=rng(79),rate=ac.sampleRate,ir=ac.createBuffer(2,Math.floor(rate*2.12),rate);
    for(let ch=0;ch<2;ch++){
      const a=ir.getChannelData(ch);
      let filtered=0;
      for(let i=0;i<a.length;i++){
        const sec=i/rate;
        filtered+=(random()*2-1-filtered)*.452;
        a[i]=filtered*.018*Math.sqrt(32000/rate)*Math.min(1,Math.max(0,(sec-.02)/.055))*Math.exp(-sec*3.19);
      }
      a[Math.round((.036+ch*.012)*rate)]+=.152;
      a[Math.round((.083-ch*.015)*rate)]-=.127;
      a[Math.round((.124+ch*.014)*rate)]+=.072;
    }
    return ir;
  }
  function mixer(ac) {
    const out=ac.createGain(),dry=ac.createGain(),wet=ac.createConvolver(),pan=new Map();
    const high=ac.createBiquadFilter(),low=ac.createBiquadFilter();
    high.type='highpass';high.frequency.value=40;high.Q.value=.52;
    low.type='lowpass';low.frequency.value=6610;low.Q.value=.56;
    wet.normalize=false;wet.buffer=room(ac);
    dry.connect(high);wet.connect(high);high.connect(low);low.connect(out);out.connect(ac.destination);
    const stages=new Map();
    function stage(depth) {
      if(!stages.has(depth)){
        const send=ac.createGain(),pre=ac.createDelay(.25),head=ac.createGain();
        send.gain.value=depth===1?1.29:depth===2?1.81:depth===-1? .71:1.05;
        pre.delayTime.value=depth===2? .119:depth===1? .042:.009;
        head.connect(dry);head.connect(pre);pre.connect(send);send.connect(wet);
        stages.set(depth,head);
      }
      return stages.get(depth);
    }
    function lane(p,depth) {
      const k=Math.round(p*8)+depth*32;
      if(!pan.has(k)){
        const side=ac.createStereoPanner();side.pan.value=(k-depth*32)/8;
        side.connect(stage(depth));pan.set(k,side);
      }
      return pan.get(k);
    }
    return {ac,out,lane,stage};
  }

  const gainScale=.512;
  function soundNote(mix,channel,base,e,live) {
    const [offset,v,p,len,g,side,scoop,color,depth]=e,ac=mix.ac;
    const a=ac.createBufferSource(),amp=ac.createGain(),start=base+offset;
    const bowed=v==='bow', wind=v==='flute'||v==='xiao', pluck=v==='qin'||v==='lute';
    const singing=bowed||wind;
    const oct=(singing||pluck||v==='bell')?clamp(Math.round((p-patch[v][0])/10)*10,-10,10):0;
    const speed=2**((p-patch[v][0]-oct)/12);
    a.buffer=sample(ac,v,oct,color);
    const dur=Math.min(len,a.buffer.duration/speed*.986),human=sin(13.173*offset+p*.719);
    a.playbackRate.value=speed;
    // The player's pitch gesture is in seconds, independent of sample tuning.
    if(singing||pluck||v==='pad'||v==='bell'){
      const bend=new Float32Array(33),pressure=v==='qin' && dur>.42 && g>.28;
      const pos=sin(offset*3.31+p*.1418);
      for(let k=0;k<bend.length;k++){
        const u=k/(bend.length-1),t=u*dur;
        const attack=Math.max(0,1-t/(bowed? .123:wind? .076:.098));
        let cents=human*(v==='pad'?4.2:1.9)+100*scoop*attack*attack;
        if(pressure){
          const slope=Math.sin(Math.PI*clamp((t-.074)/.286,0,1));
          cents+=(pos>.36?44:17)*slope*slope+5.7*sin(4.71*t)*Math.min(1,t*5);
          if(pos>.65)cents+=32*Math.sin(Math.PI*u);
        }else if(v==='lute')cents+=11*Math.max(0,1-t/.053);
        if(singing){
          const vibrato=(bowed?12.2:8.9)+human*4.1;
          cents+=(vibrato*sin((4.67+pos*.57)*t+.23*pos)+3.7*pos)*clamp((t-.113)*3.48,0,1);
          cents-=(v==='xiao'?31:wind?19:10)*Math.max(0,(u-.79)/.21)**2;
        }
        bend[k]=cents;
      }
      a.detune.setValueCurveAtTime(bend,start,dur);
    }
    const level=g*gainScale*(singing?1.061:1)*clamp(1.05-(p-64)*.009,.772,1.033);
    let release=Math.min(dur*.42,bowed||v==='pad'? .29:wind? .237:pluck? .192:.089);
    const edge=start+dur-release;
    amp.gain.setValueAtTime(level*(singing? .691:1),start);
    if(singing){
      amp.gain.linearRampToValueAtTime(level*(1.154+.087*human),start+(.31+.135*human)*dur);
      amp.gain.linearRampToValueAtTime(level*(.938+.07*human),edge);
    }else amp.gain.setValueAtTime(level,edge);
    amp.gain.linearRampToValueAtTime(level*.34,edge+release*.57);
    amp.gain.linearRampToValueAtTime(0,start+dur);
    const feed=live ? channel.pan(side) : mix.lane(side,depth);
    a.connect(amp);amp.connect(feed);
    if(live){
      const nodes=channel.nodes;
      nodes.add(a);
      a.onended=()=>{nodes.delete(a);a.disconnect();amp.disconnect()};
    }
    a.start(start);a.stop(start+dur+.005);
  }
  const valid=n=>Number.isInteger(n)&&n>=0&&n<scores.length;
  async function render(id,seconds=16,sampleRate=32000,room=0,round=0) {
    if(!valid(id))throw new RangeError('未知曲目');
    const length=clamp(+seconds||16,.25,240),rate=clamp(Math.round(+sampleRate||32000),16000,96000);
    const ac=new OfflineAudioContext(2,Math.ceil(length*rate),rate),m=mixer(ac);
    const vol=m.out.gain;
    vol.setValueAtTime(0,0);vol.linearRampToValueAtTime(1,Math.min(.24,length*.25));
    vol.setValueAtTime(1,Math.max(length*.6,length-.57));vol.linearRampToValueAtTime(0,length);
    for(let t=0,cycle=round&3;t<length;cycle++) {
      const music=perform(id,cycle,room>=12&&room<=14&&Number.isInteger(room)?room:0);
      for(const e of music.ev){
        if(t+e[0]>=length)break;
        soundNote(m,null,t,e,false);
      }
      t+=music.length;
    }
    return ac.startRendering();
  }


  // A short scheduling horizon keeps hundreds of notes out of the live graph.
  // Each cue has its own fader, so changing scenes never splices a buffer.
  const album=typeof document!=='undefined'&&document.documentElement?.dataset?.player==='album';
  const pref=album?'taodeng.YX.album.':'taodeng.YX.score.';
  function read(k,def) {
    try{const v=localStorage.getItem(pref+k);return v===null?def:Number(v)}catch(_){return def}
  }
  function save(k,v){try{localStorage.setItem(pref+k,String(v))}catch(_){}}
  let enabled=!!read('on',1), volume=clamp(read('volume',38)||0,0,100);
  let previewId=null, desired=14, arrangement=0, last={}, focus=true;
  let mix=null,active=null, target=-1, paused=-1, noticed=false, changing=false;
  const tails=new Set();
  function channel(id,now,cycle=0) {
    const fader=mix.ac.createGain(), lanes=new Map(), nodes=new Set();
    fader.connect(mix.stage(arrangement===12?1:arrangement===13?2:arrangement===14?-1:0));fader.gain.value=0;
    fader.gain.setValueAtTime(0,now);
    fader.gain.linearRampToValueAtTime(1,now+(active?.id>=0? .94:.38));
    function pan(side) {
      const k=Math.round(side*8);
      if(!lanes.has(k)){
        const p=mix.ac.createStereoPanner();
        p.pan.value=k/8;p.connect(fader);lanes.set(k,p);
      }
      return lanes.get(k);
    }
    return {id,cycle,fader,pan,nodes,lanes,arrangement,music:perform(id,cycle,arrangement),pos:0,base:now+.065};
  }
  function remove(c) {
    if(!c)return;
    for(const node of c.nodes){
      node.onended=null;
      try {node.stop();node.disconnect()}catch(_){}
    }
    c.nodes.clear();
    for(const p of c.lanes.values())p.disconnect();
    c.fader.disconnect();tails.delete(c);
  }
  function crossfade(id,t) {
    if(active){
      // Repeated rapid track selections must still leave a short release for
      // older tails. Disconnecting an audible node here produces a hard click.
      if(tails.size>=2)for(const old of tails){
        if(old.until<=t+.035)continue;
        const gain=old.fader.gain,from=gain.value;
        gain.cancelScheduledValues(t);
        gain.setValueAtTime(from,t);
        gain.linearRampToValueAtTime(0,t+.024);
        old.until=t+.031;
        break;
      }
      const c=active, param=c.fader.gain;
      const v=param.value;
      param.cancelScheduledValues(t);
      param.setValueAtTime(v,t);
      param.linearRampToValueAtTime(0,t+.82);
      c.until=t+.85;tails.add(c);
    }
    active=channel(id,t);changing=false;
  }
  function pump(c,t) {
    if(!c)return;
    if(t-c.base>c.music.length*2)c.base=t+.05;
    const until=t+.38;
    while(true) {
      if(c.pos>=c.music.ev.length) {
        if(c.base+c.music.length>until)break;
        c.base+=c.music.length;
        c.music=perform(c.id,++c.cycle,c.arrangement);c.pos=0;
      }
      const e=c.music.ev[c.pos], on=c.base+e[0];
      if(on>until)break;
      c.pos++;
      if(on>t-.04)soundNote(mix,c,c.base,e,true);
    }
  }
  function level(v,now,delay) {
    if(target===v)return;
    target=v;
    const amp=mix.out.gain;
    amp.cancelScheduledValues(now);
    amp.setTargetAtTime(v,now,delay);
  }
  function sync() {
    if(!mix||mix.ac.state!=='running')return;
    const t=mix.ac.currentTime;
    for(const c of tails)if(c.until<=t)remove(c);
    const allow=focus&&enabled&&volume>0&&last.on!==false&&!last.local;
    if(!allow) {
      level(0,t,last.local? .034:.009);
      if(paused<0)paused=t;
      return;
    }
    if(paused>=0){
      if(active)active.base+=t-paused;
      paused=-1;
    }
    if(!active||active.id!==desired||active.arrangement!==arrangement||changing)crossfade(desired,t);
    const soft=last.menu&&last.menu!=='score';
    const battle=!last.menu&&(desired===13||arrangement===14);
    level(volume*.01*(soft? .48:battle? .82:1),t,soft? .074:.114);
    pump(active,t);
  }
  function showFocus() {
    focus=!document.hidden&&document.hasFocus();
    sync();
  }
  function unlock() {
    if(!enabled)return;
    try{
      if(!mix||mix.ac.state==='closed'){
        const Context=window.AudioContext||window.webkitAudioContext;
        if(!Context)return;
        mix=mixer(new Context({latencyHint:'playback'}));
        mix.out.gain.value=0;target=-1;active=null;paused=-1;tails.clear();
      }
      if(!noticed){
        noticed=true;focus=!document.hidden&&document.hasFocus();
        window.addEventListener('blur',()=>{focus=false;sync()});
        window.addEventListener('pagehide',()=>{focus=false;sync()});
        window.addEventListener('pageshow',showFocus);
        window.addEventListener('focus',showFocus);
        document.addEventListener('visibilitychange',showFocus);
      }
      if(mix.ac.state==='suspended'||mix.ac.state==='interrupted')mix.ac.resume()?.then(sync).catch(()=>{});
    }catch(_){mix=null}
  }
  function update(state={}) {
    if(last.menu==='score'&&state.menu!=='score')previewId=null;
    last={...state};
    const r=state.room,z=state.zone;
    arrangement=previewId===null&&!state.title&&(r===12||r===13||r===14)?r:0;
    desired=previewId??(state.title?14:arrangement?(valid(z)&&z<12?z:0):r===3||r===5||r===9?13:state.festival?15:r===4?12:valid(z)&&z<12?z:0);
    sync();
  }
  function preview(id) {
    if(id!=null&&!valid(id))return;
    previewId=id??null;
    if(previewId!==null&&active?.id===previewId)changing=true;
    unlock();update(last);
  }
  function setEnabled(on) {
    enabled=!!on;save('on',Number(enabled));
    if(enabled)unlock();sync();
  }
  function setVolume(v) {
    volume=clamp(Math.round(+v||0),0,100);save('volume',volume);
    if(volume&&last.on!==false)unlock();
    sync();
  }
  // Spread timbre construction over idle slices during the title screen.
  if(typeof window.requestIdleCallback==='function'&&typeof window.AudioBuffer==='function'){
    const todo=['pad','flute','bass','qin','bow','lute','drum','wood','sand','bell','wash','xiao','breath'].map(v=>[v]);
    for(const v of ['flute','lute','qin','xiao','bow','bell']){
      if(v!=='bell')todo.push([v,0,1]);
      for(const oct of [-10,10]){todo.push([v,oct]);if(v!=='bell')todo.push([v,oct,1])}
    }
    todo.push(['wood',0,1],['drum',0,1]);
    const idleBank={createBuffer:(numberOfChannels,length,sampleRate)=>new window.AudioBuffer({numberOfChannels,length,sampleRate})};
    function prepare() {
      if(!todo.length||!enabled||volume===0)return;
      try{sample(idleBank,...todo.shift())}catch(_){return}
      if(todo.length)window.requestIdleCallback(prepare);
    }
    window.requestIdleCallback(prepare);
  }
  window.Score={
    tracks,unlock,update,render,preview,setEnabled,setVolume,
    get volume(){return volume},get enabled(){return enabled},
    get current(){return desired},get arrangement(){return arrangement},get previewId(){return previewId},
    get elapsed(){
      if(!active||active.id!==desired)return 0;
      const t=(paused<0?mix.ac.currentTime:paused)-active.base;
      return t<0&&(active.cycle>0)?t+active.music.length:Math.max(0,t);
    },
    get playing(){return !!active&&target>0&&mix?.ac.state==='running'}
  };
})();

