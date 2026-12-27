// Durations are seconds. Positions, sizes and speeds use logical canvas units.
export const STEP = 1 / 60
export const WAKE_TICKS = 14
export const TAU = 2 * Math.PI
export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v))
export const distance2 = (a, b) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2
export const bearing = (from, to) => Math.atan2(to.y - from.y, to.x - from.x)
export const offset = (p, angle, r) => ({ x: p.x + Math.cos(angle) * r, y: p.y + Math.sin(angle) * r })
