import { battleText, statueText } from './copy.js'
import { heroes } from './heroes.js'
import { STEP, EDGE, clamp } from './combat-range.js'
import { championTick } from './champion-skills.js'
import { newTide, traceStars, canDive, dive } from './star-tide.js'
import { newClock, clockStep, newFox, foxStep, canBurn, burn } from './legend-skills.js'

export function setOperator(g,id,reset) {
  if(!reset&&g.skillLeft>0)g.flow.fire('close')
  g.operator=id
  g.tide=id==='tide'?newTide():null
  g.chrono=id==='chrono'?newClock():null
  g.fox=id==='fox'?newFox(g.mode==='range'):null
  g.flight=null
  g.nextCast=0
  g.skillLeft=g.pulseLock=0
  g.counterPending=g.deflectPending=false
  g.shields=g.startingShields
  for (const m of g.targets) m.frozen=false
}

export function moveHero(g,dt) {
  const h=g.hero
  const dest = g.input.target
  const v = dest===null ? g.input.axis * 13.4 : clamp((dest-h.x)*22,-28,28)
  h.v += (v-h.v) * Math.min(1,dt * (dest===null ? 19 : 29))
  const before=h.x
  h.x=clamp(h.x+h.v*dt,-EDGE,EDGE)
  h.step+=(h.x-before)*1.45
  h.strafe=(h.x-before)/dt
  h.immune=Math.max(0,h.immune-dt)
  h.flash=Math.max(0,h.flash-dt)
  h.recoil=Math.max(0,h.recoil-dt*12)
  g.gain(dt*(g.boss ? 5.5 : 1.5))
}

// A hit may land after a phase change. Practice the move that was
// announced, even if the next pattern is already at a new health tier.
function practiceFor(m){
  const arena=m.chapter
  if(arena===4)return {type:'final',arena,index:m.index-8,phase:m.attackPhase}
  if(m.boss)return {type:'enemy',arena,index:m.elite?6:7,phase:m.attackPhase}
  return {type:'enemy',arena,index:m.index}
}

export function hurtHero(g,amount,bossStrike,sourceX,attacker,move) {
  const h = g.hero
  if (g.finishing||g.done) return
  if (g.activeSkill==='guard') {
    g.flow.fire('guard')
    g.counterPending=true
    if(bossStrike) g.deflectPending=true
    return
  }
  if (h.immune>0) return
  amount=g.flow.block(g.divine.absorb(g,amount),sourceX)
  if(!amount||g.finishing)return
  if (g.cores.jackal>0 && g.cores.blocks>0) {
    g.flow.fire('guard')
    g.cores.blocks--
    if(!g.cores.blocks)g.cores.jackal=0
    h.immune=2
    g.counterPending=true
    g.fx.sound('reflect')
    return
  }
  if (g.shields) {
    g.flow.fire('guard')
    g.shields--
    h.immune=2
    g.gain(30)
    g.fx.sound('ready')
    return
  }
  if (g.build.has('rage')) amount=Math.round(amount*1.25)
  const previous=h.hp
  h.hp = Math.max(0,h.hp-amount)
  g.flow.fire('hurt',previous)
  if(g.run&&g.run.final&&g.run.aid==='aid'&&h.hp<35){
    g.run.aid=null
    h.hp+=25
    g.fx.banner(battleText.support,battleText.aid,'#70ffd6')
  }
  h.immune=g.wave<=3 ? 1.35 : 1
  h.flash=.45
  if(!h.hp&&g.activeSkill==='chrono'){
    // Close at the next fixed tick, outside the contact/telegraph loop.
    h.hp=g.chrono.seal.hp
    h.immune=1.5
    h.flash=0
    g.skillLeft=STEP
    g.fx.banner(battleText.rewind,battleText.restore,'#ffda78')
    return
  }
  if(!h.hp && g.operator==='phoenix' && !g.reviveUsed) {
    g.reviveUsed=true
    g.flow.fire('revive')
    h.hp=50
    h.immune=2.5
    h.flash=0
    g.fx.rebirth(h.x)
    return
  }
  if (!h.hp && g.cores.rebirth) {
    g.cores.rebirth=false
    g.flow.fire('revive')
    h.hp=100
    h.immune=3
    h.flash=0
    g.fx.ring(h.x,0,6,0x60ffbd,.65)
    g.fx.sound('ascend')
    g.fx.banner(battleText.rebirth,battleText.revived,'#60ffbd')
    return
  }
  g.fx.hurt(amount)
  g.comboTime = 0
  g.combo = 0
  g.freeze=.058
  if (!h.hp){
    if(g.mode==='range')h.hp=100
    else {
      g.done='loss'
      if(g.run)g.downfall={move,trial:attacker?practiceFor(attacker):null}
    }
  }
}

