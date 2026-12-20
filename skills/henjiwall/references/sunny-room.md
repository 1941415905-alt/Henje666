# 晴窗小屋接续与设计依据

1. 从当前 Git 工作目录读取 `AGENTS.md`，再读根目录或 `outputs` 下的交接文档。可以运行 [查找脚本](../scripts/find-handoff.ps1)，用 `-ProjectRoot` 指定项目。发现多个版本时，结合当前分支、提交及用户指定的运行入口确认。
2. 5.0 发布入口见 [GitHub Releases](https://github.com/1941415905-alt/Henje666/releases)。下载 Windows ZIP 并解压，保持程序与依赖在同一目录。默认打开独立窗口，可在设置启用主屏壁纸。
3. 正式源码在 `work/four`。改动前查看当前分支和未提交修改。Windows 构建依次运行 `build-page.ps1`、`compile.ps1`、`node verify-build.cjs`。加 `-DebugRoom` 生成页面测试所需的调试入口，发布前重新生成正式页面。旧版导出脚本的版本和文件清单需要单独核对。

| 任务 | 入口 |
|---|---|
| 桌面挂载、同步、托盘和登录启动 | Desktop.cs、Room.cs |
| 照明、合成音和帧率设置 | preferences.js、settings.js、interaction.js |
| 衣柜、方块和绑定 | panel.js、world.js、bindings.cs |
| 猫咪动作、目标选取和场景 | pet.js、interaction.js、room.js |
| 隔离验收 | Test.cs、test.cjs、stack.cjs、live.cjs |

5.0 同步个人和公共桌面的可见文件和文件夹，覆盖主屏桌面。回收站等虚拟入口未接入。验收时分别记录原生窗口挂载、可见桌面的真实点击、实际登录启动、全屏暂停及听感。发布记录中只有隔离窗口的挂载和恢复已有实测记录。
