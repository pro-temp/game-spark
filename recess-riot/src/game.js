import { spacing, stages, route, matchLength, midfield } from './levels.js'
import { player, queue, release, stepHero } from './hero.js'
import { enemy, stepFoes, winger } from './foes.js'
import { item, stepItems, clamp, fling } from './objects.js'
import { loseBall } from './basketball.js'
import { damageKart, makeTraffic, prepareKart, stepTraffic } from './traffic.js'
import { leaveRide, spectator, stepLocals } from './yard.js'

export class Game {
  constructor(zone=0, matchOnly=false) {
    this.matchOnly=matchOnly
    this.tick=0
    this.elapsed=0
    this.serial=0
    this.score=0
    this.bestCombo=0
    this.goals=[0,0]
    this.baskets=[0,0]
    this.results={}
    this.bag=[]
    this.knockouts=0
    this.sounds=[]
    this.effects=[]
    this.enter(zone)
  }

  enter(zone) {
    this.zone=zone
    this.place=route[zone].id
    this.stop=0
    this.base=0
    this.cam=0
    this.soccer=this.place==='pitch'
    this.hoops=this.place==='gym'
    this.sport=this.soccer || this.hoops
    this.matchScore=this.hoops ? this.baskets : this.goals
    this.limit=this.hoops ? 7 : 3
    this.ball=null
    this.partner=null
    this.lastDive=-100
    this.savedSide=0
    this.timeLeft=matchLength
    this.approaching=[]
    this.visitors=[]
    this.effects.length=0
    this.freeze=0
    this.shake=0
    this.combo=0
    this.streak=0
    this.target=null
    this.targetTime=0
    this.hero=player()
    this.state='fight'
    this.delay=0
    this.hasStarted=zone!==0 && !this.sport
    this.startedAt=this.tick
    this.checkpoint={
      score:this.score,knockouts:this.knockouts,goals:this.goals.slice(),
      baskets:this.baskets.slice(),bag:this.bag.slice(),bestCombo:this.bestCombo,
    }
    this.loadStop()
  }

  retry() {
    this.score=this.checkpoint.score
    this.knockouts=this.checkpoint.knockouts
    this.goals=this.checkpoint.goals.slice()
    this.baskets=this.checkpoint.baskets.slice()
    this.bag=this.checkpoint.bag.slice()
    this.bestCombo=this.checkpoint.bestCombo
    delete this.results[this.place]
    this.enter(this.zone)
  }

  loadStop() {
    this.wave=0
    this.waveWait=0
    this.base=this.stop*spacing
    this.foes=[]
    this.things=this.props(this.stop)
    this.locals=this.crowd(this.stop,this.things)
    this.traffic=this.place==='crossing' ? makeTraffic(this.stop) : []
    if (this.sport) {
      this.ball=this.things[0]
      this.hero.y=midfield
      if (this.soccer) this.partner=winger()
    }
    this.spawn(this.schoolmates(this.stop,0))
  }

  get encounter() {
    return stages[this.zone][this.stop]
  }

  props(stop) {
    return stages[this.zone][stop].props.map(([type,x,y])=>item(type,stop*spacing+x,y))
  }

  crowd(stop,props) {
    const {locals=[]}=stages[this.zone][stop]
    return locals.map(([kind,x,y,ride])=>{
      const seat=ride && props.find(o=>o.type===ride)
      const kid=spectator(kind,stop*spacing+x,y,seat)
      if (kind==='builder') kid.castle=props.find(o=>o.type==='castle' && Math.abs(o.x-kid.x)<95)
      return kid
    })
  }

  pack(type) {
    if (!this.bag.includes(type)) this.bag.push(type)
  }

