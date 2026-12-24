import { chooseMove, makeMove } from './moves.js'
import { batObject, canLift, clamp, fling, item, sportBall } from './objects.js'
import { floorTop, floorBottom, maxHp } from './levels.js'
import { body, gravity } from './foes.js'
import { board, nearbyRide, rideControls, useSand } from './yard.js'
import { handleBasketAction, basketOwner } from './basketball.js'

export function player() {
  return {
    ...body(171,350,maxHp),action:null,grab:null,carry:null,grip:0,touch:0,
    chain:0,lastMove:'',rage:0,rush:0,pending:'',buffer:0,hop:0,ride:null,launch:0,
  }
}

// Collect edges even during hit-stop. A new button during the first three
// ticks of a light/heavy attack can still turn it into a chord.
export function queue(p,pad) {
  if (pad.pressA || pad.pressS) {
    const chord=(pad.pressA && pad.pressS) ||
      (pad.pressA && p.pending==='heavy' && p.buffer>=9) ||
      (pad.pressS && p.pending==='light' && p.buffer>=9)
    const a=p.action
    if (a && a.time<=3 && !p.carry && !p.grab && !p.h &&
      ((pad.pressA && ['kick','boot','crush','slide'].includes(a.id)) ||
       (pad.pressS && ['jab','cross','head','hook'].includes(a.id)))) {
      p.action=makeMove(p.rush ? 'nova' : 'upper')
      p.action.time=a.time
      p.action.aim=pad.y
      p.buffer=0
      p.pending=''
    } else {
      p.pending=chord ? 'both' : pad.pressA ? 'light' : 'heavy'
      p.buffer=12
    }
  }
  if (pad.jump) p.hop=10
}

export function release(p) {
  if (p.grab) {
    const f=p.grab
    f.held=false
    f.h=0
    f.lifted=0
    f.stun=10
    f.cool=22
    p.grab=null
  }
  if (p.carry) {
    const o=p.carry
    o.x=p.x-24*p.dir
    o.y=p.y
    o.h=0
    o.carried=false
    p.carry=null
  }
  p.grip=0
}

function landHit(g,a) {
  const p=g.hero
  const last=a.id==='spin' && a.time>=a.hit+18
  if (p.carry) {
    const o=p.carry
    p.carry=null
    o.x=p.x+p.dir*41
    o.y=p.y
    o.h=sportBall(o) ? 39 : 61
    fling(o,p.dir*11,a.aim*2.9,3.2,false)
    if (o.type==='gas') o.fuse=33
    if (o.type==='mower') {
      o.run=114
      o.vh=1.4
      g.sound('engine')
    }
    if (sportBall(o)) {
      o.vh=2.7
      o.vx=p.dir*(a.button==='heavy' ? 14 : 9)
      o.untilKick=13
      g.sound('ball')
    }
    g.sound('swish')
    return
  }
  if (handleBasketAction(g,a)) return
  if (p.grab && (a.id==='dunk' || a.id==='toss')) {
    const f=p.grab
    release(p)
    f.x=p.x+p.dir*53
    f.h=a.id==='toss' ? 38 : 0
    g.hitFoe(f,a.damage,p.dir,a.push,a.lift,'throw')
    if (a.id==='toss') f.thrown=1
    else g.effect('shock',f.x,f.y,0,13)
    return
  }
  const air=p.h>0 && !p.flying
  const spin=a.id==='spin'
  const nova=a.id==='nova'
  if (nova) {
    p.inv=34
    g.sound('boom')
    g.shake=11
    g.effect('nova',p.x,p.y-39,0,20)
  }
  const inRange=(o,padding) => {
    const x=(o.x-p.x)*p.dir
    return x>-(spin || nova ? a.range : 17+padding) && x<a.range+padding && Math.abs(o.y-p.y)<a.lane+padding*.3
  }
  let connected=false
  for (const f of g.foes) {
    if (f.hp<=0 || f.inv || f.held || !inRange(f,8*f.scale)) continue
    if (f.down && !nova && !['crush','stomp','slide','dive'].includes(a.id)) continue
    if (f.h>p.h+(a.id==='upper'?125:84) || p.h>f.h+77*f.scale) continue
    if (f.kind==='guard' && f.dir!==p.dir && f.mode==='walk' && !f.stun && !f.down &&
        !p.rush && !air && !['upper','slide','crush','spin','dash','boot'].includes(a.id)) {
      f.vx=p.dir*2.5
      g.effect('block',f.x+f.dir*24,f.y-38,0,13)
      g.sound('clank')
      g.freeze=2
      connected=true
      continue
    }
    const dir=(spin || nova) && f.x<p.x ? -1 : p.dir
    g.hitFoe(f,a.damage,dir,last ? 8 : a.push,last ? 7 : a.lift,a.id)
    connected=true
  }
  for (const o of g.things) {
    if (o.removed || o.carried || (o.moving && !o.enemy && !sportBall(o)) || !inRange(o,11) ||
        (sportBall(o) && (g.hoops || o.untilKick>6 && !o.enemy)) || o.h>p.h+90) continue
    batObject(g,o,(spin || nova) && o.x<p.x ? -1 : p.dir,a,a.aim)
  }
  if (nova) p.rush=Math.max(0,p.rush-163)
  if (!connected || spin) g.sound('swish')
}

