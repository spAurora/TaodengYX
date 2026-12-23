# 桃灯夜行 Windows 安装包

从 GitHub Release 下载 `TaodengYX-2.1.0-windows-x64.msi`，退出正在运行的游戏，双击安装。默认仅为当前用户安装在 `%LOCALAPPDATA%\Programs\TaodengYX`，桌面和开始菜单均有启动入口。开始菜单也有离线手册。

- 请在升级前按 Esc 导出一份角色 JSON。Windows 独立窗口继续使用 `%LOCALAPPDATA%\TaodengYX\Player2`。便携版与安装版的页面路径不同，若原角色没有显示，可从角色列表导入备份。
- 独立窗口依赖 Microsoft Edge WebView2 运行时。可通过 [Microsoft 官方下载页](https://developer.microsoft.com/microsoft-edge/webview2/) 获取。在浏览器中打开安装目录的「桃灯夜行.html」也可以离线游玩。浏览器与独立窗口分别保存进度。
- 通过 Windows 的「设置 → 应用 → 已安装的应用」卸载。卸载程序不会删除存档目录或导出的角色备份。此构建未做代码签名。

## 构建与离线核验

在 Windows x64 上使用 PowerShell 7。先从项目根目录完成游戏、独立窗口和手册构建，确保 `outputs` 下有 `payload.txt` 列出的十二个文件。持续集成也可以直接使用以下命令。

```powershell
& ./work/installer/build.ps1 -Version '2.1.0'
& ./work/installer/verify.ps1 -Version '2.1.0'
```

构建脚本使用 [WiX Toolset 3.14.1 的官方便携版](https://github.com/wixtoolset/wix3/releases/tag/wix3141rtm)。首次构建把压缩包缓存到临时目录，校验 SHA-256 后在独立临时目录解压运行。可用 `-WixZip` 指定同一份官方压缩包离线构建。无须全局安装 WiX。只对每用户安装场景不适用的 ICE91 警告作了过滤。

输出位置默认是 `outputs`，可用 `-Source` 指定输入目录，`-Destination` 指定输出目录。校验时可用 `-Package` 指定 MSI 路径并用 `-Source` 指明原文件目录。校验脚本检查 MSI 版本、升级条件、目标架构、用户范围、三条快捷方式，再用 `msiexec /a` 将管理映像提取到隔离临时目录，核对全部文件的 SHA-256。此检查不会把游戏安装到当前用户，也不实际操作桌面或卸载界面。

## 后续版本

发布标签使用 `v主版本.次版本.修订号`，传给脚本的版本号去掉前缀 `v`。WiX 构建使用固定的 UpgradeCode 和按版本号生成的 ProductCode。每次正式发布请递增版本号，保持客户端版本、安装包名称和 Git 标签一致。新版本升级安装，已安装较新版本时拒绝降级。若游戏增加文件，请同步调整 `Game.wxs` 和 `payload.txt`。
