import voice from '../assets/announcer.flac'

// Contiguous 2.2 s voice cues, in master order. The text-only trial cue
// has no recorded slot.
const cues = ['start', 'boss', 'revive', 'relic', 'evolve', 'friend', 'duel', 'cardBoss', 'midnight', 'cycle', 'won']

// Original clocked score. A plucked pentatonic melody, bass and percussion
// share a pulse. Switch harmony and instrumentation on the next beat.
const themes = [
  [50, 57, 59, 55, 50, 54, 55, 57],
  [47, 43, 50, 45, 47, 50, 52, 45],
  [45, 41, 43, 40, 45, 48, 43, 40],
  [41, 48, 43, 45, 41, 43, 45, 48]
]
const phrases = [
  [12, 16, 19, 21, 19, 16, 14, 12],
  [19, 16, 14, 16, 12, 7, 9, 7],
  [16, 19, 24, 26, 24, 21, 19, 16],
  [9, 12, 14, 7, 4, 7, 9, 12]
]
const hz = n => 440 * 2 ** ((n - 69) / 12)

export class Audio {
  constructor(settings) {
    this.settings = settings
    this.beat = 0
    this.tick = 0
    this.lastHit = this.lastGem = -1
    this.lastCast = -1
    this.ctx = null
    this.phase = 'home'
    this.stage = 0
    this.speakingUntil = 0
  }

  unlock() {
    if (!window.AudioContext) return
    if (!this.ctx) {
      const c = new AudioContext()
      this.ctx = c
      const limiter = c.createDynamicsCompressor()
      limiter.connect(c.destination)
      this.music = c.createGain()
      this.sfx = c.createGain()
      this.music.connect(limiter)
      this.sfx.connect(limiter)
      this.announcer = c.createGain()
      this.announcer.connect(limiter)
      this.recording = c.decodeAudioData(voice.slice().buffer).catch(error => {
        console.warn(error)
        return null
      })
      this.air = c.createBuffer(1, Math.floor(c.sampleRate * .23), c.sampleRate)
      const sample = this.air.getChannelData(0)
      for (let i = 0; i < sample.length; i++) sample[i] = (Math.random() - .5) * 2
      this.apply()
    }
    if (this.ctx.state === 'suspended') this.ctx.resume()
  }

  apply() {
    if (!this.ctx) return
    this.music.gain.setTargetAtTime(this.settings.music && !document.hidden ? .56 : 0, this.ctx.currentTime, .02)
    this.announcer.gain.setTargetAtTime(this.settings.voice && !document.hidden ? 1.35 : 0, this.ctx.currentTime, .02)
    this.sfx.gain.setTargetAtTime(this.settings.sounds && !document.hidden ? .68 : 0, this.ctx.currentTime, .02)
  }

  tone(bus, time, freq, length, volume, wave = 'sine', to = freq) {
    const c = this.ctx
    const voice = c.createOscillator(), env = c.createGain()
    voice.type = wave
    voice.frequency.setValueAtTime(freq, time)
    if (freq !== to) voice.frequency.exponentialRampToValueAtTime(to, time + length)
    env.gain.setValueAtTime(.0001, time)
    env.gain.exponentialRampToValueAtTime(volume, time + .008)
    env.gain.exponentialRampToValueAtTime(.0001, time + length)
    voice.connect(env)
    env.connect(bus)
    voice.start(time)
    voice.stop(time + length + .01)
  }

  noise(bus, time, duration, volume, freq) {
    const c = this.ctx
    const source = c.createBufferSource(), env = c.createGain(), filter = c.createBiquadFilter()
    source.buffer = this.air
    filter.type = 'bandpass'
    filter.frequency.value = freq
    filter.Q.value = .82
    env.gain.setValueAtTime(volume, time)
    env.gain.exponentialRampToValueAtTime(.0001, time + duration)
    source.connect(filter)
    filter.connect(env)
    env.connect(bus)
    source.start(time)
    source.stop(time + duration)
  }

