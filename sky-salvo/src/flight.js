import { MUZZLE, stream } from './content.js'
import { advance, trajectory } from './aim.js'
import { loadout, wavePlan } from './armory.js'
import { shield } from './rewards.js'
import { Impacts, score } from './impact.js'
import { Fan } from './fans.js'
import { fireSeeds } from './flight/projectiles.js'
import { replay } from './flight/gates.js'
import { mine } from './flight/collisions.js'
import { moveProjectile } from './flight/trajectory.js'

const beats=[500,1000,3000,5000,10000,20000,50000,100000]

export class Salvo{
  constructor(game){
    this.game=game
    this.team=game.team
    this.m=game.team.mods
    this.side=game.side
    this.dir=game.dir
    this.load=loadout(game)
    this.surge=game.team.surge
    this.beatTarget=.47+.28*stream(game.seed,game.round,12+game.side)()
    this.tap=0
    const {gun,n,kind}=this.load
    this.kind=kind;this.gun=gun
    this.divides=kind===2||kind===9||kind===0&&this.m.F06
    this.probeHoles=!!this.m.E05
    this.probeGems=kind===1&&this.m.F11
    this.stats=score(n)
    this.beat=0
    this.passed=new Set()
    this.impact=new Impacts(game,this.load,this.stats)
    this.live=[]
    this.packed=0
    this.batch=null
    this.time=0
    this.queue=[]
    this.fired=0
    this.launched=0
    this.released=0
    this.front=0
    this.firstGate=''
    this.beacon=-1
    this.rainbow=-1
    this.gateFamilies={gold:new Set(),jade:new Set()}
    this.missions=Array.from({length:n},()=>[])
    this.snapshots=[[],[]]
    this.wells=new Map()
    this.beforeDig=new Map()
    this.rewound=false
    this.ending=''
    this.pierced=new Set()
    this.drilled=new Set()
    this.detonations=new Map()
    this.seen=new Set()
    this.manual=game.team.manual&&!game.computer
    this.queueShots()
  }

  get cursor(){return this.time/1.9}
  get inZone(){return Math.abs(this.cursor-this.beatTarget)<=.106}

  assist(){
    const {game}=this
    if(!game.port||this.tap||this.time<.14||this.cursor>1||this.impact.stopped)return
    const perfect=this.inZone
    this.tap=perfect?2:1
    this.tapTime=this.time
    if(game.computer){
      this.guard=shield(game.players[0],perfect?.065:.02)
    }else{
      this.load.unit*=perfect?1.25:1.08
      this.stats.perfect=perfect
    }
    game.emit(perfect?'perfect':'assist',this.tap)
  }

  queueShots(){
    const g=this.game
    const start=this.fired
    this.manual=g.team.manual&&!g.computer
    const end=this.manual?start+1:this.load.n
    this.front=this.side?g.level.width-MUZZLE:MUZZLE
    const gap=this.load.n===2?.64:.42
    for(let i=start;i<end;i++){
      const wave=wavePlan(g,this.team.aim,this.load,i,this.manual)
      if(this.gun===2&&g.guide.focused)wave.scatter*=.5
      if(start)wave.at=(i-start)*gap
      wave.at+=this.time
      const wings=this.gun===30?[0,-1,1]:[0]
      wave.paths=wings.map(wing=>trajectory(g,g.side,g.team.aim,wave,wing))
      wave.index=0
      this.queue.push(wave)
    }
    this.fired=end
  }

  see(name){
    if(this.seen.has(name))return false
    this.seen.add(name)
    return true
  }

  count(shot,n){
    this.stats.total+=n
    this.stats.parts[shot].total+=n
    if(this.stats.total>=beats[this.beat]){
      while(this.stats.total>=beats[this.beat])this.beat++
      this.game.emit('milestone',beats[this.beat-1])
    }
  }

  move(p,dt){
    if(p.delayed>0){p.delayed=Math.max(0,p.delayed-dt);return true}
    if(this.time-p.born>7)return false
    p.age+=dt
    return moveProjectile(this,p,dt)
  }

