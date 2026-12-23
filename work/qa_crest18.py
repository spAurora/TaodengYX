"""Offline Crest18 render checks and optional in-game contact sheet.

python work/qa_crest18.py
python work/qa_crest18.py --capture work/crest18.jpg
python work/qa_crest18.py --bundled
The optional capture uses the original game world, a staged formation and
fixed cast times. No changes to the bundle or to a player profile.
"""
import argparse
import base64
import json
from pathlib import Path

from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
GAME = HERE.parent / "outputs" / "桃灯夜行.html"

PROBE = r"""() => {
 const tmp=document.createElement('canvas');tmp.width=1280;tmp.height=720;
 const ctx=tmp.getContext('2d',{willReadFrequently:true});
 const check=(ok,msg)=>{if(!ok)throw Error(msg)};
 let frames=0,moves=0,coverage=0;
 const sig=new Set();
 function verify(fn,e,scan=false) {
  ctx.clearRect(0,0,1280,720);
  const copy=JSON.stringify(e);fn(ctx,e);frames++;
  check(JSON.stringify(e)===copy,'snapshot changed');
  check(ctx.getTransform().isIdentity && ctx.globalAlpha===1 &&
   ctx.globalCompositeOperation==='source-over' && ctx.lineWidth===1 &&
   ctx.lineCap==='butt','state changed');
  if(scan){
   const a=ctx.getImageData(0,0,1280,720).data;
   let pixels=0,h=7;
   for(let i=3;i<a.length;i+=4)if(a[i]>=64){
    pixels++;h=(Math.imul(33,h)+i+a[i-1]+a[i-3])|0
   }
   coverage=Math.max(coverage,pixels/921600);
   check(pixels>110 && pixels<921600*.08,'size '+pixels);
   sig.add(h)
  }
 }
 for(let job=0;job<4;job++)for(let tier=1;tier<=2;tier++)for(let path=0;path<3;path++){
  const sect=job*2+tier-1,branch=path?sect*2+path-1:-1;
  for(const a of School.list({job,tier,lineage:{path}})){
   if(path&&a.id<=26)continue;
   moves++;
   for(const dir of [-1,1])for(let j=0;j<=16;j++){
    const e={...a,x:640,y:556,job,sect,branch,t:j/16,dir,cx:640+dir*a.range*.60,targets:[]};
    verify(Crest18.draw,e,j===7&&dir===1)
   }
  }
 }
 for(let z=12;z<=15;z++)for(let j=0;j<=32;j++)
 {
  const shot={t:j/32,x:810,y:545,tx:430+1.8*j,ty:540,z};
  verify(Crest18.drop,shot,j===9);
  if(j===30){
   const pixel=ctx.getImageData(Math.round(shot.tx),500,1,1).data;
   check(pixel[3]>90,'missed pickup '+z)
  }
 }
 check(moves===64&&sig.size===68,'move or signature count '+moves+' '+sig.size);
 return {moves,signatures:sig.size,frames,coverage}
}"""

PHOTO = r"""() => {
 begin(0);back();
 const pane=document.createElement('canvas'),w=580,h=322;
 pane.width=w*4;pane.height=h*4;
 const ctx=pane.getContext('2d');
 const direct=/Crest18/.test(Spell.draw.toString());
 // In the previous release the renderer has no crest hook yet.
 if(!direct){
  const base=Spell.draw;
  Spell.draw=function(e){base(e);if(e.id>=25)Crest18.draw(c,e)}
 }
 const skillNames=[];
 for(let branch=0;branch<16;branch++){
  const sect=branch>>1;
  s.job=branch>>2;s.level=49;s.clear=48;s.tier=(sect%2)+1;
  s.lineage={path:branch%2+1,r:[0,0,0],foes:8,arts:4,elite:1,boss:2,drill:24,study:0};
  s.scroll18={r:Array(16).fill(0)};s.scroll18.r[branch]=1;
  const a=School.list(s)[4];
  stats();s.hp=st.hp;s.mp=st.mp;
  const zone=[4,11,2,0,10,8,4,11,5,1,4,2,7,11,4,0][branch];
  enter(zone,0);fog=0;shake=0;sc.elapsed=8;live=t=8;sc.climb=null;
  sc.platforms=[];sc.footholds=[];sc.mobs=[];
  sc.cam=780;
  const nova=a.type==='nova',x=sc.cam+(nova?640:463);
  p.x=x;p.y=G;p.dir=1;p.fx=x-72;p.fy=G;p.attack=.49;
  const formation=nova?[-208,-118,162,276]:[138,301,443];
  for(const dx of formation){
   if(dx>a.range&&a.type!=='arc')continue;
   const ledge=a.type==='arc'&&dx===301;
   const m=addMob(x+dx,G-(ledge?101:0),1);m.dir=-Math.sign(dx);
   if(ledge)sc.platforms.push({x:m.x-65,y:m.y,w:130})
  }
  Spell.start(a);
  const e=sc.fx.find(v=>v.id===29&&v.tech);
  if(!e)throw Error('cast '+a.name);
  if(!direct)Object.assign(e,{branch,sect});
  if(e.branch!==branch||e.sect!==sect||!e.targets.length)throw Error('targets '+a.name);
  e.t=[.46,.42,.42,.51,.47,.44,.53,.42,.52,.44,.41,.46,.47,.42,.46,.42][branch];
  live=t=8+e.t;world();
  const dx=branch%4*w,dy=Math.floor(branch/4)*h;
  ctx.drawImage(canvas,244,162,792,440,dx,dy,w,h);
  ctx.fillStyle='#071324b0';ctx.fillRect(dx,dy,230,36);
  ctx.textBaseline='middle';ctx.font='bold 17px "Microsoft YaHei",sans-serif';
  ctx.fillStyle='#ffde94';ctx.fillText(a.school,dx+14,dy+18);
  ctx.fillStyle='#fffbf0';ctx.fillText(a.name,dx+122,dy+18);
  ctx.strokeStyle='#a58154';ctx.lineWidth=1.5;ctx.strokeRect(dx+.5,dy+.5,w-1,h-1);
  skillNames.push(a.name)
 }
 return [direct,skillNames,pane.toDataURL('image/jpeg',.95).split(',')[1]]
}"""


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--capture", type=Path)
    parser.add_argument("--bundled", action="store_true")
    args = parser.parse_args()
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(channel="msedge", headless=True)
        page = browser.new_page(offline=True, viewport={"width": 1280, "height": 720})
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.add_init_script("window.requestAnimationFrame=()=>1")
        page.goto(GAME.resolve().as_uri())
        page.evaluate("async()=>{await ready;render()}")
        if not args.bundled:
            for module in ("school", "crest18"):
                page.add_script_tag(content=(HERE / f"{module}.js").read_text(encoding="utf-8-sig"))
        summary = page.evaluate(PROBE)
        direct, names, data = page.evaluate(PHOTO)
        assert not errors, errors
        assert len(set(names)) == 16
        if args.bundled:
            assert direct, "Missing Spell.draw crest hook"
        if args.capture:
            args.capture.write_bytes(base64.b64decode(data))
        browser.close()
        print(json.dumps({**summary, "photos": len(names), "bundled_hook": direct}))


if __name__ == "__main__":
    main()

