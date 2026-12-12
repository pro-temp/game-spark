export const capacity=18
export const lane=x=>x<-2.05?0:x>2.05?2:1
const centers=[-4.1,0,4.1]

export function outcome(count,gate) {
  switch(gate.sign) {
    case '+':return count+gate.value
    case '−':return Math.max(1,count-gate.value)
    case '×':return count*gate.value
    case '÷':return Math.max(1,Math.floor(count/gate.value))
  }
}

export class Gates {
  constructor() {
    this.extra=0
    this.wave=0
    this.s=0
  }
  spawn(g) {
    const sum=1+Math.floor(Math.random()*3)
    const rows=[
      {sign:g.wave%2===1?'+':'×',value:g.wave%2===1?sum:2},
      {sign:'−',value:sum+2},
      {sign:'÷',value:g.wave>1 && Math.random()<.32?3:2}
    ]
    const hp=Math.ceil(g.baseShots*(8.5+g.level.rapid*2.5)*.78)
    for (const gate of rows) {
      gate.max=hp
      gate.hp=gate.sign==='−'||gate.sign==='÷'?hp:0
    }
    for (let i=2;i>0;i--) {
      const j=Math.floor(Math.random()*(i+1))
      const current=rows[i]
      rows[i]=rows[j]
      rows[j]=current
    }
    this.row=rows
    this.s=14.12
    g.fx.sound('ready')
  }
  // The gates are transparent to rounds. Count each crossing once, even
  // while the gate itself advances toward a moving shot.
  cross(g,b,next) {
    if(this.s<=0 || b.s>=this.previous || next<this.s) return
    const i=lane(b.x)
    const gate=this.row[i]
    if(!gate.hp || Math.abs(b.x-centers[i])>2.05) return
    gate.hp--
    if (!gate.hp) {
      gate.sign=gate.sign==='−'?'+':'×'
      g.fx.ring(centers[i],this.s,2.83,0x11daff)
      g.fx.sparks(centers[i],1.21,this.s,0x15deff,19,5)
      g.fx.sound('upgrade')
    }
  }
  step(g,dt) {
    if(this.wave!==g.wave) {
      this.wave=g.wave
      this.times=g.bossWave?[7.7]:[g.wave===1?6.85:7.68,15.72]
      this.s=0
    }
    if(this.times.length && g.waveTime>=this.times[0]) {
      this.times.shift()
      this.spawn(g)
    }
    if(this.s<=0) return
    this.previous=this.s
    this.s-=dt*4.45
    if (this.s>.35) return
    this.s=0
    const gate=this.row[lane(g.hero.x)]
    const count=outcome(g.baseShots,gate)
    const limit=Math.min(capacity,count)
    const excess=count-limit
    this.extra=limit-(1+2*g.level.split)
    if (excess>0) {
      g.gain(Math.min(30,excess*4))
      g.score+=excess*100
    }
    const color=gate.hp?'#ff5342':'#44edff'
    g.fx.pickups.push({x:g.hero.x,s:1.31,t:1.13,title:'齐射 '+gate.sign+gate.value+'  →  '+limit+' 发',color})
    g.fx.sound(gate.hp?'ouch':'upgrade')
    g.fx.shake(.37)
    g.fx.ring(g.hero.x,0,3.7,color)
    g.fx.sparks(g.hero.x,.8,0,color,25,5.8)
  }
}

export function drawGates(view,g) {
  const {s,row}=g.gates
  if (s<=0) return
  const c=view.ctx,u=view.unit
  const a=view.py(s,2.56), b=view.py(s,.038)
  const selected=lane(g.hero.x)
  c.save()
  c.globalAlpha=Math.min(1,.38+s*.71)
  for(let i=0;i<3;i++) {
    const gate=row[i], red=gate.hp>0, on=i===selected
    const color=red?'#ff4937':'#30e9ff'
    const left=centers[i]-1.983, right=centers[i]+1.983
    const l=view.px(left,s,2.56), r=view.px(right,s,2.56)
    const low=view.px(left,s,.04), end=view.px(right,s,.04)
    const x=(l+r)*.5, width=r-l
    const grad=c.createLinearGradient(0,a,0,b)
    grad.addColorStop(0,red?'#8d180df2':'#004676f2')
    grad.addColorStop(.62,red?'#c42e1b70':'#158ce682')
    grad.addColorStop(1,red?'#fd4a2455':'#1dc9ff55')
    c.beginPath()
    c.moveTo(l,a);c.lineTo(r,a);c.lineTo(end,b);c.lineTo(low,b);c.closePath()
    c.fillStyle=grad;c.fill()
    c.lineWidth=on?4*u:2*u
    c.strokeStyle=on?'#fff8db':color;c.stroke()
    c.fillStyle=color
    c.fillRect(l,a,width,u*3.1)
    c.fillRect(low,b-3*u,end-low,3*u)
    const size=Math.min(45*u,width*.275)
    const cy=a+(b-a)*.333
    if (gate.sign==='÷') {
      // Keep the two dots distinct from a plus sign even on small displays.
      c.save()
      c.translate(x-size*.31,cy)
      for (const [color,pad] of [['#081327',.052],['#fff',0]]) {
        c.fillStyle=color
        c.fillRect(size*(-.25-pad),size*(-.052-pad),size*(.5+2*pad),size*(.104+2*pad))
        for (const dy of [-.236,.236]) {
          c.beginPath()
          c.arc(0,size*dy,size*(.069+pad),0,Math.PI*2)
          c.fill()
        }
      }
      c.restore()
      view.text(String(gate.value),x+size*.32,cy,size,'#fff')
    } else view.text(gate.sign+gate.value,x,cy,size,'#fff')
    const newCount=Math.min(capacity,outcome(g.baseShots,gate))
    view.text('→ '+newCount+' 发',x,a+(b-a)*.747,size*.47,'#fff',true)
    if(red) {
      c.fillStyle='#321413';c.fillRect(l,a-6*u,width,6*u)
      c.fillStyle='#ffd339';c.fillRect(l,a-6*u,width*(1-gate.hp/gate.max),6*u)
    }
    if (on) {
      c.fillStyle='#ffe449'
      c.beginPath()
      c.moveTo(x-10*u,a-20*u);c.lineTo(x+10*u,a-20*u);c.lineTo(x,a-9*u);c.fill()
    }
  }
  c.restore()
}
