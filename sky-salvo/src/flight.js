import { MUZZLE, PIVOT, BASE, SEA, STEP, ammo, gateTypes } from './content.js'
import { targetAt, wallRadius } from './terrain.js'

export function trajectory(game,side,aim) {
  const {width,unit}=game.level
  const sign=side ? -1 : 1
  const height=11+aim.height*2.94
  const distance=aim.reach*unit
  const time=1.35+height*.00135+distance*.00034
  return {
    x:side ? width-MUZZLE : MUZZLE, y:PIVOT,
    vx:sign*distance/time, vy:-4*height/time,
    ax:aim.ammo===4 ? 0 : game.wind, ay:8*height/(time*time),
    kind:aim.ammo, drill:aim.ammo===1, blaze:0, split:false, next:0, combo:0
  }
}

function advance(p,t) {
  p.x+=(p.vx+p.ax*t/2)*t
  p.y+=(p.vy+p.ay*t/2)*t
  p.vx+=p.ax*t
  p.vy+=p.ay*t
}

export function gateLabel(g) {
  if (g.type==='add') return '+'+g.value
  if (g.type==='warp') return g.value>g.y ? '跃↓' : '跃↑'
  return g.factor ? '×'+g.factor : gateTypes[g.type].label
}

// Gates are ordered along the active team's route. The cursor is inherited
// by every child, including those that have just left a portal.
function cross(game,p) {
  const {gates,dir}=game
  while (p.next<gates.length && dir*(p.x-gates[p.next].x)>=0) {
    const g=gates[p.next++]
    if (Math.abs(p.y-g.y)>g.h/2) continue
    while (p.next<gates.length && gates[p.next].x===g.x) p.next++
    if (g.type==='drill') p.drill=true
    if (g.type==='blaze') p.blaze++
    if (g.type==='warp') p.y+=g.value-g.y
    return g
  }
}

function splits(game,p) {
  return p.kind===2 && !p.split && (p.x-game.splitX)*game.dir>=0
}

function landed(width,p) {
  return p.y>=SEA || (p.y>=BASE && (p.x<381 || p.x>width-381))
}

// Keep the same substeps for preview and collisions, including narrow
// openings in a cliff and shots in the fastest group of a long barrage.
const subdivisions=(p,dt)=>Math.max(1,Math.ceil(Math.max(Math.abs(p.vx),Math.abs(p.vy))*dt/2.8))

export function preview(game,aim,draw=true) {
  const {field,side}=game
  const p=trajectory(game,side,aim)
  const points=[],route=[]
  let body=null, count=countFor(game.team,game.mode,aim.ammo)
  let color='#fff'
  outer: for (let i=0;i<6/STEP;i++) {
    const steps=subdivisions(p,STEP)
    for (let j=0;j<steps;j++) {
      advance(p,STEP/steps)
      const g=cross(game,p)
      if (g) {
        route.push(g)
        if (g.factor) count*=g.factor
        if (g.type==='add') count+=g.value
        color=gateTypes[g.type].color
      }
      if (splits(game,p)) {
        p.split=true
        count*=game.team.stars
      }
      if (p.x<0 || p.x>=field.width || landed(field.width,p)) break outer
      const b=targetAt(field,side,p.x,p.y)
      if (b && (b.side>=0 || !p.drill)) {
        body=b
        break outer
      }
    }
    if (draw) points.push({x:p.x,y:p.y,color})
  }
  return {points,body,x:p.x,y:p.y,route,count,blaze:p.blaze}
}

// Center a tapped gate at the chosen reach. A prior portal translates y
// without changing velocity. Rocks are deliberately left for the player.
export function gateHeight(game,gate,aim) {
  let chosen=aim.height,error=Infinity
  const portals=game.gates.filter(g=>g.type==='warp' && (gate.x-g.x)*game.dir>0)
  for (let height=0;height<=100;height++) {
    const p=trajectory(game,game.side,{...aim,height})
    const yAt=x=>{
      const dx=x-p.x
      const disc=p.vx*p.vx+2*p.ax*dx
      if (disc<0) return Infinity
      const t=2*dx/(p.vx+game.dir*Math.sqrt(disc))
      return PIVOT+t*(p.vy+t*p.ay/2)
    }
    let y=yAt(gate.x)
    const entry=portals.find(g=>Math.abs(yAt(g.x)-g.y)<=g.h/2)
    if (entry) y+=entry.value-entry.y
    const delta=Math.abs(y-gate.y)
    if (delta<error) {chosen=height;error=delta}
  }
  return chosen
}

export function countFor(team,mode,kind=team.aim.ammo) {
  if (mode==='range') return ammo[kind].practice
  return ammo[kind].count+team.extra+team.quick
}

export class Salvo {
  constructor(game) {
    const {side,level,mode,team}=game
    this.game=game
    this.side=side
    this.dir=game.dir
    this.team=team
    this.kind=team.aim.ammo
    this.path=trajectory(game,side,team.aim)
    this.seedCount=game.computer ? level.cpu : countFor(team,mode)
    this.damage=ammo[this.kind].damage*(game.computer ? .55 : team.boost)
    this.interval=Math.min(.082,1.08/this.seedCount)
    this.released=0
    this.time=0
    this.live=[]
    this.front=this.path.x
    this.stats={total:this.seedCount,hits:0,damage:0,route:[],combo:0,peak:0,rockHits:0}
  }

