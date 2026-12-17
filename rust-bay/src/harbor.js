// Distances are metres on the XZ plane. The breach is on z = 0.
export const STEP = 1 / 60
export const HALF_WIDTH = 10.6
export const BACK = 10.6
export const FRONT = -13
export const BREACH = 2.46
export const CREW_LIMIT = 12
export const GATE_RELOAD = 15
export const COIN_LIFE = 31
export const PAD_X = 3.69
export const PAD_Z = 1.44
export const TEAM_SPEED = 4.76
export const CRUSH_RADIUS = 1.43
export const TAU = Math.PI * 2

export const clamp = (x, a, b) => Math.max(a, Math.min(b, x))
export const length2 = (x, z) => x * x + z * z
export const dist2 = (a, b) => length2(a.x - b.x, a.z - b.z)
export const angle = (a, b) => Math.atan2(b.x - a.x, b.z - a.z)
export const lerp = (a, b, t) => a + (b - a) * t
export function turn(a, b, rate) {
  const d = b - a
  return a + clamp(Math.atan2(Math.sin(d), Math.cos(d)), -rate, rate)
}

export function randomStream(seed) {
  let state = seed
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    return state / 4294967296
  }
}

function lane(side) {
  return Array.from({length: 7}, (_, i) => [side * 5.97, 1.18 + i * 1.51])
}

export const sectors = [
  {
    name: '潮汐码头', boss: '锁链暴君', time: 39, health: 585,
    cost: 45, speed: 1, pressure: 1, hue: 0xef5c24,
    briefing: '击碎武器箱换上步枪，沿左侧蓝门集结队员。站到地块上交付金币，架起机炮。',
    gates: lane(-1),
    caches: [[-3.63,-6.54,148],[3.72,-5.21,124]]
  },
  {
    name: '落日船坞', boss: '熔炉屠夫', time: 46, health: 735,
    cost: 50, speed: 1.08, pressure: 1.13, hue: 0xff4525,
    briefing: '增援在右侧。横移躲开冲锋，留意巨人砸地后的高温喷流。',
    gates: lane(1),
    caches: [[3.7,-6.48,173],[-4.57,-4.78,149]]
  },
  {
    name: '风暴外港', boss: '雷暴巨像', time: 53, health: 880,
    cost: 55, speed: 1.16, pressure: 1.24, hue: 0x629eff,
    briefing: '重型感染者从侧翼涌入。避开连续落雷，利用双塔迎击巨像。',
    gates: lane(-1),
    caches: [[-4.31,-5.1,202],[3.83,-6.4,177]]
  }
]

// Keep movement and tap navigation on the same side of each solid wall segment.
export function confine(body, radius, previousZ) {
  body.x = clamp(body.x, -HALF_WIDTH, HALF_WIDTH)
  body.z = clamp(body.z, FRONT, BACK)
  const wall = radius + 0.24
  const edge = BREACH - radius
  if (Math.abs(body.z) < wall && Math.abs(body.x) > edge) {
    if (Math.abs(previousZ) >= wall - 0.001) body.z = Math.sign(previousZ) * wall
    else body.x = Math.sign(body.x) * edge
  }
}

export function avoidBody(body, obstacle, margin) {
  if (obstacle.hp <= 0) return
  const r = obstacle.radius + margin
  if (dist2(obstacle, body) >= r * r) return
  const a = angle(obstacle, body)
  body.x = obstacle.x + Math.sin(a) * r
  body.z = obstacle.z + Math.cos(a) * r
}

export function blocked(a, b) {
  if (a.z * b.z >= 0) return false
  const intersection = lerp(a.x, b.x, a.z / (a.z - b.z))
  return Math.abs(intersection) >= BREACH
}

export function pathPoint(from, to, radius) {
  const edge = BREACH - radius - 0.12
  const wall = radius + 0.3
  if (from.z * to.z > 0) return to
  if (Math.abs(from.x) > edge) return { x: Math.sign(from.x) * (edge - 0.25), z: Math.sign(from.z) * wall }
  if (Math.abs(to.x) > edge) return { x: Math.sign(to.x) * (edge - 0.25), z: Math.sign(to.z) * (wall + 0.3) }
  return to
}

export const jobs = ['击退巨人', '架设双塔', '开启两箱补给']
export function objectives(game) {
  return [game.outcome === 'won', game.pads.every(p => p.level > 0), game.caches.every(c => c.hp <= 0)]
}
