import { fieldText } from './copy.js'
import { Batch,Model } from './mesh.js'
import { centers,lane,gateDepth } from './gates.js'
import { arc } from './divine-magic.js'
import { ringDepth, ringOffset } from './combat-range.js'
import { magnetAngle } from './horde.js'

const steel=0x475468,iron=0x242b34,brass=0xc99255,silver=0xabb8bb
const tau=Math.PI*2,palette=[0xffb346,0x5dffda,0x6addff,0xc9a2ff]
const half=Math.PI*.5
const sides=[-1,1]
const amber=0xffb745,cyan=0x77ebff,pearl=0xfff3c7,violet=0xc8a7ff

// Four physical targets share the same hit protocol. Their machinery stays
// on the lane even when the camera pulls back for a guardian.
function device(i){
  const m=new Model()
  const c=palette[i]
  m.add('disc',iron,0,-.6,0,1.67,.2,1.13)
  if(i===0){
    m.add('tube',brass,0,.07,0,.82,1.67,.82,0,0,half)
    for(let j=-3;j<=3;j++)m.add('tube',j%2?0xbc7736:0x573c24,j*.14,.07,0,.98,.125,.98,0,0,half)
    for(const d of sides){
      m.add('tube',iron,.59*d,.07,0,1.24,.14,1.24,0,0,half)
      m.add('box',brass,.72*d,-.13,.1,.17,1.12,.5)
      for(let j=0;j<5;j++)m.add('box',j%2?iron:c,.72*d,-.48+j*.2,.37,.17,.15,.046,0,0,.38)
    }
  }else if(i===1){
    m.add('disc',steel,0,.13,0,1.46,.45,1.46,half)
    m.add('disc',0x0d1c28,0,.13,.24,1.28,.09,1.28,half)
    for(let j=0;j<6;j++){
      const a=j*tau/6
      m.add('soft',c,Math.cos(a)*.36,.13+Math.sin(a)*.36,.32,.49,.13,.14,0,0,a+.55)
    }
    m.add('ball',brass,0,.13,.41,.31,.31,.19)
    for(const d of sides)m.add('tube',silver,d*.64,-.1,-.08,.29,1.14,.29)
  }else if(i===2){
    m.add('tube',0x388ec4,0,.13,0,.97,1.48,.97)
    for(const d of sides){
      m.add('disc',silver,0,.13+d*.58,0,1.17,.17,1.17)
      m.add('disc',brass,0,.13+d*.72,0,.95,.14,.95)
      m.add('tube',iron,d*.47,.14,.22,.12,1.34,.12)
    }
    m.add('box',c,0,.13,.49,.23,.82,.08)
    m.add('tube',steel,0,1,0,.41,.26,.41)
  }else{
    m.add('rock',0x4d6aaf,0,.18,0,.77,1.69,.77)
    for(let j=0;j<8;j++){
      const a=j*tau/8
      m.add('box',brass,Math.cos(a)*.66,.19+Math.sin(a)*.66,.07,.12,.52,.11,0,0,a)
      m.add('rock',c,Math.cos(a)*.77,.19+Math.sin(a)*.77,.12,.12,.26,.12,0,0,a-half)
    }
  }
  return m
}
function beacon(){
  const m=new Model().add('rock',0xffd374,0,0,0,.64,1.54,.64)
  for(let i=0;i<8;i++){
    const a=i*tau/8
    m.add('soft',i%2?brass:0xaff7fa,.79*Math.cos(a),.79*Math.sin(a),0,.21,.59,.19,0,0,a)
  }
  return m
}
function post(){
  const m=new Model()
  m.add('soft',steel,0,0,0,.71,.49,.84).add('soft',iron,0,.18,0,.54,.27,.49)
  m.add('box',0xffd489,0,0,.422,.41,.16,.07)
  for(const d of sides){
    m.add('box',brass,.54*d,0,0,.65,.14,.17,0,0,d*.26)
    m.add('tube',iron,.82*d,.15,0,.73,.26,.73)
    m.add('disc',0x69f8c0,.82*d,.31,0,.53,.068,.53)
    m.add('tube',silver,d*.29,-.19,-.44,.136,.77,.136,half)
  }
  return m
}

