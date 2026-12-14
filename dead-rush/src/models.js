import frost from '../assets/frost.webp'
import volt from '../assets/volt.webp'
import phoenix from '../assets/phoenix.webp'
import eclipse from '../assets/eclipse.webp'
import tide from '../assets/tide.webp'
import chrono from '../assets/chrono.webp'
import fox from '../assets/fox.webp'
import { shadowX } from './champion-skills.js'
import guard from '../assets/guard.webp'
import { SkillVisuals } from './hero-effects.js'
import { Bosses } from './bosses.js'
import { Creatures } from './creatures.js'
import { profile } from './boss-patterns.js'
import { Mutations, isMutation } from './mutations.js'
import { RelicModels } from './relic-models.js'
import { Model, Batch } from './mesh.js'
import { Rig, infantry } from './rig.js'
import { arsenal } from './armory.js'
import { Drums } from './drums.js'
import { clamp } from './game.js'

const ink=0x121718, steel=0x393e3e, silver=0x918476, gold=0xb08857
const sides=[-1,1]
const half=Math.PI/2

function blaster(type) {
  const m=new Model()
    .add('soft',ink,0,0,.13,.208,.264,1.35)
    .add('box',steel,0,.031,.082,.226,.215,.88)
    .add('box',0x855839,0,.142,.18,.182,.049,.707)
    .add('box',0xff8718,0,.177,.15,.064,.024,.453)
    .add('tube',steel,0,.02,-.64,.169,.47,.169,half)
    .add('tube',ink,0,.02,-.86,.192,.23,.192,half)
    .add('tube',0xff8a11,0,.02,-.95,.2,.036,.2,half)
  for(let j=0;j<6;j++) m.add('box',ink,0,.144,-j*.065,.218,.057,.032)
  const col=arsenal[type].color
  if (type!=='base') {
    m.add('soft',ink,0,-.19,.49,.144,.34,.153,-.27)
    m.add('soft',steel,0,-.218,.092,.216,.404,.28,.141)
    m.add('soft',gold,0,.052,.706,.22,.32,.215)
    m.add('box',col,0,.2,.28,.153,.06,.395)
    for(const i of sides) {
      m.add('soft',silver,i*.149,.03,.123,.08,.241,.624)
      m.add('box',col,i*.189,.03,.123,.02,.092,.512)
    }
  }
  if (type==='star') {
    m.add('tube',0x982910,0,0,-.441,.438,.78,.438,half)
    for(let j=0;j<6;j++) m.add('tube',j%2?ink:col,0,0,-.317-j*.105,.457,.069,.457,half)
    m.add('tube',steel,0,0,-.942,.514,.261,.514,half)
    m.add('tube',col,0,0,-1.083,.298,.034,.298,half)
  } else if (type==='prism') {
    for(let i=-1;i<=1;i++){
      m.add('soft',0x8ba5b2,i*.181,0,-.717,.14,.26,.831)
      m.add('box',col,i*.181,.123,-.736,.068,.054,.745)
    }
  } else if (type==='storm') {
    for(let j=0;j<8;j++) m.add('tube',j%2 ? col : steel,0,0,-.258-j*.092,.375,.075,.375,half)
    for(const i of sides) m.add('spike',0xcddae8,i*.168,0,-.893,.186,.617,.186,-half)
  } else if (type==='void') {
    m.add('ball',col,0,.062,-.584,.516,.516,.516)
    for(const i of sides) {
      m.add('soft',0x402558,i*.231,0,-.463,.173,.292,1.041,0,i*.18)
      m.add('box',col,i*.231,.14,-.49,.078,.04,.906,0,i*.18)
    }
  }
  // Signature silhouettes remain readable both on the pickup and in hand.
  const band=(z,r,hue,depth=.07)=>m.add('tube',hue,0,0,z,r,depth,r,half)
  const fin=(x,y,z,w,h,d,angle=0,tint=col)=>m.add('soft',tint,x,y,z,w,h,d,0,angle)
  if (type==='frost') {
    for(const i of [-2,-1,0,1,2]) m.add('spike',i%2?0x438aaa:col,i*.093,0,-.64,.14,1.08-.16*Math.abs(i),.167,-half,0,i*.135)
  } else if (type==='swarm') {
    for(const i of sides) {
      fin(i*.176,.05,-.395,.316,.42,.76,0,0x815221)
      for(const j of sides)for(const k of sides) {
        m.add('tube',ink,i*.176+j*.072,.05+k*.091,-.773,.124,.081,.124,half)
        m.add('ball',col,i*.176+j*.072,.05+k*.091,-.815,.072,.135,.146)
      }
      fin(i*.176,.26,-.42,.14,.031,.57)
    }
  } else if (type==='saw') {
    m.add('disc',steel,0,.122,-.53,.851,.061,.851)
    m.add('disc',col,0,.165,-.53,.575,.049,.575)
    m.add('disc',ink,0,.198,-.53,.34,.039,.34)
    for(let j=0;j<12;j++){
      const a=j*Math.PI/6
      fin(Math.cos(a)*.418,.124,-.53+Math.sin(a)*.418,.13,.055,.18,-a+.59,j%2?col:silver)
    }
  } else if(type==='solar') {
    for(let j=0;j<7;j++)band(-.3-j*.118,.2+.057*j,j%2?0x7f2f1f:col,.135)
    band(-1.108,.565,ink)
    band(-1.16,.475,col)
  } else if (type==='tide') {
    for (const i of sides) {
      fin(.239*i,0,-.56,.221,.34,.85,.19*i,0x28547f)
      fin(.26*i,.179,-.566,.063,.051,.72,.19*i)
      fin(.33*i,0,-.88,.29,.371,.216,.19*i,silver)
    }
  } else if (type==='meteor') {
    for(let j=0;j<7;j++)m.add('rock',j%2?0x802514:col,.178*Math.cos(j*2.5),.12*Math.sin(j*2.5),-.167-j*.118,.391,.361,.308,.7,j)
    band(-1.01,.338,0x38322d,.19)
  } else if (type==='helix') {
    for(let j=0;j<10;j++)for(const i of sides) {
      const a=j*.521
      m.add('tube',i===1?col:0x028b59,i*.15*Math.cos(a),i*.15*Math.sin(a),-.17-j*.102,.11,.15,.11,half)
    }
  } else if (type==='venom') {
    for(const i of sides) {
      m.add('tube',col,i*.203,.02,-.33,.251,.77,.251,half)
      for (const z of [-.71,-.22,.043]) m.add('tube',ink,i*.203,.02,z,.279,.075,.279,half)
    }
  } else if (type==='orbit') {
    for(let j=0;j<3;j++)band(-.39-j*.225,.66-.071*j,j%2?steel:col,.045)
    band(-.96,.3,silver,.16)
  } else if (type==='bounce') {
    for (const i of sides) {
      fin(i*.236,0,-.53,.108,.185,1.15,i*.22,0x762355)
      fin(i*.236,.102,-.53,.09,.038,1.05,i*.22)
    }
    m.add('ball',col,0,.053,-.83,.37,.37,.37)
  } else if(type==='turret') {
    for(const i of sides) {
      fin(i*.252,0,-.241,.275,.29,.574,i*.17,0x40614a)
      m.add('tube',ink,i*.297,.037,-.641,.183,.695,.183,half)
      fin(i*.262,.162,-.322,.122,.039,.44,i*.16)
    }
  } else if(type==='cross') {
    for(const i of sides) {
      fin(0,.128,-.497,.102,.069,1.37,i*.61,silver)
      fin(0,.181,-.497,.043,.03,1.4,i*.61)
    }
  } else if (type==='lotus') {
    for(let j=0;j<8;j++){
      const a=j*Math.PI*.25
      m.add('ball',j%2?0x871e63:col,.217*Math.cos(a),.217*Math.sin(a),-.602,.133,.171,.749,0,0,a)
    }
  } else if(type==='mark') {
    band(-1.076,.168,steel,.68)
    band(-1.38,.191,col)
    fin(0,.233,-.013,.192,.169,.516,0,ink)
    fin(0,.306,-.013,.112,.056,.489)
  } else if(type==='sky') {
    for(let j=-2;j<=2;j++)fin(j*.148,.041,-.557,.113,.25,.992-.183*Math.abs(j),0,j%2?gold:col)
    band(-1.021,.367,gold)
  } else if(type==='spectrum') {
    const hues=[0xff285a,0xff8125,0xffeb22,0x33ffc2,0x44b9ff,0x8759ff,0xff76fe]
    for(let j=-3;j<=3;j++)fin(j*.094,.111,-.584,.085,.108,.954,j*-.103,hues[j+3])
  }
  return m
}
function drone() {
  const m=new Model()
  m.add('soft',ink,0,0,0,.45,.265,.64)
  m.add('soft',0x877f63,0,.086,0,.39,.19,.56)
  m.add('box',0xff870b,0,.186,0,.081,.024,.44)
  for (const i of sides) {
    m.add('box',steel,i*.31,0,.05,.36,.064,.12,0,i*.57)
    m.add('tube',ink,i*.424,.019,.14,.44,.103,.44)
    m.add('tube',0x50504c,i*.424,.082,.14,.344,.028,.344)
    m.add('tube',0xff7109,i*.424,.117,.14,.11,.046,.11)
    m.add('tube',0xff6313,i*.136,-.025,.326,.105,.03,.105,half)
  }
  return m
}
export class Cast {
  constructor(scene) {
    this.all=[]
    const make=(model,n=1)=>{
      const batch=new Batch(scene,model,n)
      this.all.push(batch)
      return batch
    }
    this.players={
      assault:new Rig(scene,'soldier'),
      frost:new Rig(scene,'soldier',{texture:frost,geometry:infantry('frost')}),
      guard:new Rig(scene,'soldier',{texture:guard,geometry:infantry('guard')}),
      volt:new Rig(scene,'soldier',{texture:volt,geometry:infantry('volt')}),
      phoenix:new Rig(scene,'soldier',{texture:phoenix,geometry:infantry('phoenix')}),
      eclipse:new Rig(scene,'soldier',{texture:eclipse,geometry:infantry('eclipse'),instances:3}),
      tide:new Rig(scene,'soldier',{texture:tide,geometry:infantry('tide')}),
      chrono:new Rig(scene,'soldier',{texture:chrono,geometry:infantry('chrono')}),
      fox:new Rig(scene,'soldier',{texture:fox,geometry:infantry('fox')})
    }
    this.skill=new SkillVisuals(scene)
    this.mob=new Rig(scene,'ghoul')
    this.boss=new Rig(scene,'boss')
    this.chiefs=new Bosses(scene)
    this.creatures=new Creatures(scene)
    this.preparedRank=0
    this.mutations=new Mutations(scene)
    this.all.push(...Object.values(this.players),this.mob,this.boss)
    this.ready=Promise.all([...this.all.map(rig=>rig.ready),this.mutations.ready,this.creatures.ready])
    this.drone=make(drone(),2)
    this.guns={}
    for(const type of Object.keys(arsenal)) this.guns[type]=make(blaster(type),2)
    this.drums=new Drums(scene)
    this.relics=new RelicModels(make)
    this.rubble=make(new Model().add('rock',0x534942,0,0,0,.74,.89,.67),90)
  }
  draw(g) {
    const h=g.hero, speed=clamp(h.strafe/15,-1,1)
    const lean=-speed*.089, stride=Math.sin(h.step)*Math.abs(speed)
    const f=h.immune>0 && Math.sin(g.time*23)>0 ? .18 : 0
    this.skill.draw(g)
    this.relics.draw(g)
    const width=g.operator==='guard'?3.67:g.operator==='frost'||g.operator==='phoenix'||g.operator==='tide'||g.operator==='fox'?3.11:3.32
    this.players[g.operator].put(h.x,0,2.94,width,stride,speed*-.075,lean,h.recoil,0,f)
    if(g.operator==='eclipse') {
      for(const side of sides) {
        const x=shadowX(h.x,side), s=1.09+.16*Math.sin(g.time*4+side)
        this.players.eclipse.put(x,s,2.21,2.48,stride,-side*.18,lean,h.recoil,5)
      }
    }
    this.guns[g.mount || 'base'].put(h.x+.385+speed*.08,2.115+.047*Math.abs(stride),-1.05+h.recoil*.084,1,1,1,h.recoil*.075,.09,lean)
    for (let i=0;i<g.level.drone;i++) {
      this.drone.put(h.x+sides[i]*1.57,1.52+.101*Math.sin(g.time*5+sides[i]),.01,1,1,1,0,0,-speed*.31)
    }
    if(g.bossWave && !g.run && this.preparedRank!==g.bossRank) {
      this.preparedRank=g.bossRank
      this.chiefs.prepare(profile(g.bossRank).form)
    }
    const {boss,fx}=g
    this.chiefs.draw(boss&&boss.encounter?null:boss,h,fx.finale&&fx.finale.encounter?null:fx.finale,g.gauntlet)
    this.drums.draw(g)
    for(const p of g.cores.shards) this.rubble.put(p.x,p.y,-p.s,1,1,1,p.age*6,p.x,p.age*11)
    this.mutations.draw(g)
    const a=g.armory.flight
    if (a) {
      const t=a.t, size=1.58-.58*t
      this.guns[a.type].put(a.x,a.y,-a.s,size,size,size,.15,1.58+4.79*t,Math.sin(t*6.28)*.46,.23)
    }
    for (const m of g.targets) {
      if (m.mount) {
        const a=Math.sin(m.age*3.4)
        const scale=1.61+m.flash*.105
        this.guns[m.type].put(m.x,1.51+a*.14,-m.s,scale,scale,scale,.068,1.67+a*.361,-.15,m.flash*.47)
      }
      if (m.pod || m.boss || isMutation(m.type)) continue
      if (m.chapter!==undefined) {
        this.creatures.put(m,g)
        continue
      }
      const tank=m.type==='tank', runner=m.type==='runner'
      const heavy=tank
      const actor=heavy?this.boss:this.mob
      const ht=tank?2.74:runner?2:2.28+.096*Math.cos(m.speed*9)
      const variant=runner?1:m.type==='spitter'?2:!heavy && m.speed<4.66*(1+g.stage*.032)?3:0
      const lift=0
      const yaw=clamp((h.x-m.x)*.044,-.36,.36)
      actor.put(m.x,m.s,ht,ht*(heavy?1.14:1.19),m.phase,yaw,Math.sin(m.phase)*.042,
        lift,variant,m.flash*m.flash*.409,m.frozen?.79:m.slow>0?.54:0,m.boost>0?.12:0,m.emerge)
    }
    for (const m of g.fx.fallen) {
      if (isMutation(m.type)) continue
      if (m.chapter!==undefined) {
        this.creatures.put(m,g,true)
        continue
      }
      if (m.type==='tank') this.boss.fall(m,2.74,3.12)
      else {
        const variant=m.type==='runner'?1:m.type==='spitter'?2:0
        const h=variant===1?2:2.28
        this.mob.fall(m,h,h*1.19,variant)
      }
    }
    this.creatures.finish(g)
    for (const batch of this.all) batch.finish()
  }
}
