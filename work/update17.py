# Imported by manual.py after earlier chapters, before generating navigation.
first17=len(sections)
def replace17(text,pairs):
 for old,new in pairs:text=text.replace(old,new)
 return text

# Earlier illustrated chapters retain their original artwork and test versions.
fix17=[
 ('按数字键 <strong>6</strong>','按 <strong>Alt+6</strong>'),('剑客原地按 K','剑客原地用「逐风破」（默认第一页 K）'),
 ('弓手则先把敌人引到同一高度再按 K','弓手则先把敌人引到同一高度再放「双飞燕」'),
 ('击败首领后可以去下一村','击败首领后按 F 看战果，再按回车去下一村'),
 ('委托、试炼等直接发放的装备沿用行囊满包规则。','任务珍品在行囊满时保留在百器谱中，腾出空格即可领取。'),
 ('来自 <strong>9</strong> 键矿道','来自 <strong>Alt+9</strong> 键矿道'),
 ('来自 9 键矿道','来自 Alt+9 键矿道'),
 *[('按 <strong>'+d+'</strong>','按 <strong>Alt+'+d+'</strong>') for d in '67890'],
 *[('按 '+d,'按 Alt+'+d) for d in '67890']
]
for i,(group,text) in enumerate(sections):
 if any('id="'+k+'"' in text for k in ['wardrobe','climb','craft','guild','mine','traces','score','skyline','listen','systemstudy','haul']):
  sections[i]=(group,replace17(text,fix17))

def photo17(name,label,caption):
 source=P/(name+'17.jpg')
 shutil.copyfile(source,O/(label+'.jpg'))
 return shot(name+'17',caption)

add('1.7 · 出招',title('folio','按单引号配招，按 E 换卷')+
 part('folio17','## 接口')+
 photo17('folio','自由配招','48 级剑客选中「雪映寒汀」。先点一招，再点下方要替换的格子。三卷可各存八招。')+
 """<h3>1.7 按键表</h3><p>数字键使用键盘上排。按住攻击键可以接续出招，心法点按一次就能维持一段时间。普通绝招之间无需等待旧版的独立冷却，仍要等上一招收势。早期章节中的图片保留原版布局。</p>"""+
 table('操作 按键或入口',[
 ['移动与跳跃','A、D 或方向键。空格或 W 跳跃，空中再跳一次。S 加空格下穿平台，Shift 闪身。'],
 ['互动','F 或回车交谈、开箱和过门。通关后先按 F 看战果。战果页内按 F 是留场，回车才继续。'],
 ['招式与心法','J 固定普攻。当前卷的八格为 K、L、I、6、7、8、9、0。英文单引号打开配招，E 轮换三卷。'],
 ['吸魂与用药','按住 Ctrl 或 Z 吸魂，点左上角魂条可自动吸魂。O 放魂术。H 或 1 用药。'],
 ['人物和武器','C 武学与二转，Tab 经脉，B 行囊，反斜杠键打开百器谱。U 铁铺，2 管理封印物。'],
 ['原数字键菜单','Alt+6 霓裳阁，Alt+7 异闻簿，Alt+8 同舟会，Alt+9 星砂矿道，Alt+0 原声集。'],
 ['原有数字键','3 集市，4 灯历，5 竹栈道。'],
 ['选一处开打','M 舆图，Y 夜巡，分号看三峰猎场，句号看登高路线，斜杠看十二折副本。']
 ]))
add('1.7 · 通关',title('victory','打赢先吸魂，按 F 查看战果')+
 """<p class="lead">守灯人倒下后，先留意画面上方的「留场拾取中」。角色可以继续走动。脚边还有紫魂时，先按住 Z 或 Ctrl，等它们飞进封印物，再看战果。</p>"""+
 photo17('looting','留场拾取','胜利后仍可留场拾取。这里关闭了灵狐自动拾取，可以看见留在地上的掉落。')+
 """<h3>先收战利品，再决定去哪儿</h3><ol>
 <li>主线灯台、百鬼楼、十二折戏阵、夜巡的双影会武，都在打赢时结算并保存。游戏不会立刻弹出战果挡住地面。</li>
 <li>按 F 或点击上方「留场拾取中」查看战果。站在灯台出口附近也能直接查看。要从光门步行出去，站到门正中按 ↑。</li>
 <li>点「留在原地」、按 Esc 或再按一次 F，均可收起战果。留场时按 F 能再次打开。重复翻看不会重复发奖。</li>
 <li>准备出发时在战果页按回车，或点击继续按钮。下一步取决于本场挑战，例如前往下一站、继续登楼或翻看家书。</li></ol>
 <p>离场时地上的战利品会自动收取。未吸取的游魂仍会消散，留场时也要尽快收集。任务珍品若因行囊满而暂存，可以稍后去<a href="#armory">百器谱</a>领取。</p>"""+
 photo17('victory','胜利与战果','战果页的「留在原地」会回到刚才的位置。看完还可继续拾取，准备好再出发。'))

