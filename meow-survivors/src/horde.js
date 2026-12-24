import { stormRate, STEP as dt, TAU, distance2, offset, clamp, REAPER, KEEPER } from './data.js'
import { blocked, constrain, entrance } from './terrain.js'
import { finalCheck } from './voyage.js'

// Health, speed, touch damage and collision radius. The atlas uses the same order.
const types = [
  [12, 54, 11, 14], [9, 101, 10, 12], [20, 43, 12, 15], [21, 71, 13, 15],
  [25, 62, 12, 15], [63, 44, 16, 20], [16, 84, 12, 14], [27, 62, 16, 16],
  [23, 94, 13, 14], [72, 52, 22, 22], [29, 123, 14, 14], [24, 48, 14, 16],
  [13500, 74, 23, 45], [20900, 70, 25, 49], [28600, 96, 26, 43], [39600, 90, 27, 48],
  [1200000, 378, 999, 53], [1150, 72, 18, 36],
  [4400, 49, 13, 41], [19000, 81, 21, 45], [68500, 69, 31, 61]
]

export function spawn(g, type, at, elite = false) {
  const [hp, speed, damage, radius] = types[type]
  const boss = type >= 12 && type !== KEEPER
  const scale = boss ? .72 + 1.4 * g.progress : 1 + .16 * g.difficulty + 5.6 * g.progress ** 1.6
  const lateWave = !boss && type !== KEEPER ? 1 + g.progress ** 2 * (1.8 + g.members.length * .5) : 1
  const eliteHP = 160 + g.progress * 1900
  if (type !== KEEPER) at = entrance(g, at, radius * (elite ? 1.65 : 1))
  const mirror = g.flags.includes('mirror')
  const minute = Math.floor(g.elapsed / 60)
  const max = Math.ceil((elite ? eliteHP : hp * scale * lateWave) * (g.hard ? 1.32 : 1) * (1 + g.round)
    * (mirror ? 1.5 + minute * .055 : 1) * (1 + g.s.curse))
  const unit = {
    x: at.x, y: at.y, id: ++g.serial, type, elite, boss, hp: max, max,
    speed: speed * (boss ? 1 : .88 + g.rng() * .23 + .42 * g.progress + .06 * g.difficulty)
      * stormRate(g) * (1 + g.round * .12 + (mirror ? minute * .009 : 0) + g.s.curse * .44),
    damage: Math.ceil(damage * (elite ? 1.35 : 1) * (g.hard ? 1.18 : 1) * (1 + g.round * .2)),
    r: radius * (elite ? 1.65 : 1), angle: g.rng() * TAU, flash: 0,
    cooldown: boss ? 1.1 : 1 + g.rng() * 2, attack: 0, slow: 0, frozen: 0, pushX: 0, pushY: 0,
    phase: 0, shield: 0,
    wind: 0, rush: 0, dx: 0, dy: 0
  }
  if (elite || boss) {
    const eligible = g.bonus === 'vault' || g.challenge === 'rush' || g.elapsed >= Math.min(600, g.duration / 3)
    unit.chest = g.bonus === 'vault' ? 'vault' : eligible ? 'silver' : 'elite'
    unit.crown = boss && type !== REAPER && g.elapsed >= g.duration * .72
  }
  g.enemies.push(unit)
  if (boss) g.boss = unit
  return unit
}

function surge(g) {
  const n = Math.floor(22 + g.progress * 27)
  const a = g.rng() * TAU
  const wave = g.waves++
  if (wave >= 3 && wave % 3 === 1) {
    procession(g, a, wave % 2 === 0)
    return
  }
  const ring = wave % 2 === 0
  for (let i = 0; i < n; i++) {
    const pos = ring ? offset(g.p, a + i * TAU / n, 380) :
      offset(offset(g.p, a, 425), a + Math.PI / 2, (i - n / 2) * 33)
    spawn(g, ring ? g.map.crowd[0] : g.map.crowd[2], pos)
  }
  g.event(ring ? 'ring' : 'wave', g.p)
}

