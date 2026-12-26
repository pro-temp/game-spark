import { expansionTable } from './expansions.js'
import { fleck, sweep, wake } from './trails.js'
import { images } from './widgets.js'
import { TAU, weapons, evolvedIcon, clamp } from './data.js'
import { glow, circle, ripple, turn, sparkle } from './scenery.js'

// Paint only the energy in the black-backed light atlas. The dark silhouettes
// and their collision shapes stay on the normal source-over layer.
export function flash(c, image, x, y, radius, alpha, spin = 0, aspect = 1) {
  c.save()
  c.globalCompositeOperation = 'screen'
  c.globalAlpha *= clamp(alpha, 0, 1)
  c.translate(x, y)
  c.rotate(spin)
  c.drawImage(images[image], -radius * aspect, -radius, 2 * radius * aspect, 2 * radius)
  c.restore()
}

function clawMarks(c, size, age, evolved) {
  const sweep = Math.sin(age * 12) * .12
  c.save()
  c.scale(size, size)
  c.rotate(sweep)
  c.beginPath()
  for (const side of [-1, 0, 1]) {
    const outer = side ? .76 : 1
    const dx = side * .18
    c.moveTo(dx - .36, -outer * .62)
    c.bezierCurveTo(dx + .11, -.48, dx + .47, .05, dx - .02, outer * .69)
    c.bezierCurveTo(dx + .29, .09, dx + .02, -.36, dx - .36, -outer * .62)
  }
  c.fillStyle = evolved ? '#fff1acdf' : '#fff9dfc7'
  c.fill()
  c.lineWidth = .012
  c.strokeStyle = evolved ? '#ff8121a4' : '#ffbf4e80'
  c.stroke()
  c.restore()
}

function claw(c, b, light) {
  const { r, age, w } = b
  const size = r * (1.06 + .38 * Math.min(1, age * 9))
  const spin = -.2 + .26 * Math.sin(age * 11)
  const length = Math.min(size * 1.76, age * b.speed)
  if (!light && length > 5) {
    const texture = w.shadow ? 'dust' : w.evolved ? 'flame' : 'rake'
    sweep(c, texture, 0, 0, spin, length, size * 1.42, .79)
    for (let i = 0; i < 5; i++) {
      const t = (i / 5 + age * 3) % 1
      const off = Math.sin(i * 11) * r
      fleck(c, w.evolved ? 'ember' : 'spark', -t * length, off * (.74 + t * .36),
        (1 - t) * 5 + 1, Math.PI - off / r * .32)
    }
  }
  if (w.shadow) {
    flash(c, 'plasma', 0, 0, size * .88, .84, spin)
    turn(c, 'shade-paw', 0, 0, size, spin)
    return
  }
  if (w.evolved) flash(c, 'fire', -size * .31, 0, size * 1.16, .92, spin)
  flash(c, 'slash', 0, 0, size, w.evolved ? .56 : .9, spin)
  if (!light) clawMarks(c, size, age, w.evolved)
}

const slashes = new Map()
function fastClaw(c, b) {
  const evo = b.w.evolved
  if (!slashes.has(evo)) {
    const sprite = document.createElement('canvas')
    sprite.width = sprite.height = 160
    const brush = sprite.getContext('2d')
    brush.translate(80, 80)
    clawMarks(brush, 100, 0, evo)
    slashes.set(evo, sprite)
  }
  const side = 1.6 * b.r
  c.rotate(.12 * Math.sin(b.age * 12))
  c.drawImage(slashes.get(evo), -side / 2, -side / 2, side, side)
}

const heads = expansionTable(pack => pack.effects.heads)
const pools = expansionTable(pack => pack.effects.pools)
const unionIcons = expansionTable(pack => pack.effects.unionIcons)

