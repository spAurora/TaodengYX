;(() => {
  'use strict';
  const goods=['桃花蜜','竹青笋','金丝穗','红菱角','萤光菇','鲛人珠','琥珀砂','雪梅枝','赤铜矿','云鹤翎','青灯芯','月纹瓦'];
  const orders=['街坊补货','两地联单','幽灯市大单'];
  const costs=[[8,16,24,62],[6,6,9,22],[4,5,4,10]];
  const qty=[[1,1,1,1],[2,1,1,1],[3,2,1,1]];
  const awards=['小灵葫','中玉瓶','大金壶','护封符'];
  const sum=a=>a.reduce((n,j)=>n+j,0);
  const maxStock=99;
  const opened=s=>Math.min(12,1+Math.floor(s.clear/4));
  const number=(x,cap)=>Number.isSafeInteger(x)&&x>=0&&x<=cap;
  const array=(x,len,max)=>Array.isArray(x)&&x.length===len&&x.every(n=>number(n,max));
  const stamps=m=>m.stamps.toString(2).split('1').length-1;
  function valid(s){
    if(!s)return false;
    const m=s.market;
    if(m===undefined)return true;
    return !!m&&typeof m==='object'&&!Array.isArray(m)&&array(m.stock,12,maxStock)&&
      array(m.done,3,1e12)&&number(m.stamps,4095)&&number(m.found,4095)&&
      number(m.origin,opened(s)-1)&&number(m.route,Math.min(2,opened(s)-1))&&number(m.pick,3);
  }
  function init(s){
    if(s.market===undefined)s.market={
      stock:Array(12).fill(0),done:[0,0,0],stamps:0,found:0,
      origin:Math.min(s.pos?.[0]||0,opened(s)-1),route:0,pick:0
    };
    return s.market;
  }
  function note(s){
    const m=s?.market;
    return m?'集市 '+sum(m.done)+' 单 · '+stamps(m)+'/12 印':'集市 0 单 · 0/12 印';
  }
  // 接单地加上舆图顺序中的下一地、下两地。只向已抵达的地方订货。
  function quote(s,origin,route,pick){
    const m=init(s),n=opened(s);
    origin??=m.origin;route??=m.route;pick??=m.pick;
    if(!number(origin,n-1)||!number(route,Math.min(2,n-1))||!number(pick,3))return null;
    const turn=sum(m.done),rush=n>1?turn%n:-1;
    const needs=[];
    let missing=0;
    for(let j=0;j<=route;j++){
      const z=(origin+j)%n,need=costs[route][pick]-(rush===z?2:0);
      const left=Math.max(0,need-m.stock[z]);
      needs.push({z,need,left});missing+=left;
    }
    const fresh=route===2&&!(m.stamps&(1<<origin));
    return {origin,route,pick,needs,missing,turn,rush,fresh,amount:qty[route][pick],n};
  }
  function kill(s,mob,scene){
    const z=scene?.zone;
    if(!mob||mob.summon||scene?.room===5||!number(z,opened(s)-1))return '';
    const m=init(s),before=m.stock[z];
    if(before>=maxStock)return '';
    const first=!(m.found&(1<<z)),short=quote(s).missing;
    m.found|=1<<z;
    m.stock[z]=Math.min(maxStock,before+(mob.boss?3:mob.elite?2:1));
    if(first)return goods[z]+' +'+(m.stock[z]-before)+'  ·  按 3 赶集';
    if(m.stock[z]===maxStock)return goods[z]+' 已存满 99 件  ·  按 3 交货';
    return short&&!quote(s).missing?'货已备齐  ·  按 3 去集市':'';
  }
  function deliver(s,offer){
    const m=init(s),q=quote(s);
    if(!offer||!q||q.missing||m.done[q.route]>=1e12)return false;
    if(['turn','n','origin','route','pick'].some(k=>q[k]!==offer[k]))return false;
    const v=Vessels.init(s),p=q.pick;
    if(!Number.isSafeInteger((p===3?v.wards:v.empty[p])+q.amount))return false;
    for(const a of q.needs)m.stock[a.z]-=a.need;
    if(p===3)v.wards+=q.amount;
    else{
      v.empty[p]+=q.amount;
      if(v.active<0&&!v.paused)Vessels.equip(s,p);
    }
    if(q.fresh)m.stamps|=1<<q.origin;
    m.done[q.route]++;
    return true;
  }
  function best(s){
    let choice=null;
    const m=init(s);
    for(let route=Math.min(2,opened(s)-1);route>=0;route--){
      for(let z=0;z<opened(s);z++){
        const q=quote(s,z,route,m.pick);
        if(q.missing)continue;
        const weight=100*route+(q.fresh?20:0)+(q.needs.some(a=>a.z===q.rush)?10:0)+
          Math.min(...q.needs.map(a=>m.stock[a.z]))/10;
        if(!choice||choice.weight<weight)choice={...q,weight};
      }
    }
    return choice;
  }
  const colors=['#ff9b83','#8bd994','#ffcd68','#fa8175','#c28bff','#7be6fa','#ecaa58','#fdbbd5','#ed8350','#c6e5ff','#88edca','#b195df'];
  const shapes=new Map();
  function image(x,y,z,scale=1){
    const ink='#362339',iv='#fff4d6',g='#ffd376',a=colors[z];
    c.save();c.translate(x,y);c.scale(scale,scale);c.lineCap='round';c.lineJoin='round';
    function draw(d,fill,edge=ink,w=1.5){
      if(!shapes.has(d))shapes.set(d,new Path2D(d));
      const p=shapes.get(d);
      if(fill){c.fillStyle=fill;c.fill(p);}
      if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke(p);}
    }
    function blossom(x,y,r){
      for(let j=0;j<5;j++)ellipse(x+r*Math.sin(j*1.257),y+r*Math.cos(j*1.257),r*.82,r*.85,a);
      ellipse(x,y,r*.58,r*.58,g);
    }
    switch(z){
      case 0:
        draw('M-9 -12H8L8 -7C23 1 13 15 5 15H-6C-16 13 -20 2 -8 -7Z','#ef942f');
        draw('M-11 -16H10V-10H-11Z',g);draw('M-12 -9Q5 -5 12 -9',null,'#c74b38',3);
        ellipse(-8,2,2,4,iv);blossom(3,4,4.6);break;
      case 1:
        draw('M-9 15Q-15 -3 6 -17Q6 -9 13 11Q0 17 -9 15Z','#c8e697');
        draw('M-10 14Q3 6 9 -8L14 12Q1 17 -10 14Z',a);
        draw('M-12 11L-11 -5Q-4 6 9 12L0 16Z','#4eaf69');
        draw('M-8 9L-2 12M-2 -3L4 1',null,iv);break;
      case 2:
        draw('M-10 16Q-5 1 11 -16M-8 11L-12 -4M-6 7L15 5',null,'#73b365',2.3);
        for(let i=0;i<5;i++){
          ellipse(-4+i*3,-i*3-2,2.6,4,a);ellipse(1+i*3,4-i*3,3.5,2.3,'#e79730');
          ellipse(-5+i*3,-i*3-3,1.1,1.5,iv);
        }break;
      case 3:
        draw('M-17 -7Q-7 2 0 -7Q7 2 17 -7Q13 8 4 8L0 16L-4 8Q-14 7 -17 -7Z','#ae3548');
        draw('M-12 0Q-7 2 0 -3Q7 2 12 0L0 10Z',a,null);
        draw('M0 -5Q1 -15 11 -14Q9 -5 0 -5Z','#89ca7c');break;
      case 4:
        draw('M-6 0Q-2 5 -8 14Q4 18 10 11Q3 6 6 -1Z','#f3dbce');
        draw('M-16 0Q-14 -15 0 -16Q14 -15 16 0Q1 7 -16 0Z',a);
        for(const [u,v,r] of [[-7,-6,3],[4,-10,2],[9,-4,2]])ellipse(u,v,r,r,iv);
        break;
      case 5:
        draw('M-16 3Q-5 18 0 15Q8 17 16 3L10 2H-9Z','#3977aa');
        ellipse(0,-3,12,12,'#3872aa');ellipse(0,-5,11,10,a);
        ellipse(-3,-8,4,3,iv);ellipse(4,-2,2,2,'#6ab9d4');
        draw('M-7 7L0 12L7 7',null,a);break;
      case 6:
        draw('M-14 2L-4 -15L8 -13L16 -1L10 12L-4 15Z','#a7572a');
        draw('M-13 1L-4 -14L8 -12L4 -4L-7 3Z',g,null);
        draw('M-6 5L4 -4L14 -2L8 8L-2 12Z',a,null);
        draw('M-9 -1L-4 -10L1 -8',null,iv,2);break;
      case 7:
        draw('M-14 15L-4 4L-8 -13M-4 4L11 -9M-1 1L12 5',null,'#96534b',3);
        blossom(-7,-8,5);blossom(8,-8,3.7);blossom(9,5,4.5);break;
      case 8:
        draw('M-17 6L-6 -9H7L17 4L11 13L-6 15Z','#7f3847');
        draw('M-10 -3L0 -15L12 -11L14 0L4 6L-5 4Z',a);
        draw('M0 -13L4 -5L12 -10M4 -4L5 5M-10 11L-3 8',null,g,2);break;
      case 9:
        draw('M-12 11Q-14 -6 13 -16L13 -6L7 0L12 -1Q8 11 -12 11Z',a);
        draw('M-15 16L8 -10M-7 7L1 7M-3 2L-4 -5',null,'#5295ae',1.9);break;
      case 10:
        draw('M0 -17C5 -8 13 -6 10 3Q8 11 -3 9Q-16 6 -6 -10L-4 -4Z',a);
        draw('M-3 6Q-6 3 1 -6Q7 1 3 6Z',iv,null);
        draw('M-13 3H13L8 11H-8ZM-7 11H7L10 15H-10Z',g);break;
      case 11:
        draw('M-15 8L-2 -13L11 -14L16 10Q-4 19 -15 8Z','#554879');
        draw('M-15 6L-3 -15L9 -16L13 5Q0 14 -15 6Z',a);
        draw('M5 -12Q-3 -2 8 -3Q2 6 -4 0Q-7 -7 5 -12Z',iv,null);break;
      default:
        c.rotate(.25);
        draw('M-10 -17H10L11 16L1 13L-9 17Z',g);
        draw('M-6 -13H6M0 -10V-3L6 1L-4 7L1 10M-5 0L5 -4M-5 -4L5 4',null,'#a52c32',2);
    }
    c.restore();
  }
  const remarks=[
    '元宵摊的火还旺，街坊们又添了三桌。',
    '新编的竹篮扎好口，免得顽皮的狸猫来偷。',
    '今秋的谷仓还留了半间，正好腾给送货的。',
    '芦苇丛里留着条小船，货到了就摇两下铃。',
    '石阶又起了雾，顺着发光的小蘑菇走。',
    '潮水只等半炷香，货物记得裹好油纸。',
    '商队天亮就拔营，还有一匹骆驼没驮满。',
    '雪封了山口，村里人在檐下等最后一批货。',
    '风箱再拉两回就能开炉，别烫着手。',
    '白鹤肯捎货，条件是让它先挑一颗糖。',
    '市里新挂了一串灯，收货的摊位亮到天明。',
    '寺门落锁也无妨，叩三下门环我就来。'
  ];
  function panel(){
    if(!s)return;
    const m=init(s),n=opened(s),q=quote(s),ready=best(s),merchant=BOOK[m.origin];
    const ink='#0d2832',edge='#476468',seal='#ad4033',dark='#482819';
    const state=Vessels.init(s),collected=stamps(m);
    const caption=collected===12?'十二印齐':collected>=6?'远行商客':collected>=3?'熟客':'初到货栈';
    c.save();c.lineJoin='round';c.lineCap='round';
    frame('幽灯市 · 货栈','累计交货 '+sum(m.done)+' 单　·　'+caption+'　·　商印 '+collected+'/12');
    box(160,136,419,489,ink,edge,10);
    txt('十二地货仓',176,162,20,gold,'left',true);
    txt('点击货物选择发单地',563,162,15,muted,'right');
    for(let j=0;j<12;j++){
      const x=171+(j%3)*134,y=188+Math.floor(j/3)*91,on=m.origin===j,locked=j>=n;
      const needed=q.needs.some(a=>a.z===j);
      const hover=!locked&&hot(x,y,128,84,()=>{m.origin=j;});
      box(x,y,128,84,locked?'#091f29':hover?'#285159':on?'#284f50':needed?'#1c4149':'#143640',
        on?'#ffe5a2':needed?'#67bdaf':hover?muted:'#32515c',7);
      c.save();if(locked)c.globalAlpha=.28;
      image(x+27,y+31,j,1.02);
      txt(goods[j],x+53,y+20,16,colors[j],'left',true);
      txt(locked?'—':'× '+m.stock[j],x+53,y+42,16,m.stock[j]===maxStock?gold:cream);
      c.restore();
      if(locked)center('第 '+(j+1)+' 章开市',x+64,y+66,14,'#7499a1');
      else{
        txt(BOOK[j].name,x+11,y+66,14,muted);
        if(m.stamps&(1<<j)){
          box(x+73,y+56,20,20,seal,'#e9af86',3);center('印',x+83,y+66,13,cream,true);
        }
        if(q.rush===j){
          box(x+97,y+56,20,20,'#dcb464','#ffe3a6',3);center('急',x+107,y+66,13,dark,true);
        }
      }
    }
    line(176,553,562,553,edge);
    center('当地退妖收货，普通 1 件、精英 2 件、首领 3 件',369,576,15,cream);
    center('各存 99 件。百鬼楼、召唤物不计入。',369,603,15,muted);

    for(let i=0;i<3;i++){
      const locked=i>=n;
      btn(592+i*179,136,169,42,orders[i]+(locked?' · '+(i+1)+' 章开':''),()=>{if(!locked)m.route=i;},
        locked?'off':q.route===i?'gold':'normal',locked?15:17);
    }
    box(592,189,527,195,grad(592,189,384,'#faecca','#e5c391'),'#fedda6',10);
    box(599,196,513,181,null,'#ab8055',6);
    txt(merchant.name+'  ·  '+merchant.npc,615,221,19,dark,'left',true);
    txt(q.rush<0?'第二章起轮换急收':'急收 '+goods[q.rush]+'，入单少交 2 件',1097,221,15,seal,'right',true);
    txt(remarks[m.origin],615,251,16,'#643d25');
    line(615,270,1096,270,'#bf9163');
    const wide=486/q.needs.length;
    q.needs.forEach((a,j)=>{
      const x=612+j*wide+(wide-146)/2;
      if(j)line(612+j*wide,282,612+j*wide,331,'#bf9163');
      image(x+21,305,a.z,1.06);
      txt(goods[a.z],x+46,293,17,dark,'left',true);
      txt('需 '+a.need+'  有 '+m.stock[a.z],x+46,319,15,a.left?seal:'#225f4b','left',true);
      if(a.z===q.rush)txt('急',x+120,293,14,seal,'left',true);
    });
    center(q.route===2?(q.fresh?'交货可盖上「'+merchant.name+'」商印':'已盖此地商印，仍可继续交货'):
      q.route===1?'联单按舆图顺序搭配下一地的特产':'街坊单只需本地货，第三章起可集商印',855,355,15,'#854927',true);
    txt('任选一份报酬',595,408,18,gold,'left',true);
    txt('每次交货后，急收特产顺延一地',1117,408,15,muted,'right');
    for(let j=0;j<4;j++){
      const x=592+j*134,on=m.pick===j;
      const hover=hot(x,431,125,98,()=>{m.pick=j;});
      box(x,431,125,98,hover?'#28535b':on?'#29494f':ink,on?gold:hover?muted:edge,7);
      if(j===3)image(x+62,458,12,1.14);
      else Vessels.vessel(c,x+62,458,j,48,0);
      center(awards[j]+' ×'+qty[m.route][j],x+62,491,16,on?gold:cream,true);
      center('库存 '+(j===3?state.wards:state.empty[j]),x+62,514,14,muted);
      if(on)jewel(x+110,445,5,gold);
    }
    const need=q.needs.filter(a=>a.left).map(a=>goods[a.z]+' '+a.left).join('、');
    center(need?'还缺 '+need:'货已备齐　·　交货后直接收入封印物库存',855,552,16,need?'#ffc49b':mint);
    btn(592,576,162,46,'封印物  ·  2',()=>openPanel('seal'),'normal',16);
    btn(764,576,156,46,'自动配货',()=>{
      if(!ready){toast('这份报酬还凑不齐，换份报酬试试');return;}
      m.origin=ready.origin;m.route=ready.route;
      toast('已配好'+orders[ready.route]+'，确认后再交货',mint);
    },'jade',16);
    btn(930,576,189,46,'交货领'+awards[m.pick],()=>{
      if(!deliver(s,q)){toast('货单已变化，请重新核对');return;}
      toast('收到'+awards[q.pick]+' ×'+q.amount+(q.fresh?'  ·  盖上'+merchant.name+'商印':''),gold);
      if(typeof sound==='function')sound(q.fresh?'gate':'coin');
    },q.missing?'off':'gold',17);
    c.restore();
  }
  window.Market={panel,valid,kill,note,quote,deliver};
})();
