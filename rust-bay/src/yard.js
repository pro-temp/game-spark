import {
  CanvasTexture, Color, Mesh, MeshLambertMaterial, PlaneGeometry,
  ShaderMaterial, SRGBColorSpace, TextureLoader
} from 'three'
import yard from '../assets/yard.webp'
import dock from '../assets/dock.webp'
import storm from '../assets/storm.webp'
import floe from '../assets/floe.webp'
import dunes from '../assets/dunes.webp'
import delta from '../assets/delta.webp'
import caldera from '../assets/caldera.webp'
import carrier from '../assets/carrier.webp'
import { deck,fort } from './forts.js'
import { region } from './regions.js'
import { Shapes } from './shapes.js'
import { paint } from './surface.js'
import { BREACH, randomStream, TAU } from './harbor.js'

const rust = 0xb75935, steel = 0x617985, steelDark = 0x324652, safety = 0xffb42a
const cement = 0xa19783, cream = 0xffebc2, rubber = 0x282d3a
const sides = [-1, 1]
const halfPi = Math.PI / 2

export function canvasMap(w, h, paint) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  paint(canvas.getContext('2d'), w, h)
  const map = new CanvasTexture(canvas)
  map.colorSpace = SRGBColorSpace
  map.anisotropy = 4
  return map
}

export function flat(parent, material, w, h, x, y, z) {
  const mesh = new Mesh(new PlaneGeometry(w, h), material)
  mesh.rotation.x = -halfPi
  mesh.position.set(x, y, z)
  parent.add(mesh)
  return mesh
}

// Old planks backed with galvanised sheet and leaning concrete barricades.
// The first panel on each side is lifted out when its gun is assembled.
function wallPanel(m, rng, side, i) {
  const width = i === 0 ? 2.31 : 1.867
  const start = BREACH + (i ? 2.31 + (i-1)*1.867 : 0)
  const x = side*(start+width/2)
  const h = 1.25+rng()*0.238
  const count = i ? 13 : 16
  const wood = [0x9c8470,0x705547,0x967d68,0x81654f,0xa68966,0xbfa78a,0x735950]
  const sheet = [0x7a8382,0x906251,0x63696b,0x858e91,0x918b7e,0x68777d][i]
  const pick = items => items[Math.floor(rng()*items.length)]
  m.at(x,0,0)
  for (const y of [0.47,h-0.176]) {
    m.box(0x47372d,0,y,-0.072,width,0.118,0.107,0,0,rng()*0.024)
    m.box(0x513d2e,0,y,0.035,width,0.084,0.097)
  }
  for (let j=0;j<count;j++) {
    const u = width*((j+0.5)/count-0.5)
    const size = h+rng()*0.13-0.071
    m.box(pick(wood),u,size/2,0.07,width/count*0.94,size,0.053,0.012*rng(),0.061*rng(),(rng()-0.5)*0.029)
    m.box(0x574037,u+0.031,size-0.119,0.099,0.007,0.117,0.007,0,0,0.039)
    m.rod(0x473f39,u,h-0.18,0.086,u,h-0.18,0.106,0.009,1.2,5)
  }
  for (const s of sides) {
    const k = (width/2-0.042)*s
    m.box(0x493d33,k,h/2,0,0.093,h+0.12,0.229)
    m.box(0x876545,k,h/2,0.089,0.105,h+0.113,0.082)
    m.box(0x726b5b,k,h+0.024,0.15,0.109,0.036,0.045)
    m.rod(0x635345,k,h-0.2,0.169,k,h+0.164,0.065,0.013)
  }
  m.rod(0x676253,-width/2,h+0.111,0.024,width/2,h+0.077,0.03,0.009)
  for (let j=0;j<12;j++) {
    const u = width*(j/12-0.474)
    m.rod(0x5a5148,u-0.028,h+0.052,0.06,u+0.028,h+0.148,0.013,0.009,0.17,4)
  }
  if (i%3!==2) {
    const w = width*(0.63+rng()*0.31)
    const offset = (rng()-0.5)*(width-w)
    const high = 0.636 + rng()*0.408
    m.at(x+offset,high/2+0.102,0.157,rng()*0.024,-0.092,(rng()-0.5)*0.087)
    m.box(sheet,0,0,0,w,high,0.038)
    for (let j=0;j<18;j++) {
      const u = w*((j+0.5)/18-0.5)
      m.box(j%5 ? sheet : 0x7c6861,u,0,0.026,0.037,high,0.034)
      if (rng()<0.57) {
        const drip = high*rng()*0.63
        m.box(0x734732,u,high/2-drip/2,0.046,0.012,drip,0.006)
      }
    }
  }
  const length = width*0.64
  m.at(x+side*width*0.138,0,0.329,(rng()-0.5)*0.074)
  m.box(0x726a5a,0,0.091,0,length,0.183,0.362)
  m.box(0x968e82,0,0.339,-0.052,length,0.492,0.184,-0.313)
  m.box(0xa39d91,0,0.596,-0.118,length,0.178,0.143)
  for (const s of sides) {
    m.box(0x493d30,s*length*0.325,0.041,0.168,0.112,0.083,0.049)
    m.box(0x76695c,s*length*0.273,0.576,-0.04,0.067,0.019,0.028)
  }
  if (i%2===0) {
    m.at(x-side*width*0.325,0.392,0.387,0.027,-0.36,0.071*side)
    m.box(0x716862,0,0,0,0.794,0.864,0.043)
    for (let j=0;j<9;j++) m.box(j%4===0 ? 0x80583e : 0x78716d,0.091*j-0.361,0,0.031,0.039,0.857,0.042)
  }
}

