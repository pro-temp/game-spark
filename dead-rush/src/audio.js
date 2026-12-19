import { common } from './copy.js'
import { artSounds } from './art-audio.js'
import { bossCall } from './voices.js'

// Render short PCM clips once. A horde uses the same buffers as a single enemy.
const RATE = 24000
const sin = cycles => Math.sin(cycles * Math.PI * 2)
const decay = (t, speed) => Math.exp(-t * speed)
const sweep = (t, end, range, speed) => end*t + range*(1-decay(t,speed))/speed

function render({seconds,peak,voice,room}) {
  const size = Math.ceil(seconds*RATE)
  const clip = new AudioBuffer({numberOfChannels:room ? 2 : 1, length:size, sampleRate:RATE})
  const left = clip.getChannelData(0)
  let low = 0, mid = 0, fast = 0, max = .001, seed = size
  for (let i=0; i<size; i++) {
    seed = (Math.imul(seed,1664525) + 1013904223) >>> 0
    const noise = seed/2147483648 - 1
    fast += .61*(noise-fast)
    mid += .21*(noise-mid)
    low += .045*(noise-low)
    const signal = voice(i/RATE, low*9, (mid-low)*5, (fast-mid)*2.6, noise-fast)
    const envelope = Math.min(i/9, (size-i)/220, 1)
    left[i] = Math.tanh(signal)*envelope
    max = Math.max(max, Math.abs(left[i]))
  }
  for (let i=0; i<size; i++) left[i] *= peak/max
  if (room) {
    // Asymmetric early reflections give depth without running a live reverb.
    const right = clip.getChannelData(1)
    for (let i=0; i<size; i++) {
      const e = room*Math.min(1,(size-i)/900)
      right[i] = left[i] + (i>=673 ? left[i-673]*e : 0)
      if (i>=1037) left[i] += right[i-1037]*e
    }
  }
  return clip
}

// Bake an approaching mob into one stereo cue. Even a very large wave uses
// one source for the crowd, with the running and voices offset in the mix.
function horde(roar,foot) {
  const count=Math.round(RATE*2.23)
  const result=new AudioBuffer({numberOfChannels:2,length:count,sampleRate:RATE})
  const left=result.getChannelData(0), right=result.getChannelData(1)
  function layer(source,delay,speed,gain,pan) {
    const data=source.getChannelData(0)
    const begin=Math.floor(delay*RATE)
    const end=Math.min(count,begin+Math.floor((data.length-1)/speed))
    for (let i=begin;i<end;i++) {
      const u=(i-begin)*speed, k=Math.floor(u)
      const v=gain*(data[k]+(data[k+1]-data[k])*(u-k))
      left[i]+=v*(1-pan)
      right[i]+=v*(1+pan)
    }
  }
  const cry=render({seconds:.81,peak:.45,voice:(t,lo,md,hi)=>{
    const p=193*t+119*t*t-138*t*t*t+.29*sin(6*t)+.016*lo
    const rasp=sin(p)+.69*sin(p*3)+.44*sin(p*5)+.64*md+.25*hi
    return rasp*Math.min(1,t*7)*decay(Math.max(0,t-.33),6.4)
  }})
  layer(roar,0,.76,.79,-.17)
  layer(roar,.14,1.19,.52,.59)
  layer(roar,.61,.93,.63,-.47)
  layer(cry,.34,.92,.41,-.44)
  layer(cry,.69,1.32,.31,.61)
  layer(cry,1.19,.79,.48,.29)
  for (let k=0;k<4;k++) {
    for (let i=0;i<7;i++) {
      const time=.091*k+i*(.34-.018*k)+.016*sin(i*.47+k*.13)
      layer(foot,Math.max(0,time),.52+.076*k,.99+.5*(i%2),k*.43-.64)
    }
  }
  for (let i=0;i<count;i++) {
    const volume=.57*Math.min(1,i/(RATE*.24),(count-i)/(RATE*.41))
    left[i]=volume*Math.tanh(left[i])
    right[i]=volume*Math.tanh(right[i])
  }
  return result
}

