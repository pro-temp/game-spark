import { images } from './widgets.js'
import { TAU, weapons, evolvedIcon, clamp } from './data.js'
import { glow, circle, turn, sparkle } from './scenery.js'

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

function streak(c, length, width, offset, tint) {
  c.fillStyle = tint
  c.beginPath()
  c.moveTo(4, 0)
  c.quadraticCurveTo(-length * .2, offset - width, -length, offset)
  c.quadraticCurveTo(-length * .26, offset + width, 4, 0)
  c.fill()
}

// The line follows the actual bounce history. A straight ribbon would cut
// through the target at each rebound.
function thread(c, b) {
  const points = b.trail
  if (!points.length) return
  c.beginPath()
  c.moveTo(points[0], points[1])
  const rounded = b.kind !== 'yarn' && !b.rebound
  for (let i = 2; i < points.length; i += 2) {
    const px = points[i], py = points[i + 1]
    if (rounded && i + 2 < points.length) {
      c.quadraticCurveTo(px, py, (px + points[i + 2]) / 2, (py + points[i + 3]) / 2)
    } else c.lineTo(px, py)
  }
  c.lineTo(b.x, b.y)
  c.lineJoin = 'round'
  c.lineWidth = b.crowned || b.ricochet ? 9 : 6
  c.strokeStyle = b.crowned ? '#57ffe44f' : b.ricochet ? '#ffe89740' : '#480e3566'
  c.stroke()
  c.lineWidth = 3.7
  c.strokeStyle = b.w.shadow ? '#a688ff' : b.w.evolved ? '#ffb233' : weapons[b.kind].color
  c.stroke()
  c.lineWidth = 1.2
  c.strokeStyle = b.crowned ? '#fffad7' : '#fff0c4'
  c.stroke()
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

function wake(c, age, r, length, tint) {
  for (const side of [-1, 1]) {
    const off = r * side * (.84 + Math.sin(age * 14) * .22)
    streak(c, length * 1.24, 5, off, tint + '91')
    const t = (1 + age * 5 + side * .25) % 1
    circle(c, -length * t, Math.sin(age * 8) * 8 + off, 1.7 + 3 * t, '#78c4ff59', '#c4fbffbb', 1.1)
  }
}

export function projectile(c, b, light) {
  const { kind, w, angle, x, y, age, r } = b
  const fraction = age / b.life
  const evo = w && w.evolved
  const fade = Math.min(1, (1 - fraction) * 5, .24 + age * 5.2)
  if (kind === 'buddy' || kind === 'needle') {
    flash(c, kind === 'needle' ? 'starlight' : 'glint', x, y, 17, .9, angle, kind === 'needle' ? 2.1 : 1)
    return
  }
  if (kind === 'paw') {
    const spin = angle - .2 + .26 * Math.sin(age * 11)
    const size = r * (.96 + .51 * Math.min(1, age * 8))
    if (evo) {
      flash(c, 'fire', x - Math.cos(angle) * size * .39, y - Math.sin(angle) * size * .39, size * 1.18, fade * .84, angle)
    }
    flash(c, 'slash', x, y, size, (evo ? .57 : .93) * fade, spin)
    if (!light) {
      c.save()
      c.globalAlpha = fade
      c.translate(x, y)
      c.rotate(angle)
      clawMarks(c, size, age, evo)
      for (let i = 0; i < 7; i++) {
        const t = (i / 7 + age * 3) % 1
        const off = Math.sin(i * 11) * r
        sparkle(c, r * (.44 - t * 2.5) - off * .38, off, (1 - t) * 5 + 1, i % 2 ? '#ffe971' : '#fff7ce')
      }
      c.restore()
    }
    return
  }
  const tint = w.shadow ? '#b684ff' : weapons[kind].color
  // Merged weapons share damage credit, but each projectile keeps its art.
  const id = w.shadow ? 'shade-' + kind : evo ? evolvedIcon(kind) : kind
  c.save()
  c.globalAlpha = fade
  if (b.trail.length && !light) thread(c, b)
  if (b.ricochet) sparkle(c, x, y, r * (1.4 + .2 * Math.sin(age * 23)), '#fff4ada9')
  if (kind === 'yarn') {
    glow(c, x, y, r * 2.2, tint)
    if (w.union === 'loom' && !light) flash(c, 'swirl', x, y, r * 1.85, .75, -age * 6)
    turn(c, id, x, y, Math.min(44, r * 1.75), age * 12)
    if (evo) flash(c, 'fire', x, y, r * 1.18, .69, age * 13)
  } else {
    c.translate(x, y)
    c.rotate(angle)
    const length = Math.min(95, b.speed * age)
    if (!light) {
      streak(c, length, r * .81, 0, tint + '3b')
      streak(c, length * .93, r * .23, 0, '#fffde79c')
      if (kind === 'fish' || b.crowned) wake(c, age, r, length, b.crowned ? tint : '#8cdffb')
    }
    if (b.crowned) {
      glow(c, 0, 0, r * 2.1, tint)
      turn(c, id, 0, 0, clamp(r * 1.65, 24, 48), Math.sin(age * 16) * .22)
      if (!light) sparkle(c, .4 * r, -.6 * r, 5.8, '#fff6a9')
    } else if (b.turn || b.sway || b.seek || b.rebound) {
      const spin = b.turn || b.rebound ? age * 11 : Math.sin(age * 13) * .26
      glow(c, 0, 0, r * 1.72, tint)
      turn(c, id, 0, 0, clamp(r * 1.62, 23, 52), spin)
      if (!light && (evo || b.turn)) flash(c, 'swirl', 0, 0, r * 1.39, .59, spin)
    } else if (kind === 'fish') {
      turn(c, id, 0, 0, r * 1.98, Math.sin(age * 18) * .12, true)
      if (w.union === 'thunder') flash(c, 'shatter', -r * .45, 0, r * 1.45, .76, age * 7)
      flash(c, 'breeze', 0, 0, r * 1.52, .82)
    } else if (kind === 'feather') {
      turn(c, id, 0, 0, 24, Math.PI / 4)
      flash(c, 'breeze', -4, 0, r * 1.27, .74, 0, 1.22)
    } else {
      turn(c, id, 0, 0, 26, .17 * Math.sin(age * 29), true)
      flash(c, evo ? 'fire' : 'glint', 0, 0, 22, .71, 0, 1.4)
    }
  }
  c.restore()
}

export function area(c, z, light) {
  const { x, y, r, w, kind } = z
  const source = kind === 'star' ? 'star' : z.source || w.id
  const color = weapons[source].color
  if (kind === 'pool' && z.wait <= 0) {
    circle(c, x, y, r * .92, color + '27', color + '97', 1.6)
    flash(c, source === 'jelly' ? 'swirl' : 'fire', x, y, r, .45, z.life)
    if (!light) for (let i = 0; i < 7; i++) {
      const h = (z.life * 1.23 + i * .311) % 1
      const a = i * 2.4 + z.life * .73
      const x0 = x + Math.cos(a) * r * .73, y0 = y + Math.sin(a) * r * .68 - h * 29
      if (source === 'jelly') circle(c, x0, y0, 1 + 5 * h, '#9ce6fe39', '#faf1fca1', 1)
      else sparkle(c, x0, y0, 5 - 4 * h, '#ffec9cbb')
    }
    turn(c, w.evolved ? evolvedIcon(source) : source, x, y, 38, Math.sin(z.life * 6) * .14)
    return
  }
  if (kind === 'tea' && z.wait <= 0) {
    const alpha = Math.min(1, z.life * 7, .73 + Math.sin(z.life * 4) * .16)
    circle(c, x, y, r * .94, '#3db56432')
    flash(c, 'swirl', x, y, r * 1.21, alpha, z.life * .96)
    if (w.evolved) turn(c, 'evo-tea', x, y, r * .49, .09 * Math.cos(z.life * 5))
    if (!light) {
      for (let i = 0; i < 9; i++) {
        const a = z.life + TAU * i / 9, h = (z.life * 1.3 + i * .73) % 1
        sparkle(c, x + Math.cos(a) * r * .68, y + Math.sin(a) * r * .68 - h * 40,
          4 * (1 - h), '#f0fc8d')
      }
    }
    return
  }
  if (kind === 'echo') return
  const t = z.wait / z.delay
  const star = kind === 'star'
  const sx = star ? x + 108 : z.fromX, sy = star ? y - 236 : z.fromY
  const arc = star ? 0 : 94
  const px = x + (sx - x) * t, py = y + (sy - y) * t - 4 * t * (1 - t) * arc
  const a = Math.atan2(y - sy + 4 * (1 - 2 * t) * arc, x - sx)
  if (source === 'shuttle' && !light) {
    const radius = (1 - t) * r * .8
    c.save()
    c.translate(x, y)
    c.rotate(t * 1.7)
    c.globalAlpha = .3 + .4 * (1 - t)
    for (let i = 0; i < 4; i++) {
      c.rotate(TAU / 4)
      c.beginPath()
      c.arc(0, 0, radius, .17, 1.16)
      c.strokeStyle = color
      c.lineWidth = 2.1
      c.stroke()
    }
    c.restore()
  }
  c.save()
  c.translate(px, py)
  c.rotate(a)
  if (!light) {
    streak(c, star ? 122 : 61, 20, 0, color + 'a2')
    streak(c, star ? 89 : 44, 8, 0, '#ffe6a8')
  }
  const id = w.scroll ? evolvedIcon('scroll') : w.evolved ? evolvedIcon(source) : source
  if (star) {
    if (w.union === 'festival' && !light) flash(c, 'glint', -20, 0, 36, .83, t, 1.82)
    flash(c, 'starlight', 0, 0, 51, 1, t)
    turn(c, id, 0, 0, 27, t * TAU)
  } else if (source === 'shuttle') {
    flash(c, 'breeze', -9, 0, 35, .83, 0, 1.25)
    turn(c, id, 0, 0, 34, .67)
  } else if (kind === 'tea') {
    glow(c, 0, 0, 26, color)
    turn(c, id, 0, 0, 29, -a + t * 2)
  } else {
    flash(c, 'fire', -13, 0, 23, .85)
    turn(c, id, 0, 0, kind === 'ember' ? 18 : 36, .86)
  }
  c.restore()
}

export function satellite(c, pt, w, g, light) {
  const a = Math.atan2(pt.y - g.p.y, pt.x - g.p.x)
  const dist = Math.hypot(pt.x - g.p.x, pt.y - g.p.y)
  const ice = w.id === 'ice'
  const angle = dist > 120 || !ice ? -1 : 1
  if (!light) {
    c.save()
    c.translate(g.p.x, g.p.y)
    c.rotate(a)
    c.fillStyle = ice ? '#89f7ff64' : '#ffe6ae7d'
    c.beginPath()
    c.arc(0, 0, dist, -.74 * angle, 0, angle < 0)
    c.lineTo(dist + 11, 0)
    c.quadraticCurveTo(dist, -dist * .48 * angle, Math.cos(.74) * dist, -Math.sin(.74) * dist * angle)
    c.fill()
    c.restore()
  }
  const id = w.evolved ? evolvedIcon(w.id) : w.id
  if (ice) {
    glow(c, pt.x, pt.y, 34, '#46dbff')
    turn(c, id, pt.x, pt.y, 31, g.time * 2.3)
    sparkle(c, pt.x - 5, pt.y - 6, 5 + 3 * Math.sin(g.time * 6 + a), '#f4ffff')
  } else turn(c, id, pt.x, pt.y, 35, Math.sin(g.time * 7 + a) * .21, pt.x > g.p.x)
}
