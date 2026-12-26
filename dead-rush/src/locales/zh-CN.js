// 尸潮突围 · DEAD RUSH
// {keys} 保留按键的位置，可随句子移动。
const assaultSkill = '狂暴扫射'

// 页面、加载提示、按钮和无障碍标签
export const page = {
  startupFailed: '游戏加载失败，请检查网络连接。', reload: '重新加载',
  lang: 'zh-CN',
  title: '尸潮突围 · DEAD RUSH',
  battlefield: '尸潮突围战场，左右移动守住防线',
  preparing: '正在准备战场…',
  logo: '尸潮突围 DEAD RUSH',
  squad: '出战角色',
  champions: '高阶',
  selectHero: '选择出战角色',
  difficulty: '突围难度',
  start: '开始突围',
  resume: '继续游戏',
  endless: '无尽模式',
  gauntlet: '首领连战',
  range: '武器试射场',
  highScore: '最高分',
  codexTip: '查看敌情、古神像、流派和专精挑战',
  codex: '战役图鉴',
  logTip: '行动档案与出战支援',
  log: '行动档案',
  help: '玩法说明',
  soundOff: '关闭声音',
  fullscreen: '全屏',
  pauseTip: '暂停 (Esc)',
  pause: '暂停',
  combo: '连杀',
  power: '当前火力',
  skill: assaultSkill,
  skillTip: `${assaultSkill} (空格键)`,
  space: '空格',
  home: '返回主页',
  swap: '切换角色 (1–9)',
  summonTip: '依次召唤六个阶段的首领',
  summon: '召唤首领',
  weapons: '全部武器',
  labTip: '自选敌人、古神像或流派',
  lab: '自选试射',
  statues: '试用雕像',
  strength: '切换流派强度并重新试射',
  basic: '基础',
  formed: '成型',
  full: '满配',
  measure: '测伤靶',
  measureNote: '同专武 · 全路 ×2 · 切档重测　换人重置',
  previousTip: '上一把 (Q)',
  previous: '上一把',
  nextTip: '下一把 (E)',
  next: '下一把',
  homeTip: '返回主页 (Esc)',
  save: '保存并退出',
  progress: '战区进度',
  closeBuild: '关闭本局详情',
  pivotSource: '第 8 波　/　章末战利品',
  pivot: '更换流派',
  pivotTerms: '转流会放弃本次稀有牌，清空旧核心的计数、召唤物与临时效果；普通牌、装备、雕像进度与印记、古神像进度与增伤全部保留。',
  comparison: '流派转移前后对比',
  cancelPivot: '返回选牌',
  confirmPivot: '确认转流',
  readMore: '向下翻阅'
}

// 常用格式。页面和计分使用同一语言。
export const numberText = value => value.toLocaleString(page.lang)

export const common = {
  well: '零点天井', final: '独立终战', finale: '终战',
  story: '突围', endless: '无尽', carried: '续战',
  wave: number => `第 ${number} 波`,
  waves: count => `${count} 波`,
  stage: number => `第 ${number} 阶段`,
  progress: (count, total) => `${count} / ${total} 击`,
  seconds: count => `${count} 秒`, timer: time => `${time}s`,
  school: name => `${name}流`,
  specialty: title => `专精 · ${title}`,
  divine: name => `古神·${name}`, deity: name => `古神 · ${name}`,
  elite: '精英现身', guardian: '章末首领', ultimate: '终极首领',
  trial: '试射', reserved: '已储备', gold: name => `黄金雕像 · ${name}`,
  inferno: '地狱追焰', avoidFire: '地狱追焰 · 离开脚下红区',
  audioError: '无法解码首领登场音', checkpointError: '请在波次整备时保存'
}

// 章节勋章
export const medalNames = ['断潮守卫', '沉城猎手', '赤炉先锋', '极夜观星', '天井破晓', '无尽远征']

// 存档、读档和离开确认
export const saveText = {
  unavailable: '本地存档不可用',
  temporary: '本局纪录仅在当前窗口保留',
  read: '进度读取失败',
  remove: '无法移除战役进度',
  permissions: '无法更新进度。请检查浏览器是否允许本地存储。',
  changed: '其他窗口已更改存档，本局未保存',
  invalid: '无法读取新的战役进度',
  saved: '已自动保存',
  failed: '战役进度未保存',
  quota: '保存失败，请检查浏览器存储空间和权限',
  stay: reason => `${reason}。仍停在整备界面。`,
  unreadable: '未能读取新进度，仍停在整备界面。',
  restore: '战役进度无法恢复',
  kept: '这份进度无法继续，原进度已保留。',
  loaded: '已读取存档',
  remote: '其他窗口的存档无法读取',
  overwrite: run => `新开一局会放弃「${run}」的进度，确定开始吗？`,
  restart: '放弃本局进度并重新开始？',
  auto: '每波结束自动保存',
  settle: wave => `无尽挑战已守至第 ${wave} 波，确定结算？如需继续，可取消后选择保存并退出。`,
  leave: run => `下次可从「${run}」整备继续，本波战斗将重来。确定返回主页？`,
  unsaved: '当前进度未保存。确定返回主页？'
}

// 暂停、结算和首页弹窗
export const menuText = {
  soundOn: '打开声音',
  top: '回到开头',
  gauntletTime: time => `首领连战　${time}`,
  score: (mode, wave, score) => `${mode} · 第 ${wave} 波　/　${score} 分`,
  paused: '战斗暂停',
  continue: '继续战斗',
  restart: '重新开始',
  music: '音乐',
  sfx: '音效',
  shake: '震动与闪光',
  retry: '再来一局',
  gauntletScore: count => `首领连战　/　击破 ${count} 位`,
  perfect: '六战全胜',
  over: '挑战结束',
  practiceEnemy: '练习此敌',
  practiceMove: '练习此招',
  won: '突围成功',
  lostFinal: '决战失利',
  lost: '防线失守',
  onward: '继续无尽',
  carried: '续战无尽',
  direct: '直达无尽',
  defended: (mode, waves) => `${mode}　/　本段守住 ${waves} 波`,
  settled: '远征结算',
  gallery: '武器试射场 · 自动瞄准，60 击体验',
  back: '返回试射场',
  remove: '清除雕像效果',
  medals: count => `追猎勋章　${count} / 6`,
  manual: '生存手册',
  confirm: '知道了',
  exit: '退出全屏',
  renderer: '渲染器不可用',
  cannotStart: '无法启动 3D 画面',
  webgl: '请用支持 WebGL 2 的浏览器打开游戏，并开启浏览器的图形加速。',
  artError: '立绘预加载未完成',
  assetsFailed: '战场资源未能载入',
  reloadHint: '请检查网络连接后重新加载。原有进度已保留。'
}

// 选人、难度和解锁
export const heroMenu = {
  locked: (required, level) => `先通关${required}突围，再挑战${level}`,
  unlocked: hero => `已解锁${hero}`,
  reward: hero => `通关解锁${hero}`,
  cleared: waves => `已过 ${waves} 波`,
  win: difficulty => `${difficulty}突围终战胜利`,
  wave: wave => `通关第 ${wave} 波`,
  try: goal => `${goal}解锁，可试用`,
  label: (hero, goal) => `${hero}，${goal}`,
  exclusive: difficulty => `${difficulty}通关限定`,
  champion: '高阶主角',
  available: title => `${title}已解锁`,
  preview: title => `${title}预览`,
  role: (role, percent) => `${role}　威力 +${percent}%`,
  passive: effect => `被动　${effect}`,
  open: difficulty => `${difficulty}已开放`,
  hell: '地狱已征服',
  keep: status => `${status} · 换人续战保留装备，技能充满`,
  target: difficulty => `${difficulty}突围 · 在零点天井击败任一终极首领`,
  defeated: enemy => `已击败「${enemy}」 · 换人保留装备，技能充满`,
  defeat: (enemy, cleared, wave) => `击败「${enemy}」解锁　${cleared} / ${wave} 波`,
  equip: hero => `换上${hero}`,
  test: hero => `试用${hero}`,
  continue: hero => `继续使用${hero}`,
  back: '返回选人',
  bonus: (percent, effect) => `威力 +${percent}%　${effect}`,
  trial: hero => `${hero} · 试用`,
  swap: hero => `切换角色，当前为${hero}`,
  skill: (name, seconds, description) => `${name} (${seconds} 秒) · ${description}`,
  cast: name => `${name}（空格键）`,
  badge: wave => `${wave}波`
}

// 行动档案和战区支援
export const archivesText = {
  best: time => `最快 ${time}`,
  gauntlet: '挑战六位首领，用时越短越好',
  cost: medals => `${medals} 枚解锁`,
  equip: '装备',
  cleared: '已通关',
  pending: '待通关',
  locked: '未开放',
  victories: '累计通关',
  times: count => `${count} 次`,
  all: '全部难度',
  wave: wave => `守至第 ${wave} 波`,
  none: '尚未守住一波',
  bounty: '每章第 5 波接取悬赏，全歼 3 名金标敌人获得该章勋章。',
  more: '另两枚来自终战胜利和第 25 波后的首次悬赏。',
  support: '出战可带一项支援，再点一次卸下。'
}

// 首领连战与选牌操作
export const duelText = {
  bounty: count => `悬赏行动 · ${count} 名追猎者`,
  prize: '全歼得勋章、换牌、回血 20',
  accept: '接取',
  none: '暂无',
  time: '累计',
  fastest: '最快',
  upcoming: (hero, mode, wave, enemy) => `${hero}　${mode}  /  第 ${wave} 波　${enemy}`,
  first: '选择初始强化',
  reward: '夺取首领能力',
  next: '选择下一项强化',
  activate: name => `激活 · ${name}`,
  with: card => `搭配 ${card}`,
  rules: '整备 6 秒，交战计时，战后回血 12',
  touch: '拖动屏幕左右移动，自动开火',
  keyboard: '按 A / D 或拖动鼠标左右移动，自动开火',
  evade: '红区命中前 0.48 秒内闪出可加速反击',
  move: '按住方向移动，观察路面的红色预警',
  tap: '点选一张强化卡',
  pick: '点选卡牌或按 {keys}',
  pickKeys: ['1', '2', '3']
}

// 技能蓄力和二次释放
export const skills = {
  whale: '鲸落',
  wave: '潮汐',
  tide: '踏星引潮',
  invulnerable: '俯冲无敌',
  diveAgain: (bonus, time) => `再按鲸落 ${bonus} · ${time}s`,
  dive: (bonus, time) => `鲸落 ${bonus} · ${time}s`,
  rewind: (hp, damage) => `回溯 ${hp} 血 · ${damage} 伤害`,
  move: '移动释放三轮',
  wheels: count => `停步蓄轮 ${count} / 3`,
  hp: hp => `${hp}血`,
  burn: '燃魂',
  souls: count => `魂火 ${count} / 9`,
  moon: '赤月已引爆',
  burnAgain: bonus => `再按燃魂 · 赤月 ${bonus}`,
  gather: bonus => `凝魂 · 赤月 ${bonus}`,
  again: action => `再次释放，立即${action}`,
  diving: '俯冲'
}

// 生命、波次、状态和换装
export const hudText = {
  shield: layers => `盾 ×${layers}`,
  barrier: amount => ` 屏障 ${amount}`,
  phoenix: armor => `涅槃 ${armor}`,
  victory: '天井突破',
  duel: '终极决战',
  prepare: (wave, seconds) => `${wave} / 6 · 整备 ${seconds}s`,
  surge: seconds => `尸潮将至 ${seconds}s`,
  missed: '悬赏失手',
  done: '悬赏完成',
  hunt: (count, total) => `追猎者　${count} / ${total}`,
  counter: seconds => `反击 ${seconds}s `,
  amp: seconds => `强攻 ${seconds}s `,
  haste: seconds => `极速 ${seconds}s`,
  trial: '试射中',
  lockTip: '按 L 或点这里切换换装锁定',
  locked: '锁定',
  switch: '可换'
}

// 战斗中的操作提示
export const hints = {
  clue: clue => `终战信物 · ${clue}`,
  ready: '反击已就绪 · 下发命中削去首领 5% 血',
  weak: seconds => `破绽！伤害 +35%　${seconds}s`,
  danger: '快离开红区！最后 0.5 秒闪出可触发精准闪避反击',
  touchDive: '再点大招立即俯冲（无敌）',
  dive: '再按空格立即俯冲（无敌）',
  touchBurn: count => `再点大招燃魂追击 · 已燃 ${count} / 9`,
  burn: count => `再按空格燃魂追击 · 已燃 ${count} / 9`,
  cooldown: seconds => `天井反击冷却　${seconds}s`,
  recoil: '破弱点或精准闪避 · 触发 5% 削血反击',
  charge: trigger => `充能加速：${trigger}`,
  hunter: '集火金色标记 · 消灭追猎者',
  gate: '穿倍率门增加弹量 · 打满黄条解锁三倍门',
  gauntlet: '打爆悬浮武器换枪 · 首领入场开始计时',
  touchMove: '左右拖动移动 · 优先打爆补给桶',
  move: '{keys} 左右移动 · 优先打爆补给桶',
  moveKeys: ['A', 'D'],
  unlock: '武器已锁定 · 点左下角武器名解锁',
  equip: '集火悬浮武器 · 打满次数自动换枪',
  statue: '点两侧雕像可顺手击破（命中进度跨波保留）',
  touchCast: '点右下角释放角色大招',
  cast: '按空格释放角色大招'
}

// 生存手册
export const manual = {
  move: {
    title: '基础操作',
    desc: '按 A / D、方向键或拖动画面左右移动，角色会自动开火。直接点击雕像、补给桶、倍率门或发光机关即可快速切路。'
  },
  story: {
    title: '四章突围与终战',
    desc: '每章 6 波（第 3 波精英、第 6 波章末首领），守完 24 波进入零点天井，随机迎战 6 位终极首领之一。'
  },
  build: {
    title: '流派构筑',
    desc: '第 1 波选核心；第 2、7、13、19 波选普通强化，凑齐 2 张配套即可成型。第 8 波可放弃稀有牌转流（图鉴支持双卡反查）。'
  },
  ultimate: {
    title: '流派大招',
    desc: '流派成型后自动解锁，满配后全面进化。视野内有怪即自动充能放招；专武让流派大招伤害 +12%，雕像印记让自然充能提速 15%。'
  },
  statue: {
    title: '路边雕像与印记',
    desc: '打破两侧雕像立即获强力增益与永久印记（未打完次数跨波保留，每章第 1、4 波补新像）。3 张配套 + 专武 + 对应印记即满配。'
  },
  gates: {
    title: '倍率门与古神像',
    desc: '子弹穿门后增殖（红门需先打满黄条解锁三倍）。每章第 2 波偶遇罕见「古神像」，三路子弹共享破封计数，每破一层都有全局增伤。'
  },
  loot: {
    title: '补给桶与换枪',
    desc: '同排补给桶打爆一个即生效，其余撤走。悬浮武器打满次数自动换装；点左下武器名或按 L 锁定，拿到专武时自动锁定。'
  },
  difficulty: {
    title: page.difficulty,
    desc: '通关普通解锁困难，通关困难解锁地狱；三档通关依次解锁星澜、刻昼、绯璃。困难出现冲锋先锋，地狱双先锋夹击并带追踪地火。'
  },
  heroes: {
    title: '角色大招与试射',
    desc: '按空格或点右下图标开大；第 3、6、9 波解锁高阶角色。试射场按 1–9 换人、Q/E 换枪，点「自选试射」可单练任意首领与流派。'
  },
  bounty: {
    title: '悬赏与战区支援',
    desc: '每章第 4 波选战区支援，第 5 波可接悬赏：全歼 3 名金标追猎者赢勋章、换牌、20 生命与 1 万分。末次选牌后多余换牌自动转 30 能量。'
  },
  dodge: {
    title: '精准闪避与破绽',
    desc: '红区落地前 0.5 秒闪出即触发精准闪避，获 15 能量和 2.5 秒 +35% 射速反击；击碎首领发光弱点可打出 +35% 易伤破绽。'
  },
  overload: {
    title: '天井过载反击',
    desc: '终战打满 75 秒开启过载：破弱点、引铁拳对撞或精准闪避后，下一发命中首领额外削去其 5% 最大生命（冷却 5 秒）。'
  },
  save: {
    title: '自动存档与无尽',
    desc: '突围和无尽每波结束自动保存，刷新后点「继续游戏」续打。通关可带整套装备续战第 25 波；直达无尽从零开打、分开计分。'
  }
}

