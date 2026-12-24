import { floorTop, floorBottom, midfield, spacing } from './levels.js'
import { stepBasket } from './basketball.js'
import { attraction, isFixture, stepFixture, strikeToy } from './yard.js'

export const clamp = (v,a,b) => Math.max(a,Math.min(b,v))
export const height = { gas:68, box:48, bin:59, ball:34, basket:32, wheel:44, drink:38,
  chalk:14, nut:16, key:34, swing:56, machine:141, dart:15, pellet:13, bench:51,
  mower:53, signal:49, castle:51, pony:71, seat:47, kart:57 }
export const goalX = 64
export const goalHalf = 59
const portable = ['gas','bin','box','wheel','bench','mower']
export const sportBall=o=>o.type==='ball' || o.type==='basket'

export function item(type,x,y) {
  if (isFixture(type)) return attraction(type,x,y)
  const o={
    type,x,y,h:0,vx:0,vy:0,vh:0,spin:0,fuse:0,removed:false,
    enemy:false, moving:false, carried:false,untilKick:0,
  }
  if (type==='swing') Object.assign(o,{anchor:x,omega:0,lastHit:0})
  if (type==='machine') Object.assign(o,{empty:false,rattle:0})
  if (type==='basket') Object.assign(o,{holder:null,shot:null})
  if (type==='ball') o.receiver=null
  if (type==='mower') Object.assign(o,{run:0,hit:new Set()})
  return o
}

export function canLift(o) {
  return !o.removed && !o.moving && !o.carried && portable.includes(o.type) && o.h < 8
}

export function fling(o,vx,vy,vh,enemy) {
  o.moving = true
  o.enemy = enemy
  o.carried = false
  o.vx = vx
  o.vy = vy
  o.vh = vh
}

export function smash(g, o) {
  o.removed = true
  const {x,y,type} = o
  if (type === 'gas') {
    g.sound('boom')
    g.shake = 13
    g.freeze = Math.max(g.freeze,6)
    g.effect('boom',x,y-26,0,27)
    for (let i=0;i<11;i++) g.debris(x,y-23,'#ed9e41',8)
    for (const f of g.foes) {
      if (f.hp>0 && Math.hypot(f.x-x,(f.y-y)*1.3)<118) {
        g.hitFoe(f,54,Math.sign(f.x-x) || 1,10,10,'boom')
      }
    }
    const p = g.hero
    if (Math.hypot(p.x-x,(p.y-y)*1.3) < 88 && p.h < 55) {
      g.hurt(13,Math.sign(p.x-x) || 1,9)
    }
    for (const near of g.things) {
      if (near.removed || near.carried || Math.hypot(near.x-x,(near.y-y)*1.35)>121) continue
      if (near.type === 'gas') near.fuse = 9
      if (near.type === 'box' || near.type === 'bin') smash(g,near)
      if (sportBall(near)) fling(near,near.x < x ? -10 : 10,1,9,false)
    }
  } else {
    const small=['chalk','nut','pellet','dart'].includes(type)
    g.sound(small ? 'pop' : 'break')
    for (let i=0;i<(small ? 4 : 8);i++) g.debris(x,y-o.h-15,type==='box' || type==='bench' ? '#ba8052' : '#aec6c5',5)
    if (type === 'box' || type === 'bin') {
      g.addPoints(50)
      const soda = item('drink',x,y)
      soda.vh=7
      soda.h=7
      g.things.push(soda)
    }
  }
}

