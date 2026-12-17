import {
  STEP, TAU, CREW_LIMIT, GATE_RELOAD, HALF_WIDTH, FRONT, BACK, angle, avoidBody, blocked, clamp, confine, dist2,
  pathPoint, randomStream, sectors, COIN_LIFE, TEAM_SPEED, PAD_X, PAD_Z, turn
} from './harbor.js'
import { Tide, enterBoss, advanceBoss } from './tide.js'
import { aimHeight, fireVolley, stepShots } from './volley.js'

// The point man stays under the cursor. Form two staggered fire teams around him.
const formation = [
  [0,0], [-0.54,0.29], [0.54,0.29], [0,-0.63], [-0.54,-0.34], [0.54,-0.34],
  [0,0.64], [-1.05,0], [1.05,0], [-0.53,0.94], [0.53,0.94], [0,1.25]
]

export class Game {
  constructor(index) {
    this.index = index
    this.sector = sectors[index]
    this.rng = randomStream(0x92e0 + index * 973)
    this.time = 0
    this.tick = 0
    this.outcome = ''
    this.events = []
    this.player = {x: 0, z: 5.49, vx: 0, vz: 0, speed: 0, hp: 3, shield: 0, upgraded: false}
    this.crew = []
    this.recruit()
    this.bank = 5
    this.collected = 0
    this.kills = 0
    this.topCrew = 1
    this.coins = []
    this.shots = []
    this.gates = this.sector.gates.map(([x, z]) => ({x, z, wait: 0, occupied: false}))
    this.pads = [-1, 1].map(s => ({
      x: PAD_X * s, z: PAD_Z, level: 0, cost: this.sector.cost, paid: 0,
      active: false, build: 0, dwell: 0,
      turret: {x: PAD_X * s, z: -0.28, cooldown: 0, yaw: Math.PI, recoil: 0, side: -1}
    }))
    this.crate = {type: 'crate', x: 0, z: 0, hp: 7, total: 7, radius: 1.13, flash: 0}
    this.caches = this.sector.caches.map(([x, z, hp], i) => ({
      type: i === 0 ? 'drone' : 'frost', x, z, hp, total: hp, radius: 1.18, flash: 0
    }))
    this.boxes = [this.crate, ...this.caches]
    this.pickup = 0
    this.drone = null
    this.frost = false
    this.boss = null
    this.tide = new Tide(this)
    this.hint = 'weapon'
  }

  get radius() {
    return 0.36 + Math.sqrt(Math.max(0, this.crew.length - 1)) * 0.29
  }

  signal(type, at = this.player, value = 0) {
    this.events.push({type, x: at.x, z: at.z, value})
  }

  recruit() {
    const p = this.player
    const slot = this.crew.length
    const [ox, oz] = formation[slot]
    this.crew.push({
      x: p.x, z: p.z, ox, oz, yaw: slot ? this.crew[0].yaw : Math.PI,
      stride: Math.PI, gait: slot * 2.4, pitch: 0, walk: 0, cooldown: slot * 0.019,
      recoil: 0, spawn: slot ? 0.31 : 0, captain: slot === 0
    })
  }

