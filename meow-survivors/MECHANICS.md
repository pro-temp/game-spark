# 《喵喵幸存者》玩法对照

本表覆盖上轮列出的单人玩法。打开[游戏说明](README.md)可以按装备、关卡和模式查条件。多人合作未加入。资料列保留前次对照时查阅的来源，范围限于《吸血鬼幸存者》本体与免费功能。这里按玩法类别对照，猫咪、配方、场景、剧情和数值均采用本作设计。

## 角色与长期进度

| 主题 | 《喵喵幸存者》的实现与入口 | 参考资料 |
| --- | --- | --- |
| 角色购买 | [173 只猫](src/cats.js)中大橘免费，其余按[地图、时间和首通](src/recruitment.js)开放购买。密室探索、守卫和死神提供额外的提前认识途径，仍需要对应地图和小鱼干。 | [角色获取资料](https://www.gamepur.com/guides/how-to-unlock-each-character-in-vampire-survivors) |
| 装备开放 | 「工坊 → 装备」显示[24 件装备](src/collection.js)的开放条件和进度。初始 3 把武器、4 件饰品，结算后按战绩扩充。每只猫可携带自己的初始武器。 | [原作成就](https://steamcommunity.com/stats/1794680/achievements)、[装备开放说明](https://daynglsgameguides.com/2024/08/28/vampire-survivors-trophy-guide-roadmap/) |
| 永久养成 | 猫窝强化全员共享。「选猫 → 养成」能用珍珠单独培养当前猫的爪力、体魄和步幅。重置仅退回这只猫使用的珍珠。 | [原作金蛋说明](https://progameguides.com/vampire-survivors/what-is-a-golden-egg-in-vampire-survivors-and-how-to-unlock-them/) |
| 排除选项 | 工坊可跨局排除装备和场景补给，也可恢复。升级选牌仍可刷新、跳过或本局封印。新开局时确定候选范围，继续暂存时保留原范围。 | [开发者更新记录](https://steamdb.info/patchnotes/10008598/) |
| 收藏与秘密 | 「工坊 → 秘密」有 6 条线索和口令输入框，图鉴可回看配方、战绩、神器和猫咪。普通和隐藏路线共用购买记录。 | [神器与秘密功能](https://primagames.com/gaming/how-to-unlock-all-relics-in-vampire-survivors) |

## 局内构筑与探索

| 主题 | 《喵喵幸存者》的实现与入口 | 参考资料 |
| --- | --- | --- |
| 战斗与升级 | 只需[移动](src/input.js)和选强化。武器与救援伙伴[自动瞄准和攻击](src/attacks.js)。 | 基础操作 |
| 进化与宝箱 | [金箱和银箱](src/rewards.js)分开判定，普通精英银箱只强化。金箱支持 12 组进化、3 组[双武器合铸](src/forge.js)和 3 组保留原武器的赠礼。特殊配方可以放弃。 | [进化类别](https://primagames.com/tips/vampire-survivors-weapon-evolution-chart)、[宝箱差异](https://xpguides.com/guides/vampire-survivors-evolutions/) |
| 满级突破 | 每把武器按招式提供伤害、范围、速度、数量、攻击频率中的适用项。支持指定强化和自动分配，暂停页显示各项层数。 | [突破说明](https://primagames.com/tips/how-to-limit-break-in-vampire-survivors) |
| 星象与卡牌 | 工坊或出发设置可选 4 支晴签与 4 支夜签，按战绩逐步开放。夜签附带代价。开局签与局内星象、伙伴能力可以同时生效。 | [开发者卡牌说明](https://steamdb.info/patchnotes/8546105/)、[暗黑奥秘](https://primagames.com/tips/how-to-unlock-darkanas-in-vampire-survivors) |
| 地图与神器 | [8 件神器](src/exploration.js)分布在四张常规地图。猫耳罗盘开放武器栏上限，星轨天仪开放第 5 栏，招财神像开放装扮，白狐面具触发 3 类守护兽变身。地图、商人和基础图鉴从新档就可以用。 | [神器功能说明](https://primagames.com/gaming/how-to-unlock-all-relics-in-vampire-survivors) |
| 场景互动 | [悬空灯笼](src/view.js)可被自动攻击打碎。金鱼袋触发限时招财，拾金延时。彩箱可自选武器或强化。纸箱暗门通往三点星火密室。 | [光源掉落](https://vgkami.com/faq/vampire-survivors-what-does-luck-do/)、[淘金状态](https://primagames.com/tips/how-to-unlock-the-xv-disco-of-gold-arcana-achievement-in-vampire-survivors)、[自选武器箱](https://primagames.com/tips/how-to-unlock-super-candybox-ii-turbo-in-vampire-survivors-0-11-302) |

## 地图、结算和模式

| 主题 | 《喵喵幸存者》的实现与入口 | 参考资料 |
| --- | --- | --- |
| 关卡类型 | [8 张地图](src/data.js)包括 4 张常规、2 张奖励和 2 张挑战。千灯栈桥需要依次点亮 6 盏灯，霜钟星台需要击败 3 位守卫。每张常规地图各有一处密室。 | [关卡类别](https://primagames.com/tips/how-to-unlock-all-stages-and-modes-in-vampire-survivors-answered-explained) |
| 到时追击 | 常规关 30 分钟后[子夜死神登场](src/horde.js)，三钟共鸣会削弱它。击败后出现日出结算、朝阳冠、额外珍珠与秘密线索。奖励关和挑战关到时检查各自条件。 | [原作终局资料](https://primagames.com/gaming/how-to-defeat-red-death-in-vampire-survivors) |
| 无尽 | [到时原图循环](src/run.js)，跳过死神，保留构筑与常规关探索。重复首领和敌潮时刻表，敌人的生命、移速、伤害与密度逐轮增加。商人重新进货，挑战目标逐轮重置。 | [开发者 1.0 更新记录](https://steamdb.info/patchnotes/9763749/) |
| 模式组合 | 首通常规关后在「选图 → 出发设置」组合狂潮、无尽、加速、镜像和奇遇。加速只推进关卡时钟，镜像不对调方向键，奇遇包含 5 类随机事件。 | [模式说明](https://www.bluestacks.com/blog/game-guides/vampire-survivors/vps-stages-guide-en.html)、[随机事件](https://primagames.com/tips/how-to-unlock-trisection-and-chaos-rosalia-relics-and-the-map-of-astral-stair-in-vampire-survivors) |
| 冒险 | 首页「冒险」进入[猫邮冒险](src/voyage.js)。4 位指定队长、4 个章节目标、独立装备池和邮票商店。[夜巡和冒险分别暂存](src/main.js)，可以同时保留一局。 | [官方冒险说明](https://poncle.games/adventures-faq) |
| 合作 | 按本轮范围保留单人游戏。救出伙伴后由游戏控制跟随射击。 | [官方本地合作说明](https://poncle.games/coop-faq)、[官方在线合作说明](https://poncle.games/vs-online-faq) |

## 验证范围

- 在隔离存档中检查 44 批猫咪、172 只购买边界、装备及开局签条件、长期排除、单猫养成、口令和旧版暂存迁移。
- 用固定步长模拟实际战斗，持续到第 60 分 01 秒，检查两次无尽换轮、12 次首领登场与构筑保留。另测不同地图的时限、挑战成功和失败、普通关追击及击败死神后的奖励。
- 在离线 Chrome 中检查选猫、工坊、冒险、地图、变身、密室、开箱、突破、结算和两份暂存。手机尺寸由浏览器模拟。边界场景也使用预置的局内状态复测。
