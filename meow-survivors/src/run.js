import { STEP as dt, TAU, cats, stats, duration, maps, randomSource, distance2, offset, KEEPER, REAPER, modeFor } from './data.js'
import { availableCats } from './recruitment.js'
import { arm, xpTarget, levelUp, select, treasure, rescue, mastery, treasury } from './rewards.js'
import { survey, pulse, explore, ring, leaveRoom, lootLamp, revisit } from './exploration.js'
import { prepare, introduce, supplies } from './collection.js'
import { storyLoot } from './voyage.js'
import { attack, burst } from './attacks.js'
import { spawn, scouts, direct, advanceHorde, dangers } from './horde.js'
import { initTraits, updateTraits, moveSpeed, armor, damageScale, isMouse, resting } from './traits.js'

export class Run {
  constructor(profile, seed = Math.floor(Math.random() * 4294967296)) {
    const { hero, stage, mode, upgrades, relics } = profile
    this.hero = hero
    this.stage = stage
    this.map = maps[stage]
    this.bonus = this.map.bonus
    this.challenge = this.map.challenge
    this.flags = profile.flags.slice()
    if (mode !== 'night' && !this.flags.includes(mode)) this.flags.push(mode)
    this.mode = modeFor(this.flags)
    this.upgrades = { ...upgrades }
    this.seed = seed
    this.rng = randomSource(seed)
    this.hard = this.flags.includes('storm')
    this.duration = duration(this)
    prepare(this, profile)
    if (this.story) storyLoot(this)
    this.tick = this.time = this.round = this.serial = this.elites = this.waves = 0
    this.kills = this.xp = this.budget = this.fish = this.fishCharge = 0
    this.haste = this.freeze = this.surge = this.combo = this.streak = this.bestStreak = 0
    this.level = 1
    this.menu = this.outcome = this.boss = null
    this.rolls = 2 + upgrades.roll + (this.trait.roll || 0)
    this.banish = 2
    this.skips = 2
    this.lives = upgrades.lives
    this.nextGift = 13
    this.arms = [arm(cats[hero].weapon)]
    this.charms = {}
    this.perks = []
    this.relics = relics.slice()
    this.found = []
    this.signs = this.story === 'dawn' ? ['hunter'] : []
    this.autoLimit = false
    this.masteryPending = false
    this.bossKills = this.reapers = this.chests = 0
    this.bans = []
    this.allies = []
    this.enemies = []
    this.defeated = []
    this.seen = new Set()
    this.grid = new Map()
    this.shots = []
    this.zones = []
    this.hostile = []
    this.hazards = []
    this.drops = []
    this.events = []
    if (this.relics.includes('fox')) this.lives++
    this.p = { x: 0, y: 0, dx: 1, dy: 0, facing: 1, moving: false, stride: 0, invuln: 0 }
    initTraits(this)
    this.s = stats(this)
    this.p.hp = this.s.hp
    const candidates = (this.story ? profile.ownedCats : availableCats(profile)).filter(id => id !== this.hero)
    const angle = this.rng() * TAU
    this.friends = [0, 1, 2].map(() => candidates.splice(Math.floor(this.rng() * candidates.length), 1)[0])
    this.boxes = []
    this.newWave()
    this.callFriend(angle)
    this.drop('coin', offset(this.p, angle, 98), 5)
    this.drop('gift', offset(this.p, angle + Math.PI, 251))
    for (let i = 0; i < 11; i++) spawn(this, this.map.crowd[i % 2], offset(this.p,
      angle + i * TAU / 11, 124 + i * 24 + this.rng() * 34))
    scouts(this, offset(this.p, angle + .7, 268), 0, 7)
    scouts(this, offset(this.p, angle - 2, 338), 0, 9)
  }

  get trait() { return cats[this.hero].trait }
  get rescueTicks() { return Math.round((this.trait.rescue || 1.6) / dt) }
  get clockRate() { return this.flags.includes('hurry') ? 2 : 1 }
  get clockTick() { return this.tick * this.clockRate }
  get motionTime() { return this.time / this.clockRate }

