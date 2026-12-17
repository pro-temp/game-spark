import { chapters, rivals } from './atlas.js'
import { centers, lane } from './gates.js'
import { sight } from './campaign.js'
import { fieldChapter, node, zone, fieldUnit } from './battlefield.js'

// The left and right entries in each pair are the mid-chapter elite and the
// chapter guardian. The well is a separate fight, even though wave stays 24.
const endurance=[5100,34200,43200,132000,158000,365000,303000,687000]
// Hit the torso, not the empty space between a pair of raised arms.
const radii=[2.29,3.1,2.34,3.49,2.74,3.52,2.6,2.88,4.1,3.02,3.6,3.76,3.5,3.98]
const laneAt=x=>centers[lane(x)]
const guardianStages=[1,.7,.35],finalStages=[1,.65,.3]
export const overdriveAt=75
export const recoilSeconds=5
export const recoilFraction=.05

export function startEncounter(g,serial) {
  const c=fieldChapter(g)
  const id=serial===undefined?(g.run.final?8+g.run.finalist:c*2+Number(g.run.leg===6)):serial
  const last=id>=8, elite=!last&&id%2===0, chapter=last?4:Math.floor(id/2)
  const unit=last?rivals[id-8]:chapters[chapter].units[elite?6:7]
  const color=last?unit.accent:chapters[chapter].palette
  const health=last?1910000:g.wave>24?endurance[elite?6:7]:endurance[id]
  // Give early guardians enough time to demonstrate a full pattern with
  // the range loadout. Story and endless keep their own health curves.
  const max=g.mode==='range'?Math.max(elite?80000:240000,health*.41):Math.round(health*g.resistance*g.difficulty.boss)
  const stage=g.mode==='range'&&g.exercise&&g.exercise.phase&&!elite?g.exercise.phase:0
  const hp=Math.floor(max*(last?finalStages:guardianStages)[stage])
  if(g.mode!=='range'){
    // Homing shots and delayed effects still own references to the outgoing
    // pack. They must not score off targets removed by the entrance.
    for(const m of g.targets)if(!m.core)m.hp=0
    g.targets=g.targets.filter(m=>m.core)
    g.route.nodes=[]
    g.route.zones=[]
    g.danger.length=0
  }
  g.boss={index:id,chapter,encounter:true,elite,last,type:unit.id,name:unit.name,color,
    boss:true,hp,max,x:0,s:25.8,r:radii[id],age:0,phase:0,track:stage,attack:2.6,
    round:0,stage,attackPhase:stage,enraged:stage>0,flash:0,windup:0,skill:'',open:0,broken:[],schedule:[],
    entered:g.time,reactor:false,loaded:false,nextRecoil:0,
    hard:!elite,turn:1,aim:0,actions:[],cue:'',beat:0,sequence:0}
  g.targets.push(g.boss)
  if(g.measure){
    // The test uses the same pose, a fixed lane and no hostile actions.
    Object.assign(g.boss,{age:2.5,s:13,grounded:true,hp:1910000,max:1910000})
    return
  }
  sight(g,unit.id)
  g.fx.banner(elite?'精英现身':last?'终极首领':'章末首领',unit.name,color)
  if(elite)g.fx.sound('roar',.82+id*.06)
  else g.fx.sound('call'+(last?id-4:chapter))
  g.fx.shake(.84)
}

