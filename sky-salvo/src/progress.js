import { errors } from './copy.js'
import { levels } from './content.js'
import { harbor } from './harbor.js'
import { readVoyage } from './voyage.js'
import { awarded } from './banners.js'

const key=import.meta.DEV ? 'sky-salvo.dev.shiplog.v1' : 'sky-salvo.shiplog.v1'

function progress(data){
  const stars=levels.map(()=>0)
  if(Array.isArray(data.stars)){
    for(let i=0;i<stars.length;i++){
      const n=data.stars[i]
      // The developer chart permits out-of-order practice. Its own
      // completed stages must survive a reload or a file round trip.
      if(import.meta.DEV&&n===0)continue
      if(!Number.isInteger(n)||n<1||n>3)break
      stars[i]=n
    }
  }
  const port=harbor(data.port,stars.reduce((s,n)=>s+n,0))
  const voyage=readVoyage(data.voyage)
  const best=Number.isSafeInteger(data.best)&&data.best>0?data.best:0
  const saved={stars,port,voyage,best,sailing:data.sailing===true}
  if(port.flag>=0&&!awarded(saved,port.flag))port.flag=-1
  return saved
}

// Transfers carry completed progress, never device preferences, a live
// battle, or another backup nested inside this one.
function snapshot({stars,port,voyage,best,sailing}){
  return {stars,port,voyage,best,sailing}
}

export function exportLog(settings){
  return JSON.stringify({game:'sky-salvo',version:1,dev:import.meta.DEV,progress:snapshot(settings)})
}

// Local saves can be migrated from earlier releases. An imported file must
// be complete: silently defaulting a missing field could erase an upgrade.
function matches(value,expected){
  if(typeof expected!=='object')return value===expected
  if(!value||typeof value!=='object'||Array.isArray(value)!==Array.isArray(expected))return false
  if(Array.isArray(value)&&value.length!==expected.length)return false
  return Object.keys(expected).every(k=>matches(value[k],expected[k]))
}

function validate(data){
  if(!data||typeof data!=='object')return null
  const normalized=progress(data)
  // An imported island number controls BigInt exponentiation and the
  // number of glyphs painted per frame. Reject pathological files before
  // they can turn a tiny numeric field into megabytes of text.
  if(normalized.voyage.wave>1_000_000)return null
  return matches(data,normalized)?normalized:null
}

export function importLog(text){
  let file
  try{file=JSON.parse(text)}catch(error){
    if(error instanceof SyntaxError)return null
    throw error
  }
  if(!file||file.game!=='sky-salvo'||file.version!==1||file.dev!==import.meta.DEV)return null
  return validate(file.progress)
}

export function restoreLog(settings,saved){
  const next={...settings,...saved,previous:snapshot(settings)}
  // Keep both slots in one atomic write. A full disk leaves the original
  // session playable; a storage-blocked session can still play from a file.
  if(settings.writable&&!writeLog(next))return false
  Object.assign(settings,next)
  return true
}

export function readLog() {
  const settings={
    ...progress({}),previous:null,sound:true,music:true,motion:!matchMedia('(prefers-reduced-motion: reduce)').matches,
    speed:1,writable:true,
    song:0,musicVolume:56,soundVolume:70
  }
  let data
  try {
    const entry=localStorage.getItem(key)
    if (!entry) return settings
    data=JSON.parse(entry)
  } catch (error) {
    console.warn(errors.read,error)
    settings.writable=error instanceof SyntaxError
    return settings
  }
  if (!data || typeof data!=='object') return settings
  for (const id of ['sound','music','motion']) if (typeof data[id]==='boolean') settings[id]=data[id]
  if (data.speed===2) settings.speed=2
  for(const id of ['musicVolume','soundVolume']){
    if(Number.isInteger(data[id])&&data[id]>=0&&data[id]<=100)settings[id]=data[id]
  }
  if(Number.isInteger(data.song)&&data.song>=0&&data.song<=3)settings.song=data.song
  Object.assign(settings,progress(data))
  settings.previous=validate(data.previous)
  return settings
}

export function unlocked(settings) {
  const next=settings.stars.indexOf(0)
  return next===-1 ? levels.length-1 : next
}

export function writeLog(settings) {
  if (!settings.writable) return false
  const {sound,music,motion,speed,song,musicVolume,soundVolume,previous}=settings
  try {
    localStorage.setItem(key,JSON.stringify({...snapshot(settings),sound,music,motion,speed,song,musicVolume,soundVolume,previous}))
    return true
  } catch (error) {
    settings.writable=false
    console.warn(errors.save,error)
    return false
  }
}