// Keep a corridor wide enough to walk through. Rows form a crescent or
// approach from opposite sides with an opening through the middle.
function procession(g, a, ring) {
  const rows = 2 + Math.floor(2.9 * g.progress)
  const variety = [[0, 2], [2, 5], [1, 8], [6, 1], [0, 0], [2, 8]][g.region]
  const count = ring ? 55 : 23
  const p = g.p
  const wall = (angle, row, i) => {
    const lateral = (i - 11) * 30
    const along = 331 + row * 33 + Math.abs(lateral) * .094
    return offset(offset(p, angle, along), angle + Math.PI / 2, lateral)
  }
  for (let row = 0; row < rows; row++) {
    for (let i = 0; i < count; i++) {
      if (!ring && Math.abs(i - 11) < 2) continue
      const angle = a + .27 + i * (TAU - .54) / (count - 1)
      const type = variety[(i + row * 2) % 6 === 0 ? 1 : 0]
      const pos = ring ? offset(p, angle, 330 + row * 34) : wall(a, row, i)
      const unit = spawn(g, type, pos)
      unit.hp = unit.max = Math.ceil(unit.hp * (1 + g.progress))
      if (!ring) {
        const opposite = spawn(g, type, wall(a + Math.PI, row, i))
        opposite.hp = opposite.max = unit.max
      }
    }
  }
  g.event(ring ? 'crescent' : 'wall', p)
}

// Packs of small scouts make a whole flank advance together. They are weaker
// and share a reduced drop rate, so crowd size does not dictate level speed.
export function scouts(g, origin, type, count) {
  for (let i = 0; i < count; i++) {
    const pos = offset(origin, i * 2.4, 29 * Math.sqrt(i))
    const e = spawn(g, type, pos)
    e.scout = true
    e.r *= .86
    e.hp = e.max = Math.ceil(e.max * .52)
    e.damage = Math.ceil(e.damage * .66)
    e.speed *= .89
  }
}

function hazard(g, kind, at, radius, wind, damage, angle = 0, length = 0) {
  g.hazards.push({ x: at.x, y: at.y, kind, radius, angle, length, wind, time: wind, damage })
}

function weather(g) {
  const p = g.p
  switch (g.region) {
    case 0:
      g.drop('can', offset(p, g.rng() * TAU, 220))
      break
    case 1: {
      const a = Math.floor(g.rng() * 4) * Math.PI / 2
      for (let i = -1; i < 2; i++) {
        hazard(g, 'tide', offset(offset(p, a, -670), a + Math.PI / 2, i * 200), 42, 1.5, 18, a, 1340)
      }
      break
    }
    case 2: {
      const a = g.rng() * TAU
      hazard(g, 'fire', p, 85, 1.25, 22)
      for (let i = 0; i < 6; i++) hazard(g, 'fire', offset(p, a + i * TAU / 6, 203), 67, 1.65, 22)
      break
    }
    case 3:
      for (let i = 0; i < 10; i++) {
        hazard(g, 'comet', offset(p, g.rng() * TAU, i * 40), 78, 1.1 + i * .13, 23)
      }
      break
  }
}

// The time limit is an integer frame boundary. Pauses and reward screens
// consume no frames. The final hunt replaces the crowd on that same step.
function pursuer(g) {
  const entrance = -.5 + g.nextChase * .041
  const e = spawn(g, REAPER, offset(g.p, entrance, 260))
  if (g.seals === 3) {
    // The three bells damp the scaled pursuer, preserving difficulty modifiers.
    e.hp = e.max = Math.ceil(e.max * (.026 + g.difficulty * .0045))
    e.damage = Math.ceil(e.damage * .034)
    e.speed *= .41
  }
  e.cooldown = 2.8
  charge(e, Math.PI + entrance, 372, 1.65)
  g.nextChase += 60
  g.event('midnight', e, { sealed: g.seals === 3 })
}

