import { skillReach, skillTarget } from './combat-range.js'
import { centers, lane } from './gates.js'

export const diveSeconds=.65
export const waveSeconds=.9
export const maxTides=3
export const whaleDamage=layers=>6+2*layers
export const canDive=g=>g.activeSkill==='tide' && !g.tide.diving &&
  g.time-g.tide.start>=1.2-1e-6 && g.skillLeft>diveSeconds

export function newTide(){
  return {mask:0,wave:null,layers:0,start:0,diving:false,impact:-2,crownedAt:0}
}

const power=g=>Math.max(g.scale,g.power*(1+.38*g.level.split))

// The three stars stay lit until the wave crosses the last rank. A target
// swept back into the same crest takes damage only on its first contact.
export function traceStars(g,dt){
  const tide=g.tide
  if(tide.wave){
    const wave=tide.wave
    wave.age+=dt
    const front=skillReach*wave.age/waveSeconds
    const damage=power(g)*3.2
    for(const m of g.targets){
      if(!skillTarget(m)||m.crest===wave||Math.abs(m.s-front)>m.r+.52)continue
      m.crest=wave
      g.skillHit(m,damage*(m.boss?4:1))
    }
    if(wave.age>=waveSeconds){
      tide.wave=null
      tide.mask=0
    }
    return
  }
  const i=lane(g.hero.x),bit=1<<i
  if(g.finishing||(tide.mask&bit))return
  tide.mask|=bit
  const full=tide.mask===7
  g.fx.ring(centers[i],1.6,1.62,0x69ffdf,.34)
  g.fx.sound('starlit',full?1.5:tide.mask===bit?1:1.25)
  if(!full)return
  tide.wave={age:0}
  if(!g.activeSkill)g.gain(8)
  else if(tide.layers<maxTides){
    tide.layers++
    if(tide.layers===maxTides)tide.crownedAt=g.time
  }
  g.fx.sound('surgeTide')
}

export function dive(g){
  g.tide.diving=true
  g.skillLeft=diveSeconds
  g.hero.immune=Math.max(g.hero.immune,diveSeconds+.15)
  g.fx.sound('plunge')
}

export function whaleTick(g,closing){
  const tide=g.tide
  if(!tide.diving && g.skillLeft<=diveSeconds+1e-6)dive(g)
  if(closing){
    const damage=power(g)*(22+6*tide.layers)
    const fraction=whaleDamage(tide.layers)/100
    tide.impact=g.time
    g.fx.whaleFall()
    for(const m of g.targets)g.skillHit(m,damage*(m.boss?3:1),m.boss?m.max*fraction:0,'ultimate')
    tide.diving=false
  }else if(!tide.diving && g.time-tide.start+1e-6>=g.nextCast){
    g.nextCast+=.5
    const damage=power(g)*3
    for(const m of g.targets)g.skillHit(m,damage*(m.boss?5:1),0,'ultimate')
  }
}
