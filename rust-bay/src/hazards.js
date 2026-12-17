import { STEP, TAU, MAX_MOB, angle, clamp, dist2, length2 } from './harbor.js'
import { minCount } from './numbers.js'

// Telegraphs use the same fixed target as the eventual impact. Killing a
// marksman cancels his shot, but a grenade in flight still lands.
export function mark(g,type,x,z,radius,wait,duration=0,source=null) {
  const spot = {type,x:clamp(x,-10.5,10.5),z:clamp(z,-12.8,10.4),radius,wait,duration,age:0,source}
  if (source) {
    spot.fromX=source.x
    spot.fromZ=source.z
  }
  g.hazards.push(spot)
  return spot
}

const abilityDelay = {sapper:3.26,phase:4.75,spitter:3.74,sniper:4.65,leaper:4.92,surgeon:2.8,howler:3.1,warden:3.75}

export function specialAction(g,u,distance) {
  const p=g.player
  if (u.flight) {
    const f=u.flight
    f.t=Math.min(1,f.t+STEP/f.time)
    u.air=f.arc*f.t*(1-f.t)
    u.x=f.x+(f.to.x-f.x)*f.t
    u.z=f.z+(f.to.z-f.z)*f.t
    if (f.t===1) {
      u.delay=0.45
      u.flight=null
    }
    return true
  }
  if (u.delay>0 || u.cool>0) return false
  switch(u.type) {
    case 'demolition':
      if (distance<3.1**2) {
        mark(g,'fuse',u.x,u.z,2.17,0.83,0,u)
        u.delay=1.26
        u.cool=2.2
        g.signal('fuse',u)
      }
      return false
    case 'phase': {
      if(distance<4.1**2 || distance>11**2)return false
      const x=p.x+(p.x>0?-2:2),z=p.z+(p.z>0?1.84:-1.84)
      const point=mark(g,'blink',x,z,0.927,0.871,0,u)
      if(Math.abs(point.z)<0.94)point.z=point.z<0?-0.94:0.94
      u.delay=1.26
      break
    }
    case 'sapper': {
      if(distance>10.8**2)return false
      const a=Math.atan2(p.vx,p.vz)
      for(const sign of [-1,1])mark(g,'mine',p.x+0.28*p.vx+sign*1.04*Math.cos(a),
        p.z+0.28*p.vz-sign*1.04*Math.sin(a),1.19,1.837)
      u.delay=0.371
      break
    }
    case 'glider': {
      if(distance<2.69**2 || distance>13.86**2)return false
      const to=mark(g,'pounce',p.x+0.24*p.vx,p.z+(p.z>0?1.06:-1.06),1.16,1.76,0,u)
      u.flight={x:u.x,z:u.z,to,t:0,time:1.76,arc:4.224}
      u.yaw=angle(u,to)
      u.cool=6.536
      return true
    }
    case 'spitter':
      if (distance>9.3**2) return false
      mark(g,'acid',p.x+0.18*p.vx,p.z+0.18*p.vz,1.23,1.28,2.38,u)
      u.delay=0.5
      break
    case 'sniper': {
      if (distance>13**2) return false
      const a=angle(u,p)
      const shot=mark(g,'snipe',u.x,u.z,0.47,1.34,0,u)
      shot.yaw=a
      shot.length=Math.min(19,Math.sqrt(distance)+4.1)
      u.yaw=a
      u.delay=1.67
      break
    }
    case 'leaper': {
      if (distance>8.2**2 || distance<2.1**2) return false
      const point=mark(g,'pounce',p.x+0.13*p.vx,p.z+0.13*p.vz,1.19,0.79,0,u)
      if (Math.abs(point.x)>1.9 && Math.abs(point.z)<0.81) point.z=point.z<0?-0.81:0.81
      u.flight={t:0,x:u.x,z:u.z,to:point,time:0.79,arc:8.6}
      u.yaw=angle(u,point)
      u.cool=4.92
      return true
    }
    case 'surgeon': case 'howler': case 'warden': {
      let n=0
      for (const other of g.tide.units) {
        if (other===u || other.hp<=0n || dist2(u,other)>3.6**2 || other.type==='ram') continue
        if (u.type==='surgeon') {
          if (other.hp===other.full) continue
          other.hp=minCount(other.full,other.hp+(other.full+1n)/2n)
        } else if (u.type==='warden') other.barrier=1.61
        else other.haste=2.25
        if (n++<3) g.events.push({type:'aid',x:u.x,z:u.z,toX:other.x,toZ:other.z,kind:u.type})
        if (n===12) break
      }
      if (n) g.signal('aura',u,u.type)
      else {u.cool=0.6; return false}
      break
    }
    default: return false
  }
  u.cool=abilityDelay[u.type]
  return false
}

export function onDeath(g,u) {
  for(const feeder of g.tide.units){
    if(feeder.type!=='carrion'||!feeder.hp||feeder.feeds===4||dist2(feeder,u)>3.31**2)continue
    feeder.feeds++
    feeder.full=feeder.full*3n/2n
    feeder.hp=feeder.full
    feeder.scale*=1.112
    feeder.radius*=1.074
    g.events.push({type:'aid',x:u.x,z:u.z,toX:feeder.x,toZ:feeder.z,kind:'carrion'})
  }
  if (u.type==='hive') {
    for(let i=0;i<3 && g.tide.units.length<MAX_MOB;i++){
      const a=u.yaw+i*TAU/3
      g.tide.spawn(clamp(u.x+Math.sin(a)*0.51,-10.5,10.5),
        clamp(u.z+Math.cos(a)*0.37,-12.8,10.4),0.22,'brood')
    }
    g.signal('split',u)
  } else if (u.type==='demolition') {
    // Queue the secondary blast for the next tick. No recursive chain of hit() calls.
    mark(g,'detonate',u.x,u.z,2.2,STEP).power=u.full*2n
  }
}

