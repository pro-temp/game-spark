import { ammo, regularCount, rangeCounts, stream } from './content.js'
import { firepower } from './voyage.js'
import { mastered } from './mastery.js'

export const mount=id=>id<=24 ? Math.ceil(id/8) : (id-25)%3+1
export const types=['','单联','双联','三联']
export const tiers=['常规','金色','彩色']
export const guns=[null,...[
  ['重型主炮','蓄力单发重击，适合把高伤炮弹集中灌入缺口。'],
  ['狙击瞄准炮','瞄准线穿过金/绿门中间 1/3 时，弹群散布减半。'],
  ['抗风双束炮','无视风力；无风时自动分为上下两束齐射。'],
  ['高架迫击炮','炮口抬高、射程不变，轻松越过身前岩石。'],
  ['透岩重炮','飞过半场前，可无损穿透遇到的第 1 块岩石。'],
  ['聚束星门炮','穿过金/绿门后散布减半，更容易钻进窄洞。'],
  ['定点追伤炮','首颗命中敌堡处生成标靶；圈内伤害 +20%，圈外 -10%。'],
  ['高压浓缩炮','弹量减半、单发威力翻倍，专攻狭小缺口。'],
  ['双发连射炮','沿同一弹道连开两炮：第 1 炮开路，第 2 炮直入。'],
  ['上下分叉炮','连开时第 1 炮高度 +6、第 2 炮高度 -6，同时打上下两路。'],
  ['破岩先遣炮','第 1 炮炸岩半径翻倍（伤害 -30%），第 2 炮伤害 +30%。'],
  ['远近双射炮','连开时第 1 炮射程 -4、第 2 炮射程 +4，前后夹击敌堡。'],
  ['破盾重锤炮','第 1 炮对护盾双倍伤害；若破盾，第 2 炮伤害 +20%。'],
  ['拓门补救炮','第 1 炮未穿过金/绿门时，两扇门临时加高方便第 2 炮补进。'],
  ['同步齐至炮','连开时第 2 炮加速追上第 1 炮，两波弹雨几乎同时落地。'],
  ['同门穿岩炮','第 2 炮穿过第 1 炮最后经过的门（不含传送门），即可穿透下 1 块岩石。'],
  ['三连齐射炮','三炮弹量均分；切至「逐炮」模式可逐炮单独瞄准。'],
  ['三路扇形炮','连开时依次向下（-6）、正中、向上（+6）三路齐射。'],
  ['末炮爆发炮','前两炮伤害减半，第 3 炮伤害翻倍，把最好路线留给末炮。'],
  ['递增弹雨炮','三炮依次分配 1/6、1/3、1/2 弹量，越往后弹雨越密。'],
  ['上下夹击炮','第 1 炮打塔顶、第 2 炮打墙根，每满足一项，第 3 炮伤害 +30%。'],
  ['递减抗风炮','三炮依次受 100%、50%、0% 风力影响；无风连开时由近及远齐射。'],
  ['两翼收心炮','前两炮一高一低宽幅散射，第 3 炮直走瞄准线且散布减半。'],
  ['弹跳连击炮','炮弹首次落地或落海会弹起续飞，越靠后的炮弹得越高。'],
  ['天降弹雨炮','穿过金/绿门时，在敌堡头顶额外降下 60% 威力的弹雨。'],
  ['背袭镜像炮','第 2 炮穿过金/绿门时，额外从敌堡背后反向打出一波弹雨。'],
  ['虹桥贯岩炮','第 1 炮穿过的金/绿门留下虹桥；后两炮再走同门即可穿岩，伤害变为 1.5 倍、2 倍。'],
  ['日蚀终结炮','弹雨打完后追加终结重击，伤害相当于本轮直接伤害的 90%。'],
  ['时光重演炮','两炮打完后，穿过金/绿门的弹群以 80% 威力重放一次（先第 2 炮、后第 1 炮）。'],
  ['三体皇冠炮','两座浮空副炮同步开火（各 50% 威力），三炮共射出九束弹幕。'],
].map(([name,info],i)=>({id:i+1,name,info,mount:mount(i+1),tier:i<24?0:i<27?1:2}))]
export const cooldown=(p,k)=>Math.max(0,p.ready[k]-p.turns)
export const coolable=(p,k)=>k<regularCount && ammo[k].cooldown>0 && !(k===1&&p.mods.F07)
export const mostDelayed=p=>p.ready.slice(0,regularCount).reduce((a,t,i)=>cooldown(p,i)>cooldown(p,a)?i:a,0)

