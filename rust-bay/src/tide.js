import { STEP, TAU, HALF_WIDTH, FRONT, BREACH, CRUSH_RADIUS, angle, avoidBody, blocked, clamp, confine, dist2, length2, turn } from './harbor.js'

const cells = 32
const offsets = [-cells-1, -cells, -cells+1, -1, 0, 1, cells-1, cells, cells+1]
const cellIndex = unit => (Math.floor(unit.z) + 16) * cells + Math.floor(unit.x) + 16

// All attackers use one shared grid. Work only grows with the local crowd.
export class Tide {
  constructor(game) {
    this.game = game
    this.units = []
    this.head = new Int32Array(cells * cells)
    this.queue = 0
    this.serial = 0
    this.nextRush = 11
    this.rush = null
    for (let row = 0; row < 10; row++) {
      for (let col = 0; col < 25; col++) {
        const x = (col - 12) * 0.827 + game.rng() * 0.57 - 0.285
        let z = -3.88 - row * 0.842 - Math.abs(x) * 0.059 - game.rng() * 0.61
        for (const box of game.caches) {
          if (length2(x - box.x, z - box.z) < 1.78 ** 2) z -= 3.73
        }
        z = Math.max(FRONT, z)
        this.spawn(x, z, row * 0.24 + game.rng() * 0.51 + 0.43)
      }
    }
  }

  spawn(x, z, delay) {
    const g = this.game
    const roll = g.rng()
    const heavy = roll < 0.07 + g.index * 0.026 && g.time > 7
    const runner = !heavy && roll > 0.86 && g.time > 4
    const hp = heavy ? 9 : runner ? 1 : 2
    const speed = heavy ? 1.28 : runner ? 3.55 : 1.47 + g.rng() * 0.71
    this.units.push({
      id: ++this.serial, x, z, type: heavy ? 'heavy' : runner ? 'runner' : 'worker',
      skin: Math.floor(g.rng() * 12), hp, radius: heavy ? 0.445 : 0.295,
      scale: (heavy ? 1.3 : runner ? 0.89 : 1) * (0.9 + g.rng() * 0.18),
      speed: speed * g.sector.speed, phase: g.rng() * TAU,
      yaw: Math.atan2(-x, 6 - z), flash: 0, delay, vx: 0, vz: 0,
      lane: (g.rng() - 0.5) * (BREACH * 2 - 1.35),
      dx: 0, dz: 0, next: -1, walk: 0
    })
  }

  reinforce() {
    const g = this.game
    const boss = g.boss !== null
    // A surge is a separate, visible front rather than damage on a timer.
    if (!boss && g.time >= this.nextRush) {
      this.nextRush += 13
      this.queue += 27
      this.beginRush()
      g.signal(this.rush ? 'charge' : 'surge')
    }
    const rate = boss ? 15 : 7.5 + Math.min(27,g.time * 1.07)
    this.queue += STEP * rate * g.sector.pressure
    const cap = boss ? 165 : 320
    while (this.queue >= 1 && this.units.length < cap) {
      this.queue--
      let x = (g.rng() * 2 - 1) * HALF_WIDTH
      let z = FRONT + g.rng() * 0.5
      if (g.rng() < 0.43) {
        x = Math.sign(x) * HALF_WIDTH
        z = -2 - g.rng() * 10
      }
      // No new enemy may pop into existence in the player's path.
      if (length2(x - g.player.x, z - g.player.z) < 36) {
        x = g.player.x < 0 ? HALF_WIDTH : -HALF_WIDTH
      }
      this.spawn(x, z, 0)
    }
    this.queue = Math.min(this.queue, 6)
  }

  beginRush() {
    const g = this.game, p = g.player
    let unit = null, best = 11 * 11
    for (const u of this.units) {
      const d = dist2(p, u)
      if (d < 4.5 ** 2 || d >= best || blocked(u, p)) continue
      unit = u
      best = d
    }
    if (!unit) return
    const yaw = angle(unit, p)
    unit.type = 'ram'
    unit.scale = 1.54
    unit.radius = 0.55
    unit.hp = 48 + g.index * 7
    unit.yaw = yaw
    unit.delay = unit.vx = unit.vz = 0
    const windup = 1.21 - g.index * 0.09
    const reach = Math.sqrt(best) + 1.13
    this.rush = {unit, yaw, reach, windup, clock: 0, x: unit.x, z: unit.z}
  }

