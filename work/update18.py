# Included by manual.py, after the historical 1.3–1.7 chapters.
first18=len(sections)
shutil.copyfile(P/'town18.jpg',O/'桃花津新入口.jpg')
def picture18(stem,label,caption):
 f=stem+'18'
 shutil.copyfile(P/(f+'.jpg'),O/(label+'.jpg'))
 return shot(f,caption)

def notes18(stem,until=None):
 text=read(stem+'18.md')
 if until:text=text.split('## '+until)[0]
 # Build prose from bundled documents and embed their illustrations once.
 text=re.sub(r'^\s*!\[.*?\]\([^\n]+?\)\s*$', '',text,flags=re.M)
 text=re.sub(r'^\x60{3}[^\n]*\n.*?^\x60{3}\s*$', '',text,flags=re.M|re.S)
 text=re.sub(r'^\* ', '- ',text,flags=re.M)
 text=re.sub(r'Alt\s*\+\s*([0-9])',r'Alt+\1',text)
 return md(text)

# An earlier chapter is still the reference for the base moves, before school bonuses.
for i,(group,text) in enumerate(sections):
 if 'id="moves"' in text:
  text=text.replace('每个职业有 25 招。','这里列的是每个职业的 25 招基础武学。另有<a href="#school18">64 招师门绝招</a>，个人可沿当前路线学习其中五式。')
  text=text.replace('四十级可用齐这一门。','四十级可用齐职业基础武学。师门终式还要二转和研读秘卷。')
 if 'id="folio"' in text:
  text=text.replace('<h3>1.7 按键表</h3>','<h3>基础操作与原有菜单</h3><p>师门绝招、追踪掉落、仓库与寻宝的入口见<a href="#start18">1.8 按键表</a>。</p>')
 if 'id="lineage"' in text:
  text=text.replace('<h3>先学会出招，再去拜师</h3>','<p>二转的自动追击与<a href="#school18">亲传绝招</a>可以同时使用。只需为主动施放的绝招安排快捷键。</p><h3>先学会出招，再去拜师</h3>')
 sections[i]=(group,text)

add('1.8 · 入门',title('start18','六个新入口与按键速查')+
 """<p class="lead">在城镇可以直接点右上方的按钮。出了城，按 Esc 也能看到这六个入口。数字键用键盘上排，按住 Alt 再按数字打开菜单，直接按数字仍按原有键位出招或用物品。</p>"""+
 table('快捷键 入口 先试什么',[
 ['<kbd>Alt+1</kbd>','<a href="#forage18">掉落图鉴</a>','选中缺少的材料，对照掉落来源再出门。'],
 ['<kbd>Alt+2</kbd>','<a href="#bounty18">悬赏令</a>','在已开放的地区接令，确认要求是普通怪、精英还是首领。'],
 ['<kbd>Alt+3</kbd>','<a href="#forge18">铸魂</a>','先选部位，再选烬火、山岚或清泉。第三格会结算一炉的组合。'],
 ['<kbd>Alt+4</kbd>','<a href="#storage18">仓库</a>','把暂时用不到又舍不得拆的装备收起来。'],
 ['<kbd>Alt+5</kbd>','<a href="#scroll18">师门秘卷</a>','先预览四条二转路线，点材料就能追踪。'],
 ['<kbd>Home</kbd>','<a href="#wish18">祈签寻宝</a>','选择部位和基础词条。键盘没有 Home 时，可点城镇或 Esc 菜单的按钮。']
 ])+
 """<h3>准备开打</h3><p>按 C 去师门。按英文单引号打开<a href="#folio18">自由配招</a>，选「基础招式」或「师门绝招」。战斗中按 E 换卷。按 F 和人物交谈，打赢后按 F 看战果。战果页内按 F 或 Esc 返回现场，按回车继续。</p>"""+
 table('按键 用途',[
 ['J','普攻。按住打三连，回复内力。'],
 ['K、L、I、6、7、8、9、0','当前卷的八个位置。按住攻击招可连续施放，心法按一次生效。'],
 ['Ctrl 或 Z','按住吸魂，也可点击魂条自动吸取。网页版可用 Z 避开浏览器快捷键。'],
 ['1、2、3、4、5','依次使用金疮药、管理封印物、打开集市、灯历和竹栈道。'],
 ['Alt+6、Alt+7、Alt+8、Alt+9、Alt+0','依次打开霓裳阁、异闻簿、同舟会、星砂矿道和原声集。'],
 ['M、B、反斜杠键','依次打开舆图、行囊和百器谱。'],
 ['Esc','暂停。可调画面、导出角色存档或进入新菜单。']
 ]))
