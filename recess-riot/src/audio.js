import street from '../assets/street.flac'
import court from '../assets/court.flac'

// Isolated cues in two lossless Sound recordings. Times in seconds.
const effects={
  horn:['street',.414,.82,.9],
  engine:['street',2.01,1.75,.84],
  dart:['street',6.22,.71,1.2],
  rim:['court',.033,.617,.68],
  dribble:['court',.68,.61,.48],
}
const riffs=[
  [0,0,3,0,5,3,-2,-2],
  [0,5,3,-2,0,0,5,7],
  [0,0,7,5,3,3,7,5],
  [0,-2,0,3,0,-2,5,3],
  [0,0,-2,-2,3,5,7,7],
]
const melody=[
  [12,0,15,0,17,15,0,12,0,0,19,0,15,12,10,0],
  [12,0,0,7,10,0,12,0,15,0,12,0,0,7,10,0],
  [19,0,17,15,0,12,15,0,17,0,0,0,19,22,0,19],
  [7,0,10,0,12,0,0,0,7,0,10,0,12,0,15,17],
]
const pitch=n=>440*Math.pow(2,(n-69)/12)

export class Audio {
  constructor(muted) {
    this.muted=muted
    this.ctx=null
    this.song=-2
    this.beat=0
  }

  unlock() {
    if (this.muted || !window.AudioContext) return
    if (!this.ctx) {
      const ctx=this.ctx=new AudioContext()
      const compressor=ctx.createDynamicsCompressor()
      compressor.connect(ctx.destination)
      this.output=ctx.createGain()
      this.output.gain.value=.64
      this.output.connect(compressor)
      this.samples={}
      for (const [name,bytes] of Object.entries({street,court})) {
        ctx.decodeAudioData(bytes.slice().buffer).then(buffer=>{
          this.samples[name]=buffer
        }).catch(error=>console.warn('FLAC',name,error.message))
      }
      this.noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate)
      const data=this.noise.getChannelData(0)
      for (let i=0;i<data.length;i++) data[i]=Math.random()*2-1
      this.next=ctx.currentTime+.04
    }
    if (this.ctx.state==='suspended') this.ctx.resume()
  }

  mute(muted) {
    this.muted=muted
    if (!muted) this.unlock()
    if (this.ctx) this.output.gain.setTargetAtTime(muted?0:.64,this.ctx.currentTime,.012)
  }

  tone(wave,hz,end,len,vol,at,attack=.004) {
    const ctx=this.ctx
    const gain=ctx.createGain()
    const voice=ctx.createOscillator()
    voice.type=wave
    voice.frequency.setValueAtTime(hz,at)
    voice.frequency.exponentialRampToValueAtTime(end,at+len)
    gain.gain.setValueAtTime(0,at)
    gain.gain.linearRampToValueAtTime(vol,at+attack)
    gain.gain.exponentialRampToValueAtTime(.0001,at+len)
    voice.connect(gain).connect(this.output)
    voice.start(at)
    voice.stop(at+len+.01)
  }

  hiss(hz,end,len,vol,at) {
    const ctx=this.ctx
    const voice=ctx.createBufferSource()
    const gain=ctx.createGain()
    const filter=ctx.createBiquadFilter()
    filter.type='bandpass'
    filter.frequency.setValueAtTime(hz,at)
    filter.frequency.exponentialRampToValueAtTime(end,at+len)
    filter.Q.value=.8
    voice.buffer=this.noise
    gain.gain.setValueAtTime(vol,at)
    gain.gain.exponentialRampToValueAtTime(.0001,at+len)
    voice.connect(filter).connect(gain).connect(this.output)
    voice.start(at,Math.random()*.15)
    voice.stop(at+len)
  }

  play(id) {
    if (!this.ctx || this.muted) return
    const t=this.ctx.currentTime
    if (effects[id]) {
      const [name,start,length,gain]=effects[id]
      if (!this.samples[name]) return
      const source=this.ctx.createBufferSource()
      const volume=this.ctx.createGain()
      volume.gain.value=gain
      source.buffer=this.samples[name]
      source.connect(volume).connect(this.output)
      source.start(t,start,length)
      return
    }
    const bend=(wave,start,end,d,v,delay=0)=>this.tone(wave,start,end,d,v,t+delay)
    const hiss=(a,b,d,v,delay=0)=>this.hiss(a,b,d,v,t+delay)
    const detune=.94+Math.random()*.13
    switch (id) {
      case 'light':
      case 'heavy':
      case 'hurt': {
        const power=id==='heavy'?1.45:1
        hiss(2600,350,.15*power,.92)
        hiss(550,76,.21*power,1.4,.024)
        bend('sine',257*detune,39,.22*power,.78)
        bend('triangle',139,43,.29*power,.35,.037)
        if (id==='hurt') bend('sawtooth',191,58,.32,.18,.04)
        break
      }
      case 'swish': hiss(480,3900,.16,.39); break
      case 'fall': hiss(340,85,.2,1); bend('triangle',117,33,.18,.52); break
      case 'break': hiss(4000,140,.33,1.3); hiss(890,120,.27,1,.066); break
      case 'clank':
        for (const n of [541,897,1463]) bend('square',n,n*.91,.27,.093)
        hiss(5500,560,.12,.55)
        break
      case 'boom':
        bend('sine',153,27,.55,1)
        hiss(2900,65,.76,1.95)
        hiss(590,45,.84,2.3,.035)
        break
      case 'squeak':
        bend('triangle',640*detune,1110,.072,.31)
        bend('triangle',1110,275*detune,.29,.36,.055)
        break
      case 'jump': bend('triangle',193,559,.23,.24); break
      case 'pop': bend('sine',798,90,.11,.31); break
      case 'lift': bend('square',199,515,.16,.128); break
      case 'ball': hiss(1320,155,.09,.78); bend('sine',321,74,.19,.72); break
      case 'tap': bend('sine',197,87,.121,.28); break
      case 'select': bend('triangle',486,815,.08,.27); break
      case 'whistle': bend('sine',1730,1880,.31,.18); bend('sine',1890,1730,.45,.17,.23); break
      case 'alarm': bend('sawtooth',184,162,.34,.14); bend('square',151,114,.44,.1,.27); break
      case 'rage':
        bend('sawtooth',60,362,.49,.21)
        bend('sawtooth',60,740,.6,.15,.059)
        hiss(180,3700,.55,1)
        break
      default: {
        const tune={
          start:[55,62,67],heal:[74,79,83],clear:[62,67,74],goal:[64,67,74,76,79],
          win:[62,66,69,74,73,74,81],lost:[57,53,48,41],
        }[id]
        const gap=id==='lost' ? .18 : .087
        tune.forEach((m,i)=>bend('square',pitch(m),pitch(m)*.99,i===tune.length-1 ? .52 : .21,.11,i*gap))
      }
    }
  }

  music(song) {
    if (!this.ctx || this.muted) return
    const t=this.ctx.currentTime
    if (song!==this.song) {
      this.song=song
      this.next=t+.06
      this.beat=0
    }
    if (song<0) return
    if (this.next<t) this.next=t+.02
    const len=15/[130,137,149,142,154][song]
    while (this.next<t+.11) {
      const at=this.next
      const n=this.beat%16
      const bar=Math.floor(this.beat/16)
      const key=[40,38,43,41,38][song]+riffs[song][bar%8]
      if ([0,3,8,10].includes(n)) this.tone('sine',142,39,.2,.38,at)
      if (n===4 || n===12 || (bar%4===3 && n===15)) {
        this.hiss(2700,450,.19,.41,at)
        this.tone('triangle',191,132,.16,.17,at)
      }
      if (n%2===0 || bar%2 && n===13) this.hiss(9500,5600,n%4===2 ? .115 : .06,.14,at)
      if ([0,2,3,6,8,10,12,14].includes(n)) {
        const root=pitch(key+(n===6?7:n===14?12:0))
        this.tone('triangle',root*1.11,root,.21,.236,at)
        this.tone('sawtooth',root,root*.98,.157,.048,at)
      }
      if ([0,3,6,10,12].includes(n)) {
        for (const k of [12,19,24]) {
          const hz=pitch(key+k)
          this.tone('sawtooth',hz*1.011,hz*.997,.25,.032,at)
        }
      }
      if (bar%8!==0 && bar%8!==4) {
        const note=melody[(bar+song)%4][n]
        if (note) {
          const hz=pitch(key+12+note)
          this.tone('square',hz,hz*.996,.198,.033,at)
          this.tone('triangle',hz*2.01,hz*2,.24,.032,at)
          this.tone('triangle',hz,hz,.2,.032,at+len*3)
        }
      }
      this.next+=len
      this.beat++
    }
  }
}