  schoolmates(stop,wave) {
    return stages[this.zone][stop].groups[wave].map(([id,x,y])=>{
      const f=enemy(id,stop*spacing+x,y,this.serial++)
      if (id==='pilotBlue' || id==='pilotRed') prepareKart(f,stop*spacing)
      if (id==='keeper') {
        f.cool=0
        f.y=midfield+this.savedSide*27
      }
      if (!this.zone && !stop) f.mode='laugh'
      return f
    })
  }

  spawn(group) {
    this.tyreTimer=184
    this.tyreDir=this.wave%2 ? 1 : -1
    if (group.some(f=>f.twin)) this.sound('alarm')
    for (const f of group) {
      if (f.boss) {
        this.target=f
        this.targetTime=178
        this.sound('alarm')
      }
      this.foes.push(f)
      if (this.wave) this.effect('dust',f.x,f.y,0,16)
    }
  }

  sound(id) {
    this.sounds.push(id)
  }

  rollingTyre() {
    this.tyreTimer--
    if (this.tyreTimer===63) {
      this.tyreLane=this.hero.y
      this.sound('alarm')
    }
    if (this.tyreTimer===0) {
      const o=item('wheel',this.base+(this.tyreDir>0 ? 21 : 619),this.tyreLane)
      fling(o,this.tyreDir*11,0,4,true)
      this.things.push(o)
      this.tyreTimer=249
      this.tyreDir*=-1
    }
  }

  effect(type,x,y,value,life) {
    const e={type,x,y,value,life,left:life,vx:0,vy:0}
    this.effects.push(e)
    return e
  }

  debris(x,y,color,force) {
    const e=this.effect('scrap',x,y,color,16+Math.floor(Math.random()*18))
    e.vx=(Math.random()-.5)*force*2
    e.vy=-Math.random()*force-1
  }

  addPoints(value) {
    this.score+=value
  }

  hitFoe(f,damage,dir,push,lift,move) {
    const p=this.hero
    loseBall(this,f)
    if (f.rideHp>0) {
      const amount=move==='throw' || move==='ball' || move==='ride' ? 45 : damage
      if (damageKart(this,f,amount,dir)) return
      lift=8
      push=6
      damage=12
    }
    const heavy=damage>=16 || lift>4
    const flying=f.flying
    if (f.held) release(p)
    const dealt=Math.round(damage*(p.rush ? 1.43 : 1))
    f.hp=Math.max(0,f.hp-dealt)
    f.walk=false
    f.flash=5
    f.down=0
    const armor=f.boss && (f.mode==='wind' || f.mode==='swing') && f.hp>0 &&
      (f.move==='charge' || f.move==='quake' || f.kind==='pilot' || f.kind==='marshal') &&
      move!=='boom' && move!=='nova' && move!=='ball'
    if (!armor) {
      f.dir=-dir
      f.mode='walk'
      f.stun=f.boss ? 12 : Math.max(17,heavy ? 25 : 19)
      f.cool=f.boss ? 0 : 18
      f.age=0
      if (f.boss && f.hp>0 && move!=='boom' && !p.rush) {
        lift=0
        push*=.6
        // Give the larger rivals a window to counter after sustained pressure.
        if (Math.floor((f.hp+dealt)/52)!==Math.floor(f.hp/52)) {
          f.stun=5
          f.inv=27
        }
      }
      if (f.hp<=0 || flying || lift) {
        f.flying=true
        f.vh=f.hp<=0 ? Math.max(6,lift) : Math.max(lift,3)
        f.vx=(f.hp<=0 ? Math.max(push,6) : push)*dir
      } else f.vx=dir*push
    }
    this.combo++
    this.streak=79
    this.bestCombo=Math.max(this.bestCombo,this.combo)
    this.target=f
    this.targetTime=119
    this.addPoints(Math.min(this.combo,14)*5+10)
    if (f.hp<=0) {
      this.knockouts++
      if (f.kind==='marshal') this.drop={x:f.x,y:f.y}
      this.addPoints(f.boss ? 950 : 100)
      this.sound('squeak')
    }
    this.effect(heavy ? 'smack' : 'impact',f.x-dir*13,f.y-f.h-49*f.scale,dir,heavy?11:8)
    this.sound(armor ? 'clank' : heavy ? 'heavy' : 'light')
    this.freeze=Math.max(this.freeze,heavy ? 4 : 2)
    this.shake=Math.max(this.shake,heavy ? 6 : 2)
    if (!p.rush) {
      p.rage+=heavy ? 10 : 7
      if (p.rage>=100) {
        p.rage=0
        p.rush=430
        this.sound('rage')
        this.effect('shock',p.x,p.y,0,19)
      }
    }
  }

