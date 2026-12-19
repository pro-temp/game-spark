// 喵堡齐射 · Sky Salvo
// {count} 保留加粗数字的位置，可随句子移动。

// 页面、加载提示、按钮和无障碍标签
export const page = {
  lang: 'zh-CN',
  title: '喵堡齐射 · Sky Salvo',
  battlefield: '拖动调整弹道，瞄准对面的城堡',
  speed: '切换飞行速度',
  map: '打开海图，选择关卡和模式',
  pauseTip: '暂停与设置 (Esc)',
  pause: '暂停与设置',
  buffs: '查看本局强化和上一轮战报',
  portTip: '喵港 · 永久升级 (B)',
  port: '喵港',
  surgeTip: '星潮 (S)',
  assistTip: '指针进入金色区时点按助战，也可按空格',
  assist: '指针进金区时点按',
  mount: '选择主炮',
  scout: '侦察航线',
  left: '向左侦察 (A)',
  right: '向右侦察 (D)',
  chart: '拖动小地图查看战场',
  chartTip: '拖动查看战场',
  ammo: '选择弹种',
  height: '高度',
  lower: '降低高度',
  raise: '提高高度',
  reach: '射程',
  shorten: '缩短射程',
  extend: '增加射程',
  forecast: '查看预计落点，再点返回炮台 (G)',
  fireTip: '发射 (空格)',
  fire: '发射',
  name: '喵堡齐射',
  loading: '准备出航…'
}

// 战场面板、开火和预估
export const hud = {
  island: number => `第 ${number} 岛`,
  level: number => `第 ${number} 关`,
  rank: level => `${level} 级城堡`,
  royal: '赤尾王堡',
  tutorial: '点「发射」让炮弹穿过 ×20 金门；飞出后再点助战条增伤。',
  active: skill => `${skill}已激活`,
  surge: '星潮', cancel: '取消', activate: '激活',
  surgeTip: (name, effect) => `${name} · ${effect} (S)`,
  enemy: '敌方', ally: '我方',
  round: number => `第 ${number} 轮`,
  encore: '还能再打', counter: '敌将还击',
  turn: side => `${side}回合`,
  wind: (strength, direction) => `风力 ${strength} ${direction}`,
  windNext: (strength, direction, next) => `风力 ${strength} ${direction} · 下轮 ${next}`,
  buffed: ammo => `${ammo}，已强化`,
  mastery: (count, goal) => `觉醒 ${count}/${goal}`,
  mount: (type, shots) => `${type} · ${shots} 炮`,
  manual: '逐炮 ⇄', automatic: '连开 ⇄',
  automaticTip: '切换为自动连开', manualTip: '每一炮单独瞄准',
  chooseBuff: '选强化', buffs: count => `强化 ${count}`,
  shot: number => `第 ${number} 炮`,
  strike: '重击', rapid: '连开', salvo: '齐射',
  stop: '停止巡航，接管航线', cruise: '巡航中 · 点按接管',
  lock: '锁定', rounds: count => `${count} 轮`,
  aim: '瞄准', aimed: (hits, total) => `${hits}/${total} 瞄准`,
  rock: '撞岩', near: '太近', far: '太远',
  forecast: aim => `${aim} · 约 {count} 发`,
  forecastTip: (hits, total) => `有 ${hits} / ${total} 条瞄准线能打到敌堡。数字是预计弹量，点一下看落点 (G)。`
}

// 飞行、助战和命中反馈
export const salvoText = {
  shots: '{count} 发',
  hits: count => `${count} 命中`,
  guard: '护盾格挡', assist: '爪印助攻',
  dust: count => `星砂 +${count}`,
  order: count => `委托达成 · 星砂 +${count}`,
  surgeReady: '星潮就绪', surgeGain: amount => `星潮 +${amount}`,
  rocks: count => `打碎 ${count} 格岩石`,
  gems: count => `引爆 ${count} 颗火晶`,
  islands: count => `打落 ${count} 座浮岛`,
  landed: (gun, count) => `${gun} · ${count} 炮命中`,
  enemy: (gun, ammo) => `敌方 · ${gun} × ${ammo}`,
  remaining: count => `还剩 ${count} 炮，可调整高度和射程`,
  encore: order => `乘胜连攻 · ${order}`,
  complete: '委托已完成', damage: value => `伤害 ${value}`,
  lucky: '三响 · ×1.5', bell: count => `招财铃 ${count}/3`,
  energy: percent => `星潮 ${percent}%`,
  block: '格挡', perfectBlock: '完美格挡', help: '助攻', perfectHelp: '完美助攻',
  shield: amount => `护盾 +${amount}`, full: '护盾已满',
  perfectPower: '威力 +25% · 鱼币 +8', power: '威力 +8%',
  whale: '巨鲸补刀', eclipse: '日蚀终结', thunder: '落雷追击', paw: '金爪追击',
  weak: '弱点击破 · 威力 ×1.85', rewind: '时光重演', charging: '蓄力'
}

// 开发版战场
export const training = {
  title: name => `${name} · 开发版`,
  reset: '重置并切换试射场', change: '换图', fort: '训练堡', loadout: '配装'
}

// 行动提示
export const notices = {
  selected: ammo => `已选中${ammo}`,
  available: ammo => `点下方${ammo}即可使用`,
  received: (card, tip) => `获得「${card}」· ${tip}`,
  equipped: gun => `已换装「${gun}」`,
  acquired: card => `获得「${card}」`,
  conquest: (island, dust, coins) => `第 ${island} 岛夺取 · 星砂 +${dust} · 鱼币 +${coins}`,
  takeover: '已接管航线',
  cancelSurge: '已取消星潮，能量保留',
  manual: '每炮可单独瞄准', automatic: '剩余炮次将自动连开',
  catchUp: coins => `渔船返航 · 鱼币 +${coins}`,
  cooldown: (ammo, rounds) => `${ammo}还要冷却 ${rounds} 轮`,
  blocked: '岩层挡路，试试钻地弹或爆破弹',
  outOfRange: '当前射程难以穿过这扇门，请调整射程'
}

// 战场标记和飘字
export const combat = {
  warpDown: '传↓', warpUp: '传↑', enemy: '敌堡',
  weak: '弱点击破！', lucky: '三响招财！ ×1.5', bell: '招财铃 +12',
  shieldBreak: '破盾！', survive: '绝境保命', petal: '花盾 +6%',
  bonus: damage => `追击 ${damage}`,
  thunder: damage => `落雷 −${damage}`,
  paw: damage => `金爪 −${damage}`,
  shield: amount => `回盾 +${amount}`,
  combo: gates => `${gates} 连穿`
}

// 加载与存档提示
export const errors = {
  load: '载入失败，请使用新版浏览器重新打开。',
  decode: '音效解码失败', music: '配乐载入失败',
  read: '当前浏览器未能载入航海记录', save: '此浏览器暂不支持保存进度'
}

// 弹窗和公共操作
export const dialogText = {
  close: '关闭',
  storage: '浏览器未开启存储。进度只保留到当前页面关闭。',
  damage: '总伤害',
  back: '返回',
  map: '海图',
  pause: '暂停',
  retry: '重开',
  help: '玩法',
  radio: '调音台',
  resume: '继续战斗',
  confirm: '知道了',
  coin: '鱼币',
  dust: '星砂',
  book: '舰队图鉴',
  expedition: '星砂远征'
}

