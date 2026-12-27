export const limits = {
  amount: ['ofuda', 'jadeLance', 'galeFan', 'wardCord', 'trailStar', 'lunaClaw'],
  speed: ['jadeLance', 'galeFan', 'trailStar'],
  pierce: ['jadeLance', 'galeFan', 'trailStar'],
  linger: ['mistBowl']
}

export const casts = {
  ofuda: 'paper', jadeLance: 'whip', mistBowl: 'bubbles', templeGong: 'bell',
  galeFan: 'flutter', wardCord: 'deal', trailStar: 'throw', lunaClaw: 'slice'
}
export const contacts = {
  ofuda: 'glint', jadeLance: 'snap', mistBowl: 'drop', templeGong: 'metal',
  galeFan: 'flit', wardCord: 'zap', trailStar: 'knock', lunaClaw: 'swipe'
}

export const sounds = {
  sealBreak: ['glass', .75], gateOpen: ['bell', .72], travel: ['spell', .53], region: ['flit', .34]
}

// These tables follow the weapon, including casts by a squad member
// outside the mountain and projectiles restored from a checkpoint.
export const effects = {
  wakes: {
    jadeLance: ['leaves', 107, 32, 'leaf'], galeFan: ['plume', 95, 41, 'down'],
    trailStar: ['solar', 90, 41, 'spark'], lunaClaw: ['lunar', 122, 52, 'scale']
  },
  evolved: {
    jadeLance: ['leaves', 136, 49, 'glint'], galeFan: ['surf', 105, 53, 'down'],
    trailStar: ['rainbow', 96, 44, 'spark'], lunaClaw: ['lunar', 139, 67, 'glint']
  },
  rings: {
    ofuda: 'pawPrint', jadeLance: 'mint', mistBowl: 'foam', templeGong: 'taiko',
    galeFan: 'breeze', wardCord: 'plasma', trailStar: 'corona', lunaClaw: 'novaLight'
  },
  fragments: {
    ofuda: 'paper', jadeLance: 'leaf', mistBowl: 'bubble', templeGong: 'ember',
    galeFan: 'down', wardCord: 'glint', trailStar: 'spark', lunaClaw: 'scale'
  },
  falling: {
    ofuda: 'silk', mistBowl: 'pearlMist', templeGong: 'solar'
  },
  heads: {
    jadeLance: { angle: Math.PI / 4, scale: 1.39 },
    trailStar: { spin: 13, scale: 1.12 },
    galeFan: { spin: 7, scale: 1.12 },
    lunaClaw: { spin: 7, scale: 1.12 }
  },
  arcs: { wardCord: 'cord' },
  pools: { mistBowl: 'foam' },
  unionIcons: { skyPact: 'skyPact' }
}
