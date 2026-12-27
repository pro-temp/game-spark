// 锈湾防线 · Rust Bay
// 页面、加载提示、按钮和无障碍标签
export const page = {
  startupFailed: '游戏加载失败，请检查网络连接。', reload: '重新加载',
  lang: 'zh-CN',
  title: '锈湾防线 · Rust Bay',
  battlefield: '锈湾防线战场',
  controls: '拖动、点地或用方向键移动，小队会自动射击',
  sectors: '选择关卡',
  coin: '$',
  health: '队长体力',
  options: '声音和游戏选项',
  soundOff: '关闭声音',
  help: '玩法说明',
  pause: '暂停',
  name: '锈湾防线',
  titleStart: '锈湾',
  titleEnd: '防线',
  subtitle: 'RUST BAY',
  start: '进入战场',
  keyboard: 'WASD 或',
  drag: '拖动走位',
  autoFire: '自动射击',
  takeOver: '接管小队',
  demoNote: '演示局不计星',
  close: '关闭',
  storage: '浏览器未能保存进度，本次仍可继续游玩。',
  loading: '正在集结小队…',
  subtitleLang: 'en',
  arsenal:'战地手册', units:'总兵力', funds:'持有金币', command:'选择主武器', zoom:'按住拖动可旋转模型',
  prev:'上一个', next:'下一个', overview:'关卡和波次', training:'自由演习'
}

// 港区和通关目标
export const sectorText = {
  pier: {
    name: '潮汐码头', boss: '锁链暴君',
    briefing: '击碎武器箱换上步枪，沿左侧门流扩编。站到地块上交付金币，架起机炮。'
  },
  dock: {
    name: '落日船坞', boss: '熔炉屠夫',
    briefing: '增援在右侧。横移躲开冲锋，留意巨人砸地后的高温喷流。'
  },
  port: {
    name: '风暴外港', boss: '雷暴巨像',
    briefing: '重型感染者从侧翼涌入。避开连续落雷，利用双塔迎击巨像。'
  },
  floe: {name:'极夜冰峡',boss:'霜脊巨兽',briefing:'冰雹会在落点留下冰面。避开蓝白色的减速区，先处理能跳过围栏的敌人。'},
  dunes: {name:'赤砂哨站',boss:'废土军阀',briefing:'观察狙击手的瞄准线，等射线锁定再横移。沙尘中也要留意侧翼的猎犬。'},
  delta: {name:'绿潮湿地',boss:'孢群母体',briefing:'毒液会残留在地面，及时绕开。先消灭携带孢囊的母体和治疗者。'},
  caldera: {name:'黑熔矿区',boss:'熔岩破城者',briefing:'陨石落地会点燃地面。避开橙色火圈，利用爆破者的连锁爆炸清场。'},
  railway:{name:'钢轨货栈',boss:'铆钉督军',briefing:'装甲列车经过时，向侧面闪避沿轨道推进的连环炮击。'},
  rig:{name:'深渊钻台',boss:'深潜收割者',briefing:'避开四周的涡流圈。被卷入会减速，留出提前撤退的距离。'},
  solar:{name:'日蚀电站',boss:'日冕熔核',briefing:'火焰沿环形依次引燃。跟着火环的缺口走，等待落地反击。'},
  skyline:{name:'霓虹天台',boss:'破晓裁决者',briefing:'红色交叉射线锁定后沿对角线撤离，避开光束。'},
  carrier: {name:'深空航母',boss:'天罚执行官',briefing:'轰炸会沿航线推进。横向离开航线，击破电盾后再集中火力。'}
}
export const jobs = ['击退巨人', '架设双塔', '开启两箱补给']

// 战斗提示
export const guidance = {
  weapon: '自动开火 · 击碎白箱领取武器',
  gate: '每过一道蓝门，队伍加 1 人',
  collect: '到缺口捡金币，攒钱建塔',
  build: '站定在地块上，用金币架设机炮',
  cache: '靠近补给箱，解锁支援',
  hold: '守住缺口，准备迎战',
  drop:'空投已落地，靠近射击领取武器',
  slow:'冰面减速 · 离开蓝色区域',
  boss: '集中火力击退巨人',
  dodge: '离开红圈！',
  leap: '避开重砸 · 深红区致命',
  recover: '落地硬直 · 伤害提升 50%'
}

