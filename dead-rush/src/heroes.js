import { skillReach } from './combat-range.js'
import { clearedDifficulty } from './difficulty.js'

export const heroes = {
  assault: {
    unlock:0,bonus:0,name:'猎隼',role:'突击兵',icon:'bolt',color:'#ffbf38',
    skill:'狂暴爆发', short:'狂暴', action:'弹道 +4，射速提升 55%',
    passive:'20 连杀后射速提高 10%',
    description:`爆发时清扫前方 ${skillReach} 米，额外发射 4 路子弹，射速提高 55%。`,
  },
  frost: {
    unlock:0,bonus:0,name:'霜翎',role:'冰控兵',icon:'frost',color:'#6aedff',
    skill:'极寒封锁', short:'冰封', action:`冰封前方 ${skillReach} 米，结束时碎冰清场`,
    passive:'每 5 轮齐射附带减速',
    description:`冻结前方 ${skillReach} 米内的尸群，结束时粉碎冰雕。范围内的首领仍能行动，受到双倍伤害。`,
  },
  guard: {
    unlock:0,bonus:0,name:'磐石',role:'重装兵',icon:'shield',color:'#ff7854',
    skill:'反震壁垒', short:'反震', action:'免疫伤害，格挡首领重击可反伤',
    passive:'每波自带 1 层护盾',
    description:`免疫伤害，开启、受击和结束时震击前方 ${skillReach} 米。挡住首领重击时，额外反弹其最大生命值的 8%。`,
  },
  volt: {
    unlock:3,bonus:20,name:'雷枭',role:'风暴统领',icon:'thunder',color:'#ceff40',
    skill:'万雷天引',short:'雷暴',action:'连续降雷，每击最多连锁 8 个目标',
    passive:'每 6 轮齐射引发一次连锁电击',
    description:`每 0.4 秒向前方 ${skillReach} 米内的敌人降下天雷，优先锁定首领，最多连锁 8 个目标。`,
  },
  phoenix: {
    unlock:6,bonus:30,name:'赤鸾',role:'不死凰卫',icon:'phoenix',color:'#ff9347',
    skill:'焚天凰翼',short:'凰焰',action:'火凤掠过桥面，清场并恢复生命',
    passive:'每局首次倒下时复活，恢复 50 生命',
    description:`每秒唤出一只火凤横扫前方 ${skillReach} 米，每次恢复 5 生命。火凤对首领造成 7 倍伤害。`,
  },
  eclipse: {
    unlock:9,bonus:40,name:'夜冕',role:'虚空领主',icon:'eclipse',color:'#e39aff',
    skill:'永夜星蚀',short:'星蚀',action:'黑日聚拢尸群，坍缩时引爆',
    passive:'两道影分身每 4 轮齐射协同攻击',
    description:`黑日牵引并减速前方 ${skillReach} 米内的尸群，分身攻击频率翻倍。坍缩时额外削去范围内首领 8% 最大生命。`,
  },
  tide: {
    unlock:'normal',bonus:50,name:'星澜',role:'星海领航者',icon:'fluke',color:'#6dffdb',
    skill:'星海鲸落',short:'唤鲸',action:'唤鲸起潮，再按一次提前鲸落',
    passive:'踏星引潮 · 走遍三道，掀起潮汐并回 8 能量',
    description:`星鲸每半秒冲击前方 ${skillReach} 米。引潮改为强化鲸落，最多 3 层。开大 1.2 秒后再按可提前俯冲，到时自动俯冲。俯冲时无敌，额外削去首领 6% 至 12% 最大生命。`,
  },
  chrono: {
    unlock:'hard',bonus:60,name:'刻昼',role:'逆时执政官',icon:'dial',color:'#ffda78',
    skill:'逆时王庭',short:'回溯',action:'记录弹伤，倒转时钟再结算',
    passive:'停步每 0.7 秒蓄一轮，起步释放，满蓄扫三道',
    description:`王庭每秒震击前方 ${skillReach} 米。结束时，范围内敌人再次承受期间弹伤的 80%。自身生命回到开大时的数值，保留额外治疗。受到致命伤时立即回溯。`,
  },
  fox: {
    unlock:'hell',bonus:70,name:'绯璃',role:'九尾灵主',icon:'fox',color:'#ff799e',
    skill:'九尾焚界',short:'唤灵',action:'召九尾，再按消耗魂火追击',
    passive:'击杀或命中首领攒魂火，每 3 缕每秒追击一次',
    description:`每 6 杀或 4 轮齐射命中首领，凝 1 缕魂火。九尾每半秒扫过前方 ${skillReach} 米。再按燃烧至多 3 缕追击，每缕回 3 生命。一次大招燃满 9 缕，赤月额外削去首领 15% 最大生命。`,
  },
}
export const heroIds=Object.keys(heroes)
export const champions=heroIds.filter(id=>heroes[id].unlock)
export function canDeploy(id,progress) {
  if(!heroIds.includes(id))return false
  const goal=heroes[id].unlock
  return typeof goal==='number'?progress.cleared>=goal:clearedDifficulty(goal,progress)
}
export const SKILL_SECONDS=5
