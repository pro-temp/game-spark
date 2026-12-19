import { artText } from './copy.js'

// A school keeps its original branch, imprint and weapon. Completing
// a pair adds this move. Its recharge is accelerated by the player's actions.
function art(text,ink,cycle){
  return {...text,ink,color:parseInt(ink.slice(1),16),cycle}
}
export const arts={
  blood: art(artText.blood,'#ff365b',8),
  rage: art(artText.rage,'#ff4d21',7.4),
  surge: art(artText.surge,'#ffde83',8.2),
  sentry: art(artText.sentry,'#4fffd4',8.8),
  seeker: art(artText.seeker,'#ffd34e',7.6),
  hangar: art(artText.hangar,'#67ffc6',8.5),
  ward: art(artText.ward,'#85ebff',8.1),
  pulse: art(artText.pulse,'#ff9e43',7.9),
  ice: art(artText.ice,'#7deaff',8.4),
  fuse: art(artText.fuse,'#ff7732',8.7),
  well: art(artText.well,'#b589ff',8.5),
  burn: art(artText.burn,'#ff6228',7.8),
  traps: art(artText.traps,'#ff9bd6',8.9),
  rampart: art(artText.rampart,'#87ddff',8.5),
  fireline: art(artText.fireline,'#ffad46',8),
  lotus: art(artText.lotus,'#ff489a',8.2),
  elements: art(artText.elements,'#60d8ff',8),
  hunt: art(artText.hunt,'#ffc965',7.4),
  dash: art(artText.dash,'#37ffdd',8.8),
  cut: art(artText.cut,'#ff638c',7.9),
  charge: art(artText.charge,'#ff8348',9),
  rail: art(artText.rail,'#56dfff',7.6),
  volley: art(artText.volley,'#ffb45e',7.3),
  prism: art(artText.prism,'#c090ff',8.1),
  circuit: art(artText.circuit,'#4bcaff',8.4),
  rhythm: art(artText.rhythm,'#ffde76',8)
}
