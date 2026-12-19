import { durationText, voyageEffect, doubleEffect, activeText, preview, gateHints } from './copy.js'
import { ammo, gateTypes } from './content.js'
import { guns, loadout, cooldown, mostDelayed, splitCount } from './armory.js'
import { claim } from './rewards.js'
import { gatesFor } from './aim.js'
import { mastered, evolutions } from './mastery.js'

export function duration(card,team,offer=false){
  const {id,term}=card
  if(card.max>1)return durationText.stack((team.mods[id]||0)+Number(offer),card.max)
  if(id==='I10')return durationText.swap
  if(term==='next')return durationText.next
  if(!offer&&team.timers[id])return durationText.remaining(team.timers[id])
  if(offer&&card.ammo>=0&&cooldown(team,card.ammo))return durationText.refresh
  return card.duration>1?durationText.lasts(card.duration):durationText[term]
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
  return before===after?'':preview.stock(ammo[kind].name,before,after)
}

// Display the same scale as the health bars, including the shared follow-up cap.
export const capped=['B12','F03','I01','I11','L07']
export function effect(g,card){
  if(!g.voyage)return card.desc
  const amount=n=>g.amount(n,1)
  switch(card.id){
    case 'B12':return voyageEffect.B12(amount(600))
    case 'F03':return voyageEffect.F03(amount(180))
    case 'H04':return voyageEffect.H04(amount(1000))
    case 'I11':return voyageEffect.I11(amount(700))
    case 'L07':return voyageEffect.L07(amount(8),amount(1600))
    case 'J08':return voyageEffect.J08(amount(100))
  }
  return card.desc
}

export function activeEffect(g,card,p){
  const {id}=card
  if(p.mods[id]===2)return doubleEffect[id]
  switch(id){
    case 'A11':{
      const rounds=6*(4-p.timers.A11)
      return p.timers.A11>1?activeText.A11(rounds,rounds+6):activeText.A11Last(rounds)
    }
    case 'G01':return activeText.G01(splitCount(p,2))
    case 'I07':return activeText.I07(guns[p.reserved].name)
    case 'I10':return activeText.I10
    case 'J03':return activeText.J03
    case 'J10':return activeText.J10(Number((p.sacrifice*100).toFixed(1)))
    case 'K11':return activeText.K11(ammo[p.fast].name)
    case 'K12':return p.timers.K12===1?activeText.K12Ready:activeText.K12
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
  const change=extra=>extra?preview.change(card.desc,extra):card.desc
  switch(id){
    case 'A01':case 'A02':case 'A03':case 'A04':case 'A06':case 'A07':case 'A10':case 'A12':
    case 'K01':case 'K07':case 'K08':case 'L11':
      return change(stock(g,id,kind))
    case 'A05':return p.prevKind<0?preview.A05Start:preview.A05(ammo[p.prevKind].name)
    case 'A09':return preview.A09(p.missed,Math.min(12,Math.floor(p.missed/200)*2))
    case 'C01':case 'C03':case 'C04':case 'C12':{
      const projected=gatesFor(equipped(g,id))
      const labels=[]
      for(const door of pair){
        const n=projected.find(d=>d.id===door.id).factor
        if(n!==door.factor)labels.push(preview.factor(gateTypes[door.type].label,door.factor,n))
      }
      if(!labels.length)return preview.cap(card.desc)
      const bonus=id==='C01'?4:id==='C03'?7:9
      return id==='C12'?preview.C12(labels):preview.bonus(bonus,labels)
    }
    case 'C09':return preview.C09(gateTypes[p.lastGate==='gold'?'jade':'gold'].label)
    case 'C10':return preview.C10(gateTypes[p.lastGate==='gold'?'gold':'jade'].label)
    case 'F01':return change(stock(g,id,0))
    case 'G01':return preview.G01(splitCount(p,2)+2)
    case 'I07':return preview.I07(slot.name)
    case 'I10':return preview.I10(slot.name,guns[equipped(g,id).team.gun].name)
    case 'J01':return preview.J01(shield(.18))
    case 'J02':return preview.J02(heal(.2))
    case 'J09':{
      const hp=heal(.12),guard=shield(.08)
      if(!hp&&!guard)return card.desc
      if(hp&&guard)return preview.J09(hp,guard)
      return hp?preview.J09Heal(hp):preview.J09Shield(guard)
    }
    case 'J10':{
      const cost=Math.min(p.shield,Math.round(p.max*.1))
      return preview.J10(cost,Number((cost*400/p.max).toFixed(1)))
    }
    case 'K11':{
      const target=mostDelayed(p)
      return preview.K11(ammo[target].name,cooldown(p,target))
    }
  }
  return effect(g,card)
}

export function ammoInfo(p,i){
  if(i===2){
    const when=p.mods.G02?gateHints.half:p.mods.G03?gateHints.late:gateHints.normal
    return gateHints.meteor(when,splitCount(p,i))
  }
  return mastered(p,i)?evolutions[i].name+' · '+evolutions[i].effect:ammo[i].info
}

export function gateInfo(g,door){
  const {type,factor,value}=door
  const m=g.team.mods
  switch(type){
    case 'gold':case 'jade':return gateHints.multiply(gateTypes[type].label,factor)+(m.C05&&factor<(door.twin?120:60)?gateHints.center:'')
    case 'add':return gateHints.add(value)+(m.D02?gateHints.drill:gateHints.more)
    case 'blaze':return gateHints.blaze(m.D05?85:60)
    case 'bell':
      if(g.salvo&&g.salvo.stats.bell)return gateHints.used
      return g.port.bells%3===2?gateHints.lucky:gateHints.bell(3-g.port.bells%3)
  }
  return gateTypes[type].info
}
