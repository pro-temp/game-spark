import { ammo, gateTypes } from './content.js'
import { guns, loadout, cooldown, mostDelayed, splitCount } from './armory.js'
import { claim } from './rewards.js'
import { gatesFor } from './aim.js'
import { mastered, evolutions } from './mastery.js'

export function duration(card,team,offer=false){
  const {id,term}=card
  if(card.max>1)return '本局 · '+((team.mods[id]||0)+Number(offer))+'/'+card.max+' 层'
  if(id==='I10')return '立即换炮'
  if(term==='下轮')return '下轮生效'
  if(!offer&&team.timers[id])return '剩 '+team.timers[id]+' 轮'
  if(offer&&card.ammo>=0&&cooldown(team,card.ammo))return '本局 · 解除冷却'
  if(term==='常驻'||term==='组合')return '本局有效'
  if(term==='即时')return '立即生效'
  if(term==='即时＋本轮'||term==='本轮')return '仅限本轮'
  if(term==='每关一次')return '每局一次'
  if(term==='下次受击')return '下次受击'
  return '持续 '+term
}

// Only forecast cards that affect equipment. Use the combat rules on a
// private copy: looking at a card must never spend a reroll or repair a wall.
function equipped(g,id){
  const p=g.team
  const team={...p,hand:p.hand.slice(),perks:p.perks.slice(),mods:{...p.mods},timers:{...p.timers},ready:p.ready.slice()}
  const test={...g,team,computer:false}
  claim(test,id)
  return test
}

function stock(g,id,kind){
  const before=loadout(g,kind).total
  const after=loadout(equipped(g,id),kind).total
  return before===after?'':ammo[kind].name+' '+before+' → '+after+' 发'
}

// Display the same scale as the health bars, including the shared follow-up cap.
export const capped=['B12','F03','I01','I11','L07']
export function effect(g,card){
  if(!g.voyage)return card.desc
  const amount=n=>g.amount(n,1)
  switch(card.id){
    case 'B12':return '每命中敌堡 1,000 次，追加 '+amount(600)+' 点伤害（每轮最多 3 次）。'
    case 'F03':return '连珠弹每命中 100 次，追加 '+amount(180)+' 点伤害（每轮最多 8 次）。'
    case 'H04':return '雷光弹每打掉 '+amount(1000)+' 点敌盾，己方获 2% 护盾（每轮上限 10%）。'
    case 'I11':return '多炮首颗落点靠近时，追加 '+amount(700)+' 点伤害（每轮最多 2 次）。'
    case 'L07':return '同一颗流星弹有 3 颗星弹命中，追加 '+amount(8)+' 点伤害（每轮上限 '+amount(1600)+' 点）。'
    case 'J08':return '每打掉敌堡 '+amount(100)+' 点血，己方回 8 点（每轮上限满血 5%）。'
  }
  return card.desc
}

export function activeEffect(g,card,p){
  const {id}=card
  const times=p.mods[id]
  if(times===2)switch(id){
    case 'A01':return '所有弹药基础弹量 +16 发。'
    case 'B01':return '所有弹药伤害 +40%。'
    case 'C01':return '金门、绿门倍率各 +8。'
    case 'C02':return '金门、绿门高度已提升 2 次。'
    case 'D01':return '每轮首穿补弹门时，额外多送 12 颗炮弹。'
    case 'D10':return '单颗炮弹连穿至少 2 扇门，伤害 +30%。'
    case 'E01':return '所有弹药开凿岩洞半径 +40%。'
    case 'F01':return '使用连珠弹时，基础弹量 +24 发。'
  }
  switch(id){
    case 'A11':return '本轮弹量 +'+6*(4-p.timers.A11)+' 发'+(p.timers.A11>1?'，下轮 +'+6*(5-p.timers.A11)+' 发。':'。')
    case 'G01':return '每颗流星弹分裂为 '+splitCount(p,2)+' 颗星弹。'
    case 'I07':return '下轮仍可选用「'+guns[p.reserved].name+'」。'
    case 'I10':return '已更换常规炮，本轮可随时切回其他炮。'
    case 'J03':return '本轮结束回复 4% 生命。'
    case 'J10':return '已献盾换取 '+Number((p.sacrifice*100).toFixed(1))+'% 伤害加成。'
    case 'K11':return '本轮选用'+ammo[p.fast].name+'，弹量 +12 发。'
    case 'K12':return p.timers.K12===1?'本轮全部弹药可用，且弹量 +12 发。':'已获护盾；下轮刷新全部冷却且弹量 +12 发。'
  }
  return effect(g,card)
}

