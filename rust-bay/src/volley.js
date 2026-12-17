import { STEP, FIRE_TEAMS, angle, clamp, dist2, length2, turn } from './harbor.js'
import { fraction, maxCount } from './numbers.js'
import { arms, emplacements } from './arsenal.js'
import { mark } from './hazards.js'

export function heldWeapon(g,m) {
  if (m.captain || !(m.slot%2) || g.armory.length<2) return g.weapon
  return g.armory[(m.slot>>1)%g.armory.length]
}

function chooseTarget(g,origin,range,support) {
  if (g.crate.hp>0n && dist2(origin,g.crate)<range*range) return g.crate
  let best=range*range, target=null
  const boss=g.boss
  if (boss && boss.hp>0n && boss.phase!=='leap') {
    const d=dist2(origin,boss)
    if (d<best) {
      best=d*(support ? 0.49 : 0.24)
      target=boss
    }
  }
  if (!support) {
    for(const box of g.boxes) {
      if (!box.hp || box.falling>0) continue
      const distance=dist2(g.player,box)
      const near=box.at ? distance<4.28**2 : g.player.z<0.46 && distance<6.88**2
      if (!near) continue
      const priority=dist2(origin,box)*(distance<4.5**2 ? 0.17:0.69)
      if (priority<best) {
        best=priority
        target=box
      }
    }
  }
  for(const u of g.tide.units) {
    if (!u.hp || u.air>1.1) continue
    const d=dist2(origin,u)
    if (d>=range*range) continue
    const priority=u.special ? d*(u.type==='sniper'||u.type==='spitter'?0.36:0.74) : d
    if(priority<best) {
      best=priority
      target=u
    }
  }
  return target
}

export function aimHeight(target) {
  if (target.type==='boss') return 2.85+target.y
  if (target.total) return target.type==='crate' ? 0.42+fraction(target.hp,target.total)*0.462 :
    0.56+fraction(target.hp,target.total)*(target.at?0.55:1.26)
  return target.air + (target.type==='hound' || target.type==='brood'?0.54:1.13)*target.scale
}

function emit(g,source,target,gun,kind,height,weight,reach,side) {
  const spec=arms[gun]
  const yaw=angle(source,target)
  const dx=Math.sin(yaw), dz=Math.cos(yaw)
  const distance=Math.sqrt(dist2(source,target))
  const barrel=Math.min(reach,Math.max(0,distance-target.radius-0.015))
  const x=source.x+dx*barrel+dz*side,z=source.z+dz*barrel-dx*side
  const center=Math.atan2(target.x-x,target.z-z)
  const speed=spec.speed || 35, pellets=spec.count || 1
  for(let i=0;i<pellets;i++) {
    const spread=pellets>1 ? (i-0.5*(pellets-1))*spec.spread : 0
    const direction=center+spread
    const shot={
      x,y:height,z,vx:Math.sin(direction)*speed,vz:Math.cos(direction)*speed,yaw:direction,
      vy:(aimHeight(target)-height)*speed/Math.max(1,distance-barrel),age:0,
      box:target.total?target:null,type:kind,gun,power:weight*spec.power,pierce:spec.pierce,visited:[],back:false
    }
    if(spec.lob)shot.flight={x,y:height,z,tx:target.x,tz:target.z,time:0.194+Math.min(0.51,distance*0.04)}
    g.shots.push(shot)
    if (i===Math.floor(pellets/2)) {
      g.events.push({type:'shot',x:source.x+dx*reach+dz*side,y:height,z:source.z+dz*reach-dx*side,
        yaw,kind,gun,shot})
    }
  }
  source.yaw=yaw
  source.recoil=1
}

