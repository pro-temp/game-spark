import { battleText } from './copy.js'
import { clamp, skillReach, skillTarget } from './combat-range.js'
import { random } from './random.js'
import { advanceUnit } from './horde.js'
import { advanceEncounter, primeReactor } from './encounters.js'
import { attack, profile } from './boss-patterns.js'
import { indexTarget } from './projectiles.js'

export const enemies = {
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

export function spawnPack(g,s,count,center,width,kind,flank) {
  for (let i = 0; i < count && g.targets.length<crowdLimit; i++) {
    const x = center + ((i + .5) / count - .5) * width + random(-.2,.2)
    let type = typeof kind === 'string' ? kind : kind[i % kind.length]
    if (!flank && type==='walker' && g.eliteChance && Math.random()<g.eliteChance) type=elites[Math.floor(Math.random()*elites.length)]
    if (type==='tank') {
      if (g.tankCount>=32) type='walker'
      else g.tankCount++
    }
    const m = enemies[type]
    const hp = Math.ceil(m.hp * g.scale)
    const armor = type==='shield' ? Math.ceil(hp*.85) : 0
    const damage=Math.round(m.damage*g.threat*(flank ? .6 : g.wave<=2 ? .77 : 1))
    g.targets.push({type,x,s:s+random(-.7,.7),hp,max:hp,r:m.radius,damage,
      phase:random(0,6.28),speed:m.speed*random(.93,1.06)*g.pace,
      flash:0,age:0,thrown:false,slow:0,stasis:0,armor,armorMax:armor,boost:0,howl:0,fuse:0,pounce:null,flank,emerge:flank ? .55 : 0})
  }
}

export function spawnBoss(g,rank) {
  const hard = rank>=2
  const hp = g.mode==='range' ? 18000 : g.gauntlet ? duelHealth[g.stage] : Math.round((hard ? 112000 : 22500)*1.17**g.overtime)
  g.boss = {...profile(rank),type:hard ? 'inferno' : 'brute',skill:'',
    boss:true, hard, hp, max:hp, x:0,s:30,r:hard ? 2.42 : 2.1,age:0,phase:0,track:0,attack:g.gauntlet || g.mode==='range' ? 2.1 : 3.3,
    round:Math.floor(random(0,3)),enraged:false,flash:0,windup:0}
  if (g.mode!=='range') {
    g.nextSpawn=g.waveTime+2
    g.bunch=0
  }
  g.targets.push(g.boss)
  g.fx.banner(battleText.boss,g.boss.name,'#ff7253')
  g.fx.sound('roar')
  g.fx.shake(1)
}

function moveBoss(g,b,dt) {
  const depth=b.form>=4 ? 7.26+Math.sin(b.age*1.7)*.64 : b.form===2?7.65:8.1
  // Keep the front of the boss beyond the gate so shots can still split.
  const stop=g.gates.s ? g.gates.s+2.12 : depth
  b.s = Math.max(stop, b.s - dt * (g.gauntlet || g.mode==='range' ? 7.5 : 5.2))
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
    g.fx.sound('roar')
    g.fx.banner(battleText.rage,battleText.avoid,'#ff7253')
  }
  if (b.follow) {
    b.follow.wait-=dt
    if (b.follow.wait<=0) {
      g.warn(b.follow.x,2.06,.97,b.follow.damage)
      Object.assign(g.danger[g.danger.length-1],{kind:b.follow.kind,color:b.color})
      b.follow=null
    }
  }
  b.attack -= dt
  if (b.attack <= 0) attack(g,b)
}

function howl(g,m) {
  m.thrown=true
  m.howl=.6
  g.howlCooldown=1.85
  g.fx.ring(m.x,m.s,6,0xa977ff,.6)
  g.fx.sound('roar')
  for (const other of g.targets) {
    if (other===m || other.pod || other.boss || other.hp<=0) continue
    if ((m.x-other.x)**2+(m.s-other.s)**2<36) other.boost=2.4
  }
}

