import { shiftReef } from './terrain.js'
import { shield } from './rewards.js'
import { tideText } from './copy.js'
import { ammo, gateTypes } from './content.js'

export const lampCount=9
export const overflowRate=.10
export const shieldLimit=.06
export const spellTime=2.12
export const victoryDust=300
export const spells={
  swell:{door:'gold',damage:.12},
  stone:{door:'jade',damage:.10},
  bolt:{damage:.16},
  sun:{damage:.24}
}
const dragonSpells=[
  ['swell','stone','swell'],
  ['bolt','stone','bolt','swell'],
  ['sun','bolt','stone','sun']
]

// One intent lasts for a complete exchange, including every independently
// aimed barrel, the boss's reply and the subsequent movement of the reef.
export class Tide {
  constructor(game){
    this.lamp=game.level.dragon?game.level.hp/lampCount:0
    this.extinguished=0
    this.counters=0
    this.saved=0
    this.stage=0
    this.begin(game)
  }

  begin({level,field,round,players}){
    const {forms,spells:sequence}=level.tide
    const raised=this.spell==='stone'&&!this.broken
    const stage=this.lamp?Math.floor(this.extinguished/3):0
    this.changed=stage!==this.stage
    if(round===1||this.changed)this.start=round
    this.stage=stage
    const choices=this.lamp?dragonSpells[stage]:sequence
    this.spell=choices?choices[(round-this.start)%choices.length]:null
    this.form=raised?'wall':forms[(round-1)%forms.length]
    shiftReef(field,this.form)
    this.hits=0
    this.flash=undefined
    this.cast=false
    this.broken=false
    this.overflow=0
    this.floor=this.lamp*(lampCount-1-this.extinguished)
    this.previous=players[0].prevKind
    if(this.spell){
      const spec=spells[this.spell]
      this.door=spec.door
      this.goal=this.lamp?[700,1100,1600][stage]:level.boss?320:140
      const strength=this.lamp?1.15+stage*.18:level.boss?.85:.6
      this.threat=Math.round(players[0].max*spec.damage*strength)
    }
  }

  qualifies(color,combo,kind){
    if(this.door)return color===this.door
    if(this.spell==='bolt')return kind!==this.previous
    return combo>=(this.lamp?3:2)
  }

  get instruction(){
    if(this.door)return tideText.through(gateTypes[this.door].label)
    if(this.spell==='bolt')return this.previous<0?tideText.first:tideText.switch(ammo[this.previous].name)
    return this.lamp?tideText.triple:tideText.combo
  }

  get name(){return tideText.spells[this.spell]}

  preview(path,kind){
    const gate=path.route.find(g=>g.type==='gold'||g.type==='jade')
    return path.body&&path.body.side===1&&this.qualifies(gate&&gate.type,path.route.length,kind)
  }

  strike(game,p,stats){
    if(!this.broken&&this.qualifies(p.color,p.combo,p.kind)&&++this.hits===this.goal){
      this.broken=true
      this.counters++
      this.flash=game.salvo.time
      this.point={x:p.x,y:p.y}
      stats.counter=true
      game.emit('dispel',p,this.spell)
    }
    return this.broken?1.65:1
  }

  // A light may be extinguished only once per exchange. Count excess hits
  // normally for interrupts and convert their overkill into a real guard.
  absorb(game,p,amount,stats){
    const available=game.players[1].hp-this.floor
    if(amount<available)return amount
    this.overflow+=amount-available
    if(!stats.lamp){
      stats.lamp=true
      this.extinguished++
      game.emit('extinguish',p,this.extinguished)
    }
    return available
  }

  finish(game,stats){
    if(!this.overflow)return
    const team=game.players[0]
    stats.converted=shield(team,Math.min(shieldLimit,overflowRate*this.overflow/team.max))
    this.saved+=stats.converted
  }

  // Resolve inside the enemy volley, after the player's guard window.
  // This shares shield absorption, repairs and last-stand rules with shells.
  release(game,salvo){
    this.cast=true
    const {impact,stats}=salvo
    if(impact.stopped)return
    const p={x:253,y:378,shot:0,kind:-1}
    const before=stats.damage
    impact.take(p,this.threat)
    stats.spell=stats.damage-before
    if(this.spell==='bolt'&&game.port){
      stats.drain=Math.min(25,game.port.energy)
      game.port.energy-=stats.drain
      game.emit('drain',stats.drain)
    }
    game.emit('spell',p,stats.spell)
  }
}