function container(m, x, y, z, yaw, color) {
  m.at(x, y, z, yaw)
  m.box(color, 0, 1.15, 0, 5.65, 2.3, 2.29)
  for (const s of sides) {
    for (let i = 0; i < 15; i++) {
      const a = i * 0.372 - 2.601
      m.box(color, a, 1.15, s * 1.133, 0.187, 2.23, 0.171)
      if (s > 0) m.box(color, a, 2.295, 0, 0.186, 0.092, 2.29)
    }
    for (const q of sides) {
      m.box(steelDark, 2.8 * s, 1.183, q * 1.136, 0.104, 2.42, 0.144)
      m.box(steel, 2.848 * s, 1.15, q * 0.52, 0.04, 2.3, 0.078)
    }
    m.box(color, 0, 2.255, s * 1.161, 5.64, 0.118, 0.115)
    m.box(cream, -1.75, 1.446, s * 1.222, 0.51, 0.526, 0.018)
    m.box(safety, -1.75, 0.999, s * 1.222, 0.51, 0.218, 0.018)
  }
}

function barrel(m, x, z, color, roll = 0) {
  m.at(x, roll ? 0.345 : 0.487, z, 0.37, roll)
  m.tube(color, 0, 0, 0, 0.32, 0.971, 1, 12)
  for (const h of [-0.47, -0.218, 0.218, 0.47]) m.tube(steelDark, 0, h, 0, 0.34, 0.044, 1, 12)
  m.tube(cream, 0, 0, 0, 0.323, 0.206, 1, 12)
  m.tube(steel, 0.162, 0.497, 0, 0.063, 0.034)
}

