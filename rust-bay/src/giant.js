import { Color, Group, TorusGeometry } from 'three'
import { Shapes } from './shapes.js'
import { regalia } from './regalia.js'
import { paint } from './surface.js'
import { clamp, TAU } from './harbor.js'

const flesh = 0xb78b6d, sun = 0xd9b397, bruise = 0x87594c, scar = 0x714336
const lead = 0x3d3d42, rust = 0x774229, iron = 0x302923, steel = 0x756457
const denim = 0x3e4349, seam = 0x262632, boots = 0x3d312b
const sides = [-1,1], halfPi = Math.PI/2
const link = new TorusGeometry(1,0.252,6,12)
const white = new Color(0xffffff)

function muscle(m,x,y,z,w,h,d,roll,pitch=0,color=flesh) {
  m.ball(color,x,y,z,w,h,d,pitch,0,roll)
}

function trunk() {
  const m = new Shapes()
  m.loft(flesh,[
    [-0.018,0.212,0.169,0,bruise],[0.138,0.226,0.177,0.007],
    [0.237,0.231,0.182,0.009],[0.316,0.281,0.197],
    [0.397,0.332,0.212,0.004],[0.475,0.393,0.231,-0.013,bruise],
    [0.577,0.449,0.216,-0.017],[0.652,0.412,0.204,-0.028,sun],
    [0.733,0.277,0.186,-0.044],[0.781,0.143,0.14,-0.028,bruise]
  ],24,0.051)
  for (const s of sides) {
    // Pectorals, trapezius, shoulder blades, rib cage and rectus abdominis.
    muscle(m,0.173*s,0.532,0.161,0.349,0.233,0.211,s*0.156,-0.24)
    muscle(m,0.261*s,0.646,-0.021,0.431,0.237,0.363,-s*0.36,0,sun)
    muscle(m,0.205*s,0.526,-0.169,0.358,0.389,0.201,-s*0.25,0.2,bruise)
    muscle(m,0.129*s,0.64,-0.178,0.203,0.344,0.183,-s*0.38,-0.15)
    muscle(m,0.236*s,0.368,0.023,0.19,0.388,0.319,-s*0.41)
    muscle(m,0.183*s,0.228,0.099,0.141,0.309,0.145,-s*0.32,-0.126,bruise)
    m.rod(bruise,s*0.059,0.628,0.172,s*0.342,0.655,0.148,0.024,0.64)
    for (let i=0; i<3; i++) {
      muscle(m,s*(0.067+i*0.009),0.177+i*0.097,0.163+i*0.013,
        0.129+i*0.019,0.114,0.093,s*0.12,0,s>0 ? flesh : 0xaa8066)
      muscle(m,s*(0.21+i*0.037),0.282+i*0.056,0.122,
        0.141,0.055,0.078,s*0.46,-0.23,0xa6775e)
    }
    m.rod(flesh,s*0.146,0.629,0.044,s*0.073,0.796,0.118,0.101,0.91,12)
  }
  // Torn work harness with a broken buckle across one shoulder.
  m.box(0x443227,-0.291,0.61,0.216,0.103,0.354,0.057,0.29,0.214,0.173)
  m.box(boots,-0.33,0.752,0,0.113,0.071,0.392,0.129,0.076,-0.316)
  m.box(iron,-0.292,0.572,-0.216,0.112,0.414,0.063,-0.335,-0.296,-0.254)
  m.box(steel,-0.293,0.564,0.247,0.129,0.089,0.032,0.19,0.097,0.131)
  m.box(iron,-0.291,0.565,0.269,0.087,0.055,0.012,0.19,0.097,0.131)
  for (let j=0;j<5;j++) {
    const a=0.016*j
    m.rod(scar,0.17+a,0.457,0.244,0.176+a,0.613,0.236,0.016,0.13,5)
  }
  return m
}

