import { Pieces } from './ascendant-field-mesh.js'
import { Ground } from './ascendant-field-ground.js'
import { ward, pulse, rampart } from './ascendant-field-armor.js'
import { ice, fuse, well, burn } from './ascendant-field-storm.js'
import { traps, fireline, lotus } from './ascendant-field-bloom.js'

const forms={ward,pulse,ice,fuse,well,burn,traps,rampart,fireline,lotus}

export class AscendantField {
  constructor(scene){
    this.scene=scene
    this.p=new Pieces(scene)
  }
  prepare(id){
    if(!forms[id]||this.ground)return false
    this.p.prepare()
    this.ground=new Ground(this.scene)
    return true
  }
  // Fold the outboard ornaments towards the shoulder on narrow screens.
  // Cast origins and the return paths still track the player's true x.
  side(dir,distance){
    return this.x+dir*distance*(1-Math.max(0,dir*this.inset))
  }
  floor(mode,x,s,w,d,t,phase,gain,extra=0){
    if(!this.ground)this.ground=new Ground(this.scene)
    this.ground.show(mode,x,s,w,d,t,phase,gain*this.gain,extra,this.low)
  }
  draw(g,b,l,low){
    if(this.ground)this.ground.mesh.visible=false
    const f=g.flow,a=f.awake,paint=forms[f.id]
    if(paint&&a.tier&&!g.picks.length&&g.divine.intro<=0){
      this.l=l
      this.b=b
      this.low=low
      this.x=g.hero.x
      const narrow=Math.min(1,Math.max(0,(this.scene.scale.z-1)*4))
      this.inset=Math.sign(this.x)*Math.max(0,Math.abs(this.x)-4.15)*.21*narrow
      this.boss=g.boss
      this.t=g.time
      this.full=a.tier===2
      this.charge=a.charge
      this.risk=!!g.danger.length
      const busy=g.divine.prayer||g.divine.fracture>=0||g.activeSkill
      this.gain=(this.risk?.65:1)*(busy?.78:1)*(l.quiet?.84:1)
      const intensity=l.intensity
      l.intensity*=this.gain*(l.quiet?.53:1)
      paint(this,a.cast,f)
      l.intensity=intensity
      this.boss=null
    }
    this.p.commit(g.time,g.hero.x)
  }
}