function truck(m, x, z, yaw) {
  m.at(x, 0, z, yaw, 0.04, -0.043)
  m.shell(0x9f5a30, 0, 0.611, 0, 1.976, 0.603, 4.123)
  m.shell(0xe79029, 0, 0.914, 1.423, 2.017, 0.357, 1.323)
  m.shell(steelDark, 0, 1.264, 0.264, 1.842, 0.932, 1.731, -0.115)
  m.shell(0xefb13d, 0, 1.752, 0.145, 1.934, 0.206, 1.569)
  m.box(rubber, 0, 1.358, 1.135, 1.583, 0.59, 0.046, -0.211)
  m.box(rubber, 0, 0.858, -1.4, 1.743, 0.146, 1.431)
  m.box(0xd68323, 0, 1.031, -2, 1.948, 0.281, 0.138)
  m.box(steelDark, 0, 0.526, 2.105, 2.077, 0.23, 0.21)
  m.box(rubber, 0, 0.841, 2.093, 0.807, 0.35, 0.054)
  for (let i = 0; i < 3; i++) m.box(steel, 0, 0.735 + 0.113*i, 2.133, 0.731, 0.031, 0.033)
  m.box(0x648797, 0, 1.426, 1.172, 1.462, 0.414, 0.023, -0.211)
  m.box(steelDark, 0, 1.858, -0.109, 1.187, 0.081, 0.209)
  m.box(cream, 0, 1.907, -0.109, 1.047, 0.052, 0.17)
  m.box(steelDark, 0, 1.033, -0.639, 1.67, 1.134, 0.104)
  m.box(steel, 0, 1.309, -0.71, 1.48, 0.395, 0.06)
  m.shell(0x67533d, -0.29, 1.114, -1.25, 0.766, 0.541, 0.831)
  m.box(0x987346, -0.29, 1.397, -1.25, 0.746, 0.057, 0.803)
  m.tube(rubber, 0.407, 1.037, -1.391, 0.39, 0.274, 1, 12)
  m.tube(steel, 0.407, 1.181, -1.391, 0.217, 0.036, 1, 10)
  for (const s of sides) {
    m.box(0xb06b30, s * 0.921, 1.367, 0.79, 0.098, 0.717, 0.095, -0.183)
    m.box(0xe5a139, s * 0.91, 1.381, -0.439, 0.108, 0.769, 0.16)
    m.box(steelDark, s * 1.025, 1.278, 0.788, 0.162, 0.218, 0.163)
    m.box(cream, s * 0.289, 1.092, 1.648, 0.178, 0.019, 0.706)
    m.box(0xc9321f, s * 0.791, 0.841, -2.095, 0.244, 0.208, 0.042)
    m.box(cream, s * 0.674, 0.877, 2.088, 0.473, 0.225, 0.06)
    m.box(0xda8932, s * 0.914, 1.014, -1.396, 0.204, 0.39, 1.464)
    m.box(0xe79e38, s * 0.932, 0.961, 0.128, 0.127, 0.344, 1.65)
    for (const q of sides) {
      m.tube(rubber, s * 0.901, 0.423, q * 1.301, 0.439, 0.345, 1, 12, 0, 0, halfPi)
      m.tube(steel, s * 1.08, 0.423, q * 1.301, 0.23, 0.031, 1, 8, 0, 0, halfPi)
      m.tube(steelDark, s * 1.104, 0.423, q * 1.301, 0.116, 0.045, 1, 6, 0, 0, halfPi)
    }
  }
}

