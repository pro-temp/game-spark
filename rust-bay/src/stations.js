import { page, hud } from './copy.js'
import {
  Color, CylinderGeometry, Group, Mesh, MeshBasicMaterial, MeshPhongMaterial, PlaneGeometry
} from 'three'
import { Batch, Shapes } from './shapes.js'
import { flat, canvasMap } from './yard.js'
import { container, walker, parachute } from './hardware.js'
import { weaponGeometry } from './weapons.js'
import { buildTurret, animateTurret } from './turrets.js'
import { arms } from './arsenal.js'
import { compact, fraction } from './numbers.js'
import { clamp, COIN_LIFE, GATE_COUNT, GATE_START, GATE_END, GATE_GAIN, sides, TAU } from './harbor.js'

function gateMap(c,w,h) {
  const label = hud.recruit(GATE_GAIN)
  const grad = c.createLinearGradient(0,0,0,h)
  grad.addColorStop(0,'#008cfff0')
  grad.addColorStop(0.44,'#23dbffde')
  grad.addColorStop(1,'#0988ff95')
  c.fillStyle=grad
  c.fillRect(0,0,w,h)
  c.fillStyle='#ffffff1e'
  for(let i=0;i<h;i+=7) c.fillRect(0,i,w,2)
  c.fillStyle='#c2ffff'
  for(const y of [0,h-5])c.fillRect(0,y,w,5)
  for(const x of [0,w-8])c.fillRect(x,0,8,h)
  for(const x of [0,w-47]){
    c.fillRect(x,0,47,9)
    c.fillRect(x,h-9,47,9)
  }
  c.textAlign='center'
  c.textBaseline='middle'
  c.lineJoin='round'
  const size=195
  c.font='1000 '+size+'px "Arial Black",Arial,sans-serif'
  c.fillStyle='white'
  c.strokeStyle='#10253b'
  c.lineWidth=size*0.115
  c.strokeText(label,w/2,h/2+size*0.055)
  c.fillText(label,w/2,h/2+size*0.055)
}

function arch(scene,map) {
  const root=new Group()
  const face=new MeshBasicMaterial({map,transparent:true,depthWrite:false})
  const front=new Mesh(new PlaneGeometry(2.16,1.476),face)
  front.position.set(0,0.75,0.075)
  front.rotation.x=-0.116
  root.add(front)
  const m=new Shapes()
  for (const s of sides) {
    m.box(0x2786c3,s*1.105,0.753,0,0.086,1.506,0.141)
    m.box(0xb9f5ff,s*1.092,0.753,0.072,0.024,1.506,0.015)
    m.box(0xeafcff,s*1.104,0.029,0,0.167,0.064,0.329)
  }
  const metal=new MeshBasicMaterial({vertexColors:true,transparent:true})
  m.mesh(root,metal,false)
  scene.add(root)
  return {root,face,metal}
}

function drawGate(display,gate,p) {
  const {root,face,metal}=display
  root.visible=!!gate && (!gate.taken || gate.burst>0)
  if (!root.visible) return
  const d=Math.hypot(gate.x-p.x,(gate.z-p.z)*0.76)
  const fade=clamp(Math.min(GATE_END-gate.z,gate.z-GATE_START)*1.674,0,1)
  const t=gate.taken ? gate.burst/0.21 : 1
  const flash=gate.burst*19
  metal.color.setRGB(1+flash,1+flash,1+flash)
  // The posts flash outwards on contact. Clear the number immediately so
  // the new soldier and the floating +1 can both be seen through the arch.
  face.opacity=gate.taken ? 0 : fade*clamp(0.1+(d-0.2)*0.66,0.1,1)
  metal.opacity=fade*t*t
  root.position.set(gate.x,(1-t)*0.45,gate.z)
  root.scale.set(1+0.34*(1-t),Math.max(0.01,fade*(1.36-0.36*t)),1)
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
  c.fillText(page.coin,x,y+5)
}

function padTexture(c,p,charged) {
  const w = 384
  const fill = fraction(p.paid,p.cost)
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
  const caption=compact(p.cost-p.paid)
  c.font='1000 177px "Arial Black",Arial,sans-serif'
  const size=Math.min(177,177*329/c.measureText(caption).width)
  c.font='1000 '+size+'px "Arial Black",Arial,sans-serif'
  c.fillText(caption,192,146)
  stamp(c,192,288,61)
}

