import { roster, floorTop, floorBottom, midfield } from './levels.js'
import { item, kick, passBall, fling, clamp } from './objects.js'
import { hoopOpponent } from './basketball.js'
import { driveKart } from './traffic.js'

export function body(x,y,hp) {
  return {
    x,y,h:0,vx:0,vh:0,dir:1,hp,maxHp:hp,inv:0,stun:0,down:0,
    walk:false,run:false,stride:0,flash:0,flying:false,held:false,lifted:0,
  }
}

export function enemy(kind,x,y,id) {
  const [hp,speed,wind,wait,damage,range,scale]=roster[kind]
  return {
    ...body(x,y,hp),kind,id,speed,wind,wait,damage,range,scale,dir:-1,boss:hp>=150,
    mode:'walk',move:'',age:0,cool:26+id*11%37,cycles:0,vanish:0,thrown:0,rideHp:0,
    twin:kind==='sun'||kind==='moon',
  }
}

// Gravity and ground contact are shared by knockdowns, throws and voluntary jumps.
export function gravity(g,f) {
  if (f.inv>0) f.inv--
  if (f.flash>0) f.flash--
  if (f.down>0) {
    f.down--
    if (f.down===0 && f.hp>0) {
      f.inv=f===g.hero ? 47 : 11
      f.cool=f.boss ? 3 : 22
    }
    return
  }
  f.x+=f.vx
  if (f.stun>0) f.stun--
  if (f.flying) f.walk=false
  else f.vx*=.76
  if (f.h>0 || f.vh>0 || f.flying) {
    f.h+=f.vh
    f.vh-=.68
    if (f.h <= 0) {
      f.h=0
      f.vh=0
      if (f.flying) {
        f.flying=false
        f.stun=0
        f.thrown=0
        f.down=f.hp<=0 ? 68 : f.boss ? 15 : 27
        f.vx=0
        g.sound('fall')
      }
      g.effect('dust',f.x,f.y,0,13)
    }
  }
}

function walk(f,dx,dy,speed) {
  const length=Math.hypot(dx,dy)
  f.walk=length>2
  if (!f.walk) return
  const scale=Math.min(1,speed/length)
  f.x+=dx*scale
  f.y+=dy*scale*.81
  f.stride+=speed*.103
}

export function winger() {
  return {...body(179,412,1),kind:'wing',id:-1,scale:1,mode:'walk',age:0,cool:0}
}

// Hold the open flank until a back-pass or a loose ball needs collecting.
function support(g) {
  const f=g.partner, b=g.ball, p=g.hero
  if (f.cool>0) f.cool--
  if (f.mode==='swing') {
    if (++f.age<13) return
    f.mode='walk'
  }
  const receive=b.receiver===f
  const loose=!b.receiver && (b.enemy || Math.abs(b.vx)<2) && b.x<p.x-38
  const intercept=loose && !f.cool && b.x<313
  const x=intercept ? b.x-13 : clamp(p.x-104,113,338)
  const y=intercept ? b.y : p.y>midfield+20 ? 269 : 405
  if (receive) f.walk=false
  else walk(f,x-f.x,y-f.y,intercept ? 2.9 : 2.2)
  f.x=clamp(f.x,86,372)
  f.dir=b.x>f.x ? 1 : -1
  if (!(intercept || receive) || b.h>35 || Math.abs(b.x-f.x)>29 || Math.abs(b.y-f.y)>26) return
  f.mode='swing'
  f.move='shoot'
  f.walk=false
  f.dir=p.x>f.x ? 1 : -1
  f.age=0
  f.cool=87
  passBall(g,p)
}

function soccer(g,f) {
  const p=g.hero
  const b=g.ball
  const keep=f.kind==='keeper'
  const striker=g.foes.filter(e=>e.kind==='boot' && e.hp>0 && !e.down && !e.held)
    .sort((a,z)=>Math.hypot(a.x-b.x,a.y-b.y)-Math.hypot(z.x-b.x,z.y-b.y))[0]
  const dx=b.x-f.x, dy=b.y-f.y
  const close=Math.abs(dx)<30 && Math.abs(dy)<25 && b.h<27
  f.dir=dx>0 ? 1 : -1
  if (close && !b.untilKick && f.cool<=0) {
    kick(g,b,-1,keep,(b.y-midfield)*.04,true)
    f.cool=keep ? 65 : 55
    f.mode='swing'
    f.move='shoot'
    f.age=0
    f.dir=-1
    return
  }
  if (keep) {
    const target=clamp(b.y+(b.x<390 ? g.savedSide*27 : 0),midfield-51,midfield+51)
    const reach=b.vx>4 && b.untilKick>8 ? 0 : 1.48
    walk(f,530-f.x,target-f.y,reach)
    f.dir=-1
  } else if (striker===f) {
    walk(f,dx+14,dy,2.24)
    if (p.x>f.x-76 && p.x<f.x-22 && Math.abs(p.y-f.y)<20 && f.cool<=0 && Math.abs(dx)<66) {
      windup(f,'slide')
    }
  } else {
    const side=f.id%2===0 ? 1 : -1
    walk(f,clamp(b.x+60,180,442)-f.x,midfield+side*62-f.y,1.91)
  }
}

