import { expedition, campaignOffer, decide, fireSupport, chooseChapter, rollDeity, campaignLength } from './campaign.js'
import { advanceField, animateField, fieldRoute, fieldHorde, openingPack, fieldChapter } from './battlefield.js'
import { startEncounter } from './encounters.js'
import { Flow } from './flow.js'
import { Divinity } from './divine.js'
import { SKILL_SECONDS, heroes } from './heroes.js'
import { skillReach, skillTarget } from './combat-range.js'
import { difficulties } from './difficulty.js'
import { advanceRoad, plan } from './route.js'
import { Gates, centers } from './gates.js'
import { Statues } from './cores.js'
import { Armory } from './armory.js'
import { links, canRedraw, offer, applyCard, fillRow, rollHorde } from './loot.js'
import { setOperator, moveHero, hurtHero, unleash, updateSkill, shockwave } from './operator.js'
import { spawnPack, spawnBoss, moveTargets, resolveWarnings } from './targets.js'
import { hitTarget, resolveHit, finishMeasurement } from './damage.js'
import { advanceWeapons } from './volley.js'
import { createGrid, clearProjectiles, fireProjectile, advanceProjectiles } from './projectiles.js'

export { STEP, EDGE, clamp } from './combat-range.js'
export { random } from './random.js'
export { measurementSeconds } from './damage.js'

const hpScale = [.72, 3, 6.5, 17, 36, 54]
const spawnRate = [1.08, .88, .78, .7, .62, .56]
const podHealth = [85, 350, 820, 1320, 1960, 2430]

export class Game {
  constructor(effects) {
    this.fx = effects
    this.grid = createGrid()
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
    clearProjectiles(this)
  }
  setOperator(id,reset=false) {
    setOperator(this,id,reset)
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
    spawnPack(this,s,count,center,width,kind,flank)
  }
  spawnBoss(rank=this.bossRank) {
    if(this.run){startEncounter(this);return}
    spawnBoss(this,rank)
  }
  warn(x,r,time,damage,source=null) {
    this.danger.push({x,r,time,total:time,damage,source})
    this.fx.sound('alert')
    return this.danger[this.danger.length-1]
  }
  // Gravity sources compete within this step. Stronger pulls take precedence.
  // Apply the winning velocity once, before rebuilding the contact grid.
  pull(m,x,s,rate){
    if(m.boss||m.fuse>0||m.s<=0||m.s>skillReach||m.pullRate>=rate)return
    m.pullRate=rate;m.pullX=x;m.pullS=s
  }
  hurt(amount,bossStrike=false,sourceX,attacker,move) {
    hurtHero(this,amount,bossStrike,sourceX,attacker,move)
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
    unleash(this)
  }
  boom(x,s,r,amount,source='attack') {
    for (const m of this.targets) {
      if (m.hp<=0 || m.mount || (m.pod && m.type!=='oil')) continue
      if ((x-m.x)**2+(s-m.s)**2<(r+m.r)**2) this.hit(m,amount,false,false,0,source)
    }
  }
  hit(m,amount,critical,frontal=false,fixed=0,source='attack',projectile=null) {
    hitTarget(this,m,amount,critical,frontal,fixed,source,projectile)
  }
  // Skills have a hard range limit, but no projectile falloff. Keep armour,
  // boss bonuses, deaths, charge and rewards on the regular resolution path.
  skillHit(m,amount,fixed=0,source='skill') {
    if (skillTarget(m)) this.resolveHit(m,amount,false,false,fixed,source)
  }
  resolveHit(m,amount,critical,frontal,fixed,source='skill',projectile=null) {
    resolveHit(this,m,amount,critical,frontal,fixed,source,projectile)
  }
  fire(x,s,slope,damage,kind,pierce,drone=false) {
    return fireProjectile(this,x,s,slope,damage,kind,pierce,drone)
  }

  step(dt) {
    if (this.done || this.picks.length) return
    if(this.divine.intro>0){this.divine.intro=Math.max(0,this.divine.intro-dt);return}
    if (this.gauntlet && this.boss) this.duelTime+=dt
    this.arcTime-=dt
    if (this.freeze>0) {this.freeze-=dt; return}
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
    moveHero(this,dt)
    if(this.run)this.run.focused=Math.max(0,this.run.focused-dt)
    if(fieldChapter(this)>=0)animateField(this,world)
    updateSkill(this,dt)
    this.flow.step(dt)
    this.divine.tick(this,dt)
    this.cores.step(this,dt)
    this.armory.step(dt)
    this.gates.step(this,world)
    moveTargets(this,world)
    resolveWarnings(this,world)
    // A counter can kill an exploding enemy and remove its pending strike.
    // Resolve it only after all contacts and telegraphs have been processed.
    if (this.counterPending && (!this.pulseLock || this.deflectPending)) shockwave(this)
    if (this.done || this.picks.length) return
    advanceWeapons(this,dt,ending)
    advanceProjectiles(this,dt)
    let live=0
    for (const m of this.targets) if (m.hp>0) this.targets[live++]=m
    this.targets.length=live
    finishMeasurement(this)
  }
}