export const notices = {
  drone: '步行机甲就位',
  fuse:'爆破者引信点燃', rage:'首领狂暴 · 注意落点', airRaid:'沿线打击 · 横向撤离',
  surge: '新一波感染者',
  charge: '破阵冲锋 · 向侧面闪避',
  boss: name => `${name} 来袭`
}

export const hud = {
  recruit: value => '+' + value,
  squad: count => `${count}人`,
  rank:level=>`${level}级`,
  soundOn: '开启声音',
  sector: (number, name) => `第 ${number} 关　${name}`,
  arrival: '巨人抵达',
  paying: (paid, cost) => `架设机炮 · ${paid} / ${cost}`,
  fire:value=>`火力 ×${value}`, fieldGun:(n,name)=>`${n}　${name}`,
  absolute:(label,value)=>`${label} ${value}`,
  shortfall: coins => `还差 ${coins} 枚金币`,
  loss:value=>`−${value}`,
  mark:value=>`+${value}`,
  purchase:price=>`↑ ${price}`,
  equip:name=>`主武器 · ${name}`,
  acquire:(name,factor)=>`${name}  ·  全队火力 ×${factor}`,
  open:name=>`${name} 已装备`,
  tower:name=>`${name}就位 · 点塔升级`,
  promotion:(name,level)=>`${name} ${level} 级 · 伤害翻倍`,
  drop:name=>`空投 · ${name}`,
  wave:(level,wave,total)=>`第 ${level} 关   ·   ${wave} / ${total} 波`,
  compactWave:(level,wave,total)=>`${level} · ${wave}/${total}波`,
  waveAlert:index=>`第 ${index} 波 · 敌人增强，金币增多`,
  countdown:seconds=>`${seconds} 秒`,
  firing:name=>`改用${name}作为主武器`,
  armed:name=>`当前主武器为${name}`,
  medal:(towers,caches)=>`炮塔  ${towers}/2   补给  ${caches}/2`
}

// 玩法说明、整备与暂停
export const rules = [
  ['移动', '按住拖动、点地前往，或用 WASD 和方向键。自动瞄准，打碎白箱领枪。'],
  ['增援', '蓝门从围栏向后场移动。每过一道门就有 1 名士兵入队。站在门道里等，或迎着蓝门往围栏跑，能更快集结。'],
  ['建塔', '走近拾币，站定在标价地块上付款。离开保留进度，付清后开火。点炮塔可花金币升级，每升一级伤害翻倍。'],
  ['支援', '射开空投和两座武器箱，获得新枪和机甲。点武器或按数字键 1 至 6 切换主枪。从第二件起，每拿一件新武器，全队伤害翻倍。'],
  ['波次', '每波新敌人更耐打，掉落的金币也更多。每局从 1 人、手枪和 5 枚金币开始，只保留进度和成绩。'],
  ['迎战', '横移躲开冲锋。巨人跃起时离开红圈，深红区的重砸会消灭全队。趁它落地反击。']
]

