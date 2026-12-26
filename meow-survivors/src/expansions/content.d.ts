// Checked at the registration boundary. Stage order and numeric enemy IDs
// survive save/restore; runtime build checks verify artwork and translations.
export interface ExpansionStage {
  id: string
  layout: string
  color: string
  gate: (string | number)[]
  goal?: (string | number)[]
  bossMusic?: boolean
  minutes: number
  skin: number
  art: string
  tile: string
  tiles?: string[]
  prop: string
  track?: string
  crowd: number[]
  boss: number
  relics: string[]
  storm: { move: number; enemy: number; shot: number; reward: number }
  patrol: { captains: number[]; first: number; elite: number; wave: number; silver: number; style: string }
}

export interface ExpansionProgress {
  enabled?: boolean
  [key: string]: unknown
}

export interface Profile {
  expansions: Record<string, ExpansionProgress>
  records: Record<string, number>
  relics: string[]
}

export interface Expansion {
  id: string
  icon: string
  cover: string
  mapIds: string[]
  maps: ExpansionStage[]
  foeTypes: number[]
  foes: {
    id: number
    stats: number[]
    boss?: boolean
    air?: boolean
    swerve?: boolean
    ranged?: boolean
    attack?(g: Session, enemy: Point, angle: number, distance: number, tools: object, phase?: number, cycle?: number): void
  }[]
  gear: string[]
  heroIds: string[]
  catSheets: Partial<Record<string, { hp: number; speed: number; weapon: string; color: string; trait: object }>>[]
  recruits: Record<string, { cost: number; at?: number | string; task?: string; relic?: string; mapId?: string }>
  gateKey: string
  limits: Record<string, string[]>
  effects: Record<string, object>
  recipes: Record<string, { kind: string; parent: string; other: string; bothEvolved?: boolean }>
  oathRules: Record<string, (string | number)[]>
  relicRoutes: Record<string, number[]>
  relicIds: string[]
  oaths: string[]
  scenic: string[]
  combatArt: string[]
  artKeys: string[]
  weapons: Record<string, {
    power: number
    interval: number
    color: string
    charm: string
    close?: boolean
    stopsAtWalls?: boolean
    poolHeal?: number
  }>
  casts: Record<string, string>
  contacts: Record<string, string>
  moves: Record<string, (cast: WeaponCast) => void>
  sounds: Record<string, (string | number)[]>
  sites: Record<string, {
    name(site: Point, clock: (seconds: number) => string): string
    priority?: boolean
  }>
  events: Record<string, { priority: number; message(event: object): string }>
  pulse?: (game: Session, burst: typeof import('../attacks.js').burst) => void
  damageBonus?: (cat: Session, enemy: { boss: boolean }, running: (cat: Session) => boolean) => number
  gate(save: Profile): boolean
  init(old: ExpansionProgress): ExpansionProgress
  progress(save: Profile, key: string): number | undefined
  settle(own: ExpansionProgress, game: Session, win: boolean): ExpansionProgress
  details(own: ExpansionProgress): {
    progress: { n: number }
    tasks: { id: string; icon: string; weapon: string; done: boolean }[]
    medal?: { icon: string; done: boolean }
  }
  destination(own: ExpansionProgress, map: ExpansionStage): {
    art: string; icon: string; goal: string; n?: number; required?: string[]
  }
}

type Point = { x: number; y: number }
type Weapon = { id: string; rank: number; casts: number; evolved: boolean; union: string }
export type Shot = Point & { speed: number; angle: number; turn?: number; splash?: number; repeat?: number; rebound?: number; seek?: number; slow?: number }

type Enemy = Point & { id: number; slow: number }
type Cat = { p: Point; outcome: string | null }
type Party = Cat & { members: Cat[] }
type Actor = Session & Cat & {
  hostile: Point[]
  event(kind: string, at: Point, detail: object): void
  hit(enemy: Enemy, power: number, weapon: Weapon, knock: number, source: string, angle: number): void
} & ((Party & { member?: undefined }) | { member: 1 | 2 | 3; leader: Party })

// The same contract applies to a party member attacking on a base map.
export interface WeaponCast {
  g: Actor
  w: Weapon
  origin: Point
  target: Point
  n: number
  angle: number
  area: number
  power: number
  aimRange: number
  closest(g: Actor, at: Point, range: number, skip: Set<number>): Enemy | null
  fire(angle: number, speed: number, life: number, radius: number, pierce: number, scale?: number, from?: Point): Shot
  fan(count: number, pitch: number, send: (angle: number, i: number) => void): void
  pulse(at: Point, radius: number, scale?: number, knock?: number, chill?: number): number
  lob(at: Point, radius: number, delay: number, scale?: number, kind?: string): void
  launch(g: Session, w: Weapon, from: Point, angle: number, power: number, speed: number, life: number,
    radius: number, pierce: number, kind: string): Shot
}

export interface Session {
  map: { pack?: string }
}