// 喵港、王旗和星潮
export const portText = {
  catch: coins => `返航 +${coins}`,
  last: coins => `上轮 +${coins}`,
  upgrade: '喵港升级',
  flags: '六海王旗',
  lower: '收旗',
  raise: '升旗',
  maxStars: '满星',
  improve: cost => `升星 ${cost}`,
  unlock: (level, island) => `通关战役 ${level} 或远征 ${island} 岛`,
  oneFlag: '单人模式同时只能装备 1 面王旗',
  turns: '齐射轮数',
  surges: '星潮爆发',
  chain: '最高连穿',
  perfect: salvoText.perfectHelp,
  title: '白爪喵港',
  flag: '王旗',
  fish: coins => `返航 +${coins} 鱼币 · `,
  rate: coins => `渔船每 3 分钟带回 ${coins} 鱼币（最多存 4 小时）`,
  fishLocked: '通关战役第 1 关即可派出离线捕鱼船',
  max: '满级',
  book: (found, total) => `图鉴 ${found}/${total} ›`,
  bells: count => `设施显示升级后的累计加成 · 招财铃已响 ${count}/3 次（第 3 响伤害 +50%）`,
  skill: '星潮大招',
  charge: '穿门、命中敌堡或破岩均可充能；满 100 点即可激活星潮，开火时消耗、整轮有效。',
  cancel: '取消激活',
  activate: skill => `激活 · ${skill}`
}

// 舰队图鉴
export const bookText = {
  used: rounds => `已用 ${rounds} 轮`,
  missing: '未收录',
  ready: '★ 已觉醒',
  progress: (count, goal) => `觉醒进度 ${count}/${goal}`,
  tile: (name, rounds) => `${name} · ${rounds} 轮`,
  ammo: (count, total) => `弹药 ${count} / ${total}`,
  wake: rounds => `常规弹用满 ${rounds} 轮即可永久觉醒`,
  guns: (count, total) => `主炮 ${count} / ${total}`,
  hit: '单人模式下命中敌堡或岩石即计 1 轮',
  unlocked: (ammo, skill) => `${ammo}觉醒 · ${skill}　›`,
  newFlag: name => `新王旗 · ${name}　›`
}

// 星砂远征和锻造
export const voyageText = {
  engine: (rank, power) => `引擎 Lv.${rank} · ×${power}`,
  limit: '已达本岛上限',
  power: '火力 ×1.25',
  locked: '过岛后解锁',
  upgrade: cost => `升级 · ${cost} 砂`,
  full: '已配齐',
  cargo: '补齐稀有装备',
  turn: '本轮限定',
  price: cost => `补给 · ${cost} 砂`,
  location: (zone, number) => `${zone} · 第 ${number} 岛`,
  rhythm: '普通岛可先连攻 2 轮再挨敌方反击；每第 5 岛为王堡，敌方每轮反击，但开局免费补齐稀有炮和稀有弹。',
  rewards: '破岩或命中敌堡均可赚星砂，完成委托额外 +16 砂。每前进 1 岛，敌堡血量提高 25%；升级引擎仅在远征生效。',
  cruiseTip: '自动巡航会代为配装、瞄准并开火，不花鱼币/星砂/星潮；随时点顶部海图接管。',
  cruise: '巡航到王堡',
  sail: name => `出航 · ${name}`,
  exit: orders => `出航会结束当前对局，失败可从本岛重试 · 已完成 ${orders} 次委托`
}

// 配装与选牌
export const draftText = {
  keys: ['Q', 'W', 'E', 'R'],
  shots: count => `${count} 炮`,
  power: (gun, factor) => `${gun} · 每颗威力 ×${factor}`,
  rare: (ammo, info) => `这轮可选${ammo}　${info}`,
  loadout: (ammo, count, extra) => `${ammo} · ${count} 发${extra}，同轮无论连开几炮只算 1 次冷却。`,
  wings: '（两座副炮各同步打一份）',
  round: (round, name) => `第 ${round} 轮 · ${name}`,
  order: label => `${label} · +16 砂`,
  cruise: '自动选装、瞄准和开火，不消耗星潮和货币',
  engine: (rank, dust, action) => `引擎 Lv.${rank}　星砂 ${dust}　${action} ›`,
  upgrade: '可升级',
  supply: '补给',
  choose: '选 1 张强化',
  weakness: hint => `弱点 · ${hint}（触发后伤害 ×1.85）`,
  calm: '无风',
  active: '已激活',
  redrawn: '已换牌',
  redraw: count => `换 ${count} 张`
}

// 战报和暂停
export const reportText = {
  round: (round, gun, ammo) => `第 ${round} 轮 · ${gun} × ${ammo}`,
  salvo: (number, total, hits, damage) => `第 ${number} 炮　${total} 发　${hits} 命中　${damage} 伤害`,
  damage: (shield, lost, mined) => `破盾 ${shield} · 伤血 ${lost} · 破岩 ${mined} 格`,
  inventory: '本局强化',
  supply: count => `本轮额外弹量 +${count} 发`,
  bore: '透岩钻头 · 本轮所有炮弹可穿透第 1 块岩石',
  empty: '暂无持续生效的强化',
  cap: names => `${names.map(name => '「' + name + '」').join('、')}的追加伤害合计每轮上限为敌堡满血的 8%。`,
  view: count => `齐射记录与强化 · ${count}`,
  paused: '已暂停',
  weak: (name, hint) => `王堡弱点 · ${name}：${hint}，触发后本轮后续伤害 ×1.85。`,
  objectives: rounds => `三星条件：${rounds} 轮内获胜，且己方剩余血量 ≥50%`,
  sound: '音效',
  music: '音乐',
  motion: '镜头动效'
}

// 音轨和署名，顺序对应音频设置
export const tracks = [
  ['跟随海域','自动切换'],
  ['Once Upon a Time','TAD'],
  ['Hope','MintoDog'],
  ['Determined Pursuit','Emma_MA']
]

// 调音台
export const radioText = {
  title: '船舱调音台',
  music: '配乐',
  license: '配乐与音效均来自 OpenGameArt · CC0',
  credits: 'Thimras、rubberduck、NenadSimic、Kenney、Kerzoven、artisticdude、JaggedStone、EZduzziteh',
  muted: '音效已静音，向右拖动音效滑块即可试听。',
  cannon: '试听开炮',
  impact: '试听爆炸'
}

