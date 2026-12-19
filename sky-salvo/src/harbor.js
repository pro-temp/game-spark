import { facilityText, surgeText } from './copy.js'
import { flags, costs } from './banners.js'
import { entries } from './mastery.js'

// The harbor belongs to the captain. Only solo voyages take its
// upgrades into battle. The other player and the practice range stay neutral.
export const facilities=[
  {key:'stock',name:facilityText.stock.name,icon:3,max:10,base:36,effect:n=>facilityText.stock.effect(2*n)},
  {key:'lens',name:facilityText.lens.name,icon:8,max:8,base:50,effect:n=>facilityText.lens.effect(n)},
  {key:'core',name:facilityText.core.name,icon:4,max:10,base:40,effect:n=>facilityText.core.effect(4*n)},
  {key:'drill',name:facilityText.drill.name,icon:1,max:6,base:30,effect:n=>facilityText.drill.effect(7*n)},
  {key:'cell',name:facilityText.cell.name,icon:7,max:6,base:48,effect:n=>facilityText.cell.effect(3*n)},
  {key:'sail',name:facilityText.sail.name,icon:5,max:8,base:45,effect:n=>facilityText.sail.effect(10*n)}
]
export const surges=[
  {...surgeText.double,icon:13,color:'#f6aaff'},
  {...surgeText.drill,icon:14,color:'#72f9ff'},
  {...surgeText.thunder,icon:10,color:'#ffde67'}
]
export const price=(f,n)=>Math.round(f.base*1.52**n)
export const canUpgrade=h=>facilities.some(f=>h[f.key]<f.max && h.coins>=price(f,h[f.key]))
const valid=(n,max)=>Number.isSafeInteger(n)&&n>=0&&n<=max
const count=n=>valid(n,Number.MAX_SAFE_INTEGER)?n:0
export function harbor(data,stars){
  const old=Boolean(data && typeof data==='object')
  const src=old?data:{}
  const h={
    coins:old?count(src.coins):stars*24, energy:valid(src.energy,100)?src.energy:stars?100:56,
    captain:valid(src.captain,surges.length-1)?src.captain:0,
    docked:count(src.docked),turns:count(src.turns),surges:count(src.surges),
    shots:count(src.shots),damage:count(src.damage),chain:count(src.chain),perfect:count(src.perfect),
    flag:valid(src.flag,flags.length-1)?src.flag:-1,bells:count(src.bells),
    flags:flags.map((_,i)=>Array.isArray(src.flags)&&valid(src.flags[i],costs.length)&&src.flags[i]?src.flags[i]:1),
    book:Array.from({length:entries},(_,i)=>Array.isArray(src.book)?count(src.book[i]):0)
  }
  for(const f of facilities)h[f.key]=valid(src[f.key],f.max)?src[f.key]:0
  return h
}

export function upgrade(h,i){
  const f=facilities[i]
  if(!f||h[f.key]>=f.max)return false
  const cost=price(f,h[f.key])
  if(h.coins<cost)return false
  h.coins-=cost
  h[f.key]++
  return true
}

// One catch every three minutes, including time spent away. Only whole
// catches advance the clock. Never let a long absence dwarf active play.
const interval=180000
export const fishRate=log=>log.stars[0]?
  Math.ceil((1+log.stars.filter(Boolean).length/6)*(1+.1*log.port.sail)):0
export function collect(log,now=Date.now()){
  const h=log.port,rate=fishRate(log)
  if(!rate)return 0
  if(!h.docked||now<h.docked)h.docked=now
  const n=Math.floor((now-h.docked)/interval)
  const income=Math.min(80,n)*rate
  h.docked+=n*interval
  h.coins+=income
  return income
}

export function estimate(h,stats,stage){
  const {hits,damage,combo,mined,islands,gems,broken,total}=stats
  const digs=Math.min(14,Math.ceil(mined/260))+gems*4+islands*6
  const impact=Math.min(28,Math.ceil(Math.sqrt(damage)/6))+(broken?8:0)
  const gates=combo*5+Math.max(0,combo-1)*4
  const volley=Math.min(16,Math.floor(Math.sqrt(total)/3))
  const earned=digs+impact+gates+volley
  const coins=(earned?Math.round((6+earned)*(1+Math.min(23,stage)*.045)*(1+.1*h.sail)):0)+
    (stats.perfect?8:0)+(stats.lucky?60:stats.bell?12:0)
  const energy=18+Math.min(20,combo*10)+Math.min(18,Math.ceil(hits/60))+
    Math.min(14,Math.ceil(mined/350)+gems*3)+(broken?6:0)+h.cell*3+(stats.perfect?6:0)
  return {coins,gain:Math.min(100-h.energy,energy)}
}

export function harvest(h,stats,stage){
  const {coins,gain}=estimate(h,stats,stage)
  h.energy+=gain
  h.coins+=coins
  h.shots+=stats.total
  h.damage+=stats.damage
  h.turns++
  if(stats.perfect)h.perfect++
  if(stats.bell)h.bells++
  h.chain=Math.max(h.chain,stats.combo)
  return {coins,gain}
}
