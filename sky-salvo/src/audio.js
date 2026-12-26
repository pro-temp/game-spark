import { errors } from './copy.js'
import { clips, tracks } from 'virtual:audio'
import { SampleBank, decodeSound as decode } from '../../shared/media.ts'

// Playback gain relative to the quietest master. The three loops measure
// -17.1, -9.9 and -12.8 LUFS before mixing.
const levels={voyage:1,hope:.44,pursuit:.61}
const playlist=['','voyage','hope','pursuit']
// Only sounds reachable on the first button press need to be warm before
// activation. Load the rest once the player engages with a sound-enabled game.
const opening=['tap','switch','beads','salvo','report','rumble','ting','crack']
const arrival=['roar','splash','bass','rumble','chime']

export class Sound {
  constructor(log) {
    this.log=log
    this.bank=new SampleBank(clips,errors.decode)
    this.cool=new Map()
    this.voices=0
    this.beat=0
    this.engaged=false
    this.change=0
    if(!window.AudioContext)return
    const ctx=this.ctx=new AudioContext()
    const master=ctx.createDynamicsCompressor()
    master.threshold.value=-10
    master.knee.value=6
    master.ratio.value=9
    master.attack.value=.002
    master.release.value=.15
    master.connect(ctx.destination)
    this.music=ctx.createGain()
    this.sfx=ctx.createGain()
    this.bed=ctx.createGain()
    this.music.connect(this.bed).connect(master)
    this.sfx.connect(master)
    // A little left/right separation between the two forts. Keep the low
    // layer centred, and share the two panners for the whole session.
    this.sides=[-.22,.22].map(pan=>{
      const channel=ctx.createStereoPanner()
      channel.pan.value=pan
      channel.connect(this.sfx)
      return channel
    })
    this.mix()
  }

  prepare(ids) {
    if(!this.ctx||!this.log.sound||!this.log.soundVolume)return
    this.bank.prepare(this.ctx,ids)
  }

  wake() {
    if(!this.ctx||document.hidden)return
    const intro=!this.engaged&&this.game&&this.game.phase==='arrival'
    if(!this.engaged)this.prepare()
    this.engaged=true
    if(this.ctx.state==='suspended')this.ctx.resume()
    this.score()
    if(intro)this.play('arrival')
  }

  mix() {
    if(!this.ctx)return
    const t=this.ctx.currentTime
    this.music.gain.setTargetAtTime(this.log.music?this.log.musicVolume*.005:0,t,.045)
    this.sfx.gain.setTargetAtTime(this.log.sound?this.log.soundVolume*.012:0,t,.014)
    this.prepare(this.engaged?undefined:opening)
    this.score()
  }

  scene(game){
    this.game=game
    if(!this.engaged&&game.phase==='arrival')this.prepare(arrival)
    this.theme=game.level.boss?'pursuit':game.mode==='duel'||game.theme%2?'hope':'voyage'
    this.cool.clear()
    this.beat=0
    this.score()
  }

  // Keep only the current song decoded. Loading may finish after a switch.
  async score() {
    const name=playlist[this.log.song]||this.theme
    if(!this.engaged||!this.log.music||this.requested===name)return
    const ctx=this.ctx
    this.requested=name
    const serial=++this.change
    const {data,start,length}=tracks[name]
    try{
      const buffer=await decode(ctx,data)
      if(serial!==this.change)return
      const t=ctx.currentTime
      if(this.song){
        this.song.gain.gain.setTargetAtTime(0,t,.19)
        this.song.source.stop(t+1)
      }
      const source=ctx.createBufferSource(),gain=ctx.createGain()
      source.buffer=buffer
      source.loop=true
      source.loopStart=start
      source.loopEnd=start+length
      gain.gain.setValueAtTime(0,t)
      gain.gain.linearRampToValueAtTime(levels[name],t+.52)
      source.connect(gain).connect(this.music)
      source.start(t,start)
      this.song={source,gain}
    }catch(error){
      if(serial===this.change)this.requested=''
      console.warn(errors.music,name,error)
    }
  }

  visibility() {
    if(!this.engaged)return
    if(document.hidden)this.ctx.suspend()
    else this.wake()
  }

  clip(id,volume,rate=1,delay=0,offset=0,length=0,bus=this.sfx) {
    const buffer=this.bank.buffers[id]
    if(!buffer||this.voices>=24)return
    const ctx=this.ctx
    const source=ctx.createBufferSource(),gain=ctx.createGain()
    source.buffer=buffer
    source.playbackRate.value=rate
    gain.gain.value=volume
    source.connect(gain).connect(bus)
    const start=ctx.currentTime+delay
    source.start(start,offset)
    if(length){
      const end=start+length
      gain.gain.setValueAtTime(volume,end-Math.min(length*.42,.28))
      gain.gain.linearRampToValueAtTime(0,end)
      source.stop(end)
    }
    this.voices++
    source.onended=()=>{this.voices--}
  }

