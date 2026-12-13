import * as T from 'three'
import harbor from '../assets/harbor-enemies.webp'
import metro from '../assets/metro-enemies.webp'
import forge from '../assets/forge-enemies.webp'
import astral from '../assets/astral-enemies.webp'
import well from '../assets/final-enemies.webp'
import { Skeleton, ramp, sat, pulse } from './creature-rig.js'
import { dock } from './creatures-harbor.js'
import { station } from './creatures-metro.js'
import { foundry } from './creatures-forge.js'
import { dome } from './creatures-astral.js'
import { abyss } from './creatures-final.js'

const designs=[dock,station,foundry,dome,abyss]
// Width, height and depth in local rig units. The tops of tall structures
// need to clear the wave bar while the shoulders span several lanes.
const size=[
  [1.53,1.45,1.42],[1.62,1.27,1.41],
  [1.55,1.53,1.41],[1.81,1.58,1.48],
  [1.53,1.33,1.44],[1.61,1.63,1.39],
  [1.34,1.22,1.25],[1.72,1.31,1.41],
  [1.87,1.53,1.44],[1.83,1.39,1.45],[2.08,1.49,1.51],
  [1.81,1.49,1.56],[1.99,1.32,1.41],[2.1,1.61,1.51]
]

function footprint(scene) {
  const patch=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{force:{value:0},fade:{value:1}},
    vertexShader:`
      varying vec2 p;
      void main(){
        p=uv*2.-1.;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      uniform float force,fade;
      varying vec2 p;
      void main(){
        float d=length(p);
        float dust=force*(1.-smoothstep(.0,.17,abs(d-.89+.28*force)));
        float shade=(1.-smoothstep(.13,1.,d))*.59;
        gl_FragColor=vec4(mix(vec3(.025,.019,.043),vec3(.82,.63,.43),dust),fade*(shade+.31*dust));
      }`
  }))
  patch.rotation.x=-Math.PI/2
  patch.visible=false
  patch.renderOrder=-1
  scene.add(patch)
  return patch
}

// Use the same action times as the ground warnings. A cancelled action is
// removed by the simulation so it cannot leave a pending strike on the rig.
function pose(u,m,g,fall) {
  const boss=m.encounter
  u.m=m
  u.t=m.age
  u.p=m.phase
  u.step=Math.sin(m.phase)
  u.bob=Math.abs(u.step)
  u.dead=fall?sat(1-m.t/m.total):0
  u.stage=fall&&boss?0:m.stage
  u.action=fall||boss?0:m.action
  u.turn=fall&&boss?1:m.turn
  u.lunge=boss?0:ramp((3.25-m.s)/2.45)
  u.flash=fall?Math.max(0,.5-2*u.dead):boss?m.flash*.19:m.flash*m.flash*.47
  u.cold=m.frozen?.77:m.slow>0?.45:m.brittle>0?.23:0
  u.rage=m.boost>0?.57:m.enraged?.29:0
  u.yaw=Math.max(-.31,Math.min(.31,(g.hero.x-m.x)*(boss?.024:.048)))
  u.aim=u.tell=u.hit=u.beat=u.open=0
  u.side=1
  if(boss&&!fall) {
    u.beat=m.beat
    u.open=ramp(m.open*3)
    u.aim=m.aim
    u.side=Math.sign(m.aim)||-m.turn
    for(const a of m.actions){
      const until=a.at-m.beat
      if(m.beat<a.delay||until<-.65)continue
      const ready=ramp((m.beat-a.delay)/(a.at-a.delay))*ramp(3.3*(until+.31))
      const impact=pulse(until,-.055,.32)
      if(ready>u.tell||impact>u.hit) {
        u.side=Math.sign(a.x)||Math.sign(m.aim)||-m.turn
        u.aim=a.x===null?m.aim:a.x
      }
      u.tell=Math.max(u.tell,ready)
      u.hit=Math.max(u.hit,impact)
    }
  }
}

