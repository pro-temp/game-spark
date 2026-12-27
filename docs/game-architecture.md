# 游戏源码与交付

五款游戏各自拥有玩法、文案、存档和依赖。修改一款游戏时只需安装它的依赖。公共代码负责把同一批资源交给浏览器和离线文件。

## 从哪里改

| 游戏 | 入口 | 常改模块 |
| --- | --- | --- |
| 喵喵幸存者 | [主循环](../meow-survivors/src/main.js) | [页面与动作](../meow-survivors/src/app/actions.js)、[战斗](../meow-survivors/src/run.js)、[扩展包登记](../meow-survivors/src/expansions.js) |
| 尸潮突围 | [主循环](../dead-rush/src/main.js) | [波次](../dead-rush/src/game.js)、[角色技能](../dead-rush/src/operator.js)、[齐射](../dead-rush/src/volley.js)、[碰撞](../dead-rush/src/projectiles.js)、[伤害](../dead-rush/src/damage.js) |
| 喵堡齐射 | [主循环](../sky-salvo/src/main.js) | [弹窗导航](../sky-salvo/src/dialogs.js)、[港口](../sky-salvo/src/dialogs/harbor.js)、[发射与飞行](../sky-salvo/src/flight.js)、[地形](../sky-salvo/src/terrain.js) |
| 锈湾防线 | [主循环](../rust-bay/src/main.js) | [游戏状态](../rust-bay/src/game.js)、[地面](../rust-bay/src/yard.js)、[音效](../rust-bay/src/audio.js) |
| 外星插班生 | [主循环](../recess-riot/src/main.js) | [闯关与球赛](../recess-riot/src/game.js)、[绘制](../recess-riot/src/view.js)、[声音](../recess-riot/src/audio.js) |

新功能先放在对应游戏里。界面按玩家能完成的操作划分，战斗按状态的读写顺序划分。比如《尸潮突围》在同一个固定步内先移动敌人，再检查警示、发射和碰撞。更改这些步骤时对照旧版检查命中顺序、击杀奖励和换波时机。保留[宣传片](../pv/README.md)直接调用的战斗和渲染接口。

## 一次构建，两种入口

每个游戏的 `build.mjs` 把本游戏的 esbuild、文案、样式列表和素材处理函数传给[构建工具](../tools/build-game.mjs)。工具用本游戏的 `page` 和 `escapeHTML` 填充页面及加载失败提示。贴图裁切、压缩质量、音频采样和循环点由各游戏控制。

| 用途 | 工作区内 | 导出到 Pages 后 |
| --- | --- | --- |
| 大厅 | 根目录 `index.html` | 根目录 `index.html`，生成时改写下载地址 |
| 在线启动 | `<游戏>/.web/index.html` | `<游戏>/index.html`，保留原地址和片段 |
| 在线脚本与资源 | `<游戏>/.web/media/` | `<游戏>/media/`，按内容命名 |
| 离线下载 | `<游戏>/index.html` | `<游戏>/offline.html`，下载文件名由大厅设置 |
| 体积和哈希 | `<游戏>/.web/build.json` | 仅供打包校验 |
| 喵堡开发版 | `sky-salvo/dev.html` 和 `.dev-report.json` | 不发布 |

直接双击本地大厅或游戏会使用单文件。在线分包版要通过 HTTP 预览。各游戏原有 `npm run serve` 继续提供单文件，端口和《尸潮突围》的局域网访问限制不变。完整预览在根目录执行以下命令。

```powershell
node tools/pages.mjs --serve
```

打开 [127.0.0.1:8786](http://127.0.0.1:8786/)。最后可以加一个端口号。构建后刷新页面即可，按 Ctrl+C 停止。预览只提供[大厅引用和发布清单](../tools/pages.mjs)里的文件。用 `--out` 导出时选择一个尚未存在的目录。发布清单会检查入口、脚本、媒体和下载文件，忽略历史构建留下的旧资源。

## 看懂体积

构建日志分别列出脚本、图片、音频、在线 HTML 与离线 HTML 的大小，以及相对本机上次构建的变化。清单中的单位是字节。图片和音频统计的是经过游戏原有编码后去重的二进制数据。离线版把它们转成 Base64，文件会更大。在线版的 HTML 只包含界面、样式、启动逻辑和资源引用，首屏还会请求脚本和实际用到的资源。部署时需要同时存放在线资源和完整离线文件。

[资源收集](../tools/media.mjs)把总是一起使用的小图按稳定顺序拼成一个二进制文件。浏览器按原始 WebP 字节长度切片，复用文档内的图片地址。角色、场景和乐曲等独立资源在用到时加载。[共享运行代码](../shared/media.ts)也能从单文件直接读取同样的字节。在线版缓存以内容命名的资源，失败后允许玩家主动重新加载。

## 增加扩展包

1. 以[云巅猫隐入口](../meow-survivors/src/expansions/cloudPeak/index.js)为例，在 `src/expansions/<包 ID>/` 组合地图、波次、武器、敌人和展示逻辑。登记表也会在 Node 中执行，导入阶段不要依赖 DOM。
2. 在[登记表](../meow-survivors/src/expansions.js)末尾追加。已发布地图的顺序、敌人 ID 和素材键与旧存档相关。保持 `mapIds` 与地图顺序一致，`foeTypes` 与敌人定义一一对应。为新图显式指定场景图、地面、巡逻和狂潮参数。
3. 在 `art/<包 ID>.mjs` 实现 [packArt](../meow-survivors/art/cloudPeak.mjs)。[图集入口](../meow-survivors/art/atlas.mjs)按登记顺序调用它。[文案](../meow-survivors/src/locales/zh-CN.js)仍按语言集中维护。配乐沿用地图的 `track` 字段。
4. 分别验证未开启混入、开启混入、携带签名武器回本体地图、读旧暂存、重新载入和无扩展包构建。关闭混入保持关卡登记和存档结构。已有扩展地图的存档需要对应版本的游戏。

## 检查改动

- 用 [TypeScript 配置](../tools/tsconfig.json)检查共享加载器、资源清单、[扩展数据](../meow-survivors/src/expansions/content.d.ts)和已标注的武器逻辑。现有 JS 按模块逐步接入。此检查独立于单款游戏的构建。
- 用 `node tools/games.mjs check` 检查 JS 语法、入口和文档。用 `node tools/assets.mjs check` 校验暂存区的素材。完整构建命令见[根说明](../README.md#在本地构建)。
- 改共享代码时，逐款打开在线入口，实际操作再从大厅下载。断网打开下载文件，核对控制台、网络请求和保存恢复。额外验证两个 `#demo`、`#match`、`#hoops`，以及喵堡两版的试射场边界。存档测试用隔离浏览器，避免影响个人进度。
