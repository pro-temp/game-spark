import { ammo, regularCount, rangeCounts, stream } from './content.js'
import { firepower } from './voyage.js'
import { mastered } from './mastery.js'

export const mount=id=>id<=24 ? Math.ceil(id/8) : (id-25)%3+1
export const types=['','单联','双联','三联']
export const tiers=['常规','金色','彩色']
export const guns=[null,...[
  ['白爪重炮','蓄力后只开一炮。瞄准一个缺口，把重弹全打进去。'],
  ['猫瞳炮','让瞄准线穿过金门或绿门的正中间，弹群就能收紧一半。'],
  ['风铃炮','有风也能照直打。没风时，弹群会分成上下两束。'],
  ['云梯炮','炮口抬高，方便越过眼前的岩石，射程不变。'],
  ['潜潮炮','飞到半路之前，能直接穿过遇到的第一块岩石。'],
  ['梳星炮','穿过金门或绿门时，弹群只散开平常的一半。适合打窄洞。'],
  ['月牙炮','第一颗命中弹会画一个圈。接着打进圈里多打 20%，打在圈外少打 10%。'],
  ['日冕礼炮','只带一半的弹药，每颗威力翻倍。适合瞄准小目标。'],
  ['潮汐鼓炮','连开两炮。第一炮打出缺口，第二炮沿同一条路飞进去。'],
  ['双尾燕炮','连开时，第一炮比你瞄的高 6 格，第二炮低 6 格，能同时打上下两条路。'],
  ['破浪号','第一炮开洞半径翻倍，但少打 30% 伤害。第二炮多打 30% 伤害。'],
  ['双虹炮','连开时，第一炮射程减 4，第二炮加 4。一炮打前墙，一炮打后塔。'],
  ['狮子鼓炮','第一炮打盾有双倍威力。如果它打破了盾，第二炮多打 20% 伤害。'],
  ['补星炮','第一炮错过金门和绿门时，两扇门都会变高，方便第二炮补救。'],
  ['追月炮','连开时第二炮会加速追上第一炮，让两拨弹几乎同时落下。'],
  ['接力灯塔','第二炮跟着穿过第一炮最后经过的门，就能穿过下一块岩石。折跃门不算。'],
  ['三花齐奏','三炮的弹量一样多。切到逐炮模式，还能给每炮单独瞄准。'],
  ['三花扇炮','连开时先往下打，再打正中，最后往上打。上下两炮各偏 6 格。'],
  ['压轴鲸炮','前两炮的伤害各减半，第三炮伤害翻倍。把最好的路线留给最后一炮。'],
  ['雪崩炮','三炮依次打出总弹量的六分之一、三分之一和一半，最后一炮最密。'],
  ['猫爪快板','第一炮打塔顶，第二炮打墙根。每做到一次，第三炮就多打 30% 伤害。'],
  ['风车炮','三炮分别受全部、一半和零风力影响。无风连开时，三炮从近打到远。'],
  ['合掌炮','前两炮一高一低，第三炮直奔瞄准线，弹群收紧一半。'],
  ['跳跳糖炮','每炮第一次落地或落水都会弹起来，还能继续飞。后开的炮弹得更高。'],
  ['天穹王冠','穿过金门或绿门时，敌堡头顶会多落下一阵弹雨，每颗有原来 60% 的威力。'],
  ['镜海双月','第二炮穿过金门或绿门时，多出一拨弹从敌堡背后打过来。'],
  ['虹桥号','第一炮穿过的金门或绿门会留下彩虹。后两炮走同一扇门就能穿岩，威力分别变成 1.5 倍和 2 倍。'],
  ['日蚀终钟','弹群打完后再补一击，威力相当于刚才直接打出的伤害的 90%。'],
  ['时砂回廊','两炮打完，穿过金门或绿门的弹会再飞一次。先重放第二炮，再重放第一炮，威力保留 80%。'],
  ['九霄猫皇','两座浮空小炮跟你一起开火，每座威力是主炮的一半。三炮能打出九束弹。'],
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
