import { cardText, categories } from './copy.js'

// Keys and deal order match BARRAGE-PERKS.md. Term codes drive stacking and expiry.
const terms={
  A01:'stack', A02:'battle', A03:'battle', A04:'battle', A05:'battle', A06:'battle',
  A07:'battle', A08:'battle', A09:'battle', A10:'battle', A11:'three', A12:'turn',
  B01:'stack', B02:'battle', B03:'battle', B04:'battle', B05:'battle', B06:'battle',
  B07:'battle', B08:'battle', B09:'battle', B10:'battle', B11:'battle', B12:'battle',
  C01:'stack', C02:'stack', C03:'battle', C04:'battle', C05:'battle', C06:'battle',
  C07:'battle', C08:'battle', C09:'battle', C10:'battle', C11:'battle', C12:'turn',
  D01:'stack', D02:'battle', D03:'battle', D04:'battle', D05:'battle', D06:'battle',
  D07:'battle', D08:'battle', D09:'battle', D10:'stack', D11:'battle', D12:'battle',
  E01:'stack', E02:'battle', E03:'battle', E04:'battle', E05:'battle', E06:'battle',
  E07:'battle', E08:'battle', E09:'battle', E10:'battle', E11:'battle', E12:'turn',
  F01:'stack', F02:'battle', F03:'battle', F04:'battle', F05:'battle', F06:'battle',
  F07:'battle', F08:'battle', F09:'battle', F10:'battle', F11:'battle', F12:'battle',
  G01:'battle', G02:'battle', G03:'battle', G04:'battle', G05:'battle', G06:'battle',
  G07:'battle', G08:'battle', G09:'battle', G10:'battle', G11:'battle', G12:'battle',
  H01:'battle', H02:'battle', H03:'battle', H04:'battle', H05:'battle', H06:'battle',
  H07:'battle', H08:'battle', H09:'battle', H10:'battle', H11:'turn', H12:'battle',
  I01:'battle', I02:'battle', I03:'battle', I04:'battle', I05:'battle', I06:'battle',
  I07:'next', I08:'battle', I09:'battle', I10:'turn', I11:'battle', I12:'battle',
  J01:'instant', J02:'instant', J03:'three', J04:'hit', J05:'battle', J06:'battle',
  J07:'once', J08:'battle', J09:'instant', J10:'turn', J11:'instant', J12:'five',
  K01:'turn', K02:'battle', K03:'instant', K04:'turn', K05:'once', K06:'once',
  K07:'turn', K08:'battle', K09:'battle', K10:'battle', K11:'turn', K12:'two',
  L01:'battle', L02:'battle', L03:'battle', L04:'battle', L05:'battle', L06:'battle',
  L07:'battle', L08:'battle', L09:'battle', L10:'battle', L11:'battle', L12:'battle'
}
const durations={turn:1,next:1,two:2,three:3,five:5}
export { categories }
export const cards=Object.fromEntries(Object.entries(terms).map(([id,term])=>{
  const group=id.charCodeAt(0)-65
  const n=Number(id.slice(1))
  let ammo=-1
  if(group===5)ammo=n<=6?0:1
  if(group===6)ammo=n<=6?2:3
  if(group===7 && n<=6)ammo=4
  const icon=ammo>=0?[0,1,2,4,7][ammo]:[3,4,8,7,1,0,2,7,3,5,7,8][group]
  const duration=durations[term] || 0
  return [id,{id,...cardText[id],term,category:categories[group],ammo,icon,duration,max:term==='stack'?2:1}]
}))
