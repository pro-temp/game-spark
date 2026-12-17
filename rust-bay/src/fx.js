import {
  AdditiveBlending, BoxGeometry, Color, CylinderGeometry, Mesh, MeshBasicMaterial, MeshPhongMaterial, PlaneGeometry,
  RingGeometry
} from 'three'
import { Ordnance, ammo, fields } from './ordnance.js'
import { Batch } from './shapes.js'
import { canvasMap, flat } from './yard.js'
import { CRUSH_RADIUS, randomStream, TAU } from './harbor.js'

const white = new Color(0xfffcee), gold = new Color(0xffaa38), cold = new Color(0x4be7ff)
const halfPi = Math.PI / 2
const shadeTint = new Color(0x271827), color = new Color()
const dust = new Color(0xbd9466), ice = new Color(0x9bcbff)

function fadeDisc(falloff) {
  return canvasMap(96, 96, ctx => {
    const grad = ctx.createRadialGradient(48,48,0,48,48,48)
    for (const [t, value] of falloff) grad.addColorStop(t, 'rgba(255,255,255,' + value + ')')
    ctx.fillStyle = grad
    ctx.fillRect(0,0,96,96)
  })
}

function circle(scene, width, color, opacity) {
  const m = new Mesh(new RingGeometry(1-width, 1, 64), new MeshBasicMaterial({
    color, opacity, transparent: true, depthWrite: false
  }))
  m.rotation.x = -halfPi
  scene.add(m)
  return m
}

function glint() {
  return canvasMap(128, 128, c => {
    c.translate(64, 64)
    c.fillStyle = '#fff'
    for (let i = 0; i < 6; i++) {
      c.beginPath()
      c.moveTo(-7, 0)
      c.lineTo(0, i % 2 === 0 ? 62 : 41)
      c.lineTo(7, 0)
      c.fill()
      c.rotate(Math.PI / 3)
    }
  })
}

function lane(scene) {
  const map = canvasMap(128, 768, (c, w, h) => {
    c.fillStyle = '#fa1c185e'
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#ff3527'
    c.fillRect(0, 0, 6, h)
    c.fillRect(w-6, 0, 6, h)
    for (let y = 54; y < h; y += 99) {
      c.beginPath()
      c.moveTo(21, y-19)
      c.lineTo(64, y+2)
      c.lineTo(107, y-19)
      c.lineTo(107, y+3)
      c.lineTo(64, y+25)
      c.lineTo(21, y+3)
      c.fill()
    }
  })
  const mat = new MeshBasicMaterial({map, transparent: true, depthWrite: false})
  return flat(scene, mat, 1, 1, 0, 0.064, 0)
}

