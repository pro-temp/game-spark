import { STEP as dt, WAKE_TICKS, TAU, bearing, distance2, offset, weapons, clamp } from './data.js'
import { excursion } from './moves.js'
import { blocked } from './terrain.js'
import { cooldown } from './traits.js'
import { areaOf, velocity, persistence } from './forge.js'
import { aimRange, bellScale, branchIds } from './arsenal.js'
import { tickCharms } from './omens.js'
import { expansionWeapons } from './expansions.js'

const extraArms = Object.keys(expansionWeapons)
const stopAtWalls = new Set(['bamboo', 'sword', ...extraArms.filter(id => expansionWeapons[id].stopsAtWalls)])

export function closest(g, point, range, skip) {
  let target = null, best = range * range
  for (const e of g.enemies) {
    if (e.hp <= 0 || (skip && skip.has(e.id))) continue
    const d = distance2(point, e)
    if (d < best) { best = d; target = e }
  }
  return target
}

export function burst(g, center, r, damage, w, color, knock = 55, chill = 0, source = w ? w.id : '', clearRadius = 0) {
  if (g.map.onBurst && w && w.evolved) g.map.onBurst(g, w, source, center, r)
  let down = 0
  for (const e of g.enemies) {
    if (e.hp <= 0) continue
    const d2 = distance2(e, center)
    if (d2 > (r + e.r) ** 2) continue
    const power = source === 'bell' ? damage * bellScale(Math.sqrt(d2) - e.r) : damage
    g.hit(e, power, w, knock, source)
    if (e.hp <= 0 && !e.lantern) down++
    e.slow = Math.max(e.slow, chill)
  }
  if (clearRadius && g.hostile.length) g.hostile = g.hostile.filter(b => distance2(b, center) > clearRadius ** 2)
  g.event('burst', center, { r, color, weapon: source, inward: knock < 0, evolved: Boolean(w && w.evolved), clearRadius })
  return down
}

function launch(g, w, from, angle, power, speed, life, radius, pierce, kind) {
  const shot = {
    kind, w, x: from.x, y: from.y, angle, power, speed: speed * g.s.velocity * (w ? velocity(w) : 1),
    life: life * g.s.time * (w ? persistence(w) : 1), r: radius * (w ? areaOf(g, w) : g.s.area),
    age: 0, pierce: pierce + (w ? 2 * (w.boost.pierce || 0) : 0), hit: new Set(), trail: []
  }
  g.shots.push(shot)
  return shot
}

function strike(g, origin, angle, reach, thickness, power, w, color, solar = false) {
  if (w) reach *= persistence(w)
  const weapon = w ? w.id : ''
  const cos = Math.cos(angle), sin = Math.sin(angle)
  for (const e of g.enemies) {
    const x = e.x - origin.x, y = e.y - origin.y
    const length = clamp(x * cos + y * sin, 0, reach)
    if ((x - cos * length) ** 2 + (y - sin * length) ** 2 <= (thickness + e.r) ** 2) {
      g.hit(e, power, w, 35, weapon, angle)
    }
  }
  g.event('beam', origin, { angle, r: thickness, reach, color, weapon, evolved: Boolean(w && w.evolved), solar })
}

export function orbit(g, i, count, distance, rotation) {
  const rate = rotation * (1 + (g.trait.orbit || 0) / 100)
  return offset(g.p, g.motionTime * rate + TAU * i / count, distance)
}

export function satellites(g, w) {
  const n = 2 + Math.floor(w.rank / 2) + g.s.count + w.boost.amount
  const ice = w.id === 'ice'
  const speed = g.s.velocity * velocity(w)
  const result = []
  for (let i = 0; i < n; i++) {
    result.push(orbit(g, i, n, ice ? 74 + w.rank * 4 : 66, (ice ? 2.84 : -1.51) * speed))
    if (ice && w.evolved) result.push(orbit(g, i, n, 147, -2.32 * speed))
  }
  return result
}

