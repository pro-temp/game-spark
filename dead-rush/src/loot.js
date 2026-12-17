import { supplyRandom } from './random.js'

export const perks = {
  split:  { title: '散射 +2', color: '#10dcff', max: 4, icon: 'split' },
  rapid:  { title: '攻速 ↑', color: '#ffe238', max: 4, icon: 'rapid' },
  power:  { title: '威力 ↑', color: '#ff973b', max: 9, icon: 'power' },
  pierce: { title: '穿透 +1', color: '#64f5ab', max: 3, icon: 'pierce' },
  drone:  { title: '僚机 +1', color: '#bd94ff', max: 2, icon: 'drone' },
  blast:  { title: '爆裂弹', color: '#ff6dbb', max: 3, icon: 'blast' },
  heal:   { title: '回血 +30', color: '#52ff92', icon: 'heal' },
  oil:    { title: '炸药桶', color: '#ff5141', icon: 'blast' },
  amp:    { title: '强攻 6秒', color: '#ff973b', icon: 'power' },
  haste:  { title: '极速 6秒', color: '#ffe238', icon: 'rapid' },
  battery:{ title: '充能 +50', color: '#ffdc43', icon: 'bolt' },
}


// The first draft and the boss draft always contain three different build paths.
export const cards = {
  arc:   ['高压电弧','arc','#64e9ff','子弹命中放出电弧，弹射附近 3 名敌人，每跳造成 125% 伤害。'],
  wing:  ['僚机支援','drone','#c4a2ff','僚机 +1，且继承爆裂与穿透效果（数量已满则回 20 生命）。'],
  rail:  ['穿透增压','pierce','#65ffba','穿透 +1；子弹每穿透 1 名敌人伤害 +40%（最高为基础伤害的 6 倍）。'],
  flame: ['爆裂弹头','blast','#ff935b','获得爆裂弹，爆炸范围 +50%，溅射伤害翻倍。'],
  fan:   ['宽幅散射','split','#62dcff','散射 +2；最外侧两路子弹造成双倍伤害。'],
  burst: ['超频蓄能','bolt','#ffda3d','立即充满大招能量；大招时长 +2 秒，充能速度 +30%。'],
  frost: ['寒冰弹头','frost','#81eaff','子弹使普通敌人减速 45%，命中已减速目标时伤害翻倍。'],
  beam:  ['轨道激光','beam','#64f2ff','每开火 15 次发射一道贯穿激光，对当前路造成 12 倍伤害。'],
  crit:  ['致命暴击','aim','#ff8a66','暴击率由 12% 升至 30%，暴击伤害由 2 倍升至 3 倍。'],
  rage:  ['狂暴火力','power','#ff695a','所有子弹伤害 +55%，但自身受到的伤害 +25%。'],
  leech: ['杀敌回血','heal','#5dffae','立即回复 35 生命；此后每击杀 35 只僵尸回复 3 生命。'],
  clock: ['极速装填','rapid','#ffe84e','射速 +30%；每次打碎补给桶获得 1 秒无敌护盾。'],
  stack: ['永久增伤','power','#ffda3d','本局基础伤害 +14%，可无限叠加。'],
  aid:   ['急救护盾','heal','#5dffae','立即回复 50 生命，并获得 5 秒无敌护盾。'],
  fuel:  ['满能补给','bolt','#62dcff','立即充满大招能量，并奖励 8,000 分。'],
  // Rare rewards for defeating a boss.
  echo:  ['金色连射','split','#ffda3d','每开火 4 次追加一轮金色弹幕，无视目标数量一路穿透。'],
  nova:  ['连锁殉爆','blast','#ffda3d','每击杀 8 名敌人触发大爆炸，波及周围且可连锁引爆。'],
  titan: ['首领克星','aim','#ffda3d','对首领和重甲敌人伤害翻倍；击倒首领回复 35 生命。'],
  aegis: ['双层神盾','shield','#ffda3d','每波抵挡 2 次伤害，每次触发得 2 秒无敌和 30 点大招能量。'],
}
export const links = [
  {keys:['arc','frost'],name:'冰电传导',effect:'电弧命中时顺带传染减速效果'},
  {keys:['wing','beam'],name:'卫星激光',effect:'僚机同步发射半威力轨道激光'},
  {keys:['rail','fan'],name:'重甲散射',effect:'最外侧两路子弹穿透次数额外 +2'},
  {keys:['flame','burst'],name:'大招爆破',effect:'角色大招结束时引爆前方全场'}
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