function head(c, b, light) {
  const { kind, w, age, r, angle } = b
  const evo = w.evolved
  const id = w.shadow ? 'shade-' + kind : evo ? evolvedIcon(kind) : kind
  const tint = w.shadow ? '#b684ff' : weapons[kind].color
  const size = clamp(r * 1.84, 26, 55)
  const bob = Math.sin(age * 16)
  if (b.ricochet) sparkle(c, 0, 0, r * (1.4 + .2 * bob), '#fff4ada9')
  if (!light) glow(c, 0, 0, size * .91, b.crowned ? '#70f8ee' : tint)
  const style = heads[kind]
  if (style) {
    turn(c, id, 0, 0, size * style.scale, style.spin ? age * style.spin : style.angle)
    if (style.spin && evo && !light) sparkle(c, size * .33, bob * 6, 7, '#ffefb4')
  } else switch (kind) {
    case 'yarn':
      if (w.union === 'loom' && !light) flash(c, 'thorns', 0, 0, size * .86, .78, -age * 6)
      turn(c, id, 0, 0, size, age * 12 - angle)
      if (!light) sparkle(c, -size * .16, -size * .24, size * .12, '#fff1c6')
      break
    case 'fish': case 'koi': case 'sword':
      turn(c, id, 0, 0, clamp(r * 2.09, 33, 63), bob * .15, kind !== 'sword')
      if (w.union === 'thunder') sweep(c, 'volts', 4, 0, bob * .14, size * 1.84, size * 1.33, .89)
      if (evo && !light) sparkle(c, 0, -r * .58, 6 + bob * 2, '#ffefa0')
      break
    case 'quill':
      turn(c, evo ? 'peacock' : 'quill', 0, 0, evo ? 52 : 35, (evo ? 0 : -2.4) + bob * .15)
      break
    case 'feather':
      turn(c, id, 0, 0, clamp(size, 30, 43), Math.PI / 4 + bob * .12)
      break
    case 'top': case 'marble': case 'horseshoe': case 'pinwheel':
      if (!light && kind !== 'pinwheel') {
        flash(c, kind === 'marble' || kind === 'horseshoe' ? 'plasma' : 'corona',
          0, 0, size * .71, .63, age * 8, .85 + bob * .13)
      }
      turn(c, id, 0, 0, size, age * 11 * (b.turn < 0 ? -1 : 1))
      break
    case 'moth':
      c.scale(1, .48 + .52 * Math.abs(Math.sin(age * 14)))
      turn(c, id, 0, 0, size * 1.25, Math.PI / 2)
      break
    case 'kite':
      turn(c, id, 0, 0, size * 1.1, 1.29 + bob * .18)
      break
    case 'sakura':
      turn(c, id, 0, 0, size, age * 2.8)
      if (!light && b.heal) sparkle(c, 0, -size * .4, 6 + bob, '#b5ffb3')
      break
    case 'ribbon':
      turn(c, 'silkBow', -size * .34, 0, size * 1.72, bob * .15)
      if (evo) sparkle(c, 0, 0, 7, '#fff9ae')
      break
    case 'pod':
      fleck(c, 'seed', 0, 0, size * .31, 0)
      break
    case 'nib': case 'bamboo':
      turn(c, kind === 'nib' ? 'inkNib' : 'blowDart', -7, 0, size * 1.74, bob * .08)
      break
    case 'dragon':
      turn(c, id, 0, 0, size * 1.12, evo ? bob * .15 : Math.PI / 2 + bob * .15)
      break
    case 'crane':
      if (!evo && !w.shadow) turn(c, 'paperDart', -5, 0, 43, bob * .14)
      else turn(c, id, 0, 0, size, bob * .16, true)
      break
    case 'sunbird':
      turn(c, id, 0, 0, size, bob * .16, true)
      break
    case 'iceWolf':
      turn(c, id, 0, 0, size, .43 + bob * .08)
      break
    default:
      turn(c, id, 0, 0, size, bob * .17 - angle)
  }
  if (b.crowned && !light) {
    sparkle(c, 0, -size * .47, 6 + bob, '#fff3a4')
    sparkle(c, -size * .46, size * .13, 4 - bob, '#fffde2')
  }
}

