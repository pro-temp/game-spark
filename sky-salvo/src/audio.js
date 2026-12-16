// Original Web Audio score. Mix repeated impacts into a short rolling rhythm
// instead of allocating a separate oscillator for every hit in a ×50 shower.
const hz=n=>440*2**((n-69)/12)
const chords=[
  [50,57,62,66],[45,52,61,64],[47,54,59,62],[43,50,59,62],
  [50,57,62,66],[52,59,64,67],[43,50,62,67],[45,52,61,64]
]
const tune=[
  [74,0,78,81,0,78,76,74],[73,0,76,81,0,76,0,73],
  [71,0,74,78,0,81,78,74],[79,0,78,0,76,74,0,0],
  [74,0,78,81,0,86,85,81],[83,0,79,76,0,79,78,76],
  [74,0,71,74,0,76,78,79],[81,0,0,76,0,73,69,0]
]

export class Sound {
  constructor(log) {
    this.log=log
    this.ctx=null
    this.musicStep=0
    this.gateStep=0
    this.cool=new Map()
    this.engaged=false
    if (window.AudioContext) this.prepare()
  }

  prepare() {
    const ctx=this.ctx=new AudioContext()
    const mixer=ctx.createDynamicsCompressor()
    mixer.threshold.value=-14
    mixer.knee.value=9
    mixer.ratio.value=7
    mixer.attack.value=.004
    mixer.release.value=.18
    mixer.connect(ctx.destination)
    this.music=ctx.createGain()
    this.sfx=ctx.createGain()
    this.music.connect(mixer)
    this.sfx.connect(mixer)
    // Short, quiet reflections give the plucked strings and the gate chime
    // room to ring without repeating the low impact sounds.
    const air=ctx.createDelay(.5)
    const echo=ctx.createGain()
    air.delayTime.value=.196
    echo.gain.value=.19
    this.music.connect(air)
    air.connect(echo)
    echo.connect(mixer)
    echo.connect(air)
    this.mandolin=ctx.createPeriodicWave(new Float32Array(8),new Float32Array([0,1,.48,.14,.18,.05,.05,.02]))
    this.flute=ctx.createPeriodicWave(new Float32Array(6),new Float32Array([0,1,.19,.1,.025,.01]))
    const buf=this.noiseBuffer=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate)
    const channel=buf.getChannelData(0)
    for (let i=0;i<channel.length;i++) channel[i]=2*Math.random()-1
    this.next=ctx.currentTime+.08
    this.mix()
  }

  wake() {
    if (!this.ctx) return
    this.engaged=true
    if (this.ctx.state==='suspended') this.ctx.resume()
  }

  mix() {
    if (!this.ctx) return
    const t=this.ctx.currentTime
    this.music.gain.setTargetAtTime(this.log.music ? .53 : 0,t,.028)
    this.sfx.gain.setTargetAtTime(this.log.sound ? .72 : 0,t,.014)
  }
  visibility() {
    if (!this.engaged) return
    if (document.hidden) this.ctx.suspend()
    else this.wake()
  }

  note(f,length,amp,type='sine',delay=0,to=0,bus=this.sfx) {
    const ctx=this.ctx
    const t=ctx.currentTime+delay
    const voice=ctx.createOscillator()
    voice.type=type
    voice.frequency.setValueAtTime(f,t)
    if (to) voice.frequency.exponentialRampToValueAtTime(to,t+length*.82)
    const env=ctx.createGain()
    env.gain.setValueAtTime(.0001,t)
    env.gain.linearRampToValueAtTime(amp,t+.008)
    env.gain.exponentialRampToValueAtTime(.0001,t+length)
    voice.connect(env)
    env.connect(bus)
    voice.start(t)
    voice.stop(t+length+.015)
  }

  noise(length,amp,cutoff,end,delay=0,bus=this.sfx) {
    const ctx=this.ctx
    const t=ctx.currentTime+delay
    const sample=ctx.createBufferSource(),env=ctx.createGain(),filter=ctx.createBiquadFilter()
    sample.buffer=this.noiseBuffer
    filter.type='lowpass'
    filter.frequency.setValueAtTime(cutoff,t)
    filter.frequency.exponentialRampToValueAtTime(end,t+length)
    env.gain.setValueAtTime(.001,t)
    env.gain.linearRampToValueAtTime(amp,t+.007)
    env.gain.exponentialRampToValueAtTime(.001,t+length)
    sample.connect(filter)
    filter.connect(env)
    env.connect(bus)
    sample.start(t,Math.random()*.12,length)
  }

  string(pitch,t,amp,length,breath=false) {
    const ctx=this.ctx
    const osc=ctx.createOscillator()
    const env=ctx.createGain()
    osc.setPeriodicWave(breath ? this.flute : this.mandolin)
    osc.frequency.setValueAtTime(hz(pitch),t)
    osc.detune.setValueAtTime(breath ? -14 : 9,t)
    osc.detune.linearRampToValueAtTime(0,t+.051)
    env.gain.setValueAtTime(.0001,t)
    env.gain.linearRampToValueAtTime(amp,t+(breath ? .042 : .009))
    env.gain.exponentialRampToValueAtTime(amp*(breath ? .68 : .26),t+length*.42)
    env.gain.exponentialRampToValueAtTime(.0001,t+length)
    osc.connect(env)
    env.connect(this.music)
    osc.start(t)
    osc.stop(t+length+.02)
  }

  score(theme) {
    if (!this.engaged || !this.log.music || this.ctx.state!=='running') return
    const now=this.ctx.currentTime
    if (this.next<now) this.next=now+.02
    if (this.next-now>.14) return
    const delay=this.next-now
    const n=this.musicStep%8
    const bar=Math.floor(this.musicStep/8)%chords.length
    const shift=[0,-2,3,5,-4,2][theme]
    const chord=chords[bar]
    const ping=(pitch,vol,len,add=0,breath=false)=>{
      this.string(pitch+shift,this.next+add,vol,len,breath)
    }
    if (n===0 || n===4) {
      ping(chord[n===4 ? 1 : 0]-12,.133,.66)
      this.note(112,.19,.108,'sine',delay,49,this.music)
    }
    if (n%4===2) {
      ping(chord[2],.043,.3)
      ping(chord[3],.032,.35,.014)
      ping(chord[1],.04,.27,.024)
      this.noise(.096,.044,5500,1250,delay,this.music)
    }
    const melody=tune[bar][n]
    if (melody && this.musicStep%256<192) {
      const octave=this.musicStep%128>=64 ? -12 : 0
      const legato=this.musicStep%128>=64
      ping(melody+octave,.084,tune[bar][n+1] ? .36 : .57,0,legato)
      ping(melody+12+octave,.014,.23,.006)
    } else if (this.musicStep%256>=192) {
      ping(chord[[2,1,3,2,1,3,2,3][n]],.055,.4)
    }
    this.musicStep++
    this.next+=[.217,.197,.24,.226,.184,.207][theme]*(n%2===0 ? 1.06 : .94)
  }

  play(kind,value,detail) {
    if (!this.engaged || !this.log.sound) return
    const now=this.ctx.currentTime
    const last=this.cool.get(kind)
    if (last && last>now) return
    const wait=seconds=>this.cool.set(kind,now+seconds)
    const ring=(keys,pace=.09,gain=.115)=>{
      keys.forEach((n,i)=>{
        this.note(hz(n),.45,gain,'triangle',i*pace)
        this.note(hz(n+12),.21,gain*.44,'sine',i*pace+.005)
      })
    }
    switch(kind) {
      case 'click': this.note(535,.09,.075,'sine',0,860); break
      case 'change': ring([74,81],.055,.069); break
      case 'release':
        wait(.043)
        this.note(127+detail*20+value.shot*32,detail===1?.39:.23,.24,'sine',0,detail===1?32:46)
        this.noise(detail===1?.34:.16,detail===1?.28:.19,2370,190)
        this.note(522+value.shot*157,.085,.076,'triangle',.023,194)
        if(detail===1)this.note(76,.44,.186,'sine',.066,29)
        if (value.kind===2) this.note(480,.21,.064,'sine',0,965)
        if (value.kind===4) this.note(1320,.19,.056,'triangle',0,170)
        break
      case 'whale':
        this.noise(.82,.25,286,5010)
        this.note(147,.8,.14,'sine',0,461)
        this.note(298,.76,.08,'triangle',.08,674)
        this.note(389,.57,.10,'sine',.52,106)
        break
      case 'breaker':
        this.note(134,.56,.37,'sine',0,30)
        this.noise(.8,.39,7100,520)
        this.noise(.64,.19,3900,720,.21)
        ring([74,78,81,86],.066,.08)
        break
      case 'break':
        this.noise(.24,.22,8450,1544)
        ring([93,87,81,76],.037,.08)
        break
      case 'eclipse':
        this.note(330,.35,.18,'triangle',0,45)
        this.noise(.33,.17,126,850)
        break
      case 'eclipseHit':
        this.note(118,.65,.34,'sine',0,26)
        this.noise(.65,.33,2260,141)
        for(const h of [196,294,398,595,809])this.note(h,1.08,.075,'sine',.045)
        break
      case 'lightning':
        wait(.16)
        this.noise(.29,.23,7700,364)
        this.note(114,.24,.13,'triangle',.03,26)
        break
      case 'crown':ring([74,78,81,83,86,90],.052,.1);break
      case 'mirror':ring([90,86,81,86,90],.083,.1);break
      case 'bridge':ring([69,71,73,74,76,78,80,81],.061,.079);break
      case 'rebirth':
        wait(.3)
        this.noise(.34,.14,390,3400)
        this.note(525,.4,.08,'sine',0,1260)
        break
      case 'blackhole':
        wait(.32)
        this.note(340,.34,.15,'triangle',0,38)
        this.note(80,.27,.17,'sine',.28,418)
        break
      case 'rewind':
        ring([86,81,78,74,71,69,66,62],.055,.11)
        this.noise(.46,.21,150,3450)
        this.note(720,.114,.092,'triangle',.45,187)
        this.note(480,.105,.095,'triangle',.92,167)
        break
      case 'milestone':
        if(value>=3000){wait(.23);ring(value>=10000?[79,83,86]:[78,81],.041,.08)}
        break
      case 'blast':
        wait(.095)
        this.noise(.51,.27,2500,148)
        this.note(151,.5,.29,'sine',0,32)
        break
      case 'combo':
        ring([69+detail*2,73+detail*2,76+detail*2],.052,.085)
        break
      case 'gate':
        wait(.054)
        if (detail.type==='warp') this.note(830,.23,.09,'sine',0,detail.y<detail.value ? 240 : 1720)
        else if (detail.type==='add') ring([74,78,81,86],.04,.078)
        else {
          const pitch=[69,73,76,78,81,85,88,90][this.gateStep++%8]
          ring(detail.type==='echo' ? [pitch,pitch+7] : [pitch],.032,.084)
        }
        break
      case 'star':
        wait(.086)
        this.note(820,.19,.051,'sine',0,1770)
        break
      case 'rock':
      case 'ground':
        wait(.075)
        this.noise(.26,.195,2900,493)
        this.note(128,.15,.15,'triangle',0,78)
        break
      case 'hit':
        wait(.044+Math.random()*.034)
        this.noise(.31,.15+Math.random()*.063,930+Math.random()*1720,126)
        this.note(97+Math.random()*44,.32,.16,'sine',0,31)
        if (value.kind===2) this.note(752+Math.random()*220,.118,.028,'sine',.018,412)
        break
      case 'splash':
        wait(.085)
        this.noise(.36,.105,5500,1150)
        this.note(410,.12,.05,'sine',0,987)
        break
      case 'bell':ring([62,74,81],.017,.128);break
      case 'perk': ring([71,74,78,83]); break
      case 'phase':
        if (value==='flight') this.gateStep=0
        if (value==='draft') ring([78,81,85])
        if (value==='collapse') {
          this.noise(.82,.45,3150,169)
          this.noise(.64,.36,1580,70,.17)
          this.note(126,.8,.36,'sine',0,28)
          this.note(71,.83,.2,'sine',.23,22)
        }
        break
      case 'win':ring([62,66,69,74,69,74,78,81],.108,.17);break
      case 'lose':ring([69,67,66,61,59],.17,.13);break
    }
  }
}