// 暂停时的装备和流派详情
export const inventoryText = {
  done: '已达成',
  seal: stage => `破封 ${stage}/3`,
  branch: (name, effect) => `${name}：${effect}`,
  bonus: effect => `专武：${effect}`,
  token: effect => `印记：${effect}`,
  full: effect => `满配：${effect}`,
  need: '配套 2 张解锁',
  casts: (count, damage) => `发动 ${count} 次　单次最高 ${damage} 伤害`,
  total: (damage, kills) => `流派大招累计 ${damage} 伤害　击杀 ${kills} 敌`,
  used: '（已用）',
  hunters: (count, total) => `追猎者 ${count} / ${total}`,
  shots: (shots, power, rate) => `弹道 ×${shots}　威力 ${power}　射速 ${rate}/秒`,
  forces: (drones, pierce, blast) => `僚机 ×${drones}　穿透 ${pierce}　爆裂 ${blast}`
}

// 战报与最后一击
export const resultText = {
  switch: core => `第 8 波转流 · ${core}`,
  next: name => `下局试试「${name}」`,
  terrain: move => `场地伤害 · ${move}`,
  evade: '红区出现时，及时移到没有红标的一路。',
  collision: '近身撞击',
  strike: (enemy, move) => `最后一击 · ${enemy}　${move}`,
  newBest: '刷新最快纪录',
  time: '累计交战用时',
  combo: (dodges, combo) => `精准闪避 ${dodges} 次　·　最高连杀 ${combo}`,
  kills: '击杀',
  streak: '最高连杀',
  score: '得分',
  hp: percent => `首领剩余生命 ${percent}%`,
  final: name => `终战 · ${name}`,
  endless: wave => `无尽 · 已守至第 ${wave} 波`,
  damage: (skill, casts, peak) => `${skill} ×${casts}　最高单次 ${peak} 伤害`,
  honours: names => `本局专精 · ${names.join('、')}`,
  achievements: (statues, bounties, dodges) => `打破雕像 ${statues} 座　·　悬赏 ${bounties} 次　·　精准闪避 ${dodges} 次`,
  record: '刷新最高分！　',
  duration: (minutes, seconds) => `坚持了 ${minutes} 分 ${seconds} 秒`
}

// 图鉴分类和导航
export const codexText = {
  cardLetters: ['A', 'B', 'C'],
  finalCode: 'F', godCode: 'G', schoolCode: 'S',
  enemy: '敌情',
  god: '古神',
  flow: '流派',
  pair: '双卡',
  quest: '专精',
  hidden: '隐藏路线',
  listen: '试听登场音',
  seen: '已遭遇',
  unseen: '未遭遇',
  elite: '精英',
  infected: '感染者',
  clue: '战前信物',
  entrance: '登场',
  sound: '声音线索',
  counter: '应对',
  strategy: '破招要领',
  hp: '相对生命',
  reach: '冲到防线',
  seconds: seconds => `约 ${seconds} 秒`,
  signal: '场地信号',
  help: '利用地形',
  debut: wave => `第 ${wave} 波首次登场`,
  challenge: '挑战试射',
  enemyTrial: '试射此敌',
  phase: phase => `从第 ${phase} 阶段开始试射`,
  practice: '练习',
  details: '详细说明',
  top: '返回说明开头',
  down: '向下翻阅说明',
  disclaimer: '试射不会计入正式进度',
  discoveries: found => `双卡发现 ${found} / 66`,
  challenges: count => `专精 ${count} / 32`,
  back: '返回',
  choose: '选择图鉴分类'
}

// 古神档案
export const godGuideText = {
  chapter: number => `第 ${number} 章`,
  archive: '古神档案',
  statue: '古神像',
  broken: '已破封',
  seen: '已遇见',
  unseen: '未遇见',
  list: '六尊古神像',
  next: '后续效果',
  boss: '对首领',
  tip: '用法提示',
  breakSeal: '打破封印',
  rule: '前四章第 2 波各有 1.5% 概率遇见（每局最多 1 尊）。三路火力共享计数且跨章保留，所需命中次数随出现章节递减：',
  bonus: '每打满 1/3 封印，全局伤害加成依次升至 10%、25%、50%。完全破封后可释放 3 次神力（冷却 10 秒，突围模式最后 1 次留给终战）。',
  replay: '破封回放',
  try: '试用神力'
}

// 流派图鉴和双卡检索
export const flowGuideText = {
  first: wave => `首次达成 · 第 ${wave} 波`,
  completed: '已完成',
  quest: '专精挑战',
  recipe: '隐藏配方',
  discovered: '已发现',
  unknown: '未发现',
  pivot: card => `第 8 波持有这两张普通牌，放弃稀有牌可转入此流派。第三张配套为「${card}」。`,
  mastered: '专精完成',
  convert: (gun, statue) => `由「${gun}」和「${statue}」转化，已有装备和印记仍然生效。`,
  all: '分支齐全',
  known: count => `已发现 ${count}/3`,
  hidden: '隐藏流派',
  main: '主流派',
  ultimate: name => `流派大招 · ${name}`,
  evolve: '满配进化',
  charge: '充能加速',
  trigger: (trigger, seconds) => `${trigger}。首招就绪后，视野内有怪即自动充能、满格自动放招。基础周期 ${seconds} 秒，雕像印记提速 15%，满配再提速 35%；专武让流派大招增伤 12%。`,
  core: name => `核心 · ${name}`,
  formed: '成型效果',
  gun: name => `专武 · ${name}`,
  weaponEffect: (note, bonus) => `${note}。${bonus}`,
  statue: name => `雕像 · ${name}`,
  imprint: '雕像印记',
  effect: '满配特效',
  full: '集齐 3 张配套、装备专武并打破对应雕像即满配；换走专武会暂停专武联动与满配，印记保留至本局结束。',
  strength: '试射强度',
  trial: '试用流派',
  link: name => `双卡联动 · ${name}`,
  chooseOne: '再选一张普通牌',
  chooseTwo: '先选两张普通牌',
  hint: '任意两张不同的牌都有归属。第 8 波之后才拿到的组合仍可点亮图鉴。',
  secret: '隐藏转流',
  branch: '流派分支',
  inspect: '查看流派与试射',
  search: '双卡检索',
  pair: '从十二张普通牌中任选两张，查看对应的核心和分支。',
  clear: '清空选择',
  summary: '同一流派的两张配套会自动激活分支。第 8 波可以放弃稀有牌转流，之后只记录新发现。',
  allQuests: '全部',
  open: '未完成',
  secretSchool: name => `隐藏 · ${name}流`,
  questTip: '选择一项挑战即可查看对应的打法。试射不计入正式进度。',
  empty: '这里暂时没有挑战记录。'
}

// 战役整备标题
export const draftHeadings = {
  core: '选择流派核心',
  normal: '选择永久强化',
  rare: '夺取首领战利品',
  branch: '确定最终分支',
  support: '选择本章支援',
  forge: '改造武器位',
  aid: '预备终战支援',
  bounty: '高压悬赏',
  advance: '战区简报',
  encounter: '迎战强敌',
  final: '终战简报',
  resupply: '远征补给'
}

// 武器改造
export const forgeText = {
  quick: { title: '快装', subtitle: '−12%', desc: '专武特效冷却缩短 12%，适合高频触发打法。' },
  heavy: { title: '重铸', subtitle: '+18%', desc: '专武特效伤害提升 18%，让每次爆发更痛。' }
}

// 终战支援
export const aidText = {
  heal: { title: '急救', subtitle: '+25', desc: '终战首次生命跌破 35 时，立即回复 25 生命。' },
  focus: { title: '聚焦', subtitle: '+20%', desc: '终战首次打出首领破绽后，额外增伤 20%，持续 5 秒。' }
}

export const mutations = ['涌潮提前 3 秒', '补给停留缩短 1 秒', '悬赏分数翻倍']

// 卡牌、简报和整备操作
export const draftText = {
  last: '最后一张配套',
  weight: '后续配套权重 ×1.65',
  unlock: (branch, skill) => `成型 · ${branch}　解锁${skill}`,
  full: '达成满配',
  all: '配套齐全',
  reset: ' · 可重选分支',
  pivot: name => `第 8 波可转 ${name}流`,
  link: (name, effect) => `激活 ${name} · ${effect}`,
  pair: (card, name) => `搭配 ${card} · ${name}`,
  independent: '独立生效 · 保留本系效果',
  matching: '本系配套',
  cross: '跨流派',
  rare: '首领稀有牌',
  keep: core => `保留 ${core}`,
  stack: '本局永久，可叠加',
  instant: '立即生效',
  branch: pair => `${pair} 分支`,
  current: '当前分支',
  support: '战区支援',
  supportTerm: '本章剩余 3 波生效',
  forge: '钢厂改造',
  forgeTerm: '换枪后依然保留至本局结束',
  finalTerm: '抵达零点天井终战生效',
  elite: '精英战',
  target: '重点敌人',
  final: '进入终战',
  engage: '迎战',
  defend: '开始防守',
  lastBattle: '最终决战',
  wave: wave => `本章第 ${wave} 波`,
  cleared: mode => `${mode}　/　已守住 24 波`,
  stage: (mode, wave) => `${mode}　/　第 ${wave} 波`,
  intel: (mechanic, strategy) => `终战情报 · ${mechanic}。${strategy}`,
  rival: name => `终敌 · ${name}`,
  change: name => `异变 · ${name}`,
  reveal: '查看终敌信物和三个阶段',
  settle: '结算',
  exit: '结算无尽并退出',
  key: action => `${action} (Esc)`,
  formed: '已成型',
  count: count => `配套 ${count}/3`,
  inspect: name => `查看${name}流的本局配套、武器和印记`,
  details: '详情',
  first: '3 选 1　/　第 8 波有机会更换核心',
  prepare: '战前自动回复 30 生命、大招能量补至至少 50，整备完毕即可开打！',
  second: '下一波可选第 2 张普通强化，第 8 波领取首领战利品。',
  upcoming: '守住防线，下一波迎战精英。',
  end: '击败章末首领后，可在下一章开始时结算。'
}

// 本局配套和转流对比
export const buildText = {
  formed: title => `成型 · ${title}`,
  change: name => `第 8 波可转${name}流`,
  phases: ['100–65%', '65–30%', '30% 以下'],
  clue: name => `终敌信物 · ${name}`,
  imprint: statue => `${statue}印记`,
  missing: items => `尚缺 ${items.join('、')}。`,
  sealed: '印记已激活',
  hits: count => `还需 ${count} 次命中`,
  intact: '待击破',
  equipped: '已装备',
  current: name => `当前 · ${name}`,
  owned: '已持有',
  pending: '待获取',
  active: '已激活',
  needCards: '需 2 张配套解锁',
  inactive: '待激活',
  charge: (effect, trigger) => `${effect} 充能加速：${trigger}。`,
  full: effect => `${effect} 自然充能再提速 35%。`,
  ready: '流派成型',
  branch: name => `分支 · ${name}`,
  prototypeName: name => `原型为「${name}」。`,
  bonus: (note, bonus) => `${note}。${bonus} 流派大招伤害额外 +12%。`,
  forge: name => `武器改造 · ${name}`,
  keep: '换枪保留',
  permanent: '本局永久',
  earn: '击破对应雕像获得',
  token: effect => `${effect} 流派大招自然充能提速 15%。`,
  collected: '已获印记',
  stamps: count => `${count} 枚`,
  effects: stamps => `${stamps.join('、')}（仅当前流派对应的印记生效）。`,
  god: name => `古神像 · ${name}`,
  boost: percent => `全伤害 +${percent}%`,
  released: remaining => `已破封，剩余神力 ${remaining} 次。`,
  progress: (hits, total) => `破封进度 ${hits} / ${total}（跨章保留）。`,
  final: aid => `终战 · ${aid}`,
  prepared: '已准备',
  support: name => `支援 · ${name}`,
  chapter: '本章有效',
  stacks: count => `${count} 层`,
  power: percent => `本局基础伤害 +${percent}%。`,
  link: name => `联动 · ${name}`,
  linkEffect: (cards, effect) => `${cards}。${effect}。`,
  preview: '本波选牌预览',
  effectsTitle: '本局效果',
  summary: name => `${name}流 · 本局详情`,
  count: count => `本系配套 ${count} / 3`,
  others: count => `　·　其他手牌 ${count}`,
  preserve: '保留并选稀有牌',
  switch: '转流后立即成型',
  unequipped: '待装备',
  earned: '已有印记',
  pivot: '转流',
  compare: '对比后决定',
  confirm: name => `确认转为${name}流`
}

// 悬赏和换牌
export const bountyText = {
  energy: '能量 +30',
  card: '换牌 +1',
  double: '2 万分',
  score: '1 万分',
  kills: '击破 3 名金标敌人',
  prize: (score, prize) => `本章勋章 · 生命 +20 · ${score} · ${prize}`,
  accepted: '已接取',
  accept: '接取悬赏',
  redrawn: '已换牌',
  redraw: count => `换一批 ×${count}`
}

// 选牌提示
export const draftHints = {
  core: '集齐 2 张配套成型并解锁流派大招，3 张配套 + 专武 + 雕像印记达成满配。',
  last: '最后一次普通选牌：多余的换牌次数自动转为 30 点大招能量。',
  redrawn: '本波已换牌，三张全为未持有的新牌。',
  redraw: '每波可换 1 次牌（换牌后取消配套权重加成）。',
  none: '已用完换牌次数，可通过悬赏补充。',
  switch: '本局仅此一次转流机会；直接选稀有牌则保留原核心。',
  rare: '本系流派已成型，挑选一张强力首领稀有牌。',
  branch: '保留所有已拿普通牌；三条分支任选一条启用。',
  accepted: '已接取悬赏（再点一次可取消）。',
  bounty: '悬赏自选，不接也能正常开打。',
  resupply: '本章异变规则持续 6 波，下章将轮换战区与新异变。'
}

// 战斗提示和补给
export const battleText = {
  charge: '悬赏完成 · 充能 +30',
  redraw: '悬赏完成 · 换牌 +1',
  bounty: (count, total) => `追猎者击破 ${count} / ${total}`,
  dodge: '精准闪避 · 反击',
  boss: '首领出现',
  rage: '狂怒阶段',
  avoid: '避开红色区域',
  support: '终战支援',
  aid: '急救 · 生命 +25',
  rewind: '逆时续命',
  restore: '回到开大时的生命',
  rebirth: '复活核心触发',
  revived: '生命回满 · 无敌 3 秒',
  charged: '大招已重新充满',
  power: '威力 +50%',
  rate: '射速 +25%',
  heal: amount => `回血 +${amount}`,
  immune: '护盾 3 秒'
}

// 击破和复生
export const banners = {
  defeated: '首领击破',
  score: '+10,000',
  phoenix: '浴火复生',
  revived: '生命 +50　·　涅槃已消耗',
  reflect: '完美反震',
  reflected: '重击已弹回'
}

