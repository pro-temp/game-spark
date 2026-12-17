import {
  Color, DirectionalLight, HemisphereLight, OrthographicCamera, PCFSoftShadowMap, Scene,
  WebGLRenderer
} from 'three'
import { paint } from './surface.js'
import { makeYard } from './yard.js'
import { Figures } from './figures.js'
import { Stations } from './stations.js'
import { Effects } from './fx.js'
import { Giant } from './giant.js'
import { Weather } from './weather.js'
import { applies, clamp, lerp, PAD_Z } from './harbor.js'

const light = [
  {sky: 0xfff9ee, ground: 0xb9bfd8, sun: 0xfff4e0, ocean: 0xffffff, floor: 0xffffff, x: -1.4, z: 16},
  {sky: 0xffddad, ground: 0xaf99df, sun: 0xffce9b, ocean: 0xffd8ea, floor: 0xffefe7, x: -17, z: -11},
  {sky: 0xc9dcff, ground: 0x979ece, sun: 0xe0fdff, ocean: 0x779acc, floor: 0xd6daf0, x: 12, z: 7},
  {sky: 0xcaefff, ground: 0x8eafea, sun: 0xe0f6ff, ocean: 0x83dbf7, floor: 0xe6f8ff, x: -16, z: -6},
  {sky: 0xffe5bd, ground: 0xd3a29d, sun: 0xffddab, ocean: 0xd7ce90, floor: 0xfff5ed, x: 5, z: 14},
  {sky: 0xdaf5ea, ground: 0x8fac9f, sun: 0xfff5d7, ocean: 0x9ddeab, floor: 0xe7ffed, x: -14, z: 7},
  {sky: 0xd2c6f1, ground: 0xff8b69, sun: 0xffe1dd, ocean: 0xd37877, floor: 0xfff0e8, x: 10, z: -13},
  {sky: 0xcbd5ff, ground: 0x9aaedc, sun: 0xe8f0ff, ocean: 0x677eca, floor: 0xe9edff, x: 13, z: 11},
  {sky: 0xffedce, ground: 0xdfcaac, sun: 0xffd796, ocean: 0xd7aa8a, floor: 0xfff1e4, x: -12, z: -17},
  {sky: 0xcafffa, ground: 0xa6cefa, sun: 0xddf7ff, ocean: 0x6598b7, floor: 0xd3edf7, x: 11, z: 17},
  {sky: 0xf4f8ff, ground: 0xe4ba87, sun: 0xffecbb, ocean: 0xbeefff, floor: 0xfff9ea, x: 17, z: -5},
  {sky: 0xb2c1ff, ground: 0xe09dff, sun: 0xc8e7ff, ocean: 0x5e419e, floor: 0xe0ecff, x: -14, z: 11}
]

// Orthographic ground projection shared by the camera, world labels and touch hit testing.
export class Frame {
  constructor() {
    this.cam = new OrthographicCamera(-1, 1, 1, -1, 0.1, 110)
    this.x = 0
    this.z = 0
    this.zoom = 0
  }

  resize(w, h) {
    this.w = w
    this.h = h
    this.aspect = w / h
    this.yaw = lerp(0.397, 0.657, clamp((this.aspect - 0.5) * 1.5, 0, 1))
    this.tilt = this.aspect < 0.8 ? 0.774 : 0.721
    this.sin = Math.sin(this.yaw)
    this.cos = Math.cos(this.yaw)
    this.slope = Math.sin(this.tilt)
    this.up = Math.cos(this.tilt)
  }

