/* 桃灯夜行 · 师门声纹与珍物回响
   One quiet layer per cast. Short, original physical gestures are rendered
   inside the existing SFX cache, compressor and shared voice budget. */
;(() => {
  'use strict';
  const index=(v,n)=>Number.isInteger(v)&&v>=0&&v<n;
  function player(slot,key,shape,build,pitch=1,pan=0,sweep=.14,rank=-1) {
    window.SFX?.patch?.({slot,key,shape,build,pitch,level:1,from:-pan,to:pan,sweep,rank});
  }

  // Excite a few inharmonic modes of wood, jade or cast bronze. The tiny
  // beating pair of partials gives a large bell a slower, uneven tail.
  function kit(a) {
    const {band,thud,snap,flecks,rand}=a;
    function vessel(t,f,g,d,brass=false) {
      const ratios=brass?[1,1.473,2.361,3.737,5.125]:[1,1.827,2.663,3.59];
      for(let i=0;i<ratios.length;i++){
        const hz=f*ratios[i];
        if(hz>7100)break;
        const mag=g*[1,.54,.325,.177,.108][i];
        band(t,d/(1+i*.25),hz*1.002,hz,1.16+.58*i,mag,.0023,true);
        if(i<2)band(t+.002,d/(1+i*.35),hz+4.87,hz+3.43,2,mag*.357,.004,true);
      }
      band(t,.044,f*2.1,f,574,g*.372,.0013);
    }
    function wood(t,f,g) {
      band(t,.105,f,f*.954,8,g,.0013,true);
      band(t,.073,f*1.736,f*1.72,13,g*.44,.0012,true);
      band(t,.041,f*3.32,f*1.52,1083,g*.413,.0016);
    }
    function string(t,f,g) {
      // A pluck near a bridge excites mostly the first four partials.
      for(let k=1;k<6;k++){
        const hz=k*f*(1+.00026*k*k);
        band(t,.329/(1+.116*k),hz*1.021,hz,3.94+.94*k,
             g*Math.sin(.52*k)/k,.0021,true);
      }
      band(t,.038,3410,971,1170,g*.184,.0011);
    }
    function iron(t,f,g) {
      band(t,.155,f*1.57,f*.46,378,g*.391,.023);
      band(t+.012,.259,f,f*.972,4,g*.61,.0018,true);
      band(t+.015,.163,f*2.646,f*2.624,8,g*.32,.0018,true);
    }
    function ripple(t,d,n,g) {
      for(let i=0;i<n;i++) {
        const at=t+d*(i+.62*rand())/n, f=381+rand()*1164;
        band(at,.076,f,f*(1.19+.45*rand()),9,g*(.49+.54*rand()),.003,true);
        band(at,.04,2804,876,1315,g*.39,.0021);
      }
    }
    function paper(t,d,n,g) {
      for(let i=0;i<n;i++){
        const at=t+d*(i+.37*rand())/n;
        band(at,.043,1647+rand()*2163,470+rand()*853,1430,g*(1-.41*i/n),.007);
      }
    }
    function scatter(t,d,n,g) {
      for(let i=0;i<n;i++){
        const u=(i+rand()*.88)/n,f=1138+rand()*2320,at=t+u*d;
        band(at,.126,f,f*.998,4.8,g*(1-u*.61),.0017,true);
        band(at,.071,f*1.63,f*1.631,7,g*.5*(1-u*.64),.0013,true);
        band(at,.025,f*1.34,731,1150,g*.32,.0019);
      }
    }
    function drum(t,f,g) {
      thud(t,.24,f,g*.87);
      band(t+.003,.206,f*.92,f*.78,5,g*.51,.0026,true);
      wood(t+.001,f*2.13,g*.474);
    }
    return {band,thud,snap,flecks,rand,vessel,wood,string,iron,ripple,paper,scatter,drum};
  }

  function signature(a,code,form) {
    const {band,thud,snap,flecks,rand,vessel,wood,string,iron,ripple,paper,scatter,drum}=kit(a);
    const f=[1,1.13,.91][form],t=[.037,.052,.026][form];
    const thin=(at,from,to,g,d=.147)=>band(t+at,d,from*f,to*f,434,g,.026);
    // One hand turns over, the second crosses it, the last extends the stroke.
    const u=[.055,.08,.114][form];
    switch(code){
      // 一转 · 25、26
      case 0: // 踏风剑侠 · 双刃擦风
        thin(0,2280,334,.34);iron(t,1490*f,.55);
        thin(u,2740,918,.28);iron(t+u,2083*f,.31);break;
      case 1: // 定澜剑宗 · 石边回水
        band(t,.228,350,1340,651,.321,.067);
        wood(t+.023,474*f,.389);ripple(t+u,.162,7,.343);break;
      case 2: // 赤练天师 · 符纸焦卷
        paper(t,.088,5,.393);snap(t+u,2183,.468);
        band(t+.059,.211,221,1236,176,.429,.048);
        flecks(t+u,.161,18,.258);break;
      case 3: // 掌灯灵使 · 两只薄铜灯罩
        vessel(t,884*f,.493,.32,true);
        vessel(t+u,1191*f,.274,.33,true);paper(t+.105,.079,3,.18);break;
      case 4: // 风弦游侠 · 弦音和竹节
        string(t,487*f,.82);wood(t+u,781*f,.456);
        thin(.038,1137,2580,.207);break;
      case 5: // 霜月猎手 · 足下薄霜
        wood(t,373*f,.441);wood(t+u,473*f,.328);
        scatter(t+.047,.189,13,.305);string(t+.016,717*f,.49);break;
      case 6: // 破军武师 · 相继落鼓
        drum(t,218*f,.781);drum(t+u+.023,169*f,.667);
        if(form)flecks(t+.084,.133,14,.291);break;
      case 7: // 铁衣罗汉 · 铜钟与甲叶
        vessel(t,411*f,.542,.366,true);
        for(let i=0;i<3;i++)wood(t+u+i*.031,(618+i*144)*f,.33-i*.036);
        break;
      // 二转剑客 · 27、28、29
      case 8: // 惊鸿剑仙 · 羽翼开剪
        paper(t,.089,4,.291);iron(t+.014,1720*f,.524);
        for(let i=0;i<2+form;i++)thin(.048+i*.046,3180-i*338,468,.202,.118);
        break;
      case 9: // 掠影剑主 · 阴影收束
        band(t,.249,186,681,117,.453,.116);
        band(t+.024,.218,1622,263,241,.37,.119);
        iron(t+.117,814*f,.519);if(form===2)iron(t+.201,632,.31);break;
      case 10: // 寒潭剑隐 · 结霜与镜裂
        vessel(t,1670*f,.438,.259);
        ripple(t+.009,.076,4,.234);
        scatter(t+u,.152,9+form*4,.337);
        if(form===2)paper(t+.087,.077,9,.245);break;
      case 11: // 归舟剑使 · 船板与双桨
        wood(t,412*f,.571);wood(t+.074,526*f,.361);
        ripple(t+.066,.186,7,.28);thin(u,1870,224,.29,.191);
        if(form===2)vessel(t+.146,817,.338,.28);break;
      // 二转符师
      case 12: // 丹火符君 · 丹炉风门
        band(t,.312,141,711,268,.488,.09);
        vessel(t+u,371*f,.414,.298,true);
        flecks(t+.061,.207,19+form*5,.35);break;
      case 13: // 焚云天师 · 纸灰与闷雷
        paper(t,.088,7,.456);band(t+.033,.331,870,103,183,.328,.027);
        for(let i=0;i<3+form;i++)snap(t+.089+i*.029,1020+1370*rand(),.313-i*.028);
        thud(t+.071,.272,179*f,.722);break;
      case 14: // 引魂灯主 · 三更鼓与灯丝
        if(form===0)for(let i=0;i<3;i++)drum(t+[0,.092,.217][i],229-i*13,.629-i*.074);
        if(form===1){string(t,278,.95);band(t,.29,378,909,164,.361,.176)}
        if(form===2){vessel(t,947,.461,.331);scatter(t+.016,.243,17,.256)}
        break;
      case 15: // 守夜灵官 · 玉漏和更梆
        wood(t,598*f,.476);wood(t+.087,764*f,.381);
        if(!form)ripple(t+.044,.218,9,.314);
        else if(form===1)paper(t+.033,.184,19,.243);
        else {thin(.019,590,2680,.294,.268);vessel(t+.1,1640,.354,.31)}
        break;
      // 二转弓手
      case 16: // 追日神射 · 流火连弦
        for(let i=0;i<3+form;i++)string(t+i*.048,(536-i*17)*f,.709-i*.073);
        flecks(t+.046,.243,27,.21);break;
      case 17: // 穿杨羽客 · 叶箭与重矢
        if(form<2){paper(t,.178,7+form*3,.3);thin(.037,3316,533,.269,.196)}
        else {string(t,246,1);wood(t+.124,421,.596);thud(t+.126,.223,194,.792)}
        break;
      case 18: // 白鹿箭侯 · 风哨、角击
        band(t,.239,688,1184*f,61,.203,.073);
        wood(t+u,938*f,.407);wood(t+u+.039,1461*f,.312);
        if(form)scatter(t+.098,.192,9,.236);break;
      case 19: // 猎月巡使 · 折弓回弦
        string(t,441*f,.737);string(t+u,619*f,.651);
        if(form===2)scatter(t+.025,.231,14,.212);
        else band(t+.037,.291,1594,332,236,.297,.053);
        break;
      // 二转拳师
      case 20: // 赤炎拳宗 · 腕上火星
        band(t,.201,103,773,319,.37,.076);
        for(let i=0;i<(form===1?5:2);i++){
          const p=t+.036+i*.041;
          thud(p,.105,246+21*i,.497);snap(p,1661+283*i,.316);
        }
        flecks(t+.052,.246,24,.284);break;
      case 21: // 怒山武圣 · 双掌、斧落、六声雷鼓
        if(form===1){thin(.008,3040,293,.409,.213);thud(t+.122,.257,143,.951)}
        else for(let i=0;i<(form?6:2);i++)
          drum(t+i*(form? .049:.096)+.009*rand(),217-i*12,.613-i*.029);
        paper(t+.122,.173,8,.193);break;
      case 22: // 金身禅师 · 铜钵和莲池
        vessel(t,538*f,.559,.422,true);
        if(form===1)ripple(t+.065,.203,9,.255);
        else vessel(t+u,734*f,.281,.296,true);
        break;
      case 23: // 镇岳尊者 · 山谷沉响
        band(t,.323,312,108,97,.379,.059);
        drum(t+.052,142*f,.831);
        if(!form)ripple(t+.019,.221,8,.223);
        else if(form===1)scatter(t+.064,.174,12,.243);
        else drum(t+.189,184,.593);
        break;
    }
  }

  function award(a,z) {
    const {vessel,wood,scatter,band,thud}=kit(a);
    const n=z-12;
    wood(.003,752+48*n,.339);
    vessel(.017,[1102,1351,986,743][n],.574,.376+n*.092,n>1);
    if(n>0)vessel(.109,1762+n*117,.323,.334);
    if(n>1){
      band(.027,.292,282,1861,457,.185,.146);
      scatter(.134,.224,5+n,.226);
    }
    if(n===3){
      thud(.007,.214,214,.488);
      vessel(.243,1192,.38,.52,true);
      band(.243,.690,596,595,.69,.189,.012,true);
      band(.246,.612,598,598,.8,.104,.024,true);
      scatter(.275,.266,11,.172);
    }
  }
  function finished(a,kind) {
    const {band,thud,wood,paper,scatter,iron,string,vessel}=kit(a);
    if(kind==='forge'){
      // A light setting tap, the final hammer blow, then the quench.
      iron(.002,1035,.536);wood(.009,389,.48);
      thud(.135,.282,194,.959);
      vessel(.136,647,.596,.611,true);
      iron(.14,2164,.467);
      band(.148,.518,2830,1386,965,.226,.106);
      band(.182,.414,4250,2247,1510,.11,.083);
      scatter(.171,.263,7,.184);
    }else if(kind==='scroll'){
      // Open the scroll with a wooden rod, then let two strings ring out.
      wood(.007,463,.441);paper(.017,.159,9,.274);
      band(.046,.312,667,1608,755,.144,.115);
      string(.147,344,.815);string(.229,514,.782);
      vessel(.311,1031,.406,.46);
      band(.316,.515,1033,1033,.61,.224,.004,true);
    }else{
      paper(.002,.089,5,.29);
      wood(.089,359,.67);thud(.091,.162,257,.66);
      wood(.146,738,.328);vessel(.193,1477,.393,.345);
    }
  }
  function cast(e) {
    if(!e||!Number.isInteger(e.id)||e.id<25||e.id>29)return;
    // The two inherited skills retain their first-school character after promotion.
    const first=e.id<=26;
    if(first ? !index(e.sect,8) : !index(e.branch,16))return;
    const code=first?e.sect:8+e.branch,form=e.id-(first?25:27);
    const side=(e.dir<0?-1:1)*(code%2?-.242:.22);
    const dur=Number(e.dur||e.span)||.78;
    const pitch=Math.min(1.07,Math.max(.927,1.056-.071*dur));
    player('school',code+'/'+form,[.485,first? .141:form===2? .156:.148,.076,1],
        a=>signature(a,code,form),pitch,side,.21);
  }
  function drop(z) {
    if(index(z,16)&&z>=12)
      player('rarity',String(z),[.49+(z-12)*.111,.178+(z-12)*.009,.265,2],a=>award(a,z),1,.093,.17,z);
  }
  function win(kind) {
    if(!['forge','scroll','quest'].includes(kind))return;
    player(kind==='forge'?'soulcraft':kind,kind,
      [kind==='quest'? .571:.781,kind==='quest'? .186:.213,.325,2],
      a=>finished(a,kind),1,.112,.234);
  }
  window.Chime18={cast,drop,win};
})();
