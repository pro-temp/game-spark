import { flagText } from './copy.js'

// A defeated ruler's flag can be raised on any solo route. One at a time.
// The first star is free. Each subsequent star is an investment in a route.
export const flags=[
  [flagText.azure,15,5],[flagText.honey,3,1],[flagText.aurora,30,10],
  [flagText.blossom,4,1],[flagText.caldera,12,4],[flagText.orbit,25,5],
  [flagText.jade,3,1],[flagText.storm,18,4],[flagText.eclipse,8,2]
].map(([flag,base,step])=>({...flag,effect:n=>flag.effect(base+step*n)}))
export const costs=[0,240,680,1560,3300]
export const voyageFlags=6
export function awarded(log,i){
  return Boolean(log.stars[i*4+3])||i<voyageFlags&&log.voyage.wave>=(i+1)*5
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
