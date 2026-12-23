"""Verify the 64 original moves against the profession tree. No game output or saves are written."""
from pathlib import Path
import subprocess

HERE = Path(__file__).resolve().parent

TEST = r"""
const assert=require('node:assert/strict');
global.window=global;
for(const m of ['skills','lineage','codex17','school'])require('./'+m+'.js');
const effects=new Set('burn bind freeze stun slow drain shatter none'.split(' '));
const types=new Set('fan line nova sky frost arc vortex wave trap lunge'.split(' '));
const elements=new Set('wind water light fire thunder ice earth shadow'.split(' '));
const rewards=new Set('echo ignite execute snare mend pierce shield focus'.split(' '));
const signatures=new Set(),names=new Set(),rewardUse={},schools=new Set();
const legacy=new Set();
let courses=0,maxChainMP=0;
global.float=()=>{};
// The isolated test has no spell toolbar. Reset may still request its cleanup.
global.Spell={clearSchool(d){assert(!d.spells)}};
for(let job=0;job<4;job++){
 const fresh={job,tier:0,level:38};Arts.init(fresh);
 for(const m of Codex17.list(fresh))legacy.add(m.name);
 assert.deepEqual(School.list(fresh),[]);
 for(let tier=1;tier<=2;tier++){
  const before={...fresh,tier};
  const common=School.list(before);
  assert.deepEqual(common.map(m=>m.id),[25,26]);
  assert(common.every(m=>m.school===Arts.paths[job][tier-1][0]));
  for(let path=0;path<=2;path++){
   const d={...before,lineage:{path,r:[0,0,0],foes:8,elite:1,arts:4,boss:2,drill:24,study:0},mp:190,hp:400};
   assert(Lineage.valid(d));
   const snap=JSON.stringify(d),book=School.list(d);
   assert.equal(JSON.stringify(d),snap);
   assert.deepEqual(book.slice(0,2),common);
   const n=path?5:2;
   assert.equal(book.length,n);
   const title={atk:0,crit:0,hp:0,def:0,leech:0,speed:0,pet:0};
   Lineage.stats(d,title);
   const limits=[12,18,28,32,38];
   for(let k=0;k<n;k++){
    const m=book[k];
    assert.equal(m.id,25+k);
    assert.equal(m.unlock,limits[k]);
    assert.equal(m.school,k<2?common[0].school:title.title);
    assert.equal(m.cd,0);
    assert(types.has(m.type)&&elements.has(m.element)&&effects.has(m.effect)&&rewards.has(m.rune));
    assert(/^#[0-9a-f]{6}$/.test(m.color));
    assert(Number.isInteger(m.count)&&m.count>0&&m.count<=6);
    assert(m.range>=250&&m.range<=700&&m.mult>2&&m.mult<6.3&&m.span>=.48&&m.span<=1.45);
    assert(m.mp>=20&&m.mp<=46&&m.mult/m.mp<.16);
    if(m.type==='frost')assert.equal(m.element,'ice');
    if(m.type==='arc')assert.equal(m.element,'thunder');
    if(path&&k<2)continue;
    assert(m.name&&m.desc&&m.chain&&!names.has(m.name));
    const shape=[m.type,m.element,m.effect,m.rune,m.count].join(':');
    assert(!signatures.has(shape),m.name+' '+shape);
    signatures.add(shape);names.add(m.name);schools.add(m.school);
    rewardUse[m.rune]=(rewardUse[m.rune]||0)+1;
   }
   const chain=book.at(-1).chain.split('→');
   global.sc={mobs:[{x:80,y:0,hp:99}],fx:[]};
   global.st={atk:100,mp:214,hp:700};global.p={x:0,y:0,dir:1,combo:0,ifr:0};
   let taps=0,cost=0;
   for(const name of chain){
    const cast=name==='J'?{id:0,mp:0}:book.find(m=>m.name===name);
    assert(cast,'unavailable '+name);
    p.combo=cast.id?0:taps++%3;
    if(cast.id)taps=0;
    Lineage.cast(d,cast.id);
    cost+=cast.mp;
   }
   assert(cost<=100+3*book.at(-1).unlock,'excess cost '+cost);
   maxChainMP=Math.max(cost,maxChainMP);
   if(path){
    assert(chain.includes(book[4].name));
    assert(sc.fx.some(m=>m.fromSect&&m.name===title.title),'missing follow-up '+title.title);
    courses++
   }
   if(path){
    const base=School.list(d);
    d.lineage.study=40;d.lineage.r=[3,0,2];assert(Lineage.valid(d));
    for(const cast of book){
     const original=base[cast.id-25];
     Lineage.modify(d,cast);
     assert.equal(cast.mp,original.mp-2);
     assert(Math.abs(cast.mult-original.mult*1.09)<1e-8)
    }
    assert.deepEqual(School.list(d),base)
   }
   book[0].mp=0;assert.deepEqual(School.list(d).slice(0,2),common);
   Lineage.reset(d);assert.deepEqual(School.list(d),common);
   d.tier=0;assert.deepEqual(School.list(d),[]);
  }
 }
}
assert.equal(names.size,64);assert.equal(courses,16);assert.equal(schools.size,24);
assert.equal(Object.keys(rewardUse).length,8);
for(const n of names)assert(!legacy.has(n));
console.log('PASS',names.size,'moves,',schools.size,'schools,',courses,'follow-ups. Max chain MP',maxChainMP);
console.log(JSON.stringify(rewardUse));
"""


if __name__ == "__main__":
    subprocess.run(["node", "-"], cwd=HERE, input=TEST, encoding="utf-8", check=True)
