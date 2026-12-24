import { STEP as dt } from './data.js'

const line = 3580
const direction = g => g.turn ? -1 : 1
const lever = (g, x, y) => g.sites.push({
  kind: 'lever', id: 'lever', x: x * direction(g), y: y * direction(g), ready: 0
})

// The express only travels forward. A missed station returns on the next
// circuit, keeping the original object, rescue progress and tracking pin.
export function platforms(g) {
  if (g.bonus === 'rail' && !g.story) {
    lever(g, 505, 66)
    lever(g, 1725, -102)
    lever(g, 2930, 134)
    for (const site of g.sites) if (site.x * direction(g) < 0) site.x += line * direction(g)
  }
  if (g.challenge === 'kiln') {
    lever(g, -490, 49)
    lever(g, 495, -59)
  }
}

export function pullLever(g, site) {
  if (g.train || g.tick < site.ready) return
  site.ready = g.tick + 60 * 16
  if (g.pin === site) g.pin = null
  const sign = direction(g)
  g.train = { x: site.x - sign * 610, y: site.y, sign, distance: 0, id: ++g.serial }
  g.event('route', site, { id: 'train' })
}

export function transit(g) {
  const sign = direction(g)
  if (g.bonus === 'rail' && !g.story && !(g.tick % 12)) {
    const behind = point => (point.x - g.p.x) * sign < -445
    for (const site of g.sites) {
      if (!site.done && behind(site) && !site.guard) site.x += line * sign
    }
    for (const box of g.boxes) if (behind(box)) box.x += line * sign
    for (const drop of g.drops) {
      if ((drop.id === 'choice' || drop.id === 'chest') && !drop.pull && behind(drop)) drop.x += line * sign
    }
  }
  const train = g.train
  if (!train) return
  const travel = 948 * dt
  train.x += travel * train.sign
  train.distance += travel
  for (const e of g.enemies) {
    if (e.hp <= 0 || e.train === train.id || Math.abs(e.y - train.y) > 51 + e.r ||
        Math.abs(e.x - train.x) > 64 + e.r) continue
    e.train = train.id
    g.hit(e, 1250 + g.level * 32, null, 390)
    if (e.hp <= 0 && !e.lantern) g.trainKills++
  }
  if (train.distance > 2200) g.train = null
}