move17=read('moves17.md')
pre17,refs17=move17.split('## 两地公开资料与本作取舍')
refs17,charts17=refs17.split('## 四门招式表')
charts17=re.sub(r'((?:回澜诀|霜翎破)[^\n]+)减速 2 秒',r'\1冰冻 2 秒',charts17)
add('1.7 · 四职业',title('moves','四门百式与冰雷连招')+md(pre17)+
 """<h3>冰冻、缚足与破甲</h3>
 <p>冰冻持续 2 秒，精英也能冻住。首领只减速，仍可触发碎冰。缚足会减速 2 秒，非首领还会停住 1.25 秒。破甲后 4 秒内，后续伤害提高 18%。汲血招按当次伤害的 12% 回复气血。</p>
 <p>上述数值和双重暴击公式均为《桃灯夜行》设计。资料依据和版本界限见<a href="#sources17">台韩技能资料</a>。</p>"""+
 photo17('ice','符师冰雷连招','符师先放冰脊，再以电弧打碎冰层。为展示范围，测试时将五只精英安排在身侧。')+
 photo17('ink','煞与杀','金色的「煞」与朱红的「杀」。本图固定判定值，便于比较两种浮字。快速连中的普通伤害会合并显示。')+
 md('## 四门招式表'+charts17))
add('1.7 · 拜师',title('lineage','一转、二转与九格专精')+
 md(replace17(read('lineage17.md'),[('减速寒潮','冰冻寒潮'),('减速霜箭','冰冻霜箭'),('震地减速','震地冰冻')])))
add('1.7 · 装备',title('armory','百器谱、词条比较与任务珍品')+part('armory17'))
add('1.7 · 跑图',title('footholds','鹿鸣台的远景和山脚的新踏板')+
 md(read('footholds17.md').split('源码检查可运行')[0]))
add('1.7 · 施法',title('flourish','冰脊、连雷和四门招式')+
 photo17('sorcery','冰脊与连雷','左列冰脊，右列连雷。由上到下为起势、扩展和后段。采用固定站位与时刻，截取游戏画面的局部拼图。')+
 md(read('sorcery17.md').split('## 画面和时序')[1].split('## 验证')[0])+
 """<h3>看清武器和心法</h3>"""+part('flourish17','## 接入')+
 photo17('flourish','四门招式特效','四门武学对照。末行是常驻心法光环和出招动作。各格单独取景，射程请按实战判断。')+
 """<details><summary>展开图形检查记录</summary>"""+
 md(read('sorcery17.md').split('## 验证')[1].split('![')[0])+md(read('flourish17.md').split('## 检查')[1].split('<code>')[0])+
 """<p>上述测试检查绘制过程，不代表实战帧率或伤害。</p></details>""")
tone17=read('resonance17.md')
audio17=P/'resonance17.wav'
demo17='<audio controls preload="metadata" aria-label="碎汀冰脊、檐铃引电、煞和杀的音效对照" src="data:audio/wav;base64,'+base64.b64encode(audio17.read_bytes()).decode()+'"></audio>'
add('1.7 · 辨声',title('resonance','听冰裂、电弧和两种暴击落点')+
 md(tone17.split('## 试听')[0])+demo17+
 md(tone17.split('## 试听')[1].split('## 接入方式')[0])+
 """<h3>同时命中多个目标</h3><p>多个目标同一刻受击时只触发一次命中音，首领预警时会压低声音。打开 Esc 菜单可以控制音效。以上时间是固定测试片段的播放位置，实战间隔跟随施法节奏。</p>"""+
 """<details><summary>展开音效检查记录</summary>"""+md(tone17.split('两种浏览器均已通过源码测试')[-1].lstrip('。'))+'</details>')
add('1.7 · 史料',title('sources17','台韩技能资料与本作的取舍')+md(refs17)+
 """<p>后面的<a href="#systemstudy">职业与养成研究</a>继续比较大陆早期版与台港澳服的转职、灵物和门派规则。手册可以离线看，打开原文链接需要联网。</p>""")
sections[1:]=sections[first17:]+sections[1:first17]
