import songs from 'virtual:music'
import voice from '../assets/announcer.flac'
import effects from '../assets/effects.flac'
import { sounds, voices } from './cues.js'

const stages = ['town', 'harbor', 'ridge', 'rooftop']
const casts = {
  yarn: 'bounce', bell: 'bell', feather: 'flit', fish: 'splash',
  bolt: 'zap', ice: 'glass', tea: 'bubbles', rocket: 'whip', moon: 'spell',
  star: 'glint', crane: 'flutter', kite: 'flit', top: 'metal', blossomFan: 'flutter',
  bamboo: 'whip', brush: 'bristle', emberLamp: 'flit', dice: 'rattle', sakura: 'bell',
  fork: 'metal', marble: 'drop', ribbon: 'paper', shuttle: 'flit', sunMirror: 'spell',
  tideShell: 'splash', loaf: 'throw', parasol: 'flutter', anchor: 'throw', broom: 'bristle',
  chime: 'bell', nib: 'drop', scope: 'whip', pinwheel: 'flit', drum: 'drum',
  pod: 'bounce', horseshoe: 'metal', candle: 'flit', nacre: 'glass', dragon: 'swipe',
  helm: 'swipe', moth: 'flutter', quill: 'paper', koi: 'splash', sword: 'whip',
  puff: 'drop', jelly: 'bubbles', octo: 'splash', eel: 'zap', sunbird: 'flutter', iceWolf: 'frost'
}
const contacts = {
  bolt: 'snap', eel: 'snap', ice: 'frost', iceWolf: 'frost', chime: 'frost', marble: 'glass',
  fish: 'splash', koi: 'splash', sword: 'splash', tideShell: 'splash', jelly: 'drop',
  nib: 'drop', tea: 'drop', brush: 'drop', pod: 'drop', star: 'glint', moon: 'glint',
  fork: 'metal', helm: 'metal', horseshoe: 'metal', bamboo: 'snap', quill: 'snap'
}
const impacts = { rocket: 'blast', anchor: 'boom', dragon: 'blast', emberLamp: 'blast',
  sunbird: 'blast', loaf: 'crash', dice: 'rattle', star: 'bell', yarn: 'snap' }
const swipes = ['swipe', 'slice', 'slip']
const taps = ['smack', 'knock', 'thud']
const pads = ['pad', 'whack', 'thud']
const crits = ['punch', 'wallop']
const drops = ['gem', 'glint']
const voicesOfCats = ['cat', 'purr', 'rescue']
const cues = {
  click: ['tap', .49], back: ['wood', .34], flip: ['paper', .54], choose: ['card', .62],
  roll: ['deal', .66], toggle: ['wood', .42], enter: ['flit', .46],
  hurt: ['crash', .69], item: ['drop', .46], heal: ['sip', .45], revive: ['bloom', .62],
  level: ['level', .52], tower: ['bell', .77], chest: ['coins', .67], relic: ['spell', .7],
  evolve: ['bloom', .68], awaken: ['bloom', .64], barrier: ['metal', .54],
  elite: ['pulse', .51], boss: ['boom', .73], midnight: ['drum', .76], duel: ['throw', .63],
  cardBoss: ['deal', .6], trial: ['drum', .52], rated: ['coins', .62], tide: ['splash', .54],
  ward: ['glass', .41], fever: ['coins', .62], omenCard: ['card', .6], cycle: ['bell', .69],
  won: ['won', .72], lost: ['lost', .71]
}

function decode(ctx, bytes) {
  return ctx.decodeAudioData(bytes.buffer).catch(error => {
    console.warn(error)
    return null
  })
}

export class Audio {
  constructor(settings) {
    this.settings = settings
    this.ctx = null
    this.phase = 'home'
    this.stage = 0
    this.requested = ''
    this.cooldowns = new Map()
    this.hit = this.gem = this.cat = this.swipe = this.crit = 0
  }

  unlock() {
    if (!window.AudioContext) return
    if (!this.ctx) {
      const c = this.ctx = new AudioContext()
      const limiter = c.createDynamicsCompressor()
      limiter.threshold.value = -8
      limiter.knee.value = 6
      limiter.attack.value = .003
      limiter.release.value = .15
      limiter.connect(c.destination)
      this.music = c.createGain()
      this.sfx = c.createGain()
      this.announcer = c.createGain()
      this.bed = c.createGain()
      this.music.connect(this.bed)
      this.sfx.connect(this.bed)
      this.bed.connect(limiter)
      this.announcer.connect(limiter)
      this.effects = decode(c, effects.slice())
      this.apply()
    }
    if (this.ctx.state === 'suspended') this.ctx.resume()
  }

  apply() {
    if (!this.ctx) return
    const t = this.ctx.currentTime
    const audible = !document.hidden
    this.music.gain.setTargetAtTime(audible && this.settings.music ? .41 : 0, t, .035)
    this.sfx.gain.setTargetAtTime(audible && this.settings.sounds ? .79 : 0, t, .014)
    this.announcer.gain.setTargetAtTime(audible && this.settings.voice ? .85 : 0, t, .015)
    if (this.settings.voice && !this.recording) this.recording = decode(this.ctx, voice.slice())
    if (this.speaking && (!audible || !this.settings.voice)) this.speaking.stop(t + .04)
  }

