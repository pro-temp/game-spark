import { regularCount } from './content.js'

// 11 ammo entries followed by the 30 gun IDs. Count a complete effective
// salvo once, including multi-barrel shots, delayed finishers and replays.
export const needed=5
export const entries=41
export const gunIndex=id=>10+id
export const mastered=(team,kind)=>kind<regularCount&&team.gear.book[kind]>=needed
export { evolutions } from './copy.js'

export function register(h,report){
  const {stats,gun,ammo}=report
  if(!stats.hits&&!stats.mined)return
  h.book[gunIndex(gun)]++
  const uses=++h.book[ammo]
  if(ammo<regularCount&&uses===needed)stats.awakened=ammo
}
