# Game Spark · 视频目录

成片保存在 [GitHub Releases · media-v1](https://github.com/pro-temp/game-spark/releases/tag/media-v1)。游戏大厅在点击预览后才加载对应视频。下载任意一条即可观看，不需要克隆项目。

| 作品 | 成片 | 分享版 | 拍摄说明 |
| --- | --- | --- | --- |
| 高阶觉醒 · 雷枭、赤鸾、夜冕 | [1080p](https://github.com/pro-temp/game-spark/releases/download/media-v1/Dead-Rush-Ascension.mp4) | [720p](https://github.com/pro-temp/game-spark/releases/download/media-v1/Dead-Rush-Ascension-720p.mp4) | [独立动作与实机混剪](ascension/README.md) |
| 霜翎与磐石 | [1080p](https://github.com/pro-temp/game-spark/releases/download/media-v1/Dead-Rush-Heroes.mp4) | [720p](https://github.com/pro-temp/game-spark/releases/download/media-v1/Dead-Rush-Heroes-720p.mp4) | [试射场拍摄](work/README.md) |

另有《尸潮突围》[开大短片](https://github.com/pro-temp/game-spark/releases/download/media-v1/ultimate-showcase.webm)和《喵堡齐射》[实机演示](https://github.com/pro-temp/game-spark/releases/download/media-v1/sky-salvo.mp4)。复拍时请从对应工程目录运行脚本。两套宣传片工程直接引用 [dead-rush](../dead-rush/README.md) 的游戏模块。

![高阶觉醒镜头预览](ascension/preview.jpg)

## 离线预览与校验

按[首批视频校验表](media-v1.sha256)中的相对路径放回下载的文件。四部 MP4 宣传片放在 `pv/`，其余两段放在对应游戏的 `screenshots/`。本地大厅只需 `pv/Dead-Rush-Ascension-720p.mp4` 和 `sky-salvo/screenshots/sky-salvo.mp4`。从仓库根目录运行 `Get-FileHash -Algorithm SHA256 -LiteralPath 'pv/Dead-Rush-Ascension-720p.mp4'` 可比对该文件的校验值。

## 发布新视频

1. 导出成片并保留本地原件。MP4 和 WebM 已由 Git 忽略。保留必要的封面、复拍代码和素材。
2. 在 GitHub Releases 为新版本选择不含视频文件的提交并上传附件。记录版本、文件名和 SHA-256，保留仍有引用的旧版本。
3. 用下载链接核对文件。更新大厅与文档时采用 `https://github.com/pro-temp/game-spark/releases/download/<标签>/<文件名>`。保留版本号可以让旧链接继续可用。
4. 运行 `node tools/games.mjs check`，按[大厅发布说明](../README.md#发布游戏大厅)核对发布清单并验证播放。
