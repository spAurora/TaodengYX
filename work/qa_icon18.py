"""Exercise integrated icon routing, cache, and graphics in a disposable offline tab.

python work/qa_icon18.py [--bundled] [--photo]
--wiring exercises the routing with test painters before the art is available.
No outputs are written except work/icon18.jpg, and only with --photo.
"""
import base64
from pathlib import Path
import sys

from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
GAME = HERE.parent / 'outputs' / '桃灯夜行.html'

ROUTING = """mock=>{
  enabled=false;
  const assert=(on,msg)=>{if(!on)throw Error(msg)};
  begin(0);back();
  const W=window.Weapon18,R=window.Raiment18;
  assert(mock||(W?.draw&&R?.draw),'painters unavailable');
  const surface=document.createElement('canvas');surface.width=surface.height=96;
  const b=surface.getContext('2d',{willReadFrequently:true});
  const draw=(part,q)=>{
    b.clearRect(0,0,96,96);Gear.icon(b,48,48,96,part,q)
  };
  window.Weapon18=window.Raiment18=undefined;
  for(const type of ['gold','chest','star','ore','pot','sword','bow','talisman','glove','robe','boots','jade']){
    draw(type,2);
    assert(b.getImageData(0,0,96,96).data.some((n,i)=>i%4===3&&n>80),'empty fallback '+type)
  }
  const log=[],sheets=new Set();
  function probe(w){
    return {draw(ctx,type,lv,q,make){
      const m=ctx.getTransform();
      assert(m.e===96&&m.f===96&&m.a===3&&m.d===3,'off-centre cache');
      assert(w===['sword','bow','talisman','glove'].includes(type),'wrong painter '+type);
      log.push([type,lv,q,make].join('/'));sheets.add(ctx.canvas);
      if(mock){ctx.fillStyle='teal';ctx.fillRect(-20,-17,38,36)}
      else (w?W:R).draw(ctx,type,lv,q,make)
    }}
  }
  window.Weapon18=probe(true);window.Raiment18=probe(false);
  const descr=Gear.art({job:1,level:55},{slot:0,level:44,q:2,make:1});
  draw(descr);draw(descr);draw(descr,4);draw({...descr,level:43});draw({...descr,make:3});
  assert(log.join(' ')==='talisman/44/2/1 talisman/44/4/1 talisman/43/2/1 talisman/44/2/3','cache keys');
  draw(Gear.art({job:2,level:43},{slot:0}),4);
  assert(log.at(-1)==='bow/43/4/0','category preview');
  log.length=0;
  const item=Armory.roll({slot:0,level:59,q:4,rank:0,bonus:1},1);
  Gear.take(s,item);openPanel('bag');clicks=[];Gear.panel(c,s,'bag',ui);
  assert(log.includes('sword/59/4/1')&&log.includes('sword/1/0/0'),'bag or old equipment '+log.join(' '));
  log.length=0;
  openPanel('storage18');clicks=[];Storage18.panel();
  clicks.find(btn=>btn.x===298&&btn.y===136).fn();
  clicks=[];Storage18.panel();
  for(const part of ['sword','robe','boots','jade'])for(let level=5;level<=60;level+=5){
    assert(log.includes([part,level,0,0].join('/')),'missing print '+part+'/'+level)
  }
  assert(validHero(JSON.parse(JSON.stringify(s))),'changed save');
  for(let lv=1;lv<=60;lv++)for(let q=0;q<5;q++){
    draw({type:'glove',level:lv,make:q%4,q})
  }
  const n=log.length;
  draw({type:'glove',level:60,q:4,make:0});
  assert(n===log.length,'latest lost');
  draw(descr);assert(log.length===n+1,'oldest retained');
  assert(sheets.size===128,'cache sheets '+sheets.size);
  window.Weapon18=W;window.Raiment18=R;back();
  return {cache:sheets.size,prints:48}
}"""

