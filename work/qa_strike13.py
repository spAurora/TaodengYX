"""Offline combat QA for the bundled game. Requires Python Playwright and Edge.

    python work/qa_strike13.py
    python work/qa_strike13.py --capture work/strike13-replay.jpg

Default runs capture in memory. A requested JPEG must be a new file.
Equipment, damage and critical hits use the game's normal randomness.
"""

import argparse
import json
from pathlib import Path

from playwright.sync_api import sync_playwright


GAME = Path(__file__).resolve().parent.parent / "outputs" / "桃灯夜行.html"

# Pause only the browser frame scheduler. Simulate the game at its normal
# 90 Hz step, including AI, projectile collision, health and hit effects.
SETUP = """([jobId, gap]) => {
    look=0; begin(jobId); back();
    Object.assign(s, {level:49, clear:47, gold:8186, xp:Math.floor(expNeed(49)*.43),
        tier:1, soul:75, alias:'', pots:11});
    for(let k=0;k<18;k++) Gear.drop(s,49-k%4,2+k%3);
    Gear.auto(s);
    s.gear.slots.forEach((it,k)=>it.rank=k===0?7:3);
    stats(); s.hp=st.hp; s.mp=st.mp;
    enter(11,3);
    p.x=2235; p.fx=p.x-75; p.dir=1; sc.cam=p.x-484;
    sc.elapsed=3.8; live=t=7.5; fog=0;
    const boss=sc.mobs[0];
    // The photo uses the original entrance timing. Start the projectile
    // checks immediately so they finish before the boss's first lunge.
    if(jobId===0){
        boss.x=p.x+1040;
        for(let k=0;k<83;k++){tick(1/90); t+=1/90}
    }
    boss.x=boss.home=p.x+gap; boss.dir=-1;
    if(!boss.boss || boss.hp!==boss.max || p.chain || sc.shots.length || menu)
        throw Error('unexpected boss encounter state');
}"""

PHOTO = """() => {
    const boss=sc.mobs[0];
    if(!fire(2)) throw Error('sword cast rejected');
    for(let k=0;k<29;k++){tick(1/90); t+=1/90}
    sc.cam=2235-484; render();
    const wave=sc.fx.find(e=>e.type==='nova' && e.hit && e.job===0 && e.i===2);
    const damage=boss.max-boss.hp;
    if(!wave || wave.name!=='回澜诀' || damage<=0 || p.chain!==1 ||
       !sc.floats.some(f=>parseInt(f.msg,10)===damage) ||
       screen!=='game' || menu || notices.length || document.querySelector('#splash'))
        throw Error('expected a clean frame with one confirmed sword hit');
    return {skill:wave.name, target:boss.name, damage, hp:boss.hp, max:boss.max};
}"""

# Track the game-created projectile objects across ticks, including objects
# removed on impact. At this distance the pet cannot attack the target.
PROJECTILE = """([i, miss]) => {
    const boss=sc.mobs[0], a=Arts.info(s,i), dir=miss?-1:1;
    const shots=new Map(), contacts=new Set();
    let firstHit=0, flight=0;
    const check=(ok,msg)=>{if(!ok) throw Error(a.name+': '+msg)};
    check(a.type==='shot' && p.pending===i && p.buffer>0, 'key input');
    for(let frame=1;frame<=90;frame++){
        tick(1/90); t+=1/90;
        for(const b of sc.shots){
            check(b.job===s.job && b.i===i && b.vx*dir>0,
                  'unexpected shot '+JSON.stringify([frame,b.job,b.i,b.vx]));
            if(!shots.has(b)) shots.set(b,b.x);
            flight=Math.max(flight,dir*(b.x-shots.get(b)));
        }
        for(const e of sc.fx){
            if(e.type!=='contact' || contacts.has(e)) continue;
            check(e.job===s.job && e.i===i && [...shots.keys()].some(
                b=>b.used.has(boss) && b.x===e.x && b.y===e.y), 'impact off trajectory');
            contacts.add(e);
        }
        const hits=[...shots.keys()].filter(b=>b.used.has(boss)).length;
        check(hits===contacts.size && hits===p.chain, 'collision/contact/chain mismatch');
        check(hits ? boss.hp<boss.max : boss.hp===boss.max, 'damage timing');
        if(!firstHit && hits){
            firstHit=frame;
            check(flight>240 && !miss, 'unexpected early or reverse hit');
            render();
        }
        if(frame===19) render();
    }
    check(shots.size===a.count && flight>240 && sc.shots.length===0, 'flight or expiry');
    check(contacts.size===(miss?0:a.count), 'hit count');
    check(!sc.fx.some(e=>e.type==='contact') && !menu, 'impact expiry');
    return {skill:a.name, direction:dir, fired:shots.size, hits:contacts.size,
            firstHit, damage:boss.max-boss.hp};
}"""


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--capture", type=Path, help="Save a new 1280x720 JPEG")
    args = parser.parse_args()
    if not GAME.is_file():
        parser.error(f"Missing game: {GAME}")
    if args.capture and args.capture.exists():
        parser.error(f"Will not overwrite {args.capture}")
    errors = []
    with sync_playwright() as runtime:
        browser = runtime.chromium.launch(channel="msedge", headless=True)
        page = browser.new_page(viewport={"width": 1280, "height": 720}, offline=True)
        page.on("pageerror", lambda exc: errors.append(str(exc)))
        page.on("request", lambda r: errors.append(r.url)
                if r.url.startswith(("https:", "http:")) else None)
        page.add_init_script("window.requestAnimationFrame=()=>1")
        page.goto(GAME.as_uri())
        page.evaluate("async()=>{await ready;render()}")
        page.evaluate(SETUP, [0, 266])
        photo = page.evaluate(PHOTO)
        jpeg = page.screenshot(type="jpeg", quality=94)
        results = []
        for job, skill, miss in [(1, 0, False), (1, 1, False), (2, 0, False),
                                 (2, 1, False), (2, 2, False), (2, 0, True)]:
            page.evaluate(SETUP, [job, 410])
            if miss:
                page.keyboard.down("a")
            page.keyboard.press("jkl"[skill])
            results.append(page.evaluate(PROJECTILE, [skill, miss]))
            if miss:
                page.keyboard.up("a")
        browser.close()
    if errors:
        raise RuntimeError(errors)
    if args.capture:
        with args.capture.open("xb") as out:
            out.write(jpeg)
    print("PASS sword frame", json.dumps(photo, ensure_ascii=False))
    for result in results:
        print("PASS projectile", json.dumps(result, ensure_ascii=False))


if __name__ == "__main__":
    main()