export const menu = {
  sector: (number, name) => `${number}  /  ${name}`,
  soundOn: '音效开', soundOff: '音效关',
  motionOn: '震屏开', motionOff: '震屏关',
  guide: '行动指南', confirm: '知道了',
  paused: '行动暂停', restart: '重新开始', home: '返回整备', resume: '继续行动',
  record: (boss, seconds) => `${boss} · 最快 ${seconds} 秒`,
  locked: '通过上一关后解锁',
  map:'RUST BAY  /  无尽战线',
  region:level=>`第 ${level} 关`,
  route:(first,last)=>`第 ${first} – ${last} 关`,
  pageBack:'上一页', pageNext:'下一页',
  trial:'自由演习', trialNote:'任选关号，从 1 人起步。演习不计星，不推进战役。', trialButton:'开始演习',
  levelInput:'演习关号', invalid:'请输入有效的正整数关号',
  marked:(a,b)=>b?`${a} · ${b}`:a,
  armory:'战地手册', sections:['单兵武器','防御炮塔','感染者','巨型首领'],
  spin:'左右拖动旋转 · 箭头切换',
  value:(dps)=>`${dps} 发/秒`,
  statFire:(power,count)=>count>1?`${power} × ${count}`:String(power),
  hp:'基础生命', speed:'移动速度', speedValue:s=>`${s} 米/秒`,
  roster:'本关可获得', opposition:'本关威胁',
  preview:(area,condition,lanes)=>`${area}　·　${condition}　·　${lanes===2?'双路':'单路'}增援 +1`,
  selectItem:'按名称查找装备或敌人', jump:'快速选择演习关卡', tier:'首次出现', regionName:'出没战区',
  range:'爆炸半径', pull:'引力半径', freeze:'冰冻时间', rebound:'弹射次数', forks:'分束数量',
  cluster:'连锁目标', erosion:'腐蚀时间', size:'体型系数',
  seconds:n=>n+' 秒', distance:n=>n+' 米', nTimes:n=>n+' 次', scale:value=>'×'+value,
  brief:(a,b)=>b ? a+'　'+b : a,
  rollcall:names=>names.join('、'), milestones:level=>`第 ${level} 关已解锁`,
  overrun:'强袭关 · 两侧都有蓝门，每道门增援 1 人。', checkpoint:n=>`强袭 · 第 ${n} 关`,
  pattern:name=>`作战条件 · ${name}`,
  index:(name,num,total)=>`${name}　${num} / ${total}`,
  hit:'单发伤害', rate:'射速', through:'可命中', count:n=>n+' 个目标',
  stars: '击退巨人、架设双塔、开启两箱补给各得一星。通关后可以重返港区补星。'
}

// 结算与演示
export const result = {
  defended: '防守成功', lost: '防线失守', demo: name => `演示局  /  ${name}`,
  demoNote: '演示局不计入港区记录。独立完成行动即可获得星星并解锁下一港区。',
  deploy: '正式出击', replay: '再看一次',
  won: '港区守住了',
  kills: '击退', coins: '金币', time: '用时', peak:'峰值兵力', gates:'接门',
  newRound:'下关重置兵力、装备和金币，保留本关星级与纪录。', trialAgain:'重试演习', home:'返回战役', seconds: time => `${time}s`,
  trialWon:'演习成功', trialLost:'演习结束', nextTrial:'演习下一关', trialSummary:'演习不计星，不改变战役进度。',
  bossTip: '看准红圈再移动，避开落点后趁机反击。',
  recruitTip: '先连续穿过几道蓝门，人多了再到缺口拾币。',
  buildTip: '先在缺口收集金币，回来架炮，再去前线开启补给。',
  next: '下一关', retry: '再来一局', restart: '重玩本关'
}

// 启动和存储提示
export const errors = {
  webgl: '锈湾防线需要支持 WebGL 2 的浏览器，请开启硬件加速后刷新。',
  load: '无法读取锈湾防线记录', save: '无法保存锈湾防线记录',
  decode: '音效无法解码', audio: '未能启动音频'
}


// 大数、战区、特殊行动
export const figures = {
  units:['','万','亿','兆','京','垓','秭','穰'],
  scientific: exp => 'e'+exp
}
export const atlas = {
  operation:(area,location)=>area+' · '+location,
  locations:['西线','失联区','断桥','禁航区','南岸','下游','七号仓','封锁区','回廊','北锚地','缺口','前哨','沉降区','防波堤','引航道','陷落区'],
  missions:{
    railSweep:['列车炮','炮击沿两条平行线依次推进，从中间的空隙穿过。'],
    undertow:['漩涡','四处涡流同时出现。走出蓝圈，避免陷入减速。'],
    radiance:['日冕环','火柱依次围成一圈，沿圆环缺口撤出。'],
    crosslight:['交叉光束','横纵两道射线锁定后向斜角移动。'],
    landing:['滩头防御','单侧增援。迎着门流跑，积攒兵力后再向前压。'],
    furnace:['余烬喷流','地面间歇喷出高温火柱。散开，避免在同一处久留。'],
    squall:['雷暴','落雷会连续锁定阵地。看准落点后转向。'],
    whiteout:['冰封','冰雹撞击后结冰，踩上冰面会减速。'],
    sandstorm:['风暴猎场','沙尘里有额外的猎犬群，留意侧翼。'],
    miasma:['毒雾','毒液周期性覆盖目标区，进入毒雾会持续受伤。'],
    eruption:['火山雨','陨石砸地后留下火圈，绕开灼热的地面。'],
    bombardment:['空袭','轰炸沿直线推进，尽快撤向两侧。'],
    rush:['疾袭','敌人加速，增援门流速也提高 25%。'],
    hoard:['黄金潮','掉落金币翻三倍，精英的数量也会增加。'],
    siege:['铁壁围攻','盾卫和重装兵更多。击破盾牌，或绕向侧面。'],
    brood:['虫潮','击倒携囊者会放出幼体，防止被包围。'],
    crossfire:['交叉火力','狙击手从两翼瞄准，避开红线。'],
    reinforcements:['总动员','两侧都有增援门，每道门增加 1 人。敌人的援军来得更快。'],
    hail:['霰弹风暴','冰雹与喷流交替袭击，注意脚下。'],
    blackout:['暗夜追猎','夜幕遮蔽阵地，跃袭者绕过围栏突入。']
  }
}


