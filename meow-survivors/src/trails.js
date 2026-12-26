import { images } from './widgets.js'
import { STEP, TAU, WAKE_TICKS, clamp } from './data.js'
import { circle, glow, sparkle, turn } from './scenery.js'

// Black-backed art has its leading edge on the right. Drawing from that
// point keeps the sprite attached to a moving head as its wake grows.
export function sweep(c, image, x, y, angle, length, width, opacity) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.globalAlpha *= opacity
  c.globalCompositeOperation = 'lighter'
  c.drawImage(images[image], -.93 * length, -.5 * width, length, width)
  c.restore()
}

// Texture, maximum travel, cross section, loose material. Sizes are in
// world units so an effect remains the same size on either side of a zoom.
const wakes = {
  jadeLance: ['leaves', 107, 32, 'leaf'], galeFan: ['plume', 95, 41, 'down'],
  trailStar: ['solar', 90, 41, 'spark'], lunaClaw: ['lunar', 122, 52, 'scale'],
  feather: ['plume', 87, 36, 'down'], fish: ['surf', 111, 60, 'bubble'],
  crane: ['plume', 63, 26, 'paper'], kite: ['silk', 82, 33, 'bow'],
  top: ['solar', 68, 35, 'spark'], bamboo: ['leaves', 88, 30, 'leaf'],
  emberLamp: ['flame', 79, 43, 'ember'], sakura: ['petals', 72, 54, 'petal'],
  marble: ['pearlMist', 72, 39, 'glint'], ribbon: ['silk', 111, 48, 'spark'],
  parasol: ['petals', 73, 40, 'petal'], nib: ['ink', 106, 44, 'ink'],
  pinwheel: ['petals', 70, 46, 'leaf'], pod: ['leaves', 57, 27, 'seed'],
  horseshoe: ['volts', 92, 42, 'spark'], nacre: ['pearlMist', 79, 48, 'pearl'],
  dragon: ['dragonfire', 116, 61, 'ember'], moth: ['dust', 86, 56, 'scale'],
  quill: ['plume', 90, 33, 'ink'], koi: ['surf', 92, 47, 'bubble'],
  sword: ['surf', 136, 46, 'bubble'], puff: ['pearlMist', 63, 31, 'bubble'],
  jelly: ['plasma', 74, 38, 'bubble'], octo: ['pearlMist', 73, 37, 'bubble'],
  eel: ['volts', 86, 34, 'bubble'], sunbird: ['flame', 84, 42, 'ember'],
  iceWolf: ['frost', 115, 60, 'ice']
}
const evolved = {
  jadeLance: ['leaves', 136, 49, 'glint'], galeFan: ['surf', 105, 53, 'down'],
  trailStar: ['rainbow', 96, 44, 'spark'], lunaClaw: ['lunar', 139, 67, 'glint'],
  feather: ['plume', 100, 46, 'eye'], crane: ['flame', 79, 42, 'paper'],
  kite: ['plume', 94, 46, 'down'], top: ['volts', 94, 43, 'ember'],
  marble: ['lunar', 100, 47, 'glint'], quill: ['plume', 99, 45, 'eye'],
  parasol: ['lunar', 92, 41, 'scale']
}

// A crowd can scatter hundreds of chips in one frame. Rasterize each
// silhouette once, including the facets, rim light and specular highlight.
const fragments = new Map()
export function fleck(c, kind, x, y, r, spin) {
  if (!fragments.has(kind)) {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 48
    const brush = canvas.getContext('2d')
    brush.setTransform(16, 0, 0, 16, 24, 24)
    paintFragment(brush, kind)
    fragments.set(kind, canvas)
  }
  const chip = fragments.get(kind)
  if (kind === 'bubble' || kind === 'pearl' || kind === 'ink' || kind === 'seed' ||
      kind === 'spark' || kind === 'scale' || kind === 'glint') {
    c.drawImage(chip, x - 1.5 * r, y - 1.5 * r, 3 * r, 3 * r)
  } else {
    c.save()
    c.translate(x, y)
    c.rotate(spin)
    c.drawImage(chip, -1.5 * r, -1.5 * r, 3 * r, 3 * r)
    c.restore()
  }
}

