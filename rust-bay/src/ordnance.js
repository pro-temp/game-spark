import { AdditiveBlending, BoxGeometry, Color, MeshBasicMaterial, MeshPhongMaterial, RingGeometry, SphereGeometry } from 'three'
import { Batch, Shapes } from './shapes.js'
import { TAU, clamp } from './harbor.js'
import { arms } from './arsenal.js'

const halfPi=Math.PI/2
const white=new Color(0xfffad7),alarm=new Color(0xff2512),amber=new Color(0xff9c21),green=new Color(0x51eb92)
const scarlet=new Color(0xf44218),electric=new Color(0x78e6ff),poison=new Color(0xacfc43),indigo=new Color(0x8e94ff)
const color=new Color()
export const ammo=Object.fromEntries(Object.entries(arms).map(([name,spec])=>[name,new Color(spec.tint)]))
export const fields={gravity:indigo,blink:indigo,mine:scarlet,fire:scarlet,lightning:electric,acid:poison,ice:electric,friendly:amber,shell:scarlet}
const buff={mule:amber,phase:indigo,carrion:scarlet,surgeon:green,warden:indigo,howler:amber}

function blade(){
  const m=new Shapes()
  m.tube(0x8b8d85,0,0,0,0.218,0.046,1,24)
  m.tube(0x2c3843,0,0.017,0,0.163,0.036,1,16)
  m.tube(0xfbc05c,0,0.038,0,0.071,0.025,1,9)
  for(let i=0;i<12;i++){
    m.at(0,0,0,TAU*i/12)
    m.rod(0xffcd4c,0,0,0.192,0.073,0,0.273,0.057,0.021,4)
  }
  return m
}

function rocket(){
  const m=new Shapes()
  m.rod(0x42505d,0,0,-0.408,0,0,-0.116,0.073)
  m.rod(0xf65427,0,0,-0.125,0,0,0.087,0.081,0.062)
  m.rod(0xffd04d,0,0,-0.407,0,0,-0.589,0.061,0.021)
  for(let i=0;i<3;i++){
    m.at(0,0,0,0,0,TAU*i/3)
    m.box(0xd9d2bc,0,0.084,-0.383,0.026,0.133,0.134,-0.416)
  }
  return m
}

// Telegraphs share the simulation's centre, radius and timer. Keep the thin
// outside stroke visible over a dense formation but the puddles at ground level.
export class Ordnance {
  constructor(scene) {
    const normal=opacity=>new MeshBasicMaterial({transparent:true,depthWrite:false,opacity})
    const visual=(geometry,material,count,order=0)=>{
      const b=new Batch(scene,geometry,material,count,false)
      if(order){
        b.mesh.renderOrder=order
        b.mesh.material.depthTest=false
      }
      return b
    }
    const lit=new MeshPhongMaterial({vertexColors:true,shininess:36})
    this.saws=visual(blade(),lit,80)
    this.rockets=visual(rocket(),lit,112)
    this.dots=visual(new SphereGeometry(0.5,7,5),new MeshBasicMaterial(),288)
    this.strokes=visual(new RingGeometry(0.951,1,48),normal(0.94),96,5)
    this.marks=visual(new RingGeometry(0.919,1,30),normal(0.8),390)
    this.pools=visual(new RingGeometry(0,1,36),normal(0.312),256)
    this.sights=visual(new BoxGeometry(),normal(0.29),64,4)
    this.links=visual(new BoxGeometry(),new MeshBasicMaterial({blending:AdditiveBlending,transparent:true,depthWrite:false,opacity:0.91}),740)
    this.batches=Object.values(this)
    this.beams=[]
  }

  link(e){
    const ray=e.type==='snipe',aid=e.type==='aid'
    const x=ray?e.x+Math.sin(e.yaw)*e.length:e.toX
    const z=ray?e.z+Math.cos(e.yaw)*e.length:e.toZ
    this.beams.push({x:e.x,z:e.z,dx:x-e.x,dz:z-e.z,age:0,
      hue:aid?buff[e.kind]:ray?scarlet:electric,pieces:ray||aid?1:6,life:aid?0.365:0.139})
  }