  newWave() {
    this.map = maps[this.stage]
    this.region = this.challenge ? this.map.skin : this.stage
    this.difficulty = this.bonus ? (this.bonus === 'market' ? 0 : 1) : this.region
    this.roundStart = this.clockTick
    this.waves = this.elites = this.budget = 0
    this.chapter = 0
    this.rescueTimes = this.bonus ? [120, 420] : [240, 720]
    this.dawn = false
    if (!this.round) survey(this)
    else revisit(this)
    this.nextSign = 600
    this.extraSign = this.relics.includes('oracle') ? 12 : Infinity
    this.elapsed = this.progress = 0
    this.nextPack = 1.1
    this.nextElite = this.bonus === 'vault' ? 22 : 42
    this.nextWave = 18
    this.nextWeather = 27
  }

  cycle() {
    this.round++
    this.enemies = this.enemies.filter(e => e.type === KEEPER || e.lantern)
    this.boss = null
    this.hostile.length = this.hazards.length = 0
    this.newWave()
    this.p.invuln = Math.max(this.p.invuln, 1)
    this.event('cycle', this.p, { count: this.round + 1 })
  }

  callFriend(angle) {
    const n = this.allies.length + this.boxes.length
    if (n >= this.friends.length) return
    const id = this.friends[n]
    this.boxes.push({ id, ...offset(this.p, angle, n ? 645 : 360), saved: 0 })
    if (n) this.event('friend', this.p, { id })
  }

  pick(list) { return list[Math.floor(this.rng() * list.length)] }
  event(kind, pos, data) { this.events.push({ kind, x: pos.x, y: pos.y, ...data }) }
  choose(index, action = 'take') { select(this, index, action) }

  move(input) {
    const p = this.p
    p.invuln = Math.max(0, p.invuln - dt)
    this.haste = Math.max(0, this.haste - dt)
    this.freeze = Math.max(0, this.freeze - dt)
    this.surge = Math.max(0, this.surge - dt)
    this.combo = Math.max(0, this.combo - dt)
    this.fever = Math.max(0, this.fever - dt)
    if (!this.combo) this.streak = 0
    const len = Math.hypot(input.x, input.y)
    updateTraits(this, len > .05)
    if (p.moving) {
      p.dx = input.x / len
      p.dy = input.y / len
      if (Math.abs(p.dx) > .06) p.facing = Math.sign(p.dx)
    }
    const travel = (p.moving ? Math.min(1, len) * moveSpeed(this) : 0) * dt
    p.x += p.dx * travel
    p.y += p.dy * travel
    p.stride += travel * .061
  }

  heal(amount) {
    const n = Math.min(amount, this.s.hp - this.p.hp)
    if (n > 0) {
      this.p.hp += n
      if (n >= 2) this.event('heal', this.p, { amount: Math.ceil(n) })
    }
  }

  eatCan(amount) {
    if (this.trait.feast && this.meals < 5) {
      this.meals++
      this.s = stats(this)
      this.event('growth', this.p, { hp: this.trait.feast })
    }
    this.heal(this.oath === 'feast' ? amount * 1.5 : amount)
    if (this.oath === 'feast') this.haste = 6
  }

  hurt(amount, src, source) {
    const p = this.p
    if (p.invuln > 0 || this.outcome) return
    const cover = this.trait.shadow && resting(this) && (source === 'shots' || source === 'contact')
    if (this.oath === 'ink') amount = Math.ceil(amount * 1.4)
    if (this.oath === 'eclipseGold') this.fever = 0
    const hit = Math.max(1, (cover ? Math.round(amount * (1 - this.trait.shadow / 100)) : amount)
      - armor(this) - (this.trait[source] || 0))
    p.hp = Math.max(0, p.hp - hit)
    this.combo = this.streak = 0
    p.invuln = this.perks.includes('wind') ? 1.18 : .79
    if (this.trait.temper) this.angryUntil = this.tick + 3 / dt
    if (source === 'contact') {
      if (this.trait.tangle) src.slow = Math.max(src.slow, this.trait.tangle)
      if (this.trait.bristle) this.hit(src, this.trait.bristle, null, 70)
    }
    if (this.relics.includes('conch')) burst(this, p, 144, 90, null, '#95f7e7', 390)
    this.event('hurt', p, { amount: hit })
    if (this.perks.includes('frost')) this.freeze = 1.2
    if (p.hp > 0) return
    if (this.lives > 0) {
      this.lives--
      this.heal(this.s.hp * .65)
      p.invuln = 3
      this.hostile.length = 0
      burst(this, p, 240, 275, null, '#ffafde', 510)
      this.event('revive', p)
    } else {
      this.outcome = this.dawn ? 'survived' : 'lost'
      this.event('lost', src)
    }
  }