// 玩法指南
export const guideText = {
  title: '玩法指南',
  limited: tier => `${tier} · 仅用 1 轮`,
  cooldown: rounds => `冷却 ${rounds} 轮`,
  ready: '无冷却',
  step1: '1　挑主炮与强化',
  tip1: '每轮选 1 张强化卡，不满意可免费换 1 次牌。第 1 关直接发射会自动赠送护盾。',
  step2: '2　点门瞄准，再调射程',
  tip2: '点击金门或绿门可快速对准高度；点「发射」上方预估条看落点（绿=命中、橙=撞岩、黄=打空）。',
  step3: '3　开火与时机助攻',
  tip3: '炮弹升空后，指针划入金色区时点按可增伤；敌方开火时点按可为己方加护盾。',
  ammo: '弹药怎么搭配？',
  ammoTip: '岩石挡路时，先用钻地弹或爆破弹开道，下轮换连珠弹/流星弹吃满倍率。拿到某弹药专属强化会立即解除其冷却。',
  gates: '功能门与水晶效果',
  gatesTip: '一发炮弹可连续穿过多个门叠加效果。橙色火晶可连锁引爆；击碎浮岛底部蓝晶可令整座浮岛坠落。',
  magazine: '弹量与炮型换算',
  base: '每种弹药有基础弹仓（常规上限 100 发），再按炮型比例装填到每炮（四舍五入）：',
  barrels: '单联：每炮取 40% 弹仓，单发威力 ×3。\n双联：每炮取 60% 弹仓，单发威力 ×1（如 50 发变 30+30；弹仓 +8 后变 35+35，共多 10 发）。\n三联：每炮取 80% 弹仓，单发威力 ×0.5。',
  pace: '切至「逐炮」可为每炮单独调路线；同轮无论连开几炮只算 1 次冷却。预估数字按主弹道估算，实际命中取决于散布与破岩进度。',
  durations: '强化时长与护盾规则',
  durationTip: '「本局有效」持续至本关结束；「1/2 层」最多叠加 2 次；「仅限本轮」下轮自动失效。',
  shield: '护盾优先抵挡伤害，加盾和回血百分比均按满血计算（护盾上限为满血 35%）。点「强化」可查已拿卡牌与上轮战报。',
  stars: '战役三星条件：获胜、达到目标轮数、剩余生命 ≥50%。',
  port: '助攻、喵港与星潮',
  assist: '单人每轮飞行可点 1 次助战条：己方命中金区伤害 +25%、鱼币 +8、能量 +6；敌方回合命中金区获 6.5% 护盾（错过金区也有保底奖励）。',
  surge: '赚鱼币可在喵港永久升级设施、切换星潮大招。能量满 100 可激活星潮（开火前可随时取消）。常规弹累计有效使用 5 轮即永久觉醒。',
  duel: '双人对决采用公平开局，不带入任何喵港加成。',
  voyage: '星砂远征与自动巡航',
  islands: '在海图进入无尽远征：普通岛可连攻 2 轮再挨反击；每 5 岛一组，第 4 岛是宝礁、第 5 岛是王堡。命中王堡弱点可令本轮后续伤害 ×1.85。',
  dust: '100 星砂升 1 级远征引擎（伤害 ×1.25，最多领先已破岛数 4 级）；65 星砂补齐本轮空缺的稀有炮与稀有弹。',
  cruise: '自动巡航会一路代打至王堡前，不消耗货币和星潮，随时点海图接管。战败保留全部星砂和鱼币，可在本岛重试。',
  rare: '稀有装备抽取概率',
  chance: '每轮发牌独立判定：第 4 炮位有 7.5% 概率出稀有炮（金色各 2%，彩色各 0.5%），第 6 弹位有 9% 概率出稀有弹（金色各 2.5%，彩色各 0.5%），均仅限本轮使用。远征王堡首轮必定补齐。',
  rank: '城堡等级说明',
  rankTip: '头像角标数字为城堡等级，仅由满血上限决定，掉血或加盾不会降级。',
  keys: '快捷键一览',
  shortcuts: 'Q / W / E / R 选炮　1–8 选强化　1–6 选弹药\n方向键调瞄准　A / D 移视角　G 看落点\nF 切换逐炮/连开　空格 发射 / 助攻 / 格挡\nB 打开喵港　S 激活/取消星潮　Esc 暂停/返回',
  initial: '初始'
}

// 海图
export const mapText = {
  record: count => `最高单轮 ${count} 发`,
  distant: '远星航线　13–24',
  near: '群岛航线　1–12',
  endless: island => `第 ${island} 岛 · 无尽`,
  duel: '同屏轮流出手',
  exit: '选择新航线会结束当前对局'
}

// 战役、双人对决和远征结算
export const resultText = {
  royal: '王堡陷落',
  island: '夺岛成功',
  defeat: '整备再战',
  max: '最多弹量',
  order: '★ 委托完成 · 已含 16 星砂',
  advance: '攻下本岛，航线进度已推进',
  retained: '已保留星砂和鱼币',
  nextIsland: name => `下一岛 · ${name}`,
  challenge: '再挑战',
  winner: team => `${team}获胜`,
  complete: '全海域通关',
  win: '攻城胜利',
  lost: '城堡失守',
  next: '下一关',
  restart: '再来一局',
  duel: round => `第 ${round} 轮决出胜负`,
  goals: rounds => `击破敌堡 · ${rounds} 轮内取胜 · 至少剩一半血`,
  rounds: '战斗轮数',
  shots: '发射总数',
  hits: '命中弹数',
  best: '单轮最多',
  loot: coins => `本局 +${coins} 鱼币`,
  replay: '重玩'
}

// 开发版试射配装
export const labText = {
  hint: '×50 · 三图无冷却',
  title: '试射配装',
  gun: '主炮',
  ammo: '弹药',
  card: '叠加强化',
  keep: '保持现有强化',
  stock: '弹仓',
  test: '训练弹量',
  real: '实战弹量',
  roll: '按实战抽取',
  apply: '应用',
  clear: '清空强化',
  inventory: '已装备'
}

// 战场和海图
export const zones = ['晴空群岛', '落日海湾', '极光海域', '绯樱列岛', '熔星裂海', '星环遗迹']
export const teams = ['白爪堡', '赤尾堡']

// 弹药
export const ammoText = {
  barrage: { name: '连珠弹', info: '无冷却，每轮可用。适合直穿高倍率门，或沿缺口倾泻弹雨。' },
  drill: { name: '钻地弹', info: '穿透所有岩石，适合为低空绿门打通路线。' },
  meteor: { name: '流星弹', info: '飞过 2/3 航程时，每颗分裂为 3 颗星弹。' },
  blast: { name: '爆破弹', info: '撞岩炸出大洞，可顺带引爆附近橙色火晶。' },
  spark: { name: '雷光弹', info: '无视风力，弹道高度集中，对护盾造成双倍伤害。' },
  frost: { name: '霜晶弹', info: '首颗命中先削去敌堡 10% 满血护盾；无盾直击城墙伤害 +25%。' },
  thunder: { name: '天雷弹', info: '每命中 100 发降下一道落雷，追加这 100 发总伤害的 45%。' },
  phoenix: { name: '凤凰弹', info: '撞岩或落地后腾空再扑敌堡一次（80% 威力）；直接命中伤害 +35%。' },
  void: { name: '黑洞弹', info: '穿过金/绿门后短暂聚拢再齐射而出，自带穿岩且伤害 +60%。' },
  stars: { name: '万星弹', info: '飞过 2/3 航程时，每颗向六个方向分裂为 6 颗。' },
  whale: { name: '巨鲸弹', info: '命中后召唤巨鲸补刀，追加本轮直接伤害的 65%，沿途撞岩并加 8% 护盾。' }
}

