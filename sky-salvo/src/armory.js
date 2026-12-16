import { ammo, regularCount, rangeCounts, stream } from './content.js'

export const mount=id=>id<=24 ? Math.ceil(id/8) : (id-25)%3+1
export const types=['','单联','双联','三联']
export const tiers=['常规','金色','彩色']
export const guns=[null,...[
  ['白爪重炮','蓄力后集中打出重弹，一击砸开城墙。'],
  ['猫瞳炮','瞄准线穿过倍率门中央三分之一时，起飞散布减半，过门后仍保持紧束'],
  ['风铃炮','忽略风力。无风时，弹群分成两束。'],
  ['云梯炮','炮台抬高 42，越过近处岩壁后落回原射程。'],
  ['潜潮炮','前半程可以直接穿过第一块岩体。'],
  ['梳星炮','第一扇倍率门后，所有同胞子弹的散布减半，通过下一扇门后成扇形放开'],
  ['月牙炮','撞堡首点打出半径 60 的新月印，同炮后续命中印内的弹伤害 ＋20%，印外 −10%'],
  ['日冕礼炮','把起始弹再压缩一半，单颗伤害再翻倍，过门前只见一道金红彗尾'],
  ['潮汐鼓炮','标准双联，第二炮沿原路线追进首炮刚打出的洞'],
  ['双尾燕炮','自动首炮高度 ＋6，次炮 −6。适合上下各有一个缺口'],
  ['破浪号','首炮开岩半径翻倍、伤害 ×0.7，次炮伤害 ×1.3'],
  ['双虹炮','首炮射程 −4，次炮 ＋4，分打前墙与后塔'],
  ['狮子鼓炮','首炮对盾伤害翻倍，次炮若在首炮破盾后命中则伤害 ＋20%'],
  ['补星炮','首炮错过倍率门，次炮的金门和绿门各增高 36。'],
  ['追月炮','次炮沿独立路线加速，预览落点时刻尽量追平首炮，两炮可同刻命中'],
  ['接力灯塔','首炮穿过的最后一扇非折跃门留下灯标，次炮经过同门后穿透下一块岩体'],
  ['三花齐奏','标准三联，同样的弹量连开三次，逐炮模式可独立改线'],
  ['三花扇炮','自动高度 −6、原高、＋6，低中高三层覆盖'],
  ['压轴鲸炮','在三联基础上，各炮伤害再乘 0.5、0.5、2，最后一炮占全轮基础伤害的 2/3'],
  ['雪崩炮','按三炮总弹量的 1∶2∶3 分配，越打越密，总数不变'],
  ['猫爪快板','第 1 炮击中上部、第 2 炮击中下部时各得一枚印记，第 3 炮每枚印记伤害 ＋30%'],
  ['风车炮','首炮全受风，次炮受一半，第三炮不受风。无风时改为前中后落点，射程 −3、0、＋3'],
  ['合掌炮','前两炮分别向上、向下散开，第三炮沿中线紧束，散布减半'],
  ['跳跳糖炮','每炮第一次撞地或海面时有一次小跳，反弹高度依次为 40、80、120 单位'],
  ['天穹王冠','过门后在敌堡头顶生成一顶金冠，补下一整幕 60% 威力的垂直弹雨'],
  ['镜海双月','第二炮从正面飞来时，海面镜像从敌堡背后夹击'],
  ['虹桥号','第一炮架桥，第二炮过门后穿岩并增强，第三炮沿彩虹带再加倍'],
  ['日蚀终钟','主弹落尽后天色转暗，日蚀追加 90% 直击伤害。'],
  ['时砂回廊','两炮飞完，弹道倒流，第二炮和第一炮依次以 80% 威力重放'],
  ['九霄猫皇','三次开火各多两台浮空炮台，三声炮响，九束弹幕'],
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

export const splitCount=(p,kind)=>kind===9?6:kind===2?(p.mods.G01?5:3):1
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
  base+=p.supply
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
  return {n,gun:p.gun,kind,counts,attack,unit,scatter,groups,kinds,newGroup,switched,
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

  const wind=aim.ammo===4||m.H11||gun===3?0:game.wind*(gun===22?1-i*.5:1)*(m.H07?.75:1)
  return {i,n,gun,count:counts[i],power,wind,scatter:Math.max(.2,scatter),speedup,
    at:n===1?.32:manual?0:i*(n===2?.64:.42),
    height:Math.min(100,Math.max(0,height)),reach:Math.min(100,Math.max(45,reach))}
}
