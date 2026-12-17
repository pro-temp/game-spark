import {
  STEP, TAU, FORMATION, HALF_WIDTH, FRONT, BACK, angle, avoidBody, blocked, clamp, confine, dist2,
  pathPoint, randomStream, sectorAt, applies, COIN_LIFE, TEAM_SPEED, PAD_X, PAD_Z, turn
} from './harbor.js'
import { Tide, enterBoss, advanceBoss } from './tide.js'
import { aimHeight, fireVolley, stepShots } from './volley.js'
import { conveyors, nextWave, stepGates } from './reinforce.js'
import { minCount, maxCount } from './numbers.js'
import { stepHazards, onDeath } from './hazards.js'

// Concentric ranks fill in from the centre. Soldiers are never resized to fit
// the formation. Beyond the physical rows, platoons share the firing load.
const formation = [[0,0]]
for (let r=1; formation.length<FORMATION; r++) {
  const size = Math.min(6*r,FORMATION-formation.length)
  for (let j=0;j<size;j++) {
    const a = TAU*((j%2)*0.5 + Math.floor(j/2)/size + (r%2 ? 0.083 : 0))
    const radius = r*0.576
    formation.push([Math.sin(a)*radius,Math.cos(a)*radius])
  }
}

function supply(box, index) {
  return {...box, type:'supply', index, total:box.hp, radius:1.16, flash:0, falling:0}
}

export class Game {
  constructor(index) {
    this.index = index
    this.sector = sectorAt(index)
    this.rng = randomStream(this.sector.seed)
    this.loot = randomStream(this.sector.seed ^ 0xb7c8)
    this.wave = 0
    this.unit = this.sector.unit
    this.bounty = this.sector.denomination * (applies(this,'hoard') ? 3n : 1n)
    this.hazards = []
    this.hazardClock = 8.4
    this.slow = 0
    this.gateCount = 0
    this.weapon = 'pistol'
    this.armory = []
    this.power = 1n
    this.fireSlots = []
    this.transfers = []
    this.time = 0
    this.tick = 0
    this.outcome = ''
    this.events = []
    this.player = {x: 0, z: 5.49, vx: 0, vz: 0, speed: 0, hp: 3, shield: 0, upgraded: false}
    this.crew = []
    this.troops = 1n
    this.topCrew = 1n
    this.setStrength(1n)
    this.bank = 5n
    this.collected = 0n
    this.kills = 0
    this.coins = []
    this.shots = []
    this.gates = conveyors(this)
    this.pads = [-1,1].map((s,i) => ({
      x:PAD_X*s, z:PAD_Z, level:0, cost:this.sector.cost, paid:0n,
      active:false, build:0, dwell:0,
      turret:{x:PAD_X*s, z:-0.28, cooldown:0, yaw:Math.PI, recoil:0, side:-1, spin:0,
        type:this.sector.towers[i], weight:0n}
    }))
    this.crate = {type:'crate', gun:this.sector.guns[0], index:0, x:0,z:0,hp:7n,total:7n,radius:1.13,flash:0,falling:0}
    this.caches = this.sector.caches.map((box,i)=>supply(box,i+1))
    this.boxes = [this.crate,...this.caches]
    this.nextDrop = 0
    this.pickup = 0
    this.drone = null
    this.boss = null
    this.tide = new Tide(this)
    this.hint = 'weapon'
  }

  get radius() {
    return 0.36 + Math.sqrt(this.crew.length-1) * 0.257
  }

  signal(type, at = this.player, value = 0) {
    this.events.push({type, x: at.x, z: at.z, value})
  }

  setStrength(n) {
    this.troops = n
    this.topCrew = maxCount(n,this.topCrew)
    const count = Number(minCount(n,BigInt(FORMATION)))
    this.crew.length = Math.min(count,this.crew.length)
    while (this.crew.length<count) {
      const slot = this.crew.length
      const [ox,oz] = formation[slot]
      this.crew.push({
        x:this.player.x, z:this.player.z, ox, oz, slot,
        yaw:slot ? this.crew[0].yaw : Math.PI, stride:Math.PI, gait:slot*2.4,
        pitch:0, walk:0, recoil:0, spawn:slot ? 0.28 : 0, captain:slot===0
      })
    }
  }

