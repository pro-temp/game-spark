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

## 修改后必检

在仓库根目录执行：

```powershell
rg -n '\p{Han}' meow-survivors/src -g '!**/locales/**'
npm --prefix meow-survivors run build
node tools/games.mjs check meow-survivors
```
