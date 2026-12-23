"""Build playable 2.0 instructions first. Keep the old anchors for reference links."""
def picture20(stem,label,caption):
 shutil.copyfile(P/(stem+'.jpg'),O/('2.0 '+label+'.jpg'))
 return shot(stem,caption)

def notes20(stem):
 text=re.split(r'^## (?:离线验证|测试方法|回归测试|回归检查|开发验证|验证|复测)\s*$',read(stem+'.md'),flags=re.M)[0]
 if stem.endswith(('26','27')):text=re.sub(r'^# ', '## ', text)
 if stem.endswith('25'):
  text=re.sub(r'^# (?:桃灯夜行 2.5 · |2.5 · )?', '## ', text)
  text=text.split('## 开发验证')[0]
 if stem.endswith('24'):
  text=text.replace('，详见[引雷铃](volts24.md)','')
  text=re.sub(r'^# (?:桃灯夜行 2.4 · )?', '## ', text)
 if stem.endswith('23'):
  text=re.sub(r'^# (?:桃灯夜行 2.3 · |2.3 · )?', '## ', text)
  text=re.sub(r'^剑拳流派另见.*$', '下文按职业列出起手招与全流派配招建议。',text,flags=re.M)
  text=text.split('### 测试')[0].split('相关配置在 martial23')[0].split('- 在源码目录执行')[0]
 if stem.endswith('22'):text=re.sub(r'^# (?:桃灯夜行 2.2 · )?', '## ', text)
 text=re.sub(r'^\x60{3}[^\n]*\n.*?^\x60{3}\s*$', '',text,flags=re.M|re.S)
 text=re.sub(r'^\s*!\[.*?\]\([^\n]+?\)\s*$', '',text,flags=re.M)
 return md(text)

