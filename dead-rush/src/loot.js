import { supplyRandom } from './random.js'
import { skillReach } from './combat-range.js'

export const perks = {
  split:  { title: '散射 +2', color: '#10dcff', max: 4, icon: 'split' },
  rapid:  { title: '攻速 ↑', color: '#ffe238', max: 4, icon: 'rapid' },
  power:  { title: '威力 ↑', color: '#ff973b', max: 9, icon: 'power' },
  pierce: { title: '穿透 +1', color: '#64f5ab', max: 3, icon: 'pierce' },
  drone:  { title: '僚机 +1', color: '#bd94ff', max: 2, icon: 'drone' },
  blast:  { title: '爆裂弹', color: '#ff6dbb', max: 3, icon: 'blast' },
  heal:   { title: '修复 +30', color: '#52ff92', icon: 'heal' },
  oil:    { title: '引爆', color: '#ff5141', icon: 'blast' },
  amp:    { title: '强攻 6秒', color: '#ff973b', icon: 'power' },
  haste:  { title: '极速 6秒', color: '#ffe238', icon: 'rapid' },
  battery:{ title: '充能 +50', color: '#ffdc43', icon: 'bolt' },
}


// The first draft and the boss draft always contain three different build paths.
export const cards = {
  arc:   ['高压电弧','arc','#64e9ff','子弹命中时放电，跳向附近 3 个敌人。每跳造成 125% 威力伤害。'],
  wing:  ['蜂群领航','drone','#c4a2ff','僚机 +1。僚机继承爆裂和穿透，数量已满则修复 20 点生命。'],
  rail:  ['相位弹道','pierce','#65ffba','穿透 +1。每次穿透后子弹增伤 40%，最高达到基础威力的 6 倍。'],
  flame: ['烈焰弹芯','blast','#ff935b','获得爆裂弹。爆炸范围扩大 50%，溅射伤害翻倍。'],
  fan:   ['扇形弹幕','split','#62dcff','散射 +2。最外侧的两路子弹造成双倍伤害。'],
  burst: ['超频引擎','bolt','#ffda3d','立刻充满技能能量。技能延长 2 秒，充能速度提高 30%。'],
  frost: ['极寒印记','frost','#81eaff','子弹使普通敌人减速 45%。再次命中减速目标时伤害翻倍。'],
  beam:  ['轨道光束','beam','#64f2ff','每 15 次齐射发射一道光束，纵向贯穿当前路线，造成 12 倍威力伤害。'],
  crit:  ['致命一击','aim','#ff8a66','暴击率从 12% 提高至 30%，暴击伤害从 2 倍提高至 3 倍。'],
  rage:  ['破釜沉舟','power','#ff695a','所有弹道威力提高 55%，但受到的伤害也提高 25%。'],
  leech: ['生命汲取','heal','#5dffae','立即修复 35 点生命。每消灭 35 只僵尸再修复 3 点。'],
  clock: ['疾速节拍','rapid','#ffe84e','射速提高 30%。每次击碎补给桶，获得 1 秒无敌护盾。'],
  stack: ['极限增幅','power','#ffda3d','本局基础威力提高 14%，可以反复叠加。'],
  aid:   ['紧急支援','heal','#5dffae','立刻修复 50 点生命，并获得 5 秒护盾。'],
  fuel:  ['满载出击','bolt','#62dcff','立刻充满技能能量，并获得 8,000 分奖励。'],
  // Rare rewards for defeating a boss.
  echo:  ['回声齐射','split','#ffda3d','每 4 次齐射追加一轮金色弹幕，无视目标数量，一路穿透。'],
  nova:  ['连环爆破','blast','#ffda3d','每消灭 8 个敌人触发一次大爆炸，波及附近的敌人，能连续引爆。'],
  titan: ['猎王核心','aim','#ffda3d','对首领和重甲敌人造成双倍伤害。击倒首领回复 35 点生命。'],
  aegis: ['不灭护盾','shield','#ffda3d','每波抵挡两次伤害，每次抵挡后获得 2 秒无敌和 30 点技能能量。'],
}
export const links = [
  {keys:['arc','frost'],name:'霜电网络',effect:'电弧将减速传给沿途敌人'},
  {keys:['wing','beam'],name:'卫星阵列',effect:'僚机同步发射半威力光束'},
  {keys:['rail','fan'],name:'裂甲弹幕',effect:'最外两路穿透次数再加 2'},
  {keys:['flame','burst'],name:'余烬风暴',effect:`技能结束时引爆前方 ${skillReach} 米`}
]
export const opening = ['arc','wing','rail','flame','fan','burst','frost','beam']
export const rare = ['echo','nova','titan','aegis']
const extra = ['stack','aid','fuel']
const normal = Object.keys(cards).filter(key=>!rare.includes(key)&&!extra.includes(key))
const bonus = {wing:'drone',rail:'pierce',flame:'blast',fan:'split'}