// 门和招财铃
export const gateText = {
  bell: { label: '财铃', info: '每轮打响 1 次得 12 鱼币；第 3 响改为 60 鱼币，且本轮后续伤害 +50%。' },
  gold: { label: '金门', info: '按倍率分裂炮弹。例如穿过 ×20 金门，1 颗变 20 颗。' },
  jade: { label: '绿门', info: '位于低空、倍率更高。若有岩石挡路，先用钻地弹开道。' },
  add: { label: '补弹', info: '每轮首颗穿过时额外送出一队炮弹；补弹也可继续穿过倍率门。' },
  echo: { label: '双倍', info: '每颗穿过的炮弹直接变为 2 颗。' },
  blaze: { label: '烈焰', info: '穿过后伤害 +60%，炸出的岩洞半径也更大。' },
  drill: { label: '穿岩', info: '穿过后获得穿岩效果，普通炮弹也能一路钻穿岩石。' },
  petal: { label: '花盾', info: '每轮首次穿过时，获得 6% 护盾。' },
  magma: { label: '熔岩', info: '每轮首次穿过时，炸开门边岩石并引爆附近火晶。' },
  lunar: { label: '静风', info: '穿过后不再受风力影响（进门前已偏移的方向保留）。' },
  warp: { label: '传送', info: '上下两门互通，从一端进入即从另一端飞出。' }
}

// 战役关卡，编号对应海图
export const levelText = {
  1: { name: '风车湾', hint: '拖小地图看战场：高抛走金门，压低可连穿绿门和烈焰门。' },
  2: { name: '双礁海峡', hint: '先走蓝色补弹门加弹量，或用爆破弹引爆橙色火晶炸开岩墙。' },
  3: { name: '潮汐之门', hint: '走穿岩门直接钻山，再接紫色双倍门让弹量翻倍。' },
  4: { name: '白浪要塞', hint: '雷光弹破盾双倍伤害；炸掉左侧火晶，低空双倍门更好瞄。' },
  5: { name: '蜜橘港', hint: '本关起每轮风向反转，逆风时可换无视风力的雷光弹。' },
  6: { name: '逆风岬', hint: '传送门上下互通，点一扇瞄准即可从另一扇穿出。' },
  7: { name: '浮岩走廊', hint: '浮岛下方有缝隙，可穿缝直击，或打碎底部蓝晶让浮岛坠落。' },
  8: { name: '落日王座', hint: '先看清传送出口对着哪堵岩墙，换风后记得微调射程。' },
  9: { name: '星屑湖', hint: '流星弹分裂后再穿双倍门威力惊人，穿岩门可助它越过浮岛。' },
  10: { name: '月牙隘口', hint: '拖小地图看清山口后方；逆风难瞄时，直接切雷光弹。' },
  11: { name: '极光天堑', hint: '先引爆橙色火晶炸穿岩壁，等风向合适再走双倍门。' },
  12: { name: '赤尾之巅', hint: '走传送门绕过山峰，再串连双倍门与烈焰门打出爆发。' },
  13: { name: '花见渡', hint: '每轮首穿花盾门加 6% 护盾；前方岩石可高抛绕过，也可直接钻穿。' },
  14: { name: '镜湖双桥', hint: '本关有两对传送门，切到「逐炮」模式逐一微调，避开第二座浮岛。' },
  15: { name: '千瓣长廊', hint: '走低空可连穿穿岩门和双倍门，缺盾时优先走花盾门。' },
  16: { name: '绯樱御殿', hint: '先穿花盾门补护盾，再让流星弹冲过双倍门轰击王堡。' },
  17: { name: '熔岩灯港', hint: '穿过熔岩门直接炸开周围岩石，顺势引爆火晶打通低空航道。' },
  18: { name: '黑曜断崖', hint: '贴海穿穿岩门和熔岩门可绕过传送直取绿门，高空则走双倍门。' },
  19: { name: '红莲裂谷', hint: '连锁引爆火晶清障，补弹门送出的炮弹也能再穿金/绿门。' },
  20: { name: '赤焰龙脊', hint: '王堡前有两堵岩墙：先穿熔岩门炸开缺口，下一炮穿洞直击。' },
  21: { name: '月轮港', hint: '穿过静风门后不再受风力影响，但进门前被风吹偏的那段仍需修正。' },
  22: { name: '群星回廊', hint: '每轮风向反转：点静风门定好高度，或直接换雷光弹无视风力。' },
  23: { name: '失重群岛', hint: '打碎浮岛底部蓝晶让空岛坠落，露出高空门，在双倍门前保持弹群集中。' },
  24: { name: '群星王座', hint: '最终王堡！加盾走花盾门，开路走熔岩门，别错过后方的双倍门。' }
}

export const duelText = { name: '双人对决', hint: '双人同屏轮流开火，打通的岩石缺口双方共用。' }

// 仅开发版使用的试射地图
export const rangeText = {
  barrage: { name: '弹雨试射场', hint: '无冷却。低空 ×50 接烈焰门，高空可连穿补弹、金门和双倍门。' },
  portal: { name: '传送试射场', hint: '从上方传送到下方，再连穿穿岩门、绿门和双倍门。' },
  crystal: { name: '火晶试射场', hint: '用爆破弹引爆第一排火晶，再用流星弹穿洞连击（每轮风向反转）。' }
}

// 主炮类型和稀有度
export const types = ['', '单联', '双联', '三联']
export const tiers = ['常规', '金色', '彩色']

// 主炮，编号对应图鉴和抽取规则
export const gunText = {
  1: { name: '重型主炮', info: '蓄力单发重击，适合把高伤炮弹集中灌入缺口。' },
  2: { name: '狙击瞄准炮', info: '瞄准线穿过金/绿门中间 1/3 时，弹群散布减半。' },
  3: { name: '抗风双束炮', info: '无视风力；无风时自动分为上下两束齐射。' },
  4: { name: '高架迫击炮', info: '炮口抬高、射程不变，轻松越过身前岩石。' },
  5: { name: '透岩重炮', info: '飞过半场前，可无损穿透遇到的第 1 块岩石。' },
  6: { name: '聚束星门炮', info: '穿过金/绿门后散布减半，更容易钻进窄洞。' },
  7: { name: '定点追伤炮', info: '首颗命中敌堡处生成标靶；圈内伤害 +20%，圈外 -10%。' },
  8: { name: '高压浓缩炮', info: '弹量减半、单发威力翻倍，专攻狭小缺口。' },
  9: { name: '双发连射炮', info: '沿同一弹道连开两炮：第 1 炮开路，第 2 炮直入。' },
  10: { name: '上下分叉炮', info: '连开时第 1 炮高度 +6、第 2 炮高度 -6，同时打上下两路。' },
  11: { name: '破岩先遣炮', info: '第 1 炮炸岩半径翻倍（伤害 -30%），第 2 炮伤害 +30%。' },
  12: { name: '远近双射炮', info: '连开时第 1 炮射程 -4、第 2 炮射程 +4，前后夹击敌堡。' },
  13: { name: '破盾重锤炮', info: '第 1 炮对护盾双倍伤害；若破盾，第 2 炮伤害 +20%。' },
  14: { name: '拓门补救炮', info: '第 1 炮未穿过金/绿门时，两扇门临时加高方便第 2 炮补进。' },
  15: { name: '同步齐至炮', info: '连开时第 2 炮加速追上第 1 炮，两波弹雨几乎同时落地。' },
  16: { name: '同门穿岩炮', info: '第 2 炮穿过第 1 炮最后经过的门（不含传送门），即可穿透下 1 块岩石。' },
  17: { name: '三连齐射炮', info: '三炮弹量均分；切至「逐炮」模式可逐炮单独瞄准。' },
  18: { name: '三路扇形炮', info: '连开时依次向下（-6）、正中、向上（+6）三路齐射。' },
  19: { name: '末炮爆发炮', info: '前两炮伤害减半，第 3 炮伤害翻倍，把最好路线留给末炮。' },
  20: { name: '递增弹雨炮', info: '三炮依次分配 1/6、1/3、1/2 弹量，越往后弹雨越密。' },
  21: { name: '上下夹击炮', info: '第 1 炮打塔顶、第 2 炮打墙根，每满足一项，第 3 炮伤害 +30%。' },
  22: { name: '递减抗风炮', info: '三炮依次受 100%、50%、0% 风力影响；无风连开时由近及远齐射。' },
  23: { name: '两翼收心炮', info: '前两炮一高一低宽幅散射，第 3 炮直走瞄准线且散布减半。' },
  24: { name: '弹跳连击炮', info: '炮弹首次落地或落海会弹起续飞，越靠后的炮弹得越高。' },
  25: { name: '天降弹雨炮', info: '穿过金/绿门时，在敌堡头顶额外降下 60% 威力的弹雨。' },
  26: { name: '背袭镜像炮', info: '第 2 炮穿过金/绿门时，额外从敌堡背后反向打出一波弹雨。' },
  27: { name: '虹桥贯岩炮', info: '第 1 炮穿过的金/绿门留下虹桥；后两炮再走同门即可穿岩，伤害变为 1.5 倍、2 倍。' },
  28: { name: '日蚀终结炮', info: '弹雨打完后追加终结重击，伤害相当于本轮直接伤害的 90%。' },
  29: { name: '时光重演炮', info: '两炮打完后，穿过金/绿门的弹群以 80% 威力重放一次（先第 2 炮、后第 1 炮）。' },
  30: { name: '三体皇冠炮', info: '两座浮空副炮同步开火（各 50% 威力），三炮共射出九束弹幕。' }
}

