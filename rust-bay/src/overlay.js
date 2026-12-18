import { clamp, dist2, TAU } from './harbor.js'
import { compact, fraction } from './numbers.js'
import { hud } from './copy.js'

const navy = '#071f36'
const font = ' "Arial Black", "Microsoft YaHei", sans-serif'

// Each crate reuses one small surface even while its number pulses or the camera zooms.
const marks = new Map()
function mark(ctx, value, x, y, size, color = '#fff', slot) {
  let label = marks.get(slot)
  if (!label) {
    const surface = document.createElement('canvas')
    surface.width = 648
    surface.height = 132
    const c = surface.getContext('2d')
    c.font = '1000 96px' + font
    c.textBaseline = 'middle'
    c.textAlign = 'center'
    c.lineJoin = 'round'
    c.lineWidth = 16
    c.strokeStyle = navy
    label = {surface, c}
    marks.set(slot, label)
  }
  const {surface, c} = label
  if (label.value !== value || label.color !== color) {
    c.clearRect(0, 0, 648, 132)
    c.font = '1000 96px' + font
    const width=c.measureText(value).width
    label.scale=Math.min(1,612/width)
    c.font='1000 '+(96*label.scale)+'px'+font
    c.lineWidth=16*label.scale
    label.width=Math.min(width,612)+32
    c.fillStyle = color
    c.strokeText(value, 324, 69)
    c.strokeText(value, 324, 66)
    c.fillText(value, 324, 66)
    label.value = value
    label.color = color
  }
  const ratio = size / 96
  ctx.drawImage(surface,324-label.width/2,0,label.width,132,x-label.width*ratio/2,y-66*ratio,label.width*ratio,132*ratio)
}

function pointTo(ctx, p, end, t) {
  const dx = end.x - p.x, dy = end.y - p.y
  const len = Math.hypot(dx, dy)
  if (len < 65) return
  ctx.save()
  ctx.translate(end.x, end.y)
  ctx.rotate(Math.atan2(dy, dx))
  ctx.translate(-Math.min(53, len * 0.295), 0)
  const move = Math.sin(t * 5) * 4
  for (let i = 0; i < 2; i++) {
    ctx.translate(-12, 0)
    ctx.beginPath()
    ctx.moveTo(move, -8)
    ctx.lineTo(move+8, 0)
    ctx.lineTo(move, 8)
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.strokeStyle = navy
    ctx.lineWidth = 8
    ctx.stroke()
    ctx.lineWidth = 4
    ctx.strokeStyle = i ? '#fff4ad' : '#ffce42'
    ctx.stroke()
  }
  ctx.restore()
}

function hintTarget(g) {
  const near = (a, b) => dist2(g.player, a) - dist2(g.player, b)
  switch (g.hint) {
    case 'gate': return g.gates.filter(t => !t.taken && t.z<10.6).sort(near)[0]
    case 'drop': return g.boxes[g.boxes.length-1]
    case 'cache': return g.caches.filter(t => t.hp > 0).sort(near)[0]
    case 'build': return g.pads.filter(t => !t.level && t.paid + g.bank >= t.cost).sort(near)[0]
  }
}

export class Overlay {
  constructor(canvas) {
    this.canvas = canvas
    this.ctx = canvas.getContext('2d')
    this.labels = []
    this.rewards = []
    this.resize()
  }

  resize() {
    const r = Math.min(devicePixelRatio, 2)
    this.canvas.width = Math.round(innerWidth * r)
    this.canvas.height = Math.round(innerHeight * r)
    this.ctx.setTransform(r, 0, 0, r, 0, 0)
    this.ctx.textBaseline = 'middle'
    this.ctx.textAlign = 'center'
    this.reset()
  }

  reset(){
    this.labels.length=0
    this.rewards.length = 0
    this.lastPickup = -1
    this.counter = null
    this.coinTotal=0n
    this.coinTime=0
    this.pop=0
    this.nextHit=0
    this.focus=null
  }