add('1.8 · 画面',title('display18','分辨率、窗口大小和全屏')+
 """<p>在标题页或游戏内按 Esc 后选择「画面设置」。渲染分辨率决定游戏画布有多少像素。窗口大小决定它在桌面占多少地方。两项分开调，改变画面大小时视野比例保持 16 ∶ 9。</p>"""+
 picture18('display','画面设置','画面设置。上半部选择渲染分辨率，下半部按运行环境显示窗口或全屏选项。')+
 table('想调整什么 做法',[
 ['画面不够流畅','先试 960 × 540，或用默认 1280 × 720。'],
 ['文字或特效边缘不够清晰','试 1600 × 900、1920 × 1080、2560 × 1440 或 3840 × 2160。分辨率越高，需要绘制的像素越多。'],
 ['独立窗口太大或太小','退出全屏，在窗口大小一栏选「适应屏幕」或指定尺寸。窗口会按桌面可用空间缩小，也可拖动边框。'],
 ['浏览器版','拖动浏览器窗口，或点「进入全屏」。指定独立窗口宽高的按钮只在 Windows 独立窗口内显示。'],
 ['回到初始状态','点「恢复默认」，回到 1280 × 720 渲染。画面设置保存在本机。']
 ]))
add('1.8 · 修习',title('scroll18','秘卷终式怎样学到第四重')+
 picture18('scroll','师门秘卷','秘卷页可比较本职业四条二转路线。点右边的材料可追踪，学会后还要在自由配招中装上。')+
 notes18('scroll'))
add('1.8 · 配招',title('folio18','把师门绝招放进三卷')+
 picture18('folio','师门配招','英文单引号打开配招页。选「师门绝招」后，可给当前卷换招。')+
 notes18('folio','绘制与数据')+
 """<p>金色冠饰表示秘卷终式。每招右下角的小菱印表示它的附加收益。查看<a href="#school18">十六条推荐连招</a>时，先确认招式都已放进同一卷。</p>""")
add('1.8 · 武学',title('school18','六十四式与十六条推荐连招')+
 notes18('school').replace('6 张残页和 2 份首领材料','6 张武诀残页和 2 枚将魂印').replace(
 '<h3>十六条推荐连招</h3>',"""<h3 id="routeTable18">十六条推荐连招</h3>
 <div class="routePick" hidden>
  <label for="route18">查看师门路线</label>
  <select id="route18"><option value="">所有职业 · 全部 64 式</option></select>
  <button type="button" id="reset18">清除筛选</button>
  <output for="route18" id="routeCount18" aria-live="polite"></output>
 </div>"""))
add('1.8 · 图谱',title('icon18','分级装备图标与穿戴外观')+
 """<p class="lead">按反斜杠键打开百器谱，选「观器」。想看同一把剑在五级和六级之间有什么变化，先点「剑」，再点第一阶的缩略图，按放大图下方的右箭头。无需先拿到这件装备。</p>"""+
 picture18('gallery','观器','观器页。左侧放大当前装备，右侧上方比较十二阶，下方查看当前一阶里的五个等级。')+
 """<h3>怎样看出外观差别</h3>
 <ol><li>上方七个按钮分别是剑、符、弓、拳套、衣袍、轻靴和玉佩。可以越过职业限制预览其他兵器。</li>
 <li>右边的十二幅缩略图每幅取本阶最高等级。选中一阶，下方会列出这一阶的五级细节。直接点底部图标可放大那一级。</li>
 <li>用左侧箭头逐级翻看，1 级和 60 级之间可以循环。切换「野外」「宝藏」「铁铺」可在相同等级比较三种来源，样品分别为灵品、绝品和玄品。</li>
 <li>这里的操作只影响预览。想看身上那件的实际词条和强化等级，按 B 进行囊。</li></ol>
 <h3>七类装备横向对照</h3>"""+
 picture18('icon','分级装备图标','装备图标对照。查看图标后，可按反斜杠键打开百器谱，核对装备等级、品质与来源。')+
 notes18('icon')+
 """<h3>四类兵器各看哪里</h3>
 <p>剑的变化集中在刃长和护手，符看纸形与叠法，弓看弓臂和箭簇，拳套看掌甲、护指与挂饰。对比同一阶内的五级时，这些细节最容易认。</p>"""+
 table('兵器 从低阶到高阶可留意的造型',[
  [parts[1],parts[2]] for line in read('weapon18.md').splitlines() if line.startswith('| '+chr(96))
  for parts in [[s.strip() for s in line.strip('|').split('|')]]
 ])+
 """<p>品质还会影响宝石与闪光，来源会影响金属镶边、绶带和配件。任务珍品的兵器另有金饰、羽翼、叠符或宝石，可去「任务珍品」栏查看。</p>"""+
 """<h3>衣袍和饰物</h3>"""+md(read('raiment18.md').split(chr(96)+'Raiment18.draw')[0].replace('| 桃木 |','| 素木 |'))+
 """<p>更详细的词条说明见<a href="#armory">百器谱</a>，强化光效见<a href="#glow">部位光效</a>。</p>""")
