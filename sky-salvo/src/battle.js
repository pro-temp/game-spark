import { MUZZLE, breath, clamp, levels, ranges, duel, ammo, newAim, stream, regularCount, themes } from './content.js'
import { createArena } from './terrain.js'
import { Salvo } from './flight.js'
import { gatesFor, preview, gateHeight, treasureBell } from './aim.js'
import { cooldown, coolable, supply, mount, splitPoint } from './armory.js'
import { draft,claim,beginTurn,finishTurn,shield } from './rewards.js'
import { harbor } from './harbor.js'
import { island, cargo, magnitude, damageCap, displayLimit } from './voyage.js'
import { TreasureRun, treasureLevel, rounds as treasureRounds } from './treasure.js'
import { Tide, spellTime } from './tides.js'

function player(max,initial=0){
  const team={
    max,hp:max,shield:initial,turns:0,aim:newAim(),ready:ammo.map(()=>0),gear:harbor(null,0),surge:-1,
    gun:9,hand:[],rare:-1,manual:false,reserved:0,perks:[],mods:{},timers:{},
    stats:{shots:0,damage:0,best:0,hits:0,peak:0},previousOffer:[],used:new Set(),
    prevKind:-1,prevGroup:0,streak:0,lastGate:'',colors:0,comboGroups:0,comboKinds:0,dry:0,
    chain:0,mounts:0,missed:0,prevHits:0,received:0,nextSupply:0,tunnel:false,flare:false
  }
  if(import.meta.DEV){team.testGun=9;team.testAmmo=-1;team.realStock=false}
  return team
}

export class Battle{
  constructor(art,mode,index,emit,seed=Math.floor(Math.random()*4294967296),port=null,voyage=null){
    this.mode=mode
    this.index=index
    this.emit=emit
    this.seed=seed
    this.voyage=mode==='voyage'?voyage:null
    this.raid=mode==='treasure'?new TreasureRun():null
    this.displayLimits=[damageCap,displayLimit(this.voyage?index:0)]
    this.orderDone=this.voyage&&this.voyage.delivered
    this.level=this.raid?treasureLevel:this.voyage?island(index):import.meta.DEV&&mode==='range'?ranges[index]:mode==='duel'?duel:levels[index]
    this.theme=this.raid?1:this.voyage?this.level.theme:mode==='story'?Math.floor(index/4):index%themes.length
    const {level}=this
    this.players=[player(level.home),player(level.hp,level.boss&&!level.dragon?Math.round(level.hp*.14):0)]
    this.port=mode==='story'||this.voyage||this.raid?port:null
    if(this.port)this.players[0].gear=this.port
    this.loot=0
    this.dust=0
    this.field=createArena(art,level,this.theme)
    this.round=1
    this.tide=level.tide?new Tide(this):null
    this.salvo=null
    this.elapsed=0
    this.cards=[]
    this.last=null
    this.quickStart=mode==='story'&&index===0
    this.phase=level.dragon?'arrival':this.quickStart||import.meta.DEV&&mode==='range'?'aim':'draft'
    this.setSide(0)
  }

  get team(){return this.players[this.side]}
  get computer(){return this.side===1&&(this.mode==='story'||this.mode==='voyage')}
  get encore(){return this.voyage&&!this.level.boss&&this.round%2===1}
  amount(n,side=1-this.side){return this.voyage&&side===1?magnitude(n,this.index):String(n)}
  damageDigits(n,side=1-this.side){return n>this.displayLimits[side]?String(damageCap):this.amount(n,side)}
  get actionable(){return this.phase==='aim'&&!this.computer}
  get interlude(){return this.phase==='arrival'||this.phase==='tide'}
  get canEquip(){return !this.salvo&&!this.computer&&(this.phase==='aim'||this.phase==='draft')}

  expression(side){
    if(side===1&&this.raid)return 'bell3'
    if(side===1&&(this.level.ruler||this.tide&&this.level.boss))return 'ruler'+this.theme
    const stats=this.salvo?this.salvo.stats:this.last
    if(stats&&stats.hits>0&&['flight','settle','collapse','result'].includes(this.phase)){
      return (this.side===side?'happy':'dizzy')+side
    }
    return 'captain'+side
  }

