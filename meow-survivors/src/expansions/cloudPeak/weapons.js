// @ts-check
import { bearing, distance2, offset, STEP, TAU } from '../../geometry.js'

// The first pair travels on opposite circular arcs meeting at the target.
// Account for the actual launch speed, including storm and limit upgrades.
/** @param {import('../content.js').Shot} shot @param {number} distance @param {number} sign @param {number} rate */
function cross(shot, distance, sign, rate) {
  const turn = Math.min(rate, 1.42 * shot.speed / distance)
  shot.turn = sign * turn
  shot.angle -= sign * (Math.asin(distance * turn / (2 * shot.speed)) + turn * STEP / 2)
}

// Each form uses the ordinary projectile / delayed impact pipeline. In
// particular, a teammate's projectiles keep their own damage and upgrades.
/** @type {import('../content.js').Expansion['moves']} */
export const peakMoves = {
  ofuda({ g, w, origin, target, n, angle, area, power, lob, launch }) {
    const pact = w.union === 'skyPact'
    const count = n + Number(w.evolved)
    lob(target, 79, .16, 1.25)
    for (let i = 1; i < count; i++) {
      const petal = offset(target, angle + TAU * i / (count - 1) + w.casts, (w.evolved ? 96 : 81) * area)
      lob(petal, w.evolved ? 112 : 77, .21 + i * .053, .78)
    }
    if (pact) {
      for (let i = 0; i < 6; i++) {
        const a = angle + i * TAU / 6
        const claw = launch(g, w, offset(origin, a, 26), a, power * 1.22, 436, .93, 28, 16, 'lunaClaw')
        claw.turn = (w.casts % 2 ? 1 : -1) * 2.4
        claw.repeat = .32
      }
      lob(origin, 153, .53, 1.4)
    }
  },
  jadeLance({ w, n, angle, fire }) {
    // Always send one spear down the centre so an even fan can hit a seal.
    fire(angle, 648, .81, 17, w.evolved ? 36 : 5)
    for (let i = 1; i < n + (w.evolved ? 2 : 0); i++) {
      const a = angle + (i % 2 ? -1 : 1) * Math.ceil(i / 2) * .24
      const spear = fire(a, 552, .87, 14, 7, .85)
      if (w.evolved) spear.splash = 46
    }
  },
  mistBowl({ w, origin, target, lob }) {
    lob(target, 100 + w.rank * 5, .19, .91, 'pool')
    if (w.evolved) lob(origin, 124, .12, .78, 'pool')
  },
  templeGong({ g, w, origin, target, area, pulse, lob }) {
    const r = 127 + w.rank * 13
    // The two delayed hits follow the target's last position. A large
    // scarf must not turn this into an instant screen-wide clear.
    pulse(origin, Math.min(r, 270 / area), 1.08, 182, .42)
    lob(target, Math.min(r * .55, 172 / area), .34, .87)
    if (w.evolved) {
      lob(target, Math.min(r * .88, 248 / area), .61, 1.04)
      g.hostile = g.hostile.filter(b => distance2(origin, b) > 148 ** 2)
    }
  },
  galeFan({ w, n, origin, target, angle, fire, pulse }) {
    const distance = Math.sqrt(distance2(origin, target))
    for (let i = 0; i <= n; i++) {
      const sign = i % 2 ? 1 : -1
      const gust = fire(angle + sign * .43 * Math.floor(i / 2), 389, 1.38, 20, 11, .85)
      cross(gust, distance, sign, w.evolved ? 4.55 : 3.1)
      gust.repeat = .4
      gust.slow = .76
    }
    if (w.evolved) pulse(target, 145, .96, -173, 1)
  },
  wardCord({ g, w, origin, n, area, power, closest, pulse, aimRange }) {
    /** @type {Set<number>} */
    const marked = new Set()
    let point = origin
    for (let i = 0; i < n + 2; i++) {
      const enemy = closest(g, point, i ? 207 * area : aimRange, marked)
      if (!enemy) break
      marked.add(enemy.id)
      g.event('arc', point, { toX: enemy.x, toY: enemy.y, color: '#e0a0ff', weapon: w.id })
      g.hit(enemy, power, w, 32, w.id, bearing(point, enemy))
      enemy.slow = Math.max(enemy.slow, 1.25)
      point = enemy
    }
    if (w.evolved && marked.size) {
      pulse(point, 93, .92)
      const team = g.member ? g.leader : g
      const partner = [team, ...team.members].find(cat => !cat.outcome && cat !== g)
      const anchor = partner ? partner.p : origin
      g.event('arc', point, { toX: anchor.x, toY: anchor.y, color: '#ffdd93', weapon: w.id })
      pulse(anchor, 114, 1.15)
    }
  },
  trailStar({ w, n, fan, fire }) {
    fan(n, .42, a => {
      const hat = fire(a, 485, 2.1, 18, 11)
      hat.rebound = 1
      if (w.evolved) hat.splash = 64
    })
  },
  lunaClaw({ w, n, angle, origin, fire, pulse, target }) {
    const distance = Math.sqrt(distance2(origin, target))
    for (let i = 0; i < n + 1; i++) {
      const sign = i % 2 ? -1 : 1
      const claw = fire(angle + sign * .32 * Math.floor(i / 2), 477, 1.02, 24, 13)
      cross(claw, distance, -sign, 1.58)
      if (w.evolved) claw.seek = 4
    }
    if (w.evolved) pulse(target, 124, 1.32, 87)
  }
}
