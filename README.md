# Game Spark

**[进入游戏大厅](https://pro-temp.github.io/game-spark/)**　·　[尸潮突围](https://pro-temp.github.io/game-spark/dead-rush/)　·　[喵堡齐射](https://pro-temp.github.io/game-spark/sky-salvo/)　·　[锈湾防线](https://pro-temp.github.io/game-spark/rust-bay/)　·　[喵喵幸存者](https://pro-temp.github.io/game-spark/meow-survivors/)　·　[外星插班生](https://pro-temp.github.io/game-spark/recess-riot/)

在[《外星插班生》](https://pro-temp.github.io/game-spark/recess-riot/)里，用方向键走位，按 A 和 S 连击、抓摔和投掷，追着飞碟钥匙跑过十二站。也可以直接开一局[篮球乱斗](https://pro-temp.github.io/game-spark/recess-riot/#hoops)或[足球乱斗](https://pro-temp.github.io/game-spark/recess-riot/#match)。

[《喵喵幸存者》](https://pro-temp.github.io/game-spark/meow-survivors/)支持[实机演示与接管](https://pro-temp.github.io/game-spark/meow-survivors/#demo)。带着最多四只猫夜巡，找齐地图神器，守到 30 分钟迎战子夜死神。可探索 5 张常规地图、8 张奖励地图、9 张挑战地图、特殊与隐藏关，以及三条邮路的 17 章冒险。

点上方链接即可在线玩，支持键鼠和触屏。无需登录，进度保存在当前浏览器。两人一起玩《喵堡齐射》时，打开海图选择「双人对决」，共用一台设备轮流操作。

在[《锈湾防线》](rust-bay/README.md)里，率领步兵穿过蓝门，拾币架炮，迎击港口的感染者和巨人。打开[实机演示](https://pro-temp.github.io/game-spark/rust-bay/#demo)，随时可以接管小队。

[![Game Spark 游戏大厅，选择《尸潮突围》《喵堡齐射》《锈湾防线》《喵喵幸存者》或《外星插班生》](docs/game-spark.jpg)](https://pro-temp.github.io/game-spark/)

在线版按需加载图片和音频。离线游玩时，在[游戏大厅](https://pro-temp.github.io/game-spark/)点击对应卡片右下角的下载按钮，保存后双击 HTML 即可开玩。网页版和离线版的存档各自独立。

直接双击本地大厅时，部分浏览器会把下载链接当作打开游戏。此时复制游戏子目录内构建好的 `index.html`，按下表改名即可带走。

| 游戏 | 下载文件名 | 玩法和构建 |
| --- | --- | --- |
| [尸潮突围 · Dead Rush](https://pro-temp.github.io/game-spark/dead-rush/) | `Dead-Rush.html` | [游戏说明](dead-rush/README.md) |
| [喵堡齐射 · Sky Salvo](https://pro-temp.github.io/game-spark/sky-salvo/) | `Sky-Salvo.html` | [游戏说明](sky-salvo/README.md) |
| [锈湾防线 · Rust Bay](https://pro-temp.github.io/game-spark/rust-bay/) | `Rust-Bay.html` | [游戏说明](rust-bay/README.md) |
| [喵喵幸存者 · Meow Survivors](https://pro-temp.github.io/game-spark/meow-survivors/) | `Meow-Survivors.html` | [游戏说明](meow-survivors/README.md) |
| [外星插班生 · Recess Riot](https://pro-temp.github.io/game-spark/recess-riot/) | `Recess-Riot.html` | [游戏说明](recess-riot/README.md) |

《尸潮突围》和《锈湾防线》需要支持 WebGL 2 的浏览器。角色、波次和局域网启动方式见游戏说明。[宣传片目录](pv/README.md)保留了两套独立工程。新片《高阶觉醒》穿插三维角色动作与实机战斗，可看 [1080p 完整版](https://github.com/pro-temp/game-spark/releases/download/media-v1/Dead-Rush-Ascension.mp4) 或 [720p 分享版](https://github.com/pro-temp/game-spark/releases/download/media-v1/Dead-Rush-Ascension-720p.mp4)。

## 修改游戏文案

打开对应游戏的中文文案文件，搜索当前显示的文字，修改后重新构建并刷新页面。只改文字时保留左边的键、`${...}` 中的变量名以及 `{keys}`、`{count}` 等占位符。首次构建前先按[本地构建](#在本地构建)安装依赖。

| 游戏 | 中文文案 | 在仓库根目录重新构建 |
| --- | --- | --- |
| 尸潮突围 | [dead-rush/src/locales/zh-CN.js](dead-rush/src/locales/zh-CN.js) | `npm --prefix dead-rush run build` |
| 喵堡齐射 | [sky-salvo/src/locales/zh-CN.js](sky-salvo/src/locales/zh-CN.js) | `npm --prefix sky-salvo run build` |
| 锈湾防线 | [rust-bay/src/locales/zh-CN.js](rust-bay/src/locales/zh-CN.js) | `npm --prefix rust-bay run build` |
| 喵喵幸存者 | [meow-survivors/src/locales/zh-CN.js](meow-survivors/src/locales/zh-CN.js) | `npm --prefix meow-survivors run build` |
| 外星插班生 | [recess-riot/src/locales/zh-CN.js](recess-riot/src/locales/zh-CN.js) | `npm --prefix recess-riot run build` |

喵堡齐射的开发版另运行 `npm --prefix sky-salvo run build:dev`。新增语言时复制本游戏的文案文件，翻译内容并更新 `page.lang`，再将该游戏 `src/copy.js` 的导出路径指向新文件。详见[文案约定](AGENTS.md#游戏文案)。

## 用 AI 开发

先看[仓库协作指引](AGENTS.md)。支持项目技能的助手可使用 [`$game-spark-iterate`](.agents/skills/game-spark-iterate/SKILL.md)。也可以直接把指引路径放进任务里。给出目标目录、想改善的体验和验收方式，能减少来回确认。

> 用 $game-spark-iterate 优化 dead-rush 的开大表现。保留走位和红色预警，比较开大前后帧时间，附竖屏截图并注明测试设备。

源码分工、资源分包、接入新扩展包和存档兼容见[游戏源码与交付](docs/game-architecture.md)。

根目录的[检查工具](tools/games.mjs)使用 Node.js 22 自带模块，无需安装 npm 依赖。在 Git 仓库内还会用本机 Git 检查已跟踪和暂存的文件。下面的命令都在仓库根目录执行。

```powershell
node tools/games.mjs list
node tools/games.mjs list --json
node tools/games.mjs check dead-rush
```

- `list` 列出游戏目录、入口、说明和可用脚本。`--json` 输出机器可读的清单。
- `check` 检查游戏大厅、仓库导航、宣传片工程入口和选定游戏。省略目录名时检查所有识别到的游戏。检查包括本地 Markdown 链接、JavaScript 语法和入口文件。它不执行项目脚本，不改文件，不联网。检查失败会返回非零退出码。
- 暂存后运行 `check` 可发现误入 Git 索引的 MP4、WebM、游戏构建产物以及失效的本地链接。静态检查不会访问外部网址，也无法确认页面已包含最新改动。改完游戏源码后执行该项目的构建并实际打开产物。已有依赖的《尸潮突围》可运行 `npm --prefix dead-rush run build`。

## 在本地构建

根目录的 [index.html](index.html) 是大厅源码。游戏子目录里的单文件由构建脚本写出，克隆仓库后需要先构建。使用 Node.js 22，在仓库根目录执行以下命令。只开发一款游戏时可跳过其他游戏的命令。每次正式构建会同时生成游戏目录里的离线单文件 `index.html`、在线版 `.web/` 和体积清单 `.web/build.json`，它们都由 Git 忽略。

```powershell
npm --prefix dead-rush ci
npm --prefix dead-rush run build
npm --prefix sky-salvo ci
npm --prefix sky-salvo run build
npm --prefix rust-bay ci
npm --prefix rust-bay run build
npm --prefix meow-survivors ci
npm --prefix meow-survivors run build
npm --prefix recess-riot ci
npm --prefix recess-riot run build
node tools/games.mjs check
node tools/pages.mjs
```

最后一条校验发布清单并列出各入口和离线文件的 SHA-256。所有卡片引用的游戏都要构建好才能通过。使用 `node tools/pages.mjs --serve` 在 [127.0.0.1:8786](http://127.0.0.1:8786/) 预览分包版。直接双击本地大厅时，开始按钮使用离线单文件。

需要导出站点时运行 `node tools/pages.mjs --out .site`，输出目录须尚未存在。在线版保留各游戏原来的 `index.html` 地址。大厅下载链接指向同一目录下的 `offline.html`。离线游玩请用下载按钮，直接保存在线页面会缺少脚本与素材。

共享资源、构建清单和喵喵扩展包已接入渐进式类型检查。运行以下两条命令即可检查，单款游戏的构建仍只依赖自己的锁文件。

```powershell
npm --prefix ./tools ci
npm --prefix ./tools run typecheck
```

原画和音频母带分别采用无损 WebP 和 FLAC。图像要保留透明像素的颜色，配乐导出会核对解码后的采样。游戏单文件、录像和临时渲染文件保留在本地。成片存放于 [GitHub Releases](https://github.com/pro-temp/game-spark/releases)，详见[视频目录](pv/README.md)。

## 素材检查

首次克隆后按[素材入库说明](docs/assets.md)开启本地提交钩子。原画上限 3 MiB，大厅展示图 384 KiB，其他图片 1 MiB，单个文件总上限 5 MiB。原画导入后一起暂存图片和校验表，运行 `node tools/assets.mjs check` 验证无损编码、像素一致性和重复素材。

分支推送和 PR 都会运行[素材检查](https://github.com/pro-temp/game-spark/actions/workflows/assets.yml)。`main` 保持可直接推送，手动发布时会再次检查完整历史和素材。失败会阻止构建与部署，已上线版本不受影响。

## 再加一款游戏

新建独立子目录，写明游玩入口、构建步骤和验证方法。工具会识别包含 `index.html`、`src/game.html` 或同时有 `src/` 和 `package.json` 的游戏目录。将生成的 `/index.html` 写入游戏目录内的 `.gitignore`。

参考[最小构建脚本](recess-riot/build.mjs)接入[公共构建工具](tools/build-game.mjs)。在[大厅源码](index.html)添加卡片，开始和下载按钮的 `href` 使用相同的相对路径，下载按钮还要指定 `download` 文件名。打包大厅时会自动分开两个地址。封面放在 `lobby/`。视频预览链接使用版本化的 Release 附件地址，`data-local` 可提供直接打开 HTML 时优先尝试的本机原片。《锈湾防线》和《喵喵幸存者》用同一入口的 `#demo` 启动可接管的演示。同步更新下方工作流的安装和构建命令。

## 发布游戏大厅

地址为 [pro-temp.github.io/game-spark](https://pro-temp.github.io/game-spark/)。GitHub Pages 的发布来源是 GitHub Actions。每次上线都手动发起，推送源码不会改变当前网站。

1. 完成本地检查和试玩，将源码推送到 `main`。
2. 打开 [Actions → 发布游戏大厅](https://github.com/pro-temp/game-spark/actions/workflows/pages.yml)，点 **Run workflow**，选择 `main` 并运行。
3. [工作流](.github/workflows/pages.yml)先运行[素材检查](.github/workflows/assets.yml)。通过后安装锁定的依赖、构建各款游戏，按[大厅引用](tools/lobby.mjs)和构建清单收集在线资源与离线下载，再部署到 Pages。无需维护 `gh-pages` 分支。
4. 部署成功后，用未登录的浏览器验证游戏、预览和下载。对照构建日志中对应的 `offline.html` 校验值，断网后打开下载的文件确认可以游玩。

```powershell
Get-FileHash -Algorithm SHA256 -LiteralPath .\Dead-Rush.html
Get-FileHash -Algorithm SHA256 -LiteralPath .\Sky-Salvo.html
Get-FileHash -Algorithm SHA256 -LiteralPath .\Rust-Bay.html
Get-FileHash -Algorithm SHA256 -LiteralPath .\Meow-Survivors.html
Get-FileHash -Algorithm SHA256 -LiteralPath .\Recess-Riot.html
```