// 古神登场和破封
export const divineText = {
  seal: (stage, bonus) => `封印 ${stage} / 3　全伤害 +${bonus}%`,
  move: move => `全伤害 +50%　${move}`,
  power: remaining => `剩余神力 ×${remaining}`,
  replay: '破封回放  ·  轻触返回', resonate: '三路共鸣',
  skip: (mode, hits) => `${mode}  ${hits} 击　/　轻触跳过`
}

// 战场标记和道具贴字
export const markers = {
  hours: ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'],
  hunter: '追猎者', gold: '黄 金', locked: '已锁装', fuel: 'F U E L',
  guard: '三倍门 · 防护补给',
  cut: seconds => `断流 ${seconds}s`,
  missing: hits => `还差 ${hits} 击`
}

// 场地机关和首领弱点
export const nodeText = {
  winch: '绞盘',
  pump: '排水泵',
  coolant: '冷却罐',
  pin: '星钉',
  cable: '亮索',
  drum: '卷筒',
  dial: '表盘',
  gill: '外鳃',
  pulley: '滑轮',
  hotLink: '白热节',
  tail: '尾节',
  lens: '真镜片',
  decoy: '假镜片',
  star: '星面',
  moon: '月面',
  salt: '盐结',
  jaw: '下颌',
  ticket: '验票框',
  knot: '绳结',
  lead: '领唱',
  chamber: '共鸣腔',
  rings: '合环'
}

// 精英招式。章末和终战招式与图鉴共用名称。
export const eliteMoves = {
  wrecker: '牵引反冲',
  ticker: '延迟落钟',
  gantry: '高空倒料',
  lens: '真假镜片'
}

// 首领预警
export const bossCues = {
  wrecker: '击断亮索 · 避开转向灯',
  pylon: '射亮卷筒 · 闪去松开的一路',
  ticker: '打破中央表盘 · 注意第二拍',
  newt: '射亮排水泵退潮 · 集火侧鳃',
  gantry: '射断滑轮 · 或打冷却罐',
  centipede: '打碎白热节 · 避开热浪',
  lens: '只打单圈实线的真镜片',
  queen: '跟住星环缺口 · 轰击月面',
  whale: '白沫先淹 · 退潮及时换边',
  conductor: '实心灯来真车 · 按 1/2 序号躲',
  smelter: '引第二拳砸在第一拳压板上',
  weaver: '躲带刺粗丝 · 射断发白绳结',
  choir: '先压领唱 · 站最低气柱旁',
  wolves: '月狼沿灼痕返扑 · 双环重合破防'
}

export const encounterText = {
  recoil: '天井反击　−5%', overload: '天井过载',
  reactor: '击破弱点或精准闪避 · 下击削去首领 5% 血',
  clash: '拳套对撞 · 瞄准胸炉'
}

// 场地警示
export const fieldText = {
  hazards: ['横风侧袭', '站台来车', '钢水倒灌', '星轨落点'],
  connected: '已接', grid: '电网',
  ticketHeal: hp => `拆钳回血 +${hp}`,
  rivet: step => `铆钉扇面 ${step}/3`,
  stone: step => `浮碑坠落 ${step}/3`,
  anchor: '回收锚链', shock: '水痕放电', firstMeteor: '第一颗陨石', secondMeteor: '第二颗陨石', steel: '炽热钢水'
}

// 战斗中的流派状态
export const statusText = {
  bank: (count, max) => `血库 ${count}/${max}`,
  guarded: (hp, guard) => `生命 ${hp} 盾 ${guard}`,
  health: hp => `生命 ${hp}`,
  rage: percent => `狂热 +${percent}%`,
  shield: '护盾 ×1',
  reflect: '反震',
  pulse: count => `横波 ${count}/18`,
  critical: '标记必暴',
  hunt: '搜索重甲',
  fast: '加速中',
  distance: meters => `${meters} / 5 米`,
  slash: '换路连斩',
  cut: '命中两路',
  orbs: count => `能量球 ×${count}`,
  casts: count => `大招 ×${count}`,
  sentry: count => `哨塔 ×${count}`,
  missiles: count => `导弹 ×${count}`,
  charged: '已蓄满',
  pierce: count => `穿透 ${count}/5`,
  wings: '双翼',
  volley: '轮射',
  release: '换路释放',
  prism: count => `折射 ${count}/6`,
  traps: count => `莲雷 ×${count}`,
  frozen: '冰冻中',
  aim: '索敌',
  fuse: '已贴弹',
  search: '寻敌',
  burn: count => `传火 ×${count}`,
  pull: '吸怪中',
  charging: '充能中',
  holding: '驻守中',
  return: '返航',
  deploy: '开大部署',
  wire: count => `引信 ×${count}`,
  wall: '换路建墙',
  readyWall: '冰墙就绪',
  fence: '电网冷却',
  opposite: '打另一侧',
  statue: '点亮雕像',
  rhythm: count => `连拍 ×${count}`,
  lotus: count => `血莲 ×${count}`,
  heal: hp => `回复 ${hp}`,
  barrier: amount => `屏障 +${amount}`,
  refund: amount => `返能 +${amount}`,
  kills: count => `击破 ${count}`,
  damage: amount => `${amount} 伤害`,
  casting: '发动中',
  ready: '已就绪'
}

// 战场指引
export const orderText = {
  leave: danger => `${danger} · 离开红区`,
  powers: ['绞盘拦怪', '排水退潮', '冷却破甲', '星钉定身'],
  devices: [
    '射亮绞盘 · 拦住这一路的敌人', '射亮排水泵 · 逼出水下敌人',
    '打碎冷却罐 · 降温脆化铁甲', '射亮星钉 · 定住同路敌人'
  ],
  cut: '倍率门被夹断 · 射黄色闸臂解封'
}

// 试射测伤
export const meterText = {
  done: '已完成挑战 · 可重新召唤',
  average: seconds => `${seconds} 秒均值`,
  left: seconds => `秒伤 · 剩 ${seconds} 秒`,
  direct: percent => `流派直伤 ${percent}%`,
  back: '回尸群'
}

// 试射场和雕像试用
export const rangeText = {
  retry: '重新挑战',
  restart: '重测本档',
  retryGod: '重试神力',
  trial: '实战试射',
  god: '试射 · 144 击',
  gold: '黄金雕像　·　24 秒',
  normal: '普通雕像　·　20 秒或储备道具'
}

// 专精挑战进度
export const mastery = {
  sides: (left, right) => `左 ${left} · 右 ${right}`,
  lanes: ['左', '中', '右'],
  separator: '、',
  elements: ['雷', '冰', '火'],
  marked: elements => `同一目标已中${elements}`,
  volleys: count => `齐射 ${count}`,
  skillHit: ' · 大招已命中',
  skillPending: ' · 待大招命中',
  remaining: lanes => `本轮还差${lanes}路`,
  magma: '熔岩灼烧',
  changed: ' · 已换路',
  change: ' · 待换路',
  damaged: '本轮护盾已受损',
  perfect: '无损反震',
  blades: time => `巨剑已命中 · 还剩 ${time}`,
  left: '左',
  right: '右',
  ring: side => `再击中${side}侧雕像光环`,
  bridge: (side, best, other) => `${side}端最佳 ${best} · 待从${other}端拦敌`,
  both: '两端最佳合计',
  blood: '本波有效回补',
  refund: '已返能 · 再开一次大招',
  orbs: shots => `再命中 ${shots} 轮吸收能量球`,
  casting: '首次大招进行中',
  touched: '本波中路已有敌人撞到你',
  defend: '已破雕像 · 守住中路到波末',
  middle: kills => `中路击杀 ${kills}`,
  broken: ' · 已破雕像',
  intact: ' · 待破雕像',
  rail: '本波一穿四',
  wings: '双翼已达标 · 合击精英',
  ice: time => `再坚持 ${time}不受伤`,
  fuse: '在目标近身前引爆',
  close: '近身强爆不会触发连锁小爆',
  stuck: '已贴弹 · 留意相邻敌人',
  critical: '限时触发必暴',
  route: ['先过左路', '再过中路', '再过右路', '已过三路'],
  dodge: (count, route) => `闪避 ${count} · ${route}`,
  recovered: '已回血 · 再触发一次回旋锯刃',
  low: '已跌破 40 · 回血到 60 生命',
  well: '本波聚满四敌',
  blocked: '格挡环刃已命中 · 待闪避',
  dodged: '闪避环刃已命中 · 待格挡',
  collision: '本波已有敌人撞到你',
  hold: '碰撞已达标 · 守到波末',
  pulse: '本波碰撞',
  steady: '已闪避 · 停稳续上蓄力',
  charge: '闪避后续蓄',
  fast: '本波已有快怪撞到你',
  seeker: '拦截已达标 · 守到波末',
  burn: '本局传火',
  cut: (time, lanes) => `${time}内再斩${lanes}路`,
  traps: '三路已命中 · 待连续炸雷',
  missing: lanes => `还差${lanes}路`,
  chained: ' · 已连续炸雷',
  prism: lanes => `还差${lanes}门`,
  required: weapon => `先装备${weapon}`,
  mines: '已埋雷',
  fireline: lanes => `双雷就绪 · 换到${lanes}路`,
  returning: '已离开机库 · 等待返航',
  leave: '先离开机库所在路',
  rampart: kills => `碎墙击杀 ${kills}`,
  evaded: ' · 已闪避',
  evade: ' · 待闪避',
  approach: ' · 待近敌触发',
  rhythm: (beats, moves) => `连中 ${beats} 拍 · 换路 ${moves}`,
  lotus: '主动接莲',
  next: side => `下一朵接${side}侧门缝`
}

// 出战角色和技能
export const heroText = {
  assault: {
    name: '猎隼', role: '突击兵',
    skill: assaultSkill, short: '狂暴',
    action: '弹道 +4，射速 +55%',
    passive: '达到 20 连杀后，射速 +10%',
    description: '火力全开清扫前方全场，额外增加 4 路子弹，射速提升 55%。'
  },
  frost: {
    name: '霜翎', role: '冰控兵',
    skill: '极寒冰封', short: '冰封',
    action: '冻结前方尸群，结束碎冰清场',
    passive: '每开火 5 次附带减速效果',
    description: '冻结前方全场普通尸群，结束时引爆碎冰清场；首领虽不冻结，但期间承受双倍伤害。'
  },
  guard: {
    name: '磐石', role: '重装兵',
    skill: '无敌反震', short: '反震',
    action: '期间无敌，格挡首领重击可反伤',
    passive: '每波自带 1 层护盾',
    description: '期间免疫所有伤害，开启、受击与结束时震击前方全场；挡住首领重击时，额外反弹其 8% 最大生命。'
  },
  volt: {
    name: '雷枭', role: '风暴统领',
    skill: '万雷天引', short: '雷暴',
    action: '连续降雷，每次最多连锁 8 敌',
    passive: '每开火 6 次触发一次连锁雷击',
    description: '每 0.4 秒向视野内敌人降下天雷，优先锁定首领，每次最多连锁 8 个目标。'
  },
  phoenix: {
    name: '赤鸾', role: '不死凰卫',
    skill: '焚天凰翼', short: '凰焰',
    action: '火凤横扫全场并回复生命',
    passive: '每局首次倒下原地复活，回复 50 生命',
    description: '每秒唤出一只火凤横扫前方全场并回复 5 生命，对首领造成 7 倍伤害。'
  },
  eclipse: {
    name: '夜冕', role: '虚空领主',
    skill: '永夜黑洞', short: '黑洞',
    action: '黑洞聚拢尸群，坍缩时引爆',
    passive: '两道影分身每开火 4 次同步齐射',
    description: '召唤黑洞牵引并减速前方尸群，期间分身攻速翻倍；结束坍缩时额外削去首领 8% 最大生命。'
  },
  tide: {
    name: '星澜', role: '星海领航',
    skill: '星海鲸落', short: '唤鲸',
    action: '唤鲸冲击，再按可提前无敌俯冲',
    passive: '走遍左中右三路掀起潮汐，回复 8 能量',
    description: '星鲸每 0.5 秒冲击前方全场；开大期间走遍三路可强化鲸落（最高 3 层）。开启 1.2 秒后再按可提前俯冲（期间无敌），额外削去首领 6%–12% 最大生命。'
  },
  chrono: {
    name: '刻昼', role: '逆时执政官',
    skill: '逆时王庭', short: '回溯',
    action: '记录弹伤，结束倒转时钟再结算',
    passive: '停步每 0.7 秒蓄 1 枚齿轮，移动时发射（满 3 枚扫三路）',
    description: '每秒震击前方全场；结束时令敌人再受期间 80% 弹伤，自身生命回溯至开大前（保留期间多回的血）。期间受致命伤自动触发回溯。'
  },
  fox: {
    name: '绯璃', role: '九尾灵主',
    skill: '九尾焚界', short: '唤灵',
    action: '召九尾清场，再按消耗魂火追击',
    passive: '每 6 杀或 4 次命中首领攒 1 缕魂火，每 3 缕每秒自动追击',
    description: '九尾每 0.5 秒横扫前方全场；再按大招每次消耗至多 3 缕魂火追击敌人并每缕回 3 生命。单次大招燃满 9 缕，引爆赤月额外削去首领 15% 最大生命。'
  }
}

// 难度
export const difficultyText = {
  normal: { name: '普通', rule: '四章 24 波，击败终极首领' },
  hard: { name: '困难', rule: '尸潮先锋冲锋，首领生命 +30%' },
  hell: { name: '地狱', rule: '双先锋夹击，地火追踪当前站位' }
}

export const breakout = difficulty => `${difficulty}突围`

// 武器
export const weaponText = {
  base: { name: '突击步枪', note: '持续自动开火' },
  star: { name: '高爆榴弹', note: '发射高爆熔核弹，命中范围爆炸' },
  prism: { name: '三束激光', note: '发射三道激光贯穿前方敌人' },
  storm: { name: '闪电步枪', note: '高压闪电在 8 个敌人间连续弹射' },
  void: { name: '黑洞重炮', note: '释放引力场，聚拢敌人后引爆' },
  frost: { name: '寒冰霰弹', note: '发射扇形冰刺，减速并冻伤敌人' },
  swarm: { name: '追踪导弹', note: '齐射 6 枚追踪导弹自动寻敌轰炸' },
  saw: { name: '回旋锯刃', note: '锯刃切入尸群，飞回时再斩一次' },
  solar: { name: '烈焰喷枪', note: '喷出大片持续灼烧的火海' },
  tide: { name: '冲击重炮', note: '横扫全场的冲击波击退前排敌人' },
  meteor: { name: '陨石天降', note: '在三处降下陨石，轰炸大片尸群' },
  helix: { name: '双蛇射线', note: '两道能量射线交错穿行清怪' },
  venom: { name: '强酸毒枪', note: '喷洒腐蚀毒液，在地面留下毒池' },
  orbit: { name: '浮游护刃', note: '4 把浮游刀刃环绕自身绞杀近敌' },
  bounce: { name: '弹射光球', note: '高速光球沿两侧护栏反复弹射' },
  turret: { name: '自动炮塔', note: '部署 2 座自动炮塔瞄准附近敌人' },
  cross: { name: '十字斩炮', note: '锁定尸群落下两道交叉刀光' },
  lotus: { name: '爆裂花炮', note: '射出花苞，在前方绽放环形弹幕' },
  mark: { name: '重型狙击', note: '锁定最高血量目标，一枪贯穿重甲' },
  sky: { name: '天基光束', note: '召唤光柱依次落下，横扫整排敌人' },
  spectrum: { name: '彩虹激光', note: '七彩激光从一侧横扫至另一侧' }
}

