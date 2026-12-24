import { floorTop, floorBottom } from './levels.js'

const limit=(v,min,max)=>Math.max(min,Math.min(max,v))
const rideTypes=['pony','seat','kart']
export const isFixture=type=>rideTypes.includes(type) || type==='castle' || type==='signal'

export function attraction(type,x,y) {
  return {type,x,y,anchor:x,h:0,spin:0,omega:0,timer:0,cool:0,used:false,lit:false,
    broken:false,removed:false,rider:null,fuel:360,speed:0,dir:1,boost:0}
}

export function spectator(kind,x,y,seat) {
  const kid={kind,x,y,dir:-1,seat,mode:'idle',walk:false,stride:0,age:0,
    local:true,h:0,scale:.95,runFor:0}
  if (seat) {
    seat.rider=kid
    kid.h=seatHeight(seat)
  }
  return kid
}

function flee(kid,away) {
  if (kid.seat) {
    kid.seat.rider=null
    kid.seat=null
  }
  kid.age=0
  kid.mode='flee'
  kid.runFor=78
  kid.dir=kid.x<away ? -1 : 1
}

export function leaveRide(p,jump) {
  const o=p.ride
  o.rider=null
  p.ride=null
  p.vh=jump ? 11.5 : 2
  p.vx=p.dir*(jump ? 6.7 : 2)
  p.h=Math.max(p.h,2)
  if (o.type==='kart') {
    o.removed=o.fuel<=0
    o.speed=0
    o.boost=0
  }
}

export function nearbyRide(g) {
  const p=g.hero
  return g.things.find(o=>!o.removed && rideTypes.includes(o.type) &&
    Math.abs(o.x-p.x)<48 && Math.abs(o.y-p.y)<32 && o.h<40)
}

export function board(g,o) {
  const p=g.hero
  if (o.rider) flee(o.rider,p.x)
  o.rider=p
  p.ride=o
  p.walk=p.run=false
  p.chain=0
  p.x=o.x
  p.y=o.y
  p.h=seatHeight(o)
  o.dir=p.dir
  if (o.type==='seat') o.omega=.056*p.dir
  g.sound(o.type==='kart' ? 'engine' : 'lift')
}

const seatHeight=o=>o.h+(o.type==='pony' ? 39 : o.type==='seat' ? 23 : 24)

function bump(g,o,boost) {
  const dir=o.type==='kart' ? o.dir : Math.sign(o.omega)
  for (const f of g.foes) {
    if (f.hp<=0 || f.flying || f.down || f.inv || f.held) continue
    if (Math.abs(f.x-o.x)<(o.type==='kart' ? 62 : 36) && Math.abs(f.y-o.y)<34 && Math.abs(f.h-o.h)<69) {
      g.hitFoe(f,boost ? 34 : 19,dir || 1,boost ? 11 : 6,boost ? 8 : 5,'ride')
      if (o.type==='kart') {
        o.fuel-=21
        o.speed*=.64
      }
    }
  }
}

export function rideControls(g,pad) {
  const p=g.hero, o=p.ride
  if (p.inv) p.inv--
  if (p.flash) p.flash--
  const action=p.pending
  p.pending=''
  p.buffer=0
  if (p.hop || action==='light') {
    const launch=p.hop>0 || o.type!=='kart'
    p.hop=0
    leaveRide(p,launch)
    if (launch) {
      p.launch=26
      g.sound('jump')
    }
    return
  }
  if (pad.x) p.dir=pad.x
  if (o.type==='kart') {
    if (action==='heavy' && !o.boost) {
      o.boost=34
      g.sound('engine')
    }
    if (o.boost>0) o.boost--
    const power=o.boost>0
    o.dir=p.dir
    const target=power ? p.dir*10.5 : pad.x*6.2
    o.speed+=(target-o.speed)*.24
    const left=g.state==='route' ? g.cam+30 : g.base+43
    const right=g.state==='route' ? g.cam+611 : g.base+597
    o.x=limit(o.x+o.speed,left,right)
    o.y=limit(o.y+pad.y*3.5,floorTop,floorBottom)
    o.spin+=o.speed*.097
    p.x=o.x
    p.y=o.y
    if (Math.abs(o.speed)>2.2) {
      bump(g,o,power)
      if (g.tick%5===0) g.effect('dust',o.x-o.dir*44,o.y,0,13)
    }
    if (--o.fuel<=0) {
      leaveRide(p,true)
      g.effect('dust',p.x,p.y,0,18)
      g.sound('break')
    }
  } else if (o.type==='seat') {
    o.omega=limit(o.omega+pad.x*.004,-.095,.095)
    if (action==='heavy') o.omega=.093*p.dir
  } else {
    o.omega=limit(o.omega+pad.x*.014,-.11,.11)
    if (action==='heavy') {
      o.omega=-.14*p.dir
      g.effect('shock',o.x,o.y,0,16)
      for (const f of g.foes) {
        if (f.hp>0 && !f.down && Math.hypot(f.x-o.x,f.y-o.y)<119)
          g.hitFoe(f,21,Math.sign(f.x-o.x)||1,6,9,'ride')
      }
      g.sound('ball')
      leaveRide(p,true)
      p.launch=29
      p.vh=13
    }
  }
}

