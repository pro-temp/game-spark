import { MUZZLE, clamp, levels, ranges, duel, ammo, newAim, rng } from './content.js'
import { createArena } from './terrain.js'
import { Salvo, preview, gateHeight } from './flight.js'

function player(max,shield=0) {
  return {
    max, hp:max, shield, turns:0, aim:newAim(), ready:ammo.map(()=>0), perks:[],
    extra:0, boost:1, stars:3, quick:0, drill:false, bonus:0,
    stats:{ shots:0, damage:0, best:0, hits:0, peak:0 }
  }
}

export function cooldown(team,n) {
  return Math.max(0,team.ready[n]-team.turns)
}

export class Battle {
  constructor(art,mode,index,emit) {
    this.mode=mode
    this.index=index
    this.emit=emit
    this.level=mode==='range' ? ranges[index] : mode==='duel' ? duel : levels[index]
    this.theme=mode==='story' ? Math.floor(index/4) : index%3
    const { level }=this
    this.players=[player(level.home),player(level.hp,level.boss ? Math.round(level.hp*.14) : 0)]
    this.random=rng(328367*(index+1))
    this.field=createArena(art,level,this.theme)
    this.round=1
    this.salvo=null
    this.phase='aim'
    this.elapsed=0
    this.cards=[]
    this.last=null
    this.setSide(0)
  }

  get team() { return this.players[this.side] }
  get computer() { return this.side===1 && this.mode==='story' }
  get actionable() { return this.phase==='aim' && !this.computer }

  expression(side) {
    const stats=this.salvo ? this.salvo.stats : this.last
    if (stats && stats.hits>0 && ['flight','settle','collapse','result'].includes(this.phase)) {
      return (this.side===side?'happy':'dizzy')+side
    }
    return 'captain'+side
  }

  setSide(side) {
    this.side=side
    const { team, level, round }=this
    this.dir=side ? -1 : 1
    this.splitX=MUZZLE+(level.width-2*MUZZLE)*(side ? 1/3 : 2/3)
    const pair=level.gates[(round-1)%level.gates.length]
    this.wind=level.wind ? level.wind*(round%2 ? 1 : -1) : 0
    this.gates=pair.concat(level.relays).map((g,id)=>({
      ...g,id,factor:g.type==='gold' || g.type==='jade' ? g.value+team.bonus : g.type==='echo' ? g.value : 0
    })).sort((a,b)=>this.dir*(a.x-b.x))
    if (cooldown(team,team.aim.ammo)>0) team.aim.ammo=0
    if (this.computer) this.chooseAim()
    this.updateGuide()
  }

  updateGuide() {
    this.guide=preview(this,this.team.aim)
  }

  aim(height,reach,kind=this.team.aim.ammo) {
    if (!this.actionable || cooldown(this.team,kind)>0) return false
    this.team.aim={height:clamp(Math.round(height),0,100),reach:clamp(Math.round(reach),45,100),ammo:kind}
    this.updateGuide()
    return true
  }

  chooseAim() {
    const {round,index,level,gates,wind,team}=this
    const options=index<2 ? [0] : index<5 ? [0,3,1] : [0,1,4,2,3]
    const kind=options[(round-1+index)%options.length]
    const distance=level.width-MUZZLE-185
    const time=1.6+distance*.00034
    const base=(distance+(kind===4 ? 0 : wind*time*time/2))/level.unit
    const drift=(this.random()-.5)*(13-index*.65)
    let best=-Infinity
    for (const g of gates) {
      if (g.id>1 && index<3) continue
      for (const delta of [0,4,-4,8,-8]) {
        const aim={ammo:kind,height:60,reach:clamp(Math.round(base+delta),45,100)}
        aim.height=clamp(Math.round(gateHeight(this,g,aim)+drift),0,100)
        const shot=preview(this,aim,false)
        const hit=shot.body && shot.body.side===0
        const score=(hit ? 1000 : 0)+shot.count*(1+.6*shot.blaze)-Math.abs(shot.x-185)*.15
        if (score>best) {
          best=score
          team.aim=aim
        }
      }
    }
  }

