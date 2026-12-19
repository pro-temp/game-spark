import { weaponText } from './copy.js'

function profile(text, color, delay, sound, pitch=1) {
  return {...text,color,delay,sound,pitch}
}
export const arsenal={
  base:profile(weaponText.base,'#ffb633',0,'shot'),
  star:profile(weaponText.star,'#ff7621',.78,'star'),
  prism:profile(weaponText.prism,'#43f5ff',.78,'prism'),
  storm:profile(weaponText.storm,'#92aaff',.55,'storm'),
  void:profile(weaponText.void,'#ea72ff',1.51,'void'),
  frost:profile(weaponText.frost,'#92fffa',1.31,'frost'),
  swarm:profile(weaponText.swarm,'#ffce4b',1.08,'swarm'),
  saw:profile(weaponText.saw,'#ff8933',1.13,'saw'),
  solar:profile(weaponText.solar,'#ff5317',.83,'solar'),
  tide:profile(weaponText.tide,'#37b7ff',1.38,'star',.76),
  meteor:profile(weaponText.meteor,'#ff703e',1.44,'solar',.74),
  helix:profile(weaponText.helix,'#46ffae',.92,'prism',.73),
  venom:profile(weaponText.venom,'#b7fb39',1.84,'void',.79),
  orbit:profile(weaponText.orbit,'#ffc048',1.79,'saw',1.32),
  bounce:profile(weaponText.bounce,'#ff50bb',.71,'frost',1.38),
  turret:profile(weaponText.turret,'#87ffa3',2.2,'swarm',.79),
  cross:profile(weaponText.cross,'#ffa2e4',1.05,'saw',.74),
  lotus:profile(weaponText.lotus,'#ff6193',1.22,'frost',.82),
  mark:profile(weaponText.mark,'#ff3935',1.21,'star',1.36),
  sky:profile(weaponText.sky,'#fff09a',1.32,'storm',.7),
  spectrum:profile(weaponText.spectrum,'#67fff6',1.46,'prism',1.34)
}
export const weapons=Object.keys(arsenal).filter(t=>t!=='base')
