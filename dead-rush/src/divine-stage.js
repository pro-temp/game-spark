import { common, divineText, numberText } from './copy.js'
import * as T from 'three'
import { Idol } from './divine-idol.js'
import { Props } from './divine-geometry.js'
import { Composite } from './divine-post.js'
import { altar,arc } from './divine-magic.js'
import { invoke,pulse } from './divine-powers.js'
import { ease,exp,sin,cos,rand,ruin } from './divine-math.js'
import { centers } from './gates.js'
import { sealDepth } from './divine.js'

const lights=[0x9dd6ff,0xffaf78,0xacfff5,0xe2baff,0xffdf9c,0xff9890]
const mood=new T.Color()
function sparks(l,t,m,n){
  for(let j=0;j<n;j++){
    const a=j*2.39+sin(j*37)*t*.38
    const y=(t*(.88+rand(j+3.1)*2.8)+j*.626)%12
    const x=sin(a)*9.6,z=rand(j+1)*23.7+1.5
    const c=j%4===1?m.hot:m.color
    l.trail(x+.15*sin(a),y-.26,z,x,y,z,.054,c,.59)
    if(j%5===0)l.star(x,y,z,.11,.22,c,.61,j)
  }
}

function receiving(v,g,d,l,m){
  const s=sealDepth,t=g.time
  for(const x of centers){
    const radius=1.11+.07*sin(2*t+x)
    l.wave(x,s,radius+.71,m.color,.73,.74)
    l.wave(x,s,radius+.54,m.hot,.61,.62)
    l.light(x,s,1.94,.92,m.color,.35)
    l.line(x-2.03,.16,s,x+2.03,.16,s,.094,m.hot,.79)
    for(let i=0;i<8;i++){
      const f=(i/8+t*.58)%1
      const u=x+1.68*cos(t*.33+i*2.44)
      l.trail(u,.1+f,s,u,.26+1.37*f,s,.053,m.hot,(1-f)*.81)
    }
  }
  for(const x of [-6.15,6.15]){
    l.star(x,.74,s,.68,2.2,m.hot,.78)
    l.line(x,.13,s,x,2.51,s,.09,m.color,.78)
  }
  if(d.flash>0){
    l.wave(0,s,7.2,m.hot,d.flash,1.36)
    for(const x of centers)l.trail(x,.23,s,0,2.9,31,.19,m.color,d.flash*.72)
  }
}