  transition(phase) {
    this.phase=phase
    this.elapsed=0
    this.emit('phase',phase)
  }

  fire() {
    if (this.phase!=='aim' && this.phase!=='cpu') return
    const { team }=this
    this.salvo=new Salvo(this)
    const kind=team.aim.ammo
    const cd=this.mode==='range' || (kind===1 && team.drill) ? 0 : ammo[kind].cooldown
    team.turns++
    team.ready[kind]=team.turns+cd
    team.quick=0
    this.last=null
    this.transition('flight')
  }

  impact() {
    const { stats }=this.salvo
    stats.front=this.salvo.front
    const record=this.team.stats
    record.shots+=stats.total
    record.damage+=stats.damage
    record.hits+=stats.hits
    record.best=Math.max(record.best,stats.total)
    record.peak=Math.max(record.peak,stats.peak)
    this.last=stats
    this.salvo=null
    const defeated=this.players[1-this.side].hp<=0
    const target=this.field.forts[1-this.side]
    for (const body of this.field.rocks.concat(target)) {
      const loose=defeated && body===target ? body.shatter() : body.detach()
      if (loose.length) this.emit('fall',body,loose)
    }
    for (const gem of this.field.crystals) {
      if (gem.active && !this.field.rocks.some(b=>b.at(gem.x,gem.y))) gem.active=false
    }
    this.transition(defeated ? 'collapse' : 'settle')
  }

  nextTurn() {
    if (this.mode==='range') {
      this.round++
      const enemy=this.players[1]
      if (enemy.hp===0) {
        enemy.hp=enemy.max
        this.field.forts[1].restore()
      }
      this.setSide(0)
      this.transition('aim')
      return
    }
    if (this.players[1-this.side].hp===0) {
      this.stars=this.side===0 && this.mode==='story'
        ? 1 + Number(this.round<=this.level.par) + Number(this.players[0].hp>=this.players[0].max/2) : 0
      this.transition('result')
      return
    }
    if (this.side===1) this.round++
    this.setSide(1-this.side)
    if (this.computer) {
      this.transition('cpu')
    } else if (this.round>1) {
      this.offer()
      this.transition('draft')
    } else {
      this.transition('aim')
    }
  }

  offer() {
    const team=this.team
    const offers=rng(19081*this.round+101*this.index)
    const attack=[0,1,4,7]
    if (team.stars===3) attack.push(5)
    if (!team.drill) attack.push(6)
    const pick=()=>attack.splice(Math.floor(offers()*attack.length),1)[0]
    // Both players in a local duel get the same pool for the same round.
    const defense=team.hp/team.max<.62 ? 3 : 2
    this.cards=[pick(),defense,pick()]
  }

  choose(slot) {
    if (this.phase!=='draft' || !Number.isInteger(slot) || slot<0 || slot>=3) return
    const perk=this.cards[slot]
    const { team }=this
    team.perks.push(perk)
    switch (perk) {
      case 0: team.extra+=3; break
      case 1: team.boost+=.35; break
      case 2: team.shield+=Math.round(team.max*.35); break
      case 3:
        team.hp=Math.min(team.max,team.hp+Math.round(team.max*.4))
        this.field.forts[this.side].restore()
        break
      case 4: team.ready.fill(0); team.quick=5; break
      case 5: team.ready[2]=0; team.stars=5; break
      case 6: team.ready[1]=0; team.drill=true; break
      case 7: team.bonus+=4; break
    }
    this.setSide(this.side)
    this.transition('aim')
    this.emit('perk',perk)
  }

  step(dt) {
    this.elapsed+=dt
    switch (this.phase) {
      case 'cpu': if (this.elapsed>=1.04) this.fire(); break
      case 'flight': if (this.salvo.step(dt)) this.impact(); break
      case 'settle': if (this.elapsed>=.83) this.nextTurn(); break
      case 'collapse': if (this.elapsed>=1.52) this.nextTurn(); break
    }
  }
}
