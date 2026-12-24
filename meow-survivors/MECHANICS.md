# 《喵喵幸存者》单人玩法更新对照

[扩充前复核](SOLO-AUDIT.md)记录旧版本 `f05460f` 的差距、资料来源和计数方式。下表对应本次实现。玩家入口、解锁顺序和操作见[玩法说明](README.md)。范围是单人玩法，沿用猫咪世界自己的武器效果、地图、剧情、关卡节奏与数值。

## 可玩内容核数

| 类别 | 复核前 | 本次 | 统计规则 |
| --- | ---: | ---: | --- |
| 常规 / 奖励 / 挑战 | 4 / 2 / 2 | 5 / 8 / 9 | 共 22 张常驻选图卡 |
| 特殊 / 隐藏 | 0 / 0 | 2 / 1 | 含条件选图共 25 张，入口随进度出现或隐藏 |
| 独立计时的关内区域 | 0 | 1 | 镜下金库从镜像星灯宝库进入 |
| 冒险线路 / 战斗章 / 集市 | 1 / 4 / 0 | 3 / 17 / 1 | 不加入选图计数 |
| 基础武器 / 鱼群分支 | 12 / 0 | 43 / 6 | 合计 49，鱼篓本身不计 |
| 进化 / 合铸 / 独立赠礼 | 12 / 3 / 0 | 37 / 3 / 2 | 进化含 5 个变身形态。独立赠礼保留原武器 |
| 常规饰品 / 特殊系列 | 12 / 0 | 19 / 5 | 共 24，最后一项含母项和四种面具 |
| 星牌 | 两组各 8 | 22 晴 + 15 暗 | 同一牌库，独立于灯影牌和救援能力 |
| 常规栏位 | 4 + 4 | 6 + 6 | 默认六武器、六饰品。地面、自选与赠礼可额外携带 |

装备定义在[基础目录](src/data.js)和[扩展目录](src/arsenal.js)。[攻击模拟](src/attacks.js)、[新武器招式](src/moves.js)和[合铸与突破](src/forge.js)分别处理命中、弹道与配方。二段进化的点星笔和万里星河卷各计一种，七种影子攻击另计。

## 对应操作和结果

