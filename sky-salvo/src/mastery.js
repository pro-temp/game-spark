// 11 ammo entries followed by the 30 gun IDs. Count a complete effective
// salvo once, including multi-barrel shots, delayed finishers and replays.
export const needed=5
export const entries=41
export const gunIndex=id=>10+id
export const mastered=(team,kind)=>kind<5&&team.gear.book[kind]>=needed
export const evolutions=[
  {name:'金爪连珠',effect:'一轮打中 500 发，猫爪就会在最后补上这轮炮弹伤害的 25%。'},
  {name:'晶锥钻地',effect:'打碎 300 格岩石，下轮换什么弹都能穿过第一块岩石。'},
  {name:'星簇流星',effect:'每颗流星弹能分出 4 颗星屑。有「星屑风暴」时能分出 6 颗。'},
  {name:'熔核爆破',effect:'每炮第一次撞到岩石时，还会往前接连炸两次。'},
  {name:'疾电雷光',effect:'一轮打中 300 发，雷光弹就能少等 1 轮。'}
]

export function register(h,report){
  const {stats,gun,ammo}=report
  if(!stats.hits&&!stats.mined)return
  h.book[gunIndex(gun)]++
  const uses=++h.book[ammo]
  if(ammo<evolutions.length&&uses===needed)stats.awakened=ammo
}