// 雕像和印记
export const statueText = {
  overload: {
    name: '超载弹幕', brief: '伤害翻倍 · 穿透 +2',
    description: '20 秒内伤害翻倍，常规子弹额外穿透 2 次。'
  },
  tempest: {
    name: '雷暴信标', brief: '每秒劈 4 道雷',
    description: '持续 20 秒，每秒雷击最多 4 名敌人，优先劈首领。'
  },
  rebirth: {
    name: '复活核心', brief: '致命伤满血复活',
    description: '储备道具：受致命伤时自动消耗，满血复活并无敌 3 秒（赤鸾优先用自身复活）。'
  },
  cell: {
    name: '充能电池', brief: '满能 · 再送一次大招',
    description: '立即充满大招；下次大招结束时自动消耗，再充满一次。'
  },
  lion: {
    name: '狮王战像', brief: '震伤并击退近敌',
    description: '每 2.5 秒震击前方中近距，击退普通敌人、重创首领。'
  },
  gale: {
    name: '疾风战像', brief: '射速 +55%',
    description: '常规射击射速提升 55%，可与技能、精准闪避叠加。'
  },
  glacier: {
    name: '冰川战像', brief: '定时大范围冰封',
    description: '每 4 秒释放寒潮，冻结前方大范围普通敌人 1.55 秒。'
  },
  jackal: {
    name: '护卫壁垒', brief: '格挡 3 次并反震',
    description: '自动抵挡 3 次伤害，每次反震并获 2 秒无敌。'
  },
  raven: {
    name: '鸦医战像', brief: '立刻回 15 · 5 杀回 2',
    description: '激活立刻回 15 生命，此后每击杀 5 名敌人回复 2 生命。'
  },
  eye: {
    name: '必暴之眼', brief: '子弹必定暴击',
    description: '所有子弹必定暴击，搭配「致命暴击」可打 3 倍暴伤。'
  },
  sun: {
    name: '烈阳神皇', brief: '太阳光柱横扫三路',
    description: '召唤烈阳，在三路间来回扫射贯穿尸群的太阳光柱。'
  },
  abyss: {
    name: '黑洞女皇', brief: '聚怪 · 定时坍缩',
    description: '旋涡持续聚怪，每 4 秒坍缩一次，额外削去首领 2.5% 最大生命。'
  },
  dragon: {
    name: '双龙战尊', brief: '双龙交错横扫',
    description: '每 2 秒放出两条雷龙交错扫过全场，重创首领。'
  },
  seraph: {
    name: '绯翼天使', brief: '降刃攻击 · 回血',
    description: '每 1.2 秒向各路降下光刃（优先锁首领），命中回复 3 生命。'
  },
  hive: {
    name: '蜂巢战像', brief: '6 枚导弹护两翼',
    description: '每 2 秒放出 6 枚追踪导弹，优先拦截两翼，再追首领。'
  },
  furnace: {
    name: '烈焰熔炉', brief: '灼烧最挤一路',
    description: '每 3 秒点燃敌人最多的一路，持续灼烧 2 秒。'
  },
  twins: {
    name: '双刃剑圣', brief: '左右两路交叉斩',
    description: '每 2 秒在左右两路各落一记交叉斩，无侧敌时转向首领。'
  },
  flower: {
    name: '莲雷母像', brief: '三路自动埋雷',
    description: '在三路各埋 1 枚莲雷，触敌爆炸，每 4 秒补齐空位。'
  },
  titan: {
    name: '陨星泰坦', brief: '轰最高血 · 二次爆',
    description: '每 3 秒向血量最高目标砸落星核，1 秒后原地复爆。'
  },
  rainbow: {
    name: '彩虹先知', brief: '七彩激光横扫全场',
    description: '每 3 秒从一侧横扫七彩光束，下次从另一侧扫回。'
  }
}

// 流派绝技
const continuousFire = '持续开火射击'
export const artText = {
  blood: {
    name: '血翼吸魂', trigger: '吸血、血库回血',
    formed: '放出 6 道血脉抽干周围尸群，每道回 2 生命，最后引爆血核；溢出治疗化为最高 8 点屏障。',
    full: '进化：血脉增至 12 道，血爆范围大幅扩大，屏障上限升至 18 点。'
  },
  rage: {
    name: '狂暴双锯', trigger: '生命越低充能越快',
    formed: '甩出 2 把巨型锯刃纵贯尸群再飞回手中；生命低于 40 时锯刃伤害 +55%。',
    full: '进化：4 把锯刃从两侧夹击，返程咬合再爆一次；低血时锯刃伤害翻倍。'
  },
  surge: {
    name: '天穹光枪', trigger: '施放角色大招',
    formed: '落下 4 柄光枪追击强敌，共返还 28 点大招能量（大招期间返能在结束时到账）。',
    full: '进化：7 枪齐落接十字圣光轰炸，共返还 56 点大招能量。'
  },
  sentry: {
    name: '重装机群', trigger: '重型哨机命中',
    formed: '2 架重型哨机常驻守线，每次爆发齐射 12 发重击；打雕像和走位时也会主动追怪。',
    full: '进化：增至 4 架重型哨机，齐射 24 发，常驻自动射击全面提速。'
  },
  seeker: {
    name: '蜂巢弹雨', trigger: '命中快怪、精英或首领',
    formed: '肩舱齐射 10 枚追踪弹头，优先炸掉快怪；原目标倒下自动转火下一个。',
    full: '进化：22 枚弹头连番俯冲，爆炸范围扩大；场上只剩首领时集中轰炸。'
  },
  hangar: {
    name: '战机回航', trigger: '开大与大招结束',
    formed: '3 架战机向三路俯冲再折返你身边，去程和返程各打一次；走位可控制返航路径。',
    full: '进化：扩编至 5 架战机，每架安全返航为你返还 5 点大招能量。'
  },
  ward: {
    name: '巨盾横推', trigger: '格挡或精准闪避',
    formed: '巨型镜盾横推全场，推进期间抵挡来袭伤害；成功格挡可大幅加快下次充能。',
    full: '进化：推盾时获 16 点屏障，随后三面巨盾从空中反砸三路。'
  },
  pulse: {
    name: '地裂震波', trigger: continuousFire,
    formed: '掀起横贯三路的震荡断层，将普通敌人整排推退 3 米、打断冲锋。',
    full: '进化：连掀三道断层，后浪自动追击被推远的敌人。'
  },
  ice: {
    name: '永冬冰狱', trigger: '命中冰冻、减速或首领',
    formed: '6 根巨冰锥锁死敌群同时爆裂；对首领凿出破绽，2 秒内承受额外 20% 子弹伤害。',
    full: '进化：12 根冰锥封场且冰爆范围扩大，对首领的易伤延长至 3.5 秒。'
  },
  fuse: {
    name: '流星轰炸', trigger: '爆裂弹命中或击杀',
    formed: '降下 5 颗陨石，落地前先引爆范围内的延时炸弹，末颗引发超大范围重击。',
    full: '进化：9 颗陨石追踪尸群连砸，小陨石爆炸范围全面扩大。'
  },
  well: {
    name: '黑洞坍缩', trigger: '黑洞聚怪或攻击首领',
    formed: '召唤黑洞吸拢大片敌人；每多卷入 1 个目标坍缩伤害 +8%（最高 +80%）。',
    full: '进化：吸怪范围大幅扩大，坍缩后释放新星横扫全战场。'
  },
  burn: {
    name: '炼狱火海', trigger: '命中燃烧中的敌人',
    formed: '火墙沿目标所在路焚烧近 3 秒，满层燃烧的敌人承受额外 40% 火海伤害。',
    full: '进化：熔岩同时铺满三路，喷发时立即引爆场上所有燃烧目标。'
  },
  traps: {
    name: '千叶雷阵', trigger: '击杀敌人或主动换路',
    formed: '在三路布下 6 朵莲雷并依次引爆，轰炸大范围尸群。',
    full: '进化：9 朵莲雷交错盛开、范围更大，同一目标可吃多次重叠爆炸。'
  },
  rampart: {
    name: '冰霜重锤', trigger: '换路或精准闪避',
    formed: '冻住一排敌人后砸下重锤，震碎附近冰墙并溅射扇形冰片追击后排。',
    full: '进化：紧跟砸下第二柄重锤，碎冰向两侧大范围扩散。'
  },
  fireline: {
    name: '火索绞杀', trigger: '穿过不同路的倍率门',
    formed: '两道燃烧火索从两侧向中路合拢，敌人触线即爆，中路再吃一次合击。',
    full: '进化：合击后火索反向横扫两翼，对幸存敌人二次结算。'
  },
  lotus: {
    name: '红莲花雨', trigger: '弹道跨门或切换路线',
    formed: '9 枚花瓣向你飞回，沿途切伤敌人，每片回 1 生命，最后结成 8 点屏障。',
    full: '进化：增至 18 枚花瓣，屏障升至 18 点，收拢时再向前掀起花浪。'
  },
  elements: {
    name: '雷冰火三罚', trigger: '触发元素特效',
    formed: '6 处落点分三拍结算：先落雷、再冰封、后火爆，可全部砸在同一首领身上。',
    full: '进化：每拍点亮三处，最后三元汇合在强敌身上再引爆一次。'
  },
  hunt: {
    name: '死线狙杀', trigger: '常规射击暴击',
    formed: '锁定血量最高目标，一枪穿透整条射线；主目标若是普通敌人直接秒杀。',
    full: '进化：连续狙杀 3 次；场上只剩首领时，3 发重击全部灌在它身上。'
  },
  dash: {
    name: '幻影连射', trigger: '持续横向移动',
    formed: '2 道幻影交错追射 12 次；幻影在场时走位可额外提高 25% 射速。',
    full: '进化：增至 4 道幻影齐射 24 次，命中后周围追加溅射伤害。'
  },
  cut: {
    name: '万刃乱斩', trigger: '换路或命中不同路',
    formed: '5 次瞬斩切向不同敌人，最后在强敌身上劈出高伤十字斩。',
    full: '进化：10 次瞬斩后十字斩再转 45 度，八向斩击分割全场。'
  },
  charge: {
    name: '熔星巨炮', trigger: '停在同一路蓄力',
    formed: '蓄力 0.75 秒后沿锁定路持续轰击并在目标处复爆；炮口亮起即可走位离开。',
    full: '进化：炮束宽度翻倍，复爆范围大幅扩大。'
  },
  rail: {
    name: '三路贯星', trigger: '强化穿透弹命中或打首领',
    formed: '三路齐发无视护甲的贯穿炮，第二轮从远端折返再穿一次。',
    full: '进化：双轨齐发、回程二次贯穿，且返程伤害高于去程。'
  },
  volley: {
    name: '双龙弹雨', trigger: continuousFire,
    formed: '双翼扇形齐射 3 轮穿透弹幕（每轮 13 发；属流派大招，不消耗门或雕像次数）。',
    full: '进化：升级为连续 5 轮横扫三路，每轮 21 发穿透弹幕。'
  },
  prism: {
    name: '棱镜光网', trigger: '射击穿门（无门时命中）',
    formed: '4 面棱镜连成折跃光路，反复切割沿途所有敌人。',
    full: '进化：8 面棱镜织成光网，同一敌人可同时吃多道光束切割。'
  },
  circuit: {
    name: '双极雷狱', trigger: '命中雕像光环',
    formed: '两侧光环同时放电，高压雷网从远端扫到脚下再扫回（雕像打爆后依然可用）。',
    full: '进化：升级为双层雷网往返扫荡，首轮还会短暂停住普通敌人。'
  },
  rhythm: {
    name: '时序圣钟', trigger: '踩准亮门节拍',
    formed: '三拍依次点亮三路，钟响劈下纵贯光柱；踩准节拍可大幅加快下次充能。',
    full: '进化：第 3 拍后追加三路齐奏光柱，一次性清扫整片战线。'
  }
}

// 流派分类
export const familyText = {
  sustain: '续航与反击',
  movement: '命中与走位',
  support: '大招与支援',
  formation: '弹道与布阵',
  control: '控场与引爆'
}