| 主题 | 实现 | 复核时的参考资料 |
| --- | --- | --- |
| 角色购买 | [角色与招募](src/recruitment.js)共 173 只。新档只拥有大橘。普通资格看地图、时间或通关。六只开放藏猫箱、守卫、终夜战或口令路线，另四只看指定伙伴获胜记录。每只都要开放对应地图并付款。旧版已获得的购买资格保留。 | [角色获取资料](https://www.gamepur.com/guides/how-to-unlock-each-character-in-vampire-survivors) |
| 装备开放 | [工坊](src/collection.js)按战绩逐项开放装备，初始 3 把武器、4 件饰品。每把基础武器都有至少一只猫可作为初始武器携带。特殊位置与选择器另计。 | [原作成就](https://steamcommunity.com/stats/1794680/achievements)、[装备开放说明](https://daynglsgameguides.com/2024/08/28/vampire-survivors-trophy-guide-roadmap/) |
| 永久养成 | 猫窝有 16 类全员强化。可在工坊给单猫分配珍珠、换装或随机强化。随机属性可退还，买入和退款均影响下次开局。狸商出售星砂珍珠、稀有武器和星牌。 | [原作金蛋说明](https://progameguides.com/vampire-survivors/what-is-a-golden-egg-in-vampire-survivors-and-how-to-unlock-them/) |
| 排除选项 | 旅途年鉴按收集和强化开放排除名额。被排除的固定与随机场景物品折成小鱼干。本局可封印已持有的装备，未拾取的地面饰品仍可追踪，拾取时解封。用余裕强化保留未用的刷新次数。 | [开发者更新记录](https://steamdb.info/patchnotes/10008598/) |
| 收藏与秘密 | 折叠街图、夜行手札、爪印密笺等神器分别开放地图、图鉴和口令。口令覆盖角色、关卡、武器、饰品和神器。设置可切换引导、中文语音、投射物后景及已有配乐。 | [神器与秘密功能](https://primagames.com/gaming/how-to-unlock-all-relics-in-vampire-survivors) |
| 战斗与升级 | 自动出招，只靠走位控制。丝带卷移动布线、停步发射。等级门槛分段，稀有度、幸运、持有情况、等级和搭配共同影响候选。散落经验在地面原位置合并。[普通升级、随机升级与选箱](src/rewards.js)使用同一套装备规则。 | 基础操作 |
| 进化与宝箱 | 根据敌人生成时点和关卡决定进化资格。普通箱 1、3、5 件，每箱最多一次特殊配方。银光镜提示可进化的宝箱。另有星牌箱、暗箱和四类自选道具。配方覆盖两件满级饰品、无饰品二段进化、合铸附加材料、独立赠礼与变身联动。换季风车循环换形。 | [进化类别](https://primagames.com/tips/vampire-survivors-weapon-evolution-chart)、[宝箱差异](https://xpguides.com/guides/vampire-survivors-evolutions/) |
| 满级突破 | 破界铃解锁出发开关。普通候选用尽后，按武器提供不同突破项目。进化与合铸清零。可自动分配，也可关闭突破，选择回复或小鱼干。 | [突破说明](https://primagames.com/tips/how-to-limit-break-in-vampire-survivors) |
| 星象与卡牌 | 晴星牌 22 张、暗星牌 15 张。首牌可预选、开局自选或随机，整套可关闭。常规关第 11、21 分钟出现携牌精英，短关在时限的三分之一和三分之二出现。部分牌联动经验、生命和小鱼干。并影牌生成七种独立攻击，伤害分列。 | [开发者卡牌说明](https://steamdb.info/patchnotes/8546105/)、[暗黑奥秘](https://primagames.com/tips/how-to-unlock-darkanas-in-vampire-survivors) |
| 地图与神器 | [地图目录](src/routes.js)和[交互](src/exploration.js)分别管理分图解锁、神器、商人、密室、守卫和限时金库。常规图以前图等级或通关开放。镜像金库有独立时钟，风车庭院有隐蔽转场。 | [神器功能说明](https://primagames.com/gaming/how-to-unlock-all-relics-in-vampire-survivors) |
| 场景互动 | [地形](src/terrain.js)包含长廊、纵梯、迷宫、窑炉与可转动的栅栏。灯笼可掉灯影牌和金爪杯。金爪杯限时无敌并按击败数评级。特殊遭遇暂停关卡时钟并切换敌群。 | [光源掉落](https://vgkami.com/faq/vampire-survivors-what-does-luck-do/)、[淘金状态](https://primagames.com/tips/how-to-unlock-the-xv-disco-of-gold-arcana-achievement-in-vampire-survivors)、[自选武器箱](https://primagames.com/tips/how-to-unlock-super-candybox-ii-turbo-in-vampire-survivors-0-11-302) |
| 关卡类型 | 常规、奖励、挑战、特殊、隐藏五组。持续 15、18、20 或 30 分钟，也有按目标提前完成的隐藏流程。含混合波次、连续首领战、关闭普通掉落和顺序解谜。冒险、镜像和关内区域分开计算。 | [关卡类别](https://primagames.com/tips/how-to-unlock-all-stages-and-modes-in-vampire-survivors-answered-explained) |
| 到时追击 | 常规关到时已通关，子夜死神每分钟增援。三钟按比例削弱追兵，保留模式倍率。普通击杀可继续，携带终夜日冕或终夜海啸击杀触发黎明与额外珍珠。部分奖励关也有追猎。 | [原作终局资料](https://primagames.com/gaming/how-to-defeat-red-death-in-vampire-survivors) |
| 无尽 | 收集五件信物进入晨曦剧场，带回衔尾扣开启无尽。保留地图、装备和探索，换轮跳过死神并重做挑战，敌人逐轮增加耐久、速度、伤害和生成压力。玩家单次承伤上限下降，狸商补货并出售轮回符。 | [开发者 1.0 更新记录](https://steamdb.info/patchnotes/9763749/) |
| 模式组合 | 局内快进 1×、1.5×、2× 可与选图加速叠加。狂潮按图开放。镜像旋转地形，敌人逐分钟增强，幸运和商店货品也会改变。奇遇每分钟按幸运转动转盘。 | [模式说明](https://www.bluestacks.com/blog/game-guides/vampire-survivors/vps-stages-guide-en.html)、[随机事件](https://primagames.com/tips/how-to-unlock-trisection-and-chaos-rosalia-relics-and-the-map-of-astral-stair-in-vampire-survivors) |
| 冒险 | [三条邮路](src/voyage.js)各 6、6、5 章，继承部分神器和模式。星桥集市购武影响同线路各章，邮票和补给跨线共享。整条邮路首通回礼，重启升阶可分配点数。夜巡与冒险分别暂存。 | [官方冒险说明](https://poncle.games/adventures-faq) |
| 合作 | 按需求排除多人合作。取得四爪印后，[单人编队](src/party.js)可带最多四只自有猫，共用移动输入、各自拥有天赋、生命和装备，轮流开箱。纸箱救援仍然独立。 | [官方本地合作说明](https://poncle.games/coop-faq)、[官方在线合作说明](https://poncle.games/vs-online-faq) |

## 验证边界

- 在隔离档检查招募资格与购入、旧存档保留、升级池、37 种进化、合铸和赠礼、刷新与排除、选择箱、星牌、四猫暂存、特殊结算、冒险升阶。普通与镜像地图均检查出生点到目标的可达性。
- 用队员单独佩戴的装备核对晶石吸取、小鱼干收益、敌人生命和密度。检查队友贴近、救援、变身、倒下、暂存、重载及 40 秒归队前后的效果。
- 用固定步长运行战斗，覆盖新档、四猫、组合模式和超过 60 分钟的同图无尽。自动玩家通过移动、选牌和拾取，完成三条邮路全部 17 章。另用受控场景检查第 11、21 分钟的星牌精英、多名死神、金爪杯、超时追猎及镜像金库。三名冰塔守卫同时唤醒后，击杀仍会强化幸存者。
- 在风车庭院与月轮机关分别测试普通和镜像地图，共 2,000 次换向，检查转动后的救援箱、地图目标及掉落位置，确认追踪仍指向原对象。
- Chrome 离线检查界面、键盘、触控模拟、暂停和存档。对照 60 个显示帧，普通时钟下快进 1×、1.5×、2× 约推进 1、1.5、2 秒。打开选图加速后关卡时钟约推进 2、3、4 秒，战斗冷却保持 1、1.5、2 秒。
- 测试包含预设角色、时间、位置和物品的边界场景。没有在实体手机上验证，也没有人工打完 173 只猫与全部地图的每种组合。
