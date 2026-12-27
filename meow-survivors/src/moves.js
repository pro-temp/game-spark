import { TAU, bearing, offset, distance2, weapons } from './data.js'
import { areaOf, persistence } from './forge.js'
import { aimRange, limitFamilies } from './arsenal.js'
import { expansionMoves } from './expansions.js'

// Each moving object is simulated on the fixed clock. Placed threads retain
// their world coordinates until the next stop, including across a checkpoint.
export function excursion(g, w, origin, target, base, extra, tools) {
  const { launch, strike, burst, impact, closest } = tools
  const { id, rank, evolved: evo, casts } = w
  const art = weapons[id]
  const area = areaOf(g, w), angle = bearing(origin, target), face = Math.atan2(g.p.dy, g.p.dx)
  const alternating = casts % 2 ? 1 : -1
  const n = 1 + extra
  const count = g.s.count + w.boost.amount
  const baseCount = n - count
  const power = base * (w.mastery ? 1.22 : 1) * (w.evolved && art.chain ? 1.7 : 1)
  const force = limitFamilies.amount.has(id) ? power : power * (1 + .12 * g.s.count)
  const spin = casts * 2.4
  const fire = (a, speed, life, radius, pierce, scale = 1, from = origin) =>
    launch(g, w, from, a, power * scale, speed, life, radius, pierce, id)
  const beam = (from, a, reach, radius, scale = 1) =>
    strike(g, from, a, reach * g.s.time, radius * area, force * scale, w, art.color)
  const pulse = (at, radius, scale = 1, knock = 80, chill = 0) =>
    burst(g, at, radius * area, force * scale, w, art.color, knock, chill)
  const lob = (at, radius, delay, scale = 1, kind = 'orb') => impact(g, w, kind, at, force * scale, radius * area, delay)
  const fan = (count, pitch, send) => {
    for (let i = 0; i < count; i++) send(angle + (i - (count - 1) / 2) * pitch, i)
  }
  const ring = (count, send) => {
    for (let i = 0; i < count; i++) send(angle + i * TAU / count, i)
  }
  const from = (a, radius) => offset(origin, a, radius)
  if (expansionMoves[id]) {
    return expansionMoves[id]({ g, w, origin, target, angle, n, area, power, fire, fan, lob, pulse, launch, closest, aimRange })
  }
  switch (id) {
    case 'kite':
      fan(n + 1, .36, (a, i) => {
        const b = fire(a, 297 * (evo ? 1.25 : 1), 1.6, 19, evo ? 8 : 7, 1, from(a + Math.PI, 37))
        b.sway = i % 2 ? 4.2 : -4.2
        if (evo) b.seek = 6
      })
      break
    case 'top':
      for (let i = 0; i < n; i++) {
        const b = fire(angle + i * TAU / n, 343, 1.77, 26, 15)
        b.turn = (evo ? 3.9 : 3) * alternating
        b.repeat = .45
      }
      break
    case 'blossomFan':
      fan(3 + n, .25, a => {
        beam(origin, a, 180 + rank * 14, 17, .72)
        if (evo) lob(from(a, 265), 57, .27, .8)
      })
      break
    case 'bamboo':
      fan(Math.ceil(baseCount / 2) + count, .16, a => {
        const b = fire(a, 690, .81, 11, 3 + rank)
        b.slow = 1
        if (evo) b.splash = 48
      })
      break
    case 'brush':
      for (let i = 0; i < n + 1; i++) {
        const at = from(angle + Math.sin(casts + i) * .31, 48 + i * 59)
        lob(at, 55, .08 + i * .07, .9)
      }
      if (evo) beam(target, angle + Math.PI, 570, 24)
      if (w.scroll) ring(6, a => beam(origin, a + spin, 455, 22))
      break
    case 'emberLamp':
      lob(target, 98, .43, 1, 'pool')
      if (evo) fan(3, .57, a => fire(a, 242, 1.7, 21, 15).splash = 65)
      break
    case 'dice': {
      const face = 1 + Math.floor(g.rng() * 6)
      for (let i = 0; i < (evo ? 6 : face); i++) {
        const enemy = g.pick(g.enemies) || target
        lob(i ? enemy : target, 82, .18 + i * .078, 1 + face * .11)
      }
      if (face === 6 && evo) g.fish += 6
      break
    }
    case 'sakura':
      ring(n + 3, (a, i) => {
        const b = fire(a + spin, 188, 2.2, 18, 10)
        b.turn = alternating * .9
        if (evo && i % 2 === 0) b.heal = true
      })
      break
    case 'fork':
      for (const side of [-1, 1]) {
        const root = from(angle + side * Math.PI / 2, 42)
        beam(root, angle, 365, 32)
        if (evo) beam(offset(root, angle, 180), angle + side * Math.PI / 2, 236, 39)
      }
      break
    case 'marble':
      fan(n + 1, .45, (a, i) => {
        const b = fire(a, 380 + i * 19, 2.1, 15, 13)
        b.rebound = 1
        if (evo) b.splash = 56
      })
      break
    case 'ribbon': {
      if (!w.laid) w.laid = []
      if (g.p.moving) {
        w.laid.push({ x: origin.x, y: origin.y })
        if (w.laid.length > rank + 3) w.laid.shift()
        pulse(origin, 74, .8)
      } else {
        for (const point of [...w.laid, origin]) {
          fire(face, 570, .84, 19, 30, 1.36, point)
          if (evo) fire(face + Math.PI, 570, .84, 19, 30, 1.36, point)
        }
        // A longer train still fires just once from each mark. Weave
        // the additional threads at the muzzle to avoid quadratic fans.
        for (let i = 1; i <= count; i++) {
          fire(face + Math.ceil(i / 2) * .23 * (i % 2 ? 1 : -1), 570, .84, 19, 30, 1.36)
        }
        w.laid.length = 0
      }
      break
    }
    case 'shuttle':
      for (let i = 0; i < n; i++) {
        const pt = offset(target, spin + i * 2.4, i * 30)
        lob(pt, 71, .12 + i * .13)
        if (evo) lob(offset(pt, angle, 85), 87, .31 + i * .13)
      }
      break
    case 'sunMirror':
      ring(evo ? n + 5 : Math.ceil(baseCount / 2) + count, a => beam(origin, a, 555, 21))
      if (evo) {
        pulse(origin, 240, 1.35)
        for (const e of g.enemies) if (e.type === 16) g.hit(e, e.max * .056, w)
      }
      break
    case 'tideShell':
      pulse(target, 142, 1, -225, 1.4)
      if (evo) {
        g.p.invuln = Math.max(g.p.invuln, .56)
        pulse(origin, 256, 1.4, 320, 2)
      }
      break
    case 'loaf':
      lob(target, 129, .25, 1.7)
      if (evo) { pulse(origin, 162); g.heal(3) }
      break
    case 'parasol':
      pulse(origin, 155, 1, 285)
      for (const b of g.hostile) {
        if (distance2(b, origin) > (165 * area) ** 2) continue
        if (evo) fire(Math.atan2(-b.vy, -b.vx), 455, 1.1, 18, 10)
        b.age = 9
      }
      break
    case 'anchor':
      lob(target, 148, .62, 1.8)
      if (evo) ring(4, a => beam(target, a, 280, 35))
      break
    case 'broom':
      for (let i = 0; i < 5 + count; i++) beam(origin, face + (i - 2 - count / 2) * .4, 214, 39, .67)
      if (evo) {
        beam(origin, face + Math.PI, 343, 85)
        for (const d of g.drops) if (d.id === 'coin' && distance2(origin, d) < 440 ** 2) d.pull = true
      }
      break
    case 'chime':
      for (let i = 0; i < (evo ? 5 : 3); i++) {
        const pt = from(spin + i * 2.4, 130 + 27 * i)
        pulse(pt, 113, 1, 48, 1.7)
      }
      if (evo && casts % 3 === 0) g.freeze = Math.max(g.freeze, .73)
      break
    case 'nib':
      fan(2 + count, .12, (a, i) => fire(a, 489, .95, 18, 9).sway = (i % 2 ? 1 : -1) * 6.6)
      break
    case 'scope': {
      let aim = target
      for (const e of g.enemies) if (e.hp > aim.hp && distance2(e, origin) < 630 ** 2) aim = e
      beam(origin, bearing(origin, aim), 648, 13, 1.45)
      break
    }
    case 'pinwheel': {
      const shape = Math.floor((casts - 1) / 4) % 3
      // Keep the blossom ring around the cat in a crowd; a distant target
      // needs the near edge of the first flower to reach its approach path.
      const bloom = shape === 2 ? Math.max(170, Math.sqrt(distance2(origin, target)) - 74) : 0
      ring(4 + n, a => {
        if (shape === 0) fire(a + spin, 285, 1.43, 16, 12).turn = 1.65
        if (shape === 1) beam(origin, a, aimRange, 14)
        if (shape === 2) lob(from(a, bloom), 96, .28)
      })
      break
    }
    case 'drum':
      pulse(origin, 235, 1, 158)
      if (casts % 3 === 0) { lob(origin, 326, .27, 1.6); g.haste = Math.max(g.haste, .7) }
      break
    case 'pod':
      fan(3 + Math.floor(baseCount / 2) + count, .28, a => fire(a, 418, .94, 13, 2).rebound = 1)
      break
    case 'horseshoe':
      fan(n, .38, a => { const b = fire(a, 371, 1.31, 22, 14); b.turn = 2.17 * alternating; b.slow = 1.3 * persistence(w) })
      break
    case 'candle':
      lob(origin, 107, .05, 1, 'pool')
      break
    case 'nacre':
      ring(n + 2, a => {
        const b = fire(a, 247, 1.67, 18, 9)
        if (evo) { b.seek = 5; b.heal = true }
      })
      break
    case 'dragon':
      fan(2 + n, .18, a => {
        const b = fire(a, 400, .74, 25, 22)
        b.sway = 1.4
        if (evo) b.splash = 68
      })
      break
    case 'helm':
      for (const v of [-1, 1]) beam(origin, angle + v * .18, 280, 57)
      if (evo) { pulse(origin, 210); g.p.invuln = Math.max(g.p.invuln, .37) }
      break
    case 'moth':
      fan(n + 1, .64, a => {
        const b = fire(a, 210, 2.14, 18, 8)
        b.seek = 3.7
        b.slow = (evo ? 2.5 : .6) * persistence(w)
        if (evo) b.repeat = .36
      })
      break
    case 'quill':
      for (let i = 0; i < n + 2; i++) {
        const point = offset(target, alternating * .8 + i * .14, -266)
        fire(bearing(point, target), 532, 1.06, 15, 7, 1, point)
        if (evo) fire(bearing(point, target) + .15, 518, 1.02, 17, 12, 1.1, point)
      }
      break
    case 'koi':
      fan(n + 1, .32, a => fire(a, 338, 1.45, 18, 12).sway = 3)
      break
    case 'sword':
      fire(angle, 740, .84, 33, 99, 1 + baseCount * .35)
      for (let i = 1; i <= count; i++) {
        fire(angle + Math.ceil(i / 2) * (i % 2 ? .21 : -.21), 697, .84, 25, 99)
      }
      break
    case 'puff':
      pulse(origin, 118)
      ring(n + 5, a => fire(a, 295, .88, 13, 4))
      break
    case 'jelly':
      lob(target, 136, .24, 1.4, 'pool')
      break
    case 'octo':
      ring(8, a => beam(origin, a + spin, 225, 27))
      break
    case 'eel': {
      const struck = new Set()
      let point = origin
      for (let i = 0; i < n + 3; i++) {
        const e = closest(g, point, i ? 345 : aimRange, struck)
        if (!e) break
        beam(point, bearing(point, e), Math.sqrt(distance2(point, e)), 16)
        e.slow = 1
        struck.add(e.id)
        point = e
      }
      break
    }
    case 'sunbird':
      ring(4 + count, a => fire(a + spin, 354, 1.05, 20, 8).splash = 61)
      break
    case 'iceWolf': {
      for (let i = 0; i <= count; i++) {
        const wolf = from(spin + TAU * i / (count + 1), 122)
        fire(bearing(wolf, target), 565, .93, 32, 25, 1.85, wolf).slow = 2.4 * persistence(w)
      }
      break
    }
  }
}