function pad(scene) {
  const map = canvasMap(384,384,() => {})
  const label = flat(scene,new MeshBasicMaterial({map,transparent:true,depthWrite:false}),2.14,2.14,0,0.035,0)
  return {label,key:''}
}

const crateGeometry=container().geometry()
function cache(scene,i) {
  const material=new MeshPhongMaterial({vertexColors:true,shininess:17,specular:0x444650})
  const root=new Group(),model=new Group()
  const stack=Array.from({length:i===1||i===2 ? 3 : 1},(_,k)=>{
    const piece=new Mesh(crateGeometry,material)
    piece.castShadow=piece.receiveShadow=true
    piece.position.y=k
    root.add(piece)
    return piece
  })
  if(i>=3){
    const wrap=new Shapes()
    for(const s of sides){
      wrap.box(0xdc641e,0.573*s,0.505,0,0.126,1.04,1.949)
      wrap.box(0x344555,0.565*s,0.437,0,0.196,0.207,1.998)
      wrap.box(0xffb047,0,0.517,s*0.963,0.535,0.113,0.024)
    }
    wrap.mesh(stack[0],material)
  }
  const gun=new Mesh(weaponGeometry('carbine'),material)
  gun.castShadow=gun.receiveShadow=true
  model.add(gun)
  scene.add(root,model)
  return {root,material,model,gun,stack}
}

export function stackHeight(box) {
  const fill=fraction(box.hp,box.total)
  return box.index && !box.at ? 0.27+2.73*fill : 0.231+0.769*fill
}

function drawSupply(display,box,g,time,shade) {
  const {root,material,model,gun,stack}=display
  root.visible=!!box && box.hp>0n
  const transfer=box && !root.visible && g.transfers.find(item=>item.box===box)
  model.visible=root.visible || !!transfer
  if (!model.visible) return
  const y=box.falling*8.6, height=stackHeight(box)
  root.position.set(box.x,y,box.z)
  if(box.falling>0){
    const t=box.falling
    root.rotation.y=Math.sin(time*3.28)*t*0.276
    root.rotation.x=Math.sin(time*3.83)*t*0.152
  }else{
    root.rotation.y=0
    root.rotation.x=0
  }
  for(const [k,piece] of stack.entries()) {
    piece.visible=height>k
    piece.scale.y=clamp(height-k,0.01,1)
  }
  root.rotation.z=box.flash*Math.sin(time*95)*0.386
  material.emissive.setRGB(box.flash*9,box.flash*8,box.flash*6.5)
  const t=transfer?1-transfer.time/0.32:0
  const spec=arms[box.gun]
  gun.geometry=weaponGeometry(box.gun)
  gun.position.z=-spec.length*0.5
  model.rotation.set(-0.23,1.811+Math.sin(time*1.78+box.index)*0.467+t*6.91,-0.19,'YXZ')
  model.scale.setScalar((1.806-0.826*t)/spec.length)
  model.position.set(box.x+(g.player.x-box.x)*t,
    (height+y+0.492)*(1-t)+t*1.39+3.68*t*(1-t)+Math.sin(time*4)*0.058,
    box.z+(g.player.z-box.z)*t)
  if (root.visible) shade(box.x,box.z,2.3)
}