export class Effects {
  constructor(scene) {
    this.rng = randomStream(401)
    this.ordnance=new Ordnance(scene)
    this.particles = []
    this.bursts = []
    this.traces = []
    this.plumes = []
    this.strikes = []
    this.debris = []
    this.shake = 0
    this.hit = 0
    this.glare = 0
    this.shadows = new Batch(scene, new PlaneGeometry(), new MeshBasicMaterial({
      transparent: true, depthWrite: false, opacity: 0.63,
      map: fadeDisc([[0,1],[0.4,0.78],[0.74,0.28],[1,0]])
    }), 1536, false)
    this.shadows.mesh.renderOrder = -2
    this.shade = (x, z, r) => this.shadows.put(null, shadeTint, x, 0.022, z, 0, -halfPi, 0, r * 1.65, r * 1.19, 1)
    const light = new MeshBasicMaterial({
      blending: AdditiveBlending, transparent: true, depthWrite: false,
      map: fadeDisc([[0,1],[0.09,0.94],[0.17,0.58],[0.35,0.25],[0.68,0.055],[1,0]])
    })
    const spark = new MeshBasicMaterial({
      transparent: true, depthWrite: false, blending: AdditiveBlending, opacity: 0.68
    })
    this.sparks = new Batch(scene, new BoxGeometry(), spark, 1600, false)
    this.brass = new Batch(scene, new CylinderGeometry(0.016,0.013,0.085,6),
      new MeshPhongMaterial({color:0xf5bb53, specular:0xffd394, shininess:42}),160,false)
    this.chips = new Batch(scene, new BoxGeometry(),
      new MeshPhongMaterial({color:0xf1f1eb, specular:0xadafae}),256,false)
    const taper = new CylinderGeometry(0.5, 0.05, 1, 6).rotateX(halfPi)
    this.streak = new Batch(scene, taper, new MeshBasicMaterial(), 448, false)
    const aura = new MeshBasicMaterial({transparent: true, depthWrite: false, blending: AdditiveBlending, opacity: 0.35})
    this.haze = new Batch(scene, taper.clone(), aura, 448, false)
    this.tracers = new Batch(scene, taper.clone(), spark, 288, false)
    this.stars = new Batch(scene, new PlaneGeometry(), new MeshBasicMaterial({
      map: glint(), transparent: true, blending: AdditiveBlending, depthWrite: false
    }), 256, false)
    this.cloud = new Batch(scene, new PlaneGeometry(), new MeshBasicMaterial({
      map: fadeDisc([[0,0.7],[0.43,0.61],[0.68,0.38],[1,0]]),
      transparent: true, depthWrite: false, opacity: 0.59
    }), 300, false)
    this.glow = new Batch(scene, new PlaneGeometry(), light, 1900, false)
    this.glow.mesh.renderOrder = 3
    this.ripples = new Batch(scene, new RingGeometry(0.943, 1, 56), spark, 144, false)
    this.edge = circle(scene, 0.064, 0x228133, 0.36)
    this.ring = circle(scene, 0.061, 0x22ee62, 1)
    this.marker = circle(scene, 0.106, 0xffffff, 0.9)
    this.lane = lane(scene)
    this.core = circle(scene, 1, 0xb30909, 0.51)
    this.coreEdge = circle(scene, 0.038, 0xff4518, 1)
    this.warn = Array.from({length: 5}, () => ({
      band: circle(scene, 0.057, 0xff3518, 1),
      fill: circle(scene, 1, 0xff361a, 0.37),
      wave: circle(scene, 0.064, 0xffdc87, 1)
    }))
  }

  scatter(e, count, speed, hue, lift, life) {
    for (let i = 0; i < count; i++) {
      const yaw = this.rng() * TAU, v = (0.1 + this.rng()) * speed
      this.particles.push({
        x: e.x, y: lift, z: e.z, vx: v * Math.sin(yaw), vz: v * Math.cos(yaw),
        vy: (this.rng() - 0.14) * speed, hue, age: 0, yaw, life: life * (0.56 + this.rng() * 0.65)
      })
    }
  }

  pulse(e, r, hue, height, life, ring = false) {
    this.bursts.push({x: e.x, y: height, z: e.z, r, hue, life, ring, age: 0})
  }

  plume(e, count, r, size) {
    for (let i = 0; i < count; i++) {
      const yaw = this.rng() * TAU, v = r * (0.29 + this.rng() * 0.81)
      this.plumes.push({
        x: e.x, z: e.z, vx: v * Math.sin(yaw), vz: v * Math.cos(yaw),
        y: this.rng() * 0.29, size: size * (0.65 + this.rng()), age: 0, life: 0.34 + this.rng() * 0.41
      })
    }
  }

  strike(e) {
    let x = e.x, z = e.z
    const path = []
    for (let i = 0; i < 12; i++) {
      const dx = (this.rng() - 0.5) * 0.76, dz = (this.rng() - 0.5) * 0.62
      const a = Math.hypot(dx, dz)
      path.push({x: x + dx / 2, z: z + dz / 2, y: i * 0.806 + 0.385, yaw: Math.atan2(dx, dz),
        pitch: -Math.atan2(0.806, a), len: Math.hypot(a, 0.806) + 0.11})
      x += dx
      z += dz
    }
    this.strikes.push({path, age: 0})
  }

  reset() {
    for (const items of [this.particles, this.bursts, this.plumes, this.strikes, this.traces, this.debris]) items.length = 0
    this.ordnance.beams.length=0
    this.shake = this.glare = this.hit = 0
  }

  eject(e, shell) {
    const size = shell ? 1 : 0.096+this.rng()*(e.broken ? 0.43 : 0.17)
    const a = shell ? e.yaw-1.68+this.rng()*0.45 : e.yaw+2.19+this.rng()*1.87
    const speed = 1.73+this.rng()*(shell ? 1.18 : 3.31)
    const back = shell ? e.kind === 'light' ? 0.16 : 0.583 : 0
    this.debris.push({
      shell, size, angle:a, age:0, y:e.y,
      x:e.x-back*Math.sin(e.yaw), z:e.z-back*Math.cos(e.yaw),
      vx:speed*Math.sin(a), vz:speed*Math.cos(a), vy:1.2+this.rng()*2.17
    })
  }

