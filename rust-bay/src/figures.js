import { Color, Matrix4 } from 'three'
import { Batch, pose } from './shapes.js'
import { clamp, FORMATION } from './harbor.js'
import { heldWeapon } from './volley.js'
import { weaponGeometry } from './weapons.js'
import { Crowd } from './crowd.js'
import { Mutants, livery } from './mutants.js'
import * as infantry from './infantry.js'
import * as infected from './infected.js'
import { legs, holdWeapon, braceWeapon } from './rig.js'

const base = new Matrix4(), torso = new Matrix4(), chest = new Matrix4(), joint = new Matrix4()
const hips = new Matrix4(), weapon = new Matrix4(), head = new Matrix4()
const tint = new Color(), skin = new Color(), shirt = new Color(), jeans = new Color()
const flash = new Color(5.6,3.47,1.46)
const sides = [-1,1]
const outfits = [
  [0xbdb7a1,0x253245,0xe1d2ba], [0x474045,0x594942,0xf3e5dc],
  [0xdddcd2,0x334560,0xd8c2af], [0x65524c,0x383b42,0xcaa68d],
  [0x8b453e,0x352f33,0xfff7ec], [0x586776,0x343339,0xf0ccbb],
  [0xaaa99d,0x443634,0x9c7966], [0x343237,0x53677e,0xe7dcc6],
  [0xd7cfc1,0x393e49,0xcccbb8], [0x555347,0x473623,0xeadacf],
  [0x857164,0x324256,0xccb097], [0x8a9295,0x373439,0xb39785]
].map(row => row.map(n => new Color(n)))

export class Figures {
  constructor(scene, fabric, rot) {
    this.batches = []
    const add = (shape, capacity, material) => {
      const batch = new Batch(scene,shape,material,capacity)
      this.batches.push(batch)
      return batch
    }
    const man = shape => add(shape,FORMATION + 16,fabric)
    const pair = shape => add(shape,(FORMATION + 16)*2,fabric)
    this.team = {
      torso: man(infantry.uniform()), head: man(infantry.helmet()),
      thigh: pair(infantry.trousers()), shin: pair(infantry.gaiter()),
      pouch: pair(infantry.legPouch()), shoe: pair(infantry.boot()),
      sleeve: pair(infantry.sleeve()), cuff: pair(infantry.cuff()), glove: pair(infantry.glove()),
      guns: new Map()
    }
    this.man=man
    this.mutants=new Mutants(add,rot)
    this.crowd=new Crowd(add,rot)
    const one = shape => add(shape,416,rot)
    const two = shape => add(shape,832,rot)
    this.mob = {
      skull: [0,1,2,3].map(v => one(infected.skull(v))),
      collar: one(infected.collar()), shirts: [0,1,2].map(v => one(infected.shirt(v))),
      hips: one(infected.hips()), thigh: two(infected.thigh()), shin: two(infected.shin()),
      shoe: two(infected.shoe()), upper: two(infected.bicep()), lower: two(infected.forearm()),
      sleeve: two(infected.tornSleeve())
    }
    this.fallen = []
  }

  member(m, g, time, finish, down) {
    const p=g.player, outcome=g.outcome, gun=heldWeapon(g,m)
    const fall = down ? Math.min(1,down.age*2.7) : outcome === 'lost' ? clamp(finish*2.5,0,1) : 0
    const power = m.walk*(1-fall)
    const height = 0.914 + (0.048*Math.cos(m.gait*2+Math.PI)-0.031)*power
    const jump = down ? Math.sin(fall*Math.PI)*0.64 - Math.max(0,down.age-0.72) : 0
    const y = height + (0.174-height)*fall*fall + jump
    const yaw = down ? down.yaw+Math.PI : m.yaw
    pose(base,down ? down.x : m.x,y,down ? down.z : m.z,yaw,-1.53*fall,fall*0.41)
    const a = m.stride-yaw
    const twist = clamp(Math.atan2(Math.sin(a),Math.cos(a)),-1.42,1.42)
    hips.makeRotationY(twist*power - 0.17*(1-power)).premultiply(base)
    const shine = 1 + m.spawn*2.83 + (p.shield > 0.35 ? 0.15 + Math.sin(time*26)*0.13 : 0)
    tint.setRGB(shine,shine + m.spawn*3,shine + m.spawn*6)
    legs(this.team,hips,height,m.gait,power,0.156,fall,tint,tint)
    const breath = Math.sin(time*3.78+m.gait)*0.007
    const long = gun!=='pistol', kick = m.recoil
    const lean = 0.139 + 0.045*power - 0.043*kick - fall*0.23
    pose(chest,0,breath,0,long ? -0.34 : -0.17,lean,Math.sin(m.gait)*power*0.046)
    torso.multiplyMatrices(base,chest)
    this.team.torso.set(torso,tint)
    const tilt = m.pitch
    this.team.head.put(base,tint,long ? -0.062 : -0.026,0.713+breath,0.169,
      0,0.074+tilt, long ? 0.14 : 0.06)
    const drop = outcome === 'won' ? Math.min(0.7,finish) : fall*0.93
    pose(weapon,long ? -0.141 : -0.041,0.567 + breath + 0.009*kick,
      (long ? 0.089 : 0.703) - (long ? 0.063 : 0.073)*kick,0,
      tilt - (long ? 0.064 : 0.27)*kick + drop,0)
    holdWeapon(this.team,base,chest,weapon,long,tint)
    weapon.premultiply(base)
    if(!this.team.guns.has(gun))this.team.guns.set(gun,this.man(weaponGeometry(gun)))
    this.team.guns.get(gun).set(weapon,tint)
  }