  charge(r) {
    const u = r.unit
    const distance = Math.max(0, r.clock - r.windup) * 14
    const oldZ = u.z
    u.x = r.x + Math.sin(r.yaw) * distance
    u.z = r.z + Math.cos(r.yaw) * distance
    confine(u, u.radius, oldZ)
    u.yaw = r.yaw
    u.walk = distance > 0 ? 1 : 0
    u.phase += distance > 0 ? 0.43 : 0.031
    if (distance >= r.reach) {
      u.delay = 0.87
      this.rush = null
      this.game.signal('skid', u)
    }
  }

  separate(unit, cell) {
    const {head, units} = this
    for (const offset of offsets) {
      for (let i = head[cell + offset]; i !== -1; i = units[i].next) {
        const other = units[i]
        const dx = unit.x - other.x, dz = unit.z - other.z
        const d2 = dx * dx + dz * dz
        const space = unit.radius + other.radius
        if (d2 >= space * space || d2 < 1e-8) continue
        const push = (space / Math.sqrt(d2) - 1) * 0.38
        unit.dx += dx * push
        unit.dz += dz * push
        other.dx -= dx * push
        other.dz -= dz * push
      }
    }
  }

  step() {
    const g = this.game, p = g.player
    if (this.rush) {
      if (this.rush.unit.hp <= 0) this.rush = null
      else this.rush.clock += STEP
    }
    this.reinforce()
    this.head.fill(-1)
    for (let i = 0; i < this.units.length; i++) {
      const u = this.units[i]
      u.flash = Math.max(0, u.flash - STEP)
      u.delay -= STEP
      let tx = p.x, tz = p.z
      // Approach the breach in lanes, clearing the corner before steering sideways.
      if (p.z * u.z <= 0 && (Math.abs(u.x) > BREACH-0.4 || Math.abs(p.x) > BREACH-0.4)) {
        tx = u.lane
        tz = p.z >= 0 ? 1.2 : -1.2
      }
      const yaw = Math.atan2(tx - u.x, tz - u.z)
      u.yaw = turn(u.yaw, yaw, STEP * 6)
      const speed = u.delay > 0 ? 0 : u.speed * (u.flash > 0 ? 0.37 : 1)
      u.dx = (Math.sin(u.yaw) * speed + u.vx) * STEP
      u.dz = (Math.cos(u.yaw) * speed + u.vz) * STEP
      u.vx *= 0.89
      u.vz *= 0.89
      const cell = cellIndex(u)
      this.separate(u, cell)
      u.next = this.head[cell]
      this.head[cell] = i
    }

    for (const u of this.units) {
      if (this.rush && this.rush.unit === u) this.charge(this.rush)
      else {
        const oldZ = u.z, oldX = u.x
        u.x += clamp(u.dx, -0.24, 0.24)
        u.z += clamp(u.dz, -0.24, 0.24)
        confine(u, u.radius, oldZ)
        for (const box of g.boxes) avoidBody(u, box, 0.165)
        const moved = Math.hypot(u.x - oldX, u.z - oldZ)
        u.walk += (Math.min(1, moved * 44) - u.walk) * 0.2
        u.phase += moved * 3.74 + STEP * 0.66
      }
      if (u.delay <= 0 && dist2(p, u) < (g.radius + u.radius) ** 2 && !blocked(p, u)) {
        g.hurt(u, u.type === 'heavy' ? 2 : 1)
      }
    }
  }
}

export function enterBoss(g) {
  g.boss = {
    type: 'boss', hp: g.sector.health, x: 0, y: 0, z: -12.7,
    yaw: 0, phase: 'arrive', clock: 0, period: 1.5,
    radius: 1.63, flash: 0, cycle: 0, targets: [], stride: 0
  }
  g.signal('boss')
}