function wreck(m,x,z,rot) {
  const paint = 0xbca375, ash = 0x3d352f, grime = 0x765135, chrome = 0x958f7d
  m.at(x,-0.047,z,rot,0.067,-0.071)
  m.box(ash,0,0.284,0,1.539,0.314,3.772)
  m.shell(paint,0,0.61,0,1.689,0.501,3.957)
  m.box(ash,0,0.822,-0.137,1.536,0.15,2.04)
  m.box(ash,0,0.751,1.366,1.411,0.142,0.943)
  m.box(grime,-0.27,0.863,1.491,0.804,0.097,0.826,-0.073)
  m.box(paint,0.204,0.893,1.421,0.951,0.049,1.001,0.173,-0.032,-0.113)
  m.box(0x252829,0,0.569,1.983,0.871,0.241,0.061)
  for (let i=0;i<4;i++) m.box(chrome,0,0.501+i*0.047,2.018,0.838,0.022,0.031)
  m.box(chrome,0,0.371,2.023,1.741,0.13,0.143,0.029,0.079,-0.035)
  m.shell(ash,0,1.341,-0.177,1.463,0.092,1.358,-0.029,0.023,-0.04)
  m.shell(paint,-0.068,1.367,-0.206,1.36,0.063,1.219,-0.018,0.041,-0.047)
  m.box(0x495050,0,1.059,0.719,1.281,0.707,0.055,-0.763)
  m.box(0x322f2d,0,1.047,-1.066,1.319,0.672,0.055,0.733)
  for (const s of sides) {
    m.rod(paint,s*0.688,1.324,0.467,s*0.719,0.827,0.987,0.056,1.173,6)
    m.rod(grime,s*0.692,1.324,-0.819,s*0.74,0.859,-1.294,0.08)
    m.rod(ash,s*0.709,0.832,-0.149,s*0.707,1.321,-0.139,0.041)
    m.box(0x3e3430,s*0.521,1.015,0.082,0.417,0.443,0.133,-0.153)
    m.box(0x292725,s*0.491,1.234,0.03,0.222,0.182,0.119,-0.153)
    m.box(ash,s*0.84,0.533,-0.152,0.039,0.039,3.499)
    m.box(0x7b3620,s*0.636,0.632,-1.959,0.351,0.148,0.062)
    m.box(s<0 ? chrome : ash,s*0.643,0.659,1.963,0.321,0.148,0.069)
    m.box(grime,s*0.739,0.806,0.71,0.199,0.137,0.32)
    for (const a of sides) {
      m.tube(0x251f1c,s*0.773,0.323,a*1.26,0.347,0.283,1,18,0,0,halfPi)
      m.tube(ash,s*0.929,0.323,a*1.26,0.251,0.038,1,12,0,0,halfPi)
      m.tube(chrome,s*0.953,0.323,a*1.26,0.146,0.029,1,12,0,0,halfPi)
    }
    for (let i=0;i<7;i++) {
      const u = Math.sin(i*9.414), v = Math.cos(i*25.91)
      m.rock(i%3 ? grime : ash,u*0.576,1.407-u*0.021,v*0.52-0.259,0.13+0.132*v,0.026,0.25+0.14*u)
      m.rock(i%2 ? grime : ash,s*0.835,0.657-u*0.103,v*1.596,0.044,0.121+0.121*v,0.296+0.213*u)
    }
  }
}

function fir(m,rng,x,z,height) {
  const tones = [0x334b27,0x293f24,0x566039,0x435b2c,0x738143]
  m.at(x,0,z,rng()*TAU,0,0,height)
  m.rod(0x52432f,0,0,0,0,1,0,0.036,0.07,8)
  for (let i=0;i<11;i++) {
    const tier = i/11, y = 0.21 + tier*0.79
    for (let j=0;j<9;j++) {
      const a = (j+rng()*0.71)*TAU/9, dx=Math.sin(a), dz=Math.cos(a)
      const r = (0.282+0.123*rng())*(1-tier)**0.7
      const color = tones[Math.floor(rng()*tones.length)]
      const end = y - 0.084*(1-tier)
      m.rod(color,0,y,0,dx*r,end,dz*r,0.096*(1-tier),0.01,5)
      for (const s of sides) {
        const len = r*(0.51+rng()*0.37)
        const b = a+s*0.137
        m.rod(color,dx*r*0.39,y-0.023,dz*r*0.39,
          Math.sin(b)*len,end+0.061,Math.cos(b)*len,0.049*(1-tier),0.041,4)
      }
    }
  }
}

