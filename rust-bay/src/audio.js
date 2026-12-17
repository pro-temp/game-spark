import { errors } from './copy.js'
import pulse from '../assets/audio/pulse.flac'
import bolt from '../assets/audio/bolt.flac'
import beam from '../assets/audio/beam.flac'
import burst from '../assets/audio/break.flac'
import slam from '../assets/audio/slam.flac'
import field from '../assets/audio/field.flac'
import clank from '../assets/audio/clank.flac'
import tick from '../assets/audio/tick.flac'
import thump from '../assets/audio/thump.flac'
import coin from '../assets/audio/coin.flac'
import chips from '../assets/audio/chips.flac'
import ui from '../assets/audio/ui.flac'
import power from '../assets/audio/power.flac'
import alarm from '../assets/audio/alarm.flac'
import gate from '../assets/audio/gate.flac'
import win from '../assets/audio/win.flac'
import lose from '../assets/audio/lose.flac'
import crack from '../assets/audio/crack.flac'
import report from '../assets/audio/report.flac'
import blast from '../assets/audio/blast.flac'
import snarl from '../assets/audio/snarl.flac'
import growl from '../assets/audio/growl.flac'
import roar from '../assets/audio/roar.flac'
import { clamp } from './harbor.js'

const samples = {
  crack, report, blast, pulse, bolt, beam, burst, slam, field, clank, tick, thump,
  coin, chips, ui, power, alarm, gate, win, lose, snarl, growl, roar
}

export class Sound {
  constructor(enabled) {
    this.enabled = enabled
    this.buffers = {}
    this.last = {}
    this.sources = new Set()
    this.chain = 0
  }

  // The initial gesture owns the AudioContext. Only embedded bytes are decoded.
  unlock() {
    if (!this.enabled || !window.AudioContext) return
    if (!this.ctx) {
      const ctx = this.ctx = new AudioContext()
      this.master = ctx.createGain()
      this.master.gain.value = 0.69
      const limiter = ctx.createDynamicsCompressor()
      limiter.threshold.value = -13
      limiter.ratio.value = 5
      limiter.attack.value = 0.001
      limiter.release.value = 0.164
      // Leave headroom for the upgrade chime over a full volley of guns.
      const output = ctx.createGain()
      output.gain.value = 0.84
      this.master.connect(limiter).connect(output).connect(ctx.destination)
      for (const [id, uri] of Object.entries(samples)) {
        const raw = atob(uri.slice(uri.indexOf(',') + 1))
        const bytes = Uint8Array.from(raw, c => c.charCodeAt(0))
        ctx.decodeAudioData(bytes.buffer).then(buffer => {
          this.buffers[id] = buffer
        }).catch(error => console.warn(errors.decode, id, error))
      }
    }
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(error => console.warn(errors.audio, error))
  }

  silence() {
    for (const node of this.sources) node.stop()
    this.sources.clear()
    this.last = {}
    this.chain = 0
  }

  play(id, volume, rate = 1, interval = 0, pan = 0, delay = 0) {
    if (!this.enabled || !this.buffers[id]) return
    const ctx = this.ctx, now = ctx.currentTime
    if (id in this.last && now - this.last[id] < interval) return
    this.last[id] = now
    const source = ctx.createBufferSource()
    source.buffer = this.buffers[id]
    source.playbackRate.value = rate
    const gain = ctx.createGain()
    gain.gain.value = volume
    // Fade the selected recording excerpts at their cut points, leaving the source PCM intact.
    if (id === 'crack' || id === 'report' || id === 'blast') {
      const end = now + delay + source.buffer.duration / rate
      gain.gain.setValueAtTime(volume, end - (id === 'crack' ? 0.015 : 0.074))
      gain.gain.linearRampToValueAtTime(0, end)
    }
    const side = ctx.createStereoPanner()
    side.pan.value = pan
    source.connect(gain).connect(side).connect(this.master)
    source.onended = () => this.sources.delete(source)
    this.sources.add(source)
    source.start(now + delay)
  }

