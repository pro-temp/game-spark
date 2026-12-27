import { saveText } from './copy.js'
import { canDeploy } from './heroes.js'
import { canStart } from './difficulty.js'
import { medalCount } from './campaign.js'
import { supports } from './route.js'
import { addDiscoveries, recordType, runScore } from './checkpoint.js'

export const profileKey='dead-rush-1'
const records=['high','carried','direct','carriedWave','directWave','victories','hardWins','hellWins','hardHigh','hellHigh']
const validTime=n=>Number.isFinite(n) && n>0
const validMedals=n=>Number.isInteger(n) && n>=0 && n<=63

export function loadProfile() {
  const prefs={ high:0, carried:0, direct:0, carriedWave:0, directWave:0, victories:0,
    difficulty:'normal',hardWins:0,hellWins:0,hardHigh:0,hellHigh:0,
    awards:{}, completed:[], discoveries:[], sightings:[], cleared:0, bestTime:0, medals:0, support:null, operator:'assault', music:true, sfx:true, shake:!matchMedia('(prefers-reduced-motion: reduce)').matches }
  try {
    const saved=localStorage.getItem(profileKey)
    if (saved) Object.assign(prefs,JSON.parse(saved))
  } catch(error) {
    console.warn(saveText.unavailable,error)
  }
  for(const field of records){
    if(!Number.isSafeInteger(prefs[field])||prefs[field]<0)prefs[field]=0
  }
  if(!prefs.awards||typeof prefs.awards!=='object')prefs.awards={}
  for(const field of ['completed','discoveries','sightings'])if(!Array.isArray(prefs[field]))prefs[field]=[]
  if (!Number.isSafeInteger(prefs.cleared) || prefs.cleared<0) prefs.cleared=0
  if (!validTime(prefs.bestTime)) prefs.bestTime=0
  if (!validMedals(prefs.medals)) prefs.medals=0
  if(!canStart(prefs.difficulty,prefs))prefs.difficulty='normal'
  if (!supports.some(s=>s.id===prefs.support && medalCount(prefs.medals)>=s.cost)) prefs.support=null
  if (!canDeploy(prefs.operator,prefs)) prefs.operator='assault'
  return prefs
}

export function saveProfile(prefs) {
  try { localStorage.setItem(profileKey,JSON.stringify(prefs)) }
  catch(error) { console.warn(saveText.temporary,error) }
}

// A second tab running the range must not overwrite a wave won in this tab.
export function mergeProgress(prefs,raw) {
  let saved
  try { saved=JSON.parse(raw) }
  catch(error) { console.warn(saveText.remote,error);return }
  if(!saved)return
  for(const k of records){
    if(Number.isSafeInteger(saved[k]))prefs[k]=Math.max(saved[k],prefs[k])
  }
  if(['completed','discoveries','sightings'].every(k=>Array.isArray(saved[k])))addDiscoveries(prefs,saved)
  if(Number.isSafeInteger(saved.cleared) && saved.cleared>prefs.cleared) {
    prefs.cleared=saved.cleared
  }
  if(validMedals(saved.medals))prefs.medals|=saved.medals
  return saved
}

export function mergeBestTime(prefs,saved) {
  if(!validTime(saved.bestTime)||prefs.bestTime&&prefs.bestTime<=saved.bestTime)return false
  prefs.bestTime=saved.bestTime
  return true
}

export function recordScore(prefs,g) {
  if(!g.run)return false
  const k=recordType(g)
  const fresh=runScore(g)>prefs[k]
  let changed=fresh
  if(fresh)prefs[k]=runScore(g)
  if(g.mode==='endless'&&g.runClears>0&&prefs[k+'Wave']<g.cleared){
    prefs[k+'Wave']=g.cleared;changed=true
  }
  if(changed)saveProfile(prefs)
  return fresh
}