  beamsAt(dt) {
    let count=0
    for(const b of this.beams){
      b.age+=dt
      if (b.age>=b.life)continue
      const power=1-b.age/b.life
      const size=0.021+power*0.069
      let x=b.x,z=b.z,y=1.16
      for(let j=1;j<=b.pieces;j++){
        const a=TAU*j*0.417+b.x+b.age*75
        const r=j===b.pieces?0:0.247
        const x1=b.x+b.dx*j/b.pieces+Math.sin(a)*r,z1=b.z+b.dz*j/b.pieces+Math.cos(a)*r,y1=1.16+Math.cos(a*0.83)*r
        const dx=x1-x,dz=z1-z,dy=y1-y,dist=Math.hypot(dx,dz)
        color.copy(b.hue).lerp(white,0.13*power).multiplyScalar(0.7+power)
        this.links.put(null,color,(x+x1)/2,(y+y1)/2,(z+z1)/2,Math.atan2(dx,dz),-Math.atan2(dy,dist),0,
          size,size,Math.hypot(dist,dy)+0.021)
        x=x1;z=z1;y=y1
      }
      this.beams[count++]=b
    }
    this.beams.length=count
  }

  fieldsAt(g,fx,camera,time) {
    for(const h of g.hazards){
      const {x,z,radius:r,type}=h
      if(type==='detonate'||!camera.visible(x,z)&&type!=='snipe')continue
      const hue=fields[type]||alarm,t=Math.min(1,h.age/h.wait)
      if(type==='gravity'){
        this.marks.put(null,indigo,x,0.112,z,0,-halfPi,0,r*(1-h.age/h.duration))
        for(let j=0;j<7;j++){
          const f=(time*1.332+j*0.241)%1,a=f*5.86+j
          fx.glow.put(null,ammo.gravity,x+Math.sin(a)*r*(1-f),0.263+f,z+Math.cos(a)*r*(1-f),camera.yaw,-camera.tilt,0,0.717)
        }
        continue
      }
      if(type==='snipe'){
        const dx=Math.sin(h.yaw),dz=Math.cos(h.yaw)
        const xx=x+dx*h.length*0.5,zz=z+dz*h.length*0.5
        this.sights.put(null,alarm,xx,0.074,zz,h.yaw,0,0,r*2,0.026,h.length)
        this.sights.put(null,white,xx,0.101,zz,h.yaw,0,0,0.032+0.088*t,0.028,h.length)
        fx.glow.put(null,scarlet,x,1.62,z,camera.yaw,-camera.tilt,0,0.5+t)
        continue
      }
      if(t<1 && type!=='friendly'){
        const hue0=type==='ice'||type==='blink'?hue:alarm
        this.pools.put(null,hue0,x,0.073,z,0,-halfPi,0,r)
        this.strokes.put(null,hue0,x,0.094,z,0,-halfPi,0,r)
        this.strokes.put(null,white,x,0.095,z,0,-halfPi,0,r*t)
        for(let j=0;j<4;j++){
          const a=j*halfPi+time*1.93
          this.sights.put(null,hue0,x+Math.sin(a)*r,0.166,z+Math.cos(a)*r,a,0,0,0.137,0.093,0.57)
        }
        if(type==='mine'){
          this.dots.put(null,scarlet,x,0.189,z,0,0,0,0.34,0.181,0.34)
          fx.glow.put(null,alarm,x,0.294,z,camera.yaw,-camera.tilt,0,1+0.561*Math.sin(time*26))
        }
        if(h.source && type==='acid'){
          const xx=h.fromX+(x-h.fromX)*t,zz=h.fromZ+(z-h.fromZ)*t,y=1.74*(1-t)+12*t*(1-t)
          this.dots.put(null,poison,xx,y,zz,0,0,0,0.316)
          fx.glow.put(null,poison,xx,y,zz,camera.yaw,-camera.tilt,0,1.256)
        }else if((type==='shell'||type==='fire'||type==='ice') && t>0.628){
          const y=(1-t)*21.4
          this.dots.put(null,hue,x,y,z,0,0,0,0.31,0.631,0.31)
          fx.glow.put(null,hue,x,y,z,camera.yaw,-camera.tilt,0,1.596)
        }
        continue
      }
      const ally=type==='friendly'
      const size=r*clamp((h.wait+h.duration-h.age)*4.89,0,1)
      if(ally){
        this.marks.put(null,amber,x,0.051,z,0,-halfPi,0,size)
      }else{
        this.pools.put(null,hue,x,0.078,z,0,-halfPi,0,size)
        this.marks.put(null,hue,x,0.085,z,0,-halfPi,0,size)
      }
      if(type==='ice')continue
      const count=ally?3:10
      for(let j=0;j<count;j++){
        const a=j*2.4+x+z, f=(j*0.432+time*1.97+Math.abs(x))%1
        const w=size*(0.229+0.708*(j+1)/count)
        const xx=x+Math.sin(a)*w,zz=z+Math.cos(a)*w,y=0.109+f*(ally?0.422:0.651)
        const h=(ally?0.351:0.431)*(1-f)
        fx.glow.put(null,hue,xx,y,zz,camera.yaw,-camera.tilt,0,h*1.641,h*2.876,1)
        if(!ally)this.dots.put(null,hue,xx,y,zz,0,0,0,h*0.211,h*0.379,h*0.211)
      }
    }
  }