export function fireVolley(g) {
  // A compact platoon fires one weighted projectile per pull. Quotient and
  // remainder conserve every soldier even above 2^53 and on uneven divisions.
  const teams=Math.min(g.crew.length,FIRE_TEAMS)
  const base=g.troops/BigInt(teams), extra=Number(g.troops%BigInt(teams))
  const lead=chooseTarget(g,g.player,11.46,false)
  for (const m of g.crew) {
    m.recoil=Math.max(0,m.recoil-STEP*12)
    if (!lead) continue
    const yaw=angle(m,lead)
    m.yaw=turn(m.yaw,yaw,STEP*14)
    m.pitch=turn(m.pitch,clamp(Math.atan2(1.47-aimHeight(lead),Math.max(1.42,Math.sqrt(dist2(lead,m)))),-0.31,0.27),0.066)
  }
  for(let i=0;i<teams;i++){
    if (i>=g.fireSlots.length) g.fireSlots.push({cool:i%8,cursor:0})
    const slot=g.fireSlots[i]
    if(slot.cool>0) slot.cool--
    if (slot.cool || !lead || g.pickup>0) continue
    const count=Math.floor((g.crew.length-1-i)/teams)+1
    const m=g.crew[i+(slot.cursor%count)*teams]
    if(m.spawn>0.18) continue
    const aim=m.captain ? lead:chooseTarget(g,m,11.64,false)||lead
    const yaw=angle(m,aim)
    if(Math.cos(m.yaw-yaw)<0.62 && aim!==lead) {
      // Keep the formation looking downrange if a second target is behind it.
      if(Math.cos(m.yaw-angle(m,lead))<0.78) continue
    }
    const target=Math.cos(m.yaw-yaw)<0.62 ? lead : aim
    const gun=heldWeapon(g,m), spec=arms[gun]
    const weight=(base+(i<extra?1n:0n))*g.power
    const height=1.48-Math.sin(m.pitch)*spec.length
    emit(g,m,target,gun,gun==='pistol'?'light':gun==='frost'?'ice':'pulse',
      height,weight,spec.length,gun==='pistol'?-0.041:-0.141)
    slot.cool=spec.cadence
    slot.cursor++
  }
  for(const pad of g.pads){
    if(!pad.level || pad.build>0.46) continue
    const gun=pad.turret, spec=emplacements[gun.type]
    gun.recoil=Math.max(0,gun.recoil-STEP*8.8)
    gun.spin=(gun.spin+(0.4+gun.recoil*25)*STEP)%(Math.PI*2)
    gun.cooldown=Math.max(0,gun.cooldown-1)
    const target=chooseTarget(g,gun,13.92,true)
    if(!target) continue
    gun.yaw=turn(gun.yaw,angle(gun,target),STEP*7.5)
    if(gun.cooldown===0 && Math.cos(gun.yaw-angle(gun,target))>0.953){
      gun.side*=-1
      emit(g,gun,target,spec.gun,'tower',spec.height+(spec.lift || 0),gun.weight*spec.power,spec.reach,spec.spread*gun.side)
      gun.cooldown=spec.cadence
    }
  }
  if(g.drone) {
    const d=g.drone
    d.cooldown--
    d.recoil=Math.max(0,d.recoil-STEP*8)
    if(d.cooldown<=0) {
      const target=chooseTarget(g,d,12.5,true)
      if (target) {
        emit(g,d,target,'plasma','drone',1.76,maxCount(1n,g.troops*g.power/7n),1.21,0)
        d.cooldown=11
      }
    }
  }
}

// Ballistic rounds keep their original impact point. A moving target can
// dodge a shell and the shell never hits someone it is flying over.
function arcShell(g,s) {
  const f=s.flight
  s.age+=STEP
  const t=Math.min(1,s.age/f.time)
  s.x=f.x+(f.tx-f.x)*t
  s.z=f.z+(f.tz-f.z)*t
  s.y=f.y*(1-t)+t*0.52+11*t*(1-t)
  s.vy=(0.52-f.y+11*(1-2*t))/f.time
  if(t<1)return true
  const r=arms[s.gun].lob
  g.events.push({type:'explosion',x:s.x,z:s.z,value:r,gun:s.gun})
  if(s.box && s.box.hp)g.hit(s.box,s.power,s.yaw,s.gun)
  for(const u of g.tide.units){
    if(u.hp && u.air<1.1 && dist2(s,u)<r*r)g.hit(u,s.power,angle(s,u),s.gun)
  }
  if(g.boss && g.boss.phase!=='leap' && dist2(s,g.boss)<(r+g.boss.radius)**2)g.hit(g.boss,s.power,s.yaw,s.gun)
  return false
}

function bounce(g,s,at){
  let next=null,range=4.58**2
  for(const u of g.tide.units){
    if(!u.hp||s.visited.includes(u)||u.air>1.1)continue
    const d=dist2(u,at)
    if(d<range){next=u;range=d}
  }
  if(!next)return false
  s.power*=2n
  s.x=at.x
  s.z=at.z
  s.y=aimHeight(at)
  s.yaw=angle(at,next)
  const speed=arms[s.gun].speed
  s.vx=Math.sin(s.yaw)*speed
  s.vz=Math.cos(s.yaw)*speed
  s.vy=(aimHeight(next)-s.y)*speed/Math.max(0.7,Math.sqrt(range))
  s.age=0
  return true
}