function midnight(g) {
  if (g.mode === 'endless' && finalCheck(g)) return g.cycle()
  g.enemies.length = g.hostile.length = g.hazards.length = 0
  g.shots.length = g.zones.length = 0
  g.freeze = 0
  g.boss = null
  g.pin = null
  if (g.bonus === 'winds' && g.tokens === 4 && !g.relics.includes('thread') && !g.story) {
    g.crossing = true
    g.outcome = 'won'
    return
  }
  if (g.bonus && !g.map.chase || g.challenge || g.story || g.map.special || g.map.hidden) {
    g.outcome = finalCheck(g) ? 'won' : 'missed'
    return
  }
  g.dawn = true
  g.p.invuln = 1.3
  pursuer(g)
}

function schedule(g) {
  if (g.challenge === 'rush') return (1 + g.chapter * 72)
  if (g.map.special === 'finale') return [12, 270, 610][g.chapter]
  const pace = g.bonus === 'drums' ? 180 : g.duration <= 1200 ? 240 : 300
  return Math.min((g.chapter + 1) * pace, Math.ceil(g.duration / pace) > g.chapter ? g.duration - 60 : Infinity)
}

function sideBattle(g) {
  const visit = g.dive || g.encounter
  visit.ticks++
  const t = visit.ticks * dt
  if (visit.ticks >= visit.limit * 60 || g.encounter && visit.begun && !g.enemies.some(e => e.visitor)) {
    const won = g.dive || !g.enemies.some(e => e.visitor)
    g.enemies = g.enemies.filter(e => !e.visitor)
    g.hostile.length = g.hazards.length = 0
    g.boss = null
    g.p.invuln = 2
    if (g.dive) {
      g.dive = null
      g.drops = visit.drops
      g.pin = null
      for (const cat of [g, ...g.members]) cat.shots.length = cat.zones.length = 0
      Object.assign(g.p, visit.origin)
      if (!g.relics.includes('shard')) {
        g.relics.push('shard')
        g.found.push('shard')
        g.rolls++
      }
      g.drop('evoBox', g.p)
    } else {
      g.encounter = null
      if (won) {
        g.encounters++
        g.drop('chest', g.p, 1, 'tower')
      }
    }
    g.event(won ? 'victory' : 'outside', g.p)
    return
  }
  if (g.dive && (visit.ticks === 1 || visit.ticks % 90 === 0)) {
    for (let i = 0; i < 9; i++) spawn(g, i % 3 === 0 ? 6 : 2, offset(g.p, i * 2.4 + t, 365), i === 0 && visit.ticks % 900 === 0).visitor = true
    if (visit.ticks % 300 === 0) g.drop('purse', offset(g.p, g.rng() * TAU, 150))
  }
  if (g.encounter && !visit.begun) {
    visit.begun = true
    for (let i = 0; i < 17; i++) spawn(g, g.map.crowd[(visit.wave + i) % 8], offset(g.p, i * TAU / 17, 305), i % 6 === 0).visitor = true
    g.event('duel', g.p)
  }
}