// 弹药觉醒，按常规弹种顺序排列
export const evolutions = [
  { name: salvoText.paw, effect: '单轮命中满 500 发，结算后追加本轮直接伤害的 25%。' },
  { name: '透岩钻头', effect: '单轮凿碎 300 格岩石，下轮任意弹药均可穿透第 1 块岩石。' },
  { name: '流星增殖', effect: '每颗流星弹分裂为 4 颗星弹（搭配「五连流星」时为 6 颗）。' },
  { name: '连环爆破', effect: '每炮首次撞岩时，沿弹道向前追加 2 次爆炸。' },
  { name: '疾电充能', effect: '单轮命中满 300 发，本轮结束后冷却 -1 轮。' }
]

// 强化分类与卡面，编号见 BARRAGE-PERKS.md
export const categories = ['弹量', '增伤', '倍率门', '功能门', '破岩', '连珠 / 钻地', '流星 / 爆破', '雷光 / 风力', '炮型', '防守', '冷却', '进阶组合']

export const cardText = {
  A01: { name: '扩充弹仓', desc: '所有弹药基础弹量 +8 发。' },
  A02: { name: '弹海战术', desc: '弹量 +30%，单发伤害 -20%。' },
  A03: { name: '满血备弹', desc: '开火时己方生命 ≥75%，弹量 +12 发。' },
  A04: { name: '残血备弹', desc: '开火时己方生命 ≤50%，弹量 +18 发。' },
  A05: { name: '换弹补给', desc: '选用与上轮不同的弹药，弹量 +10 发。' },
  A06: { name: '连用备弹', desc: '连用同种弹药，第 2 轮弹量 +6 发，第 3 轮起 +12 发。' },
  A07: { name: '浓缩重弹', desc: '弹量 -25%，单发伤害 +55%。' },
  A08: { name: '五发重击', desc: '每射出 5 发，第 5 发及其分裂弹伤害 +70%。' },
  A09: { name: '落空回收', desc: '上轮每有 200 发落地或落海，本轮弹量 +2 发（上限 +12 发）。' },
  A10: { name: '冷却补弹', desc: '每有 1 种弹药在冷却，弹量 +5 发（上限 +15 发）。' },
  A11: { name: '逐轮增弹', desc: '本轮弹量 +6 发，下轮 +12 发，再下轮 +18 发。' },
  A12: { name: '倾泻弹雨', desc: '本轮弹量 +24 发，但弹群散布扩大 25%。' },
  B01: { name: '火力增幅', desc: '所有弹药伤害 +20%。' },
  B02: { name: '先声夺人', desc: '每轮前 150 发命中敌堡的炮弹，伤害 +70%。' },
  B03: { name: '越打越狠', desc: '单轮每命中 250 次，后续伤害 +6%（上限 +30%）。' },
  B04: { name: '塔顶打击', desc: '命中敌堡顶部 40% 区域，伤害 +55%。' },
  B05: { name: '墙根打击', desc: '命中敌堡底部 25% 区域，伤害 +45%。' },
  B06: { name: '破盾重击', desc: '对护盾伤害 +50%，盾破后恢复正常。' },
  B07: { name: '破盾追伤', desc: '本轮击破敌方护盾后，后续炮弹伤害 +45%。' },
  B08: { name: '弱点标记', desc: '每轮首次伤血处生成标靶，继续打进圈内伤害 +35%。' },
  B09: { name: '先手压制', desc: '敌堡生命高于 70% 时，伤害 +30%。' },
  B10: { name: '残血收割', desc: '敌堡生命低于 30% 时，伤害 +40%。' },
  B11: { name: '绝境反击', desc: '开火时己方生命比例低于敌方，本轮伤害 +25%。' },
  B12: { name: '千击重锤', desc: '每命中敌堡 1,000 次，追加 600 点伤害（每轮最多 3 次）。' },
  C01: { name: '倍率加码', desc: '金门、绿门倍率各 +4。' },
  C02: { name: '门框加高', desc: '金门、绿门高度增加，更容易穿过。' },
  C03: { name: '金门专精', desc: '金门倍率 +7。' },
  C04: { name: '绿门专精', desc: '绿门倍率 +9。' },
  C05: { name: '穿心加倍', desc: '未分裂炮弹穿过金/绿门中间 1/3 时，倍率额外 +6。' },
  C06: { name: '擦边暴击', desc: '紧贴金/绿门上下边缘穿过，分裂出的炮弹伤害 +35%。' },
  C07: { name: '金门聚束', desc: '穿过金门后，弹群散布缩小 35%，更易钻窄口。' },
  C08: { name: '绿门透岩', desc: '穿过绿门的炮弹可浅钻岩石，能直接打穿薄岩壁。' },
  C09: { name: '交替倍率', desc: '上轮走金门更多，本轮绿门倍率 +8；反之亦然。' },
  C10: { name: '惯性扩门', desc: '上轮走哪种倍率门更多，本轮该门高度增加。' },
  C11: { name: '直击专精', desc: '绕开金/绿门直接命中敌堡的炮弹，伤害 +150%。' },
  C12: { name: '超载倍率', desc: '本轮金/绿门倍率 +10，但过门炮弹伤害 -10%。' },
  D01: { name: '补弹加码', desc: '每轮首穿补弹门时，额外多送 6 颗炮弹。' },
  D02: { name: '补弹穿岩', desc: '补弹门送出的炮弹可直接穿透第 1 块岩石。' },
  D03: { name: '双倍强弹', desc: '穿过双倍门分出的 2 颗弹中，第 2 颗伤害 +40%。' },
  D04: { name: '双倍聚束', desc: '穿过双倍门分出的 2 颗弹同速飞行，上下散布减半。' },
  D05: { name: '烈焰强化', desc: '烈焰门的伤害加成由 60% 提升至 85%。' },
  D06: { name: '烈焰扩爆', desc: '穿过烈焰门后，炸开岩石的洞口半径再 +35%。' },
  D07: { name: '传送归中', desc: '从传送门飞出时，弹群向出口中心收拢一半。' },
  D08: { name: '传送增伤', desc: '经过传送门的炮弹伤害 +28%（多次传送只计一次）。' },
  D09: { name: '穿岩蓄伤', desc: '过穿岩门后，每钻穿 1 块岩石伤害 +12%（上限 3 块）。' },
  D10: { name: '二连穿增伤', desc: '单颗炮弹连穿至少 2 扇门，伤害 +15%。' },
  D11: { name: '三连穿护盾', desc: '单颗炮弹连穿 3 扇门，获得 8% 护盾（每轮 1 次）。' },
  D12: { name: '四连穿减冷', desc: '单颗炮弹连穿 4 扇门，本轮结束所有弹药冷却 -1 轮。' },
  E01: { name: '破岩扩大', desc: '所有弹药开凿岩洞半径 +20%。' },
  E02: { name: '首岩重掘', desc: '每轮首块撞到的岩石，前 8 次开洞半径翻倍。' },
  E03: { name: '低空掘进', desc: '高度 ≤25 时开火，开凿岩洞半径 +45%。' },
  E04: { name: '碎岩化盾', desc: '每凿碎 500 格岩石，回合末获 2% 护盾（上限 8%）。' },
  E05: { name: '穿岩补弹', desc: '每打通 1 块新岩石，下轮弹量 +3 发（上限 +12 发）。' },
  E06: { name: '火晶扩引', desc: '打在橙色火晶附近即可引爆，更容易连锁起爆。' },
  E07: { name: '火晶扩爆', desc: '橙色火晶爆炸半径增大约 26%，更易波及下一颗。' },
  E08: { name: '火晶增伤', desc: '每引爆 1 颗火晶，本轮后续伤害 +10%（上限 +30%）。' },
  E09: { name: '火晶回血', desc: '每引爆 1 颗火晶，回合末回 4% 生命（每轮上限 12%）。' },
  E10: { name: '蓝晶弱点', desc: '打在浮岛底部发光蓝晶附近，开洞半径 +60%。' },
  E11: { name: '击落浮岛', desc: '击落浮岛时，本轮获 12% 护盾，下轮弹量 +8 发。' },
  E12: { name: '先锋透岩', desc: '本轮前 4 发及其分裂弹，可直接穿透第 1 块岩石。' },
  F01: { name: '连珠扩仓', desc: '使用连珠弹时，基础弹量 +12 发。' },
  F02: { name: '连珠成双', desc: '连珠弹两发并排齐飞，每组第 2 发伤害 +20%。' },
  F03: { name: '连珠追击', desc: '连珠弹每命中 100 次追加 180 点伤害（每轮最多 8 次）。' },
  F04: { name: '连珠透岩', desc: '连珠弹穿过金/绿门后，每 6 发有 1 发可穿透 1 块岩石。' },
  F05: { name: '连珠减冷', desc: '连珠弹命中敌堡 300 次，冷却最久的弹药冷却 -1 轮。' },
  F06: { name: '连珠分裂', desc: '每 10 发连珠弹有 1 发在 2/3 航程处分裂为 3 发（各 80% 威力）。' },
  F07: { name: '钻地免冷', desc: '钻地弹取消冷却，每轮均可使用。' },
  F08: { name: '钻地扩孔', desc: '钻地弹开凿岩洞半径 +50%。' },
  F09: { name: '越钻越痛', desc: '钻地弹每穿透 1 块岩石，伤害 +10%（上限 +40%）。' },
  F10: { name: '钻后聚束', desc: '钻地弹钻过岩石再穿门，分裂弹群散布减半。' },
  F11: { name: '钻地引晶', desc: '钻地弹从火晶旁边飞过即可直接引爆。' },
  F12: { name: '掘洞换弹', desc: '钻地弹凿碎 300 格岩石，下轮换其他弹药时弹量 +14 发。' },
  G01: { name: '五连流星', desc: '每颗流星弹多分出 2 颗星弹（未觉醒变 5 颗，觉醒后变 6 颗）。' },
  G02: { name: '提前分裂', desc: '流星弹飞至半程即分裂，更早铺开弹幕。' },
  G03: { name: '延迟分裂', desc: '流星弹飞至 4/5 航程才分裂，方便先钻过窄洞。' },
  G04: { name: '核心流星', desc: '流星弹分出的星弹中，正中 1 颗沿原路直飞且伤害 +60%。' },
  G05: { name: '流星收束', desc: '流星弹分裂后，星弹上下散布减半。' },
  G06: { name: '流星减冷', desc: '单轮流星弹总数（含星弹）达 3,000 发，冷却 -1 轮。' },
  G07: { name: '爆破扩爆', desc: '爆破弹炸岩半径增大约 31%。' },
  G08: { name: '二段爆破', desc: '每轮爆破弹首次爆炸时，沿飞行方向向前追炸 1 次。' },
  G09: { name: '双岩增伤', desc: '爆破弹单次炸到至少 2 块岩石，本轮后续伤害 +10%（上限 +30%）。' },
  G10: { name: '爆岩加盾', desc: '爆破弹每炸岩 1 次加 2% 护盾（单岩最多 3 次，每轮上限 8%）。' },
  G11: { name: '爆破标靶', desc: '爆破弹首次伤血处生成标靶，继续打进圈内伤害 +40%。' },
  G12: { name: '引晶连爆', desc: '爆破弹引爆火晶后，立即解除冷却且下轮弹量 +6 发。' },
  H01: { name: '雷光破盾', desc: '雷光弹对护盾伤害从 2 倍提升至 2.6 倍。' },
  H02: { name: '雷光分叉', desc: '雷光弹穿门后，每 4 发有 1 发向上或向下偏移，覆盖更宽。' },
  H03: { name: '破盾刷新', desc: '雷光弹击破敌方护盾，立即解除冷却，下轮可继续用。' },
  H04: { name: '破盾吸盾', desc: '雷光弹每打掉 1,000 点敌盾，己方获 2% 护盾（每轮上限 10%）。' },
  H05: { name: '无盾增弹', desc: '开火时敌方没有护盾，雷光弹弹量 +10 发。' },
  H06: { name: '雷柱聚焦', desc: '首颗雷光弹命中后，同一竖列的后续雷光弹伤害 +40%。' },
  H07: { name: '抗风预报', desc: '提前显示下轮风向，且风力对弹道的影响 -25%。' },
  H08: { name: '顺风加弹', desc: '顺风开火时，弹量 +10 发。' },
  H09: { name: '逆风增伤', desc: '逆风开火时，伤害 +24%。' },
  H10: { name: '乘风换弹', desc: '有风时更换弹药，弹量 +6 发且出膛散布缩小 40%。' },
  H11: { name: '静风护佑', desc: '本轮所有弹药无视风力，顺风/逆风奖励照常生效。' },
  H12: { name: '强风护盾', desc: '风力 ≥60 时，本轮首次穿门获 6% 护盾（每轮 1 次）。' },
  I01: { name: '单联补刀', desc: '用单联炮打完后追加主炮伤害的 15%（上限为敌堡满血 8%）。' },
  I02: { name: '双联接力', desc: '双联炮第 1 炮命中岩石或敌堡后，第 2 炮伤害 +25%。' },
  I03: { name: '三联压轴', desc: '三联炮前两炮每有 1 炮命中敌堡，第 3 炮伤害 +20%。' },
  I04: { name: '换炮补给', desc: '切换不同炮型（如双联换三联），弹量 +5 发并获 5% 护盾。' },
  I05: { name: '同炮专精', desc: '连续使用同一种炮型，从第 2 轮起伤害 +18%。' },
  I06: { name: '三炮精通', desc: '本局用齐单联、双联、三联，自该轮起每轮弹量 +10 发。' },
  I07: { name: '锁定主炮', desc: '保留当前炮型的常规炮，下轮仍可选用。' },
  I08: { name: '逐炮双门', desc: '逐炮模式下，前炮走金门、后炮走绿门（或反之），后炮伤害 +25%。' },
  I09: { name: '连炮护盾', desc: '双联或三联炮单轮命中敌堡 500 次，获得 6% 护盾。' },
  I10: { name: '立刻换炮', desc: '将当前炮型的常规炮换成另一门同型炮并立即生效。' },
  I11: { name: '同点连击', desc: '多炮首颗落点靠近时，追加 700 点伤害（每轮最多 2 次）。' },
  I12: { name: '双换刷新', desc: '同时更换炮型与弹药，本轮结束立刻解除上轮弹药冷却。' },
  J01: { name: '应急护盾', desc: '立即获得 18% 护盾。' },
  J02: { name: '紧急维修', desc: '立即回复 20% 生命并修补破损城墙。' },
  J03: { name: '持续维修', desc: '自本轮起，连续 3 轮在回合末回复 4% 生命。' },
  J04: { name: '缓冲防线', desc: '下次受击时，最先命中的 200 发敌弹伤害 -40%。' },
  J05: { name: '塔顶装甲', desc: '敌人命中我方顶部 40% 区域时，所受伤害 -25%。' },
  J06: { name: '破盾减伤', desc: '我方护盾被击破后，当轮剩余敌弹伤害 -18%。' },
  J07: { name: '绝境免死', desc: '首次受致命伤时锁 1 点血，免疫当轮后续全部敌弹。' },
  J08: { name: '吸血炮火', desc: '每打掉敌堡 100 点血，己方回 8 点（每轮上限满血 5%）。' },
  J09: { name: '血盾双补', desc: '立即回复 12% 生命，并获得 8% 护盾。' },
  J10: { name: '献盾增伤', desc: '消耗最多 10% 护盾，每消耗 1% 本轮伤害 +4%（最高 +40%）。' },
  J11: { name: '外墙加固', desc: '修复最多 15% 外墙并获 6% 护盾（只修墙体，不回血）。' },
  J12: { name: '周期护盾', desc: '立即加 6% 护盾，此后每隔一轮再加 6%（共 3 次）。' },
  K01: { name: '全弹就绪', desc: '立即刷新全部弹药冷却，本轮弹量 +16 发。' },
  K02: { name: '后台快冷', desc: '每轮结束时，本轮未使用的其他弹药冷却 -1 轮。' },
  K03: { name: '整备护盾', desc: '立即刷新全部弹药冷却，并获得 8% 护盾。' },
  K04: { name: '本轮免冷', desc: '本轮使用的弹药不进入冷却，下轮可继续用。' },
  K05: { name: '三弹奖励', desc: '本局累计用过 3 种常规弹，清空全部冷却并获 10% 护盾。' },
  K06: { name: '五弹大礼', desc: '本局用齐全部 5 种常规弹，回复 12% 生命且下轮弹量 +20 发。' },
  K07: { name: '失手重振', desc: '上轮未命中敌堡。立即刷新全部冷却，本轮弹量 +20 发。' },
  K08: { name: '满备加成', desc: '开火时所有常规弹药均无冷却，弹量 +9 发。' },
  K09: { name: '星电互减', desc: '用流星弹令雷光弹冷却 -1 轮，反之亦然。' },
  K10: { name: '钻爆互刷', desc: '用钻地弹立刻解除爆破弹冷却，反之亦然。' },
  K11: { name: '优先装填', desc: '立刻解除冷却最久弹药的冷却；本轮选用它时弹量 +12 发。' },
  K12: { name: '蓄势礼盒', desc: '立即获 8% 护盾；下轮刷新全部冷却且弹量 +12 发。' },
  L01: { name: '弹幕收束', desc: '本轮总弹量满 2,000 发后，后续穿门分裂散布缩小 30%。' },
  L02: { name: '压血追伤', desc: '敌堡血量跌破 75%、50% 或 25% 时，本轮后续伤害 +20%（每轮 1 次）。' },
  L03: { name: '双门精通', desc: '本局金门和绿门各穿过 1 次，下轮起两门倍率各 +5。' },
  L04: { name: '三连强化', desc: '单发连穿 3 扇门后，本轮后续伤害 +20%，下轮弹量 +8 发。' },
  L05: { name: '火晶赠弹', desc: '每轮引爆第 1 颗火晶时，从原位再射出 12 发同种炮弹。' },
  L06: { name: '钻后连珠', desc: '上轮用钻地弹、本轮换连珠弹，前 30% 连珠弹可穿透 1 块岩石。' },
  L07: { name: '三星追伤', desc: '同一颗流星弹有 3 颗星弹命中，追加 8 点伤害（每轮上限 1,600 点）。' },
  L08: { name: '爆破唤星', desc: '爆破弹凿碎 300 格岩石，下轮解除流星弹冷却且弹量 +10 发。' },
  L09: { name: '雷光驭风', desc: '选雷光弹：顺风金/绿门倍率 +6，逆风命中 200 次获 10% 护盾。' },
  L10: { name: '三型轮战', desc: '连续三轮用完单联、双联、三联（不限顺序），第 3 轮伤害 +35%。' },
  L11: { name: '护盾增弹', desc: '开火时每有 5% 护盾，弹量 +3 发（上限 +15 发，不耗护盾）。' },
  L12: { name: '三弹轮换', desc: '连续三轮用 3 种不同弹药，第 3 轮伤害 +25% 且全弹冷却 -1 轮。' }
}

