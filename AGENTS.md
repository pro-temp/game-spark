# Game Spark 协作指引

## 从目标项目开始

- 在根目录运行 `node tools/games.mjs list` 找游戏，再读目标目录的 `README.md`、局部指引和实际脚本。玩家口中的「尸潮突围」对应 [dead-rush](dead-rush/README.md)。
- 每个游戏有独立的源码、素材、依赖和发布入口。新增游戏用单独的顶层目录，并在[根说明](README.md)登记。共享改动先查所有调用方。并行时划分文件归属，避免两个进程同时生成同一个入口。
- [pv](pv/README.md) 存放宣传片。复拍会直接引用游戏模块并覆盖写出文件，常规游戏验证无需重拍。改动游戏渲染接口时检查 [shoot.js](pv/work/shoot.js)、[battle.js](pv/ascension/battle.js) 和 [cinema.js](pv/ascension/cinema.js) 等调用方。
- 迭代玩法、角色、特效或性能时可用 `$game-spark-iterate`。若当前工具没有加载本地技能，直接阅读[工作指引](.agents/skills/game-spark-iterate/SKILL.md)。

## 素材入库

- 按[素材标准](docs/assets.md)控制单文件体积。原画最多 3 MiB，大厅展示图最多 384 KiB，截图等其他图片最多 1 MiB，任意文件上限 5 MiB。先查重再导入，避免重复提交相同文件或相同像素的图片。
- 新原画运行 `node tools/assets.mjs import <原图.png> <游戏/assets/名称.webp>`，同时暂存 WebP 和 `tools/artwork.json`。保留原始 PNG，不要从压缩结果重算基准。改名或删除要同步调整校验表。
- 资产以无损 WebP 和 FLAC 存储。用 sharp 的 `lossless: true` 与 `exact: true` 保留透明像素颜色，比较宽高、透明通道及全部 RGBA 字节。声音比较采样率、声道和解码后的 PCM。保持游戏内的贴图压缩参数和音频行为不变。
- 暂存后运行 `node tools/assets.mjs check`。首次克隆后按[本地钩子说明](docs/assets.md#第一次使用)启用提交检查，保留已有钩子。推送和 PR 会运行[素材检查](.github/workflows/assets.yml)，手动发布前复用相同检查。允许直接推送，检查失败禁止发布。

## 视频和大厅发布

- MP4、WebM 是本地成片。保留用户导出，不强制加入 Git，也不要通过清理忽略文件删除原片。源码、原画、封面、配乐和必要截图随项目提交。[视频目录](pv/README.md)列出首批附件和本地还原路径。
- 需要发布视频时，在项目的 [GitHub Releases](https://github.com/pro-temp/game-spark/releases) 上传版本化附件。新标签基于不含成片的提交。确认附件下载、大小和 SHA-256 后，更新文档和[大厅](index.html)的 `href`。使用稳定的附件链接，避开重定向后会过期的临时网址。`data-local` 仅指向可选的本地副本。
- 暂存后运行 `node tools/games.mjs check`，它会检查文档链接及误入索引的成片与生成入口。构建全部游戏后用 `node tools/pages.mjs` 查看本机待发布文件。上线使用[手动工作流](.github/workflows/pages.yml)，从 `main` 构建，无需发布分支。发布步骤见[仓库说明](README.md#发布游戏大厅)。
- 大厅交付需分别验证新克隆和保留原片的本机。线上检查打开大厅时不请求视频、两段预览可播放和拖动、关闭后停止传输、游戏可启动、下载的单文件能在断网后游玩。更新视频通常只改附件和引用，常规发布不需要改写历史。

## 修改与交付

- 沿输入、状态、渲染、持久化和调用方追踪实际契约。保留有意义的空值和现有错误恢复。只为可达的失败增加保护、回退、重试或锁，避免无依据的可选链、空值合并、`any` 和空的 `catch`。有后端时，鉴权、幂等和一致性由服务端落实，界面负责基础校验与反馈。
- 根目录 `index.html` 是大厅源码，两款游戏目录内的 `index.html` 是本地构建产物。先在目标游戏运行 `npm ci`，修改源码后执行 `npm run build`。不要把生成入口强制加入 Git。新游戏接入大厅时同步更新工作流的依赖安装和构建命令。
- 使用项目现有检查。根目录的 `node tools/games.mjs check dead-rush` 只做静态检查。改动启动、路由、构建产物或包边界时，覆盖受影响的入口。前端单元测试设施先约定范围。
- 完成已授权、可逆的工作。范围、权限或用户专属决定有待明确时，说明依据及可继续的部分。用用户的语言简明汇报结果、实际执行的验证、未验证项和影响使用的取舍。
