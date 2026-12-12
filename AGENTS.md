# Game Spark 协作指引

## 从目标项目开始

- 在根目录运行 `node tools/games.mjs list` 找游戏，再读目标目录的 `README.md`、局部指引和实际脚本。玩家口中的「尸潮突围」对应 [dead-rush](dead-rush/README.md)。
- 每个游戏有独立的源码、素材、依赖和发布入口。新增游戏用单独的顶层目录，并在[根说明](README.md)登记。共享改动先查所有调用方。并行时划分文件归属，避免两个进程同时生成同一个入口。
- [pv](pv/README.md) 存放宣传片。复拍会直接引用游戏模块并覆盖写出文件，常规游戏验证无需重拍。改动游戏渲染接口时检查 [shoot.js](pv/work/shoot.js)、[battle.js](pv/ascension/battle.js) 和 [cinema.js](pv/ascension/cinema.js) 等调用方。
- 迭代玩法、角色、特效或性能时可用 `$game-spark-iterate`。若当前工具没有加载本地技能，直接阅读[工作指引](.agents/skills/game-spark-iterate/SKILL.md)。

## 修改与交付

- 沿输入、状态、渲染、持久化和调用方追踪实际契约。保留有意义的空值和现有错误恢复。只为可达的失败增加保护、回退、重试或锁，避免无依据的可选链、空值合并、`any` 和空的 `catch`。有后端时，鉴权、幂等和一致性由服务端落实，界面负责基础校验与反馈。
- 直接修改源文件。对于 `dead-rush`，`index.html` 是构建产物，修改源码后从根目录执行 `npm --prefix dead-rush run build`。这会替换本地入口，已启动的局域网服务也会读到新版本。
- 使用项目现有检查。根目录的 `node tools/games.mjs check dead-rush` 只做静态检查。改动启动、路由、构建产物或包边界时，覆盖受影响的入口。前端单元测试设施先约定范围。
- 完成已授权、可逆的工作。范围、权限或用户专属决定有待明确时，说明依据及可继续的部分。用用户的语言简明汇报结果、实际执行的验证、未验证项和影响使用的取舍。