function perform(g) {
  const p=g.hero
  const a=p.action
  // Rage accelerates recoveries without skipping an active frame.
  a.time++
  if (p.rush && a.time>a.hit+3 && a.id!=='spin' && a.time%3===1) a.time++
  if (a.time>=a.hit-2 && a.time<=a.hit+1) p.x+=p.dir*a.step*.25
  if (a.id==='spin' && a.time>a.hit && a.time<27) p.x+=p.dir*1.6
  if (a.id==='dive' && a.time>=a.hit) p.vh=Math.min(p.vh,-5)
  if (a.time===a.hit || (a.id==='spin' && a.time>a.hit && a.time<=a.hit+18 && (a.time-a.hit)%6===0)) {
    landHit(g,a)
  }
  if (a.time>=a.duration) {
    p.lastMove=a.id
    p.chain=23
    p.action=null
  }
}

function bagAction(g,p,dy) {
  if (g.sport || p.grab || p.h || !dy) return false
  if (p.carry) {
    if (!sportBall(p.carry) || dy<0) return false
    g.pack(p.carry.type)
    p.carry.removed=true
    p.carry=null
    g.sound('tap')
    return true
  }
  const loose=g.things.find(o=>sportBall(o) && o.h<47 && Math.abs(o.x-p.x)<51 && Math.abs(o.y-p.y)<35)
  if (dy>0 && loose) {
    loose.removed=true
    g.pack(loose.type)
    g.sound('tap')
    return true
  }
  if (dy<0 && (loose || g.bag.length)) {
    const ball=loose || item(g.bag.shift(),p.x,p.y)
    if (!loose) g.things.push(ball)
    ball.carried=true
    ball.vx=ball.vy=ball.vh=ball.h=0
    ball.moving=ball.enemy=false
    p.carry=ball
    g.sound('lift')
    return true
  }
  return false
}