export const codex = {
  pistol:['哨兵手枪','轻巧的半自动手枪。开场击碎白箱，马上换上本关的第一把长枪。'],
  carbine:['海隼步枪','弹道稳定，穿过前排继续射击后排。守住狭窄缺口的可靠选择。'],
  rotary:['飓风转管炮','六管轮转，高密度连射。把成片的敌人压在缺口外。'],
  scatter:['雷鸣霰弹枪','一次扇射七枚霰弹，适合迎击近距离包围和扑跳。'],
  rail:['白鲸轨道炮','高速穿透十个目标，无视盾卫的正面护板。排成直线的尸潮会被一发贯穿。'],
  rockets:['破城火箭筒','火箭在第一个命中点爆炸，震碎周围密集的敌阵。'],
  voltaic:['风暴电弧枪','电流在附近目标间连锁跳跃，直接穿透守卫的能量保护。'],
  frost:['寒潮冰矛','冰矛穿刺并冻结普通敌人，打断前排推进。巨人无法被冻结。'],
  napalm:['灼日燃烧炮','发射燃烧榴弹。命中后留下火海，持续灼烧经过的感染者。'],
  saw:['回潮锯轮','高速锯轮切入尸群后飞向小队，回程可以再次命中同一目标。'],
  cluster:['蜂群集束炮','三枚榴弹分向散开，爆炸范围重叠时会多次命中。'],
  marksman:['长夜重狙','重弹无视正面盾牌。对普通敌人造成三倍伤害，对巨人造成双倍伤害。'],
  plasma:['星核等离子炮','能量团每次穿透都会爆裂，在紧密敌阵里引发多次溅射。'],
  repeater:['双燕连发枪','并列枪管同步开火，弹着点随射程拉开，兼顾两侧。'],
  gravity:['暗星引力炮','炮弹在落点小范围爆炸，留下持续旋涡。敌人被拉到一起后，下一发能同时打中多个目标。'],
  shard:['裂晶分束枪','击中第一个敌人后向前炸开五道晶束，每束还能再击穿两名敌人。'],
  rebound:['跳弧弹射枪','命中后自动弹向附近的新目标。每次弹射威力翻倍，最多弹射五次。'],
  mortar:['山猫曲射炮','抛射榴弹飞越前排，在瞄准的位置爆炸。对付密集的慢速敌人最有效。'],
  lancer:['逐日长矛','飞行距离每增加两米，伤害提高一倍基础值。拉开距离沿直线贯穿敌阵。'],
  etcher:['蚀刻步枪','腐蚀甲壳，使命中的敌人在两秒内承受双倍伤害，队友和炮塔也能受益。'],
  bastion:['堡垒近防炮','旋转炮束连续泼洒曳光弹，适合压制高速突击队。'],
  viper:['蝰蛇导弹巢','交替发射两侧弹舱中的重型火箭，在密集尸潮里开出缺口。'],
  storm:['雷暴电塔','高压电极在敌人之间拉出连锁电弧，克制携带护盾的敌群。'],
  lance:['穿云电磁炮','蓄能后沿直线发射高速穿甲弹，能同时贯穿多排敌人和盾卫。'],
  hammer:['熔锤燃烧炮','双炮交替投射燃烧罐，弹着点化为能持续封锁道路的火场。'],
  polar:['凛冬冰塔','冷却罐为双管装填冰矛，连发减缓缺口处的推进。'],
  eclipse:['日蚀聚能塔','旋转聚能环发射引力弹，把敌人拉成一团，与爆炸或燃烧武器配合。'],
  howitzer:['震岳榴弹炮','重型抛射榴弹飞越前排，按锁定的落点打击整片敌群。'],
  worker:['感染者','沿围栏挤向缺口，数量庞大。密集时用贯穿弹或爆炸清场。'],
  runner:['疾行者','高速突进。留出退路，避免被迫停在危险区域。'],
  heavy:['重装感染者','穿着沉重的装甲，近身会造成双倍损失。持续射击能击退它。'],
  ram:['破阵者','肩甲压低后沿红色长条冲锋。诱导它锁定空地，再向侧面移动。'],
  shield:['盾卫','正面防弹盾有独立耐久。侧射、绕后，或使用轨道炮和重狙。'],
  demolition:['爆破者','逼近后点燃引线。提前引爆背罐会伤及周围敌人。'],
  spitter:['腐蚀喷吐者','越过围栏抛射毒液。落点短暂残留毒池，切勿原地停留。'],
  surgeon:['缝合师','用绿色输液管修复身边伤兵，集中火力先清除它。'],
  hound:['裂齿猎犬','沿侧翼急奔的变异犬，贴身时难以甩开，适合用霰弹和冰矛。'],
  hive:['携囊者','倒地后释放三只幼体，留出空间处理第二轮追击。'],
  brood:['寄生幼体','从孢囊中钻出，贴地追击。爆炸和燃烧伤害能阻止它们近身。'],
  sniper:['狙击手','锁定红色射线后开火，提前横移或在瞄准期间打断它。'],
  leaper:['跃袭者','越过围栏飞扑小队，避开红圈后趁落地僵直反击。'],
  howler:['号令者','用声波刺激附近的感染者，带有橙色光晕的敌人会加速。'],
  mule:['运金者','背负金库的重装感染者。击倒后掉落成堆高面额金币，适合补齐炮塔升级费用。'],
  sapper:['布雷者','在小队前进路线上埋雷。离开橙红预警圈，等爆炸结束再靠近。'],
  phase:['闪行者','锁定附近空地后短距离瞬移。注意紫色落点，及时拉开距离。'],
  carrion:['噬群者','吸收附近倒下的感染者，每次都会变大并回复生命，最多强化四次。'],
  glider:['滑翔翼兵','借助背翼从空中滑过围栏，着陆前就可以射击。注意侧后方。'],
  warden:['屏障守卫','短暂保护附近敌人，使其只承受四分之一伤害。电弧能击穿保护。']
}

