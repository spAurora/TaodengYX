/* 桃灯夜行 · 技能与暴击。干声和材料振动在本机合成，共用 SFX 的限幅和静音。 */
;(() => {
  'use strict';
  const legacy = [
    ['wind','wind','water','light'], ['fire','fire','shadow','thunder'],
    ['wind','wind','ice','light'], ['light','earth','fire','earth']
  ];
  const elements = ['ice','thunder','fire','wind','light','shadow','earth','water'];
  const moves = ['fan','line','nova','sky','frost','arc','vortex','wave','trap','lunge','buff','melee','shot'];
  const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
  function read(e) {
    const id=clamp((e.id??e.i??0)|0,0,127),job=clamp(e.job|0,0,3);
    const type=moves.includes(e.type)?e.type:e.type==='rain'?'sky':e.type==='dash'?'lunge':'line';
    const element=elements.includes(e.element)?e.element:type==='frost'?'ice':type==='arc'?'thunder':legacy[job][id]||'wind';
    const dur=clamp(Number(e.dur||e.span)||.68,.21,1.65);
    const count=clamp(e.count|0,1,16);
    const dir=e.dir<0?-1:1;
    return {job,id,type,element,count,dur,dir};
  }

  // The cold sheet flexes and then breaks. Its bending waves travel at
  // different speeds so the high end of each crack arrives first.
  function material(a) {
    const {band,thud,snap,metal,flecks,raw,rand,rate}=a;
    function bend(at,sec,f0,f1,level,loss=4.4,attack=.0014) {
      const start=Math.max(0,Math.floor(at*rate)),n=Math.ceil(sec*rate);
      const k=Math.exp(Math.log(f1/f0)/n),decay=Math.exp(-loss/n);
      let phase=0,hz=f0*(2*Math.PI/rate),v=level;
      for(let j=0;j<n&&start+j<raw.length;j++){
        raw[start+j]+=v*Math.sin(phase)*Math.min(1,j/(attack*rate),(n-j)/100);
        v*=decay;phase+=hz;hz*=k;
      }
    }
    function glass(at,f,g,len) {
      // A thin, irregular fragment has three independent bending modes.
      for(const [r,m,d] of [[1,1,1],[1.726,.61,.59],[2.39,.28,.46]]){
        const hz=f*r*(.984+rand()*.032);
        band(at,len*d,hz,hz*.9981,3+r*.91,g*m,.0015,true);
      }
      band(at,.029,f*1.8,f*.78,1330,g*.48,.0008);
    }
    function shards(at,span,n,scale,level) {
      for(let i=0;i<n;i++){
        const u=(i+rand()*.93)/n;
        const f=(933+rand()*1840)*scale;
        glass(at+u*span,f,level*(1-.79*u)*(.61+rand()*.61),.082+rand()*.121);
      }
    }
    function crack(at,f,g) {
      band(at,.031,3250*f,560,1490,g*.48,.00065);
      band(at+.002,.103,937*f,221,221,g*.27,.002);
      bend(at,.128,1450*f,184*f,g*.41,3.35);
      bend(at+.002,.152,2110*f,302*f,g*.195,3.18);
      for(let j=0;j<4;j++)snap(at+.009+rand()*.049,962+rand()*1980,g*(.069+.15*rand()));
    }
    function current(at,span,level,rise) {
      // Short irregular reignitions, with a moving band of ionised air.
      // Discharge density grows, then drops suddenly at the target.
      const n=Math.max(6,Math.ceil(span*129));
      for(let i=0;i<n;i++){
        const u=(i+rand()*.78)/n,t=at+span*u;
        const f=(rise?(.52+u):1.44-.62*u)*(1540+1820*rand());
        const g=level*(rise? .24+.73*u:1-.75*u)*(.53+.61*rand());
        band(t,.007+.021*rand(),f,f*.83,1290,g*.71,.00038);
        bend(t,.005+rand()*.013,f*.69,f*(.52+rand()),g*.41,3.3,.00039);
      }
      // A chattering spark gap with unequal half cycles rather than a pitched buzz.
      let t=at;
      while(t<at+span){
        const h=(t-at)/span,env=(rise? .18+.78*h:1-.51*h)*level;
        const f=1940+rand()*2440;
        band(t,.006+rand()*.009,f,f*.74,1360,env*.42,.00021);
        band(t+.00068,.008,f*.35,f*.45,622,env*.28,.00027);
        t+=.0015+rand()*.0043;
      }
      band(at,span,rise?1410:2840,rise?3450:1640,768,level*.36,rise?span*.73:.0024);
    }
    function bubbles(at,span,n,g) {
      for(let i=0;i<n;i++){
        const t=at+rand()*span, f=279+rand()*1087;
        bend(t,.061+rand()*.058,f,f*(1.24+rand()*.61),g*(.42+rand()*.56),4.7,.0027);
        band(t,.056,2130,814,1150,g*.44,.002);
      }
    }
    return {band,thud,snap,metal,flecks,rand,bend,glass,shards,crack,current,bubbles};
  }

  function windup(a,job,type,element) {
    const {band,thud,snap,metal,flecks,bend,glass,current,bubbles}=material(a);
    // The first 60 ms distinguish blade, folding talisman, bow and bare hand.
    if(job===0){
      band(0,.184,3510,439,780,.423,.028);
      metal(.021,.209,1350,.261);thud(.036,.121,261,.387);
    }else if(job===1){
      snap(.001,1960,.316);snap(.028,3130,.363);
      band(.009,.131,1740,3830,1490,.226,.036);flecks(.023,.112,17,.175);
    }else if(job===2){
      band(0,.183,520,186,14,.466,.002,true);
      bend(.003,.152,318,119,.351);snap(.008,3080,.445);
      band(.012,.123,3620,910,917,.246,.012);
    }else{
      band(0,.173,2180,165,517,.386,.027);
      thud(.026,.121,266,.757);snap(.027,842,.341);
    }
    switch(type) {
      case 'fan':
        for(const t of [.026,.061,.099])band(t,.141,3086,511,467,.216,.016);
        break;
      case 'sky':
        band(.005,.308,327,2370,686,.306,.154);
        band(.111,.277,2810,356,913,.29,.063);break;
      case 'nova':case 'wave':
        band(.012,.303,1353,178,358,.362,.074);
        thud(.084,.283,168,.61);break;
      case 'frost':
        bend(.016,.204,214,657,.25,2.85,.037);
        band(.068,.189,2421,332,851,.193,.059);break;
      case 'arc':
        bend(.02,.117,157,1089,.188,1.34,.024);break;
      case 'vortex':
        for(const t of [.013,.124,.217])band(t,.221,2240,213,410,.314,.032);
        break;
      case 'trap':
        snap(.044,1313,.342);snap(.117,1010,.481);thud(.115,.165,228,.62);break;
      case 'lunge':case 'melee':
        band(.012,.17,3628,284,830,.441,.036);thud(.044,.2,174,.53);break;
      case 'buff':
        band(.047,.354,155,1084,172,.34,.185);
        glass(.123,837,.187,.294);break;
      default:
        band(.015,.211,414,3240,433,.33,.061);
    }
    switch(element) {
      case 'ice':
        band(.038,.252,331,2140,893,.228,.116);
        glass(.071,1273,.231,.184);glass(.108,1832,.178,.208);
        bend(.094,.16,1024,243,.251);break;
      case 'thunder':
        current(.014,.145,.67,true);
        snap(.155,2470,.503);band(.162,.19,1630,412,320,.23);break;
      case 'wind':
        band(.027,.259,3300,394,803,.408,.068);
        band(.037,.148,1183,291,193,.297,.022);break;
      case 'fire':
        band(.041,.272,110,529,226,.407,.066);
        flecks(.079,.243,23,.286);break;
      case 'water':
        bubbles(.033,.149,6,.271);
        band(.042,.315,483,2016,823,.249,.105);break;
      case 'light':
        metal(.058,.284,1194,.263);glass(.128,1949,.17,.197);break;
      case 'shadow':
        band(.014,.357,134,732,156,.42,.166);
        bend(.094,.193,391,117,.317,2,.062);break;
      case 'earth':
        thud(.071,.237,172,.704);
        for(const t of [.08,.126,.159])snap(t,867,.278);break;
    }
  }

  function impactBody(a,type,element,part) {
    const {band,thud,snap,metal,flecks,rand,bend,glass,shards,crack,current,bubbles}=material(a);
    const first=part===0||part===3, last=part>=2;
    const mass=last?1.1:first? .923:.736;
    if(type==='buff'){
      band(.001,.42,167,1870,384,.364,.19);
      glass(.083,899,.293,.294);glass(.161,1361,.167,.244);
      if(element==='water')bubbles(.006,.24,8,.192);
      else if(element==='light')glass(.028,1536,.24,.27);
      else if(element==='earth')thud(.014,.274,181,.336);
      else if(element==='fire')flecks(.021,.309,27,.174);
      else if(element==='shadow')bend(.011,.318,314,93,.318,2,.072);
      else band(.016,.293,1911,566,690,.233,.054);
      return;
    }else if(type==='sky'){
      band(0,.119,3721,213,488,.568,.027);
      thud(.024,.238,195,.78);
    }else if(type==='fan'||type==='vortex'){
      band(.008,.184,1610,570,491,.243,.029);
      band(.074,.167,2910,490,771,.203,.016);
    }else if(type==='line'||type==='lunge'||type==='shot'){
      snap(.001,2140,.39);band(.004,.128,2180,311,866,.27,.007);
    }else if(type==='trap'||type==='melee'){
      thud(.002,.145,255,.59);snap(.003,1570,.341);
    }else if(type==='wave'||type==='nova'){
      band(.004,.272,175,524,211,.321,.097);
      thud(.013,.316,159,.659);
    }
    switch(element) {
      case 'ice': {
        // Break through a sheet, lift its ridges, then let the broken faces fall.
        if(first){
          thud(.009,.233,151,.87);
          crack(.001,.78,.876);crack(.032,1.23,.513);
          band(.005,.37,360,78,132,.47,.035);
        }
        if(!first||!last){
          const f=first? .84:last?1.21:1.03;
          for(let i=0;i<3;i++){
            const t=(first? .041:0)+[0,.033,.074][i];
            band(t,.102,622,2594,743,.31,.022);
            glass(t+.004,(1291+i*431)*f,.57-i*.035,.226);
            bend(t,.072,(391+86*i)*f,(827+111*i)*f,.18);
            thud(t+.008,.102,235+i*46,.38-i*.071);
          }
        }
        if(last){
          crack(.017,1.16,.874);thud(.025,.324,156,1.039);
          thud(.11,.19,213,.42);
          shards(.06,.361,23,.937,.371);
          band(.084,.361,2370,440,793,.248,.016);
        }else shards(.037,.194,10,1.02,.31);
        break;
      }
      case 'thunder': {
        // A noisy filament leaps to each target. Only the last jump gets thunder.
        current(.001,first? .114:.089,.839,false);
        snap(.002,3410,.52);snap(.016,2140,.416);
        bend(.001,.053,first?1830:1140,last?343:721,.265,3.3,.0008);
        band(.001,.091,1310,511,348,.37,.003);
        thud(.005,.113,243,.446*mass);
        if(!last){
          current(.065,.055,.441,true);
          bend(.049,.068,918,2187,.113,1.49,.02);
        }else{
          current(.056,.132,.531,false);snap(.058,2210,.434);
          thud(.031,.375,148,1.087);thud(.106,.291,113,.47);
          band(.053,.434,371,98,229,.451,.036);
          band(.112,.289,2640,588,649,.141,.019);
        }
        break;
      }
      case 'fire':
        thud(.009,.301,178,.984*mass);snap(.002,2318,.377);
        band(.002,.302,1108,162,391,.527,.016);
        band(.017,.309,381,1847,837,.273,.055);
        flecks(.017,last? .413:.24,last?36:18,.339);
        if(last)thud(.083,.277,143,.492);
        break;
      case 'wind':
        band(0,.183,3100,291,512,.588,.017);
        band(.021,.244,1421,153,242,.456,.025);
        thud(.015,.168,252,.933*mass);snap(.014,2321,.439);
        if(last)band(.069,.241,3814,169,841,.269,.024);
        break;
      case 'light':
        metal(.005,last? .414:.252,1238,.473);
        glass(.031,1834,.331,.254);thud(.004,.213,256,.907*mass);
        band(.018,.297,443,2381,916,.283,.065);
        if(last)flecks(.021,.261,22,.279);
        break;
      case 'shadow':
        band(0,.251,1319,210,288,.459,.045);
        bend(.004,.228,313,56,.696,2.83,.012);
        thud(.037,.285,147,.952*mass);
        band(.063,.228,221,740,218,.402,.117);
        snap(.014,1390,.397);if(last)thud(.173,.248,125,.46);
        break;
      case 'earth':
        thud(.002,.287,142,1.133*mass);
        snap(.001,1231,.561);band(.007,.337,673,129,333,.52,.007);
        for(let i=0;i<(last?14:6);i++){
          const t=rand()*(last? .236:.123);
          snap(t+.02,570+rand()*1480,.308*(1-t*2));
          thud(t+.033,.113,224+rand()*229,.216);
        }
        break;
      case 'water':
        thud(.003,.204,221,.852*mass);
        band(.008,.27,1946,513,1313,.441,.017);
        band(.017,.286,291,1975,566,.37,.061);
        bubbles(.021,last? .311:.175,last?12:6,.309);
        if(last)band(.109,.229,1637,312,593,.251,.052);
        break;
    }
  }

  function finish(a,big) {
    const {band,thud,snap,metal,flecks,bend,shards}=material(a);
    // 煞 is a short cross-cut. 杀 adds a separated second stroke, shell and dust.
    band(.001,.144,3510,284,623,.631,.013);
    snap(.001,2590,.782);bend(.003,.088,1008,131,.579);
    thud(.006,.251,219,1.175);metal(.01,big? .216:.29,1321,.613);
    band(.009,.079,3188,1633,1313,.49,.003);
    metal(.047,.186,2019,.231);flecks(.026,.158,22,.286);
    band(.027,.223,1283,223,431,.399,.015);
    if(!big){
      flecks(.014,.184,16,.328);
      band(.063,.196,381,120,136,.307,.018);return;
    }
    band(.033,.169,243,1940,412,.393,.048);
    snap(.089,1579,.786);metal(.092,.461,789,.593);
    thud(.094,.48,145,1.47);thud(.141,.379,117,.672);
    bend(.089,.193,468,68,.674,3.71);
    band(.094,.426,1118,88,234,.523,.017);
    shards(.116,.275,16,.86,.254);
    band(.207,.437,294,87,106,.264,.05);
    flecks(.116,.416,31,.262);
  }
  // 檐铃引电。起阵的一声铜铃与三声不同音高的离弦声共享泛音。
  // 爆裂由弹体接触独立触发，留出不同距离产生的飞行时间。
  function volt(action,k=0,dir=1) {
    if(!window.SFX?.patch)return;
    const charge=action==='charge',burst=action==='burst';
    const side=dir<0?-1:1;
    window.SFX.patch({
      slot:burst?'impact':'spell',key:'bellOrb24/'+action,
      shape:charge?[.61,.204,.05,2]:burst?[.46,.224,.025,2]:[.342,.158,.05,2],
      pitch:charge?1:burst?[1.08,1,.91][k]:[1,1.12246,1.33484][k],
      level:charge?.94:burst?(k===2?1:.88):.82,
      from:side*(burst?.46:-.08),to:side*(charge?.11:burst?.23:.49),sweep:charge?.19:burst?.11:.124,
      build:a=>{
        const {band,metal,bend,snap,current,thud,flecks}=material(a);
        if(charge){
          metal(.003,.54,587,.49);
          band(.006,.55,1178,1171,2,.32,.002,true);
          bend(.02,.242,188,832,.28,1.84,.058);
          current(.027,.184,.26,true);
          for(let i=0;i<3;i++)metal(.041+i*.047,.22,[1175,1320,1568][i],.148);
        }else if(!burst){
          snap(0,3170,.33);
          bend(.004,.157,1870,280,.35,3.85,.005);
          metal(.005,.293,880,.34);
          band(.013,.219,2230,483,910,.38,.029);
          current(.001,.098,.28,false);
        }else{
          current(0,.094,.44,false);
          snap(.002,3710,.47);snap(.017,1901,.24);
          thud(.003,.29,202,1.04);
          bend(.004,.16,676,75,.58,3.72);
          band(.01,.297,1280,138,472,.45,.004);
          flecks(.034,.15,15,.25);
          metal(.058,.33,1175,.17);
          thud(.066,.358,109,.38);
        }
      }
    });
  }
  function cast(e={}) {
    if(!e||!window.SFX?.patch)return;
    const {job,id,type,element,dur,count,dir}=read(e);
    if(job===1&&id===5)return volt('charge',0,dir);
    const pitch=clamp(1.064-.105*dur+.012*(id%5-2),.865,1.124);
    const side=dir*(type==='arc'? .37:type==='fan'? .28:.17);
    window.SFX.patch({
      slot:'spell',key:job+'/'+type+'/'+element,shape:[.43,.208,.068,2],
      pitch,level:(id===0? .824:1)*(count>3? .938:1),
      from:-side,to:side,sweep:.113,
      build:a=>windup(a,job,type,element)
    });
  }
  function impact(e={},k=0) {
    if(!e||!window.SFX?.patch)return;
    const {job,id,type,element,count,dur,dir}=read(e);
    const i=clamp(k|0,0,count-1);
    const part=count===1?3:i===0?0:i===count-1?2:1;
    const last=part>=2, electric=element==='thunder',ice=element==='ice';
    const span=clamp(dur/count,.102,.33);
    const pos=count===1?0:i/(count-1);
    const bias=dir*(electric?(i%2?-1:1)*.49:ice? .317*(pos*2-1):.18);
    const pitch=clamp(1+(.014*((id+job)%5-2))+
      (electric?(.21*pos-.077+.049*(i%2)):ice? .14*pos-.04:.022*(i%3-1)),.86,1.239);
    window.SFX.patch({
      slot:'impact',key:type+'/'+element+'/'+part,shape:[last? .51:.296,.225,.042,2],
      pitch,level:(last?1:.904)*(type==='buff'? .618:1)*(id===0? .88:1),
      from:electric?-bias:bias,to:electric?bias*.43:ice?bias+dir*.132:0,
      sweep:Math.min(.132,span*(electric? .76:.67)),
      build:a=>impactBody(a,type,element,part)
    });
  }
  // A contact is one cached voice: a short break, a weapon-dependent body,
  // the material that yielded and (on a critical) a second, delayed accent.
  function contactBody(a,weapon,surface,grade) {
    const {band,thud,metal,flecks,bend,glass,shards,current,rand}=material(a);
    const {raw,rate}=a;
    const mode=(at,f,span,g,loss=4.7)=>bend(at,span,f,f*.992,g,loss,.00048);
    function split(at,hz,weight) {
      // A dry fracture, followed by the flexing face. Roll off quickly above the snap.
      band(at,.017,hz,hz*.66,1480,weight*.64,.00025);
      bend(at,.019,hz*1.24,hz*.36,weight*.69,3.9,.00024);
      band(at+.0012,.031,hz*.49,hz*.28,513,weight*.56,.00052);
    }
    const power=1+grade*.09;
    split(0,[3360,3130,2780,2590,2040][weapon],.94*power);
    // Separate the bass from the initial scrape so the crest does not mask it.
    bend(.005,.101,368,116,.58*power,4.8,.0014);
    switch(weapon) {
      case 0: // Edge then guard. Short steel modes are intentionally inharmonic.
        band(0,.142,3950,850,844,.44,.009);
        mode(.002,2047,.167,.24);mode(.003,3170,.134,.19);
        mode(.004,1386,.125,.2);
        band(.007,.099,1040,416,285,.38,.005);
        mode(.009,534,.083,.27);
        bend(.012,.069,1320,448,.36);
        split(.016,2920,.45);
        band(.021,.127,2380,3540,311,.21,.019);
        band(.015,.119,4390,1650,1512,.18,.007);
        break;
      case 1: // Folded paper tears open, followed by a ceramic chime.
        band(.001,.052,2990,1520,1280,.48,.002);
        for(let j=0;j<4;j++)split(.009+j*.005+rand()*.003,1720+rand()*1550,.29-j*.032);
        glass(.014,1250,.39,.171);
        bend(.009,.126,892,2310,.22,3.2);
        band(.023,.128,1420,3710,935,.31,.016);
        current(.012,.05,.17,true);
        break;
      case 2: // Hardwood splinters and an arrow shaft rings down in the target.
        mode(.002,813,.069,.54);mode(.002,1510,.061,.36);
        band(.004,.053,1960,511,480,.46,.001);
        split(.019,3150,.72);
        bend(.018,.119,433,280,.34);
        band(.011,.112,3660,1105,1210,.32,.008);
        flecks(.007,.102,18,.44);
        break;
      case 3: // Double palm slap and compact drum body.
        band(.001,.069,1980,641,1120,.58,.00051);
        bend(.003,.059,649,257,.49);
        split(.011,3060,.73);
        thud(.009,.141,188,.68);
        band(.016,.092,1230,345,480,.41,.0015);
        band(.008,.093,3470,690,1310,.29,.008);
        break;
      default: // Short, low-priority companion contact.
        band(.006,.066,1240,418,510,.34,.004);
        break;
    }
    switch(surface) {
      case 'ice':shards(.006,.081,7,.87,.43);glass(.015,1870,.4,.166);break;
      case 'plate':metal(.007,.153,1347,.48);split(.022,2360,.56);break;
      case 'spark':current(.008,.076,.39,false);break;
      case 'ash':band(.012,.115,1660,447,1180,.47,.003);flecks(.016,.094,17,.34);break;
      case 'thread':bend(.009,.109,1366,425,.37);mode(.021,1340,.12,.23);break;
      case 'pierce':band(.003,.089,4100,1608,780,.36,.007);split(.021,2250,.41);break;
    }
    if(grade){
      // A single bright crossing for a critical. The super critical splits a
      // second time 73 ms later with a lower, longer follow-through.
      band(.003,.132,3340,690,1270,.47,.012);
      split(.024,3540,.94);
      const edge=[2330,1810,1462,920,1220][weapon];
      mode(.025,edge,.139,.29);mode(.026,edge*1.78,.103,.19);
      band(.017,.139,2364,441,532,.41,.017);
      thud(.024,.186,223,.85);
      flecks(.026,.119,23,.41);
      if(grade===2){
        bend(.031,.055,415,1460,.36,1.1,.02);
        split(.073,3120,1.12);
        metal(.077,.215,edge*.7,.4);
        bend(.076,.23,294,74,1.03,4.6);
        band(.08,.185,2200,285,644,.56,.002);
        band(.079,.17,4180,772,1012,.28,.013);
        thud(.091,.244,137,.77);
        if(surface==='ice'||surface==='plate'||weapon===0)shards(.086,.175,13,.82,.33);
        else if(weapon===1){
          current(.082,.103,.48,false);
          glass(.112,1421,.28,.19);
        }else if(weapon===2){
          split(.094,2360,.78);
          band(.108,.183,1620,306,519,.35,.009);
          flecks(.086,.138,21,.35);
        }else{
          band(.086,.116,1330,310,733,.47,.008);
          thud(.123,.21,164,.63);
          split(.122,2480,.44)
        }
      }
    }
    // Filter only contact buffers. The bell, spell cues and warning retain
    // their original colour. Keep a broad, short midrange transient.
    let lp=0,lp2=0,hp=0;
    const lo=1-Math.exp(-2*Math.PI*6300/rate),dc=1-Math.exp(-2*Math.PI*95/rate);
    for(let i=0;i<raw.length;i++){
      lp+=lo*(raw[i]-lp);lp2+=lo*(lp-lp2);hp+=dc*(lp2-hp);
      raw[i]=(lp2-hp)*.92
    }
  }
  const coatings={freeze:'ice',shatter:'plate',stun:'plate',burn:'ash',bind:'thread',
    drain:'thread',slow:'thread',pierce:'pierce'};
  function hit25(job,id,effect,crit,superCrit,dir) {
    if(!window.SFX?.patch)return;
    const pet=id<0,weapon=pet?4:clamp(job|0,0,3);
    const orb=weapon===1&&id===5;
    const surface=orb?'spark':coatings[effect]||'plain';
    const grade=superCrit?2:crit?1:0;
    const side=(dir<0?-1:1)*(grade===2?.29:.16);
    const weight=pet?.54:orb?.72:id===0?.94:1;
    window.SFX.patch({
      slot:['contact','strike','fatal'][grade],
      key:'contact25/'+weapon+'/'+surface+'/'+grade,
      shape:[[.221,.247,.063,2],[.316,.29,.098,2],[.414,.328,.169,3]][grade],
      level:weight,pitch:1+((Math.max(0,id|0)%5)-2)*.011,
      from:side,to:grade?-side*.7:side*.66,sweep:grade?.089:.049,
      build:a=>contactBody(a,weapon,surface,grade)
    });
  }
  function critical(superCrit=false) {
    if(!window.SFX?.patch)return;
    const big=!!superCrit;
    window.SFX.patch({
      slot:big?'fatal':'strike',key:big?'kill':'cut',pitch:1,level:1,
      shape:big?[.667,.319,.224,3]:[.323,.272,.086,2],
      from:big?-.211:-.12,to:big? .201:.153,sweep:big? .131:.056,
      build:a=>finish(a,big)
    });
  }
  window.Resonance={cast,impact,critical,volt,hit25};
})();
