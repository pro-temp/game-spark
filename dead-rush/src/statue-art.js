import warden from '../assets/warden.webp'
import reaper from '../assets/reaper.webp'
import winds from '../assets/statues-lion-wind.webp'
import winter from '../assets/statues-frost-jackal.webp'
import relics from '../assets/statues-raven-cyclops.webp'
import crown from '../assets/statues-sun-void.webp'
import wings from '../assets/statues-dragon-seraph.webp'

import forge from '../assets/statues-forge.webp'

// Shared between the gallery and WebGL. A negative scale mirrors a head so
// the gaze stays pointed down the bridge even when it moves to the other pier.
export const sheets=[warden,reaper,winds,winter,relics,crown,wings,forge]
export const plates={
  warden:[0,0,1],reaper:[1,0,1],
  lion:[2,0,.5],gale:[2,.5,.5],
  glacier:[3,0,.5],jackal:[3,.5,.5],
  raven:[4,0,.5],eye:[4,.5,.5],
  sun:[5,0,.5],abyss:[5,.5,.5],
  dragon:[6,0,.5],seraph:[6,.5,.5],
  hive:[7,0,1/3,.5,.5],furnace:[7,1/3,1/3,.5,.5],twins:[7,2/3,1/3,.5,.5],
  flower:[7,0,1/3,0,.5],titan:[7,1/3,1/3,0,.5],rainbow:[7,2/3,1/3,0,.5]
}
export function plate(key,slot) {
  const [sheet,start,width,y=0,h=1]=plates[key]
  const leftFacing=key==='reaper'||key==='eye'||key==='abyss'||key==='seraph'
  const flip=leftFacing!==Boolean(slot)
  return [sheet,flip?start+width:start,flip?-width:width,y,h]
}