  update() {
    if (!this.ctx || !this.settings.music || document.hidden || this.ctx.state !== 'running') return
    const c = this.ctx
    if (this.tick < c.currentTime) this.tick = c.currentTime + .02
    const battle = this.phase !== 'home', threat = this.phase === 'boss'
    const tempo = threat ? .103 : battle ? .124 : .171
    while (this.tick < c.currentTime + .14) {
      const step = this.beat % 16, bar = Math.floor(this.beat / 16)
      const base = themes[threat ? 2 : this.stage % 4][bar % 8]
      const minor = threat || this.stage % 4 === 1 || this.stage % 4 === 2
      const time = this.tick
      const pluck = (note, amp, length) => {
        this.tone(this.music, time, hz(note), length, amp, 'triangle')
        this.tone(this.music, time, hz(note + 12), .15, amp * .27)
      }
      if (step % 4 === 0 || step === 11 && battle) {
        pluck(base - 12 + (step === 12 ? 7 : 0), .118, .53)
      }
      if (step % 2 === 0 && (bar % 4 !== 3 || step < 10)) {
        let interval = phrases[(bar + Math.floor(bar / 8)) % 4][step / 2]
        if (minor && [4, 9].includes(interval % 12)) interval--
        if (bar % 16 < 12 || step % 4 === 0) pluck(base + interval, .072, .47)
      }
      if (step === 6 || step === 14) pluck(base + (minor ? 3 : 4), .047, .59)
      if (battle) {
        if (step % 4 === 0 || threat && step === 10) this.tone(this.music, time, 148, .21, .18, 'sine', 46)
        if (step % 8 === 4) this.noise(this.music, time, .17, .108, 1950)
        if (step % 4 === 2 || threat && step % 2) this.noise(this.music, time, .07, .039, 8100)
      }
      this.beat++
      this.tick += tempo
    }
  }

  async announce(kind) {
    if (!this.settings.voice || !this.ctx || document.hidden) return
    const index = cues.indexOf(kind)
    if (index < 0) return
    const recorded = await this.recording
    if (!recorded || this.ctx.currentTime < this.speakingUntil || document.hidden || !this.settings.voice) return
    const source = this.ctx.createBufferSource()
    source.buffer = recorded
    source.connect(this.announcer)
    source.start(0, index * 2.2, 2.2)
    this.speakingUntil = this.ctx.currentTime + 2.2
  }

  play(kind, weapon) {
    if (this.settings.voice && cues.includes(kind)) this.announce(kind)
    if (!this.ctx || !this.settings.sounds || document.hidden) return
    const t = this.ctx.currentTime
    const tune = (notes, len = .125, volume = .11) => notes.forEach((n, i) =>
      this.tone(this.sfx, t + len * i, hz(n), len * 2.55, volume, 'triangle'))
    switch (kind) {
      case 'cast':
        if (t - this.lastCast < .13) return
        this.lastCast = t
        if (weapon === 'bell' || weapon === 'star' || weapon === 'ice') {
          this.tone(this.sfx, t, weapon === 'bell' ? 784 : 1175, .27, .043)
          this.tone(this.sfx, t + .014, 1568, .24, .022)
        } else if (weapon === 'bolt' || weapon === 'moon') {
          this.noise(this.sfx, t, .14, .10, 2950)
          this.tone(this.sfx, t, 720, .13, .039, 'triangle', 125)
        } else if (weapon === 'rocket') {
          this.tone(this.sfx, t, 472, .21, .044, 'triangle', 920)
          this.noise(this.sfx, t + .24, .2, .2, 428)
        } else if (weapon === 'yarn' || weapon === 'tea') {
          this.tone(this.sfx, t, 215, .115, .078, 'sine', 416)
        } else {
          this.noise(this.sfx, t, .18, .134, 1260)
          this.noise(this.sfx, t + .035, .12, .077, 2470)
        }
        break
      case 'hit':
        if (t - this.lastHit < .084) return
        this.lastHit = t
        this.tone(this.sfx, t, 310, .087, .052, 'triangle', 86)
        this.noise(this.sfx, t, .09, .06, 1750)
        break
      case 'xp': case 'coin':
        if (t - this.lastGem < .096) return
        this.lastGem = t
        this.tone(this.sfx, t, kind === 'xp' ? 955 : 1220, .14, .048, 'sine', 1530)
        break
      case 'click': tune([72, 79], .046, .09); break
      case 'hurt': this.tone(this.sfx, t, 277, .24, .19, 'triangle', 60); break
      case 'rescue': case 'cat': case 'meow':
        this.tone(this.sfx, t, 426, .13, .17, 'triangle', 809)
        this.tone(this.sfx, t + .11, 811, .31, .13, 'triangle', 465)
        break
      case 'item': case 'heal': tune([69, 74], .085); break
      case 'level': tune([74, 78, 81, 86], .086); break
      case 'tower': case 'relic': case 'chest': tune([62, 69, 74, 78, 81], .105); break
      case 'revive': case 'evolve': tune([62, 66, 71, 74, 78, 81, 86]); break
      case 'elite': case 'boss': case 'midnight':
        this.tone(this.sfx, t, 130, .81, .18, 'triangle', 56)
        tune([50, 49, 45], .18)
        break
      case 'won': tune([62, 66, 69, 74, 69, 74, 81, 86], .135); break
      case 'lost': tune([69, 65, 64, 57], .21); break
    }
  }
}
