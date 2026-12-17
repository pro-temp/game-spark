import { clearedDifficulty } from './difficulty.js'

export const heroes = {
  assault: {
    unlock:0,bonus:0,name:'猎隼',role:'突击兵',icon:'bolt',color:'#ffbf38',
    skill:'狂暴扫射', short:'狂暴', action:'弹道 +4，射速 +55%',
    passive:'达到 20 连杀后，射速 +10%',
    description:'火力全开清扫前方全场，额外增加 4 路子弹，射速提升 55%。',
  },
  frost: {
    unlock:0,bonus:0,name:'霜翎',role:'冰控兵',icon:'frost',color:'#6aedff',
    skill:'极寒冰封', short:'冰封', action:'冻结前方尸群，结束碎冰清场',
    passive:'每开火 5 次附带减速效果',
    description:'冻结前方全场普通尸群，结束时引爆碎冰清场；首领虽不冻结，但期间承受双倍伤害。',
  },
  guard: {
    unlock:0,bonus:0,name:'磐石',role:'重装兵',icon:'shield',color:'#ff7854',
    skill:'无敌反震', short:'反震', action:'期间无敌，格挡首领重击可反伤',
    passive:'每波自带 1 层护盾',
    description:'期间免疫所有伤害，开启、受击与结束时震击前方全场；挡住首领重击时，额外反弹其 8% 最大生命。',
  },
  volt: {
    unlock:3,bonus:20,name:'雷枭',role:'风暴统领',icon:'thunder',color:'#ceff40',
    skill:'万雷天引',short:'雷暴',action:'连续降雷，每次最多连锁 8 敌',
    passive:'每开火 6 次触发一次连锁雷击',
    description:'每 0.4 秒向视野内敌人降下天雷，优先锁定首领，每次最多连锁 8 个目标。',
  },
  phoenix: {
    unlock:6,bonus:30,name:'赤鸾',role:'不死凰卫',icon:'phoenix',color:'#ff9347',
    skill:'焚天凰翼',short:'凰焰',action:'火凤横扫全场并回复生命',
    passive:'每局首次倒下原地复活，回复 50 生命',
    description:'每秒唤出一只火凤横扫前方全场并回复 5 生命，对首领造成 7 倍伤害。',
  },
  eclipse: {
    unlock:9,bonus:40,name:'夜冕',role:'虚空领主',icon:'eclipse',color:'#e39aff',
    skill:'永夜黑洞',short:'黑洞',action:'黑洞聚拢尸群，坍缩时引爆',
    passive:'两道影分身每开火 4 次同步齐射',
    description:'召唤黑洞牵引并减速前方尸群，期间分身攻速翻倍；结束坍缩时额外削去首领 8% 最大生命。',
  },
  tide: {
    unlock:'normal',bonus:50,name:'星澜',role:'星海领航',icon:'fluke',color:'#6dffdb',
    skill:'星海鲸落',short:'唤鲸',action:'唤鲸冲击，再按可提前无敌俯冲',
    passive:'走遍左中右三路掀起潮汐，回复 8 能量',
    description:'星鲸每 0.5 秒冲击前方全场；开大期间走遍三路可强化鲸落（最高 3 层）。开启 1.2 秒后再按可提前俯冲（期间无敌），额外削去首领 6%–12% 最大生命。',
  },
  chrono: {
    unlock:'hard',bonus:60,name:'刻昼',role:'逆时执政官',icon:'dial',color:'#ffda78',
    skill:'逆时王庭',short:'回溯',action:'记录弹伤，结束倒转时钟再结算',
    passive:'停步每 0.7 秒蓄 1 枚齿轮，移动时发射（满 3 枚扫三路）',
    description:'每秒震击前方全场；结束时令敌人再受期间 80% 弹伤，自身生命回溯至开大前（保留期间多回的血）。期间受致命伤自动触发回溯。',
  },
  fox: {
    unlock:'hell',bonus:70,name:'绯璃',role:'九尾灵主',icon:'fox',color:'#ff799e',
    skill:'九尾焚界',short:'唤灵',action:'召九尾清场，再按消耗魂火追击',
    passive:'每 6 杀或 4 次命中首领攒 1 缕魂火，每 3 缕每秒自动追击',
    description:'九尾每 0.5 秒横扫前方全场；再按大招每次消耗至多 3 缕魂火追击敌人并每缕回 3 生命。单次大招燃满 9 缕，引爆赤月额外削去首领 15% 最大生命。',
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