GALLERY = """()=>{
  if(menu!=='armory')throw Error('Backslash');
  let large;
  const real=Gear.icon,log=[];
  Gear.icon=(g,x,y,n,part,q)=>{
    if(n>=160)large=part;
    real(g,x,y,n,part,q)
  };
  const click=(x,y)=>{
    const found=clicks.some(a=>x>=a.x&&x<a.x+a.w&&y>=a.y&&y<a.y+a.h);
    if(!found)throw Error('button missing '+x+','+y);
    canvas.dispatchEvent(new PointerEvent('pointerdown',{clientX:x,clientY:y,button:0}));
    large=null;menus();if(!large)throw Error('no enlarged icon')
  };
  try{
    menus();click(787,163);click(1060,412);
    if(large.level!==60)throw Error('last tier');
    for(let j=0;j<7;j++){
      click(221+j*137,220);log.push(large.type);
      click(403,531);if(large.level!==1)throw Error('wrap right');
      click(197,531);if(large.level!==60)throw Error('wrap left');
      for(let m=0;m<3;m++){
        click(207+m*86,591);
        if(large.make!==m||large.q!==[2,4,3][m])throw Error('gallery source')
      }
    }
    if(log.join('/')!=='sword/talisman/bow/glove/robe/boots/jade')throw Error('wrong class');
    return log
  }finally{Gear.icon=real;back()}
}"""

DIFFERENCE = """()=>{
  const b=document.createElement('canvas');b.width=b.height=64;
  const g=b.getContext('2d',{willReadFrequently:true});
  g.imageSmoothingQuality='high';
  const result=[];
  function compare(a,b){
    // Compare visible pixels against the same dark background. Count substantial changes.
    let all=0,changed=0;
    for(let i=0;i<a.length;i+=4){
      if(Math.max(a[i+3],b[i+3])<55)continue;
      all++;
      let d=Math.abs(a[i+3]-b[i+3]);
      for(let j=i;j<i+3;j++)d+=Math.abs(a[j]*a[i+3]-b[j]*b[i+3])/255;
      if(d>65)changed++
    }
    return Math.round(100*changed/Math.max(1,all))
  }
  for(let j=0;j<7;j++){
    const seen=new Set(),samples=new Set(),diff=[];
    let prev,type;
    for(let level=1;level<=60;level++){
      const item={slot:Math.max(0,j-3),level,q:4,make:1};
      const part=Gear.art({job:j<4?j:0},item);type=part.type;
      g.clearRect(0,0,64,64);
      Gear.icon(g,32,32,64,part,4);
      const data=g.getImageData(0,0,64,64).data;
      let count=0;
      for(let i=3;i<data.length;i+=4)if(data[i]>=96)count++;
      if(count<240)throw Error('empty or tiny '+type+'/'+level);
      const id=b.toDataURL();seen.add(id);
      if(level%5===0){
        if(prev)diff.push(compare(prev,data));
        samples.add(id);prev=data
      }
    }
    result.push({type,levels:seen.size,tiers:samples.size,min:Math.min(...diff),diff})
  }
  return result
}"""

