import { W, MUZZLE, PIVOT, BASE, SEA, STEP, ammo } from './content.js'
import { targetAt, wallRadius } from './terrain.js'

// Aiming and flying share the same starting state and constant acceleration.
// Reach = unperturbed horizontal landing distance, height = arc above the pivot.
export function trajectory(side, aim, wind) {
  const sign = side===0 ? 1 : -1
  const height = 11 + aim.height*2.94
  const distance = aim.reach*11.6
  const time = 1.38 + height*.00175 + (distance-900)*.00055
  return {
    x:side===0 ? MUZZLE : W-MUZZLE, y:PIVOT,
    vx:sign*distance/time, vy:-4*height/time, ax:wind, ay:8*height/(time*time)
  }
}

function advance(p,t) {
  p.x+=(p.vx+p.ax*t/2)*t
  p.y+=(p.vy+p.ay*t/2)*t
  p.vx+=p.ax*t
  p.vy+=p.ay*t
}

function onCenter(p, before, dir) {
  return dir*(before-W/2) < 0 && dir*(p.x-W/2) >= 0
}
function gateAt(gates,y) {
  return gates.find(g=>Math.abs(g.y-y)<=g.h/2)
}
const landed = p => p.y>=SEA || (p.y>=BASE && (p.x<381 || p.x>W-381))

export function preview(field, side, aim, gates, wind) {
  const p=trajectory(side,aim,wind)
  const dir=Math.sign(p.vx)
  const points=[]
  let gate, body
  for (let i=0;i<850;i++) {
    const x=p.x
    advance(p,STEP/2)
    if (onCenter(p,x,dir)) gate=gateAt(gates,p.y)
    if (i%3===0) points.push({x:p.x,y:p.y})
    body=targetAt(field,side,p.x,p.y)
    if (body && (body.side>=0 || aim.ammo!==1)) break
    if (landed(p) || p.x<0 || p.x>W) break
  }
  return { points, body, x:p.x, y:p.y, gate }
}

export function countFor(team,mode,kind=team.aim.ammo) {
  if (mode==='range') return [20,12,10][kind]
  return ammo[kind].count + team.extra + team.quick
}

export class Salvo {
  constructor(game) {
    const { side, level, mode, players } = game
    const team=players[side]
    const cpu=game.computer
    this.game=game
    this.side=side
    this.dir=side ? -1 : 1
    this.team=team
    this.kind=team.aim.ammo
    this.path=trajectory(side,team.aim,game.wind)
    this.seedCount=cpu ? level.cpu : countFor(team, mode)
    this.damage=Math.max(1,Math.round(ammo[this.kind].damage * (cpu ? .6 : team.boost)))
    this.interval=Math.min(.082,1.08/this.seedCount)
    this.released=0
    this.time=0
    this.live=[]
    this.stats={ total:this.seedCount, hits:0, damage:0, multiplied:0, multiplier:0, peak:0, rockHits:0 }
  }

  release() {
    const { game, path, kind, released, seedCount }=this
    const wave = seedCount===1 ? 0 : (released/(seedCount-1)-.5)*2
    const p={
      ...path, kind, depth:0, split:false,
      vx:path.vx*(1+wave*.021), vy:path.vy+Math.sin(released*2.4)*11+wave*10,
      age:0
    }
    advance(p,67/Math.hypot(path.vx,path.vy))
    this.live.push(p)
    this.released++
    game.emit('release',p)
  }

  // Fan out in even rows with small speed offsets. No hidden damage packets:
  // every single child continues with its own coordinates and collision tests.
  spread(p,n,star) {
    const { random }=this.game
    const wide=star ? 98 : this.kind===1 ? 60 : 121
    const offset=random()
    for (let j=0;j<n;j++) {
      const a=2*(j+offset)/n-1
      const v=1+(random()-.5)*(star ? .14 : .24)
      this.live.push({
        x:p.x, y:p.y, vx:p.vx*v, vy:p.vy*v + wide*a, ax:p.ax, ay:p.ay,
        kind:p.kind, depth:p.depth+1, split:star, age:0
      })
    }
    this.stats.total+=n-1
  }

  hit(p,body) {
    const { game, stats, damage }=this
    if (body.side<0) {
      const drill=p.kind===1
      const n=body.carve(p.x,p.y,drill?31:19)
      if (n) {
        stats.rockHits++
        game.emit('rock',p,n)
      }
      return !drill
    }
    const target=game.players[1-this.side]
    stats.hits++
    const shield=Math.min(damage,target.shield)
    target.shield-=shield
    const lost=Math.min(target.hp,damage-shield)
    target.hp-=lost
    stats.damage+=lost+shield
    if (lost) body.carve(p.x,p.y,wallRadius(target.max,lost)*(this.kind===1 ? 1.18 : 1))
    game.emit('hit',p,shield>0)
    return true
  }

  move(p,dt) {
    const { game,dir }=this
    const steps=Math.max(1,Math.ceil(Math.max(Math.abs(p.vx),Math.abs(p.vy))*dt/2.8))
    p.age+=dt
    for (let j=0;j<steps;j++) {
      const x=p.x
      advance(p,dt/steps)
      if (onCenter(p,x,dir)) {
        const gate=gateAt(game.gates,p.y)
        if (gate) {
          this.stats.multiplied++
          this.stats.multiplier=gate.factor
          this.spread(p,gate.factor,false)
          game.emit('gate',p,gate)
          return false
        }
      }
      if (p.kind===2 && !p.split && (p.x-W/2)*dir>=163) {
        this.spread(p,this.team.stars,true)
        game.emit('star',p)
        return false
      }
      if (landed(p)) {
        game.emit(p.y>=SEA?'splash':'ground',p)
        return false
      }
      if (p.x<-10 || p.x>W+10 || p.age>4) return false
      const body=targetAt(game.field,this.side,p.x,p.y)
      if (body && this.hit(p,body)) return false
    }
    return true
  }

  step(dt) {
    this.time+=dt
    if (this.released<this.seedCount && this.time>=this.released*this.interval) this.release()
    const { live }=this
    const n=live.length
    let next=0
    for (let i=0;i<n;i++) {
      const p=live[i]
      if (this.move(p,dt)) live[next++]=p
    }
    // Newly made children advance on the following tick, never twice in one tick.
    for (let i=n;i<live.length;i++) live[next++]=live[i]
    live.length=next
    if (next>this.stats.peak) this.stats.peak=next
    return this.released===this.seedCount && next===0
  }
}

