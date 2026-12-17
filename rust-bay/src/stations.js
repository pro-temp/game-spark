import {
  Color, Group, Mesh, MeshBasicMaterial, MeshPhongMaterial, PlaneGeometry
} from 'three'
import { Batch, Shapes } from './shapes.js'
import { flat, canvasMap } from './yard.js'
import { battery, container, walker, magazine } from './hardware.js'
import { carbine } from './infantry.js'
import { clamp, CREW_LIMIT, COIN_LIFE, TAU } from './harbor.js'

const sides = [-1,1]

function gateMap() {
  return canvasMap(512,320,(c,w,h) => {
    const grad = c.createLinearGradient(0,0,0,h)
    grad.addColorStop(0,'#15cfffec')
    grad.addColorStop(0.21,'#43e0ffee')
    grad.addColorStop(0.68,'#53dbffe5')
    grad.addColorStop(1,'#0091f5af')
    c.fillStyle = grad
    c.fillRect(0,0,w,h)
    c.fillStyle = '#b8fbff'
    c.fillRect(0,0,w,4)
    c.fillRect(0,h-4,w,4)
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.lineJoin = 'round'
    c.font = '1000 187px "Arial Black", Arial, sans-serif'
    c.fillStyle = 'white'
    c.strokeStyle = '#132033'
    c.lineWidth = 19
    c.strokeText('+1',256,173)
    c.fillText('+1',256,173)
  })
}

function arch(scene,material,face) {
  const root = new Group()
  const m = new Shapes()
  for (const s of sides) {
    m.box(0x0983d8,s*1.109,0.844,0,0.096,1.688,0.164)
    m.box(0x16caff,s*1.109,0.846,0.084,0.075,1.681,0.017)
    m.box(0xa3ffff,s*1.088,0.846,0.095,0.017,1.681,0.011)
  }
  m.mesh(root,material)
  const front = new Mesh(new PlaneGeometry(2.146,1.668),face)
  front.position.y = 0.845
  root.add(front)
  scene.add(root)
  return {root,face}
}

function stamp(c, x, y, r) {
  for (const [size,hue] of [[1,'#a75e16'],[0.95,'#ffed9e'],[0.8,'#ffc34d'],[0.68,'#c97a20'],[0.61,'#ffcd54']]) {
    c.fillStyle = hue
    c.beginPath()
    c.arc(x,y,r*size,0,TAU)
    c.fill()
  }
  c.fillStyle = '#ad6b1e'
  c.font = '900 62px Arial,sans-serif'
  c.fillText('$',x,y+5)
}

function padTexture(c,p,charged) {
  const w = 384
  const fill = p.paid/p.cost
  c.clearRect(0,0,w,w)
  c.fillStyle = '#4f5964dc'
  c.fillRect(4,4,w-8,w-8)
  c.fillStyle = '#00bc86'
  c.fillRect(4,4+(w-8)*(1-fill),w-8,(w-8)*fill)
  c.strokeStyle = charged ? '#6df4bd' : '#fffbed'
  c.lineWidth = 10
  c.setLineDash([48,13])
  c.strokeRect(7,7,w-14,w-14)
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.fillStyle = '#fff'
  c.font = '1000 191px "Arial Black",Arial,sans-serif'
  c.fillText(p.cost-p.paid,192,144)
  stamp(c,192,288,61)
}

function pad(scene,material) {
  const map = canvasMap(384,384,() => {})
  const label = flat(scene,new MeshBasicMaterial({map,transparent:true,depthWrite:false}),2.14,2.14,0,0.035,0)
  return {...battery(scene,material),label,key:''}
}

function cache(scene,type) {
  const material = new MeshPhongMaterial({vertexColors:true,shininess:17,specular:0x444650})
  const root = new Group()
  const box = container()
  const stack = Array.from({length:type ? 3 : 1},(_,i) => {
    const piece = box.mesh(root,material)
    piece.position.y = i
    return piece
  })
  const model = !type ? new Mesh(carbine().geometry(),material) :
    type === 1 ? walker(material).root : new Mesh(magazine().geometry(),material)
  model.castShadow = model.receiveShadow = true
  scene.add(root,model)
  return {root,material,model,stack}
}

function currency(scene) {
  const coin = new Shapes()
  coin.tube(0xbc7115,0,0,0,0.204,0.057,1,18)
  coin.tube(0xffbd37,0,0.009,0,0.207,0.039,1,18)
  coin.tube(0xffe789,0,0.035,0,0.206,0.019,1,18)
  coin.tube(0xce751a,0,0.046,0,0.161,0.011,1,18)
  coin.tube(0xffbd37,0,0.051,0,0.141,0.01,1,18)
  coin.box(0xffed90,0,0.064,0,0.026,0.021,0.197)
  for (const s of sides) {
    coin.box(0xec8e20,-0.054*s,0.064,0.036*s,0.029,0.022,0.069)
    coin.box(0xffe68b,0,0.064,0.069*s,0.117,0.022,0.028)
  }
  coin.box(0xffe68b,0,0.064,0,0.106,0.019,0.025)
  return new Batch(scene,coin,new MeshPhongMaterial({
    vertexColors:true,specular:0xffeb9c,shininess:19,emissive:0x4e2100
  }),1536,false)
}

