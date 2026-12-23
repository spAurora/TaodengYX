# 桃灯夜行

一款原创的国风横版动作 RPG，支持单机角色四人联机、离线冒险和独立双人挑战。从桃花津的灯市出发，跳上城檐与山道，追查十二地的怪谈。四职业、十六条二转分支，可组合三页快捷栏，支持灵狐拾取、装备强化与异界试炼。

**[下载最新版本](https://github.com/spAurora/TaodengYX/releases/latest)** · [版本记录](CHANGELOG.md) · [安装与升级](work/installer/README.md)

## Windows 游玩

- 安装版请在 Releases 里下载名称以 `windows-x64.msi` 结尾的文件。安装在当前账户，默认提供桌面和开始菜单入口。安装包尚未签名。
- 便携版请下载 `windows-x64.zip`，完整解压后运行「桃灯夜行.exe」。需要 Microsoft Edge WebView2 运行时。也可以直接打开同目录的「桃灯夜行.html」。游戏可离线运行。
- 2.7 支持 2.0 至 2.6 存档。升级、移动文件或更换浏览器前请按 Esc 导出 JSON。角色没有自动出现时，在标题页选择「角色存档」并向空栏导入备份。1.x 存档请保留在原版。
- 在浏览器里，Ctrl + W 可能会关闭页面。推荐使用独立窗口，或用 Ctrl + ↑ 大跳、Z 吸魂。

## 2.7 万象流光

四职业共 164 招增加专属图形和粒子。按 **C** 打开武学，点「动画预览」看飞行轨迹和逐段命中。按 **Esc → 画面设置** 可分开调整自己和队友的特效，默认自己华丽、队友精简。

![四职业技能预览](work/gallery27.jpg)

[技能特效](work/luster27.md) · [剑客](work/blade27.md) · [符师](work/rune27.md) · [弓手](work/bow27.md) · [拳师](work/fist27.md) · [心法](work/aura27.md) · [命中](work/burst27.md) · [双人挑战](work/duo27.md) · [画质设置](work/effects27.md)

## 2.6 四海同行

读入自己的角色后按 **F10**。一人创建房间，将 12 位房间码私发给最多三位朋友，其他人输入房间码加入。可以各自跑图，也可以点「跟队」会合。同图共同杀怪、打首领和完成机关，装备、经验和任务按个人结算。关闭队伍面板即可正常操作。章节、秘境发现与楼层门槛仍按各自角色判断。

![四职业在桃花津会合](work/gather26.jpg)

在同一地图点队友旁的「交易」，可一换一或单向赠送。双方锁定并分别确认。掉线自动重连，座位保留 90 秒。已托管的交易需要原双方重回同一队伍核对，长期离线时无法单方面收回。队长退出即解散。请只和可信任的朋友玩，软件无法阻止对方修改本地存档。不要同时运行同一角色的多份副本。

[组队指南](work/online26.md) · [地图和机关](work/route26.md) · [击杀和掉落](work/loot26.md) · [交易规则](work/trade26.md) · [网络和重连](work/net26.md)

## F9 并肩守灯

**双人合作**　在标题页点击「双人挑战」或按 F9。房主选职业和地图，点击创建房间，把 12 位房间码私发给队友。队友选好职业并加入，点准备后由房主开战。合作副本使用独立角色，含三张地图、三位首领、四职业共 36 招。U 留下刻印供队友引爆，I 使用支援技，靠近同伴按住 F 可救援。最快用时只保存在本机。

[联机步骤与连接限制](work/coop25.md) · [副本打法](work/raid25.md) · [自建中继](work/relay25/README.md) · [第三方许可](work/peerlib25.LICENSE)

![双人合作](work/team25.jpg)

单机模式可离线游玩。创建或加入房间时才发起网络连接。房间码使用 PeerJS 公共信令、STUN 和 TURN 服务。直连可能让对方获知网络地址，请只邀请信任的好友。F9 双人挑战还可以手动交换邀请和回信，或使用自建中继。

**单机战斗**　四职业加入接触音、受击回弹与分级命中特效。关闭震屏时也会停用短暂停顿。按 B 查看分开的身上装备和随身行囊，鼠标悬停可比较同部位词条。

[新旧打击声对比](work/audio25.wav) · [命中反馈](work/strike25.md) · [行囊](work/bag25.jpg) · [键位迁移](work/keys25.md)

## 技能树

按 **C** 查看技能树，按 **单引号** 自由配招。新角色从 K、L、U 三招攻击和 I 键心法起步。沿箭头将前招练到一重，下一招的伤害或心法时长增加 8%。原有三页快捷键保持不变，可自行重置当前卷。

![符师一级配招](work/folio24.jpg)

新符师按 L 冰冻，再按 U 召出三颗自动索敌的雷珠。按 F8 进演武场可以比较单体集火和群体溅射。四职业共重做 33 招，实际命中由各招的动作决定。

[技能树](work/tree24.md) · [雷珠](work/volts24.md) · [剑客](work/blade24.md) · [符师](work/rune24.md) · [弓手](work/bow24.md) · [拳师](work/fist24.md)

![引雷铃](work/volts24.jpg)

## 常用按键

|按键|操作|
|---|---|
|A、D 或方向键|移动|
|Ctrl + W 或 Ctrl + ↑、点击右上角小地图|大跳、打开当前区域行路图|
|空格、S + 空格、Shift|跳跃、穿过踏板下落、闪身|
|J、K、L、U、I、O、7、8、9|普攻与八个可配招式|
|Ctrl 或 Z、0|吸魂、施放魂术|
|C、单引号、E|武学、自由配招、切卷|
|B、逗号、F2|行囊、灵狐拾遗、万象录|
|F5、6|被动加点、铁铺强化与补炼|
|F、F4、F6、F8|互动、灯阵连猎、异界试炼、听雨演武场|

选中武学后点「动画预览」，可提前观看未解锁的招式。按住 K 只在就绪时施放该招。例如弓手的双飞燕每次射出两箭，冷却 1.2 秒。想穿插普攻可同时按住 J。

按 F5 在第五行找到灵犀诀。按 6 选择部位和满器，查看强化前后的属性。2.0、2.1 旧档保留阶数，缺少用料记录的阶位按小灵葫计算，可以用更大的满器逐阶补炼。

在 Esc 的画面设置里可选自动平衡、原生画质、流畅优先。打开帧率显示后可看场景和界面的实际渲染宽度。自动模式只调整场景分辨率。

[性能实测与重构评估](work/architecture23.md) · [招式判定与刻痕](work/tech23.md) · [十二位首领](work/boss23.md) · [行路图](work/atlas23.md)

![行路图](work/atlas23.jpg)

![观武台](work/preview24.jpg)

## 构建与版本管理

在仓库根目录使用 Python 3.11 以上、Node.js 22 以上与 PowerShell 7。生成单文件离线游戏只需 Python 标准库。

```powershell
python -X utf8 work/build.py
python -X utf8 work/manual.py
./work/compile.ps1
python -X utf8 work/package.py
./work/installer/build.ps1 -Version 2.7.0
./work/installer/verify.ps1 -Version 2.7.0
```

Windows 版需要 x64 的 .NET Framework 编译器。安装包脚本在临时目录缓存并校验 WiX 工具。输出在 `outputs`。WebView2 SDK 的许可和声明见 [work/wv2](work/wv2)。

四人联测默认走本机消息通道。显式运行 `python -X utf8 work/qa_online26.py --cloud --interrupt` 会连接公网信令并模拟交易回执中断、重连、点灯和首领结算。

离线回归测试需要 Python Playwright 与 Edge。测试使用隔离角色，不读取玩家存档。

```powershell
node work/audit23.cjs
python -X utf8 work/qa_luster27.py
python -X utf8 work/qa_effects27.py --built
python -X utf8 work/qa_burst27.py --built
python -X utf8 work/qa_aura27.py --built
python -X utf8 work/qa_duo27.py
python -X utf8 work/qa_online26.py --interrupt
python -X utf8 work/qa_trade26.py
python -X utf8 work/qa_route26.py
python -X utf8 work/qa_swarm26.py
node work/qa_raid25.cjs
node work/relay25/test.js
python -X utf8 work/qa_coop25.py
python -X utf8 work/qa_keys25.py
python -X utf8 work/qa_strike25.py
python -X utf8 work/qa_audio25.py --bundled
python -X utf8 work/qa_bag25.py
python -X utf8 work/qa_moves24.py
python -X utf8 work/qa_tree24.py
python -X utf8 work/qa_mastery24.py
python -X utf8 work/qa_folio24.py
python -X utf8 work/qa_volts24.py --bundled
python -X utf8 work/qa_layers23.py
python -X utf8 work/qa_render23.py --frames 48
python -X utf8 work/qa_atlas23.py
python -X utf8 work/qa_jump23.py
python -X utf8 work/qa_tech23.py
python -X utf8 work/qa_sigil23.py --bundled
python -X utf8 work/qa_boss23.py
python -X utf8 work/qa_high21.py
python -X utf8 work/qa_cooldown21.py
python -X utf8 work/qa_preview21.py
python -X utf8 work/qa_motion22.py
python -X utf8 work/qa_forge22.py
python -X utf8 work/qa_cool22.py
python -X utf8 work/qa_passive22.py
python -X utf8 work/qa_ledge22.py
python -X utf8 work/qa_glow22.py --bundled
python -X utf8 work/checkdocs.py
python -X utf8 work/verify13.py
```

主分支为 `main`。发布新版本时同步更新 `VERSION`、窗口版本号、游戏标题、说明和变更记录，添加对应的 `release/vX.Y.Z.md`。推送匹配的版本标签后，GitHub Actions 会构建并验证 MSI、便携 ZIP，生成 SHA-256 清单后发布到 Releases。每次发布使用新标签，已发布版本保留在历史记录中。
