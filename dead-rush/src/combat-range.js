// Bridge coordinates are in metres. Combat advances in fixed seconds.
export const EDGE = 5.65
export const STEP = 1 / 60
export const clamp = (a, lo, hi) => Math.min(hi, Math.max(lo, a))

// Both distances run along the bridge, measured from the defending line.
// Give skills clearance for a target whose front edge a shot can already hit.
export const shotReach=22.8
export const bossDepth=1.2
export const skillReach=shotReach+bossDepth
export const ringDepth=19.2, ringOffset=5.48, ringWidth=1.65

export function skillTarget(m) {
  return m.hp>0 && !m.pod && !m.emerge && m.s>0 && m.s<=skillReach
}
