import { STEP, TAU, HALF_WIDTH, FRONT, BREACH, CRUSH_RADIUS, MAX_MOB, applies, angle, avoidBody, blocked, clamp, confine, dist2, length2, turn } from './harbor.js'

import { specialAction, mark, offensive } from './hazards.js'

export const profile = {
  ram:[140,14,0.55,1.54],mule:[32,1.71,0.424,1.19],sapper:[13,1.26,0.344,1.13],
  phase:[12,2.18,0.315,1.02],carrion:[28,1.61,0.439,1.21],glider:[9,2.27,0.317,1.06],
  worker:[2,1.66,0.288,1],runner:[1,3.58,0.255,0.93],heavy:[11,1.32,0.436,1.31],
  shield:[14,1.37,0.43,1.17],demolition:[7,2.09,0.33,1.09],spitter:[10,1.27,0.36,1.13],
  surgeon:[14,1.21,0.33,1.04],hound:[4,4.25,0.24,1],hive:[24,1.31,0.44,1.27],
  sniper:[12,1.14,0.32,1.11],leaper:[9,2.36,0.31,1.06],howler:[18,1.4,0.416,1.22],
  warden:[23,1.28,0.4,1.19],brood:[2,3.77,0.218,0.72]
}

const cells = 32
const offsets = [-cells-1, -cells, -cells+1, -1, 0, 1, cells-1, cells, cells+1]
const cellIndex = unit => (Math.floor(unit.z) + 16) * cells + Math.floor(unit.x) + 16

// All attackers use one shared grid. Work only grows with the local crowd.
export class Tide {
  constructor(game) {
    this.game = game
    this.units = []
    this.head = new Int32Array(cells * cells)
    this.queue = 0
    this.serial = 0
    this.nextRush = 11
    this.rush = null
    this.eliteClock = 3.61
    this.raid = 0
    for (let row = 0; row < 10; row++) {
      for (let col = 0; col < 25; col++) {
        const x = (col - 12) * 0.827 + game.rng() * 0.57 - 0.285
        let z = -3.88 - row * 0.842 - Math.abs(x) * 0.059 - game.rng() * 0.61
        for (const box of game.caches) {
          if (length2(x - box.x, z - box.z) < 1.78 ** 2) z -= 3.73
        }
        z = Math.max(FRONT, z)
        const escort = row===2 && (col===8 || col===17)
        const type = escort ? game.sector.threats[col===8?0:1] : 'worker'
        this.spawn(x,z,row*0.24+game.rng()*0.51+0.43,type)
      }
    }
  }

  spawn(x,z,delay,type) {
    const g=this.game
    if(!type) {
      const roll=g.rng()
      const armor=applies(g,'siege') ? 0.182 : 0.063+0.035*g.sector.difficulty
      type=roll<armor && g.time>7 ? 'heavy' : roll>0.824 ? 'runner':'worker'
    }
    const [hp,speed,radius,scale]=profile[type]
    const special=!['worker','runner','heavy','brood'].includes(type)
    const magnitude = g.time<4.6 ? 1n : g.unit*(g.sector.landmark ? 4n**BigInt(g.wave) : 1n)
    const full = BigInt(hp)*magnitude*(g.time>5 ? 4n:1n)
    this.units.push({
      id:++this.serial,x,z,type,special,full,hp:full,armor:type==='shield'?full*2n:0n,
      skin:Math.floor(g.rng()*12),radius,scale:scale*(0.91+g.rng()*0.171),
      speed:speed*(0.93+g.rng()*0.23)*g.sector.speed,phase:g.rng()*TAU,
      yaw:Math.atan2(-x,6-z),flash:0,delay,vx:0,vz:0,air:0,flight:null,barrier:0,haste:0,corrosion:0,feeds:0,
      cool:g.time<1 ? 4.9+g.rng() : 0.36+g.rng()*0.78,
      lane:(g.rng()-0.5)*(BREACH*2-1.35),
      dx:0,dz:0,next:-1,walk:0
    })
  }