function impact(g, w, kind, at, power, r, delay) {
  if (kind === 'rocket' || kind === 'star' || w.id === 'shuttle') delay /= g.s.velocity * velocity(w)
  g.zones.push({ x: at.x, y: at.y, fromX: g.p.x, fromY: g.p.y, kind, w, source: w.id,
    r, power, delay, wait: delay, life: 0, tick: 0 })
}

const tools = { launch, strike, burst, impact, closest }

const fireTools = new Set(['emberLamp', 'candle', 'rocket', 'dragon', 'sunbird'])
function shoalAttack(g, w, from, target, damage) {
  const school = w.school
  if (school.includes('koi') && w.casts % 5 === 0) g.fish++
  if (w.casts % 3 === 0) {
    if (school.includes('jelly')) g.heal(1)
    if (school.includes('eel')) {
      const seen = new Set()
      let start = from, next = target
      for (let i = 0; next && i < 4; i++) {
        g.event('arc', start, { toX: next.x, toY: next.y, color: '#76f2dd' })
        g.hit(next, damage * .83, w, 32, 'eel', bearing(start, next))
        seen.add(next.id)
        start = next
        next = closest(g, start, 250 * areaOf(g, w), seen)
      }
    }
  }
  if (w.crowned) {
    for (let i = 0; i < school.length; i++) {
      const angle = w.casts * .78 + TAU * i / school.length
      const fish = launch(g, w, offset(from, angle, 37), angle + .83, damage, 370, 1.58, 17, 7, school[i])
      fish.seek = 5.5
      fish.crowned = true
    }
    g.event('tide', from, { crowned: true })
  }
}