export function describe(g,card){
  const {team:p}=g,{id}=card
  const kind=p.aim.ammo
  const slot=guns[p.hand[guns[p.gun].mount-1]]
  const pair=g.gates.filter(door=>door.type==='gold'||door.type==='jade')
  const shield=portion=>Math.min(Math.round(p.max*.35)-p.shield,Math.round(p.max*portion))
  const heal=portion=>Math.min(p.max-p.hp,Math.round(p.max*portion))
  const change=extra=>extra?card.desc+'（'+extra+'）':card.desc
  switch(id){
    case 'A01':case 'A02':case 'A03':case 'A04':case 'A06':case 'A07':case 'A10':case 'A12':
    case 'K01':case 'K07':case 'K08':case 'L11':
      return change(stock(g,id,kind))
    case 'A05':return p.prevKind<0?'下轮起，换用不同弹药即弹量 +10 发。':'上轮用了'+ammo[p.prevKind].name+'；换用其他弹药即弹量 +10 发。'
    case 'A09':return '上轮落空 '+p.missed+' 发，本轮弹量 +'+Math.min(12,Math.floor(p.missed/200)*2)+' 发（每 200 发换 2 发，上限 12 发）。'
    case 'C01':case 'C03':case 'C04':case 'C12':{
      const projected=gatesFor(equipped(g,id))
      const labels=[]
      for(const door of pair){
        const n=projected.find(d=>d.id===door.id).factor
        if(n!==door.factor)labels.push((door.type==='gold'?'金门':'绿门')+' ×'+door.factor+' → ×'+n)
      }
      if(!labels.length)return '本轮倍率已达上限。'+card.desc
      const bonus=id==='C01'?4:id==='C03'?7:9
      return (id==='C12'?'过门炮弹伤害 -10%；':'倍率 +'+bonus+'：')+labels.join('，')+'。'
    }
    case 'C09':return (p.lastGate==='gold'?'本轮绿门':'本轮金门')+'倍率 +8；后续每轮自动加成上轮走得少的门。'
    case 'C10':return (p.lastGate==='gold'?'本轮金门':'本轮绿门')+'加高；后续每轮自动加高上轮走得多的门。'
    case 'F01':return change(stock(g,id,0))
    case 'G01':return '每颗流星弹改为分裂成 '+(splitCount(p,2)+2)+' 颗星弹（+2 颗）。'
    case 'I07':return '下轮保留「'+slot.name+'」，另外两门常规炮正常轮换。'
    case 'I10':return '将「'+slot.name+'」换为「'+guns[equipped(g,id).team.gun].name+'」并自动选中。'
    case 'J01':return '立即获得 '+shield(.18)+' 点护盾。'
    case 'J02':return '立即回复 '+heal(.2)+' 点生命，并修补破损城墙。'
    case 'J09':{
      const hp=heal(.12),guard=shield(.08)
      if(!hp&&!guard)return card.desc
      return '立即'+[hp&&'回 '+hp+' 点血',guard&&'加 '+guard+' 点护盾'].filter(Boolean).join('，再')+'。'
    }
    case 'J10':{
      const cost=Math.min(p.shield,Math.round(p.max*.1))
      return '消耗 '+cost+' 点护盾，本轮伤害 +'+Number((cost*400/p.max).toFixed(1))+'%。'
    }
    case 'K11':{
      const target=mostDelayed(p)
      return '解除'+ammo[target].name+'剩余 '+cooldown(p,target)+' 轮冷却；本轮选用它弹量 +12 发。'
    }
  }
  return effect(g,card)
}

export function ammoInfo(p,i){
  if(i===2){
    const when=p.mods.G02?'半程':p.mods.G03?' 4/5 航程':' 2/3 航程'
    return '飞过'+when+'时，每颗流星弹分裂为 '+splitCount(p,i)+' 颗星弹。'
  }
  return mastered(p,i)?evolutions[i].name+' · '+evolutions[i].effect:ammo[i].info
}

export function gateInfo(g,door){
  const {type,factor,value}=door
  const m=g.team.mods
  switch(type){
    case 'gold':case 'jade':return '穿过'+gateTypes[type].label+'，1 颗变 '+factor+' 颗。'+(m.C05&&factor<(door.twin?120:60)?'穿正中 1/3 倍率更高。':'')
    case 'add':return '每轮首穿多送 '+value+' 颗炮弹。'+(m.D02?'补弹可直接穿透第 1 块岩石。':'补弹也能继续穿其他门。')
    case 'blaze':return '穿过后伤害 +'+(m.D05?85:60)+'%，炸岩洞口更大。'
    case 'bell':
      if(g.salvo&&g.salvo.stats.bell)return '本轮招财铃已打响，下轮再来。'
      return g.port.bells%3===2?'第 3 响！打中即得 60 鱼币，且本轮后续伤害 +50%。':
        '打中得 12 鱼币；再响 '+(3-g.port.bells%3)+' 次触发 60 鱼币与 +50% 伤害。'
  }
  return gateTypes[type].info
}
