import { Group } from 'three'
import { Shapes } from './shapes.js'

const ink = 0x191d24, gun = 0x41474e, steel = 0x78818a, edge = 0xb4bdc2, ivory = 0xe8e6d9
const blue = 0x205392, navy = 0x162e50, blueEdge = 0x4575ab, brass = 0xce9441
const sides = [-1,1], quarter = Math.PI/2

function barrel(m, x, y, z, length) {
  const end = z+length
  m.rod(ink,x,y,z,x,y,end,0.087,0.92,14)
  m.rod(steel,x,y,z,x,y,z+length*0.4,0.123,0.81,16)
  for (let i = 0; i < 4; i++) {
    const a = z+0.09*i
    m.rod(gun,x,y,a,x,y,a+0.042,0.135,1,12)
  }
  m.rod(steel,x,y,end-0.24,x,y,end-0.04,0.104,1,14)
  m.rod(gun,x,y,end-0.12,x,y,end,0.119,1,14)
  m.rod(ink,x,y,end,x,y,end+0.014,0.087,1,14)
}

export function battery(scene, material) {
  const root = new Group()
  const m = new Shapes()
  m.tube(ink,0,0.076,0,1.071,0.152,1,8)
  m.tube(steel,0,0.198,0,1.04,0.105,0.92,8)
  m.tube(navy,0,0.636,0,0.951,0.803,0.76,8)
  m.tube(blue,0,0.642,0,0.929,0.671,0.77,8)
  m.tube(steel,0,1.044,0,0.791,0.099,0.98,8)
  m.tube(ink,0,1.131,0,0.707,0.105,1,28)
  m.tube(edge,0,1.219,0,0.698,0.093,1,28)
  m.tube(gun,0,1.31,0,0.636,0.169,1,28)
  for (let i = 0; i < 8; i++) {
    m.at(0,0,0,i*quarter/2+Math.PI/8)
    m.box(steel,0,0.649,0.782,0.058,0.804,0.097,-0.256)
    m.box(gun,0,0.279,0.926,0.164,0.174,0.127)
    m.tube(ink,0,0.38,0.953,0.042,0.034,1,6)
    if (i%2) {
      for (let j = 0; j < 4; j++) m.box(ink,0.178+j*0.083,0.672,0.707,0.041,0.313,0.078,-0.247,Math.PI/8)
    } else {
      m.box(ink,0,0.239,1.014,0.289,0.478,0.29,-0.313)
      m.box(brass,0,0.36,1.14,0.208,0.063,0.064,-0.313)
    }
  }
  m.mesh(root,material)
  const head = new Shapes()
  head.tube(gun,0,-0.514,0,0.67,0.259,1,24)
  head.box(ink,0,-0.106,-0.018,1.253,0.782,1.188)
  head.box(navy,0,0.02,-0.108,1.297,0.748,1.111)
  head.box(blue,0,0.292,-0.271,1.357,0.328,0.958)
  head.box(blueEdge,0,0.323,0.304,1.359,0.207,0.377,0.503)
  head.box(blue,0,0.356,0.076,1.31,0.231,0.376)
  head.box(steel,0,-0.011,0.45,0.936,0.481,0.265)
  head.box(ink,0,-0.004,0.573,0.796,0.356,0.096)
  head.box(steel,0,-0.051,-0.71,0.954,0.548,0.145)
  for (let i = 0; i < 6; i++) head.box(ink,0,0.10-0.064*i,-0.793,0.819,0.044,0.058,0.319)
  head.box(gun,0,0.5,-0.175,0.581,0.082,0.438)
  head.box(ink,0,0.553,-0.147,0.444,0.115,0.352)
  head.box(0x829fad,0,0.563,0.034,0.267,0.053,0.023)
  for (const s of sides) {
    head.box(steel,s*0.628,0.064,-0.112,0.125,0.803,1.169)
    head.box(blue,s*0.694,-0.056,-0.105,0.127,0.694,0.993)
    head.box(blueEdge,s*0.711,0.257,-0.101,0.124,0.149,0.943)
    head.box(edge,s*0.562,0.431,-0.231,0.105,0.073,0.857)
    head.tube(gun,s*0.775,-0.035,0.028,0.241,0.121,1,16,0,0,quarter)
    head.tube(steel,s*0.852,-0.035,0.028,0.172,0.042,1,16,0,0,quarter)
    head.tube(ink,s*0.881,-0.035,0.028,0.092,0.027,1,6,0,0,quarter)
    for (let j=0;j<4;j++) head.box(ink,s*0.774,0.185,-0.431+j*0.097,0.024,0.114,0.051)
  }
  const swivel = head.mesh(root,material)
  swivel.position.y = 2.02
  const barrels = sides.map(s => {
    const m = new Shapes()
    barrel(m,s*0.19,0,0.56,1.28)
    return m.mesh(swivel,material)
  })
  scene.add(root)
  return {root,swivel,barrels}
}

