import { STEP, angle, clamp, dist2, length2, turn } from './harbor.js'

function chooseTarget(g, origin, range, support) {
  if (g.crate.hp > 0 && dist2(origin, g.crate) < range * range) return g.crate
  let best = range * range
  let target = null
  const boss = g.boss
  if (boss && boss.hp > 0 && boss.y < 0.7) {
    const d = dist2(origin, boss)
    if (d < best) {
      best = d * (support ? 0.62 : 0.33)
      target = boss
    }
  }
  if (!support && g.player.z < 0.35) {
    for (const cache of g.caches) {
      if (cache.hp <= 0) continue
      const d = dist2(origin, cache)
      if (d < 56 && d < best && (d < 20 || !target)) {
        best = d * (d < 20 ? 0.21 : 0.74)
        target = cache
      }
    }
  }
  for (const u of g.tide.units) {
    if (u.hp <= 0) continue
    const d = dist2(origin, u)
    if (d < best) {
      best = d
      target = u
    }
  }
  return target
}

function emit(g, source, target, type, height, power, pierce, reach, side) {
  const yaw = angle(source,target)
  const dx = Math.sin(yaw), dz = Math.cos(yaw)
  const distance = Math.sqrt(dist2(source,target))
  const barrel = Math.min(reach,Math.max(0,distance-target.radius-0.015))
  const x = source.x + dx*barrel + dz*side, z = source.z + dz*barrel - dx*side
  const direction = Math.atan2(target.x-x,target.z-z)
  const speed = type === 'tower' ? 42 : 35
  const shot = {
    x, y: height, z, vx: Math.sin(direction)*speed, vz: Math.cos(direction)*speed, yaw: direction,
    vy: (aimHeight(target)-height)*speed/Math.max(1,distance-barrel), age: 0,
    type, power, pierce, last: null, previous: null
  }
  g.shots.push(shot)
  source.yaw = yaw
  source.recoil = 1
  // Impacts at contact range start inside the enemy radius. Keep the flash on the muzzle.
  g.events.push({
    type: 'shot', x: source.x+dx*reach+dz*side, y: height, z: source.z+dz*reach-dx*side,
    yaw, kind: type, shot
  })
}

export function aimHeight(target) {
  if (target.type === 'boss') return 2.85 + target.y
  if (target.type === 'crate') return 0.42 + target.hp*0.066
  if (target.total) return 0.56 + target.hp / target.total*1.26
  return 1.13*target.scale
}

export function fireVolley(g) {
  const enhanced = g.player.upgraded
  const lead = chooseTarget(g,g.player,10.9,false)
  for (const m of g.crew) {
    m.cooldown = Math.max(0,m.cooldown-STEP)
    m.recoil = Math.max(0,m.recoil-STEP*11)
    if (!lead || g.pickup > 0) continue
    const aim = m.captain ? lead : chooseTarget(g,m,11.2,false) || lead
    const yaw = angle(m,aim)
    m.yaw = turn(m.yaw,yaw,STEP*14)
    const pitch = Math.atan2(1.47-aimHeight(aim),Math.max(1.42,Math.sqrt(dist2(aim,m))))
    m.pitch = turn(m.pitch,clamp(pitch,-0.31,0.27),0.066)
    if (m.cooldown > 0 || m.spawn > 0.18 || Math.cos(m.yaw-yaw) < 0.97) continue
    const type = g.frost ? 'ice' : enhanced ? 'pulse' : 'light'
    const reach = enhanced ? 1.046 : 0.842
    const height = 1.48 - Math.sin(m.pitch)*reach
    emit(g,m,aim,type,height,1,g.frost ? 2 : enhanced ? 1 : 0,
      reach,enhanced ? -0.141 : -0.041)
    m.cooldown = enhanced ? (m.captain ? 0.087 : 0.136) : 0.235
  }

  for (const pad of g.pads) {
    if (!pad.level || pad.build > 0.46) continue
    const gun = pad.turret
    gun.recoil = Math.max(0,gun.recoil-STEP*8.8)
    gun.cooldown = Math.max(0,gun.cooldown-STEP)
    const target = chooseTarget(g,gun,12.7,true)
    if (!target) continue
    gun.yaw = turn(gun.yaw,angle(gun,target),STEP*7)
    if (gun.cooldown === 0 && Math.cos(gun.yaw-angle(gun,target)) > 0.95) {
      gun.side *= -1
      emit(g,gun,target,'tower',2.02,2,2,1.84,0.19*gun.side)
      gun.cooldown = 0.175
    }
  }
  if (g.drone) {
    const d = g.drone
    d.cooldown -= STEP
    d.recoil = Math.max(0,d.recoil-STEP*8)
    const target = chooseTarget(g,d,11.5,true)
    if (target && d.cooldown <= 0) {
      emit(g,d,target,'drone',1.76,2,2,1.21,0)
      d.cooldown = 0.14
    }
  }
}

// Sweep the entire travel segment. A pulse can cross a small runner in one tick.
function contact(s, target, dx, dz, invLen) {
  if (target.hp <= 0 || target === s.last || target === s.previous) return 2
  const x = target.x - s.x, z = target.z - s.z
  const t = Math.max(0, Math.min(1, (x * dx + z * dz) * invLen))
  const r = target.radius + (s.type === 'tower' ? 0.24 : 0.115)
  return length2(x - dx * t, z - dz * t) <= r * r ? t : 2
}

export function stepShots(g) {
  let kept = 0
  for (const s of g.shots) {
    if (g.outcome) break
    const dx = s.vx * STEP, dz = s.vz * STEP
    const invLen = 1 / (dx * dx + dz * dz)
    let nearest = 2, target = null
    function test(unit) {
      const t = contact(s, unit, dx, dz, invLen)
      if (t < nearest) {
        target = unit
        nearest = t
      }
    }
    if (g.crate.hp) test(g.crate)
    if (g.boss && g.boss.y < 0.7) test(g.boss)
    for (const u of g.tide.units) test(u)
    for (const c of g.caches) test(c)
    if (target) {
      g.hit(target, s.power, s.yaw)
      s.previous = s.last
      s.last = target
      if (s.type === 'ice' && target.type === 'worker') target.delay = 0.45
      if (s.pierce-- === 0 || target.total || target.type === 'boss') continue
    }
    s.x += dx
    s.z += dz
    s.y = Math.max(0.94, s.y + STEP * s.vy)
    s.age += STEP
    if (s.age < 0.49) g.shots[kept++] = s
  }
  g.shots.length = kept
}
