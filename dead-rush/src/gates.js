import { markers } from './copy.js'
import { supplyRandom } from './random.js'
export const lane=x=>x<-2.05?0:x>2.05?2:1
export const centers=[-4.1,0,4.1]
export const gateDepth=9.75
const prism='#54ebff',locked='#ff7353'

export function outcome(count,gate) {
  if (gate.hp>0||gate.cut>0) return count
  return gate.sign==='+' ? count+gate.value : count*gate.value
}

export class Gates {
  constructor() {
    this.s=0
    this.wave=0
  }
  spawn(g) {
    const hp=Math.ceil(g.baseShots*g.baseRate*1.7)
    const rows=[
      {sign:'+',value:3+Math.floor(supplyRandom(g)*3),hp:0},
      {sign:'×',value:2,hp:0},
      {sign:'×',value:3,hp,max:hp}
    ]
    for (let i=2;i>0;i--) {
      const j=Math.floor(supplyRandom(g)*(i+1))
      const current=rows[i]
      rows[i]=rows[j]
      rows[j]=current
    }
    for(const gate of rows) gate.flash=0
    this.row=rows
    this.s=gateDepth
    g.fx.sound('ready')
  }
  step(g,dt) {
    if(this.wave!==g.wave) {
      this.wave=g.wave
      this.times=g.route.gates.slice()
      this.s=0
    }
    if(this.times.length && g.waveTime>=this.times[0]) {
      this.times.shift()
      this.spawn(g)
    }
    if (this.s) for (const gate of this.row) gate.flash=Math.max(0,gate.flash-dt*5)
  }
  // Called at the actual intersection, after contacts on the near side.
  // An additive gate spends its bonus once per volley in that lane.
  // A multiplier acts on each arriving round, including drone fire.
  cross(g,b,x) {
    const i=lane(x)
    const gate=this.row[i]
    if (Math.abs(x-centers[i])>2.05) return
    gate.flash=1
    g.flow.through(b,x)
    if(gate.cut>0)return
    if (gate.hp>0) {
      gate.hp--
      if (gate.hp>0) return
      g.fx.ring(centers[i],this.s,2.83,0x11daff)
      g.fx.sparks(centers[i],1.21,this.s,0x15deff,19,5)
      g.fx.sound('upgrade')
      if(g.baseShots>=7) {
        if (g.hero.hp<=75) g.hero.hp+=25
        else g.shields++
        g.fx.pickups.push({x,s:this.s,t:1.13,title:markers.guard,color:prism})
      }
    }
    const add=gate.sign==='+'
    // Echo rounds start farther ahead. A drone volley can arrive between
    // the echo and its parent, so remember lanes on the originating salvo.
    const bit=1<<i
    const first=!(b.volley.lanes & bit)
    if (add && !first) return
    b.volley.lanes|=bit
    const copies=add?gate.value:gate.value-1
    const spread=add?.093:.148
    const mid=b.slope
    b.forkX=x
    b.incoming=mid
    gate.hitX=x
    gate.hitY=b.drone?1.49:1.18
    // Include the original ray in the fan, keeping ×2 centred on its path.
    if (copies===1) b.slope=mid-spread*.5
    for (let j=0;j<copies;j++) {
      const fan=(j%2?1:-1)*(1+Math.floor(j/2))
      const slope=copies===1 ? mid+spread*.5 : mid+fan*spread
      const child=g.fire(x,this.s,slope,b.damage,b.kind,b.pierce,b.drone)
      child.split=true
      child.forkX=x
      child.volley=b.volley
      child.chill=b.chill
      child.weapon=b.weapon
      child.muzzle=x
      for (const target of b.seen) child.seen.push(target)
    }
    if(first) g.fx.sparks(x,gate.hitY,this.s,0x43efff,4,2.8)
  }
}

export function drawGates(view,g) {
  const {s,row}=g.gates
  if (!s) return
  const c=view.ctx,u=view.unit
  const a=view.py(s,1.93), b=view.py(s,.03)
  const selected=lane(g.hero.x)
  c.save()
  for(let i=0;i<3;i++) {
    const gate=row[i], red=gate.hp>0||gate.cut>0, on=i===selected
    const color=red?locked:prism
    const left=centers[i]-1.98, right=centers[i]+1.98
    const l=view.px(left,s,1.93), r=view.px(right,s,1.93)
    const low=view.px(left,s,.03), end=view.px(right,s,.03)
    const width=r-l
    const grad=c.createLinearGradient(0,a,0,b)
    grad.addColorStop(0,red?'#f2433873':'#10bff563')
    grad.addColorStop(.38,red?'#c42e1b1a':'#158ce614')
    grad.addColorStop(1,red?'#ff4a243d':'#1dc9ff42')
    c.beginPath()
    c.moveTo(l,a);c.lineTo(r,a);c.lineTo(end,b);c.lineTo(low,b);c.closePath()
    c.fillStyle=grad;c.fill()
    c.strokeStyle=color
    c.lineWidth=(on?2.7:1.45)*u
    c.stroke()
    c.fillStyle=on?'#fff3bb':color
    c.fillRect(low,b-u*2,end-low,u*(2+gate.flash*2))
    // Labels sit toward the centre of the bridge so they never cover
    // the incoming tracers when the player is aiming at a statue.
    const size=Math.min(30*u,width*.208)
    const label=i===0?end-size*1.94:low
    const x=label+size*.97, y=b-size*.32
    c.fillStyle='#081a26f2'
    c.fillRect(label,y-size*.67,size*1.94,size*1.34)
    view.text(gate.sign+gate.value,x,y,size,color)
    if(gate.cut>0)view.text(markers.cut(gate.cut.toFixed(1)),l+width*(i===0?.33:.67),y,size*.47,'#ffde84',true)
    else if (red) {
      view.text(markers.missing(gate.hp),l+width*(i===0?.33:.67),y,size*.47,'#ffde84',true)
      c.fillStyle='#321413';c.fillRect(l,a-6*u,width,6*u)
      c.fillStyle='#ffd339';c.fillRect(l,a-6*u,width*(1-gate.hp/gate.max),6*u)
    }
    if (on) {
      const cx=i===0?low+12*u:end-12*u
      c.fillStyle='#ffe449'
      c.beginPath()
      c.moveTo(cx-7*u,b+12*u);c.lineTo(cx+7*u,b+12*u);c.lineTo(cx,b+4*u);c.fill()
    }
  }
  c.restore()
}
