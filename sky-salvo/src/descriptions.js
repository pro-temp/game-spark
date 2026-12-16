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
  if(!offer&&team.timers[id])return '还剩 '+team.timers[id]+' 轮'
  if(offer&&card.ammo>=0&&cooldown(team,card.ammo))return '本局 · 解除冷却'
  if(term==='常驻'||term==='组合')return '本局有效'
  if(term==='即时')return '立即生效'
  if(term==='即时＋本轮'||term==='本轮')return '只在这轮'
  if(term==='每关一次')return '每局一次'
  if(term==='下次受击')return '下次被打中'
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
    case 'B12':return '每打中敌堡 1,000 次，追加 '+amount(600)+' 点伤害。每轮最多 3 次。'
    case 'F03':return '连珠弹每打中 100 次，追加 '+amount(180)+' 点伤害。每轮最多 8 次。'
    case 'H04':return '雷光弹每打掉 '+amount(1000)+' 点护盾，自己就加 2% 护盾。每轮最多加 10%。'
    case 'I11':return '两炮的第一个落点挨得近，就追加 '+amount(700)+' 点伤害。每轮最多 2 次。'
    case 'L07':return '同一颗流星弹有 3 颗星屑命中，追加 '+amount(8)+' 点伤害。每轮最多追加 '+amount(1600)+' 点。'
    case 'J08':return '打掉敌堡 '+amount(100)+' 点血，自己回 8 点。每轮最多回复满血的 5%。'
  }
  return card.desc
}

