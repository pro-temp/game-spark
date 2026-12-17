// Only the 24-wave campaign and its final duel use these multipliers.
// Enemy durability is separate from g.scale, which also powers player skills.
export const difficulties={
  normal:{name:'普通',color:'#ffd16a',score:'high',reward:'tide',
    hp:1,boss:1,damage:1,speed:1,interval:1,raiders:0,
    rule:'四章 24 波，击败终极首领'},
  hard:{name:'困难',color:'#ff9860',score:'hardHigh',reward:'chrono',requires:'normal',
    hp:1.35,boss:1.3,damage:1.2,speed:1.1,interval:.9,raiders:1,
    rule:'尸潮先锋冲锋，首领生命 +30%'},
  hell:{name:'地狱',color:'#ff658f',score:'hellHigh',reward:'fox',requires:'hard',
    hp:1.75,boss:1.65,damage:1.45,speed:1.2,interval:.8,raiders:2,
    rule:'双先锋夹击，地火追踪当前站位'},
}
export const victoryMedal=1<<4
export const isDifficulty=id=>typeof id==='string'&&Object.hasOwn(difficulties,id)
export function clearedDifficulty(id,prefs){
  // Both legacy proofs predate difficulty selection and count as normal.
  if(id==='normal')return prefs.victories>0||(prefs.medals&victoryMedal)!==0
  return prefs[id+'Wins']>0
}
export const canStart=(id,prefs)=>isDifficulty(id)&&
  (id==='normal'||clearedDifficulty(difficulties[id].requires,prefs))
export const campaignName=g=>difficulties[g.run.difficulty].name+'突围'
