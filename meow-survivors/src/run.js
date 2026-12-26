import { STEP as dt, TAU, cats, stats, duration, maps, randomSource, distance2, offset, KEEPER, REAPER, modeFor } from './data.js'
import { formSquad, march, chooseFor, advanceSquad, dispatchChest, dispatchBox, credit } from './party.js'
import { choices, initRoute } from './routes.js'
import { startPeak, peakLap, mountainStep } from './expansions/cloudPeak/landscape.js'
import { fallenGuardian } from './expansions/cloudPeak/encounters.js'
import { layout, constrain, guideInput } from './terrain.js'
import { availableCats } from './recruitment.js'
import { nativeCat } from './expansions.js'
import { arm, startingArm, xpTarget, levelUp, rescue, mastery, companions, openMask, xpFactor, drawOmen, undertow } from './rewards.js'
import { survey, pulse, explore, ring, leaveRoom, lootLamp, revisit } from './exploration.js'
import { prepare, introduce, supplies } from './collection.js'
import { storyLoot } from './voyage.js'
import { attack, burst } from './attacks.js'
import { spawn, scouts, direct, advanceHorde, dangers, tuneWave } from './horde.js'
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
    this.pace = 1
    this.turn = profile.settings.turn && this.flags.includes('mirror')
    this.stopped = this.encounters = this.ranked = this.trialTimer = this.trialScore = 0
    this.crossing = this.crown = false
    this.windLap = false
    this.encounter = this.dive = null
    this.nextChase = 0
    this.usedBoxes = []
    this.omenSet = []
    this.creditLimit = this.coinSparks = this.sparkKills = this.pawnXP = 0
    prepare(this, profile)
    if (this.story) storyLoot(this, profile.route)
    this.tick = this.time = this.round = this.serial = this.elites = this.waves = 0
    this.kills = this.xp = this.budget = this.fish = this.fishCharge = 0
    this.haste = this.freeze = this.surge = this.combo = this.streak = this.bestStreak = 0
    this.level = 1
    this.menu = this.outcome = this.boss = null
    this.reserve = Math.min(upgrades.keep, profile.reserve)
    this.rolls = this.reserve + Number(relics.includes('shard')) + 2 * upgrades.roll + (this.trait.roll || 0)
    this.banish = 2 * upgrades.ban
    this.skips = 2 * upgrades.skip
    this.lives = upgrades.lives
    this.nextGift = 13
    this.arms = this.pacifist ? [] : [startingArm(hero)]
    if (this.story && profile.delivery) {
      if (profile.delivery === this.arms[0].id) this.arms[0].rank++
      else this.arms.push(arm(profile.delivery))
    }
    this.charms = {}
    this.perks = []
    this.relics = relics.slice()
    this.cards = profile.options.cards && relics.includes('deck')
    this.shuffle = profile.options.shuffle && relics.includes('shuffle')
    this.breakthrough = profile.options.breakthrough && relics.includes('wrack')
    this.ending = 0
    this.found = []
    this.signs = this.story === 'dawn' ? ['hunter'] : []
    if (!this.cards && !this.story) this.oath = ''
    if (this.cards && profile.options.randomCard && this.availableCards.length) this.oath = this.pick(this.availableCards)
    if (this.oath && !this.signs.includes(this.oath)) this.signs.push(this.oath)
    if (this.signs.includes('ghost')) this.lives++
    if (this.signs.includes('relay')) this.rolls += 3
    companions(this)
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
    startPeak(this, profile)
    initTraits(this)
    formSquad(this, profile)
    this.s = stats(this)
    this.p.hp = this.s.hp
    if (this.oath) this.onSign(this.oath)
    const candidates = (this.story ? profile.ownedCats : availableCats(profile)).filter(id =>
      nativeCat(id, this.map.pack) && id !== this.hero && !this.members.some(m => m.hero === id))
    const angle = this.rng() * TAU
    this.friends = [0, 1, 2].slice(0, candidates.length).map(() => candidates.splice(Math.floor(this.rng() * candidates.length), 1)[0])
    this.boxes = []
    initRoute(this, profile)
    this.newWave()
    this.callFriend(angle)
    this.drop('coin', offset(this.p, angle, 98), 5)
    this.drop('gift', offset(this.p, angle + Math.PI, 251))
    for (let i = 0; i < 11; i++) spawn(this, this.map.crowd[i % 2], offset(this.p,
      angle + i * TAU / 11, 124 + i * 24 + this.rng() * 34))
    const scout = this.peak ? this.map.crowd[0] : 0
    scouts(this, offset(this.p, angle + .7, 268), scout, 7)
    scouts(this, offset(this.p, angle - 2, 338), scout, 9)
    if (this.challenge === 'rush') {
      this.enemies.length = 0
      this.drop('xp', this.p, 160)
      this.drop('evoBox', offset(this.p, 0, 130))
    }
    if (this.map.special === 'finale') {
      const cards = choices.filter(id => !this.relics.includes(id)).map(id => ({ id, kind: 'relic' }))
      if (cards.length) this.menu = { type: 'curtain', cards }
    }
    if (this.cards && !this.oath && !this.menu && this.availableCards.length) {
      this.menu = { type: 'sign', opening: true, cards: this.availableCards.map(id => ({ kind: 'sign', id })) }
    }
  }

  get trait() { return cats[this.hero].trait }
  get pledged() { return !this.member && this.signs.includes('pawnshop') }
  get health() { return this.pledged ? this.fish : this.p.hp }
  get healthRatio() { return Math.min(1, this.health / this.s.hp) }
  get sparkBonus() { return Math.min(200, Math.floor(this.sparkKills / 40) * 8) }

  onSign(id) {
    if (id === 'pawnshop') {
      // Seed money lets a new player buy an upgrade. The advance is
      // deducted from the pouch before any end-of-run multipliers.
      this.creditLimit = Math.ceil(this.p.hp)
      this.fish += this.creditLimit
      this.xp = 0
    }
  }

  get rescueTicks() {
    let seconds = this.trait.rescue || 1.6
    for (const m of this.members) if (!m.outcome && m.trait.rescue) seconds = Math.min(seconds, m.trait.rescue)
    return Math.round(seconds / dt)
  }
  get clockRate() { return this.flags.includes('hurry') ? 2 : 1 }
  get clockTick() { return (this.tick - this.stopped) * this.clockRate }
  get motionTime() { return this.tick * dt }

  newWave() {
    this.map = maps[this.stage]
    this.region = this.map.skin
    this.difficulty = this.bonus ? (this.bonus === 'market' ? 0 : 1) : this.stage === 8 ? 4 : this.region
    if (this.peak) {
      this.difficulty = this.map.layout === 'abyss' ? 5 : 3
      peakLap(this)
    }
    this.tokens = this.roundLamps = this.roundKills = this.roundBosses = 0
    layout(this)
    this.nextSpecial = this.bonus === 'drums' ? 60 : 120
    this.nextChase = this.duration
    this.nextShift = 60
    this.roundStart = this.clockTick
    this.waves = this.elites = this.budget = 0
    this.chapter = 0
    this.rescueTimes = this.bonus ? [120, 420] : [240, 720]
    this.dawn = false
    if (!this.round) survey(this)
    else revisit(this)
    this.elapsed = this.progress = 0
    this.nextPack = 1.1
    tuneWave(this)
  }

  cycle() {
    if (this.bonus === 'winds' && this.tokens >= 4) this.windLap = true
    this.round++
    this.s = stats(this)
    for (const member of this.members) member.s = stats(member)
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
    this.boxes.push({ id, ...constrain(this, offset(this.p, angle, n ? 645 : 360), 56), saved: 0 })
    if (n) this.event('friend', this.p, { id })
  }

  pick(list) { return list[Math.floor(this.rng() * list.length)] }
  event(kind, pos, data) { this.events.push({ kind, x: pos.x, y: pos.y, ...data }) }
  choose(index, action = 'take') { chooseFor(this, index, action) }

  move(input) {
    const p = this.p
    p.invuln = Math.max(0, p.invuln - dt)
    this.haste = Math.max(0, this.haste - dt)
    this.freeze = Math.max(0, this.freeze - dt)
    this.surge = Math.max(0, this.surge - dt)
    this.combo = Math.max(0, this.combo - dt)
    this.fever = Math.max(0, this.fever - dt)
    if (this.augments.length && this.augments[0].end <= this.tick) this.augments.shift()
    if (this.trialTimer > 0) {
      this.trialTimer = Math.max(0, this.trialTimer - dt)
      if (!this.trialTimer) {
        const grade = [12, 40, 100, 200].filter(n => this.trialScore >= n).length
        this.ranked++
        this.fish += 15 * (grade + 1)
        this.drop(['purse', 'charmBox', 'choice', 'evoBox', 'chest'][grade], this.p, 1, 'vault')
        this.event('rated', this.p, { grade, n: this.trialScore })
      }
    }
    if (!this.combo) this.streak = 0
    const len = Math.hypot(input.x, input.y)
    updateTraits(this, len > .05)
    if (p.moving) {
      p.dx = input.x / len
      p.dy = input.y / len
      if (Math.abs(p.dx) > .06) p.facing = Math.sign(p.dx)
    }
    const travel = (p.moving ? Math.min(1, len) * moveSpeed(this) : 0) * dt
    const oldX = p.x, oldY = p.y
    p.x += p.dx * travel
    p.y += p.dy * travel
    if (this.map.layout === 'mountain') mountainStep(this)
    if (travel || this.map.layout === 'mountain') constrain(this, p, p.r)
    if (this.trait.stepCast && travel) {
      this.stepDistance += Math.hypot(p.x - oldX, p.y - oldY)
      if (this.stepDistance >= this.trait.stepCast) {
        this.stepDistance -= this.trait.stepCast
        const w = this.arms.find(w => w.id === 'ofuda')
        if (w) burst(this, p, 135 * this.s.area, 34 + 9 * w.rank, w, '#ff9372', 132)
      }
    }
    p.stride += travel * .061
  }

  heal(amount) {
    if (this.pledged) {
      // Medicine can restore a low balance, never fill an unbounded purse.
      this.fish += Math.max(0, Math.min(Math.floor(amount), this.s.hp - this.fish))
      return
    }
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
    this.heal(this.signs.includes('feast') ? amount * 1.5 : amount)
    if (this.signs.includes('feast')) this.haste = 6
  }

  hurt(amount, src, source) {
    const p = this.p
    if (src.pacified || this.ending || this.outcome) return
    if (p.invuln > 0 || this.trialTimer) {
      if (source === 'contact' && !src.boss && !src.elite && !src.site && this.signs.includes('aurora')) {
        src.gilded = true
        src.hp = 0
      }
      return
    }
    if (this.augments.some(a => a.card === 'fireflies')) amount = Math.ceil(amount / 2)
    const cover = this.trait.shadow && resting(this) && (source === 'shots' || source === 'contact')
    if (this.signs.includes('ink')) amount = Math.ceil(amount * 1.4)
    if (this.signs.includes('eclipseGold')) this.fever = 0
    if (this.mode === 'endless') amount = Math.min(amount, Math.max(1, 56 - this.round))
    const hit = Math.max(1, (cover ? Math.round(amount * (1 - this.trait.shadow / 100)) : amount)
      - armor(this) - (this.trait[source] || 0))
    if (this.pledged) this.fish = Math.max(0, this.fish - hit)
    else p.hp = Math.max(0, p.hp - hit)
    this.combo = this.streak = 0
    p.invuln = (this.perks.includes('wind') ? 1.18 : .79) + this.s.grace
    if (this.trait.temper) this.angryUntil = this.tick + 3 / dt
    if (source === 'contact') {
      if (this.trait.tangle) src.slow = Math.max(src.slow, this.trait.tangle)
      const thorns = this.trait.bristle || 0
      if (thorns || this.s.thorns) this.hit(src, (thorns + 40 * this.s.thorns) * (1 + this.s.thorns), null, 70)
    }
    if (this.pacifist) burst(this, p, 178 * this.s.area, (56 + this.level * 4) * (1 + this.s.thorns), null, '#ffd581', 490)
    if (this.relics.includes('conch')) burst(this, p, 144, 90 * (1 + this.s.thorns), null, '#95f7e7', 390)
    this.event('hurt', p, { amount: hit })
    if (this.perks.includes('frost')) this.freeze = 1.2
    if (this.health > 0) return
    if (this.lives > 0) {
      this.lives--
      this.heal(this.s.hp * .52)
      p.invuln = 3
      this.hostile.length = 0
      burst(this, p, 240, 275, null, '#ffafde', 510)
      this.event('revive', p)
    } else {
      this.outcome = this.dawn ? 'survived' : 'lost'
      if (this.member) this.leader.s = stats(this.leader)
      this.event('lost', src)
    }
  }

  hit(e, base, w, knock = 0, weapon = w ? w.id : '', direction) {
    if (e.hp <= 0 || e.shield > 0) return
    if (e.lantern) { e.hp = 0; return }
    if (this.trait.tri) this.hitCount++
    const crit = this.rng() < this.s.crit
    const bonus = crit ? (this.perks.includes('fang') ? 2.65 : 2) : 1
    const raw = this.s.power * base * bonus * damageScale(this, e) * (this.surge > 0 ? 1.35 : 1)
      * (this.signs.includes('eclipse') ? this.healthRatio < .5 ? 2.1 : .8 : 1)
      * (this.signs.includes('aurora') && this.fever > 0 ? 1.28 + this.s.fever : 1)
      * (e.boss && this.signs.includes('hunter') ? 1.6 : 1)
      * (e.boss ? 1 + this.beacons * .16 : 1)
      * ((e.slow || e.frozen || this.freeze) && this.signs.includes('frostbite') ? 1.55 : 1)
      * (e.boss && this.augments.some(a => a.card === 'hunter') ? 2 : 1)
      * (crit && this.augments.some(a => a.card === 'claw') ? 2 : 1)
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
    if (!e.boss && !e.elite && !e.site && this.p.invuln > 0 && this.signs.includes('aurora')
        && this.rng() < Math.min(.4, .08 + .1 * this.s.luck)) {
      e.gilded = true
      damage = Math.max(damage, e.hp)
    }
    if (w && !e.boss && !e.elite && e.hp > damage && this.signs.includes('luckyBounce')
        && this.rng() < Math.min(.55, .13 + .18 * this.s.luck)) {
      e.lifted = this.tick
      e.frozen = Math.max(e.frozen, .45)
      knock += 240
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
    // The credited slot can launch several distinct projectiles after a union.
    // Use their own material and incoming direction for sound and debris.
    this.event('hit', e, { amount: damage, crit, fatal: e.hp <= 0, unit: e.id, size: e.r,
      weapon, direction: direction === undefined ? Math.atan2(dy, dx) : direction })
  }

  drop(id, pos, value = 1, source = '', owner = 0) {
    const repeatable = source === 'generous' || id === 'creel'
    if (supplies.includes(id) && (!this.loot.supplies.includes(id) || !repeatable && this.usedBoxes.includes(id))) {
      id = 'coin'
      value = 4
    }
    const marked = id === 'chest' && source !== 'elite' && this.relics.includes('visor')
    this.drops.push(constrain(this, { id, x: pos.x, y: pos.y, value, source, owner, marked, age: 0, pull: false }, 8))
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
    this.roundKills++
    if (this.trialTimer > 0) this.trialScore++
    if (isMouse(e.type)) {
      if (this.trait.mouseHeal && ++this.mice % this.trait.mouseHeal === 0) this.heal(4)
      for (const m of this.members) if (!m.outcome && m.trait.mouseHeal && ++m.mice % m.trait.mouseHeal === 0) m.heal(4)
    }
    this.streak++
    this.bestStreak = Math.max(this.bestStreak, this.streak)
    this.combo = 1.9
    this.seen.add(e.type)
    if (this.streak % 35 === 0) {
      for (const cat of [this, ...this.members]) {
        if (!cat.outcome && cat.trait.frenzy) {
          cat.frenzyUntil = this.tick + 480
          cat.event('zoom', cat.p, { hero: cat.hero })
        }
      }
    }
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
      this.boss = this.enemies.find(other => other.boss && other.hp > 0) || null
      if (this.map.layout === 'abyss' && fallenGuardian(this, e)) return
      this.bossKills++
      this.roundBosses++
      if (e.crown) this.crown = true
      this.event('fall', e)
      if (e.type !== REAPER) {
        if (e.grantsMastery) this.masteryPending = true
        this.drop('chest', e, 1, e.chest || 'boss')
        this.drop('can', offset(e, 0, 44))
        this.fish += 55
        this.vacuum()
        return
      }
      this.reapers++
      this.fish += 75
      if ([this, ...this.members].some(cat => cat.arms.some(w => w.evolved && ['sunMirror', 'tideShell'].includes(w.id)))) {
        introduce(this, 'dawn')
        this.ending = 135
        this.p.invuln = 5
        this.event('daybreak', this.p)
      }
    } else if (e.elite) {
      if (this.relics.includes('sphere')) this.vacuum()
      if (e.card || e.duel || e.chest && e.chest !== 'elite' || this.bonus === 'vault' || this.rng() < .55) {
        this.drop('chest', e, 1, e.chest || (this.bonus === 'vault' ? 'vault' : 'elite'))
      }
      this.drop('xp', e, 10)
      this.event('treasure', e)
    } else {
      if (e.gilded) this.drop('coin', e, 3)
      if (this.challenge === 'drought') return
      const roll = this.rng()
      const value = (e.type === 9 || e.type === 5 ? 3 : 1)
      if (!e.scout || roll < .24) this.drop('xp', e, value)
      if (!e.scout && roll < .022 + this.s.luck * .024 + (this.fever ? .054 : 0)) this.drop('coin', offset(e, e.angle, 12), 2)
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

  startFever() {
    this.fever = Math.max(this.fever, 8 * (1 + this.s.fever))
    this.goldChain = 0
    this.vacuum()
    this.event('fever', this.p)
  }

  takeGold(d, n) {
    if (this.signs.includes('coinBurst')) {
      // Only floor gold can explode. Chest and mission rewards remain cash.
      this.coinSparks += n
      const power = 32 + Math.sqrt(n) * 28 + Math.min(240, this.coinSparks * .16)
      this.sparkKills += burst(this, d, 148 * this.s.area, power, null, '#ffce57', 240)
      this.event('coin', d)
      return
    }
    this.smallChange += n * this.s.greed
    this.fish += Math.floor(this.smallChange)
    this.smallChange %= 1
    if (this.signs.includes('fortune')) {
      this.heal(n * .2)
      for (const m of this.members) if (!m.outcome) m.heal(n * .2)
    }
    if (this.fever > 0) {
      const bonus = n * (this.signs.includes('eclipseGold') ? 2 : 1)
      this.fish += bonus
      this.goldBonus += bonus
      this.fever = Math.min(12 * (1 + this.s.fever), this.fever + .65 / (1 + this.goldChain / 16))
      this.goldChain++
    }
    this.event('coin', d)
  }

  consume(d) {
    let id = d.id
    if (id === 'gift') {
      id = this.pick(['can', 'candy', 'purse', 'ice', 'nova', 'potion', 'fever'])
      if (!this.loot.supplies.includes(id)) { this.fish += 4; return }
    }
    switch (id) {
      case 'xp':
        if (this.signs.includes('blood')) for (const cat of [this, ...this.members]) {
          if (cat.outcome) continue
          cat.blood += d.value
          if (cat.blood % 10 < d.value) {
            const hp = cat.s.hp
            cat.s = stats(cat)
            cat.heal(cat.s.hp - hp)
          }
        }
        if (this.signs.includes('alchemy')) this.fish += d.value
        const value = d.value * (this.bonus === 'vault' ? 1.3 : .85)
        if (this.pledged) {
          this.pawnXP += d.value
          this.fish += Math.floor(this.pawnXP / 8)
          this.pawnXP %= 8
        } else this.xp += value * this.s.xp * xpFactor(this)
        if (this.members.length) credit(this, value)
        this.event('xp', d)
        return
      case 'coin': this.takeGold(d, d.value); return
      case 'chest': this.chests++; dispatchChest(this, d.source); return
      case 'choice': case 'creel': case 'evoBox': case 'charmBox':
        dispatchBox(this, d)
        return
      case 'trial':
        if (this.trialTimer <= 0) this.trialScore = 0
        this.trialTimer = 12 * (1 + this.s.fever)
        this.surge = this.haste = this.trialTimer
        this.p.invuln = this.trialTimer
        this.event('trial', this.p)
        return
      case 'omenCard': return drawOmen(this)
      case 'fever': this.startFever(); return
      case 'can':
        this.eatCan(30)
        for (const m of this.members) if (!m.outcome) m.eatCan(20)
        break
      case 'potion': undertow(this); break
      case 'candy': this.haste = 9; break
      case 'purse': {
        const before = this.fish
        this.takeGold(d, 35)
        if (this.signs.includes('fortune')) this.startFever()
        this.event('purse', d, { amount: this.fish - before, bonus: this.sparkBonus })
        return
      }
      case 'ice': this.freeze = 5; break
      case 'nova': burst(this, this.p, 560, 400, null, '#ffe49a', 260); break
    }
    this.event('item', d, { id })
  }

  gather() {
    const p = this.p
    if (this.rewardsDue.length && !this.menu) { this.rewardsDue.shift(); openMask(this) }
    if (this.masteryPending && !this.menu) mastery(this)
    let n = 0, gems = 0, coins = 0, overflow = null, currency = null
    const mist = this.signs.includes('ghostWalk')
    const factor = this.augments.some(a => a.card === 'mice') ? 2 : 1
    const range = this.s.magnet * factor
    for (const d of this.drops) {
      d.age += dt
      const d2 = distance2(p, d)
      const small = d.id === 'xp' || d.id === 'coin'
      const reach = range + (d.id === 'coin' ? (this.trait.fishReach || 0) + (this.charms.hopMask ? 200 : 0) : 0)
      if (mist && !small && d2 < (range + 144) ** 2) d.pull = true
      if (small && !d.pull) {
        d.pull = d2 < reach ** 2
        if (!d.pull) for (const m of this.members) {
          if (m.outcome) continue
          const radius = m.s.magnet * factor + (d.id === 'coin' ? (m.trait.fishReach || 0) + (m.charms.hopMask ? 200 : 0) : 0)
          if (distance2(m.p, d) < radius ** 2) { d.pull = true; break }
        }
      }
      if (d.pull) {
        const share = Math.min(1, dt * (672 / (Math.sqrt(d2) || 1) + 2.2))
        d.x += (p.x - d.x) * share
        d.y += (p.y - d.y) * share
      }
      if (d2 <= (small ? 23 : 39 + this.s.reach) ** 2 && (small || !this.menu && !this.dawn)) {
        if (this.pin === d) this.pin = null
        this.consume(d)
        continue
      }
      // Each kind has its own ground budget. Use an existing gem so
      // overflow retains a real position and can be collected normally.
      if (d.id === 'xp' && !d.pull) {
        gems++
        if (gems === 400) overflow = d
        if (gems > 400) {
          overflow.value += d.value
          overflow.packed = true
          if (this.pin === d) this.pin = overflow
          continue
        }
      }
      if (d.id === 'coin' && !d.pull) {
        coins++
        if (coins === 108) currency = d
        if (coins > 108) {
          currency.value += d.value
          if (this.pin === d) this.pin = currency
          continue
        }
      }
      if (small || d.id === 'chest' || d.id === 'choice' || d.source === 'generous' || this.pin === d || d.age < 62) this.drops[n++] = d
    }
    this.drops.length = n
    if (!this.encounter && !this.dive && this.time >= this.nextGift && this.challenge !== 'drought' && !this.dawn) {
      this.nextGift += 15 + this.rng() * 7
      this.drop('gift', offset(p, this.rng() * TAU, 232))
    }
    if (this.menu || this.dawn) return
    if (this.map.hidden && this.tokens) { this.outcome = 'won'; return }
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
    if (this.pacifist && this.tick % 120 === 0 && p.moving) {
      burst(this, p, 110 * this.s.area, (10 + this.level * 2) * (1 + this.s.thorns), null, '#f3c9fb', 280)
    }
    if (this.xp >= xpTarget(this.level)) levelUp(this)
    if (!this.menu && this.members.length) advanceSquad(this)
  }

  step(input) {
    if (this.outcome || this.menu) return
    this.tick++
    if (this.ending) {
      if (!--this.ending) this.outcome = 'won'
      return
    }
    if (this.encounter || this.dive) this.stopped++
    this.time = this.clockTick * dt
    this.move(guideInput(this, input))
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
    if (this.members.length) march(this)
    this.sweep()
    if (!this.outcome) this.gather()
  }
}
