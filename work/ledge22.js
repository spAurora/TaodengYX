'use strict';
// Solid scenery uses the very same world coordinates and collision rules as stairways.
// Keep auxiliary surfaces out of the terrain tile baker, which would otherwise create floating stone planks.
const Ledge22=(()=>{
 const tones=[
 ['#7d3547','#dc7080','#ffbca4','#3f6383','#84b3b6','#ffd179'],
 ['#154537','#42855f','#99ce70','#315242','#74a678','#ffd68b'],
 ['#844235','#c77731','#ffc34c','#664132','#c28b56','#fff0a0'],
 ['#653e68','#ba6292','#ffaac6','#225273','#8cbaca','#efceff'],
 ['#2f2247','#704d90','#d192eb','#403859','#9779b8','#9afaff'],
 ['#11424b','#247877','#99e2ce','#0f4055','#56b5c1','#b1fcff'],
 ['#75372a','#b96830','#fcc269','#64343c','#bf7952','#ffcb5d'],
 ['#395378','#819cb6','#f0fbff','#294267','#b4ccda','#ffe8b9'],
 ['#501e2d','#af3738','#ee954b','#3a3540','#915455','#ff975a'],
 ['#2b4243','#558957','#b9d380','#2e5967','#a5ced0','#ffea8f'],
 ['#1a324b','#226174','#80c9c1','#22294d','#737da9','#86eeff'],
 ['#4c1c30','#8a3544','#ff8365','#312849','#87678c','#ffb681']
 ];
 const gold='#ffdf88',ink='#201729',mid=a=>a.x+a.w/2;
 const gap=(a,b)=>Math.max(a.x-b.x-b.w,b.x-a.x-a.w);
 function setup(){
  if(sc.room>4||sc.room===3||sc.ground22)return;
  const town=sc.room===4,z=sc.zone,deck=sc.ledges22=[],full=sc.ground22=sc.platforms.slice();
  const add=(x,y,w,kind,opts={},padding=26)=>{
   x=Math.round(x);y=Math.round(y);w=Math.round(w);
   const a={x,y,w,ledge22:kind,...opts};
   if(x<35||x+w>sc.width-35||full.some(b=>gap(a,b)<3&&Math.abs(a.y-b.y)<padding))return false;
   deck.push(a);full.push(a);return true
  };
  function limb(x,y,h,dir,w,seed){
   const toRight=dir>0;
   return add(x-(toRight?14:w-14),y-h,w,'branch',{dir,seed},61)
  }
  if(town){
   // Coordinates follow city.js house() and tree(). Most homes have two accessible eaves.
   function house(x,k){
    const scale=z?({task:.78,arts:.74,post:.78,shop:.87,heal:.75,seal:.86}[k]||.77):k==='inn'?.98:1;
    const roof=(dy,w)=>add(x-w*scale/2,562-dy*scale,w*scale,'roof');
    roof(191,271);
    if(['task','arts','post','inn'].includes(k))roof(295,228)
   }
   for(const a of sc.citizens){
    if(['shop','task','arts','seal','heal'].includes(a.kind)||z&&a.kind==='post')house(a.x,a.kind)
   }
   if(!z){
    house(4840,'inn');
    for(const x of [1032,1651,2204,2827,3958,4512,5120,6118,6350])add(x-70,392,140,'stall');
    for(const [x,k,dir] of [[406,.84,1],[1592,.96,1],[2819,.79,-1],[3410,.87,-1],[3972,.92,-1],[5150,.85,1],[6494,.95,1]]){
     limb(x,562,Math.round(128*k),dir,141,x);
     limb(x-14,562,Math.round(243*k),-dir,135,x+1)
    }
   }else{
    limb(3286,562,112,-1,138,z);
    limb(3276,562,209,1,142,z+1)
   }
   return
  }
  // Reproduce scenery.roadside's anchors exactly, including its seeded spacing.
  const r=sc.room,b=sc.branch||0,id=z*5+r+b*2;
  let seed=(431590+z*9967+r*981+b*84181+2957)>>>0;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const trees=[[[269,1,1],[78,-1,1.06],[231,1,.84],[244,1,1.04],[90,-1,.84],[272,1,.9]][id%6]];
  for(let d=1320+rand()*385;d<sc.width-490;d+=1580+rand()*650){
   const q=sc.platforms.find(v=>v.x>d-138&&v.y>G-190);
   const x=q&&q.x<d+348?q.x-90:d;
   if(x<sc.width-260)trees.push([x,rand()>.4?1:-1,.71+rand()*.27])
  }
  for(let j=0;j<trees.length;j++){
   const [x,d,k]=trees[j],root=Math.round(x),seed=id*37+j;
   const low=Math.round(116*k),high=Math.round(212*k);
   if(!limb(root,570,low,-d,142,seed)&&!limb(root,570,low,d,129,seed))
    limb(root,570,Math.round(155*k),-d,119,seed);
   if(!limb(root-6*d,570,high,d,141,seed+1))limb(root-6*d,570,high,-d,131,seed+1)
  }
  // Reuse low collision surfaces for inhabited roadside buildings. Their eaves retain the original mob spawn points.
  let last=-1100,n=0;
  for(const q of sc.platforms){
   if(q.y<G-155||q.y>=G-102||q.w<208||q.highway||q.foot||q.x-last<1070||q.x+q.w>sc.width-236)continue;
   if(sc.lamps.some(a=>Math.abs(a.x-mid(q))<q.w/2+50)||[sc.post,sc.chest?.x,sc.shrine?.x].some(x=>Math.abs(x-mid(q))<q.w/2+41))continue;
   if(trees.some(t=>Math.abs(t[0]-mid(q))<q.w/2+25))continue;
   q.ledge22='hut';q.style22=(n++ + id)%3;deck.push(q);last=q.x+q.w
  }
 }
 function draw(){
  if(!sc.ledges22||sc.lift>525)return;
  const [shade,leaf,tip,tile,light,window]=tones[sc.zone],lift=sc.lift||0;
  function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
  function stroke(x,y,xx,yy,col,w=1){c.beginPath();c.moveTo(x,y);c.lineTo(xx,yy);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
  function path(d,col,edge,width=1.5){
   const p=new Path2D(d);if(col){c.fillStyle=col;c.fill(p)}if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke(p)}
  }
  function oval(x,y,w,h,col){c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fillStyle=col;c.fill()}
  function diamond(x,y,k,col){c.save();c.translate(x,y);c.rotate(.7854);rect(-k,-k,k*2,k*2,col);c.restore()}
  function tuft(x,y,seed,scale){
   c.save();c.translate(x,y);c.scale(scale,scale);
   for(let n=0;n<8;n++){
    const dx=12*Math.cos(n*2.31+seed),dy=6*Math.sin(n*2.31+seed);
    c.save();c.translate(dx,dy);c.rotate((seed+n)*.9);
    path('M-8 0Q-2 -8 9 -4Q4 4 -8 0Z',n<3?shade:n<6?leaf:tip,'#251c2e8c',1);c.restore()
   }
   if(seed%3===0){oval(0,0,3.6,3.6,'#ff7151');oval(0,-1,1.5,1.5,'#ffdda0')}
   c.restore()
  }
  function bough(a){
   const w=a.w;
   if(a.dir<0){c.translate(w,0);c.scale(-1,1)}
   // One anchored, tapering fork with visible bark, knots, small shoots and hanging foliage.
   path('M3 9Q8 16 9 37L19 38Q22 20 52 16L'+(w-12)+' 9L'+(w+6)+' -7L'+(w-16)+' 0H8L-4 -9Z','#4a2d30',ink,2.3);
   path('M8 2L'+(w-6)+' 2L'+(w-21)+' 6L51 10L28 12L10 20L15 9Z','#945744');
   stroke(15,9,66,6,'#d38755',2);stroke(46,13,w-32,8,'#220e20',1.4);
   path('M23 21Q58 20 80 0L92 0Q62 25 26 28Z','#653938',ink,1.5);
   path('M27 23Q52 22 65 13',null,'#db9861',1.5);
   oval(29,6,5.5,3.5,ink);oval(28,6,3.2,2.1,'#b87853');
   path('M77 8Q84 35 107 25L115 7',null,shade,2);
   for(let j=0;j<3;j++){oval(87+j*12,20+6*Math.sin(j),3,5,j===1?tip:leaf)}
   tuft(10,-4,a.seed,.88);tuft(w-9,2,a.seed+5,.97);tuft(w-27,7,a.seed+3,.68);
   tuft(w*.43,14,a.seed+1,.52)
  }
  function hut(a){
   const w=a.w,h=G-a.y,style=a.style22;
   const wood=['#6b3b41','#643135','#45404a'][style];
   rect(18,26,w-36,h-26,ink);rect(23,38,w-46,h-41,wood);
   rect(18,h-11,w-36,11,'#282033');rect(17,h-14,w-34,4,'#996757');
   for(const j of [0,1]){
    const x=j?w*.65:35,d=w*.35-35;
    rect(x-4,50,d+8,h-73,ink);rect(x,54,d,h-82,j===style?'#443942':window);
    rect(x,54,d,8,'#40133163');rect(x,h-44,d,16,'#5a24154d');
    for(let n=1;n<5;n++)rect(x+d*n/5,54,2,h-82,'#432439');
    for(let n of [0.27,.7])rect(x,54+(h-82)*n,d,2.3,'#402331');
    for(let k of [x-9,x+d+5]){rect(k,39,5,h-50,'#3b2331');rect(k,39,2,h-50,'#b35e4b')}
   }
   rect(w*.385,42,w*.23,h-42,'#211827');rect(w*.408,50,w*.184,h-60,'#522d32');
   rect(w*.5-1,50,2,h-60,ink);
   for(let dx of [-5,5])oval(w/2+dx,h-36,2.3,2.3,gold);
   if(style===2){diamond(w/2,h-55,10,'#aa4336');diamond(w/2,h-55,4,'#e8a04a')}
   rect(13,33,w-26,9,ink);rect(18,37,w-36,2,'#ba875c');
   path('M-7 -12Q12 4 38 0H'+(w-38)+'Q'+(w-5)+' 3 '+(w+8)+' -12L'+(w+5)+' 42H-5Z',tile,ink,2);
   for(let j=5;j<w-2;j+=9){
    const dx=(j/w-.5)*18;
    stroke(j,2,j+dx,38,ink,3.4);stroke(j+1,3,j+dx+1,36,light,1.75)
   }
   const rim='M-7 27Q8 39 53 39H'+(w-53)+'Q'+(w-9)+' 39 '+(w+7)+' 27';
   path(rim,null,ink,8);path(rim,null,light,4);
   for(const x of [14,w-14]){
    stroke(x,37,x,58,ink,2);
    oval(x,60,9,12,'#712127');oval(x,59,7.4,10,window);oval(x,58,3.9,8,'#fff4ca');
    rect(x-5,47,10,3,'#5f3233');rect(x-5,69,10,4,'#582826');stroke(x,74,x,83,'#b63734',3)
   }
   if(style===0){tuft(w-16,-3,2,.95);tuft(25,-3,5,.75)}
   if(style===1){rect(w/2-21,31,42,19,ink);rect(w/2-19,33,38,15,'#842f2b');for(let j of [-1,0,1])diamond(w/2+j*11,41,3.2,gold)}
  }
  c.save();c.lineJoin=c.lineCap='round';
  for(const a of sc.ledges22){
   if(a.x>sc.cam+1310||a.x+a.w<sc.cam-30||a.y+lift>734)continue;
   c.save();c.translate(Math.round(a.x-sc.cam)+sc.cam,Math.round(a.y+lift)-lift);
   if(a.ledge22==='branch'||a.ledge22==='hut'){
    const branch=a.ledge22==='branch';
    Render23.tile(['ledge',sc.zone,a.ledge22,a.style22,a.w,a.y,a.dir,branch?a.seed:0].join('/'),-22,-24,a.w+44,branch?82:Math.max(116,G-a.y+32),()=>branch?bough(a):hut(a))
   }
   const w=a.w,touch=!p.air&&p.y===a.y&&p.x>a.x-6&&p.x<a.x+w+6;
   rect(0,-1,w,5,ink);rect(1,0,w-2,2.4,touch?'#ffeda9':a.ledge22==='branch'?tip:light);
   for(let x of [6,w-6]){
    diamond(x,1,4.5,ink);diamond(x,1,3.1,touch?'#ffffd3':gold);
    if(touch){diamond(x,-7+2*Math.cos(4*live+x),1.65,'#fff4bf')}
   }
   c.restore()
  }
  c.restore()
 }
 return {setup,draw}
})();