  fragments(dt) {
    let kept = 0
    for (const p of this.debris) {
      p.age += dt
      p.vy -= dt*17
      p.x += dt*p.vx
      p.y += dt*p.vy
      p.z += dt*p.vz
      if (p.y < 0 || p.age > 0.63) continue
      const a = p.angle+p.age*29
      if (p.shell) this.brass.put(null,undefined,p.x,p.y,p.z,a,a*0.65,p.angle)
      else {
        const size = p.size*Math.min(1,3.7*(0.63-p.age))
        this.chips.put(null,undefined,p.x,p.y,p.z,a,a*0.57,p.angle,size,0.27*size,size*0.72)
      }
      this.debris[kept++] = p
    }
    this.debris.length = kept
    this.brass.flush()
    this.chips.flush()
  }

  event(e) {
    const hue=ammo[e.gun]||gold
    switch (e.type) {
      case 'shot':
        if (e.kind !== 'tower' && e.kind !== 'drone') this.eject(e,true)
        this.pulse(e,e.kind==='tower'?1.47:0.758,hue,e.y,0.079)
        this.scatter(e,2,5.4,hue,e.y,0.087)
        this.traces.push({...e, age: 0})
        break
      case 'hit':
        if (e.box) {
          const count = e.broken ? 14 : 2
          for (let i = 0; i < count; i++) this.eject(e,false)
        }
        this.scatter(e,2,4.1,hue,e.y,0.142)
        this.pulse(e,e.broken?0.963:0.47,hue,e.y,0.092)
        break
      case 'fall':
        this.scatter(e, 4, 5.6, gold, 0.884, 0.23)
        this.plume(e, 1, 0.54, 0.74)
        break
      case 'open':
        this.pulse(e, 2.1, white, 0.5, 0.19)
        this.scatter(e, 27, 5.8, white, 0.57, 0.247)
        this.plume(e, 5, 0.84, 0.7)
        break
      case 'gate':
        this.pulse(e,1.81,e.multiply?gold:cold,1.03,0.231,true)
        this.scatter(e,e.multiply?33:17,6.33,e.multiply?gold:cold,1.42,0.338)
        break
      case 'aid': case 'arc': case 'snipe':
        this.ordnance.link(e)
        break
      case 'aura':
        this.pulse(e,3.65,e.value==='howler'?gold:cold,0.19,0.463,true)
        break
      case 'blink':
        this.pulse(e,1.72,ammo.gravity,0.93,0.26,true)
        break
      case 'breakShield':
        this.scatter(e,11,3.77,cold,1.136,0.269)
        break
      case 'fieldHit':
        this.pulse(e,2.13,fields[e.value],0.291,0.29,true)
        this.scatter(e,19,5.2,fields[e.value],0.369,0.38)
        break
      case 'explosion':
        this.pulse(e,e.value,hue,0.613,0.165,true)
        this.scatter(e,6,6.24,hue,0.731,0.239)
        break
      case 'land': case 'promote': case 'drone': case 'upgrade': case 'build':
        this.pulse(e, 2.52, cold, 0.98, 0.45, true)
        this.scatter(e, 26, 6.52, cold, 0.78, 0.48)
        this.plume(e, 9, 1.6, 1.49)
        break
      case 'hurt':
        this.hit = 0.53
        this.shake = 0.18
        this.pulse(e, 3.1, gold, 0.91, 0.47, true)
        break
      case 'collect':
        this.pulse(e, 0.88, gold, 1.19, 0.23)
        break
      case 'lightning':
        this.strike(e)
        this.pulse(e, e.value, cold, 0.37, 0.36, true)
        this.scatter(e, 18, 5.2, ice, 0.26, 0.29)
        this.shake = 0.14
        break
      case 'geyser':
        this.pulse(e, e.value, gold, 0.3, 0.41, true)
        this.plume(e, 7, 1.42, 1.4)
        this.scatter(e, 24, 7.12, gold, 1, 0.46)
        this.shake = 0.14
        break
      case 'slam': case 'won': case 'lost':
        this.shake = e.type === 'slam' ? 0.3 : 0.48
        this.glare = 0.3
        this.pulse(e, e.type === 'slam' ? e.value + 0.41 : 5, gold, 1.3, 0.57, true)
        this.scatter(e, 69, 9.26, gold, 0.58, 0.568)
        this.plume(e, 26, 3.72, 2.63)
        break
      case 'leap':
        this.scatter(e, 18, 5.5, gold, 0.36, 0.41)
        break
      case 'skid':
        this.plume(e, 8, 1.31, 1.25)
        break
    }
  }

