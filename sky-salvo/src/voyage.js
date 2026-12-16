import { levels, stream } from './content.js'

const ratio=1.25
const valid=n=>Number.isSafeInteger(n)&&n>=0

export function readVoyage(src){
  if(!src||typeof src!=='object')src={}
  const wave=valid(src.wave)?src.wave:0
  return {wave,rank:valid(src.rank)?Math.min(wave+4,src.rank):0,
    dust:valid(src.dust)?src.dust:0,orders:valid(src.orders)?src.orders:0,
    delivered:src.delivered===true}
}

// Keep the physics in island units. 1.25^rank is exactly 5^rank / 2^(2*rank).
// Apply that fraction once at display time, rounding to a whole point.
// Cache the two most recent scales (current enemy and engine level).
const scales=new Map()
export function magnitude(value,rank){
  if(!value||!rank)return String(value)
  let scale=scales.get(rank)
  if(!scale){
    const level=BigInt(rank),shift=2n*level
    scale={factor:5n**level,shift,half:1n<<(shift-1n)}
    if(scales.size===2)scales.delete(scales.keys().next().value)
    scales.set(rank,scale)
  }
  return String((BigInt(value)*scale.factor+scale.half)>>scale.shift)
}
export const firepower=v=>ratio**(v.rank-v.wave)
export const forgeCost=100
export const crateCost=65
export function forge(v){
  if(v.dust<forgeCost||v.rank>=v.wave+4)return false
  v.dust-=forgeCost
  v.rank++
  return true
}

const orders=[
  {label:'一轮打中 600 发',met:s=>s.hits>=600},
  {label:'一轮打碎 800 格岩石',met:s=>s.mined>=800},
  {label:'连穿 2 扇门',met:s=>s.combo>=2},
  {label:'一轮打出 2,500 发',met:s=>s.total>=2500},
  {label:'击破王堡护盾',met:s=>s.broken}
]

// The first qualifying hit opens the weak spot for the rest of this salvo.
// A later barrel can take advantage of the route the first barrel cut.
export const rulers=[
  {name:'白浪提督',hint:'穿过绿门打中王堡',weak:p=>p.color==='jade'},
  {name:'日冕祭司',hint:'穿过折跃门或岩石再打中王堡',weak:p=>p.warped||p.dug>0},
  {name:'冰冠雪豹',hint:'用雷光弹打中王堡，或一轮打中 500 发',weak:(p,s)=>p.kind===4||s.hits>=500},
  {name:'绯樱姬',hint:'穿过花守门或换一种弹药再打中王堡',weak:(p,s,l)=>l.switched||s.route.some(g=>g.type==='petal')},
  {name:'烬甲将军',hint:'引爆火晶或穿过烈焰门再打中王堡',weak:(p,s)=>p.blaze||s.gems},
  {name:'弦月女王',hint:'让一颗弹连穿 3 扇门再打中王堡',weak:p=>p.combo>=3}
]

export function island(index){
  const leg=index%5,theme=Math.floor(index/5)%6
  const boss=leg===4
  const turn=Math.floor(index/30)
  const layout=4*theme+(boss?3:(leg+turn)%3)
  const map=levels[layout]
  const rand=stream(31777,index,21)
  const prize=leg===3
  const hp=boss?(152000+theme*31000)*(1+Math.min(3,turn)*.5):
    [34200,43900,52600,105800][leg]+theme*4900
  const boost=prize?18:3+Math.floor(rand()*6)
  const gates=map.gates.map(pair=>pair.map(g=>({...g,value:Math.min(60,g.value+boost)})))
  // The fourth island is a treasure route. Make a new gate before the
  // first cliff and keep a clear lane for the opening volley.
  const relays=prize?[{type:'echo',x:450,y:397,h:156,value:2},...map.relays]:map.relays
  const wind=map.wind?Math.sign(map.wind)*(Math.abs(map.wind)-Math.floor(rand()*15))*(turn%2?-1:1):0
  return {...map,gates,relays,wind,theme,layout,prize,hp,boss,ruler:boss?rulers[theme]:null,
    home:Math.round(Math.max(44000,map.home)*(boss?1.35:1)),
    name:prize?'星砂宝礁':map.name,order:orders[boss?4:(leg+turn+theme)%4]}
}

export function mineStars(game,stats){
  const v=game.voyage
  const {order,prize,hp}=game.level
  let reward=stats.damage||stats.mined?7+Math.min(24,Math.ceil(26*stats.damage/hp)):0
  if(!game.orderDone&&order.met(stats)){
    v.orders++
    v.delivered=true
    reward+=16
    game.orderDone=true
    game.newOrder=true
    stats.order=true
  }
  if(prize)reward+=Math.min(10,Math.floor(stats.total/1000))
  v.dust+=reward
  game.dust+=reward
  stats.haul.dust=reward
}

export function conquer(game){
  const v=game.voyage
  if(game.side||game.index!==v.wave)return
  const reward=game.level.boss?102:game.level.prize?70:43
  v.wave++
  v.delivered=false
  v.dust+=reward
  game.dust+=reward
  game.port.coins+=game.level.boss?100:32
  game.loot+=game.level.boss?100:32
}

// A crate supplies missing slots only. It never replaces an existing prize
// or reshuffles the turn. A boss carries this cargo free on the first turn.
export function cargo(game,free=false){
  const v=game.voyage,t=game.team
  if(!v||game.side||t.hand.length===4&&t.rare>=0)return false
  if(!free){
    if(!game.canEquip||v.dust<crateCost)return false
    v.dust-=crateCost
  }
  const roll=stream(game.seed,game.round,22)
  if(t.hand.length===3)t.hand.push(25+Math.floor(roll()*6))
  if(t.rare<0)t.rare=5+Math.floor(roll()*6)
  return true
}