function cast(g, w, from, target, bonus = 1) {
  const { rank, evolved: evo, id } = w
  const { power, color } = weapons[id]
  if (g.charms.furMask && fireTools.has(id)) bonus *= 1.6
  if (!w.school && branchIds.includes(id)) w.school = [id]
  if (w.school && w.school.includes('sword')) bonus *= 1.2
  const a = bearing(from, target)
  g.event('cast', from, { weapon: id, angle: a, evolved: evo })
  const s = g.s, area = areaOf(g, w)
  const damage = power * (1 + (rank - 1) * .23) * (evo ? 1.32 : 1) * bonus * (1 + .12 * w.boost.power)
  if (w.school) shoalAttack(g, w, from, target, damage)
  const count = s.count + w.boost.amount
  const extra = Math.floor(rank / 2) + count
  const strength = id === 'paw' || id === 'moon' ? damage : damage * (1 + .12 * s.count)
  const spread = (i, n, step) => a + (i - (n - 1) / 2) * step
  if (w.union === 'loom') {
    for (const side of [-1, 1]) {
      const edge = offset(from, a + side * Math.PI / 2, 80 * area)
      g.event('arc', from, { toX: edge.x, toY: edge.y, color: '#ff8bae', weapon: 'yarn' })
      launch(g, w, edge, bearing(edge, target), damage, 415, 1.75, 22, 8, 'yarn')
    }
  } else if (w.union === 'festival') {
    const n = 5 + extra
    for (let i = 0; i < n; i++) {
      impact(g, w, 'star', offset(target, w.casts + TAU * i / n, 114 * area), damage, 94 * area, .38 + i * .052)
    }
  }
  switch (id) {
    case 'paw': {
      // Wide traveling slashes can cut through an entire line of mice.
      const n = 1 + Math.floor((rank + 1) / 4) + Number(evo) + count
      for (let i = 0; i < n; i++) {
        const direction = count ? a + TAU * i / n :
          i === 2 ? a + Math.PI : !i ? a : a + (w.casts % 2 ? 1.04 : -1.04)
        launch(g, w, from, direction, strength, 465, .51 + rank * .045, 29 + 3 * rank, 25, id)
      }
      if (w.mastery) {
        for (const side of [-1, 1]) launch(g, w, from, a + side * .58, strength * .69, 450, .72, 29, 20, id)
      }
      if (evo) burst(g, from, 88 * area, damage * .78, w, '#ff8145', 180)
      break
    }
    case 'yarn': {
      const n = 1 + Math.floor(rank / 3) + count
      for (let i = 0; i < n; i++) {
        launch(g, w, from, spread(i, n, .42), damage, 380, 1.85, 15 + rank * 2, 3 + rank, id)
      }
      break
    }
    case 'bell': {
      const r = (139 + rank * 13) * area
      burst(g, from, r, strength, w, color, 177, .48 * s.time * persistence(w), id, evo ? Math.min(r, 200) : 0)
      if (w.mastery) for (const cat of g.allies) burst(g, cat, r * .62, strength * .47, w, color)
      if (evo) impact(g, w, 'echo', from, strength, r * 1.25, .24)
      break
    }
    case 'feather': {
      const n = 3 + extra + (evo ? 3 : 0)
      for (let i = 0; i < n; i++) {
        const dir = i === 0 ? a : a + Math.ceil(i / 2) * (i % 2 ? 1 : -1) * .22
        launch(g, w, from, dir, damage, 525, .89, 9 + rank, 1 + rank, id)
        if (w.mastery) launch(g, w, from, dir + Math.PI, damage * .76, 514, .81, 12, 1 + rank, id)
      }
      break
    }
    case 'fish':
      for (let i = 0; i < 1 + extra; i++) {
        launch(g, w, from, a + i * TAU / (1 + extra), damage, 477, 1.4, 22, 90, id)
      }
      break
    case 'bolt': {
      const struck = new Set()
      let src = from, next = target
      for (let i = 0; next && i < 3 + rank + extra; i++) {
        struck.add(next.id)
        g.event('arc', src, { toX: next.x, toY: next.y, color: evo ? '#d9a2ff' : color })
        g.hit(next, damage, w, 68, id, bearing(src, next))
        if (w.mastery && !i) burst(g, next, 133 * area, damage * 1.6, w, '#ffed9e', 135)
        if (evo && i % 2 === 0) burst(g, next, 66 * area, damage * .78, w, '#cba1ff')
        src = next
        next = closest(g, src, 218 * area, struck)
      }
      break
    }
    case 'ice': {
      const crystals = satellites(g, w)
      for (const e of g.enemies) {
        if (e.hp <= 0 || distance2(e, from) > (147 + (31 + rank) * area + e.r) ** 2) continue
        if (crystals.some(c => distance2(e, c) <= (e.r + (31 + rank) * area) ** 2)) {
          g.hit(e, damage, w, 66)
          e.slow = Math.max(e.slow, 1.7 * s.time * persistence(w))
          if (w.mastery && !e.boss && !e.elite) e.frozen = 1
        }
      }
      if (evo && w.casts % 4 === 0) burst(g, from, 203 * area, damage, w, color, 79, 2 * persistence(w))
      break
    }
    case 'tea':
      impact(g, w, 'tea', target, strength, (73 + 8 * rank) * area, .22)
      if (w.mastery) impact(g, w, 'tea', offset(target, a, 125), strength, 89 * area, .61)
      if (evo) {
        impact(g, w, 'tea', from, strength * .78, 106 * area, .22)
        if (w.mastery) impact(g, w, 'tea', offset(from, a + Math.PI, 125), strength * .78, 89 * area, .61)
        g.heal(1)
      }
      break
    case 'rocket':
    case 'star': {
      const stars = id === 'star'
      const n = (stars ? 2 : 1) + extra + (evo && stars ? 3 : 0)
      for (let i = 0; i < n; i++) {
        let t = target
        if (i) {
          const candidate = g.pick(g.enemies)
          if (distance2(from, candidate) < 460 ** 2) t = candidate
        }
        impact(g, w, id, t, damage, (stars ? 58 : 82) * area, .24 + .094 * i)
      }
      if (stars && w.mastery) impact(g, w, id, target, damage * 2.2, 147 * area, .25 + .094 * n)
      break
    }
    case 'moon': {
      const n = 1 + Math.floor(rank / 4) + Number(evo) + count
      for (let i = 0; i < n; i++) {
        const dir = a + i * TAU / n
        const rays = evo ? [dir, dir + Math.PI / n] : [dir]
        for (const angle of rays) {
          const primary = angle === dir
          strike(g, from, angle, (primary ? 570 : 545) * s.time, (primary ? 17 + 3 * rank : 19) * area, strength, w, primary ? color : '#ffdb86', !primary)
          if (w.mastery) for (const side of [-1, 1]) {
            strike(g, from, angle + side * .22, 445 * s.time, 10 * area, strength * .55, w, color)
          }
        }
      }
      break
    }
    case 'crane':
      for (const bird of satellites(g, w)) {
        const enemy = closest(g, bird, 562) || target
        launch(g, w, bird, bearing(bird, enemy), damage, 427, 1.16, 10, evo ? 4 : 2, id)
        if (w.mastery) for (const side of [-1, 1]) {
          launch(g, w, bird, bearing(bird, enemy) + side * .39, damage * .67, 440, .9, 8, 2, id)
        }
      }
      break
    default:
      excursion(g, w, from, target, damage, extra, tools)
  }
}