  get magnetRadius() {
    return 0.55+this.radius*0.87
  }

  equip(gun) {
    if (!this.armory.includes(gun)) return
    this.weapon = gun
    this.signal('equip',this.player,gun)
  }

  upgradeTower(i) {
    const pad = this.pads[i]
    if (!pad.level || pad.build>0) return
    if (this.bank<pad.cost) {
      this.signal('shortfall',pad,pad.cost-this.bank)
      return
    }
    this.bank -= pad.cost
    pad.level++
    pad.turret.weight *= 12n
    pad.cost *= 10n
    pad.build = 0.32
    this.signal('promote',pad,pad.level)
  }

  move(input) {
    const p = this.player, oldX = p.x, oldZ = p.z
    let {x, z} = input
    if (input.goal) {
      const point = pathPoint(p, input.goal, 0.45)
      x = point.x - p.x
      z = point.z - p.z
      const d = Math.max(0.65, Math.hypot(x, z))
      x /= d
      z /= d
      if (dist2(input.goal, p) < 0.04) input.goal = null
    }
    const speed = this.slow>0 ? TEAM_SPEED*0.67 : TEAM_SPEED
    p.vx += (x * speed - p.vx) * (x ? 0.34 : 0.51)
    p.vz += (z * speed - p.vz) * (z ? 0.34 : 0.51)
    p.x += p.vx * STEP
    p.z += p.vz * STEP
    const boss = this.boss
    const grounded = boss && boss.phase !== 'leap' && !blocked(p, boss)
    if (grounded) avoidBody(p, boss, 0.59)
    for (const box of this.boxes) avoidBody(p, box, 0.35)
    confine(p, 0.45, oldZ)
    p.speed = Math.hypot(p.x-oldX,p.z-oldZ)/STEP

    for (const m of this.crew) {
      const prevX = m.x, prevZ = m.z
      const ease = m.captain ? 1 : 0.23
      // Close ranks while filing through the breach, then fan back out.
      const width = clamp(Math.abs(p.z)*0.65,0.74,1)
      m.x += (p.x + m.ox * width - m.x) * ease
      m.z += (p.z + m.oz * width - m.z) * ease
      if (grounded) avoidBody(m, boss, 0.38)
      for (const box of this.boxes) avoidBody(m, box, 0.27)
      confine(m, 0.24, prevZ)
      const dist = Math.hypot(m.x - prevX, m.z - prevZ)
      if (dist > 0.001) {
        const dir = Math.atan2(m.x - prevX, m.z - prevZ)
        const reverse = Math.cos(dir - m.yaw) < 0
        m.stride = turn(m.stride, reverse ? dir + Math.PI : dir, 0.26)
        m.gait += dist * (reverse ? -3.71 : 3.71)
      }
      m.walk += (Math.min(1, dist * 15) - m.walk) * 0.28
      m.spawn = Math.max(0, m.spawn - STEP)
    }
    if (this.drone) {
      const d = this.drone
      const x = p.x + (this.sector.side*(this.radius+1.11)), z = p.z + 0.63
      const vx = x - d.x, vz = z - d.z
      const speed = Math.min(0.084, 6.4 * STEP / Math.max(0.01, Math.hypot(vx,vz)))
      d.x += vx * speed
      d.z += vz * speed
      d.gait += Math.hypot(vx,vz) * speed * 3.1
    }
  }