  score(g, frame, dt) {
    if (g.time - this.lastPickup > 0.115 && g.events.some(e => e.type === 'collect')) {
      if (!this.counter) this.counter = document.querySelector('.coin').getBoundingClientRect()
      const at = frame.project(g.player.x, 1.35, g.player.z)
      this.rewards.push({from: at, t: 0})
      this.lastPickup = g.time
    }
    const c = this.ctx
    for (let i = this.rewards.length-1; i >= 0; i--) {
      const flight = this.rewards[i], rect = this.counter
      flight.t = Math.min(1, flight.t + dt * 2.47)
      const t = flight.t, u = 1 - t
      const x = flight.from.x * u + (rect.x + rect.width / 2) * t
      const y = flight.from.y * u + (rect.y + rect.height / 2) * t - 158 * t * u
      const r = 6 + Math.sin(t * Math.PI) * 4
      c.save()
      c.translate(x,y)
      c.scale(0.25 + 0.75 * Math.abs(Math.cos(t * 8)), 1)
      c.beginPath()
      c.arc(0, 0, r, 0, TAU)
      c.fillStyle = '#ffc02a'
      c.strokeStyle = '#813f12'
      c.lineWidth = 1.5
      c.fill()
      c.stroke()
      c.beginPath()
      c.arc(0, 0, r * 0.75, 0, TAU)
      c.strokeStyle = '#fff488'
      c.lineWidth = 2
      c.stroke()
      c.restore()
      if (t >= 1) this.rewards.splice(i, 1)
    }
  }

  enemy(g,f) {
    if (g.boss)return
    const c=this.ctx
    let candidate=null,point=null,range=9.68**2
    for(const u of g.tide.units){
      if(!u.special)continue
      // Keep the same target until it dies or leaves the frame, avoiding
      // flicker when two specialists are running almost side by side.
      const d=dist2(g.player,u)
      if(d>=range && u!==this.focus)continue
      const y=(u.type==='hound'?1.24:2.06)*u.scale+u.air
      const pos=f.project(u.x,y,u.z)
      if(pos.y<100 || pos.y>f.h-103 || pos.x<39 || pos.x>f.w-39)continue
      candidate=u
      point=pos
      range=d
      if(u===this.focus)break
    }
    this.focus=candidate
    if(!candidate)return
    const u=candidate,bar=clamp(f.unit*1.086,45,69)
    const x=point.x-bar/2,y=point.y
    const guard=u.armor>0n,health=u.hp+u.armor
    c.fillStyle='#101824e8'
    c.fillRect(x-1,y-1,bar+2,guard?9:6)
    c.fillStyle='#ff764d'
    c.fillRect(x,y,bar*fraction(u.hp,u.full),4)
    if(guard){
      c.fillStyle='#5be1f6'
      c.fillRect(x,y+4,bar*fraction(u.armor,u.full*2n),3)
    }
    mark(c,compact(health),point.x,y-9,clamp(f.unit*0.235,12,16),guard?'#aeffff':'#ffe1c4','vitals')
  }