// In a long duel, a manual opening can feed a counterstrike. The shot
// has to land. Timed recovery windows and damage from allies do not load it.
export function primeReactor(g){
  const b=g.boss
  if(!b||!b.reactor||b.loaded||b.nextRecoil>g.time)return
  b.loaded=true
  g.fx.ring(g.hero.x,.4,2.13,0xffe266,.38)
  g.fx.sound('ready',.74)
}
export function recoilHit(g,m){
  m.loaded=false
  m.nextRecoil=g.time+recoilSeconds
  g.fx.ring(m.x,m.s,6.6,0xffc634,.62)
  g.fx.sparks(m.x,2.8,m.s-.4,0xffda78,35,8.1)
  g.fx.sound('star',.64)
  g.fx.shake(.49)
  g.fx.pickups.push({x:m.x,s:8,t:1.13,title:'天井反击　−5%',color:'#ffda75'})
  return m.max*recoilFraction
}
function wound(g,b,time=2.5) {
  const first=b.open<=0
  b.open=Math.max(b.open,time)
  if(!first)return
  if(g.run&&b.last&&g.run.aid==='focus'){
    g.run.aid=null
    g.run.focused=5
  }
  g.fx.sound('breakIce',.85)
  g.fx.ring(b.x,b.s,4.7,0xffdf77,.58)
  g.fx.sparks(b.x,3,b.s-1.3,0xffdb76,22,6.25)
}
function perform(g,b) {
  const s=b.stage, c=lane(g.hero.x), x=centers[c], side1=b.turn, a=side1*4.1
  const q=g.route, hit=b.elite?14:b.last?25:20
  b.recover=false;b.sequence++;b.beat=0;b.aim=x;b.attackPhase=s
  b.actions.length=b.schedule.length=0
  b.turn*=-1
  b.skip=false;b.misread=false
  b.unwound=0
  b.cue=''
  q.nodes.length=0
  // Times are relative to the start of this telegraph. Reveal successive
  // attacks separately so a safe lane always exists, including on touch.
  const warn=(at,x,r=2.04,damage=hit,delay=0,tag='')=>{
    b.actions.push({at,x,r,damage:Math.round(damage*g.threat),delay,tag,fired:false})
  }
  const pair=(at,safe,delay=0)=>{
    for(const p of centers)if(p!==safe)warn(at,p,2.05,hit,delay)
  }
  const weak=(x,label,time=2.23,factor=1,delay=0)=>{
    if(delay)b.schedule.push({x,label,time,factor,delay})
    else node(g,x,7.05,label,time,'weak',factor)
  }
  const tell=(title,tip,cool=4.9)=>{
    b.skill=title;b.cue=tip
    b.attack=cool-(b.elite?0:s*.27)
    b.round++
  }
  const alt=b.round%2
  switch(b.type){
    case 'wrecker':
      tell('牵引反冲','击断亮索 · 避开转向灯',5.7)
      for(const j of [-1,1]){
        const m=fieldUnit(g,0,j*3.8,9)
        if(m){m.hp=Math.ceil(m.max*.48);m.towed=2}
        weak(j*4.1,'亮索',2,.74)
      }
      b.aim=a;warn(3.38,a,2.04,16,1.9,'charge')
      break
    case 'pylon':
      tell(['绷紧钢索','交替砸压','桥塔倒伏'][s],'射亮卷筒 · 闪去松开的一路',5.25)
      b.aim=a
      weak(a,'卷筒',1.6)
      warn(1.6,a)
      if(s>0){
        weak(-a,'卷筒',2.9)
        warn(2.9,-a,2.04,hit,1.53)
      }
      if(s===2)warn(4.25,0,2.92,24,2.88)
      break
    case 'ticker':
      tell('延迟落钟','打破中央表盘 · 注意第二拍',5.62)
      weak(0,'表盘',1.48,.92)
      warn(1.5,x)
      warn(3,null,1.82,15,1.5,'second')
      break
    case 'newt':
      tell(['声呐听位','潮水倒灌','连环扑击'][s],'射亮排水泵退潮 · 集火侧鳃',5.4)
      if(!s){
        b.dive=1.54;warn(1.5,x);weak(x,'排水泵',1.43)
      }else {
        b.aim=a;b.dive=1.71
        weak(a,'排水泵',1.62)
        warn(1.7,a);warn(3.08,0,2.05,hit,1.68)
        if(s===2)warn(4.38,x,1.76,hit,3.09,'bite')
      }
      break
    case 'gantry':
      tell('高空倒料','射断滑轮 · 或打冷却罐',5.47)
      b.aim=x;weak(a,'滑轮',1.72);weak(x===a?0:x,'冷却罐',1.46,1,.81)
      warn(2.36,x,2.19,18)
      break
    case 'centipede':
      tell(['热量传导','盘炉扫场','首尾齐热'][s],'打碎白热节 · 避开热浪',5.45)
      weak(a,'白热节',1.44,.92,.38);b.aim=a
      if(s===0)warn(2.2,x,2.43)
      else {
        warn(1.85,0,2.07);pair(3.3,0,1.85)
        if(s===2){weak(0,'尾节',1.71,.96,1.96);warn(4.65,x,1.86,24,3.3)}
      }
      break
    case 'lens':
      tell('真假镜片','只打单圈实线的真镜片',5.15)
      b.aim=alt?0:a
      for(const p of centers)weak(p,p===b.aim?'真镜片':'假镜片',1.85,.86)
      warn(1.83,x,2.04,17)
      break
    case 'queen':
      tell(['星环缺口','双环逆转','月蚀坠落'][s],'跟住星环缺口 · 轰击月面',5.8)
      b.aim=a
      weak(a,'星面',2.2)
      pair(1.93,a)
      if(s>=1)pair(3.44,0,1.98)
      if(s===2){weak(-a,'月面',1.71,.91,2.53);pair(4.97,-a,3.49)}
      break
    case 'whale':
      tell(['巨浪拍岸','退潮回流','张口鲸吸'][s],'白沫先淹 · 退潮及时换边',5.84)
      pair(1.6,a);b.aim=a
      if(s>0)warn(2.9,a,2.05,hit,1.62,'return')
      if(s>0||b.reactor)weak(-a,'盐结',1.65,.91,1.16)
      if(s===2){weak(0,'下颌',1.62,.96,2.88);warn(4.54,0,2.65,hit,2.93,'pull')}
      break
    case 'conductor':
      tell(['按序发车','越站虚晃','终点急停'][s],'实心灯来真车 · 按 1/2 序号躲',5.68)
      b.aim=a
      warn(1.52,a,2.04,hit,0,'1')
      if(s!==1||!alt)warn(2.95,-a,2.04,hit,1.55,'2')
      else{b.skip=true;zone(g,-a,9,1.91,2.83,'skip',0xffc75d)}
      if(s===2||b.reactor)weak(a,'验票框',1.83,1,2.15)
      if(s===2)warn(4.26,0,2.08,hit,2.98,'train')
      break
    case 'smelter':
      tell(['铁拳试压','双拳对撞','两侧合模'][s],'引第二拳砸在第一拳压板上',5.94)
      b.plate=x
      if(s<2)warn(1.6,x,2.04,hit,0,'plate')
      if(s===1)warn(3.78,null,1.9,hit,2.41,'anvil')
      if(s===2){pair(1.63,0);warn(3.14,0,2.06,hit,1.65,'slam')}
      break
    case 'weaver':
      tell(['高空织网','倒悬滑行','收紧罗网'][s],'躲带刺粗丝 · 射断发白绳结',5.16)
      b.aim=a
      warn(1.53,a)
      zone(g,-a,9,1.72,1.51,'silk',0xff86d8)
      if(s===1||s===0&&b.reactor)weak(0,'绳结',1.94,1,.73)
      if(s===1)warn(3.1,0,2.24,hit,1.55,'web')
      if(s===2){weak(-a,'绳结',1.62,.84,.92);warn(3.07,-a,2.04,hit,1.55,'web');warn(4.51,0,2.04,hit,3.09,'web')}
      break
    case 'choir':
      tell(['领唱起音','双侧追唱','休止长音'][s],'先压领唱 · 站最低气柱旁',5.57)
      b.aim=a
      weak(a,'领唱',2.61)
      warn(1.67,a,2.05,hit,0,'1')
      if(s>=1)warn(3.09,-a,2.04,hit,1.66,'2')
      if(s===2){pair(4.54,0,3.11);weak(0,'共鸣腔',1.88,.96,3.12)}
      break
    case 'wolves':
      tell(['日狼留痕','月狼追痕','双狼交叉'][s],'月狼沿灼痕返扑 · 双环重合破防',5.7)
      b.aim=a
      warn(1.44,a,2.04,hit,0,'sun')
      zone(g,a,9,1.84,2.92,'scorch',0xff442d)
      if(s>0||b.reactor)weak(0,'合环',1.45,1,1.34)
      if(s>0)warn(2.85,a,2.04,hit,1.47,'moon')
      if(s===2){
        pair(4.19,0,2.87)
        warn(5.44,0,2.04,hit,4.21,'pounce')
        b.attack=6.37
      }
      break
  }
  b.windup=Math.max(...b.actions.map(v=>v.at))
  // Lock the lane only after the original pattern, so dodging the last
  // strike always leaves the full warning window for the extra one.
  if(g.mode==='story'&&g.run.difficulty==='hell'){
    warn(b.windup+1.44,null,2.04,hit,b.windup+.08,'inferno')
    b.windup+=1.44
    b.attack=Math.max(b.attack,b.windup+.86)
  }
}

