import { drawGates } from './gates.js'
import { arsenal } from './armory.js'
import { drumHeight } from './drums.js'
import * as T from 'three'
import { Bridge } from './bridge.js'
import { Cast } from './models.js'
import { Sprites } from './sprites.js'
import { Radiance } from './radiance.js'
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
    const a=(33.45+mobile*5)*Math.PI/180
    const distance=Math.max(11.2,11.3/aspect)
    const theta=a+Math.atan((.71-mobile*.073)*Math.tan(camera.fov*Math.PI/360))
    this.y=distance*Math.sin(theta)
    this.z=distance*Math.cos(theta)
    camera.rotation.x=-a
    camera.updateProjectionMatrix()
    this.xScale=Math.min(1,aspect*1.21+.298)
    this.zScale=Math.max(1,distance/18.8)
    this.scene.scale.set(this.xScale,1,this.zScale)
    this.focal=h*.5*camera.projectionMatrix.elements[5]
    this.sin=Math.sin(a)
    this.cos=Math.cos(a)
    this.unit=clamp(Math.min(w/1200,h/750),.68,1.55)
    this.cx=0
    this.cy=this.y
    this.cz=this.z
  }
  pixelScale() {
    const density=this.quality*this.baseScale
    this.renderer.setSize(Math.floor(innerWidth*density),Math.floor(innerHeight*density),false)
  }
  scale(s,y=0) {
    return this.focal/((this.cy-y)*this.sin+(this.cz+s*this.zScale)*this.cos)
  }
  px(x,s,y) {return this.w*.5+(x*this.xScale-this.cx)*this.scale(s,y)}
  py(s,y) {return this.h*.5+((this.cy-y)*this.cos-(this.cz+s*this.zScale)*this.sin)*this.scale(s,y)}
  target(x) {
    return clamp(((x-this.w*.5)/this.scale(0,.6)+this.cx)/this.xScale,-EDGE,EDGE)
  }
  text(str,x,y,size,color,normal=false) {
    const c=this.ctx
    c.font=(normal?'900 ':'italic 900 ')+Math.round(size)+'px "Arial Black",Arial,"Microsoft YaHei",sans-serif'
    c.lineWidth=Math.max(2.7,size*.17)
    c.strokeStyle='#061426'
    c.strokeText(str,x,y+size*.045)
    c.fillStyle=color
    c.fillText(str,x,y)
  }
  labels(g,fx) {
    const c=this.ctx, u=this.unit
    c.clearRect(0,0,this.w,this.h)
    for (const m of g.targets) {
      const y=m.boss?0:m.type==='tank'?3.2:2.15
      const x=this.px(m.x,m.s,y)
      if (m.pod) {
        if(m.s>18.36) continue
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
        this.text(m.mount?item.name:item.title,x,ty,title,color,true)
        if(m.mount) {
          this.text((m.max-m.hp)+' / '+m.max+' 击',this.px(m.x,m.s-.3,.49),this.py(m.s-.3,.49),title*1.08,'#fffdf2',true)
        } else {
          const n=String(Math.ceil(m.hp)), y=height*.5
          this.text(n,this.px(m.x,m.s-.83,y),this.py(m.s-.83,y),number*(n.length>3?.73:.98)*(1+m.flash*.115),'#fffdf2')
        }
        const sy=this.py(m.s-.32,.35)+number*.38
        c.fillStyle='#061426'
        c.fillRect(x-number,sy,number*2,5*u)
        c.fillStyle=color
        c.fillRect(x-number,sy,number*2*(m.mount ? 1-m.hp/m.max : m.hp/m.max),4*u)
      } else if (!m.boss && m.hp<m.max && (m.type==='tank'||m.type==='spitter')) {
        const w=this.scale(m.s,1.8)*1.29
        c.fillStyle='#172138'
        c.fillRect(x-w/2,this.py(m.s,y),w,u*5)
        c.fillStyle='#ff5333'
        c.fillRect(x-w/2,this.py(m.s,y),w*m.hp/m.max,u*4)
      }
    }
    drawGates(this,g)
    let used=0
    const boxes=this.numberBoxes
    for (const n of fx.notes) {
      const t=.54-n.t
      c.globalAlpha=clamp(n.t*4,0,1)
      if (n.hero) {
        this.text(n.text,this.px(g.hero.x,0,1.5),this.py(0,3)-t*65*u,36*u*n.t*2.25,n.color)
        continue
      }
      const text=Math.round(n.amount)+(n.critical?'!':'')
      const size=(n.critical?23:19)*u*(.86+.4*Math.exp(-t*10))
      const r=size*text.length*.37
      const x=clamp(this.px(n.x,n.s,n.y),r,this.w-r)
      let y=this.py(n.s,n.y)-t*99*u
      // Reserve a little vertical room between simultaneous critical hits.
      for(let i=0;i<used;i+=3) {
        if(Math.abs(x-boxes[i])<r+boxes[i+2] && Math.abs(y-boxes[i+1])<size*1.2)
          y=boxes[i+1]-size*1.21
      }
      if(y<this.h*.1)continue
      boxes[used++]=x;boxes[used++]=y;boxes[used++]=r
      this.text(text,x,y,size,n.critical?'#ffdc22':'#fff')
    }
    for (const n of fx.pickups) {
      c.globalAlpha=clamp(n.t*3,0,1)
      const p=1.13-n.t
      const x=clamp(this.px(n.x,n.s,1.6),70*u,this.w-70*u)
      this.text(n.title,x,Math.max(this.h*.2,this.py(n.s,1.8))-p*49*u,29*u*(1+.28*Math.exp(-p*10)),n.color)
    }
    c.globalAlpha=1
    if (this.motion && fx.overlay>0) {
      c.fillStyle='rgba(255,235,170,'+fx.overlay+')'
      c.fillRect(0,0,this.w,this.h)
    }
  }
  draw(g,fx) {
    const shake=this.motion ? fx.trauma*.245 : 0
    this.cx=g.hero.x*.079+(Math.random()-.5)*shake
    this.cy=this.y+(Math.random()-.5)*shake
    this.cz=this.z+shake*.37
    if (g.boss || fx.finale) {
      const rise=g.boss?clamp(g.boss.age*.66,0,1):
        clamp(fx.finale.age*.66,0,1)*clamp(fx.finale.t*1.9,0,1)
      this.cy+=rise*1.05
      this.cz+=rise*1.87
    }
    if (this.motion && fx.cutIn) {
      const age=fx.cutIn.duration-fx.cutIn.t
      const punch=Math.sin(Math.min(1,age*2.65)*Math.PI)*.55
      this.cz-=punch
      this.cy-=punch*.33
    }
    this.camera.position.set(this.cx,this.cy,this.cz)
    this.bridge.draw(g)
    this.cast.draw(g)
    fx.draw(g,this.sprites,this.glow)
    this.renderer.render(this.scene,this.camera)
    this.labels(g,fx)
  }
}
