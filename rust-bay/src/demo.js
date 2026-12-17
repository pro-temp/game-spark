// The lobby demonstration only supplies ground taps to a normal first-sector game.
// Carry its destination separately so a resize cannot interrupt a long crossing.
const taps = new Map([
  [20, [0,3.38]], [133, [-1.2,3]], [211, [-3.03,2.66]],
  [267, [-5.97,1.18]], [332, [-5.97,9]], [452, [-2.4,5.7]],
  [522, [0.43,3.43]], [618, [-0.59,1.11]], [678, [0.96,-0.57]],
  [755, [-1.48,-0.73]], [827, [-3.69,1.44]], [977, [0.8,-1.47]],
  [1064, [-1.57,-3.65]], [1148, [-3.37,-4.95]], [1290, [1.65,-3.47]],
  [1417, [1,1.34]], [1502, [3.69,1.44]], [1632, [0,3]],
  [1720, [-5.97,1.17]], [1816, [-5.97,8]], [1923, [0,1]],
  [2057, [3.54,-3.55]], [2227, [0.7,-1.16]]
])

export class Demonstration {
  constructor() {
    this.x = 0
    this.z = 0
    this.goal = null
  }

  step(game) {
    const next = taps.get(game.tick)
    if (next) this.goal = {x: next[0], z: next[1]}
    const b = game.boss
    if (b && ((b.phase==='aim' && b.clock===0) || (b.phase==='leap' && b.cycle===0 && game.tick===game.sector.time*60+49))) {
      this.goal = {x: game.player.x >= 0 ? -5 : 5, z: 3}
    }
    game.step(this)
  }
}