export function batObject(g,o,dir,a,dy) {
  if (o.type === 'drink' || o.type === 'key') return
  if (isFixture(o.type)) {
    strikeToy(g,o,dir)
    return
  }
  if (o.type==='machine') {
    if (o.empty) return
    o.empty=true
    o.rattle=16
    g.sound('clank')
    g.effect('impact',o.x,o.y-66,1,12)
    for (let i=-1;i<=1;i+=2) {
      const can=item('drink',o.x+i*27,o.y+41)
      can.h=19
      can.vh=7
      g.things.push(can)
    }
    return
  }
  if (o.type==='swing') {
    o.omega=dir*(a.damage>13 ? .093 : .072)
    o.lastHit=18
    g.sound('ball')
    return
  }
  if (sportBall(o)) {
    if (g.soccer && dir<0 && g.partner.x<o.x-48) {
      passBall(g,g.partner)
      return
    }
    kick(g,o,dir,a.damage >= 14 || a.id === 'spin',dy,false)
    return
  }
  if (o.type==='mower') {
    fling(o,dir*9.6,dy*1.6,1.9,false)
    o.run=99
    g.sound('engine')
  } else if (o.type==='dart' || o.type==='pellet') {
    fling(o,dir*10.5,-o.vy,0,false)
  } else if (o.type === 'gas') {
    fling(o,dir*(a.damage>=14 ? 7.8 : 4.5),dy*1.4,4,false)
    o.fuse = 29
  } else if (o.type === 'wheel' || o.enemy) {
    fling(o,dir*10,-o.vy,3,false)
  } else {
    smash(g,o)
  }
  g.sound('clank')
  g.effect('impact',o.x,o.y-o.h-25,dir,8)
}

export function passBall(g,receiver) {
  const o=g.ball
  o.receiver=receiver
  const x=receiver===g.hero ? clamp(receiver.x+32,113,519) : receiver.x
  const dx=x-o.x, dy=receiver.y-o.y
  const ticks=Math.max(10,Math.round(Math.hypot(dx,dy)/9))
  // Match the ball's discrete gravity so it reaches the receiver at foot height.
  fling(o,dx/ticks,dy/ticks,.47*(ticks-1)/2+(6-o.h)/ticks,false)
  o.untilKick=Math.max(5,ticks-7)
  g.sound('ball')
  g.effect('impact',o.x,o.y-o.h-16,Math.sign(dx),7)
}

export function kick(g,o,dir,power,dy,enemy) {
  if (g.soccer) o.receiver=null
  const speed = (power ? 12 : 8.2)*(enemy ? .75 : 1)
  const distance = Math.max(80,Math.abs((dir>0 ? 640-goalX : goalX) - (o.x-g.base)))
  const target = midfield + (enemy ? Math.sin(g.tick*.32)*76 : dy*50)
  const vy = g.soccer ? clamp((target-o.y)*speed/distance,-6,6) : dy*3
  fling(o,speed*dir,vy,power ? 6.7 : 3.5,enemy)
  o.untilKick=13
  g.sound('ball')
  g.effect('impact',o.x,o.y-17-o.h,dir,7)
}

function bounce(o, left, right, top, bottom, restitution) {
  if (o.x<left || o.x>right) o.vx*=-restitution
  if (o.y<top || o.y>bottom) o.vy*=-restitution
  o.x=clamp(o.x,left,right)
  o.y=clamp(o.y,top,bottom)
}