export class Relays {
  constructor(scene){
    this.anchors=palette.map((_,i)=>new Batch(scene,device(i),3))
    this.weak=new Batch(scene,beacon(),3)
    this.post=new Batch(scene,post(),4)
    this.batches=[...this.anchors,this.weak,this.post]
  }
  draw(g,l){
    const q=g.route, f=g.flow, t=g.time
    if(g.run||g.exercise)for(const n of q.nodes){
      if(n.hp<=0)continue
      const {x,s,age}=n,weak=n.kind==='weak'
      const c=weak?0xffdd76:palette[q.index],u=.66+.23*Math.sin(t*4)
      const y=weak?1.27+.14*Math.sin(t*2):.75
      if(weak){
        this.weak.put(x,y,-s,1,1,1,.11,.27*Math.sin(t*3),age*.51,n.flash*8,0,0)
        if(g.boss&&n.key!=='decoy'){
          const h=g.boss.last?4.68:g.boss.elite?2.66:3.7
          l.trail(g.boss.x,h,g.boss.s,x,y,s,.13,c,.63)
        }
      }else{
        const size=s<gateDepth ? .83 : 1
        this.anchors[q.index].put(x,y,-s,size,size,size,0,.28*Math.sin(age*2),0,n.flash*8)
      }
      l.light(x,s,1.92,1.51,c,u*.63)
      l.wave(x,s,1.5,c,u)
      l.star(x,y,s-.57,1.25,.33,c,u)
      const solid=n.key!=='decoy'
      for(const d of sides)arc(l,x,y,s,1.06,age*.49+(d===1?0:Math.PI),.087,c,u,half,13,solid?Math.PI:2.14)
      if(n.flash)l.star(x,y,s-.75,.82,1.64,0xffedcc,n.flash*9)
    }
    if(f.id==='sentry'){
      const float=p=>{
        const x=p.x,y=2.07+.17*Math.sin(3.2*t+p.k),s=p.s,k=p===f.state.wing
        this.post.put(x,y,-s,1,1,1,.076,Math.sin(t+p.k)*.19,Math.sin(t*2+x)*.1,0,p.rescue?.65:0,k?.8:0)
        for(const d of sides)l.trail(x+.82*d,y-.48,s,x+.82*d,y,s,.15,k?0xff6c86:0x57ffd2,.91)
        l.wave(x,s,.93,k?0xff6985:0x69ffbb,.5)
      }
      for(const p of f.state.posts)float(p)
      if(f.until('wing'))float(f.state.wing)
    }else if(f.id==='hangar'&&(g.activeSkill||f.state.supportUntil>t)&&f.state.hangar!==undefined){
      for(const d of sides)this.post.put(f.state.hangar+d*.91,2.41+.25*Math.sin(t*6),-4.1)
    }
    for(const batch of this.batches)batch.finish()
  }
}

function dashes(l,x,s,tx,ts,c,strength,count=6) {
  const dx=(tx-x)/count,ds=(ts-s)/count
  for(let j=0;j<count;j++)l.line(x+dx*j,.117,s+ds*j,x+dx*(j+.58),.117,s+ds*(j+.58),.081,c,strength)
}

// Only the brightest star in a sequence accepts a shot. Reading the same
// three references as crossNodes also keeps the number of light strips bounded.
function starPaths(q,b,l,low) {
  for(const m of q.stars){
    if(!m||m.hp<=0)continue
    let x=m.x,s=m.s
    for(let i=m.stage;i<m.path.length;i++){
      const p=m.path[i],active=i===m.stage,c=active?(m.pins>=2?cyan:pearl):violet
      if(!low)dashes(l,x,s,p.x,p.s,c,active?.61:.31,4)
      if(active){
        l.wave(p.x,p.s,1.01,c,.89)
        b.add(7,p.x,.17,p.s,1.16,1.16,.78,c,.86)
        for(const d of sides)l.star(p.x+.44*d,.16,p.s+.51,.18,.19,cyan,m.pins>=(d<0?1:2)?1:.17)
      }else if(!low)l.star(p.x,.15,p.s,.31,.31,c,.53,.78)
      x=p.x;s=p.s
    }
  }
}

