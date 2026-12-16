import { levels } from './content.js'

const key=import.meta.DEV ? 'sky-salvo.dev.shiplog.v1' : 'sky-salvo.shiplog.v1'
export function readLog() {
  const settings={
    stars:levels.map(()=>0), sound:true, music:true, motion:!matchMedia('(prefers-reduced-motion: reduce)').matches,
    speed:1, best:0, writable:true
  }
  let data
  try {
    const entry=localStorage.getItem(key)
    if (!entry) return settings
    data=JSON.parse(entry)
  } catch (error) {
    console.warn('当前浏览器未能载入航海记录',error)
    settings.writable=error instanceof SyntaxError
    return settings
  }
  if (!data || typeof data!=='object') return settings
  for (const id of ['sound','music','motion']) if (typeof data[id]==='boolean') settings[id]=data[id]
  if (data.speed===2) settings.speed=2
  if (Number.isInteger(data.best) && data.best>0) settings.best=data.best
  if (Array.isArray(data.stars)) {
    for (let i=0;i<levels.length;i++) {
      const n=data.stars[i]
      if (!Number.isInteger(n) || n<1 || n>3) break
      settings.stars[i]=n
    }
  }
  return settings
}

export function unlocked(settings) {
  const next=settings.stars.indexOf(0)
  return next===-1 ? levels.length-1 : next
}

export function writeLog(settings) {
  if (!settings.writable) return
  const {stars,sound,music,motion,speed,best}=settings
  try {
    localStorage.setItem(key,JSON.stringify({stars,sound,music,motion,speed,best}))
  } catch (error) {
    settings.writable=false
    console.warn('此浏览器暂不支持保存进度',error)
  }
}