function change(b, phase, period) {
  b.phase = phase
  b.period = period
  b.clock = 0
}

function aimLeap(g) {
  const b = g.boss, p = g.player
  b.fromX = b.x
  b.fromZ = b.z
  const x = clamp(p.x + p.vx * 0.18, -9.7, 9.7)
  let z = clamp(p.z + p.vz * 0.18, -11.6, 9.6)
  if (Math.abs(x) > 2 && Math.abs(z) < 1.85) z = z < 0 ? -1.85 : 1.85
  b.targets = [{x, z, radius: 2.85 + g.index * 0.15}]
  change(b, 'aim', 1.15 - 0.12 * g.index)
}

function slam(g, marks) {
  for (const spot of marks) {
    const d = dist2(spot, g.player)
    if (d < spot.radius ** 2) {
      const direct = g.boss.phase === 'leap' && d < CRUSH_RADIUS ** 2
      g.hurt(spot, direct ? g.crew.length - 1 + g.player.hp : 3, direct)
    }
    for (const u of g.tide.units) {
      if (dist2(spot, u) < (spot.radius + 0.6) ** 2) g.hit(u, 12, angle(spot, u))
    }
    g.signal(g.boss.phase === 'storm' ? (g.index === 1 ? 'geyser' : 'lightning') : 'slam', spot, spot.radius)
  }
}

// A fixed wind-up, a ballistic leap, then a vulnerable recovery window.
export function advanceBoss(g) {
  const b = g.boss, p = g.player
  b.clock += STEP
  b.flash = Math.max(0, b.flash - STEP)
  const t = Math.min(1, b.clock / b.period)
  if (b.phase === 'arrive' || b.phase === 'hunt') {
    const arriving = b.phase === 'arrive'
    const dest = b.z * p.z < 0 ? {x: 0, z: Math.sign(p.z) * 1.6} : p
    b.yaw = turn(b.yaw, angle(b, dest), 0.07)
    if (dist2(b, p) > 4) {
      const speed = arriving ? 4.6 : 2.2 + g.index * 0.34
      const oldZ = b.z
      b.x += Math.sin(b.yaw) * STEP * speed
      b.z += Math.cos(b.yaw) * STEP * speed
      confine(b, 1.3, oldZ)
      b.stride += STEP * speed * 2.4
    }
    if (dist2(b, p) < 5 && !blocked(b, p)) g.hurt(b, 2)
    if (t === 1) aimLeap(g)
  } else if (b.phase === 'aim') {
    b.yaw = turn(b.yaw, angle(b, b.targets[0]), 0.14)
    if (t === 1) {
      change(b, 'leap', 0.59)
      g.signal('leap', b)
    }
  } else if (b.phase === 'leap') {
    const spot = b.targets[0]
    b.y = 16 * t * (1 - t)
    b.x = b.fromX + (spot.x - b.fromX) * t
    b.z = b.fromZ + (spot.z - b.fromZ) * t
    if (t === 1) {
      slam(g, b.targets)
      b.targets = []
      b.cycle++
      change(b, 'recover', 1.55)
    }
  } else if (b.phase === 'recover' && t === 1) {
    if (!g.index) change(b, 'hunt', 2.25)
    else {
      b.targets = [{x: p.x, z: p.z, radius: 1.75}]
      for (let i = 0; i < 4; i++) {
        const a = i * Math.PI / 2 + b.cycle
        b.targets.push({x: p.x + Math.sin(a) * 4, z: p.z + Math.cos(a) * 4, radius: 1.55})
      }
      change(b, 'storm', 1.45 - 0.15 * g.index)
      g.signal('alert', b)
    }
  } else if (b.phase === 'storm' && t === 1) {
    slam(g, b.targets)
    b.targets = []
    if (g.index === 2 && b.cycle % 2 === 0) aimLeap(g)
    else change(b, 'hunt', 1.65)
  }
}