// Deal without replacement. Independent streams keep paired duel hands identical
// even if one player previews extra trajectories, redraws cards or uses a ticket.
export function drawGun(seed,round,family,starter=false){
  const cycle=Math.floor((round-1)/8)
  const at=(round-1)%8
  const shuffled=series=>{
    const values=Array.from({length:8},(_,i)=>family*8+i+1)
    const random=stream(seed,series,1+family)
    for(let i=7;i;i--){
      const j=Math.floor(random()*(i+1))
      const t=values[i];values[i]=values[j];values[j]=t
    }
    if(starter&&series===0&&family===1){
      const i=values.indexOf(9)
      values[i]=values[0]
      values[0]=9
    }
    return values
  }
  const bag=shuffled(cycle)
  if(cycle && at<2 && bag[0]===shuffled(cycle-1)[7])return bag[1-at]
  return bag[at]
}

export function prize(roll,gun){
  const step=gun?200:250
  const base=gun?25:5
  if(roll<3*step)return base+Math.floor(roll/step)
  if(roll<3*step+150)return base+3+Math.floor((roll-3*step)/50)
  return -1
}

export function deal(seed,round,starter,allowRare){
  const hand=[0,1,2].map(family=>drawGun(seed,round,family,starter))
  let rare=-1
  if(allowRare){
    const extra=prize(Math.floor(stream(seed,round,4)()*10000),true)
    if(extra>0)hand.push(extra)
    rare=prize(Math.floor(stream(seed,round,5)()*10000),false)
  }
  return {hand,rare}
}

export function supply(game){
  const {seed,round,team}=game
  const starter=game.mode==='story'&&game.index===0
  if(import.meta.DEV&&game.mode==='range'){
    if(!team.hand.length)team.hand=deal(seed,round,false,false).hand
    team.gun=team.testGun
    if(team.gun<=24)team.hand[mount(team.gun)-1]=team.gun
    team.rare=team.testAmmo
    return
  }
  const {hand,rare}=deal(seed,round,starter,!game.computer)
  if(team.reserved){
    hand[mount(team.reserved)-1]=team.reserved
    team.reserved=0
  }
  team.hand=hand
  team.rare=rare
  team.gun=team.hand[1]
  if(cooldown(team,team.aim.ammo)>0||team.aim.ammo>=regularCount)team.aim.ammo=0
}

export const splitCount=(p,kind)=>kind===9?6:kind===2?(p.mods.G01?5:3)+Number(mastered(p,2)):1
export const splitPoint=p=>p.aim.ammo===2 && p.mods.G02 ? .5 : p.aim.ammo===2 && p.mods.G03 ? .8 : 2/3