  events(game) {
    if (!this.enabled || !this.ctx) return
    for (const e of game.events) {
      const pan = clamp((e.x - game.player.x) / 12, -0.65, 0.65)
      const v = 0.94 + Math.random() * 0.12
      switch (e.type) {
        case 'shot':
          if(e.gun==='voltaic'||e.gun==='rail'||e.gun==='plasma'||e.gun==='gravity'||e.gun==='shard'){
            this.play('beam',0.14,v*(e.gun==='rail'?0.723:1.313),0.142,pan)
            this.play('pulse',0.11,v,0.108,pan)
          }else if(e.gun==='rockets'||e.gun==='cluster'||e.gun==='napalm'||e.gun==='mortar'){
            this.play('blast',0.326,0.804*v,0.178,pan)
            this.play('field',0.073,v*1.56,0.161,pan,0.037)
          }else if(e.gun==='marksman'||e.gun==='scatter'||e.gun==='lancer'){
            this.play('report',0.417,0.782*v,0.186,pan)
            this.play('tick',0.294,1.082*v,0.236,pan,0.116)
          }else if(e.gun==='saw'||e.gun==='rebound'){
            this.play('clank',0.11,v*1.242,0.151,pan)
            this.play('field',0.124,v*1.264,0.132,pan,0.028)
          }else if (e.kind === 'tower') {
            this.play('blast', 0.38, 0.94 * v, 0.124, pan)
            this.play('tick', 0.23, 0.86 * v, 0.11, pan, 0.033)
          } else if (e.kind === 'drone') {
            this.play('report', 0.21, 0.72 * v, 0.12, pan)
            this.play('bolt', 0.063, 1.06 * v, 0.135, pan)
          }
          else {
            const first = e.kind === 'light'
            this.play('report', first ? 0.57 : 0.26, v * (first ? 0.97 : 1.06), 0.136, pan)
            if (!first) this.play('crack', 0.34, v * 0.95, 0.056, pan)
            if (e.kind === 'ice'||e.gun==='etcher') this.play('pulse', 0.052, v * 0.91, 0.153, pan)
            this.play('tick', 0.17, v * 0.78, 0.093, pan, 0.05)
          }
          break
        case 'fall':
          this.play('thump', 0.133, v * 1.49, 0.104, pan)
          if (e.body.type === 'heavy') this.play('snarl', 0.41, v * 0.88, 1.82, pan)
          break
        case 'pay': this.play('chips', 0.83, v * 1.52, 0.061); break
        case 'magnet':
          this.play('field',0.084,1.83,0.312,pan)
          break
        case 'collect': {
          const since=this.ctx.currentTime-this.last.coin
          if(since<0.068)break
          if(since>0.421)this.chain=0
          const note=[1,1.122,1.26,1.335,1.498,1.682,1.888,2][this.chain%8]
          this.play('coin',0.476,note,0.068,-0.11)
          this.play('chips',0.296,1.13+note*0.149,0.146,0.15,0.042)
          this.chain++
          break
        }
        case 'gate':
          this.play('gate',0.464,0.91+game.gateCount%8*0.073,0.097,pan)
          if(e.multiply)this.play('power',0.321,1.27,0.13,pan,0.069)
          break
        case 'blink': case 'arc': this.play('bolt',0.127,v*1.092,0.157,pan); break
        case 'explosion': this.play('thump',0.193,v*0.724,0.092,pan); break
        case 'shortfall': this.play('ui',0.384,0.653,0.147,pan); break
        case 'fieldHit': this.play('burst',0.174,v*0.947,0.211,pan); break
        case 'snipe': this.play('blast',0.51,v*0.923,0.099,pan); break
        case 'offensive': case 'fuse': case 'airRaid': case 'rage': this.play('alarm',0.279,1.387,0.721,pan); break
        case 'aura': this.play('snarl',0.21,1.326,0.781,pan); break
        case 'airdrop': this.play('field',0.272,0.817,0.264,pan); break
        case 'land': this.play('thump',0.401,0.776,0.124,pan); break
        case 'wave': this.play('power',0.326,0.916,0.882); break
        case 'promote':
        case 'build':
          this.play('clank', 0.95, 0.81, 0, pan)
          this.play('beam', 0.094, 1.13, 0, pan, 0.085)
          this.play('power', 0.46, 1.03, 0, pan, 0.11)
          break
        case 'open': this.play('burst', 0.39, 1.36, 0, pan); break
        case 'equip': case 'upgrade':
          this.play('clank', 0.31, 1.62)
          this.play('tick', 0.54, 0.91, 0, pan, 0.091)
          break
        case 'drone':
          this.play('burst', 0.27, 1.35, 0, pan)
          this.play('power', 0.53, 1.15, 0, 0, 0.094)
          break
        case 'charge': case 'surge': case 'alert':
          this.play('growl', 0.28, v * 0.77)
          this.play('alarm', 0.245, 0.84)
          break
        case 'hurt':
          this.play('thump', 0.81, 0.78)
          this.play('alarm', 0.37, 1.09)
          break
        case 'boss':
          this.play('slam', 0.83, 0.84)
          this.play('roar', 0.54, 0.62)
          this.play('alarm', 0.43, 0.72, 0, 0, 0.21)
          break
        case 'leap': this.play('field', 0.24, 1.59, 0, pan); break
        case 'lightning': case 'geyser': case 'slam':
          this.play('slam', 0.89, 1, 0.21)
          this.play('burst', 0.37, 0.87, 0.21)
          break
        case 'won': case 'lost':
          this.silence()
          this.play('burst', 0.57, 0.86)
          this.play(e.type === 'won' ? 'win' : 'lose', 0.71, 0.93, 0, 0, 0.36)
          return
      }
    }
  }
}