legacy20=sections[1:]
sections[:]=[]
add('2.7 · 万象流光',title('start','从桃花津重新出发')+"""
<p class="lead"><strong>2.7 可沿用 2.0 至 2.6 角色，不读取或导入 1.x 角色。</strong>从旧版迁移前请按 Esc 导出备份。换安装位置后角色栏若为空，请在标题页选空栏导入 JSON。</p>
<p>按 <kbd>C</kbd> 或单引号进入选招页，点「动画预览」。需要比较实际输出时可进入 <kbd>F8</kbd> 听雨演武场。主动招式各自计时，两次起手至少间隔 0.5 秒，切卷不能跳过冷却。</p>
<p>按 <kbd>F5</kbd> 可直接给灵犀诀加点。按 <kbd>6</kbd> 可以预览不同满器的强化收益。先到石拱桥入口试试跳上桃树枝，能站的横面两端有金色菱形。</p>
<p>在 Esc 的画面设置中可打开帧率显示。自动平衡会在持续掉帧后调整场景分辨率，界面保持所选分辨率。原生画质保留完整分辨率和逐帧动作。流畅优先将场景上限设为 1280 × 720。稳帧模式默认开启，遇到绘制中断时保留上一帧。</p>
<p>想试新招，可以新建符师。按 <kbd>I</kbd> 开心法，<kbd>L</kbd> 冰封怪群，再按 <kbd>U</kbd> 放三颗雷珠。按 <kbd>C</kbd> 打开<a href="#mastery20">本门技能树</a>。旧存档保留自定义配键，在自由配招第一页点「重置本卷」即可换成新的默认顺序。</p>
<p>按住 Ctrl 加 W 或 ↑ 大跳，点右上角小地图展开<a href="#farm20">行路图</a>，寻找路灯和宝箱。施放技能前可在<a href="#mastery20">武学连招</a>查刻痕、时机与流派。<a href="#realm20">十二守灯人</a>列出首领绝技的躲法。</p>
"""+notes20('luster27')+shot('gallery27','观武台实机截取的四职业招式。')+shot('settings27','画面设置　·　可以独立选择本人与队友的特效档位。')+"""
<p>背包开局是空的。按 <kbd>B</kbd>，左边四件已经穿在身上。先看它们的词条，再出东门到石拱桥。按住 J 出招，按住 Ctrl 或 Z 吸魂。拿到第一件装备就打开行囊，把鼠标移过去，看右边换上以后的变化。想留给其他配装用，先上锁。</p>
<p>按 <kbd>F2</kbd> 找到下一件想做的事。新角色可以去<a href="#start20">演武场</a>试一套招式。老玩家可以直奔<a href="#sigil20">器魂印</a>、<a href="#farm20">灯阵连猎</a>和<a href="#realm20">异界试炼</a>。</p>
<div class="numbers"><span><b>164</b>四职业招式总数</span><span><b>16</b>二转分支</span><span><b>3</b>配装方案</span><span><b>12</b>异界主题</span></div>
<p>单个角色沿一条路线最多掌握 30 招，含普攻。本门 25 招、一转 2 式、二转 3 式。武学修习改变这些招式的表现，单独计入修习进度。</p>
"""+picture20('hub20','万象导航','万象录　·　截图中的角色等级、物品和解锁状态以示例角色为准。')+"""
<h3>怎么查手册</h3>
<p>前九章是 2.7 实用指南。接下来三章按<a href="#studyGear20">装备与暴击试算</a>、<a href="#studyDrop20">灵物和掉落</a>、<a href="#studyPath20">转职与副本</a>整理台韩端游资料。后面的 1.x 历史参考保留旧地图攻略、招式表、音频和当年的测试范围。遇到界面、按键和规则差异，以 2.x 章节和游戏内说明为准。</p>
<p>单机冒险无需联网。用原角色按 F10 可进入<a href="#start20">主线组队</a>。按 F9 可进入<a href="#start20">双人合作</a>。本作的人物、故事、战斗、美术和配乐均独立制作。外部资料用于机制研究。地图有共用远景的区域，截图中的物品、材料与效果会随角色进度而变化。</p>
""")
add('2.7 · 操作',title('start20','四人主线组队、交易、双人挑战与演武场')+
 table('目标 入口 在哪里看结果',[
 ['用现有角色组队','F10　主线组队','创建或加入房间。点「跟队」会合，同图可以交换装备。'],
 ['邀请好友一起打首领','F9　双人挑战','私发房间码，队友加入并准备后，房主开战。'],
 ['给灵犀诀加点','<a href="#mastery20">F5　被动加点</a>','悬停查看下一重的面板变化。'],
 ['选择满器或补炼','<a href="#satchel20">6　铁铺</a>','选择部位后点已强化的阶位补炼。'],
 ['直接比较词条','<a href="#satchel20">B　行囊</a>','左侧已穿戴，中间看掉落，右侧预览替换。'],
 ['给武器配一枚能触发的印','<a href="#sigil20">F3　器魂印</a>','先看触发条件，再看印记来源和养成花费。'],
 ['规划本门、一转及二转招式','<a href="#mastery20">C　武学</a>','查修习进度，到演武场验证。'],
 ['在野外连续刷怪','<a href="#farm20">F4　灯阵连猎</a>','看所在地区、难度和保底进度。'],
 ['控制自动分解或找回','<a href="#looter20">逗号　灵狐拾遗</a>','先看规则和狐囊，再查最近的自动分解。'],
 ['换地方挑战','<a href="#realm20">F6　异界试炼</a>','先读开放条件和场内目标。'],
 ['查看穿戴效果','<a href="#costume20">F7　试衣镜</a>','检查武器、衣袍、轻靴和玉佩的变化。'],
 ['测试技能与装备','F8　演武场','用同一套招式比较换装前后。'],
 ['调整画面','Esc　画面设置','调整渲染分辨率。网页版的窗口大小由浏览器控制。']
 ])+notes20('online26')+shot('crewroom26','四人组队示例。房间码为演示数据。')+shot('gather26','四个职业使用各自的角色在桃花津集合。')+shot('party26','房主留在城里，其他队员在石拱桥刷怪。')+shot('exchange26','两名队员交换装备，双方核对锁定后再确认。')+notes20('keys25')+shot('keys25','新版战斗栏与快捷键。')+notes20('coop25')+shot('lobby25','两位玩家选择职业，房主决定地图。')+notes20('raid25')+shot('team25','碧潮龙宫的双人首领战。')+notes20('jump23')+shot('jump23','按 Ctrl 加 ↑ 跳上石拱桥入口的树枝。')+notes20('preview23')+shot('preview24','观武台可定格下一次命中，或从底部切换招式。')+notes20('cool22')+shot('cool22','战斗栏单独显示每一招的剩余冷却。')+notes20('guide20')+picture20('dojo20','演武场','演武场　·　先固定目标和招式，再比较两套穿戴。'))