  duck(){
    // The volume slider stays independent of short dips under a broadside.
    const t=this.ctx.currentTime,gain=this.bed.gain
    gain.cancelScheduledValues(t)
    gain.setTargetAtTime(.46,t,.012)
    gain.setTargetAtTime(1,t+.29,.19)
  }

  broadside(n,shot,kind){
    const heavy=n===1,pace=heavy?.78:n===2?.89:1
    const rate=pace+[0,.075,-.115][shot]
    const short=this.log.speed===2&&!heavy
    const rapid=short&&n===3&&shot!==2
    const side=this.sides[this.game.side]
    this.duck()
    this.clip('salvo',heavy?.79:n===2?.7:.63,rate,0,0,rapid?.34:short?.76:1.65,side)
    this.clip('report',heavy?.39:short?.38:.29,rate*.87,.008,0,.78,side)
    this.clip('rumble',heavy?.32:rapid?.12:short?.16:.21,rate*1.15,.028,0,rapid?.32:short?.62:1.15)
    if(kind===4)this.clip('ting',.16,1.22,.052)
    if(kind===1)this.clip('crack',.23,.85,.08)
  }

  explosion(kind,shield,heavy){
    const force=heavy||kind===3
    const short=this.log.speed===2&&!heavy
    const side=this.sides[1-this.game.side]
    const rate=force?.88:kind===1?.96:kind===4||kind===6?1.23:1.06
    this.duck()
    this.clip('burst',force?.44:.32,force?.68:.84,0,0,.65,side)
    this.clip('detonate',force?.52:.35,rate,0,.009,short?.63:force?1.82:1.06)
    this.clip('rubble',shield?.12:kind===1?.44:.29,.93,.04,0,short?.53:.89,side)
    if(shield)this.clip('glass',.25,1.12)
    if(kind===4||kind===6)this.clip('crack',.34,1.38,.028)
    if(kind===2||kind===9)this.clip('swirl',.14,1.42,.035)
  }

