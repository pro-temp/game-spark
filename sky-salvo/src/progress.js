import { errors } from './copy.js'
import { levels } from './content.js'
import { harbor } from './harbor.js'
import { readVoyage } from './voyage.js'
import { awarded } from './banners.js'

const key=import.meta.DEV ? 'sky-salvo.dev.shiplog.v1' : 'sky-salvo.shiplog.v1'
export function readLog() {
  const settings={
    stars:levels.map(()=>0), sound:true, music:true, motion:!matchMedia('(prefers-reduced-motion: reduce)').matches,
    speed:1,best:0,writable:true,port:harbor(null,0),voyage:readVoyage(),sailing:false,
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
  if (Number.isInteger(data.best) && data.best>0) settings.best=data.best
  if (Array.isArray(data.stars)) {
    for (let i=0;i<levels.length;i++) {
      const n=data.stars[i]
      if (!Number.isInteger(n) || n<1 || n>3) break
      settings.stars[i]=n
    }
  }
  settings.port=harbor(data.port,settings.stars.reduce((s,n)=>s+n,0))
  settings.voyage=readVoyage(data.voyage)
  if(settings.port.flag>=0&&!awarded(settings,settings.port.flag))settings.port.flag=-1
  settings.sailing=data.sailing===true
  return settings
}

export function unlocked(settings) {
  const next=settings.stars.indexOf(0)
  return next===-1 ? levels.length-1 : next
}

export function writeLog(settings) {
  if (!settings.writable) return
  const {stars,sound,music,motion,speed,best,port,voyage,sailing,song,musicVolume,soundVolume}=settings
  try {
    localStorage.setItem(key,JSON.stringify({stars,sound,music,motion,speed,best,port,voyage,sailing,song,musicVolume,soundVolume}))
  } catch (error) {
    settings.writable=false
    console.warn(errors.save,error)
  }
}
