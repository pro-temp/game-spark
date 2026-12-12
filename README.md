# Game Spark

**[进入游戏大厅](https://pro-temp.github.io/game-spark/)**　·　[尸潮突围](https://pro-temp.github.io/game-spark/dead-rush/)　·　[喵堡齐射](https://pro-temp.github.io/game-spark/sky-salvo/)

点上方链接或下图即可在线玩，支持键鼠和触屏。无需登录，进度保存在当前浏览器。两人一起玩《喵堡齐射》时，打开海图选择「双人对决」，共用一台设备轮流操作。

[![Game Spark 游戏大厅，点击选择《尸潮突围》或《喵堡齐射》](docs/game-spark.jpg)](https://pro-temp.github.io/game-spark/)

想离线玩，点下表中的「离线单文件」，在 GitHub 文件页选择下载原始文件，再用浏览器打开。网页版和离线版的存档各自独立。

| 游戏 | 离线版 | 玩法和构建 |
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
- `check` 检查游戏大厅、仓库导航、宣传片工程入口和选定游戏。省略目录名时检查所有识别到的游戏。检查包括本地 Markdown 链接、JavaScript 语法和入口文件。它不执行项目脚本，不改文件，不联网。检查失败会返回非零退出码。
- 静态检查无法确认页面已包含最新改动，也不会启动浏览器。改完游戏源码后执行该项目的构建并实际打开产物。已有依赖的《尸潮突围》可运行 `npm --prefix dead-rush run build`。构建完成后刷新已打开的游戏页面。

## 再加一款游戏

新建独立目录，写明游玩入口、所需环境、构建命令和验证方法，再在上表添加一行。工具会识别根目录下包含 `index.html`、`src/game.html` 或同时有 `src/` 和 `package.json` 的子目录。采用其他目录结构时，按需扩展工具的发现条件。根目录无需共用依赖或统一构建。

## 发布游戏大厅

大厅的[主页](index.html)使用相对链接。新增游戏时参考现有卡片，封面放在 `lobby/`。使用双引号的 `href` 指向游戏单文件和可选的 MP4。先在本地打开主页，检查每款游戏、视频播放和手机布局。

发布使用 `gh-pages` 分支的根目录，由 GitHub Pages 托管。更新游戏时先重新构建对应的离线入口并运行 `node tools/games.mjs check`。提交并推送到 `main` 后执行以下命令。

```powershell
node tools/pages.mjs
node tools/pages.mjs --publish
```

第一条列出本地最新提交的发布文件。第二条确认当前提交与 `origin/main` 一致，推送大厅、游戏和预览视频到 `gh-pages`，不包含未提交的改动。新建的部署可以在 [Actions](https://github.com/pro-temp/game-spark/actions) 查看。部署成功后再用无痕窗口检查公开链接。