function advanceEnemy(g,m,dt) {
  const h=g.hero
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
  if (m.marked && !m.thrown && m.s<16 && m.s>8 && !g.danger.length) {
    g.warn(h.x,1.86,1.36,Math.round(16*g.threat))
    m.thrown=true
  }
  if (m.type==='screamer' && !m.thrown && !g.howlCooldown && m.s<21 && m.s>7) howl(g,m)
  if (m.type==='spitter' && m.s<21 && m.s>12 && !m.thrown && !g.boss && !g.danger.length) {
    m.thrown=true
    g.warn(h.x,1.56,1.12,Math.round(14*g.threat))
  }
  if (m.type==='bloater' && m.s<5.3 && m.s>1.7 && !g.danger.length && (!g.boss || g.boss.attack>1.3)) {
    m.fuse=1
    g.warn(m.x,2.15,m.fuse,m.damage,m)
  }
  if (m.marked && m.s<m.r+.47) {
    g.route.missed=true
    m.hp=0
  }
  if (m.s<m.r+.47 && Math.abs(m.x-h.x)<m.r+.54 && m.s>-.5) {
    g.hurt(m.damage,false,m.x)
    m.hp=0
  }
  if (m.s < -2) m.hp=0
}

export function moveTargets(g,dt) {
  g.grid.fill(null)
  g.howlCooldown=Math.max(0,g.howlCooldown-dt)
  g.tankCount=0
  for (const m of g.targets) {
    if (m.hp <= 0) continue
    m.age += dt
    m.flash = Math.max(0, m.flash - dt*6)
    if (m.encounter)advanceEncounter(g,m,dt)
    else if (m.boss) moveBoss(g,m,dt)
    else if (m.pod) {
      if (!m.core && (m.ttl-=dt)<=0) m.hp=0
    } else {
      m.stasis=Math.max(0,m.stasis-dt)
      m.frozen=m.stasis>0 || (g.activeSkill==='frost' && skillTarget(m))
      m.stopped=g.divine.frozen&&m.s<=skillReach
      if (!m.frozen&&!m.stopped) {
        if(m.pullRate>0){
          const k=Math.min(1,m.pullRate*dt)
          m.x+=(m.pullX-m.x)*k;m.s+=(m.pullS-m.s)*k
        }
        if(m.towed>0){
          m.towed-=dt;m.s+=dt*3.65
        }else if(m.chapter!==undefined)advanceUnit(g,m,dt)
        else advanceEnemy(g,m,dt)
      }
      m.pullRate=0
    }
    if (m.type==='tank' && m.hp>0) g.tankCount++
    if (!m.boss && !m.core && m.hp>0 && !m.emerge) indexTarget(g.grid,m)
  }
}

function sidestep(g) {
  g.dodges++
  primeReactor(g)
  g.flow.fire('dodge')
  g.counterTime=2.5
  g.charge=Math.min(100,g.charge+15)
  g.score+=750
  g.fx.ring(g.hero.x,.4,3.8,0x4effeb)
  g.fx.sound('evade')
  g.fx.pickups.push({x:g.hero.x,s:3.4,t:1.13,title:battleText.dodge,color:'#61ffe7'})
}

export function resolveWarnings(g,dt) {
  const h = g.hero
  let dodged=false, struck=false
  for (let i=g.danger.length-1; i>=0&&!g.finishing; i--) {
    const a = g.danger[i]
    if(a.origin&&a.origin.hp<=0){g.danger.splice(i,1);continue}
    if(a.origin&&(a.origin.frozen||a.origin.halt>0))continue
    if (a.source && a.source.frozen) continue
    const inside=Math.abs(h.x-a.x)<a.r
    if (a.time<=.48 && inside) a.closeCall=true
    a.time -= dt
    if (a.source) a.source.fuse=a.time
    if (a.time<=0) {
      if (a.source) {
        a.source.hp=0
        g.fx.explode(a.x,a.source.s,a.r)
      }
      if (inside) {
        struck=true
        // A difficulty hazard has no matching phase in the practice arena.
        g.hurt(a.damage,Boolean(a.kind),a.origin?a.origin.x:a.x,a.inferno?null:a.owner||a.origin,a.description)
      } else if (a.closeCall) dodged=true
      g.fx.strike(a)
      g.danger.splice(i,1)
    }
  }
  if (dodged && !struck && !g.done && !g.finishing) sidestep(g)
}
