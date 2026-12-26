export const random = (a, b) => a + Math.random() * (b - a)

// Independent streams ensure that a draw, a critical hit, or a visit to the
// range cannot change the next offer, weapon rotation or final encounter.
export function draw(run,key='loot') {
  run[key]=(Math.imul(run[key],1664525)+1013904223)>>>0
  return run[key]/4294967296
}
export const supplyRandom=g=>g.run?draw(g.run,'supplies'):Math.random()