  complete(){
    const {impact:hit,game,stats:s}=this
    if(!hit.stopped&&this.fired<this.load.n){
      if(this.gun===14&&!this.firstGate)this.openDoor=true
      return 'aim'
    }
    if(this.gun===29&&!this.rewound&&!hit.stopped&&this.snapshots.some(a=>a.length)){
      replay(this)
      return
    }
    if(!hit.first)return 'done'
    const p=hit.first
    if(this.ending){
      if(this.time<this.deadline)return
      if(this.ending==='thunder'||this.ending==='paw'){
        const before=s.damage
        const chase=this.ending==='paw'?.25:.4+.25*s.combo
        for(const [shot,part] of s.parts.entries()){
          if(part.direct)hit.take({...p,shot},part.direct*chase)
        }
        s[this.ending]=s.damage-before
        game.emit(this.ending+'Hit',p,s.damage-before)
      }else if(this.ending==='eclipse'){
        hit.take(p,hit.primary*.9)
        game.emit('eclipseHit',p)
      }else if(this.ending==='whale'){
        let gained=0
        if(!hit.stopped){
          hit.take(p,hit.direct*.65)
          const lo=Math.min(p.x,game.level.width/2),hi=Math.max(p.x,game.level.width/2)
          for(const b of this.game.field.rocks)if(b.x<hi&&b.x+b.w>lo){
            for(let x=b.x;x<=b.x+b.w;x+=24)mine(this,b,x,p.y,42)
          }
          gained=shield(this.team,.08)
        }
        game.emit('breaker',p,gained)
      }
      this.ending=''
    }
    if(this.m.I01&&this.load.n===1&&this.see('one'))hit.bonus(p,hit.primary*.15)
    if(this.load.awakened&&this.kind===0&&s.hits>=500&&!hit.stopped&&this.see('paw')){
      this.ending='paw'
      this.deadline=this.time+.29
      game.emit('paw',p)
      return
    }
    if(this.surge===2&&!hit.stopped&&this.see('thunder')){
      this.ending='thunder'
      this.deadline=this.time+.38
      game.emit('thunder',p)
      return
    }
    if(this.gun===28&&this.see('eclipse')){
      this.ending='eclipse'
      this.deadline=this.time+.35
      game.emit('eclipse',p)
      return
    }
    if(this.kind===10&&this.see('whale')){
      this.ending='whale'
      this.deadline=this.time+1.16
      game.emit('whale',p)
      return
    }
    if((this.kind===10||this.gun===28||s.thunder||s.paw)&&this.see('recovery')){
      this.ending='recovery';this.deadline=this.time+.28;return
    }
    return 'done'
  }

  step(dt){
    this.time+=dt
    this.batch=null
    this.added=0
    if(!this.impact.stopped)fireSeeds(this)
    const {live}=this
    const n=live.length
    let next=0,packed=0
    for(let i=0;i<n;i++){
      const p=live[i]
      if(this.hasFans&&p instanceof Fan){
        const size=p.step(this,dt)
        if(size){
          packed+=size-1
          live[next++]=p
        }
        continue
      }
      if(this.impact.stopped){
        if(!p.delayed){advance(p,dt);live[next++]=p}
      }else if(this.move(p,dt)){
        if(next!==i)live[next]=p
        next++
      }
      if(!p.delayed&&(p.x-this.front)*this.dir>0)this.front=p.x
    }
    // A freshly split child gets its own first simulation step on the next tick.
    if(next===n)next=live.length
    else for(let i=n;i<live.length;i++)live[next++]=live[i]
    live.length=next
    this.packed=packed+this.added
    if(next+this.packed>this.stats.peak)this.stats.peak=next+this.packed
    if(this.impact.stopped){
      if(!this.fade)this.fade=this.time+.15
      if(this.time<this.fade&&next)return
      live.length=0
      this.packed=0
    }else if(next||this.queue.some(w=>w.index<w.count))return
    return this.complete()
  }
}
