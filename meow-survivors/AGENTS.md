# 喵喵幸存者 · 局部协作指引

本目录遵循[根说明](../AGENTS.md)的游戏文案与构建约定，在此基础上补充《喵喵幸存者》的界面文案约束。

## 文案风格（吸血鬼幸存者精简规范）

- **集中存放与零硬编码**：全部界面中文统一放在 [zh-CN.js](src/locales/zh-CN.js)，通过 [copy.js](src/copy.js) 导出；[en-US.js](src/locales/en-US.js) 仅对应英文播报音轨，不承载界面文本。禁止在 `src/locales/**` 之外硬编码玩家可见中文或无障碍中文标签。
- **名称类文案禁止随意改名**：以下名称类字段属稳定玩家认知，常规迭代与文案精简时保持原字不动：
  - 游戏标题与副标题（`page.title`、`page.subtitle`）
  - 猫咪名字、品种名、天赋名与搜索别名（`heroes[*][0/1/2/4]`）
  - 地图名（`lands[*][0]`）、模式名（`rules[*][0]`）、敌人与首领名（`foes[*][0]`）
  - 武器名、进化形态名、合铸与赠礼名（`arms[*][0/2]`、`forge.pairs[*][0]`、`gearText.crown[0]`）
  - 饰品、面具、护具、星牌、灯影牌、伙伴能力名（`charms[*][0]`、`gearText.ward[*][0]`、`gearText.omen[*][0]`、`signs[*][0]`、`vows[*][0]`、`pacts[*][0]`、`mastery[*][0]`）
  - 神器、强化、成就、秘闻、补给、狸商商品与邮路章节名（`relics[*][0]`、`upgrades[*][0]`、`badges[*][0]`、`stampNotes[*][0]`、`camp.suppliesList[*][0]`、`camp.tracks[*][0]`、`camp.outfits`、`camp.forms[*][0]`、`camp.cluesList[*][0]`、`wares[*][0]`、`trek.routes`、`trek.market`、`trek.rows`、`trek.pages[*][0]`、`journey.kits[*][0]`）
- **去说明墙，重数值与图标**：
  - 不在页面顶部、弹窗底部或战斗画布中堆砌整段规则说明、教学旁白或重复标题（如「强化对所有猫咪生效…」「达到 N 级，选择一项强化」「方向键或 WASD 移动…」）。
  - 效果与条件描述统一采用「触发/对象 + 数值」短语（例如 `攻击 +11%`、`静止 2 秒护甲 +4`、`月见小镇 15:00`），避免叙事性长句和重复前后缀。
  - 状态标签、菜单按钮与弹窗标题（如 `page.shop`、`camp.title`、`forge.title` 等界面导航词，非实体名称）以及局内飘字尽量控制在 2–6 字内（如 `开始`、`强化`、`工坊`、`升级`、`暂停`、`通关`、`可进化`、`×2000 狂热`）。
- **空字符串契约与渲染配合**：
  - 移除冗余说明时，在 [zh-CN.js](src/locales/zh-CN.js) 中保留原导出键并赋为空字符串 `''`，不破坏导出结构与多语言扩展契约。
  - 渲染层遇到空字符串时不得输出占高的空 `<p>`、空胶囊或空提示容器。

## 地图与机制设计约束

### 地图探索与神器投放（参考《吸血鬼幸存者》）

- **远端探索节奏**：开局直接投放在地图上的神器须位于远端深处（15 分钟图约 4100 像素、20 分钟图约 4400 像素、30 分钟主图约 4400–7000 像素，显著远于普通地面饰品、镇夜钟与守夜四印），让玩家顺着屏幕边缘金色指引标或折叠街图有意识跑图远征。
- **固定 ID 落点与双端交错**：开局神器按神器 ID 显式配置落点（见 [exploration.js](src/exploration.js) `relicRoutes`），避免按数组下标计算半径导致收集一件后其余神器漂移或回退到贴近出生点；单轴长廊图（`pier`、`tower`）多件神器须在正负两端交错拉开；所有落点在普通与镜像（`g.turn`）模式下均须 `blocked() === false` 且基础移速猫可在局内时长安全往返。
- **保留既定特例**：首图入口左侧的折叠街图 `chart`（`{-98, 40}`）、5 分钟无声花巷右端的引路银线 `thread`（`{3750, 0}`）、挑战/事件延迟神器（`delayed`）及狸商专柜神器（`exclusive`）维持原契约，不外抛到极远处。
- **增量玩法优先**：后续新增地图或扩展包优先引入新的局内决策或机关循环（多生态分区、破封演进、路线取舍、小队协同），避免靠平铺旧地形或换皮数值堆量；涉及四猫编队协作的机制放在夜巡模式（[party.js](src/party.js) 在冒险模式关闭编队）。

### 新增地图与扩展防回归红线

- **存档与暂存兼容**：追加新地图前须先在 [progress.js](src/progress.js) 按 `maps.length` 通用补齐旧档 `save.stages`（不得仅兼容 `[6, 8]` 长度，否则现行 25 图老档会被判定损坏并降级临时档），同步升级 `schema` 与 [checkpoint.js](src/checkpoint.js) 快照版本；老暂存恢复保持原坐标与原装备池。
- **资源键与索引解耦**：索引 `25` 已被镜下金库占用（`stage25`/`tile25`、[routes.js](src/routes.js) `sideTrip`、[scenery.js](src/scenery.js) 17 项 `landmarks`、[menus.js](src/menus.js) `i === 25` 来源分支）。新增地图禁止隐式拼接 `stage25/tile25` 或依赖 `stage - 8`，须改用显式资源键与来源 ID。
- **波次、敌人与图集映射**：新地图须同步登记 [waves.js](src/waves.js) 巡逻表与 [routes.js](src/routes.js) 狂潮倍率表；新增普通敌人前须先解耦 [horde.js](src/horde.js) 的 `type >= 12 && type !== KEEPER` 首领判据；既有 5 组 16 格扩展道具图集（[arsenal.js](src/arsenal.js)）已满，新武器/神器须使用独立图集，并同步补齐招式、进化图标、突破类型、[audio.js](src/audio.js) 音效及文案；复用旧饰品时，升级提示（[data.js](src/data.js) `weaponFor`、[panels.js](src/panels.js)）优先展示当前猫已携匹配武器。
- **成就、邮路与单文件性能**：本体集合型成就（进化种类、挑战首胜、整线冒险）按固定本体 ID 核算，不被扩展内容顶替；扩展装备提供局外开关隔离升级池；新增冒险邮路前先在 [voyage.js](src/voyage.js) 显式固化前三线章节列表（禁止 `chapterIds.slice(12)` 吞并新线）；维持统一单文件离线交付，新增场景图改在进图/恢复时按需 `Image.decode()`，避免拖慢 [widgets.js](src/widgets.js) 首屏解码。

## 修改后必检

在仓库根目录执行：

```powershell
rg -n '\p{Han}' meow-survivors/src -g '!**/locales/**'
npm --prefix meow-survivors run build
node tools/games.mjs check meow-survivors
```