  follow(g, ready, dt, shake) {
    const p = g.player, factor = 1 - Math.exp(-dt * 7.1)
    const span = Math.max(9.85, (this.aspect < 0.77 ? 10.13 : 10.95) / this.aspect) + Math.min(2.03, (g.crew.length - 1) * 0.067)
    const lead = Math.min(span * 0.37, 4.22) - Math.min(1.11, Math.max(0, -p.z * 0.36))
    let desiredZ = p.z - lead
    const narrow = clamp((0.98-this.aspect)*2.5,0,1)
    const laneSide = g.sector.lanes.length===2 ? 0 : g.sector.side
    const recruiting = g.hint === 'weapon' || g.hint === 'gate'
    const flank = recruiting ? laneSide*narrow*clamp(1.31-Math.abs(p.x)*0.35,0,1.31) : 0
    let desiredX = p.x - 0.26 - clamp(p.x*0.098,-0.64,0.64) + flank
    if (narrow && g.hint === 'build') {
      // Centre both price signs in portrait while coming back through the gap.
      // Blend out when the squad moves to a flank or pushes beyond the supplies.
      const centered = -(PAD_Z-desiredZ)*this.sin/this.cos
      const focus = clamp(2.6-Math.abs(p.x),0,1)*clamp(3.6-Math.abs(p.z),0,1)
      desiredX = lerp(desiredX,centered,narrow*focus)
    }
    if (ready && this.aspect > 0.79) {
      // Leave the landing area under the start control clear without moving tap hitboxes.
      desiredX += this.sin * 0.94 / this.slope
      desiredZ += this.cos * 0.94 / this.slope
    }
    let target = span
    if (g.boss) {
      const b = g.boss
      const dx = b.x - p.x, dz = b.z - p.z
      desiredX = p.x + dx * 0.43
      desiredZ = p.z + dz * 0.43 - 0.97
      const w = Math.abs(dx * this.cos - dz * this.sin) + 7.9
      const h = Math.abs(dx * this.sin + dz * this.cos) * this.slope + 9.1
      target = Math.max(span, w/this.aspect, h)
      if (b.phase === 'aim' || b.phase === 'leap') {
        // Frame the jump before take-off. The body rises up to 4.75 m and the hands
        // reach 7 m above the feet. Keep both the fists and the landing circle visible.
        const spot = b.targets[0]
        const lift = b.phase === 'aim' ? Math.min(1,1.21*b.clock/b.period) : 1
        const down = (x,z) => (x*this.sin+z*this.cos)*this.slope
        const apex = lerp(down(b.fromX,b.fromZ),down(spot.x,spot.z),0.41)
        const top = apex - 11.05*this.up - 1.43*this.slope
        const bottom = Math.max(down(p.x,p.z)+g.radius,down(spot.x,spot.z)+spot.radius*this.slope)
        const header = clamp(75/this.h,0.074,0.165)
        const footer = clamp(69/this.h,0.062,0.155)
        const fit = Math.max(target+2.97,(bottom-top)/(1-header-footer))
        const center = down(desiredX,desiredZ)
        const focus = clamp(center-1.96*this.slope,bottom-(0.5-footer)*fit,top+(0.5-header)*fit)
        const offset = lift*(focus-center)/this.slope
        desiredX += this.sin*offset
        desiredZ += this.cos*offset
        target = lerp(target,fit,lift)
      }
    }
    this.x = ready ? desiredX : lerp(this.x, desiredX, factor)
    this.z = ready ? desiredZ : lerp(this.z, desiredZ, factor)
    this.zoom = ready || !this.zoom ? target : lerp(this.zoom, target, factor * 0.6)
    this.cx = this.x + shake * (Math.random() * 2 - 1)
    this.cz = this.z + shake * (Math.random() * 2 - 1)
    this.unit = this.h / this.zoom
    const cam = this.cam
    cam.top = this.zoom / 2
    cam.bottom = -cam.top
    cam.right = cam.top * this.aspect
    cam.left = -cam.right
    cam.position.set(this.cx + 46 * this.sin * this.up, 46 * this.slope, this.cz + 46 * this.cos * this.up)
    cam.lookAt(this.cx, 0, this.cz)
    cam.updateProjectionMatrix()
  }

  project(x, y, z) {
    const u = x - this.cx, v = z - this.cz
    return {
      x: this.w / 2 + this.unit * (u * this.cos - v * this.sin),
      y: this.h / 2 + this.unit * ((u * this.sin + v * this.cos) * this.slope - y * this.up)
    }
  }

  direction(dx, dy) {
    const down = dy / this.slope
    return {x: dx * this.cos + down * this.sin, z: down * this.cos - dx * this.sin}
  }

  ground(x, y) {
    const d = this.direction((x - this.w / 2) / this.unit, (y - this.h / 2) / this.unit)
    return {x: this.cx + d.x, z: this.cz + d.z}
  }