export function direct(g) {
  const p = g.p
  g.elapsed = (g.clockTick - g.roundStart) * dt
  if (g.dawn) {
    if (g.elapsed >= g.nextChase) pursuer(g)
    return
  }
  if (g.dive || g.encounter) return sideBattle(g)
  if (g.clockTick - g.roundStart >= g.duration * 60) return midnight(g)
  g.progress = (g.elapsed / g.duration) ** .7
  if (g.flags.includes('mirror') && g.elapsed >= g.nextShift) {
    const minute = Math.floor(g.elapsed / 60)
    const start = g.nextShift / 60 - 1
    const hp = (1.5 + minute * .055) / (1.5 + start * .055)
    const speed = 1 + g.round * .12 + g.s.curse * .44
    for (const e of g.enemies) {
      if (e.lantern || e.hp <= 0) continue
      e.max = Math.ceil(e.max * hp)
      e.hp = Math.ceil(e.hp * hp)
      if (e.baseMax) e.baseMax *= hp
      e.speed *= (speed + minute * .009) / (speed + start * .009)
    }
    g.nextShift = (minute + 1) * 60
  }
  if (g.elapsed >= g.nextEncounter && g.elapsed + 35 < g.duration && !g.boss && !g.room && !g.enemies.some(e => e.site || e.card)) {
    g.nextEncounter += 540
    g.enemies = g.enemies.filter(e => e.lantern)
    g.hostile.length = g.hazards.length = 0
    g.encounter = { limit: 32, ticks: 0, wave: g.waves }
    return sideBattle(g)
  }
  if (g.cards && g.elapsed >= g.nextSign) {
    const courier = spawn(g, g.map.crowd[3], offset(p, g.rng() * TAU, 340), true)
    courier.card = true
    courier.chest = g.relics.includes('lanternKey') && g.rng() < .45 ? 'dark' : 'card'
    const second = g.duration >= 1800 ? 1260 : g.duration * 2 / 3
    g.nextSign = g.nextSign < second ? second : Infinity
    g.event('cardBoss', courier)
  }
  const rush = g.challenge === 'rush'
  const f = g.progress
  const n = g.enemies.length
  // A breathing spell follows each formation, then the crowd closes in.
  const pulse = .95 + .22 * Math.sin(g.elapsed * .34)
  const pressure = (2.15 + f * 11.8 + f ** 4 * 8 + g.difficulty * .55) * pulse
  const count = (g.hard ? 440 : 365) + g.s.extra
  g.budget = Math.min(5, g.budget + dt * pressure * (g.boss ? .34 : 1)
    * (g.hard ? 1.3 : 1) * (1 + g.round * .24 + g.s.curse + g.s.extra / 120))
  const available = Math.min(8, 2 + Math.floor(f * 11))
  const focus = Math.floor(g.elapsed / 60) % available
  if (n < count && !rush) {
    while (g.budget >= 1) {
      g.budget--
      const type = g.map.mixed ? (Math.floor(g.elapsed / 60) * 5 + Math.floor(g.rng() * 5)) % 12 : g.map.crowd[g.rng() < .28 ? focus : Math.floor(g.rng() * available)]
      spawn(g, type, offset(p, g.rng() * TAU, 457 + g.rng() * 108))
    }
    if (g.elapsed >= g.nextPack && !g.boss) {
      const pack = Math.floor(6 + f * 12)
      const type = g.region === 3 ? 6 : g.region === 1 ? 2 : 0
      scouts(g, offset(p, g.rng() * TAU, 471), type, pack)
      g.nextPack = g.elapsed + (1.8 - f * .85) * (g.hard ? .85 : 1)
    }
  }
  // Consume the schedule even if a boss suppresses this formation. The player
  // should never have to fight several missed formations on consecutive ticks.
  if (!rush && g.elapsed >= g.nextElite && g.elapsed < g.duration - 7) {
    g.nextElite += g.bonus === 'vault' ? 32 : 74
    if (!g.boss) {
      const type = g.map.crowd[(g.elites + 2) % 8]
      g.elites++
      spawn(g, type, offset(p, g.rng() * TAU, 335), true)
      g.event('elite', p)
    }
  }
  if (!rush && g.elapsed >= g.nextWave) {
    g.nextWave += 35
    if (!g.boss && n < count) surge(g)
  }
  if (g.elapsed >= g.nextWeather) {
    g.nextWeather += g.region ? 26 : 47
    weather(g)
  }
  if (g.elapsed >= schedule(g) && (!g.boss || rush)) {
    g.chapter++
    const visiting = g.chapter === 2 || g.chapter === 4
    const type = g.map.special === 'finale' ? 17 + g.chapter : rush ? 12 + (g.chapter - 1) % 4 :
      visiting ? 12 + (g.map.boss - 12 + g.chapter / 2) % 4 : g.map.boss
    const boss = spawn(g, type, offset(p, g.chapter % 2 ? -.5 : Math.PI + .5, 235))
    if (rush) boss.hp = boss.max = Math.ceil(boss.hp * (.14 + .43 * f))
    boss.grantsMastery = g.chapter % 2 === 1
    g.event('boss', p, { type })
    g.vacuum()
  }
}