  hurt(damage,dir,push) {
    const p=this.hero
    if (p.inv || p.flying || p.down || p.hp<=0) return
    loseBall(this,p)
    if (p.ride) leaveRide(p,false)
    release(p)
    p.launch=0
    p.hp=Math.max(this.sport ? 1 : 0,p.hp-damage)
    p.inv=36
    p.stun=13
    p.vx=dir*push
    p.rage=Math.max(0,p.rage-8)
    p.rush=Math.max(0,p.rush-76)
    p.flash=5
    p.action=null
    p.walk=false
    p.chain=0
    p.buffer=0
    p.pending=''
    this.streak=0
    this.combo=0
    if (push>=6 || !p.hp || p.h>0) {
      p.flying=true
      p.vh=6
    }
    this.shake=6
    this.freeze=4
    this.sound('hurt')
    this.effect('smack',p.x,p.y-p.h-47,dir,9)
    if (!p.hp) {
      this.state='dying'
      this.delay=73
    }
  }

  goal(ours,points=1,dunk=false) {
    if (this.soccer && ours) this.savedSide=Math.sign(this.ball.y-midfield)
    this.matchScore[ours ? 0 : 1]+=points
    this.lastPoints=points
    this.dunk=dunk
    if (ours) this.addPoints(this.hoops ? points*270 : 600)
    this.state='goal'
    this.delay=75
    this.scored=ours
    if (this.hoops) this.sound('rim')
    this.sound(ours ? 'goal' : 'alarm')
    this.shake=7
    for (let j=0;j<24;j++) this.debris(this.ball.x,this.ball.y-this.ball.h-27,j%2 ? '#fff6bd' : '#ed4633',9)
  }

  resumeMatch() {
    if (Math.max(...this.matchScore)>=this.limit || this.timeLeft<=0) {
      this.endMatch()
      return
    }
    this.state='fight'
    const {hp,rage,rush}=this.hero
    this.hero=Object.assign(player(),{hp,rage,rush,y:midfield})
    this.foes=[]
    this.target=null
    this.loadStop()
    this.ball.x+=this.scored ? 31 : -28
  }

  endMatch() {
    this.state=this.matchOnly ? 'result' : 'clear'
    this.delay=160
    this.sound('whistle')
    if (this.matchScore[0]>this.matchScore[1]) this.addPoints(1250)
    this.results[this.place]=this.matchScore.slice()
    if (!this.matchOnly) {
      const type=this.ball.type
      this.bag=[type,...this.bag.filter(other=>other!==type)]
    }
  }

  finish() {
    if (this.hero.ride) leaveRide(this.hero,false)
    release(this.hero)
    this.hero.win=true
    this.hero.action=null
    this.hero.walk=false
    this.state='won'
    this.addPoints(this.hero.hp*16+2000)
    this.sound('win')
  }

