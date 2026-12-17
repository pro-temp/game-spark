import {
  AdditiveBlending, BoxGeometry, Color, Group, MeshBasicMaterial, PlaneGeometry, RingGeometry
} from 'three'
import { Batch, Shapes } from './shapes.js'
import { randomStream, TAU } from './harbor.js'

const pale = new Color(0xddefff), foam = new Color(0xb6f7ff), ember = new Color(0xffb32a)
const tint = new Color(), leaf=new Color(0xc7ff73), grit=new Color(0xffc670), ash=new Color(0xff611e)

// Buoys and a small rescue launch give the shoreline a scale reference when the camera pans.
function boat(scene, material) {
  const m = new Shapes()
  const hull = 0xb84424, cream = 0xffedc9, blue = 0x12344b
  m.shell(hull, 0, 0.21, 0, 2.34, 0.951, 4.859)
  m.shell(cream, 0, 0.491, 0, 2.39, 0.27, 4.91)
  m.shell(hull, 0, 0.682, 0, 2.424, 0.259, 4.899)
  m.shell(blue, 0, 0.744, 0, 2.02, 0.19, 4.525)
  m.shell(0xe59328, 0, 0.53, 2.18, 1.908, 0.53, 1.45)
  m.shell(cream, 0, 1.088, 0, 1.94, 0.899, 2.53)
  m.shell(blue, 0, 1.68, -0.049, 1.812, 0.643, 2.184, -0.102)
  m.shell(cream, 0, 2, -0.133, 2.117, 0.199, 2.435)
  m.box(hull, 0, 2.105, 0.035, 0.369, 0.019, 1.189)
  m.box(hull, 0, 2.106, 0.035, 1.189, 0.019, 0.369)
  m.tube(blue, 0, 2.565, -0.852, 0.052, 1.055)
  m.tube(0xffc959, 0, 3.113, -0.852, 0.126, 0.175)
  for (const s of [-1, 1]) {
    m.box(cream, s * 0.859, 1.727, 0, 0.13, 0.69, 0.136)
    for (let i = -1; i <= 1; i++) {
      m.tube(0x1d2834, s * 1.213, 0.411, i * 1.464, 0.361, 0.208, 1, 10, 0, 0, Math.PI / 2)
      m.tube(0x57616a, s * 1.327, 0.411, i * 1.464, 0.162, 0.034, 1, 10, 0, 0, Math.PI / 2)
    }
  }
  return m.mesh(scene, material)
}

function buoy(parent, material) {
  const m = new Shapes()
  m.tube(0xb93224, 0, 0.105, 0, 0.524, 0.409, 0.77)
  m.tube(0xffe9ba, 0, 0.45, 0, 0.328, 0.284, 0.809)
  m.tube(0xe94c36, 0, 0.76, 0, 0.274, 0.349, 0.5)
  m.tube(0x33485a, 0, 0.993, 0, 0.177, 0.097)
  m.ball(0xffd351, 0, 1.114, 0, 0.212, 0.21, 0.21)
  return m.mesh(parent, material)
}

export class Weather {
  constructor(scene, material) {
    const rng = randomStream(89)
    const particles = new MeshBasicMaterial({
      transparent: true, depthWrite: false, opacity: 0.39, blending: AdditiveBlending
    })
    this.drops = new Batch(scene, new BoxGeometry(), particles, 350, false)
    this.wakes = new Batch(scene, new RingGeometry(0.931, 1, 26), particles, 128, false)
    this.motes = new Batch(scene, new PlaneGeometry(), particles, 350, false)
    this.launch = boat(scene, material)
    this.buoys = new Group()
    scene.add(this.buoys)
    for (let i = 0; i < 14; i++) {
      const b = buoy(this.buoys, material)
      const a = Math.floor(i / 4) * Math.PI / 2
      const x = (i % 4 - 1.5) * 8.903
      const r = 18.9 + rng() * 1.3
      b.position.set(Math.sin(a)*r + Math.cos(a)*x, -0.39, Math.cos(a)*r - Math.sin(a)*x)
    }
    this.field = Array.from({length: 350}, () => ({
      x: rng() * 42 - 21, z: rng() * 40 - 20, speed: 0.69 + 0.61 * rng(),
      phase: rng() * 14, size: 0.57 + rng()
    }))
  }

  draw(g, frame, t, motion) {
    const area=g.sector.area
    const storm=area===2 || area===7 || area===9 || area===11
    const winter=area===3,sand=area===4||area===8
    this.launch.visible=this.buoys.visible=area<4 || area===7 || area===9
    const sway = motion ? Math.sin(t * 1.86) : 0
    this.launch.position.set(-18.49, -0.41 + sway * 0.082, 2.735)
    this.launch.rotation.set(sway * 0.045, Math.PI * 0.937, sway * 0.048)
    if(this.buoys.visible)this.buoys.children.forEach((b, i) => {
      const a = motion ? Math.sin(t * 2.334 + i * 1.77) : 0
      b.position.y = -0.4 + a * 0.091
      b.rotation.z = a * 0.105
      const u = motion ? (i + t * 0.85) % 1 : 0.41
      tint.copy(foam).multiplyScalar(1 - u)
      this.wakes.put(null, tint, b.position.x, -0.426, b.position.z, 0, -Math.PI / 2, 0, 0.56 + u * 0.719)
    })
    if (motion) {
      const total = storm || winter || sand || area===6 ? this.field.length : 110
      for (let i = 0; i < total; i++) {
        const p = this.field[i]
        if (storm) {
          const h = (p.phase + t * p.speed * 14.7) % 9
          const y = 9 - h
          const x = p.x - 0.241 * h
          if (!frame.visible(x, p.z)) continue
          this.drops.put(null, pale, x, y, p.z, 0, 0.05, -0.235, 0.018, 0.661 * p.size, 0.017)
          if (i < 110 && Math.abs(p.x) < 15 && Math.abs(p.z) < 15) {
            const age = h / 9
            tint.copy(foam).multiplyScalar(1 - age)
            this.wakes.put(null, tint, p.x-2.169, 0.043, p.z, 0, -Math.PI/2, 0, 0.078 + age*0.31)
          }
        } else {
          const f = (t * p.speed * (sand?0.77:winter?0.31:0.266) + p.phase) % 1
          const x = p.x + (sand?9.7:2.67) * f
          if (!frame.visible(x, p.z)) continue
          const shade=area===5?leaf:area===6?ash:sand?grit:area===1?ember:pale
          tint.copy(shade).multiplyScalar(Math.sin(f * Math.PI)*(area===6?2.09:1.35))
          const y=winter?(1-f)*6.36:sand?1.78*p.size:0.18+f*3.41
          this.motes.put(null,tint,x,y,p.z+Math.sin(6*f+p.phase),
            frame.yaw,-frame.tilt,sand?-0.463:t+p.phase,(sand?0.45:0.067)*p.size,0.051*p.size,1)
        }
      }
    }
    this.drops.flush()
    this.wakes.flush()
    this.motes.flush()
  }
}
