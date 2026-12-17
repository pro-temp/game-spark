import { figures } from './copy.js'

// All combat and economy totals stay integer. Only ratios for screen geometry
// and interpolation become Number, after division, independent of magnitude.
export const minCount = (a,b) => a < b ? a : b
export const maxCount = (a,b) => a > b ? a : b
export const fraction = (value,total) => Number(100000n*value/total)/100000

export function compact(value) {
  const digits = String(value)
  if (digits.length <= 4) return digits
  const group = Math.floor((digits.length-1)/4)
  const exp = group < figures.units.length ? 4*group : digits.length-1
  const i = digits.length-exp
  const tail = digits.slice(i,Math.max(i,3)).replace(/0+$/,'')
  const n = digits.slice(0,i) + (tail ? '.'+tail : '')
  return n+(group < figures.units.length ? figures.units[group] : figures.scientific(exp))
}