function telegraphs(g,b,l,low){
  const q=g.route,t=g.time
  if(q.flankX){
    const side=Math.sign(q.flankX),x=side*6.71
    const s=q.index===0&&q.leg<4?13:15
    if(q.index===0){
      // Chase the gust down the three nearest pennants on the threatened side.
      const gust=(q.ambushes[q.flank]-g.waveTime)*2/1.35
      for(let j=0;j<3;j++){
        const z=1.5+j*10+(side<0?5:0)
        const u=Math.max(0,1-Math.abs(gust-j))
        l.star(side*7.37,2.21,z,.87,.98,amber,u)
        l.trail(side*7.37,2.17,z,side*8.24,1.84,z-.59,.18,amber,u*.83)
      }
    }
    for(let j=0;j<3;j++){
      const u=(t*1.37+j/3)%1
      for(const v of sides)l.line(x-1.71*side*u,.13,s+.49*v,x-side*(1.71*u+.41),.13,s,.099,amber,1-u*.51)
    }
  }
  if(q.index===3)starPaths(q,b,l,low)
  for(const a of g.danger){
    const m=a.origin,x=a.x,k=1-a.time/a.total
    if(a.owner||a.inferno)continue
    if(!m){
      if(q.index===0){
        for(const d of sides)l.line(d*6.71,3.82,8,x+d*1.36,.21+2.7*(1-k),1.67,.113,pearl,.83)
      }else if(q.index===1){
        const s=18-17*k
        for(let j=0;j<3;j++)l.wave(x,s+j*.81,2.036,cyan,.84,.65)
      }else if(q.index===3){
        l.wave(x,1.46,1.02+1.33*(1-k),violet,.86)
        l.trail(x+2.1*(1-k),7*(1-k)+1.27,2.23,x,6.1*(1-k)+.29,1.46,.32,violet,.88)
      }
    }else if(m.type==='eels'){
      dashes(l,m.origin,m.s+1.41,x,1.24,cyan,.88,low?4:9)
      for(const d of sides)l.line(x+d*.53,.12,2.27,x,.12,1.21,.097,cyan,.88)
      l.wave(x,1.21,a.r,cyan,.77)
      l.trail(m.x,m.altitude+.55,m.s,x,.17,1.2,.127,cyan,k*.84)
    }else if(m.type==='diver'){
      dashes(l,x,m.s,x,.45,pearl,.91)
      const f=Math.min(1,k*4.5,(1-k)*5.)
      l.trail(m.x,1.13,m.s,x,.14,.61+(m.s-.61)*(1-f),.148,amber,.84)
      l.wave(x,.57,1.134,amber,.84)
    }else if(m.type==='spinner'){
      const s=m.s*(1-k)+.57
      for(let j=-1;j<=1;j++){
        const xx=m.x+(x+.992*j-m.x)*k
        l.trail(xx-m.turn*.32,.93,s+1.06,xx,.42,s,.177,amber,.94)
        l.star(xx,.42,s,.27,.36,pearl,.9)
      }
      if(a===g.danger[0])for(const d of sides){
        const safe=centers[m.gap]+1.76*d
        l.line(safe,.12,.31,safe,.12,7.65,.095,pearl,.81)
      }
    }else if(m.type==='monolith'||m.type==='astronomer'){
      const h=(m.type==='monolith'?5.04:7.74)*(1-k*k)+.41
      const s=m.type==='astronomer'&&m.stage===4?3.56:1.46
      b.add(0,x,.047,s,a.r*2.2,a.r*(3.25-1.93*k),0,0x13082a,.87)
      b.add(11,x,h,s,.86,1.29,.28,violet,.87)
      l.wave(x,s,a.r,violet,.95)
      l.trail(x+.51,h+1.85,s+.5,x,h,s,.339,violet,.84)
      if(m.type==='astronomer'&&!low)for(let j=0;j<5;j++){
        const f=j*1.257+t*4,dx=.37*Math.cos(f),ds=.37*Math.sin(f)
        l.trail(x+dx,h+.66+ds,s+ds,x+dx*.7,h+ds,s+ds,.12,pearl,.82)
      }
    }
  }
}

