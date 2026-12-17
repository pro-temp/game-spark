// A defeated ruler's flag can be raised on any solo route. One at a time.
// The first star is free. Each subsequent star is an investment in a route.
export const flags=[
  {name:'白浪王旗',effect:n=>'穿过绿门的弹伤害 +'+(15+5*n)+'%。'},
  {name:'日冕王旗',effect:n=>'金门倍率 +'+(3+n)+'（上限 ×60）。'},
  {name:'冰冠王旗',effect:n=>'对护盾伤害 +'+(30+10*n)+'%。'},
  {name:'绯樱王旗',effect:n=>'换弹命中敌堡后，本轮结束获 '+(4+n)+'% 护盾。'},
  {name:'熔甲王旗',effect:n=>'每引爆 1 颗火晶，后续伤害 +'+(12+4*n)+'%（每轮最多 3 颗）。'},
  {name:'弦月王旗',effect:n=>'连穿至少 3 扇门的弹伤害 +'+(25+5*n)+'%。'}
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