function bounce(g, b) {
  turnSplash(g, b)
  if (!g.signs.includes('luckyBounce') || b.ricochet) return
  b.ricochet = true
  // Copy the resolved flight once. Applying launch() again would double
  // velocity, area, lifetime and pierce bonuses and reset the bounce limit.
  const target = closest(g, b, 360, b.hit)
  const angle = target ? bearing(b, target) : b.angle
  const split = { ...b, power: b.power * .5, angle: angle + .44, hit: new Set(b.hit), trail: [] }
  g.shots.push(split)
  g.event('ricochet', b, { angle, r: b.r, color: weapons[b.kind].color })
}

// A hard reversal ends the previous wake at the contact point. The new
// branch starts with no inherited streak, including on a split shot.
function turnSplash(g, b) {
  b.trail.length = 0
  g.event('rebound', b, { weapon: b.kind, r: b.r, angle: b.angle, evolved: b.w.evolved })
}

function moveShots(g) {
  let n = 0
  for (const b of g.shots) {
    b.age += dt
    if (b.age > b.life) continue
    const evo = b.w && b.w.evolved
    if (b.turn) b.angle += dt * b.turn
    if (b.sway) b.angle += dt * b.sway * Math.cos(b.age * 11)
    if (b.seek && g.tick % 4 === 0) {
      const target = closest(g, b, 330, b.hit)
      if (target) {
        const difference = bearing(b, target) - b.angle
        b.angle += clamp(Math.atan2(Math.sin(difference), Math.cos(difference)), -dt * 4 * b.seek, dt * 4 * b.seek)
      }
    }
    if (b.repeat && Math.floor(b.age / b.repeat) !== Math.floor((b.age - dt) / b.repeat)) b.hit.clear()
    if (b.kind === 'fish' && b.age >= b.life * .4) {
      if (!b.back) {
        b.back = true
        turnSplash(g, b)
        b.hit.clear()
        if (b.w.mastery) burst(g, b, 83 * areaOf(g, b.w), b.power, b.w, '#76cbff', 189)
        if (b.w.union === 'thunder') {
          const struck = new Set()
          let point = b
          for (let i = 0; i < 4; i++) {
            const to = closest(g, point, 241 * areaOf(g, b.w), struck)
            if (!to) break
            g.event('arc', point, { toX: to.x, toY: to.y, color: '#6cf3ff' })
            g.hit(to, b.power * 1.2, b.w, 75, 'bolt', bearing(point, to))
            struck.add(to.id)
            point = to
          }
        }
      }
      if (distance2(b, g.p) < 19 ** 2) continue
      b.angle = bearing(b, g.p)
      b.speed = 579 * g.s.velocity * velocity(b.w)
    }
    if (b.kind === 'feather' && evo && b.age > .24) {
      b.angle += dt * 4.1
    }
    // One point per simulation tick for curved flight. Straight shots can
    // reconstruct the same positions from speed and age without a buffer.
    if (b.kind === 'yarn' || b.kind === 'fish' || b.kind === 'feather' && evo ||
        b.turn || b.sway || b.seek || b.rebound) {
      if (b.trail.length === WAKE_TICKS * 2) {
        b.trail.copyWithin(0, 2)
        b.trail.length -= 2
      }
      b.trail.push(b.x, b.y)
    }
    b.x += Math.cos(b.angle) * b.speed * dt
    b.y += Math.sin(b.angle) * b.speed * dt
    if (g.map.onShot && evo) g.map.onShot(g, b)
    if (b.rebound && (blocked(g, b) || distance2(b, g.p) > 390 ** 2)) {
      b.angle = bearing(b, g.p) + (g.rng() - .5) * 1.25
      b.hit.clear()
      b.rebound++
      if (b.rebound > 5) continue
      bounce(g, b)
    }
    if (stopAtWalls.has(b.kind) && blocked(g, b)) continue
    for (const e of g.enemies) {
      if (e.hp <= 0 || distance2(e, b) > (e.r + b.r) ** 2 || b.hit.has(e.id)) continue
      b.hit.add(e.id)
      g.hit(e, b.power, b.w, b.ricochet ? 205 : b.kind === 'paw' ? 177 : 51, b.kind, b.angle)
      if (b.heal) { g.heal(1); b.heal = false }
      if (b.slow) e.slow = Math.max(e.slow, b.slow)
      if (b.splash && b.hit.size <= 3) burst(g, e, b.splash * areaOf(g, b.w), b.power * .7, b.w, weapons[b.kind].color, 55, 0, b.kind)
      if (evo && (b.kind === 'yarn' || b.kind === 'crane')) {
        burst(g, e, (b.kind === 'yarn' ? 56 : 41) * areaOf(g, b.w), b.power * .52, b.w, '#ff875f', 55, 0, b.kind)
      }
      if (evo && b.kind === 'fish') g.fishCharge += 1
      if (--b.pierce === 0) break
      if (b.kind === 'yarn') {
        if (b.w.mastery && b.hit.size === 1) {
          for (let i = 0; i < 3; i++) launch(g, b.w, b, b.angle + i * TAU / 3, b.power * .71, 510, .5, 9, 3, 'needle')
        }
        const to = closest(g, e, 305, b.hit)
        b.angle = to ? bearing(b, to) : b.angle + Math.PI
        bounce(g, b)
        break
      }
    }
    if (b.pierce) g.shots[n++] = b
  }
  g.shots.length = n
  if (g.fishCharge >= 16) {
    g.fishCharge -= 16
    g.fish++
    g.heal(1)
  }
}