function paintFragment(c, kind) {
  if (kind === 'bubble' || kind === 'pearl') {
    circle(c, 0, 0, 1, kind === 'pearl' ? '#eda8f1ae' : '#56dfff55', '#c1f7ff', .24)
    circle(c, -.31, -.32, .3, '#fffaf0')
    return
  }
  if (kind === 'ink' || kind === 'seed') {
    const ink = kind === 'ink'
    const color = c.createRadialGradient(-.38, -.4, .11, -.12, -.2, 1.23)
    color.addColorStop(0, ink ? '#b696ff' : '#e6ff96')
    color.addColorStop(.48, ink ? '#614add' : '#99df36')
    color.addColorStop(1, ink ? '#311381' : '#30923b')
    circle(c, 0, 0, 1, color, ink ? '#9d92ff' : '#d8ff83', .17)
    circle(c, -.3, -.3, .24, '#eaffff')
    return
  }
  if (kind === 'spark' || kind === 'scale' || kind === 'glint') {
    sparkle(c, 0, 0, 1, kind === 'spark' ? '#ffe786' : kind === 'scale' ? '#f6aaff' : '#c8fbff')
    return
  }
  c.beginPath()
  if (kind === 'petal') {
    c.moveTo(-1, 0)
    c.bezierCurveTo(-.3, -1, .92, -.84, 1, -.25)
    c.lineTo(.63, -.04)
    c.lineTo(1, .15)
    c.bezierCurveTo(.95, .72, -.26, .87, -1, 0)
    c.fillStyle = '#ff92bf'
    c.fill()
    c.fillStyle = '#ffe4e6'
    c.beginPath()
    c.ellipse(-.25, -.24, .5, .15, -.35, 0, TAU)
  } else if (kind === 'bow') {
    c.moveTo(-1, -.64)
    c.quadraticCurveTo(-1.43, 0, -1, .64)
    c.lineTo(1, -.64)
    c.quadraticCurveTo(1.43, 0, 1, .64)
    c.fillStyle = '#ff83bf'
    c.fill()
    circle(c, 0, 0, .34, '#fff198')
  } else if (kind === 'ice' || kind === 'paper') {
    const paper = kind === 'paper'
    c.moveTo(-1, 0)
    c.lineTo(.25, -.53)
    c.lineTo(1, 0)
    c.lineTo(paper ? -.61 : -.14, .63)
    c.fillStyle = paper ? '#fff0bd' : '#7beaff'
    c.fill()
    c.beginPath()
    c.moveTo(-1, 0)
    c.lineTo(.25, -.53)
    c.lineTo(1, 0)
    c.fillStyle = paper ? '#ff9271' : '#e2ffff'
  } else {
    c.moveTo(-1.4, 0)
    c.quadraticCurveTo(.1, -.8, 1, -.13)
    c.quadraticCurveTo(.64, .79, -1.4, 0)
    c.fillStyle = kind === 'leaf' ? '#abef52' : kind === 'ember' ? '#ff963c' : '#7dfbe9'
    c.fill()
    if (kind === 'eye') circle(c, .38, 0, .39, '#1f5bbb', '#ffdb52', .15)
    c.beginPath()
    c.moveTo(-1.35, 0)
    c.lineTo(.58, -.15)
    c.lineTo(-.06, .08)
    c.fillStyle = '#fffac6'
  }
  c.fill()
}

