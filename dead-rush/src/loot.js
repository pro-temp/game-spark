import { perkText, cardText, linkText, hordeText, battleText } from './copy.js'
import { supplyRandom } from './random.js'

export const perks = {
  split: { title: perkText.split, color: '#10dcff', max: 4, icon: 'split' },
  rapid: { title: perkText.rapid, color: '#ffe238', max: 4, icon: 'rapid' },
  power: { title: perkText.power, color: '#ff973b', max: 9, icon: 'power' },
  pierce: { title: perkText.pierce, color: '#64f5ab', max: 3, icon: 'pierce' },
  drone: { title: perkText.drone, color: '#bd94ff', max: 2, icon: 'drone' },
  blast: { title: perkText.blast, color: '#ff6dbb', max: 3, icon: 'blast' },
  heal: { title: perkText.heal, color: '#52ff92', icon: 'heal' },
  oil: { title: perkText.oil, color: '#ff5141', icon: 'blast' },
  amp: { title: perkText.amp, color: '#ff973b', icon: 'power' },
  haste: { title: perkText.haste, color: '#ffe238', icon: 'rapid' },
  battery: { title: perkText.battery, color: '#ffdc43', icon: 'bolt' },
}


// The first draft and the boss draft always contain three different build paths.
const card = (text, icon, color) => [text.name, icon, color, text.desc]
export const cards = {
  arc: card(cardText.arc, 'arc', '#64e9ff'),
  wing: card(cardText.wing, 'drone', '#c4a2ff'),
  rail: card(cardText.rail, 'pierce', '#65ffba'),
  flame: card(cardText.flame, 'blast', '#ff935b'),
  fan: card(cardText.fan, 'split', '#62dcff'),
  burst: card(cardText.burst, 'bolt', '#ffda3d'),
  frost: card(cardText.frost, 'frost', '#81eaff'),
  beam: card(cardText.beam, 'beam', '#64f2ff'),
  crit: card(cardText.crit, 'aim', '#ff8a66'),
  rage: card(cardText.rage, 'power', '#ff695a'),
  leech: card(cardText.leech, 'heal', '#5dffae'),
  clock: card(cardText.clock, 'rapid', '#ffe84e'),
  stack: card(cardText.stack, 'power', '#ffda3d'),
  aid: card(cardText.aid, 'heal', '#5dffae'),
  fuel: card(cardText.fuel, 'bolt', '#62dcff'),
  // Rare rewards for defeating a boss.
  echo: card(cardText.echo, 'split', '#ffda3d'),
  nova: card(cardText.nova, 'blast', '#ffda3d'),
  titan: card(cardText.titan, 'aim', '#ffda3d'),
  aegis: card(cardText.aegis, 'shield', '#ffda3d'),
}
export const links = [
  {keys:['arc','frost'],...linkText.arcFrost},
  {keys:['wing','beam'],...linkText.wingBeam},
  {keys:['rail','fan'],...linkText.railFan},
  {keys:['flame','burst'],...linkText.flameBurst}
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
  [hordeText.walker,'walker'],
  [hordeText.runner,'runner'],
  [hordeText.tank,'tank'],
  [hordeText.spitter,'spitter'],
]
export function rollHorde(g) {
  if (g.bossWave) return [hordeText.boss,'boss']
  const n = g.wave===1 ? 2 : 4
  return pick(hordes.slice(0,n).filter(h=>h!==g.horde))
}

export function collectSupply(g,m) {
  const t = m.type
  if (t==='oil') {
    g.fx.explode(m.x,m.s,5.2)
    g.boom(m.x,m.s,5.2,36*g.scale)
    return
  }
  if (m.group) {
    const remaining=g.wave===1 && g.waveTime<7 ? 1.65 : 1.05
    for (const p of g.targets) if (p.group===m.group) {
      if(g.run)p.hp=0
      else p.ttl=Math.min(p.ttl,remaining)
    }
  }
  let title = perks[t].title
  if (t==='amp' || t==='haste') {
    g[t]=6
    title=t==='amp'?battleText.power:battleText.rate
  } else if (t==='battery') {
    g.charge=Math.min(100,g.charge+50)
    if (g.charge===100) g.fx.sound('ready')
  } else if (t==='heal' || g.level[t]>=perks[t].max) {
    const delta = Math.min(30,100-g.hero.hp)
    if (delta) {
      g.hero.hp += delta
      title = battleText.heal(delta)
    } else {
      g.hero.immune = Math.max(g.hero.immune,3)
      title=battleText.immune
    }
  } else g.level[t]++
  if (g.build.has('clock')) g.hero.immune=Math.max(1,g.hero.immune)
  g.score+=250
  g.fx.pickup(m,title)
}