function updateZones(g) {
  let n = 0
  for (const z of g.zones) {
    const source = z.kind === 'star' ? 'star' : z.source || z.w.id
    const color = weapons[source].color
    z.wait -= dt
    if (z.wait <= 0) {
      if (z.kind === 'tea' || z.kind === 'pool') {
        z.life += dt
        z.tick -= dt
        if (z.tick <= 0) {
          burst(g, z, z.r, z.power, z.w, color, 0, source === 'jelly' ? 1.5 : .45, source)
          if (weapons[source].poolHeal && z.w.evolved) {
            const team = g.member ? g.leader : g
            for (const cat of [team, ...team.members]) {
              if (!cat.outcome && distance2(cat.p, z) < z.r ** 2) cat.heal(weapons[source].poolHeal)
            }
          }
          z.tick = .46
        }
        if (z.life > 2.7 * g.s.time * persistence(z.w)) continue
      } else {
        burst(g, z, z.r, z.power, z.w, color, 110, 0, source)
        if (z.w.mastery && z.kind === 'rocket') {
          for (let i = 1; i <= 3; i++) impact(g, z.w, 'ember', z, z.power * .42, z.r * .66, i * .36)
        }
        if (z.w.evolved && z.kind === 'rocket') {
          for (let i = 0; i < 4; i++) {
            impact(g, z.w, 'ember', offset(z, i * TAU / 4, z.r), z.power * .62, z.r * .76, .17)
          }
        }
        continue
      }
    }
    g.zones[n++] = z
  }
  g.zones.length = n
}

