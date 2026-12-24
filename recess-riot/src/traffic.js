import { item, fling, smash } from './objects.js'

// The lamps and vehicle positions are derived from the same lane clock.
export function makeTraffic(stop) {
  return [
    {y:296,dir:1,speed:7.6+stop,period:234,age:89,style:0},
    {y:388,dir:-1,speed:8.3+stop,period:215,age:5,style:1},
  ].map(lane=>({...lane,x:0,active:false,warn:false,passed:false,hit:new Set()}))
}

export function stepTraffic(g) {
  for (const lane of g.traffic) {
    lane.age++
    if (lane.age>=lane.period) {
      lane.age=0
      lane.style=(lane.style+1)%3
      lane.hit.clear()
    }
    const travel=(lane.age-97)*lane.speed
    lane.x=g.base+(lane.dir===1 ? travel-76 : 716-travel)
    lane.warn=lane.age>=49 && lane.age<97
    lane.active=travel>=0 && travel<800
    if (lane.age===50) g.sound('horn')
    if (!lane.active) continue
    const overlaps=o=>Math.abs(o.x-lane.x)<69 && Math.abs(o.y-lane.y)<28 && o.h<49
    for (const f of [g.hero,...g.foes]) {
      if (f.hp<=0 || f.down || f.flying || f.inv || lane.hit.has(f) || !overlaps(f)) continue
      lane.hit.add(f)
      if (f===g.hero) g.hurt(12,lane.dir,8)
      else g.hitFoe(f,36,lane.dir,9,8,'car')
    }
    for (const o of g.things) {
      if (o.removed || o.carried || lane.hit.has(o) || !overlaps(o)) continue
      lane.hit.add(o)
      if (['gas','mower','bin','box','bench'].includes(o.type)) smash(g,o)
      if (['wheel','ball','basket'].includes(o.type)) {
        fling(o,13*lane.dir,-4,8,false)
        g.sound('ball')
      }
    }
  }
}

// Drivers brake near the edges, turn, then roll into their next lane.
export function prepareKart(f,base) {
  const red=f.kind==='pilotRed'
  f.rideHp=red ? 38 : 30
  f.mode='pit'
  f.dir=red ? -1 : 1
  f.x=base+(red ? 578 : 62)
  f.line=f.y
  f.age=0
  f.prepare=red ? 53 : 102
  f.walk=false
  f.runs=0
  f.used=false
}

export function driveKart(g,f) {
  const p=g.hero
  f.age++
  if (f.mode==='pit') {
    if (f.age===f.prepare-38) {
      const lane=f.kind==='pilotRed' ? p.y : 267+((f.runs*81+65)%150)
      f.line=lane
      g.sound('engine')
    }
    f.y+=Math.max(-5.3,Math.min(5.3,f.line-f.y))
    if (f.age>=f.prepare) {
      f.age=0
      f.mode='race'
      f.used=false
    }
    return
  }
  const speed=f.kind==='pilotRed' ? 8.5 : 11
  f.x+=f.dir*speed
  f.stride+=speed*.085
  if (f.age%6===0) g.effect('dust',f.x-f.dir*44,f.y,0,13)
  if (!f.used && Math.abs(f.x-p.x)<59 && Math.abs(f.y-p.y)<29 && p.h<52 && !p.inv) {
    f.used=true
    if (p.ride && p.ride.type==='kart' && p.ride.boost) g.hitFoe(f,40,p.dir,8,6,'ride')
    else g.hurt(9,f.dir,7)
  }
  if (f.x<g.base+63 || f.x>g.base+577) {
    f.dir*=-1
    f.age=0
    f.mode='pit'
    f.runs++
    f.prepare=72
  }
}

export function damageKart(g,f,damage,dir) {
  if (f.rideHp<=0) return false
  f.rideHp=Math.max(0,f.rideHp-damage)
  f.flash=4
  g.effect('impact',f.x-dir*33,f.y-29,dir,9)
  g.sound('clank')
  g.freeze=Math.max(g.freeze,2)
  if (f.rideHp>0) return true
  g.addPoints(180)
  f.mode='walk'
  f.cool=45
  g.sound('break')
  for (let i=0;i<9;i++) g.debris(f.x,f.y-28,i%2 ? '#df6452' : '#3e424d',6)
  // Start the loose wheel outside its own driver. stepItems will visit it
  // on this tick as well, before the driver has moved from the impact.
  const lostWheel=item('wheel',f.x-dir*37,f.y)
  fling(lostWheel,-dir*6.2,1,5,false)
  g.things.push(lostWheel)
  return false
}
