import { centers } from './gates.js'
import { clamp, EDGE } from './combat-range.js'

const directions=['ArrowLeft','ArrowRight','KeyA','KeyD']

// Keep free dragging relative on touch. For a deliberate tap on a projected
// target use its lane in world space, with the gate in front as drawn.
function aimAt(g,view,x,y,touch) {
  const s=g.gates.s
  if (s>0 && y>=view.py(s,2.14) && y<=view.py(s,.038)) {
    const width=view.scale(s,1.3)*view.xScale*2.05
    for (const lane of centers) if (Math.abs(x-view.px(lane,s,1.3))<=width) return lane
  }
  if(g.run||g.exercise)for(const p of g.route.nodes){
    const radius=Math.max(19,view.scale(p.s,1.1)*1.31)
    if(Math.abs(x-view.px(p.x,p.s,1))<radius&&Math.abs(y-view.py(p.s,1.6))<radius*1.4)return p.x
  }
  let target=null
  for (const m of g.targets) {
    if (!m.pod && !m.marked) continue
    if (target && m.s>=target.s) continue
    const size=view.scale(m.s,1.1)
    if (Math.abs(x-view.px(m.x,m.s,1))<size*1.32 &&
        Math.abs(y-view.py(m.s,1.44))<size*2) target=m
  }
  if (target) return target.x
  if(!g.cores.slotsHidden)for (const m of g.cores.slots) {
    if (!m) continue
    const box=view.statues.bounds[m.slot]
    if (Math.abs(x-box.x)<box.width*.42 && y>=box.bottom-box.height && y<box.bottom) return m.x
  }
  return touch?g.hero.x:view.target(x)
}

// A resume or replay replaces the game. Read its current input on each event.
export class Controls {
  constructor() {
    this.held=new Set()
    this.drag=null
  }
  clear(input) {
    this.drag=null
    this.held.clear()
    input.axis=0
    input.target=null
  }

  steer(input) {
    const held=this.held
    input.axis=Number(held.has('ArrowRight')||held.has('KeyD'))-Number(held.has('ArrowLeft')||held.has('KeyA'))
  }
  press(input,code) {
    if(!directions.includes(code))return false
    this.held.add(code)
    this.drag=null
    input.target=null
    this.steer(input)
    return true
  }
  release(input,code) {
    this.held.delete(code)
    this.steer(input)
  }

  beginDrag(g,view,e) {
    e.currentTarget.setPointerCapture(e.pointerId)
    const dest=aimAt(g,view,e.clientX,e.clientY,e.pointerType==='touch')
    this.drag={id:e.pointerId,x:e.clientX,dest}
    g.input.target=dest
  }
  moveDrag(input,view,e) {
    const drag=this.drag
    if(!drag||e.pointerId!==drag.id) return
    const sensitivity=(e.pointerType==='touch'?1.6:1)/(view.scale(0,.6)*view.xScale)
    const next=clamp(drag.dest+(e.clientX-drag.x)*sensitivity,-EDGE,EDGE)
    drag.x=e.clientX
    drag.dest=next
    input.target=next
  }
  endDrag(input,id) {
    if(!this.drag||id!==this.drag.id)return
    this.drag=null
    if(input.axis)input.target=null
  }
}