function ballStep(g,o) {
  const p=g.hero
  if (o.untilKick>0) o.untilKick--
  o.spin+=o.vx/16
  if (o.h === 0) {
    o.vx*=.968
    o.vy*=.96
  }
  if (g.soccer && Math.abs(o.y-midfield)<goalHalf && o.h<72) {
    if (o.x<=goalX || o.x>=640-goalX) {
      g.goal(o.x>320)
      return
    }
  }
  const pad = g.soccer ? goalX+1 : 22
  const right=g.base+640+(g.state==='route' ? spacing : 0)
  bounce(o,g.base+pad,right-pad,floorTop+2,floorBottom-2,.75)
  if (g.soccer && o.receiver && !o.untilKick && o.h<21) {
    const f=o.receiver
    if (f===p && !p.stun && !p.flying && !p.down && Math.hypot(p.x+28-o.x,p.y-o.y)<32) {
      o.x=p.x+28
      o.y=p.y
      o.vx=o.vy=o.vh=0
      o.moving=false
      o.receiver=null
    } else if (!o.h) o.receiver=null
  }
  if (g.soccer && !o.enemy && o.vx>4) {
    const keeper=g.foes.find(f => f.kind === 'keeper')
    if (keeper && !keeper.stun && !keeper.down && !keeper.flying && !keeper.held &&
        Math.abs(keeper.x-o.x)<18 && Math.abs(keeper.y-o.y)<23 && keeper.cool <= 0) {
      keeper.cool=66
      keeper.mode='swing'
      keeper.age=0
      keeper.move='shoot'
      o.vx*=-.74
      o.vy=(o.y-keeper.y)*.32+(g.tick%2 ? 2.15 : -2.15)
      o.vh=5
      o.enemy=true
      o.receiver=null
      g.effect('impact',o.x,o.y-o.h-17,-1,7)
      g.sound('ball')
    }
  }
  // On the court the ball is struck with the feet. A hand-thrown ball can
  // hit a standing target or a rider before it drops below knee height.
  if (g.sport && o.h>32) return
  if (o.moving && Math.abs(o.vx)>5) {
    const hit = o.enemy ? p : g.foes.find(f => f.hp>0 && !f.down && !f.held &&
      Math.abs(f.y-o.y)<24 && Math.abs(f.x-o.x)<(f.rideHp ? 48 : 32) &&
      f.h<o.h+height[o.type] && o.h<f.h+(f.rideHp ? 98 : 74*f.scale) && f.kind!=='keeper')
    if (hit && (!o.enemy || (Math.abs(hit.x-o.x)<19 && Math.abs(hit.y-o.y)<22 && hit.h<41))) {
      if (g.soccer) o.receiver=null
      if (o.enemy) g.hurt(3,Math.sign(o.vx),3)
      else g.hitFoe(hit,13,Math.sign(o.vx),4,4,'ball')
      o.vx*=.58
      o.vh=4
      o.moving=false
    }
  }
  if (o.h<=32 && !g.hoops && !o.untilKick && !p.stun && !p.down && !p.flying && !p.carry && p.h<17 && !p.action &&
      Math.hypot(p.x-o.x,(p.y-o.y)*1.4)<31 && (p.walk || o.enemy)) {
    o.vx=p.walk ? p.dir*(p.run ? 7 : 4.1) : 0
    o.vy=(p.y-o.y)*.25
    o.x=p.x+p.dir*28
    o.vh=1.6
    o.enemy=false
    o.moving=false
    o.untilKick=4
    g.sound('tap')
  }
}

function lawnRun(g,o) {
  const right=g.base+608+(g.state==='route' ? spacing : 0)
  o.y=clamp(o.y,floorTop,floorBottom)
  if (o.x<g.base+32 || o.x>right) {
    o.x=clamp(o.x,g.base+32,right)
    o.vx*=-1
  }
  if (!o.h && g.tick%5===0) g.effect('dust',o.x-19*Math.sign(o.vx),o.y,0,11)
  for (const f of g.foes) {
    if (f.hp<=0 || f.h>o.h+34 || o.h>f.h+77*f.scale || f.held || o.hit.has(f.id)) continue
    if (Math.abs(f.y-o.y)<26 && Math.abs(f.x-o.x)<41) {
      g.hitFoe(f,32,Math.sign(o.vx),8,7,'throw')
      o.hit.add(f.id)
    }
  }
  for (const near of g.things) {
    if (!near.removed && !near.carried && near.type==='gas' && o.h<near.h+height.gas &&
        Math.abs(near.x-o.x)<48 && Math.abs(near.y-o.y)<35) {
      smash(g,near)
      o.run=1
    }
  }
  if (--o.run<=0) {
    g.effect('boom',o.x,o.y-12,0,18)
    smash(g,o)
  }
}

