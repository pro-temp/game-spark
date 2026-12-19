import { flagText } from './copy.js'

// A defeated ruler's flag can be raised on any solo route. One at a time.
// The first star is free. Each subsequent star is an investment in a route.
export const flags=[
  {name:flagText.azure.name,effect:n=>flagText.azure.effect(15+5*n)},
  {name:flagText.honey.name,effect:n=>flagText.honey.effect(3+n)},
  {name:flagText.aurora.name,effect:n=>flagText.aurora.effect(30+10*n)},
  {name:flagText.blossom.name,effect:n=>flagText.blossom.effect(4+n)},
  {name:flagText.caldera.name,effect:n=>flagText.caldera.effect(12+4*n)},
  {name:flagText.orbit.name,effect:n=>flagText.orbit.effect(25+5*n)}
]
export const costs=[0,240,680,1560,3300]
export function awarded(log,i){
  return Boolean(log.stars[i*4+3])||log.voyage.wave>=(i+1)*5
}

export function raise(log,i,improve){
  if(!flags[i]||!awarded(log,i))return false
  const h=log.port
  if(improve){
    const n=h.flags[i]
    if(n>=costs.length||h.coins<costs[n])return false
    h.coins-=costs[n]
    h.flags[i]++
  }else{
    h.flag=h.flag===i?-1:i
  }
  return true
}
