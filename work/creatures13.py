"""Render the local game's illustrated bestiary. Requires Playwright and Edge or Chromium."""
import json
import re
from pathlib import Path

from playwright.sync_api import Error, sync_playwright

ROOT = Path(__file__).resolve().parent
WIDTH, HEIGHT = 2160, 1512

PAINT = r"""types => {
  const board = document.querySelector('canvas'), c = board.getContext('2d');
  const W = board.width, H = board.height, pi = Math.PI;
  const book = window.BOOK;
  if (book.length !== 12 || types.length !== 12 ||
      book.some((r,z) => r.mobs.length !== 3 || types[z].length !== 3) ||
      new Set(book.flatMap(r => r.mobs)).size !== 36)
    throw Error('Expected 12 places with 36 distinct names');
  const names = '"Microsoft YaHei",sans-serif', brush = 'KaiTi,"Microsoft YaHei",sans-serif';
  c.textAlign = 'center'; c.textBaseline = 'middle';
  function label(str,x,y,style,color,max) {
    c.font = style;
    if (c.measureText(str).width > max) throw Error('Label too wide ' + str);
    c.fillStyle = color; c.fillText(str,x,y);
  }
  function stroke(coords,color='#9b9675',width=2) {
    c.beginPath(); c.moveTo(coords[0],coords[1]);
    for(let i=2;i<coords.length;i+=2) c.lineTo(coords[i],coords[i+1]);
    c.strokeStyle = color; c.lineWidth = width; c.stroke();
  }
  function rhombus(x,y,r,color) {
    c.fillStyle=color; c.beginPath(); c.moveTo(x-r,y); c.lineTo(x,y-r);
    c.lineTo(x+r,y); c.lineTo(x,y+r); c.fill();
  }
  function aura(x,y,a,b,col) {
    c.save(); c.translate(x,y); c.scale(a,b);
    const g=c.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,col); g.addColorStop(1,col.slice(0,7)+'00');
    c.fillStyle=g; c.fillRect(-1,-1,2,2); c.restore();
  }
  function cloud(x,y,s,dir) {
    c.save(); c.translate(x,y); c.scale(s*dir,s);
    c.lineCap='round'; c.lineJoin='round'; c.lineWidth=2.2;
    c.strokeStyle='#8dbecc44';
    c.stroke(new Path2D('M0 0 H105 C137 0 124 -32 110 -20 C98 -8 122 -9 118 -16 M83 -8 H26 M18 8 H156 C125 -3 151 -23 166 -13 C166 -49 226 -50 223 -18 C221 4 187 -2 199 -17 Q204 -22 210 -16 M234 -17 H284 M168 9 H266 M89 16 H212 M33 -19 H80 M240 -8 H328'));
    c.restore();
  }
  let back=c.createLinearGradient(0,0,0,H);
  back.addColorStop(0,'#101f30'); back.addColorStop(.56,'#203948'); back.addColorStop(1,'#101d30');
  c.fillStyle=back; c.fillRect(0,0,W,H);
  aura(W/2,240,1110,1600,'#376a764d');
  c.lineWidth=2; c.strokeStyle='#a69e79'; c.strokeRect(23,23,W-46,H-46);
  c.strokeStyle='#997d5555'; c.strokeRect(32,32,W-64,H-64);
  for(const x of [0,W]) for(const y of [0,H]) {
    c.save(); c.translate(x,y); c.scale(x?-1:1,y?-1:1);
    stroke([23,84,44,84,44,44,84,44,84,23],'#bc9b65',3);
    stroke([23,68,33,68,33,33,68,33,68,23],'#bc9b65',2);
    rhombus(58,58,7,'#d3ac71'); c.restore();
  }
  for (const d of [-1,1]) {
    cloud(W/2+940*d,98,1.54,-d);
    stroke([W/2+295*d,85,W/2+479*d,85],'#bfab78aa',2);
    rhombus(W/2+295*d,85,7,'#edc984');
  }
  label('十二境小妖图鉴',W/2-34,87,'bold 68px '+brush,'#f8e4b8',500);
  c.fillStyle='#ac4d3d'; c.fillRect(1300,55,55,58);
  c.strokeStyle='#ffcea4'; c.lineWidth=1.5; c.strokeRect(1304,59,47,50);
  for (let i=0;i<4;i++) label('桃灯夜行'[i],1317+i%2*21,74+(i>>1)*22,'bold 20px '+brush,'#ffe6b5',23);
  const tile=document.createElement('canvas'); tile.width=480; tile.height=380;
  const p=tile.getContext('2d',{willReadFrequently:true});
  let count=0;
  function specimen(z,i,x,y) {
    const kind=types[z][i], dir=i===2?-1:1;
    const m={kind,zone:z,dir,boss:false,elite:false,run:false,attack:0};
    let time=1.4;
    if(Math.cos((time+kind*1.37)*1.94)>.997) time+=.12;
    // Measure each live drawing, including its tail or headdress, before placing it.
    p.clearRect(0,0,tile.width,tile.height);
    window.drawMob(p,240,334,m,time,4);
    const data=p.getImageData(0,0,tile.width,tile.height).data;
    let left=tile.width,right=0,top=tile.height,bottom=0;
    for (let j=3;j<data.length;j+=4) {
      if(data[j]<32) continue;
      let u=(j>>2)%tile.width,v=Math.floor((j>>2)/tile.width);
      left=Math.min(left,u); right=Math.max(right,u);
      top=Math.min(top,v); bottom=Math.max(bottom,v);
    }
    if(left>=right || top>=bottom || !left || !top || right>=tile.width-1 || bottom>=tile.height-1)
      throw Error('Check silhouette of '+book[z].mobs[i]);
    const scale=Math.min(3.42,4*196/(right-left+1),4*166/(bottom-top+1));
    const mid=x-(left+right-480)*scale/8;
    const base=y-(bottom-334)*scale/4;
    aura(x,y-77,145,137,'#799ba269');
    aura(x,y+1,89,14,'#011629d9');
    window.drawMob(c,mid,base,m,time,scale);
    label(book[z].mobs[i],x,y+40,'500 34px '+names,'#f8ebd4',190);
    count++;
  }
  for(let z=0;z<12;z++) {
    const cx=400+(z%3)*680, y=137+Math.floor(z/3)*332;
    if (z%3) stroke([cx-340,y+12,cx-340,y+306],'#749cad4d',2);
    for (const d of [-1,1]) {
      stroke([cx+116*d,y+32,cx+313*d,y+32],'#bbab7e88',2);
      rhombus(cx+116*d,y+32,5,'#e7c484');
      rhombus(cx+313*d,y+32,3,'#bdac7d');
    }
    label(String(z+1).padStart(2,'0'),cx-72,y+33,'bold 31px Georgia,serif','#f2c581',56);
    label(book[z].name,cx+26,y+34,'bold 43px '+brush,'#a3ebd7',142);
    for(let i=0;i<3;i++) specimen(z,i,cx+(i-1)*216,y+239);
  }
  return {count,places:book.map(r=>r.name)};
}"""


def main():
    source = (ROOT / 'main.js').read_text(encoding='utf-8')
    match = re.search(r'const\s+mobTypes\s*=\s*(\[\[.*?\]\])\s*;', source, re.S)
    if not match:
        raise ValueError('Cannot find mobTypes in main.js')
    types = json.loads(match.group(1))
    output = ROOT / 'creatures13.jpg'
    with sync_playwright() as engine:
        try:
            browser = engine.chromium.launch(channel='msedge', headless=True)
        except Error:
            browser = engine.chromium.launch(headless=True)
        page = browser.new_page(viewport={'width': WIDTH, 'height': HEIGHT})
        page.set_content(f'<body style="margin:0"><canvas width="{WIDTH}" height="{HEIGHT}"></canvas></body>')
        for source_file in ('lore.js', 'mobs.js'):
            page.add_script_tag(path=str(ROOT / source_file))
        result = page.evaluate(PAINT, types)
        page.screenshot(path=str(output), type='jpeg', quality=96)
        browser.close()
    print(output, WIDTH, HEIGHT, result)


if __name__ == '__main__':
    main()
