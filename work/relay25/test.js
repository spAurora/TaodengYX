'use strict';
// Node 22+; all connections use the loopback interface and ephemeral ports.
const assert=require('node:assert/strict');
const {once}=require('node:events');
const {setTimeout:delay}=require('node:timers/promises');
const WS=require('./vendor/ws');
const {createRelay}=require('./server');
global.window=globalThis;
require('../relay25.js');
const CODE='8FA02D3A11FE',OTHER='EA456BA94D62';
function checkEventually(fn,ms=2500){
 const start=Date.now();
 return (async()=>{
  while(!fn()){
   if(Date.now()-start>=ms)throw Error('timed out: '+fn);
   await delay(10)
  }
 })()
}
async function withServer(test,options={}){
 const app=createRelay(options);
 app.request.listen(0,'127.0.0.1');
 await once(app.request,'listening');
 const url='ws://127.0.0.1:'+app.request.address().port+'/relay';
 try{await test(url,app)}
 finally{app.stop()}
}
function open(url,host=true,key=CODE){
 const p={opened:0,log:[],msgs:[],reasons:[]};
 p.link=Relay25.open(url,host,key,()=>p.opened++,x=>p.msgs.push(x),x=>p.log.push(x),x=>p.reasons.push(x));
 return p
}
async function closed(p,pattern){
 await checkEventually(()=>p.reasons.length>0);
 assert.equal(p.reasons.length,1);assert.match(p.reasons[0],pattern)
}
async function pair(url,key=CODE){
 const a=open(url,true,key);
 assert.equal(a.link.send('not ready'),false);
 await checkEventually(()=>a.log.includes('中继房间已创建，等待队友'));
 assert.equal(a.opened,0);
 const b=open(url,false,key);
 await checkEventually(()=>a.opened===1&&b.opened===1);
 return [a,b]
}
async function raw(url){
 const w=new WS(url,'taodeng-duo.v1',{origin:'null'});
 await once(w,'open');return w
}
async function expectClose(w,code,trigger){
 const done=once(w,'close');
 trigger();
 const [got]=await done;assert.equal(got,code)
}
async function test(){
 for(const url of ['ws://example.com/','ws://localhost.invalid','ws://localhost@external.test','ws://127.0.0.1:123?q=code','ws://127.1','http://localhost','wss://someone:pw@host','file://whatever']){
  await closed(open(url),/填写/);
 }
 await closed(open('ws://127.0.0.1',true,'not-a-code'),/十二位/);
 await withServer(async url=>{
  const a=open(url);
  await checkEventually(()=>a.log.length===2);
  await closed(open(url),/占用/);
  await closed(open(url,false,OTHER),/不存在/);
  assert.equal(a.opened,0);
  const b=open(url,false);
  await checkEventually(()=>a.opened===1&&b.opened===1);
  await closed(open(url,false),/已有两人/);
  await closed(open(url,true),/占用/);
  const [c,d]=await pair(url,OTHER);
  const payloads=['W','R','J:'+OTHER,'','🌙灯','{"opaque":123}','x'.repeat(32768)];
  for(const text of payloads)assert.equal(a.link.send(text),true);
  d.link.send('other');
  await checkEventually(()=>b.msgs.length===payloads.length&&c.msgs.length===1);
  assert.deepEqual(payloads,b.msgs);assert.deepEqual(c.msgs,['other']);
  assert.equal(a.msgs.length+d.msgs.length,0);
  a.link.close();a.link.close();await closed(b,/离开/);
  await closed(open(url,true),/占用/);
  await closed(open(url,false),/不存在/);
  d.link.close();await closed(c,/离开/);
  assert.equal(a.reasons.length,0);
 });
 console.log('PASS URL, ownership, two-player limit, room isolation, disconnect, quarantine and raw UTF-8');
 await withServer(async url=>{
  const [a,b]=await pair(url),sentA=[],sentB=[];
  const start=performance.now();
  for(let step=0;step<120;step++){
   if(step%3===0){
    const v=JSON.stringify({n:step,s:'x'.repeat(12800)});
    assert(a.link.send(v));sentA.push(v)
   }
   if(step%2===0){
    const v=JSON.stringify({tick:step,dir:1});
    assert(b.link.send(v));sentB.push(v)
   }
   await delay(Math.max(0,start+(step+1)*1000/60-performance.now()))
  }
  await checkEventually(()=>a.msgs.length===60&&b.msgs.length===40);
  assert.deepEqual(sentA,b.msgs);assert.deepEqual(sentB,a.msgs);
  assert.equal(a.link.send('灯'.repeat(11000)),false);await closed(a,/过大/);await closed(b,/离开/);
 });
 console.log('PASS 40 snapshots >12800 bytes @20 Hz, 60 inputs @30 Hz; ordered, lossless, size limit');
 let time=0;const clock=()=>time;
 await withServer(async (url,app)=>{
  const idle=await raw(url);
  await expectClose(idle,4001,()=>{time+=8100;app.sweep()});
  const bad=await raw(url);await expectClose(bad,4002,()=>bad.send('H:BAD'));
  const bin=await raw(url);await expectClose(bin,4002,()=>bin.send(Buffer.from('H:'+CODE)));
  const huge=await raw(url);await expectClose(huge,1009,()=>huge.send('z'.repeat(32769)));
  const [a,b]=await pair(url);
  for(let i=0;i<130;i++)a.link.send('ping');
  await closed(a,/频繁/);await closed(b,/离开/);
  const [c,d]=await pair(url,OTHER);
  for(let i=0;i<55;i++){c.link.send('w'.repeat(32000));await delay(3)}
  await closed(c,/频繁/);await closed(d,/离开/)
 },{clock});
 console.log('PASS handshake timeout, bad frame, binary, oversize, per-player rate and bandwidth limits');
 await withServer(async (url,app)=>{
  let a=open(url);await checkEventually(()=>a.log.length===2);
  time+=600001;app.sweep();await closed(a,/等待超时/);
  time+=61000;app.sweep();
  const [b,c]=await pair(url);
  time+=14400001;app.sweep();await closed(b,/时限/);await closed(c,/时限/);
  const [d,e]=await pair(url,OTHER);
  time+=61000;app.sweep();await closed(d,/无响应/);await closed(e,/离开/)
 },{clock});
 console.log('PASS waiting TTL, code reuse delay, room TTL and stale peers');
 await withServer(async url=>{
  for(const [origin,ip] of [['null',null],['null','192.0.2.1, 192.0.2.2'],['https://unrelated.example','192.0.2.1']]){
   const external=new WS(url,'taodeng-duo.v1',{origin,headers:ip?{'X-Forwarded-For':ip}:{}});
   await once(external,'error');
  }
  const host=new WS(url,'taodeng-duo.v1',{origin:'null',headers:{'X-Forwarded-For':'192.0.2.1'}});
  await once(host,'open');host.send('H:'+CODE);
  const [wait]=await once(host,'message');assert.equal(wait.toString(),'W');host.close()
 },{proxy:true});
 console.log('PASS reverse proxy identity and origin checks')
 await withServer(async url=>{
  const [a,b]=await pair(url);
  await closed(open(url,true,OTHER),/繁忙/);
  const sockets=[];
  for(let i=0;i<10;i++)sockets.push(await raw(url));
  const forbidden=new WS(url,'taodeng-duo.v1');
  await once(forbidden,'error');
  sockets.forEach(w=>w.close());
  a.link.close();await closed(b,/离开/)
 },{capacity:1});
 console.log('PASS room capacity and simultaneous IP connection limits')
}
const watchdog=setTimeout(()=>{console.error('relay tests timed out');process.exit(1)},20000);
test().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>clearTimeout(watchdog));