function shoot(g, e, a, speed, radius = 7) {
  speed *= stormRate(g)
  g.hostile.push({ x: e.x, y: e.y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed,
    age: 0, r: radius, damage: e.damage })
}

function volley(g, e, a, count, speed, step = TAU / count) {
  for (let i = 0; i < count; i++) shoot(g, e, a + (i - (count - 1) * .5) * step, speed)
}

function charge(e, angle, range, wind) {
  e.wind = wind
  e.prepare = wind
  e.heading = angle
  e.range = range
}

function bossAttack(g, e, a, d) {
  const phase = e.hp < e.max * .5
  const cycle = e.attack++ % 3
  e.cooldown = phase ? 2.45 : 3.25
  const p = g.p
  switch (e.type) {
    case 12:
      if (cycle === 0) charge(e, a, Math.min(d + 92, 500), 1.02)
      if (cycle === 1) volley(g, e, a, phase ? 10 : 7, 141, .24)
      if (cycle === 2) {
        for (let i = 0; i < 12; i++) spawn(g, 0, offset(p, i * TAU / 12, 325))
        hazard(g, 'fork', p, 89, 1.25, e.damage)
      }
      break
    case 13:
      if (cycle === 0) {
        for (let i = -1; i < 2; i++) {
          hazard(g, 'tide', offset(e, a + Math.PI / 2, i * 152), 43, 1.28, e.damage, a, 675)
        }
      }
      if (cycle === 1) volley(g, e, a, phase ? 23 : 16, 128)
      if (cycle === 2) {
        charge(e, a, Math.min(540, d + 145), .9)
        volley(g, e, a + Math.PI, 5, 160, .43)
      }
      break
    case 14:
      if (cycle === 0) {
        for (let i = 0; i < 7; i++) hazard(g, 'fire', offset(p, i * 2.4, i * 46), 79, 1 + .11 * i, e.damage)
      }
      if (cycle === 1) charge(e, a, Math.min(575, d + 150), .78)
      if (cycle === 2) volley(g, e, a, 15, 176)
      if (phase) volley(g, e, a, 6, 130, .32)
      break
    case 15:
      if (cycle === 0) {
        for (let i = 0; i < 5; i++) {
          const v = a + i * TAU / 5
          hazard(g, 'comet', offset(p, v, -110), 31, 1.6, e.damage, v, 620)
        }
      }
      if (cycle === 1) {
        volley(g, e, a, 20, 154)
        volley(g, e, a + .15, 20, 106)
      }
      if (cycle === 2) {
        hazard(g, 'comet', p, 125, 1.4, e.damage)
        for (let i = 0; i < 5; i++) spawn(g, 6, offset(p, i * TAU / 5, 230))
      }
      if (phase && cycle !== 1) volley(g, e, a, 7, 170, .28)
      break
    case 18: {
      // Telegraph four lanes but leave the one leading to a dropped gift open.
      const gap = e.attack % 5
      for (let i = 0; i < 5; i++) {
        const start = { x: -486, y: -280 + 140 * i }
        if (i !== gap) hazard(g, 'clock', start, 32, 1.63, e.damage, 0, 972)
        else if (cycle === 1) g.drop('gift', { x: 0, y: start.y })
      }
      if (cycle === 2) volley(g, e, a, 7, 122, .24)
      break
    }
    case 19:
      if (cycle === 1) charge(e, a, Math.min(d + 156, 568), .93)
      else {
        for (const s of [-1, 1]) {
          const wing = offset(e, a + s * 1.57, 75)
          for (let i = 0; i < 6; i++) {
            const dir = a + s * (i * .19 + .05)
            shoot(g, { ...wing, damage: e.damage }, dir, 166 - i * 9)
          }
        }
        if (phase) hazard(g, 'comet', p, 109, 1.42, e.damage)
      }
      break
    case 20: {
      // The lion's dial advances with its attack count, leaving two safe sectors.
      e.cooldown = 3.35 - e.phase * .49
      const base = e.attack * TAU / 12
      if (cycle === 0) charge(e, a, Math.min(d + 206, 642), .93)
      if (cycle === 1 || phase) {
        for (let i = 0; i < 12; i++) if (i % 6) {
          hazard(g, 'clock', e, 21, 1.42, e.damage, base + i * TAU / 12, 627)
        }
      }
      if (cycle === 2) {
        for (let i = 0; i < 6; i++) {
          const at = offset(p, base + i * TAU / 6, 166)
          hazard(g, 'fire', at, 68, 1 + i * .16, e.damage)
        }
      }
      break
    }
    case REAPER: {
      e.cooldown = phase ? 1.78 : 2.42
      if (cycle === 0) charge(e, a, Math.min(586, d + 136), .78)
      if (cycle === 1) {
        const spokes = phase ? 8 : 6
        for (let i = 0; i < spokes; i++) {
          hazard(g, 'clock', e, 29, 1.34, e.damage, a + i * TAU / spokes, 492)
        }
      }
      if (cycle === 2) volley(g, e, a, phase ? 25 : 17, 177)
      if (phase) hazard(g, 'clock', p, 75, 1.08, e.damage)
      break
    }
  }
}

