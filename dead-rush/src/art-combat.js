import { skillTarget } from './combat-range.js'
import { escortArts } from './art-escort.js'
import { fieldArts } from './art-field.js'
import { edgeArts } from './art-edge.js'

// A cast is a timeline in world space. Both the meshes and the combat
// step read the same marked positions, including mid-flight retargets.
const patterns={...escortArts,...fieldArts,...edgeArts}
export function createCast(f,enemy,full){
  const id=f.id,pattern=patterns[id]
  const targets=f.g.targets.filter(skillTarget)
  if(id==='hunt'||id==='surge'||id==='fuse')targets.sort((a,b)=>b.hp-a.hp)
  else if(id==='seeker')targets.sort((a,b)=>((b.speed||0)-(a.speed||0))||a.s-b.s)
  else targets.sort((a,b)=>a.s-b.s)
  const focus=enemy.boss?enemy:targets[0]
  const c={id,ox:f.x,x:focus.x,s:focus.s,full,marks:[],age:0,prev:-1,life:pattern.life,
    damage:0,kills:0,passes:[],next:0,index:0,heal:0,protected:0,energy:0}
  if(pattern.aim)pattern.aim(c,targets,f)
  return c
}
export function advanceCast(a,c,dt){
  c.prev=c.age
  c.age+=dt
  const pattern=patterns[c.id]
  for(let i=c.index;i<c.marks.length;i++){
    const p=c.marks[i]
    if(p.target){
      if(!skillTarget(p.target)){
        // Keep a late impact at the last advertised point. A seeker is
        // allowed to follow a new target until the very last frame.
        p.target=c.id==='seeker'||p.at-c.age>.14?a.f.target(p.x):null
      }
      if(p.target){p.x=p.target.x;p.s=p.target.s}
    }
    if(p.at<=c.age){
      if(pattern.land)pattern.land(a,c,p,i)
      c.index=i+1
    }
  }
  if(pattern.step)pattern.step(a,c)
}