add('1.8 · 收集',title('forage18','查看掉落，追踪缺料')+
 picture18('forage','掉落图鉴','按 Alt+1 打开掉落图鉴。修习秘卷和铸魂前，先在这里查缺料的来源。')+
 notes18('forage'))
add('1.8 · 追猎',title('bounty18','十二地的七十二张悬赏令')+
 picture18('bounty','悬赏令','按 Alt+2 接令。十二地各六张，先看目标、地点与报酬。')+
 notes18('bounty'))
add('1.8 · 装备',title('forge18','铸魂的六阶与两炉')+
 picture18('forge','铸魂','铸魂页。先看部位，再比较选定那一格的加成。前三格与后三格分别结算。')+
 notes18('forge'))
add('1.8 · 保管',title('storage18','把珍藏的装备放进仓库')+
 picture18('storage','仓库','按 Alt+4 打开仓库，在城镇或暂停菜单也可进入。')+
 notes18('storage','存档与验证'))
add('1.8 · 寻宝',title('wish18','按 Home 祈签寻宝')+
 picture18('wish','祈签寻宝','按 Home 或点「祈签寻宝」。左边按角色等级预览装备，右边看愿力、下一签品质和签匣。')+
 """<p class="lead">第一次按 Home 打开签筒，选定部位就会开始积攒愿力。想要提高暴击的兵器，先点兵器，再点暴击。下一签应验前随时可以改主意。</p>
 <p>四个部位为兵器、衣袍、轻靴和玉佩。基础词条可选攻击、气血、防御或暴击，额外词条随机。更改目标会保留已有愿力，签匣中已应验的签也不会改变。点「暂停积攒」后，重新选一个部位即可继续。</p>"""+
 table('目标 小妖 精英 首领 夜战首领', [['每只提供愿力','1','5','15','24']])+
 """<p>每满 60 点应验一签，多余愿力接着累计。普通掉落照常结算，召唤物不算。第一、第二签是玄品，每第三签是绝品。成品等级取决于让愿力满格的最后一只妖怪，所以接近满格时可以先暂停积攒，换到想要的等级再继续。</p>
 <h3>签匣满了怎么办</h3><p>最多存 12 签。签匣满后不会再积攒愿力，按 Home 点「领取最早一签」。装备领取时自动锁定。若行囊已满，签会留下，先把一件装备存入<a href="#storage18">仓库</a>。普通材料的获取路线另见<a href="#forage18">掉落图鉴</a>。</p>
 <h3>回访后的夜巡</h3><p>完成当地拾遗委托，再回镇探望旧物。按 Y 进入该地的夜巡挑战，留意起点右边的药包。走近可领两瓶金疮药。每地四种挑战各有一次，共四份回礼。</p>
 <h3>祈签的由来</h3><p><a href="https://forum.gamer.com.tw/G2.php?bsn=9753&amp;sn=250">巴哈姆特早期《搞鬼 Online》占卜攻略</a>的检索摘录记载，玩家在城内选牌，有些卡片可在一段时间内提高特定物品的掉落率。原帖本次未直接打开。《桃灯夜行》让玩家指定寻宝目标，用退妖进度换来一份额外装备。普通掉落概率不受影响，愿力和签匣规则由本作另行设计。</p>""")
add('1.8 · 画面',title('crest18','辨认流派特效与掉落')+
 picture18('crest','流派招式特效','师门绝招与光效对照。不同动作采用不同取景，不能按图片比例测量射程。')+
 notes18('crest','接入').replace('第 25、26 式','图中按内部编号排列。第 25、26 式')+
 """<p>图中十六格是各流派终式的固定取景。图案会随流派变化，真正的攻击范围仍以剑气、落雷和霜刺为准。魁牙、将魂印、武诀残页和夜明髓掉落后会沿弧线收进角色，实际库存请查<a href="#forage18">掉落图鉴</a>。</p>""")
track18=base64.b64encode((P/'chime18.wav').read_bytes()).decode('ascii')
add('1.8 · 试听',title('chime18','听师门招式、掉落与铸魂')+
 """<p>点下方播放器试听游戏合成音效。可拖动进度条，反复比较相邻两声。也可回到<a href="#resonance">冰雷和暴击对照</a>听基础招式。</p>"""+
 '<audio controls preload="metadata" aria-label="师门招式、掉落与铸魂音效" src="data:audio/wav;base64,'+track18+'"></audio>'+
 notes18('chime'))
sections[1:]=sections[first18:]+sections[1:first18]
