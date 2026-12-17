// 11 ammo entries followed by the 30 gun IDs. Count a complete effective
// salvo once, including multi-barrel shots, delayed finishers and replays.
export const needed=5
export const entries=41
export const gunIndex=id=>10+id
export const mastered=(team,kind)=>kind<5&&team.gear.book[kind]>=needed
export const evolutions=[
  {name:'金爪追击',effect:'单轮命中满 500 发，结算后追加本轮直接伤害的 25%。'},
  {name:'透岩钻头',effect:'单轮凿碎 300 格岩石，下轮任意弹药均可穿透第 1 块岩石。'},
  {name:'流星增殖',effect:'每颗流星弹分裂为 4 颗星弹（搭配「五连流星」时为 6 颗）。'},
  {name:'连环爆破',effect:'每炮首次撞岩时，沿弹道向前追加 2 次爆炸。'},
  {name:'疾电充能',effect:'单轮命中满 300 发，本轮结束后冷却 -1 轮。'}
]

export function register(h,report){
  const {stats,gun,ammo}=report
  if(!stats.hits&&!stats.mined)return
  h.book[gunIndex(gun)]++
  const uses=++h.book[ammo]
  if(ammo<evolutions.length&&uses===needed)stats.awakened=ammo
}