function yarn(c, b, light) {
  const p = b.trail
  if (!p.length) return
  const texture = b.w.shadow ? 'darkWool' : b.w.evolved ? 'spikedWool' : 'wool'
  const dx = b.x - p[0], dy = b.y - p[1]
  const length = Math.min(light ? 49 : 98, Math.hypot(dx, dy))
  if (length < b.r * .63) return
  const flutter = Math.sin(b.age * 16) * .13
  const width = Math.min(length * .67, 58)
  c.save()
  c.translate(b.x, b.y)
  c.rotate(Math.atan2(dy, dx) + flutter)
  c.drawImage(images[texture], -length, -width * .54, length, width)
  if (!light && b.w.evolved) {
    sparkle(c, -length * .46, -width * .18, 4 + 9 * flutter, '#ffef9d')
  }
  c.restore()
}

export function wake(c, b, light) {
  const { x, y, w, kind, age, angle, trail } = b
  if (kind === 'yarn') {
    yarn(c, b, light)
    return
  }
  if (b.rebound && !trail.length) return
  const style = w.evolved && evolved[kind] || wakes[kind]
  const [image, reach, width, material] = style
  const ticks = Math.round(age / STEP)
  const stride = b.speed * STEP
  const count = trail.length ? trail.length / 2 : Math.min(ticks, WAKE_TICKS)
  const scale = clamp(.69 + b.r * .018, .87, 1.36)
  const steps = Math.min(count, Math.ceil(reach * scale / stride))
  // Aim the painted wake down the most recent chord. Detached particles
  // follow the individual simulation points even as a seeker changes course.
  const start = trail.length - 2 * steps
  const dx = trail.length ? x - trail[start] : Math.cos(angle) * stride * steps
  const dy = trail.length ? y - trail[start + 1] : Math.sin(angle) * stride * steps
  const length = Math.hypot(dx, dy)
  if (length < 6) return
  const direction = Math.atan2(dy, dx)
  const pulse = 1 + .09 * Math.sin(23 * age + angle)
  const size = width * scale * pulse * Math.min(1, .4 + length / 61)
  sweep(c, image, x, y, direction, length, size, light ? .43 : .83)
  if (light) return
  // Leave fragments at their emission point instead of scrolling a row of
  // dots with the head. Older fragments drift, tumble, then dissolve.
  const alpha = c.globalAlpha
  for (let back = ticks % 3 + 1; back <= count; back += 3) {
    const k = trail.length - back * 2
    const t = back / WAKE_TICKS
    const px = trail.length ? trail[k] : x - Math.cos(angle) * stride * back
    const py = trail.length ? trail[k + 1] : y - Math.sin(angle) * stride * back
    const seed = px * .071 + py * .093 + (ticks - back) * 3.37
    const spread = Math.sin(seed) * t * size * .56
    const drift = material === 'bubble' || material === 'ember' ? -16 : 13
    const r = (4.8 + 2.2 * Math.cos(seed)) * scale * (1 - .53 * t)
    c.globalAlpha = alpha * Math.sin(t * Math.PI)
    fleck(c, w.shadow && back % 2 ? 'scale' : material, px - Math.sin(direction) * spread, py + Math.cos(direction) * spread + drift * t * t,
      r, direction + seed + t * 3)
  }
  c.globalAlpha = alpha
}

export function knots(c, g, w, light) {
  // Each placed bow is a future muzzle. Both flowing ends show on the
  // evolved model, which fires forward and backward when the cat stops.
  const a = Math.atan2(g.p.dy, g.p.dx)
  for (let i = 0; i < w.laid.length; i++) {
    const pt = w.laid[i]
    const flutter = Math.sin(g.motionTime * 9 - i) * .16
    if (!light) {
      const angle = a + flutter
      sweep(c, 'silk', pt.x, pt.y, angle, 43, 25, .71)
      if (w.evolved) sweep(c, 'silk', pt.x, pt.y, angle + Math.PI, 43, 25, .71)
      glow(c, pt.x, pt.y, 27, '#ff5182')
    }
    turn(c, 'evo-ribbon', pt.x, pt.y, 28, flutter)
    sparkle(c, pt.x, pt.y, 3.6 + 5 * flutter, '#fff7bb')
  }
}
