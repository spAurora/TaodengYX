;(() => {
  'use strict';
  // 同一套检查适用于 JSON 文件中的 hero 和浏览器存档，校验过程不改变角色。
  const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
  const number=(n,hi=1e12)=>Number.isFinite(n)&&n>=0&&n<=hi;
  const integer=(n,hi=1e12,lo=0)=>Number.isSafeInteger(n)&&n>=lo&&n<=hi;
  const list=(a,len,check)=>Array.isArray(a)&&a.length===len&&a.every(check);
  const optional=(x,check)=>x===undefined||check(x);
  const flag=x=>x===true||x===false||x===0||x===1;
  function indexed(a,size,check){
    return obj(a)&&Object.keys(a).every(key=>{
      const n=Number(key);
      return integer(n,size-1)&&String(n)===key&&check(a[key],n);
    });
  }
  // 未识别的轻量扩展可随旧档保留，避免过深的异常数据让下一次保存无法序列化。
  function shallow(x,depth=0){
    if(x===null||typeof x!=='object')return typeof x!=='number'||Number.isFinite(x);
    return depth<12&&Object.keys(x).every(k=>shallow(x[k],depth+1));
  }
  function validHero(d){
    try {
      if(!obj(d)||d.v!==2||!shallow(d)||!optional(d.uid26,x=>typeof x==='string'&&/^[a-f0-9]{24}$/.test(x))||!Trade26.valid(d))return false;
      if(!integer(d.job,3)||!integer(d.tier,2)||!integer(d.level,60,1)||
         !integer(d.clear,48)||!integer(d.tower,100))return false;
      // 恢复、吸血和内力回复都保留小数。资源、经验与击杀数必须是整数。
      if(!number(d.hp)||!number(d.mp)||!number(d.play)||
         ![d.gold,d.ore,d.pots,d.kills,d.deaths,d.xp].every(x=>integer(x))||
         !optional(d.saved,x=>integer(x,8640000000000000)))return false;
      if(!list(d.pos,2,x=>integer(x,11)))return false;
      const [z,r]=d.pos;
      // 夜巡在村镇读档。百鬼楼随机取景，允许使用剧情尚未到达的地区。
      if(r>5||(r<4&&z*4+r>d.clear)||(r===4&&z*4>d.clear)||
         ((r===5||d.tower>0)&&d.clear<4))return false;
      if(!list(d.side,12,n=>integer(n,2))||
         !indexed(d.chests,48,(v,id)=>id%4!==3&&flag(v))||
         !indexed(d.seen,48,n=>integer(n))||
         !indexed(d.intros,12,flag)||!indexed(d.lit,12,n=>integer(n,15))||
         !indexed(d.record,48,n=>number(n)))return false;

      if(!optional(d.riddles,v=>integer(v,4095)))return false;
      if(!Dojo20.valid(d)||!Satchel20.valid(d)||!Sigil20.valid(d)||!Looter20.valid(d)||!Costume20.valid(d)||!Mastery20.valid(d)||!Realm20.valid(d)||!Farm20.valid(d)||!Scroll18.valid(d)||!Wish18.valid(d)||!Forage.valid(d)||!Bounty18.valid(d)||!Forge18.valid(d)||!Storage18.valid(d)||!Spell.valid(d)||!Lineage.valid(d)||!Wardrobe.valid(d)||!Haul.valid(d)||!Climb.valid(d)||!Fells.valid(d)||!Craft.valid(d)||!Hunt.valid(d)||!Raid.valid(d)||!Mine.valid(d)||!Guild.valid(d)||!Traces.valid(d)||!World.valid(d)||!Market.valid(d)||!Feast.valid(d)||!Bamboo.valid(d)||!After.valid(d)||!Pairs.valid(d)||!Bowl.valid(d)||!obj(d.gear)||!Gear.valid(d)||!obj(d.arts)||!Fishing.valid(d))return false;
      // 武学模块内统一检查悟性总数、各招上限、灵契阶数及心愿条件。
      Arts.stats(d);
      if(d.fish!==undefined){
        const m=d.fish.meal;
        if(!obj(d.fish)||(m!=null&&(!obj(m)||m.level<1||m.end>d.play+360.001)))return false;
      }
      if(d.honor!==undefined){
        const h=d.honor;
        if(!obj(h)||!integer(h.claimed,0xffffff)||!integer(h.equipped,23,-1)||
           (h.equipped>=0&&!(h.claimed&(1<<h.equipped))))return false;
      }
      if(d.core!==undefined&&(!list(d.core,4,v=>integer(v,180))||
         d.core.reduce((a,b)=>a+b,0)>d.level*3))return false;
      if(!optional(d.alias,v=>typeof v==='string'&&v.length<=8))return false;
      if(!optional(d.soul,x=>number(x,100))||!optional(d.soulType,x=>integer(x,2))||
         !optional(d.eyeUntil,x=>number(x,d.play+20.001))||
         !optional(d.clues,x=>indexed(x,12,flag))||
         !integer(d.look,3)||typeof d.hard!=='boolean'||typeof d.alias!=='string'||
         !optional(d.soulTip,x=>typeof x==='boolean'))return false;
      return true;
    }catch{return false;}
  }
  window.validHero=validHero;
})();
