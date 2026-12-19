import { wallRadius } from './terrain.js'
import { shield } from './rewards.js'

export function score(n){
  return {total:0,hits:0,damage:0,loss:0,shield:0,broken:false,route:[],combo:0,
    peak:0,rockHits:0,missed:0,gems:0,mined:0,islands:0,parts:Array.from({length:n},()=>({hits:0,damage:0,total:0,direct:0}))}
}

// All direct and delayed hits spend the same shield and wall budget. Keep
// sub-point damage until a full point can be applied even on a 0.5× barrel.
export class Impacts{
  constructor(game,load,stats){
    this.game=game
    this.load=load
    this.stats=stats
    this.attacker=game.team
    this.target=game.players[1-game.side]
    this.wall=game.field.forts[1-game.side]
    this.ruler=game.side===0&&game.level.ruler
    this.raid=game.raid
    this.tide=game.side?null:game.tide
    this.dragon=this.tide&&game.level.dragon
    this.mods=game.team.mods
    this.direct=0
    this.primary=0
    this.fraction=0
    this.spare=0
    this.charged=0
    this.marks=0
    this.sparks=0
    this.choruses=0
    this.landmarks=[]
    this.starBonus=0
    this.eclipsed=false
    this.protected=false
    this.first=null
    this.scorch=0
  }
  get stopped(){return this.target.hp<=0||this.protected}
  take(p,base,shieldFactor=1,normal=false){
    if(this.stopped)return
    const {game,target:t,wall,stats:s}=this
    const before=t.shield
    if(normal&&p.kind===5&&s.hits===1)t.shield=Math.max(0,t.shield-Math.round(t.max*.1))
    const blocked=Math.min(t.shield,Math.floor(base*shieldFactor+this.spare+1e-8))
    const shieldCost=blocked/ shieldFactor
    this.spare=t.shield>blocked?base*shieldFactor+this.spare-blocked:0
    t.shield-=blocked
    const absorbed=before-t.shield
    const unblocked=t.shield?0:Math.max(0,base-shieldCost)
    const raw=unblocked*(normal&&p.kind===5?1.25:1)+this.fraction
    let lost=Math.floor(raw+1e-8)
    this.fraction=raw-lost
    if(this.dragon)lost=this.tide.absorb(game,p,lost,s)
    else if(!this.raid)lost=Math.min(t.hp,lost)
    if(lost===t.hp&&t.mods.J07){
      lost--
      delete t.mods.J07
      this.protected=true
      game.emit('saved',p)
    }
    const hp=t.hp
    if(!this.raid)t.hp-=lost
    s.shield+=absorbed
    s.loss+=lost
    s.damage+=lost+absorbed
    s.parts[p.shot].damage+=lost+absorbed
    if(before&&!t.shield){
      s.broken=true
      this.breakShot=p.shot
      game.emit('break',p)
    }
    if(lost&&!this.raid){
      if(!this.dragon){
        const radius=wallRadius(t.max,lost)*(p.kind===3?1.6:p.drill?1.18:1)
        wall.damage(p.x,p.y,radius,lost,t)
      }
      // The dragon has no destructible wall. Its total HP still crosses
      // the same quarter-health thresholds as a fort for L02.
      if(t.hp&&Math.ceil(hp*4/t.max)>Math.ceil(t.hp*4/t.max)){
        this.eclipsed=true
        if(!this.dragon)game.emit('crack',p)
      }
    }
    // Hits have already settled individually. Coalesce only presentation
    // events within a simulation tick, retaining the first hit of each wave.
    if(normal&&(this.lastTick!==game.elapsed||s.parts[p.shot].hits===1||this.stopped)){
      this.lastTick=game.elapsed
      game.emit('hit',p,absorbed>0)
    }
  }
  bonus(p,amount){
    const d=Math.min(amount,Math.round(this.target.max*.08)-this.charged)
    if(d>0&&!this.stopped){
      this.take(p,d)
      this.charged+=d
      this.game.emit('bonus',p,d)
    }
  }
  hit(p){
    if(this.stopped)return
    const {stats:s,game,mods:m,target:t,wall:b,load:l}=this
    const def=t.mods
    const part=s.parts[p.shot]
    s.hits++;part.hits++
    const first=s.hits===1
    if(first)this.first={x:p.x,y:p.y,shot:p.shot,kind:p.kind,drill:false}
    const position=(p.y-b.y)/b.h
    const upper=position<.4,lower=position>.75
    const dr2=(p.x-this.first.x)**2+(p.y-this.first.y)**2
    let power=p.power,attack=l.attack+p.amplify
    if(this.raid)power*=this.raid.strike(game,p,s)
    if(this.tide&&this.tide.spell)power*=this.tide.strike(game,p,s)
    if(this.ruler){
      if(!s.weak&&this.ruler.weak(p,s,l)){
        s.weak=true
        game.emit('weak',p)
      }
      if(s.weak)power*=1.85
    }
    if(m.B02&&first)game.emit('bell')
    if(m.B02&&s.hits<=150)attack+=.7
    if(m.B03)attack+=Math.min(5,Math.floor((s.hits-1)/250))*.06
    if(m.B04&&upper)attack+=.55
    if(m.B05&&lower)attack+=.45
    if(m.B07&&s.broken)attack+=.45
    if(m.B08&&this.hole&&(p.x-this.hole.x)**2+(p.y-this.hole.y)**2<=55**2)attack+=.35
    if(m.B09&&t.hp>.7*t.max)attack+=.3
    if(m.B10&&t.hp<=.3*t.max)attack+=.4
    if(m.C11&&!p.color)attack+=1.5
    if(m.D08&&p.warped)attack+=.28
    if(m.D09&&p.passGate)attack+=.12*Math.min(3,p.dug)
    if(m.D10&&p.combo>=2)attack+=.15*m.D10
    if(m.E08)attack+=Math.min(.30,s.gems*.10)
    if(m.F09&&p.kind===1)attack+=Math.min(.4,p.dug*.10)
    if(m.G09&&p.kind===3)attack+=this.scorch
    if(m.G11&&p.kind===3&&this.hole&&(p.x-this.hole.x)**2+(p.y-this.hole.y)**2<=70**2)attack+=.4
    if(m.H06&&p.kind===4&&!first&&Math.abs(p.x-this.first.x)<=35)attack+=.4
    if(m.I02&&l.n===2&&p.shot===1&&(s.parts[0].hits||s.firstRock))attack+=.25
    if(m.I03&&l.n===3&&p.shot===2)attack+=.20*(Number(!!s.parts[0].hits)+Number(!!s.parts[1].hits))
    if(m.L02&&this.eclipsed)attack+=.2
    if(m.L04&&s.combo>=3)attack+=.2
    if(l.gun===7&&!first)attack+=dr2<=60**2?.2:-.1
    if(l.gun===13&&p.shot===1&&this.breakShot===0)attack+=.2
    if(l.gun===21){
      if(p.shot===0&&upper)this.marks|=1
      if(p.shot===1&&lower)this.marks|=2
      if(p.shot===2)attack+=this.marks===3?.6:this.marks?.3:0
    }
    if(def.J04&&s.hits<=200)power*=.6
    if(game.level.dragon&&game.computer&&game.salvo.tap===2)power*=.75
    if(def.J05&&upper)power*=.75
    if(def.J06&&s.broken)power*=.82
    if(l.flag===0&&p.color==='jade')power*=1.15+.05*l.flagLevel
    if(l.flag===4&&s.gems)power*=1+Math.min(3,s.gems)*(.12+.04*l.flagLevel)
    if(l.flag===5&&p.combo>=3)power*=1.25+.05*l.flagLevel
    if(l.flag===7&&l.switched)power*=1.18+.04*l.flagLevel
    if(l.flag===8)power*=1+Math.min(5,Math.floor((s.hits-1)/500))*(.08+.02*l.flagLevel)
    const d=l.unit*attack*power*(1+(m.D05?.85:.6)*p.blaze)
    this.direct+=d
    part.direct+=d
    if(!p.extra)this.primary+=d
    let protection=p.kind===4?(m.H01?2.6:2):1
    if(m.B06)protection*=1.5
    if(l.flag===2)protection*=1.3+.1*l.flagLevel
    if(l.gun===13&&!p.shot)protection*=2
    this.take(p,d,protection,true)
    if(!this.hole&&s.loss){
      this.hole={x:p.x,y:p.y}
      if(m.B08||m.G11&&p.kind===3)game.emit('mark',p)
    }
    if(m.B12&&s.hits%1000===0&&s.hits<=3000)this.bonus(p,600)
    if(m.F03&&!p.kind&&s.hits%100===0&&s.hits<=800)this.bonus(p,180)
    if(m.I11&&this.choruses<2&&part.hits===1){
      if(this.landmarks.some(q=>(p.x-q.x)**2+(p.y-q.y)**2<2500)){
        this.bonus(p,700);this.choruses++
      }
      this.landmarks.push({x:p.x,y:p.y})
    }
    if(m.L07&&p.star&&this.starBonus<1600){
      const group=p.star
      const bit=1<<p.fragment
      if(!(group.mask&bit)){
        group.mask|=bit
        if(++group.hits===3){this.bonus(p,8);this.starBonus+=8}
      }
    }
    if(m.L09&&p.kind===4&&game.wind*game.dir<0&&s.hits===200)shield(game.team,.1)
    if(p.kind===6){
      this.sparks+=d
      if(s.hits%100===0){
        this.take(p,this.sparks*.45)
        this.sparks=0
        game.emit('lightning',p)
      }
    }else if(p.kind===7&&!p.reborn)this.take(p,d*.35)
  }
}