// 喵港设施和搭档技能
export const facilityText = {
  stock: { name: '扩充弹仓', effect: rounds => `所有弹药基础弹量 +${rounds} 发` },
  lens: { name: '倍率增幅', effect: bonus => `金门、绿门倍率 +${bonus}` },
  core: { name: '炮火核心', effect: percent => `所有炮弹伤害 +${percent}%` },
  drill: { name: '破岩钻头', effect: percent => `破岩开洞半径 +${percent}%` },
  cell: { name: '星潮电池', effect: energy => `每轮额外充能 +${energy} 点` },
  sail: { name: '招财渔帆', effect: percent => `战斗与捕鱼收入 +${percent}%` }
}

export const surgeText = {
  double: { name: '星门翻倍', short: '翻倍', desc: '金门、绿门最终倍率翻倍（例如 ×50 变 ×100，上限 ×120）。' },
  drill: { name: '破岩冲锋', short: '破岩', desc: '开火即获 12% 护盾；全弹穿岩，且每炮首次撞岩触发爆破。' },
  thunder: { name: salvoText.thunder, short: '落雷', desc: '无视风力；打完追加 40% 直接伤害，每连穿 1 门再 +25%。' }
}

// 王旗
export const flagText = {
  azure: { name: '白浪王旗', effect: percent => `穿过绿门的弹伤害 +${percent}%。` },
  honey: { name: '日冕王旗', effect: bonus => `金门倍率 +${bonus}（上限 ×60）。` },
  aurora: { name: '冰冠王旗', effect: percent => `对护盾伤害 +${percent}%。` },
  blossom: { name: '绯樱王旗', effect: percent => `换弹命中敌堡后，本轮结束获 ${percent}% 护盾。` },
  caldera: { name: '熔甲王旗', effect: percent => `每引爆 1 颗火晶，后续伤害 +${percent}%（每轮最多 3 颗）。` },
  orbit: { name: '弦月王旗', effect: percent => `连穿至少 3 扇门的弹伤害 +${percent}%。` }
}