// Four articulated supports around a gimballed gun. The same machine sits on the supply stack.
export function walker(material) {
  const root = new Group()
  const base = new Shapes()
  base.box(gun,0,1.076,0,1.178,0.446,1.361)
  base.tube(ink,0,1.319,0,0.473,0.21,1,18)
  for (const s of sides) {
    base.box(blue,s*0.498,1.113,0,0.276,0.453,1.407)
    base.box(steel,s*0.458,1.336,0,0.322,0.072,1.237)
    base.box(ink,s*0.402,1.224,-0.678,0.20,0.237,0.115)
  }
  base.mesh(root,material)
  const legs = []
  for (const s of sides) {
    for (const f of sides) {
      const leg = new Shapes()
      leg.rod(steel,0,0,0,s*0.31,-0.19,f*0.32,0.119,1.03,12)
      leg.rod(gun,s*0.31,-0.19,f*0.32,s*0.4,-0.954,f*0.226,0.107,0.78,12)
      leg.box(blue,s*0.355,-0.402,f*0.285,0.298,0.503,0.279,f*0.16,0,s*0.11)
      leg.box(ink,s*0.39,-0.965,f*0.223,0.294,0.157,0.429)
      leg.tube(steel,s*0.361,-0.222,f*0.325,0.156,0.336,1,12,0,0,quarter)
      leg.tube(gun,s*0.537,-0.222,f*0.325,0.118,0.046,1,8,0,0,quarter)
      const joint = leg.mesh(root,material)
      joint.position.set(0.504*s,1.034,0.427*f)
      legs.push({joint,dir:s*f})
    }
  }
  const top = new Shapes()
  top.box(ink,0,0,-0.07,0.934,0.689,1.136)
  top.box(blue,0,0.226,-0.074,1.032,0.328,1.113)
  top.box(steel,0,0.334,-0.081,0.945,0.152,0.937)
  top.box(ink,0,0.439,-0.157,0.559,0.193,0.412)
  top.box(0x7ea6bb,0,0.435,0.061,0.451,0.087,0.039)
  for (const s of sides) {
    top.box(blueEdge,s*0.446,-0.033,0.052,0.172,0.57,0.857)
    top.box(edge,s*0.444,0.062,0.476,0.17,0.2,0.124)
    top.rod(ink,s*0.363,0.3,-0.482,s*0.382,0.899,-0.531,0.019,0.42)
  }
  barrel(top,0,0,0.413,0.81)
  const swivel = top.mesh(root,material)
  swivel.position.y = 1.76
  return {root,swivel,legs}
}

export function magazine() {
  const m = new Shapes()
  m.box(0x4b564d,0,0.235,0,0.996,0.421,0.651)
  m.box(0x232f2c,0,0.475,0,1.047,0.11,0.69)
  m.box(0x757e68,0,0.551,0,0.371,0.048,0.125)
  for (const s of sides) {
    m.box(ink,s*0.358,0.248,0,0.083,0.411,0.661)
    m.box(steel,s*0.358,0.445,0,0.102,0.162,0.704)
    m.box(0x83abbb,0,0.24,s*0.334,0.396,0.146,0.026)
    for (let j = 0; j < 4; j++) {
      const x = j*0.107-0.17
      m.tube(brass,x,0.639,s*0.215,0.041,0.207,1,10)
      m.tube(0x66d4f0,x,0.79,s*0.215,0.037,0.111,0.02,10)
    }
  }
  return m
}

export function container() {
  const m = new Shapes()
  m.box(ivory,0,0.504,0,2.29,0.96,1.812)
  m.box(steel,0,0.091,0,2.32,0.071,1.827)
  m.box(gun,0,0.786,0,2.343,0.079,1.846)
  m.box(0xd6d9d7,0,0.901,0,2.34,0.162,1.842)
  for (const s of sides) {
    m.box(0xa0a6ad,s*1.151,0.447,0,0.028,0.24,0.567)
    m.box(gun,s*1.163,0.471,0,0.045,0.101,0.448)
    m.box(steel,0,0.644,s*0.921,0.361,0.145,0.052)
    m.box(gun,0,0.676,s*0.948,0.24,0.052,0.032)
    m.box(0xf4f4ef,s*0.766,0.481,0,0.096,0.846,1.838)
    m.box(0xe3e4e2,s*0.761,0.992,0,0.085,0.037,1.821)
    for (const q of sides) {
      m.box(steel,s*0.754,0.764,q*0.939,0.166,0.233,0.079)
      m.box(blue,s*0.754,0.779,q*0.989,0.094,0.142,0.046)
      m.box(edge,s*1.061,0.137,q*0.83,0.216,0.213,0.191)
      m.box(0xd4d8da,s*1.119,0.588,q*0.799,0.095,0.599,0.076)
      for (let j = 0; j < 4; j++) m.box(0x666b69,s*1.159,0.594+j*0.039,q*0.583,0.027,0.017,0.234)
    }
  }
  return m
}