  specialists() {
    const g=this.game
    this.eliteClock-=STEP
    if(this.eliteClock>0) return
    this.eliteClock=(g.boss?2.25:1.57)-g.sector.difficulty*0.54
    const pack=applies(g,'hoard') || applies(g,'reinforcements') || g.sector.landmark
    const amount=(pack?3:2)+(g.wave>=2?1:0)
    const rng=g.rng
    const pool=g.sector.threats
    let count=0
    for (const u of this.units) if(u.special) count++
    const extra = applies(g,'brood') ? 'hive' : applies(g,'blackout') ? 'leaper' :
      applies(g,'sandstorm') ? 'hound' : applies(g,'crossfire') ? 'sniper' :
      applies(g,'siege') ? 'shield' : ''
    for(let i=0;i<amount && this.units.length<MAX_MOB && count<18;i++,count++){
      const type=i===0&&extra ? extra : pool[(this.raid+i)%pool.length]
      const side=(i+this.raid)%2?1:-1
      let x=side*HALF_WIDTH,z=-2.4-rng()*7.6
      if(i===2 || length2(x-g.player.x,z-g.player.z)<33){
        x=(g.player.x>0?-1:1)*(2.42+5.8*rng())
        z=FRONT
      }
      if(length2(x-g.player.x,z-g.player.z)<30) x=g.player.x<0?HALF_WIDTH:-HALF_WIDTH
      this.spawn(x,z,0,type)
    }
    this.raid++
  }

  reinforce() {
    const g = this.game
    const boss = g.boss !== null
    // A surge is a separate, visible front rather than damage on a timer.
    if (!boss && g.time >= this.nextRush) {
      this.nextRush += 13
      this.queue += 27
      this.beginRush()
      g.signal(this.rush ? 'charge' : 'surge')
    }
    this.specialists()
    const bonus = applies(g,'reinforcements') ? 6 : 0
    const rate = boss ? 19 : 9 + Math.min(36,g.time*1.61)+bonus
    this.queue += STEP * rate * g.sector.pressure
    const cap = boss ? 190 : MAX_MOB-22
    while (this.queue >= 1 && this.units.length < cap) {
      this.queue--
      let x = (g.rng() * 2 - 1) * HALF_WIDTH
      let z = FRONT + g.rng() * 0.5
      if (g.rng() < 0.43) {
        x = Math.sign(x) * HALF_WIDTH
        z = -2 - g.rng() * 10
      }
      // No new enemy may pop into existence in the player's path.
      if (length2(x - g.player.x, z - g.player.z) < 36) {
        x = g.player.x < 0 ? HALF_WIDTH : -HALF_WIDTH
      }
      this.spawn(x, z, 0)
    }
    this.queue = Math.min(this.queue, 6)
  }

  beginRush() {
    const g = this.game, p = g.player
    let unit = null, best = 11 * 11
    for (const u of this.units) {
      const d = dist2(p, u)
      if (u.special || u.hp<=0n || d < 4.5 ** 2 || d >= best || blocked(u,p)) continue
      unit = u
      best = d
    }
    if (!unit) return
    const yaw = angle(unit, p)
    unit.type = 'ram'
    unit.scale=profile.ram[3]
    unit.radius=profile.ram[2]
    unit.special=true
    unit.hp=unit.full=g.unit*BigInt(profile.ram[0]+Math.floor(80*g.sector.difficulty))
    unit.yaw = yaw
    unit.delay = unit.vx = unit.vz = 0
    const windup = 1.23 - g.sector.difficulty*0.23
    const reach = Math.sqrt(best) + 1.13
    this.rush = {unit, yaw, reach, windup, clock: 0, x: unit.x, z: unit.z}
  }

  charge(r) {
    const u = r.unit
    const distance = Math.max(0, r.clock - r.windup) * profile.ram[1]
    const oldZ = u.z
    u.x = r.x + Math.sin(r.yaw) * distance
    u.z = r.z + Math.cos(r.yaw) * distance
    confine(u, u.radius, oldZ)
    u.yaw = r.yaw
    u.walk = distance > 0 ? 1 : 0
    u.phase += distance > 0 ? 0.43 : 0.031
    if (distance >= r.reach) {
      u.delay = 0.87
      this.rush = null
      this.game.signal('skid', u)
    }
  }

  separate(unit, cell) {
    const {head, units} = this
    for (const offset of offsets) {
      for (let i = head[cell + offset]; i !== -1; i = units[i].next) {
        const other = units[i]
        const dx = unit.x - other.x, dz = unit.z - other.z
        const d2 = dx * dx + dz * dz
        const space = unit.radius + other.radius
        if (d2 >= space * space || d2 < 1e-8) continue
        const push = (space / Math.sqrt(d2) - 1) * 0.38
        unit.dx += dx * push
        unit.dz += dz * push
        other.dx -= dx * push
        other.dz -= dz * push
      }
    }
  }