function port(m) {
  for (const s of sides) {
    m.at(s * 13.9, -0.56, 0)
    m.box(steelDark, 0, 0, 0, 3.913, 1, 31.55)
    for (let i = 0; i < 16; i++) {
      const z = i * 1.98 - 14.83
      m.box(i % 2 === 0 ? cement : 0xb4ab97, -s * 1.532, 0.616, z, 1.034, 0.324, 1.96)
      m.box(i % 2 === 0 ? safety : steelDark, -s * 2.038, 0.807, z, 0.097, 0.075, 1.951)
      if (i % 3 === 0) {
        m.tube(steelDark, -s * 0.623, 0.853, z, 0.228, 0.54, 0.8)
        m.tube(safety, -s * 0.623, 1.164, z, 0.26, 0.141)
      }
    }
    m.at(0, -0.41, 15.984 * s)
    m.box(steelDark, 0, 0, 0, 32.04, 0.817, 0.61)
    for (let j = 0; j < 16; j++) {
      m.box(j % 2 ? cement : 0xae9e87, j * 2 - 15, 0.5, 0, 1.969, 0.312, 0.524)
    }
  }
  container(m, -13.43, 0, -3.52, halfPi, 0x168795)
  container(m, -13.52, 2.39, -3.47, 1.524, 0xcb5631)
  container(m, 13.85, 0, 4.2, halfPi, 0x168895)
  container(m, 13.86, 0, -8.7, halfPi, 0x963a38)
  container(m, -7.6, 0, -14.26, -0.026, 0xc25230)
  container(m, 5.5, 0, -14.66, -0.067, 0x27658c)
  container(m, 9.6, 0, 13.549, 0.03, 0xc15632)
  wreck(m,-11.93,3.57,-0.22)
  truck(m, 12.396, -4.27, 0.267)
  for (const [x, z] of [[9.85, 0.76], [-11.76, -10.85], [7.38, 11.31]]) {
    barrel(m, x, z, 0xbd4b30)
    barrel(m, x + 0.4, z + 0.61, 0xc58039, 1.571)
    barrel(m, x + 0.8, z, steel)
  }
  for (let i = 0; i < 12; i++) {
    m.at(i * 1.965 - 10.815, 0, 12.265)
    m.box(cement, 0, 0.215, 0, 1.92, 0.43, 0.612)
    m.box(steel, 0, 0.473, 0, 1.92, 0.099, 0.667)
    for (let j = -2; j <= 2; j++) m.box(safety, j * 0.36, 0.521, 0, 0.147, 0.02, 0.62, 0, 0.39)
  }
}

// Plant low, uneven clumps on the verges. The breach and the landing pads stay clear.
function verge(m, rng) {
  const colors = [0x86a237, 0x718637, 0xdeaa52, 0xc3b951, 0x779441]
  for (let i = 0; i < 565; i++) {
    const sign = rng() < 0.5 ? -1 : 1
    const x = sign * (4.82 + rng() * 7.6)
    const z = rng() * 26 - 14
    if (Math.abs(x) < 8 && z > 0 && z < 9.6 && rng() < 0.89) continue
    m.at(x, 0, z, TAU * rng())
    const s = 0.063 + rng() * 0.134
    if (rng() < 0.27) {
      m.rock(rng() < 0.5 ? 0x938566 : 0xbcaa83, 0, s * 0.15, 0, s * 1.65, s * 0.77, s * 1.19)
    } else {
      for (let j = 0; j < 4; j++) {
        m.rod(colors[Math.floor(rng() * colors.length)], 0, -0.04, 0, (rng() - 0.5) * 2.4 * s,
          s * (0.5 + rng()), (rng() - 0.5) * 2.4 * s, 0.013 + 0.073 * s, 0, 3)
      }
    }
  }
  for (let i = 0; i < 130; i++) {
    const radius = rng() * 0.069 + 0.016
    const x = (rng() - 0.5) * 12, z = (rng() - 0.5) * 24
    if (z > 0 && Math.abs(x) > 3.35) continue
    m.at(x, 0, z, TAU * rng())
    m.rock(0xbc9968, 0, 0, 0, radius, radius * 0.5, radius * 0.8)
  }
}

function sea(scene) {
  const mat = new ShaderMaterial({
    uniforms: {clock: {value: 0}, tint: {value: new Color()}},
    vertexShader: `
      varying vec2 p;
      void main() {
        p=position.xy;
        gl_Position=projectionMatrix * modelViewMatrix * vec4(position,1.);
      }`,
    fragmentShader: `
      varying vec2 p;
      uniform float clock;
      uniform vec3 tint;
      void main(){
        float d=max(abs(p.x),abs(p.y))-16.;
        vec2 uv = p*vec2(0.9,1.7);
        float a = sin(uv.x*3.2+clock)*sin(uv.y*2.7-clock)+sin(uv.y+sin(uv.x+clock));
        float b = sin(uv.x*2.8+sin(uv.y*1.56+clock*2.1)+clock*0.4);
        float c = cos(uv.y*5.1+b*1.3+a*2.1+clock*1.2);
        float foam = smoothstep(0.51,0.97, a*0.24+c*0.3 -d +0.98);
        float glint = smoothstep(0.92,1., (b+c)*0.5);
        vec3 surf = mix(vec3(0.014,0.133,0.232),vec3(0.036,0.62,0.64),clamp(1.-d*0.113+0.11*a+0.06*c,0.,1.));
        gl_FragColor = vec4((surf+vec3(0.57,0.51,0.42)*foam+glint*0.33)*tint,1.);
        #include <colorspace_fragment>
      }`
  })
  flat(scene, mat, 135, 135, 0, -0.44, 0)
  return mat.uniforms
}