function signal(m,t,b,l,low){
  const {x,s,stage,action}=m
  switch(m.type){
    case 'hanger':
      if(stage===1){
        l.wave(x,8,.61+action*.76,amber,.81)
        l.light(x,8,.94,1.11,amber,.35)
        if(!low)l.trail(x,.27,8,x,m.altitude+.79,s,.048,pearl,.54)
      }
      break
    case 'gatekeeper':
      if(stage===1&&m.gate.cut>0) {
        for(const d of sides)l.line(x,.97,s-.48,x+d*.75,1.82,s-.48,.16,amber,.93)
        l.star(x,1.22,s-.61,.72,.41,amber,.96)
      }
      break
    case 'reflection':
      if(m.ghost){
        l.wave(x,s,.71+.31*(t*2%1),cyan,.69)
        for(const d of sides)l.line(x+d*.286,.073,s-.52,x,.073,s-.98,.083,pearl,.91)
        l.line(x-.286,.073,s-.52,x+.286,.073,s-.52,.083,pearl,.91)
      }
      break
    case 'stevedore':
      if(action>0)l.wave(x,s,1.25-action*1.93,amber,.68)
      break
    case 'crab':
      if(m.armor>0&&action<.19){
        const outer=x+m.turn*1.77
        l.line(x,.21,s,outer,.21,s,.083,amber,.72)
        if(!low)l.trail(outer,.13,s+2.2,outer,.13,s,.109,amber,.41)
      }
      break
    case 'wheel':
      if(stage===1&&!low){
        const side=5.86*m.turn
        l.trail(x,.124,s,side,.124,s-Math.abs(side-x)*m.speed*.221,.078,amber,.76)
      }
      break
    case 'pelican':
      if(stage===1){
        const pulse=Math.max(0,1-Math.abs(action%.8-.31)*3.87)
        l.star(x,m.altitude+.78,s-.86,.63,.61,0xff4128,pulse)
        if(action<.81)l.wave(m.target,8,.93,amber,.81)
      }
      break
    case 'umbrella':
      if(stage===1)l.wave(x,s,.54+action,cyan,.78)
      break
    case 'bat':
      if(action>0){
        l.wave(m.target,2.1,1.25,cyan,.78)
        l.trail(x,m.altitude+.41,s,m.target,.16,2.1,.089,cyan,.64)
      }
      break
    case 'luggage':
      if(!stage)l.star(x,.98,s-.56,.24,.24,amber,.83)
      break
    case 'rhino':
      if(!low&&stage===1&&action<.57)for(const d of sides)
        b.add(8,x+.683*d,1.25+(.57-action)*2,s,1.27,1.86,t,0xd5f7ff,.61)
      break
    case 'mold':
      if(stage)l.line(x-.77,.95,s-.14,x+.77,.95,s-.14,.061,amber,.71)
      break
    case 'magnet':
      if(m.armor>0){
        const p=magnetAngle(m),gap=Math.cos(p)
        l.star(x+gap,1.44+.93*Math.sin(p),s-.23,.29,.39,pearl,.92)
        if(Math.abs(gap)<.34)l.wave(x,s,1.06,pearl,.72)
      }
      if(action>0&&!low)l.wave(x,s,2.6+.52*Math.sin(t*4),0xff9535,.52)
      break
    case 'jelly':
      if(action>0&&!low)l.wave(x,s,2.6+.52*Math.sin(t*4),0xb6b7ff,.52)
      break
    case 'hourglass':
      if((stage===1||stage===2)&&action>0){
        l.wave(m.origin,m.back,.79,violet,.65)
        if(!low)l.trail(x,.11,s,m.origin,.11,m.back,.075,violet,.54)
      }
      break
    case 'binary':
      if(m.together)l.star(x,1.51,s-.722,.54,.84,pearl,.89,.78)
      else if(m.shells&&!low)l.wave(x,s,m.shells===2?1.12:.81,violet,.48)
      break
    case 'monolith':
      if(stage===1&&action>0)l.star(x,.45,s-.37,.73,.58,amber,.91)
  }
}