  draw(g, view, input, dt, ready, motion) {
    const c = this.ctx, f = view.frame, p = g.player
    const u = clamp(f.unit, 29, 63)
    c.clearRect(0, 0, f.w, f.h)
    if (view.fx.hit > 0) {
      const edge = c.createRadialGradient(f.w/2, f.h/2, f.h * 0.13, f.w/2, f.h/2, Math.hypot(f.w, f.h) * 0.5)
      edge.addColorStop(0, 'transparent')
      edge.addColorStop(1, 'rgba(243,39,16,' + view.fx.hit + ')')
      c.fillStyle = edge
      c.fillRect(0, 0, f.w, f.h)
    }
    if (motion && view.fx.glare > 0) {
      c.fillStyle = 'rgba(255,241,178,' + view.fx.glare * 0.45 + ')'
      c.fillRect(0, 0, f.w, f.h)
    }
    for (const box of g.boxes) {
      if (!box.hp || box.falling>0 || !f.visible(box.x, box.z)) continue
      const pt = f.project(box.x, 0.33, box.z + 0.92)
      const first = box === g.crate
      if (!first && (pt.y < 52 || pt.x < 20 || pt.x > f.w - 20)) continue
      const label=compact(box.hp)
      const size=clamp(f.unit,31,89)*(first?0.859:0.594)*Math.min(1,3.62/label.length)
      mark(c,label,pt.x,pt.y,size*(1+box.flash),box.flash?'#fff18c':'white','box'+box.index)
      if(!first){
        const width=clamp(f.unit*1.68,48,120)
        const y=pt.y+size*0.514
        c.fillStyle=navy
        c.fillRect(pt.x-width/2-1,y-1,width+2,5)
        c.fillStyle='#ffbf42'
        c.fillRect(pt.x-width/2,y,width*fraction(box.hp,box.total),3)
      }
    }
    if (ready || g.outcome) return
    this.enemy(g,f)
    if (motion) this.score(g, f, dt)
    for (const [i,pad] of g.pads.entries()){
      if (!pad.level || pad.build>0)continue
      const pt=f.project(pad.x,0.11,pad.z)
      const label=hud.purchase(compact(pad.cost))
      const w=clamp(u*1.51,60,112)
      if(pad.level>1)mark(c,hud.rank(pad.level),pt.x,pt.y-22,14,'#ffe299','tier'+i)
      c.fillStyle='#0e233add'
      c.beginPath()
      c.roundRect(pt.x-w/2,pt.y-12,w,24,7)
      c.fill()
      mark(c,label,pt.x,pt.y,Math.min(18,w*1.48/label.length),g.bank>=pad.cost?'#71ffc5':'#ffd979','pad'+i)
    }
    const target = hintTarget(g)
    const pos = f.project(p.x, 0, p.z)
    if (target && g.time > 2.65) {
      const a = f.project(target.x, g.hint === 'gate' ? 0.848 : 0, target.z)
      const end = {x: clamp(a.x, 8, f.w - 8), y: clamp(a.y, 75, f.h-32)}
      if (a.x !== end.x || a.y !== end.y) pointTo(c, pos, end, view.time)
    }
    this.coinTime-=dt
    this.pop=Math.max(0,this.pop-dt)
    let heavyHit=null
    for(const e of g.events){
      if(e.type==='hit' && !e.box && e.power>0n && (e.elite||e.power>=100n) && g.time>=this.nextHit){
        if(!heavyHit || (e.elite&&!heavyHit.elite) || (e.elite===heavyHit.elite && e.power>heavyHit.power))heavyHit=e
      }
      if(e.type==='gate'||e.type==='hurt'){
        const added=e.type==='gate'
        this.labels.push({
          x:e.x,z:e.z,label:(added?hud.recruit:hud.loss)(compact(e.value)),
          color:added?'#63fff6':'#ff855a',age:0,recruit:added
        })
        if(added)this.pop=0.362
      }else if(e.type==='collect')this.coinTotal+=e.value
    }
    if(heavyHit){
      const e=heavyHit,at=f.project(e.x,e.y+0.51,e.z)
      if(at.y>114 && at.y<f.h-87 && at.x>46 && at.x<f.w-46){
        this.labels.push({x:e.x+0.16,z:e.z,label:hud.loss(compact(e.power)),color:'#ffa881',age:0,hit:e.y+0.512})
        this.nextHit=g.time+0.346
      }
    }
    if(this.coinTime<=0 && this.coinTotal>0n){
      this.labels.push({x:p.x+0.86,z:p.z+0.339,label:hud.mark(compact(this.coinTotal)),color:'#ffdc69',age:0,coins:true})
      this.coinTotal=0n
      this.coinTime=0.21
    }
    if(!g.boss){
      const point=f.project(p.x,0,p.z)
      const y=Math.min(f.h-54,point.y+f.unit*g.radius*f.slope+16)
      const label=hud.squad(compact(g.troops))
      const size=clamp(u*0.396,17,27)*(1+0.66*this.pop)
      mark(c,label,point.x,y,size,this.pop?'#fff485':'#b0ffcc','army')
    }
    // Multiple panes can be crossed within the lifetime of one popup.
    // Anchor new rewards first and slide the fading ones above them.
    const occupied=[]
    for (let i = this.labels.length-1; i >= 0; i--) {
      const l = this.labels[i]
      l.age += dt
      const lifetime=l.recruit?0.56:0.81
      if (l.age > lifetime) {
        this.labels.splice(i,1)
        continue
      }
      const a = f.project(l.x, (l.hit || (l.coins?1.8:2.41)) + l.age * (l.hit?1.437:2.416), l.z)
      c.globalAlpha = clamp((lifetime-l.age) * 4, 0, 1)
      const scale=l.hit?clamp(u*0.327,12,20):u*(l.coins?0.418:0.653)*Math.min(1,5/l.label.length)
      const margin=scale*(0.334*l.label.length+0.36)
      const x=clamp(a.x-(l.recruit?1.35*u:0),margin,f.w-margin)
      let y=a.y
      for(const recent of occupied){
        if(Math.abs(x-recent.x)<margin+recent.margin && Math.abs(y-recent.y)<(scale+recent.scale)*0.57){
          y=recent.y-(scale+recent.scale)*0.625
        }
      }
      if(y<66+scale*0.5)continue
      occupied.push({x,y,scale,margin})
      mark(c,l.label,x,y,scale,l.color,'float'+i)
    }
    c.globalAlpha = 1
    const stick = input.stick
    if (stick && stick.moving) {
      c.globalAlpha = 0.44
      c.lineWidth = 2
      c.strokeStyle = '#ffffffa3'
      c.fillStyle = '#05172754'
      c.beginPath()
      c.arc(stick.x, stick.y, stick.radius, 0, TAU)
      c.fill()
      c.stroke()
      c.beginPath()
      c.arc(stick.mx, stick.my, stick.radius * 0.445, 0, TAU)
      c.fillStyle = '#f7fafabf'
      c.fill()
      c.globalAlpha = 1
      c.stroke()
    }
  }
}
