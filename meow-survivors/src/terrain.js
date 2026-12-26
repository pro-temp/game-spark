import { clamp } from './data.js'
import { mountainWalls, abyssWalls, gateY } from './expansions/cloudPeak/landscape.js'

// On the express the cat can change lanes or lean into the wind, but the
// floor never stops. Slow automatically while a rescue is in reach.
export function guideInput(g, input) {
  if (g.bonus !== 'rail' || g.story || g.encounter || g.dawn) return input
  const sign = g.turn ? -1 : 1
  const rescue = g.boxes.some(b => (b.x - g.p.x) ** 2 + (b.y - g.p.y) ** 2 < 83 ** 2)
  const speed = rescue ? .09 : .54 + .33 * input.x * sign
  return { x: sign * speed, y: input.y * .88 }
}

// The camera sees only a handful of solid walls. Both actors and the map
// renderer use these rectangles; the small painted plants remain passable.
export function layout(g) {
  const walls = []
  const facing = g.turn ? -1 : 1
  const wall = (x, y, w, h) => walls.push({ x: x * facing, y: y * facing, w, h })
  const pair = (x, y, w, h) => { wall(x, y, w, h); wall(-x, -y, w, h) }
  const blocks = (pitch, w, h, span) => {
    for (let i = -span; i <= span; i++) {
      wall(i * pitch, -320, w, h)
      wall((i + .4) * pitch, 325, w, h)
    }
  }
  let width = 0, height = 0
  switch (g.map.layout) {
    case 'mountain': mountainWalls(g, wall); break
    case 'abyss': width = 544; abyssWalls(g, wall); break
    case 'plaza': pair(580, 50, 44, 88); pair(-240, 645, 116, 39); break
    case 'pier': height = 240; break
    case 'tower': width = 266; break
    case 'roof': pair(244, 345, 100, 35); pair(-440, 160, 52, 160); break
    case 'vault': pair(330, 0, 36, 180); pair(0, 445, 185, 42); break
    case 'cathedral': blocks(335, 52, 120, 3); pair(160, 890, 140, 45); break
    case 'orchard': blocks(455, 74, 56, 4); pair(415, 0, 85, 49); break
    case 'school':
      if (g.story) { blocks(690, 225, 43, 3); break }
      width = 450 + g.schoolWave * 88
      height = 410 + g.schoolWave * 56
      if (g.schoolWave >= 4) pair(460, -290, 128, 38)
      if (g.schoolWave >= 8) pair(260, 618, 40, 90)
      if (g.schoolWave >= 12) pair(1080, 32, 46, 215)
      break
    case 'lagoon': pair(337, 125, 122, 144); pair(350, -565, 258, 85); break
    case 'kiln': pair(345, 330, 140, 95); pair(372, -265, 75, 162); break
    case 'arena': width = 510; height = 410; break
    case 'maze':
    case 'suite':
      for (let n = -3; n <= 3; n++) {
        const x = (n + .5) * 360, y = (n % 2 ? -1 : 1) * 195
        if (g.map.layout === 'maze') wall(x, y, 39, 501)
        else wall(y, x, 501, 39)
      }
      break
    case 'rotor':
      for (let i = 0; i < 4; i++) {
        const sign = i < 2 ? 1 : -1
        const a = g.tokens % 2 ? -124 : 124
        if (i % 2) wall(325 * sign, a * sign, 38, 220)
        else wall(-a * sign, 325 * sign, 220, 38)
      }
      break
  }
  g.bounds = { width, height, walls }
  if (g.map.layout === 'abyss') {
    g.bounds.minY = g.turn ? -410 : gateY(g.abyssGates)
    g.bounds.maxY = g.turn ? -gateY(g.abyssGates) : 410
  }
}

// Project to the closest edge. Contacts slide along ledges; a rotating
// wall can also push someone already standing on a newly blocked tile.
export function constrain(g, p, r = 14) {
  if (g.room || g.dive) return p
  const { width, height, walls } = g.bounds
  if (width) p.x = clamp(p.x, r - width, width - r)
  if (height) p.y = clamp(p.y, r - height, height - r)
  if (g.map.layout === 'abyss') p.y = clamp(p.y, g.bounds.minY + r, g.bounds.maxY - r)
  if (p === g.p && g.signs.includes('ghostWalk')) return p
  for (const block of walls) {
    const dx = p.x - block.x, dy = p.y - block.y
    const x = block.w + r - Math.abs(dx)
    if (x <= 0) continue
    const y = block.h + r - Math.abs(dy)
    if (y <= 0) continue
    if (x < y) p.x += dx < 0 ? -x : x
    else p.y += dy < 0 ? -y : y
  }
  return p
}

// A gate change can cover a box that was reachable when the round began.
// Keep the same objects so pins and partially completed rescues stay valid.
export function clearGates(g) {
  for (const cat of [g, ...g.members]) constrain(cat, cat.p, cat.p.r)
  for (const box of g.boxes) constrain(g, box, 56)
  for (const site of g.sites) if (!site.done) constrain(g, site, 58)
  for (const drop of g.drops) constrain(g, drop, 24)
  for (const e of g.enemies) if (e.lantern) constrain(g, e, 30)
}

export function blocked(g, p) {
  if (g.room || g.dive) return false
  const { width, height, walls } = g.bounds
  if (width && Math.abs(p.x) > width || height && Math.abs(p.y) > height) return true
  if (g.map.layout === 'abyss' && (p.y < g.bounds.minY || p.y > g.bounds.maxY)) return true
  return walls.some(b => Math.abs(p.x - b.x) < b.w && Math.abs(p.y - b.y) < b.h)
}

export function landmarkPosition(g, angle, radius) {
  const sign = g.turn ? -1 : 1
  const { width, height } = g.bounds
  const a = angle + g.region * 1.24
  let x = Math.cos(a), y = Math.sin(a)
  if (g.map.layout === 'abyss') { x *= 395; y *= 322 }
  else if (height && !width) { y *= .58 * height; x = Math.sign(x) * radius }
  else if (width && !height) { x *= .58 * width; y = Math.sign(y) * radius }
  else if (width && height) { x *= width * .8; y *= height * .8 }
  else { x *= radius; y *= radius }
  return constrain(g, { x: x * sign, y: y * sign }, 64)
}

// Restrict enemy entrances to the length of the platform. Projecting the
// whole wave sideways can otherwise spawn a unit on top of a wall-hugging cat.
export function entrance(g, pos, r) {
  if (g.room || g.dive) return pos
  const { width, height } = g.bounds
  const p = g.p
  const far = (pos.x - p.x) ** 2 + (pos.y - p.y) ** 2 > 180 ** 2
  const at = constrain(g, { x: pos.x, y: pos.y }, r)
  if (far && (at.x - p.x) ** 2 + (at.y - p.y) ** 2 < 135 ** 2) {
    if (height) at.x = p.x + (p.x > 0 ? -250 : 250)
    else if (width) at.y = p.y + (p.y > 0 ? -250 : 250)
    constrain(g, at, r)
  }
  return at
}
