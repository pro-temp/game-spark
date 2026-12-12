import { SKILL_SECONDS, heroes } from './heroes.js'
import { championTick, companionVolley } from './champion-skills.js'
import { attack, profile } from './boss-patterns.js'
import { Gates, capacity } from './gates.js'
import { Armory } from './armory.js'
import { perks, offer, applyCard, rollPods, fillRow, rollHorde } from './loot.js'
export const clamp = (a, lo, hi) => Math.min(hi, Math.max(lo, a))
export const random = (a, b) => a + Math.random() * (b - a)
export const EDGE = 5.65
export const STEP = 1 / 60
const enemies = {
  walker: {hp:4, speed:4.7, radius:.48, damage:12, score:100},
  runner: {hp:3, speed:7.8, radius:.41, damage:10, score:150},
  tank: {hp:24, speed:3.8, radius:.69, damage:19, score:350},
  spitter: {hp:11, speed:4.1, radius:.5, damage:13, score:200},
  crawler: {hp:4, speed:5.9, radius:.45, damage:11, score:175},
  bloater: {hp:10, speed:4.6, radius:.68, damage:18, score:260},
  shield: {hp:12, speed:4.1, radius:.59, damage:18, score:320},
  screamer: {hp:8, speed:4.8, radius:.5, damage:14, score:240},
}
const lanes = [-4.1, 0, 4.1]
const elites = ['crawler','shield','crawler','bloater','screamer','tank']
const crowdLimit = 304
const reach = 9.6
const waveTimes = [22, 23, 11, 24, 25, 12]
const hpScale = [.5, 1.8, 4, 11, 24, 35]
const spawnRate = [.55, .48, .46, .405, .38, .36]
const podHealth = [85, 350, 820, 1320, 1960, 2430]

// World distances run from the hero (0) towards the far side of the bridge (+s).
// Each spatial cell stores a linked list of targets. Fast shots query the full
// segment travelled during a fixed step, including both sides of a cell border.
const COLS = 10, ROWS = 23
const col = x => clamp(Math.floor((x + 10) * .5), 0, COLS - 1)
const row = s => clamp(Math.floor((s + 4) * .5), 0, ROWS - 1)