  setSide(side){
    this.side=side
    this.team.surge=-1
    this.bell=null
    this.dir=side?-1:1
    this.wind=this.level.wind?this.level.wind*(this.round%2?1:-1):0
    this.random=stream(this.seed,this.round,6+side)
    beginTurn(this)
    supply(this)
    this.draftAmmo=this.team.aim.ammo
    if(this.raid){
      this.raid.begin(this.round,this.field.forts[1])
      if(this.round===treasureRounds)cargo(this,true)
    }
    if(this.voyage&&this.level.boss&&this.round===1&&!side)cargo(this,true)
    if(this.level.dragon&&!side&&(this.round===1||this.tide.changed))cargo(this,true)
    if(this.computer)this.chooseAim()
    this.updateGuide()
    if(this.port&&!side&&!this.quickStart){
      this.bell=treasureBell(this)
      if(this.bell)this.updateGuide()
    }
    if(!this.computer&&!(import.meta.DEV&&this.mode==='range')&&
      !(this.voyage&&!this.level.boss&&!this.encore))this.cards=draft(this)
  }

  updateGuide(){
    const width=this.level.width
    const target=MUZZLE+(width-2*MUZZLE)*splitPoint(this.team)
    this.splitX=this.side?width-target:target
    this.gates=gatesFor(this)
    this.guide=preview(this,this.team.aim)
  }

  aim(height,reach,kind=this.team.aim.ammo){
    const p=this.team
    if(!this.actionable)return false
    if(this.salvo){
      if(kind!==p.aim.ammo)return false
    }else if(!ammo[kind]||kind>=regularCount&&kind!==p.rare||cooldown(p,kind)>0)return false
    if(this.quickStart&&kind>=regularCount&&p.aim.ammo<regularCount)this.draftAmmo=p.aim.ammo
    p.aim={height:clamp(Math.round(height),0,100),reach:clamp(Math.round(reach),45,100),ammo:kind}
    this.updateGuide()
    return true
  }

  gun(id){
    if(!this.canEquip||!this.team.hand.includes(id))return false
    this.team.gun=id
    this.updateGuide()
    return true
  }

  toggleRare(){
    const p=this.team
    if(this.phase!=='draft'||p.rare<regularCount)return false
    if(p.aim.ammo===p.rare)p.aim.ammo=this.draftAmmo
    else{
      this.draftAmmo=p.aim.ammo
      p.aim.ammo=p.rare
    }
    this.updateGuide()
    return true
  }

  toggleMode(){
    if(!this.canEquip&&!(this.actionable&&this.salvo))return
    this.team.manual=!this.team.manual
    this.updateGuide()
  }

  surge(){
    if(!this.canEquip||!this.port||this.port.energy<100)return false
    this.team.surge=this.team.surge<0?this.port.captain:-1
    this.updateGuide()
    return true
  }

  chooseAim(){
    const {level,team}=this
    const index=this.voyage?level.layout:this.index
    const options=index<2?[0]:index<5?[0,3,1]:[0,1,4,2,3]
    const kind=options[(this.round-1+index)%options.length]
    team.aim.ammo=kind
    this.splitX=MUZZLE+(level.width-2*MUZZLE)/3
    const distance=level.width-(level.dragon?breath.inset:MUZZLE)-185
    const time=1.6+distance*.00034
    const drift=(stream(this.seed,this.round,8)()-.5)*Math.max(4,13-index*.65)
    let best=-Infinity,choice
    const hands=index<2?[9]:level.boss?[team.hand[(this.round+index)%3],team.hand[2]]:team.hand
    for(const gun of new Set(hands)){
      team.gun=gun
      this.gates=gatesFor(this)
      const wind=kind===4||gun===3?0:this.wind
      const base=(distance+wind*time*time/2)/level.unit
      for(const g of this.gates){
        if(g.id>1&&index<3)continue
        for(const delta of [0,4,-4,8,-8]){
          const aim={ammo:kind,height:60,reach:clamp(Math.round(base+delta),45,100)}
          aim.height=clamp(Math.round(gateHeight(this,g,aim)+drift),0,100)
          const shot=preview(this,aim,false)
          const hit=shot.body&&shot.body.side===0
          const estimate=shot.count*[0,3,1,.5][mount(gun)]*mount(gun)*(1+.6*shot.blaze)
          const score=(hit?9000:0)+estimate-Math.abs(shot.x-185)*.35
          if(score>best){best=score;choice={aim,gun}}
        }
      }
    }
    team.aim=choice.aim
    team.gun=choice.gun
  }

  transition(phase){
    this.phase=phase
    this.elapsed=0
    this.emit('phase',phase)
  }

  openDraft(){
    if(!this.quickStart||!this.actionable||this.salvo)return false
    this.transition('draft')
    return true
  }

  redraw(){
    if(this.phase!=='draft'||this.team.redrawn)return false
    const next=draft(this,true)
    if(!next.length)return false
    this.cards=next
    this.team.redrawn=true
    return true
  }

