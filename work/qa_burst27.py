"""Offline Edge tests for real contacts, deterministic previews and party budgets.
Run python -X utf8 work/qa_burst27.py [--built] [--image PATH].
"""
from pathlib import Path
import argparse,base64,re
from playwright.sync_api import sync_playwright
P=Path(__file__).resolve().parent

def stage(page,built):
    if built:
        page.goto((P.parent/'outputs'/'桃灯夜行.html').as_uri())
        return
    names=re.search(r"names='(.*?)'",(P/'build.py').read_text('utf8'))[1].split()
    for extra in ('luster27','burst27'):
        if extra not in names:names.insert(names.index('main'),extra)
    art=','.join('"data:image/png;base64,'+base64.b64encode((P/f'art{i}.png').read_bytes()).decode()+'"' for i in range(10))
    js='\n'.join('<script>\n'+(P/(n+'.js')).read_text('utf-8-sig')+'\n</script>' for n in names)
    html=(P/'shell.html').read_text('utf-8-sig').replace('/*ATLAS*/',art).replace('<!--MODULES-->',js)
    page.route('**/shell.html',lambda r:r.fulfill(body=html,content_type='text/html; charset=utf-8'))
    page.goto((P/'shell.html').as_uri())

TEST="""()=>{
 const ok=(v,msg)=>{if(!v)throw Error(msg)};
 slot=1;begin(1);back();enabled=false;s.level=48;stats();enter(0,16);
 const cv=document.createElement('canvas');cv.width=350;cv.height=330;
 const g=cv.getContext('2d',{willReadFrequently:true}),clear=()=>g.clearRect(0,0,350,330);
 const snap=()=>cv.toDataURL(),blank=snap(),before=()=>JSON.stringify([s,p,sc,keys,stopTime,shake]);
 const original=Display18.effects,random=Math.random,paint=Burst27.paint;
 let own=2,ally=1,count=0,remote=0;
 Display18.effects=(peer=false)=>peer?ally:own;
 Burst27.paint=(...args)=>{count++;if(args[1].remote)remote++;return paint(...args)};
 const mob={x:175,y:200,phase:.91};
 const preview=(e,age)=>{
   clear();g.globalAlpha=.81;g.lineWidth=4;g.fillStyle='#123456';
   const old=JSON.stringify([e,mob]);
   const active=Burst27.preview(g,e,mob,age);
   ok(JSON.stringify([e,mob])===old,'preview mutated an actor');
   ok(g.getTransform().isIdentity&&g.lineWidth===4&&g.fillStyle==='#123456'&&g.globalAlpha===.81,'preview leaked canvas state');
   ok(active===!!own,'fallback');return snap()
 };
 function image(){clear();count=remote=0;Strike25.draw(g);return snap()}
 const kinds=['fire','ice','thunder','earth','wind','shadow','water','light'];
 try{
   const state=before();
   Math.random=()=>{throw Error('randomness in hit rendering')};
   const colors=new Set();
   for(const element of kinds){
     const e={job:1,x:0,id:4,element};
     const first=preview(e,.083);colors.add(first);
     ok(first!==blank&&preview(e,.23)!==first&&preview(e,.083)===first,'seek '+element);
     ok(preview(e,-1)===blank&&preview(e,.29)===blank,'expired');
     own=1;ok(preview(e,.083)!==first,'simplified');
     own=0;ok(preview(e,.083)===blank,'original');own=2
   }
   ok(colors.size===8&&state===before(),'motifs or play state');
   screenShake=false;sc.cam=0;sc.lift=0;sc.elapsed=0;
   const samples=new Set();
   for(let rank=0;rank<3;rank++){
     sc.elapsed=rank;Strike25.hit(mob,1,5,'none',rank>0,rank===2);
     sc.elapsed+=.091;
     const pass=before(),pic=image();
     ok(count===1&&remote===0&&image()===pic&&pass===before(),'local hit');
     samples.add(pic);own=0;ok(image()!==pic&&count===0,'old rendering');
     own=2;sc.elapsed+=.22;ok(image()===blank,'contact leaked');
   }
   ok(samples.size===3,'critical grades');
   Strike25.hit(mob,1,4,'freeze',false,false,1,true);
   const remoteShots=[];
   for(ally=0;ally<=2;ally++){
     own=0;const pic=image();remoteShots.push(pic);own=2;
     ok(pic===image()&&remote===Number(ally>0),'peer setting');
   }
   ok(new Set(remoteShots).size===3,'distinct ally levels');
   sc.elapsed+=1;ally=2;own=2;
   for(let n=0;n<90;n++)Strike25.hit({x:180,y:203},1,4,'freeze',true,true);
   image();ok(count===1,'overlapping swarm budget '+count);
   sc.elapsed+=1;
   for(let n=0;n<20;n++)Strike25.hit({x:100+n%7*160,y:170+Math.floor(n/7)*178},n%4,4,'freeze',true,true,1,!!(n%2));
   image();ok(count===4&&remote===0,'local priority');
   own=ally=1;image();ok(count===2,'reduced budget');
   own=1;ally=2;image();ok(count<=4&&count-remote<=2,'shared budget');
   Math.random=random;own=2;
   let previews=0;const sample=Burst27.preview;
   try{
     Burst27.preview=(...a)=>{const shown=sample(...a);if(shown)previews++;return shown};
     render(); // The normal HUD initializes default spell bars for a new game.
     Preview21.open(5);const clean=before();
     for(let i=0;i<24;i++){t+=.085;clicks=[];Preview21.panel()}
     const after=before(),k=Array.from(after).findIndex((v,k)=>v!==clean[k]);
     ok(previews>0,'no active previews');
     ok(after===clean,'actual preview mutated '+k+' '+clean.slice(k-40,k+50)+' / '+after.slice(k-40,k+50));
   }finally{Burst27.preview=sample;Preview21.close()}
   return {previews,elements:colors.size,critGrades:samples.size,peerLevels:new Set(remoteShots).size,overlap:1,peak:4}
 }finally{Math.random=random;Burst27.paint=paint;Display18.effects=original;screenShake=true}
}"""