  projectiles(s) {
    if(s.gun==='saw'){
      this.saws.put(null,undefined,s.x,s.y,s.z,s.age*34,0.336,0)
    }else if(s.gun==='rockets'||s.gun==='cluster'||s.gun==='napalm'||s.gun==='mortar'){
      this.rockets.put(null,undefined,s.x,s.y,s.z,s.yaw,-Math.atan2(s.vy,24),0,s.type==='tower'?1.337:1)
    }else if(s.gun==='plasma'||s.gun==='gravity'||s.gun==='rebound'){
      this.dots.put(null,ammo[s.gun],s.x,s.y,s.z,0,0,0,0.246)
    }
  }

  draw(g,fx,camera,time,dt){
    this.beamsAt(dt)
    if(!g.outcome)this.fieldsAt(g,fx,camera,time)
    for (const u of g.tide.units){
      if(!camera.visible(u.x,u.z))continue
      if(u.corrosion>0)this.marks.put(null,poison,u.x,0.31,u.z,0,-halfPi,0,u.radius+0.093)
      if (u.barrier>0 || u.haste>0){
        this.marks.put(null,u.barrier>0?indigo:amber,u.x,0.149,u.z,0,-halfPi,0,u.radius+0.16)
      }
      if (u.special && u.type!=='ram'){
        const tint=u.type==='spitter'?poison:buff[u.type]||scarlet
        this.marks.put(null,tint,u.x,0.092,u.z,0,-halfPi,0,u.radius+0.137)
      }
    }
    for (const c of g.coins){
      if(!c.magnet)continue
      const dx=c.x-c.fromX,dz=c.z-c.fromZ
      const t=c.travel/c.duration
      fx.stars.put(null,amber,c.x,c.y,c.z,camera.yaw,-camera.tilt,time*6,0.804)
      fx.glow.put(null,amber,c.x,c.y,c.z,camera.yaw,-camera.tilt,0,1.031)
      this.links.put(null,amber,c.x-dx*0.087,c.y-0.04,c.z-dz*0.087,Math.atan2(dx,dz),
        -(1-t)*0.549,0,0.047,0.047,0.144+0.241*Math.hypot(dx,dz))
    }
    for(const b of this.batches)b.flush()
  }
}