ATLAS = """()=>{
  const out=document.createElement('canvas'),w=out.width=2080,h=out.height=1360;
  const g=out.getContext('2d');g.imageSmoothingQuality='high';
  const fg='#ffe4a9',soft='#99c4c9',white='#fff4de';
  const start=186,step=154,top=215;
  function grad(y,yy,a,b){
    const k=g.createLinearGradient(0,y,0,yy);k.addColorStop(0,a);k.addColorStop(1,b);return k
  }
  function box(x,y,w,h,bg,stroke,r=8,thick=1){
    g.beginPath();g.roundRect(x+.5,y+.5,w-1,h-1,r);
    if(bg){g.fillStyle=bg;g.fill()}
    if(stroke){g.strokeStyle=stroke;g.lineWidth=thick;g.stroke()}
  }
  function text(s,x,y,n,col,align='center',font=sans,weight='normal',max=2080){
    g.fillStyle=col;g.font=weight+' '+n+'px '+font;
    g.textAlign=align;g.textBaseline='middle';g.fillText(s,x,y,max)
  }
  function star(x,y,k,col){
    g.save();g.translate(x,y);g.rotate(Math.PI/4);g.fillStyle=col;
    g.fillRect(-k/2,-k/2,k,k);g.restore()
  }
  function line(x,y,xx,yy,col,width=1){
    g.beginPath();g.moveTo(x,y);g.lineTo(xx,yy);g.lineWidth=width;g.strokeStyle=col;g.stroke()
  }
  g.fillStyle=grad(0,h,'#173747','#091b2a');g.fillRect(0,0,w,h);
  g.save();g.beginPath();g.roundRect(21,21,w-42,121,12);g.clip();
  panorama(0,0,0,1280,145,.63,true);
  g.drawImage(canvas,0,0,1280,145,0,0,w,145);
  g.fillStyle=grad(20,142,'#06182998','#0a2435ed');g.fillRect(0,0,w,144);
  g.restore();
  box(12,12,w-24,h-24,null,'#c4a565',17,3);
  box(18,18,w-36,h-36,null,'#716550',14);
  for(const x of [24,w-24])for(const y of [24,h-24]){
    star(x,y,19,'#3a3d42');star(x,y,13,'#e2be78');star(x,y,7,'#a44c35')
  }
  box(57,46,73,73,'#962e2c','#f6c68b',8,2);
  box(62,51,63,63,null,'#efbf8e',5,1);
  for(const [i,ch] of [...'桃灯夜行'].entries())text(ch,79+(i%2)*29,69+(i>>1)*28,27,white,'center',kai);
  text('百器谱',156,83,63,fg,'left',kai);
  line(369,56,369,109,'#ddc090',2);
  text('绝品装备图鉴',398,85,36,white,'left',kai);
  text('七类兵装　·　十二档外观',2012,65,30,fg,'right',kai);
  text('宝藏系列，每档选取最高一级展示',2012,107,21,'#d4eae2','right');
  line(47,143,2033,143,'#bda271',2);star(47,143,8,fg);star(2033,143,8,fg);
  text('装备等级',111,180,22,soft);
  for(let k=0;k<12;k++){
    const x=start+k*step;
    box(x,157,146,46,k>=9?'#4a392f':'#193c4c',k>=9?'#947043':'#3c5c69',6);
    text((k*5+1)+'–'+(k*5+5)+' 级',x+73,181,23,k>=9?fg:white,'center',sans,'bold')
  }
  const cols=['#78e3ce','#ddb9f8','#fabc78','#f3a29b','#9cbce2','#93dab2','#f1d88a'];
  for(let j=0;j<7;j++){
    const y=top+j*step,shade=cols[j],d={job:j<4?j:0,level:60};
    box(47,y,127,146,grad(y,y+146,shade+'21',shade+'06'),shade+'66');
    text(['长剑','灵符','弓箭','拳套','衣袍','轻靴','玉佩'][j],111,y+54,36,shade,'center',kai);
    line(68,y+82,154,y+82,shade+'77');star(111,y+82,6,shade);
    text(j<4?jobs[j]:'全职业',111,y+109,21,'#c6d8d5');
    for(let k=0;k<12;k++){
      const x=start+k*step,xx=x+73,yy=y+58;
      const i={slot:Math.max(0,j-3),level:k*5+5,q:4,make:1};
      box(x,y,146,146,grad(y,y+145,k>=9?'#253448':'#142937','#0c1929'),k>=9?'#8c7557':'#385664');
      const halo=g.createRadialGradient(xx,yy,0,xx,yy,58);
      halo.addColorStop(0,shade+'40');halo.addColorStop(1,shade+'00');g.fillStyle=halo;
      g.fillRect(xx-63,y,126,118);
      Gear.icon(g,xx,yy,115,Gear.art(d,i),4);
      text(Gear.name(d,i),xx,y+126,20,k>=9?fg:white,'center',sans,'normal',135)
    }
  }
  line(48,1301,2032,1301,'#786c51');star(48,1301,7,fg);star(2032,1301,7,fg);
  text('按反斜杠键打开百器谱，查看装备属性与来源',48,1323,19,soft,'left');
  text('桃灯夜行　·　八十四器',2032,1323,21,fg,'right',kai);
  return out.toDataURL('image/jpeg',.96).split(',')[1]
}"""


def test(page):
    mock = '--wiring' in sys.argv
    page.goto(GAME.as_uri())
    page.wait_for_function("!document.querySelector('#splash') && slotData.length===4")
    if '--bundled' not in sys.argv:
        for name in (['gear', 'storage18'] if mock else ['weapon18', 'raiment18', 'gear', 'storage18']):
            page.add_script_tag(content=(HERE / (name + '.js')).read_text(encoding='utf-8-sig'))
    print('PASS wiring', page.evaluate(ROUTING, mock), flush=True)
    if mock:
        return
    if '--bundled' in sys.argv:
        page.keyboard.press('Backslash')
        print('PASS gallery', page.evaluate(GALLERY), flush=True)
    results = page.evaluate(DIFFERENCE)
    for row in results:
        print(row)
    assert all(r['tiers'] == 12 and r['levels'] == 60 and r['min'] >= 7 for r in results)
    if '--photo' in sys.argv:
        image = page.evaluate(ATLAS)
        (HERE / 'icon18.jpg').write_bytes(base64.b64decode(image))


if __name__ == '__main__':
    with sync_playwright() as pw:
        br = pw.chromium.launch(channel='msedge', headless=True)
        page = br.new_page(offline=True, viewport={'width':1280, 'height':720})
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        test(page)
        assert not errors, errors
        br.close()