  play(kind,value,detail) {
    if(kind==='phase'&&value==='flight'){
      this.beat=0
      this.waves=0
      this.roll=0
      this.blastUntil=0
    }
    if(kind==='release')this.heavy=detail===1
    if(!this.engaged||!this.log.sound||!this.log.soundVolume||document.hidden)return
    const now=this.ctx.currentTime
    if(this.cool.get(kind)>now)return
    const wait=seconds=>this.cool.set(kind,now+seconds)
    // Leave room for a new cannon, wave or collapse during a dense chain.
    const play=(...args)=>{if(this.voices<16)this.clip(...args)}
    switch(kind){
      case 'click': play('tap',1.25);break
      case 'change': play('switch',.95,1,0,.094);play('beads',.18);break
      case 'release':
        if(!value.wing)this.broadside(detail,value.shot,value.kind)
        break
      case 'listen-fire':
        wait(.55);this.broadside(1,0,0)
        break
      case 'listen-impact':
        wait(.55);this.explosion(3,false,true)
        break
      case 'over':
        this.duck()
        this.clip('thud',.47,.76,.04)
        this.clip('cash',.34,1.25,.15)
        this.clip('chime',.27,1.12,.28)
        break
      case 'unlock':
        this.clip('bell',.27,1.13)
        this.clip('coin',.26,1.08,.075)
        this.clip('cash',.24,1.2,.19)
        break
      case 'listen-roar':
      case 'arrival':
        wait(1.45)
        this.duck()
        play('rumble',.28,.68,0,0,1.82)
        play('splash',.37,.66,.2)
        play('roar',.54,.91,.36,1.68,1.74)
        play('bass',.26,.75,.54)
        play('chime',.16,.75,1.1)
        break
      case 'listen-bolt':
        wait(1.25)
        this.duck()
        play('clap',.76,.96,0,.19,2.25)
        play('crack',.29,.92,.03)
        break
      case 'dispel':
        play('glass',.44,.82)
        play('pair',.28,1.2,.08)
        break
      case 'extinguish':
        play('thud',.44,.78)
        play('bell',.34,.84+.036*detail,.078)
        break
      case 'spell':{
        this.duck()
        const spell=this.game.tide.spell
        if(spell==='bolt')play('clap',.76,.96,0,.19,2.25)
        else play('detonate',.48,.74)
        play('bass',.24,.9,.06)
        play(spell==='swell'?'splash':spell==='stone'?'rubble':'crack',.44,.8,.09)
        break
      }
      case 'whale': play('warp',.37,.72);play('splash',.19,.54);break
      case 'breaker':
        play('boom',.69,.78);play('crash',.62,.74,.08);play('splash',.28,.65,.23)
        break
      case 'break': play('glass',.58,.85);play('ting',.18,.84,.07);break
      case 'weak':play('crack',.53);play('cash',.18);play('chime',.34,1.1);break
      case 'eclipse': play('warp',.46,.61);break
      case 'eclipseHit': play('thud',.61,.64);play('bell',.22,.58);break
      case 'thunder':play('whoosh',.3,.6);break
      case 'paw':play('whoosh',.28,.74);break
      case 'pawHit':play('thud',.52,.78);play('cash',.19,1.12,.08);break
      case 'awaken':play('chime',.38);play('rise',.25,1,.16);break
      case 'thunderHit':
        play('clap',.62,1.08,.02,.19,1.72)
        play('crack',.38);play('boom',.4,.77);play('glass',.2,.72,.09)
        break
      case 'breach':wait(.34);play('splash',.29,.63);break
      case 'lightning': wait(.18);play('crack',.34,1.31);play('stone',.22,1.22);break
      case 'bridge':case 'crown': play('chime',.42);break
      case 'rebirth':case 'mirror': wait(.5);play('swirl',.34);break
      case 'blackhole':case 'rewind':wait(.65);play('warp',.34,.86);break
      case 'milestone':
        if(value>=3000){wait(.42);play('cash',.24,value>=10000?1.15:1)}
        break
      case 'blast':
        wait(.145)
        if(!(this.blastUntil>now)){
          this.explosion(3,false,this.heavy)
          this.blastUntil=now+.52
        }else play('volley',.44,.69+Math.random()*.42,0,0,.49)
        break
      case 'combo':wait(.19);play('cash',.18);break
      case 'gate':
        wait(.075)
        if(detail.type==='warp')play('swirl',.25,1.2)
        else{
          play('ting',this.log.speed===2?.145:.205,[.89,1,1.12,1.28,1.42][Math.min(4,this.beat++)])
          play('whoosh',.12,1.28)
        }
        break
      case 'star': wait(.26);play('chime',.23,1.28);break
      case 'ground':case 'rock':
        wait(.145)
        play('volley',kind==='rock'?.36:.22,.72+Math.random()*.3,0,0,.48)
        play(value.drill?'stone':'crash',.26,1.16)
        break
      case 'hit':{
        const bit=1<<value.shot
        if(!(this.waves&bit)){
          this.waves|=bit
          this.explosion(value.kind,detail,this.heavy)
          this.after=now+.118
        }else if(now>=this.after){
          this.after=now+.10+Math.random()*.045
          play(this.roll++%3?'volley':'burst',.25,.7+Math.random()*.46,0,0,.39)
          if(detail)play('ting',.078,.95)
          else play(this.roll%2?'wood':'hit',.12,.82+Math.random()*.25)
        }
        break
      }
      case 'crack':wait(.17);play('crack',.43);play('thud',.26,1.16);break
      case 'splash':wait(.22);play('splash',.14,.8);break
      case 'bell': play('bell',.2,.81);break
      case 'perk': play('pair',.21,1.04);break
      case 'phase':
        if(value==='draft')play('beads',.4)
        if(value==='tide'){
          play('rubble',.39,.76)
          play('splash',.29,.8,.17)
          if(this.game.tide.changed){
            play('roar',.42,.95,.24,0,1.65)
            play('rise',.3,.72,.51)
          }
        }
        if(value==='cpu'&&this.game.tide&&this.game.tide.spell&&!this.game.tide.broken)play('warp',.34,.72)
        if(value==='collapse'){
          this.duck()
          this.clip('detonate',.52,.81,.065,0,2.23)
          this.clip('bass',.27,1.08,.11,0,1.4)
          this.clip('rubble',.48,.74,.28)
          this.clip('crack',.32,.69,.35)
          if(this.game.level.dragon&&!this.game.side){
            play('glass',.32,.58,.8)
            play('splash',.57,.69,1.34)
            play('chime',.27,.91,1.83)
          }
        }
        break
      case 'win':play('rise',.32);play('mew',.38,1,.61);break
      case 'lose':play('fall',.26,.9);play('purr',.22,1,.65);break
      case 'income':play('coin',.18,1.1);break
      case 'treasure':wait(.19);play('cash',.21,1.13);break
      case 'fortune':
        play('bell',.21,.9)
        play('coin',.18,1,.09)
        if(detail){play('rise',.24,1.15,.04);play('mew',.3,1.1,.41)}
        break
      case 'upgrade':play('perk',.23);play('cash',.28,1,.08);break
      case 'charge':
        play('swirl',.31,[1.19,.83,1.05][value])
        play(['chime','splash','crack'][value],.26,[1.24,1.15,.78][value],.03)
        play('mew',.34,[1.19,1.04,.91][value],.13)
        break
      case 'perfect':
        play('cash',.32);play('pair',.22,1.18)
        if(this.game.computer)play('glass',.21,1.26,.08)
        break
      case 'assist':play('wood',.22,1.2);break
    }
  }
}