// Avoid spending a close defence on an enemy that has not reached it.
// Wide sweeps get a shorter head start than aimed shots and delayed drops.
const closeArms = new Set(['ice', 'top', 'blossomFan', 'fork', 'marble', 'parasol', 'drum', 'pod', 'dragon',
  'helm', 'puff', 'octo', ...extraArms.filter(id => expansionWeapons[id].close)])
const sweepingArms = new Set(['fish', 'kite', 'sakura', 'sunMirror', 'chime', 'horseshoe', 'nacre', 'jelly'])

function acquisition(g, w) {
  if (w.id === 'bell') return (154 + w.rank * 13) * areaOf(g, w)
  if (w.id === 'paw') return 247 + w.rank * 15
  if (w.id === 'scope') return 630
  if (closeArms.has(w.id)) return 349
  return sweepingArms.has(w.id) ? 356 : aimRange
}

export function attack(g) {
  tickCharms(g, tools)
  const p = g.p
  const boost = g.haste > 0 ? .58 : 1
  for (const w of g.arms) {
    w.delay -= dt
    if (w.delay > 0) continue
    const moving = w.id === 'ribbon' || w.id === 'broom' || w.id === 'candle'
    const t = moving ? { x: p.x + p.dx, y: p.y + p.dy } : g.dawn ? g.boss :
      g.map.target && g.map.target(g, w) || closest(g, p, acquisition(g, w))
    if (!t) continue
    w.casts++
    cast(g, w, p, t)
    if (g.perks.includes('echo') && w.casts % 4 === 0) cast(g, w, p, t, .72)
    const speed = w.id === 'ice' ? 1.22 : 1
    const tide = w.school && w.school.includes('octo') ? .85 : 1
    w.delay = weapons[w.id].interval * cooldown(g) * tide * (1 - (w.rank - 1) * .047) * boost / (speed * (1 + .07 * w.boost.haste))
  }
  for (const shade of g.shades) {
    shade.delay -= dt
    if (shade.delay > 0) continue
    const parent = g.arms.find(w => w.id === shade.id)
    if (!parent) continue
    const origin = offset(p, g.motionTime * 1.7 + shade.casts * .65, 98)
    const t = closest(g, origin, 445)
    if (!t) continue
    shade.rank = parent.rank
    shade.casts++
    cast(g, shade, origin, t, .72)
    shade.delay = weapons[shade.id].interval * cooldown(g) * 1.16
  }
  for (const [i, cat] of g.allies.entries()) {
    const goal = offset(p, g.motionTime * .85 + i * TAU / g.allies.length, 54)
    cat.x += (goal.x - cat.x) * .087
    cat.y += (goal.y - cat.y) * .087
    cat.delay -= dt
    if (cat.delay > 0) continue
    const enemy = closest(g, cat, 245)
    if (!enemy) continue
    const power = (14 + .65 * g.level) * (1 + g.s.partner / 100)
    launch(g, null, cat, bearing(cat, enemy), power, 410, 1.24, 8, 2, 'buddy')
    cat.delay = .98 * g.s.cooldown
  }
  moveShots(g)
  updateZones(g)
}
