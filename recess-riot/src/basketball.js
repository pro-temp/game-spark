import { midfield } from './levels.js'

export const basketX = 82
export const rimHeight = 127
export const threeLine = 265
const radius = 16
const dribbleDistance = 26
const hoop = ours => ours ? 640-basketX : basketX

export function basketOwner(g, f) {
  return g.hoops && g.ball.holder===f
}

function control(g,f) {
  const b=g.ball
  b.holder=f
  b.moving=false
  b.vx=b.vy=b.vh=0
  b.untilKick=15
  f.cool=26
  g.sound('dribble')
}

export function loseBall(g,f) {
  if (!basketOwner(g,f)) return
  const b=g.ball
  b.holder=null
  b.vh=5
  b.vx=-f.dir*3.1
  b.untilKick=10
}

function shoot(g,f) {
  const b=g.ball
  const ours=f===g.hero
  const x=hoop(ours)
  const distance=Math.hypot(f.x-x,(f.y-midfield)*1.25)
  const dunk=f.h>20 && distance<88
  // Each attempt follows a parabola through the plane of the rim. Long
  // throws need a jump. A defender close to the release can deflect it.
  const points=distance>=threeLine ? 3 : 2
  const long=distance>(f.h>15 ? 444 : 344)
  const defended=ours && f.h<18 && g.foes.some(e=>e.hp>0 && !e.stun && !e.flying &&
    !e.down && Math.abs(e.y-f.y)<25 && Math.abs(e.x-f.x)<42 && e.x>f.x)
  b.holder=null
  b.x=f.x+(x>f.x ? 19 : -19)
  b.y=f.y
  b.h=f.h+72
  const miss=long || defended
  const duration=dunk ? 12 : Math.round(21+distance*.058)
  b.shot={
    age:0,duration,ours,points,dunk,
    fromX:b.x,fromY:b.y,fromH:b.h,
    toX:x+(miss ? (ours ? -27 : 27) : 0),toY:midfield,
    arc:dunk ? 22 : Math.min(89,53+distance*.07),
  }
  g.sound('swish')
  if (defended) g.effect('block',f.x+24,f.y-90,0,18)
}

export function handleBasketAction(g, a) {
  if (!g.hoops) return false
  const b=g.ball, p=g.hero
  if (b.shot) return false
  const close=Math.abs(b.x-p.x)<55 && Math.abs(b.y-p.y)<37 && b.h<p.h+64
  if (!b.holder && close && !b.untilKick) control(g,p)
  if (b.holder!==p) return false
  if (a.button==='heavy' && a.aim>=0) {
    // A chest pass is a live ball: it can knock a defender aside.
    b.holder=null
    b.h=p.h+35
    b.vx=p.dir*11
    b.vy=a.aim*3
    b.vh=2
    b.untilKick=9
    b.moving=true
    b.enemy=false
    g.sound('ball')
  } else {
    shoot(g,p)
  }
  return true
}

export function stepBasket(g,b) {
  if (b.shot) {
    const shot=b.shot
    const t=++shot.age/shot.duration
    b.x=shot.fromX+(shot.toX-shot.fromX)*t
    b.y=shot.fromY+(shot.toY-shot.fromY)*t
    b.h=shot.fromH+(rimHeight-radius-shot.fromH)*t+4*t*(1-t)*shot.arc
    b.spin+=shot.ours ? .22 : -.22
    if (t>=1) {
      b.shot=null
      b.moving=false
      b.untilKick=5
      if (Math.abs(b.x-hoop(shot.ours))<=13) {
        b.h-=24
        g.goal(shot.ours,shot.points,shot.dunk)
      } else {
        b.vx=shot.ours ? -5 : 5
        b.vy=(shot.fromY<midfield ? 1 : -1)*2.3
        b.vh=3
        g.sound('clank')
        g.effect('impact',b.x,b.y-rimHeight,0,9)
      }
    }
    return true
  }
  if (b.holder) {
    const f=b.holder
    if (b.untilKick>0) b.untilKick--
    const phase=(g.tick%22)/22
    b.x=f.x+f.dir*dribbleDistance
    b.y=f.y+3
    b.h=f.h+4+Math.abs(Math.sin(phase*Math.PI))*33
    b.spin+=.13*f.dir
    if (!f.h && !phase) g.sound('dribble')
    return true
  }
  if (!b.untilKick && b.h<47 && Math.abs(b.vx)<7) {
    const nearest=[g.hero,...g.foes].find(f=>!f.stun && !f.flying && !f.down && f.hp>0 &&
      f.h<28 && Math.abs(f.x-b.x)<34 && Math.abs(f.y-b.y)<29)
    if (nearest) {
      control(g,nearest)
      return true
    }
  }
  return false
}

export function hoopOpponent(g,f,walk) {
  const b=g.ball, p=g.hero
  if (b.holder===f) {
    f.dir=-1
    if (f.x<=282 && !f.cool) {
      f.mode='swing'
      f.age=0
      f.move='shoot'
      shoot(g,f)
    } else walk(f,190-f.x,midfield-f.y,2)
    return
  }
  const big=f.kind==='center'
  const us=b.holder===p
  let x=b.x, y=b.y
  if (us) {
    x=big ? Math.max(447,p.x+38) : p.x+22
    y=p.y
    if (!f.cool && !b.untilKick && !p.h && Math.abs(f.x-b.x)<22 && Math.abs(f.y-b.y)<23) {
      control(g,f)
      g.effect('block',p.x,p.y-88,0,16)
      return
    }
  } else if (b.holder) {
    x=b.holder.x+70
    y=midfield+62
  } else if (b.shot) {
    x=b.shot.toX+(big ? -64 : 84)
    y=midfield+(big ? 40 : -40)
  } else if (big && b.x<381) {
    x=461
    y=midfield
  }
  f.dir=x>f.x ? 1 : -1
  walk(f,x-f.x,y-f.y,f.speed)
}