// 星砂远征的委托和王堡
export const orderText = {
  hits: '单轮命中 600 发',
  mined: '单轮凿碎 800 格岩石',
  combo: '单发连穿 2 扇门',
  total: '单轮射出 2,500 发',
  broken: '击破王堡护盾'
}

export const rulerText = {
  azure: { name: '白浪提督', hint: '穿过绿门命中王堡' },
  honey: { name: '日冕祭司', hint: '穿传送门或钻岩后命中王堡' },
  aurora: { name: '冰冠雪豹', hint: '用雷光弹命中，或单轮命中 500 发' },
  blossom: { name: '绯樱姬', hint: '穿花盾门或换弹后命中王堡' },
  caldera: { name: '熔甲将军', hint: '引爆火晶或穿烈焰门后命中王堡' },
  orbit: { name: '弦月女王', hint: '连穿 3 扇门后命中王堡' }
}

export const treasureReef = '星砂宝礁'

// 强化期限
export const durationText = {
  stack: (count, max) => `本局 · ${count}/${max} 层`,
  swap: '立即换炮', next: '下轮生效',
  remaining: rounds => `剩 ${rounds} 轮`,
  refresh: '本局 · 解除冷却', battle: '本局有效', instant: '立即生效',
  turn: '仅限本轮', once: '每局一次', hit: '下次受击',
  lasts: rounds => `持续 ${rounds} 轮`
}