GALLERY="""()=>{
 const out=document.createElement('canvas');out.width=1280;out.height=840;
 const pen=out.getContext('2d');pen.fillStyle='#101c2a';pen.fillRect(0,0,out.width,out.height);
 const source=[4,5,8,6,9,10,7,12,4,5,8,6],label=['冰','雷','火','影','水','风','土','光'];
 const orig=Display18.effects;Display18.effects=()=>2;
 try{
 for(let n=0;n<12;n++){
   const job=1,rank=n<8?0:n<10?1:2,id=source[n];
   slot=job;begin(job);back();s.level=48;stats();enter([1,3,2,0][n%4],0);
   fog=0;sc.cam=930;sc.lift=0;notices=[];sc.mobs=[];sc.elapsed=6;sc.lamps=[];sc.platforms=[];sc.footholds=[];
   p.x=1314;p.fx=p.x-104;p.dir=1;p.y=p.fy=G;
   const m=addMob(1570,G,n%3,false,false);m.dir=-1;m.max=m.hp=1e6;
   impact26(m,371,Spell.list()[id].effect,1,false,id,job,!!rank,rank===2,false);
   const time=[.065,.075,.096,.128][n%4];sc.elapsed+=time;
   for(const f of sc.floats)f.t=time;
   Frame22.paint(()=>world());
   const x=n%4*320,y=Math.floor(n/4)*280;
   pen.drawImage(canvas,483,G-202,314,240,x+3,y+36,314,240);
   pen.fillStyle='#ffdda6';pen.font='bold 17px Microsoft YaHei';
   pen.fillText((rank===2?'超级暴击':rank?'暴击':label[n])+' · '+Spell.list()[id].name,x+13,y+25)
 }
 return out.toDataURL('image/jpeg',.95)
 }finally{Display18.effects=orig}
}"""
def main():
    parser=argparse.ArgumentParser()
    target=parser.add_mutually_exclusive_group()
    target.add_argument('--built',action='store_true')
    target.add_argument('--source',action='store_true',help='default, render workspace source scripts')
    parser.add_argument('--image',type=str,help='JPG path or - for a data URL')
    args=parser.parse_args()
    with sync_playwright() as pw:
        b=pw.chromium.launch(channel='msedge',headless=True,args=['--mute-audio'])
        pg=b.new_page(offline=True,viewport={'width':1280,'height':720})
        errors=[]
        pg.on('pageerror',lambda e:errors.append(str(e)[:240]))
        pg.add_init_script("window.requestAnimationFrame=()=>0;window.setInterval=()=>0")
        stage(pg,args.built)
        pg.wait_for_selector('#splash',state='detached',timeout=20000)
        if args.image:
            url=pg.evaluate(GALLERY)
            if args.image=='-':print(url,flush=True)
            else:Path(args.image).write_bytes(base64.b64decode(url.split(',')[1]))
        print(pg.evaluate(TEST))
        assert not errors,errors
        b.close()
if __name__=='__main__':main()
