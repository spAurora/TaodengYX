"""Run python work/qa_costume20.py [--bundled] [--photo] in an isolated browser."""
from pathlib import Path
import sys,base64
from playwright.sync_api import sync_playwright
HERE=Path(__file__).resolve().parent
GAME=HERE.parent/'outputs/桃灯夜行.html'
CHECK="""()=>{
 begin(0);back();enabled=false;fog=0;notices=[];
 const d=Costume20.init(s);
 const chk=(a,b)=>{if(!a)throw Error(b)};
 chk(d.mask===15&&Costume20.valid(s),'init');
 for(const mask of [16,-1,.5,1e9,null,'1'])chk(!Costume20.valid({...s,costume20:{mask}}),'bad mask');
 const o=document.createElement('canvas');o.width=248;o.height=212;
 const g=o.getContext('2d',{willReadFrequently:true});
 let checks=0;const style={coat:3,weapon:3,dye:6,hair:4,face:4,hat:2,back:1};
 const set=lv=>s.gear.slots.map((i,j)=>({...i,level:lv}));
 function hash(actor,t=1.4){
  g.clearRect(0,0,o.width,o.height);drawHero(g,actor.dir===-1?154:94,168,actor,t,1.2);
  const m=g.getTransform();chk(m.isIdentity&&g.globalAlpha===1,'unbalanced transform');
  const pixels=g.getImageData(0,0,o.width,o.height).data;
  let h=3;for(let i=0;i<pixels.length;i++)h=Math.imul(h^pixels[i],16777619);
  checks++;return h
 }
 for(let job=0;job<4;job++){
  const poses=[{},{run:true,dir:-1},{combo:2,attack:.26},{skill:2,attack:.26},{air:true,vy:320},{dash:true}];
  for(const skin of [null,style]){
   for(const pose of poses){
    const seen=new Set();
    for(let i=1;i<=12;i++)seen.add(hash({job,style:skin,items20:set(i*5),...pose}));
    chk(seen.size===12,'identical tiers '+job+' '+JSON.stringify(pose));
   }
   const actor={job,style:skin,items20:set(60)};
   for(let j=0;j<4;j++){
    const seen=new Set();
    for(let i=1;i<=12;i++){
     const a=set(60);a[j].level=5*i;seen.add(hash({...actor,items20:a}))
    }
    chk(seen.size===12,'single part repeated '+job+' / '+j);
   }
   chk(hash({...actor,mask20:0})===hash({job,style:skin}),'hide');
   for(let rank=0;rank<=10;rank++)hash({...actor,ranks:[rank,rank,rank,rank],attack:.26,skill:3});
  }
 }
 return checks
}"""
ATLAS="""()=>{
 const a=document.createElement('canvas');a.width=2160;a.height=1536;
 const g=a.getContext('2d'),style={coat:4,hat:5,back:2,hair:4,weapon:2,dye:2};
 function text(label,x,y,color,size=21,face=sans){g.font='bold '+size+'px '+face;g.fillStyle=color;g.textAlign='center';g.textBaseline='middle';g.fillText(label,x,y)}
 function card(x,y,w,h,fg,line){g.beginPath();g.roundRect(x,y,w,h,13);g.fillStyle=fg;g.fill();g.strokeStyle=line;g.lineWidth=1.5;g.stroke()}
 const names='素木 翠竹 谷金 莲银 紫萤 海潮 沙铜 寒晶 熔火 云羽 幽魂 龙骨'.split(' ');
 const cols=['#efbd85','#97d684','#efbd67','#ffa8c0','#d29fff','#7fddff','#ff9c66','#b7ecff','#ff896b','#f6ecc1','#e598ff','#ffda72'];
 g.fillStyle='#071620';g.fillRect(0,0,a.width,a.height);
 card(14,14,2132,1508,'#0e2230','#aa8555');
 text('试衣镜',148,67,'#ffdb8f',55,kai);
 text('十二阶实穿对照',435,70,'#f7efd9',29);
 text('从素木到龙骨　·　每阶取第五级　·　不含强化光效',1660,74,'#b6d5cd',26);
 for(let row=0;row<2;row++){
   const y=128+row*677;
   for(let r=0;r<4;r++)text(jobs[r],88,y+125+147*r,jobcolors[r],27);
   for(let i=0;i<6;i++){
    const z=i+row*6,lv=(z+1)*5,x=153+328*i;
    card(x,y,317,56,'#192e40','#547277');
    text((lv-4)+'–'+lv+' 级　'+names[z],x+158,y+30,cols[z],23);
    for(let j=0;j<4;j++){
     const y2=y+65+j*147;
     card(x,y2,317,140,j%2?'#152e40':'#142a38','#344f56');
     g.save();g.translate(x+112,y2+121);g.fillStyle='#051120bb';g.beginPath();g.ellipse(0,0,59,7,0,0,Math.PI*2);g.fill();
     const actor={job:j,items20:s.gear.slots.map(v=>({...v,level:lv})),mask20:15};
     drawHero(g,0,0,actor,1.0,1.32);
     Gear.icon(g,144,-52,90,Gear.art(actor,{slot:0,q:4,make:1,level:lv}),4);g.restore();
    }
   }
 }
 text('装备试穿只改预览　·　单独隐藏兵器、衣袍、轻靴或玉佩，可恢复时装原貌',1080,1492,'#bdcfcf',22);
 return a.toDataURL('image/jpeg',.97).split(',')[1]
}"""
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='msedge',headless=True,args=['--mute-audio'])
 pg=b.new_page(offline=True,viewport={'width':1280,'height':720})
 errors=[]
 pg.on('pageerror',lambda e:errors.append(str(e)))
 pg.goto(GAME.as_uri())
 pg.wait_for_function("typeof t!=='undefined'&&t>0")
 ev=pg.evaluate;ev('window.requestAnimationFrame=()=>{}');pg.wait_for_timeout(95)
 bundled='--bundled' in sys.argv
 if not bundled:
  for stem in ['hero','costume20']:
   pg.add_script_tag(content=(HERE/(stem+'.js')).read_text('utf8'))
 print('model checks',ev(CHECK))
 if bundled:pg.keyboard.press('F7')
 else:ev('openPanel("costume20")')
 assert ev('menu==="costume20"')
 ev('fog=0;notices=[];mouse.x=mouse.y=0')
 def panel():
  ev('render()' if bundled else 'clicks=[];world();shade();Costume20.panel()')
 def click(x,y):
  panel();pg.mouse.click(x,y)
 click(1036,190)
 assert ev('s.costume20.mask===14')
 click(1036,190)
 for j in range(4):click(215+124*j,572)
 click(1088,616)
 ev("t+=.236")
 click(340,616)
 def pose():
  panel()
  return ev("c.getImageData(263,261,271,220).data.reduce((h,n)=>Math.imul(h^n,16777619),13)")
 still=pose()
 ev("t+=.1")
 assert still==pose(), 'pause'
 click(228,622)
 assert still!=pose(), 'turn'
 click(228,622)
 assert still==pose(), 'turn back'
 panel()
 if '--sample' in sys.argv:print(ev("canvas.toDataURL('image/jpeg',.91).split(',')[1]"))
 if '--photo' in sys.argv:(HERE/'costume20.jpg').write_bytes(base64.b64decode(ev(ATLAS)))
 if bundled:
  click(1036,190)
  assert ev('s.costume20.mask===14')
  ev("back();save();goTitle();loadSlot(0);render()")
  assert ev("s.costume20.mask===14&&validHero(s)&&p.items20===s.gear.slots")
 assert not errors,errors
 print('PASS preview, motion, visibility',bundled)
 b.close()