  move(input) {
    const p = this.player, oldX = p.x, oldZ = p.z
    let {x, z} = input
    if (input.goal) {
      const point = pathPoint(p, input.goal, 0.45)
      x = point.x - p.x
      z = point.z - p.z
      const d = Math.max(0.65, Math.hypot(x, z))
      x /= d
      z /= d
      if (dist2(input.goal, p) < 0.04) input.goal = null
    }
    p.vx += (x * TEAM_SPEED - p.vx) * (x ? 0.34 : 0.51)
    p.vz += (z * TEAM_SPEED - p.vz) * (z ? 0.34 : 0.51)
    p.x += p.vx * STEP
    p.z += p.vz * STEP
    const boss = this.boss
    const grounded = boss && boss.y < 0.1 && !blocked(p, boss)
    if (grounded) avoidBody(p, boss, 0.59)
    for (const box of this.boxes) avoidBody(p, box, 0.35)
    confine(p, 0.45, oldZ)
    p.speed = Math.hypot(p.x-oldX,p.z-oldZ)/STEP

    for (const m of this.crew) {
      const prevX = m.x, prevZ = m.z
      const ease = m.captain ? 1 : 0.23
      // Close ranks while filing through the breach, then fan back out.
      const width = clamp(Math.abs(p.z) * 0.6, 0.69, 1)
      m.x += (p.x + m.ox * width - m.x) * ease
      m.z += (p.z + m.oz * width - m.z) * ease
      if (grounded) avoidBody(m, boss, 0.38)
      for (const box of this.boxes) avoidBody(m, box, 0.27)
      confine(m, 0.24, prevZ)
      const dist = Math.hypot(m.x - prevX, m.z - prevZ)
      if (dist > 0.001) {
        const dir = Math.atan2(m.x - prevX, m.z - prevZ)
        const reverse = Math.cos(dir - m.yaw) < 0
        m.stride = turn(m.stride, reverse ? dir + Math.PI : dir, 0.26)
        m.gait += dist * (reverse ? -3.71 : 3.71)
      }
      m.walk += (Math.min(1, dist * 15) - m.walk) * 0.28
      m.spawn = Math.max(0, m.spawn - STEP)
    }
    if (this.drone) {
      const d = this.drone
      const x = p.x + (this.index === 1 ? 1.83 : -1.83), z = p.z + 0.63
      const vx = x - d.x, vz = z - d.z
      const speed = Math.min(0.084, 6.4 * STEP / Math.max(0.01, Math.hypot(vx,vz)))
      d.x += vx * speed
      d.z += vz * speed
      d.gait += Math.hypot(vx,vz) * speed * 3.1
    }
  }

  interact() {
    const p = this.player
    if (this.pickup > 0) {
      this.pickup = Math.max(0, this.pickup - STEP)
      if (this.pickup === 0) {
        p.upgraded = true
        this.signal('upgrade', p)
      }
    }
    for (const gate of this.gates) {
      const wasInside = gate.occupied
      gate.occupied = Math.abs(gate.x-p.x) <= 1.09 && Math.abs(gate.z-p.z) <= 0.23
      if (gate.wait > 0) {
        gate.wait = Math.max(0, gate.wait - STEP)
        continue
      }
      if (!gate.occupied || wasInside || this.crew.length === CREW_LIMIT) continue
      gate.wait = GATE_RELOAD
      this.recruit()
      this.topCrew = Math.max(this.topCrew, this.crew.length)
      this.signal('gate', gate, 1)
      p.shield = Math.max(p.shield, 0.35)
    }
    for (const pad of this.pads) {
      pad.build = Math.max(0, pad.build - STEP)
      pad.active = !pad.level && Math.max(Math.abs(pad.x - p.x), Math.abs(pad.z - p.z)) <= 1.06
      pad.dwell = pad.active ? pad.dwell + STEP : 0
      // Brushing the tile on the way to the gate lane should not spend a coin.
      if (!pad.active || pad.dwell < 0.09 || p.speed > 2.1 || !this.bank) continue
      this.bank--
      pad.paid++
      if (pad.paid % 3 === 1) this.signal('pay', pad)
      if (pad.paid === pad.cost) {
        pad.level = 1
        pad.active = false
        pad.build = 0.92
        this.signal('build', pad, 1)
      }
    }
  }

  drop(at, worth) {
    const a = this.rng() * TAU, v = 0.39 + this.rng() * 2.05
    this.coins.push({
      x: at.x, z: at.z, y: 0.63, vx: Math.sin(a) * v, vz: Math.cos(a) * v,
      vy: 2.7 + this.rng() * 2.1, age: 0, spin: a, worth, magnet: false
    })
  }

  gather() {
    const p = this.player
    let kept = 0, amount = 0
    for (const c of this.coins) {
      c.age += STEP
      const d2 = dist2(c, p)
      if (c.age > 0.26 && d2 < (0.28 + this.radius * 0.81) ** 2 && !blocked(c, p)) c.magnet = true
      if (c.magnet) {
        const s = Math.min(1, 0.094 / Math.max(0.01, Math.sqrt(d2)) + 0.038)
        c.x += (p.x - c.x) * s
        c.z += (p.z - c.z) * s
        c.y += (1.43 - c.y) * 0.18
        if (d2 < 0.077 && c.y > 0.76) {
          amount += c.worth
          continue
        }
      } else if (c.y > 0.075 || c.vy > 0) {
        c.vy -= STEP * 19
        c.x = clamp(c.x + c.vx * STEP, -HALF_WIDTH, HALF_WIDTH)
        c.z = clamp(c.z + c.vz * STEP, FRONT, BACK)
        c.y += c.vy * STEP
        if (c.y < 0.075) {
          c.y = 0.075
          c.vy = c.vy < -1.8 ? -c.vy * 0.29 : 0
          c.vx *= 0.36
          c.vz *= 0.36
        }
      }
      if (c.age < COIN_LIFE || c.magnet) this.coins[kept++] = c
    }
    this.coins.length = kept
    if (amount) {
      this.bank += amount
      this.collected += amount
      this.signal('collect', p, amount)
    }
  }

