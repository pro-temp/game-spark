import { familyText, schoolText } from './copy.js'

// The three branches are unlocked by AB, AC and BC in combo order.
// Hidden schools use AB to enter, then C for the last upgrade.
export const families = [
  [familyText.sustain, 'blood', 'rage', 'ward', 'pulse'],
  [familyText.movement, 'elements', 'hunt', 'dash', 'cut'],
  [familyText.support, 'surge', 'sentry', 'seeker', 'charge'],
  [familyText.formation, 'rail', 'volley', 'prism', 'traps'],
  [familyText.control, 'ice', 'fuse', 'burn', 'well']
]
export const schools = {
  blood: {
    ...schoolText.blood, id: '01', combo: ['leech', 'crit', 'burst'],
    relic: 'raven', weapon: 'venom'
  },
  elements: {
    ...schoolText.elements, id: '05', combo: ['arc', 'frost', 'crit'],
    relic: 'tempest', weapon: 'storm'
  },
  surge: {
    ...schoolText.surge, id: '09', combo: ['burst', 'flame', 'clock'],
    relic: 'cell', weapon: 'sky'
  },
  sentry: {
    ...schoolText.sentry, id: '10', combo: ['wing', 'beam', 'leech'],
    relic: 'seraph', weapon: 'turret'
  },
  rail: {
    ...schoolText.rail, id: '13', combo: ['rail', 'fan', 'beam'],
    relic: 'overload', weapon: 'prism'
  },
  volley: {
    ...schoolText.volley, id: '14', combo: ['fan', 'arc', 'flame'],
    relic: 'dragon', weapon: 'helix'
  },
  ice: {
    ...schoolText.ice, id: '17', combo: ['frost', 'rail', 'wing'],
    relic: 'glacier', weapon: 'frost'
  },
  fuse: {
    ...schoolText.fuse, id: '18', combo: ['flame', 'wing', 'rage'],
    relic: 'sun', weapon: 'meteor'
  },
  hunt: {
    ...schoolText.hunt, id: '06', combo: ['crit', 'rage', 'beam'],
    relic: 'eye', weapon: 'mark'
  },
  dash: {
    ...schoolText.dash, id: '07', combo: ['clock', 'fan', 'rage'],
    relic: 'gale', weapon: 'bounce'
  },
  rage: {
    ...schoolText.rage, id: '02', combo: ['rage', 'leech', 'arc'],
    relic: 'rebirth', weapon: 'saw'
  },
  well: {
    ...schoolText.well, id: '20', combo: ['beam', 'frost', 'flame'],
    relic: 'abyss', weapon: 'void'
  },
  ward: {
    ...schoolText.ward, id: '03', combo: ['leech', 'frost', 'clock'],
    relic: 'jackal', weapon: 'orbit'
  },
  pulse: {
    ...schoolText.pulse, id: '04', combo: ['clock', 'wing', 'arc'],
    relic: 'lion', weapon: 'tide'
  },
  charge: {
    ...schoolText.charge, id: '12', combo: ['rail', 'rage', 'burst'],
    relic: 'titan', weapon: 'star'
  },
  seeker: {
    ...schoolText.seeker, id: '11', combo: ['wing', 'crit', 'fan'],
    relic: 'hive', weapon: 'swarm'
  },
  burn: {
    ...schoolText.burn, id: '19', combo: ['flame', 'leech', 'rail'],
    relic: 'furnace', weapon: 'solar'
  },
  cut: {
    ...schoolText.cut, id: '08', combo: ['crit', 'rail', 'clock'],
    relic: 'twins', weapon: 'cross'
  },
  traps: {
    ...schoolText.traps, id: '16', combo: ['frost', 'fan', 'burst'],
    relic: 'flower', weapon: 'lotus'
  },
  prism: {
    ...schoolText.prism, id: '15', combo: ['arc', 'beam', 'burst'],
    relic: 'rainbow', weapon: 'spectrum'
  },
  fireline: {
    ...schoolText.fireline, id: 'H1', combo: ['crit', 'flame', 'rail'],
    relic: 'eye', weapon: 'mark', hidden: true, branches: []
  },
  hangar: {
    ...schoolText.hangar, id: 'H2', combo: ['burst', 'wing', 'clock'],
    relic: 'seraph', weapon: 'turret', hidden: true, branches: []
  },
  circuit: {
    ...schoolText.circuit, id: 'H3', combo: ['arc', 'rail', 'beam'],
    relic: 'overload', weapon: 'prism', hidden: true, branches: []
  },
  rampart: {
    ...schoolText.rampart, id: 'H4', combo: ['frost', 'rage', 'leech'],
    relic: 'glacier', weapon: 'frost', hidden: true, branches: []
  },
  rhythm: {
    ...schoolText.rhythm, id: 'H5', combo: ['beam', 'clock', 'arc'],
    relic: 'cell', weapon: 'sky', hidden: true, branches: []
  },
  lotus: {
    ...schoolText.lotus, id: 'H6', combo: ['fan', 'leech', 'frost'],
    relic: 'flower', weapon: 'lotus', hidden: true, branches: []
  }
}