function skull() {
  const m = new Shapes()
  m.loft(flesh,[
    [-0.116,0.079,0.071,0.017,scar],[-0.09,0.103,0.111,-0.009,bruise],
    [-0.035,0.13,0.146,0.007],[0.007,0.125,0.137,0.011,scar],
    [0.053,0.132,0.153,0.016,sun],[0.114,0.126,0.14,-0.004],
    [0.153,0.091,0.117,-0.007,sun],[0.177,0.054,0.066,-0.013],[0.182,0.012,0.013]
  ],20,0.061)
  for (const s of sides) {
    muscle(m,0.129*s,-0.004,0.012,0.052,0.114,0.056,0.15*s,0,bruise)
    muscle(m,0.081*s,-0.045,0.107,0.109,0.076,0.113,s*0.151)
    muscle(m,0.063*s,0,0.137,0.099,0.054,0.059,s*0.281,0,0x281e1e)
    muscle(m,0.052*s,-0.004,0.162,0.032,0.016,0.017,0.078*s,0,0xffdb83)
    muscle(m,0.067*s,0.038,0.153,0.134,0.059,0.069,s*0.366,0,bruise)
    muscle(m,0.068*s,0.057,0.146,0.148,0.047,0.065,s*0.39)
  }
  m.rod(bruise,0,-0.049,0.176,0,0.058,0.153,0.037,0.639,10)
  m.ball(0x2d1715,0,-0.112,0.132,0.168,0.149,0.074)
  for (let i = -4; i <= 4; i++) m.tube(0xe5cba0,i*0.016,-0.074,0.173-0.001*i*i,0.008,0.031+(i%2)*0.008,1.25,6)
  return m
}

function jaw() {
  const m = new Shapes()
  m.loft(bruise,[[-0.121,0.046,0.035,0.081,scar],[-0.099,0.077,0.061,0.077],
    [-0.054,0.089,0.074,0.065,0xc99872],[-0.036,0.087,0.048,0.062]])
  for (const s of sides) m.rod(flesh,s*0.064,-0.071,0.083,s*0.092,0.037,-0.008,0.039,1.23)
  for (let i=-3; i<=3; i++) m.tube(0xdab58c,i*0.016,-0.031,0.118-0.0016*i*i,0.009,0.029,0.738,6)
  return m
}

function upperArm(s) {
  const m = new Shapes()
  m.loft(flesh,[[-0.513,0.114,0.116,0,bruise],[-0.447,0.118,0.137,0],
    [-0.351,0.143,0.154],[-0.265,0.153,0.17],[-0.173,0.14,0.171],
    [-0.077,0.181,0.19],[0.025,0.184,0.204,0,sun],[0.12,0.141,0.147],[0.172,0.063,0.071]
  ],17,0.063)
  muscle(m,s*0.055,-0.276,0.106,0.203,0.347,0.195,-0.195*s,0.079)
  muscle(m,s*0.05,-0.224,-0.111,0.233,0.394,0.184,-0.134*s,0.164,bruise)
  muscle(m,s*0.061,0.019,0.013,0.322,0.322,0.428,-0.33*s,0.08,0xbe9575)
  for (let i = 0;i < 6;i++) {
    const u = Math.sin(7*i)*0.068
    m.rock(i%2 ? 0x793f31 : 0x5b382e,s*(0.178+u*0.36),0.034+u,(i-2.5)*0.049,
      0.099+u*0.65,0.138+u*0.86,0.091,0.28*i,0,s*0.37)
  }
  return m
}

function forearm(s) {
  const m = new Shapes()
  m.loft(flesh,[
    [-0.548,0.096,0.103,0,bruise],[-0.488,0.123,0.133],
    [-0.393,0.125,0.143,-0.003],[-0.29,0.173,0.171,0.003],
    [-0.216,0.181,0.193,0,sun],[-0.127,0.169,0.174],[-0.042,0.139,0.142,0,bruise],
    [0.037,0.129,0.125],[0.083,0.061,0.082]
  ],17,0.065)
  muscle(m,s*0.058,-0.232,0.053,0.249,0.413,0.223,0.182*s,0.05)
  m.tube(iron,0,-0.422,0,0.157,0.168,1.08,18)
  for (const y of [-0.497,-0.337]) m.tube(steel,0,y,0,0.172,0.027,1,18)
  if (s === 1) {
    for (let j=0;j<14;j++) {
      const a = j*TAU/14
      m.add(link,j%3 ? lead : rust,0.196*Math.sin(a),-0.41+0.052*Math.sin(a*2),0.196*Math.cos(a),
        0.069,0.054,0.06,j%2 ? halfPi : 0,a,0.26)
    }
  } else {
    for (let i=0;i<3;i++) m.tube(i%2 ? rust : lead,0,-0.389-i*0.036,0,0.18,0.026,1,12,0,0.3*i,-0.1)
  }
  return m
}

function fist(s) {
  const m = new Shapes()
  m.loft(bruise,[
    [-0.238,0.103,0.083,0.027],[-0.21,0.137,0.109,0.011,flesh],
    [-0.086,0.159,0.124,0.012],[-0.018,0.112,0.113,0,flesh],[0.054,0.089,0.084]
  ],14,0.039)
  for (let j=0;j<4;j++) {
    const x = (j-1.5)*0.076
    m.rod(flesh,x,-0.117,0.094,x,-0.234,0.074,0.049,0.867,8)
    m.rod(bruise,x,-0.234,0.074,x,-0.245,-0.016,0.043,0.931,8)
    m.ball(0xbb8e74,x,-0.139,0.119,0.081,0.093,0.06)
  }
  m.rod(flesh,-s*0.129,-0.067,-0.002,-s*0.143,-0.172,-0.049,0.058)
  m.rod(bruise,-s*0.143,-0.172,-0.049,-s*0.037,-0.216,-0.089,0.047)
  return m
}

