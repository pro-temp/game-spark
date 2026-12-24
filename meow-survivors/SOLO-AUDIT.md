# 《喵喵幸存者》单人机制复核

> 这份报告记录扩充前的版本，保留当时的数据和结论供复查。更新后的实现、数量和验证范围见[本次交付对照](MECHANICS.md)。

2026 年 12 月 24 日 · 项目版本 `f05460f` · [现有玩法说明](README.md) · [实现概览](MECHANICS.md)

**上轮把“已有类似功能”算成了“机制已补齐”。** 本次复核发现，喵版有自动战斗、逐步开放装备、进化、合铸、奖励关和原图无尽，但仍缺局内全局快进、单人多角色队伍、随机升级、特殊遭遇和冒险升阶。已有玩法里，装备上限、宝箱、卡牌、地图进度和终局规则对体验影响最大。

比较对象是《吸血鬼幸存者》PC 本体和随本体发布的免费更新，覆盖 [Steam 1.17 内容公告](https://store.steampowered.com/news/app/1794680/view/687524885344290675)及 [1.17.129 社区目录](https://runandretry.com/vampire-survivors/stages/)。不计独立 DLC，包括免费联动包。随更新进入本体的功能仍计入。排除多人合作、平台专属工具与未发布内容。原作侧查阅开发者说明和公开目录，喵版侧检查源代码、运行规则模拟，并用独立存档打开了离线构建。没有在本轮运行原作客户端。

## 先看倍速

| 原作选项 | 影响什么 | 喵版核对结果 |
| --- | --- | --- |
| 局内快进 Game Speed Modifier | 在 The Coop 获得时钟烤鸡遗物后，战斗中可切换 1×、1.5×、2×，能与 Hurry 叠加。[开发者 1.13 说明](https://steamdb.info/patchnotes/18055642/) · [档位与叠加](https://jippe-game.com/vampire-survivors/roast-chicken-with-a-cloock-in-the-middle/) | **缺少**。[主循环](src/main.js#L540)按固定步长推进，战斗和暂停界面都没有换速入口。 |
| 选图倍速 Hurry | 关卡时钟翻倍，30 分钟关约用 15 分钟战斗时间，另外提高 25% 经验。通过塔内遗物开放。[模式说明](https://teemo.dev/game-design/vampire-survivors/systems/stages-and-enemies-reference/) | **部分实现**。喵版「出发设置 → 加速」同样是双倍关卡时钟。晶石经验加 45%，刷怪压力另有调整，首通常规图后开放。[时钟](src/run.js#L81) · [属性](src/data.js#L106) · [敌潮](src/horde.js#L167) |
| 超级 Hyper | 按关卡改变玩家、敌人和投射物的速度及收益，通常分图解锁。[分图规则](https://teemo.dev/game-design/vampire-survivors/systems/stages-and-enemies-reference/) | **规则不同**。「狂潮」加强敌人、提高密度和结算收入，队长与武器没有配套的速度增益。[生成](src/horde.js#L13) · [攻击](src/attacks.js#L308) · [结算](src/progress.js#L154) |

实测同一只大橘走 60 个逻辑步。普通和狂潮计时 1 秒，加速和加速叠狂潮计时 2 秒。四组都移动约 186 个场景单位，预设的 5 秒武器冷却都还剩 4 秒。**想让走位、弹道、攻击和敌人一起快进，目前做不到。**

## 装备规模

这里的“饰品”对应原作的被动物品。永久强化、神器、伙伴能力、临时补给均分开统计。

| 比较口径 | 原作本体及免费补丁 | 喵版 | 差异 |
| --- | ---: | ---: | --- |
| 基础作战武器，剔除选择器和整组鱼系分支 | 43 | 12 | 少 31 把。该口径包括有专属条件的武器 |
| 基础武器，另把 6 个鱼系分支逐个算入 | 49 | 12 | 少 37 把 |
| 进化形态，含与角色变身联动的进化 | 37 | 12 | 少 25 种。喵版 3 种守护兽不另外生成进化武器 |
| 联合或合铸 | 3 | 3 | 数量相同，配方结构不同 |
| 赠礼 | 2 个独立武器类条目 | 3 条赠礼配方 | 喵版赠送已有基础武器，新增武器种类为 0 |
| 解锁后可进普通升级池的饰品 | 19 | 12 | 少 7 件 |
| 特殊被动按系列计入后 | 24 | 12 | 原作再计 4 件地图专属及 1 个分支系列 |
| 常规升级栏位 | 6 武器、6 被动 | 4 武器、4 饰品 | 星轨天仪可开放第 5 个武器栏。额外拾取另算 |
| 常见成长上限 | 多数武器 8 级、常见被动 5 级，有例外 | 基础武器 5 级、饰品 3 级 | 喵版更早进入满级后的选择 |

### 数量怎么核对

- **武器**。按 [HypeGeiger 1.16.111 武器分类](https://hypegeiger.com/vampire-survivors/weapons/)筛本体，基础表 47 行、进化 34 行、联合 3 行、赠礼 2 行。另有单列的选择器及附属攻击。加上 [1.17 的 3 组武器与进化](https://steamdb.info/patchnotes/27402167/)，得到基础表 50 行、进化 37 行。第三组涉及[角色变身](https://www.gamesteed.org/guide/vampire-survivors-how-to-unlock-real-trio)。基础表里有 1 个鱼系选择入口及其 6 个分支，见 [1.15 更新](https://store.steampowered.com/news/app/1794680/view/693137145499484494)。因此 50 − 1 = 49，49 − 6 = 43。这是为避免同一选择机制被重复计数而采用的对照口径。**43 不等于一局可以直接抽到的武器数**。
- **饰品**。按 [1.16.111 被动表](https://hypegeiger.com/vampire-survivors/passives/)和[被动解锁说明](https://teemo.dev/game-design/vampire-survivors/systems/passive-items-reference/)核对，17 件常规被动加 2 件取得后进入普通升级池的 EXTRA，再加 4 件需先从地图取得的特殊被动，共 23 件。1.17 的 Amimic 单按系列计为第 24 种，若把[母项与四种结果](https://runandretry.com/vampire-survivors/passive-items/)各列一行则为 28 行。未启用项、扩展专属和隐藏内部条目不计。
- **喵版**。读取[装备表](src/data.js#L42)、[配方](src/forge.js#L5)和[开放条件](src/collection.js#L5)。12 把基础武器、12 种普通进化与 3 种合铸合计 **27 种武器形态**。赠礼复用纸鹤、冰晶和虎斑爪。新档公共池只有 3 把武器、4 件饰品，出战猫可携带尚未进入公共池的初始武器。地面拾取、赠礼和彩箱会影响实际持有量。
- **交叉核对**。用 [NightmareFTW 可筛选目录](https://nightmareftw.github.io/games/vampire-survivors/weapons.html)和 [Run & Retry 目录](https://runandretry.com/vampire-survivors/weapons/)比对分类。不同资料把特殊攻击、选择器、变身和隐藏条目放在不同位置。例如 Mace 在部分表中被归入本体，后者明确列为独立联动内容。直接取数据库页眉总数会高估可用装备。

## 每类关卡还差几张

**同类选图对比为 22 对 8，喵版少 14 张。** 若再算原作能按条件出现在选图页的 2 个特殊关和 1 个隐藏关，则为 25 对 8，少 17 张。这里按独立关卡计数，一关的镜像、加速、无尽以及难度变体均不新增张数。

| 关卡类型 | 原作 | 喵版 | 喵版少 | 核对口径 |
| --- | ---: | ---: | ---: | --- |
| 常规关 Stage | 5 | 4 | **1** | 喵版为月见小镇、风暴渔港、枫火山道、星落天台 |
| 奖励关 Bonus | 8 | 2 | **6** | 喵版为鲷烧夜市、星灯宝库。原作计入 1.17 新增的 [Biggus Discus](https://nightmareftw.github.io/games/vampire-survivors/stage.html?slug=biggus-discus)，[选图画面](https://volx.jp/vampire-survivors-biggus-discus-unlock/)中也标为 Bonus |
| 挑战关 Challenge | 9 | 2 | **7** | 喵版为千灯栈桥、霜钟星台。原作包括 [Westwoods](https://justgameguides.com/game/vampire-survivors/stages/westwoods) 和 [Mazerella](https://justgameguides.com/game/vampire-survivors/stages/mazerella) |
| **前三类小计** | **22** | **8** | **14** | 比较普通选图内容时用这一行 |
| 特殊关 | 2 | 0 | **2** | [Eudaimonia M.](https://www.gamepur.com/guides/should-you-choose-too-hard-or-too-easy-in-vampire-survivors) 随终局进度显示。[Room 1665](https://dotesports.com/indies/news/how-to-unlock-room-1665-in-vampire-survivors) 首次由秘密触发，之后可选 |
| 隐藏关 Hidden Ground | 1 | 0 | **1** | [Holy Forbidden](https://metaloreguide.com/en/games/vampire-survivors/stage-progression/holy-forbidden-yellow-sign-guide) 由奖励关转入，首次失败后可从选图页重试，取得目标遗物后通常隐藏 |
| **曾可单独选择的关卡合计** | **25** | **8** | **17** | 25 是不同进度下出现过的关卡合集，菜单不会始终同时显示这 25 项 |

**为什么另一份攻略写 26 个本体场景？** [Run & Retry 的 1.17.129 场景目录](https://runandretry.com/vampire-survivors/stages/)还收录了 [Haunted Treasury](https://en.seinanities.com/2026/12/vampire-survivors-v1-17-update-biggus-discus-guide.html)。它经反转 Moongolow 的关内入口传送，单独计时，不能当成第 26 张选图卡。喵版四张常规图各有一处[纸箱密室](src/exploration.js#L130)，三点星火路线复用同一套规则，沿用原局时钟。若另比“独立计时的关内隐藏场景”，原作为 1、喵版为 0，差 1。双方都存在关内探索，不能把每扇门都计成一关。

### 冒险单列

| 冒险内容 | 原作 | 喵版 | 喵版少 |
| --- | ---: | ---: | ---: |
| 独立冒险线路 | 3 | 1 | **2 条** |
| 战斗章节 | 17 | 4 | **13 章** |
| 独立集市场景 | 1 | 0 | **1 处** |

[原作三条本体冒险](https://justgameguides.com/game/vampire-survivors/adventures)分别含 6、6、5 个战斗关。[Planar Bazaar](https://en.seinanities.com/2026/06/vampire-survivors-adventure-mode-guide.html)是另计的集市场景，因此目录会出现 18 条冒险场景记录。喵版[猫邮冒险](src/voyage.js#L6)有 4 个复用现有地图的战斗章节，邮票补给位于菜单。冒险章节和商店均不加进前面的地图差额。

**交叉核数**。先取 [1.17 前的分类汇总](https://justgameguides.com/game/vampire-survivors/stages)，核到 5 张常规、7 张奖励、9 张挑战、2 张特殊和 1 张隐藏关。再核对 [1.17 更新](https://steamdb.info/patchnotes/27402167/)与 [NightmareFTW 关卡目录](https://nightmareftw.github.io/games/vampire-survivors/stages.html)。其 [12 月 23 日分类数据](https://nightmareftw.github.io/data/vampire-survivors/stages.json)筛出本体 43 条，剔除 18 条冒险记录后余 25 条，按关卡类型分组得到上表。较易混淆的 [The Coop](https://justgameguides.com/game/vampire-survivors/stages/the-coop) 和 [The Lycaeum](https://justgameguides.com/game/vampire-survivors/stages/the-lycaeum) 都归奖励。喵版逐项核对[地图表](src/data.js#L20)、[选图页](src/menus.js#L165)与[开放条件](src/recruitment.js#L75)。

## 还没有对应玩法的项目

下列各项按玩家能否触发相应操作或结果判断。已存在的相关入口也列在右侧，方便复查。

| 缺项 | 原作可做的事 | 喵版现状与证据 |
| --- | --- | --- |
| 全局快进 | [在局内换挡](https://steamdb.info/patchnotes/18055642/)，与选图倍速并存 | 仅有选图加速。详见上面的倍速实测 |
| 单人队伍 Party Mode | 同一位玩家一次带最多 4 名角色，靠专门遗物开放。[1.14 本体更新](https://steamdb.info/patchnotes/20562880/) | 只选 1 只队长。救援伙伴共用跟随射击，提供一次伙伴赐福，没有各自的完整武器和成长选择。[救援](src/rewards.js#L175) · [伙伴攻击](src/attacks.js#L324) |
| 整局随机升级与快速开始 | [自动选择升级](https://steamdb.info/patchnotes/13567372/)，解锁后可[在局内切换](https://store.steampowered.com/news/app/1794680/view/693137145499484494)。[快速开始](https://steamdb.info/patchnotes/24926490/)可顾及尚未完成的解锁 | [自动选项](src/rewards.js#L53)只管满级突破。大厅自动演示不计入正式进度。[开局](src/main.js#L152) |
| 多条进化路线 | 允许无饰品连续进化、双满级饰品、联合另需被动、可循环换形的武器。[进化分类](https://teemo.dev/game-design/vampire-survivors/systems/weapons-and-evolutions-reference/) · [循环换形](https://store.steampowered.com/news/app/1794680/view/693137145499484494) | [普通进化](src/forge.js#L16)统一为满级武器加任意等级配对饰品。合铸统一为进化主武器加 5 级副武器 |
| 多类自选道具 | 有选择基础武器、进化武器和额外被动的不同道具。[选择器与赠礼](https://hypegeiger.com/vampire-survivors/weapons/) | [彩箱](src/rewards.js#L107)首次可额外添基础武器，之后定向强化。没有独立的进化武器选择箱和饰品选择器 |
| 走位改变开火方式 | 有武器在移动时布置攻击，停步后按朝向发射。[走位武器示例](https://vgkami.com/vampire-survivors-how-to-unlock-shadow-pinion-and-what-it-does/) | [施放入口](src/attacks.js#L308)统一先找附近敌人或死神。天赋能响应跑动和静止，但没有这类蓄留与释放的连续动作 |
| 独立衍生攻击 | 部分卡牌可生成与原武器并存、独立结算的对应攻击。[Counterpart 分类](https://hypegeiger.com/vampire-survivors/weapons/) | [专精和回声](src/attacks.js)会增加招式或重复出招，伤害仍记在原武器上。没有单独的对应武器体系 |
| 灯具抽牌与特殊遭遇 | [1.15 本体更新](https://store.steampowered.com/news/app/1794680/view/693137145499484494)把 Survarot 卡牌加入灯具奖励，还加入会暂停关卡计时并替换敌潮的特殊战斗 | [灯笼](src/exploration.js#L221)只给物资、钱和彩箱。[首领调度](src/horde.js#L155)继续使用关卡时钟 |
| Gold Finger 限时挑战 | [限时无敌、强化、击杀计数和分档领奖](https://steamdb.info/patchnotes/11449764/) | [招财](src/run.js#L311)靠捡钱延时，[连击](src/run.js#L250)可临时增伤，二者都没有独立限时评级 |
| 收集神器后的终局路线 | [收集指定神器后开放特殊终局场景](https://steamdb.info/patchnotes/9763749/)，关联反转、无尽和最终挑战 | [地图表](src/data.js#L20)与[解锁判定](src/recruitment.js#L75)没有独立终局关。三钟服务于当前一局的死神战 |
| 冒险升阶和跨章购武 | [冒险通关后可重置升阶、分配点数，买到的武器可进入整条冒险的升级池](https://poncle.games/adventures-faq) | [猫邮冒险](src/voyage.js)可重玩四章，武器随章节给定，邮票仅买四类补给。没有升阶或购买武器扩充后续池子的流程 |
| 局内图鉴与显示选项 | [升级时打开进化手册、把过大投射物移至后景](https://steamdb.info/patchnotes/27402167/)，还可[选择关卡音乐](https://poncle.games/ante-chamber-faq) | [升级界面](src/panels.js#L70)显示单项搭配，完整图鉴在局外。[设置](src/progress.js#L44)有音乐、音效、伤害数字、震动和精简特效开关 |

## 已有，但触发条件或结果不同

### 构筑与成长

| 主题 | 原作规则 | 喵版差异 |
| --- | --- | --- |
| 选牌和经验 | [物品稀有度、已持有装备、等级和幸运共同影响候选](https://teemo.dev/game-design/vampire-survivors/systems/weapons-and-evolutions-reference/)，升级经验有分段门槛 | [选牌](src/rewards.js#L9)按是否已持有、类别和搭配加权，开局优先新武器。连续经验公式没有相同的阶段跳变 |
| 经验晶石 | 大量掉落时，多余经验可合并到高价值晶石中。[玩家观测](https://steamcommunity.com/app/1794680/discussions/0/724650931393750279/) | [拾取逻辑](src/run.js#L346)还会主动把远处的经验和货币重新放到玩家附近。因此往回走捡漏的收益不同 |
| 宝箱与进化时点 | [普通宝箱常见 1、3、5 件](https://teemo.dev/game-design/vampire-survivors/systems/weapons-and-evolutions-reference/)。可否进化受地图、掉箱敌人和生成时点影响，另有卡牌箱和暗箱。具备相应遗物时银色能提示进化资格 | [喵版宝箱](src/rewards.js#L120)为 1、2、3 件。普通精英银箱不能进化，首领、守卫、接力和宝库金箱可进化。每件重新判定，同箱可连续进化多把。玩家按原作颜色找箱会选错 |
| 突破 | 取得[大福音后可按局开关](https://holdtoreset.com/where-to-find-the-great-gospel-in-vampire-survivors/)，不同武器可突破的属性有区别。[进化后层数的玩家记录](https://steamcommunity.com/app/1794680/discussions/0/3777993814853847356/)指出通常会清空 | [候选耗尽](src/rewards.js#L29)即可突破，始终开启，自动分配单独控制。进化保留突破，[合铸](src/forge.js#L36)还会合并两把武器的层数和强化。原作继承规则未对所有武器逐一验证 |
| 卡牌 | [22 张普通奥秘](https://steamdb.info/patchnotes/15393133/)和 15 张暗黑奥秘，共 [37 张](https://runandretry.com/vampire-survivors/arcanas/)。开局选牌，常见追加来源是 [11 和 21 分钟首领的宝箱](https://steamdb.info/patchnotes/8546105/)。可[随机首牌或关闭](https://steamdb.info/patchnotes/8614564/)，特殊牌还可改写经验、生命和货币关系 | [8 支开局签](src/collection.js#L15)和 [8 个局内星象](src/data.js#L40)为两套池子。星象在 [10 和 20 分钟直接弹出](src/exploration.js#L212)，预言水晶另给一次机会。空手出发仍会触发星象 |
| 放逐与跨局排除 | [排除能力逐步开放](https://steamdb.info/patchnotes/10008598/)，封掉的场景物品会转换为钱币。还有[保留操作次数的强化](https://steamdb.info/patchnotes/20562880/)及[地面拾取解除放逐](https://store.steampowered.com/news/app/1794680/view/693137145499484494) | [工坊](src/collection.js#L62)从新档可排除，各类至少留一件。随机补给会从过滤后的池子抽取，固定补给才会折钱。[局内封印](src/rewards.js#L206)只接受未持有装备，地面同名饰品随即失效 |
| 角色与永久成长 | 有[角色专属解锁](https://www.gamepur.com/guides/how-to-unlock-each-character-in-vampire-survivors)、棺材、特殊击杀和[随机永久属性强化](https://teemo.dev/game-design/vampire-survivors/systems/passive-items-reference/) | [173 只猫](src/cats.js)中大橘免费，其他 172 只走[分批购买](src/recruitment.js#L9)。6 条秘密仅提前开放购买，另有 9 项公共强化。珍珠是可退款的三项定向养成，各 12 级封顶 |
| 属性与商人 | [诅咒、魅力、贪婪等属性](https://teemo.dev/game-design/vampire-survivors/systems/passive-items-reference/)可影响敌潮或货币。商人可出售稀有武器、金蛋和特殊服务 | [喵版属性](src/data.js#L90)缺少这些独立成长维度。[旅行狸商](src/exploration.js#L98)每轮四件固定补给，使用本局鱼干。能购复活，但无稀有武器、金蛋或奥秘交易 |

### 地图、终局与模式

| 主题 | 原作规则 | 喵版差异 |
| --- | --- | --- |
| 地图数量和通路 | [1.17.129 目录](https://runandretry.com/vampire-survivors/stages/)列出 26 个本体场景，包含特殊区域和事件场景，不能全算成选图卡。含 5 张常规关，后续常规关按前一关达到的等级开放。[关卡规则](https://teemo.dev/game-design/vampire-survivors/systems/stages-and-enemies-reference/) | [8 张可选图](src/data.js#L20)为 4 常规、2 奖励、2 挑战。常规图依次要求上一关通关。4 间密室使用相同的三点星火玩法，4 章冒险复用地图，均未重复计为新选图卡 |
| 地形和敌潮 | 有[横向长廊、纵向高塔](https://www.news.mandatory.gg/en/how-to-block-vampire-cards-on-vivors/)、混合波次、首领连续战、禁止常规掉落的关卡，以及[转盘开路](https://steamdb.info/patchnotes/20562880/)等关卡机制 | [场景](src/scenery.js#L89)以重复铺设的地面和装饰为主，[移动](src/run.js#L139)不受建筑阻挡。各图有不同敌种、天气和目标，但[主要首领时间表](src/horde.js#L153)共享，缺少狭道、门禁和整关换规则的玩法 |
| 奖励图结尾 | [奖励关有多种时长和结局](https://teemo.dev/game-design/vampire-survivors/systems/stages-and-enemies-reference/)。例如 Moongolow 在符合条件时能转入隐藏路线，普通重玩也会出现追击 | 两张奖励关都为 15 分钟，未开无尽时[到时直接结算](src/horde.js#L128)。挑战关再查点灯或击杀数。没有从奖励关进入限时隐藏关的转场 |
| 死神与终结 | [典型限时关](https://teemo.dev/game-design/vampire-survivors/systems/stages-and-enemies-reference/)到时完成，之后通常每分钟再出现一名死神。携带特定进化装备击杀才会触发白手终结与额外奖励。[不同击杀方式](https://steamcommunity.com/app/1794680/discussions/0/4634862193089814952/) | [常规关](src/horde.js#L128)到时只召唤一名死神，三钟直接削弱它。死神出现后停止常规调度，击杀即[固定胜利结算](src/run.js#L280)，并给珍珠、装扮和提前招募线索 |
| 无尽 | [同图循环、跳过死神、逐轮加压](https://steamdb.info/patchnotes/9763749/)。还调整承伤上限和商店货品 | **同图循环正确**。[换轮](src/run.js#L101)保留构筑和探索，商店[按原清单补货](src/exploration.js#L42)。敌人生命、移速、伤害和生成压力的增长方式不同，部分倍率封顶。[受击计算](src/run.js#L167)没有逐轮改变玩家单次承伤上限 |
| 镜像与奇遇 | [反转模式](https://steamdb.info/patchnotes/9763749/)有随时间增长的敌人强化、幸运加成和额外商品。[随机事件](https://steamdb.info/patchnotes/11449764/)通过按分钟运行的转盘结算，幸运影响结果 | 镜像左右翻转地形和地标，敌人生命与结算收益使用固定增益。喵版[奇遇](src/exploration.js#L236)在五类事件中不定时抽取，不连续重复，未读取幸运 |
| 神器与功能开放 | [神器](https://primagames.com/gaming/how-to-unlock-all-relics-in-vampire-survivors)分别开放地图、图鉴、商人、秘密、卡牌、突破和部分模式，部分角色的变身还会进化初始武器 | 喵版 8 件神器提供被动与部分功能。地图、商人和基础图鉴直接可用。[五项模式](src/progress.js#L41)统一首通常规关后开放。[白狐面具](src/collection.js#L39)对所有猫通用，按初始武器分成三类守护兽 |
| 冒险与主存档 | [开发者 FAQ](https://poncle.games/adventures-faq)说明冒险可继承部分遗物、模式，通关也可回馈主进度 | 喵版的独立暂存已实现。冒险从[新档配置](src/main.js#L163)开始，末章借用装备。奖励只进入[冒险账本](src/voyage.js#L69)，不回流夜巡 |
| 秘密、收藏与辅助 | [秘密菜单和口令](https://www.gamesradar.com/vampire-survivors-cheats/)能涉及多种解锁。1.17 还加入了[新手菜单提示及播报功能](https://steamdb.info/patchnotes/27402167/) | [六条口令](src/collection.js#L93)各关联一只猫，仍受地图和付款条件限制。已有基础说明和战场提示，缺少跨系统口令解锁与独立播报功能 |

## 喵版本身的边界情况

这些结果来自当前代码，是否调整应依据本作的设计意图。

| 可复测的情况 | 观察结果 | 影响 |
| --- | --- | --- |
| 新档把公共池的 3 把武器和 4 件饰品都升满 | [选牌](src/rewards.js#L29)已经给出突破，第四武器栏仍空着 | 玩家可能误以为第四栏失效。未开放的武器无法填满该栏，专属初始武器另算 |
| 霜钟星台先靠近三座塔，再开始击杀 | 固定同一关卡进度时，三名守卫接触伤害为 23、23、23。每次先击杀再唤醒下一名则为 23、26、29 | [守卫只在生成时读取击杀数](src/exploration.js#L191)，提前唤醒能绕过后续强化。地图说明看起来像每次击杀都会强化剩余守卫 |
| 第一张常规图敲齐三钟，对比普通与狂潮叠镜像 | 两种设置下死神的生命、移动速度和伤害完全相同 | [三钟分支](src/horde.js#L139)直接覆盖生成时的模式增益。普通敌人仍受模式影响 |
| 把同名地面饰品放逐，再打开地图 | 该饰品被标记为已完成，即使玩家没拾取 | [放逐逻辑](src/rewards.js#L206)把“已排除”和“已探索”合并。无法从地面重新取得，也可能误读图标 |
| 装备可进化，拾取多件金箱 | 在确保三件掉落、三把武器均满足进化条件的受控场景中，一个宝箱连续完成三次进化 | [金箱](src/rewards.js#L120)逐件重新判断配方，第一只高阶箱就能显著改变强度 |

## 核对方式和优先级

- 读取真实装备目录、角色表、升级、宝箱、商人、敌潮、结算和暂存路径。检查独立存档中五项模式的开放条件，查看 Chrome 战斗、暂停和升级界面的可用按钮。
- 使用 Node 固定输入对比四种计时组合，检查 8 张地图到时分支、常规关过时追击、原图无尽换轮及星象触发。在 600 次普通精英银箱抽样中观察到 1、2、3 件三种结果。子代理另作独立抽样。
- 部分边界检查直接设置关卡时间、装备、幸运或角色位置。以上用于确认触发逻辑，不用于估算自然掉率、通关率或原作的平衡难度。资料库分类存在差异，没有把收录行数当作玩家实际可抽取的总数。
- **优先看三处**。第一是局内快进与选图时钟的区别。第二是升级栏位、宝箱来源、配方和卡牌如何共同改变一局构筑。第三是地图几何、分图解锁、终局和无尽如何衔接。单纯增加装备名录不能消除这些体验差异。