const surfaces=[yard,dock,storm,floe,dunes,delta,caldera,carrier]

// Small silhouettes in the chart never allocate a full game-size texture.
const charts=new Map()
export function surfaceURL(area){
  if(area<surfaces.length)return surfaces[area]
  if(!charts.has(area)){
    const canvas=document.createElement('canvas')
    canvas.width=canvas.height=208
    deck(canvas.getContext('2d'),canvas.width,area)
    charts.set(area,canvas.toDataURL())
  }
  return charts.get(area)
}

export function makeYard(scene, material) {
  const loader = new TextureLoader()
  const maps = []
  // Keep a visible deck until the actual WebP is ready. Re-entering a
  // zone retries a failed texture, without rebuilding its scenery.
  const waiting = canvasMap(1, 1, c => {
    c.fillStyle = '#928878'
    c.fillRect(0, 0, 1, 1)
  })
  const floor = flat(scene, new MeshLambertMaterial({ map: waiting }), 32, 32, 0, 0, 0)
  floor.receiveShadow = true
  const rng = randomStream(209)
  const m = new Shapes()
  port(m)
  const wharf=m.mesh(scene, material)
  const zones=new Map()
  let active
  const fence = new Shapes(), scraped = paint('wall')
  const panels = sides.map(side => {
    for (let i=1;i<5;i++) wallPanel(fence,rng,side,i)
    const start = new Shapes()
    wallPanel(start,rng,side,0)
    return start.mesh(scene,scraped)
  })
  fence.mesh(scene,scraped)
  const plants = new Shapes()
  verge(plants, rng)
  for (const [x,z,h] of [[-11.74,6.81,3.97],[-12.32,8.09,2.62],[-11.81,-8.93,3.78],
    [11.86,8.73,3.17],[11.42,1.28,2.86],[-9.68,11.4,2.93],[-7.97,12.31,2.27]]) {
    fir(plants,rng,x,z,h)
  }
  const grass = plants.mesh(scene, material)
  const ocean = sea(scene)
  return {
    sea: ocean,
    barricades(pads) {
      for (const [i,p] of pads.entries()) panels[i].visible = !p.level || p.build > 0.81
    },
    move(time,motion) {
      if(motion)active.advance(time)
    },
    select(index, light) {
      wharf.visible=index<3
      if(!zones.has(index)){
        if(index<surfaces.length)zones.set(index,region(scene,material,index))
        else{
          maps[index]=canvasMap(1536,1536,(c,w)=>deck(c,w,index))
          zones.set(index,fort(scene,material,index))
        }
      }
      active=zones.get(index)
      for (const zone of zones.values())zone.group.visible=zone===active
      scraped.color.setHex([0xffffff,0xffecdc,0xc1cde1,0xabcbdf,0xffddb4,0xbbd0aa,0xbd9f9f,0xa1b4d8,0xd6ad8a,0xa1d7de,0xdce3d1,0xb8bfed][index])
      scraped.color.multiplyScalar(1.36)
      if (!maps[index]) {
        const url = surfaces[index]
        // null marks a prior HTTP failure. A new request for the same URL
        // can otherwise keep receiving the browser's cached 404.
        const retry = maps[index] === null && !url.startsWith('data:')
        const map = loader.load(retry ? url + '?retry=' + Date.now() : url, texture => {
          if (active === zones.get(index)) floor.material.map = texture
        }, undefined, () => { maps[index] = null })
        map.colorSpace = SRGBColorSpace
        map.anisotropy = 8
        maps[index] = map
      }
      floor.material.map = maps[index].image ? maps[index] : waiting
      floor.material.color.set(light.floor)
      ocean.tint.value.set(light.ocean)
      grass.visible = index === 0
    }
  }
}