  advance() {
    if (this.waveWait>0 && --this.waveWait===0) {
      this.wave++
      this.spawn(this.schoolmates(this.stop,this.wave))
      return
    }
    if (this.waveWait || this.foes.some(f=>f.hp>0) || !this.hero.hp) return
    if (this.wave+1<this.encounter.groups.length) {
      this.waveWait=56
      return
    }
    if (this.traffic.length && this.things.some(o=>o.type==='signal' && !o.lit)) return
    const p=this.hero
    if (this.stop<stages[this.zone].length-1) {
      this.state='route'
      this.approaching=this.schoolmates(this.stop+1,0)
      const next=this.props(this.stop+1)
      this.visitors=this.crowd(this.stop+1,next)
      this.things.push(...next)
      this.sound('clear')
    } else if (this.zone<stages.length-1) {
      for (const o of this.things) if (o.type==='ball' || o.type==='basket') this.pack(o.type)
      this.state='clear'
      this.delay=115
      this.addPoints(400+p.hp*4)
      this.sound('clear')
    } else {
      this.state='key'
      const key=item('key',clamp(this.drop.x,this.base+101,this.base+539),this.drop.y)
      key.h=59
      key.vh=6
      this.things.push(key)
    }
  }

  step(pad) {
    if (['lost','won','result'].includes(this.state)) return
    const p=this.hero
    if (this.state!=='goal' && this.state!=='clear') queue(p,pad)
    if (this.hasStarted) this.elapsed++
    if (this.freeze>0) {
      this.freeze--
      return
    }
    this.tick++
    if (this.shake>0) this.shake--
    if (this.targetTime>0) this.targetTime--
    if (this.streak>0 && --this.streak===0) this.combo=0
    this.effects=this.effects.filter(e=>--e.left>0)
    for (const e of this.effects) {
      e.x+=e.vx
      e.y+=e.vy
      if (e.type==='scrap') e.vy+=.42
    }
    if (this.state==='goal') {
      if (--this.delay===0) this.resumeMatch()
      return
    }
    if (this.state==='clear') {
      if (--this.delay===0 || (this.delay<82 && (pad.pressA || pad.pressS))) this.enter(this.zone+1)
      return
    }
    if (this.state==='dying') {
      stepHero(this,pad)
      p.x=clamp(p.x,this.base+22,this.base+618)
      if (--this.delay===0) {
        this.state='lost'
        this.sound('lost')
      }
      return
    }
    if (!this.hasStarted) {
      this.hasStarted=Boolean(pad.x || pad.y || p.pending || p.hop || pad.light || pad.heavy)
      if (this.place==='yard' && !this.hasStarted && this.tick-this.startedAt===16) this.sound('horn')
      if (!this.hasStarted) return
      if (this.sport) this.sound('whistle')
    }
    stepHero(this,pad)
    if (this.state==='route') {
      const dest=this.base+spacing
      this.cam=clamp(p.x-232,this.cam,Math.min(this.cam+10,dest))
      p.x=Math.max(p.x,this.cam+28)
      if (p.x>=dest+58) {
        this.stop++
        this.base=dest
        this.wave=0
        this.state='fight'
        this.foes=[]
        for (const o of this.things) {
          if (o.x<dest && !o.carried && (o.type==='basket'||o.type==='ball')) this.pack(o.type)
        }
        this.things=this.things.filter(o=>o.carried || o.rider===p || o.x>=dest)
        this.locals=this.visitors
        this.visitors=[]
        if (this.place==='crossing') this.traffic=makeTraffic(this.stop)
        this.spawn(this.approaching)
        this.approaching=[]
      }
    } else {
      const left=this.base+(p.grab && p.dir<0 ? 65 : 28)
      const right=this.base+(p.grab && p.dir>0 ? 575 : 612)
      p.x=clamp(p.x,left,right)
      this.cam=Math.min(this.base,this.cam+9)
    }
    stepFoes(this)
    stepLocals(this)
    if (this.state==='fight' && this.traffic.length) stepTraffic(this)
    if (this.state==='fight' && this.place==='garage' && this.stop<2 && !this.waveWait) this.rollingTyre()
    stepItems(this)
    if (this.state!=='fight') return
    if (this.sport) {
      if (this.timeLeft>0) this.timeLeft--
      if (!this.timeLeft && !(this.hoops && this.ball.shot)) this.endMatch()
    } else this.advance()
  }
}
