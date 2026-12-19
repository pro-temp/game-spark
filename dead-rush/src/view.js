import { common, markers } from './copy.js'
import { AscendantCast } from './ascendant-cast.js'
import { AscendantField } from './ascendant-field.js'
import { AscendantEdge } from './ascendant-edge.js'
import { readability } from './encounter-light.js'
import { upcomingIdol } from './campaign.js'
import { Relays,relayLabels } from './field-art.js'
import { DivineStage, divineTitle } from './divine-stage.js'
import { Monuments } from './statues.js'
import { cores } from './cores.js'
import { drawGates,gateDepth } from './gates.js'
import { arsenal } from './armory.js'
import { drumHeight } from './drums.js'
import * as T from 'three'
import { Bridge } from './bridge.js'
import { Cast } from './models.js'
import { Sprites } from './sprites.js'
import { Radiance } from './radiance.js'
import { StarSea } from './star-sea.js'
import { LegendStage } from './legend-stage.js'
import { perks } from './loot.js'
import { clamp, EDGE } from './game.js'

export class View {
  constructor(canvas, labels, context) {
    this.renderer=new T.WebGLRenderer({canvas,context})
    this.renderer.setClearColor(0x9fe6f8)
    this.scene=new T.Scene()
    this.camera=new T.PerspectiveCamera(49,1,.4,165)
    this.bridge=new Bridge(this.scene)
    this.cast=new Cast(this.scene)
    this.divinity=null
    this.relays=new Relays(this.scene)
    this.statues=new Monuments(this.scene)
    this.sprites=new Sprites(this.scene)
    this.glow=new Radiance(this.scene)
    this.sprites.glow=this.glow
    this.canvas=labels
    this.ctx=labels.getContext('2d')
    this.quality=1
    this.numberBoxes=new Float32Array(14*3)
    this.motion=true
    this.resize()
  }
  resize() {
    const w=this.w=innerWidth, h=this.h=innerHeight
    const aspect=w/h, mobile=clamp((1.2-aspect)/.78,0,1)
    this.baseScale=Math.min(1.5,devicePixelRatio,Math.sqrt(2350000/(w*h)))
    this.pixelScale()
    const density=Math.min(2,devicePixelRatio)
    this.canvas.width=w*density
    this.canvas.height=h*density
    this.ctx.setTransform(density,0,0,density,0,0)
    this.ctx.textAlign='center'
    this.ctx.textBaseline='middle'
    this.ctx.lineJoin='round'
    const camera=this.camera
    camera.aspect=aspect
    camera.fov=49+mobile*5
    const a=(27.1+mobile*3.1)*Math.PI/180
    const distance=Math.max(14.6,11.3/aspect)
    const theta=a+Math.atan((.71-mobile*.073)*Math.tan(camera.fov*Math.PI/360))
    this.y=distance*Math.sin(theta)
    this.z=distance*Math.cos(theta)
    camera.rotation.x=-a
    camera.updateProjectionMatrix()
    // Keep the outer firing positions on screen on short portrait phones.
    const heroDepth=distance*Math.cos(theta-a)-1.6*Math.sin(a)
    const edgeLimit=.079+.84*aspect*heroDepth/(camera.projectionMatrix.elements[5]*EDGE)
    this.xScale=Math.min(1,aspect*1.21+.298,edgeLimit)
    this.zScale=Math.max(1,distance/18.8)
    this.scene.scale.set(this.xScale,1,this.zScale)
    this.focal=h*.5*camera.projectionMatrix.elements[5]
    this.sin=Math.sin(a)
    this.cos=Math.cos(a)
    this.unit=clamp(Math.min(w/1200,h/750),.68,1.55)
    this.cx=0
    this.cy=this.y
    this.cz=this.z
    this.statues.resize(this)
  }
  pixelScale() {
    const density=this.quality*this.baseScale
    this.renderer.setSize(Math.floor(innerWidth*density),Math.floor(innerHeight*density),false)
  }
  scale(s,y=0) {
    return this.focal/((this.cy-y)*this.sin+(this.cz+s*this.zScale)*this.cos)
  }
  px(x,s,y=0) {return this.w*.5+(x*this.xScale-this.cx)*this.scale(s,y)}
  py(s,y=0) {return this.h*.5+((this.cy-y)*this.cos-(this.cz+s*this.zScale)*this.sin)*this.scale(s,y)}
  target(x) {
    return clamp(((x-this.w*.5)/this.scale(0,.6)+this.cx)/this.xScale,-EDGE,EDGE)
  }
  font(size,normal=false) {
    return (normal?'900 ':'italic 900 ')+Math.round(size)+'px "Arial Black",Arial,"Microsoft YaHei",sans-serif'
  }
  text(str,x,y,size,color,normal=false) {
    const c=this.ctx
    c.font=this.font(size,normal)
    c.lineWidth=Math.max(2.7,size*.17)
    c.strokeStyle='#061426'
    c.strokeText(str,x,y+size*.045)
    c.fillStyle=color
    c.fillText(str,x,y)
  }
  // Align the last half-second cue with the same ground plane as the strike.
  warnings(g) {
    if(g.run||g.exercise)readability(this,g)
    const c=this.ctx, u=this.unit
    for (const a of g.danger) {
      const compact=g.run&&g.flow.formed&&this.w<this.h&&this.h<650
      const s=compact ? 2.6 : g.run||g.exercise ? .81 : -.62
      const x=this.px(a.x,s,0), y=this.py(s,0)
      const w=2*a.r*this.scale(s)*this.xScale
      const inside=Math.abs(g.hero.x-a.x)<a.r
      const color=a.time<=.48?'#ffda58':'#ff654a'
      c.fillStyle='#230e15'
      if(g.run||g.exercise){
        c.beginPath()
        c.roundRect(x-26*u,y-24*u,52*u,26*u,5*u)
        c.fill()
      }
      c.fillRect(x-w/2,y,w,6*u)
      c.fillStyle=color
      c.fillRect(x-w/2,y,w*a.time/a.total,5*u)
      this.text(common.timer((Math.ceil(a.time*10)/10).toFixed(1)),x,y-12*u,18*u,inside?'#fff':color)
    }
  }
  mark(m) {
    const c=this.ctx, u=this.unit, x=this.px(m.x,m.s,3.1)
    const y=Math.max(this.py(m.s,3.1),this.h*.16)
    const w=clamp(this.scale(m.s)*2.5,58*u,101*u)
    c.fillStyle='#ffcd48'
    c.beginPath()
    c.moveTo(x-9*u,y-6*u)
    c.lineTo(x+9*u,y-6*u)
    c.lineTo(x,y+3*u)
    c.fill()
    c.fillStyle='#211607'
    c.fillRect(x-w/2-2*u,y-15*u,w+4*u,10*u)
    c.fillStyle='#ffd44f'
    c.fillRect(x-w/2,y-13*u,w*m.hp/m.max,6*u)
    this.text(markers.hunter,x,y-26*u,17*u,'#ffdc72',true)
  }
  statueLabel(m,g) {
    const c=this.ctx, meta=cores[m.type]
    const u=Math.min(this.w/345,Math.max(.7,this.unit))
    const w=Math.min(151*u,this.w*.245), h=51*u
    const box=this.statues.bounds[m.slot]
    const x=clamp(box.x,w/2+5,this.w-w/2-5)
    const y=this.w<this.h ? Math.min(box.bottom-h-10*u,this.py(gateDepth,1.93)-h-15*u)
      : Math.min(box.bottom-h-10*u,this.h*.57-h)
    box.tagLeft=x-w/2;box.tagRight=x+w/2
    box.tagTop=y-(meta.high?19*u:0);box.tagBottom=y+h
    if (m.flash>0 && this.motion) {
      const x0=this.px(m.x,m.s,1.25), y0=this.py(m.s,1.25)
      const x1=box.x+(m.slot?-.08:.08)*box.width, y1=box.bottom-.44*box.height
      c.save()
      c.globalAlpha=m.flash*.86
      c.beginPath()
      c.moveTo(x0,y0)
      for(let i=1;i<=16;i++) {
        const a=i/16, noise=Math.sin(i*111+Math.floor(m.age*19))*Math.sin(a*Math.PI)
        c.lineTo(x0+(x1-x0)*a+noise*5*u,y0+(y1-y0)*a+noise*9*u)
      }
      c.strokeStyle=meta.color
      c.lineWidth=2.7*u
      c.stroke()
      c.strokeStyle='#fff'
      c.lineWidth=.94*u
      c.stroke()
      c.restore()
    }
    if (meta.high) {
      // Three intertwined filaments rise from the base of a high monument.
      const phase=this.motion?m.age:0
      c.save()
      c.globalCompositeOperation='lighter'
      for (let i=0;i<34;i++) {
        const p=(i*.617+phase*.14)%1
        const theta=p*5.5+i%3*2.094+phase
        const sx=box.x+Math.sin(theta)*box.width*(.37+.054*Math.cos(theta*4))
        const sy=box.bottom-box.height*p
        c.globalAlpha=(.52+.41*Math.sin(i*53+phase*3))*Math.sin(Math.PI*p)
        c.fillStyle=i%3?meta.color:'#ffdf82'
        c.fillRect(sx,sy,1.75*u,5*u)
        if(i%4===0)c.fillRect(sx-2*u,sy+2*u,6*u,1.2*u)
      }
      c.restore()
      c.fillStyle='#34200c'
      c.strokeStyle='#ffd977'
      c.lineWidth=u
      c.fillRect(x-26*u,y-19*u,52*u,17*u)
      c.strokeRect(x-26*u,y-19*u,52*u,17*u)
      this.text(markers.gold,x,y-10*u,13*u,'#ffdf84',true)
    }
    c.fillStyle=meta.high?'#25180efa':'#060f18ed'
    c.strokeStyle=meta.high?'#ffd978':meta.color
    c.lineWidth=meta.high?2*u:1.4*u
    c.beginPath()
    c.roundRect(x-w/2,y,w,h,5*u)
    c.fill()
    c.stroke()
    const name=g.flow.statueName(m.type,meta.name)
    this.text(name,x,y+13*u,Math.min(17*u,w/(name.length+.5)),meta.color,true)
    this.text(common.progress(m.max-m.hp,m.max),x,y+32*u,15*u,'#fff',true)
    c.fillStyle='#454951'
    c.fillRect(x-w/2+4*u,y+h-10*u,w-8*u,6*u)
    c.fillStyle=meta.color
    c.fillRect(x-w/2+4*u,y+h-10*u,(w-8*u)*(1-m.hp/m.max),6*u)
    c.fillStyle='#060f18'
    for(let k=1;k<=2;k++) c.fillRect(x-w/2+4*u+(w-8*u)*k/3-u,y+h-10*u,2*u,6*u)
  }
  labels(g,fx) {
    const c=this.ctx, u=this.unit
    c.clearRect(0,0,this.w,this.h)
    if(this.motion)this.statues.coronas(this,g)
    for (const m of g.targets) {
      const y=m.boss?0:m.type==='tank'?3.2:2.15
      const x=this.px(m.x,m.s,y)
      if (m.core) continue
      if (m.pod) {
        const item=m.mount?arsenal[m.type]:perks[m.type]
        const color=item.color
        const height=m.mount?2.53:drumHeight(m)
        const number=clamp(this.scale(m.s,1)*.84,23*u,48*u)
        const title=clamp(this.scale(m.s,1)*.465,14*u,24*u)
        const ty=Math.max(2.5*title,this.py(m.s,height)-title*.93)
        const width=title*4.74
        c.fillStyle='#071327'
        c.beginPath()
        c.roundRect(x-width/2,ty-title*.74,width,title*1.47,5)
        c.fill()
        c.strokeStyle=color
        c.lineWidth=title*.093
        c.stroke()
        this.text(m.mount?(g.flow.plan&&m.type===g.flow.plan.weapon?g.flow.plan.gear:item.name):item.title,x,ty,title,color,true)
        if(m.mount) {
          this.text(g.armory.lock?markers.locked:common.progress(m.max-m.hp,m.max),this.px(m.x,m.s-.3,.49),this.py(m.s-.3,.49),title*1.08,'#fffdf2',true)
        } else {
          const n=String(Math.ceil(m.hp)), y=height*.5
          this.text(n,this.px(m.x,m.s-.83,y),this.py(m.s-.83,y),number*(n.length>3?.73:.98)*(1+m.flash*.115),'#fffdf2')
        }
        const sy=this.py(m.s-.32,.35)+number*.38
        c.fillStyle='#061426'
        c.fillRect(x-number,sy,number*2,5*u)
        c.fillStyle=color
        c.fillRect(x-number,sy,number*2*(m.mount ? 1-m.hp/m.max : m.hp/m.max),4*u)
        if (m.ttl<2.5) this.text(common.timer((Math.ceil(m.ttl*10)/10).toFixed(1)),x,sy+15*u,16*u,'#ffda78')
      } else if (!m.marked && !m.boss && m.hp<m.max && (m.heavy||m.type==='tank'||m.type==='spitter')) {
        const w=this.scale(m.s,1.8)*1.29
        c.fillStyle='#172138'
        c.fillRect(x-w/2,this.py(m.s,y),w,u*5)
        c.fillStyle='#ff5333'
        c.fillRect(x-w/2,this.py(m.s,y),w*m.hp/m.max,u*4)
      }
    }
    if(!g.cores.slotsHidden)for(const m of g.cores.slots)if(m)this.statueLabel(m,g)
    drawGates(this,g)
    if (g.route.hunt) for(const m of g.targets) if(m.marked) this.mark(m)
    let used=0
    const boxes=this.numberBoxes
    for (const n of fx.notes) {
      const t=.54-n.t
      c.globalAlpha=clamp(n.t*4,0,1)
      if (n.hero) {
        this.text(n.text,this.px(g.hero.x,0,1.5),this.py(0,3)-t*65*u,36*u*n.t*2.25,n.color)
        continue
      }
      const text=Math.max(1,Math.round(n.amount))+(n.critical?'!':'')
      const size=(n.ink?25:n.critical?23:19)*u*(.86+.4*Math.exp(-t*10))
      const r=size*text.length*.37
      const x=clamp(this.px(n.x,n.s,n.y),r,this.w-r)
      let y=this.py(n.s,n.y)-t*99*u
      // Reserve a little vertical room between simultaneous critical hits.
      for(let i=0;i<used;i+=3) {
        if(Math.abs(x-boxes[i])<r+boxes[i+2] && Math.abs(y-boxes[i+1])<size*1.2)
          y=boxes[i+1]-size*1.21
      }
      if(y<this.h*.1)continue
      // The outer shoulder can pass behind a narrow phone's statue counter.
      if(this.w<this.h&&!g.cores.slotsHidden){
        const slot=x<this.w/2?0:1,box=this.statues.bounds[slot]
        if(g.cores.slots[slot]&&x+r>=box.tagLeft&&x-r<=box.tagRight&&
          y+size*.6>=box.tagTop&&y-size*.6<=box.tagBottom)continue
      }
      boxes[used++]=x;boxes[used++]=y;boxes[used++]=r
      this.text(text,x,y,size,n.ink||(n.critical?'#ffdc22':'#fff'))
    }
    // Keep long reward text on-screen even when it was earned at the rail.
    let previousY=Infinity
    for (const n of fx.pickups) {
      c.globalAlpha=clamp(n.t*3,0,1)
      const p=1.13-n.t
      const size=29*u*(1+.28*Math.exp(-p*10))
      c.font=this.font(size)
      const width=c.measureText(n.title).width
      const pad=Math.min(this.w/2,width/2+size*.28)
      const x=clamp(this.px(n.x,n.s,1.6),pad,this.w-pad)
      let y=Math.max(this.h*.2,this.py(n.s,1.8))-p*49*u
      if (Math.abs(y-previousY)<size*1.2) y=previousY+size*1.2
      this.text(n.title,x,y,size*Math.min(1,(this.w-16*u)/width),n.color)
      previousY=y
    }
    c.globalAlpha=1
    if (this.motion && fx.overlay>0) {
      c.fillStyle='rgba(255,235,170,'+fx.overlay+')'
      c.fillRect(0,0,this.w,this.h)
    }
    this.warnings(g)
    relayLabels(this,g)
  }
  weather(g,low) {
    const weather=g.route.sector.weather
    if (g.run||!weather || g.mode==='range' || !this.motion) return
    const rain=weather==='rain'
    const t=g.time
    for (let j=0;j<(low?36:118);j++) {
      const s=(j*13.26+36-g.distance%36)%36-3
      const f=(j*.5781+t*(rain?1.6:.26))%1
      const x=(j*9.408)%26-13+3*f
      const y=rain ? 13*(1-f) : 8*f
      if (rain) this.glow.trail(x-.16,y+.69,s,x,y,s,.036,0x87c9ff,.36)
      else this.glow.star(x+Math.sin(j+f*6),y,s,.094,.17,0xff650c,.8*(1-f),j+t)
    }
  }
  prepareArt(id){
    if(!this.ascendants){
      this.ascendants=[new AscendantCast(this.scene),new AscendantField(this.scene),new AscendantEdge(this.scene)]
    }
    const fresh=this.ascendants.some(group=>group.prepare(id))
    if(fresh)this.renderer.compileAsync(this.scene,this.camera)
    return fresh
  }
  prepare(g,fx){
    // An empty road behind the briefing gives new materials a chance to
    // compile before input and the simulation clock resume.
    const ready=g.flow.id&&this.prepareArt(g.flow.id)
    const pivot=g.run&&g.run.alternate&&this.prepareArt(g.run.alternate.id)
    const id=upcomingIdol(g)
    if(id>=0||g.divine.id>=0){
      if(!this.divinity)this.divinity=new DivineStage(this)
      if(id>=0){
        this.divinity.idol.load(id)
        this.renderer.compileAsync(this.scene,this.camera)
      }
      const pending=id>=0||g.divine.stage<3||g.divine.remaining||g.divine.prayer
      if(pending&&this.motion&&!fx.low&&(ready||pivot||!this.divinity.post||id>=0))this.divinity.prepare(this)
    }
    this.draw(g,fx)
  }
  draw(g,fx) {
    const shake=this.motion ? fx.trauma*.245 : 0
    this.cx=g.hero.x*.079+(Math.random()-.5)*shake
    this.cy=this.y+(Math.random()-.5)*shake
    this.cz=this.z+shake*.37
    let lift=0
    if (g.boss || fx.finale) {
      const rise=g.boss?clamp(g.boss.age*.66,0,1):
        clamp(fx.finale.age*.66,0,1)*clamp(fx.finale.t*1.9,0,1)
      const b=g.boss||fx.finale
      if(b.encounter){
        if(g.run)lift=rise
        const pulse=this.motion&&g.boss?Math.sin(Math.min(1,b.age/1.65)*Math.PI):0
        this.cy+=rise*1.36-pulse*.46
        this.cz+=rise*.93-pulse*.91
      }else{
        this.cy+=rise*1.05
        this.cz+=rise*1.87
      }
    }
    if(this.motion&&g.flow.awake.strength&&!g.danger.length&&!g.finishing&&!fx.cutIn){
      const punch=g.flow.awake.strength
      this.cz-=punch*.33
      this.cy-=punch*.14
    }
    if (this.motion && fx.cutIn) {
      const age=fx.cutIn.duration-fx.cutIn.t
      const punch=Math.sin(Math.min(1,age*2.65)*Math.PI)*.55
      this.cz-=punch
      this.cy-=punch*.33
    }
    this.camera.position.set(this.cx,this.cy,this.cz)
    this.bridge.draw(g)
    if(g.divine.intro>0){
      const stage=Object.create(g)
      stage.targets=[]
      this.cast.draw(stage)
    }else this.cast.draw(g)
    this.statues.draw(g,lift)
    this.weather(g,fx.low)
    if(g.divine.id>=0&&!this.divinity)this.divinity=new DivineStage(this)
    this.glow.quiet=!this.motion
    if(g.tide&&!this.sea){
      this.sea=new StarSea(this.scene,this.glow.turbulence)
      this.renderer.compileAsync(this.scene,this.camera)
    }
    if(this.sea)this.sea.draw(g,fx,this.glow,this.camera.aspect)
    if((g.chrono||g.fox)&&!this.legends)this.legends=new LegendStage(this)
    if(this.legends)this.legends.draw(g,fx)
    this.relays.draw(g,this.glow)
    if(g.flow.formed&&!this.ascendants)this.prepareArt(g.flow.id)
    if(this.ascendants)for(const group of this.ascendants)group.draw(g,this.sprites,this.glow,fx.low)
    if(this.divinity)this.divinity.present(this,g,fx)
    fx.draw(g,this.sprites,this.glow)
    if(this.divinity)this.divinity.render(this,g)
    else this.renderer.render(this.scene,this.camera)
    if(this.divinity&&this.divinity.focus)divineTitle(this,g)
    else this.labels(g,fx)
  }
}
