// Offline structural checks for the actual JS build manifest. No new dependencies.
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8').replace(/\r\n/g,'\n');
const names=read('build.py').match(/^names='([^']+)'/m)[1].split(' ');
assert.equal(new Set(names).size,names.length,'duplicate script in bundle');
const modules=new Map();
for(const n of names){
 const src=read(n+'.js');
 assert.ok(src.trim(),n+' is empty');
 modules.set(n,new vm.Script(src,{filename:n+'.js'}));
}
for(const [def,use] of [['martial23','tech23'],['mystic23','tech23'],['frame22','main'],['render23','menus'],['main','menus']]){
 assert.ok(names.includes(def)&&names.indexOf(def)<names.indexOf(use),def+' must precede '+use)
}
// Build all valid combinations using the in-game skill constructors. The route
// reuses slots 25..29, so an ID by itself is not a permanent catalogue key.
const ctx=vm.createContext({});ctx.window=ctx;
const selected=['skills','school','codex17','martial23','mystic23','tech23','tree24','moves24','volts24','blade24','bow24','fist24','rune24'];
for(const n of names)if(selected.includes(n))modules.get(n).runInContext(ctx);
const special=new Set(),all=new Set(),variants=new Map(),table={...ctx.Martial23,...ctx.Mystic23};
for(let job=0;job<4;job++){
 for(const tier of [1,2])for(const branch of [1,2]){
  const s={job,tier,lineage:{path:branch}},list=ctx.Codex17.list(s).concat(ctx.School.list(s));
  assert.equal(list.length,30);
  const rows=ctx.Tree24.rows(job);
  assert.equal(rows.length,5);
  assert.deepEqual(Array.from(rows.flat()).sort((a,b)=>a-b),Array.from({length:24},(_,i)=>i+1));
  rows.forEach(row=>row.forEach((id,i)=>{
   assert.equal(ctx.Tree24.parent(id,job),row[i-1]??-1);
   if(i)assert.ok(list[id].unlock>list[row[i-1]].unlock,'nonascending tree '+job+'/'+id);
  }));
  list.forEach((a,i)=>{
   assert.equal(i,a.id);
   const key=job+':'+a.name;
   assert.ok(a.unlock>=25?a.name.length===4:[2,3].includes(a.name.length),'skill name length '+key);
   const q=ctx.Tech23.decorate(a,job).tech23;
   assert.ok(q,'missing skill '+key);
   assert.ok(q.desc&&Number.isFinite(q.lift)&&q.width>0&&q.times.length&&q.times.every((v,j)=>v>=0&&v<1&&(!j||v>q.times[j-1])),key+' timing/geometry');
   assert.ok(!ctx.Tech23.describe(a).includes('undefined'),key+' gain');
   assert.ok(['shot','chain','aura','line','arc','ring','pull','rise','rain','return','pillar','wave'].includes(q.shape),key+' shape');
   all.add(key);
   ctx.Moves24.decorate(a,job);
   if(a.special24){
    assert.ok(a.id>0&&a.id<21&&a.special24.dur<=2.4&&a.tech23.desc===a.special24.desc);
    special.add(key)
   }
   const tuple=[q.shape,q.when,q.gain].join('/');
   assert.ok(!variants.has(tuple)||variants.get(tuple)===key,key+' duplicates '+variants.get(tuple));variants.set(tuple,key)
  })
 }
}
assert.deepEqual([...all].sort(),Object.keys(table).sort());
assert.equal(all.size,164);
assert.equal(special.size,33);
const code=names.map(n=>read(n+'.js'));
const lines=code.reduce((a,b)=>a+b.trimEnd().split('\n').length,0);
const consumers=code.filter(s=>/\bsc\??\./.test(s)).length;
const readers=code.filter(s=>/\bs\??\./.test(s)).length;
const battle=read('battle.js');
const calls=[...new Set([...battle.matchAll(/\b([A-Z][\w]*)\.\w+\s*\(/g)].map(r=>r[1]).filter(n=>!['Math','JSON','Array','Object','Number','String'].includes(n)))];
console.log(JSON.stringify({scripts:names.length,lines,mentionsSc:consumers,mentionsS:readers,battleCallSitesByObject:calls.length,skills:all.size,distinctCombos:variants.size,customActions:special.size}));
