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
      this.master.connect(limiter).connect(ctx.destination)
      for (const [id, uri] of Object.entries(samples)) {
        const raw = atob(uri.slice(uri.indexOf(',') + 1))
        const bytes = Uint8Array.from(raw, c => c.charCodeAt(0))
        ctx.decodeAudioData(bytes.buffer).then(buffer => {
          this.buffers[id] = buffer
        }).catch(error => console.warn('音效无法解码', id, error))
      }
    }
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(error => console.warn('未能启动音频', error))
  }

  silence() {
    for (const node of this.sources) node.stop()
    this.sources.clear()
    this.last = {}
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
          if (e.kind === 'tower') {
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
            if (e.kind === 'ice') this.play('pulse', 0.052, v * 0.91, 0.153, pan)
            this.play('tick', 0.17, v * 0.78, 0.093, pan, 0.05)
          }
          break
        case 'fall':
          this.play('thump', 0.133, v * 1.49, 0.104, pan)
          if (e.body.type === 'heavy') this.play('snarl', 0.41, v * 0.88, 1.82, pan)
          break
        case 'pay': this.play('chips', 0.83, v * 1.52, 0.061); break
        case 'collect':
          if (this.ctx.currentTime - this.last.coin > 0.38) this.chain = 0
          this.play('coin', 0.42, 1.16 + (this.chain % 7) * 0.063, 0.059)
          this.chain++
          break
        case 'gate':
          this.play('gate', 0.54, 0.91 + game.crew.length * 0.043)
          this.play('coin', 0.32, 1.58, 0, 0, 0.097)
          break
        case 'build':
          this.play('clank', 0.95, 0.81, 0, pan)
          this.play('beam', 0.094, 1.13, 0, pan, 0.085)
          this.play('power', 0.46, 1.03, 0, pan, 0.11)
          break
        case 'open': this.play('burst', 0.39, 1.36, 0, pan); break
        case 'upgrade':
          this.play('clank', 0.31, 1.62)
          this.play('tick', 0.54, 0.91, 0, pan, 0.091)
          break
        case 'drone': case 'frost':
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