export class Creatures {
  constructor(scene) {
    this.scene=scene
    this.rigs=new Map()
    this.pose={}
    // Three assigns random UUIDs to GPU resources. Defer their creation
    // until a campaign rig is needed so seeded legacy film shots stay exact.
    const loader=new T.ImageLoader()
    this.art=[]
    this.images=[]
    this.ready=Promise.all([harbor,metro,forge,astral,well].map(async(url,c)=>{
      this.images[c]=await loader.loadAsync(url)
      if(this.art[c]) {
        this.art[c].image=this.images[c]
        this.art[c].needsUpdate=true
      }
    }))
  }
  rig(c,tile,fine,boss){
    const key=c*16+tile+(fine?8:0)
    let rig=this.rigs.get(key)
    if(!rig){
      if(!this.art[c]){
        const texture=this.art[c]=new T.Texture(this.images[c])
        texture.flipY=false
        if(this.images[c])texture.needsUpdate=true
      }
      rig=new Skeleton(this.scene,this.art[c],c,tile,designs[c][tile],fine,boss)
      this.rigs.set(key,rig)
    }
    return rig
  }
  put(m,g,fall=false) {
    const boss=m.encounter,c=m.chapter
    const tile=boss?(c===4?m.index-8:6+m.index%2):m.index
    const fine=boss||m.s<(g.fx.low||m.frozen?8:14)
    const rig=this.rig(c,tile,fine,boss)
    const u=this.pose
    pose(u,m,g,fall)
    if(boss){
      const [w,h,d]=size[m.index],mobile=sat((this.scene.scale.z-1)*3.2)
      const arrive=ramp((u.t-.26)/1.16)
      const land=pulse(u.t,1.45,.22)
      const y=-2.29*u.dead*u.dead-(1-arrive)*1.78-.26*land
      const grow=.85+.15*arrive
      const width=w*grow*(1+.034*u.tell)
      const height=h*grow*(1+.175*mobile-.048*land+.019*u.tell)
      const depth=d*(1-.121*mobile)
      if(m.type==='wrecker'){
        u.towLeft=u.towRight=null
        for(const n of g.targets)if(n.towed>0){
          if(n.x<0)u.towLeft=n
          else u.towRight=n
        }
        u.width=width
        u.depth=depth
      }
      rig.put(u,m.x,y,-m.s-u.dead,-.119*u.dead+.092*(1-arrive),u.yaw*.68,0,width,false,height,depth)
      if(!this.shadow)this.shadow=footprint(this.scene)
      const shade=this.shadow
      shade.visible=true
      shade.position.set(m.x,.036,-m.s+.89)
      shade.scale.set((m.index>=8?9.24:8.39)*width,(5.8+1.07*u.hit)*depth,1)
      shade.material.uniforms.force.value=Math.max(land,u.hit)
      shade.material.uniforms.fade.value=1-u.dead
      return
    }
    const f=u.dead,drift=fall?m.spin*f:0
    const y=(m.altitude+(m.air>0?.76*ramp(m.air*3):0))*(1-f)+f*(1.45-2.09*f)
    const scale=m.marked?1.09:1
    const yaw=u.yaw+drift*.86
    rig.put(u,m.x+drift,y,-m.s-f*1.2,-f*.92,yaw,drift*.53,scale)
    if(m.ghost){
      const echo=this.rig(c,tile,false,false)
      for(const side of [-1,1])echo.put(u,m.x+side*(1.31+.35*u.step),.033,-m.s-.52,
        -.08,yaw,side*.17,.93,true)
    }
  }
  finish(g) {
    if(this.shadow)this.shadow.visible=false
    if(g.boss&&g.boss.encounter)this.put(g.boss,g)
    const end=g.fx.finale
    if(end&&end.encounter)this.put(end,g,true)
    for(const rig of this.rigs.values())rig.finish()
    // A zero-instance draw on the briefing screen uploads the next atlas
    // and compiles the shaders before the first rank steps onto the road.
    if(g.run&&g.picks.length){
      const c=g.run.arena
      if(c===4)this.rig(c,g.run.finalist,true,true)
      else{
        for(let i=0;i<g.route.allowed.length;i++){
          this.rig(c,i,false,false)
          this.rig(c,i,true,false)
        }
        if(g.bossWave)this.rig(c,g.run.leg===3?6:7,true,true)
      }
    }
  }
}
