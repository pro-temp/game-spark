---
name: game-spark-iterate
description: 在 Game Spark 的独立游戏目录迭代玩法、角色、视觉表现及性能，按改动验证构建和实际游玩。适用于《尸潮突围》及同仓库的游戏开发，不用于单独剪辑宣传片。
---

# 迭代 Game Spark 游戏

从[项目列表](../../../README.md)确定游戏，读目标目录内的玩法及开发说明。下列命令以仓库根目录为工作目录。其他游戏遵循各自的构建方式和游戏规则。

## 定位《尸潮突围》

读 [dead-rush 的说明](../../../dead-rush/README.md)及与任务相关的 `dead-rush/src/` 文件。优先检索职责明确的模块，生成的 `index.html` 含内嵌图片，全文打印会挤占上下文。

| 任务 | 先追踪的文件与契约 |
| --- | --- |
| 角色、选人、进度 | [heroes.js](../../../dead-rush/src/heroes.js) 中的角色标识和解锁条件，[champion-skills.js](../../../dead-rush/src/champion-skills.js) 的高阶技能，[main.js](../../../dead-rush/src/main.js) 中的输入、界面切换和本地存档，[game.js](../../../dead-rush/src/game.js) 的重置、换人、波次与技能结算，[hud.js](../../../dead-rush/src/hud.js) 和 [range.js](../../../dead-rush/src/range.js) 的展示与试射 |
| 弹道、补给、武器 | [game.js](../../../dead-rush/src/game.js) 的齐射与碰撞，[gates.js](../../../dead-rush/src/gates.js)、[loot.js](../../../dead-rush/src/loot.js)、[armory.js](../../../dead-rush/src/armory.js) 的结算，[arsenal.js](../../../dead-rush/src/arsenal.js) 的定义，[specials.js](../../../dead-rush/src/specials.js) 的发射、推进与绘制 |
| 敌人和首领 | [game.js](../../../dead-rush/src/game.js) 的生成与受击，[boss-patterns.js](../../../dead-rush/src/boss-patterns.js) 的技能与警示时机，[bosses.js](../../../dead-rush/src/bosses.js)、[mutations.js](../../../dead-rush/src/mutations.js) 的模型 |
| 战斗视效 | [view.js](../../../dead-rush/src/view.js) 的投影与绘制顺序，[models.js](../../../dead-rush/src/models.js)、[rig.js](../../../dead-rush/src/rig.js) 的动作，[effects.js](../../../dead-rush/src/effects.js)、[sprites.js](../../../dead-rush/src/sprites.js)、[radiance.js](../../../dead-rush/src/radiance.js) 的批量绘制，[combat-light.js](../../../dead-rush/src/combat-light.js) 的发光效果，[champion-light.js](../../../dead-rush/src/champion-light.js) 与 [firebird.js](../../../dead-rush/src/firebird.js) 的高阶表现，[audio.js](../../../dead-rush/src/audio.js) 的声音 |
| 界面与素材 | [game.html](../../../dead-rush/src/game.html)、[style.css](../../../dead-rush/src/style.css)、[hud.js](../../../dead-rush/src/hud.js)，[美术记录](../../../dead-rush/assets/ART.md)及 [build.mjs](../../../dead-rush/build.mjs) 的素材内嵌流程 |

## 按改动验证

- 玩法由固定步长推进，[main.js](../../../dead-rush/src/main.js) 每步调用 `Game.step` 和 `Effects.step`。不要让伤害、充能或解锁次数依赖显示帧率。新效果检查首帧、持续、收尾和换人时的清理。
- 验证进度时分别覆盖达标前、达标瞬间、继续下一波、刷新和旧存档。用隔离的浏览器环境测试，保护玩家现有记录。试射场中试用角色和真实通关要分别验证。
- 视觉改动在试射场观察开大、移动、换枪和首领预警。对照横竖屏，检查控件和危险区域有没有被遮挡。性能对比使用同一设备、视口和相近敌群，分开记录首次触发与持续效果，注明动态渲染分辨率及是否模拟手机。
- 改动 `Game`、`View` 或 `Effects` 的调用方式时也查看[旧版 PV 的调用点](../../../pv/work/shoot.js)和[高阶战斗镜头](../../../pv/ascension/battle.js)。复拍直接调用游戏源码，绕过常规菜单和主循环。
- 发布游戏修改时，依赖已就绪可用 `npm --prefix dead-rush run build`，随后运行 `node tools/games.mjs check dead-rush`。用浏览器离线打开生成的入口，走完受影响的操作，检查控制台。涉及局域网交付时，再从服务实际监听的地址取回页面与本地入口比较。分别报告本机验证与其他设备验证的结果。