function belt() {
  const m = new Shapes()
  m.loft(denim,[[-0.134,0.237,0.16,0,seam],[0.011,0.279,0.196],[0.144,0.242,0.188]],18,0.061)
  m.loft(boots,[[0.059,0.276,0.203],[0.139,0.265,0.197]],18)
  m.box(steel,0,0.091,0.198,0.142,0.084,0.029)
  for (const s of sides) {
    m.box(lead,s*0.241,0.02,-0.044,0.129,0.213,0.272,0,s*0.14,0)
    m.box(steel,s*0.296,0.061,-0.04,0.038,0.066,0.232,0,s*0.14,0)
  }
  return m
}

function thigh(s) {
  const m = new Shapes()
  m.loft(denim,[[-0.475,0.106,0.119,0,seam],[-0.405,0.132,0.149],[-0.361,0.128,0.139,0,lead],
    [-0.321,0.146,0.161],[-0.239,0.16,0.171],[-0.128,0.165,0.183],
    [-0.081,0.154,0.19,-0.019,seam],[0.037,0.131,0.153],[0.087,0.108,0.108]
  ],14,0.091)
  m.box(lead,s*0.135,-0.241,0,0.092,0.227,0.206,0,0,s*0.098)
  m.box(0x525051,s*0.169,-0.187,0,0.052,0.072,0.238,0,0,s*0.098)
  return m
}

function lowerLeg() {
  return new Shapes().loft(denim,[
    [-0.437,0.089,0.111,0,iron],[-0.31,0.103,0.119,0,boots],[-0.244,0.109,0.139,0,iron],
    [-0.19,0.117,0.137,-0.011,boots],[-0.165,0.131,0.149,-0.017,seam],
    [-0.088,0.137,0.14],[-0.041,0.119,0.143,0,lead],[0.031,0.124,0.139],[0.076,0.081,0.076]
  ],14,0.053).shell(seam,0,0,0.123,0.187,0.227,0.122)
}

function shoe() {
  return new Shapes().loft(boots,[
    [-0.126,0.099,0.187,0.068,iron],[-0.093,0.114,0.211,0.078,iron],
    [-0.041,0.121,0.211,0.078,boots],[0.024,0.111,0.179,0.056],[0.073,0.097,0.115,0,iron]
  ],12)
}

function limb(skin,parent,shape,x,y,z) {
  const part = shape.mesh(parent,skin)
  part.position.set(x,y,z)
  return part
}

function ease(t) {
  t = clamp(t,0,1)
  return t*t*(3-2*t)
}

export class Giant {
  constructor(scene) {
    this.root = new Group()
    this.root.scale.setScalar(2.72)
    scene.add(this.root)
    const skin = paint('giant')
    this.skin = skin
    this.armor = paint()
    this.variants = new Map()
    this.belt = limb(skin,this.root,belt(),0,0,0)
    this.body = limb(skin,this.belt,trunk(),0,0,0)
    this.head = limb(skin,this.body,skull(),0,0.793,0.173)
    this.jaw = limb(skin,this.head,jaw(),0,-0.062,0.046)
    this.sides = sides.map(s => {
      const shoulder = limb(skin,this.body,upperArm(s),s*0.435,0.551,0.013)
      const elbow = limb(skin,shoulder,forearm(s),0,-0.481,0)
      const hand = limb(skin,elbow,fist(s),0,-0.523,0)
      const leg = limb(skin,this.belt,thigh(s),s*0.138,0,0)
      const knee = limb(skin,leg,lowerLeg(),0,-0.434,0)
      const foot = limb(skin,knee,shoe(),0,-0.428,0)
      return {s,shoulder,elbow,hand,leg,knee,foot}
    })
    this.shackle = sides.map((s,i) => {
      const m = new Shapes()
      m.add(link,steel,0,0,0,0.113,0.084,0.089,0,halfPi*i,halfPi)
      return limb(skin,i ? this.belt : this.sides[1].elbow,m,0,0,0)
    })
    this.chains = this.shackle.map(first => {
      const list = [first]
      for (let i=0;i<4;i++) {
        const piece = new Shapes()
        piece.add(link,i%2 ? iron : steel,0,-0.059,0,0.063,0.097,0.081,0,i%2 ? 0 : halfPi,0)
        list.push(limb(skin,list[i],piece,0,-0.116,0))
      }
      return list
    })
    this.shackle[0].position.set(0.196,-0.408,0)
    this.shackle[1].position.set(-0.271,0.087,0.069)
  }

