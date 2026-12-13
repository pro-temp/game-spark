import { arts } from './arts.js'
import { lane } from './gates.js'
import { accentDue } from './art-audio.js'
import { skillTarget } from './combat-range.js'
import { createCast, advanceCast } from './art-combat.js'

// This small ledger survives intermissions. Targets, impacts and in-flight
// geometry belong to the current arena and never enter a saved game.
export class Awakening {
  constructor(flow){
    this.f=flow
    this.art=arts[flow.id]
  }
  get record(){
    const data=this.f.stats
    if(!data.art)data.art={tier:0,charge:0,guard:0,refund:0,casts:0,peak:0,damage:0,kills:0}
    return data.art
  }
  get tier(){return this.record.tier}
  get charge(){return this.record.charge}
  begin(){
    this.cast=null
    this.sentries=[]
    this.shot=0
    this.next=0
    this.warm=.36
    this.flash=this.wake=this.strength=0
    this.note=this.unlockedWith=null
    this.lastLane=-1
  }
  sync(){
    const f=this.f,r=this.record
    const next=f.full?2:f.formed?1:0
    if(next===r.tier)return
    this.cast=null
    this.sentries.length=0
    this.note=null
    if(next>r.tier){
      r.charge=1
      this.warm=.36
      this.wake=1.74
      this.unlockedWith=f.g.fx.title
      f.g.fx.sound(next===2?'ascended':'awaken')
    }else{
      this.wake=0
      this.strength=0
      if(!next)r.charge=0
      r.guard=Math.min(r.guard,next?8:0)
    }
    r.tier=next
  }
  // A split volley, a wave of simultaneous kills or a long beam must not
  // turn into dozens of charges in a single simulation step.
  bonus(n,gap=.25){
    const r=this.record
    if(!r.tier||this.next>this.f.now||r.charge>=1)return
    this.next=this.f.now+gap
    r.charge=Math.min(1,r.charge+n)
    this.flash=.24
  }
  event(type,source){
    const f=this.f
    if(type==='open'){
      if(f.id==='hangar'||f.id==='surge')this.bonus(.68,0)
    }else if(type==='close'){
      const r=this.record
      if(r.refund>0){this.refund(r.refund);r.refund=0}
      if(f.id==='hangar')this.bonus(.52,0)
    }else if(type==='guard'||type==='dodge'){
      if(f.id==='ward')this.bonus(.53,.42)
      if(f.id==='rampart'&&type==='dodge')this.bonus(.4)
    }else if(type==='hurt'&&f.id==='rage')this.bonus(.17)
    else if(type==='move'){
      if(f.id==='rampart'||f.id==='lotus'||f.id==='cut')this.bonus(.16,.58)
      if(f.id==='traps')this.bonus(.11,.7)
    }else if(type==='kill'&&source!=='signature'){
      if(f.id==='traps'||f.id==='fuse')this.bonus(.05,.32)
    }
  }
  // The original salvo owns the charge even when several lanes are hit.
  contact(m,b,critical){
    const f=this.f
    switch(f.id){
      case 'hunt':
        if(critical&&!b.volley.scored){b.volley.scored=true;this.bonus(.045,.32)}
        break
      case 'ice':if(m.stasis>0||m.slow>0||m.boss)this.bonus(.05,.39);break
      case 'burn':if(m.burning)this.bonus(.048,.43);break
      case 'rail':if(b.rail&&(b.passed||m.boss))this.bonus(.071,.38);break
      case 'seeker':if(m.boss||m.marked||m.speed>=2.9)this.bonus(.06,.39);break
      case 'cut':{
        const k=lane(m.x)
        if(this.lastLane>=0&&this.lastLane!==k)this.bonus(.065,.44)
        this.lastLane=k
        break
      }
      case 'fuse':if(b.kind===3)this.bonus(.052,.41);break
    }
  }
  refund(n){
    const g=this.f.g, r=this.record
    if(g.activeSkill){
      const gain=Math.min(n,100-r.refund)
      r.refund+=gain
      if(this.cast)this.cast.energy+=gain
      return
    }
    if(g.charge>=100)return
    const gain=Math.min(n,100-g.charge)
    g.charge+=gain
    if(this.cast&&!r.refund)this.cast.energy+=gain
    if(g.charge===100)g.fx.sound('ready')
    if(this.f.id==='surge')this.f.state.refunded=true
  }
  block(amount){
    const r=this.record
    if(this.f.id==='ward'&&this.cast&&this.cast.age<1.3){
      this.f.fire('guard')
      return 0
    }
    const used=Math.min(amount,r.guard)
    r.guard-=used
    return amount-used
  }
  // The two heavy escorts defend independently of the player's weapon and
  // can keep the centre open while the player works on an outside monument.
  escort(dt){
    const f=this.f, full=this.tier===2,n=full?4:2
    for(const v of this.sentries)v.age+=dt
    while(this.sentries.length&&this.sentries[0].age>=.22)this.sentries.shift()
    if(f.now<this.shot)return
    this.shot=f.now+(full?.47:.64)
    for(let i=0;i<n;i++){
      const dir=i%2?1:-1
      const x=i<2?f.x*.52+dir*2.12:f.x*.19+dir*3.95
      const m=f.target(x)
      if(!m)break
      this.sentries.push({i,x:m.x,s:m.s,age:0})
      this.hit(m,full?.131:.105,full?1.6:1.1)
      if(m.hp<=0&&lane(m.x)===1)f.state.count++
      this.bonus(.055,.38)
    }
  }
  // Weight a boss impact in seconds of unmodified primary fire. The move
  // keeps pace with firepower, without multiplying by the gates or by crit.
  hit(m,single,crowd,crush=false){
    const f=this.f,g=f.g
    if(!skillTarget(m)||g.finishing)return
    const power=m.boss?g.power*g.baseShots*g.baseRate*single:f.unit*crowd
    const old=m.hp
    g.resolveHit(m,power*(f.weapon?1.12:1),crush,false,0,'signature')
    const amount=Math.max(0,Math.min(old,old-m.hp))
    const r=this.record
    r.damage+=amount
    if(m.hp<=0)r.kills++
    const cast=this.cast
    if(cast){
      cast.damage+=amount
      if(m.hp<=0)cast.kills++
      r.peak=Math.max(r.peak,cast.damage)
    }
  }
  finish(){
    const c=this.cast
    if(c&&(c.damage||c.heal||c.protected||c.energy)){
      this.note={damage:c.damage,kills:c.kills,heal:c.heal,protected:c.protected,energy:c.energy,left:1.18}
    }
    this.cast=null
  }
  tick(dt,dx){
    const f=this.f, g=f.g,r=this.record
    this.sync()
    if(!r.tier)return
    this.warm=Math.max(0,this.warm-dt)
    this.wake=Math.max(0,this.wake-dt)
    this.flash=Math.max(0,this.flash-dt)
    this.strength=Math.max(0,this.strength-3*dt)
    if(this.note&&(this.note.left-=dt)<=0)this.note=null
    if(f.id==='sentry')this.escort(dt)
    if(g.finishing)return
    const enemy=f.live(g.boss)?g.boss:f.target()
    if(enemy){
      let gain=dt/this.art.cycle
      if(r.tier===2)gain*=1.35
      if(f.seal)gain*=1.15
      if(f.id==='rage')gain*=1+Math.min(.47,(100-g.hero.hp)*.007)
      if(f.id==='dash'&&dx>.002)this.bonus(dx*.031,0)
      if(f.id==='charge'&&Math.abs(g.hero.strafe)<1.1)gain*=1.96
      if(f.id==='well'&&(f.state.well||g.boss))gain*=1.76
      if(f.id==='pulse'||f.id==='volley')gain*=1+Math.min(1.2,g.rate/25)
      r.charge=Math.min(1,r.charge+gain)
    }
    if(this.cast){
      const c=this.cast
      advanceCast(this,c,dt)
      if(c.full&&accentDue(c))g.fx.sound('art-end-'+f.id)
      if(c.age>=c.life)this.finish()
    }else if(enemy&&!this.warm&&r.charge>=1&&(!g.boss||g.boss.age>=1.3)){
      this.cast=createCast(f,enemy,r.tier===2)
      this.note=null
      r.charge=0;r.casts++
      this.strength=1
      g.fx.sound('art-'+f.id)
      g.fx.shake(r.tier===2?.5:.24)
    }
  }
}
