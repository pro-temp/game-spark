import { stream, regularCount } from './content.js'
import { cards } from './cards.js'
import { cooldown, mostDelayed, mount } from './armory.js'

export function shield(team,portion){
  const before=team.shield
  team.shield=Math.min(Math.round(team.max*.35),team.shield+Math.round(team.max*portion))
  return team.shield-before
}

function heal(g,portion){
  const p=g.team
  const amount=Math.min(p.max-p.hp,Math.round(p.max*portion))
  p.hp+=amount
  if(amount)g.field.forts[g.side].repair(amount/p.max)
}

export function beginTurn(g){
  const p=g.team
  for(const id of Object.keys(p.timers)){
    if(--p.timers[id]<=0){
      delete p.timers[id]
      delete p.mods[id]
    }
  }
  p.supply=p.nextSupply
  p.nextSupply=0
  if(p.timers.J12===3||p.timers.J12===1)shield(p,.06)
  if(p.timers.K12===1){p.ready.fill(0);p.supply+=12}
  p.fast=-1
  p.sacrifice=0
  p.redrawn=false
}

const door={D01:'add',D02:'add',D03:'echo',D04:'echo',D05:'blaze',D06:'blaze',D07:'warp',D08:'warp',D09:'drill'}
const conflicts={A02:'A07',A07:'A02',G02:'G03',G03:'G02'}
const familyFor=['A','B','C','D','E','F','G','G','H','I','J','K']
// No enemy turns on the galleon. Deal only effects that can help score,
// and keep setup cards out of the last volley.
const treasurePerks=new Set([
  'A01','A02','A03','A05','A06','A07','A08','A09','A10','A11','A12',
  'B01','B03','B08','C01','C02','C03','C04','C05','C06','C07','C08','C09','C10','C11','C12',
  'D03','D04','D05','D10','D12','F01','F02','F04','F06','F07','G01','G02','G03','G04','G05','G06',
  'G11','H02','H05','H06','I02','I03','I05','I06','I07','I08','I10','I12',
  'K01','K02','K04','K07','K08','K09','K10','K11','L01','L03','L04','L06','L10','L12'
])
const setup=new Set(['I07','I12','D12','K02','K04','K09','K10','G06','F07'])
function pool(g){
  const p=g.team,m=p.mods
  const gates=new Set(g.gates.map(a=>a.type))
  const length=new Set(g.gates.map(a=>a.x)).size
  const gems=g.field.crystals.some(a=>a.active)
  const rocks=g.field.rocks.filter(a=>a.cells.some(v=>v))
  const floating=rocks.some(a=>a.floating)
  const foe=g.players[1-g.side]
  const cooling=p.ready.filter(v=>v>p.turns).length
  const canShield=p.shield<Math.round(.35*p.max)
  const owned=p.perks
  const eligible={
    A09:p.missed>=200,B06:foe.shield>0,B07:foe.shield>0,B09:foe.hp>.7*foe.max,
    C09:!!p.lastGate,C10:!!p.lastGate,D10:length>=2,D11:length>=3,D12:length>=4,
    E06:gems,E07:gems,E08:gems,E09:gems,E10:floating,E11:floating,
    F11:gems,G12:gems,H01:foe.shield>0,H03:foe.shield>0,H04:foe.shield>0,
    H07:!!g.wind,H08:!!g.wind,H09:!!g.wind,H10:!!g.wind,H11:!!g.wind,H12:Math.abs(g.wind)>=60,
    J01:canShield,J02:p.hp<p.max,J07:g.mode==='story'||g.mode==='voyage',
    J09:p.received>=.25*p.max&&(canShield||p.hp<p.max),J10:p.shield>0,J11:canShield||g.field.forts[g.side].missing>0,
    K03:cooling>=2,K07:p.turns>0&&p.prevHits===0,K11:cooling>0,
    L04:length>=3,L05:gems,L07:owned.some(x=>cards[x].ammo===2),L08:owned.some(x=>cards[x].ammo===3),L09:!!g.wind
  }
  return Object.values(cards).filter(({id,max,term})=>{
    if(g.raid&&(!treasurePerks.has(id)||g.round===g.level.gates.length&&setup.has(id)))return false
    if(m[id]>=max || m[conflicts[id]] || eligible[id]===false)return false
    if(term==='once' && owned.includes(id))return false
    if(door[id]&&!gates.has(door[id]))return false
    if(!rocks.length&&(id[0]==='E'||['F08','F09','F10','F12','G07','G08','G09','G10','L08'].includes(id)))return false
    if(id[0]==='L'){
      const family=familyFor[Number(id.slice(1))-1]
      if(g.round<3 || !owned.some(x=>x[0]===family))return false
    }
    return true
  }).map(c=>c.id)
}