export function strikeToy(g,o,dir) {
  if (o.type==='castle' && !o.broken) {
    o.broken=true
    g.sound('break')
    for(let j=0;j<13;j++) g.debris(o.x,o.y-25,'#d7a753',5)
    const kid=g.locals.find(k=>k.castle===o)
    if (kid) {
      kid.mode='cry'
      kid.walk=false
      kid.age=0
      kid.dir=-1
    }
  } else if (o.type==='seat' || o.type==='pony') {
    if (o.rider && o.rider!==g.hero) flee(o.rider,o.x-dir*30)
    o.omega=dir*.087
    g.sound('tap')
  }
}

export function useSand(g) {
  const p=g.hero
  const o=g.things.find(o=>o.type==='castle' && o.broken && Math.abs(o.x-p.x)<60 && Math.abs(o.y-p.y)<34)
  if (!o) return false
  o.broken=false
  o.cool=70
  const kid=g.locals.find(k=>k.castle===o)
  if (kid) {
    kid.mode='cheer'
    kid.age=0
  }
  if (!o.used) {
    const before=p.hp
    p.hp=Math.min(p.maxHp,p.hp+15)
    if (p.hp>before) g.effect('heal',p.x,p.y-104,p.hp-before,43)
    g.addPoints(200)
    o.used=true
  }
  g.effect('dust',o.x,o.y,0,14)
  g.sound('heal')
  return true
}

export function stepFixture(g,o) {
  const p=g.hero
  if (o.cool>0) o.cool--
  if (o.type==='castle') {
    if (!o.cool && !o.broken && !p.h && p.walk && Math.abs(p.x-o.x)<26 && Math.abs(p.y-o.y)<19)
      strikeToy(g,o,p.dir)
    return
  }
  if (o.type==='signal') {
    if (!o.lit && !p.down && !p.flying && p.h<25 && Math.abs(p.x-o.x)<32 && Math.abs(p.y-o.y)<24) {
      o.lit=true
      for (const k of g.locals) {
        if (k.kind==='scout' && Math.abs(k.y-o.y)<30) {
          k.mode='cheer'
          k.walk=false
          k.age=0
          k.dir=k.x>o.x ? -1 : 1
          k.h=0
        }
      }
      g.addPoints(180)
      g.sound('heal')
      g.effect('signal',o.x,o.y-80,0,39)
    }
    return
  }
  if (o.type==='kart') return
  const rider=o.rider
  if (rider && rider!==p) o.omega+=Math.sin(g.tick*.085)*.00145
  if (o.type==='seat') {
    o.omega=(o.omega-.0074*Math.sin(o.spin))*.989
    o.spin+=o.omega
    if (Math.abs(o.spin)>1.12) o.omega=-Math.sign(o.spin)*.039
    o.x=o.anchor+Math.sin(o.spin)*115
    o.h=(1-Math.cos(o.spin))*115
    if (Math.abs(o.omega)>.043 && (!rider || rider===p)) bump(g,o,false)
  } else {
    o.omega=(o.omega-.055*o.spin)*.944
    o.spin=limit(o.spin+o.omega,-.52,.52)
    o.h=3+Math.sin(g.tick*.22)*3
  }
  if (!rider) return
  rider.x=o.x
  rider.h=seatHeight(o)
  if (rider!==p && Math.hypot(o.x-p.x,o.y-p.y)<54) flee(rider,p.x)
}

export function stepLocals(g) {
  const p=g.hero
  for (const k of g.locals) {
    k.age++
    if (k.seat || k.castle || k.mode==='cheer') continue
    if (k.mode==='flee') {
      k.walk=true
      k.h=Math.max(0,k.h-4)
      k.x+=k.dir*3.72
      k.stride+=.38
      if (--k.runFor<=0 || k.x<g.base+26 || k.x>g.base+614) {
        k.mode='hide'
        k.walk=false
        k.age=0
      }
    } else {
      const d=Math.hypot(p.x-k.x,p.y-k.y)
      k.dir=p.x<k.x ? -1 : 1
      if (k.mode==='hide') {
        if (k.age>70 && d>95) k.mode='idle'
      } else if (d<69 || (p.action && d<137) || (g.shake>7 && d<224)) {
        flee(k,p.x)
      }
    }
  }
}