  release() {
    const {game,path,kind,released,seedCount}=this
    const wave=seedCount===1 ? 0 : (released/(seedCount-1)-.5)*2
    const k=kind===4 ? .34 : 1
    const p={
      ...path,depth:0,age:0,
      vx:path.vx*(1+wave*.014*k),vy:path.vy+(Math.sin(released*2.4)*9+wave*8)*k
    }
    advance(p,67/Math.hypot(path.vx,path.vy))
    this.live.push(p)
    this.released++
    game.emit('release',p)
  }

  spread(p,n,star,reinforce=false) {
    const {random}=this.game
    const tight=reinforce || p.kind===4
    const wide=tight ? 15 : star ? 72 : p.drill ? 46 : 89
    const offset=random()
    for (let j=0;j<n;j++) {
      const a=2*(j+offset)/n-1
      const v=1+(random()-.5)*(tight ? .042 : star ? .083 : .125)
      this.live.push({
        ...p,vx:p.vx*v,vy:p.vy*v+wide*a,
        depth:p.depth+1,split:star || p.split,age:0
      })
    }
    this.stats.total+=n-1
  }

  blast(x,y,r) {
    const {field,emit}=this.game
    for (const b of field.rocks) {
      if (x+r>=b.x && x-r<b.x+b.w && y+r>=b.y && y-r<b.y+b.h) b.carve(x,y,r)
    }
    emit('blast',{x,y},r)
    this.ignite(x,y,r)
  }

  ignite(x,y,r) {
    for (const gem of this.game.field.crystals) {
      if (!gem.active || (gem.x-x)**2+(gem.y-y)**2>(r+25)**2) continue
      gem.active=false
      this.blast(gem.x,gem.y,171)
    }
  }

  hit(p,body) {
    const {game,stats}=this
    if (body.side<0) {
      stats.rockHits++
      const radius=(p.kind===3 ? 99 : p.drill ? 32 : 19)*(1+.45*p.blaze)
      if (p.kind===3) this.blast(p.x,p.y,radius)
      else {
        body.carve(p.x,p.y,radius)
        this.ignite(p.x,p.y,radius)
        game.emit('rock',p)
      }
      return !p.drill
    }
    const target=game.players[1-this.side]
    stats.hits++
    const damage=Math.round(this.damage*(1+.6*p.blaze))
    const power=p.kind===4 ? 2 : 1
    const shield=Math.min(damage*power,target.shield)
    target.shield-=shield
    const lost=Math.min(target.hp,damage-Math.ceil(shield/power))
    target.hp-=lost
    stats.damage+=lost+shield
    if (lost) body.carve(p.x,p.y,wallRadius(target.max,lost)*(p.kind===3 ? 1.6 : p.drill ? 1.18 : 1))
    game.emit('hit',p,shield>0)
    return true
  }

  move(p,dt) {
    const {game,stats}=this
    const steps=subdivisions(p,dt)
    p.age+=dt
    for (let j=0;j<steps;j++) {
      advance(p,dt/steps)
      const gate=cross(game,p)
      if (gate) {
        const first=!stats.route.includes(gate)
        if (first) stats.route.push(gate)
        if (gate.type!=='add' || first) {
          // Count consecutive gates on one lineage. Siblings that took
          // different exits cannot stack their bonuses on the HUD.
          p.combo++
          if (p.combo>stats.combo) {
            stats.combo=p.combo
            if (p.combo>1) game.emit('combo',gate,p.combo)
          }
          game.emit('gate',p,gate)
        }
        if (gate.factor || (first && gate.type==='add')) {
          this.spread(p,gate.factor || gate.value+1,false,gate.type==='add')
          return false
        }
      }
      if (splits(game,p)) {
        this.spread(p,this.team.stars,true)
        game.emit('star',p)
        return false
      }
      if (landed(game.field.width,p)) {
        game.emit(p.y>=SEA?'splash':'ground',p)
        return false
      }
      if (p.x<0 || p.x>=game.field.width || this.time>7) return false
      const body=targetAt(game.field,this.side,p.x,p.y)
      if (body && this.hit(p,body)) return false
    }
    return true
  }

  step(dt) {
    this.time+=dt
    if (this.released<this.seedCount && this.time>=this.released*this.interval) this.release()
    const {live}=this
    const n=live.length
    let next=0
    for (let i=0;i<n;i++) {
      const p=live[i]
      if (this.move(p,dt)) live[next++]=p
      if ((p.x-this.front)*this.dir>0) this.front=p.x
    }
    // Newly made children advance on the following tick, never twice in one tick.
    for (let i=n;i<live.length;i++) live[next++]=live[i]
    live.length=next
    if (next>this.stats.peak) this.stats.peak=next
    return this.released===this.seedCount && next===0
  }
}