export const giants = [
  ['锁链暴君','抬拳蓄力，跳起后猛击锁定区域。离开深红中心，趁它落地时攻击。'],
  ['熔炉屠夫','砸地后引爆五个喷流点。连续横移，寻找火柱间的安全区。'],
  ['雷暴巨像','落雷覆盖四周，在偶数轮落雷后再度跃起。'],
  ['霜脊巨兽','砸出冰面，逼迫小队减速。利用冰面之间的空路撤退。'],
  ['废土军阀','落地召集猎犬，随后用横阵或纵阵打击封锁路线。'],
  ['孢群母体','撒下毒池和寄生幼体。清理落点外侧的幼体再反攻。'],
  ['熔岩破城者','落地后留下高温火区，保持距离，避开随后引燃的地面。'],
  ['天罚执行官','用密集的直线空袭切断战场。横纵攻势会轮换。'],
  ['铆钉督军','铆锤和列车炮共同封路。沿两条炮线之间的空隙撤出重砸区，侧向回击。'],
  ['深潜收割者','锚爪引发四处涡流。避开蓝圈，预留起跳后的移动空间。'],
  ['日冕熔核','落地时将点燃环形火墙。火圈有一个缺口，朝那个方向移动。'],
  ['破晓裁决者','背翼会投射交叉光束。向对角线走位，同时避开重击区和两条射线。']
]