// 流派和专精。每组分支依次对应 AB、AC、BC，隐藏流派没有分支。
export const schoolText = {
  blood: {
    name: '吸血', core: '鲜血储库',
    monument: statueText.raven.name, gear: weaponText.venom.name,
    hook: '边打雕像边回血，残血自动补回',
    intro: '每秒首次子弹命中回复 1 生命；满血时多余治疗存入血库（上限 3 点），受伤 1 秒后自动回血。',
    formed: '生命低于 50 时，每次吸血改为回 2 点；满血且血库已满时，改为追加 1 倍伤害。',
    bonus: '命中毒雾里的敌人可额外吸血（每 2 秒最多回 1 点）。',
    token: '血库上限由 3 点升至 8 点，受伤后仅需 0.5 秒就开始回血。',
    final: '血库回血时向周围 3 名敌人射出血刺，每刺 2 倍伤害（冷却 4 秒）。',
    title: '绝地续航',
    quest: '同一波触发 3 次血库回血，且每次实际回复至少 2 点生命。',
    branches: [
      ['血债回收', '满血暴击时，把 1 点溢出治疗寄存在敌人身上（最多 3 层）；目标阵亡或 3 秒后返还。'],
      ['血库化盾', '开角色大招时，把血库转为等量护盾持续至大招结束，没用完的原数退回血库。'],
      ['暴击蓄伤', '满血满库时的追伤暂存起来（最多 3 次），下次暴击一次性打出；开大招时立即结算。']
    ]
  },
  elements: {
    name: '元素', core: '三元连锁',
    monument: statueText.tempest.name, gear: weaponText.storm.name,
    hook: '雷、冰、火轮番触发，连环特效清场',
    intro: '每命中 6 次射击，依次触发雷、冰、火特效（伤害 1.5 / 1 / 2 倍，冷却 0.35 秒）。',
    formed: '每第 3 次特效会同时重放上一种特效。雷劈 3 敌、冰减速 1 秒、火炸小范围。',
    bonus: '闪电步枪命中敌人后，下次元素特效少需 1 次射击（每次放电计 1 次）。',
    token: '雷特效多弹射 2 名敌人；场上只剩单目标时改为追加 1 次半伤雷击。',
    final: '第 3 次特效改为雷、冰、火同时爆发（额外特效不重复计数）。',
    title: '三元齐发',
    quest: '让同一名精英或首领在 4 秒内吃齐雷、冰、火三种特效。',
    branches: [
      ['导电冰爆', '雷击减速敌人会留下电印；下次冰特效引爆电印，向两侧放电。'],
      ['暴击引雷', '暴击给敌人挂上火星（最多 3 敌）；下次雷特效优先劈向火星并引爆。'],
      ['冰火二段', '冰特效后的下一次火特效变为前后两段爆炸；打出暴击可将第二段拉回该目标身上。']
    ]
  },
  surge: {
    name: '大招', core: '能量循环',
    monument: statueText.cell.name, gear: weaponText.sky.name,
    hook: '大招结束返能量，快速连开大招',
    intro: '每次角色大招结束后返还 15 点大招能量（最高充至 100）。',
    formed: '开启大招时三路各落 1 束圣光，每束 3 倍伤害，优先砸向精英。',
    bonus: '角色大招期间，天基光束的开火间隔缩短 25%。',
    token: '大招期间每击杀 8 敌或命中首领 8 次射击，结束再返 5 能量（上限 +15）。',
    final: '每波首次大招结束，原地留下 2 秒光阵，每 0.5 秒追击高血量目标。',
    title: '连开大招',
    quest: '同一波施放 2 次角色大招，且第 2 次开大前消耗过返还能量。',
    branches: [
      ['终结圣光', '把开大时的三束圣光留到大招结束再放，追击幸存目标且伤害 +30%。'],
      ['拾球充能', '返能改为掉落 3 颗能量球，每命中 5 次射击吸收 1 颗（每颗回 6 点）。'],
      ['纵贯光廊', '三束圣光改为沿当前路依次向前推进；期间首次换路可拐弯射向新一路。']
    ]
  },
  sentry: {
    name: '哨塔', core: '自动哨塔',
    monument: statueText.seraph.name, gear: weaponText.turret.name,
    hook: '哨塔帮守两侧，自己专心打雕像',
    intro: '召唤 1 座常驻哨塔，每 0.65 秒攻击最近敌人（1 倍伤害，不占僚机上限）。',
    formed: '左右各驻 1 座哨塔，优先清理两侧漏怪；安全时集火首领或协助守中路。',
    bonus: '自动炮塔部署的临时炮塔优先集火常驻哨塔的目标，且伤害 +20%。',
    token: '哨塔连续命中同一目标 3 次，降下 2 倍伤害光刃（冷却 1.2 秒）。',
    final: '每触发 3 次光刃召来 1 架绯翼无人机，协战 5 秒（场上最多 1 架）。',
    title: '中路铁壁',
    quest: '本波击破 1 座侧路雕像，哨塔在中路击杀 3 敌且中路无敌人近身撞到你。',
    branches: [
      ['交叉扫射', '两座哨塔轮守两侧；触发轨道激光时互换位置，对交叉线敌人扫射一次。'],
      ['医疗护航', '生命低于 50 时，1 座哨塔转为护航，每连中 4 次回 1 生命，满 60 后回原位。'],
      ['前线空降', '轨道激光命中后，将 1 座哨塔空降到最远命中点向回扫射 2 秒（击杀即归队）。']
    ]
  },
  rail: {
    name: '穿透', core: '贯穿狙击',
    monument: statueText.overload.name, gear: weaponText.prism.name,
    hook: '对准尸潮纵深，一枪打穿整排敌人',
    intro: '每开火 5 次，正中 1 发变为强化穿透弹，额外获得 3 次穿透。',
    formed: '强化穿透弹首次穿透敌人后，向后方射出短光束造成 2 倍伤害。',
    bonus: '三束激光同时命中同一敌人时，第 2 束起每束伤害 +20%。',
    token: '穿透第 2 名敌人后，强化穿透弹的下一次命中额外造成 2 倍伤害。',
    final: '强化穿透弹在最远命中点折返一次（半伤，不分裂也不计雕像次数）。',
    title: '一穿到底',
    quest: '单发强化穿透弹依次命中 4 名不同敌人，同一波完成 3 次。',
    branches: [
      ['双翼穿透', '强化弹改为左右最外侧各 1 发，各自穿透 2 次、造成 70% 伤害，兼顾两翼纵深。'],
      ['全路贯穿', '强化弹与轨道激光在 1 秒内同中一只重甲时，短光束改为贯穿全路。'],
      ['斜光交汇', '最外两路子弹同时命中不同路时，下次强化弹改从两侧斜射半伤激光在中路交汇。']
    ]
  },
  volley: {
    name: '多重', core: '两翼齐射',
    monument: statueText.dragon.name, gear: weaponText.helix.name,
    hook: '主炮打眼前，副弹扫清两翼或合击首领',
    intro: '每开火 2 次，交替向左侧或右侧额外射出 1 发半伤副弹。',
    formed: '改为左右两侧同时发射副弹；侧路无怪时自动转向当前瞄准的目标。',
    bonus: '双蛇射线两道射线交汇时，向两侧弹出短光刃（每次开火最多 2 次）。',
    token: '同一敌人 1 秒内连吃 2 发副弹，追加 2 倍伤害龙息（冷却 0.8 秒）。',
    final: '每触发 3 次龙息，升级为双龙交错横扫三路，各造成 3 倍伤害。',
    title: '左右通吃',
    quest: '同一波用左右副弹各击杀 5 名敌人，再让两发副弹同时命中一名精英。',
    branches: [
      ['跨路电弧', '左右副弹打中不同路时，在落点间拉起电弧伤害沿线敌人。'],
      ['外路火带', '副弹改为沿左右外路直飞，在首个落点留下 1.5 秒火焰区。'],
      ['雷火合弹', '两发副弹命中同一目标时合为雷火弹，击杀后向相邻路溅射爆炸。']
    ]
  },
  ice: {
    name: '冰冻', core: '寒冰碎裂',
    monument: statueText.glacier.name, gear: weaponText.frost.name,
    hook: '冻住冲脸快怪，碎冰控住一大片',
    intro: '每 2 秒冰冻最靠前的普通敌人 1 秒；场上只剩首领时改为 2 倍寒击。',
    formed: '冰冻结束或目标死亡时发生碎冰，减速周围 3 米内敌人 1.5 秒。',
    bonus: '寒冰霰弹首次命中减速敌人时，额外冰冻 0.6 秒（单目标冷却 3 秒）。',
    token: '碎冰半径扩至 4 米；波及首领额外造成 2 倍伤害（冷却 1 秒）。',
    final: '每第 3 次碎冰顺路再冻结最多 4 名敌人 0.8 秒（不二次碎冰）。',
    title: '冰封防线',
    quest: '在敌人逼近防线时，用碎冰同时减速至少 5 敌，且随后 3 秒不受伤。',
    branches: [
      ['寒冰长廊', '碎冰改为沿弹道铺出一条减速冰带，持续 2 秒。'],
      ['僚机传冰', '1 号僚机优先锁定快解冻的目标；提前击杀可将剩余冰冻传给最近快怪。'],
      ['后排冰封', '僚机子弹穿透 2 名敌人后，下次冰冻改锁该路最后方敌人（保留 3 秒）。']
    ]
  },
  fuse: {
    name: '爆破', core: '延时炸弹',
    monument: statueText.sun.name, gear: weaponText.meteor.name,
    hook: '先贴定时炸弹，等怪聚拢连环炸翻',
    intro: '每 2 秒给首个命中敌人贴上炸弹，阵亡或 2 秒后引爆造成 3 倍范围伤害。',
    formed: '主爆炸会在附近 2 名敌人身上各引发 1 次半伤连锁小爆（仅传染一层）。',
    bonus: '陨石天降优先砸向炸弹目标，命中即刻提前引爆且爆炸半径 +1 米。',
    token: '每次主爆炸原地留下 1.5 秒火池，每 0.5 秒造成 0.5 倍伤害。',
    final: '每累计 3 次主爆炸，在尸群最密处追加一轮陨石雨（单首领则集中轰炸）。',
    title: '一炸带俩',
    quest: '同一次主爆炸引发的 2 次连锁小爆，各自炸死一名不同敌人。',
    branches: [
      ['僚机空投', '贴弹目标阵亡未炸时，僚机将炸弹搬到该路最密处，0.3 秒后引爆。'],
      ['近身强爆', '贴弹目标逼近防线时立即引爆且主爆伤害 +40%（取消本次小爆）。'],
      ['导弹追爆', '2 次小爆改为由僚机各带一枚追向不同路，优先拦截快怪。']
    ]
  },
  hunt: {
    name: '暴击', core: '猎杀标记',
    monument: statueText.eye.name, gear: weaponText.mark.name,
    hook: '自动标记最厚目标，枪枪必暴点杀重甲',
    intro: '每 2 秒标记视野内血量最高的敌人，下一次子弹命中必定暴击。',
    formed: '触发必暴后暴露弱点 1 秒，期间后续子弹对其伤害 +20%。',
    bonus: '重型狙击优先瞄准标记目标，命中延长弱点 0.6 秒（每次标记限 1 次）。',
    token: '子弹命中标记目标时，额外造成一次 2 倍伤害（冷却 1 秒）。',
    final: '命中标记可直接斩杀 20% 血以下非首领；对首领改为 5 倍追击（冷却 2 秒）。',
    title: '精准点杀',
    quest: '在同一名首领身上消耗 4 次标记，每次都在标记出现后 1 秒内打出必暴。',
    branches: [
      ['弱点继承', '目标在弱点期间阵亡，剩余弱点时间自动传给下一只重甲。'],
      ['定点必暴', '轨道激光命中标记目标时，在原地留弱点 1.5 秒，随后射入首弹必暴。'],
      ['死盯当前路', '连续 1 秒不换路，标记改锁当前路最厚敌人；一换路立刻恢复全场索敌。']
    ]
  },
  dash: {
    name: '疾速', core: '走位提速',
    monument: statueText.gale.name, gear: weaponText.bounce.name,
    hook: '越走位射速越快，躲招顺便飙火力',
    intro: '累计横向移动 5 米，获得 1.5 秒 +18% 射速（重复触发刷新时长）。',
    formed: '触发精准闪避立即激活提速，且时长延长至 3 秒。',
    bonus: '提速期间，弹射光球首次撞墙分裂出 1 枚半伤光球（每次发射限 1 次）。',
    token: '提速结束后额外保留 1 秒 +9% 射速（不与主提速叠加）。',
    final: '提速期间换路，在刚离开的路留下一道往返跳弹持续 1 秒（冷却 1.5 秒）。',
    title: '游走三路',
    quest: '单波完成 2 次精准闪避，且在提速状态下依次走过左、中、右三路。',
    branches: [
      ['甩尾补枪', '开始提速时，外侧两路子弹向刚离开的路斜射 0.8 秒，停步恢复扇形。'],
      ['二段提速', '精准闪避的 3 秒提速拆为两段：4 秒内再次换路启动第 2 段。'],
      ['折返收束', '横穿中路后，最外侧子弹向同侧靠拢 1 秒；若折返则立刻转向另一侧。']
    ]
  },
  rage: {
    name: '残血', core: '越残越强',
    monument: statueText.rebirth.name, gear: weaponText.saw.name,
    hook: '血量越低伤害越高，残血触发爆发锯刃',
    intro: '每损失 10 点生命，子弹伤害 +4%（最高 +24%）。',
    formed: '生命跌破 40 时放出 2 枚回旋锯刃；需回血至 60 以上才能再次触发。',
    bonus: '回旋锯刃飞回时继承出手时的最高残血增伤；低血时返程再 +15% 伤害。',
    token: '回血后，回血前的更高增伤还会保留 4 秒（不叠加）。',
    final: '每波首次跌破 40 血或复活后，锁定满额残血增伤 8 秒，锯刃再折返一次。',
    title: '绝地反杀',
    quest: '不触发复活，从 40 血以下回血到 60 以上，并在同一波再触发一次回旋锯刃。',
    branches: [
      ['延迟回血', '低于 40 血时把杀敌回血暂存（最多 6 点），换路或 3 秒后再回，保持高伤。'],
      ['电锯连弧', '残血触发的两枚锯刃间拉起电弧直到返程结束，沿途敌人受电击。'],
      ['回血电幕', '从 40 以下回血至 60 以上时，在当前路留一道 2 秒电幕（再跌破 40 重置）。']
    ]
  },
  well: {
    name: '引力', core: '聚怪黑洞',
    monument: statueText.abyss.name, gear: weaponText.void.name,
    hook: '把散怪吸成一团，集中火力一波带走',
    intro: '每 3 秒在当前路最近敌人处生成黑洞，吸拢周围普通敌人 1.5 秒。',
    formed: '聚满 4 名敌人立即提前引爆，造成 4 倍伤害（首领直接算 4 名，但不受拉扯）。',
    bonus: '黑洞重炮优先落在流派黑洞上，相遇时延长 0.6 秒牵引（每洞限 1 次）。',
    token: '被黑洞吸过的敌人减速 30%，持续 1.5 秒。',
    final: '黑洞结束时沿该路射出往返光束，去程 3 倍、回程 1.5 倍伤害。',
    title: '一网打尽',
    quest: '同一波让 3 个黑洞各自吸满至少 4 名普通敌人（不含首领）。',
    branches: [
      ['蓄爆冰洞', '黑洞先减速再聚怪，聚满 4 敌不提前炸，等轨道激光穿过或结束时再爆。'],
      ['双爆熔洞', '黑洞改在轨道激光最后命中处生成，引爆变为间隔 0.6 秒的两次爆炸。'],
      ['冰火黑洞', '前 0.8 秒冰环减速、后 0.7 秒外圈灼烧；提前引爆时火焰留到结束。']
    ]
  },
  ward: {
    name: '反震', core: '护盾反击',
    monument: statueText.jackal.name, gear: weaponText.orbit.name,
    hook: '靠护盾和精准闪避打出高额反击',
    intro: '每波自带 1 层流派护盾；抵挡伤害破碎时震伤周围近敌，造成 3 倍伤害。',
    formed: '格挡或精准闪避时放出环刃，扫过近敌再飞向前排（冷却 1.5 秒）。',
    bonus: '浮游护刃每轮首次命中时，向最近远敌射出 1 枚 2 倍伤害护刃。',
    token: '每波首次成功反震后，重新生成 1 层流派护盾（不叠加）。',
    final: '反震时额外复制一圈环刃飞向攻击者所在路（无攻击者则飞向最挤一路）。',
    title: '攻守兼备',
    quest: '同一波通过格挡和精准闪避各打出一次环刃，且两次都命中敌人。',
    branches: [
      ['冰镜回血', '流派盾破碎结成冰镜减速近敌 1 秒，命中至少 3 敌时回复 2 生命。'],
      ['蓄刃反击', '有盾时精准闪避暂存 1 枚环刃，盾碎时向闪避反方向射出。'],
      ['护体旋冰', '精准闪避打出的环刃先绕身旋转 0.8 秒减速近敌，再向前排飞出。']
    ]
  },
  pulse: {
    name: '震荡', core: '击退横波',
    monument: statueText.lion.name, gear: weaponText.tide.name,
    hook: '把前排尸群推回去撞后排，守线超稳',
    intro: '每开火 18 次放出一道横波，将普通敌人击退一段距离（冷却 0.8 秒）。',
    formed: '被击退的敌人撞到后排时，双方各受 1.5 倍伤害（每次横波限 1 次）。',
    bonus: '同一敌人 1 秒内先后吃下冲击重炮和横波，追加一击（冷却 1.5 秒）。',
    token: '横波附带 1 秒减速；首领不吃击退减速，改为承受 3 倍伤害。',
    final: '横波抵达远端后回扫一次（只打伤害，不会把怪拉向玩家）。',
    title: '人仰马翻',
    quest: '同一波打出 5 次前后排碰撞，且全程没被普通敌人撞到。',
    branches: [
      ['僚机侧推', '每隔一次横波，由僚机把怪从人少一侧横向推向人多一侧。'],
      ['重甲放电', '横波撞到重甲时取消对其击退，改为分出两条横向电流电击周围。'],
      ['向中挤压', '左右两路都有怪时，横波从两侧往中路挤压，撞到一起触发碰撞伤害。']
    ]
  },
  charge: {
    name: '蓄力', core: '停步重炮',
    monument: statueText.titan.name, gear: weaponText.star.name,
    hook: '站稳蓄力轰一炮，走位躲招不丢进度',
    intro: '停在同一路 1.6 秒发射蓄力炮，对该路血量最高的目标造成 4 倍伤害。',
    formed: '换路时已有蓄力保留 0.8 秒，躲完红区停稳就能接着蓄。',
    bonus: '蓄力炮与高爆榴弹命中同一目标，引发半伤复爆（冷却 1.6 秒）。',
    token: '蓄力时间缩至 1.35 秒；场上没怪时满蓄会自动存着，见怪即轰。',
    final: '蓄力炮先贯穿当前路，再在血量最高的命中目标处复爆（每炮限 1 次）。',
    title: '稳中求胜',
    quest: '蓄力期间走位躲避预警，并在保留时间内停稳续上蓄力，单波完成 2 次。',
    branches: [
      ['远距破甲', '不换路连续蓄满 2 次，第 2 炮直打最远重甲并贯穿沿途敌人。'],
      ['大招存蓄', '开大招时锁住当前蓄力，结束时在新路立刻续蓄（不与换路保留叠加）。'],
      ['换路带炮', '满蓄后换路可将这炮暂存最多 2 秒，下次停稳或开大时从新路轰出。']
    ]
  },
  seeker: {
    name: '追踪', core: '追踪飞弹',
    monument: statueText.hive.name, gear: weaponText.swarm.name,
    hook: '自动追杀漏网快怪，弹头绝不打空',
    intro: '每 2 秒自动射出 2 枚追踪导弹，优先拦截两侧快怪，每枚 1.5 倍伤害。',
    formed: '两侧没怪时合并追击首领，第 2 枚额外造成 2 倍伤害。',
    bonus: '追踪导弹优先分散锁敌，多余导弹自动集中轰击同一精英。',
    token: '追踪导弹命中后挂 1 秒标记，下一枚导弹对该目标伤害 +30%。',
    final: '导弹原目标阵亡时可重新转火一次；只剩首领时多发 1 枚导弹。',
    title: '片甲不留',
    quest: '同一波用追踪导弹分别在左、右两路各拦截 3 名快怪，且无快怪撞到你。',
    branches: [
      ['暴击引弹', '暴击精英后留 2 秒标记，优先吸引 1 枚导弹追击，另一枚照常护边。'],
      ['绕侧包抄', '左右外侧子弹标记首中敌人，导弹从护栏侧面折入优先击杀。'],
      ['四弹收割', '两翼暴击不同目标时，下一波拆成 4 枚半伤小弹，专挑残血收割。']
    ]
  },
  burn: {
    name: '灼烧', core: '叠加燃烧',
    monument: statueText.furnace.name, gear: weaponText.solar.name,
    hook: '叠火持续烧血，专克血厚的重甲和首领',
    intro: '子弹命中点燃敌人 3 秒，每秒 0.5 倍伤害，最高叠 3 层（单目标每 0.4 秒叠 1 次）。',
    formed: '首次叠满 3 层时，向最近敌人传染 1 层火（传染的火不继续传播）。',
    bonus: '烈焰喷枪留下 2 秒火带，踩上去的敌人每秒叠 1 层火。',
    token: '燃烧持续时间 +1 秒；对已燃烧的重甲每次灼烧伤害 +20%。',
    final: '满层后再刷新燃烧，立刻额外结算一次灼烧（每敌每秒限 1 次）。',
    title: '火势蔓延',
    quest: '单局内让 5 个不同的满层燃烧敌人把火传染给旁边目标。',
    branches: [
      ['回血传火', '满层燃烧敌人阵亡时，把火传给最近目标并回 1 生命（每 2 秒 1 次）。'],
      ['穿透传火', '每次穿透的首发子弹，把首个目标的 1 层火复制给后方 2 名敌人。'],
      ['余火接力', '满层目标阵亡时，把没烧完的层数交给同路下一敌（每层限移交 1 次）。']
    ]
  },
  cut: {
    name: '斩击', core: '换路连斩',
    monument: statueText.twins.name, gear: weaponText.cross.name,
    hook: '左右换路点两下，触发高伤十字斩',
    intro: '1.5 秒内命中两条不同路，在后命中处劈下 3 倍十字斩（单首领连射 3 次也触发）。',
    formed: '先命中处也会落下一记半伤斩；两处都是同一首领时，第二斩延后 0.3 秒。',
    bonus: '十字斩炮命中后，替下次换路保留首个斩点 1 秒（每次开火限 1 次）。',
    token: '十字斩交点对精英额外造成 2 倍伤害（冷却 1 秒）。',
    final: '两处斩击之间拉出一道连斩，切伤沿线所有敌人（单目标限 1 次）。',
    title: '三路连斩',
    quest: '4 秒内劈出 2 次十字斩，落点合计覆盖左、中、右三路。',
    branches: [
      ['同路纵切', '穿透命中 2 敌且触发暴击时，同路前后两点可直接触发十字斩。'],
      ['闪避补斩', '暴击暂存首个斩点 2.5 秒，随后精准闪避会在落脚路直接补出第二斩。'],
      ['折返快斩', '第二路首次穿透定下斩点；0.6 秒内换回第一路时，半伤斩沿原路切回。']
    ]
  },
  traps: {
    name: '地雷', core: '莲花地雷',
    monument: statueText.flower.name, gear: weaponText.lotus.name,
    hook: '提前在路上埋雷，怪一踩就开花爆炸',
    intro: '每 3 秒在当前路中前场埋 1 枚莲雷，触敌或 6 秒后炸出 4 倍范围伤害（上限 3 枚）。',
    formed: '在同路重复埋雷会先引爆旧雷；场上没怪则保留旧雷不浪费。',
    bonus: '爆裂花炮绽放时引爆同路莲雷，使其提前炸开且爆炸半径 +1 米。',
    token: '莲雷对减速敌人伤害 +25%；场上只剩首领时直接把雷种在它脚下。',
    final: '每次炸雷向左右相邻路各甩出一片半伤花瓣（不再埋新雷）。',
    title: '三路开花',
    quest: '左、中、右三路各有莲雷炸中敌人，且其中两次引爆间隔小于 3 秒。',
    branches: [
      ['冰雷追落', '新雷改埋在最外侧子弹首次命中减速敌的位置（未命中则按原位埋）。'],
      ['大招留雷', '开大招时延长已埋莲雷 3 秒，大招结束时场上剩余莲雷一齐引爆。'],
      ['双生莲雷', '大招后的第 1 枚雷拆成左右 2 枚半伤雷（空位不足时仍埋 1 枚）。']
    ]
  },
  prism: {
    name: '折射', core: '过门折射',
    monument: statueText.rainbow.name, gear: weaponText.spectrum.name,
    hook: '子弹穿门攒层数，折射激光自动打隔壁路',
    intro: '射击穿门积 1 层（无门时命中积层），满 6 层向隔壁路折射 3 倍伤害光束。',
    formed: '光束可多折射 1 次，优先射向没打过的路；单首领时折回半伤（冷却 0.6 秒）。',
    bonus: '彩虹激光扫过倍率门额外积 1 层（每次扫射限 1 次；无门时命中即算）。',
    token: '折射光束首次命中精英时返还 1 层充能（不套娃触发折射）。',
    final: '每第 3 次折射沿原光路反向回扫一次半伤（不积层）。',
    title: '三门折射',
    quest: '同一波从左、中、右三扇不同位置的门各触发 1 次折射，且均命中隔壁路。',
    branches: [
      ['激光导线', '轨道激光留下 1 秒导线；折射经过导线时，第二折沿导线直击最远命中点。'],
      ['换路释放', '满 6 层可留到下次换路时再放（最多等 1.5 秒）；开大立刻向左右各折半伤。'],
      ['逆向回扫', '大招期间首道折射从最远命中点向回扫射，命中两路即结束。']
    ]
  },
  fireline: {
    name: '引信', core: '跨路引爆',
    monument: '爆炎之眼', gear: '引信狙击',
    hook: '一路暴击埋雷，换路穿门引爆',
    intro: '暴击在当前路埋 1 枚引信雷（存 3 秒）；换到另一路射击穿门即引爆，造成 4 倍伤害。',
    formed: '杀怪不会清掉引信雷；场上无门时换路命中即可引爆。到期未引爆只打半伤。',
    bonus: '第二路首次穿门改为存第 2 枚雷，再穿第三路同时引爆双雷（也可重穿原门提前爆）。',
    token: '每次换路引爆时，剩下第三路同步燃烧 2 秒（每秒 1 倍伤害）。',
    final: '同时引爆 2 枚雷时，两爆点间连起一道 5 倍火线（单首领只吃一次）。',
    title: '双雷火线',
    quest: '装备引信狙击，在两路各埋 1 雷，再从第三路同时引爆且双雷命中。'
  },
  hangar: {
    name: '返航', core: '母舰编队',
    monument: '空袭天使', gear: '母舰炮塔',
    hook: '开大把炮塔留在原路，自己去侧路打雕像',
    intro: '开大招在原路留下 2 台哨机（每 0.5 秒开火）；大招结束斜飞回你身边沿途扫射。',
    formed: '哨机每击 0.7 倍伤害，返航扫射 2 倍伤害；目标死了自动换同路下一个。',
    bonus: '返航途中每台哨机各投 1 枚 2 倍拦截弹，优先炸掉贴脸快怪。',
    token: '原路机库额外多守 3 秒替哨机补枪；下次开大时把机库搬到新路。',
    final: '返航路线与你的子弹交叉时，沿交点所在路呼叫 5 倍俯冲轰炸（每次大招限 1 次）。',
    title: '编队归航',
    quest: '开大招后离开机库所在路，让 2 台哨机在同一次返航中各自击杀敌人。'
  },
  circuit: {
    name: '电网', core: '双塔电网',
    monument: '磁暴超载', gear: '电网激光',
    hook: '轮流点亮左右雕像，横拉高压电网拦怪',
    intro: '4 秒内先后射击左右两座雕像光环，在战场中段横拉 3 秒高压电网（冷却 5 秒）。',
    formed: '敌人首次撞上电网受 3 倍伤害并定身 0.7 秒；雕像打爆后底座光环仍可触发。',
    bonus: '每秒首发子弹穿过电网时，向左右沿电网各放出一道 1.5 倍电流。',
    token: '电网消失时向前推进一段，对沿途敌人造成 2 倍伤害。',
    final: '先点亮一端向另一端连扫两次 3 倍雷刃（首领不定身，照常吃伤害）。',
    title: '电网封路',
    quest: '单局分别从左端、右端各启动 1 次电网，两道电网合计电到 10 名敌人。'
  },
  rampart: {
    name: '冰墙', core: '撤步冰墙',
    monument: '寒冰战神', gear: '冰墙霰弹',
    hook: '诱减速怪近身，换路撤开留冰墙炸翻它们',
    intro: '当前路半场内有减速敌时，原地等 0.5 秒再换路，会在原路升起 1.6 秒冰墙。',
    formed: '冰墙挡住前排普通怪，破碎炸出 4 倍伤害；单首领时精准闪避直接建墙（冷却 3 秒）。',
    bonus: '冰墙破碎时向前射出 3 根 1.5 倍冰锥（同一首领最多吃 2 根）。',
    token: '场上可同时存在 2 堵冰墙；第二路换路建墙可跳过 1 次冷却（每 6 秒恢复）。',
    final: '两堵冰墙先后破碎时，后碎的向先碎的方向打出 6 倍横击（单首领在脚下合击）。',
    title: '破冰反杀',
    quest: '诱近敌触发冰墙、换路避险，并在同一波靠冰墙破碎击杀 5 名敌人。'
  },
  rhythm: {
    name: '节拍', core: '节拍光门',
    monument: '节拍电池', gear: '节拍光束',
    hook: '跟着亮起的门踩点射击，连中后火力拉满',
    intro: '每 2.4 秒预告并点亮 1 扇门；亮起后 0.5 秒内射穿它，立即放出 4 倍横扫光束。',
    formed: '连续踩准 2 拍，下一拍留在当前路（无门时看地面亮格，错过只断连拍）。',
    bonus: '踩中亮门后留下 1.5 秒光轨，经过的敌人首次受 2 倍伤害。',
    token: '每 3 拍首次失误可在 0.5 秒内补踩一次，保住连击但不再延窗口。',
    final: '连中 3 拍时，三路光束依次回扫，各 3 倍伤害（单目标最多吃 2 束）。',
    title: '全拍命中',
    quest: '不用补拍，连续踩中 6 个原始节拍窗口，且期间至少换路 2 次。'
  },
  lotus: {
    name: '血莲', core: '跨门血莲',
    monument: '血莲母像', gear: '血莲花炮',
    hook: '站在两门之间射击，横移接住血莲回血加盾',
    intro: '同一次射击同时穿过两扇倍率门时，在脚下防线掉落 1 朵血莲（存 3 秒，每秒限 1 朵）。',
    formed: '走过去接住回 2 生命；满血转为 2 点屏障（存 5 秒，上限 8 点；无门按命中两路判定）。',
    bonus: '接住血莲时，最外两翼弹幕向中间合拢，各打 1.5 倍伤害（分裂弹不计双门）。',
    token: '血莲出现 1 秒后自动飘向你；若在 1 秒内主动接住，额外向前劈出 2 倍花刃。',
    final: '每接满 3 朵血莲，释放 5 倍花浪并刷新屏障时长。',
    title: '妙手接莲',
    quest: '连续 3 次在血莲出现 1 秒内主动接住，且第 1 次与第 3 次在不同门缝接取。'
  }
}

