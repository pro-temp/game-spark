import { battleText } from './copy.js'
import { campaignLength, activeQuest } from './campaign.js'
import { unitDamage, unitFall, blocksArmor } from './horde.js'
import { skillReach, skillTarget } from './combat-range.js'
import { rememberShot, soul } from './legend-skills.js'
import { victoryMedal } from './difficulty.js'
import { collectSupply } from './loot.js'
import { enemies } from './targets.js'

export const measurementSeconds=12

export function finishMeasurement(g) {
  if(g.measure&&!g.measure.done&&g.time>=measurementSeconds-1e-6){
    g.measure.done=true
    g.exercise.scores[g.exercise.level-1]=Math.round(g.measure.damage/measurementSeconds)
    g.fx.sound('ready')
  }
}

export function hitTarget(g,m,amount,critical,frontal,fixed,source,projectile) {
  if (m.hp<=0||m.core||m.mount&&(source!=='shot'||g.armory.lock)) return
  if (m.mount) {
    g.fx.sparks(m.x,1.41,m.s,0xffcb34,4,4)
    g.fx.sound('clang')
    if (--m.hp<=0) g.armory.obtain(m)
    m.flash=1
    return
  }
  if (m.emerge>0 && !g.finishing) return
  // Beams and chain reactions can reach the distant ranks, but do their
  // full damage only on the near half of the bridge.
  if (!m.pod && !m.boss && !m.frozen && !g.finishing && m.s>14.5) {
    const falloff=Math.max(.065,(25-m.s)/10.5)
    amount*=frontal && blocksArmor(g,m) ? falloff*.24 : falloff
  }
  g.resolveHit(m,amount,critical,frontal,fixed,source,projectile)
}

export function resolveHit(g,m,amount,critical,frontal,fixed,source,projectile) {
  if(m.hp<=0||m.core||m.mount)return
  const prev=m.hp
  if(!m.pod&&source!=='divine'&&source!=='execute'&&!g.finishing){
    amount*=g.divine.boost
    if(m.open>0)amount*=1.35
    if(g.run&&g.run.focused>0)amount*=1.2
    if(m.chapter!==undefined&&!m.boss)amount=unitDamage(g,m,amount,frontal)
    if(m.dive>0)amount*=.52
    if(m.weakUntil>g.time&&source==='shot')amount*=1.2
    if (m.boss && g.activeSkill==='frost' && m.s<=skillReach) amount*=2
    if ((m.boss||m.heavy||m.type==='tank'||m.type==='shield') && g.build.has('titan')) amount*=2
    if (m.type==='shield') {
      if (!m.armor) amount*=1.75
      else if (frontal) {
        const absorbed=Math.min(m.armor,amount)
        m.armor-=absorbed
        amount-=absorbed
        if (!m.armor) {
          g.fx.sparks(m.x,1.2,m.s,0x84eaff,16,5)
          g.fx.sound('clang')
        }
        if (!amount) {m.flash=.42;return}
      }
    }
  }
  if(source==='shot'&&!m.pod&&!g.finishing){
    if(g.activeSkill==='chrono'&&skillTarget(m))rememberShot(g,m,Math.min(amount,prev))
    if(g.fox&&m.boss&&projectile.original&&!projectile.volley.foxfire){
      projectile.volley.foxfire=true
      soul(g,'hits')
    }
  }
  amount+=fixed
  m.hp-=amount
  if(g.measure&&m.boss){
    // A stationary range target keeps a real boss's health and resistances
    // for all skill calculations. Only the first trial window is scored.
    if(g.time<=measurementSeconds+1e-6){
      g.measure.damage+=amount
      if(source==='flow'||source==='signature')g.measure.art+=amount
    }
    m.hp=Math.max(1,m.hp)
  }
  if(!m.pod&&source!=='divine'&&source!=='execute')g.divine.record(g,m,Math.min(prev,amount-fixed),source,projectile)
  m.flash=1
  g.fx.hit(m,amount,critical,source==='signature'?g.flow.awake.art.ink:null)
  if (m.hp>0) return
  if (m.pod) collectSupply(g,m)
  else defeat(g,m,source)
}

function claimBounty(g,m) {
  const road=g.route
  road.claimed++
  const complete=road.claimed===road.hunts.length
  if (complete) {
    g.completed++
    g.medals|=1<<road.index
    if(g.run&&g.wave>campaignLength)g.medals|=32
    if(g.run&&g.wave>=19)g.charge=Math.min(100,g.charge+30)
    else g.redraws++
    g.hero.hp=Math.min(100,g.hero.hp+20)
    g.score+=g.run&&g.run.mutator===2?20000:10000
  }
  g.fx.sound(complete?'ascend':'streak')
  g.fx.pickups.push({x:m.x,s:Math.min(m.s,10),t:1.13,color:'#ffdc57',
    title:complete?(g.run&&g.wave>=19?battleText.charge:battleText.redraw):battleText.bounty(road.claimed,road.hunts.length)})
}

function defeat(g,m,source) {
  if (m.marked) claimBounty(g,m)
  if(!g.finishing)g.flow.fire('kill',m,source)
  if(g.skillLeft>0&&!g.finishing&&source!=='flow'&&source!=='signature'&&source!=='divine'&&source!=='execute'&&source!=='nova')g.flow.state.skillKills++
  g.combo = g.comboTime > 0 ? g.combo+1 : 1
  g.comboTime=2.15
  g.maxCombo = Math.max(g.maxCombo,g.combo)
  g.kills++
  if(g.fox&&!g.finishing)soul(g,'kills')
  if (g.cores.raven>0 && ++g.cores.leech%5===0) {
    g.recover(2)
    g.fx.sparks(g.hero.x,1,.3,0xcaff64,5,1.8)
  }
  if (g.build.has('leech') && g.kills%35===0) g.recover(3)
  if (g.build.has('titan') && m.boss) g.hero.hp=Math.min(100,g.hero.hp+35)
  g.gain(.76 / (1 + g.stage*.21) + (m.type==='tank' ? 2 : 0))
  g.score+= (m.boss ? 5000 : m.chapter!==undefined?m.worth:enemies[m.type].score) * Math.min(5,1+Math.floor(g.combo/15))
  if (m.boss) finishBoss(g,m)
  else finishEnemy(g,m)
}

function finishBoss(g,m) {
  if (g.mode!=='range') g.cleared=g.wave
  if(g.run&&g.run.final){
    g.flow.fire('end')
    g.run.won=true
    g.medals|=victoryMedal
  }
  if(g.divine.id===5&&g.divine.prayer&&g.divine.prayer.deadline>g.time)activeQuest(g,5)
  if (g.gauntlet) g.splits.push(g.duelTime)
  g.fx.bossDown(m)
  g.boss=null
  g.danger.length = 0
  g.finishing=2.05
  g.freeze=.14
  g.score += 5000
  for (const other of g.targets) {
    if (other.hp>0 && !other.pod) g.hit(other,other.hp,false)
  }
}

function finishEnemy(g,m) {
  g.fx.kill(m,g.combo)
  if(m.chapter!==undefined&&!g.finishing)unitFall(g,m)
  if (m.type==='bloater') {
    const i=g.danger.findIndex(a=>a.source===m)
    if (i>=0) g.danger.splice(i,1)
    g.fx.explode(m.x,m.s,3.5)
    g.boom(m.x,m.s,3.5,8*g.scale)
  }
  if (g.build.has('nova') && g.kills%8===0) {
    g.fx.explode(m.x,m.s,3.2)
    g.boom(m.x,m.s,3.2,g.power*5,'nova')
  }
}
