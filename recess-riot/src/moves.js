// Wind-up, duration, reach, lane tolerance, damage, push, launch speed, step.
const moves = {
  jab:   [4,13,82,30,9,2,0,6],
  cross: [4,14,87,32,10,2,0,7],
  hook:  [5,16,81,36,12,3,0,10],
  head:  [6,21,77,37,17,6,4,15],
  kick:  [7,20,85,33,17,3,0,10],
  boot:  [7,22,94,35,19,5,3,15],
  crush: [11,29,86,48,28,8,6,17],
  upper: [7,26,76,41,22,3,12,12],
  slide: [6,22,89,36,14,6,4,29],
  stomp: [6,15,57,30,14,3,3,0],
  dash:  [4,19,94,34,19,8,6,36],
  spin:  [5,34,82,38,8,2,0,36],
  air:   [4,15,88,35,13,4,4,12],
  dive:  [5,21,89,42,21,7,5,23],
  toss:  [9,22,0,0,25,10,7,7],
  dunk:  [9,21,0,0,30,5,4,4],
  shot:  [6,17,0,0,0,0,0,0],
  nova:  [9,31,146,83,36,10,11,0],
}

export function makeMove(id) {
  const [hit,duration,range,lane,damage,push,lift,step] = moves[id]
  return { id, hit, duration, range, lane, damage, push, lift, step, time:0 }
}

export function chooseMove(f, button, y) {
  if (f.carry) return 'toss'
  if (f.grab) return button === 'heavy' ? 'toss' : 'dunk'
  if (f.h > 0) return button === 'heavy' ? 'dive' : 'air'
  if (button === 'both') return f.rush ? 'nova' : 'upper'
  if (f.run) return button === 'heavy' ? 'spin' : 'dash'
  if (button === 'heavy' && y>0) return 'slide'
  const last = f.chain > 0 ? f.lastMove : ''
  if (button === 'light') {
    const next = { jab:'cross', cross:'hook', hook:'head', kick:'hook', boot:'upper' }
    return next[last] || 'jab'
  }
  const next = { jab:'boot', cross:'upper', hook:'crush', head:'crush', kick:'boot', boot:'crush', upper:'crush' }
  return next[last] || 'kick'
}
