# 素材入库和发布检查

原画要能无损还原，封面和截图要适合网页加载。本仓库按 Git 暂存的文件字节数检查预算，等于上限可以通过。调整预算时同步更新[规则实现](../tools/asset-policy.mjs)、此表和协作指引。

| 文件 | 上限 | 处理方式 |
| --- | ---: | --- |
| 任意 `assets/` 目录下的位图 | 3 MiB | 用原始 PNG 生成静态无损 WebP，同时记录原图尺寸、透明通道和完整 RGBA 摘要 |
| `lobby/` 里的展示图片 | 384 KiB | 只保留网页所需分辨率和格式 |
| 截图、文档配图、宣传片封面及其他图片 | 1 MiB | 保留可读的截图和封面，测试中间图放在本地 |
| 其他文件，包括单份 FLAC 母带 | 5 MiB | 超限的大型交付文件放在 Releases |

1 MiB 等于 1,048,576 字节。现有最大原画约 2.51 MiB，最大大厅封面约 289 KiB，最大截图约 786 KiB。不要为了过检查降低原画精度或改变游戏内的压缩参数。MP4、WebM、WAV 和游戏生成的 HTML 即使很小也不应提交。视频见[视频目录](../pv/README.md)，音频母带由[导出脚本](../pv/master.py)校验解码后的采样。

## 第一次使用

在仓库根目录使用 Node.js 22 和 Git。图片工具复用游戏已安装的 sharp，已有任一游戏的依赖时可以跳过安装。新克隆需要单独开启本地提交钩子。先检查现有配置。

```powershell
npm --prefix dead-rush ci
git config --show-origin --get core.hooksPath
```

若没有设置钩子目录，且 `.git/hooks/` 下没有自定义钩子，执行 `git config --local core.hooksPath .githooks`，仅对当前仓库生效。用 `git config --local --unset core.hooksPath` 可撤销这次设置。

如果已有钩子目录或自定义钩子，保留原配置，把 `node tools/assets.mjs staged` 接到已有的 `pre-commit` 里并传递失败状态。

## 新增或替换原画

保留原始 8 位 PNG，建议放到仓库外。先建好目标素材目录，再运行下列命令。示例中的文件名换成实际名称。

```powershell
node tools/assets.mjs import ../originals/storm.png dead-rush/assets/storm.webp
git add -- dead-rush/assets/storm.webp tools/artwork.json
node tools/assets.mjs check
```

替换同名素材时在导入命令末尾加 `--replace`。导入器使用 `lossless: true` 和 `exact: true`，保留完全透明的像素中的颜色。比较解码前后的宽高、透明通道和逐像素 RGBA 的 SHA-256，通过后才写出目标和[原画校验表](../tools/artwork.json)。

- 改名时同步移动校验表中对应的路径键，保留原来的值。删除原画时移除对应条目，同时暂存代码和引用变更。
- 有意更新画面时，从新原图重新导入并审查校验表差异。不要从待验 WebP 反向刷新摘要。原始 PNG 留在本地，CI 核验的是已提交的原图基准，无法独立确认原始文件的来源。
- 发现重复时优先复用已有贴图。跨游戏复用还要检查两个项目的构建入口、离线包及宣传片工程。查重只针对完全相同的内容，不按视觉相似度删除素材。

## 什么时候会拦截

| 检查 | 覆盖范围 |
| --- | --- |
| `node tools/games.mjs check` | 无需 npm 依赖。检查暂存区中的预算、重复文件、禁入格式、生成入口，以及工作目录中的源码和本地链接 |
| `node tools/assets.mjs staged` | [提交钩子](../.githooks/pre-commit)读取 Git 索引。改动图片或校验表时，再解码全部位图查重并核对原画 |
| `node tools/assets.mjs check` | 无条件检查全部已跟踪、已暂存的素材。原画需使用无损编码，每张图都要和校验表对应 |
| `node tools/assets.mjs check --history` | 额外扫描当前提交可达的完整 Git 历史，拦截超过 5 MiB 的文件，包括后续提交已删除的旧文件 |

图片检查使用解码后的尺寸和 RGBA 数据查重，能发现文件名或压缩编码不同的重复图片。其他素材按 Git 文件内容查重。检查的是即将提交的版本，修改文件后需要重新暂存。

如果误暂存大文件，可运行 `git restore --staged -- 文件路径` 保留本地文件。若大文件已在旧提交中，单独新增删除提交仍会保留旧内容。先定位引入文件的提交，涉及已共享的历史时先备份并和维护者确认。

## GitHub

推送分支和打开或更新 PR 时执行[素材检查](../.github/workflows/assets.yml)。允许直接推送到 `main`，远端 CI 不能撤回已接受的推送。[手动发布](../.github/workflows/pages.yml)对选中的 `main` 提交重新执行同一套检查，只有检查成功才会构建和部署。失败时当前线上版本继续服务。