function decide(f) {
  switch(f.kind) {
    case 'ram': return 'charge'
    case 'ranger': return 'dart'
    case 'archer': return f.cycles%3===2 ? 'slide' : 'fan'
    case 'drone': return 'dart'
    case 'marshal': return ['quickdraw','vault','salvo','dashkick'][f.cycles%4]
    case 'sun': return f.cycles%2===0 ? 'vault' : 'slide'
    case 'moon': return f.cycles%2===0 ? 'slide' : 'vault'
    case 'kite': return 'vault'
    case 'brute': return f.cycles%2===0 ? 'charge' : 'quake'
    case 'pilot': return ['charge','bomb','quake','bomb'][f.cycles%4]
    case 'tyre': return f.cycles%2===0 ? 'wheel' : 'charge'
    case 'chief': return f.cycles%3===2 ? 'quake' : 'volley'
    case 'roller':
    case 'boot': return 'slide'
    case 'specs':
    case 'slinger': return 'lob'
    default: return 'jab'
  }
}

function windup(f,move) {
  f.mode='wind'
  f.move=move
  f.age=0
  f.walk=false
  f.used=false
  f.cycles++
  f.prepare=f.wind-(f.boss && f.hp<f.maxHp*.5 ? 7 : 0)
}

function ranged(g,f) {
  const p=g.hero
  const wheel=f.move==='wheel'
  const volley=f.move==='volley' || f.move==='bomb'
  const speed=wheel ? 7.3 : f.boss ? 6.65 : 5.6
  const start=f.x+f.dir*28
  const duration=Math.max(9,Math.abs(p.x-start)/speed)
  const aim=clamp((p.y-f.y)/duration,-3.2,3.2)
  for (const spread of (volley ? [-2.2,0,2.2] : [0])) {
    const o=item(wheel ? 'wheel' : f.kind==='pilot' ? 'nut' : 'chalk',start,f.y)
    o.h=wheel ? 5 : 48*f.scale
    fling(o,speed*f.dir,aim+spread,wheel ? 4.8 : clamp(.273*(duration-2),1,13),true)
    g.things.push(o)
  }
  g.sound('swish')
}

function darts(g,f) {
  const fan=f.move==='fan' || f.move==='salvo'
  const fast=f.kind==='marshal'
  for (const slope of fan ? [-1.7,0,1.7] : [0]) {
    const o=item(fast ? 'pellet' : 'dart',f.x+f.dir*37,f.y)
    o.h=fast ? 53 : 44
    fling(o,f.dir*(fast ? 8.4 : 6.7),slope,0,true)
    g.things.push(o)
  }
  g.sound('dart')
}

const shooters=['dart','fan','quickdraw','salvo']
const arcs=['lob','volley','wheel','bomb']

function attack(g,f) {
  const p=g.hero
  const t=f.age
  const move=f.move
  if (shooters.includes(move)) {
    if (t===1 || (move==='quickdraw' && (t===10 || t===19))) darts(g,f)
  } else if (move==='vault' || move==='dashkick') {
    if (t===1) {
      f.vh=move==='vault' ? 8.8 : 4.3
      f.h=1
      g.effect('dust',f.x,f.y,f.dir,14)
    }
    if (t<26) {
      f.x+=f.dir*(move==='vault' ? 9.3 : 10.6)
      if (t<13) f.y+=clamp(p.y-f.y,-1.35,1.35)
      if (!f.used && Math.abs(p.x-f.x)<48 && Math.abs(p.y-f.y)<29 && Math.abs(p.h-f.h)<63) {
        g.hurt(f.damage,f.dir,7)
        f.used=true
      }
    }
  } else if (arcs.includes(move)) {
    if (t===1) ranged(g,f)
  } else if (move==='quake') {
    if (t===1) {
      g.effect('shock',f.x,f.y,0,22)
      g.shake=10
      g.sound('boom')
    }
    if (Math.hypot(p.x-f.x,(p.y-f.y)*1.4)<t*10+34 && t<14 && p.h<18 && !f.used) {
      f.used=true
      g.hurt(f.damage,Math.sign(p.x-f.x)||1,8)
    }
  } else if (move!=='shoot') {
    const rush=move==='charge' || move==='slide'
    if (rush && t<19) {
      f.x+=f.dir*(move==='charge' ? 10 : 8)
      if (t%5===1) g.effect('dust',f.x-f.dir*12,f.y,0,12)
    }
    const dx=(p.x-f.x)*f.dir
    if (!f.used && t<(rush ? 21 : 8) && dx>-18 && dx<(rush?49:62)*f.scale &&
      Math.abs(p.y-f.y)<(f.boss ? 36 : 24) && p.h<(move==='slide'?19:57)*f.scale) {
      f.used=true
      g.hurt(f.damage,f.dir,rush ? 6 : 2)
    }
  }
  if (t >= (move==='vault' || move==='dashkick' ? 37 : f.boss || move==='slide' ? 28 : 15)) {
    f.cool=f.wait
    f.age=0
    f.mode='walk'
  }
}