  step() {
    const g = this.game, p = g.player
    if (this.rush) {
      if (this.rush.unit.hp <= 0) this.rush = null
      else this.rush.clock += STEP
    }
    this.reinforce()
    this.head.fill(-1)
    for (let i = 0; i < this.units.length; i++) {
      const u = this.units[i]
      u.flash = Math.max(0, u.flash - STEP)
      u.delay -= STEP
      u.cool -= STEP
      u.barrier = Math.max(0,u.barrier-STEP)
      u.haste = Math.max(0,u.haste-STEP)
      if (u.special && specialAction(g,u,dist2(p,u))) continue
      let tx = p.x, tz = p.z
      // Approach the breach in lanes, clearing the corner before steering sideways.
      if (p.z * u.z <= 0 && (Math.abs(u.x) > BREACH-0.4 || Math.abs(p.x) > BREACH-0.4)) {
        tx = u.lane
        tz = p.z >= 0 ? 1.2 : -1.2
      }
      const yaw = Math.atan2(tx-u.x,tz-u.z)
      u.yaw = turn(u.yaw, yaw, STEP * 6)
      const ranged=(u.type==='sniper'||u.type==='spitter'||u.type==='sapper') && dist2(p,u)<6.4**2
      const speed = u.delay>0 || ranged ? 0 : u.speed*(u.haste?1.56:1)*(u.flash>0 ? 0.57 : 1)
      u.dx = (Math.sin(u.yaw) * speed + u.vx) * STEP
      u.dz = (Math.cos(u.yaw) * speed + u.vz) * STEP
      u.vx *= 0.89
      u.vz *= 0.89
      const cell = cellIndex(u)
      this.separate(u, cell)
      u.next = this.head[cell]
      this.head[cell] = i
    }

    for (const u of this.units) {
      if (u.flight) continue
      if (this.rush && this.rush.unit === u) this.charge(this.rush)
      else {
        const oldZ = u.z, oldX = u.x
        u.x += clamp(u.dx, -0.24, 0.24)
        u.z += clamp(u.dz, -0.24, 0.24)
        confine(u, u.radius, oldZ)
        for (const box of g.boxes) avoidBody(u, box, 0.165)
        const moved = Math.hypot(u.x - oldX, u.z - oldZ)
        u.walk += (Math.min(1, moved * 44) - u.walk) * 0.2
        u.phase += moved * 3.74 + STEP * 0.66
      }
      if (u.delay <= 0 && dist2(p, u) < (g.radius + u.radius) ** 2 && !blocked(p, u)) {
        if(u.type!=='demolition') g.hurt(u,u.type==='heavy' || u.type==='ram'?2:1)
      }
    }
  }
}

export function enterBoss(g) {
  g.boss = {
    type: 'boss', hp: g.sector.health, x: 0, y: 0, z: -12.7,
    yaw:0, phase:'leap', clock:0, period:2.19,
    radius:1.63,flash:0,corrosion:0,cycle:0,targets:[],stride:0,rage:false,armor:0n
  }
  // The first leap enters from beyond the seawall. Once the boss lands
  // there is no damage cap, including on the very first recovery frame.
  aimLeap(g,true)
  g.signal('boss')
}

function change(b, phase, period) {
  b.phase = phase
  b.period = period
  b.clock = 0
}

function aimLeap(g,entry=false) {
  const b = g.boss, p = g.player
  b.fromX = b.x
  b.fromZ = b.z
  const x = clamp(p.x + p.vx * 0.18, -9.7, 9.7)
  let z = clamp(p.z + p.vz * 0.18, -11.6, 9.6)
  if (Math.abs(x) > 2 && Math.abs(z) < 1.85) z = z < 0 ? -1.85 : 1.85
  b.targets = [{x, z, radius: 2.85+g.sector.difficulty*0.45}]
  if (g.sector.landmark)offensive(g,x,z,entry?0.98:0.51)
  if (entry) b.yaw=angle(b,b.targets[0])
  else change(b,'aim',1.21-0.21*g.sector.difficulty)
}