export function activeEffect(g,card,p){
  const {id}=card
  const times=p.mods[id]
  if(times===2)switch(id){
    case 'A01':return '每种弹药的弹仓都多装 16 发。'
    case 'B01':return '所有弹药的伤害提高 40%。'
    case 'C01':return '金门和绿门的倍率都加 8。'
    case 'C02':return '金门和绿门都加高了两次。'
    case 'D01':return '每轮第一次穿过增援门，多送 12 颗弹。'
    case 'D10':return '同一颗弹连穿至少两扇门，伤害提高 30%。'
    case 'E01':return '在岩石上打出的洞，半径增大 40%。'
    case 'F01':return '使用连珠弹时，多装 24 发。'
  }
  switch(id){
    case 'A11':return '这轮多装 '+6*(4-p.timers.A11)+' 发。'+(p.timers.A11>1?'下轮多装 '+6*(5-p.timers.A11)+' 发。':'')
    case 'G01':return '每颗流星弹能分出 '+splitCount(p,2)+' 颗星屑。'
    case 'I07':return '下轮还能选「'+guns[p.reserved].name+'」。'
    case 'I10':return '已经换好一门普通炮。这轮可以随时换回其他炮。'
    case 'J03':return '这轮打完后回 4% 血量。'
    case 'J10':return '已用护盾换来 '+Number((p.sacrifice*100).toFixed(1))+'% 的伤害加成。'
    case 'K11':return '这轮选'+ammo[p.fast].name+'，就能多装 12 发。'
    case 'K12':return p.timers.K12===1?'这轮可以任选弹药，还能多装 12 发。':'已加护盾。下轮能任选弹药，还能多装 12 发。'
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
  const change=extra=>extra?card.desc+extra+'。':card.desc
  switch(id){
    case 'A01':case 'A02':case 'A03':case 'A04':case 'A06':case 'A07':case 'A10':case 'A12':
    case 'K01':case 'K07':case 'K08':case 'L11':
      return change(stock(g,id,kind))
    case 'A05':return p.prevKind<0?'从下轮起，换一种弹药就能多装 10 发。':'上轮用了'+ammo[p.prevKind].name+'。每次换一种弹药，都能多装 10 发。'
    case 'A09':return '上轮有 '+p.missed+' 发落地或落海，这轮多装 '+Math.min(12,Math.floor(p.missed/200)*2)+' 发。每 200 发换 2 发，上限 12 发。'
    case 'C01':case 'C03':case 'C04':case 'C12':{
      const projected=gatesFor(equipped(g,id))
      const labels=[]
      for(const door of pair){
        const n=projected.find(d=>d.id===door.id).factor
        if(n!==door.factor)labels.push((door.type==='gold'?'金门':'绿门')+' ×'+door.factor+' → ×'+n)
      }
      if(!labels.length)return '这轮倍率已到上限。'+card.desc
      const bonus=id==='C01'?4:id==='C03'?7:9
      return (id==='C12'?'穿过金门或绿门后少打 10% 伤害。':'倍率加 '+bonus+'。')+labels.join('，')+'。'
    }
    case 'C09':return (p.lastGate==='gold'?'这轮绿门':'这轮金门')+'倍率加 8。以后每轮都奖励上轮走得少的那种门。'
    case 'C10':return (p.lastGate==='gold'?'这轮金门':'这轮绿门')+'变高了，更容易穿过。以后每轮都加高上轮走得多的那种门。'
    case 'F01':return change(stock(g,id,0))
    case 'G01':return '每颗流星弹能分出 '+(splitCount(p,2)+2)+' 颗星屑，比现在多 2 颗。'
    case 'I07':return '下轮还能选「'+slot.name+'」。另外两门普通炮照常换。'
    case 'I10':return '把「'+slot.name+'」换成「'+guns[equipped(g,id).team.gun].name+'」，并自动选中它。'
    case 'J01':return '现在加 '+shield(.18)+' 点护盾，替城堡挡伤害。'
    case 'J02':return '现在回 '+heal(.2)+' 点血，同时修补破损的城墙。'
    case 'J09':{
      const hp=heal(.12),guard=shield(.08)
      if(!hp&&!guard)return card.desc
      return '立即'+[hp&&'回 '+hp+' 点血',guard&&'加 '+guard+' 点护盾'].filter(Boolean).join('，再')+'。'
    }
    case 'J10':{
      const cost=Math.min(p.shield,Math.round(p.max*.1))
      return '花掉 '+cost+' 点护盾，换这轮 '+Number((cost*400/p.max).toFixed(1))+'% 的伤害加成。'
    }
    case 'K11':{
      const target=mostDelayed(p)
      return ammo[target].name+'不用再等 '+cooldown(p,target)+' 轮。现在就能选它，还能多装 12 发。'
    }
  }
  return effect(g,card)
}

export function ammoInfo(p,i){
  if(i===2){
    const when=p.mods.G02?'半路':p.mods.G03?'全程的五分之四':'全程的三分之二'
    return '飞到'+when+'时，每颗流星弹分成 '+splitCount(p,i)+' 颗星屑。'
  }
  return mastered(p,i)?evolutions[i].name+' · '+evolutions[i].effect:ammo[i].info
}

export function gateInfo(g,door){
  const {type,factor,value}=door
  const m=g.team.mods
  switch(type){
    case 'gold':case 'jade':return '穿过这扇'+gateTypes[type].label+'，1 颗弹能变成 '+factor+' 颗。'+(m.C05&&factor<(door.twin?120:60)?'瞄准正中间还能再多分几颗。':'')
    case 'add':return '每轮第一次穿过这扇门，多送 '+value+' 颗弹。'+(m.D02?'它们还能穿过第一块岩石。':'它们也能穿过其他门。')
    case 'blaze':return '穿过去的弹伤害提高 '+(m.D05?85:60)+'%，打出的岩洞也更大。'
    case 'bell':
      if(g.salvo&&g.salvo.stats.bell)return '这轮已经敲响招财铃了。下轮再来！'
      return g.port.bells%3===2?'第三响！打中就送 60 鱼币，这轮剩下的弹多打 50% 伤害。':
        '打中就送 12 鱼币。再响 '+(3-g.port.bells%3)+' 次就能拿到 60 鱼币和伤害加成。'
  }
  return gateTypes[type].info
}