  interact() {
    const p = this.player
    nextWave(this)
    stepGates(this)
    const drop = this.sector.drops[this.nextDrop]
    if (drop && this.time>=drop.at) {
      const box = supply(drop,this.boxes.length)
      box.falling = 0.94
      this.boxes.push(box)
      this.nextDrop++
      this.signal('airdrop',box,box.gun)
    }
    for (const b of this.boxes) {
      b.flash = Math.max(0,b.flash-STEP)
      if (b.falling>0) {
        b.falling = Math.max(0,b.falling-STEP)
        if (!b.falling) this.signal('land',b)
      }
    }
    for (let i=this.transfers.length-1;i>=0;i--) {
      const f = this.transfers[i]
      f.time -= STEP
      if (f.time>0) continue
      this.transfers.splice(i,1)
      if (f.box===this.crate) {
        p.upgraded = true
        this.pickup = 0
      }
      this.armory.push(f.box.gun)
      this.weapon = f.box.gun
      this.power = 1n<<BigInt(this.armory.length-1)
      this.signal('upgrade',p,f.box.gun)
      if (f.box.walker) {
        this.drone = {gait:0,x:f.box.x,z:f.box.z,yaw:0,cooldown:0,recoil:0}
        this.signal('drone',f.box)
      }
    }
    for (const pad of this.pads) {
      pad.build = Math.max(0, pad.build - STEP)
      pad.active = !pad.level && Math.max(Math.abs(pad.x - p.x), Math.abs(pad.z - p.z)) <= 1.06
      pad.dwell = pad.active ? pad.dwell + STEP : 0
      // Brushing the tile on the way to the gate lane should not spend a coin.
      if (!pad.active || pad.dwell < 0.09 || p.speed > 2.1 || !this.bank) continue
      const installment = minCount(minCount(this.bank,pad.cost-pad.paid),(pad.cost+44n)/45n)
      this.bank -= installment
      pad.paid += installment
      if (this.tick%3===0) this.signal('pay',pad)
      if (pad.paid===pad.cost) {
        pad.level = 1
        pad.active = false
        pad.build = 0.92
        pad.turret.weight = this.sector.unit * 85n
        pad.cost *= 3n
        this.signal('build',pad,pad.turret.type)
      }
    }
  }

  drop(at,worth) {
    const a = this.loot()*TAU, v = 0.39+this.loot()*2.05
    this.coins.push({
      x:at.x,z:at.z,y:0.63, vx:Math.sin(a)*v,vz:Math.cos(a)*v,vy:2.7+this.loot()*2.1,
      age:0,spin:a,worth:this.bounty*BigInt(worth),rare:worth>1,magnet:false
    })
  }

  gather() {
    const p = this.player, reach = this.magnetRadius**2
    let kept = 0, amount = 0n, newFlight=false
    for (const c of this.coins) {
      c.age += STEP
      const d2 = dist2(c, p)
      if (!c.magnet && c.age>0.19 && d2<reach && !blocked(c,p)) {
        c.magnet = true
        if (!newFlight) this.signal('magnet',c)
        newFlight=true
        c.fromX=c.x; c.fromZ=c.z; c.fromY=c.y
        c.travel=0
        c.duration=0.22+Math.sqrt(d2)*0.065
      }
      if (c.magnet) {
        c.travel += STEP
        const t = Math.min(1,c.travel/c.duration), k=t*t*(3-2*t)
        const arc = Math.sin(t*Math.PI)
        c.x = c.fromX + (p.x-c.fromX)*k + arc*Math.sin(c.spin)*0.36
        c.z = c.fromZ + (p.z-c.fromZ)*k + arc*Math.cos(c.spin)*0.36
        c.y = c.fromY + (1.43-c.fromY)*k + arc*0.64
        if (t===1) {
          amount += c.worth
          continue
        }
      } else if (c.y > 0.075 || c.vy > 0) {
        c.vy -= STEP * 19
        c.x = clamp(c.x + c.vx * STEP, -HALF_WIDTH, HALF_WIDTH)
        c.z = clamp(c.z + c.vz * STEP, FRONT, BACK)
        c.y += c.vy * STEP
        if (c.y < 0.075) {
          c.y = 0.075
          c.vy = c.vy < -1.8 ? -c.vy * 0.29 : 0
          c.vx *= 0.36
          c.vz *= 0.36
        }
      }
      if (c.age < COIN_LIFE || c.magnet) this.coins[kept++] = c
    }
    this.coins.length = kept
    if (amount) {
      this.bank += amount
      this.collected += amount
      this.signal('collect', p, amount)
    }
  }