// 补给桶
export const perkText = {
  split: '散射 +2',
  rapid: '攻速 ↑',
  power: '威力 ↑',
  pierce: '穿透 +1',
  drone: '僚机 +1',
  blast: '爆裂弹',
  heal: '回血 +30',
  oil: '炸药桶',
  amp: '强攻 6秒',
  haste: '极速 6秒',
  battery: '充能 +50'
}

// 强化卡
export const cardText = {
  arc: { name: '高压电弧', desc: '子弹命中放出电弧，弹射附近 3 名敌人，每跳造成 125% 伤害。' },
  wing: { name: '僚机支援', desc: '僚机 +1，且继承爆裂与穿透效果（数量已满则回 20 生命）。' },
  rail: { name: '穿透增压', desc: '穿透 +1；子弹每穿透 1 名敌人伤害 +40%（最高为基础伤害的 6 倍）。' },
  flame: { name: '爆裂弹头', desc: '获得爆裂弹，爆炸范围 +50%，溅射伤害翻倍。' },
  fan: { name: '宽幅散射', desc: '散射 +2；最外侧两路子弹造成双倍伤害。' },
  burst: { name: '超频蓄能', desc: '立即充满大招能量；大招时长 +2 秒，充能速度 +30%。' },
  frost: { name: '寒冰弹头', desc: '子弹使普通敌人减速 45%，命中已减速目标时伤害翻倍。' },
  beam: { name: '轨道激光', desc: '每开火 15 次发射一道贯穿激光，对当前路造成 12 倍伤害。' },
  crit: { name: '致命暴击', desc: '暴击率由 12% 升至 30%，暴击伤害由 2 倍升至 3 倍。' },
  rage: { name: '狂暴火力', desc: '所有子弹伤害 +55%，但自身受到的伤害 +25%。' },
  leech: { name: '杀敌回血', desc: '立即回复 35 生命；此后每击杀 35 只僵尸回复 3 生命。' },
  clock: { name: '极速装填', desc: '射速 +30%；每次打碎补给桶获得 1 秒无敌护盾。' },
  stack: { name: '永久增伤', desc: '本局基础伤害 +14%，可无限叠加。' },
  aid: { name: '急救护盾', desc: '立即回复 50 生命，并获得 5 秒无敌护盾。' },
  fuel: { name: '满能补给', desc: '立即充满大招能量，并奖励 8,000 分。' },
  echo: { name: '金色连射', desc: '每开火 4 次追加一轮金色弹幕，无视目标数量一路穿透。' },
  nova: { name: '连锁殉爆', desc: '每击杀 8 名敌人触发大爆炸，波及周围且可连锁引爆。' },
  titan: { name: '首领克星', desc: '对首领和重甲敌人伤害翻倍；击倒首领回复 35 生命。' },
  aegis: { name: '双层神盾', desc: '每波抵挡 2 次伤害，每次触发得 2 秒无敌和 30 点大招能量。' }
}

// 组合效果
export const linkText = {
  arcFrost: { name: '冰电传导', effect: '电弧命中时顺带传染减速效果' },
  wingBeam: { name: '卫星激光', effect: '僚机同步发射半威力轨道激光' },
  railFan: { name: '重甲散射', effect: '最外侧两路子弹穿透次数额外 +2' },
  flameBurst: { name: '大招爆破', effect: '角色大招结束时引爆前方全场' }
}