  hit(e, base, w, knock) {
    if (e.hp <= 0 || e.shield > 0) return
    if (e.lantern) { e.hp = 0; return }
    if (this.trait.tri) this.hitCount++
    const crit = this.rng() < this.s.crit
    const bonus = crit ? (this.perks.includes('fang') ? 2.65 : 2) : 1
    const raw = this.s.power * base * bonus * damageScale(this, e) * (this.surge > 0 ? 1.35 : 1)
      * (this.oath === 'eclipse' && this.p.hp < this.s.hp / 2 ? 2.1 : 1)
      * (this.oath === 'eclipse' && this.p.hp >= this.s.hp / 2 ? .8 : 1)
      * (e.boss && this.signs.includes('hunter') ? 1.6 : 1)
      * (e.boss ? 1 + this.beacons * .16 : 1)
    let damage = Math.max(1, Math.round(e.boss ? raw * .59 : raw))
    // At each health notch the boss raises its barrier and counters. A big
    // burst can bring the next attack forward but can't skip both phases.
    if (e.boss && e.phase < 2) {
      const threshold = Math.floor(e.max * (2 - e.phase) / 3)
      if (e.hp - damage <= threshold) {
        damage = e.hp - threshold
        e.phase++
        e.shield = 2.65
        e.cooldown = .18
        this.event('barrier', e)
      }
    }
    if (w) w.damage += Math.min(damage, e.hp)
    e.hp -= damage
    e.flash = .085
    const dx = e.x - this.p.x, dy = e.y - this.p.y
    if (!e.wind && !e.rush && !e.boss && knock) {
      const force = knock * (e.elite ? .32 : 1) / (Math.sqrt(dx * dx + dy * dy) || 1)
      const push = (this.perks.includes('trail') ? 1.8 : 1) * (1 + (this.trait.shove || 0) / 100)
      e.pushX = dx * force * push
      e.pushY = dy * force * push
    }
    this.event('hit', e, { amount: damage, crit, fatal: e.hp <= 0, unit: e.id, size: e.r,
      weapon: w ? w.id : '', direction: Math.atan2(dy, dx) })
  }

  drop(id, pos, value = 1, source = '') {
    if (supplies.includes(id) && !this.loot.supplies.includes(id)) {
      id = 'coin'
      value = 4
    }
    this.drops.push({ id, x: pos.x, y: pos.y, value, source, age: 0, pull: false })
  }

  vacuum() {
    for (const d of this.drops) if (d.id === 'xp' || d.id === 'coin') d.pull = true
  }

  defeat(e) {
    if (e.lantern) {
      if (!e.expired) lootLamp(this, e)
      return
    }
    this.kills++
    if (this.trait.mouseHeal && isMouse(e.type) && ++this.mice % this.trait.mouseHeal === 0) this.heal(4)
    this.streak++
    this.bestStreak = Math.max(this.bestStreak, this.streak)
    this.combo = 1.9
    this.seen.add(e.type)
    if (this.streak % 50 === 0) {
      this.surge = 5
      this.event('combo', this.p, { count: this.streak })
    }
    if (this.perks.includes('milk') && this.kills % 22 === 0) this.heal(4)
    if (this.perks.includes('nova') && this.kills % 35 === 0) {
      burst(this, this.p, 235 * this.s.area, 110, null, '#ff9bcf', 190)
    }
    if (e.type === KEEPER) {
      ring(this, e)
    } else if (e.boss) {
      this.boss = null
      this.bossKills++
      this.event('fall', e)
      if (e.type !== REAPER) {
        if (e.grantsMastery) this.masteryPending = true
        this.drop('chest', e, 1, 'boss')
        this.drop('can', offset(e, 0, 44))
        this.fish += 55
        this.vacuum()
        return
      }
      this.reapers++
      introduce(this, 'dawn')
      this.outcome = 'won'
    } else if (e.elite) {
      this.drop('chest', e, 1, this.bonus === 'vault' ? 'vault' : 'elite')
      this.drop('xp', e, 10)
      this.event('treasure', e)
    } else {
      const roll = this.rng()
      const value = (e.type === 9 || e.type === 5 ? 3 : 1)
      if (!e.scout || roll < .24) this.drop('xp', e, value)
      if (!e.scout && roll < .043 + this.s.luck * .04 + (this.fever ? .055 : 0)) this.drop('coin', offset(e, e.angle, 12), 2)
      else if (roll > .996) this.drop('can', e)
    }
  }

