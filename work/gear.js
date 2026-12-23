/* 桃灯夜行 · 行囊与炉火 */
(() => {
  'use strict';

  const CAP = 80, PER_PAGE = 16;
  const GRADES = ['凡品','良品','灵品','玄品','绝品'];
  const QUALITY = ['#d2dedf','#89edad','#77caff','#deabff','#ffd171'];
  const SLOT = ['兵器','衣袍','轻靴','玉佩'];
  const GEAR_ART = ['sword','talisman','bow','glove','robe','boots','jade'];
  const BONUS = ['破军','长生','铁壁','流星'];
  const SERIES = [
    '桃枝剑 竹叶剑 穗锋剑 芙蓉剑 夜萤剑 照潮剑 黄沙剑 霜华剑 赤铜剑 逐云剑 游魂剑 映月剑',
    '桃木符 青篁符 谷神符 莲心符 明光符 听澜符 飞沙符 寒梅符 金乌符 乘风符 镇魂符 天灯符',
    '桃木弓 青竹弓 鸣雀弓 荷风弓 夜弦弓 惊涛弓 落日弓 吹雪弓 焚天弓 射云弓 追魂弓 揽月弓',
    '桃纹拳 青藤拳 碎石拳 水月拳 萤火拳 伏波拳 断岩拳 雪豹拳 熔金拳 凌霄拳 幽冥拳 龙吟拳',
    '桃花袍 青筠衫 稻香衣 莲华衣 紫烟袍 蛟鳞衣 风沙袍 寒鸦裘 火云袍 飞霞衣 夜游衣 星河袍',
    '布底靴 竹编靴 田间履 踏莲履 夜莹靴 蹈海靴 逐沙靴 踏雪履 赤焰靴 步云履 无声履 追月靴',
    '桃子佩 竹节佩 金穗玉 并蒂佩 荧石坠 鲛人珠 古城玉 霜花佩 烬心石 云纹璧 归心玉 望月珏'
  ].map(row=>row.split(' '));
  const MAX_RANK = 10;
  const view = new WeakMap();
  const clamp = (v,lo,hi) => Math.min(hi, Math.max(lo,v));
  const rowFor = (s,i) => i.slot === 0 ? s.job : i.slot+3;
  const nameOf = (s,i) => window.Armory&&i.make!==undefined?Armory.name(s,i):
    (i.bonus >= 0 ? BONUS[i.bonus]+'·' : '') + SERIES[rowFor(s,i)][Math.floor((i.level-1)/5)];
  function create(slot,level,q,make){
    const i={slot,level:clamp(Math.floor(level),1,60),q:clamp(Math.floor(q),0,4),
      bonus:q>0?Math.floor(Math.random()*BONUS.length):-1,rank:0};
    return window.Armory&&make!==-1?Sigil20.roll(Armory.roll(i,make)):i
  }
  function init(s) {
    if (!s.gear) s.gear = {slots:[0,1,2,3].map(t=>Armory.roll(create(t,1,0,-1),0)), bag:[]};
    if(window.Vessels&&s.vessels===undefined)Vessels.init(s);
    return s.gear;
  }
  function valid(s) {
    const g=s && s.gear;
    const inRange=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max;
    const item=i=>i && inRange(i.slot,0,3)&&inRange(i.level,1,60)&&inRange(i.q,0,4)&&
      inRange(i.rank,0,MAX_RANK)&&inRange(i.bonus,-1,3)&&(i.lock===undefined||typeof i.lock==='boolean');
    return !!g && Array.isArray(g.slots)&&g.slots.length===4&&g.slots.every((i,j)=>item(i)&&i.slot===j)&&
      Array.isArray(g.bag)&&g.bag.length<=CAP&&g.bag.every(i=>item(i)&&i.rank===0)&&
      (s.vessels===undefined||!!window.Vessels&&Vessels.valid(s))&&
      (s.temper===undefined||!!window.Temper&&Temper.valid(s))&&
      (s.regalia===undefined||!!window.Regalia&&Regalia.valid(s))&&
      (window.Armory?Armory.valid(s):s.armory===undefined);
  }
  function rank(s) { return init(s).slots[0].rank; }

  // Strengthening belongs to the slot. Preview, equip and auto-equip always use its rank.
  function attributes(i, r=i.rank, owner=null,history=owner?.vessels?.steps22?.[i.slot]) {
    const l=i.level-1,{factor,flat}=Vessels.power(r,history),k=[0.83,0.91,1,1.12,1.27][i.q]*factor;
    let atk=0, hp=0, def=0, crit=0;
    switch(i.slot){
      case 0: atk=Math.round((5+1.67*l)*k)+flat; break;
      case 1: hp=Math.round((26+5.8*l)*k)+6*flat; def=Math.round((1+0.62*l)*k); break;
      case 2: hp=Math.round((10+2.35*l)*k)+3*flat; def=Math.round((1+0.39*l)*k)+flat; break;
      case 3: atk=Math.round((1+.22*l)*k); hp=Math.round(.96*l*k)+4*flat;
        crit=Math.round((1.2+l*.115)*k)+r; break;
    }
    const extra=primary(i,r);
    if(i.bonus===0) atk+=extra;
    if(i.bonus===1) hp+=extra;
    if(i.bonus===2) def+=extra;
    if(i.bonus===3) crit+=extra;
    if(window.Armory&&i.make!==undefined){
      const a=Armory.extra(i);
      atk+=a[0];hp+=a[1];def+=a[2];crit+=a[3]
    }
    return {atk,hp,def,crit};
  }
  function primary(i,r=i.rank){
    const l=i.level-1,b=(.75+i.q*.16)*Vessels.power(r).factor;
    return i.bonus===-1?0:Math.ceil([1+l*.065,9+l*.60,.6+l*.047,.7+l*.023][i.bonus]*b)
  }
  function stats(s,candidate=null) {
    const result={atk:0,hp:0,def:0,crit:0};
    for(const i of init(s).slots){
      const a=attributes(candidate?.slot===i.slot?candidate:i,i.rank,s);
      result.atk+=a.atk; result.hp+=a.hp; result.def+=a.def; result.crit+=a.crit;
    }
    result.crit=Math.min(.4,result.crit/100);
    if(s.temper&&window.Temper){
      const extra=Temper.bonus(s);
      result.atk+=extra.atk;result.hp+=extra.hp;result.def+=extra.def;
      result.crit=Math.round(100*(result.crit+extra.crit))/100;
    }
    if(s.regalia&&window.Regalia){
      const extra=Regalia.bonus(s);
      result.atk+=extra.atk;result.hp+=extra.hp;result.def+=extra.def;
      result.crit=Math.round(100*(result.crit+extra.crit))/100;
    }
    return result;
  }
  // 固定在部位上的属性同时计入左右预览，装备自身的评分与自动换装不受影响。
  function preview(s,i,rank=i.rank,history){
    const a=attributes(i,rank,s,history);
    if(s.temper&&window.Temper){
      const b=Temper.bonus(s,i.slot);
      a.atk+=b.atk;a.hp+=b.hp;a.def+=b.def;a.crit+=Math.round(b.crit*100);
    }
    if(s.regalia&&window.Regalia){
      const b=Regalia.bonus(s,i.slot);
      a.atk+=b.atk;a.hp+=b.hp;a.def+=b.def;a.crit+=Math.round(b.crit*100);
    }
    return a
  }
  function score(s,i) {
    const a=attributes(i,s.gear.slots[i.slot].rank,s);
    return Math.round(a.atk*10 + a.def*9 + a.hp + a.crit*(1.4+.23*s.level));
  }
  const sale = i => Math.ceil((5+i.level*.65)*[1,1.5,2.2,3,5][i.q]);
  const yieldOre = i => [1,1,2,4,7][i.q];

  function drop(s, level, quality=0) {
    return take(s,create(Math.floor(Math.random()*4),level,quality));
  }
  function take(s,i){
    const g=init(s);
    const label=GRADES[i.q]+'·'+nameOf(s,i);
    if(g.bag.length>=CAP)return Looter20.deposit(s,i);
    g.bag.unshift(i);
    const v=view.get(g);
    if(v){v.select=i;v.page=0;v.pending=null;}
    return label;
  }
  function inspect(s,i){
    const g=init(s),n=g.bag.indexOf(i);
    if(n<0&&!g.slots.includes(i))return;
    Satchel20.highlight(s,i);view.set(g,{select:i,forgeSlot:i.slot,page:n<0?0:Math.floor(n/PER_PAGE)});
  }
  function equip(g,i) {
    const at=g.bag.indexOf(i);
    if(at<0) return;
    const old=g.slots[i.slot];
    i.rank=old.rank;old.rank=0;g.slots[i.slot]=i;g.bag[at]=old;
  }
  function auto(s) {
    const g=init(s);
    let count=0;
    for(let t=0;t<4;t++){
      const old=g.slots[t]; let best=old;
      for(const i of g.bag) if(i.slot===t && score(s,i)>score(s,best)) best=i;
      if(best!==old) {equip(g,best); count++;}
    }
    return count;
  }

  // Keep only rendering inputs. Old items have no make; category previews have no level.
  const art=(s,i)=>({type:GEAR_ART[rowFor(s,i)],level:i.level??s.level??1,q:i.q??0,make:i.make??0});
  // 128 textures at 192² RGBA occupy at most 18 MiB of pixel data.
  const artCache=new Map(),CACHE_LIMIT=128;
  function paint(c,type,q) {
    const ink='#30222a', gold='#f4b449', bronze='#934d29', ivory='#fff4b0', gem=QUALITY[q];
    c.lineJoin='round'; c.lineCap='round';
    function grad(y,h,...colors){
      const g=c.createLinearGradient(0,y,0,y+h);
      colors.forEach((v,j)=>g.addColorStop(j/(colors.length-1),v)); return g;
    }
    function path(d,fill,line=ink,w=2.5) {
      const p=new Path2D(d);
      if(fill){c.fillStyle=fill;c.fill(p);}
      if(line){c.lineWidth=w;c.strokeStyle=line;c.stroke(p);}
    }
    function oval(x,y,rx,ry,fill,line=ink,w=2.4){
      c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);
      if(fill){c.fillStyle=fill;c.fill();}
      if(line){c.lineWidth=w;c.strokeStyle=line;c.stroke();}
    }
    const stroke=(d,col=ink,w=2)=>path(d,null,col,w);
    const shine=(x,y,w)=>path('M'+x+' '+(y-w)+'l'+w*.23+' '+w*.75+' '+w*.6+' '+w*.25+' -'+w*.6+' '+w*.25+' -'+w*.23+' '+w*.75+' -'+w*.23+' -'+w*.75+' -'+w*.6+' -'+w*.25+' '+w*.6+' -'+w*.25+'Z','#fffbd6',null);
    const steel=grad(6,46,'#ffffe0','#c1eef4','#83a2c3','#476997');
    const metal=grad(7,48,ivory,'#ffe077',gold,bronze);
    const red=grad(15,41,'#ffac63','#ed5140','#912637');
    const jade=grad(12,37,q>0?gem:'#b1ffe5',['#4ac1a5','#4ac271','#4099cf','#a064c2','#df5943'][q],['#1a6866','#11534b','#234c82','#492e74','#70132c'][q]);
    switch(type) {
      case 'gold':
        oval(32,35,25,24,'#d17b25',ink,3.7);
        oval(32,30,25,24,metal,ink,3.4);
        oval(32,30,18,17,'#c87525',ivory,2.3);
        oval(32,31,16.5,15.5,gold,null);
        path('M25 23H39V38H25Z','#723f2e','#bc7524',2);
        stroke('M25 24V38H39',ivory,2.6);
        stroke('M11 26Q14 13 28 10','#fff6bb',3);
        shine(47,16,8); break;
      case 'ore':
        path('M7 46L13 25L29 15L36 6L51 14L57 28L59 44L41 55L22 57Z',steel,ink,3.6);
        path('M13 26L30 15L24 32L9 45ZM30 15L36 7L45 23L25 32Z','#cefff1',null);
        path('M25 32L45 23L41 43L22 56Z','#4f93bd',null);
        path('M41 43L56 28L57 44L41 54L22 56Z','#393960',null);
        stroke('M9 46L24 32L44 23L57 28M24 32L22 56M45 23L41 42L56 28M40 43L22 56','#25465e',2);
        stroke('M15 26L29 17M26 30L43 22L37 10',ivory,2.8);
        shine(43,23,7); break;
      case 'pot':
        path('M23 7H41L39 19H25Z',bronze,ink,3);
        path('M23 15Q18 18 24 23C3 33 8 59 32 59C56 59 61 33 40 23Q46 18 41 15Z',steel,ink,3);
        path('M16 34Q25 32 32 34Q42 37 48 32C56 46 45 56 32 56C18 56 10 46 16 34Z',red,'#98323b',1.4);
        stroke('M22 20H42',bronze,7);stroke('M22 19H42',ivory,2.6);
        path('M32 27L43 40L32 52L21 40Z','#ffe1a0',bronze,1.6);
        stroke('M32 34V46M27 40H37','#c3352d',3);
        stroke('M18 39Q18 33 25 30','white',3);shine(45,30,6);break;
      case 'chest':
        path('M5 29Q5 12 18 12H47Q59 12 59 29V52Q57 56 53 56H11Q5 56 5 52Z',red,ink,3.4);
        path('M9 36H55V50H9Z','#8f3827',null);
        stroke('M5 29H59M6 36H58M16 13V54M48 13V54',ink,7);
        stroke('M15 14V54M48 14V54',metal,4.8);
        stroke('M7 32H57M8 52H56',gold,4);
        path('M26 28H38V40L32 44L26 40Z',ivory,bronze,2);
        oval(32,34,2.4,2.5,ink,null); stroke('M32 35V38',ink,2.5);
        stroke('M22 18H42','#ffb881',2);shine(48,16,8); break;
      case 'star':
        path('M32 4L40 23L60 25L45 39L49 59L32 49L15 59L19 39L4 25L24 23Z',metal,ink,3);
        path('M32 8V33L8 26L25 25ZM32 33L45 55L43 38L55 27Z',ivory,null);
        path('M32 33L20 39L17 55L32 47Z',gold,null);
        shine(30,27,6); break;
      case 'robe':
        path('M23 8Q32 14 41 8L51 14L61 36L48 42L44 34L50 55Q31 60 14 55L20 34L16 42L3 36L13 14Z',jade,ink,2.8);
        path('M23 8L42 31L39 35L17 11ZM41 8L21 33L26 35L47 12Z',ivory,'#684834',1.5);
        path('M21 33H43L45 39L19 39Z',red,ink,1.8);
        path('M34 39L38 57L32 58L29 39Z',gem,'#354044',1.5);
        stroke('M7 31L16 35M48 35L57 31M17 52L27 53M41 53L47 52',ivory,3);
        oval(32,36,4,4,gold,bronze,1);shine(30,34,4);break;
      case 'boots':
        path('M37 7L56 11L46 36L48 47Q44 52 24 48Q17 39 28 34L34 33Z','#463d4a',ink,3);
        stroke('M37 11L54 14',gold,3);
        path('M17 13L43 17L34 40L36 55Q31 60 7 55Q0 43 11 40L18 39Z',q?jade:grad(13,42,'#657c8b','#303848','#52424b'),ink,3);
        path('M16 13L44 16L42 23L16 20Z',metal,bronze,2);
        stroke('M8 52Q20 56 33 53M19 38L33 42',ivory,3);
        stroke('M19 24L34 33M35 25L20 33',gem,2.3);
        oval(19,39,3.7,3.7,gold,bronze,1.4);shine(18,37,4);break;
      case 'jade':
        stroke('M32 13C21 10 25 2 32 6C38 2 43 10 32 13M32 45V54M28 52L25 60M33 52V61M37 52L39 60','#bb342b',4);
        oval(32,29,19.5,19.5,jade,ink,3);
        oval(32,29,8,8,'#123740',ivory,2);
        path('M25 10L39 10L36 18L28 18ZM28 46H36L39 53H25Z',metal,bronze,1.7);
        stroke('M17 32Q15 22 23 19M40 41L45 36',gem,3);shine(20,21,7);break;
      case 'bow':
        path('M8 15Q22 10 29 25L39 35Q54 42 49 56L56 51Q60 32 42 24L40 22Q30 5 13 9Z',metal,ink,2.7);
        stroke('M10 16L15 49L48 54',ivory,1.5);stroke('M29 24L41 36','#8e3024',6);
        stroke('M10 54L52 12','#34262e',5);stroke('M10 54L52 12',ivory,2);
        path('M45 9L59 5L55 19L51 13Z',steel,ink,1.9);
        path('M8 46L21 43L12 53L6 56ZM21 44L17 57L8 59Z',gem,ink,1.5);
        shine(50,12,5);break;
      case 'talisman':
        c.save();c.translate(32,32);c.rotate(.39);c.translate(-32,-32);
        path('M17 6H46L48 43L48 59L38 56L18 58Z',grad(6,52,ivory,'#ffe790',gold),ink,3);
        stroke('M21 11H42M21 15H42M32 16V26L39 32L26 39L31 45L40 42M24 31L37 23M23 23L41 37M24 50L38 47','#c33724',2.4);
        oval(39,49,4,4,'#c6352d',null);c.restore();shine(45,13,8);break;
      case 'glove':
        path('M6 36L16 20L26 11L44 8L57 21L50 42L35 57L14 50Z',q?jade:red,ink,3);
        path('M8 36L30 30L43 43L32 58L12 52Z',metal,ink,2.5);
        path('M14 24L24 10L31 13L38 7L46 12L52 14L58 23L51 31L42 23L37 29L28 24L24 29Z',q===4?metal:steel,ink,2.3);
        stroke('M30 13L24 21M46 12L37 23M52 15L45 23',ink,2);
        path('M19 41L29 36L35 45L25 50Z',gem,bronze,2);shine(24,40,6);break;
      default:
        path('M12 52L21 41L24 44L13 55Z','#c64530',ink,3);
        path('M18 35L43 10L59 5L54 21L29 46Z',steel,ink,2.7);
        path('M22 35L44 13L54 9L26 39Z','#fafff4',null);
        path('M27 39L54 11L52 20L31 42Z',gem,null);
        path('M10 32L18 29L35 46L32 54L25 46L18 39Z',metal,ink,2.4);
        oval(23,41,4.5,4.5,'#43beab',bronze,1.5);
        oval(10,54,4.8,4.8,gold,ink,2);shine(44,15,7);
    }
  }
  function icon(ctx,x,y,size,spec,quality) {
    const type=typeof spec==='string'?spec:spec.type;
    const q=clamp((quality??spec.q??0)|0,0,4);
    const group=GEAR_ART.indexOf(type);
    const renderer=group<0?null:group<4?window.Weapon18:window.Raiment18;
    const modern=typeof renderer?.draw==='function';
    if(!modern){
      ctx.save();ctx.translate(x-size/2,y-size/2);ctx.scale(size/64,size/64);
      paint(ctx,type,q);ctx.restore();return
    }
    const level=clamp((spec.level??1)|0,1,60),make=clamp(spec.make|0,0,3);
    // Adjacent levels can have different engravings even within the same five-level group.
    const key=type+'/'+level+'/'+q+'/'+make;
    let sheet=artCache.get(key);
    if(sheet?.getContext('2d')?.isContextLost?.()){artCache.delete(key);sheet=null}
    if(sheet){
      artCache.delete(key);
    }else{
      if(artCache.size>=CACHE_LIMIT){
        const last=artCache.keys().next().value;
        sheet=artCache.get(last);artCache.delete(last);
      }else sheet=document.createElement('canvas');
      const side=192;
      sheet.width=side;if(sheet.height!==side)sheet.height=side;
      const brush=sheet.getContext('2d',{willReadFrequently:true});
      if(!brush||brush.isContextLost?.()){
        ctx.save();ctx.translate(x,y);ctx.scale(size/64,size/64);renderer.draw(ctx,type,level,q,make);ctx.restore();return
      }
      brush.setTransform(3,0,0,3,96,96);
      renderer.draw(brush,type,level,q,make)
    }
    artCache.set(key,sheet);
    ctx.drawImage(sheet,x-size*.5,y-size*.5,size,size);
  }

  function panel(ctx,s,tab,ui) {
    if(tab==='bag')return Satchel20.panel();
    const {frame,box,text,btn,hit,open,toast}=ui;
    const g=init(s), bag=g.bag, slots=g.slots;
    if(!view.has(g)) view.set(g,{page:0,select:bag[0]||slots[0]});
    const v=view.get(g), shop=tab==='shop';
    const pages=Math.max(1,Math.ceil(bag.length/PER_PAGE));
    v.page=clamp(v.page,0,pages-1);
    if(!bag.includes(v.select)&&!slots.includes(v.select)) v.select=bag[v.page*PER_PAGE]||slots[0];
    const worn=slots[shop?(v.forgeSlot??0):v.select.slot], current=shop?worn:v.select;
    const equipped=current===worn, t=current.slot, r=worn.rank;
    const C={gold:'#f7d28d',light:'#fff1d6',soft:'#a8c6c7',green:'#87efbb',pink:'#ff9b84',
      bg:'#0c252f',line:'#3a5960',raised:'#163b45',dark:'#091f2a'};
    const label=(str,x,y,w=16,col=C.soft)=>text(str,x,y,w,col,'center');
    const ridge=(x,y,w)=>{ctx.fillStyle=C.line;ctx.fillRect(x,y,w,1);};
    const pane=(x,w)=>{box(x,195,w,428,C.bg,C.line,10);ridge(x+16,243,w-32);};
    function pick(i) {v.select=i;if(shop)v.forgeSlot=i.slot;v.pending=null;v.adjust=null;}
    function switchTo(p) {if(p==='shop'&&!shop)v.forgeSlot=v.select.slot;v.pending=null;if(p!==tab)open(p);}
    function badge(i,x,y,n){
      const hue=QUALITY[i.q];
      box(x-n/2,y-n/2,n,n,C.dark,hue,7);
      const light=ctx.createLinearGradient(x,y-n*.5,x,y+n*.5);
      light.addColorStop(0,hue+'12');light.addColorStop(1,hue+'39');
      box(x-n/2+2,y-n/2+2,n-4,n-4,light,'transparent',5);
      icon(ctx,x,y,n*.88,art(s,i),i.q);
      if(i.q>=3&&!(i.slot===0?window.Weapon18:window.Raiment18)?.draw) {
        ctx.save();ctx.translate(x-n*.30,y-n*.31);ctx.scale(n/64,n/64);
        ctx.fillStyle=i.q===4?'#fff6be':'#e8caff';
        ctx.fill(new Path2D('M0 -8Q1 -1 7 0Q1 1 0 8Q-1 1 -7 0Q-1 -1 0 -8ZM-4 6L-3 9L0 10L-3 11L-4 14L-5 11L-8 10L-5 9Z'));
        ctx.restore();
      }
    }
    function listing(i,x,y,n) {
      badge(i,x+n/2,y,n);
      text(nameOf(s,i),x+n+13,y-12,19,QUALITY[i.q],'left',true);
      const count=Number(i.bonus>=0)+(i.mods?.length||0)+Number(i.make===3);
      text(GRADES[i.q]+'  '+SLOT[i.slot]+'  '+i.level+' 级'+(count?'  '+count+' 词条':''),x+n+13,y+14,15,C.soft);
    }
    function price(x,y,amt,type) {
      icon(ctx,x,y,23,type);text(String(amt),x+16,y,17,
        (type==='gold'?s.gold:s.ore)<amt?C.pink:C.gold);
    }
    function spend(copper,ore=0) {
      if(s.gold<copper || s.ore<ore){
        toast(s.gold<copper?'铜钱不够，出售闲置装备可换钱':'锻石不够，可分解闲置装备',C.pink);return false;
      }
      s.gold-=copper;s.ore-=ore;return true;
    }
    function ask(action,prompt,fn) {
      if(v.pending===action && performance.now()<v.until) {v.pending=null;fn();return;}
      v.pending=action;v.until=performance.now()+3800;
      toast(prompt+'，再点一次确认',C.gold);
    }
    if(v.pending&&performance.now()>=v.until) v.pending=null;
    function statRows(before,after,x,y,w,show) {
      const labs=['攻击','气血','防御','暴击'];
      ['atk','hp','def','crit'].forEach((key,j)=>{
        const yy=y+j*34, gain=after[key]-before[key], pct=j===3?'%':'';
        if(j%2===0)box(x,yy-16,w,32,'#14323c','transparent',5);
        text(labs[j],x+13,yy,16,C.soft);
        label(String(before[key])+pct,x+w*.46,yy,17,C.light);
        if(show){
          label('→',x+w*.62,yy,17,C.soft);
          text(String(after[key])+pct,x+w-15,yy,17,gain>0?C.green:gain<0?C.pink:C.soft,'right',true);
        }
      });
    }
    ctx.save();
    frame(shop?'铁铺药坊':'随身行囊',shop?'点阶数可补炼　·　蓝小 / 绿中 / 金大　·　按 2 买空器与护封符':'比较已计入强化  ·  按反斜杠查看装备图鉴');
    btn(160,139,80,42,'行  囊',()=>switchTo('bag'),shop?'normal':'gold',18);
    btn(245,139,92,42,'铁铺药坊',()=>switchTo('shop'),shop?'gold':'normal',17);
    btn(342,139,96,42,'封印物  2',()=>switchTo('seal'),'normal',17);
    btn(443,139,110,42,'拾取分解',()=>open('haul'),'jade',15);
    if(window.Temper)btn(558,139,113,42,'镶嵌洗炼  [',()=>{v.pending=null;Temper.select(s,t);open('temper')},'jade',15);
    [
      ['gold',s.gold,'铜钱',698],['ore',s.ore,'锻石',856],['pot',s.pots,'金疮药',986]
    ].forEach(([type,count,what,x])=>{
      icon(ctx,x,160,27,type);
      text(what,x+17,160,15,C.soft);
      const value=count<1e6?String(count):count<1e8?Math.floor(count/1e4)+'万':Math.floor(count/1e8)+'亿';
      text(value,x+23+what.length*15,160,value.length>5?14:17,C.gold,'left',true);
    });

    pane(160,290);pane(462,346);pane(820,300);
    text(shop?'选择部位':'当前穿戴',178,219,19,C.gold,'left',true);
    if(shop) text('换装自动传承',433,219,15,C.green,'right');
    else btn(323,203,115,33,'一键换装',()=>{
      const n=auto(s);v.pending=null;
      toast(n?'换上了 '+n+' 件装备':'已穿戴评分最高的装备',C.green);
    },'jade',16);
    for(let j=0;j<4;j++){
      const i=slots[j],y=253+j*66;
      const hover=hit(171,y,268,60,()=>pick(i));
      box(171,y,268,60,hover?'#22515b':j===t?'#294950':C.raised,j===t?C.gold: hover?C.soft:C.line,7);
      badge(i,202,y+30,46);
      text(nameOf(s,i),237,y+18,17,QUALITY[i.q],'left',true);
      text(SLOT[j]+'  ·  '+i.level+' 级',237,y+42,15,C.soft);
      if(s.regalia&&window.Regalia)text(Regalia.tag(s,j),342,y+42,14,C.green);
      text('+'+i.rank,423,y+30,19,i.rank?C.gold:C.soft,'right',true);
    }
    ridge(177,517,256);
    if(window.Regalia){
      label('穿戴加成',222,539,16,C.gold);
      btn(284,523,151,31,'套装谱  −',()=>{v.pending=null;open('regalia')},'jade',16);
    }else label('穿戴加成',305,541,16,C.gold);
    const add=stats(s);
    ['攻击','气血','防御','暴击'].forEach((attr,j)=>{
      const x=182+(j%2)*133, y=570+Math.floor(j/2)*29;
      text(attr,x,y,16,C.soft);
      text('+'+[add.atk,add.hp,add.def,Math.round(add.crit*100)+'%'][j],x+110,y,17,C.light,'right',true);
    });

    function shopContent() {
      const seals=Vessels.init(s),history=Vessels.track(s,t);
      const available=history.findLastIndex(i=>i<2);
      const step=v.adjust!=null&&v.adjust<r&&history[v.adjust]<2?v.adjust:r<MAX_RANK?r:available;
      const maxed=step<0,refine=!maxed&&step<r,needed=refine?history[step]+1:0;
      function chooseMat(j){v.mat=j;v.pending=null}
      if(v.mat==null||v.mat<needed){
        const first=seals.full.findIndex((n,i)=>n>0&&i>=needed);chooseMat(first<0?needed:first)
      }
      const mat=v.mat,q=Vessels.quote(s,t,mat,step);
      const next=maxed?history:q.next,shade=['#99cfff','#79f5ce','#ffcb65'];
      const now=Vessels.power(r,history),then=Vessels.power(next.length,next);
      const target=step+1;
      text(SLOT[t],477,219,17,C.gold,'left',true);
      for(let j=0;j<MAX_RANK;j++){
        const x=520+j*28,on=j===step,owned=j<r;
        const hover=(owned||j===r)&&hit(x,203,26,32,()=>{
          if(history[j]===2){toast('第 '+(j+1)+' 阶已用大金壶，效果已满');return}
          v.adjust=owned?j:null;chooseMat(null);
        });
        const col=owned?shade[history[j]]:j===r?C.light:C.line;
        box(x,203,26,32,on?'#664438':hover?'#26525a':C.raised,on?'#ffe9b5':col,5);
        label(j+1,x+13,219,15,col);
      }
      badge(worn,501,271,39);
      text(nameOf(s,worn),530,271,16,QUALITY[worn.q],'left',true,undefined,0,136);
      text(maxed?'已满阶':refine?'补炼第 '+target+' 阶':'+'+r+' → +'+target,790,271,17,C.gold,'right',true);
      const before=preview(s,worn),after=preview(s,worn,next.length,next);
      ['atk','hp','def','crit'].forEach((k,j)=>{
        const x=478+j%2*158,y=312+Math.floor(j/2)*31,pct=j===3?'%':'';
        const a=before[k]+pct,b=after[k]+pct;
        box(x,y-14,153,28,C.raised,null,4);
        text(['攻击','气血','防御','暴击'][j],x+7,y,14,C.soft);
        text(maxed?a:a+' → '+b,x+145,y,14,after[k]>before[k]?C.green:C.light,'right',true);
      });
      if(maxed){
        icon(ctx,635,423,77,'star');
        label('炉火纯青　·　十阶均已用大金壶',635,495,17,C.gold);
        label('基础 +'+now.percent+'%　·　同部位换装自动传承',635,533,15,C.soft);
        btn(481,562,308,46,'查看封印物',()=>switchTo('seal'),'jade',17);
      }else{
        text('基础 +'+now.percent+'% → +'+then.percent+'%',479,376,14,C.green,'left',true);
        text(refine?'补炼必成':q.miss===2?'保底必成':'成功率 '+q.chance+'%',792,376,15,q.chance===100?C.green:C.gold,'right',true);
        for(let j=0;j<3;j++){
          const x=477+j*107,n=seals.full[j],blocked=j<needed,hover=hit(x,392,102,44,()=>{
            if(blocked){toast('补炼只能换用更大的满器');return}
            chooseMat(j);
          });
          box(x,392,102,44,hover&&!blocked?'#245160':mat===j?'#453656':C.raised,
            mat===j?'#ebc3ff':hover?C.soft:C.line,6);
          Vessels.vessel(ctx,x+20,414,j,36,n?1:0);
          text(['小','中','大'][j]+' ×'+n,x+39,405,14,n&&!blocked?C.light:C.soft,'left',n>0,undefined,0,58);
          text(history[step]===j?'原用料':blocked?'不可用':Vessels.strength[j]+'%',x+39,424,13,blocked?C.soft:shade[j]);
        }
        price(492,457,q.gold,'gold');price(588,457,q.ore,'ore');
        text('消耗 '+q.material+' ×1',789,457,15,seals.full[mat]?'#e7baff':C.pink,'right');
        const hasSeals=seals.full[mat]>0;
        const canGuard=q.chance<100;
        const guardLabel=!seals.wards?'购买护封符':(seals.protect?'已选':'未选')+' 护封符 ×'+seals.wards;
        btn(478,481,154,36,guardLabel,()=>{
          v.pending=null;
          if(!seals.wards){switchTo('seal');return;}
          seals.protect=!seals.protect;
        },canGuard?(q.guard?'jade':'normal'):'off',15);
        text(q.chance===100?'必成，不耗符':q.guard?'失败仅扣符和钱':'失败消耗全部材料',790,499,15,
          q.chance===100||q.guard?C.green:C.pink,'right');
        if(refine&&r<MAX_RANK){
          text('补炼换料，不改变阶数',478,539,14,C.soft);
          btn(665,523,126,31,'继续升 +'+(r+1),()=>{v.adjust=null;chooseMat(null)},'jade',15)
        }else label(refine?'补炼仅替换本阶用料，强化等级不变':'点已升的阶数可补炼　·　失败两次后必成',635,538,14,C.soft);
        const confirmation=['forge',t,r,mat,step,history[step],q.guard].join('-');
        const action=refine?'补炼第 '+target+' 阶　·　'+q.material:'强化'+SLOT[t]+'   +'+target;
        btn(481,562,308,46,!hasSeals?'查看封印物  ·  需满'+q.material:v.pending===confirmation?(refine?'确认补炼，原满器不退':'确认无保护强化'):action,()=>{
          if(!hasSeals){switchTo('seal');return;}
          if(worn.rank!==r||slots[t]!==worn||v.mat!==mat||history[step]!==Vessels.track(s,t)[step])return;
          const perform=()=>{
            const result=Vessels.upgrade(s,t,mat,step);
            toast(result.message,result.success?C.gold:C.pink);
            if(result.ok){
              v.flash={at:performance.now(),slot:t,won:result.success};
              if(result.success){v.adjust=null;v.pending=null}
              if(window.SFX)SFX.play(result.success?'forge':'forgeFail');
            }
          };
          if(refine){ask(confirmation,'补炼将消耗本次材料，原满器不退',perform);return}
          if(canGuard&&!q.guard&&s.gold>=q.gold&&s.ore>=q.ore){
            ask(confirmation,'无保护，失败仍扣满器、铜钱和锻石',perform);
          }else perform();
        },!hasSeals?'jade':v.pending===confirmation?'red':'gold',17);
      }
      if(v.flash&&v.flash.slot===t){
        const progress=(performance.now()-v.flash.at)/900;
        if(progress>=1)v.flash=null;
        else{
          ctx.save();
          ctx.globalAlpha=1-progress;
          const x=504,y=272;
          const glow=ctx.createRadialGradient(x,y,2,x,y,43);
          glow.addColorStop(0,v.flash.won?'#fff4a7':'#ff775a');glow.addColorStop(1,'#ffaf5600');
          ctx.fillStyle=glow;ctx.fillRect(x-43,y-43,86,86);
          for(let j=0;j<10;j++){
            const a=j*Math.PI/5+progress*.75,radius=11+(22+j%4*6)*Math.sqrt(progress);
            const xx=x+Math.sin(a)*radius,yy=y+Math.cos(a)*radius+(v.flash.won?-10:20)*progress;
            if(v.flash.won)icon(ctx,xx,yy,7+j%3*3,'star');
            else {ctx.fillStyle='#ff9466';ctx.fillRect(xx,yy,3,5);}
          }
          ctx.restore();
        }
      }

      function buy(what,n) {
        if(!spend(n*(what==='pots'?12:35)))return;
        s[what]+=n;toast((what==='pots'?'金疮药':'锻石')+' +'+n,C.green);
      }
      text('药坊杂货',837,219,19,C.gold,'left',true);
      icon(ctx,858,274,42,'pot');
      text('金疮药',890,274,18,C.light,'left',true);text('12 铜钱',1100,274,16,C.gold,'right');
      label('H  回复 45% 气血、25% 内力',970,313,16,C.soft);
      btn(837,337,124,36,'购入 1 瓶',()=>buy('pots',1),'jade',16);
      btn(975,337,127,36,'购入 5 瓶',()=>buy('pots',5),'jade',16);
      icon(ctx,858,404,38,'ore');
      text('锻石',888,404,17,C.light,'left',true);
      btn(961,385,141,38,'35 铜钱购入',()=>buy('ore',1),'normal',16);
      ridge(837,439,265);
      text('打造'+SLOT[t],837,465,18,C.gold,'left',true);
      text(s.level+' 级 · 随机词缀',1102,465,15,C.soft,'right');
      for(const q of [2,3]) {
        const y=q===2?509:566, copper=q===2?20+4*s.level:90+7*s.level, ore=q===2?2:4;
        price(851,y,copper,'gold');price(930,y,ore,'ore');
        btn(982,y-20,120,40,'打造'+GRADES[q],()=>{
          if(bag.length>=CAP){toast('行囊已满，请先整理');return;}
          if(!spend(copper,ore))return;
          const made=create(t,s.level,q,2);bag.unshift(made);pick(made);v.page=0;
          switchTo('bag');toast('打造成功，获得 '+nameOf(s,made),QUALITY[q]);
        },q===2?'jade':'gold',16);
      }
      label('点击左侧装备可更换打造部位',970,605,14,C.soft);
    }
    shopContent();
    ctx.restore();
  }
  window.Gear={sale,rollSlot:(lv,q,slot)=>create(slot,lv,q),init,stats,drop,panel,auto,icon,rank,valid,score,take,yieldOre,quality:QUALITY,
    inspect,primary,preview,name:nameOf,attributes,equip,
    roll:(lv,q)=>create(Math.floor(Math.random()*4),lv,q),art,label:(s,i)=>GRADES[i.q]+'·'+nameOf(s,i)};
})();

