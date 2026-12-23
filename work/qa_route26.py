"""Local route and mechanism checks using source modules, without changing any saved slots."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import base64, re
P = Path(__file__).resolve().parent
TEST = r"""()=>{
 enabled=false;begin(0);back();
 const R=Route26, copy=o=>JSON.parse(JSON.stringify(o)), keys=new Set();
 const check=(b,h)=>{if(!b)throw Error(h+' '+JSON.stringify(R.place()))};
 let f=null,last=null,n=0;
 Online26.field=()=>f;
 Online26.send=(to,k,d)=>{last=copy(d);return true};
 function team(lead,x=150,y=G){
  const me=lead?'a':'b';f={me,leader:'a',key:R.place().key,epoch:'test',peers:[{id:'a',x:150,y:G,hp:100},{id:'b',x,y,hp:90}]}
 }
 function mirror(){
  team(true);const packet=copy(R.pack());team(false);
  check(R.apply(packet),'packet '+JSON.stringify(packet));
  check(!R.apply(packet),'duplicate');return packet
 }
 function validate(){
  const q=R.place();check(R.valid(q)&&!keys.has(q.key),'identity');keys.add(q.key);
  check(!R.valid({...q,key:'invalid'})&&!R.valid({...q,label:'错'})&&!R.valid({...q,z:12}),'invalid accepted');
  check(validHero(s),'invalid save on entry');
  const x=Math.round(sc.width*.41),old=sc;
  check(R.follow(q,{x,y:G,hp:1})&&sc===old&&p.x===x&&p.y===G,'same scene');
  check(validHero(s),'invalid save on movement');
  mirror();f=null;
  enter(0,q.r===4?0:4);
  check(R.follow(q,{x,y:G,hp:1})&&R.place().key===q.key,'cross-map entry');
  check(validHero(s),'invalid save after follow');back();n++
 }
 const next={z:0,r:1,b:0,m:0,key:'0.1.0.0',label:World.name(0,1,0)};
 check(!R.follow(next,{x:100,y:G})&&sc.room===4,'bypass');
 check(!R.follow({z:0,r:12,b:0,m:0,key:'0.12.0.0',label:Climb.title(0,12)},{x:100,y:G}),'hidden');
 s.clear=3;enter(0,3);team(true);const late=copy(R.pack());late.done=true;team(false);
 check(R.apply(late)&&!sc.done&&!World.ready(sc.ports[1]),'late boss gate');
 save();check(!sc.rec.done&&s.clear===3&&validHero(s),'late boss overwrite');
 enter(0,1);team(true);p.x=sc.lamps[1].x;p.y=sc.lamps[1].y;
 interact();const fresh=copy(R.pack());check(fresh.lit===2,'leader light');
 sc.lamps[1].open=false;team(false);check(R.apply(fresh)&&sc.lamps[1].open,'guest light');
 R.reset();team(true);check(R.pack().lit===0,'old save transfer');f=null;
 s.clear=48;s.level=60;
 for(let z=0;z<12;z++){
  for(const r of [0,1,2,3,4,6,7,8,9,11,12,13]){enter(z,r);validate()}
  for(let b=1;b<=2;b++){enter(z,b-1,b);validate()}
  for(let i=0;i<2;i++){Raid.init().mode=i;enter(z,14);validate()}
  for(let i=0;i<3;i++){Realm20.init(s).mode=i;enter(z,15);validate()}
  for(let k=0;k<12;k++){Dojo20.start(z,k);validate()}
 }
 for(let k=0;k<3;k++){Bamboo.start(k);validate()}
 for(let j=0;j<100;j++){s.tower=j;tower();validate()}
 enter(0,12);const platform=sc.fells.sites[1].rows[2][3];
 check(R.follow(R.place(),{x:Math.round(platform.x+platform.w/2),y:platform.y})&&p.y===platform.y&&sc.lift>0&&validHero(s),'terrace');
 function use(a){
  p.x=a.x;p.y=a.y;p.air=false;team(false,p.x,p.y);
  const o=approach();check(o&&R.interact(o),'missing interaction');
  team(true,p.x,p.y);
  check(!R.accept({...last,epoch:'old'},f.peers[1]),'stale');
  check(!R.accept({...last,x:p.x+800},f.peers[1]),'distant');
  check(R.accept(last,f.peers[1]),'rejected '+JSON.stringify(last));
  check(!R.accept(last,f.peers[1]),'replayed interaction')
 }
 enter(0,1);sc.down=4;sc.lamps.forEach(a=>a.open=false);
 for(const v of sc.lamps)use(v);
 check(sc.done&&sc.lamps.every(v=>v.open),'street');mirror();
 enter(0,12);
 for(const v of sc.climb.points.filter(q=>q.bit))use(v);
 check(s.climb.marks[0]===15,'hidden lights');mirror();
 const stock=JSON.stringify(s.temper);mirror();check(stock===JSON.stringify(s.temper),'duplicate grant');
 for(let z=0;z<12;z++){
  enter(z,14);const a=sc.raid;
  sc.mobs=[];a.guards=0;Raid.tick(.01);
  check(a.phase===1,'start puzzle');const packet=mirror();
  check(!R.apply({...packet,seq:packet.seq+1,raid:[]}), 'invalid puzzle');
  if([0,1,2,3,5,10,11].includes(z)){
   const i=z===10?1:0;use(a.points[i]);mirror();
   check(z===5?a.tones[0]===0:z===11?a.mask===1:z===2?a.bag:a.n===1,'mechanism');
  }else{
   const q=a.points[0]||{x:a.fire,y:G};
   p.x=50;p.y=G;a.guards=0;a.sec=3;team(true,q.x,q.y);Raid.tick(.1);mirror();
   check(z===4?a.heat>0:z===7?a.fire>240:z===8?a.cast:a.n===1,'stepping')
  }
 }
 enter(0,15);const h=sc.realm20;
 for(const i of h.route){const q=h.towers[i];q.alive=0;use(q);mirror()}
 check(h.n===3&&h.boss,'all towers');
 enter(0,6);mirror();
 for(const a of sc.pages){team(true,a.x,a.y+42);sc.elapsed+=.2;updatePatrol(.02)}
 check(sc.done&&sc.patrolWon,'letters');
 back();const finish=copy(R.pack());sc.done=false;team(false);
 check(R.apply(finish)&&sc.done,'watch finish');const pay=s.gold;
 check(!R.apply(finish)&&s.gold===pay,'duplicate prize');
 enter(1,7);team(true,sc.kidX,G);p.x=2600;updatePatrol(.02);check(sc.kidX>149,'escort');
 enter(1,8);sc.elapsed=2;team(true);updatePatrol(1.2);mirror();check(sc.wave===1,'patrol wave');
 Bamboo.start(2);Bamboo.tick(2);mirror();check(sc.bamboo.spawn===1,'mountain wave');
 enter(0,1);team(true,1100,-3000);Fells.tick();check(sc.fells.awakened,'high');
 check(validHero(s),'invalid final save');
 return {mapVariants:n,raidPuzzles:12,ok:true}
}"""
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='msedge',headless=True)
    pg=browser.new_page()
    errors=[]
    pg.on('pageerror',lambda e:errors.append(str(e)))
    pg.add_init_script('window.requestAnimationFrame=()=>0')
    names=re.search(r"names='(.*?)'",(P/'build.py').read_text('utf8'))[1].split()
    for m in ['route26','online26']:
        if m not in names:names.append(m)
    atlas=','.join('"data:image/png;base64,'+base64.b64encode((P/f'art{i}.png').read_bytes()).decode()+'"' for i in range(10))
    js='\n'.join('<script>\n'+(P/(m+'.js')).read_text('utf-8-sig')+'\n</script>' for m in names)
    src=(P/'shell.html').read_text('utf8').replace('/*ATLAS*/',atlas).replace('<!--MODULES-->',js)
    pg.route('**/shell.html',lambda r:r.fulfill(body=src,content_type='text/html; charset=utf-8'))
    pg.goto((P/'shell.html').as_uri())
    assert not errors,errors
    print(pg.evaluate(TEST))
    assert not errors,errors
    browser.close()
