import { TAU, bearing, distance2, offset } from './data.js'

export const wardIds = ['rainWard', 'foamWard', 'bellWard']

// Four familiar silhouettes come in the album. The woodblock adds a print
// for each enemy below. The interval is in seconds of active simulation.
const woodcuts = {
  riceRat: 5, duskBat: 4, sodaJelly: 3, thornFish: 1.4, mageRat: 1.5, ironCrab: 6,
  wickSprite: 7, lanternFox: 2, lunarMoth: 2.2, boar: 1.2, weasel: 1.6, mushroom: 2,
  forkKing: 2.4, clawGeneral: 1.8, maple: 2.5, nightOwl: 5, midnight: 2, guardian: 6
}
export const omenIcons = {
  hunter: 'evo-paw', claw: 'paw', mice: 'magnet', fireflies: 'lantern',
  ...Object.fromEntries(Object.keys(woodcuts).map((key, i) => [key, 'foe' + i]))
}

function protect(g, burst) {
  // Saved masks from before a ward could be chosen default to a bubble.
  if (!g.ward) {
    g.ward = 'foamWard'
    g.nextWard = g.tick
  }
  if (g.tick < g.nextWard) return
  const { p, ward } = g
  let r
  if (ward === 'rainWard') {
    r = 140 * g.s.area
    g.nextWard = g.tick + 30
    const before = g.hostile.length
    g.hostile = g.hostile.filter(b => distance2(p, b) > r * r)
    if (before === g.hostile.length) return
  } else if (ward === 'foamWard') {
    r = 43
    g.nextWard = g.tick + 480
    p.invuln = Math.max(p.invuln, 1.5)
  } else {
    r = 206 * g.s.area
    g.nextWard = g.tick + 360
    burst(g, p, r, 21 + g.level * .8, null, '#ffdb85', 315, 1.8)
    for (const e of g.enemies) {
      if (!e.boss && !e.elite && distance2(p, e) < (r + e.r) ** 2) e.frozen = Math.max(e.frozen, 1.2)
    }
  }
  g.event('ward', p, { ward, r, anchor: ward === 'foamWard' ? p : null })
}

function castOmen(g, id, { launch, strike, burst, closest }) {
  const p = g.p, aim = Math.atan2(p.dy, p.dx), area = g.s.area
  const power = 28 + g.level * 1.15
  const target = closest(g, p, 480)
  switch (id) {
    case 'riceRat':
      g.drop('coin', offset(p, g.tick * .013, 32), 6, 'omen')
      break
    case 'duskBat':
      g.haste = Math.max(g.haste, 1.8)
      break
    case 'sodaJelly':
      for (const cat of [g, ...g.members]) if (!cat.outcome) cat.heal(6)
      break
    case 'thornFish':
      for (let i = 0; i < 10; i++) {
        launch(g, null, p, aim + TAU * i / 10, power, 462, 1.05, 11, 4, 'needle')
      }
      break
    case 'mageRat': {
      const hit = new Set()
      let from = p
      for (let i = 0; i < 5; i++) {
        const enemy = closest(g, from, 340 * area, hit)
        if (!enemy) break
        g.event('arc', from, { toX: enemy.x, toY: enemy.y, color: '#d292ff' })
        g.hit(enemy, power * 1.1, null, 50)
        from = enemy
        hit.add(enemy.id)
      }
      break
    }
    case 'ironCrab':
      for (const cat of [g, ...g.members]) if (!cat.outcome) {
        cat.p.invuln = Math.max(cat.p.invuln, 1)
        cat.event('ward', cat.p, { ward: 'foamWard', r: 43, anchor: cat.p, duration: 1 })
      }
      break
    case 'wickSprite':
      g.vacuum()
      break
    case 'lanternFox':
      if (target) burst(g, target, 141 * area, power * 2.5, null, '#ff844a', 70)
      break
    case 'lunarMoth':
      burst(g, p, 215 * area, power, null, '#fbd3fb', 320)
      break
    case 'boar':
      strike(g, p, aim, 436, 42 * area, power * 1.8, null, '#ffbf70')
      break
    case 'weasel':
      if (target) for (const turn of [-.39, 0, .39]) {
        strike(g, p, bearing(p, target) + turn, 474, 21 * area, power, null, '#ffe7bd')
      }
      break
    case 'mushroom':
      burst(g, p, 228 * area, power * .83, null, '#dba1ff', 0, 2.2)
      break
    case 'forkKing': {
      let tough = target
      for (const e of g.enemies) {
        if (e.hp > 0 && distance2(e, p) <= 534 ** 2 && (!tough || e.hp > tough.hp)) tough = e
      }
      if (tough) {
        g.event('arc', p, { toX: tough.x, toY: tough.y, color: '#ffcf66' })
        g.hit(tough, power * 9, null, 90)
      }
      break
    }
    case 'clawGeneral':
      for (let i = 0; i < 4; i++) strike(g, p, aim + TAU * i / 4, 418, 39 * area, power * 1.6, null, '#57effe')
      break
    case 'maple':
      if (g.hostile.length) {
        g.hostile.length = 0
        g.event('ward', p, { ward: 'rainWard', r: 295 * area })
      }
      break
    case 'nightOwl':
      g.freeze = Math.max(g.freeze, 1.2)
      break
    case 'midnight':
      for (const e of g.enemies) {
        if (e.hp > 0 && !e.elite && !e.boss && !e.lantern && e.hp <= e.max * .3 && distance2(p, e) < (296 * area) ** 2) {
          g.event('arc', e, { toX: p.x, toY: p.y, color: '#ab96ff' })
          g.hit(e, e.max * 10, null, 0)
        }
      }
      break
    case 'guardian':
      g.surge = Math.max(g.surge, 3)
      break
  }
}

export function tickCharms(g, tools) {
  if (g.charms.tideMask) protect(g, tools.burst)
  // The album is shared. Run each print once even with a full squad.
  if (g.member) return
  for (const a of g.augments) {
    if (woodcuts[a.card] && a.next <= g.tick && a.end > g.tick) {
      a.next = g.tick + 60 * woodcuts[a.card]
      castOmen(g, a.card, tools)
    }
  }
}