  targets(g, goal, time) {
    const p = g.player
    const r = g.radius + 0.286 + Math.sin(time * 5.2) * 0.01
    this.edge.position.set(p.x, 0.049, p.z)
    this.ring.position.set(p.x, 0.054, p.z)
    this.ring.material.color.setHex(p.shield > 0.36 ? 0xffd452 : 0x11e94c)
    this.edge.scale.setScalar(r * 1.012)
    this.ring.scale.setScalar(r)
    this.marker.visible = !!goal
    if (goal) {
      this.marker.position.set(goal.x, 0.086, goal.z)
      this.marker.scale.setScalar(0.43 + Math.sin(time * 12) * 0.074)
    }
    const b = g.boss
    this.core.visible = this.coreEdge.visible = !g.outcome && !!b && (b.phase === 'aim' || b.phase === 'leap')
    if (this.core.visible) {
      const center = b.targets[0]
      this.core.position.set(center.x, 0.078, center.z)
      this.coreEdge.position.set(center.x, 0.081, center.z)
      this.core.scale.setScalar(CRUSH_RADIUS)
      this.coreEdge.scale.setScalar(CRUSH_RADIUS)
      this.core.material.opacity = 0.56 + Math.sin(time * 24) * 0.11
    }
    const rush = g.tide.rush
    this.lane.visible = !!rush && rush.unit.hp > 0 && rush.clock < rush.windup
    if (g.outcome) this.lane.visible = false
    if (this.lane.visible) {
      const {yaw, x, z, reach} = rush
      this.lane.position.set(x + Math.sin(yaw) * reach / 2, 0.064, z + Math.cos(yaw) * reach / 2)
      this.lane.rotation.set(-halfPi, yaw, 0, 'YXZ')
      this.lane.scale.set(2 * (g.radius + rush.unit.radius), reach, 1)
      this.lane.material.opacity = 0.79 + 0.2 * Math.sin(time * 16)
    }
    for (const [i, {band,fill,wave}] of this.warn.entries()) {
      const show = !g.outcome && !!b && !!b.targets[i]
      band.visible = fill.visible = wave.visible = show
      if (!show) continue
      const spot = b.targets[i]
      const t = b.phase === 'leap' ? 1 : b.clock / b.period
      band.position.set(spot.x, 0.071, spot.z)
      fill.position.set(spot.x, 0.066, spot.z)
      wave.position.set(spot.x, 0.073, spot.z)
      band.scale.setScalar(spot.radius)
      fill.scale.setScalar(spot.radius * t)
      wave.scale.setScalar(spot.radius * (1 - 0.95 * t))
      fill.material.opacity = 0.38 + Math.sin(time * 29) * 0.115
    }
  }