// 尸群
export const hordeText = {
  walker: '密集尸群',
  runner: '疾行突袭',
  tank: '重甲军团',
  spitter: '毒液狂潮',
  boss: '巨型感染者接近'
}

// 阵地与出战支援
export const sectorNames = ['东岸引桥', '风暴车道', '封锁哨站', '午夜港区', '余烬长廊', '熔炉出口']

export const supportText = {
  charge: { name: '满能开局', desc: '开局大招能量直接满格' },
  escort: { name: '初始僚机', desc: '开局自带 1 架僚机' },
  armor: { name: '每波护盾', desc: '每波额外获得 1 层护盾' }
}

// 首领连战和无尽首领命名
export const bossText = {
  titles: ['巨颚屠夫', '熔核暴君', '百眼疫母', '深渊司祭', '裂界之喉', '沉星古神'],
  prefix: ['噬梦', '溺星', '渊火', '万相', '腐月', '无光', '逆潮', '血雾'],
  title: ['母巢', '吞世者', '先知', '孽龙', '织魂者', '冥王', '神使'],
  moves: ['', '裂地重拳', '熔岩喷发', '孵化狂潮', '深渊鞭笞', '巨口吞噬', '群星坠落'],
  name: (prefix, title) => `${prefix}${title}`
}

// 战役章节。波次按标题、敌情、奖励排列，阶段按生命区间、招式、提示排列。
const phaseHealth = ['100% - 70%', '70% - 35%', '35% 以下']
const waveRewards = {
  elite: '精英战 · 选战区支援',
  gear: '换装机会 · 补雕像空位',
  bounty: '自选悬赏 · 拿补给'
}
export const chapterText = {
  harbor: {
    name: '断潮大桥',
    sub: '守稳脚下，留意侧路索降',
    intro: '在断裂的大桥引桥上拖住港口尸潮，掩护最后一班疏散列车驶入桥底通道。',
    cue: '海风吹向的方向就是下一处侧袭；橙色圆圈代表索降落点，两侧拉紧的白线提示哪根钢缆快要断落。',
    relief: '射亮护栏上的绞盘，能把一批侧袭敌人拦在原路 3 秒（刻度满格才可启动，每波尸潮限 1 次）。',
    out: '打断巨灵的最后一根吊索，顺着疏散车进入积水地铁隧道。',
    waves: [
      ['引桥防线', '重靴搬运工向中路靠拢，索降尸首次空降。先站安全路看清橙色落点。', '选流派核心 · 试用首把武器'],
      ['翻滚溺尸', '滚轮尸从远端加速冲来。留出空路躲避，顺便练习打亮三倍门。', '首张普通强化 · 古神像判定'],
      ['失控拖车', '清障拖车会把残血搬运工拖回远处。优先打断发光钢索，再集火砸车头。', waveRewards.elite],
      ['巨钳防线', '巨钳蟹举钳护住后排，信标鹈鹕低空掠过。可绕开钳盾，也能直接集火轰碎。', waveRewards.gear],
      ['锚链横扫', '拖锚潜尸先在地上标出收回路线。等锚链缩回后再走位，别急着追门。', waveRewards.bounty],
      ['断桥决战', '清掉左右两批索降尸，迎战章末首领「断桥巨灵」。首领入场后不再刷普通侧袭。', '击败章末首领 · 赢战利品']
    ],
    elite: [
      '打断钢索与避开冲锋',
      '钩住敌人后有 2 秒打断窗口；射断任一根发光钢索即可翻车，露出脆弱底盘 2.4 秒。',
      '没打断的话伤员会在远端下车。车头亮转向灯后，只会向先亮灯的那一路冲撞。'
    ],
    support: [
      { title: '加固绞盘', desc: '绞盘拦怪时间延长 1.5 秒。' },
      { title: '击落补能', desc: '每打碎 1 个鹈鹕红灯，回复 10 点大招能量。' }
    ],
    boss: [
      '扛着整段引桥的桥塔巨兽。',
      '卷扬机越转越快，警戒旗会先标明压下哪一路；钢缆崩断时镜头微震，海潮回响。'
    ],
    phases: [
      [phaseHealth[0], '绷紧钢索', '单侧肩轮蓄力 1.6 秒下压外路，射击发亮卷筒可提前打断。'],
      [phaseHealth[1], '交替砸压', '左右两侧间隔 1.3 秒依次下压；躲开第一下后，立刻回到刚松开的那一路。'],
      [phaseHealth[2], '桥塔倒伏', '倒下前地面投出三角阴影。连续打断两次卷筒会暴露胸口 3 秒，避开阴影全力输出。']
    ],
    beat: '看警戒旗、躲开下压一路、趁机回位输出。就算没打断卷筒也能照常打伤胸口，破招只是更快击破。'
  },
  metro: {
    name: '沉城地铁',
    sub: '看清水面波纹，分辨真身',
    intro: '防洪闸落下，海水倒灌进地铁站厅。守到抽水泵重启，再从检修梯爬上地面钢厂。',
    cue: '左中右三路铺着一层浅水。顶灯熄灭时，盯紧水面波纹就能认出真身（脚下三角标也只标真身）。',
    relief: '射亮发光的排水泵可抽干这一路 4 秒，直接逼出电鳗、消掉假影，还能让普通怪短暂停步。',
    out: '击退深井巨螈后，爬上检修梯进入赤炉钢厂，水滴声渐渐被蒸汽轰鸣盖过。',
    waves: [
      ['末班进站', '失控列车擦边滑过，掀起雨伞尸。先集火脚下有水花的目标。', '第 2 张普通强化 · 换装'],
      ['剪票封门', '剪票钳会夹断倍率门，电鳗群借积水蹿出。优先打掉挡住自己这路的剪票钳。', '转流或稀有牌 · 古神像判定'],
      ['错拍售票机', '诡时售票机的两段攻击故意错拍。盯紧地面实心红圈落地，别听第一声铃就乱跑。', waveRewards.elite],
      ['穹顶扑袭', '吸顶蝠专扑上一秒子弹最密的那一路。先换路骗它扑空，再回头清理雨伞尸。', waveRewards.gear],
      ['真假难辨', '噬人行李箱混在车旁，幻影乘客制造水面假身。打开发光水泵能一口气拆穿两者。', waveRewards.bounty],
      ['深井决战', '泵房陆续断电，深井巨螈潜入水下逼近。留神水面波纹，抓准露头时机猛打。', '击败章末首领 · 打开检修梯']
    ],
    elite: [
      '一轮报时，两拍砸落',
      '被指中的站台先黄后红；票带在第 1.5 秒与第 3 秒分别拍落，第 2 拍会追踪你的新位置。',
      '打破中央表盘可把第 2 拍拖慢 0.8 秒；两拍结束后售票口大开，2 秒内承受额外 35% 伤害。'
    ],
    support: [
      { title: '高压排水泵', desc: '抽干积水的时间延长至 6 秒。' },
      { title: '拆钳回血', desc: '每次打掉剪票钳的黄色闸臂，回复 4 生命。' }
    ],
    boss: [
      '在浅水站厅里潜伏听声的巨型两栖怪物。',
      '水下先传来低沉闷鸣，随后两圈水波锁向你站的一路；外鳃泛白时代表它即将破水而出。'
    ],
    phases: [
      [phaseHealth[0], '声呐听位', '水下记下你当前站位，1.5 秒后在该路破水突袭；见波纹合拢立刻移去隔壁干路。'],
      [phaseHealth[1], '潮水倒灌', '水位从一侧接连上涨；射亮排水泵可提前退潮并逼出它的发光侧鳃。'],
      [phaseHealth[2], '连环扑击', '前两波涌浪之间总会留一条干路，最后一扑盯向上次落点；击中侧鳃可直接打断。']
    ],
    beat: '水下阶段最多 2 秒，自动索敌会自动转打水泵或侧鳃；就算不开水泵，它扑击完也会自己露头。'
  },
  forge: {
    name: '赤炉钢厂',
    sub: '善用冷却罐降温破甲',
    intro: '穿过地下冷却管抵达最后一座运转的钢厂。守住浇铸台，铸出重启山顶天文台所需的星盘底座。',
    cue: '三条传送带不断送来失控铸件。钢水顺凹槽流淌，冒白汽代表已冷却（别只靠颜色判断危险）。',
    relief: '打碎头顶冷却罐，瞬间冷却该路钢水并脆化铁甲；热态的熔渣桶死后会留下灼伤火池。',
    out: '行车吊起铸好的星盘底座，货缆冲破炉顶烟雾，一路驶上雪山。',
    waves: [
      ['热轧启动', '铁甲犀奔跑升温后会放白汽露弱点。优先干掉跟在后面给它修甲的焊甲工。', '第 3 张普通强化 · 换装'],
      ['火星风暴', '铆钉陀螺向扇形区甩火星，留出缺口就能躲。趁卷帘门打开打破冷却罐降温。', '改造武器位 · 古神像判定'],
      ['行车浇铸', '浇铸行车横跨三路来回倒钢水。打断滑轮或提前砸碎冷却罐，把钢水变成陷阱。', waveRewards.elite],
      ['一分为二', '双壳铸魔半血时会裂成左右两片共享血条。走位把它们逼在冷却带上一起猛打。', waveRewards.gear],
      ['磁铁过载', '磁铁浮团会聚起旋转铁环。熔渣桶尸靠近前先用冷却罐给它降温，免得死后留火池。', waveRewards.bounty],
      ['炉膛决战', '传送带减速，章末首领「烈焰炉龙」盘入战场。优先打碎白热关节，压住它的热浪。', '击败章末首领 · 锁定终战']
    ],
    elite: [
      '打断滑轮与冷却落点',
      '料斗在头顶移动，地面实心红圈提前 1.5 秒标出落点；打断滑轮可逼它倒向后排。',
      '没打断滑轮也能砸冷却罐灭火。每次倒空后，车架原地停顿 2.5 秒供你输出。'
    ],
    support: [
      { title: '脆甲急冷', desc: '铁甲被冷却后，额外多脆弱 2 秒。' },
      { title: '熄火充能', desc: '每冷却清除一条钢水槽，回复 15 点大招能量。' }
    ],
    boss: [
      '盘绕三条传送带的巨型分节钢龙。',
      '齿轮轰鸣由远及近，龙身关节逐节烧得通红发白；打灭时发出陶瓷脆裂声。'
    ],
    phases: [
      [phaseHealth[0], '热量传导', '三节龙甲每隔 0.6 秒依次烧白；击碎白热节可截断传热，让龙头短暂僵直。'],
      [phaseHealth[1], '盘炉扫场', '龙身盘绕先扫中路再扫两侧；冷却其中一段即可空出安全口原地躲过。'],
      [phaseHealth[2], '首尾齐热', '龙头与龙尾同时升温；先打离你近的白热节，等它低头时猛轰正面的红热炉口。']
    ],
    beat: '整条炉龙共用一条血条，贯穿或群攻同时打中多节只算一次本体伤害，按正常节奏打就行。'
  },
  astral: {
    name: '极夜天文台',
    sub: '看清轨道空隙，提前站位',
    intro: '把铸好的星盘装回山顶穹顶，每波校准一道刻度，最终锁定零点天井中的感染源头。',
    cue: '虽然场地是环形三路，但左右移动手感完全一样；星轨顺时针转动，不会拖走你也不会晃屏。',
    relief: '射亮弧线交点上的星钉，可把要移动的星影定住 2 秒。实心星是真落点，虚线只是预告路线。',
    out: '击退月面女王后，穹顶大开，升降台沉向零点天井——休整完毕即可开启最终决战。',
    waves: [
      ['终战预告', '星光鹿踏出三颗落点。本波首次揭晓最终首领身份，给足最后六波做准备。', '末张普通强化 · 换装'],
      ['星海浮潮', '浮空水母托起后排，回溯沙漏会倒退走位。点亮星钉能帮稳住节奏。', '选终战支援 · 古神像判定'],
      ['真假镜片', '偏光巨眼展开三支镜筒。盯准只有一圈实线的真镜片，打穿它就能反弹激光。', waveRewards.elite],
      ['双星交错', '双子星核绕场交叉，三段石碑逐层坠落。趁两星交汇时一口气打爆外壳。', '最后换装 · 补雕像空位'],
      ['脚印陨石', '陨石观星者会把陨石砸向你刚站过的位置。走位记得留条退路，顺手抢最后悬赏。', waveRewards.bounty],
      ['穹顶决战', '完成最后刻度，迎战章末首领「月面女王」。击败她后即可整备进入零点天井终战。', '击败章末首领 · 准备终战']
    ],
    elite: [
      '辨认唯一真镜片',
      '三支镜筒展开时，唯一只有一圈实线的才是真镜片；打穿它即可反伤巨眼、中断聚光。',
      '打错假镜片会引发 1.4 秒后的激光扫射（自动索敌会优先帮你锁真镜片）。'
    ],
    support: [
      { title: '延长定星', desc: '星钉定身时间额外 +1 秒。' },
      { title: '延长轨迹', desc: '观星者记录的落点虚线多保留 1 秒。' }
    ],
    boss: [
      '四张月面环绕着的白瓷星象巨影。',
      '四道音高随月面切换，裂开的星环折出极光；末张月面坠落时，穹顶豁然敞开。'
    ],
    phases: [
      [phaseHealth[0], '星环缺口', '一张月面朝下，星环空隙转到同一路；盯准缺口把火力灌进去。'],
      [phaseHealth[1], '双环逆转', '外环先用箭头提示反转，内环延迟 1 秒跟进（你的移动方向不受影响）。'],
      [phaseHealth[2], '月蚀坠落', '四张月面依次熄灭；站到最后亮着的那张下方躲过冲击，再趁四面同坠全力输出。']
    ],
    beat: '留意星环反转提示，紧跟最后亮起的月面躲招，趁月面坠落时全力集火本体。'
  }
}

