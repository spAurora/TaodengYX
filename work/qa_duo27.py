"""Exercise the F9 renderer in an isolated Edge page. --proof also emits in-memory JPEG previews."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import base64,re,sys
P=Path(__file__).resolve().parent
TEST=r"""()=>{
 enabled=false;const test=(v,msg)=>{if(!v)throw Error(msg)};
 let n=0;
 const art=document.createElement('canvas');art.width=1280;art.height=720;
 const layer=art.getContext('2d',{willReadFrequently:true});
 const sample=document.createElement('canvas');sample.width=1280;sample.height=820;
 const sg=sample.getContext('2d');
 const sheet=document.createElement('canvas');sheet.width=1440;sheet.height=1188;
 const panel=sheet.getContext('2d');
 const L=window.Luster27;
 function quality(own,guest){window.Luster27={...L,quality:r=>r?guest:own}}
 const make=(j,k,p=.46,dir=1)=>{
   const w=Raid25.create(j,(j+1)%4,j%3),q=w.snap();
   q.t=6.7;q.players[0].x=dir>0?455:825;q.players[1].x=dir>0?795:485;
   q.players[0].skill=k;q.players[0].attack=.55;q.players[0].castDir=dir;
   q.fx=[{id:2,owner:0,x:q.players[0].x,y:576,X:q.players[1].x,Y:576,kind:k,dir,t:p}];
   if((j===1&&k<2)||(j===2&&[0,1,2,5,7].includes(k)))q.shots=[{x:640,y:531,vx:dir*800,vy:-45,owner:0,kind:k,r:j===1?13:9}];
   return q
 };
 function render(q,seat=0){
  const before=JSON.stringify(q),xform=c.getTransform().toString(),alpha=c.globalAlpha;
  Team25.draw(q,seat,47);n++;
  test(before===JSON.stringify(q),'changed snapshot');
  test(c.getTransform().toString()===xform&&alpha===c.globalAlpha,'context leak')
 }
 function illustrate(q){
  const original=Math.random;Math.random=()=>{throw Error('combat RNG consumed')};
  layer.save();layer.fillStyle='#112438';layer.fillRect(0,0,1280,720);
  layer.lineCap=layer.lineJoin='round';
  try{
   const v=Duo27.frame(layer,q,0);v.under();v.front();for(const s of q.shots)v.shot(s)
  }finally{layer.restore();Math.random=original}
 }
 for(const j of [0,1,2,3])for(let k=0;k<9;k++){
   for(const lvl of [1,.4]){
    quality(lvl,lvl);
    for(const p of [0,.12,.39,.53,.77,.94,1]){
     const q=make(j,k,p,p<.62?1:-1),snapshot=JSON.stringify(q);
     illustrate(q);test(snapshot===JSON.stringify(q),'mutated');
     if(p===.39&&lvl===1){
      const x=(j%2*3+k%3)*240,y=(Math.floor(j/2)*3+Math.floor(k/3))*198;
      panel.drawImage(art,238,211,802,410,x,y,240,167);
      panel.fillStyle='#253249';panel.fillRect(x,y+166,240,32);panel.fillStyle='#fff6cb';
      panel.font='16px sans-serif';panel.fillText(Raid25.names[j][k],x+16,y+187)
     }
    }
    const q=make(j,k);
    q.sparks=[{id:4,side:0,v:412,x:797,y:576,t:.21}];
    render(q)
   }
 }
 for(const v of [0,.4,1])for(const r of [0,.4,1]){
  quality(v,r);
  for(const seat of [0,1]){
   const q=make(0,8);q.fx.push({...q.fx[0],id:3,owner:1});
   const du=Duo27.frame(layer,q,seat);
   test(!!du?.active(seat)===!!v&&!!du?.active(1-seat)===!!r,'quality');
   render(q,seat)
  }
 }
 window.Luster27=undefined;render(make(2,8));window.Luster27=L;
 quality(1,1);
 for(let j=0;j<4;j++){
  const q=make(j,8,.435);
  q.mobs=q.mobs.slice(0,1);Object.assign(q.mobs[0],{x:786,boss:true,hp:8400,max:13500});
  q.players[1].x=321;
  q.fx[0].X=786;
  if(j===3)q.players[0].x=q.fx[0].x=612;
  render(q);sg.drawImage(c.canvas,0,c.canvas.height*.225,c.canvas.width,c.canvas.height*.64,j%2*640,(j>>1)*410,640,410)
 }
 const q=make(3,8,.48);
 q.mobs=q.mobs.slice(0,1);Object.assign(q.mobs[0],{x:686,boss:true,hp:8400,max:13500,attack:.28,mode:0});
 q.players[1].job=0;q.players[1].x=930;q.fx[0].x=455;q.wave=3;
 q.zones=[{x:443,y:576,w:130,h:416,t:.54,kind:2,live:false},{x:915,y:576,w:130,h:416,t:.54,kind:2,live:false}];
 q.fx.push({id:3,owner:1,x:930,y:576,X:686,Y:576,dir:-1,kind:8,t:.46});
 q.sparks=[{id:4,x:689,y:576,v:336,side:1,t:.13}];render(q);
 const jpeg=c=>c.toDataURL('image/jpeg',.9);
 window.proof=[jpeg(sheet),jpeg(sample),jpeg(c.canvas)];
 q.fx.push({...q.fx[1],id:5,owner:2,kind:3});render(q);
 q.fx[2].kind=4;q.players[0].down=true;q.players[0].revive=.53;render(q);
 for(let i=0;i<10;i++)q.fx.push({...q.fx[1],id:i+6,owner:i%2});
 render(q);
 window.Luster27=L;return {frames:n,skills:36,settings:9}
}"""
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='msedge',headless=True,args=['--mute-audio'])
    pg=browser.new_page(offline=True,viewport={'width':1280,'height':720})
    errors=[]
    pg.on('pageerror',lambda e:errors.append(str(e)))
    pg.add_init_script("window.requestAnimationFrame=()=>0;window.setInterval=()=>0")
    names=re.search(r"names='(.*?)'",(P/'build.py').read_text('utf8'))[1].split()
    for n in ['luster27','duo27']:
        if n not in names:names.insert(names.index('team25'),n)
    atlas=','.join('"data:image/png;base64,'+base64.b64encode((P/f'art{i}.png').read_bytes()).decode()+'"' for i in range(10))
    js='\n'.join('<script>\n'+(P/(m+'.js')).read_text('utf-8-sig')+'\n</script>' for m in names)
    src=(P/'shell.html').read_text('utf8').replace('/*ATLAS*/',atlas).replace('<!--MODULES-->',js)
    pg.route('**/shell.html',lambda r:r.fulfill(body=src,content_type='text/html; charset=utf-8'))
    pg.goto((P/'shell.html').as_uri())
    pg.wait_for_selector('#splash',state='detached',timeout=15000)
    assert not errors,errors
    print(pg.evaluate(TEST))
    assert not errors,errors
    if '--ultimates' in sys.argv:
        print(pg.evaluate("window.proof[1]"))
    elif '--proof' in sys.argv:
        for data in pg.evaluate("window.proof"): print(data)
    browser.close()
