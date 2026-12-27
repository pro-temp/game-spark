import { SEA, BASE } from '../content.js'
import { advance, cross, gatesFor, landed, multiplier, splits, subdivisions } from '../aim.js'
import { splitCount } from '../armory.js'
import { targetAt, STRIP } from '../terrain.js'
import { spread } from './projectiles.js'
import { passGate } from './gates.js'
import { checkExit, hitRock, ignite, revive } from './collisions.js'

export function moveProjectile(salvo,p,dt){
  const {game}=salvo
  const {field}=game
  const checkSplit=salvo.divides&&!p.split
  if(!p.entering){
    const x=p.x+(p.vx+p.ax*dt/2)*dt
    const y=p.y+(p.vy+p.ay*dt/2)*dt
    // Integrate an empty arc in one step. Use the original sub-steps if
    // the segment could cross a gate, a split point or any solid cell.
    if(x>=0&&x<field.width&&Math.abs(x-p.x)<STRIP&&
      (p.next>=game.gates.length||salvo.dir*(x-game.gates[p.next].x)<0)&&
      (!checkSplit||salvo.dir*(x-game.splitX)<0)&&
      Math.max(y,p.y)<Math.min(field.sky[Math.floor(x/STRIP)],field.sky[Math.floor(p.x/STRIP)])){
      p.x=x;p.y=y;p.vx+=p.ax*dt;p.vy+=p.ay*dt
      if(salvo.probeGems)ignite(salvo,p,p.x,p.y,salvo.m.E06?15:55)
      return true
    }
  }
  return trace(salvo,p,dt,checkSplit)
}

function trace(salvo,p,dt,checkSplit){
  const {game}=salvo,{field}=game
  const steps=subdivisions(p,dt),h=dt/steps
  for(let j=0;j<steps;j++){
    advance(p,h)
    if(p.next<game.gates.length&&(p.x-game.gates[p.next].x)*salvo.dir>=0){
      const door=game.gates[p.next]
      if(salvo.gun===14&&p.shot&&!salvo.openDoor&&!salvo.firstGate&&multiplier(door)&&
        (p.x-door.x)*salvo.dir>=0){
        salvo.openDoor=true
        game.gates=gatesFor(game)
      }
      const g=cross(game,p)
      if(g&&passGate(salvo,p,g))return false
    }
    if(checkSplit&&splits(game,p)){
      spread(salvo,p,p.kind===0?3:splitCount(salvo.team,salvo.kind),true)
      if(salvo.see('star'+p.shot))game.emit('star',p)
      return false
    }
    if(p.x<0||p.x>=field.width)return false
    if(p.y<field.roof[Math.floor(p.x)])continue
    if(landed(field,p)){
      if(salvo.kind===7&&!p.reborn){revive(salvo,p,null);return true}
      if(salvo.gun===24&&!p.jumped){
        p.jumped=true
        p.vy=-Math.sqrt(2*p.ay*40*(p.shot+1))
        p.y=(p.y>=SEA?SEA:BASE)-1
        return true
      }
      salvo.stats.missed++
      if(salvo.stats.missed%15===1)game.emit(p.y>=SEA?'splash':'ground',p)
      return false
    }
    const body=targetAt(field,salvo.side,p.x,p.y)
    if(body){
      if(body.side>=0){salvo.impact.hit(p);return false}
      if(hitRock(salvo,p,body))return false
    }
  }
  if(salvo.probeGems)ignite(salvo,p,p.x,p.y,salvo.m.E06?15:55)
  if(p.entering||salvo.probeHoles)checkExit(salvo,p)
  return true
}