function specials(g, e, a, d) {
  if (e.boss) return bossAttack(g, e, a, d)
  e.cooldown = 3 + g.rng() * 2
  switch (e.type) {
    case 3: volley(g, e, a, 5, 117); break
    case 4: volley(g, e, a, 3, 147, .34); break
    case 7: hazard(g, 'fire', g.p, 47, 1.44, e.damage); break
    case 9: charge(e, a, Math.min(380, d + 92), .87); break
    case 10: charge(e, a, Math.min(315, d + 56), .76); break
    case 11: hazard(g, 'spore', e, 65, 1.12, e.damage); break
    case KEEPER: volley(g, e, a, 12, 130); break
  }
  if (e.elite) volley(g, e, a, 9, 110)
}

// Insert once in scan order, resolve each nearby pair once. Unlike the world
// coordinates, the live set never spans more than a few dozen 64-unit cells.
const neighbors = [-65537, -65536, -65535, -1, 0, 1, 65535, 65536, 65537]
function separate(grid, e) {
  const key = Math.floor(e.x / 64) + 65536 * Math.floor(e.y / 64)
  for (const delta of neighbors) {
    for (let other = grid.get(key + delta); other; other = other.next) {
      const x = e.x - other.x, y = e.y - other.y
      const d = x * x + y * y, need = (e.r + other.r) * .94
      if (d >= need * need || d < .0001) continue
      const force = (need / Math.sqrt(d) - 1) * .21
      const fx = x * force, fy = y * force
      if (!e.boss && !e.rush) { e.dx += fx; e.dy += fy }
      if (!other.boss && !other.rush) { other.dx -= fx; other.dy -= fy }
    }
  }
  e.next = grid.get(key)
  grid.set(key, e)
}