function matches(p,id){
  const a=cards[id].ammo
  if(id[0]==='L')return true // Already gated on the appropriate owned family.
  if(id[0]==='I'&&p.prevGroup)return id==='I0'+p.prevGroup
  return a>=0&&p.perks.some(k=>cards[k].ammo===a)
}

export function draft(g,redraw=false){
  const p=g.team
  const random=stream(g.seed,g.round,redraw?10:9)
  const seen=redraw?g.cards:[]
  const valid=pool(g).filter(id=>!seen.includes(id))
  const previous=p.previousOffer
  if(!redraw)p.redrawCount=Math.min(8,Math.max(0,valid.length-8))
  const result=[]
  const pick=(test,priority=()=>false)=>{
    let score=Infinity,which=''
    for(const id of valid){
      if(result.includes(id)||!test(id))continue
      const rank=random()+(previous.includes(id)?2:0)-(priority(id)?5:0)
      if(rank<score){score=rank;which=id}
    }
    if(which)result.push(which)
    return which
  }
  const any=()=>true
  const attack=id=>id[0]==='A'||id[0]==='B'
  const shielded=g.players[1-g.side].shield>0
  pick(attack,id=>shielded&&id==='B06')
  pick(attack)
  pick(id=>'CD'.includes(id[0]))
  if(!pick(id=>id[0]==='E'||id[0]==='H'&&cards[id].ammo<0))pick(id=>'CDK'.includes(id[0]))
  pick(id=>cards[id].ammo>=0,id=>shielded?cards[id].ammo===4:p.greenPass&&[0,2].includes(cards[id].ammo))
  pick(id=>id[0]==='I')
  pick(id=>id[0]==='J',id=>g.quickStart&&!redraw?id==='J01':p.hp<p.max*.5&&['J02','J09'].includes(id))
  const combo=pick(id=>id[0]==='L')
  if(!combo&&p.dry>=2&&!result.some(id=>matches(p,id)))pick(id=>matches(p,id))
  if(result.length<8)pick(id=>id[0]==='K')
  while(result.length<8 && valid.length>result.length)pick(any)
  p.previousOffer=redraw?previous.concat(result):result.slice()
  return result
}

function collection(g){
  const p=g.team
  if(p.mods.K05&&p.used.size>=3){
    p.ready.fill(0);shield(p,.10);delete p.mods.K05
  }
  if(p.mods.K06&&p.used.size>=5){
    heal(g,.12);p.nextSupply+=20;delete p.mods.K06
  }
}

export function claim(g,id){
  const p=g.team,m=p.mods,c=cards[id]
  p.perks.push(id)
  if(c.term!=='instant'){
    m[id]=(m[id]||0)+1
    if(c.duration)p.timers[id]=c.duration
  }
  if(c.ammo>=0)p.ready[c.ammo]=0
  const slot=mount(p.gun)-1
  switch(id){
    case 'I07': p.reserved=p.hand[slot];break
    case 'I10': {
      const i=p.hand[slot]-1
      p.hand[slot]=slot*8+1+(i+1+Math.floor(stream(g.seed,g.round,11)()*7))%8
      p.gun=p.hand[slot]
      break
    }
    case 'J01':shield(p,.18);break
    case 'J02':heal(g,.20);break
    case 'J09':heal(g,.12);shield(p,.08);break
    case 'J10':{
      const value=Math.min(Math.round(p.max*.10),p.shield)
      p.shield-=value;p.sacrifice=4*value/p.max
      break
    }
    case 'J11':g.field.forts[g.side].repair(.15);shield(p,.06);break
    case 'J12':shield(p,.06);break
    case 'K01':case 'K07':p.ready.fill(0);break
    case 'K03':p.ready.fill(0);shield(p,.08);break
    case 'K05':case 'K06':collection(g);break
    case 'K11':p.fast=mostDelayed(p);p.ready[p.fast]=0;break
    case 'K12':shield(p,.08);break
  }
}

