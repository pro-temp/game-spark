import { objectives, sectors } from './harbor.js'

const key = 'rust-bay.log.v1'
export function unlocked(log) {
  const next = log.medals.findIndex(mask => !(mask & 1))
  return next < 0 ? sectors.length - 1 : next
}

export function load() {
  const log = {
    sound: true, motion: !matchMedia('(prefers-reduced-motion: reduce)').matches, index: 0,
    medals: sectors.map(() => 0), times: sectors.map(() => 0), writable: true
  }
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return log
    const data = JSON.parse(raw)
    if (!data || typeof data !== 'object') return log
    for (const k of ['sound', 'motion']) if (typeof data[k] === 'boolean') log[k] = data[k]
    if (Array.isArray(data.medals)) {
      for (let i = 0; i < sectors.length; i++) {
        const m = data.medals[i]
        if (!Number.isInteger(m) || m < 1 || m > 7 || !(m & 1)) break
        log.medals[i] = m
        if (Array.isArray(data.times) && Number.isFinite(data.times[i]) && data.times[i] > 0) {
          log.times[i] = data.times[i]
        }
      }
    }
    if (Number.isInteger(data.index) && data.index >= 0 && data.index <= unlocked(log)) log.index = data.index
  } catch (error) {
    log.writable = error instanceof SyntaxError
    console.warn('无法读取锈湾防线记录', error)
  }
  return log
}

export function save(log) {
  if (!log.writable) return
  const {sound, motion, index, medals, times} = log
  try {
    localStorage.setItem(key, JSON.stringify({sound, motion, index, medals, times}))
  } catch (error) {
    log.writable = false
    console.warn('无法保存锈湾防线记录', error)
  }
}

export function record(g, log) {
  const i = g.index
  const mask = objectives(g).reduce((bits, met, n) => met ? bits | (1 << n) : bits, 0)
  log.medals[i] |= mask
  if (!log.times[i] || g.time < log.times[i]) log.times[i] = g.time
  log.index = Math.min(i + 1, sectors.length - 1)
  save(log)
}
