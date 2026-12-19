import { durationText, voyageEffect, doubleEffect, activeText, preview, gateHints, cardFaces, faceText } from './copy.js'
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
  return {before,after,name:ammo[kind].name}
}

function changeToGates(g,id){
  const next=gatesFor(equipped(g,id))
  return ['gold','jade'].map(type=>{
    const gate=g.gates.find(d=>d.type===type)
    const after=next.find(d=>d.id===gate.id)
    return {label:gateTypes[type].label,before:gate.factor,after:after.factor,
      delta:after.factor-gate.factor,rise:Math.round((after.h/gate.h-1)*100)}
  })
}

export function tagFor(card,team){
  if(card.max===2&&team.mods[card.id])return faceText.repeat
  if(card.ammo>=0&&cooldown(team,card.ammo))return faceText.cooled
  if(card.term==='turn')return faceText.first
  if(card.term==='once')return faceText.once
  return ''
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

function scaledFace(g,id){
  const [value,condition]=cardFaces[id],t=faceText
  if(g.voyage){
    const extra={B12:600,F03:180,I11:700,L07:8}[id]
    if(extra)return [t.bonus(g.damageDigits(extra,1)),condition]
    if(id==='H04')return [value,1000>g.displayLimits[1]?t.spark:t.drained(g.amount(1000,1))]
    if(id==='J08')return [value,100>g.displayLimits[1]?t.leech:t.lost(g.amount(100,1))]
  }
  return [value,condition]
}

// The inventory can open during an enemy volley. Always read the owner's
// current stacks, timers and loadout, not the side that's firing.
export function ownedFace(g,card,p){
  const {id}=card,t=faceText
  if(p.mods[id]===2)return [doubleEffect[id],card.name]
  switch(id){
    case 'A11':return [t.pack(6*(4-p.timers.A11)),card.name]
    case 'J03':return [cardFaces.J03[0],t.end]
    case 'J10':return [t.damage(Number((p.sacrifice*100).toFixed(1))),card.name]
    case 'G01':return [t.stars(splitCount(p,2)),ammo[2].name]
    case 'I07':return [guns[p.reserved].name,t.keep]
    case 'I10':return [card.name,t.equipped]
    case 'K05':case 'K06':return [cardFaces[id][0],t.collected(p.used.size,id==='K05'?3:5)]
    case 'K11':return [t.pack(12),ammo[p.fast].name]
    case 'K12':return [t.reload,p.timers.K12===1?t.thisTurn:t.nextTurn]
  }
  return scaledFace(g,id)
}

// Show concrete outcomes when known. Don't assume a shot will reach its
// target. The optional rules and accessible label include the exact limits.
export function describe(g,card){
  const {team:p}=g,{id}=card,t=faceText
  const [main,when]=cardFaces[id]
  const result=(value,condition,detail=effect(g,card))=>({value,condition,detail})
  const shield=portion=>Math.min(Math.round(p.max*.35)-p.shield,Math.round(p.max*portion))
  const heal=portion=>Math.min(p.max-p.hp,Math.round(p.max*portion))
  switch(id){
    case 'A01':case 'A02':case 'A03':case 'A04':case 'A06':case 'A07':case 'A10':case 'A11':case 'A12':
    case 'F01':case 'H05':case 'H08':case 'K01':case 'K07':case 'K08':case 'L11':{
      const kind=id==='F01'?0:id==='H05'?4:p.aim.ammo
      const {before,after,name}=stock(g,id,kind)
      const changed=before!==after
      const detail=changed?preview.change(card.desc,preview.stock(name,before,after)):card.desc
      const total=changed?t.magazine(before,after):t.ammoFull(name)
      if(id==='A01'||id==='F01'){
        const label=id==='A01'?t.allAmmo(name):name
        return changed?result(total,label,detail):result(main,total,detail)
      }
      if(id==='A07')return result(main,total,detail)
      if(id==='A02'||id==='A12')return result(total,when,detail)
      if(changed&&['A03','A04','H05','H08','K01','K07','K08'].includes(id))return result(total,when,detail)
      return result(main,when,detail)
    }
    case 'A05':return result(main,p.prevKind<0?when:t.switchFrom(ammo[p.prevKind].name),
      p.prevKind<0?preview.A05Start:preview.A05(ammo[p.prevKind].name))
    case 'A09':{
      const n=Math.min(12,Math.floor(p.missed/200)*2)
      return result(t.pack(n),t.missed(p.missed),preview.A09(p.missed,n))
    }
    case 'C01':case 'C03':case 'C04':case 'C09':case 'C12':{
      const pair=changeToGates(g,id)
      const labels=pair.filter(gate=>gate.delta).map(gate=>t.gate(gate.label,gate.before,gate.after))
      const rule=id==='C09'?preview.C09(gateTypes[p.lastGate==='gold'?'jade':'gold'].label):card.desc
      if(!labels.length)return result(t.capped,id==='C12'?when:main,preview.cap(rule))
      const detail=preview.change(rule,preview.doors(labels))
      if(id==='C12')return result(t.both(pair[0].delta,pair[1].delta),when,detail)
      return result(labels[0],labels[1]||(id==='C09'?when:t.maximum(p.surge===0?120:60)),detail)
    }
    case 'C02':case 'C10':{
      const [gold,jade]=changeToGates(g,id)
      const info=id==='C10'?preview.C10(gateTypes[p.lastGate].label):card.desc
      return result(t.frames,t.height(gold.rise,jade.rise),info)
    }
    case 'G01':{
      const n=splitCount(p,2)
      return result(t.split(n,n+2),when,preview.G01(n+2))
    }
    case 'I07':case 'I10':{
      const held=guns[p.hand[guns[p.gun].mount-1]].name
      if(id==='I07')return result(held,t.keep,preview.I07(held))
      const replacement=guns[equipped(g,id).team.gun].name
      return result(replacement,t.replace(held),preview.I10(held,replacement))
    }
    case 'J01':return result(t.shield(shield(.18)),t.immediate,preview.J01(shield(.18)))
    case 'J02':return result(t.heal(heal(.2)),t.repair,preview.J02(heal(.2)))
    case 'J09':{
      const hp=heal(.12),guard=shield(.08)
      if(!hp)return result(t.shield(guard),t.immediate,preview.J09Shield(guard))
      if(!guard)return result(t.heal(hp),t.immediate,preview.J09Heal(hp))
      return result(t.heal(hp),t.shield(guard),preview.J09(hp,guard))
    }
    case 'J10':{
      const cost=Math.min(p.shield,Math.round(p.max*.1))
      const percent=Number((cost*400/p.max).toFixed(1))
      return result(t.damage(percent),t.sacrifice(cost),preview.J10(cost,percent))
    }
    case 'J11':return result(main,shield(.06)?t.shield(shield(.06)):t.fullShield)
    case 'K03':return result(main,shield(.08)?t.shield(shield(.08)):t.fullShield)
    case 'L09':{
      if(g.wind*g.dir<0)return result(t.backShield,t.against)
      if(g.wind*g.dir>0)return result(main,t.withWind)
      break
    }
    case 'K11':{
      const target=mostDelayed(p),name=ammo[target].name
      return result(t.free(name),t.pack(12),preview.K11(name,cooldown(p,target)))
    }
  }
  return result(...scaledFace(g,id))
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
