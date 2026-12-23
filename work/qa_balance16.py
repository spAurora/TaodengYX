"""Real-tick raid playthroughs. No teleporting, forced hits, timer skips or reward injection.
python work/qa_balance16.py --seeds 3 --mode normal
Add --packaged to test the distributed file instead of the assembled in-memory source.
"""
import argparse
from pathlib import Path
import re
from statistics import median
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
RUN = r"""({z,j,seed,mode,reuse=false})=>{
 let rnd=seed*7919+z*61+j*7+495;
 Math.random=()=>((rnd=(Math.imul(rnd,1664525)+1013904223)>>>0)/4294967296);
 // Fresh character fixture only. No permanent benefits from other modes.
 if(!reuse){
  // Start every independent sample at the same idle animation phase.
  live=0;t=0;statsAge=0;stopTime=0;keys={};p=null;sc=null;
  begin(j);back();s.level=z*4+4;s.clear=z*4;s.intros[z]=1;
  const lv=s.level;s.core=[lv,lv,lv/2,lv/2];s.tier=lv>=12?1:0;
  for(let n=0;n<lv;n++)s.arts.r[[0,4,5,1,2,3][n%6]]++;
  for(let g of s.gear.slots)Object.assign(g,{q:1,level:lv-2,rank:Math.floor(z/4),bonus:g.slot});
  enter(z,4);
 }
 const lv=s.level;
 if(mode){openPanel('raid');clicks=[];Raid.panel();const button=clicks.find(b=>b.x===344&&b.y===136);if(!button)throw Error('missing hard mode button');button.fn();back()}
 enter(z,14);
 if(!validHero(s)||!!sc.raid.night!==!!mode||sc.lv!==(mode?Math.max(z*4+4,lv):z*4+4))throw Error('invalid loadout or mode');
 const a=sc.raid;
 let stage=-1,times=[],use=0,hurt=0,min=1,goal='',actions=0,lastJump=-1,lastF=-1,dodge=0;
 const distant=m=>Math.abs(m.x-p.x)+Math.abs(m.y-p.y)*1.5;
 const approachX=(x,reach)=>{keys.KeyA=x<p.x-reach;keys.KeyD=x>p.x+reach};
 function jump(drop=false){
  if(sc.elapsed-lastJump<.12)return;
  keys.KeyS=drop;p.jumpBuffer=.14;lastJump=sc.elapsed
 }
 function walk(x,y,reach){
  const dy=y-p.y,dx=Math.abs(x-p.x);
  approachX(x,Math.abs(dy)>55?Math.min(26,reach):reach);
  if(dy>30&&!p.air)jump(true);
  if(dy< -30&&dx<169&&(!p.air||(p.jumps===1&&p.vy>-50)))jump()
 }
 function fight(){
  const target=a.phase===2?a.boss:sc.mobs.filter(m=>m.raidGuard&&m.hp>0).sort((x,y)=>distant(x)-distant(y))[0];
  if(!target)return;
  const ranged=j===1||j===2,dx=Math.abs(target.x-p.x);
  walk(target.x,target.y,ranged?234:50);
  if(dx<(ranged?420:130)&&Math.abs(target.y-p.y)<75){
   keys.KeyJ=true;keys.KeyK=j!==0||target.y===G;
   keys.KeyL=lv>=5&&(j!==3||target.y===G);
   keys.KeyI=lv>=10
  }
  if(a.phase!==2)return;
  const w=a.cast;
  if(w&&!w.hit){
   if(w.kind===1&&w.time>.68&&!p.air&&p.y===G)jump();
   if(w.kind===0)approachX(w.x+(w.x>960?-153:153),15);
   if(w.kind===3)approachX(w.x,40)
  }
  if(!w&&p.dashCd<=0&&target.attack>.51&&target.attack<.66&&
    (target.mode===0||(target.mode===2&&dx<420))){dash();dodge++}
 }
 function mechanism(){
  if(a.guards){fight();return}
  if(z===7){walk(a.fire+50,G,28);return}
  let i=a.n;
  if(z===2)i=a.bag?2:a.n;
  if(z===4)i=0;
  if(z===5)i=a.tones.findIndex((v,k)=>v!==k);
  if(z===6)i=a.points.findIndex(f=>!f.done);
  if(z===10)i=a.faces.indexOf([2,0,1][a.n]);
  if(z===11)i=a.turn?2:0;
  const o=a.points[i];if(!o)return;
  walk(o.x,o.y,16);
  if(z===8&&a.cast&&!a.cast.hit&&Math.abs(a.cast.x-o.x)<90)
    approachX(o.x+(o.x>960?-168:168),8);
  if(z===3&&a.cast&&a.cast.time>.65&&!a.cast.hit&&!p.air)jump();
  if(sc.elapsed-lastF<.19||p.air||Math.abs(p.x-o.x)>43)return;
  if(z===1&&(a.sec+i*.94)%3.1>=1.8)return;
  if(Raid.near()){primary();actions++;lastF=sc.elapsed}
 }
 for(let frame=0;frame<18000&&!menu;frame++){
  if(sc.result){interact();break}
  if(stage!==a.phase){times[a.phase]=sc.elapsed;stage=a.phase}
  if(frame%6===0){
   keys={};
   if(a.phase===1)mechanism();else fight();
   if(s.hp<st.hp*.47&&p.potCd<=0&&s.pots){potion();use++}
  }
  let hp=s.hp;tick(.01);if(hp>s.hp)hurt+=hp-s.hp;
  min=Math.min(min,s.hp/st.hp)
 }
 const victory=sc.done&&a.phase===3&&menu==='talk';
 const outcome=victory?'win':(menu==='dead'?'dead':'timeout')+'-'+['guards','puzzle','boss'][stage];
 if(!validHero(s)||s.clear!==z*4)throw Error('broken save / main progress '+z+' '+j);
 const sec=Math.round(sc.elapsed*10)/10;
 return {z,j,lv,seed,mode,outcome,sec,stage,actions,use,dodge,hurt,min:Math.round(min*100),phase2:!!a.boss?.phase2,
   puzzle:times[2]===undefined?null:+(times[2]-times[1]).toFixed(1),
   boss:times[2]===undefined?null:+(sec-times[2]).toFixed(1),
   detail:victory?'':[Raid.goal(),Math.round(p.x),Math.round(p.y),a.n,a.turn,a.mask,sc.mobs.filter(m=>m.hp>0).map(m=>[m.name,Math.round(m.x),m.y,Math.round(m.hp)])]}
}"""