  choose(slot){
    if(this.phase!=='draft'||!Number.isInteger(slot)||!this.cards[slot])return false
    const id=this.cards[slot]
    claim(this,id)
    this.quickStart=false
    this.updateGuide()
    this.transition('aim')
    this.emit('perk',id)
    return true
  }

  fire(){
    if(!this.actionable&&this.phase!=='cpu')return
    if(this.quickStart){
      claim(this,'J01')
      this.quickStart=false
    }
    const p=this.team
    if(this.salvo)this.salvo.queueShots()
    else{
      this.salvo=new Salvo(this)
      if(p.surge>=0){
        this.port.energy=0
        this.port.surges++
        if(p.surge===1)shield(p,.12)
        this.emit('charge',p.surge)
      }
      if(p.mods.I04&&this.salvo.load.newGroup)shield(p,.05)
      const k=p.aim.ammo
      const cd=(import.meta.DEV&&this.mode==='range')||p.mods.K04||!coolable(p,k)?0:ammo[k].cooldown
      p.turns++
      p.ready[k]=p.turns+cd
    }
    this.last=null
    this.transition('flight')
  }

  impact(){
    const {stats}=this.salvo
    stats.front=this.salvo.front
    const record=this.team.stats
    this.team.report={gun:this.salvo.gun,ammo:this.salvo.kind,round:this.round,stats}
    if(this.raid)this.raid.finish(this.team.report)
    record.shots+=stats.total
    record.damage+=stats.damage
    record.hits+=stats.hits
    record.best=Math.max(record.best,stats.total)
    record.peak=Math.max(record.peak,stats.peak)
    const defeated=this.players[1-this.side].hp<=0
    const target=this.field.forts[1-this.side]
    for(const body of this.field.rocks.concat(target)){
      if(this.level.dragon&&body.side===1)continue
      const loose=defeated&&body===target?body.shatter():body.detach()
      if(body.floating&&loose.length&&!body.anchor())stats.islands++
      if(loose.length)this.emit('fall',body,loose)
    }
    for(const gem of this.field.crystals){
      if(gem.active&&!this.field.rocks.some(b=>b.at(gem.x,gem.y)))gem.active=false
    }
    finishTurn(this,this.salvo)
    if(this.tide&&!this.side)this.tide.finish(this,stats)
    this.last=stats
    this.salvo=null
    this.transition(defeated?'collapse':'settle')
  }

  nextTurn(){
    if(this.raid){
      if(this.round===treasureRounds){
        this.transition('result')
        return
      }
      this.round++
      this.setSide(0)
      this.transition('draft')
      return
    }
    if(import.meta.DEV&&this.mode==='range'){
      this.round++
      const enemy=this.players[1]
      if(!enemy.hp){
        enemy.hp=enemy.max;enemy.shield=0
        this.field.forts[1].restore()
      }
      this.setSide(0);this.transition('aim')
      return
    }
    if(!this.players[1-this.side].hp){
      this.stars=this.side===0&&this.mode==='story'?
        1+Number(this.round<=this.level.par)+Number(this.players[0].hp>=this.players[0].max/2):0
      this.transition('result')
      return
    }
    if(this.side===0&&this.encore){
      this.round++
      this.setSide(0)
      this.transition('aim')
      return
    }
    if(this.side===1){
      this.round++
      if(this.tide){
        this.tide.begin(this)
        this.setSide(0)
        this.transition('tide')
        return
      }
    }
    this.setSide(1-this.side)
    this.transition(this.computer?'cpu':this.cards.length?'draft':'aim')
  }

  step(dt){
    this.elapsed+=dt
    switch(this.phase){
      case 'arrival':if(this.elapsed>=2.45)this.transition('draft');break
      case 'tide':
        if(this.elapsed>=(this.tide.changed?1.96:1.08))this.transition('draft')
        break
      case 'cpu':if(this.elapsed>=1.04)this.fire();break
      case 'flight':{
        const stage=this.salvo.step(dt)
        const {stats,impact}=this.salvo
        if(this.tide&&this.computer&&this.tide.spell&&!this.tide.broken&&!this.tide.cast&&
          (this.salvo.time>=spellTime||stage==='done'))this.tide.release(this,this.salvo)
        if(!stats.over&&stats.damage>this.displayLimits[1-this.side]){
          stats.over=true
          this.emit('over',impact.first)
        }
        if(stage==='done')this.impact()
        else if(stage==='aim'){
          this.updateGuide()
          this.transition('aim')
        }
        break
      }
      case 'settle':if(this.elapsed>=.94)this.nextTurn();break
      case 'collapse':if(this.elapsed>=(this.level.dragon&&!this.side?2.75:1.52))this.nextTurn();break
    }
  }
}
