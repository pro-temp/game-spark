# Game Spark

每款游戏独立放在一个子目录里。想玩游戏，直接打开对应入口。开发时只需要目标游戏的依赖。

| 游戏 | 直接游玩 | 玩法和构建 |
| --- | --- | --- |
| 尸潮突围 · Dead Rush | [离线单文件](dead-rush/index.html) | [游戏说明](dead-rush/README.md) |
| 喵堡齐射 · Sky Salvo | [离线单文件](sky-salvo/index.html) | [游戏说明](sky-salvo/README.md) |

《尸潮突围》需要支持 WebGL 2 的浏览器。角色、波次和局域网启动方式见游戏说明。[宣传片目录](pv/README.md)保留了两套独立工程。新片《高阶觉醒》穿插三维角色动作与实机战斗，可看 [1080p 完整版](pv/Dead-Rush-Ascension.mp4) 或 [720p 分享版](pv/Dead-Rush-Ascension-720p.mp4)。

## 用 AI 开发

先看[仓库协作指引](AGENTS.md)。支持项目技能的助手可使用 [`$game-spark-iterate`](.agents/skills/game-spark-iterate/SKILL.md)。也可以直接把指引路径放进任务里。给出目标目录、想改善的体验和验收方式，能减少来回确认。

> 用 $game-spark-iterate 优化 dead-rush 的开大表现。保留走位和红色预警，比较开大前后帧时间，附竖屏截图并注明测试设备。

根目录的[检查工具](tools/games.mjs)使用 Node.js 22 自带模块，无需安装依赖。下面的命令都在仓库根目录执行。

```powershell
node tools/games.mjs list
node tools/games.mjs list --json
node tools/games.mjs check dead-rush
```

- `list` 列出游戏目录、入口、说明和可用脚本。`--json` 输出机器可读的清单。
- `check` 检查仓库导航、宣传片工程入口和选定游戏。省略目录名时检查所有识别到的游戏。检查包括本地 Markdown 链接、JavaScript 语法和入口文件。它不执行项目脚本，不改文件，不联网。检查失败会返回非零退出码。
- 静态检查无法确认页面已包含最新改动，也不会启动浏览器。改完游戏源码后执行该项目的构建并实际打开产物。已有依赖的《尸潮突围》可运行 `npm --prefix dead-rush run build`。构建完成后刷新已打开的游戏页面。

## 再加一款游戏

新建独立目录，写明游玩入口、所需环境、构建命令和验证方法，再在上表添加一行。工具会识别根目录下包含 `index.html`、`src/game.html` 或同时有 `src/` 和 `package.json` 的子目录。采用其他目录结构时，按需扩展工具的发现条件。根目录无需共用依赖或统一构建。