export function projectile(c, b, light, dense) {
  const { kind, angle, x, y, age } = b
  const fade = Math.min(1, (1 - age / b.life) * 5, .36 + age * 6.5)
  const needle = kind === 'needle'
  if (kind === 'buddy' || needle) {
    if (!light) sweep(c, needle ? 'silk' : 'solar', x, y, angle, Math.min(49, b.speed * age), 17, fade * .76)
    flash(c, needle ? 'starlight' : 'glint', x, y, 18, fade, angle, needle ? 1.6 : 1)
    return
  }
  c.save()
  if (dense) {
    c.globalAlpha *= fade * (light ? .54 : .76)
    c.translate(x, y)
    c.rotate(angle)
    if (kind === 'paw') fastClaw(c, b)
    else {
      c.scale(.8, .8)
      head(c, b, true)
    }
    c.restore()
    return
  }
  c.globalAlpha *= fade
  if (kind !== 'paw') wake(c, b, light)
  c.translate(x, y)
  c.rotate(angle)
  if (kind === 'paw') claw(c, b, light)
  else head(c, b, light)
  c.restore()
}

const falling = {
  ...expansionTable(pack => pack.effects.falling),
  brush: 'ink', tea: 'leaves', jelly: 'pearlMist', anchor: 'surf', shuttle: 'plume',
  blossomFan: 'petals', pinwheel: 'petals', dice: 'dust', loaf: 'solar', drum: 'rake'
}

function pool(c, z, source, light) {
  const { x, y, r, life, w } = z
  const tea = source === 'tea', jelly = source === 'jelly' || pools[source] === 'foam'
  const material = tea ? 'leaf' : jelly ? 'bubble' : 'ember'
  const opacity = Math.min(1, life * 9) * (.73 + Math.sin(life * 4) * .11)
  const color = weapons[source].color
  circle(c, x, y, r * .94, color + '21')
  flash(c, tea ? 'mint' : jelly ? 'foam' : 'blaze', x, y, r * 1.08, opacity, life * .68)
  if (jelly) flash(c, 'plasma', x, y, r * .87, .5, -life * 1.14)
  if (!light) for (let i = 0; i < 7; i++) {
    const t = (life * 1.1 + i * .311) % 1
    const a = i * 2.4 + life * .57
    fleck(c, material, x + Math.cos(a) * r * .64, y + Math.sin(a) * r * .63 - t * 33,
      1 + (1 - t) * 6, a + t)
  }
  if (!tea || w.evolved) {
    turn(c, w.evolved ? evolvedIcon(source) : source, x, y, clamp(r * .52, 34, 61), .12 * Math.cos(life * 5))
  }
}

// Preserve each pool's footprint. Repeated casts share an icon, and their
// tint weakens with overlap so the ground and enemy warnings stay visible.
export function fields(c, pools, light) {
  if (pools.length <= (light ? 2 : 4)) {
    for (const z of pools) pool(c, z, z.source || z.w.id, light)
    return
  }
  const groups = new Map()
  for (const z of pools) {
    const source = z.source || z.w.id
    if (!groups.has(source)) groups.set(source, [])
    groups.get(source).push(z)
  }
  for (const [source, zones] of groups) {
    const color = weapons[source].color
    c.globalAlpha = Math.min(.69, 1.35 / Math.sqrt(zones.length))
    for (const { x, y, r } of zones) ripple(c, x, y, r, color, true)
    c.globalAlpha = 1
    const centers = []
    for (const z of zones) {
      const { x, y, life, w, r } = z
      if (centers.some(pt => (pt.x - x) ** 2 + (pt.y - y) ** 2 < Math.max(90, r * .75) ** 2)) continue
      centers.push(z)
      if (!light) {
        const phase = life % 1
        c.globalAlpha = 1 - phase
        ripple(c, x, y, 22 + phase * 51, color)
        c.globalAlpha = 1
      }
      turn(c, w.evolved ? evolvedIcon(source) : source, x, y, 36, .12 * Math.cos(life * 5))
    }
  }
}

