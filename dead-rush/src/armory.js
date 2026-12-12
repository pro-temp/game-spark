import { arsenal, weapons } from './arsenal.js'
import { cast, advance } from './specials.js'
export { arsenal } from './arsenal.js'
const choose=pool=>pool[Math.floor(Math.random()*pool.length)]

export class Armory {
  constructor(g) {
    this.g=g
    this.wave=0
    this.cool=0
    this.orbs=[]
    this.fields=[]
    this.flight=null
    this.bag=[]
  }
  drop() {
    const g=this.g
    this.wave=g.wave
    if (!this.bag.some(k=>k!==g.mount)) this.bag=weapons.slice()
    const first=choose(this.bag.filter(k=>k!==g.mount))
    this.bag.splice(this.bag.indexOf(first),1)
    const pair=[first]
    if (g.wave>1) pair.push(choose(weapons.filter(t=>t!==first && t!==g.mount)))
    const count=Math.ceil((6+1.9*g.level.rapid)*Math.min(g.baseShots,7))
    const side=Math.random()<.5?-1:1
    for(let i=0;i<pair.length;i++) {
      const x=pair.length===1?0:side*(i===0?3.41:-3.41)
      g.targets.push({type:pair[i],pod:true,mount:true,x,s:13.8,speed:3.35,hp:count,max:count,r:1.05,age:0,flash:0})
    }
  }
  obtain(m) {
    const g=this.g
    for (const other of g.targets) if (other.mount) other.hp=0
    this.flight={type:m.type,x0:m.x,s0:m.s,x:m.x,s:m.s,y:1.5,t:0}
    g.fx.sound('upgrade')
    g.fx.sparks(m.x,1.25,m.s,arsenal[m.type].color,22,6)
    g.fx.ring(m.x,m.s,2.8,arsenal[m.type].color)
  }
  step(dt) {
    const g=this.g, f=this.flight
    if (g.wave!==this.wave && g.waveTime>=(g.wave===1?3.14:4.21)) this.drop()
    this.cool-=dt
    advance(g,this.fields,dt)
    if(f) {
      f.t=Math.min(1,f.t+dt/.54)
      const ratio=f.t*f.t*(3-2*f.t)
      f.x=f.x0+(g.hero.x+.385-f.x0)*ratio
      f.s=f.s0+(1.05-f.s0)*ratio
      f.y=1.5+.62*ratio+2.9*f.t*(1-f.t)*4
      g.fx.sparks(f.x,f.y,f.s,arsenal[f.type].color,3,1.1)
      if (f.t===1) {
        this.flight=null
        g.mount=f.type
        g.fx.powerup(f.type,g.hero.x)
        g.score+=500
        this.cool=0
      }
    }
    for (let j=this.orbs.length-1;j>=0;j--) {
      const orb=this.orbs[j]
      orb.age+=dt
      if (orb.void) {
        orb.s=Math.min(7.7,orb.s+dt*23)
        for (const m of g.targets) {
          if (m.pod || m.boss || m.hp<=0) continue
          const dx=orb.x-m.x,ds=orb.s-m.s
          if (dx*dx+ds*ds<25) {
            m.x+=dx*dt*3.9
            m.s+=ds*dt*3.9
          }
        }
        if (orb.age<1.16) continue
      } else {
        orb.s+=dt*25
        if (orb.s<11.8 && !g.targets.some(m=>m.hp>0 && !m.pod && Math.abs(m.s-orb.s)<m.r+.47 && Math.abs(m.x-orb.x)<m.r+.84)) continue
      }
      const r=orb.void?4.43:3.25
      g.fx.detonate(orb.x,orb.s,r,orb.void)
      g.boom(orb.x,orb.s,r,orb.damage)
      this.orbs.splice(j,1)
    }
  }
  volley() {
    const g=this.g, type=g.mount
    if (!type || this.cool>0) return
    const x=g.hero.x, damage=g.power*(1+g.level.split*.86)
    const fx=g.fx, meta=arsenal[type]
    this.cool=meta.delay*(g.raging?.64:1)
    fx.sound(meta.sound,meta.pitch)
    if (type==='prism') {
      for (let i=-1;i<=1;i++) {
        fx.beam(x,i*.17,true)
        for (const m of g.targets) {
          if (m.hp<=0||m.pod||m.s<0||m.s>12.5) continue
          if (Math.abs(m.x-x-m.s*i*.17)<m.r+.25) g.hit(m,damage*1.72,false)
        }
      }
      fx.shake(.36)
    } else if(type==='storm') {
      let from={x:x+.28,s:2.15}
      const struck=new Set()
      for(let j=0;j<8;j++) {
        let to=null, best=j?46:335
        for (const m of g.targets) {
          if (m.pod||m.hp<=0||struck.has(m)||m.s<0 || m.s>13) continue
          const dist=(m.x-from.x)**2+(m.s-from.s)**2
          if(dist<best){best=dist;to=m}
        }
        if(!to) break
        struck.add(to)
        fx.arc(from,to,true)
        fx.sparks(to.x,1.3,to.s,0x78bdff,7,4)
        g.hit(to,damage*(to.boss?3.6:1.65),false)
        from=to
      }
      if (!struck.size) fx.arc(from,{x,s:17},true)
    } else if (type==='star'||type==='void') {
      const dark=type==='void'
      this.orbs.push({x,s:1.97,void:dark,age:0,damage:damage*(dark?7.2:4.4)})
    } else cast(g,this.fields,type,x,damage)
  }
}