// A dedicated lens frames the whole effigy before the first enemy can move.
// During play the camera stays on the regular view, even on the breaking hit.
export class DivineStage{
  constructor(v){
    this.idol=new Idol(v.scene)
    this.props=new Props(v.scene)
    this.camera=new T.PerspectiveCamera(46,1,.3,160)
    this.post=null
    this.active=false
  }
  prepare(v){
    // Shader variants for the divine composite target use linear output.
    // Prepare those too, or the first simultaneous burst stalls on linkage.
    const r=v.renderer,previous=r.getRenderTarget()
    if(!this.post)this.post=new Composite(r.domElement.width,r.domElement.height)
    r.setRenderTarget(this.post.rt)
    try{r.compileAsync(v.scene,v.camera)}
    finally{r.setRenderTarget(previous)}
    r.compileAsync(this.post.scene,this.post.camera)
  }
  present(v,g,fx){
    const d=g.divine,m=d.god,i=d.id
    const l=v.glow,b=v.sprites,p=this.props
    this.idol.obj.visible=false
    this.focus=false
    this.impact=0
    this.active=false
    p.dome.visible=false
    if(i<0||d.stage===3&&d.fracture<0&&!d.prayer){p.end();return}
    l.quiet=!v.motion
    const intro=d.intro>0,burst=d.fracture>=0,replay=g.exercise&&g.exercise.replay
    const staged=intro||replay&&burst&&d.fracture<.74
    const prayer=d.prayer
    // Keep the red lanes and contact points visible under a simultaneous
    // ultimate. Only the god pass dims, never the player's rounds.
    const risk=g.danger.length>0||g.skillLeft>0
    l.intensity=!v.motion?.42:staged?1:burst?(risk?.34:.68):risk?.63:.89
    if(staged){
      this.focus=true
      const t=intro?(v.motion?1.4-d.intro:.83):ruin+d.fracture
      const camera=this.camera
      const aspect=camera.aspect=v.w/v.h
      camera.fov=Math.max(49,Math.atan(.352/aspect)*360/Math.PI)
      camera.updateProjectionMatrix()
      camera.position.set((i%2?1:-1)*(1.31-.95*ease(.0,1.4,t)),
        6.03-.57*ease(0,1.4,t),5.46-.89*ease(0,1.4,t))
      camera.lookAt(0,4.92,-10.55)
      this.idol.draw(i,t,m,intro?0:3,intro?-2:d.fracture)
      altar(p,b,l,t,m,i)
      for(const x of v.statues.meshes)x.visible=false
    }else if(d.stage<3||burst){
      const t=burst?ruin+d.fracture:g.time
      const pen=burst?d.fracture:d.stage===2?-.13:d.stage===1?-.54:-2
      this.idol.draw(i,t,m,d.stage,pen)
      const o=this.idol.obj
      const z=burst?20.3:31
      const size=burst?.9:Math.min(1.01,Math.max(.53,(v.h*.175/v.scale(z))/10.7))
      o.scale.set(size/v.xScale,size,size/v.zScale)
      o.position.set(0,size*5.24,-z)
      o.rotation.x=v.camera.rotation.x
      if(!burst){
        receiving(v,g,d,l,m)
        const k=.69+.16*sin(t*.9)
        arc(l,0,6.7*size,z+.4,3.71*size,t*.33,.083,m.hot,k,Math.PI/2,36)
        l.star(0,6.4*size,z+.7,8*size,8*size,m.color,.42)
      }else altar(p,b,l,t,m,i)
    }
    if(prayer)invoke(i,p,l,b,prayer,m,g.hero.x)
    if(staged||burst||prayer){
      const power=burst?exp(-d.fracture*14):0
      this.impact=(power*1.35+(prayer?pulse(i,prayer):0))*(risk?.65:1)
      this.active=v.motion&&!fx.low
      const sun=v.bridge.uniforms.sunlight.value
      mood.set(lights[i]).convertLinearToSRGB()
      sun.x*=mood.r;sun.y*=mood.g;sun.z*=mood.b
      sun.multiplyScalar(staged?.68:.87)
      if(v.motion)sparks(l,staged?1.4-d.intro:g.time,m,fx.low?23:staged?134:56)
    }
    l.intensity=1
    p.end()
  }
  render(v,g){
    const cam=this.focus?this.camera:v.camera
    if(this.focus)v.scene.scale.setScalar(1)
    if(this.active){
      const r=v.renderer
      if(!this.post)this.post=new Composite(r.domElement.width,r.domElement.height)
      this.post.render(r,v.scene,cam,g.divine,this.impact)
    }else v.renderer.render(v.scene,cam)
    if(this.focus)v.scene.scale.set(v.xScale,1,v.zScale)
  }
}

export function divineTitle(v,g){
  const {ctx:c,w,h}=v
  const d=g.divine,m=d.god
  const portrait=w<h
  const u=Math.min(w/(portrait?410:1030),h/675)
  const x=w*.5,y=portrait?h*.794:h*.851
  c.clearRect(0,0,w,h)
  c.save()
  for(const side of [-1,1]){
    const z=side>0?h:0
    const g=c.createLinearGradient(0,z,0,z-side*h*.32)
    g.addColorStop(0,'#020610e8');g.addColorStop(1,'#02081100')
    c.fillStyle=g
    c.fillRect(0,z,w,-side*h*.32)
    const length=Math.min(232*u,w*.46)
    c.strokeStyle=m.ink
    c.lineWidth=u
    c.beginPath();c.moveTo(x+side*106*u,y);c.lineTo(x+side*length,y);c.stroke()
    c.translate(x+side*106*u,y);c.rotate(Math.PI/4)
    c.fillStyle='#ffdf93';c.fillRect(-3*u,-3*u,6*u,6*u)
    c.rotate(-Math.PI/4);c.translate(-x-side*106*u,-y)
  }
  c.shadowColor=m.ink;c.shadowBlur=16*u
  v.text(common.deity(m.name),x,y,31*u,'#fff5d4',true)
  c.shadowBlur=0
  v.text(m.legend,x,y+32*u,17*u,m.ink,true)
  const replay=g.exercise&&g.exercise.replay
  const hint=replay?divineText.replay:divineText.skip(d.trial?common.trial:divineText.resonate,numberText(d.total))
  v.text(hint,x,h*.961,13*u,'#eee6d1',true)
  c.restore()
}