export function zoneLight(g,b,l,low){
  const t=g.time,q=g.route
  if((g.run||g.exercise)&&!g.boss)telegraphs(g,b,l,low)
  if(g.run||g.exercise)for(const z of q.zones){
    const {x,s,r,color:c,kind}=z,fade=Math.min(1,z.life*3)
    if(kind==='road'){
      for(const d of sides)l.line(x+1.98*d,.14,.1,x+1.98*d,.14,24,.135,c,.84*fade)
      l.light(x,s,2.05,13,c,.24*fade)
      if(q.index===0){
        for(let j=0;j<3;j++)l.line(x-2,.18+j*.57,14,x+2,.18+j*.57,14,.15,0xffb546,.8*fade)
      }else if(q.index===1){
        for(let j=0;j<4;j++)l.wave(x,(t*7+j*6)%24,2,c,.56*fade,.5)
      }else if(q.index===2){
        for(let j=0;j<12;j++)b.add(8,x+Math.sin(j*11+t)*1.25,(j*.376+t)%2,1+j*2,2.7,2.6,j+t,c,fade*.27)
      }else{
        for(let j=0;j<18;j++)l.star(x+Math.sin(j*4.17)*1.6,(t+j*.87)%3,j*1.34,.3,.55,0xbc8cff,fade,j)
      }
    }else if(kind==='trace'){
      dashes(l,x,s,x,s+14,c,.78*fade,7)
      if(z.life>z.extra)l.wave(x,s,r,c,.9*fade)
    }else if(kind==='trough'){
      for(const d of sides){
        const xx=x+1.79*d
        l.line(xx,.099,1,xx,.099,22,.17,c,.62*fade)
        if(!low)for(let j=0;j<5;j++){
          const z=22-(t*5.4+j*4.)%21
          l.trail(xx,.15,z+1,xx,.15,z,.128,pearl,.75*fade)
        }
      }
    }else if(kind==='melt'||kind==='slag'){
      l.light(x,s,r,r,c,.84*fade)
      for(let j=0;j<6;j++){
        const a=j*2.41,u=.5+.32*Math.sin(j*17.2)
        if(kind==='melt')l.fire(x+Math.cos(a)*r*u,.37,s+Math.sin(a)*u,.51,1.22,j+t,c,fade*.88)
        else l.star(x+Math.cos(a)*r*u,.23,s+Math.sin(a)*u,.63,.35,c,fade,a)
      }
    }else if(kind==='silk'){
      for(let j=0;j<6;j++)l.line(x-r,.15,s*.45+j*1.41,x+r,.15,s*.73+j*1.35,.083,c,fade)
    }else if(kind==='skip'){
      for(let j=0;j<10;j++)l.line(x,.23,j*1.37,x,.23,j*1.37+.81,.13,c,.87*fade)
    }else{
      l.light(x,s,r,8,c,.43*fade)
      for(let j=0;j<8;j++)l.fire(x+Math.sin(j+t)*1.43,.42,2+j*1.4,.68,1.23,t+j,c,fade*.6)
    }
  }
  let detail=low?14:45
  for(const m of g.targets){
    if(m.pod||m.s<0||m.s>24||m.hp<=0)continue
    if(m.burning){
      for(let j=0;j<m.burning;j++)l.fire(m.x+Math.sin(j*2.17+t)*m.r,.8+(.55*j),m.s,.87,1.79,t+j,0xff4f14,.72)
    }
    if(m.beacon>t||m.weakUntil>t){
      const y=m.boss?3.6:1.7
      b.add(10,m.x,y,m.s-.81,2.3,2.3,-t*3,m.beacon>t?0xa7ff48:0xff4421,.82)
    }
    if(m.encounter||m.chapter===undefined)continue
    if(m.brittle>0)l.wave(m.x,m.s,m.r+.3,0x64cfff,.77)
    if(m.air>0)l.trail(m.x,.12,m.s,m.x,1.78,m.s,.19,0xb399ff,.8)
    if(m.link&&m.link.hp>0)l.line(m.x,1,m.s,m.link.x,1,m.link.s,.15,0xffc33b,.94)
    if(m.frozen||m.stopped||m.halt>0)l.wave(m.x,m.s,m.r+.13,0x78f3ff,.65)
    if(m.ghost||m.type==='gatekeeper'||m.type==='hanger'||detail-- > 0)signal(m,t,b,l,low)
  }
}