  enemy(u,time,fall,distant=false) {
    const mob = this.mob, outfit = outfits[u.skin]
    const phase = u.phase, beat = Math.sin(phase)
    const t = fall ? fall.age : 0
    const dead = clamp(t*3.41,0,1)
    const power = u.walk*(1-dead)
    const style = u.skin%3
    const slim = style === 1 && u.type === 'worker'
    const ram = u.type === 'ram'
    const wide = ram || u.type === 'heavy' || u.type==='shield'
    const size = u.scale, girth = size*(wide ? 1.42 : slim ? 0.871 : 1)
    const height = 0.902 + (0.032*Math.sin(phase*2-1.41)-0.024)*power
    const yaw = fall ? fall.yaw+Math.PI : u.yaw
    const toss = Math.sin(dead*Math.PI)*(0.32+0.22*Math.sin(u.id))
    const lift = height + (0.139-height)*dead*dead + toss - Math.max(0,t-0.68)*0.97
    pose(base,fall ? fall.x : u.x,lift*size+u.air*(1-dead),fall ? fall.z : u.z,yaw,
      -1.58*dead,Math.sin(u.id*4.2)*dead*0.72,girth,size,size)
    const bright = fall ? Math.max(0,1-t*9) : u.flash/0.085
    tint.setRGB(1,1,1).lerp(flash,bright)
    if (u.type==='hound'||u.type==='brood') {
      this.mutants.beast(u,time,fall,tint)
      return
    }
    skin.copy(outfit[2]).lerp(flash,bright)
    jeans.copy(outfit[1]).lerp(flash,bright)
    if(distant)return this.crowd.draw(u,time,base,tint,skin,jeans,height)
    shirt.copy(outfit[0])
    if (livery[u.type]) shirt.set(livery[u.type])
    shirt.lerp(flash,bright)
    mob.hips.set(base,jeans)
    legs(mob,base,height,phase,power,0.09,dead,jeans,tint)
    const running = u.type === 'runner' || ram || u.type==='leaper'
    const holding = (u.type==='shield'&&u.armor>0n) || u.type==='sniper'
    const tilt = holding ? 0.123 : 0.22 + 0.09*Math.sin(u.id*4.73) + (running ? 0.34 : 0.165)*power
    const sway = beat*0.123 + Math.sin(time*3.42+u.id)*0.091
    pose(torso,0,0,0,beat*(holding?0.05:0.255),tilt*(1-dead) - bright*0.26 + sway*0.37,sway*0.73)
    torso.premultiply(base)
    mob.collar.set(torso,skin)
    mob.shirts[style].set(torso,shirt)
    const hair = slim ? 2 : u.id%4
    pose(head,0,0.707,0.094,-0.17*beat,0.157-tilt*0.6+sway,0.23*Math.cos(u.id+time*2))
    head.premultiply(torso)
    mob.skull[hair].set(head,skin)
    this.mutants.dress(u,base,torso,head,tint)
    if (holding) return braceWeapon(mob,torso,u.type==='shield',skin)
    for (const s of sides) {
      const swing = s*beat * (running ? 0.9 : 0.51)*power
      const reach = (u.id+s)%3 === 0 ? 1 : 0
      const pitch = -0.66 - 0.47*reach + swing + 0.166*Math.sin(phase*0.6+u.id+s) - dead*0.85
      pose(joint,s*0.197,0.514,0,s*0.087,pitch,s*(0.202+sway*0.41+dead*0.57))
      joint.premultiply(torso)
      mob.upper.set(joint,skin)
      if (style === 2) mob.sleeve.set(joint,shirt)
      pose(head,0,-0.321,0,-s*(0.298+0.35*reach),
        -0.39-(running ? 0.88 : 0.39)+swing*0.24+dead*0.53,s*0.117)
      head.premultiply(joint)
      mob.lower.set(head,skin)
      if (u.type==='leaper')this.mutants.load(u.type).hands.set(head,tint)
    }
  }

  draw(g, time, dt, visible, shade, finish, unit) {
    const near=unit<46 ? 3.64**2 : 5.38**2
    for (const m of g.crew) {
      this.member(m,g,time,finish)
      shade(m.x,m.z,0.65)
    }
    for (const u of g.tide.units) {
      if (!visible(u.x,u.z,u.scale,u.air)) continue
      if (g.outcome === 'won') {
        const age = Math.max(0,finish-(u.id%7)*0.032)
        const yaw = Math.atan2(u.x-g.boss.x,u.z-g.boss.z)
        if (age < 1.16) this.enemy(u,time,{x:u.x+Math.sin(yaw)*3*age,z:u.z+Math.cos(yaw)*3*age,age,yaw})
        continue
      }
      const dx=u.x-g.player.x, dz=u.z-g.player.z
      this.enemy(u,time,null,u.type==='worker' && dx*dx+dz*dz>near)
      shade(u.x,u.z,u.scale*0.51)
    }
    for (let i = this.fallen.length - 1; i >= 0; i--) {
      const f = this.fallen[i]
      f.age += dt
      if (f.age >= 1.16) { this.fallen.splice(i,1); continue }
      const v = Math.max(0,(f.type === 'casualty' ? 10 : 6.4)-f.age*17)*dt
      f.x += Math.sin(f.yaw)*v
      f.z += Math.cos(f.yaw)*v
      if (!visible(f.x,f.z)) continue
      if (f.type === 'casualty') this.member(f.body,g,time,finish,f)
      else this.enemy(f.body,time,f)
      if (f.age < 0.8) shade(f.x,f.z,0.68)
    }
    for (const batch of this.batches) batch.flush()
  }
}