export class Stations {
  constructor(scene,material,g) {
    const map = gateMap()
    this.gates = g.gates.map(() => arch(scene,material,new MeshBasicMaterial({map,transparent:true,depthWrite:false})))
    this.towers = g.pads.map(() => pad(scene,material))
    this.caches = [0,1,2].map(i => cache(scene,i))
    this.drone = walker(material)
    scene.add(this.drone.root)
    this.coins = currency(scene)
    this.shine = new Color()
  }

  towersAndGates(g,time,shade) {
    for (const [i,gate] of g.gates.entries()) {
      const {root,face} = this.gates[i]
      root.visible = gate.wait < 0.26 && g.crew.length < CREW_LIMIT
      if (!root.visible) continue
      const d = Math.hypot(gate.x-g.player.x,(gate.z-g.player.z)*0.73)
      face.opacity = 0.19 + clamp((d-0.56)*0.78,0,0.79)
      root.position.set(gate.x,0,gate.z)
      root.scale.y = Math.max(0.02,1-gate.wait*3.85)
    }
    for (const [i,p] of g.pads.entries()) {
      const station = this.towers[i]
      const {root,swivel,barrels,label} = station
      label.visible = !p.level
      root.visible = !!p.level
      if (!p.level) {
        const paid = g.bank >= p.cost-p.paid
        const key = [p.paid,p.cost,paid].join()
        if (key !== station.key) {
          station.key = key
          const map = label.material.map
          padTexture(map.image.getContext('2d'),p,paid)
          map.needsUpdate = true
        }
        label.position.set(p.x,0.035,p.z)
        if (p.paid && p.active && g.bank) {
          for (let j = 0; j < 6; j++) {
            const t = (j/6+time*2.9)%1
            const dx = p.turret.x-g.player.x, dz = p.turret.z-g.player.z
            this.coins.put(null,undefined,g.player.x+t*dx+0.21*Math.cos(j),1.2*(1-t)+4.3*t*(1-t),
              g.player.z+t*dz,t*8,1.53,t*6,0.95)
          }
        }
        continue
      }
      root.position.set(p.turret.x,0,p.turret.z)
      const rise = clamp((0.92-p.build)*2.4,0.015,1)
      root.scale.y = rise*(1+Math.sin(rise*Math.PI)*0.15)
      swivel.rotation.y = p.turret.yaw
      for (const [n,b] of barrels.entries()) b.position.z = sides[n] === p.turret.side ? -p.turret.recoil*0.189 : 0
      shade(root.position.x,root.position.z,1.97)
    }
  }

  supplies(g,time,shade) {
    for (const [i,c] of g.boxes.entries()) {
      const {root,material,model,stack} = this.caches[i]
      root.visible = c.hp > 0
      const flight = !i && g.pickup > 0
      model.visible = root.visible || flight
      if (!model.visible) continue
      root.position.set(c.x,0,c.z)
      const height = i ? 0.27 + 2.73*c.hp/c.total : c.hp*0.106+0.23
      for (const [k,piece] of stack.entries()) {
        piece.visible = height > k
        piece.scale.y = clamp(height-k,0.01,1)
      }
      root.rotation.z = c.flash*Math.sin(time*95)*0.386
      material.emissive.setRGB(c.flash*9,c.flash*8,c.flash*6.5)
      if (!i) {
        const t = flight ? 1-g.pickup/0.32 : 0
        const scale = 1.73-t*0.7
        const yaw = 2.12 + Math.sin(time*1.7)*0.23 + t*6.91
        model.rotation.set(-0.24,yaw,0.05,'YXZ')
        model.scale.setScalar(scale)
        model.position.set(g.player.x*t - Math.sin(yaw)*0.49*scale,
          (height+0.49)*(1-t)+t*1.39+3.68*t*(1-t)+Math.sin(time*4)*0.05,
          g.player.z*t - Math.cos(yaw)*0.49*scale)
      } else {
        model.rotation.y = 0.63 + 0.38*Math.sin(time*1.37+i)
        model.scale.setScalar(i === 1 ? 0.64 : 1.25)
        model.position.set(c.x,height+0.011,c.z)
      }
      if (root.visible) shade(c.x,c.z,2.3)
    }
    const {root,swivel,legs} = this.drone
    root.visible = !!g.drone
    if (g.drone) {
      const d = g.drone
      root.position.set(d.x,0.045*Math.sin(d.gait*2),d.z)
      root.rotation.y = Math.PI
      swivel.rotation.y = d.yaw-Math.PI
      swivel.rotation.x = -d.recoil*0.096
      for (const {joint,dir} of legs) {
        joint.rotation.x = dir*0.208*Math.sin(d.gait)
        joint.position.y = 1.034 + Math.max(0,dir*0.117*Math.cos(d.gait))
      }
      shade(d.x,d.z,1.45)
    }
  }

  draw(g,time,visible,shade) {
    this.towersAndGates(g,time,shade)
    this.supplies(g,time,shade)
    for (const c of g.coins) {
      if (!visible(c.x,c.z)) continue
      const scale = Math.max(0.02,Math.min(1,COIN_LIFE-c.age))*(c.worth>1 ? 1.19 : 1)
      const spin = c.y > 0.08 ? c.age*15+c.spin : Math.sin(c.spin)*0.19
      const gleam = Math.max(0,Math.cos(time*4.3+c.spin))**23
      this.shine.setRGB(1+gleam,1+gleam,1+3*gleam)
      this.coins.put(null,this.shine,c.x,c.y+0.009*c.spin,c.z,c.spin,spin,0,scale)
      shade(c.x,c.z,0.366)
    }
    this.coins.flush()
  }
}