function bank() {
  const samples = {}
  function sample(name, seconds, peak, voice, room=0) {
    samples[name]={seconds,peak,voice,room}
  }

  for (const key of ['shot','fury']) {
    const hot = key==='fury'
    sample(key,.23,hot ? .31 : .34,(t,lo,md,hi)=>{
      const thunk = sin(sweep(t,hot?64:81,175,85))
      const snap = (1.7*hi+md)*decay(t,230)
      const tail = (.73*lo+md*.36)*decay(t,24)
      const ring = hot ? sin(sweep(t,141,540,29))*.36*decay(t,31) : 0
      const action = t>.036 ? (hi*.32+md*.31)*decay(t-.036,190) : 0
      return snap + tail + thunk*1.36*decay(t,40) + action + ring
    },.1)
  }
  sample('kill',.143,.23,(t,lo,md,hi)=>
    (sin(sweep(t,96,320,54))+.62*md+.56*lo)*decay(t,30) +
    (hi+md)*decay(Math.abs(t-.022),190)*.55)
  sample('hit',.094,.142,(t,lo,md)=>
    (sin(sweep(t,104,213,87))+.76*md+.29*lo)*decay(t,55))
  sample('pop',.2,.24,(t,lo,md,hi)=>
    (1.6*sin(sweep(t,46,155,54))+.92*lo+md*.62)*decay(t,23)+hi*decay(t,66))
  sample('blast',1.14,.62,(t,lo,md,hi)=>
    (sin(sweep(t,38,97,25))*1.3+lo*.97)*decay(t,4.6) +
    (md*1.2+hi*.65)*decay(t,15)+md*.17*decay(t,3),.3)
  // Fracture lines unzip in short steps. Play the second one deeper.
  sample('stoneCrack',.54,.46,(t,lo,md,hi,air)=>{
    const snap=(hi*.62+air+md*.76)*decay(t,105)
    const stress=(lo*.42+sin(sweep(t,86,220,39)))*decay(t,18)
    const grit=(hi*.48+md*.72+air*.24)*(decay(Math.abs(t-.044),86)+
      .84*decay(Math.abs(t-.066),127)+.62*decay(Math.abs(t-.146),59))
    const chip=Math.max(0,t-.18)
    return snap+stress+grit+(hi*.25+sin(922*chip)*.27+sin(1470*chip)*.14)*decay(chip,60)*Math.min(1,chip*1800)
  },.18)
  // The base fails first. Heavy slabs land as the mesh drops, followed by
  // skittering chips. Bake every impact into one voice, even for two piers.
  for (const high of [false,true]) {
    const falls=[[.176,77,.56],[.37,58,.96],[.43,95,.59],[.602,48,.84],[.81,104,.41],[1.02,132,.28]]
    for(let j=1;j<=22;j++) {
      const delay=.059+1.26*(.5+.5*sin(.618*j))**1.35
      const hz=228+(j*697)%1051, gain=(.14+.22*(j%5)/4)*decay(delay,.66)
      falls.push([delay,hz,gain],[delay+.062+.043*sin(j*.33),hz*1.08,gain*.51])
    }
    falls.sort((a,b)=>a[0]-b[0])
    let first=0
    sample(high?'divineRuin':'stoneRuin',high?2.56:1.85,high?.61:.69,(t,lo,md,hi,air)=>{
      const snap=(md*.72+hi+.65*air)*decay(t,60)+.42*(md+hi)*decay(Math.abs(t-.072),37)
      const boom=(sin(sweep(t,37,153,24))+.27*sin(sweep(t,81,221,29)))*decay(t,4.7)
      const swell=Math.min(1,t*6)*decay(Math.max(0,t-.46),3.98)
      let v=boom+snap+(.37*lo+.12*md+.054*hi+.24*sin(47*t)+.18*sin(53.4*t))*swell
      if(t===0)first=0
      while(first<falls.length && t-falls[first][0]>.29)first++
      for(let j=first;j<falls.length && falls[j][0]<t;j++) {
        const [start,hz,gain]=falls[j],u=t-start
        const heavy=hz<180
        if(!heavy && u>.075)continue
        const body=sin(hz*u)+.58*sin(1.63*hz*u)+.33*sin(2.67*hz*u)
        const click=heavy ? .81*lo+.34*md : .74*md+.65*hi+.36*air
        v+=gain*(.56*body+click)*Math.min(1,u*1300)*decay(u,heavy?13:72)
      }
      if(high && t>.13) {
        const age=t-.13
        const bell=sin(293.665*age)+.61*sin(441*age)+.48*sin(883*age)+.23*sin(1504*age)
        const shimmer=sin(1174.66*age)+sin(1179*age)
        v+=bell*.29*Math.min(1,age*55)*decay(age,1.51)+shimmer*.09*Math.min(1,age*2.5)*decay(age,1.36)
      }
      return v
    },high?.39:.25)
  }
  sample('clang',.18,.22,(t,lo,md,hi)=>
    (sin(681*t)*.56+sin(1083*t)*.27+sin(2017*t)*.12)*decay(t,32) +
    (hi*.75+md+lo)*decay(t,115))
  sample('zap',.175,.19,(t,lo,md,hi)=>
    (sin(sweep(t,170,1275,32)+sin(87*t)*.36)+.6*hi)*decay(t,23),.18)
  sample('ouch',.55,.53,(t,lo,md)=>
    (sin(sweep(t,61,220,18)) + sin(sweep(t,76,194,18))*.76 + lo*.75 + md*.53)*decay(t,8),.22)
  sample('roar',1.67,.59,(t,lo,md,hi)=>{
    const pitch = 50*t - .58*sin(.9*t) - 6*t*t + .13*sin(5*t) + .03*lo
    const growl = sin(pitch) + .75*sin(pitch*2) + .64*sin(pitch*5) + .38*sin(pitch*11)
    const rasp = (.35*lo+.48*md+.15*hi)*(.7+.35*sin(26*t))
    return (growl*.61+rasp)*Math.min(1,t*6)*decay(Math.max(0,t-.59),2.85)
  },.38)
  sample('alert',.43,.34,t=>{
    const b=t % .215
    return (sin(698*t)+.32*sin(1396*t))*Math.min(1,b*150)*decay(Math.max(0,b-.085),46)
  })
  sample('thunder',.83,.47,(t,lo,mid,hi)=>{
    const crack=hi*.72+.58*mid+sin(sweep(t,103,2800,99))*.61
    const rumble=lo*.74+.51*sin(sweep(t,41,106,11))
    return crack*decay(t,24)+rumble*decay(t,5.8)*(1+.37*sin(t*13))
  },.41)
  sample('soar',1.04,.41,(t,lo,mid,hi)=>{
    const flight=Math.sin(Math.min(1,t/.83)*Math.PI)
    const song=sin(sweep(t,644,451,3)+.46*sin(t*6))+.42*sin(sweep(t,900,786,4))
    return flight*(.63*mid+.24*hi+.45*lo+.18*song)+.48*lo*decay(t,8)
  },.35)
  sample('blackSun',1.56,.52,(t,lo,mid)=>{
    const deep=sin(sweep(t,36,282,8))+.73*sin(sweep(t,54,96,3))
    return (deep+lo*.51)*decay(t,2.3)+.37*(sin(t*193)+sin(t*197)+mid)*decay(t,2.8)
  },.43)
  // Three glass notes trace the lanes. A slower, bending pair of voices
  // announces the breach, leaving the low register for the impact.
  sample('starlit',.53,.21,t=>{
    const p=t*587.33
    return (sin(p)+.45*sin(2.004*p)+.21*sin(3.02*p))*decay(t,7.8)
  },.37)
  sample('surgeTide',.92,.31,(t,lo,mid,hi)=>
    (.62*lo+.87*mid+.29*hi+sin(88*t+59*t*t)*.32)*Math.min(1,10*t)*decay(t,3.6),.36)
  sample('whaleSong',2.65,.47,(t,lo,mid)=>{
    const p=sweep(t,289,-193,3.1)-17*t*t+.43*sin(4.1*t)
    const call=sin(p)+.34*sin(p*2.003)+.15*sin(3*p)+.41*sin(1.498*p)
    const crest=Math.sin(t*1.18)
    return (call+.18*mid)*crest*crest+.5*(lo+sin(73*t))*decay(t,2.8)
  },.47)
  sample('plunge',.65,.38,(t,lo,mid,hi)=>
    (sin(487*t-338*t*t)+lo+mid*.7+hi*.31)*t,.35)
  sample('whaleFall',1.88,.63,(t,lo,mid,hi)=>{
    const boom=sin(sweep(t,39,160,18))+.52*sin(sweep(t,58,87,11))
    const spray=(mid+.65*hi)*(.36+.64*sin(2.3*t)**2)
    return (1.46*boom+lo+spray)*decay(t,3.7)+.26*(sin(t*293.66)+sin(t*440)+spray)*decay(t,1.8)
  },.46)
  sample('ratchet',.29,.23,(t,lo,mid,hi)=>
    (hi+.52*mid+sin(1730*t))*decay(t,117)+sin(740*t)*.32*decay(t,14))
  sample('gearSweep',.58,.31,(t,lo,mid,hi)=>
    (.64*mid+.38*hi+.49*sin(sweep(t,122,356,6)))*(.68+.32*sin(18*t))*decay(t,5),.21)
  sample('clockRise',1.88,.45,(t,lo,mid)=>{
    const up=sin(98*t+56*t*t)+sin(147*t+84*t*t)*.45
    return (.62*up+.26*mid)*Math.sin(t*1.67)**2+(lo+sin(t*73))*decay(t,5)
  },.41)
  sample('clockBell',1.38,.39,(t,lo,mid,hi)=>{
    const chime=sin(t*196)+.65*sin(t*393)+.28*sin(t*547)+.23*sin(t*1102)
    return (hi*.61+mid)*decay(t,29)+chime*decay(t,3.7)
  },.37)
  sample('turnBack',1.47,.56,(t,lo,mid,hi)=>{
    const p=sweep(t,49,942,7)
    return (sin(p)+lo+.44*mid)*decay(t,3.6)+.41*(hi+sin(880*t)+sin(1318*t))*decay(t,4.3)
  },.4)
  sample('soulChime',.58,.19,t=>(sin(784*t)+.53*sin(1175*t))*decay(t,7.4),.29)
  sample('foxCall',1.77,.47,(t,lo,mid,hi)=>{
    const p=348*t+218*t*t-121*t*t*t+.17*sin(t*8)
    return (sin(p)+.42*sin(2*p)+.13*hi+.45*mid)*Math.sin(t*1.77)**2+
      (sin(sweep(t,55,241,7))+lo)*decay(t,2.7)
  },.39)
  sample('foxLeap',.65,.4,(t,lo,mid,hi)=>{
    const k=Math.max(0,t-.14)
    return (hi+mid)*.47*decay(Math.abs(t-.14),14)+(sin(sweep(k,81,314,24))+.67*lo)*decay(k,8)
  },.24)
  sample('redMoon',1.93,.57,(t,lo,mid,hi)=>{
    const boom=sin(sweep(t,40,207,13))+lo+mid*.67
    return boom*decay(t,3.2)+.31*(sin(t*392)+sin(t*587)+hi)*decay(t,2.52)
  },.45)
  sample('ascend',1.79,.51,(t,lo,mid,hi)=>{
    let value=(sin(sweep(t,64,361,20))+.42*lo+mid*.37)*decay(t,6.49)
    for(let j=0;j<5;j++) {
      const k=t-j*.105
      if(k<0)break
      const p=k*[293.66,440,587.33,739.99,880][j]
      value+=(sin(p)+.47*sin(2*p)+hi*.14)*Math.min(1,k*80)*.37*decay(k,4.1)
    }
    return value
  },.27)
  sample('entrance',.89,.45,(t,lo,md,hi)=>{
    const v=t-.176
    if(v<0) return (.51*hi+.92*md+lo*.61+sin(217*t+498*t*t)*.21)*(t/.176)**2
    const sweepDown=sin(sweep(v,44,198,32))+.52*sin(sweep(v,88,83,7))
    const shimmer=sin(v*519)+.53*sin(v*778.6)+.27*sin(v*1311)
    return (sweepDown*1.33+.61*lo+md*.43)*decay(v,8)+shimmer*.18*decay(v,4.3)
  },.36)
  sample('super',1.28,.54,(t,lo,md,hi)=>{
    const v=t-.169
    if (v<0) return (sin(154*t+1260*t*t)*.6+hi*.24)*t*5
    return (1.51*sin(sweep(v,39,243,13))+lo*.78+md*.68)*decay(v,4.4) +
      .4*sin(sweep(v,292,942,7))*decay(v,5)
  },.33)
  sample('whiteout',1.17,.47,(t,lo,mid,hi,air)=>{
    const chill=sin(sweep(t,513,390,2))+.55*sin(sweep(t,758,510,3))+.3*sin(1721*t)
    return chill*.27*decay(t,2.66)+lo*.47*decay(t,7)+(mid*.85+air*.42)*Math.min(1,t*17)*decay(t,3.76)
  },.38)
  sample('breakIce',.79,.44,(t,lo,mid,hi,air)=>{
    const chip=sin(t*1679)+.65*sin(t*2483)+sin(t*1139)
    return (chip*.22+hi+air*.65)*decay(t,8.4)+(.56*mid+lo+.71*sin(sweep(t,61,202,30)))*decay(t,10)
  },.25)
  sample('reflect',.61,.46,(t,lo,mid,hi)=>{
    const plate=sin(t*260)+.67*sin(t*391)+.53*sin(t*659)
    return .35*plate*decay(t,9)+1.56*sin(sweep(t,53,280,38))*decay(t,10)+hi*decay(t,54)+lo*.69*decay(t,12)
  },.24)
  sample('click',.092,.24,(t,lo,md,hi)=>
    (sin(sweep(t,151,960,240))+md*.51+hi*.7)*decay(t,81))

  // Each special volley occupies one voice, including its internal echoes,
  // crackles or sub-pulses. Impact noises are triggered separately on contact.
  sample('star',.61,.44,(t,lo,md,hi)=>{
    const core=sweep(t,52,216,31)
    const punch=sin(core)+.61*sin(2.02*core)+.46*lo
    const ash=(md*.54+hi*.2)*(.78+.22*sin(21*t))
    return punch*1.7*decay(t,9)+ash*decay(t,6)+hi*decay(t,91)
  },.24)
  sample('prism',.41,.305,t=>{
    let beam=0
    for (let j=0;j<3;j++) {
      const v=t-j*.036
      if (v<0) break
      const p=sweep(v,294,1180,24)*(1+j*.25)
      beam+=sin(p+.14*sin(p*2.01))*Math.min(1,350*v)*decay(v,17)
    }
    return beam
  },.32)
  sample('storm',.35,.33,(t,lo,md,hi)=>{
    const gap=t*29-24*t*t
    const spark=decay(gap%1,6)
    const arc=sin(158*t+.44*sin(355*t)+.17*md)
    return ((md+1.39*hi)*spark + arc*.63 + .55*lo)*decay(t,9)
  },.18)
  sample('void',1.09,.36,(t,lo,md)=>{
    const well=sweep(t,39,302,9)
    const orbit=sin(well+.23*sin(t*6))+.58*sin(well*1.508)
    const pull=sin(488*t-206*t*t)+.39*md
    return ((orbit+.34*lo)*decay(t,2.5)+pull*t*.52)*Math.min(1,10*(1.09-t))
  },.44)
  sample('frost',.56,.282,(t,lo,md,hi,air)=>{
    const crack=(.55*md+.7*hi+air)*decay(t,32)
    const ice=sin(t*1175)+.57*sin(t*1768)+.35*sin(t*2473)
    const shards=sin(t*1568)+.57*sin(t*2389)
    return crack+ice*.46*decay(t,11)+shards*.48*decay(Math.abs(t-.091),27)
  },.4)
  sample('swarm',.48,.32,(t,lo,md,hi)=>{
    const j=Math.min(3,Math.floor(t/.055))
    const v=t-j*.055
    const launch=sin(sweep(v,132+j*48,390,75))+.8*md+.31*hi
    const rush=(.62*lo+.35*md)*Math.min(1,t*25)*decay(t,6)
    return launch*decay(v,65)+rush
  },.2)
  sample('saw',.57,.29,(t,lo,md,hi)=>{
    const phase=218*t+13*sin(t*1.78)
    const edge=sin(phase)+.43*sin(phase*3)+.25*sin(phase*5)
    const spin=.62+.38*sin(phase*.077)
    return (edge*.68+.33*hi+.48*md)*spin*Math.min(1,t*69)*decay(Math.max(0,t-.23),11)
  },.21)
  sample('solar',.62,.34,(t,lo,md,hi)=>{
    const flame=.76*lo+.55*md+.19*hi
    const glow=sin(sweep(t,147,-83,13))+.38*sin(441*t)
    const surge=.86+.14*sin(t*18)
    return (flame+.44*glow)*surge*Math.min(1,t*78)*decay(Math.max(0,t-.21),12)
  },.26)

  function cue(name, notes, spacing, tail, peak, heavy=false) {
    sample(name,spacing*(notes.length-1)+tail,peak,(t,lo,md)=>{
      let sum=0
      for (let i=0;i<notes.length;i++) {
        const u=t-i*spacing
        if (u<0 || u>tail) continue
        const p=u*notes[i]
        const tone=heavy ? sin(p)+.6*sin(p*1.5)+.42*sin(p*2.014)+.14*sin(4*p) :
          sin(p)+.23*sin(p*2.007)+.084*sin(p*3.98)
        sum+=(tone + md*.12*decay(u,99))*Math.min(1,u*320)*decay(u,5/tail)
      }
      return sum
    },.27)
  }
  cue('upgrade',[440,587,880,1175],.062,.424,.36)
  cue('evade',[740,1108,1480,2217],.033,.31,.33)
  cue('streak',[587,880,1175],.046,.222,.26)
  cue('ready',[392,784,784],.138,.46,.39)
  cue('wave',[110,147,220],.094,.56,.43,true)
  cue('clear',[147,220,294,440,587],.111,.74,.46,true)
  cue('win',[147,220,294,370,440,587],.175,1.37,.55,true)
  cue('loss',[147,123,110,73.4],.244,1.76,.53,true)
  // Each god answers the falling masonry with its own melodic signature.
  cue('seal0',[146.83,294,440,293.7,587.33,881],.087,1.44,.38,true)
  cue('seal1',[110,82.4,55,110,73.4],.167,1.26,.49,true)
  cue('seal2',[1174.7,587.33,880,440,1174.7],.219,1.42,.37)
  cue('seal3',[440,659,554,831,554,659,440],.119,1.49,.39)
  cue('seal4',[293.67,370,440,587.33,880],.142,2.26,.34,true)
  cue('seal5',[220,660,165,493.9,73.4,293.66],.111,1.6,.44,true)

  // Resonant accents for the submerged station, furnace and observatory.
  sample('railNote',1.41,.21,(t,lo,md)=>{
    const a=220*t
    return (.28*md*decay(t,11)+sin(a)+.46*sin(a*2.493)+.35*sin(a*4.897))*
      decay(t,3.7)*(.57+.39*sin(3.2*t))
  },.47)
  sample('anvil',.72,.29,(t,lo,md,hi)=>{
    const phase=t*146.83
    return (lo*.42+md*.54+hi*.59)*decay(t,29)+
      (.65*sin(phase)+sin(3.73*phase)*.43+sin(5.1*phase)*.26)*decay(t,9)
  },.27)
  sample('aurora',2.71,.21,t=>{
    const p=293.66*t+.077*sin(t*3.14)
    const chord=sin(p)+.44*sin(p*1.496)+.56*sin(2.008*p)
    return chord*Math.min(1,t*5.5)*decay(Math.max(0,t-.65),2.33)
  },.57)

  // Original score. The tonal instruments below are sampled in D.
  sample('kick',.365,.64,(t,lo,md,hi)=>
    1.61*sin(sweep(t,46,144,44))*decay(t,12)+(.44*hi+md)*decay(t,151))
  sample('snare',.31,.46,(t,lo,md,hi)=>
    .97*sin(sweep(t,177,125,56))*decay(t,33)+(.53*md+.91*hi)*decay(t,20),.16)
  sample('hat',.083,.196,(t,lo,md,hi,air)=>(air+hi*.176)*decay(t,71))
  sample('wash',.94,.176,(t,lo,md,hi,air)=>(air+.39*hi)*decay(t,4.7),.39)
  sample('tom',.478,.49,(t,lo,md)=>
    (sin(sweep(t,85,78,24))+.41*sin(148*t)+.34*lo+.48*md)*decay(t,10),.26)
  sample('bass',.19,.54,t=>{
    const p=73.416*t
    const grit=sin(p*2.003)+.53*sin(p*3)+.3*sin(p*5)+.2*sin(p*7)
    return (1.36*sin(p)+grit*decay(t,18))*decay(t,10)*Math.min(1,400*t)
  })
  sample('pluck',.366,.31,t=>{
    const p=293.665*t
    return (sin(p+decay(t,27)*.27*sin(p*2))+.27*sin(p*2.01))*decay(t,13)*Math.min(1,200*t)
  },.37)
  sample('strings',2.46,.34,(t,lo)=>{
    const p=73.416*t+.026*sin(t*4.2)
    const tonic=sin(p)+.4*sin(2.006*p)+.33*sin(3*p)+.18*sin(5.01*p)
    const fifth=sin(1.497*p)+.37*sin(3.01*p)+.2*sin(4.5*p)
    return (tonic+.76*fifth+.08*lo)*Math.min(1,t*6)*decay(Math.max(0,t-1.13),3.7)*.62
  },.43)
  artSounds(sample)
  return samples
}

