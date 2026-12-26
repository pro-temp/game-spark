// Each patrol has its own captain timetable (minutes), elite cadence
// (seconds), formation cadence and the minute silver chests become common.
// A formation can run on different terrain, including the story routes.
const patrol = (captains, first, elite, wave, silver, style) => ({ captains, first, elite, wave, silver, style })
export const patrols = {
  town: patrol([5, 10, 15, 20, 25, 29], 54, 72, 36, 10, 'ring'),
  harbor: patrol([4, 9, 14, 18, 24, 28], 45, 66, 39, 9, 'flank'),
  ridge: patrol([5, 9, 13, 17, 23, 27], 72, 84, 31, 0, 'climb'),
  rooftop: patrol([4, 8, 14, 19, 25, 28], 48, 71, 34, 8, 'star'),
  market: patrol([6, 10, 14], 65, 69, 45, 5, 'ring'),
  vault: patrol([3, 6, 9, 12, 14], 22, 32, 48, 0, 'flank'),
  relay: patrol([4, 8, 12, 16, 19], 42, 59, 32, 6, 'star'),
  watch: patrol([5, 9, 14, 18], 58, 87, 37, 7, 'ring'),
  cathedral: patrol([3, 7, 11, 15, 19, 24, 28], 39, 57, 32, 0, 'star'),
  orchard: patrol([7, 13, 19], 48, 82, 48, 4, 'orchard'),
  rail: patrol([4, 9, 14, 18], 33, 58, 30, 2, 'rail'),
  lesson: patrol([5, 10, 15, 19], 89, 89, 46, 5, 'ring'),
  winds: patrol([4, 8, 12, 14], 41, 63, 36, 4, 'star'),
  lagoon: patrol([6, 10, 14, 19], 66, 79, 38, 6, 'flank'),
  drums: patrol([3, 6, 9, 12, 15, 18], 46, 54, 28, 3, 'star'),
  maze: patrol([5, 10, 15, 19], 72, 77, 39, 7, 'climb'),
  rush: patrol([], 0, 0, 0, 0, 'rush'),
  drought: patrol([4, 8, 12, 16, 21, 26, 29], 29, 47, 52, 0, 'flank'),
  ascent: patrol([4, 8, 12, 16, 19], 39, 59, 32, 4, 'climb'),
  mosaic: patrol([3, 8, 13, 18, 23, 28], 47, 49, 26, 3, 'star'),
  kiln: patrol([4, 9, 13, 18], 39, 61, 42, 2, 'flank'),
  wheels: patrol([3, 7, 11, 15, 19], 49, 54, 30, 4, 'ring'),
  finale: patrol([], 95, 130, 89, 0, 'star'),
  suite: patrol([4, 8, 13, 19, 24, 29], 45, 68, 39, 5, 'flank'),
  alley: patrol([], 64, 88, 46, 0, 'rail'),
  mistPeak: patrol([5, 11, 17, 23, 28], 42, 54, 38, 0, 'star'),
  abyssDen: patrol([4, 9, 15], 35, 46, 31, 0, 'flank')
}
export const patrolFor = g => g.map.patrol

export function cardTimes(g) {
  if (g.map.hidden) return [Infinity, Infinity]
  if (g.duration >= 1800) return [660, 1260]
  if (g.duration <= 900 || g.challenge === 'ascent' || g.challenge === 'kiln') return [300, 600]
  return [360, 780]
}

export function captainTime(g) {
  if (g.challenge === 'rush') return 1 + g.chapter * 72
  if (g.map.special === 'finale') return [12, 270, 610][g.chapter] || Infinity
  const { captains } = patrolFor(g)
  if (g.chapter >= captains.length) return Infinity
  // Story chapters and legacy checkpoints can have a different duration.
  return 60 * Math.round(captains[g.chapter] * g.duration / (60 * g.map.minutes))
}

export function chestFor(g, elite) {
  if (g.bonus === 'vault') return 'vault'
  const route = patrolFor(g)
  // A single early courier on the town square has a silver box. The
  // following patrols go back to bronze until the regular forge opens.
  const first = elite && !g.stage && g.elapsed >= route.first && g.elapsed < route.first + 1
  return first || g.elapsed >= route.silver * 60 ? 'silver' : 'elite'
}