  hurt(from, damage, directSlam = false) {
    const p = this.player
    if ((p.shield > 0 && !directSlam) || this.outcome) return
    const lost = Math.min(damage, this.crew.length - 1)
    for (let i = 0; i < lost; i++) {
      const m = this.crew.pop()
      this.events.push({type: 'casualty', x: m.x, z: m.z, yaw: angle(from,m) + i*0.32, body: m})
    }
    p.hp = Math.max(0, p.hp - (damage - lost))
    p.shield = 1.35
    const a = angle(from, p)
    p.vx += Math.sin(a) * 11
    p.vz += Math.cos(a) * 11
    // Contact breaks the surround, buying time to reach a reinforcement gate.
    for (const u of this.tide.units) {
      if (dist2(p, u) > 16 || blocked(p, u)) continue
      const away = angle(p, u)
      u.vx = Math.sin(away) * 19
      u.vz = Math.cos(away) * 19
      u.delay = 0.48
    }
    this.signal('hurt', p, damage)
    if (p.hp === 0) {
      this.outcome = 'lost'
      this.signal('lost')
    }
  }

  hit(target, power, yaw) {
    if (target.hp <= 0) return
    if (target.type === 'boss' && target.phase === 'recover') power *= 1.5
    target.hp = Math.max(0, target.hp - power)
    target.flash = 0.085
    const surface = 0.78*target.radius
    this.events.push({
      type: 'hit', x:target.x-Math.sin(yaw)*surface, z:target.z-Math.cos(yaw)*surface,
      y:aimHeight(target), box:!!target.total, broken:target.hp === 0, yaw
    })
    if (target.hp > 0) {
      if (target.type === 'worker' || target.type === 'heavy') {
        const kick = target.type === 'worker' ? 2.72 : 1.14
        target.vx = Math.sin(yaw) * kick
        target.vz = Math.cos(yaw) * kick
      }
      return
    }
    switch (target.type) {
      case 'crate':
        this.pickup = 0.32
        this.signal('open', target)
        break
      case 'drone':
        this.drone = {gait: 0, x: target.x, z: target.z, yaw: 0, cooldown: 0, recoil: 0}
        this.signal('drone', target)
        break
      case 'frost':
        this.frost = true
        this.signal('frost', target)
        break
      case 'boss':
        this.outcome = 'won'
        this.signal('won', target)
        break
      default:
        this.kills++
        if (target.type === 'ram') this.drop(target, 8)
        else if (target.type === 'heavy') this.drop(target, 3)
        else if (this.rng() < 0.47) this.drop(target, 1)
        this.events.push({type: 'fall', x: target.x, z: target.z, yaw, body: target})
    }
  }

  step(input) {
    if (this.outcome) return
    this.tick++
    this.time = this.tick * STEP
    this.player.shield = Math.max(0, this.player.shield - STEP)
    this.move(input)
    this.gather()
    this.interact()
    if (!this.boss && this.time >= this.sector.time) enterBoss(this)
    this.tide.step()
    if (this.outcome) return
    if (this.boss) advanceBoss(this)
    if (this.outcome) return
    for (const box of this.caches) box.flash = Math.max(0, box.flash - STEP)
    this.crate.flash = Math.max(0, this.crate.flash - STEP)
    fireVolley(this)
    stepShots(this)
    this.tide.units = this.tide.units.filter(u => u.hp > 0)
    if (this.boss) this.hint = 'boss'
    else if (!this.player.upgraded) this.hint = 'weapon'
    else if (this.crew.length < 4 && this.gates.some(g => g.wait === 0)) this.hint = 'gate'
    else if (this.pads.some(p => !p.level)) {
      const funded = this.pads.some(p => !p.level && p.paid + this.bank >= p.cost)
      this.hint = funded ? 'build' : 'collect'
    } else this.hint = this.caches.some(c => c.hp > 0) ? 'cache' : 'hold'
  }
}