// Per-cue cooldowns fold simultaneous impacts into one audible hit. Combat
// chatter leaves four voices for threats, upgrades and round transitions.
const cooldown = {
  stoneCrack:.11,stoneRuin:.1,divineRuin:.1,
  thunder:.27,blackSun:.51,ascend:.42,soar:.43,
  starlit:.05,surgeTide:.5,whaleSong:1,plunge:.5,whaleFall:.6,
  ratchet:.4,gearSweep:.32,clockRise:.65,clockBell:.53,turnBack:.62,
  soulChime:.35,foxCall:.86,foxLeap:.32,redMoon:.94,
  evade:.26,entrance:.41,whiteout:.5,breakIce:.4,reflect:.18,
  shot:.039, fury:.038, clang:.06, kill:.058, hit:.083, pop:.105, zap:.099, blast:.19,
  star:.2, prism:.16, storm:.13, void:.27, frost:.16, swarm:.16, saw:.16, solar:.16,
  alert:.38, ouch:.32, roar:.54, super:.45, ready:.38, click:.036, streak:.23,
  wave:.22, horde:2.5, upgrade:.099, clear:.5, win:.5, loss:.5
}
const chatter = new Set(['shot','fury','clang','kill','hit','pop','zap'])
// Combat transients share a gain stage so they can dip under falling stone.
// Telegraphs, hurt cues and the music stay on their own paths.
const combat = new Set([...chatter,'blast','thunder','star','prism','storm','void','frost',
  'swarm','saw','solar','roar','horde','soar','whiteout','breakIce','reflect','blackSun',
  'starlit','surgeTide','whaleSong','plunge','whaleFall',
  'ratchet','gearSweep','clockRise','clockBell','turnBack','soulChime','foxCall','foxLeap','redMoon'])
