import { common } from './copy.js'
import { heroes } from './heroes.js'
import { difficulties, isDifficulty } from './difficulty.js'
import { schools } from './schools.js'
import { cards } from './loot.js'
import { coreKeys } from './cores.js'
import { weapons } from './arsenal.js'
import { campaignLength, chapterWaves, validOffer } from './campaign.js'
import { fieldRoute, fieldHorde } from './battlefield.js'

export const checkpointKey='dead-rush-expedition-1'
const gameKeys=[
  'mode','operator','support','wave','cleared','run','picks','hero','level','charge','skillLeft','nextCast',
  'flight','flightId','tide','chrono','fox','pulseLock','counterPending','deflectPending','reviveUsed','mount','redraws','medals',
  'completed','dodges','counterTime','arcTime','endlessPower','amp','haste','shields','shot','gunTime',
  'droneTime','score','kills','time','combo','comboTime','maxCombo','stage','overtime','threat','pace',
  'resistance','pattern','bossWave','scale','supplyHealth','interval','eliteChance'
]
const read=(obj,keys)=>Object.fromEntries(keys.map(key=>[key,obj[key]]))
const flowKeys=['id','path','stamps','stats','bank','shield']
const equipment=['bag','cool','lock','autoLock']

// A safe point is after the wave reward and before opening the next wave.
// Keep the hand itself, plus the independent random streams *after* that draw.
// Objects tied to one battlefield (including spatial hash links) never load
// into a different wave. Ongoing powers keep their own clocks and targets.
export function checkpoint(g){
  if(!g.safePoint)throw Error(common.checkpointError)
  const data={version:1,game:read(g,gameKeys),build:[...g.build],side:g.route.side,hunt:g.route.hunt,
    flow:read(g.flow,flowKeys),armory:read(g.armory,equipment),cores:g.cores,divine:g.divine}
  return JSON.stringify(data,(key,value)=>{
    if(key==='next'&&typeof value==='object')return undefined
    if(key==='seen')return undefined
    return value
  })
}
const validSet=(arr,allowed)=>Array.isArray(arr)&&arr.every(k=>allowed.includes(k))
export function parseCheckpoint(raw){
  const data=JSON.parse(raw)
  if(!data||data.version!==1)return null
  const {game:g,flow,build,armory,cores,divine}=data
  if(!g||!flow||!armory||!cores||!divine||!g.run||!g.hero||!g.level)return null
  const r=g.run
  if(!Object.hasOwn(r,'difficulty'))r.difficulty='normal'
  if(!isDifficulty(r.difficulty))return null
  if(g.operator==='chrono'&&(!g.chrono||g.skillLeft>0&&!g.chrono.seal)||
    g.operator==='fox'&&(!g.fox||!Array.isArray(g.fox.arcs)))return null
  if(!Object.hasOwn(heroes,g.operator)||!Object.hasOwn(schools,flow.id)||
    !['story','endless'].includes(g.mode)||!Number.isSafeInteger(g.wave)||g.wave<=1||
    !Number.isInteger(r.finalist)||r.finalist<0||r.finalist>=6||
    !Number.isInteger(r.arena)||r.arena<0||r.arena>4||!Number.isInteger(r.seed)||
    !Array.isArray(g.picks)||!g.picks.length||!Number.isFinite(g.hero.hp)||g.hero.hp<=0||
    !validSet(build,Object.keys(cards))||!validSet(flow.stamps,coreKeys)||
    !validSet(armory.bag,weapons)||g.mount&&!weapons.includes(g.mount)||
    !Array.isArray(cores.slots)||cores.slots.length!==2||
    cores.slots.some(m=>m&&(!coreKeys.includes(m.type)||m.hp<=0||m.hp>m.max))||
    !Number.isInteger(divine.id)||divine.id< -1||divine.id>=6||
    !['completed','sightings','discoveries','bag'].every(k=>Array.isArray(r[k]))||!r.awards)return null
  if(g.mode==='story'&&(g.wave>campaignLength||r.won))return null
  if(r.leg!==(g.wave-1)%chapterWaves+1||!validOffer(g,flow,build))return null
  if(r.final){
    if(g.mode!=='story'||g.wave!==campaignLength||r.arena!==4)return null
  }else if(r.arena===4)return null
  return data
}

export function restore(g,data){
  const {game,flow,build,armory,cores,divine}=data
  g.reset(game.mode,game.operator,game.support,game.run.difficulty)
  Object.assign(g,read(game,gameKeys))
  g.build=new Set(build)
  const field=g.run.field
  g.route=fieldRoute(g)
  g.horde=fieldHorde(g)
  g.run.field=field
  g.route.side=data.side
  g.route.hunt=data.hunt===true
  g.length=g.route.length
  g.flow.equip(flow.id,flow.path)
  Object.assign(g.flow,read(flow,flowKeys))
  Object.assign(g.armory,read(armory,equipment))
  Object.assign(g.cores,read(cores,Object.keys(g.cores)))
  Object.assign(g.divine,read(divine,Object.keys(g.divine)))
  const p=g.divine.prayer
  if(p){
    if(g.divine.id===0)for(const z of p.zones)z.seen=new Set()
    for(const row of p.arcs)row.lock=p.age>=row[0]-.32
    for(const row of p.rocks)row.lock=p.age>row[0]-(row[3]>1?.95:.67)
  }
}

export const recordType=g=>g.mode==='story'?g.difficulty.score:g.run.won?'carried':'direct'
export const runScore=g=>g.run?g.score-g.run.endlessScore:g.score
export const runLabel=g=>g.mode==='endless'?(g.run.won?common.carried:common.endless)+' · '+common.waves(g.wave):
  difficulties[g.run.difficulty].name+' · '+(g.run.final?common.well:common.wave(g.wave))
export function addDiscoveries(prefs,run){
  let changed=false
  for(const key of ['completed','discoveries','sightings']){
    for(const id of run[key]){
      if(prefs[key].includes(id))continue
      prefs[key].push(id)
      if(key==='completed'&&run.awards&&Object.hasOwn(run.awards,id))prefs.awards[id]=run.awards[id]
      changed=true
    }
  }
  return changed
}
