import { Awakening } from './awakening.js'
import { schools } from './schools.js'
import { skillTarget } from './combat-range.js'
import { lane,centers } from './gates.js'
import { activeQuest } from './campaign.js'
import { fieldSkills } from './field-skills.js'
import { combatSkills } from './combat-skills.js'
import { secretSkills } from './secret-skills.js'

const effects={...combatSkills,...fieldSkills,...secretSkills}
const origin=g=>({x:g.hero.x,s:1})
const pass=()=>true
// Each flow owns its cooldowns, objects and counters. Projectile contacts
// use the parent salvo as the token, so a pierce or gate cannot duplicate it.
export class Flow {
  constructor(g) {
    this.g=g
    this.stamps=[]
    this.equip(null)
  }
  equip(id,path=-1){
    this.id=id
    this.plan=id?schools[id]:null
    this.path=path
    this.rules=effects[id]
    this.stats={}
    this.awake=new Awakening(this)
    this.bank=0
    this.shield=0
    this.begin()
  }
  get formed(){return this.path>=0}
  get seal(){return !!this.plan&&this.stamps.includes(this.plan.relic)}
  get weapon(){return !!this.plan&&this.g.mount===this.plan.weapon}
  get full(){return this.formed&&this.weapon&&this.seal&&this.plan.combo.every(k=>this.g.build.has(k))}
  get unit(){return Math.max(2*this.g.power,this.g.scale)}
  get now(){return this.g.time}
  get x(){return this.g.hero.x}
  get lane(){return lane(this.x)}
  get center(){return centers[this.lane]}
  get pace(){
    const base=this.until('dash')?1.18:this.until('tail')?1.09:1
    return this.id==='dash'&&this.awake.cast&&Math.abs(this.g.hero.strafe)>.6?base*1.25:base
  }
  get damage(){
    if(this.id!=='rage')return 1
    const n=Math.min(6,Math.floor((100-this.g.hero.hp)/10))
    return 1+.04*(this.until('berserk')?6:this.until('memory')?Math.max(n,this.state.memory):n)
  }
  statueName(key,baseName) {
    return this.plan&&this.plan.relic===key?this.plan.monument:baseName
  }
  begin(){
    this.state={count:0,turn:0,casts:0,mask:0,combo:0,charges:0,clock:0,heal:0,
      touched:false,skillKills:0,shield:0,last:this.lane,x:this.x,hp:this.g.hero.hp}
    this.timers={}
    this.objects=[]
    this.lines=[]
    this.queue=[]
    this.awake.begin()
    this.fire('begin')
  }
  fire(event,...args){
    if(this.id&&(event==='move'||event==='open'||event==='close'||event==='guard'||event==='hurt'||event==='dodge'||event==='kill')){
      this.awake.event(event,event==='kill'?args[1]:null)
    }
    if(this.rules&&this.rules[event])return this.rules[event](this,...args)
  }
  stamp(k){
    if(!this.stamps.includes(k))this.stamps.push(k)
    this.state.statue=true
  }
  master(){activeQuest(this.g,this.id)}
  ready(k,cd){
    if(this.until(k))return false
    this.set(k,cd)
    return true
  }
  until(k){return this.timers[k]>this.now}
  set(k,delay){this.timers[k]=this.now+delay}
  later(dt,fn){this.queue.push({at:this.now+dt,fn})}
  live(m){return m&&skillTarget(m)}
  target(x=this.x,check=pass,heavy=false){
    let best=Infinity,p=null
    for(const m of this.g.targets){
      if(!skillTarget(m)||!check(m))continue
      const n=heavy?-m.hp:m.s+Math.abs(m.x-x)*2.6
      if(n<best){best=n;p=m}
    }
    return p
  }
  inLane(i=this.lane,heavy=false){
    return this.target(centers[i],m=>lane(m.x)===i,heavy)
  }
  harm(m,power){
    if(!this.live(m)||this.g.finishing)return false
    this.g.resolveHit(m,this.unit*power,false,false,0,'flow')
    return m.hp<=0
  }
  heal(amount){
    const h=this.g.hero,n=Math.min(amount,100-h.hp)
    if(n>0){
      h.hp+=n
      if(this.ready('healGlow',.5))this.g.fx.sparks(h.x,1,.38,0x88ffa5,6,2)
    }
    return n
  }
  line(a,b,color,kind='ray',life=.23){
    if(this.lines.length>=48)this.lines.shift()
    this.lines.push({x:a.x,s:a.s,tx:b.x,ts:b.s,color,kind,age:0,life})
  }
  zap(m,power,color=0x9afffc,from=origin(this.g),kind='ray'){
    if(!this.live(m))return false
    this.line(from,m,color,kind)
    return this.harm(m,power)
  }
  strip(a,b,r,power,color,visit=null){
    const dx=b.x-a.x,ds=b.s-a.s,n=dx*dx+ds*ds||1
    this.line(a,b,color,'blade',.34)
    let kills=0
    for(const m of this.g.targets){
      if(!skillTarget(m))continue
      const t=Math.min(1,Math.max(0,((m.x-a.x)*dx+(m.s-a.s)*ds)/n))
      if((a.x+dx*t-m.x)**2+(a.s+ds*t-m.s)**2>(m.r+r)**2)continue
      if(visit&&visit(m)===false)continue
      if(this.harm(m,power))kills++
    }
    return kills
  }
  area(p,r,power,color,visit=null){
    this.g.fx.ring(p.x,p.s,r,color,.34)
    let kills=0
    for(const m of this.g.targets){
      if(!skillTarget(m)||(m.x-p.x)**2+(m.s-p.s)**2>(r+m.r)**2)continue
      if(visit)visit(m)
      if(power&&this.harm(m,power))kills++
    }
    return kills
  }
  field(kind,p,life,r,color,update){
    const a={kind,x:p.x,s:p.s,life,age:0,r,color,next:0,seen:new Set(),update}
    this.objects.push(a)
    return a
  }
  burn(p,life,r,power,color=0xff5725){
    return this.field('fire',p,life,r,color,a=>{
      if(a.age>=a.next&&a.next<a.life){
        a.next+=.5;this.area(a,r,power,color)
      }
    })
  }
  step(dt){
    if(!this.id)return
    if(this.g.finishing){
      this.awake.finish()
      this.awake.sentries.length=0
      return
    }
    const s=this.state
    s.clock+=dt
    for(let i=this.queue.length-1;i>=0;i--){
      const a=this.queue[i]
      if(a.at<=this.now){this.queue.splice(i,1);a.fn()}
    }
    const changed=this.lane!==s.last
    if(changed)this.fire('move',s.last,this.lane)
    const dx=Math.abs(this.x-s.x)
    this.fire('tick',dt,dx)
    if(!this.g.finishing)this.awake.tick(dt,dx)
    s.last=this.lane;s.x=this.x;s.hp=this.g.hero.hp
    let k=0
    for(const a of this.objects){
      a.age+=dt
      if(!a.expired)a.update(a,dt)
      if(!a.expired&&a.age<a.life)this.objects[k++]=a
    }
    this.objects.length=k
    k=0
    for(const a of this.lines)if((a.age+=dt)<a.life)this.lines[k++]=a
    this.lines.length=k
  }
  direct(m,b,crit){
    if(!this.id)return
    const token=b.volley
    if(!b.drone&&!token.direct){
      token.direct=true
      this.fire('hit',m,b,crit)
    }
    if(!b.drone)this.awake.contact(m,b,crit)
    if(!b.drone)this.fire('pellet',m,b,crit)
    else this.fire('drone',m,b)
  }
  through(b,x,gate=true){
    if(!this.id||b.drone)return
    const t=b.volley
    if(!t.crossed){
      t.crossed=true
      const k=lane(x)
      if(this.id==='prism')this.awake.bonus(.045,.32)
      if(this.id==='fireline'){
        if(this.awake.lastLane>=0&&this.awake.lastLane!==k)this.awake.bonus(.2,.34)
        this.awake.lastLane=k
      }
      this.fire('cross',k,t)
    }
    if(this.id==='lotus'&&b.kind!==5&&!b.split){
      const side=1<<lane(x)
      if(t.edge&&!(t.edge&side)&&!t.fanned){
        t.fanned=true
        this.awake.bonus(.17,.38)
        this.fire('seam',t.edge===1||side===1?-2.05:2.05)
      }
      t.edge=side
    }
    if(gate)this.fire('gate',b,x)
  }
  secondary(type,...args){
    if(this.weapon)this.fire(type,...args)
  }
  block(attack,sourceX){
    if(!attack)return 0
    if(this.id&&this.awake.tier)attack=this.awake.block(attack)
    if(this.shield>0){
      const blocked=Math.min(this.shield,attack)
      this.shield-=blocked
      attack-=blocked
    }
    if(attack&&this.fire('block',attack,sourceX))return 0
    return attack
  }
}
