// A defeated ruler's flag can be raised on any solo route. One at a time.
// The first star is free. Each subsequent star is an investment in a route.
export const flags=[
  {name:'白浪旗',effect:n=>'穿过绿门的弹多打 '+(15+5*n)+'% 伤害。'},
  {name:'日冕旗',effect:n=>'金门倍率 +'+(3+n)+'，最高 ×60'},
  {name:'冰冠旗',effect:n=>'打护盾时多造成 '+(30+10*n)+'% 伤害。'},
  {name:'樱舞旗',effect:n=>'换一种弹药打中敌堡，打完加 '+(4+n)+'% 护盾。'},
  {name:'烬甲旗',effect:n=>'每引爆一颗火晶，接下来的伤害提高 '+(12+4*n)+'%。每轮最多算 3 颗。'},
  {name:'弦月旗',effect:n=>'连穿至少 3 扇门的弹多打 '+(25+5*n)+'% 伤害。'}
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