function slam(g, marks) {
  for (const spot of marks) {
    const d = dist2(spot, g.player)
    if (d < spot.radius ** 2) {
      const direct = g.boss.phase === 'leap' && d < CRUSH_RADIUS ** 2
      g.hurt(spot,3,direct)
    }
    for (const u of g.tide.units) {
      if (dist2(spot, u) < (spot.radius + 0.6) ** 2) g.hit(u,g.unit*80n,angle(spot,u))
    }
    const area=g.sector.area
    if (g.boss.phase==='storm') {
      if (area===3||area===5||area===6) mark(g,area===3?'ice':area===5?'acid':'fire',spot.x,spot.z,spot.radius,STEP,1.87)
      g.signal(area===2||area===7?'lightning':'geyser',spot,spot.radius)
    } else {
      g.signal('slam',spot,spot.radius)
      if(area===3||area===5||area===6)mark(g,area===3?'ice':area===5?'acid':'fire',spot.x,spot.z,spot.radius,STEP,1.96)
      if(!g.boss.cycle && (area===1||area===2||area===7)){
        const type=area===1?'fire':area===2?'lightning':'shell'
        for(let i=-2;i<=2;i++){
          const angle=TAU*(i/5+0.1)
          const x=area===7?spot.x+i*2.57:spot.x+4.62*Math.sin(angle)
          const z=area===7?spot.z+2.51:spot.z+4.62*Math.cos(angle)
          mark(g,type,x,z,1.21,1.36+(i+2)*0.144,area===1?1.46:0)
        }
      }
      if(area===5 || area===4) for(let i=0;i<5 && g.tide.units.length<MAX_MOB;i++){
        const a=i*TAU/5
        g.tide.spawn(clamp(spot.x+Math.sin(a)*2,-10.45,10.45),clamp(spot.z+Math.cos(a)*2,-12.73,10.43),0.56,area===4?'hound':'brood')
      }
    }
  }
}

// A fixed wind-up, a ballistic leap, then a vulnerable recovery window.
export function advanceBoss(g) {
  const b = g.boss, p = g.player
  if (!b.rage && g.sector.landmark && b.hp*2n<g.sector.health) {
    b.rage=true
    g.tide.queue+=50
    g.signal('rage',b)
    for(let i=0;i<6;i++) {
      const a=TAU*i/6
      mark(g,'fire',p.x+Math.sin(a)*3.32,p.z+Math.cos(a)*3.32,1.03,1.41,1.44)
    }
  }
  b.clock += STEP
  b.corrosion=Math.max(0,b.corrosion-STEP)
  b.flash = Math.max(0, b.flash - STEP)
  const t = Math.min(1, b.clock / b.period)
  if (b.phase === 'hunt') {
    const dest = b.z * p.z < 0 ? {x: 0, z: Math.sign(p.z) * 1.6} : p
    b.yaw = turn(b.yaw, angle(b, dest), 0.07)
    if (dist2(b, p) > 4) {
      const speed = 2.23+g.sector.difficulty*0.86+(b.rage?0.54:0)
      const oldZ = b.z
      b.x += Math.sin(b.yaw) * STEP * speed
      b.z += Math.cos(b.yaw) * STEP * speed
      confine(b, 1.3, oldZ)
      b.stride += STEP * speed * 2.4
    }
    if (dist2(b, p) < 5 && !blocked(b, p)) g.hurt(b, 2)
    if (t === 1) aimLeap(g)
  } else if (b.phase === 'aim') {
    b.yaw = turn(b.yaw, angle(b, b.targets[0]), 0.14)
    if (t === 1) {
      change(b, 'leap', 0.59)
      g.signal('leap', b)
    }
  } else if (b.phase === 'leap') {
    if(!b.cycle && b.clock===STEP) g.signal('leap',b)
    const spot = b.targets[0]
    b.y = (b.cycle?16:19) * t * (1 - t)
    b.x = b.fromX + (spot.x - b.fromX) * t
    b.z = b.fromZ + (spot.z - b.fromZ) * t
    if (t === 1) {
      slam(g, b.targets)
      b.targets = []
      b.cycle++
      change(b, 'recover', 1.55)
    }
  } else if (b.phase === 'recover' && t === 1) {
    const area=g.sector.area
    if(area===0 && !g.sector.landmark) change(b,'hunt',2.25)
    else {
      const targets=[{x:p.x,z:p.z,radius:1.67}]
      for(let i=0;i<4;i++) {
        const a=i*Math.PI/2+b.cycle
        if(area===7 || area===4) {
          const spread=(i<2?-1:1)*(i%2+1)*2.78
          targets.push({x:p.x+(b.cycle%2?spread:0),z:p.z+(b.cycle%2?0:spread),radius:1.59})
        } else {
          const radius=area===5?3.24:4.12
          targets.push({x:p.x+Math.sin(a)*radius,z:p.z+Math.cos(a)*radius,radius:1.52})
        }
      }
      b.targets=targets
      change(b,'storm',1.52-g.sector.difficulty*0.28)
      g.signal('alert',b)
    }
  } else if (b.phase === 'storm' && t === 1) {
    slam(g, b.targets)
    b.targets = []
    if (b.rage || (g.sector.area===2 && b.cycle%2===0)) aimLeap(g)
    else change(b, 'hunt', 1.65)
  }
}