  hurt(from, damage, directSlam = false) {
    const p = this.player
    if ((p.shield > 0 && !directSlam) || this.outcome) return
    // One hit wipes a fraction of active battalions, never a fictitious extra
    // hit on the captain. A direct ground slam remains fatal at any strength.
    const loss = directSlam ? this.troops-1n :
      minCount(this.troops-1n,(this.troops*BigInt(12*damage)+99n)/100n)
    const bodies = Number(minCount(loss,12n))
    for (let i=0;i<bodies;i++) {
      const m = this.crew[this.crew.length-1-i]
      this.events.push({type:'casualty',x:m.x,z:m.z,yaw:angle(from,m)+i*0.32,body:{...m}})
    }
    if (directSlam) p.hp=0
    else if (this.troops<=2n || !loss) p.hp=Math.max(0,p.hp-Math.max(0,damage-Number(loss)))
    this.setStrength(this.troops-loss)
    p.shield = 1.35
    const a = angle(from, p)
    p.vx += Math.sin(a) * 11
    p.vz += Math.cos(a) * 11
    // Contact breaks the surround, buying time to reach a reinforcement gate.
    for (const u of this.tide.units) {
      if (dist2(p, u) > 16 || blocked(p, u)) continue
      const away = angle(p, u)
      u.vx = Math.sin(away) * 19
      u.vz = Math.cos(away) * 19
      u.delay = 0.48
    }
    this.signal('hurt',p,loss || BigInt(damage))
    if (p.hp === 0) {
      this.outcome = 'lost'
      this.signal('lost')
    }
  }

  hit(target,power,yaw,gun='') {
    if (target.hp<=0n) return
    if (target.corrosion>0)power*=2n
    if (target.barrier>0 && gun!=='voltaic') power=maxCount(1n,power/4n)
    if (target.type==='boss' && target.phase==='recover') power=power*3n/2n
    if (target.armor>0n && Math.cos(yaw-target.yaw)<-0.26 && gun!=='rail' && gun!=='marksman') {
      const blocked = minCount(target.armor,power)
      target.armor -= blocked
      power -= blocked
      if (!target.armor) this.signal('breakShield',target)
    }
    target.hp = maxCount(0n,target.hp-power)
    target.flash = 0.085
    const surface = 0.78*target.radius
    this.events.push({
      type: 'hit', x:target.x-Math.sin(yaw)*surface, z:target.z-Math.cos(yaw)*surface,
      y:aimHeight(target), box:!!target.total, elite:target.special || target.type==='boss', broken:target.hp === 0n, yaw, power, gun
    })
    if (target.hp > 0) {
      if (target.type === 'worker' || target.type === 'heavy') {
        const kick = target.type === 'worker' ? 2.72 : 1.14
        target.vx = Math.sin(yaw) * kick
        target.vz = Math.cos(yaw) * kick
      }
      return
    }
    switch (target.type) {
      case 'crate':
      case 'supply':
        if (target===this.crate) this.pickup = 0.32
        this.transfers.push({box:target,time:0.32})
        this.signal('open',target)
        break
      case 'boss':
        this.outcome = 'won'
        this.signal('won', target)
        break
      default:
        this.kills++
        onDeath(this,target)
        if (target.type==='mule') {
          for(let i=0;i<7;i++)this.drop(target,8)
        }
        else if (target.type==='ram') this.drop(target,12)
        else if (target.special || target.type==='heavy') this.drop(target,4)
        else if (this.loot()<0.47) this.drop(target,1)
        this.events.push({type: 'fall', x: target.x, z: target.z, yaw, body: target})
    }
  }

  step(input) {
    if (this.outcome) return
    this.tick++
    this.time = this.tick * STEP
    this.player.shield = Math.max(0, this.player.shield - STEP)
    this.slow = Math.max(0,this.slow-STEP)
    this.move(input)
    this.gather()
    this.interact()
    if (!this.boss && this.time >= this.sector.time) enterBoss(this)
    this.tide.step()
    if (this.outcome) return
    if (this.boss) advanceBoss(this)
    if (this.outcome) return
    stepHazards(this)
    if (this.outcome) return
    fireVolley(this)
    stepShots(this)
    this.tide.units = this.tide.units.filter(u => u.hp > 0)
    const latest=this.boxes[this.boxes.length-1]
    if (this.boss) this.hint = 'boss'
    else if (!this.player.upgraded) this.hint = 'weapon'
    else if (this.troops < this.unit*5n) this.hint = 'gate'
    else if (latest.at && latest.hp && !latest.falling && this.time-latest.at<3.25) this.hint='drop'
    else if (this.pads.some(p => !p.level)) {
      const funded = this.pads.some(p => !p.level && p.paid + this.bank >= p.cost)
      this.hint = funded ? 'build' : 'collect'
    } else this.hint = this.caches.some(c => c.hp > 0) ? 'cache' : 'hold'
  }
}
