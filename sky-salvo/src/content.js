export const W = 1440
export const H = 810
export const BASE = 584
export const SEA = 673
export const MUZZLE = 308
export const PIVOT = 435
export const STEP = 1/120
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
export const lerp = (a, b, t) => a + (b-a)*t
export const themes = ['azure', 'honey', 'aurora']
export const zones = ['晴空群岛', '落日海湾', '极光海域']
export const teams = ['白爪堡', '赤尾堡']

export const ammo = [
  { name: '连珠弹', count: 10, damage: 10, cooldown: 0, info: '连续齐射，穿门后每颗都会分裂。' },
  { name: '钻地弹', count: 6, damage: 8, cooldown: 1, info: '钻穿石柱，开出一条通往下方倍率门的路。' },
  { name: '流星弹', count: 7, damage: 5, cooldown: 2, info: '越过中线后再分成 3 颗，覆盖大片城墙。' }
]

export const perks = [
  { name:'扩充弹仓', icon:3, desc:'每轮齐射增加 3 发', color:'blue' },
  { name:'炽焰核心', icon:4, desc:'每颗弹丸伤害提高 35%', color:'red' },
  { name:'守护之盾', icon:5, desc:'护盾吸收最大耐久 35% 的伤害', color:'blue' },
  { name:'紧急修复', icon:6, desc:'恢复 40% 耐久并修补城墙', color:'red' },
  { name:'闪电装填', icon:7, desc:'清空冷却，本轮额外发射 5 颗', color:'gold' },
  { name:'星屑风暴', icon:2, desc:'流星弹立即就绪，分裂数从 3 提升到 5', color:'violet' },
  { name:'穿岩术', icon:1, desc:'钻地弹立即就绪，今后每轮都可用', color:'teal' },
  { name:'倍率祝福', icon:8, desc:'本局己方穿过的门倍率增加 4', color:'gold' }
]

// Crags are [center, top, width]. Gate pairs are [multiplier, center, height].
// A second pair switches each round. All motions use the same world coordinates.
export const levels = [
  {
    name:'风车湾', hp:3200, home:4000, par:2, cpu:5,
    rocks:[[566,320,132],[874,337,138]],
    gates:[[[20,213,130],[50,409,134]]],
    hint:'试试让第一轮穿过金色倍率门。'
  },
  {
    name:'双礁海峡', hp:3450, home:4000, par:3, cpu:6,
    rocks:[[524,290,146],[891,276,151]],
    gates:[[[15,188,103],[40,407,127]]],
    hint:'换上钻地弹，拖低弧线就能穿过绿门。'
  },
  {
    name:'潮汐之门', hp:3960, home:4000, par:3, cpu:7,
    rocks:[[542,317,130],[926,301,124]],
    gates:[[[10,243,94],[30,417,107]],[[20,174,98],[15,397,104]]],
    hint:'每回合门的位置和倍率都会交换，留意瞄准线。'
  },
  {
    name:'白浪要塞', hp:5720, home:4200, par:4, cpu:8, boss:true,
    rocks:[[460,377,89],[584,263,114],[883,260,130],[985,389,86]],
    gates:[[[15,174,99],[50,407,111]],[[22,221,88],[25,380,97]]],
    hint:'首领有额外护盾，先打穿下方的重重礁石。'
  },
  {
    name:'蜜橘港', hp:4600, home:4200, par:3, cpu:8,
    rocks:[[495,385,131],[856,306,125],[993,346,97]],
    gates:[[[18,210,106],[30,418,109]]],
    wind:35, hint:'风会改变射程，白色引导线已算入风力。'
  },
  {
    name:'逆风岬', hp:5940, home:4250, par:4, cpu:9,
    rocks:[[543,232,158],[899,344,149]],
    gates:[[[15,165,80],[40,401,102]],[[24,256,91],[25,421,103]]],
    wind:-52, hint:'逆风时增加射程，也可以用钻地弹另辟蹊径。'
  },
  {
    name:'浮岩走廊', hp:6490, home:4450, par:4, cpu:10,
    rocks:[[449,376,90],[601,286,102],[835,304,107],[994,354,107]],
    gates:[[[20,180,77],[35,423,95]],[[12,244,98],[50,380,96]]],
    wind:60, hint:'风向会转变。先开洞，再用密集弹雨穿过去。'
  },
  {
    name:'落日王座', hp:7750, home:4650, par:4, cpu:11, boss:true,
    rocks:[[505,320,140],[611,239,95],[888,221,148]],
    gates:[[[22,169,88],[40,413,104]],[[15,236,86],[55,395,100]]],
    wind:-42, hint:'优先打通高倍率门，善用回合补给保护自己。'
  },
  {
    name:'星屑湖', hp:6950, home:4500, par:4, cpu:10,
    rocks:[[543,283,164],[902,305,127]],
    gates:[[[20,222,80],[35,397,83]],[[15,172,77],[46,411,90]]],
    wind:67, hint:'流星弹会再次分裂，能绕开残留的碎岩。'
  },
  {
    name:'月牙隘口', hp:8000, home:4750, par:4, cpu:11,
    rocks:[[440,368,92],[580,235,112],[855,229,115],[974,330,104]],
    gates:[[[18,168,74],[50,421,80]],[[25,196,78],[35,376,88]]],
    wind:-73, hint:'瞄准窄门中央，让整排弹丸都吃到倍率。'
  },
  {
    name:'极光天堑', hp:9300, home:4900, par:5, cpu:12,
    rocks:[[483,296,115],[591,203,105],[887,250,146],[1012,385,72]],
    gates:[[[19,166,76],[45,408,89]],[[25,213,88],[50,381,80]]],
    wind:63, hint:'低处开路后，趁势用流星弹扩大优势。'
  },
  {
    name:'赤尾之巅', hp:10400, home:5100, par:5, cpu:13, boss:true,
    rocks:[[461,330,100],[575,239,128],[868,236,134],[983,304,101]],
    gates:[[[25,171,84],[50,415,91]],[[20,229,76],[45,385,89]]],
    wind:-70, hint:'用 ×50 穿透最后的防线，击破赤尾之巅！'
  }
]
export const range = {
  name:'弹雨试射场', hp:20000, home:20000, cpu:0,
  rocks:[[554,341,131],[886,341,131]],
  gates:[[[20,210,133],[50,404,133]]],
  hint:'无冷却、无反击。打穿石柱，试试让流星弹穿过 ×50。'
}
export const duel = {
  name:'双人对决', hp:6000, home:6000, cpu:0,
  rocks:[[562,300,140],[878,300,140]],
  gates:[[[15,210,113],[35,411,114]],[[20,176,95],[30,391,100]]],
  hint:'两人轮流操作。各自回合结束时交换设备。'
}
export const newAim = () => ({ height:74, reach:82, ammo:0 })

export function rng(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}