export function loadout(game,kind=game.team.aim.ammo){
  const {team:p,level,computer,dir,wind}=game
  const target=game.players[1-game.side]
  const m=p.mods,n=mount(p.gun)
  const switched=p.prevKind>=0 && p.prevKind!==kind
  const newGroup=p.prevGroup>0 && n!==p.prevGroup
  const cooling=p.ready.slice(0,regularCount).filter(v=>v>p.turns).length
  const basic=computer?level.cpu:ammo[kind].count
  let base=basic,limit=100
  if(import.meta.DEV&&game.mode==='range'&&!p.realStock){
    base=rangeCounts[kind]
    limit=160
  }
  let attack=1,scatter=1
  base+=p.supply+p.gear.stock*2
  if(m.A01)base+=8*m.A01
  if(m.A03&&p.hp>=.75*p.max)base+=12
  if(m.A04&&p.hp<=.5*p.max)base+=18
  if(m.A05&&switched)base+=10
  if(m.A06&&p.prevKind===kind)base+=p.streak>=2?12:6
  if(m.A09)base+=Math.min(12,2*Math.floor(p.missed/200))
  if(m.A10)base+=Math.min(15,cooling*5)
  if(m.A11)base+=6*(4-p.timers.A11)
  if(m.A12){base+=24;scatter*=1.25}
  if(m.F01&&kind===0)base+=12*m.F01
  if(m.F12&&p.tunnel&&kind!==1)base+=14
  if(m.H05&&kind===4&&!target.shield)base+=10
  if(m.H08&&dir*wind>0)base+=10
  if(m.H10&&wind&&switched){base+=6;scatter*=.6}
  if(m.I04&&newGroup)base+=5
  if(m.I06&&(p.mounts|1<<n)===14)base+=10
  if(m.K01)base+=16
  if(m.K07)base+=20
  if(m.K08&&!cooling)base+=9
  if(m.K11&&p.fast===kind)base+=12
  if(m.L08&&p.flare&&kind===2)base+=10
  if(m.L11)base+=Math.min(15,3*Math.floor(20*p.shield/p.max))
  if(m.A02)base*=1.30
  if(m.A07)base*=.75
  const stock=Math.min(limit,base)
  let seeds=Math.round(stock*[0,.4,.6,.8][n])
  let unit=ammo[kind].damage*[0,3,1,.5][n]*(computer?.55:1)
  if(p.gun===8){seeds=Math.ceil(seeds/2);unit*=2}
  unit*=1+p.gear.core*.04
  if(game.voyage&&!computer)unit*=firepower(game.voyage)
  if(m.A02)unit*=.8
  if(m.A07)unit*=1.55
  if(m.B01)attack+=.2*m.B01
  if(m.B11&&p.hp/p.max<target.hp/target.max)attack+=.25
  if(m.H09&&dir*wind<0)attack+=.24
  if(m.I05&&p.prevGroup===n)attack+=.18
  if(m.J10)attack+=p.sacrifice
  const combo=(mask,v)=>(mask&1<<v?0:mask)|1<<v
  const groups=combo(p.comboGroups,n)
  const kinds=combo(p.comboKinds,kind)
  if(m.L10&&groups===14)attack+=.35
  if(m.L12&&p.chain===2&&!(p.comboKinds&1<<kind))attack+=.25
  const counts=p.gun===20?[Math.floor(seeds/2),seeds,2*seeds-Math.floor(seeds/2)]:Array(n).fill(seeds)
  const {flag,flags}=p.gear
  return {n,gun:p.gun,kind,counts,attack,unit,scatter,groups,kinds,newGroup,switched,flag,flagLevel:flag<0?0:flags[flag],
    awakened:mastered(p,kind),
    total:seeds*n*(p.gun===30?3:1)}
}

// One source of truth for aim lines, CPU scoring, ammo counters and release.
export function wavePlan(game,aim,load,i,manual){
  let {height,reach}=aim
  const {gun,counts,n}=load
  const m=game.team.mods
  let power=1,scatter=load.scatter,speedup=0
  if(!manual){
    if(gun===10)height+=i?-6:6
    if(gun===12)reach+=i?4:-4
    if(gun===15&&i===1)speedup=.64
    if(gun===18)height+=6*(i-1)
    if(gun===22&&!game.wind)reach+=3*(i-1)
  }
  if(gun===11)power=i?1.3:.7
  if(gun===19)power=i===2?2:.5
  if(gun===23)scatter*=i===2?.5:1.8

  const wind=aim.ammo===4||m.H11||gun===3||game.team.surge===2?0:game.wind*(gun===22?1-i*.5:1)*(m.H07?.75:1)
  return {i,n,gun,count:counts[i],power,wind,scatter:Math.max(.2,scatter),speedup,
    at:n===1?.32:manual?0:i*(n===2?.64:.42),
    height:Math.min(100,Math.max(0,height)),reach:Math.min(100,Math.max(45,reach))}
}
