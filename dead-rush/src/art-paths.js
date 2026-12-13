import { skillTarget } from './combat-range.js'

export const lerp=(a,b,k)=>a+(b-a)*k
export const limit=k=>Math.max(0,Math.min(1,k))
export const crossed=(c,t)=>c.prev<t&&c.age>=t

export function aim(c,list,n,first,gap){
  for(let i=0;i<n;i++){
    const target=list[i%list.length]
    c.marks.push({x:target.x,s:target.s,at:first+gap*i,target})
  }
}
export function impact(a,x,s,weight=1){
  const g=a.f.g
  if(g.finishing)return
  g.fx.sparks(x,1.36,s,a.art.color,Math.ceil(9*weight),4.5*weight)
  if(weight<1)return
  g.fx.shake(Math.min(.85,.32*weight))
  a.strength=Math.max(a.strength,Math.min(1,weight*.61))
}
export function nearby(a,p,r,action){
  for(const m of a.f.g.targets)if(skillTarget(m)&&
    (p.x-m.x)**2+(p.s-m.s)**2<=(r+m.r)**2)action(m)
}
export function blast(a,p,r,power,force){
  nearby(a,p,r,m=>a.hit(m,power,force,power>=3))
}

// A moving front owns one set of targets per pass. Even at the edge of a
// lane an enemy can only take one hit per forward or returning stroke.
export function sweep(a,c,key,test,action){
  const hit=c.passes[key]||(c.passes[key]=new Set())
  for(const m of a.f.g.targets){
    if(!skillTarget(m)||hit.has(m)||!test(m))continue
    hit.add(m)
    action(m)
  }
}
export function onLine(m,x,s,tx,ts,r){
  const dx=tx-x,ds=ts-s
  const u=limit(((m.x-x)*dx+(m.s-s)*ds)/(dx*dx+ds*ds||1))
  return (m.x-x-u*dx)**2+(m.s-s-u*ds)**2<=(m.r+r)**2
}
export function tickLine(a,c,key,x,s,tx,ts,r,power,force){
  sweep(a,c,key,m=>onLine(m,x,s,tx,ts,r),m=>a.hit(m,power,force))
}
export function crossRoad(a,c,key,z,action){
  sweep(a,c,key,m=>Math.abs(m.s-z)<=Math.min(m.r,1.2)+.63,action)
}