// 远征中随岛屿倍率变化的说明
export const voyageEffect = {
  B12: damage => `每命中敌堡 1,000 次，追加 ${damage} 点伤害（每轮最多 3 次）。`,
  F03: damage => `连珠弹每命中 100 次，追加 ${damage} 点伤害（每轮最多 8 次）。`,
  H04: shield => `雷光弹每打掉 ${shield} 点敌盾，己方获 2% 护盾（每轮上限 10%）。`,
  I11: damage => `多炮首颗落点靠近时，追加 ${damage} 点伤害（每轮最多 2 次）。`,
  L07: (damage, cap) => `同一颗流星弹有 3 颗星弹命中，追加 ${damage} 点伤害（每轮上限 ${cap} 点）。`,
  J08: damage => `每打掉敌堡 ${damage} 点血，己方回 8 点（每轮上限满血 5%）。`
}

// 强化叠加两次时的说明
export const doubleEffect = {
  A01: '所有弹药基础弹量 +16 发。',
  B01: '所有弹药伤害 +40%。',
  C01: '金门、绿门倍率各 +8。',
  C02: '金门、绿门高度已提升 2 次。',
  D01: '每轮首穿补弹门时，额外多送 12 颗炮弹。',
  D10: '单颗炮弹连穿至少 2 扇门，伤害 +30%。',
  E01: '所有弹药开凿岩洞半径 +40%。',
  F01: '使用连珠弹时，基础弹量 +24 发。'
}

// 战斗中已生效的强化
export const activeText = {
  A11: (now, next) => `本轮弹量 +${now} 发，下轮 +${next} 发。`,
  A11Last: rounds => `本轮弹量 +${rounds} 发。`,
  G01: stars => `每颗流星弹分裂为 ${stars} 颗星弹。`,
  I07: gun => `下轮仍可选用「${gun}」。`,
  I10: '已更换常规炮，本轮可随时切回其他炮。',
  J03: '本轮结束回复 4% 生命。',
  J10: percent => `已献盾换取 ${percent}% 伤害加成。`,
  K11: ammo => `本轮选用${ammo}，弹量 +12 发。`,
  K12Ready: '本轮全部弹药可用，且弹量 +12 发。',
  K12: '已获护盾；下轮刷新全部冷却且弹量 +12 发。'
}

// 选牌预览
export const preview = {
  change: (description, extra) => `${description}（${extra}）`,
  stock: (ammo, before, after) => `${ammo} ${before} → ${after} 发`,
  A05Start: '下轮起，换用不同弹药即弹量 +10 发。',
  A05: ammo => `上轮用了${ammo}；换用其他弹药即弹量 +10 发。`,
  A09: (missed, extra) => `上轮落空 ${missed} 发，本轮弹量 +${extra} 发（每 200 发换 2 发，上限 12 发）。`,
  factor: (gate, before, after) => `${gate} ×${before} → ×${after}`,
  cap: description => `本轮倍率已达上限。${description}`,
  bonus: (amount, gates) => `倍率 +${amount}：${gates.join('，')}。`,
  C09: gate => `本轮${gate}倍率 +8；后续每轮自动加成上轮走得少的门。`,
  C10: gate => `本轮${gate}加高；后续每轮自动加高上轮走得多的门。`,
  C12: gates => `过门炮弹伤害 -10%；${gates.join('，')}。`,
  G01: stars => `每颗流星弹改为分裂成 ${stars} 颗星弹（+2 颗）。`,
  I07: gun => `下轮保留「${gun}」，另外两门常规炮正常轮换。`,
  I10: (before, after) => `将「${before}」换为「${after}」并自动选中。`,
  J01: shield => `立即获得 ${shield} 点护盾。`,
  J02: hp => `立即回复 ${hp} 点生命，并修补破损城墙。`,
  J09: (hp, shield) => `立即回 ${hp} 点血，再加 ${shield} 点护盾。`,
  J09Heal: hp => `立即回 ${hp} 点血。`,
  J09Shield: shield => `立即加 ${shield} 点护盾。`,
  J10: (cost, percent) => `消耗 ${cost} 点护盾，本轮伤害 +${percent}%。`,
  K11: (ammo, rounds) => `解除${ammo}剩余 ${rounds} 轮冷却；本轮选用它弹量 +12 发。`
}

// 弹道和穿门预览
export const gateHints = {
  half: '半程', late: ' 4/5 航程', normal: ' 2/3 航程',
  meteor: (when, stars) => `飞过${when}时，每颗流星弹分裂为 ${stars} 颗星弹。`,
  multiply: (gate, factor) => `穿过${gate}，1 颗变 ${factor} 颗。`,
  center: '穿正中 1/3 倍率更高。',
  add: count => `每轮首穿多送 ${count} 颗炮弹。`,
  drill: '补弹可直接穿透第 1 块岩石。', more: '补弹也能继续穿其他门。',
  blaze: percent => `穿过后伤害 +${percent}%，炸岩洞口更大。`,
  used: '本轮招财铃已打响，下轮再来。',
  lucky: '第 3 响！打中即得 60 鱼币，且本轮后续伤害 +50%。',
  bell: remaining => `打中得 12 鱼币；再响 ${remaining} 次触发 60 鱼币与 +50% 伤害。`
}
