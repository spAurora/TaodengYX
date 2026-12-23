"""Exercise real pointer events and the game's resolution picker in local, offline Edge.
Run python -X utf8 work/qa_bag25.py --preview --image for the in-memory source build.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
import base64,sys
from qa_satchel20 import setup

P=Path(__file__).resolve().parent
SIZES=[960,1280,1600,1920,2560,3840]
# Text bounds are measured before the current render scale is applied.
CAPTURE="""()=>{
 const rows=[],orig=c.fillText;
 c.fillText=function(str,x,y,max=1e6){
   if(y>=78&&y<639&&x>=36&&x<1240){
    const w=Math.min(c.measureText(str).width,max);
    const l=x-(c.textAlign==='center'?w/2:c.textAlign==='right'?w:0);
    rows.push({str,x,y,l,r:l+w})
   }
   return orig.apply(this,arguments)
 };
 try{render()}finally{c.fillText=orig}
 if(menu==='bag'){
   const frames=[[36,418],[433,868],[883,1243]];
   for(let i=0;i<rows.length;i++){
     const a=rows[i],bounds=frames.find(([l,r])=>a.x>=l&&a.x<=r);
     if(!bounds||a.l<bounds[0]||a.r>bounds[1])throw Error('outside frame '+JSON.stringify(a));
     for(const b of rows.slice(i+1)){
       if(Math.abs(a.y-b.y)<=5&&a.r>b.l+1&&b.r>a.l+1)throw Error('text overlaps '+JSON.stringify([a,b]))
     }
   }
 }
 return rows.map(a=>String(a.str))
}"""

def test(pg):
    errors=setup(pg)
    ev=pg.evaluate
    ev("window.initialBag=JSON.stringify(g);window.frameLoss=Frame22.held()")
    def shot():
        if '--image' in sys.argv:
            encoded=ev("canvas.toDataURL('image/jpeg',.97).split(',')[1]")
            (P/'bag25.jpg').write_bytes(base64.b64decode(encoded))
    def move(x,y):
        pg.mouse.move(rect['x']+x*rect['width']/1280,rect['y']+y*rect['height']/720)
        ev('render()')
    def click(x,y):
        move(x,y)
        pg.mouse.down()
        pg.mouse.up()
        ev('render()')
    def has(*labels):
        text=ev(CAPTURE)
        for label in labels:
            assert any(label in t for t in text),(label,text[:35])
    for k,width in enumerate(SIZES):
        # Odd and letterboxed windows exercise CSS offsets separately from render size.
        ww,hh=[(960,540),(1280,720),(1327,932),(1840,945),(1600,900),(1920,1080)][k]
        pg.set_viewport_size({'width':ww,'height':hh})
        ev("back();openPanel('display18');draw()")
        rect=pg.locator('canvas').first.bounding_box()
        click(317+(k%3)*318,217+61*(k//3))
        assert ev("[canvas.width,canvas.height]")==[width,width*9//16]
        click(947,592)
        pg.keyboard.press('b')
        ev("s.gear=g=JSON.parse(initialBag);Satchel20.enter(s);stats();draw()")
        assert ev("menu==='bag'&&validHero(s)")
        has('身上装备','随身行囊','换装比较','对照','平山海','薪火','寒甲','1 / 2')
        if width==1280: shot()
        move(549,310)
        has('悬停预览','对照')
        move(427,310)
        has('平山海','换上兵器')
        click(553,310)
        move(427,310)
        has('换上衣袍')
        ev("window.item25=g.bag[1];window.expected25=JSON.stringify(Gear.stats(s,item25))")
        click(973,561)
        assert ev("g.slots[1]===item25&&item25.rank===4&&JSON.stringify(Gear.stats(s))===expected25")
        has('穿戴详情','强化此部位')
        click(608,616)
        has('2 / 2')
        click(470,615)
        has('1 / 2')
        click(792,140)
        click(668,100)
        click(668,100)
        has('当前筛选没有装备','清除筛选')
        click(648,456)
        has('1 / 2')
        click(100,615)
        assert ev("menu==='confirm'")
        click(770,407)
        assert ev("menu==='bag'&&g.slots.every(i=>i.lock&&i.outfit20===1)&&validHero(s)")
        if width in (960,1920):
            ev("g.bag=[];Satchel20.enter(s);draw()")
            has('行囊里还没有装备','穿戴详情')
            ev("g.bag=Array.from({length:80},()=>Gear.roll(60,4));Satchel20.enter(s);draw()")
            has('80 件','1 / 20')
            click(764,102)
            has('提升优先')
        assert ev("frameLoss===Frame22.held()")
        assert not errors,errors
        print('PASS',width,'window',ww,hh,flush=True)
    # Verify each maintenance shortcut opens its own panel.
    for j,name in enumerate(['shop','seal','temper','regalia','haul','storage18','armory']):
        ev("back();openPanel('bag');draw()")
        click(585+91*j,45)
        assert ev("menu")==name,(name,ev('menu'))
    assert not errors,errors
    print('PASS 7 panel shortcuts',flush=True)

if __name__=='__main__':
    with sync_playwright() as pw:
        b=pw.chromium.launch(channel='msedge',headless=True,args=['--mute-audio'])
        pg=b.new_page(offline=True,viewport={'width':1280,'height':720})
        try:test(pg)
        finally:b.close()