function swingStep(g,o) {
  const r=150
  o.omega=(o.omega-.007*Math.sin(o.spin))*.989
  o.spin+=o.omega
  o.x=o.anchor+Math.sin(o.spin)*r
  o.h=(1-Math.cos(o.spin))*r
  if (o.lastHit>0) o.lastHit--
  if (Math.abs(o.omega)<.028 || o.h>65 || o.lastHit) return
  const dir=Math.sign(o.omega)
  const meets=f=>f.hp>0 && !f.down && !f.flying && Math.abs(f.x-o.x)<38 &&
    Math.abs(f.y-o.y)<39 && f.h<o.h+47
  const hit=g.foes.find(meets)
  if (hit) g.hitFoe(hit,23,dir,7,7,'swing')
  else if (meets(g.hero)) g.hurt(6,dir,5)
  else return
  o.omega*=-.52
  o.lastHit=18
}

export function stepItems(g) {
  const p=g.hero
  for (const o of g.things) {
    if (o.removed || o.carried) continue
    if (isFixture(o.type)) {
      stepFixture(g,o)
      continue
    }
    if (g.hoops && o===g.ball && stepBasket(g,o)) continue
    if (o.type==='machine') {
      if (o.rattle>0) o.rattle--
      continue
    }
    if (o.type==='swing') {
      swingStep(g,o)
      continue
    }
    if (o.fuse>0 && --o.fuse===0) {
      smash(g,o)
      continue
    }
    o.x+=o.vx
    o.y+=o.vy
    o.h+=o.vh
    const dart=o.type==='dart' || o.type==='pellet'
    if (!dart) o.vh-=sportBall(o) ? .47 : .57
    const landed=o.h<=0
    if (landed) {
      o.h=0
      o.vh=sportBall(o) && o.vh < -2.2 ? -o.vh*(o.type==='basket' ? .7 : .54) : 0
    }
    if (sportBall(o)) {
      ballStep(g,o)
    } else if (o.type==='mower' && o.run) {
      lawnRun(g,o)
    } else if (o.type === 'drink' || o.type === 'key') {
      const key = o.type === 'key'
      if (!p.down && !p.flying && p.hp>0 && p.h<50 &&
          Math.abs(p.x-o.x)<39 && Math.abs(p.y-o.y)<31 && o.h<48) {
        o.removed=true
        if (key) {
          g.finish()
          break
        }
        const before=p.hp
        p.hp=Math.min(p.maxHp,p.hp+23)
        g.effect('heal',p.x,p.y-97,p.hp-before,45)
        g.addPoints(100)
        g.sound('heal')
      }
    } else if (o.moving) {
      if (dart) o.spin=Math.atan2(o.vy,o.vx)
      else o.spin+=o.vx*.028
      if (o.enemy && Math.abs(o.x-p.x)<28 && Math.abs(o.y-p.y)<25 &&
          o.h<p.h+81 && o.h+height[o.type]>p.h && !p.inv && p.hp>0) {
        g.hurt(o.type==='wheel' ? 12 : o.type==='dart' ? 6 : 7,Math.sign(o.vx),o.type==='wheel'?7:3)
        smash(g,o)
        continue
      }
      const victim=!o.enemy && g.foes.find(f => f.hp>0 && !f.held && f.h<o.h+height[o.type] &&
        Math.abs(o.y-f.y)<32 && Math.abs(o.x-f.x)<31 && o.h<f.h+85*f.scale)
      if (victim) {
        if (o.type!=='gas') g.hitFoe(victim,dart ? 22 : 29,Math.sign(o.vx),8,7,'throw')
        smash(g,o)
        continue
      }
      const right=g.base+620+(g.state==='route' ? spacing : 0)
      if (o.x<g.base+12 || o.x>right+8 || landed || (dart && (o.y<floorTop || o.y>floorBottom))) {
        o.x=clamp(o.x,g.base+20,right)
        if (o.type==='wheel' && landed && Math.abs(o.vx)>3) {
          o.vx*=o.enemy ? .995 : .97
          o.vy*=.92
          if (o.x<=g.base+20 || o.x>=right) {
            if (o.enemy) o.removed=true
            else o.vx*=-.7
          }
        } else smash(g,o)
      }
      o.y=clamp(o.y,floorTop,floorBottom)
    }
  }
  g.things=g.things.filter(o=>!o.removed)
}