function cancel(g,b,predicate=()=>true) {
  b.actions=b.actions.filter(v=>!predicate(v))
  g.danger=g.danger.filter(v=>v.owner!==b||!predicate(v))
}
function broken(g,b,n) {
  if(n.name==='假镜片'){
    if(b.open||b.misread)return
    b.misread=true
    cancel(g,b)
    b.actions.push({at:b.beat+1.4,x:n.x,r:2.02,damage:Math.round(17*g.threat),delay:b.beat,tag:'false'})
    b.windup=1.4
    return
  }
  if(b.last)primeReactor(g)
  if(b.type==='pylon'){
    cancel(g,b,v=>v.x===n.x)
    b.unwound=(b.unwound||0)+1
    if(b.unwound<2&&b.stage===2)return
    b.unwound=0
  } else if(b.type==='ticker'){
    for(const v of b.actions){
      if(v.tag==='second')v.at+=.8
      if(v.tag==='inferno'){v.at+=.8;v.delay+=.8}
    }
    b.windup+=.8
    b.attack+=.8
    return
  } else if(b.type==='newt'&&n.name==='排水泵'){
    b.dive=0
    cancel(g,b,v=>v.x===n.x)
    node(g,-n.x,7.05,'外鳃',2.51,'weak')
    return
  } else if(b.type==='whale'){
    cancel(g,b,v=>v.tag==='pull')
    b.schedule=b.schedule.filter(v=>v.label!=='下颌')
  }
  else if(b.type==='conductor')cancel(g,b,v=>v.tag==='train')
  else if(b.type==='choir')cancel(g,b,v=>v.at>2.7)
  else if(b.type==='weaver')cancel(g,b,v=>v.tag==='web')
  else if(b.type==='queen')cancel(g,b,v=>v.x===n.x)
  else if(b.type==='wolves'){
    cancel(g,b,v=>v.tag==='moon'||v.tag==='pounce')
  }
  else {
    cancel(g,b)
    b.schedule.length=0
    g.route.nodes.length=0
    if(b.type==='wrecker')for(const m of g.targets)if(m.towed)m.towed=0
  }
  wound(g,b,b.type==='wrecker'?2.4:b.type==='whale'||b.type==='pylon'?3:b.type==='conductor'?2.8:2.5)
}
export function advanceEncounter(g,b,dt){
  if(g.measure){b.phase+=dt*1.6;return}
  const k=b.hp/b.max,limits=b.last?finalStages:guardianStages
  const stage=b.elite?0:k<=limits[2]?2:k<=limits[1]?1:0
  b.stage=stage
  if(stage>b.track){
    b.track=stage
    g.fx.banner(b.name,'第 '+(stage+1)+' 阶段',b.color,true)
    g.fx.sound('roar',1.12)
    b.enraged=true
  }
  b.phase+=dt*(stage===2?3.18:2.28)
  b.open=Math.max(0,b.open-dt)
  if(b.last&&!b.reactor&&g.time-b.entered>=overdriveAt){
    b.reactor=true
    g.fx.banner('天井过载','击破弱点或精准闪避 · 下击削去首领 5% 血','#ffda73')
    g.fx.sound('ascend',.74)
  }
  b.windup=Math.max(0,b.windup-dt)
  if(b.dive>0)b.dive=Math.max(0,b.dive-dt)
  const depth=b.last?13.6:b.elite?12.1:12.95
  // Arrive with momentum, then lean into the blow. The whole body stays
  // beyond the gate and the player retains control throughout the entrance.
  const t=Math.min(1,b.age/1.42)
  const impact=Math.max(0,b.age-1.42)
  const recoil=b.windup>0?Math.max(0,1-b.windup/.56):0
  const press=Math.sin(Math.min(1,impact/.78)*Math.PI)*.41
  b.s=depth+(25.8-depth)*(1-t*t*(3-2*t))-press-recoil*.44
  if(!b.grounded&&t===1){
    b.grounded=true
    g.fx.shake(b.elite?.54:.95)
    g.fx.ring(b.x,b.s,b.last?8:6.3,b.color,.77)
    g.fx.sound('blast',b.elite?.8:.59)
    for(let i=-4;i<=4;i++)g.fx.sparks(b.x+i,.3,b.s-1.54,0xffc47e,7,6.1)
  }
  if(b.open<=0&&b.windup<=0){
    b.x+=Math.max(-dt*3.2,Math.min(dt*3.2,Math.sin(b.age*(b.elite?.91:.64))*(b.last?1.35:b.elite?2.35:1.75)-b.x))
  }
  if(b.broken.length){
    for(const hit of b.broken)broken(g,b,hit)
    b.broken.length=0
  }
  b.attack-=dt
  if(b.attack<=0&&b.windup<=0&&b.open<=0)perform(g,b)
  b.beat+=dt
  for(const n of b.schedule){
    if(n.visible||b.beat<n.delay)continue
    n.visible=true
    node(g,n.x,7.05,n.label,n.time,'weak',n.factor)
  }
  for(const v of b.actions){
    if(v.clash&&b.beat>=v.at){
      v.clash=false
      g.fx.burst(v.x,2.8,3.3)
      g.fx.shake(.82)
      primeReactor(g)
      wound(g,b,3)
    }
    if(v.fired||b.beat<v.delay)continue
    v.fired=true
    const x=v.x===null?laneAt(g.hero.x):v.x
    v.x=x
    if(v.tag==='anvil'&&x===b.plate){
      v.clash=true
      b.cue='拳套对撞 · 瞄准胸炉'
      g.fx.ring(x,2.8,1.95,0xffca58,1.3)
      continue
    }
    const a=g.warn(x,v.r,Math.max(.99,v.at-b.beat),v.damage)
    Object.assign(a,{owner:b,kind:7+b.index,tag:v.tag,at:v.at,color:b.color,description:b.skill})
    if(v.tag==='inferno'){
      a.inferno=true
      a.description='地狱追焰'
      a.color=0xff5134
      b.cue='地狱追焰 · 离开脚下红区'
    }
  }
  if(b.sequence&&b.beat>1&&!b.windup&&!b.recover){
    b.recover=true
    const delay={newt:1.31,gantry:2.5,queen:1.3,smelter:1.21,choir:1.42,conductor:1.47,ticker:2}
    if(delay[b.type]&&!b.open)wound(g,b,delay[b.type])
  }

}