export function advanceHorde(g) {
  const p = g.p
  g.grid.clear()
  for (const e of g.enemies) {
    if (e.hp <= 0) continue
    if (e.lantern) {
      if (distance2(e, p) > 1000 ** 2) { e.expired = true; e.hp = 0 }
      continue
    }
    e.flash = Math.max(0, e.flash - dt)
    e.shield = Math.max(0, e.shield - dt)
    e.slow = Math.max(0, e.slow - dt)
    e.frozen = Math.max(0, e.frozen - dt)
    const dx = p.x - e.x, dy = p.y - e.y
    const d = Math.sqrt(dx * dx + dy * dy) || 1
    if (e.type === KEEPER && d > 335) {
      e.x += (e.site.x - e.x) * .06
      e.y += (e.site.y - e.y) * .06
      e.dx = e.dy = 0
      continue
    }
    if (d > (e.boss ? 930 : 815)) {
      const pos = entrance(g, offset(p, g.rng() * TAU, 595), e.r)
      e.x = pos.x
      e.y = pos.y
      e.rush = e.wind = e.dx = e.dy = 0
      continue
    }
    let speed = e.speed * dt
    if (e.type !== REAPER) {
      if (e.slow > 0) speed *= e.boss ? .78 : .48
      if (g.freeze > 0) speed *= e.boss ? .45 : 0
    }
    if (e.frozen) speed = 0
    const tick = e.frozen || g.freeze > 0 && !e.boss ? 0 : dt
    e.cooldown -= tick
    if (e.cooldown <= 0 && d < (e.boss ? 540 : 310) && tick) {
      specials(g, e, Math.atan2(dy, dx), d)
    }
    if (e.wind > 0) {
      e.wind -= tick
      e.dx = e.dy = 0
      if (e.wind <= 0) e.rush = e.range
    } else if (e.rush > 0) {
      const travel = Math.min(e.rush, tick * 640)
      e.dx = travel * Math.cos(e.heading)
      e.dy = travel * Math.sin(e.heading)
      e.rush -= travel
    } else {
      const swerve = e.type === 8 || e.type === 1 || e.type === 6 ?
        Math.sin(g.motionTime * 4 + e.angle) * .74 : 0
      const approach = e.type === 4 && d < 204 ? clamp((d - 162) / 42, -.5, 1) : 1
      e.dx = speed * (dx * approach - dy * swerve) / d + e.pushX * dt
      e.dy = speed * (dy * approach + dx * swerve) / d + e.pushY * dt
    }
    e.pushX *= .84
    e.pushY *= .84
    separate(g.grid, e)
  }
  for (const e of g.enemies) {
    if (e.hp <= 0 || e.lantern) continue
    e.x += e.dx
    e.y += e.dy
    e.next = null
    if (e.type !== REAPER && e.type !== 6 && e.type !== 1) constrain(g, e, e.r)
    if (distance2(p, e) < (p.r + e.r) ** 2) {
      if (!e.frozen && (!g.freeze || e.boss)) g.hurt(e.damage, e, 'contact')
    }
  }
}

export function dangers(g) {
  let n = 0
  for (const shot of g.hostile) {
    if (g.freeze <= 0) {
      shot.x += dt * shot.vx
      shot.y += dt * shot.vy
      shot.age += dt
      if (blocked(g, shot)) continue
      const teammate = g.members.find(m => !m.outcome && distance2(m.p, shot) < (shot.r + m.p.r) ** 2)
      if (teammate) {
        teammate.hurt(shot.damage, shot, 'shots')
        if (!g.hostile.length) { n = 0; break }
        continue
      }
      if (distance2(g.p, shot) < (shot.r + g.p.r) ** 2) {
        g.hurt(shot.damage, shot, 'shots')
        // A revival removes the entire volley, including the prefix already kept.
        if (!g.hostile.length) { n = 0; break }
        continue
      }
    }
    if (shot.age < 5.4) g.hostile[n++] = shot
  }
  g.hostile.length = n
  n = 0
  for (const h of g.hazards) {
    h.time -= dt
    if (h.time > 0) {
      g.hazards[n++] = h
      continue
    }
    const x = g.p.x - h.x, y = g.p.y - h.y
    const along = clamp(x * Math.cos(h.angle) + y * Math.sin(h.angle), 0, h.length)
    if (distance2(g.p, offset(h, h.angle, along)) <= (h.radius + g.p.r * .45) ** 2) {
      g.hurt(h.damage, h, 'floor')
    }
    for (const m of g.members) {
      if (m.outcome) continue
      const ahead = clamp((m.p.x - h.x) * Math.cos(h.angle) + (m.p.y - h.y) * Math.sin(h.angle), 0, h.length)
      if (distance2(m.p, offset(h, h.angle, ahead)) <= (h.radius + m.p.r * .45) ** 2) m.hurt(h.damage, h, 'floor')
    }
    g.event('danger', h, { h })
  }
  g.hazards.length = n
}