def check_progress(tab):
    # Equivalent to a 1.5 save with one normal clear and a ward purchase.
    ev=tab.evaluate
    assert ev("""()=>{
        begin(0);back();s.level=4;
        s.raid={wins:Array(12).fill(0),best:Array(12).fill(0),spent:2};
        s.raid.wins[0]=1;s.raid.best[0]=271;
        save();const old=JSON.parse(localStorage.getItem(saveKey(slot)));
        if(!validHero(old))return false;
        loadSlot(slot,old);openPanel('raid');render();back();
        const q=s.raid;
        return q.wins[0]===1&&q.best[0]===271&&q.spent===2&&q.mode===0&&!q.night.wins[0]&&
          !Raid.valid({...s,raid:{...q,spent:4}})&&!Raid.valid({...s,raid:{...q,mode:3}});
    }""")
    for n in range(1,4):
        before=ev("s.vessels.wards")
        r=ev(RUN,dict(z=0,j=0,seed=17+n,mode=1,reuse=True))
        assert r['outcome']=='win',r
        assert ev("s.raid.night.wins[0]")==n
        assert ev("s.raid.wins[0]===1&&s.raid.best[0]===271&&validHero(s)")
        if n==3:
            assert ev("s.vessels.wards")>before and ev("dialog.lines[1].includes('护封符')")
        ev('primary();loadSlot(slot,JSON.parse(localStorage.getItem(saveKey(slot))))')
    assert ev("""()=>{
        openPanel('raid');
        for(let i=0;i<2;i++){render();clicks.find(a=>a.x===368&&a.y===579).fn()}
        render();
        if(s.raid.spent!==10||clicks.some(a=>a.y===579)||!validHero(s))return false;
        back();enter(0,14);
        for(let i=0;i<12000&&!menu;i++){keys={KeyD:p.x<885};tick(.01)}
        if(menu!=='dead')return false;
        primary();
        return sc.room===14&&sc.raid.night&&sc.raid.phase===0&&s.raid.night.wins[0]===3&&validHero(s)
    }""")
    print('OK: 1.5 save, 3 night victories, ticket balance, bonus ward, death and retry')

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--packaged', action='store_true')
    ap.add_argument('--seeds', type=int, default=1)
    ap.add_argument('--mode', choices=['normal', 'hard', 'both'], default='normal')
    ap.add_argument('--zone', type=int, default=0, help='1-12, or 0 for all')
    ap.add_argument('--verbose', action='store_true')
    ap.add_argument('--progress', action='store_true', help='also check migration, purchases and retry')
    args = ap.parse_args()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel='chrome',headless=True,args=['--allow-file-access-from-files'])
        tab = browser.new_page(viewport={'width':1280,'height':720})
        errors=[]
        tab.on('pageerror',lambda e:errors.append(str(e)))
        tab.add_init_script('window.requestAnimationFrame=()=>0')
        if args.packaged:
            tab.goto((HERE.parent/'outputs'/'桃灯夜行.html').as_uri())
        else:
            modules=re.search(r"names='(.*?)'",(HERE/'build.py').read_text('utf-8'))[1].split()
            src=(HERE/'shell.html').read_text('utf-8').replace('/*ATLAS*/',','.join('"'+(HERE/f'art{i}.png').as_uri()+'"' for i in range(10)))
            src=src.replace('<!--MODULES-->','\n'.join('<script src="'+(HERE/f'{n}.js').as_uri()+'"></script>' for n in modules))
            tab.route('**/shell.html',lambda r:r.fulfill(body=src,content_type='text/html; charset=utf-8'))
            tab.goto((HERE/'shell.html').as_uri())
        tab.wait_for_selector('#splash',state='detached')
        if args.progress:
            check_progress(tab)
        losses=[]
        for m in ([0,1] if args.mode=='both' else [int(args.mode=='hard')]):
            rows=[]
            for seed in range(1,args.seeds+1):
                for z in ([args.zone-1] if args.zone else range(12)):
                    for j in range(4):
                        item=tab.evaluate(RUN,dict(z=z,j=j,seed=seed,mode=m))
                        if args.verbose or item['outcome']!='win': print(item,flush=True)
                        rows.append(item)
            losses.extend(r for r in rows if r['outcome']!='win')
            print('Mode',m,'wins',sum(r['outcome']=='win' for r in rows),'/',len(rows),
                  'rage',sum(r['phase2'] for r in rows),'potions',sum(r['use'] for r in rows))
            print('chapter n [sword seal bow fist] mechanism boss potions min_hp_pct')
            for z in sorted({r['z'] for r in rows}):
                group=[r for r in rows if r['z']==z and r['outcome']=='win']
                if not group: continue
                classes=[]
                for j in range(4):
                    subset=[r['sec'] for r in group if r['j']==j]
                    classes.append(round(median(subset),1) if subset else '-')
                print(z+1,len(group),classes,*[round(median(r[k] for r in group),1) for k in ('puzzle','boss','use','min')])
        assert not errors, errors
        browser.close()
        if losses:
            raise SystemExit(f'{len(losses)} runs failed, see outcome and detail above')

if __name__=='__main__':
    main()
