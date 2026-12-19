import { battleText, statueText } from './copy.js'
import { expedition, campaignOffer, decide, fireSupport, chooseChapter, rollDeity, campaignLength, activeQuest } from './campaign.js'
import { advanceField, animateField, fieldRoute, fieldHorde, crossNodes, openingPack, fieldChapter } from './battlefield.js'
import { advanceUnit, unitDamage, unitFall, blocksArmor } from './horde.js'
import { startEncounter, advanceEncounter, primeReactor, recoilHit } from './encounters.js'
import { Flow } from './flow.js'
import { draw } from './random.js'
import { Divinity,sealDepth } from './divine.js'
import { SKILL_SECONDS, heroes } from './heroes.js'
import { shotReach, skillReach, skillTarget, ringDepth, bossDepth } from './combat-range.js'
import { championTick, companionVolley } from './champion-skills.js'
import { newTide, traceStars, canDive, dive } from './star-tide.js'
import { newClock, clockStep, rememberShot, newFox, foxStep, soul, canBurn, burn } from './legend-skills.js'
import { difficulties, victoryMedal } from './difficulty.js'
import { attack, profile } from './boss-patterns.js'
import { advanceRoad, plan } from './route.js'
import { Gates, centers } from './gates.js'
import { Statues } from './cores.js'
import { Armory } from './armory.js'
import { perks, links, canRedraw, offer, applyCard, fillRow, rollHorde } from './loot.js'
export const clamp = (a, lo, hi) => Math.min(hi, Math.max(lo, a))
export const random = (a, b) => a + Math.random() * (b - a)
export const EDGE = 5.65
export const STEP = 1 / 60
export const measurementSeconds=12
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
const elites = ['crawler','shield','crawler','bloater','screamer','tank']
const duelHealth=[18500,25000,31000,38500,46000,55000]
const crowdLimit = 304
const hpScale = [.72, 3, 6.5, 17, 36, 54]
const spawnRate = [1.08, .88, .78, .7, .62, .56]
const podHealth = [85, 350, 820, 1320, 1960, 2430]

// A hit may land after a phase change. Practice the move that was
// announced, even if the next pattern is already at a new health tier.
function practiceFor(m){
  const arena=m.chapter
  if(arena===4)return {type:'final',arena,index:m.index-8,phase:m.attackPhase}
  if(m.boss)return {type:'enemy',arena,index:m.elite?6:7,phase:m.attackPhase}
  return {type:'enemy',arena,index:m.index}
}