const roots = [0,0,-4,-2, 0,0,-4,-5, 0,-2,-4,-2, 0,-4,-2,1]
const bossRoots = [0,0,1,1, 0,-4,1,-2]
const motif = [0,7,12,10, 0,7,15,14, 0,7,12,10, 5,3,1,-2]
const lower = [0,3,6,8,10,14]
const drive = [0,2,3,6,7,8,10,11,13,14]
const speed = {menu:88,draft:88,fight:136,boss:156}
const instruments=bank()

export class Sound {
  constructor() {
    this.current='menu'
    this.musicEnabled=true
    this.sfxEnabled=true
    this.cool={}
    this.music=new Set()
    this.effects=new Set()
    this.gestures=new Set()
    this.section=0
    this.arena=-1
    this.next=0
    this.beat=0
    this.clips={}
    this.callId=0
    this.voice=null
    // Warm the cache in small slices on the title screen. No device is
    // opened until a user gesture. An early click can render its own cue.
    const queue=[...Object.keys(instruments).filter(key=>!key.startsWith('art-')),'horde']
    const warm=()=>{
      this.clip(queue.shift())
      if (queue.length) setTimeout(warm,0)
    }
    if (window.AudioContext) setTimeout(warm,0)
  }
  prepareArt(id) {
    if(!this.ctx||!this.sfxEnabled)return
    this.clip('art-'+id)
    this.clip('art-end-'+id)
  }
  stopArt() { this.stop(this.gestures) }
  clip(key) {
    if (!this.clips[key]) {
      this.clips[key]=key==='horde' ? horde(this.clip('roar'),this.clip('hit')) : render(instruments[key])
    }
    return this.clips[key]
  }
  unlock() {
    if (!window.AudioContext) return
    if (!this.ctx) {
      const ctx=this.ctx=new AudioContext({latencyHint:'interactive'})
      const limiter=ctx.createDynamicsCompressor()
      limiter.threshold.value=-6
      limiter.knee.value=5
      limiter.ratio.value=9
      limiter.attack.value=.003
      limiter.release.value=.12
      // Reserve headroom after the compressor's built-in makeup gain.
      const master=ctx.createGain()
      master.gain.value=.6
      limiter.connect(master)
      master.connect(ctx.destination)
      this.musicBus=ctx.createGain()
      this.effectsBus=ctx.createGain()
      this.combatBus=ctx.createGain()
      this.combatBus.connect(this.effectsBus)
      this.musicBus.connect(limiter)
      this.effectsBus.connect(limiter)
      this.musicBus.gain.value=this.effectsBus.gain.value=0
      this.applySettings()
    }
    if (this.ctx.state==='suspended') this.ctx.resume()
  }
  configure(musicEnabled,sfxEnabled) {
    this.musicEnabled=musicEnabled
    this.sfxEnabled=sfxEnabled
    if (this.ctx) this.applySettings()
  }
  applySettings() {
    const now=this.ctx.currentTime
    const musical=this.musicEnabled && !!speed[this.current]
    const audible=this.sfxEnabled && this.current!=='pause'
    this.musicBus.gain.setTargetAtTime(musical ? .37 : 0,now,.009)
    this.effectsBus.gain.setTargetAtTime(audible ? .79 : 0,now,.004)
    if (!musical) this.stop(this.music)
    if (!audible) {
      this.stopCall()
      this.stop(this.effects)
      this.stopArt()
      this.combatBus.gain.cancelScheduledValues(now)
      this.combatBus.gain.setValueAtTime(1,now)
    }
  }
  stop(pool) {
    for (const source of pool) source.stop(this.ctx.currentTime+.037)
    pool.clear()
  }
  scene(name) {
    if (name===this.current) return
    const resume=this.current==='pause'
    this.current=name
    if (!resume) {
      this.beat=name==='fight' ? this.section++%4*64 : 0
      this.next=0
    }
    if (this.ctx) this.applySettings()
  }
  emit(pool,bus,key,time,pitch) {
    const source=this.ctx.createBufferSource()
    source.buffer=this.clip(key)
    source.playbackRate.value=pitch
    source.connect(bus)
    pool.add(source)
    source.onended=()=>pool.delete(source)
    source.start(time)
  }
  stopCall(){
    this.callId++
    if(this.voice){this.voice.stop();this.voice=null}
  }
  async call(index){
    this.stopCall()
    const serial=this.callId
    if(!this.ctx||!this.sfxEnabled||this.current==='pause')return
    let buffer
    try {buffer=await bossCall(this.ctx,index)}
    catch(error){
      console.warn(common.audioError,error)
      if(serial===this.callId)this.play('roar')
      return
    }
    if(serial!==this.callId)return
    const voice=this.voice=this.ctx.createBufferSource()
    voice.buffer=buffer
    voice.connect(this.effectsBus)
    voice.onended=()=>{if(voice===this.voice)this.voice=null}
    voice.start()
  }
  play(key,pitchScale=1) {
    if (!this.ctx || !this.sfxEnabled || this.current==='pause') return
    const t=this.ctx.currentTime
    if(key.startsWith('call')){this.call(Number(key.slice(4)));return}
    if(key.startsWith('seal')){
      const gain=this.combatBus.gain
      gain.cancelScheduledValues(t)
      gain.setTargetAtTime(.09,t,.027)
      this.emit(this.effects,this.effectsBus,'divineRuin',t+.1,.79)
      this.emit(this.effects,this.effectsBus,key,t+.71,1)
      gain.setTargetAtTime(.41,t+.77,.13)
      gain.setTargetAtTime(1,t+1.71,.28)
      return
    }
    if(key.startsWith('art-')||key==='awaken'||key==='ascended'){
      this.emit(this.gestures,this.effectsBus,key,t,pitchScale)
      return
    }
    const hit=chatter.has(key)
    const ruin=key==='stoneRuin'||key==='divineRuin'
    const crack=key==='stoneCrack'
    if (this.cool[key]>t || this.effects.size >= (key==='alert'?28:ruin ? 22 : crack ? 21 : hit ? 16 : 20)) return
    this.cool[key]=t+cooldown[key]
    const pitch=hit ? .912+Math.random()*.171 : 1
    if (ruin || crack) {
      const gain=this.combatBus.gain
      gain.cancelScheduledValues(t)
      gain.setTargetAtTime(ruin?.18:.54,t,.008)
      const hold=ruin?(key==='divineRuin'?.88:.66):.105
      gain.setTargetAtTime(1,t+hold,ruin?.32:.06)
    }
    this.emit(this.effects,combat.has(key)?this.combatBus:this.effectsBus,key,t,pitch*pitchScale)
  }
  note(key,t,semitones=0) {
    if (this.music.size<16) this.emit(this.music,this.musicBus,key,t,2**(semitones/12))
  }
  tick() {
    const bpm=this.current==='fight'&&this.arena>=0?[136,128,142,131,152][this.arena]:speed[this.current]
    if (!this.ctx || !this.musicEnabled || !bpm || this.ctx.state!=='running') return
    const now=this.ctx.currentTime
    if (this.next<now) this.next=now+.007
    // Schedule against the audio clock. A slow render frame must not create
    // catch-up bursts or change pitch.
    while (this.next<now+.165) {
      this.score(this.beat++,this.next)
      this.next+=15/bpm
    }
  }
  score(step,t) {
    const boss=this.current==='boss'
    const bar=Math.floor(step/16)%16
    const i=step%16
    const root=boss ? bossRoots[bar%8] : roots[bar]
    if (i===0) this.note('strings',t,root)
    if (this.current==='menu' || this.current==='draft') {
      if (i===0 && bar%2===0) this.note('tom',t,-7)
      if (i===6 || i===10) this.note('pluck',t,motif[(bar*2+(i===10?1:0))%16]-12)
      return
    }
    const heavy=boss || bar%8>=4
    if(this.arena===1&&(i===1||i===11))this.note('railNote',t,root+(i===1?-5:2))
    if(this.arena===2&&(i===3||i===9||i===15))this.note('anvil',t,root+(i===9?7:0))
    if(this.arena===3&&(i===0||i===10))this.note('aurora',t,root+(i===10?7:0))
    if(this.arena===4&&(i===1||i===6||i===11))this.note('strings',t,root+(i===1?-12:i===6?-5:0))
    if (i===0 && bar%4===0) this.note('wash',t)
    if (i===0 || i===8 || i===6 || (heavy && (i===3 || i===11))) this.note('kick',t)
    if (i===4 || i===12) this.note('snare',t)
    if (i%4===2 || (heavy && i%4===0)) this.note('hat',t,i%4===2 ? 0 : 3)
    if ((heavy ? drive : lower).includes(i)) {
      this.note('bass',t,root+(i===10 ? 12 : i===14 ? 7 : 0))
    }
    if (bar%4===3 && i>=13) {
      this.note('tom',t,15-i*1.32)
    } else if ((boss || bar%8>=2) && i%4===2) {
      this.note('pluck',t,motif[bar%4*4+(i-2)/4]+(boss ? 0 : -12))
    }
  }
}
