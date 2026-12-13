import { EdgeSurface } from './ascendant-edge-geometry.js'
import { elements, hunt, dash, cut } from './ascendant-edge-arts.js'
import { charge, rail, volley } from './ascendant-edge-salvo.js'
import { prism, circuit, rhythm } from './ascendant-edge-relics.js'

const schools={elements,hunt,dash,cut,charge,rail,volley,prism,circuit,rhythm}

export class AscendantEdge {
  constructor(scene){this.scene=scene}
  prepare(id){
    if(!schools[id]||this.surface)return false
    this.surface=new EdgeSurface(this.scene)
    this.surface.end()
    return true
  }
  draw(g,b,l,low){
    const {id,awake}=g.flow
    const draw=schools[id]
    if(!draw||!awake.tier||g.picks.length||g.divine.intro>0){
      if(this.surface)this.surface.end()
      return
    }
    if(!this.surface)this.prepare(id)
    const e=this.surface
    e.begin(g,l,low)
    draw(e,awake.cast)
    e.end()
  }
}