export function offensive(g,x,z,delay=0) {
  const rule=g.sector.rule
  if(rule==='railSweep'){
    for(const side of [-1,1])for(let i=-2;i<=2;i++){
      mark(g,'shell',x+side*1.86,z+i*2.38,1.306,delay+1.18+(i+2)*0.17)
    }
  }else if(rule==='undertow'){
    for(let i=0;i<4;i++){
      const a=i*TAU/4+0.428+g.wave*0.341
      mark(g,'ice',x+Math.cos(a)*2.53,z+Math.sin(a)*2.53,1.964,delay+1.421,3.416)
    }
  }else if(rule==='radiance'){
    for(let i=1;i<8;i++){
      const a=TAU*i/8+(g.wave%2?0:Math.PI)
      mark(g,'fire',x+3.23*Math.cos(a),z+3.23*Math.sin(a),1.32,delay+0.91+i*0.163,2.47)
    }
  }else{
    const across=mark(g,'snipe',-10.5,z,0.732,delay+1.537)
    across.yaw=Math.PI/2
    across.length=21
    const along=mark(g,'snipe',x,-12.8,0.732,delay+1.537)
    along.yaw=0
    along.length=23.22
  }
}

function launchField(g,rule) {
  const p=g.player
  const x=p.x+p.vx*0.22, z=p.z+p.vz*0.22
  if(g.sector.landmark && rule===g.sector.rule){
    offensive(g,x,z)
    g.signal('offensive',p)
    return
  }
  const line=rule==='bombardment'||rule==='squall'
  if (line) {
    const cross=(g.wave+g.index)%2===0
    for(let i=-2;i<=2;i++) mark(g,rule==='squall'?'lightning':'shell',
      x+(cross?2.27*i:0),z+(cross?0:2.27*i),1.29,1.41+i*0.157)
    g.signal('airRaid',p)
  } else if (rule==='miasma') {
    mark(g,'acid',x,z,1.73,1.33,2.63)
  } else if (rule==='whiteout'||(rule==='hail'&&g.wave%2===0)) {
    mark(g,'ice',x,z,1.88,1.28,3.65)
  } else if (rule==='eruption'||rule==='furnace'||rule==='hail') {
    mark(g,'fire',x,z,1.54,1.39,2.14)
  }
}

function resolve(g,h) {
  const p=g.player
  if (h.type==='blink'){
    h.source.x=h.x
    h.source.z=h.z
    h.source.delay=0.31
    g.signal('blink',h)
    return
  }
  if (h.type==='snipe') {
    const dx=p.x-h.x,dz=p.z-h.z
    const distance=clamp(Math.sin(h.yaw)*dx+Math.cos(h.yaw)*dz,0,h.length)
    if (length2(dx-Math.sin(h.yaw)*distance,dz-Math.cos(h.yaw)*distance)<h.radius**2) g.hurt(h,2)
    g.events.push({type:'snipe',x:h.x,z:h.z,yaw:h.yaw,length:h.length})
    return
  }
  if (h.type==='detonate' || h.type==='friendly') {
    for(const u of g.tide.units) {
      if(u.hp>0n && dist2(h,u)<h.radius**2) g.hit(u,h.power,angle(h,u))
    }
    if(h.type==='detonate') g.signal('explosion',h,h.radius)
    return
  }
  const inside=dist2(p,h)<h.radius**2
  if (h.type==='fuse') {
    if (inside) g.hurt(h,3)
    g.hit(h.source,h.source.hp,h.source.yaw)
    return
  }
  if (inside && h.type!=='ice') g.hurt(h,h.type==='shell'?2:1)
  if (h.type==='lightning') g.signal('lightning',h,h.radius)
  else g.signal(h.type==='pounce'?'skid':'fieldHit',h,h.type)
}

export function stepHazards(g) {
  g.hazardClock-=STEP
  if (g.hazardClock<=0 && !g.boss) {
    const special=g.sector.second && g.wave%2 ? g.sector.second : g.sector.rule
    launchField(g,special)
    g.hazardClock=7.73-g.sector.difficulty*1.28
  }
  const list=g.hazards
  let write=0
  const end=list.length
  for(let i=0;i<end;i++) {
    const h=list[i]
    if(h.type==='gravity'){
      h.age+=STEP
      if(h.age>=h.duration)continue
      for(const u of g.tide.units){
        if(!u.hp||u.flight||u.type==='ram'||dist2(h,u)>h.radius*h.radius)continue
        u.vx+=(h.x-u.x)*STEP*24
        u.vz+=(h.z-u.z)*STEP*24
      }
      list[write++]=h
      continue
    }
    if(h.source && h.source.hp<=0n && h.type!=='acid') continue
    const previous=h.age
    h.age+=STEP
    const t=h.age-h.wait
    if(t>=0 && previous<h.wait) resolve(g,h)
    if(t>=h.duration) continue
    if(t>0 && h.type==='friendly' && Math.floor(t*4)>Math.floor((previous-h.wait)*4)) resolve(g,h)
    if(t>=0 && dist2(h,g.player)<h.radius**2) {
      if(h.type==='acid'||h.type==='fire') g.hurt(h,1)
      if(h.type==='ice') g.slow=0.36
    }
    list[write++]=h
  }
  for(let i=end;i<list.length;i++) list[write++]=list[i]
  list.length=write
}
