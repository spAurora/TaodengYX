const fs=require('fs'),vm=require('vm'),path=require('path'),ctx=vm.createContext({});ctx.window=ctx
function read(name){return fs.readFileSync(path.join(__dirname,name+'.js'),'utf8')}
for(const n of ['lore','letters','roads','shrine','world','flavour'])vm.runInContext(read(n),ctx)
function arr(f,k){let text=read(f),m=text.indexOf('const '+k);if(m<0)throw Error(k);let t=text.slice(text.indexOf('[',m),text.indexOf(';',m));return vm.runInContext(t,ctx)}
let {BOOK,ROADS,LETTERS}=ctx
const areas=vm.runInContext('BOOK.map((_,z)=>[World.size(z,4),...[0,1,2,3].map(r=>World.size(z,r)),World.size(z,0,1),World.size(z,1,2)])',ctx)
const riddles=vm.runInContext('Shrine.rows.map((v,i)=>[v[0],v[1],v[2+Shrine.answers[i]],v[5]])',ctx)
const ai=vm.runInContext(read('battle').match(/const patterns=(.+);/)[1],ctx)
console.log(JSON.stringify({BOOK,ROADS,LETTERS,ai,areas,riddles,moves:arr('skills','moves'),paths:arr('skills','paths'),fish:arr('fishing','species'),honor:arr('honor','defs').map(v=>[v.name,v.seal,v.key,v.goal,v.atk,v.hp,v.def,Math.round(v.crit*100),v.gold,v.ore])}))