  sweep() {
    let n = 0
    for (const e of this.enemies) {
      if (e.hp > 0) this.enemies[n++] = e
      else this.defeated.push(e)
    }
    this.enemies.length = n
    // On-kill bursts must see each survivor once, after compaction.
    for (const e of this.defeated) this.defeat(e)
    this.defeated.length = 0
  }

  consume(d) {
    let id = d.id
    if (id === 'gift') id = this.pick(this.loot.supplies.filter(key => key !== 'choice')) || 'coin'
    switch (id) {
      case 'xp':
        this.xp += d.value * this.s.xp * (this.bonus === 'vault' ? 1.3 : .85)
        this.event('xp', d)
        return
      case 'coin':
        this.fish += d.value
        if (this.fever > 0) {
          const bonus = d.value * (this.oath === 'eclipseGold' ? 2 : 1)
          this.fish += bonus
          this.goldBonus += bonus
          this.fever = Math.min(12, this.fever + .65 / (1 + this.goldChain / 16))
          this.goldChain++
        }
        this.event('coin', d)
        return
      case 'chest': this.chests++; treasure(this, d.source); return
      case 'choice': treasury(this); return
      case 'fever':
        this.fever = Math.max(this.fever, 8)
        this.goldChain = 0
        this.vacuum()
        this.event('fever', this.p)
        return
      case 'can': this.eatCan(30); break
      case 'potion': this.vacuum(); break
      case 'candy': this.haste = 9; break
      case 'purse': this.fish += 35; break
      case 'ice': this.freeze = 5; break
      case 'nova': burst(this, this.p, 560, 400, null, '#ffe49a', 260); break
    }
    this.event('item', d, { id })
  }

  gather() {
    const p = this.p
    if (this.masteryPending && !this.menu) mastery(this)
    let n = 0, overflow = 0, currency = 0
    for (const d of this.drops) {
      d.age += dt
      const d2 = distance2(p, d)
      const small = d.id === 'xp' || d.id === 'coin'
      const reach = this.s.magnet + (d.id === 'coin' ? this.trait.fishReach || 0 : 0)
      if (small && d2 < reach ** 2) d.pull = true
      if (d.pull) {
        const share = Math.min(1, dt * (672 / (Math.sqrt(d2) || 1) + 2.2))
        d.x += (p.x - d.x) * share
        d.y += (p.y - d.y) * share
      }
      if (d2 <= (small ? 23 : 39 + (this.trait.gather || 0)) ** 2 && (small || !this.menu && !this.dawn)) {
        if (this.pin === d) this.pin = null
        this.consume(d)
        continue
      }
      // Combine distant gems into a new visible high-value drop without
      // deleting earned experience or increasing draw calls indefinitely.
      if (small && !d.pull && (d2 > 970 ** 2 || this.drops.length > 390 && n > 220)) {
        if (d.id === 'xp') overflow += d.value
        else currency += d.value
      } else if (small || d.id === 'chest' || d.id === 'choice' || d.age < 62) this.drops[n++] = d
    }
    this.drops.length = n
    if (overflow) this.drop('xp', offset(p, this.rng() * TAU, 288), overflow)
    if (currency) this.drop('coin', offset(p, this.rng() * TAU, 249), currency)
    if (this.time >= this.nextGift) {
      this.nextGift += 15 + this.rng() * 7
      this.drop('gift', offset(p, this.rng() * TAU, 232))
    }
    if (this.menu || this.dawn) return
    explore(this)
    if (this.menu) return
    for (const cat of this.boxes) {
      if (distance2(p, cat) > 83 ** 2) continue
      cat.saved++
      if (cat.saved >= this.rescueTicks) {
        if (this.pin === cat) this.pin = null
        this.boxes.splice(this.boxes.indexOf(cat), 1)
        rescue(this, cat)
        return
      }
    }
    if (this.xp >= xpTarget(this.level)) levelUp(this)
  }

  step(input) {
    if (this.outcome || this.menu) return
    this.tick++
    this.time = this.clockTick * dt
    this.move(input)
    if (this.room && distance2(this.p, this.room) > 435 ** 2) leaveRoom(this)
    direct(this)
    if (this.outcome) return
    if (this.rescueTimes.length && this.elapsed >= this.rescueTimes[0]) {
      this.rescueTimes.shift()
      this.callFriend(this.rng() * TAU)
    }
    pulse(this)
    advanceHorde(this)
    dangers(this)
    if (this.outcome) return
    attack(this)
    this.sweep()
    if (!this.outcome) this.gather()
  }
}