function diamond(c,x,y,r){
  c.beginPath()
  c.moveTo(x,y-r);c.lineTo(x+r,y);c.lineTo(x,y+r);c.lineTo(x-r,y)
  c.closePath()
}
export function relayLabels(v,g){
  const c=v.ctx,u=v.unit,road=g.route
  if(!g.run&&!g.exercise)return
  if(!g.boss&&road.index===3)for(const z of road.zones){
    if(z.kind!=='trace'||z.life<=z.extra)continue
    const rim=z.x>0?-1.08:1.08
    const x=v.px(z.x+rim,z.s,.18),y=v.py(z.s,.18)
    const lit=z.owner.stage===z.order+2
    c.save()
    c.fillStyle='#150d30e8'
    c.strokeStyle=lit?'#ffda78':'#ceaeff'
    c.lineWidth=1.5*u
    c.beginPath();c.arc(x,y,12*u,0,tau);c.fill();c.stroke()
    v.text(String(z.order),x,y+u,16*u,c.strokeStyle,true)
    c.restore()
  }
  for(const a of road.nodes){
    if(a.hp<=0)continue
    const x=v.px(a.x,a.s,1.1),y=v.py(a.s,1.1)
    const weak=a.kind==='weak', fake=a.key==='decoy'
    const near=a.s<gateDepth
    const r=v.scale(a.s,1.1)*(!weak&&near ? .77 : 1.22)
    const color=fake?'#abbac2':weak?'#ffdb70':'#78fff2'
    const size=Math.min(16*u,v.w*.032),w=Math.max(4.75*size,Math.min(r*3,6.7*size))
    // The target marker sits below a weak point and above a far device,
    // avoiding the glass gate in the middle of the field.
    const crowded=!near&&g.targets.some(m=>m.pod&&!m.core&&m.hp>0&&lane(m.x)===lane(a.x))
    const ty=y+(near||crowded?1:-1)*(r+size*.78)
    c.save()
    c.lineWidth=1.7*u
    c.strokeStyle=color
    if(fake)c.setLineDash([5,4])
    diamond(c,x,y,r);c.stroke()
    c.setLineDash([])
    c.fillStyle='#041421ed'
    c.beginPath();c.roundRect(x-w*.5,ty-size*.72,w,size*1.69,4*u);c.fill()
    c.fillStyle=color
    c.fillRect(x-w*.5,ty+size*.67,w*(1-a.hp/a.max),size*.29)
    if(!weak){
      c.fillStyle=a.life<1.4?'#ffb34d':'#489dad'
      c.fillRect(x-w*.46,ty-size*.72,w*.92*a.life/(a.life+a.age),1.72*u)
    }
    v.text(a.name+' '+a.hp,x,ty,size,color,true)
    c.restore()
  }
  if(g.flow.id==='circuit')for(const k of [0,2]){
    if(!g.cores.slotsHidden&&g.cores.slots[k/2])continue
    const x=v.px(Math.sign(k-1)*ringOffset,ringDepth,1.1),y=v.py(ringDepth,1.1)
    const a=g.flow.state.start,lit=a&&a.k===k&&a.until>g.time
    c.strokeStyle=lit?'#ffdd66':'#5ff3ff';c.lineWidth=u*2
    diamond(c,x,y,21*u);c.stroke()
    v.text(lit?fieldText.connected:fieldText.grid,x,y,13*u,c.strokeStyle,true)
  }
}