// World distances run from the hero (0) towards the far side of the bridge (+s).
// Each spatial cell stores a linked list of targets. Fast shots query the full
// segment travelled during a fixed step, including both sides of a cell border.
const front=(m,entry)=>m.boss?entry:m.s-m.r
// A wide split can pass through a corner of the torso and be outside
// again by the end of a single step. Intersect both slabs of the body.
function bossEntry(b,s1,boss){
  let s=Math.max(b.s,boss.s-bossDepth)
  const end=Math.min(s1,boss.s)
  if(s>end)return Infinity
  const dx=b.x+(s-b.s)*b.slope-boss.x
  if(Math.abs(dx)>boss.r){
    if(dx*b.slope>=0)return Infinity
    s+=(Math.abs(dx)-boss.r)/Math.abs(b.slope)
  }
  return s<=end?s:Infinity
}
const COLS = 10, ROWS = 30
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
  reset(mode,operator='assault',support=null,difficulty='normal') {
    this.mode = mode
    this.lab=-1
    this.exercise=null
    this.measure=null
    this.labFinal=0
    this.run=mode==='story'||mode==='endless'?expedition():null
    if(this.run)this.run.difficulty=mode==='story'?difficulty:'normal'
    this.resistance=1
    this.divine=new Divinity()
    this.duelTime = 0
    this.splits = []
    this.support = mode==='range' ? null : support
    this.redraws = 1
    this.medals = 0
    this.completed = 0
    this.dodges = this.counterTime = 0
    this.mount = null
    this.armory = new Armory(this)
    this.cores = new Statues(this.run)
    this.gates = new Gates()
    this.build = new Set()
    this.horde = null
    this.shields = this.arcTime = this.endlessPower = 0
    this.amp = this.haste = 0
    this.picks = []
    this.clearRoad()
    this.score = this.kills = this.combo = this.comboTime = this.maxCombo = 0
    this.distance = this.time = this.freeze = this.finishing = 0
    this.boss = null
    this.done = null
    this.downfall=null
    this.wave = this.cleared = this.flightId = 0
    this.reviveUsed=false
    this.charge = this.support==='charge' ? 100 : 32
    this.setOperator(operator,true)
    this.hero = {x:0, v:0, step:0, strafe:0, hp:100, immune:0, recoil:0, flash:0}
    this.level = this.gauntlet ?
      {split:3, power:4, rapid:3, drone:1, pierce:1, blast:1} :
      {split:0, power:0, rapid:0, drone:0, pierce:0, blast:0}
    if (this.support==='escort') this.level.drone++
    this.gunTime = this.droneTime = this.shot = 0
    this.salvo = {lanes:0,index:0}
    this.flow=new Flow(this)
    this.nextWave()
  }
  clearRoad() {
    this.targets.length = this.danger.length = 0
    this.gates.s=0
    this.howlCooldown=this.tankCount=0
    this.armory.fields.length=this.armory.orbs.length=0
    this.grid.fill(null)
    for (const b of this.bullets) {
      b.seen.length = 0
      this.unused.push(b)
    }
    this.bullets.length = this.contacts.length = 0
  }
  setOperator(id,reset=false) {
    if(!reset&&this.skillLeft>0)this.flow.fire('close')
    this.operator=id
    this.tide=id==='tide'?newTide():null
    this.chrono=id==='chrono'?newClock():null
    this.fox=id==='fox'?newFox(this.mode==='range'):null
    this.flight=null
    this.nextCast=0
    this.skillLeft=this.pulseLock=0
    this.counterPending=this.deflectPending=false
    this.shields=this.startingShields
    for (const m of this.targets) m.frozen=false
  }
  get safePoint(){
    return !!(this.run&&this.wave>1&&this.picks.length)
  }
  get canSettle(){
    return this.mode==='endless'&&this.safePoint&&this.run.leg===1&&this.runClears>0&&
      !this.run.rolling&&this.run.kind!=='branch'
  }
  get gauntlet() {
    return this.mode==='gauntlet'
  }
  get difficulty(){
    return this.mode==='story'?difficulties[this.run.difficulty]:difficulties.normal
  }
  get bossRank() {
    return this.gauntlet ? this.wave : this.wave/3
  }
  get startingShields() {
    return (this.operator==='guard'?1:0)+(this.build.has('aegis')?2:0)+(this.support==='armor'?1:0)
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
    if(this.run){
      const r=this.run
      if(this.wave&&!(this.wave===campaignLength&&r.won))this.flow.fire('end')
      if(this.mode==='story'&&this.wave===campaignLength)r.final=true
      else this.wave++
      chooseChapter(this)
    }else this.wave++
    const w = this.stage = Math.min(5, this.wave - 1)
    this.bossWave = this.gauntlet || this.wave % 3 === 0
    this.overtime = Math.max(0, this.wave - 6)
    this.pattern = this.overtime ? (this.bossWave ? 5 : 4) : w
    this.waveTime = this.bunch = this.reward = 0
    this.route = this.run?fieldRoute(this):plan(this)
    this.length = this.route.length
    this.nextSpawn = 1.95
    this.supplyHealth = podHealth[w]*(1+this.overtime*.3)
    // Beyond the bridge, resistance grows exponentially. Physical limits on
    // density, speed and damage leave a path through the horde at every tier.
    this.scale = hpScale[w] * 1.33**this.overtime
    this.threat = Math.min(2.2,1.08**this.overtime)
    if (this.gauntlet) {
      this.scale=10+4*w
      this.threat=1+.07*w
      this.supplyHealth=1680
    }
    this.pace = this.mode==='range' ? 1 : Math.min(1.18,.73+w*.031+this.overtime*.02)
    this.interval = Math.max(.42,spawnRate[this.pattern]*.964**this.overtime)
    this.eliteChance = w<3 ? 0 : Math.min(.36,.04+(w-3)*.03+this.overtime*.02)
    if(this.run){
      // The campaign has its own curve. The old exponential overtime would
      // otherwise start halfway through act two and swamp the new content.
      const r=this.run, n=Math.min(this.wave,24)
      const extended=Math.max(0,r.chapter-4)
      this.resistance=1.12**Math.min(extended,60)
      this.scale=([.72,1.6,2.8,4.3,6.5,9.3,12,15,18,22,26,30,
        34,39,44,49,53,57,61,66,70,75,80,85][n-1])*this.resistance
      const difficulty=this.difficulty
      this.threat=Math.min(1.46,.84+n*.019+extended*.015)*difficulty.damage
      this.pace=(.88+.005*n)*Math.min(1.15,1+extended*.018)*difficulty.speed
      this.interval=Math.max(.5,1.19-n*.033)*difficulty.interval
      this.supplyHealth=podHealth[w]
      this.eliteChance=0
      this.bossWave=r.final||r.leg%3===0
      this.horde=fieldHorde(this)
      this.picks=campaignOffer(this)
      if(r.final)this.charge=Math.max(50,this.charge)
    }else{
      this.horde=rollHorde(this)
      this.picks=offer(this)
    }
    this.shields = this.startingShields
    this.input.axis = 0
    this.input.target = null
    this.hero.v = this.hero.strafe = 0
    if (this.wave > 1) {
      this.clearRoad()
      const healing=this.gauntlet?12:this.run&&(this.run.final||this.run.leg===1)?30:this.wave<=4?30:17
      this.hero.hp = Math.min(100, this.hero.hp + healing)
    }
  }
  get canRedraw() {
    if(this.run)return this.redraws>0&&this.run.kind==='normal'&&!this.run.rolling&&this.picks.length>0
    return canRedraw(this)
  }
  redraw() {
    if (!this.canRedraw) return
    this.picks=this.run?campaignOffer(this,this.picks):offer(this,this.picks)
    this.redraws--
    this.fx.sound('click')
  }
  choose(index) {
    const r=this.run
    const pivot=index==='pivot'&&r&&r.kind==='rare'&&r.alternate
    const key=pivot?'pivot':this.picks[index]
    if (!key||!this.picks.length) return
    if(r){
      if(!decide(this,key))return
      fireSupport(this)
      this.flow.begin()
      rollDeity(this)
      this.gates.wave=0
      this.armory.wave=0
      this.armory.flight=null
    }else applyCard(this,key)
    const link=links.find(l=>l.keys.includes(key) && l.keys.every(k=>this.build.has(k)))
    this.picks=[]
    this.offered=new Set()
    this.fx.sound('wave')
    if (this.wave>1) {
      this.hero.immune=Math.max(this.hero.immune,.55)
      if (link) {
        this.fx.banner(link.name,link.effect,'#68fff1')
        this.fx.sound('ascend')
      } else if (!this.gauntlet) this.fx.banner(this.route.sector.name,this.horde[0],undefined,'wave')
    }
    if (this.gauntlet) return
    if(r&&r.final){
      this.cores.slotsHidden=true
      this.gates.times=[]
      this.gates.s=0
      this.gates.spawn(this)
      this.gates.wave=this.wave
      this.gates.times=[25,50,75]
      startEncounter(this)
      return
    }
    this.cores.deploy(this)
    this.drop(0)
    if(r){openingPack(this);return}
    const rows = this.wave===1 ? 3 : 4
    for (let j=0;j<rows;j++) this.pack(36.2+j*3.8,7+this.stage+j%2,0,11.8)
  }
  continueEndless(){
    if(this.mode!=='story'||this.done!=='win'||!this.run.won)return
    this.run.final=false
    this.run.aid=null
    this.run.focused=0
    this.run.endlessScore=this.score
    // Active abilities use the continuous clock and kill count for triggers.
    this.run.campaignTotals={time:this.time,kills:this.kills}
    this.combo=this.comboTime=this.maxCombo=0
    this.completed=this.dodges=this.cores.collected=0
    Object.assign(this.flow.awake.record,{casts:0,damage:0,peak:0,kills:0})
    this.mode='endless'
    this.done=null
    this.cores.slotsHidden=false
    this.nextWave()
  }
  get runKills(){
    return this.run&&this.run.campaignTotals?this.kills-this.run.campaignTotals.kills:this.kills
  }
  get runTime(){
    return this.run&&this.run.campaignTotals?this.time-this.run.campaignTotals.time:this.time
  }
  get runClears(){
    return this.mode==='endless'&&this.run.won?this.cleared-campaignLength:this.cleared
  }
  get progress() {
    if(this.run&&this.run.final)return 1
    return Math.min(1, this.waveTime / this.length)
  }
  get baseShots() {
    return (this.gauntlet?6:1)+this.level.split*2
  }
  get shots() {
    return this.baseShots + (this.raging ? 4 : 0)
  }
  get baseRate() {
    return 8.5 + this.level.rapid * 2.5
  }
  get rate() {
    const streak=this.operator==='assault' && this.comboTime>0 && this.combo>=20
    return this.flow.pace * (streak?1.1:1) * this.baseRate * (this.build.has('clock') ? 1.3 : 1) * (this.raging ? 1.55 : 1) * (this.haste>0 ? 1.25 : 1) * (this.counterTime>0 ? 1.35 : 1) * (this.cores.gale>0 ? 1.55 : 1)
  }
  get power() {
    return this.flow.damage * (1+heroes[this.operator].bonus/100) * (2 + this.level.power * 1.5) * (this.build.has('rage') ? 1.55 : 1) * (1+this.endlessPower*.14) * (this.amp>0 ? 1.5 : 1) * (this.cores.overload>0 ? 2 : 1)
  }
  drop(index) {
    const order = fillRow(this,index)
    const first = this.wave === 1 && !index
    const potential = this.power * this.baseShots * this.baseRate
    const durability = Math.ceil(Math.min(this.supplyHealth, potential*1.04))
    for (let i = 0; i < 3; i++) {
      const type = order[i]
      if (!type) continue
      const hp = first ? Math.ceil(potential*(i===1?.96:1.1)) : durability
      this.pod(type,centers[i],17.8,hp,order,first?7:this.run&&this.run.mutator===1?4.6:5.6)
    }
    this.reward++
  }
  pod(type,x,s,hp,group=null,ttl=5.6) {
    this.targets.push({type,x,s,hp,max:hp,pod:true,group,ttl,r:1.05,flash:0,age:0})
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
        flash:0,age:0,thrown:false,slow:0,stasis:0,armor,armorMax:armor,boost:0,howl:0,fuse:0,pounce:null,flank,emerge:flank ? .55 : 0})
    }
  }
  claim(m) {
    const road=this.route
    road.claimed++
    const complete=road.claimed===road.hunts.length
    if (complete) {
      this.completed++
      this.medals|=1<<road.index
      if(this.run&&this.wave>campaignLength)this.medals|=32
      if(this.run&&this.wave>=19)this.charge=Math.min(100,this.charge+30)
      else this.redraws++
      this.hero.hp=Math.min(100,this.hero.hp+20)
      this.score+=this.run&&this.run.mutator===2?20000:10000
    }
    this.fx.sound(complete?'ascend':'streak')
    this.fx.pickups.push({x:m.x,s:Math.min(m.s,10),t:1.13,color:'#ffdc57',
      title:complete?(this.run&&this.wave>=19?battleText.charge:battleText.redraw):battleText.bounty(road.claimed,road.hunts.length)})
  }
  sidestep() {
    this.dodges++
    primeReactor(this)
    this.flow.fire('dodge')
    this.counterTime=2.5
    this.charge=Math.min(100,this.charge+15)
    this.score+=750
    this.fx.ring(this.hero.x,.4,3.8,0x4effeb)
    this.fx.sound('evade')
    this.fx.pickups.push({x:this.hero.x,s:3.4,t:1.13,title:battleText.dodge,color:'#61ffe7'})
  }
  spawnBoss(rank=this.bossRank) {
    if(this.run){startEncounter(this);return}
    const hard = rank>=2
    const hp = this.mode==='range' ? 18000 : this.gauntlet ? duelHealth[this.stage] : Math.round((hard ? 112000 : 22500)*1.17**this.overtime)
    this.boss = {...profile(rank),type:hard ? 'inferno' : 'brute',skill:'',
      boss:true, hard, hp, max:hp, x:0,s:30,r:hard ? 2.42 : 2.1,age:0,phase:0,track:0,attack:this.gauntlet || this.mode==='range' ? 2.1 : 3.3,
      round:Math.floor(random(0,3)),enraged:false,flash:0,windup:0}
    if (this.mode!=='range') {
      this.nextSpawn=this.waveTime+2
      this.bunch=0
    }
    this.targets.push(this.boss)
    this.fx.banner(battleText.boss,this.boss.name,'#ff7253')
    this.fx.sound('roar')
    this.fx.shake(1)
  }
  warn(x,r,time,damage,source=null) {
    this.danger.push({x,r,time,total:time,damage,source})
    this.fx.sound('alert')
    return this.danger[this.danger.length-1]
  }
  moveBoss(b,dt) {
    const depth=b.form>=4 ? 7.26+Math.sin(b.age*1.7)*.64 : b.form===2?7.65:8.1
    // Keep the front of the boss beyond the gate so shots can still split.
    const stop=this.gates.s ? this.gates.s+2.12 : depth
    b.s = Math.max(stop, b.s - dt * (this.gauntlet || this.mode==='range' ? 7.5 : 5.2))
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
      this.fx.banner(battleText.rage,battleText.avoid,'#ff7253')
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
    const stride=m.flank ? (crawler ? 3.7 : 2.3) : m.speed*(lunge ? 1.8 : 1)
    const speed=Math.min(15,stride*(m.slow ? .55 : 1)*(m.boost ? 1.37 : 1))
    m.phase+=dt*speed*2.16
    m.s-=dt*speed
    if (locked) {
      // Commit to the lane chosen at takeoff so the player can sidestep it.
      const range=dt*(m.flank?8.3:7)
      m.x+=clamp(m.pounce-m.x,-range,range)
    } else if (!m.marked || m.s<6) {
      const chase=runner || crawler ? clamp((19-m.s)*.45,0,4.2) : clamp((14-m.s)*.28,0,2.55)
      const sway=Math.sin(m.phase*.34)*(crawler ? 5.7 : runner && m.s>7 ? 2.8 : .21)
      m.x=clamp(m.x+(clamp((h.x-m.x)*1.9,-chase,chase)+sway)*dt,-6.05,6.05)
    }
    if (m.marked && !m.thrown && m.s<16 && m.s>8 && !this.danger.length) {
      this.warn(h.x,1.86,1.36,Math.round(16*this.threat))
      m.thrown=true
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
    if (m.marked && m.s<m.r+.47) {
      this.route.missed=true
      m.hp=0
    }
    if (m.s<m.r+.47 && Math.abs(m.x-h.x)<m.r+.54 && m.s>-.5) {
      this.hurt(m.damage,false,m.x)
      m.hp=0
    }
    if (m.s < -2) m.hp=0
  }
  // Gravity sources compete within this step. Stronger pulls take precedence.
  // Apply the winning velocity once, before rebuilding the contact grid.
  pull(m,x,s,rate){
    if(m.boss||m.fuse>0||m.s<=0||m.s>skillReach||m.pullRate>=rate)return
    m.pullRate=rate;m.pullX=x;m.pullS=s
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
      if (m.encounter)advanceEncounter(this,m,dt)
      else if (m.boss) this.moveBoss(m,dt)
      else if (m.pod) {
        if (!m.core && (m.ttl-=dt)<=0) m.hp=0
      } else {
        m.stasis=Math.max(0,m.stasis-dt)
        m.frozen=m.stasis>0 || (this.activeSkill==='frost' && skillTarget(m))
        m.stopped=this.divine.frozen&&m.s<=skillReach
        if (!m.frozen&&!m.stopped) {
          if(m.pullRate>0){
            const k=Math.min(1,m.pullRate*dt)
            m.x+=(m.pullX-m.x)*k;m.s+=(m.pullS-m.s)*k
          }
          if(m.towed>0){
            m.towed-=dt;m.s+=dt*3.65
          }else if(m.chapter!==undefined)advanceUnit(this,m,dt)
          else this.advance(m,dt)
        }
        m.pullRate=0
      }
      if (m.type==='tank' && m.hp>0) this.tankCount++
      if (!m.boss && !m.core && m.hp>0 && !m.emerge) {
        const cell = row(m.s) * COLS + col(m.x)
        m.next = this.grid[cell]
        this.grid[cell] = m
      }
    }
    let dodged=false, struck=false
    for (let i=this.danger.length-1; i>=0&&!this.finishing; i--) {
      const a = this.danger[i]
      if(a.origin&&a.origin.hp<=0){this.danger.splice(i,1);continue}
      if(a.origin&&(a.origin.frozen||a.origin.halt>0))continue
      if (a.source && a.source.frozen) continue
      const inside=Math.abs(h.x-a.x)<a.r
      if (a.time<=.48 && inside) a.closeCall=true
      a.time -= dt
      if (a.source) a.source.fuse=a.time
      if (a.time<=0) {
        if (a.source) {
          a.source.hp=0
          this.fx.explode(a.x,a.source.s,a.r)
        }
        if (inside) {
          struck=true
          // A difficulty hazard has no matching phase in the practice arena.
          this.hurt(a.damage,Boolean(a.kind),a.origin?a.origin.x:a.x,a.inferno?null:a.owner||a.origin,a.description)
        } else if (a.closeCall) dodged=true
        this.fx.strike(a)
        this.danger.splice(i,1)
      }
    }
    if (dodged && !struck && !this.done && !this.finishing) this.sidestep()
  }
  hurt(amount,bossStrike=false,sourceX,attacker,move) {
    const h = this.hero
    if (this.finishing||this.done) return
    if (this.activeSkill==='guard') {
      this.flow.fire('guard')
      this.counterPending=true
      if(bossStrike) this.deflectPending=true
      return
    }
    if (h.immune>0) return
    amount=this.flow.block(this.divine.absorb(this,amount),sourceX)
    if(!amount||this.finishing)return
    if (this.cores.jackal>0 && this.cores.blocks>0) {
      this.flow.fire('guard')
      this.cores.blocks--
      if(!this.cores.blocks)this.cores.jackal=0
      h.immune=2
      this.counterPending=true
      this.fx.sound('reflect')
      return
    }
    if (this.shields) {
      this.flow.fire('guard')
      this.shields--
      h.immune=2
      this.gain(30)
      this.fx.sound('ready')
      return
    }
    if (this.build.has('rage')) amount=Math.round(amount*1.25)
    const previous=h.hp
    h.hp = Math.max(0,h.hp-amount)
    this.flow.fire('hurt',previous)
    if(this.run&&this.run.final&&this.run.aid==='aid'&&h.hp<35){
      this.run.aid=null
      h.hp+=25
      this.fx.banner(battleText.support,battleText.aid,'#70ffd6')
    }
    h.immune=this.wave<=3 ? 1.35 : 1
    h.flash=.45
    if(!h.hp&&this.activeSkill==='chrono'){
      // Close at the next fixed tick, outside the contact/telegraph loop.
      h.hp=this.chrono.seal.hp
      h.immune=1.5
      h.flash=0
      this.skillLeft=STEP
      this.fx.banner(battleText.rewind,battleText.restore,'#ffda78')
      return
    }
    if(!h.hp && this.operator==='phoenix' && !this.reviveUsed) {
      this.reviveUsed=true
      this.flow.fire('revive')
      h.hp=50
      h.immune=2.5
      h.flash=0
      this.fx.rebirth(h.x)
      return
    }
    if (!h.hp && this.cores.rebirth) {
      this.cores.rebirth=false
      this.flow.fire('revive')
      h.hp=100
      h.immune=3
      h.flash=0
      this.fx.ring(h.x,0,6,0x60ffbd,.65)
      this.fx.sound('ascend')
      this.fx.banner(battleText.rebirth,battleText.revived,'#60ffbd')
      return
    }
    this.fx.hurt(amount)
    this.comboTime = 0
    this.combo = 0
    this.freeze=.058
    if (!h.hp){
      if(this.mode==='range')h.hp=100
      else {
        this.done='loss'
        if(this.run)this.downfall={move,trial:attacker?practiceFor(attacker):null}
      }
    }
  }
  recover(amount){
    if(!this.flow.fire('recover',amount))this.hero.hp=Math.min(100,this.hero.hp+amount)
  }
  gain(amount) {
    if (this.charge>=100 || this.skillLeft>0) return
    this.charge = Math.min(100,this.charge+amount*(this.build.has('burst') ? 1.3 : 1))
    if (this.charge===100) this.fx.sound('ready')
  }
  unleash() {
    if (this.divine.intro>0 || this.done || this.finishing || this.picks.length) return
    if (canDive(this)) {dive(this);return}
    if (canBurn(this)) {burn(this);return}
    if (this.charge<100 || this.skillLeft>0) return
    this.skillLeft=this.skillDuration
    this.nextCast=0
    this.charge=0
    if(this.chrono)this.chrono.seal={hp:this.hero.hp,total:0}
    if(this.fox){
      this.fox.spent=0
      this.fox.ready=this.time+.55
    }
    if(this.tide){
      this.tide.layers=0
      this.tide.start=this.time
    }
    this.hero.immune=Math.max(1.1,this.hero.immune)
    this.fx.activate(this.operator,this.hero.x)
    this.flow.fire('open')
    if (this.raging) this.skillWave(48*this.scale,heroes.assault.color)
    if (this.activeSkill==='guard') this.shockwave()
  }
  skillWave(damage,color) {
    this.fx.sweep(this.hero.x,color)
    for (const m of this.targets) this.skillHit(m,damage,0,'ultimate')
  }
  shockwave() {
    this.pulseLock=.4
    this.counterPending=false
    const attacker=this.deflectPending ? this.boss : null
    this.deflectPending=false
    this.fx.reflect(this.hero.x,attacker)
    if(attacker)this.hit(attacker,0,false,false,attacker.max*.08)
    const damage=Math.max(this.scale*25,this.power*this.baseShots*2.4)
    if (this.activeSkill==='guard') this.skillWave(damage,heroes.guard.color)
    else this.boom(this.hero.x,0,13,damage) // The jackal statue's local counter.
  }
  updateSkill(dt) {
    this.pulseLock=Math.max(0,this.pulseLock-dt)
    if (this.skillLeft<=0) return
    const closing=this.skillLeft<=dt+.000001
    if (heroes[this.operator].unlock) championTick(this,dt,closing)
    if (closing) {
      if (this.cores.cell && this.charge<100) {
        this.cores.cell=false
        this.charge=100
        this.fx.sound('ready')
        this.fx.ring(this.hero.x,0,4,0xee96ff)
        this.fx.banner(statueText.cell.name,battleText.charged,'#ee96ff')
      }
      if (this.operator==='frost') {
        this.fx.shatter(this.hero.x)
        for (const m of this.targets) if(m.frozen) this.skillHit(m,0,m.hp,'ultimate')
      }
      if (this.operator==='guard') this.shockwave()
      if (this.build.has('flame') && this.build.has('burst')) {
        this.fx.explode(this.hero.x,5,5)
        this.skillWave(Math.max(this.power*12,6*this.scale),0xff7416)
      }
    }
    this.skillLeft=closing ? 0 : this.skillLeft-dt
    if(closing)this.flow.fire('close')
  }
  boom(x,s,r,amount,source='attack') {
    for (const m of this.targets) {
      if (m.hp<=0 || m.mount || (m.pod && m.type!=='oil')) continue
      if ((x-m.x)**2+(s-m.s)**2<(r+m.r)**2) this.hit(m,amount,false,false,0,source)
    }
  }
  upgrade(m) {
    const t = m.type
    if (t==='oil') {
      this.fx.explode(m.x,m.s,5.2)
      this.boom(m.x,m.s,5.2,36*this.scale)
      return
    }
    if (m.group) {
      const remaining=this.wave===1 && this.waveTime<7 ? 1.65 : 1.05
      for (const p of this.targets) if (p.group===m.group) {
        if(this.run)p.hp=0
        else p.ttl=Math.min(p.ttl,remaining)
      }
    }
    let title = perks[t].title
    if (t==='amp' || t==='haste') {
      this[t]=6
      title=t==='amp'?battleText.power:battleText.rate
    } else if (t==='battery') {
      this.charge=Math.min(100,this.charge+50)
      if (this.charge===100) this.fx.sound('ready')
    } else if (t==='heal' || this.level[t]>=perks[t].max) {
      const delta = Math.min(30,100-this.hero.hp)
      if (delta) {
        this.hero.hp += delta
        title = battleText.heal(delta)
      } else {
        this.hero.immune = Math.max(this.hero.immune,3)
        title=battleText.immune
      }
    } else this.level[t]++
    if (this.build.has('clock')) this.hero.immune=Math.max(1,this.hero.immune)
    this.score+=250
    this.fx.pickup(m,title)
  }
  hit(m,amount,critical,frontal=false,fixed=0,source='attack',projectile=null) {
    if (m.hp<=0||m.core||m.mount&&(source!=='shot'||this.armory.lock)) return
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
    if (!m.pod && !m.boss && !m.frozen && !this.finishing && m.s>14.5) {
      const falloff=Math.max(.065,(25-m.s)/10.5)
      amount*=frontal && blocksArmor(this,m) ? falloff*.24 : falloff
    }
    this.resolveHit(m,amount,critical,frontal,fixed,source,projectile)
  }
  // Skills have a hard range limit, but no projectile falloff. Keep armour,
  // boss bonuses, deaths, charge and rewards on the regular resolution path.
  skillHit(m,amount,fixed=0,source='skill') {
    if (skillTarget(m)) this.resolveHit(m,amount,false,false,fixed,source)
  }
  resolveHit(m,amount,critical,frontal,fixed,source='skill',projectile=null) {
    if(m.hp<=0||m.core||m.mount)return
    const prev=m.hp
    if(!m.pod&&source!=='divine'&&source!=='execute'&&!this.finishing){
      amount*=this.divine.boost
      if(m.open>0)amount*=1.35
      if(this.run&&this.run.focused>0)amount*=1.2
      if(m.chapter!==undefined&&!m.boss)amount=unitDamage(this,m,amount,frontal)
      if(m.dive>0)amount*=.52
      if(m.weakUntil>this.time&&source==='shot')amount*=1.2
      if (m.boss && this.activeSkill==='frost' && m.s<=skillReach) amount*=2
      if ((m.boss||m.heavy||m.type==='tank'||m.type==='shield') && this.build.has('titan')) amount*=2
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
    }
    if(source==='shot'&&!m.pod&&!this.finishing){
      if(this.activeSkill==='chrono'&&skillTarget(m))rememberShot(this,m,Math.min(amount,prev))
      if(this.fox&&m.boss&&projectile.original&&!projectile.volley.foxfire){
        projectile.volley.foxfire=true
        soul(this,'hits')
      }
    }
    amount+=fixed
    m.hp-=amount
    if(this.measure&&m.boss){
      // A stationary range target keeps a real boss's health and resistances
      // for all skill calculations. Only the first trial window is scored.
      if(this.time<=measurementSeconds+1e-6){
        this.measure.damage+=amount
        if(source==='flow'||source==='signature')this.measure.art+=amount
      }
      m.hp=Math.max(1,m.hp)
    }
    if(!m.pod&&source!=='divine'&&source!=='execute')this.divine.record(this,m,Math.min(prev,amount-fixed),source,projectile)
    m.flash=1
    this.fx.hit(m,amount,critical,source==='signature'?this.flow.awake.art.ink:null)
    if (m.hp>0) return
    if (m.pod) { this.upgrade(m); return }
    if (m.marked) this.claim(m)
    if(!this.finishing)this.flow.fire('kill',m,source)
    if(this.skillLeft>0&&!this.finishing&&source!=='flow'&&source!=='signature'&&source!=='divine'&&source!=='execute'&&source!=='nova')this.flow.state.skillKills++
    this.combo = this.comboTime > 0 ? this.combo+1 : 1
    this.comboTime=2.15
    this.maxCombo = Math.max(this.maxCombo,this.combo)
    this.kills++
    if(this.fox&&!this.finishing)soul(this,'kills')
    if (this.cores.raven>0 && ++this.cores.leech%5===0) {
      this.recover(2)
      this.fx.sparks(this.hero.x,1,.3,0xcaff64,5,1.8)
    }
    if (this.build.has('leech') && this.kills%35===0) this.recover(3)
    if (this.build.has('titan') && m.boss) this.hero.hp=Math.min(100,this.hero.hp+35)
    this.gain(.76 / (1 + this.stage*.21) + (m.type==='tank' ? 2 : 0))
    this.score+= (m.boss ? 5000 : m.chapter!==undefined?m.worth:enemies[m.type].score) * Math.min(5,1+Math.floor(this.combo/15))
    if (m.boss) {
      if (this.mode!=='range') this.cleared=this.wave
      if(this.run&&this.run.final){
        this.flow.fire('end')
        this.run.won=true
        this.medals|=victoryMedal
      }
      if(this.divine.id===5&&this.divine.prayer&&this.divine.prayer.deadline>this.time)activeQuest(this,5)
      if (this.gauntlet) this.splits.push(this.duelTime)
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
      if(m.chapter!==undefined&&!this.finishing)unitFall(this,m)
      if (m.type==='bloater') {
        const i=this.danger.findIndex(a=>a.source===m)
        if (i>=0) this.danger.splice(i,1)
        this.fx.explode(m.x,m.s,3.5)
        this.boom(m.x,m.s,3.5,8*this.scale)
      }
      if (this.build.has('nova') && this.kills%8===0) {
        this.fx.explode(m.x,m.s,3.2)
        this.boom(m.x,m.s,3.2,this.power*5,'nova')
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
    b.split=false
    b.rail=false;b.lastPoint=b.first=b.marked=null;b.copy=false
    b.passed=0
    b.original=kind!==5&&!drone
    b.lead=false
    b.edge=0
    b.forkX=null
    b.volley=this.salvo
    this.bullets.push(b)
    return b
  }
  volley() {
    this.salvo={lanes:0,index:this.shot}
    const h = this.hero, l = this.level, fury = this.raging
    h.recoil=1
    const wings = (this.shots-1)/2
    const flow=this.flow
    if(this.run||this.lab>=0)this.route.shotLane[Math.round(h.x/4.1)+1]++
    flow.fire('volley',this.salvo)
    const echo = this.build.has('echo') && this.shot%4===3
    const spread = fury ? Math.min(.057,.392/wings) : Math.min(.041, (.093 + Math.max(0,wings-4)*.031)/Math.max(1,wings))
    const burst = l.blast && (this.shot % (5-l.blast) === 0)
    const kind = fury ? 2 : burst ? 3 : l.pierce ? 1 : 0
    let aim = 0, best = 100
    for (const m of this.targets) {
      if (m.hp<=0 || m.s<.5 || m.s>skillReach || m.emerge) continue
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
      const pierce=l.pierce+(this.cores.overload>0 ? 2 : 0)+(fury ? 2 : 0)+(edge && this.build.has('rail') ? 2 : 0)
      const b=this.fire(h.x+j*.163,.64,Math.abs(j)<1 ? aim+j*spread : spread*j,damage,kind,pierce)
      b.edge=Math.abs(j)===wings?Math.sign(j):0
      b.lead=j===0
      if(flow.id)flow.fire('fired',b,j,wings)
      if (echo) this.fire(h.x+j*.163,1.34,Math.abs(j)<1 ? aim+j*spread : spread*j,damage,5,Infinity)
    }
    this.shot++
    if(heroes[this.operator].unlock)companionVolley(this)
    this.armory.volley()
    if (this.build.has('beam') && this.shot%15===0) {
      flow.fire('beam')
      this.beam(h.x,12)
      if (this.build.has('wing')) {
        for(let i=0;i<l.drone;i++) this.beam(h.x+(i===0?-1:1)*1.57,6)
      }
    }
    this.fx.fire(h.x,kind,this.mount)
  }
  beam(x,multiplier) {
    this.fx.beam(x)
    for (const m of this.targets) {
      if(m.hp<=0||m.s<=0||m.s>skillReach||m.pod||Math.abs(m.x-x)>=m.r+.55)continue
      this.flow.fire('beamHit',m)
      this.skillHit(m,this.power*multiplier)
    }
    this.flow.fire('beamEnd',x)
  }
  drones() {
    if (!this.level.drone) return
    this.salvo={lanes:0,index:this.shot}
    for (let i=0; i<this.level.drone; i++) {
      const x = this.hero.x+(i===0 ? -1 : 1)*1.57
      let aim = 0, best = Infinity
      for (const m of this.targets) {
        if (m.hp<=0 || m.pod || m.s<1 || m.s>skillReach) continue
        const dx=m.x-x
        const cost = m.s + Math.abs(dx)*.8
        if (cost < best) {
          best=cost
          aim=clamp(dx / (m.s*.9),-.7,.7)
        }
      }
      const override=this.flow.fire('droneTarget',i)
      if(override&&skillTarget(override))aim=clamp((override.x-x)/Math.max(.1,override.s-.8),-.7,.7)
      const link=this.build.has('wing')
      this.fire(x,.8,aim,this.power*1.35,link && this.level.blast ? 3 : 4,1+(link ? this.level.pierce : 0),true)
    }
  }
  collide(b,ds) {
    const s=this.gates.s
    if (b.s<s && b.s+ds>=s) {
      const distance=s-b.s
      if (this.travel(b,distance)) return true
      this.gates.cross(this,b,b.x)
      ds-=distance
    }
    return ds>0 && this.travel(b,ds)
  }
  travel(b,ds) {
    if(b.s>=shotReach)return true
    const s1=Math.min(shotReach,b.s+ds)
    ds=s1-b.s
    const x1=b.x+ds*b.slope
    const start = col(Math.min(b.x,x1)-1.7), end = col(Math.max(b.x,x1)+1.7)
    const from = row(b.s-1.2)*COLS, to = row(s1+1.6)*COLS
    // A piercing shot can overlap several targets for several ticks. Collect
    // contacts in travel order and remember every target until shot recycling.
    const contacts=this.contacts
    contacts.length=0
    const boss=this.boss
    const entry=boss&&!b.seen.includes(boss)?bossEntry(b,s1,boss):Infinity
    if(entry<=s1)contacts.push(boss)
    for (let r=from; r<=to; r+=COLS) {
      for (let c=start; c<=end; c++) {
        for (let m=this.grid[r+c]; m; m=m.next) {
          if (m.hp<=0 || m.s<b.s-.16 || m.s>s1+m.r) continue
          if (Math.abs(m.x-b.x-b.slope*clamp(m.s-b.s,0,ds)) > m.r+.11 || b.seen.includes(m)) continue
          let i=contacts.length
          while (i && front(contacts[i-1],entry)>front(m,entry)) {contacts[i]=contacts[i-1];i--}
          contacts[i]=m
        }
      }
    }
    for(const m of contacts){
      if(m.hp<=0)continue
      this.followShot(b,Math.min(front(m,entry),s1))
      if(m.hp>0&&this.impact(b,m))return true
    }
    this.followShot(b,s1)
    return b.s>=shotReach || Math.abs(x1)>8.25
  }
  // Split each step at solid contacts. A ring is a plane, not a target
  // with a forward radius. Only the flown segments can charge it.
  followShot(b,tip){
    if(tip<=b.s)return
    if(this.run||this.lab>=0)crossNodes(this,b,b.s,tip)
    if(b.s<sealDepth&&tip>=sealDepth&&Math.abs(b.x+(sealDepth-b.s)*b.slope)<=6.15)this.divine.contact(this)
    if(b.s<ringDepth&&tip>=ringDepth)this.cores.cross(this,b.x+(ringDepth-b.s)*b.slope)
    if(this.flow.id==='circuit'||!this.gates.s&&this.flow.id==='rhythm')this.flow.fire('travel',b,tip)
    b.x+=(tip-b.s)*b.slope
    b.s=tip
  }
  impact(b,m) {
    if(m.mount&&this.armory.lock)return false
    const sharp=this.build.has('crit')
    const crit = !m.pod && (this.flow.fire('critical',m,b)||this.cores.eye>0 ||
      (this.measure&&!this.measure.done?draw(this.measure,'crit'):Math.random()) < (sharp ? .3 : .12))
    const amount=b.damage * (crit ? sharp ? 3 : 2 : 1) * (m.slow>0 ? 2 : 1)
    const frontal=Math.abs(b.slope)<.25
    const counter=m.boss&&m.loaded&&!b.drone?recoilHit(this,m):0
    this.hit(m,amount,crit,frontal,counter,'shot',b)
    if(!m.pod&&!this.finishing){
      if(!this.gates.s)this.flow.through(b,b.x,false)
      this.flow.direct(m,b,crit)
      b.passed++
    }
    if (frontal && blocksArmor(this,m) && b.kind!==5) return true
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
        if (!skillTarget(to) || visited.includes(to)) continue
        const d=(to.s-from.s)**2+(to.x-from.x)**2
        if (d<best) {near=to; best=d}
      }
      if (!near) break
      if (this.build.has('frost') && !near.boss) near.slow=Math.max(near.slow,1.3)
      this.fx.arc(from,near)
      this.hit(near,this.power*1.25,false)
      from=near
      visited.push(near)
    }
  }
  step(dt) {
    if (this.done || this.picks.length) return
    if(this.divine.intro>0){this.divine.intro=Math.max(0,this.divine.intro-dt);return}
    if (this.gauntlet && this.boss) this.duelTime+=dt
    this.arcTime-=dt
    if (this.freeze>0) {this.freeze-=dt; return}
    const h=this.hero
    const ending = this.finishing>0
    const world = dt * (ending ? .32 : this.raging ? .7 : 1)
    this.time+=dt
    if(this.measure)this.boss.hp=this.boss.max
    this.waveTime+=world
    this.comboTime=Math.max(0,this.comboTime-world)
    this.amp=Math.max(0,this.amp-dt)
    this.haste=Math.max(0,this.haste-dt)
    this.counterTime=Math.max(0,this.counterTime-dt)
    if (ending) {
      this.finishing=Math.max(0,this.finishing-dt)
      if (this.finishing<=0) {
        if ((this.run&&this.run.final)||(this.gauntlet&&this.wave===6)) this.done='win'
        else if (this.mode!=='range') {this.nextWave();return}
      }
    } else if (this.mode!=='range') {
      if (this.waveTime>=this.length && !this.boss) {
        if (this.bossWave) this.spawnBoss()
        else {this.cleared=this.wave;this.nextWave();return}
      }
      if(this.run)advanceField(this)
      else advanceRoad(this)
    }
    const dest = this.input.target
    const v = dest===null ? this.input.axis * 13.4 : clamp((dest-h.x)*22,-28,28)
    h.v += (v-h.v) * Math.min(1,dt * (dest===null ? 19 : 29))
    const before=h.x
    h.x=clamp(h.x+h.v*dt,-EDGE,EDGE)
    h.step+=(h.x-before)*1.45
    h.strafe=(h.x-before)/dt
    h.immune=Math.max(0,h.immune-dt)
    h.flash=Math.max(0,h.flash-dt)
    h.recoil=Math.max(0,h.recoil-dt*12)
    this.gain(dt*(this.boss ? 5.5 : 1.5))
    if(this.run)this.run.focused=Math.max(0,this.run.focused-dt)
    if(fieldChapter(this)>=0)animateField(this,world)
    if(this.tide)traceStars(this,dt)
    if(this.chrono)clockStep(this,dt)
    if(this.fox)foxStep(this)
    this.updateSkill(dt)
    this.flow.step(dt)
    this.divine.tick(this,dt)
    this.cores.step(this,dt)
    this.armory.step(dt)
    this.gates.step(this,world)
    this.moveTargets(world)
    // A counter can kill an exploding enemy and remove its pending strike.
    // Resolve it only after all contacts and telegraphs have been processed.
    if (this.counterPending && (!this.pulseLock || this.deflectPending)) this.shockwave()
    if (this.done || this.picks.length) return
    this.gunTime-=dt
    this.droneTime-=dt
    // A stacked gale and overdrive can exceed one volley per fixed step.
    while (this.gunTime<=0) {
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
      if(b.rail)this.flow.fire('spent',b)
      b.seen.length=0
      this.unused.push(b)
      const tail=this.bullets.pop()
      if (i<this.bullets.length) this.bullets[i]=tail
    }
    let live=0
    for (const m of this.targets) if (m.hp>0) this.targets[live++]=m
    this.targets.length=live
    if(this.measure&&!this.measure.done&&this.time>=measurementSeconds-1e-6){
      this.measure.done=true
      this.exercise.scores[this.exercise.level-1]=Math.round(this.measure.damage/measurementSeconds)
      this.fx.sound('ready')
    }
  }
}