extra22={
 'satchel20':notes20('bag25')+notes20('forge22')+shot('forge22','点蓝色或绿色阶位，用更好的满器补炼。'),
 'farm20':notes20('atlas23')+shot('atlas23','点右侧索引定位未点亮的路灯。')+shot('bridge21','石拱桥高处的镜井下街入口，脚下的踏板在小地图显示为金线。')+notes20('ledge22')+shot('ledge22','石拱桥光门旁的桃树枝。')+shot('eaves22','桃花津的春风茶楼可以上檐。'),
 'realm20':notes20('boss23')+shot('boss23','终章守灯人　·　红月赴宴第一段。'),
 'mastery20':notes20('strike25')+shot('strike25','剑、拳、箭、符的命中表现。')+notes20('audio25')+'<audio controls preload="none" src="data:audio/wav;base64,'+base64.b64encode((P/'audio25.wav').read_bytes()).decode()+'"></audio>'+notes20('mastery24')+shot('school24','师门传承　·　一转、二转与秘卷终式。')+
 notes20('folio24')+shot('folio24','符师一级默认键位　·　K、L、U 三招攻击，I 键心法。')+
 notes20('volts24')+shot('volts24','听雨演武场　·　引雷铃在身前凝成三珠。')+
 ''.join(notes20(n)+shot(n,cap) for n,cap in [('rune24','符师　·　火狐、冰脊与折纸。'),('blade24','剑客　·　万川入鞘。'),('bow24','弓手　·　藤索、雁阵与枫钉。'),('fist24','拳师　·　拳风、石杵与金锤。')])+
 notes20('tree24')+notes20('tech23')+notes20('martial23')+notes20('mystic23')+notes20('passive22')+shot('passive22','灵犀诀的下一重面板预览。'),
 'costume20':notes20('glow22')+shot('glow22','不同强化等级的出招光效。')
}
for stem,label,heading,caption in [
 ('satchel20','行囊','满器强化、行囊词条与配装','行囊　·　比较身上装备和候选物品。'),
 ('sigil20','器魂印','器魂印的来源、条件与搭配','器魂印　·　查看所选物品的来历与触发效果。'),
 ('mastery20','武学','技能树、四职业新招与被动加点','武学　·　查看招式修习和分支。'),
 ('farm20','灯阵连猎','行路图、树梢和野外连猎','灯阵连猎　·　按地区追踪连猎进度。'),
 ('looter20','灵狐拾遗','自动拾取、分解保护与找回','灵狐拾遗　·　先设保护条件，再开始长时间刷怪。'),
 ('realm20','异界试炼','十二守灯人和异界试炼','异界试炼　·　挑战独立于日常野外连猎。'),
 ('costume20','人物外观','装备换装与人物外观','试衣镜　·　四职业各阶穿戴和兵器图标对照。')]:
 add('2.x · '+label,title(stem,heading)+picture20({'mastery20':'mastery24','satchel20':'bag25'}.get(stem,stem),label,caption)+extra22.get(stem,'')+notes20(stem)+(picture20('passives20','修行根基','修行根基　·　六十级测试角色，六项根基均加满。重修只退还悟性。') if stem=='mastery20' else ''))

compare20="""<div class="compare20" id="compare20">
<h4>换装试算　·　只在本页计算，不读取存档</h4>
<label>甲　攻击 <input type="number" required min="1" step="any" value="125" id="attackA"></label>
<label>甲　暴击 % <input type="number" required min="0" max="96" step="any" value="12" id="critA"></label>
<label>乙　攻击 <input type="number" required min="1" step="any" value="116" id="attackB"></label>
<label>乙　暴击 % <input type="number" required min="0" max="96" step="any" value="22" id="critB"></label>
<label class="wide"><input type="checkbox" id="edge20"> 白虹照胆或贯日满弓生效</label>
<output class="wide" id="result20" aria-live="polite"></output></div>"""
studies20=read('study20.md').strip().split('\n---\n')
assert len(studies20)==3
for stem,text20 in zip(['studyGear20','studyDrop20','studyPath20'],studies20):
 heading=text20.strip().splitlines()[0].removeprefix('# ')
 add('2.0 · 台韩端游考察',title(stem,heading)+md(text20)+(compare20 if stem=='studyGear20' else ''))

for g,old20 in legacy20:
 old20=re.sub(r'<p>[^<]*(?:旧版 Esc 页导出|旧存档会按|旧版可导入|新版可导入旧档)[^<]*</p>','',old20)
 old20=old20.replace('旧版页面写入的测试角色能在新版原路径读取。','')
 old20=old20.replace('</h2>','</h2><p class="archive20">1.x 历史参考　·　下文记录旧版。2.x 无法导入 1.x 角色。<a href="#start20">查看新版操作和机制</a></p>',1)
 add('1.x 历史参考 · '+g,old20)