  update(preview) {
    if (!this.ctx || !this.settings.music || document.hidden) return
    const selection = this.settings.musicStage
    const stage = (selection < 0 ? this.stage : selection) % stages.length
    const name = this.phase === 'battle' || preview && selection >= 0 ? stages[stage] : this.phase
    if (this.requested !== name) this.changeSong(name)
  }

  async changeSong(name) {
    this.requested = name
    // Keep only the playing loop decoded. Leaving a menu or killing a boss
    // can change the selection before the previous decode has completed.
    const { data, start, length } = songs[name]
    const str = atob(data)
    const bytes = new Uint8Array(str.length)
    for (let i = 0; i < str.length; i++) bytes[i] = str.charCodeAt(i)
    const c = this.ctx
    const pending = decode(c, bytes)
    this.pending = pending
    const buffer = await pending
    if (!buffer || this.pending !== pending) return
    const t = c.currentTime
    if (this.song) {
      this.song.fade.gain.cancelScheduledValues(t)
      this.song.fade.gain.setTargetAtTime(0, t, .14)
      this.song.source.stop(t + .75)
    }
    const source = c.createBufferSource(), fade = c.createGain()
    source.buffer = buffer
    source.loop = true
    source.loopStart = start
    source.loopEnd = start + length
    fade.gain.value = 0
    fade.gain.setTargetAtTime(1, t, .16)
    source.connect(fade).connect(this.music)
    source.start(t, start)
    this.song = { source, fade }
  }

  async announce(kind) {
    if (!this.ctx || !this.settings.voice || document.hidden) return
    const buffer = await this.recording
    if (!buffer || document.hidden || !this.settings.voice) return
    const c = this.ctx, t = c.currentTime
    if (this.speaking) {
      if (kind !== 'won' && kind !== 'midnight') return
      this.speaking.stop()
    }
    const [offset, duration] = voices[kind]
    const source = this.speaking = c.createBufferSource()
    source.buffer = buffer
    source.connect(this.announcer)
    // Duck the mix separately from the three independent mute switches.
    this.bed.gain.setTargetAtTime(.5, t, .025)
    source.onended = () => {
      if (this.speaking !== source) return
      this.speaking = null
      this.bed.gain.setTargetAtTime(1, c.currentTime, .13)
    }
    source.start(t, offset / 1000, duration / 1000)
  }

  async sample(id, volume, rate = 1, pan = 0) {
    const buffer = await this.effects
    if (!buffer || !this.settings.sounds || document.hidden) return
    const [offset, duration] = sounds[id]
    const c = this.ctx, source = c.createBufferSource(), gain = c.createGain()
    source.buffer = buffer
    source.playbackRate.value = rate
    gain.gain.value = volume
    source.connect(gain)
    if (pan) {
      const position = c.createStereoPanner()
      position.pan.value = Math.max(-.56, Math.min(.56, pan))
      gain.connect(position).connect(this.sfx)
    } else gain.connect(this.sfx)
    source.start(0, offset / 1000, duration / 1000)
  }

  ready(key, spacing) {
    const t = this.ctx.currentTime
    if (this.cooldowns.get(key) > t) return false
    this.cooldowns.set(key, t + spacing)
    return true
  }

  // Several stars or a whole row of crystals can land in a single tick.
  // Let the previous note decay before replaying the same recording.
  combat(id, volume, pan) {
    if (!this.ready(id, sounds[id][1] * .00072)) return
    this.sample(id, volume, .93 + Math.random() * .14, pan)
  }

  play(kind, weapon, crit = false, pan = 0) {
    if (!this.ctx || document.hidden) return
    if (this.settings.voice && voices[kind]) this.announce(kind)
    if (!this.settings.sounds) return
    switch (kind) {
      case 'cast': {
        if (!this.ready('cast', .12)) return
        const id = weapon === 'paw' ? swipes[this.swipe++ % swipes.length] : casts[weapon]
        this.combat(id, .25, pan)
        break
      }
      case 'hit': {
        if (!this.ready(crit ? 'critical' : 'hit', crit ? .21 : .09)) return
        const bank = weapon === 'paw' || weapon === 'yarn' ? pads : taps
        const id = crit ? crits[this.crit++ % crits.length] : contacts[weapon] || bank[this.hit++ % bank.length]
        this.combat(id, crit ? .42 : .28, pan)
        break
      }
      case 'burst':
        if (impacts[weapon] && this.ready('burst', .26)) this.combat(impacts[weapon], .28, pan)
        break
      case 'rebound':
        if (this.ready('rebound', .31)) {
          const id = weapon === 'fish' ? 'splash' : weapon === 'yarn' ? 'pad' : 'bounce'
          this.combat(id, .2, pan)
        }
        break
      case 'xp':
        if (this.ready('xp', .14)) this.sample(drops[this.gem++ % drops.length], .15)
        break
      case 'coin':
        if (this.ready('coin', .21)) this.sample('coins', .33, 1.15)
        break
      case 'cat': case 'meow': case 'rescue':
        if (this.ready('cat', .76)) this.sample(kind === 'rescue' ? 'rescue' : voicesOfCats[this.cat++ % voicesOfCats.length], .52)
        break
      default:
        if (cues[kind] && this.ready(kind, kind === 'level' ? 1.3 : .13)) this.sample(...cues[kind])
    }
  }
}