  draw(g, camera, dt, time, goal) {
    this.targets(g, goal, time)
    this.fragments(dt)
    const yaw = camera.yaw, tilt = -camera.tilt
    this.shake *= Math.exp(-dt * 9.2)
    this.hit = Math.max(0, this.hit - dt)
    this.glare = Math.max(0, this.glare - dt)
    for (const s of g.shots) {
      if (g.outcome) break
      this.ordnance.projectiles(s)
      const tower=s.type==='tower',heavy=s.gun==='marksman'||s.gun==='rail'
      const len=Math.min(heavy?3.42:tower?2.19:s.gun==='saw'?0.62:1.62,s.age*35)
      const z = s.z - Math.cos(s.yaw) * len * 0.5
      const x = s.x - Math.sin(s.yaw) * len * 0.5
      const r=tower?0.091:heavy?0.076:s.gun==='scatter'?0.031:0.049
      const hue=ammo[s.gun]
      this.streak.put(null,color.copy(hue).lerp(white,0.446),x,s.y,z,s.yaw,-s.vy/32,0,r,r,len)
      this.haze.put(null, hue, x, s.y, z, s.yaw, -s.vy / 32, 0, r*2.22, r*2.22, len*1.17)
      this.glow.put(null, hue, s.x, s.y, s.z, yaw, tilt, 0, tower ? 0.93 : 0.57)
    }
    let amount = 0
    for (const k of this.traces) {
      k.age += dt
      if (k.age > 0.134) continue
      this.traces[amount++] = k
      const s = k.shot
      const len = Math.hypot(s.x-k.x, s.z-k.z)
      if (len < 0.6) continue
      const fade = 1 - k.age / 0.134
      const w = (s.type === 'tower' ? 0.093 : 0.054) * fade
      color.copy(ammo[s.gun]).lerp(white,0.226).multiplyScalar(fade*1.06)
      this.tracers.put(null, color, (s.x+k.x)/2, (s.y+k.y)/2, (s.z+k.z)/2, s.yaw,
        Math.atan2(k.y-s.y, len), 0, w, w, Math.hypot(len, k.y-s.y))
    }
    this.traces.length = amount
    this.ordnance.draw(g,this,camera,time,dt)
    amount = 0
    for (const cloud of this.plumes) {
      cloud.age += dt
      const f = cloud.age / cloud.life
      if (f >= 1) continue
      this.plumes[amount++] = cloud
      const move = 1 - (1 - f) ** 2
      const scale = cloud.size * Math.sin((0.084 + f * 0.916) * Math.PI)
      color.copy(g.sector.area === 2 || g.sector.area === 3 ? ice : dust).multiplyScalar(0.81 + f)
      this.cloud.put(null, color, cloud.x + cloud.vx*move, cloud.y + f*0.98,
        cloud.z + cloud.vz*move, yaw, tilt, 0, scale, scale*0.83, 1)
    }
    this.plumes.length = amount
    amount = 0
    for (const arc of this.strikes) {
      arc.age += dt
      if (arc.age > 0.275) continue
      this.strikes[amount++] = arc
      const fade = 1 - arc.age/0.275
      for (const p of arc.path) {
        this.streak.put(null, white, p.x, p.y, p.z, p.yaw, p.pitch, 0, 0.123*fade, 0.136*fade, p.len)
        this.glow.put(null, cold, p.x, p.y, p.z, yaw, tilt, 0, 2.17*fade)
      }
    }
    this.strikes.length = amount
    amount = 0
    for (const k of this.particles) {
      k.age += dt
      const fade = 1 - k.age / k.life
      if (fade <= 0) continue
      k.x += k.vx * dt
      k.z += k.vz * dt
      k.y += k.vy * dt
      k.vy -= 17 * dt
      if (k.y < 0) continue
      this.particles[amount++] = k
      color.copy(k.hue).multiplyScalar(fade + 0.24)
      this.glow.put(null, color, k.x, k.y, k.z, yaw, tilt, 0, 0.31 * fade)
      this.sparks.put(null, color, k.x, k.y, k.z, k.yaw, -Math.atan2(k.vy, Math.hypot(k.vx,k.vz)),
        0, 0.052 * fade, 0.052 * fade, 0.3 * fade)
    }
    this.particles.length = amount
    amount = 0
    for (const k of this.bursts) {
      k.age += dt
      const fade = 1 - k.age / k.life
      if (fade <= 0) continue
      this.bursts[amount++] = k
      color.copy(k.hue).multiplyScalar(1.75 * fade)
      this.glow.put(null, color, k.x, k.y, k.z, yaw, tilt, 0, k.r * (0.8 + fade))
      this.stars.put(null, color, k.x, k.y, k.z, yaw, tilt, k.x + k.z + k.age * 5, k.r * 0.94 * fade)
      if (k.ring) this.ripples.put(null, color, k.x, 0.154, k.z, 0, -halfPi, 0, k.r * (1 - fade * fade))
    }
    this.bursts.length = amount
    this.shadows.flush()
    this.tracers.flush()
    this.cloud.flush()
    this.stars.flush()
    this.sparks.flush()
    this.haze.flush()
    this.streak.flush()
    this.glow.flush()
    this.ripples.flush()
  }
}