export function finishTurn(g,salvo){
  const p=g.team,m=p.mods,foe=g.players[1-g.side]
  const {stats:s,load,kind}=salvo
  const shortened=k=>{if(cooldown(p,k))p.ready[k]--}
  const all=except=>p.ready.forEach((_,i)=>{if(i!==except)shortened(i)})
  if(kind<regularCount)p.used.add(kind)
  if(m.D12&&s.combo>=4)all(-1)
  if(m.E04)shield(p,Math.min(.08,.02*Math.floor(s.mined/500)))
  if(m.E05)p.nextSupply+=Math.min(12,3*salvo.pierced.size)
  if(m.E09)heal(g,Math.min(.12,.04*s.gems))
  if(m.E11&&s.islands){shield(p,.12);p.nextSupply+=8}
  if(m.F05&&kind===0&&s.hits>=300)shortened(mostDelayed(p))
  if(m.G06&&kind===2&&s.total>=3000)shortened(2)
  if(m.G12&&kind===3&&s.gems){p.ready[3]=0;p.nextSupply+=6}
  if(m.H03&&kind===4&&s.broken)p.ready[4]=0
  if(load.awakened&&kind===4&&s.hits>=300)shortened(4)
  if(m.H04&&kind===4)shield(p,Math.min(.10,.02*Math.floor(s.shield/1000)))
  if(m.I09&&load.n>=2&&s.hits>=500)shield(p,.06)
  if(m.I12&&load.newGroup&&load.switched)p.ready[p.prevKind]=0
  if(m.J03)heal(g,.04)
  if(load.flag===3&&load.switched&&s.hits)shield(p,.04+load.flagLevel*.01)
  if(load.flag===6&&s.combo>=2)shield(p,.03+load.flagLevel*.01)
  if(m.J08)heal(g,Math.min(.05,.08*s.loss/p.max))
  if(m.K02)all(kind)
  if(m.K09&&[2,4].includes(kind))shortened(6-kind)
  if(m.K10&&[1,3].includes(kind))p.ready[4-kind]=0
  if(m.L04&&s.combo>=3)p.nextSupply+=8
  p.flare=kind===3&&s.mined>=300
  if(m.L08&&p.flare)p.ready[2]=0
  p.comboGroups=load.groups===14?0:load.groups
  p.chain=p.comboKinds&1<<kind?1:p.chain+1
  p.comboKinds=load.kinds
  if(p.chain===3){
    if(m.L12)all(-1)
    p.chain=0;p.comboKinds=0
  }
  collection(g)
  if(p.previousOffer.some(id=>matches(p,id)))p.dry=0
  else p.dry++
  p.greenPass=salvo.pierced.size>0&&salvo.gateFamilies.jade.size>0
  if(s.hits&&foe.mods.J04)delete foe.mods.J04
  p.missed=s.missed
  p.prevHits=s.hits
  p.streak=p.prevKind===kind?p.streak+1:1
  p.prevKind=kind
  p.prevGroup=load.n
  p.mounts|=1<<load.n
  p.tunnel=kind===1&&s.mined>=300
  p.bore=p.tunnel&&load.awakened
  foe.received=s.loss
  p.lastGate=salvo.gateFamilies.gold.size>salvo.gateFamilies.jade.size?'gold':
    salvo.gateFamilies.gold.size<salvo.gateFamilies.jade.size?'jade':salvo.firstGate
}