export function unleash(g) {
  if (g.divine.intro>0 || g.done || g.finishing || g.picks.length) return
  if (canDive(g)) {dive(g);return}
  if (canBurn(g)) {burn(g);return}
  if (g.charge<100 || g.skillLeft>0) return
  g.skillLeft=g.skillDuration
  g.nextCast=0
  g.charge=0
  if(g.chrono)g.chrono.seal={hp:g.hero.hp,total:0}
  if(g.fox){
    g.fox.spent=0
    g.fox.ready=g.time+.55
  }
  if(g.tide){
    g.tide.layers=0
    g.tide.start=g.time
  }
  g.hero.immune=Math.max(1.1,g.hero.immune)
  g.fx.activate(g.operator,g.hero.x)
  g.flow.fire('open')
  if (g.raging) skillWave(g,48*g.scale,heroes.assault.color)
  if (g.activeSkill==='guard') shockwave(g)
}

function skillWave(g,damage,color) {
  g.fx.sweep(g.hero.x,color)
  for (const m of g.targets) g.skillHit(m,damage,0,'ultimate')
}

export function shockwave(g) {
  g.pulseLock=.4
  g.counterPending=false
  const attacker=g.deflectPending ? g.boss : null
  g.deflectPending=false
  g.fx.reflect(g.hero.x,attacker)
  if(attacker)g.hit(attacker,0,false,false,attacker.max*.08)
  const damage=Math.max(g.scale*25,g.power*g.baseShots*2.4)
  if (g.activeSkill==='guard') skillWave(g,damage,heroes.guard.color)
  else g.boom(g.hero.x,0,13,damage) // The jackal statue's local counter.
}

export function updateSkill(g,dt) {
  if(g.tide)traceStars(g,dt)
  if(g.chrono)clockStep(g,dt)
  if(g.fox)foxStep(g)
  g.pulseLock=Math.max(0,g.pulseLock-dt)
  if (g.skillLeft<=0) return
  const closing=g.skillLeft<=dt+.000001
  if (heroes[g.operator].unlock) championTick(g,dt,closing)
  if (closing) {
    if (g.cores.cell && g.charge<100) {
      g.cores.cell=false
      g.charge=100
      g.fx.sound('ready')
      g.fx.ring(g.hero.x,0,4,0xee96ff)
      g.fx.banner(statueText.cell.name,battleText.charged,'#ee96ff')
    }
    if (g.operator==='frost') {
      g.fx.shatter(g.hero.x)
      for (const m of g.targets) if(m.frozen) g.skillHit(m,0,m.hp,'ultimate')
    }
    if (g.operator==='guard') shockwave(g)
    if (g.build.has('flame') && g.build.has('burst')) {
      g.fx.explode(g.hero.x,5,5)
      skillWave(g,Math.max(g.power*12,6*g.scale),0xff7416)
    }
  }
  g.skillLeft=closing ? 0 : g.skillLeft-dt
  if(closing)g.flow.fire('close')
}