// 各章普通敌人、精英和首领
export const unitText = {
  stevedore: { name: '重靴搬运工', move: '并排推进', tip: '每走三步就向同伴靠拢一步；优先集火打掉中间那只，整排会停顿 0.8 秒。' },
  hanger: { name: '索降尸', move: '空降偷袭', tip: '沿钢索滑落到近身，地面圆影提前 1.4 秒收缩；提前打断绳扣能让它摔倒。' },
  wheel: { name: '滚轮尸', move: '撞栏反弹', tip: '高速直冲，撞到护栏会反弹一次；打破橙色救生圈会让它失速翻倒。' },
  crab: { name: '巨钳蟹', move: '单侧举盾', tip: '巨钳挡住身后半路；换边前会先敲地两下，绕到无钳一侧就能轻松输出。' },
  pelican: { name: '信标鹈鹕', move: '呼叫空降', tip: '嘴边红灯闪 3 次就会叫来索降尸；在末次闪光前打碎红灯，会改为掉落补给。' },
  diver: { name: '拖锚潜尸', move: fieldText.anchor, tip: '先往外侧甩锚，1.3 秒后沿地面虚线猛拉回来；等锚链划过再横移。' },
  wrecker: { name: '清障拖车', move: '拖走伤员', tip: '钩住最近 2 名残血怪准备拖走。打断发亮钢索，车头直接原地侧翻。' },
  pylon: { name: '断桥巨灵', move: '钢索重压', tip: '两侧卷扬机轮流绷紧钢索。射松卷筒让桥塔歪斜，从另一侧狠打胸前裂缝。' },
  umbrella: { name: '雨伞尸', move: '举伞突进', tip: '破伞挡掉部分正面伤害；水中倒影会先收伞，0.7 秒后真身露头并向前短冲。' },
  gatekeeper: { name: '剪票钳', move: '剪断倍率门', tip: '爬到倍率门旁剪断增殖效果 2 秒（普通子弹仍可通过）。打中黄色闸臂立刻松口。' },
  eels: { name: '电鳗群', move: '水面蹿电', tip: '沿相连水渍快速跳跃，只在落点放电。水纹箭头指明去向，开排水泵能把它们逼上干地。' },
  bat: { name: '吸顶蝠', move: '循声俯冲', tip: '锁定上一秒开火最密的一路，俯冲开始后不会拐弯；故意换路引它扑空再回身打掉。' },
  luggage: { name: '噬人行李箱', move: '伪装突咬', tip: '伪装成行李车滚近，进到半场才张口扑咬；提前打中箱子锁扣能逼它早早露馅。' },
  reflection: { name: '幻影乘客', move: '假身干扰', tip: '水面投出两个不会伤人的假影，只有脚下起波纹的才是真身（自动追踪会自动跳过假影）。' },
  ticker: { name: '诡时售票机', move: '错拍砸落', tip: '三只表盘依次报时、票带分拍拍落。打碎中央表盘能让第二拍明显变慢。' },
  newt: { name: '深井巨螈', move: '潜声突袭', tip: '潜入水下用声呐找你位置；打亮它侦测那一路的排水泵，直接逼它浮出水面。' },
  rhino: { name: '铁甲犀', move: '升温冲锋', tip: '奔跑升温后放出白汽，露出脆弱侧腹；用冷却罐降温会直接震碎铁甲、打断冲锋。' },
  welder: { name: '焊甲工', move: '修补铁甲', tip: '只给队友修甲不回血；焊弧连起两者时，集火焊甲工能反震碎队友铁甲。' },
  spinner: { name: '铆钉陀螺', move: '扇形火星', tip: '边转边洒三排扇形火星，每次都会留一段亮白缺口，钻进缺口就能无伤躲过。' },
  mold: { name: '双壳铸魔', move: '半血分裂', tip: '半血裂成左右两片、共享剩余血量；打爆任意一边，另一边立刻跟着碎裂。' },
  bucket: { name: '熔渣桶尸', move: '遗留火池', tip: '红热状态被打死会留 2 秒钢水火池；先用冷却罐降温再击杀，反会生成减速炉渣帮拦怪。' },
  magnet: { name: '磁铁浮团', move: '铁环护体', tip: '吸起废铁绕身旋转；瞄准铁环最薄缺口打穿，飞散铁片会反砸旁边敌人。' },
  gantry: { name: '浇铸行车', move: eliteMoves.gantry, tip: '上方料斗横移准备倾倒钢水。射断发光滑轮，钢水会反倒进敌群。' },
  centipede: { name: '烈焰炉龙', move: '逐节升温', tip: '热量从尾节一路传到龙头；优先击碎发白的炽热关节，压制下轮喷火。' },
  stag: { name: '星光鹿', move: '循星跳跃', tip: '先抛三颗星点，再按顺序跳过去；连续打中它的落点能让它跳前失衡。' },
  jelly: { name: '浮空水母', move: '托举敌群', tip: '撑伞把周围敌人抬离地面；打断下垂晶须，整群敌人一起摔落受伤。' },
  hourglass: { name: '回溯沙漏', move: '倒退位移', tip: '翻转后会退回 2 秒前的位置（不回血）；追踪弹不丢目标，埋雷可蹲它退回点。' },
  binary: { name: '双子星核', move: '椭圆交汇', tip: '两颗星共绕一圈椭圆；交汇瞬间一枪能同时剥两层壳，打碎内核直接瓦解。' },
  monolith: { name: '三段石碑', move: '逐层坠落', tip: '三段依次砸落，阴影越来越短；先打爆最底层，上面两段跟着原地崩塌。' },
  astronomer: { name: '陨石观星者', move: '追踪旧位', tip: '每 3 秒记录一次你所在位置，记满两次后在旧位按序号降下陨石。' },
  lens: { name: '偏光巨眼', move: eliteMoves.lens, tip: '假镜片有双圈重影，只有一圈实线的才是真镜片；射穿真镜片可把激光弹回它自己。' },
  queen: { name: '月面女王', move: '星环轮转', tip: '四张月面绕身公转；趁星环缺口转到月面位置，直接穿缝轰击。' }
}

// 终战首领
export const rivalText = {
  whale: {
    name: '潮渊巨鲸',
    title: '巨浪吞没半个天井',
    mechanic: '看涨潮，防退潮回流',
    clue: '升降台缝隙里析出盐晶，隐约传来远海鲸鸣。',
    strategy: '先找没被浪淹的干路站稳；退潮时海水会反向倒卷，刚躲过第一浪的位置不一定安全。',
    phases: [
      ['巨浪拍岸', '白沫标出先淹的两路，1.6 秒后掀来浪墙，迅速站进唯一干路。'],
      ['退潮回流', '水位尺自上而下亮起时，刚才的浪会在 1.3 秒后倒卷回来；及时换到刚排空的一侧并打碎盐结。'],
      ['张口鲸吸', '巨鲸张口吸水拉扯残骸；射碎发光下颌盐结让残骸卡住鲸口，赢得 3 秒破绽窗口。']
    ],
    show: '锈蚀沉船的龙骨先从水下顶破地面，两道巨浪沿天井内壁轰然合拢。',
    sound: '远处传来深海低鸣与钢板挤压声；退潮前有两声急促吸水，闭口瞬间骤然静音。',
    fair: '潮水不会强行拖走你，普通走位即可躲过；自动索敌会优先瞄准同路盐结。'
  },
  conductor: {
    name: '末班车长',
    title: '盯紧灯号，按序避车',
    mechanic: '记住 1、2 发车顺序',
    clue: '手里铜制车票微微震动，浮现两段长短不一的光条。',
    strategy: '按地上标出的 1、2 号顺序依次躲避；注意空心光环表示「越站不停」，只有实心灯才会来真车。',
    phases: [
      ['按序发车', '车长举灯依次照亮两路，地面标出 1、2 序号，幻影列车按序疾驰穿过。'],
      ['越站虚晃', '手灯变成空心环时，第二路列车直接越站跳过不伤人；实心灯才出真车（提前 1.2 秒明示）。'],
      ['终点急停', '两趟真车后合轨冲中路；射碎侧面发光验票框逼它提前刹停，暴露车头弱点 2.8 秒。']
    ],
    show: '漆黑中骤然亮起刺目圆灯，两道光轨铺到脚下，残影呼啸掠过。',
    sound: '左右两声报站区分方向；越站只响空铃，真车进站伴随尖锐铁轨摩擦声。',
    fair: '发车序号始终清晰显示在地面，静音也能读懂；误打空灯不会受反伤。'
  },
  smelter: {
    name: '铁拳熔王',
    title: '诱使两只铁拳互相撞碎',
    mechanic: bossCues.smelter,
    clue: '黑色钢板上印着四道滚烫指印，脚下传来两声沉重闷震。',
    strategy: '第一拳砸下后会留压板；趁它没抬手时故意站到压板旁，把第二拳引上去对撞，直接震碎胸炉护甲！',
    phases: [
      ['铁拳试压', '第一拳锁定你后不再追踪，重重砸下并在原地留一块压板 2.6 秒。'],
      ['双拳对撞', '第二拳短暂追踪 0.8 秒后锁定；把它引回刚才的压板上，双拳互撞崩碎，胸炉敞开 3 秒！'],
      ['两侧合模', '先砸左右两路（留中路安全），下一拍合砸中路；立刻闪向刚抬起的外侧。']
    ],
    show: '四根巨型液压活塞接通双臂，拳套互撞火星四溅，露出背后白热炉芯。',
    sound: '左右活塞气阀声节奏分明，双拳对撞时爆出一声沉闷重击。',
    fair: '平时打铁拳也会照常扣本体血量，诱导对撞只是送你 3 秒高额破绽，低移速流派也能稳过。'
  },
  weaver: {
    name: '蛛网织后',
    title: '躲带刺粗丝，断白结坠地',
    mechanic: '辨别危险粗丝并射断白结',
    clue: '紫色蛛丝从穹顶垂下，水面倒影先一步抬起了头。',
    strategy: '细丝只是装饰走向，真正砸人的是变粗长刺的那一根；射断发白绳结就能把它拽下来猛打。',
    phases: [
      ['高空织网', '头顶拉出斜丝，只有变粗带刺的那条会在 1.5 秒后砸落。'],
      ['倒悬滑行', '织后沿蛛丝反向滑行；射断发白绳结让它摔落地面，面具敞开 2.5 秒。'],
      ['收紧罗网', '外侧绳结陆续拉紧，最后中路垂直落网；先站缺口，再移向刚松掉的那一路。']
    ],
    show: '白瓷面具倒悬垂落，紫丝映出整座天井，坠地时碎瓷四溅。',
    sound: '绷紧的危险蛛丝带一声锐响，绳结打断紧接瓷面摔碎声。',
    fair: '绝不反转操作也不会封死三路，就算没打断绳结也一定留有可走的安全空隙。'
  },
  choir: {
    name: '诡音合唱团',
    title: '点杀领唱，打断追拍和声',
    mechanic: '压制领唱，站最低气柱旁',
    clue: '管风琴簧片微微震颤，面板亮起三道高低不一的气柱。',
    strategy: '盯住最先亮起实心波环的领唱面具，优先集火压制它就能直接取消后段追唱。',
    phases: [
      ['领唱起音', '三张面具依次亮起，只有领唱那张会打出实心音墙，另两道只是节拍提示。'],
      ['双侧追唱', '左右声部相隔 1.4 秒追唱；赶在气柱顶满前击破领唱，可取消最后一段攻击。'],
      ['休止长音', '全场静音但地面保留三格亮拍；站到气柱最低一路躲过长音，再击破中央共鸣腔。']
    ],
    show: '畸变管风琴拔地而起，面具张口将空气震出同心波环。',
    sound: '低音与高音声部渐次合拢，打中领唱瞬间整段和弦戛然而止。',
    fair: '每拍同时标数字与气柱高度，不开声音也能轻松读懂攻击顺序。'
  },
  wolves: {
    name: '蚀日双狼',
    title: '双狼共命，重合瞬间破防',
    mechanic: '记日狼灼痕，防月狼追扑',
    clue: '半热半冰的黑曜石上，两道爪印正交错发亮。',
    strategy: '日狼留下的灼痕就是月狼下一拍返扑的路线；等两狼光环重合时集火，能令双狼同时失衡！',
    phases: [
      ['日狼留痕', '日狼先从外侧直扑并留下发亮灼痕，提示下一拍月狼的追击路径。'],
      ['月狼追痕', '月狼沿刚才的灼痕猛扑过来，日狼换边；趁双环重合命中「合环」弱点即可双双破防。'],
      ['双狼交叉', '两狼从两侧交叉扑杀，站进唯一无影空隙；月狼先落地，日狼延迟 1.2 秒再扑。']
    ],
    show: '黑狼日冕遮蔽顶光，银狼月轮卷起冰尘，残影交错化作红蓝碎片。',
    sound: '日狼近处低吼、月狼远处尖啸，双狼重合时响起清脆晶裂声。',
    fair: '两狼共用一条血条，打哪只都推进进度（群攻同中两狼只算一次伤害，无需同步击杀）。'
  }
}

// 古神像
export const godText = {
  thunder: {
    name: '万雷之主', move: '九霄雷狱', legend: '三路落雷 · 电网传导',
    action: '3.5 秒内分三轮劈下 9 道天雷横扫三路，每道大范围造成 4 倍伤害。',
    follow: '相邻落雷之间自动拉起 0.8 秒高压电网，敌人首次穿越再受 1.5 倍伤害。',
    boss: '侧路没怪时落雷自动聚向首领（同轮从第 2 击起伤害减半）。',
    tactic: '破封首轮正好封死漏怪路，趁电网压场去侧路顺手敲爆一座普通雕像。',
    title: '三路落雷',
    quest: '同一次「九霄雷狱」分别在左、中、右三路各击杀至少 1 名敌人。'
  },
  volcano: {
    name: '陨星之主', move: '群星陨落', legend: '陨星轰炸 · 熔岩封路',
    action: '5 颗小陨星专砸怪群密集处（各 3 倍伤害），末颗巨星直砸最强敌人造成 10 倍重击。',
    follow: '砸出的熔岩裂缝留地 3 秒，每 0.5 秒造成 1 倍伤害（重叠区单敌只算一次）。',
    boss: '巨星优先锁首领，锁定 0.35 秒后固定落点，首领移动也会踩中熔岩。',
    tactic: '搭配黑洞聚怪或冰冻控场能让敌人吃满熔岩；缺控制时先点杀跑出火区的快怪。',
    title: '熔岩炼狱',
    quest: '让同一名精英或首领吃下巨星落地与至少 3 次熔岩灼烧伤害。'
  },
  clock: {
    name: '时停女皇', move: '时空静止', legend: '全场时停 · 伤害回响',
    action: '双钟合拢，令视野内普通敌人彻底静止 2.1 秒；期间你照常走位、射击和开大。',
    follow: '恢复流动时，对存活敌人追加停时期间所受伤害的 55%（打过的怪至少补 4 倍，上限 24 倍）。',
    boss: '首领与红色预警不受时停，但同样记录伤害，恢复时至少补 6 倍。',
    tactic: '把角色大招或蓄力重炮留在时停瞬间灌满输出，连持续伤害和哨塔都能算进回响。',
    title: '时停连招',
    quest: '在 2.1 秒时停内，让角色大招和 2 次普通射击都命中同一名敌人。'
  },
  mirror: {
    name: '千镜之主', move: '双镜回廊', legend: '双镜复制 · 追击补刀',
    action: '每 0.34 秒结算一次（共 10 次），左右两面神镜各复制你刚打出伤害的 30%（单镜上限 4 倍）。',
    follow: '镜光从护栏折入分别追击不同目标；原目标阵亡自动改追最近活怪。',
    boss: '只剩首领时双镜合击（镜像伤害不套娃，不复制治疗、斩杀与控制）。',
    tactic: '召唤物、持续伤和专武伤害全都能复制；去侧路敲雕像时，镜光会帮你清另一边。',
    title: '双镜清场',
    quest: '同一次「双镜回廊」里，左镜和右镜各自击杀 3 名敌人，且你至少换路 1 次。'
  },
  aegis: {
    name: '圣盾女皇', move: '不灭圣盾', legend: '回满生命 · 圣盾反震',
    action: '破封瞬间回满生命；每次发动神力获 50 点圣盾（持续 8 秒，再次触发刷新）。',
    follow: '期间最多放出 4 道全屏 4 倍反震波：受击立刻放 1 道，其余每隔 2 秒自动放 1 道。',
    boss: '受击与自动反震共用 0.6 秒间隔；就算盾碎了，剩余震波仍会照常打完。',
    tactic: '放心照常走位躲招，不受伤也能自动放满 4 道全屏反震，不必故意吃伤害。',
    title: '无伤圣盾',
    quest: '同一次「不灭圣盾」完整放出 4 次自动反震，且圣盾全程未受伤害。'
  },
  blades: {
    name: '万剑剑尊', move: '万剑归宗', legend: '万剑齐发 · 巨剑斩杀',
    action: '放出 15 把飞剑分散追敌（每把 2 倍伤害），最后落下一柄巨剑直斩最高血目标造成 12 倍范围伤害。',
    follow: '巨剑落地震出左右剑气；受击后残血低于 18% 的普通怪与精英直接斩杀。',
    boss: '首领免疫斩杀，最多吃 6 把飞剑，巨剑命中时改为额外追加 4 倍伤害。',
    tactic: '先扫薄前排小怪，让巨剑稳稳劈中最厚目标或首领。',
    title: '一剑终结',
    quest: '让巨剑命中首领，并在随后 3 秒内终结这场首领战。'
  }
}