export function area(c, z, light) {
  const { x, y, r, w, kind } = z
  if (kind === 'echo') return
  const star = kind === 'star'
  const source = star ? 'star' : z.source || w.id
  const t = z.wait / z.delay
  const sx = star ? x + 108 : z.fromX, sy = star ? y - 236 : z.fromY
  const arc = star ? 0 : 94
  const px = x + (sx - x) * t, py = y + (sy - y) * t - 4 * t * (1 - t) * arc
  const a = Math.atan2(y - sy + 4 * (1 - 2 * t) * arc, x - sx)
  const id = unionIcons[w.union] || (w.scroll ? evolvedIcon('scroll') : w.evolved ? evolvedIcon(source) : source)
  // Sample the same parabola at a slightly earlier instant. At the top
  // of a lob the tail stays below the head as it turns back down.
  const prev = Math.min(1, t + (star ? .44 : .19))
  const dx = px - x - (sx - x) * prev
  const dy = py - y - (sy - y) * prev + 4 * prev * (1 - prev) * arc
  const length = Math.min(star ? 123 : 97, Math.hypot(dx, dy))
  const texture = star ? w.evolved || w.union === 'festival' ? 'rainbow' : 'lunar' : falling[source] || 'flame'
  if (length > 3) sweep(c, texture, px, py, Math.atan2(dy, dx), length, star ? 53 : 39, light ? .52 : .91)
  if (!light && source === 'shuttle') {
    flash(c, 'plume', x, y, r * .48, .53 * (1 - t), t * TAU)
  }
  if (star) {
    flash(c, 'starlight', px, py, 38, .8, t)
    turn(c, id, px, py, 33, t * TAU)
  } else if (kind === 'tea' || kind === 'pool' || source === 'loaf' || source === 'anchor') {
    turn(c, id, px, py, source === 'loaf' || source === 'anchor' ? 56 : 34, t * 1.4)
  } else {
    const size = kind === 'ember' ? 19 : 36
    turn(c, id, px, py, size, source === 'dice' ? t * TAU : a + .83)
  }
}

export function satellite(c, pt, w, g, light) {
  const a = Math.atan2(pt.y - g.p.y, pt.x - g.p.x)
  const dist = Math.hypot(pt.x - g.p.x, pt.y - g.p.y)
  const ice = w.id === 'ice'
  const direction = dist > 120 || !ice ? -1 : 1
  const id = w.evolved ? evolvedIcon(w.id) : w.id
  if (!light) {
    // The outer crown counter-rotates. Put debris on the same circular
    // orbit as the crystal or crane, clear of the player's silhouette.
    const sweepAngle = Math.min(.85, 77 / dist)
    sweep(c, ice ? 'frost' : w.evolved ? 'flame' : 'plume', pt.x, pt.y,
      a + direction * (Math.PI - sweepAngle) / 2, dist * sweepAngle, ice ? 32 : 23, .66)
    for (let i = 0; i < 3; i++) {
      const t = (i / 3 + g.motionTime * 2) % 1
      const phi = a - direction * sweepAngle * t
      const radius = dist + Math.sin(11 * a + i) * 12 * t
      fleck(c, ice ? 'ice' : 'paper', g.p.x + radius * Math.cos(phi), g.p.y + radius * Math.sin(phi),
        6 * (1 - t) + 1, phi + t * 4)
    }
  }
  if (ice) {
    glow(c, pt.x, pt.y, 32, '#46dbff')
    turn(c, id, pt.x, pt.y, 33, g.motionTime * 2.3)
    sparkle(c, pt.x - 5, pt.y - 6, 5 + 3 * Math.sin(g.motionTime * 6 + a), '#f4ffff')
  } else turn(c, id, pt.x, pt.y, 35, Math.sin(g.motionTime * 7 + a) * .21, pt.x > g.p.x)
}