  person(x,z,size=1,air=0) {
    const dx=x-this.cx,dz=z-this.cz
    const h=(dx*this.sin+dz*this.cos)*this.slope
    const half=this.zoom*0.5
    return Math.abs(dx*this.cos-dz*this.sin)<half*this.aspect+size*0.738 &&
      h>-half-0.561*size && h<half+(2.136*size+air)*this.up+0.532
  }

  visible(x, z) {
    const u = x - this.cx, v = z - this.cz
    return Math.abs(u * this.cos - v * this.sin) < this.zoom * this.aspect * 0.5 + 2.2 &&
      Math.abs((u * this.sin + v * this.cos) * this.slope) < this.zoom * 0.5 + 2.4
  }
}

export class View {
  constructor(canvas, game) {
    this.renderer = new WebGLRenderer({canvas, antialias: true, alpha: false, powerPreference: 'high-performance'})
    this.renderer.shadowMap.enabled = true
    this.renderer.shadowMap.type = PCFSoftShadowMap
    const scene = new Scene()
    this.scene = scene
    scene.background = new Color(0x256889)
    this.sky = new HemisphereLight(0xffffff, 0xffffff, 1.251)
    this.sun = new DirectionalLight(0xffffff, 2.58)
    const sun = this.sun
    sun.castShadow = true
    const sc = sun.shadow.camera
    sc.left = sc.bottom = -19
    sc.right = sc.top = 19
    sc.near = 0.5
    sc.far = 66
    sun.shadow.mapSize.set(2048,2048)
    sun.shadow.bias = -0.00032
    sun.shadow.normalBias = 0.018
    scene.add(this.sky, sun, sun.target)
    const rim = new DirectionalLight(0xe3eeff, 0.69)
    rim.position.set(3, 4, -7)
    scene.add(rim)
    const material = paint()
    this.frame = new Frame()
    this.visible = (x,z) => this.frame.visible(x,z)
    this.person = (x,z,s,h) => this.frame.person(x,z,s,h)
    this.yard = makeYard(scene, material)
    this.weather = new Weather(scene, material)
    this.stations = new Stations(scene, material, game)
    this.figures = new Figures(scene, paint('cloth'), paint('rotten'))
    this.giant = new Giant(scene)
    this.fx = new Effects(scene)
    this.reset(game)
    this.resize()
  }

  reset(game) {
    const {area,hue,field}=game.sector
    const l=light[area]
    const day=applies(game,'blackout')?3:game.sector.sun
    const angle=field*Math.PI/2
    this.sky.color.set(l.sky)
    this.sky.groundColor.set(l.ground)
    this.sun.color.set(l.sun)
    this.sun.color.multiply(new Color([0xffffff,0xffdebb,0xb4dcff,0x86a3e7][day]))
    this.sky.color.multiply(new Color([0xffffff,0xffeccf,0xdcefff,0xadb4ea][day]))
    this.sun.position.set(l.x*Math.cos(angle)+l.z*Math.sin(angle),19,l.z*Math.cos(angle)-l.x*Math.sin(angle))
    this.yard.select(area,l)
    this.giant.select(area,hue)
    this.figures.fallen.length = 0
    this.fx.reset()
    this.time = 0
    this.finish = 0
  }

  resize() {
    const w = innerWidth, h = innerHeight
    this.frame.resize(w, h)
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2, Math.sqrt(2800000 / (w * h))))
    this.renderer.setSize(w, h, false)
  }

  draw(g, ready, dt, motion, goal) {
    this.time += dt
    if (g.outcome) this.finish += dt
    for (const e of g.events) {
      if (e.type === 'fall' || e.type === 'casualty') {
        if (this.figures.fallen.length === 48) this.figures.fallen.shift()
        this.figures.fallen.push({...e, age: 0})
      }
      this.fx.event(e)
    }
    this.frame.follow(g, ready, dt, motion ? this.fx.shake : 0)
    this.yard.sea.clock.value = this.time
    this.yard.barricades(g.pads)
    this.yard.move(this.time,motion)
    this.weather.draw(g, this.frame, this.time, motion)
    this.stations.draw(g, this.time, this.visible, this.fx.shade)
    this.figures.draw(g,this.time,dt,this.person,this.fx.shade,this.finish,this.frame.unit)
    this.giant.draw(g, this.time, this.fx.shade, this.finish)
    this.fx.draw(g, this.frame, dt, this.time, goal)
    this.renderer.render(this.scene, this.frame.cam)
  }
}
