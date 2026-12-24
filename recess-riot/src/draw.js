// Original vector cels. Cache only literal outlines, never moving vertices.
export const ink = '#171419'
export const paper = '#fffced'
const paths = new Map()

export function path(c, d, fill = null, edge = ink, width = 1.65) {
  if (!paths.has(d)) paths.set(d, new Path2D(d))
  const p = paths.get(d)
  if (fill) {
    c.fillStyle = fill
    c.fill(p)
  }
  if (edge) {
    c.strokeStyle = edge
    c.lineWidth = width
    c.stroke(p)
  }
}

export function poly(c, points, fill, edge = ink, width = 1.65) {
  c.beginPath()
  c.moveTo(points[0], points[1])
  for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1])
  if (fill) {
    c.closePath()
    c.fillStyle = fill
    c.fill()
  }
  if (edge) {
    c.lineWidth = width
    c.strokeStyle = edge
    c.stroke()
  }
}

export function line(c, points, color = ink, width = 1.45) {
  poly(c, points, null, color, width)
}

export function oval(c, x, y, rx, ry, fill, edge = null, width = 1.5, angle = 0) {
  c.beginPath()
  c.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2)
  if (fill) {
    c.fillStyle = fill
    c.fill()
  }
  if (edge) {
    c.lineWidth = width
    c.strokeStyle = edge
    c.stroke()
  }
}

export function rect(c, x, y, w, h, fill, edge = null, width = 1.5) {
  c.fillStyle = fill
  c.fillRect(x, y, w, h)
  if (edge) {
    c.lineWidth = width
    c.strokeStyle = edge
    c.strokeRect(x, y, w, h)
  }
}

export function at(c, x, y, angle = 0, sx = 1, sy = sx) {
  c.save()
  c.translate(x, y)
  if (angle) c.rotate(angle)
  if (sx !== 1 || sy !== 1) c.scale(sx, sy)
}

export function text(c, value, x, y, size, fill = ink, align = 'center', stroke = null, width = 3) {
  c.font = '900 ' + size + 'px "Trebuchet MS","Microsoft YaHei","PingFang SC",sans-serif'
  c.textAlign = align
  c.textBaseline = 'middle'
  if (stroke) {
    c.strokeStyle = stroke
    c.lineWidth = width
    c.strokeText(value, x, y)
  }
  c.fillStyle = fill
  c.fillText(value, x, y)
}

export function burst(c, x, y, rx, ry, count, color, edge = ink, width = 1.6, rotation = 0) {
  const points = []
  for (let i = 0; i < count * 2; i++) {
    const a = i * Math.PI / count + rotation
    const r = (i % 2 ? .56 : 1) * (.91 + Math.sin(i * 23) * .13)
    points.push(x + Math.cos(a) * rx * r, y + Math.sin(a) * ry * r)
  }
  poly(c, points, color, edge, width)
}

// Repeat the same doodles each time a strip scrolls back into view.
export function random(seed) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return seed / 4294967296
  }
}
