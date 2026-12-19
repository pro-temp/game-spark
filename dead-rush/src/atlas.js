import { chapterText, unitText, rivalText, godText } from './copy.js'

export const chapters = [
  {
    ...chapterText.harbor, id: 'harbor', palette: '#F4B271',
    units: [
      { ...unitText.stevedore, id: 'stevedore', from: 1, hp: 1, seconds: 9 },
      { ...unitText.hanger, id: 'hanger', from: 1, hp: 0.7, seconds: 7 },
      { ...unitText.wheel, id: 'wheel', from: 2, hp: 1.2, seconds: 5 },
      { ...unitText.crab, id: 'crab', from: 4, hp: 2.4, seconds: 11 },
      { ...unitText.pelican, id: 'pelican', from: 4, hp: 0.9, seconds: 8 },
      { ...unitText.diver, id: 'diver', from: 5, hp: 1.9, seconds: 10 },
      { ...unitText.wrecker, id: 'wrecker', from: 3 },
      { ...unitText.pylon, id: 'pylon', from: 6 }
    ]
  },
  {
    ...chapterText.metro, id: 'metro', palette: '#76F1DE',
    units: [
      { ...unitText.umbrella, id: 'umbrella', from: 1, hp: 1.2, seconds: 9 },
      { ...unitText.gatekeeper, id: 'gatekeeper', from: 2, hp: 1.6, seconds: 10 },
      { ...unitText.eels, id: 'eels', from: 2, hp: 0.8, seconds: 6 },
      { ...unitText.bat, id: 'bat', from: 4, hp: 0.9, seconds: 6 },
      { ...unitText.luggage, id: 'luggage', from: 5, hp: 1.7, seconds: 10 },
      { ...unitText.reflection, id: 'reflection', from: 5, hp: 1.1, seconds: 8 },
      { ...unitText.ticker, id: 'ticker', from: 3 },
      { ...unitText.newt, id: 'newt', from: 6 }
    ]
  },
  {
    ...chapterText.forge, id: 'forge', palette: '#FF9D55',
    units: [
      { ...unitText.rhino, id: 'rhino', from: 1, hp: 2.5, seconds: 9 },
      { ...unitText.welder, id: 'welder', from: 1, hp: 1.1, seconds: 10 },
      { ...unitText.spinner, id: 'spinner', from: 2, hp: 1, seconds: 8 },
      { ...unitText.mold, id: 'mold', from: 4, hp: 2, seconds: 11 },
      { ...unitText.bucket, id: 'bucket', from: 5, hp: 1.4, seconds: 10 },
      { ...unitText.magnet, id: 'magnet', from: 5, hp: 1.6, seconds: 9 },
      { ...unitText.gantry, id: 'gantry', from: 3 },
      { ...unitText.centipede, id: 'centipede', from: 6 }
    ]
  },
  {
    ...chapterText.astral, id: 'astral', palette: '#C3B3FF',
    units: [
      { ...unitText.stag, id: 'stag', from: 1, hp: 1.3, seconds: 7 },
      { ...unitText.jelly, id: 'jelly', from: 2, hp: 1.8, seconds: 11 },
      { ...unitText.hourglass, id: 'hourglass', from: 2, hp: 1.2, seconds: 9 },
      { ...unitText.binary, id: 'binary', from: 4, hp: 2.1, seconds: 10 },
      { ...unitText.monolith, id: 'monolith', from: 4, hp: 2.3, seconds: 12 },
      { ...unitText.astronomer, id: 'astronomer', from: 5, hp: 1.1, seconds: 11 },
      { ...unitText.lens, id: 'lens', from: 3 },
      { ...unitText.queen, id: 'queen', from: 6 }
    ]
  }
]
export const rivals = [
  { ...rivalText.whale, id: 'whale', accent: '#72E3FF' },
  { ...rivalText.conductor, id: 'conductor', accent: '#FFCE6F' },
  { ...rivalText.smelter, id: 'smelter', accent: '#FF9B5C' },
  { ...rivalText.weaver, id: 'weaver', accent: '#FFA7EA' },
  { ...rivalText.choir, id: 'choir', accent: '#C9F580' },
  { ...rivalText.wolves, id: 'wolves', accent: '#B2CFFF' }
]
export const gods = [
  { ...godText.thunder, id: 'thunder', color: 1477887, hot: 8255743, ink: '#8deaff' },
  { ...godText.volcano, id: 'volcano', color: 16728328, hot: 16757045, ink: '#ffac57' },
  { ...godText.clock, id: 'clock', color: 380330, hot: 16768644, ink: '#90ffdd' },
  { ...godText.mirror, id: 'mirror', color: 10304255, hot: 16741878, ink: '#e8baff' },
  { ...godText.aegis, id: 'aegis', color: 16757038, hot: 16773290, ink: '#ffe090' },
  { ...godText.blades, id: 'blades', color: 16717111, hot: 16760916, ink: '#ff8580' }
]