function pick(list) { return list[Math.floor(Math.random()*list.length)] }

function remaining(g) {
  const pool = g.wave===1 ? opening : g.wave%3===1 ? rare : normal
  return pool.filter(key=>!g.build.has(key))
}
export function canRedraw(g) {
  if (!g.redraws || !g.picks.length) return false
  const left=remaining(g).length
  return left>0 && left!==3
}
export function offer(g,previous=[]) {
  const chosen = []
  const candidates=remaining(g)
  while (chosen.length < 3 && candidates.length) {
    const fresh=candidates.filter(key=>!previous.includes(key))
    const key=pick(fresh.length?fresh:candidates)
    chosen.push(key)
    candidates.splice(candidates.indexOf(key),1)
  }
  // Long endless games run past the unique deck. The backup choices stack.
  return chosen.concat(extra.filter(k=>!previous.includes(k)),extra.filter(k=>previous.includes(k))).slice(0,3)
}
export function applyCard(g, key) {
  if (key==='stack') {g.endlessPower++; return}
  if (key==='aid') {g.hero.hp=Math.min(100,g.hero.hp+50); g.hero.immune=5; return}
  if (key==='fuel') {g.charge=100; g.score+=8000; return}
  const duration=key==='burst'&&g.skillLeft>0?g.skillDuration:0
  g.build.add(key)
  if (bonus[key]) {
    const p=bonus[key]
    if (g.level[p] < perks[p].max) g.level[p]++
    else g.hero.hp=Math.min(100,g.hero.hp+20)
  }
  if (key==='burst') {
    // Extend the active window across a draft, never a committed dive.
    if(duration&&!(g.tide&&g.tide.diving))g.skillLeft+=g.skillDuration-duration
    g.charge=100
  }
  if (key==='leech') g.hero.hp=Math.min(100,g.hero.hp+35)
  if (key==='aegis') g.shields=g.startingShields
}
const bins = ['power','rapid','pierce','split','drone','blast']
const supplies = ['amp','haste','battery','heal']

export function fillRow(g,index) {
  const slots=[null,null,null]
  const pick=list=>list[Math.floor(supplyRandom(g)*list.length)]
  const count = (index!==1 || supplyRandom(g)<.35) ? 3 : 2
  if (index && g.hero.hp<84) slots[pick([0,1,2])]='heal'
  if (index===0) {
    if (g.wave===1) slots[1]=g.level.split ? pick(['power','rapid','pierce']) : 'split'
    else if (g.level.split<Math.min(3,g.wave-1)) slots[pick([0,2])]='split'
  }
  const available=g.run&&index?[]:bins.filter(k=>g.level[k]<perks[k].max)
  while (slots.filter(Boolean).length<count) {
    const free=[0,1,2].filter(j=>!slots[j])
    const unused=available.filter(k=>!slots.includes(k))
    const fresh=unused.filter(k=>!g.offered.has(k))
    const extras=supplies.filter(k=>!slots.includes(k) && (k!=='battery' || g.charge<100))
    const pool=fresh.length ? fresh : unused.length ? unused : extras
    slots[pick(free)]=pick(pool)
  }
  for (const type of slots) if (type) g.offered.add(type)
  return slots
}

export const hordes=[
  ['密集尸群','walker'],
  ['疾行突袭','runner'],
  ['重甲军团','tank'],
  ['毒液狂潮','spitter'],
]
export function rollHorde(g) {
  if (g.bossWave) return ['巨型感染者接近','boss']
  const n = g.wave===1 ? 2 : 4
  return pick(hordes.slice(0,n).filter(h=>h!==g.horde))
}