function takeAction(g,button,pad) {
  const p=g.hero
  if (button==='light' && bagAction(g,p,pad.y)) return
  let id=chooseMove(p,button,pad.y)
  if (basketOwner(g,p)) id=button==='heavy' && pad.y>=0 ? 'toss' : 'shot'
  if (!p.grab && !p.carry && !p.h && !p.run) {
    const targets=g.foes.filter(f=>f.hp>0 && Math.abs(f.y-p.y)<34 && Math.abs(f.x-p.x)<97)
    const nearby=targets.sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x))[0]
    if (nearby && !pad.x && !g.sport) p.dir=nearby.x>p.x ? 1 : -1
    if (button==='light' && !g.sport) {
      if (useSand(g)) return
      const ride=nearbyRide(g)
      if (ride) {
        board(g,ride)
        return
      }
    }
    const o=g.things.find(o=>canLift(o) && Math.abs(p.x-o.x)<40 && Math.abs(p.y-o.y)<27)
    if (button==='light' && o && !(nearby && p.chain)) {
      p.carry=o
      o.carried=true
      p.walk=false
      p.chain=0
      g.sound('lift')
      return
    }
    if (!g.sport && nearby && nearby.down && Math.abs(p.x-nearby.x)<47 && button!=='both') id='stomp'
  }
  p.action=makeMove(id)
  p.action.button=button
  p.action.aim=pad.y
  p.walk=false
  p.run=false
  p.touch=0
  perform(g)
}

function grab(g,p,pad) {
  if (!pad.x || p.h>0 || p.carry || p.grab || p.run || g.sport) {
    p.touch=0
    return
  }
  const f=g.foes.find(f=>!f.boss && !f.rideHp && !f.inv && !f.down && !f.flying && f.hp>0 &&
    Math.abs(f.y-p.y)<20 && (f.x-p.x)*p.dir>=-5 && (f.x-p.x)*p.dir<=36)
  if (!f) p.touch=0
  else if (++p.touch>=4) {
    f.held=true
    f.mode='walk'
    f.walk=false
    f.vx=0
    p.grab=f
    p.grip=104
    p.touch=0
    p.walk=false
    g.sound('lift')
  }
}

export function stepHero(g,pad) {
  const p=g.hero
  if (p.chain>0) p.chain--
  if (p.rush>0) p.rush--
  if (p.ride) {
    rideControls(g,pad)
    return
  }
  gravity(g,p)
  if (p.launch>0) {
    p.launch--
    if (p.h<65) {
      for (const f of g.foes) if (f.hp>0 && !f.inv && !f.flying && !f.down &&
        Math.abs(p.x-f.x)<47 && Math.abs(p.y-f.y)<32) g.hitFoe(f,20,p.dir,8,6,'ride')
    }
  }
  if (p.buffer>0 && --p.buffer===0) p.pending=''
  if (p.hop>0) p.hop--
  p.walk=false
  if (p.down || p.flying || p.stun || p.hp<=0) return
  if (p.action) {
    if (!p.carry && !p.grab) {
      const a=p.action
      if (a.time>a.hit+2 || p.h>0) {
        p.x+=pad.x*(p.h>0 ? 2.35 : 1.3)
        p.y=clamp(p.y+pad.y*1.45,floorTop,floorBottom)
      }
    }
    perform(g)
    return
  }
  if (p.grab && --p.grip===0) release(p)
  if (pad.x) p.dir=pad.x
  p.run=Boolean(pad.fast && pad.x && !p.carry && !p.grab)
  if (p.hop>0 && !p.carry && !p.grab && !p.h) {
    p.hop=0
    p.vh=10.5
    p.h=1
    g.sound('jump')
  }
  // Picking up and throwing require two distinct presses, even with auto-punch.
  const held=pad.light && pad.heavy ? 'both' : pad.light ? 'light' : pad.heavy ? 'heavy' : ''
  const button=p.pending || (p.carry || p.grab ? '' : held)
  if (button) {
    p.pending=''
    p.buffer=0
    takeAction(g,button,pad)
    return
  }
  if (pad.x || pad.y) {
    const length=Math.hypot(pad.x,pad.y)
    const speed=(p.carry || p.grab ? 2.15 : p.run ? 6.55 : 3.55)*(p.rush ? 1.24 : 1)
    p.walk=true
    p.x+=pad.x*speed/length
    p.y=clamp(p.y+pad.y*speed*.78/length,floorTop,floorBottom)
    p.stride+=speed*.071
    if (p.run && !p.h && g.tick%7===1) g.effect('dust',p.x-p.dir*14,p.y,0,14)
  }
  grab(g,p,pad)
}