// The stacked rims and embossed glyph rotate in flight. Once flat, one
// twelve-sided blank with the struck face baked on top has the same silhouette.
function moneyOnGround(scene) {
  const map=canvasMap(96,96,(c,w,h)=>{
    c.fillStyle='#c37a1b'
    c.fillRect(0,0,w,h)
    c.textAlign='center'
    c.textBaseline='middle'
    stamp(c,48,48,48)
    const glint=c.createLinearGradient(32,2,64,94)
    glint.addColorStop(0,'#ffffcca9')
    glint.addColorStop(0.45,'#fff1a021')
    glint.addColorStop(0.88,'#cc5f000a')
    glint.addColorStop(1,'#fffadf8a')
    c.fillStyle=glint
    c.fillRect(0,0,w,h)
  })
  const model=new CylinderGeometry(0.207,0.204,0.075,12)
  const uv=model.attributes.uv, normals=model.attributes.normal
  for(let i=0;i<uv.count;i++)if(normals.getY(i)<0.9)uv.setXY(i,0.071,0.105)
  return new Batch(scene,model,new MeshBasicMaterial({map}),3072,false)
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
    this.scene=scene
    this.material=material
    const gateFace=canvasMap(448,250,gateMap)
    this.gates=Array.from({length:GATE_COUNT*2},()=>arch(scene,gateFace))
    this.towers=g.pads.map(()=>pad(scene))
    this.types=new Map()
    this.caches=Array.from({length:6},(_,i)=>cache(scene,i))
    this.chute=parachute().mesh(scene,material)
    this.drone = walker(material)
    scene.add(this.drone.root)
    this.coins = currency(scene)
    this.flatCoins=moneyOnGround(scene)
    this.shine = new Color()
  }

  towersAndGates(g,time,shade) {
    for (const [i,display] of this.gates.entries()) drawGate(display,g.gates[i],g.player)
    for (const model of this.types.values()) model.root.visible=false
    for (const [i,p] of g.pads.entries()) {
      const station = this.towers[i]
      const {label} = station
      label.visible = !p.level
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
      const {type,x,z}=p.turret
      if (!this.types.has(type)) this.types.set(type,buildTurret(this.scene,this.material,type))
      const model=this.types.get(type), {root}=model
      root.visible=true
      root.position.set(x,0,z)
      const rise=clamp((0.92-p.build)*2.4,0.015,1)
      root.scale.y=rise*(1+Math.sin(rise*Math.PI)*0.15)
      animateTurret(model,p.turret,p.level,time)
      shade(root.position.x,root.position.z,1.97)
    }
  }

  supplies(g,time,shade) {
    for (const [i,display] of this.caches.entries()) drawSupply(display,g.boxes[i],g,time,shade)
    const drop=g.boxes[g.boxes.length-1]
    this.chute.visible=drop.falling>0
    if(this.chute.visible){
      const root=this.caches[drop.index].root
      this.chute.position.copy(root.position)
      this.chute.rotation.copy(root.rotation)
      this.chute.scale.y=clamp(drop.falling/0.092,0.051,1)
    }
    const {root,swivel,legs,cannon} = this.drone
    root.visible = !!g.drone
    if (g.drone) {
      const d = g.drone
      root.position.set(d.x,0.045*Math.sin(d.gait*2),d.z)
      root.rotation.y = Math.PI
      swivel.rotation.y = d.yaw-Math.PI
      cannon.rotation.x=-d.recoil*0.084
      cannon.position.z=-d.recoil*0.172
      for(const {joint,knee,foot,dir} of legs){
        const swing=dir*Math.sin(d.gait),rise=Math.max(0,dir*Math.cos(d.gait))
        joint.rotation.x=0.166*swing
        joint.position.y=1.036+rise*0.114
        knee.rotation.x=-0.354*swing-0.136*rise
        foot.rotation.x=-knee.rotation.x-joint.rotation.x
      }
      shade(d.x,d.z,1.45)
    }
  }

  draw(g,time,visible,shade) {
    this.towersAndGates(g,time,shade)
    this.supplies(g,time,shade)
    for (const c of g.coins) {
      if (!visible(c.x,c.z)) continue
      const scale = (c.magnet ? 1.18-0.62*(c.travel/c.duration)**4 : clamp(COIN_LIFE-c.age,0.02,1))*(c.rare ? 1.19 : 1)
      const airborne=c.magnet || c.y>0.08 || c.vy!==0
      const spin = airborne ? c.age*15+c.spin : Math.sin(c.spin)*0.075
      const gleam = c.magnet ? 0.639 : Math.max(0,Math.cos(time*4.3+c.spin))**23
      this.shine.setRGB(1+gleam,1+gleam,1+3*gleam)
      const coins=airborne?this.coins:this.flatCoins
      coins.put(null,this.shine,c.x,c.y+0.009*c.spin,c.z,c.spin,spin,0,scale)
      shade(c.x,c.z,0.366)
    }
    this.coins.flush()
    this.flatCoins.flush()
  }
}
