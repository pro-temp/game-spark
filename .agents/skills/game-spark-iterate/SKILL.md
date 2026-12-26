---
name: game-spark-iterate
description: 在 Game Spark 迭代玩法、角色、性能或大厅，导入游戏素材并检查体积、重复像素与无损原画。验证离线构建、GitHub Pages 和 Releases 视频预览。适用于《尸潮突围》《喵堡齐射》及同仓库的游戏开发，不用于单独剪辑宣传片。
---

# 迭代 Game Spark 游戏

从[项目列表](../../../README.md)确定游戏，读目标目录内的玩法及开发说明。下列命令以仓库根目录为工作目录。其他游戏遵循各自的构建方式和游戏规则。

## 定位《尸潮突围》

读 [dead-rush 的说明](../../../dead-rush/README.md)及与任务相关的 `dead-rush/src/` 文件。优先检索职责明确的模块，生成的 `index.html` 含内嵌图片，全文打印会挤占上下文。

| 任务 | 先追踪的文件与契约 |
| --- | --- |
| 角色、选人、进度 | [heroes.js](../../../dead-rush/src/heroes.js) 中的角色标识和解锁条件，[champion-skills.js](../../../dead-rush/src/champion-skills.js) 的高阶技能，[main.js](../../../dead-rush/src/main.js) 的界面切换、[输入](../../../dead-rush/src/controls.js)、[档案](../../../dead-rush/src/profile.js)和[逐波存档](../../../dead-rush/src/save-slot.js)，[game.js](../../../dead-rush/src/game.js) 的重置和波次、[角色技能](../../../dead-rush/src/operator.js)与[伤害结算](../../../dead-rush/src/damage.js)，[hud.js](../../../dead-rush/src/hud.js) 和 [range.js](../../../dead-rush/src/range.js) 的展示与试射 |
| 弹道、补给、武器 | [齐射](../../../dead-rush/src/volley.js)与[弹道碰撞](../../../dead-rush/src/projectiles.js)，[gates.js](../../../dead-rush/src/gates.js)、[loot.js](../../../dead-rush/src/loot.js)、[armory.js](../../../dead-rush/src/armory.js) 的结算，[arsenal.js](../../../dead-rush/src/arsenal.js) 的定义，[specials.js](../../../dead-rush/src/specials.js) 的发射、推进与绘制 |
| 敌人和首领 | [敌人推进](../../../dead-rush/src/targets.js)与[受击结算](../../../dead-rush/src/damage.js)，[boss-patterns.js](../../../dead-rush/src/boss-patterns.js) 的技能与警示时机，[bosses.js](../../../dead-rush/src/bosses.js)、[mutations.js](../../../dead-rush/src/mutations.js) 的模型 |
| 战斗视效 | [view.js](../../../dead-rush/src/view.js) 的投影与绘制顺序，[models.js](../../../dead-rush/src/models.js)、[rig.js](../../../dead-rush/src/rig.js) 的动作，[effects.js](../../../dead-rush/src/effects.js)、[sprites.js](../../../dead-rush/src/sprites.js)、[radiance.js](../../../dead-rush/src/radiance.js) 的批量绘制，[combat-light.js](../../../dead-rush/src/combat-light.js) 的发光效果，[champion-light.js](../../../dead-rush/src/champion-light.js) 与 [firebird.js](../../../dead-rush/src/firebird.js) 的高阶表现，[audio.js](../../../dead-rush/src/audio.js) 的声音 |
| 界面与素材 | [game.html](../../../dead-rush/src/game.html)、[style.css](../../../dead-rush/src/style.css)、[hud.js](../../../dead-rush/src/hud.js)，[美术记录](../../../dead-rush/assets/ART.md)及 [build.mjs](../../../dead-rush/build.mjs) 的素材内嵌流程 |

## 按改动验证

- 玩法由固定步长推进，[main.js](../../../dead-rush/src/main.js) 每步调用 `Game.step` 和 `Effects.step`。不要让伤害、充能或解锁次数依赖显示帧率。新效果检查首帧、持续、收尾和换人时的清理。
- 验证进度时分别覆盖达标前、达标瞬间、继续下一波、刷新和旧存档。用隔离的浏览器环境测试，保护玩家现有记录。试射场中试用角色和真实通关要分别验证。
- 视觉改动在试射场观察开大、移动、换枪和首领预警。对照横竖屏，检查控件和危险区域有没有被遮挡。性能对比使用同一设备、视口和相近敌群，分开记录首次触发与持续效果，注明动态渲染分辨率及是否模拟手机。
- 改动 `Game`、`View` 或 `Effects` 的调用方式时也查看[旧版 PV 的调用点](../../../pv/work/shoot.js)和[高阶战斗镜头](../../../pv/ascension/battle.js)。复拍直接调用游戏源码，绕过常规菜单和主循环。
- 发布游戏修改时，依赖已就绪可用 `npm --prefix dead-rush run build`，随后运行 `node tools/games.mjs check dead-rush`。用浏览器离线打开生成的入口，走完受影响的操作，检查控制台。涉及局域网交付时，再从服务实际监听的地址取回页面与本地入口比较。分别报告本机验证与其他设备验证的结果。

## 大厅、素材与发布

先读[素材入库标准](../../../docs/assets.md)。原画、大厅图片、其他图片的单图预算分别为 3 MiB、384 KiB、1 MiB，文件硬上限为 5 MiB。用 `node tools/assets.mjs import <原图.png> <游戏/assets/名称.webp>` 导入，连同[原画校验表](../../../tools/artwork.json)暂存。不能通过压低游戏画质、重算待验图片的基准或跳过检查来通过校验。

1. 区分根目录的[大厅源码](../../../index.html)和游戏目录内生成的 `index.html`。新克隆先在对应游戏中执行 `npm ci` 和 `npm run build`。新增游戏时更新[工作流](../../../.github/workflows/pages.yml)及卡片的开始和下载链接。源码中两者指向离线入口。发布时 [pages.mjs](../../../tools/pages.mjs) 将开始和下载分别映射到分包版与单文件版。
2. 用无损 WebP 保存原画。sharp 同时设置 `lossless: true` 和 `exact: true`，避免丢失透明处颜色。改素材格式时比对尺寸和 RGBA，检查[游戏构建](../../../dead-rush/build.mjs)、[图集裁切](../../../sky-salvo/atlas.mjs)、[宣传片打包](../../../pv/ascension/bundle.mjs)和旧版复拍。立体声母带用 [FLAC 转码脚本](../../../pv/master.py) 校验采样。
3. 按[视频说明](../../../pv/README.md)保留本地原片。视频 `href` 指向版本化的 Releases 附件，`data-local` 指向可选的本地副本。新建视频版本时先验证新附件，再改引用。视频与游戏生成入口均不提交。
4. 暂存后运行 `node tools/games.mjs check` 和 `node tools/assets.mjs check`，检查文件和像素重复、无损编码与原画摘要。构建后用 `node tools/pages.mjs` 检查发布清单与 SHA-256。推送与 PR 会运行[素材检查](../../../.github/workflows/assets.yml)，包含完整提交历史中的大文件。保持 `main` 直接推送，按[手动流程](../../../README.md#发布游戏大厅)上线，检查失败时禁止发布。
5. 从公网验证首屏无视频请求、两段预览可播放和拖动、关闭后停止播放。逐个验证游戏启动、返回大厅和离线下载。将下载文件的 SHA-256 与本次工作流发布清单中的 `offline.html` 比较，断网打开后操作一次。