function think(g,f) {
  const p=g.hero
  if (f.cool>0) f.cool--
  f.age++
  if (f.mode==='wind') {
    if (f.age>=f.prepare) {
      f.age=0
      f.mode='swing'
      if (f.move!=='quake') g.sound('swish')
    }
    return
  }
  if (f.mode==='swing') {
    attack(g,f)
    return
  }
  if (g.soccer) {
    soccer(g,f)
    return
  }
  if (g.hoops) {
    hoopOpponent(g,f,walk)
    return
  }
  const dx=p.x-f.x, dy=p.y-f.y, d=Math.abs(dx)
  f.dir=dx<0 ? -1 : 1
  if (f.mode==='laugh') {
    if (d<160 || f.age>90 || p.action) f.mode='walk'
    else return
  }
  const move=decide(f)
  const projectile=arcs.includes(move)||shooters.includes(move)
  const limit=move==='quake' ? 115 : move==='charge' ? 178 :
    move==='slide' ? Math.min(f.range,159) : move==='vault' || move==='dashkick' ? 246 : f.range
  const align=shooters.includes(move) ? 23 : projectile ? 115 : move==='quake' ? 76 :
    move==='vault' ? 37 : f.boss ? 26 : 20
  // One acrobat circles behind while the other commits to the attack.
  if (f.twin) {
    const partner=g.foes.find(other=>other!==f && other.twin && other.hp>0)
    const sameSide=partner && (partner.x-p.x)*dx>0
    if (partner && (g.tick-g.lastDive<31 || (sameSide && f.kind==='moon' && d<184 && p.x>g.base+94 && p.x<g.base+535))) {
      const slot=f.kind==='moon' ? -1 : 1
      walk(f,p.x+slot*122-f.x,dy+slot*33,f.speed*1.41)
      return
    }
  }
  if (!f.cool && d<limit && Math.abs(dy)<align && !p.down && p.hp>0) {
    if (f.twin) g.lastDive=g.tick
    windup(f,move)
    return
  }
  // When waiting, different classmates circle to opposite sides of the target.
  const flank=f.id%2 ? -1 : 1
  const far=projectile ? 174 : move==='vault' ? 139 : 40
  const edge=f.x<g.base+63 || f.x>g.base+580
  const avoid=f.cool>27 && !edge
  const space=avoid ? far+42 : far
  const side=avoid ? flank*44 : 0
  const aim=edge && d<far ? dx : dx-f.dir*space
  walk(f,aim,dy+side,f.speed*(avoid ? .8 : 1))
}

export function stepFoes(g) {
  const p=g.hero
  if (g.soccer) support(g)
  for (const f of g.foes) {
    if (f.held) {
      const a=p.action
      f.lifted=a ? Math.min(1,a.time/4, (a.hit-a.time)/2) : 0
      f.x=p.x+p.dir*(46-f.lifted*40)
      f.y=p.y-.5
      f.h=5+f.lifted*77
      f.dir=-p.dir
      continue
    }
    gravity(g,f)
    if (f.thrown) {
      for (const other of g.foes) {
        if (other===f || other.hp<=0 || other.flying || other.down) continue
        if (Math.abs(f.x-other.x)<41 && Math.abs(f.y-other.y)<34 && f.h<100) {
          g.hitFoe(other,24,Math.sign(f.vx),7,6,'throw')
          f.thrown=0
          break
        }
      }
    }
    if (f.hp<=0) {
      if (!f.flying && ++f.vanish>=52 && g.sport) {
        const x=f.kind==='keeper' ? 536 : 455
        Object.assign(f,enemy(f.kind,x,midfield+(f.id%2?42:-42),f.id))
        f.inv=22
      }
    } else if (f.rideHp>0) {
      driveKart(g,f)
    } else if (!f.flying && !f.down && !f.stun) {
      think(g,f)
      for (const near of g.foes) {
        if (near.id>=f.id || near.hp<=0 || near.flying || near.held || near.down || near.rideHp>0) continue
        const dx=f.x-near.x, dy=f.y-near.y
        if (Math.abs(dx)<35 && Math.abs(dy)<26) {
          f.y+=dy>=0 ? .85 : -.85
          f.x+=dx>=0 ? .65 : -.65
        }
      }
    }
    if (f.x<g.base+23 || f.x>g.base+617) {
      if (f.flying) f.vx*=-.33
      f.x=clamp(f.x,g.base+23,g.base+617)
    }
    f.y=clamp(f.y,floorTop,floorBottom)
  }
  if (!g.sport) g.foes=g.foes.filter(f=>f.vanish<52)
}
