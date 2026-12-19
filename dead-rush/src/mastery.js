import { mastery, common } from './copy.js'
import { lane } from './gates.js'

const ratio=(n,total)=>Math.min(n,total)+' / '+total
const tally=(label,n,total)=>n<total?label+' '+ratio(n,total):''
const sides=(left,right,total)=>mastery.sides(ratio(left,total),ratio(right,total))
const missing=mask=>mastery.lanes.filter((_,i)=>!(mask&1<<i)).join(mastery.separator)
const seconds=time=>common.seconds(Math.max(1,Math.round(time*10))/10)

// Both challenges belong to a single living enemy. Never add partial hits
// from different enemies or a previous cast of the same prayer.
function enchantments(g,s){
  let best=[]
  for(const m of g.targets){
    const times=m.hp>0&&s.elements.get(m)
    if(!times)continue
    const active=mastery.elements.filter((_,i)=>times[i]>=g.time-4)
    if(active.length>best.length)best=active
  }
  return best.length&&best.length<3?mastery.marked(best.join(mastery.separator)):''
}
function frozenHits(g,d){
  let best=null,score=0
  for(const m of g.targets){
    if(m.hp<=0||!m.directHits||m.rewindRound!==d.remaining)continue
    const n=m.directHits.size+Number(m.hitBySkill)
    if(n>score){score=n;best=m}
  }
  if(!best||score===3)return ''
  return mastery.volleys(ratio(best.directHits.size,2))+(best.hitBySkill?mastery.skillHit:mastery.skillPending)
}

function divineProgress(g,key){
  const d=g.divine,c=d.prayer
  if(key!==d.id||!c)return ''
  switch(key){
    case 0:return c.lanes&&c.lanes!==7?mastery.remaining(missing(c.lanes)):''
    case 1:return g.boss&&g.boss.magma?tally(mastery.magma,g.boss.magma-1,3):''
    case 2:return d.frozen?frozenHits(g,d):''
    case 3:{
      const [a,b]=c.kills
      if(c.changed&&Math.min(a,b)>=3)return ''
      return sides(a,b,3)+(c.changed?mastery.changed:mastery.change)
    }
    case 4:return c.shattered?mastery.damaged:tally(mastery.perfect,c.tides.length,4)
    case 5:return g.boss&&c.deadline>g.time?mastery.blades(seconds(c.deadline-g.time)):''
    default:return ''
  }
}

function bridge(f,s){
  const [a,b]=f.stats.best||[0,0]
  if(a&&b&&a+b>=10)return ''
  if(s.start&&s.start.until>f.now)return mastery.ring(s.start.k===0?mastery.right:mastery.left)
  if(!a&&!b)return ''
  if(!a||!b)return mastery.bridge(a?mastery.left:mastery.right,Math.max(a,b),a?mastery.right:mastery.left)
  return tally(mastery.both,a+b,10)
}

// Delayed goals (sentry, pulse, seeker) can still fail after reaching the
// quota. The wave-end event alone decides whether to award them.
export function masteryProgress(g,key){
  if(g.run&&g.run.completed.includes(key))return ''
  if(typeof key==='number')return divineProgress(g,key)
  const f=g.flow,s=f.state
  if(!key||f.id!==key)return ''
  if(!f.formed&&['volley','ice','fuse','rage','ward','pulse','charge','burn'].includes(key))return ''
  switch(key){
    case 'blood':return tally(mastery.blood,s.count,3)
    case 'elements':return enchantments(g,s)
    case 'surge':
      if(s.casts!==1)return ''
      if(s.refunded)return mastery.refund
      if(s.orbs&&g.charge<100)return mastery.orbs(5-s.count%5)
      return g.activeSkill?mastery.casting:''
    case 'sentry':
      if(s.middleTouch)return mastery.touched
      if(s.count>=3&&s.statue)return mastery.defend
      return mastery.middle(ratio(s.count,3))+(s.statue?mastery.broken:mastery.intact)
    case 'rail':return tally(mastery.rail,s.combo,3)
    case 'volley':
      return Math.min(s.wingKills[0],s.wingKills[2])>=5?mastery.wings:
        sides(s.wingKills[0],s.wingKills[2],5)
    case 'ice':return s.check>g.time?mastery.ice(seconds(s.check-g.time)):''
    case 'fuse':
      if(!s.fuse||s.fuse.hp<=0)return ''
      if(f.path===1)return s.fuse.s>8?mastery.fuse:mastery.close
      return mastery.stuck
    case 'hunt':
      if(!g.boss)return ''
      return tally(mastery.critical,s.boss===g.boss?s.count:0,4)
    case 'dash':
      if(s.turn>=2&&s.combo===3)return ''
      return mastery.dodge(ratio(s.turn,2),mastery.route[s.combo])
    case 'rage':return s.recovered?mastery.recovered:s.low?mastery.low:''
    case 'well':return tally(mastery.well,s.count,3)
    case 'ward':return s.mask===1?mastery.blocked:s.mask===2?mastery.dodged:''
    case 'pulse':
      if(s.touched)return mastery.collision
      return s.combo>=5?mastery.hold:tally(mastery.pulse,s.combo,5)
    case 'charge':
      if(s.holding&&s.evaded&&f.until('hold'))return mastery.steady
      return tally(mastery.charge,s.count,2)
    case 'seeker':
      if(s.fastTouch)return mastery.fast
      return Math.min(s.wings[0],s.wings[2])>=3?mastery.seeker:sides(s.wings[0],s.wings[2],3)
    case 'burn':return tally(mastery.burn,f.stats.transfers||0,5)
    case 'cut':return s.prev>g.time-4?mastery.cut(seconds(s.prev+4-g.time),missing(s.mask)):''
    case 'traps':
      if(s.mask===7)return s.chained?'':mastery.traps
      return s.mask?mastery.missing(missing(s.mask))+(s.chained?mastery.chained:''):''
    case 'prism':return s.mask&&s.mask!==7?mastery.prism(missing(s.mask)):''
    case 'fireline':
      if(!f.weapon)return mastery.required(f.plan.gear)
      if(s.mines.length!==2)return tally(mastery.mines,s.mines.length,2)
      return mastery.fireline(missing(s.mines.reduce((mask,m)=>mask|1<<lane(m.x),0)))
    case 'hangar':return g.activeSkill?s.departed?mastery.returning:mastery.leave:''
    case 'circuit':return bridge(f,s)
    case 'rampart':
      if(s.raised&&s.dodged&&s.count>=5)return ''
      return mastery.rampart(ratio(s.count,5))+(s.raised?s.dodged?mastery.evaded:mastery.evade:mastery.approach)
    case 'rhythm':
      if(s.ticksHit>=6&&s.moves>=2)return ''
      return mastery.rhythm(ratio(s.ticksHit||0,6),ratio(s.moves,2))
    case 'lotus':{
      const a=s.picks
      if(a.length===3&&a[0]!==a[2])return ''
      return a.length<2?tally(mastery.lotus,a.length,3):mastery.next(a[a.length-2]<0?mastery.right:mastery.left)
    }
    default:return ''
  }
}