function splinter(g,s,target,count) {
  for(let i=0;i<count;i++){
    const yaw=s.yaw+0.276*(i-(count-1)/2)
    g.shots.push({...s,x:target.x,y:aimHeight(target),z:target.z,vy:0,yaw,vx:Math.sin(yaw)*33,vz:Math.cos(yaw)*33,
      power:maxCount(1n,s.power/2n),box:null,fragment:true,pierce:1,age:0,visited:[target]})
  }
}

function impact(g,s,target) {
  const gun=arms[s.gun]
  let damage=s.power
  if(gun.distance)damage*=1n+BigInt(Math.floor(s.age*gun.speed/2))
  if(gun.execution && !target.total) damage*=target.type==='boss'?2n:3n
  g.hit(target,damage,s.yaw,s.gun)
  if(target.total)return
  if(gun.corrode)target.corrosion=gun.corrode
  if(gun.pull && !g.hazards.some(h=>h.type==='gravity' && dist2(h,target)<1.1))mark(g,'gravity',target.x,target.z,gun.pull,STEP,1.48)
  if(gun.fragments && !s.fragment && target.type!=='boss')splinter(g,s,target,gun.fragments)
  if(gun.freeze && target.type!=='boss') target.delay=Math.max(target.delay,gun.freeze)
  if (gun.blast) {
    const r=gun.blast
    g.events.push({type:'explosion',x:target.x,z:target.z,value:r,gun:s.gun})
    for(const u of g.tide.units){
      if(u!==target && u.hp && dist2(target,u)<r*r) g.hit(u,damage,angle(target,u),s.gun)
    }
    if(gun.burn) mark(g,'friendly',target.x,target.z,1.55,STEP,1.77).power=maxCount(1n,damage/3n)
  }
  if(gun.chain) {
    let current=target
    for(let i=0;i<gun.chain;i++) {
      let closest=null,best=3.15**2
      for(const u of g.tide.units) {
        if (!u.hp || s.visited.includes(u)) continue
        const d=dist2(current,u)
        if (d<best) {closest=u;best=d}
      }
      if(!closest) break
      g.events.push({type:'arc',x:current.x,z:current.z,toX:closest.x,toZ:closest.z})
      g.hit(closest,damage,angle(current,closest),s.gun)
      s.visited.push(closest)
      current=closest
    }
  }
}

// Continuous collision against the whole segment, including very fast rail slugs.
function contact(s,target,dx,dz,invLen) {
  if (!target.hp || target.falling>0 || target.air>1.1) return 2
  const x=target.x-s.x,z=target.z-s.z
  const t=clamp((x*dx+z*dz)*invLen,0,1)
  const r=target.radius+(s.type==='tower'?0.2:0.117)
  if (length2(x-dx*t,z-dz*t)>r*r || s.visited.includes(target)) return 2
  return t
}

export function stepShots(g) {
  let kept=0
  for(const s of g.shots) {
    if (g.outcome) break
    if(s.flight){
      if(arcShell(g,s))g.shots[kept++]=s
      continue
    }
    if (s.gun==='saw' && s.age>=0.35 && !s.back) {
      s.yaw=angle(s,g.player)
      s.vx=Math.sin(s.yaw)*29
      s.vz=Math.cos(s.yaw)*29
      s.vy=0
      s.back=true
      s.visited.length=0
      s.pierce=6
    }
    const dx=s.vx*STEP,dz=s.vz*STEP,invLen=1/(dx*dx+dz*dz)
    let nearest=2,target=null
    function test(unit) {
      const t=contact(s,unit,dx,dz,invLen)
      if(t<nearest) {target=unit;nearest=t}
    }
    if(g.boss && g.boss.phase!=='leap') test(g.boss)
    for(const u of g.tide.units) test(u)
    // The squad must focus the lock. Stray rounds on the way to a distant
    // enemy cannot empty a supply stack in a different lane.
    if(s.box)test(s.box)
    if(target) {
      s.visited.push(target)
      impact(g,s,target)
      if(s.gun==='rebound' && !target.total && target.type!=='boss' && s.visited.length<=arms.rebound.bounces && bounce(g,s,target)){
        g.shots[kept++]=s
        continue
      }
      if(target.total || target.type==='boss' || s.pierce--===0) {
        s.x+=dx*nearest
        s.z+=dz*nearest
        continue
      }
    }
    s.x+=dx
    s.z+=dz
    s.y=clamp(s.y+STEP*s.vy,0.54,3.44)
    s.age+=STEP
    if(s.age<(s.gun==='saw'?0.76:0.49)) g.shots[kept++]=s
  }
  g.shots.length=kept
}