  select(index,hue) {
    this.accent = new Color(hue)
    this.tone = new Color([0xfff5ee,0xffc39c,0xa2b9e1,0x9cdaff,0xffe8b3,0xbfe8a1,0xbf7966,0xc8bbfb,0xfabf8d,0x94e4eb,0xffd097,0xccbbff][index])
    if (!this.variants.has(index)) this.variants.set(index,regalia(this,index,this.armor))
    for (const [key,pieces] of this.variants) for (const piece of pieces) piece.visible=key===index
  }

  draw(g,time,shade,finish) {
    const b = g.boss
    this.root.visible = !!b
    if (!b) return
    const progress = clamp(b.clock/b.period,0,1)
    const leap = b.phase === 'leap', wind = b.phase === 'aim' ? ease(progress) : 0
    const recovery = b.phase === 'recover' ? 1-ease((progress-0.18)*1.47) : 0
    const storm = b.phase === 'storm' ? ease(progress*2.5) : 0
    const run = b.phase === 'hunt'
    const swing = run ? Math.sin(b.stride) : 0
    const crouch = wind*0.34 + recovery*0.428 + (leap ? 0.23*Math.sin(Math.PI*progress) : 0)
    const crash = leap ? ease((progress-0.53)/0.47) : 0
    const armsUp = wind + (leap ? 1-crash : 0) + storm
    const strike = recovery+crash
    const fallen = g.outcome === 'won' ? ease(finish*1.84) : 0
    const height = 0.916 - crouch + (run ? 0.053*Math.cos(b.stride*2) : Math.sin(time*5)*0.012)
    this.root.position.set(b.x,b.y,b.z)
    this.root.rotation.y = b.yaw
    this.belt.position.y = height*(1-fallen)+0.248*fallen
    this.belt.rotation.x = -1.513*fallen
    this.body.rotation.set(0.262 + 0.16*wind + 0.579*strike - 0.24*armsUp, swing*0.136,0.061*swing)
    this.head.rotation.set(-0.146-0.16*armsUp-0.36*strike, -0.137*swing,Math.sin(time*3.6)*0.041)
    this.jaw.rotation.x = 0.013 + 0.062*Math.cos(time*7.46) + 0.44*armsUp
    for (const {s,shoulder,elbow,hand,leg,knee,foot} of this.sides) {
      const phase = s*swing
      const raised = run ? Math.max(0,-s*Math.cos(b.stride)) : 0
      const ankle = height-0.129-0.19*raised-(leap ? (s>0 ? 0.216 : 0.04) : 0)
      const stride = phase*0.298 + s*(leap ? 0.258 : 0.069)
      const pitch = Math.atan2(stride,ankle)
      const bend = Math.acos(clamp(Math.hypot(ankle,stride)/0.862,0,1))
      leg.rotation.set(-pitch-bend,0,s*(0.152+0.105*wind))
      knee.rotation.x = 2*bend
      foot.rotation.set(pitch-bend+raised*0.521,s*0.135,-s*0.142)
      shoulder.rotation.set(-0.398+0.581*phase-2.28*armsUp-0.69*strike,
        -0.12*s, s*(0.349+0.264*armsUp+0.211*fallen))
      elbow.rotation.x = -0.448-0.25*phase-0.28*armsUp + 0.096*strike
      hand.rotation.set(0.104,0.16*s,-0.071*s)
    }
    this.shackle[0].rotation.x = -0.69*this.sides[1].shoulder.rotation.x-0.24
    for (const [i,chain] of this.chains.entries()) {
      for (let j=1;j<chain.length;j++) {
        chain[j].rotation.x = 0.147*Math.sin(time*5-j*0.59+i)+0.064*armsUp
        chain[j].rotation.z = (i ? -1 : 1)*(0.07+0.12*Math.cos(time*6-j*0.54))
      }
    }
    this.skin.color.copy(this.tone).lerp(white,b.flash*6).multiplyScalar(1.22)
    this.skin.emissive.copy(this.accent).multiplyScalar(0.037*armsUp+b.flash*0.78)
    this.armor.emissive.copy(this.accent).multiplyScalar(0.176*armsUp+b.flash)
    shade(b.x,b.z,2.86+b.y*0.196)
  }
}
