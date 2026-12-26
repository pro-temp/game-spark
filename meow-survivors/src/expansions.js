// Entries declare { id, gear }. A save opts into the shared upgrade pool
// independently of the pack's own progress and suspended runs.
export const expansions = []

export const mixesGear = (save, id) => Object.hasOwn(save.expansions, id) && save.expansions[id].enabled === true

export function disabledGear(save) {
  return new Set(expansions.filter(pack => !mixesGear(save, pack.id)).flatMap(pack => pack.gear))
}