export class Game {
  constructor(effects) {
    this.fx = effects
    this.grid = Array(COLS * ROWS).fill(null)
    this.bullets = []
    this.contacts = []
    this.unused = []
    this.targets = []
    this.danger = []
    this.input = {axis:0, target:null}
    this.reset('story')
  }
  reset(mode,operator='assault') {
    this.mode = mode
    this.mount = null
    this.armory = new Armory(this)
    this.gates = new Gates()
    this.build = new Set()
    this.horde = null
    this.shields = this.arcTime = this.endlessPower = 0
    this.amp = this.haste = this.howlCooldown = this.tankCount = 0
    this.picks = []
    this.targets.length = this.danger.length = 0
    this.grid.fill(null)
    for (const b of this.bullets) {
      b.seen.length = 0
      this.unused.push(b)
    }
    this.bullets.length = this.contacts.length = 0
    this.score = this.kills = this.combo = this.comboTime = this.maxCombo = 0
    this.distance = this.time = this.freeze = 0
    this.boss = null
    this.done = null
    this.wave = this.cleared = this.flightId = 0
    this.reviveUsed=false
    this.charge = 32
    this.finishing = 0
    this.setOperator(operator)
    this.hero = {x:0, v:0, hp:100, immune:0, recoil:0, flash:0}
    this.level = {split:0, power:0, rapid:0, drone:0, pierce:0, blast:0}
    this.gunTime = this.droneTime = this.shot = 0
    this.input.axis = 0
    this.input.target = null
    this.nextWave()
  }
  setOperator(id) {
    this.operator=id
    this.flight=null
    this.nextCast=0
    this.skillLeft=this.pulseLock=0
    this.counterPending=this.deflectPending=false
    this.shields=this.startingShields
    for (const m of this.targets) m.frozen=false
  }
  get startingShields() {
    return (this.operator==='guard'?1:0)+(this.build.has('aegis')?2:0)
  }
  get skillDuration() {
    return SKILL_SECONDS + (this.build.has('burst') ? 2 : 0)
  }
  get activeSkill() {
    return this.skillLeft>0 ? this.operator : null
  }
  get raging() {
    return this.activeSkill==='assault'
  }
  nextWave() {
    this.wave++
    const w = this.stage = Math.min(5, this.wave - 1)
    this.bossWave = this.wave % 3 === 0
    this.overtime = Math.max(0, this.wave - 6)
    this.pattern = this.overtime ? (this.bossWave ? 5 : 4) : w
    this.waveTime = this.bunch = this.reward = 0
    this.nextSpawn = this.wave%3===1 ? 1.27 : .1
    this.nextFlank = this.wave===1 ? 1.87 : .78
    this.surge = this.bossWave ? .56 : random(.32, .44)
    this.length = waveTimes[this.pattern]
    // Beyond the bridge, resistance grows exponentially. Physical limits on
    // density, speed and damage leave a path through the horde at every tier.
    this.scale = hpScale[w] * 1.33**this.overtime
    this.threat = Math.min(2.2,1.08**this.overtime)
    this.pace = Math.min(1.5,1+w*.038+this.overtime*.025)
    this.interval = Math.max(.31,spawnRate[this.pattern]*.964**this.overtime)
    this.eliteChance = w<3 ? 0 : Math.min(.36,.04+(w-3)*.03+this.overtime*.02)
    this.horde = rollHorde(this)
    this.picks = offer(this)
    this.shields = this.startingShields
    this.input.axis = 0
    this.input.target = null
    this.hero.v = 0
    if (this.wave > 1) {
      this.hero.hp = Math.min(100, this.hero.hp + (this.wave <= 4 ? 30 : 17))
    }
  }
  choose(index) {
    const key=this.picks[index]
    if (!key) return
    applyCard(this,key)
    this.picks=[]
    this.pods=rollPods(this)
    this.offered=new Set()
    this.fx.sound('wave')
    if (this.wave>1) {
      this.hero.immune=Math.max(this.hero.immune,.55)
      this.fx.banner('第 ' + this.wave + ' 波', this.horde[0])
    } else this.drop(0)
    if (this.wave%3===1) {
      for (let j=0; j<11; j++) this.pack(14.2+j*2.03,10+j%2,0,12)
    }
  }
  get progress() {
    return Math.min(1, this.waveTime / this.length)
  }
  get baseShots() {
    return clamp(1+this.level.split*2+this.gates.extra,1,capacity)
  }
  get shots() {
    return this.baseShots + (this.raging ? 4 : 0)
  }
  get rate() {
    const streak=this.operator==='assault' && this.comboTime>0 && this.combo>=20
    return (streak?1.1:1) * (8.5 + this.level.rapid * 2.5) * (this.build.has('clock') ? 1.3 : 1) * (this.raging ? 1.55 : 1) * (this.haste>0 ? 1.25 : 1)
  }
  get power() {
    return (1+heroes[this.operator].bonus/100) * (2 + this.level.power * 1.5) * (this.build.has('rage') ? 1.55 : 1) * (1+this.endlessPower*.14) * (this.amp>0 ? 1.5 : 1)
  }
  drop(index) {
    const order = fillRow(this,index)
    const first = this.wave === 1 && !index
    const potential = this.power * this.baseShots * (8.5 + this.level.rapid*2.5)
    const durability = Math.ceil(Math.min(podHealth[this.stage]*(1+this.overtime*.3), potential*.69))
    for (let i = 0; i < 3; i++) {
      const type = order[i]
      if (!type) continue
      const hp = first ? (i === 1 ? 8 : 19) : durability
      this.pod(type,lanes[i],first ? 12 : 17.4,hp,order)
    }
    this.reward++
  }
  pod(type,x,s,hp,group=null) {
    this.targets.push({type,x,s,hp,max:hp,pod:true,group,speed:type==='oil' ? 4.75 : 3.52,r:1.05,flash:0,age:0})
  }
  pack(s,count,center,width,kind='walker',flank=false) {
    for (let i = 0; i < count && this.targets.length<crowdLimit; i++) {
      const x = center + ((i + .5) / count - .5) * width + random(-.2,.2)
      let type = typeof kind === 'string' ? kind : kind[i % kind.length]
      if (!flank && type==='walker' && this.eliteChance && Math.random()<this.eliteChance) type=elites[Math.floor(Math.random()*elites.length)]
      if (type==='tank') {
        if (this.tankCount>=32) type='walker'
        else this.tankCount++
      }
      const m = enemies[type]
      const hp = Math.ceil(m.hp * this.scale)
      const armor = type==='shield' ? Math.ceil(hp*.85) : 0
      const damage=Math.round(m.damage*this.threat*(flank ? .6 : this.wave<=2 ? .77 : 1))
      this.targets.push({type,x,s:s+random(-.7,.7),hp,max:hp,r:m.radius,damage,
        phase:random(0,6.28),speed:m.speed*random(.93,1.06)*this.pace,
        flash:0,age:0,thrown:false,slow:0,armor,armorMax:armor,boost:0,howl:0,fuse:0,pounce:null,flank,emerge:flank ? .55 : 0})
    }
  }
  flank() {
    const side=this.hero.x<0 ? -1 : 1
    const count=this.wave===1 ? 9 : this.wave<4 ? 12 : 18
    for (let i=0;i<count;i++) {
      const x=(i%2 ? -side : side)*(6.04-Math.floor(i%6/2)*.8)
      this.pack(2.83+Math.floor(i/6)*1.0,1,x,.25,i%4 ? 'walker' : 'crawler',true)
    }
    this.nextFlank=this.waveTime+(this.boss ? 1.78 : Math.max(.96,1.62-this.stage*.11-this.overtime*.045))
  }
  // A short, dense rush breaks up the thinner lanes. An oil drum in the
  // vanguard rewards switching lanes to clear the front and keep the combo.
  rush(size,w,side) {
    const lines = 3 + (w>=3 ? 3 : 0)
    for (let j=0; j<lines; j++) {
      this.pack(25.5+j*2.35,size+(j%2),0,12)
    }
    this.pod('oil', side*4.1, 23, 4+w*4)
    if (w>=3) this.pack(21,3,0,11,['shield','tank','shield'])
    if (w>=2) this.pack(24,1,0,1,'screamer')
    if (w>=1) this.pack(26,1,side*2.7,1,'bloater')
    if (w===0) this.pack(25,2,-side*3.8,3.4,'crawler')
    if (w>=2) this.pack(24,4,-side*3.8,3.9,'runner')
    this.surge = this.surge < .5 ? random(.72,.85) : 2
    this.nextSpawn += 2 * this.interval
  }
  spawn() {
    const n = this.bunch++, w = this.stage
    const formation = Math.floor(Math.random()*5)
    const side = Math.random()<.5 ? -1 : 1
    const size = 10 + Math.min(3,w) + (n%3)
    if (this.boss) {
      const count = this.boss.enraged ? 9 : 6
      this.pack(26,count,-side*4.25,3.9,'walker')
      this.pack(28,count,side*4.25,3.9, w > 2 ? ['runner','walker'] : 'walker')
      if (n%4 === 1) {
        const type=n%8===1 ? 'heal' : this.level.power<perks.power.max ? 'power' : 'amp'
        this.pod(type,n%8===1 ? 4.2 : -4.2,16,Math.ceil(podHealth[w]*.23))
      }
      this.nextSpawn = this.waveTime + Math.max(1.48,(this.boss.enraged ? 1.85 : 2.6)-.05*this.overtime)
      return
    }
    if (this.progress >= this.surge) {
      this.rush(size,w,side)
      return
    }
    if (w>=1 && n%8===6) this.pack(22,7,0,12,'shield')
    if (w>=1 && n%5===1) this.pack(28,2,side*3,3.8,['shield','crawler'])
    if (w>=1 && n%6===2) this.pack(27,1,side*3.7,1,'bloater')
    if (w>=3 && n%7===3) this.pack(30,1,side*5,1,'spitter')
    if (n%3===1 && this.horde[1]!=='boss') {
      const type=this.horde[1]
      if (type==='walker') this.pack(33,size,0,11)
      else this.pack(30,type==='runner' ? 4 : 2,0,10,type)
    }
    if (formation === 2 && n%2===0) {
      this.pack(31,size,0,12)
      this.pack(34,size,0,11)
      this.pod('oil', lanes[(n+1)%3], 28, 4 + w * 3)
    } else if (formation === 1) {
      this.pack(31,size-1,side * 2.6,7, w ? ['walker','runner','walker'] : 'walker')
      if (w >= 1) this.pack(29,1,-side * 3,1, w >= 3 && n%8 === 1 ? 'spitter' : 'tank')
    } else if (formation === 3 && w > 0) {
      this.pack(31, size, 0, 12, w > 2 ? ['walker','runner','walker','tank'] : ['walker','walker','runner'])
    } else if (formation===4 && w>0) {
      this.pack(29,4,-4,3.9,['walker','runner'])
      this.pack(29,4,4,3.9,['runner','walker'])
      if (w>=3) this.pack(32,3,0,4,['walker','tank','walker'])
    } else {
      this.pack(31,size,0,12)
      if (w >= 3 && n%4 === 0) this.pack(34, 5, 0, 11, 'runner')
    }
    this.nextSpawn += this.interval * (formation === 2 ? 1.38 : 1)
  }
  spawnBoss(rank=this.wave/3) {
    const hard = rank>=2
    const hp = this.mode==='range'? 18000 : Math.round((hard ? 69000 : 13500)*1.17**this.overtime)
    this.boss = {...profile(rank),type:hard ? 'inferno' : 'brute',skill:'',
      boss:true, hard, hp, max:hp, x:0,s:30,r:hard ? 2.42 : 2.1,age:0,phase:0,track:0,attack:2.1,
      round:Math.floor(random(0,3)),enraged:false,flash:0,windup:0}
    this.targets.push(this.boss)
    this.fx.banner('首领出现',this.boss.name,'#ff7253')
    this.fx.sound('roar')
    this.fx.shake(1)
  }
  warn(x,r,time,damage,source=null) {
    this.danger.push({x,r,time,total:time,damage,source})
    this.fx.sound('alert')
  }
  moveBoss(b,dt) {
    const depth=b.form>=4 ? 7.26+Math.sin(b.age*1.7)*.64 : b.form===2?7.65:8.1
    b.s = Math.max(depth, b.s - dt * 7.5)
    b.phase = Math.min(3,b.age)*3.5 + b.age*1.8
    b.windup = Math.max(0,b.windup-dt)
    if (!b.windup) {
      b.track+=dt*(b.enraged ? 1.55 : 1.05)
      const sway=b.form===1?3.05:b.form===2?3.29:2.67
      b.x=Math.sin(b.track)*sway
      if(b.form>=3)b.x+=Math.cos(b.track*2.1)*.43
    }
    if (!b.enraged && b.hp < b.max * .46) {
      b.enraged=true
      this.fx.sound('roar')
      this.fx.banner('狂怒阶段','避开红色区域','#ff7253')
    }
    if (b.follow) {
      b.follow.wait-=dt
      if (b.follow.wait<=0) {
        this.warn(b.follow.x,2.06,.97,b.follow.damage)
        Object.assign(this.danger[this.danger.length-1],{kind:b.follow.kind,color:b.color})
        b.follow=null
      }
    }
    b.attack -= dt
    if (b.attack <= 0) attack(this,b)
  }
  howl(m) {
    m.thrown=true
    m.howl=.6
    this.howlCooldown=1.85
    this.fx.ring(m.x,m.s,6,0xa977ff,.6)
    this.fx.sound('roar')
    for (const other of this.targets) {
      if (other===m || other.pod || other.boss || other.hp<=0) continue
      if ((m.x-other.x)**2+(m.s-other.s)**2<36) other.boost=2.4
    }
  }
  advance(m,dt) {
    const h=this.hero
    m.slow=Math.max(0,m.slow-dt)
    m.boost=Math.max(0,m.boost-dt)
    m.howl=Math.max(0,m.howl-dt)
    if (m.emerge>0) {m.emerge=Math.max(0,m.emerge-dt);return}
    if (m.fuse>0) return
    const runner=m.type==='runner', crawler=m.type==='crawler'
    if ((m.flank || (crawler && m.s<6.5)) && m.pounce===null) m.pounce=h.x
    const locked=m.pounce!==null
    const lunge=(m.type==='tank' && m.s<7) || locked
    const stride=m.flank ? (crawler ? 4.5 : 2.7) : m.speed*(lunge ? 1.8 : 1)
    const speed=Math.min(15,stride*(m.slow ? .55 : 1)*(m.boost ? 1.37 : 1))
    m.phase+=dt*speed*2.16
    m.s-=dt*speed
    if (locked) {
      // Commit to the lane chosen at takeoff so the player can sidestep it.
      const range=dt*(m.flank?8.3:7)
      m.x+=clamp(m.pounce-m.x,-range,range)
    } else {
      const chase=runner || crawler ? clamp((19-m.s)*.45,0,4.2) : clamp((14-m.s)*.28,0,2.55)
      const sway=Math.sin(m.phase*.34)*(crawler ? 5.7 : runner && m.s>7 ? 2.8 : .21)
      m.x=clamp(m.x+(clamp((h.x-m.x)*1.9,-chase,chase)+sway)*dt,-6.05,6.05)
    }
    if (m.type==='screamer' && !m.thrown && !this.howlCooldown && m.s<21 && m.s>7) this.howl(m)
    if (m.type==='spitter' && m.s<21 && m.s>12 && !m.thrown && !this.boss && !this.danger.length) {
      m.thrown=true
      this.warn(h.x,1.56,1.12,Math.round(14*this.threat))
    }
    if (m.type==='bloater' && m.s<5.3 && m.s>1.7 && !this.danger.length && (!this.boss || this.boss.attack>1.3)) {
      m.fuse=1
      this.warn(m.x,2.15,m.fuse,m.damage,m)
    }
    if (m.s<m.r+.47 && Math.abs(m.x-h.x)<m.r+.54 && m.s>-.5) {
      this.hurt(m.damage)
      m.hp=0
    }
    if (m.s < -2) m.hp=0
  }
  moveTargets(dt) {
    this.grid.fill(null)
    this.howlCooldown=Math.max(0,this.howlCooldown-dt)
    this.tankCount=0
    const h = this.hero
    for (const m of this.targets) {
      if (m.hp <= 0) continue
      m.age += dt
      m.flash = Math.max(0, m.flash - dt*6)
      if (m.boss) this.moveBoss(m,dt)
      else if (m.pod) {
        m.s -= dt * m.speed
        if (m.s < .3) m.hp = 0
      } else {
        m.frozen=this.activeSkill==='frost' && m.s<=10 && !m.emerge
        if (!m.frozen) this.advance(m,dt)
      }
      if (m.type==='tank' && m.hp>0) this.tankCount++
      if (!m.boss && m.hp>0 && !m.emerge) {
        const cell = row(m.s) * COLS + col(m.x)
        m.next = this.grid[cell]
        this.grid[cell] = m
      }
    }
    for (let i=this.danger.length-1; i>=0; i--) {
      const a = this.danger[i]
      if (a.source && a.source.frozen) continue
      a.time -= dt
      if (a.source) a.source.fuse=a.time
      if (a.time<=0) {
        if (a.source) {
          a.source.hp=0
          this.fx.explode(a.x,a.source.s,a.r)
        }
        if (Math.abs(h.x-a.x)<a.r) this.hurt(a.damage,Boolean(a.kind))
        this.fx.strike(a)
        this.danger.splice(i,1)
      }
    }
  }
  hurt(amount,bossStrike=false) {
    const h = this.hero
    if (this.finishing) return
    if (this.activeSkill==='guard') {
      this.counterPending=true
      if(bossStrike) this.deflectPending=true
      return
    }
    if (h.immune>0) return
    if (this.shields) {
      this.shields--
      h.immune=2
      this.gain(30)
      this.fx.sound('ready')
      return
    }
    if (this.build.has('rage')) amount=Math.round(amount*1.25)
    h.hp = Math.max(0,h.hp-amount)
    h.immune=this.wave<=3 ? 1.35 : 1
    h.flash=.45
    if(!h.hp && this.operator==='phoenix' && !this.reviveUsed) {
      this.reviveUsed=true
      h.hp=50
      h.immune=2.5
      h.flash=0
      this.fx.rebirth(h.x)
      return
    }
    this.fx.hurt(amount)
    this.comboTime = 0
    this.combo = 0
    this.freeze=.058
    if (!h.hp) this.done='loss'
  }
  gain(amount) {
    if (this.charge>=100 || this.skillLeft>0) return
    this.charge = Math.min(100,this.charge+amount*(this.build.has('burst') ? 1.3 : 1))
    if (this.charge===100) this.fx.sound('ready')
  }
  unleash() {
    if (this.charge<100 || this.done || this.finishing || this.skillLeft>0 || this.picks.length) return
    this.skillLeft=this.skillDuration
    this.nextCast=0
    this.charge=0
    this.hero.immune=Math.max(1.1,this.hero.immune)
    this.fx.activate(this.operator,this.hero.x)
    if (this.raging) this.boom(this.hero.x,0,10,48*this.scale)
    if (this.activeSkill==='guard') this.shockwave()
  }
  shockwave() {
    this.pulseLock=.4
    this.counterPending=false
    const attacker=this.deflectPending ? this.boss : null
    this.deflectPending=false
    this.fx.reflect(this.hero.x,attacker)
    if(attacker)this.hit(attacker,attacker.max*.08,false)
    const damage=Math.max(this.scale*25,this.power*this.baseShots*2.4)
    this.boom(this.hero.x,0,13,damage)
  }
  updateSkill(dt) {
    this.pulseLock=Math.max(0,this.pulseLock-dt)
    if (this.skillLeft<=0) return
    if (heroes[this.operator].unlock) championTick(this,dt)
    if (this.skillLeft<=dt) {
      if (this.operator==='frost') {
        this.fx.shatter(this.hero.x)
        for (const m of this.targets) if(m.frozen && m.hp>0) this.hit(m,m.hp,false)
      }
      if (this.operator==='guard') this.shockwave()
    }
    this.skillLeft=Math.max(0,this.skillLeft-dt)
  }
  boom(x,s,r,amount) {
    for (const m of this.targets) {
      if (m.hp<=0 || m.mount || (m.pod && m.type!=='oil')) continue
      if ((x-m.x)**2+(s-m.s)**2<(r+m.r)**2) this.hit(m,amount,false)
    }
  }
  upgrade(m) {
    const t = m.type
    if (t==='oil') {
      this.fx.explode(m.x,m.s,5.2)
      this.boom(m.x,m.s,5.2,36*this.scale)
      return
    }
    // Releasing one pod lets its neighbours roll downhill. The player can
    // still collect them by sweeping into the next lane quickly enough.
    if (m.group) {
      for (const p of this.targets) if (p.group===m.group) p.speed = this.wave===1 && this.waveTime<3 ? 8.5 : 19
    }
    let title = perks[t].title
    if (t==='amp' || t==='haste') {
      this[t]=6
      title=t==='amp'?'威力 +50%':'射速 +25%'
    } else if (t==='battery') {
      this.charge=Math.min(100,this.charge+50)
      if (this.charge===100) this.fx.sound('ready')
    } else if (t==='heal' || this.level[t]>=perks[t].max) {
      const delta = Math.min(30,100-this.hero.hp)
      if (delta) {
        this.hero.hp += delta
        title = '修复 +'+delta
      } else {
        this.hero.immune = Math.max(this.hero.immune,3)
        title='护盾 3 秒'
      }
    } else this.level[t]++
    if (this.build.has('clock')) this.hero.immune=Math.max(1,this.hero.immune)
    this.score+=250
    this.fx.pickup(m,title)
  }
  hit(m,amount,critical,frontal=false,fixed=0) {
    if (m.mount) {
      this.fx.sparks(m.x,1.41,m.s,0xffcb34,4,4)
      this.fx.sound('clang')
      if (--m.hp<=0) this.armory.obtain(m)
      m.flash=1
      return
    }
    if (m.emerge>0 && !this.finishing) return
    // Beams and chain reactions can reach the distant ranks, but do their
    // full damage only on the near half of the bridge.
    if (!m.pod && !m.boss && !m.frozen && !this.finishing && m.s>7) {
      const falloff=Math.max(.065,(11.5-m.s)/4.5)
      amount*=m.armor && frontal ? falloff*.24 : falloff
    }
    if (m.boss && this.activeSkill==='frost') amount*=2
    if ((m.boss||m.type==='tank'||m.type==='shield') && this.build.has('titan')) amount*=2
    if (m.type==='shield') {
      if (!m.armor) amount*=1.75
      else if (frontal) {
        const absorbed=Math.min(m.armor,amount)
        m.armor-=absorbed
        amount-=absorbed
        if (!m.armor) {
          this.fx.sparks(m.x,1.2,m.s,0x84eaff,16,5)
          this.fx.sound('clang')
        }
        if (!amount) {m.flash=.42;return}
      }
    }
    amount+=fixed
    m.hp-=amount
    m.flash=1
    this.fx.hit(m,amount,critical)
    if (m.hp>0) return
    if (m.pod) { this.upgrade(m); return }
    this.combo = this.comboTime > 0 ? this.combo+1 : 1
    this.comboTime=2.15
    this.maxCombo = Math.max(this.maxCombo,this.combo)
    this.kills++
    if (this.build.has('leech') && this.kills%35===0) this.hero.hp=Math.min(100,this.hero.hp+3)
    if (this.build.has('titan') && m.boss) this.hero.hp=Math.min(100,this.hero.hp+35)
    this.gain(.76 / (1 + this.stage*.21) + (m.type==='tank' ? 2 : 0))
    this.score+= (m.boss ? 5000 : enemies[m.type].score) * Math.min(5,1+Math.floor(this.combo/15))
    if (m.boss) {
      if (this.mode!=='range') this.cleared=this.wave
      this.fx.bossDown(m)
      this.boss=null
      this.danger.length = 0
      this.finishing=2.05
      this.freeze=.14
      this.score += 5000
      for (const other of this.targets) {
        if (other.hp>0 && !other.pod) this.hit(other,other.hp,false)
      }
    } else {
      this.fx.kill(m,this.combo)
      if (m.type==='bloater') {
        const i=this.danger.findIndex(a=>a.source===m)
        if (i>=0) this.danger.splice(i,1)
        this.fx.explode(m.x,m.s,3.5)
        this.boom(m.x,m.s,3.5,8*this.scale)
      }
      if (this.build.has('nova') && this.kills%8===0) {
        this.fx.explode(m.x,m.s,3.2)
        this.boom(m.x,m.s,3.2,this.power*5)
      }
    }
  }
  fire(x,s,slope,damage,kind,pierce,drone=false) {
    const b = this.unused.pop() || {seen:[]}
    b.x=x; b.s=s; b.slope=slope; b.damage=damage; b.kind=kind
    b.pierce=pierce
    b.drone=drone
    b.muzzle=drone?x:this.hero.x+.28
    b.start=s
    b.weapon=this.mount
    b.chill=this.operator==='frost' && this.shot%5===4 && kind!==4
    this.bullets.push(b)
  }
  volley() {
    const h = this.hero, l = this.level, fury = this.raging
    h.recoil=1
    const wings = (this.shots-1)/2
    const echo = this.build.has('echo') && this.shot%4===3
    const spread = fury ? Math.min(.057,.392/wings) : Math.min(.041, (.093 + Math.max(0,wings-4)*.031)/Math.max(1,wings))
    const burst = l.blast && (this.shot % (5-l.blast) === 0)
    const kind = fury ? 2 : burst ? 3 : l.pierce ? 1 : 0
    let aim = 0, best = 100
    for (const m of this.targets) {
      if (m.hp<=0 || m.s<.5 || m.emerge) continue
      const dx = m.x - h.x
      const cost = m.s + Math.abs(dx)*3
      if (cost<best && Math.abs(dx)<m.r+.44) {
        best=cost
        aim = clamp(dx / Math.max(3,m.s),-.105,.105)
      }
    }
    for (let j=-wings; j<=wings; j++) {
      const edge = this.build.has('fan') && Math.abs(j)===wings
      const damage=this.power*(edge ? 2 : 1)
      this.fire(h.x+j*.163,.64,Math.abs(j)<1 ? aim+j*spread : spread*j,damage,kind,l.pierce+(fury ? 2 : 0))
      if (echo) this.fire(h.x+j*.163,1.34,Math.abs(j)<1 ? aim+j*spread : spread*j,damage,5,Infinity)
    }
    this.shot++
    if(heroes[this.operator].unlock)companionVolley(this)
    this.armory.volley()
    if (this.build.has('beam') && this.shot%15===0) {
      this.fx.beam(h.x)
      for (const m of this.targets) {
        if (m.hp>0 && m.s>0 && Math.abs(m.x-h.x)<m.r+.55) this.hit(m,this.power*12,false)
      }
    }
    this.fx.fire(h.x,kind,this.mount)
  }
  drones() {
    for (let i=0; i<this.level.drone; i++) {
      const x = this.hero.x+(i===0 ? -1 : 1)*1.57
      let aim = 0, best = Infinity
      for (const m of this.targets) {
        if (m.hp<=0 || m.pod || m.s<1) continue
        const dx=m.x-x
        const cost = m.s + Math.abs(dx)*.8
        if (cost < best) {
          best=cost
          aim=clamp(dx / (m.s*.9),-.7,.7)
        }
      }
      const link=this.build.has('wing')
      this.fire(x,.8,aim,this.power*1.35,link && this.level.blast ? 3 : 4,1+(link ? this.level.pierce : 0),true)
    }
  }
  collide(b,ds) {
    const x1=b.x+ds*b.slope, s1=b.s+ds
    this.gates.cross(this,b,s1)
    const start = col(Math.min(b.x,x1)-1.2), end = col(Math.max(b.x,x1)+1.2)
    const from = row(b.s-1.2)*COLS, to = row(s1+1.2)*COLS
    // A piercing shot can overlap several targets for several ticks. Collect
    // contacts in travel order and remember every target until shot recycling.
    const contacts=this.contacts
    contacts.length=0
    const boss=this.boss
    if (boss && b.s<boss.s && s1>boss.s-1.2 && Math.abs(x1-boss.x)<boss.r && !b.seen.includes(boss)) {
      contacts.push(boss)
    }
    for (let r=from; r<=to; r+=COLS) {
      for (let c=start; c<=end; c++) {
        for (let m=this.grid[r+c]; m; m=m.next) {
          if (m.hp<=0 || m.s<b.s-.16 || m.s>s1+m.r) continue
          if (Math.abs(m.x-b.x-b.slope*clamp(m.s-b.s,0,ds)) > m.r+.11 || b.seen.includes(m)) continue
          let i=contacts.length
          while (i && contacts[i-1].s>m.s) {contacts[i]=contacts[i-1];i--}
          contacts[i]=m
        }
      }
    }
    for (const m of contacts) {
      if (m.hp>0 && this.impact(b,m)) return true
    }
    b.s=s1; b.x=x1
    return b.s>reach || Math.abs(x1)>8.25
  }
  impact(b,m) {
    const sharp=this.build.has('crit')
    const crit = !m.pod && Math.random() < (sharp ? .3 : .12)
    const amount=b.damage * (crit ? sharp ? 3 : 2 : 1) * (m.slow>0 ? 2 : 1)
    const frontal=Math.abs(b.slope)<.25
    this.hit(m,amount,crit,frontal)
    if (frontal && m.armor>0 && b.kind!==5) return true
    if (!m.pod) {
      if (!m.boss) {
        if (this.build.has('frost')) m.slow=1.3
        else if (b.chill) m.slow=Math.max(m.slow,.82)
      }
      if (b.kind===3) {
        b.kind=0
        const hot=this.build.has('flame')
        this.fx.explode(m.x,m.s,hot ? 2.55 : 1.7,true)
        this.boom(m.x,m.s,hot ? 2.55 : 1.7,b.damage*(hot ? 1.7 : .85))
      }
      if (this.build.has('arc') && this.arcTime<=0) this.chain(m)
    }
    if (!b.pierce) return true
    b.pierce--
    if (this.build.has('rail')) b.damage=Math.min(this.power*6,b.damage*1.4)
    b.seen.push(m)
    return false
  }
  chain(start) {
    this.arcTime=.14
    let from=start
    const visited=[start]
    for (let i=0; i<3; i++) {
      let near, best=25
      for (const to of this.targets) {
        if (to.pod || to.hp<=0 || visited.includes(to)) continue
        const d=(to.s-from.s)**2+(to.x-from.x)**2
        if (d<best) {near=to; best=d}
      }
      if (!near) break
      this.fx.arc(from,near)
      this.hit(near,this.power*1.25,false)
      from=near
      visited.push(near)
    }
  }
  step(dt) {
    if (this.done || this.picks.length) return
    this.arcTime-=dt
    if (this.freeze>0) {this.freeze-=dt; return}
    const h=this.hero
    const ending = this.finishing>0
    const world = dt * (ending ? .32 : this.raging ? .7 : 1)
    this.time+=dt
    this.distance+=world*3.95
    this.waveTime+=world
    this.comboTime=Math.max(0,this.comboTime-world)
    this.amp=Math.max(0,this.amp-dt)
    this.haste=Math.max(0,this.haste-dt)
    if (ending) {
      this.finishing=Math.max(0,this.finishing-dt)
      if (this.finishing<=0) {
        if (this.mode==='story' && this.wave===6) this.done='win'
        else if (this.mode!=='range') {this.nextWave();return}
      }
    } else if (this.mode!=='range') {
      const wave=this.pods
      if (this.reward<wave.length && this.waveTime >= wave[this.reward]) this.drop(this.reward)
      if (this.waveTime>=this.length && !this.boss) {
        if (this.bossWave) this.spawnBoss()
        else {this.cleared=this.wave;this.nextWave();return}
      }
      if (this.waveTime>=this.nextFlank) this.flank()
      if (this.waveTime>=this.nextSpawn) this.spawn()
    }
    const dest = this.input.target
    const v = dest===null ? this.input.axis * 13.4 : clamp((dest-h.x)*22,-28,28)
    h.v += (v-h.v) * Math.min(1,dt * (dest===null ? 19 : 29))
    h.x=clamp(h.x+h.v*dt,-EDGE,EDGE)
    h.immune=Math.max(0,h.immune-dt)
    h.flash=Math.max(0,h.flash-dt)
    h.recoil=Math.max(0,h.recoil-dt*12)
    this.gain(dt*(this.boss ? 5.5 : 1.5))
    this.updateSkill(dt)
    this.armory.step(dt)
    this.gates.step(this,world)
    this.moveTargets(world)
    // A counter can kill an exploding enemy and remove its pending strike.
    // Resolve it only after all contacts and telegraphs have been processed.
    if (this.counterPending && (!this.pulseLock || this.deflectPending)) this.shockwave()
    if (this.done) return
    this.gunTime-=dt
    this.droneTime-=dt
    if (this.gunTime<=0) {
      if (!ending) this.volley()
      this.gunTime+=1/this.rate
    }
    if (this.droneTime<=0) {
      if (!ending) this.drones()
      this.droneTime+=.165
    }
    for (let i=this.bullets.length-1; i>=0; i--) {
      const b=this.bullets[i]
      if (!this.collide(b,dt*36)) continue
      b.seen.length=0
      this.unused.push(b)
      const tail=this.bullets.pop()
      if (i<this.bullets.length) this.bullets[i]=tail
    }
    let live=0
    for (const m of this.targets) if (m.hp>0) this.targets[live++]=m
    this.targets.length=live
  }
}
