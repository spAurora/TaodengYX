"""Exercise climbing via the bundled game's own movement code in offline Edge.

Run python -X utf8 work/qa_steps15.py [path-to-game.html] [--trace].
No persistent profile or output files are used.
"""
import argparse
from pathlib import Path
from playwright.sync_api import sync_playwright

GAME = Path(__file__).resolve().parent.parent / "outputs" / "桃灯夜行.html"
TEST = r"""async trace=>{
 await ready;
 if(typeof Climb==='undefined')throw Error('Build has no Climb module');
 enabled=false;begin(0);back();s.clear=48;stats();
 const dt=1/90,center=a=>a.x+a.w/2,rounded=n=>Math.round(n*100)/100;
 const statsBy={},errors=[],history=[],camera=[Infinity,-Infinity,0];
 let group,label,routeIndex,index,route,record,frames=0;
 function fail(reason){
   throw Error(reason+' @ '+JSON.stringify({at:[rounded(p.x),rounded(p.y)],cam:[rounded(sc.cam),rounded(sc.lift)]}))
 }
 function step(x){
   keys.KeyD=x-p.x>4;keys.KeyA=p.x-x>4;
   move(dt);frames++;
   let sx=p.x-sc.cam,sy=p.y+sc.lift;
   if(!(sx>=0&&sx<=1280&&sy>=100&&sy<=605&&sc.lift>=0))fail('camera');
   camera[0]=Math.min(camera[0],sy);camera[1]=Math.max(camera[1],sy);
   camera[2]=Math.max(camera[2],sc.lift)
 }
 function walk(x,y){
   for(let n=0;n<4500&&Math.abs(p.x-x)>4;n++){
     step(x);if(p.air||p.y!==y)fail('walk off')
   }
   if(Math.abs(p.x-x)>4)fail('walk timeout');
   step(p.x)
 }
 function jump(a){
   const x=center(a),dx=Math.abs(x-p.x),rise=p.y-a.y;
   record={step:index,from:[rounded(p.x),p.y],target:[x,a.y,a.w],dx:rounded(dx),rise};
   const apex=830/2000-dt/2;
   const firstTime=apex+Math.sqrt(Math.max(0,apex**2-2*rise/2000));
   const twice=rise>1000*apex**2||dx-a.w/2>st.speed*firstTime-4;
   p.jumpBuffer=.14;
   let round=1;
   for(let f=0;f<190;f++){
     if(twice&&round===1&&p.air&&p.vy>=-25){p.jumpBuffer=.14;round++}
     step(x);
     if(!p.air)break
   }
   record.jumps=round;record.landed=[rounded(p.x),p.y];
   if(trace)history.push([label,routeIndex,record]);
   if(p.air||p.y!==a.y||Math.abs(p.x-x)>a.w/2+6)fail('missed landing');
   walk(x,a.y);group.steps++;if(round===2)group.doubles++;
 }
 function run(kind,z,r,b,i){
   group=statsBy[kind]??={tested:0,passed:0,steps:0,doubles:0};
   group.tested++;routeIndex=i;label=[kind,z,r,b];record=null;index=-1;
   try{
     if(kind==='summit'){
       enter(z,r,b,i?'east':'west');
       const peaks=sc.climb.routes.map(v=>v.at(-1));
       route=peaks.concat(sc.platforms.filter(a=>a.highway&&a.route===3))
         .sort((a,b)=>center(a)-center(b));
       if(i)route.reverse();
       if(route.length<=3||p.y!==route[0].y||Math.abs(p.x-center(route[0]))>1)fail('summit start');
       for(index=1;index<route.length;index++){
         jump(route[index]);
         if(route[index]===peaks[1]&&!Climb.near())fail('central portal')
       }
     }else{
       enter(z,r,b);
       if(!sc.climb)fail('no climb');
       let first=sc.climb.routes[i][0];
       if(kind!=='town')enter(z,r,b,center(first));
       route=sc.climb.routes[i];first=route[0];
       if(p.y!==G||p.air)fail('not on ground');
       if(kind!=='town'&&Math.abs(p.x-center(first))>1)fail('start offset');
       walk(center(first),G);
       for(index=kind==='hidden'?1:0;index<route.length;index++)jump(route[index]);
     }
     for(let j=0;j<60;j++)step(p.x);
     if(p.air||p.y!==route.at(-1).y||Math.abs(p.y+sc.lift-434)>2)fail('summit camera');
     if(!Climb.near())fail('summit portal');
     if(kind==='street'){
      const side=sc.platforms.slice(sc.platforms.indexOf(route.at(-1))+1,sc.platforms.indexOf(route.at(-1))+8);
      for(let a of side.concat(side.slice(0,6).reverse(),route.at(-1))){
       if(a.x<0||a.x+a.w>sc.width)fail('outside road');jump(a)
      }
      if(!Climb.near())fail('return from hunt')
     }
     group.passed++
   }catch(e){errors.push({label,i,index,record,error:String(e)})}
 }
 for(let z=0;z<12;z++){
   for(let i=0;i<2;i++)run('town',z,4,0,i);
   for(let [r,b] of [[0,0],[1,0],[2,0],[0,1],[1,2]])
     for(let i=0;i<3;i++)run('street',z,r,b,i);
   for(let r of [12,13]){
     for(let i=0;i<3;i++)run('hidden',z,r,0,i);
     for(let i=0;i<2;i++)run('summit',z,r,0,i)
   }
 }
 return {statsBy,frames,camera:camera.map(rounded),speed:st.speed,errors,history}
}"""


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("game", type=Path, nargs="?", default=GAME)
    parser.add_argument("--trace", action="store_true")
    args = parser.parse_args()
    runtime_errors = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="msedge", headless=True)
        page = browser.new_page(offline=True, viewport=dict(width=1280, height=720))
        page.on("pageerror", lambda err: runtime_errors.append(str(err)))
        page.add_init_script("window.requestAnimationFrame=()=>{}")
        page.goto(args.game.resolve().as_uri())
        result = page.evaluate(TEST, args.trace)
        browser.close()
    for line in result.pop("history"):
        print(*line)
    errors = result.pop("errors")
    print(result)
    for err in errors + runtime_errors:
        print(err)
    if errors or runtime_errors:
        raise SystemExit(f"{len(errors)} failed routes, {len(runtime_errors)} page errors")


if __name__ == "__main__":
    main()
