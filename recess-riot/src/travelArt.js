import { at,line,oval,path,poly,rect,text,ink,paper } from './draw.js'
import { tyre } from './props.js'
import { alienHead } from './alien.js'
import { hud } from './copy.js'

function dad(c,t) {
  path(c,'M-24 36 Q-33 14 -8 9 L18 9 Q30 15 31 38Z','#536e9b',ink,1.8)
  path(c,'M-21 24 L17 28 M-7 18 L-8 36 M6 18 L8 36',null,'#95b5cb',2)
  alienHead(c,'idle',t,false)
  path(c,'M-23 -16 L-23 -26 Q-8 -35 4 -27 L16 -27 L19 -19 L30 -17 L31 -13Z','#b04b38',ink,1.7)
  line(c,[-20,-20,16,-20],'#e4bc63',3)
  path(c,'M8 6 Q15 2 21 8 L29 8 Q27 16 10 11 Q-1 19 -12 7 Q-8 12 -2 6 Q3 3 8 6Z','#493644',ink,1.35)
  line(c,[-20,-9,-8,-8],ink,2)
  oval(c,7,-6,17,12,null,ink,2)
}

export function schoolBus(c,x,y,dir,t,passenger=false) {
  at(c,x,y,0,dir,1)
  const wobble=Math.sin(t*.33)*1.8
  oval(c,-3,4,133,15,'#2d203b45')
  at(c,0,-2+wobble,-.025)
  // A family camper with a saucer on the luggage rack.
  path(c,'M-114 -112 L-117 -129 L16 -130 L17 -117 M-65 -130 L-66 -113 M-110 -116 L14 -117',null,'#444053',4)
  path(c,'M-98 -135 Q-87 -164 -57 -163 Q-35 -165 -26 -138Z','#8dd4d1',ink,2)
  path(c,'M-116 -138 Q-35 -155 -2 -135 L-20 -128 L-98 -128Z','#a4acb8',ink,2)
  for (let j=-86;j<-19;j+=19) oval(c,j,-136,4,2.9,'#ffcf55',ink,1)
  path(c,'M-137 -15 L-137 -102 Q-136 -123 -102 -120 L76 -118 Q99 -114 102 -90 L114 -64 L135 -55 L141 -15Z','#eab23e',ink,2.8)
  path(c,'M-136 -38 L138 -36 L140 -21 L-135 -23Z','#bb593b','#5f3c32',1.4)
  path(c,'M24 -105 L78 -104 Q87 -104 90 -89 L98 -62 L22 -63Z M-120 -108 L-65 -107 L-64 -66 L-121 -66Z M-55 -106 L9 -105 L9 -64 L-56 -65Z','#6299a8','#38313a',2.4)
  path(c,'M-107 -102 L-88 -102 L-115 -78 L-115 -94Z M-49 -100 L-30 -100 L-47 -79Z','#b2dace',null)
  at(c,60,-85,.05,1.15)
  dad(c,t)
  c.restore()
  if (passenger) {
    at(c,-22,-84,-.07,.88)
    alienHead(c,'idle',t+44,false)
    c.restore()
  }
  path(c,'M-58 -65 L98 -62 L95 -32 L-57 -34Z','#efb73c',null)
  line(c,[10,-106,9,-23],ink,1.7)
  rect(c,20,-54,12,4,'#686272',ink)
  rect(c,-94,-61,83,26,'#ffda6a','#984a35',1.3)
  text(c,hud.signs.van,-52,-47,17,'#833e35')
  path(c,'M104 -51 L138 -53 L143 -40 L102 -39Z','#feeda0',ink,2)
  path(c,'M-147 -30 L-115 -30 L-118 -14 L-148 -13Z M114 -28 L148 -32 L152 -15 L111 -12Z','#9a99a8',ink,2)
  path(c,'M-137 -60 L-124 -57 L-126 -42 L-137 -43Z','#d03937',ink,1.7)
  c.restore()
  for(const xx of [-85,79]) {
    at(c,xx,-20,x*.033)
    tyre(c,0,0,1.21)
    c.restore()
  }
  c.restore()
}

export function quad(c,tint,spin,front,boost=false) {
  const color=tint==='red' ? '#d95740' : tint==='blue' ? '#4b80cc' : '#efb333'
  if (!front) {
    if (boost) {
      path(c,'M-33 -26 L-82 -36 L-65 -23 L-95 -15 L-37 -15Z','#fb722b',ink,1.4)
      path(c,'M-39 -24 L-69 -24 L-46 -17Z','#fff48d',null)
    }
    tyre(c,-24,-26,.67)
    tyre(c,41,-24,.67)
    path(c,'M-43 -40 L-23 -41 L-18 -32 L14 -30 L23 -46 L45 -40 L41 -13 L-36 -15Z','#393445',ink,1.9)
    path(c,'M16 -30 L26 -52 L17 -58 L34 -55',null,ink,3)
    path(c,'M-43 -30 L-56 -32 L-59 -27 L-41 -19Z','#8e8b99',ink,1.65)
    return
  }
  path(c,'M-43 -23 L-29 -31 L-9 -29 L-1 -22 L18 -24 L27 -41 L44 -43 L53 -17 L26 -9 L-40 -9Z',color,ink,2)
  path(c,'M-14 -24 L14 -21 L9 -10 L-15 -9Z','#564e5a','#37323f')
  line(c,[-10,-20,8,-19,-8,-15,7,-14],'#968885',2)
  path(c,'M31 -39 L48 -37 L49 -29 L35 -30Z','#ffefaa',ink,1.25)
  for (const x of [-33,31]) {
    at(c,x,-14,spin)
    tyre(c,0,0,.82)
    c.restore()
    at(c,x,-14)
    path(c,'M-24 0 Q-21 -23 2 -23 Q20 -22 24 -8 L19 -7 Q8 -23 -9 -14 L-18 -2Z',color,ink,1.55)
    c.restore()
  }
}

export function taxi(c,lane,t) {
  const van=lane.style===2
  const color=['#e9af38','#448f9b','#db6542'][lane.style]
  at(c,lane.x,lane.y,0,lane.dir,1)
  oval(c,0,0,79,11,'#211a2f5c')
  path(c,'M56 -37 L149 -47 L162 -13 L65 -24Z','#ffea884d',null)
  at(c,0,Math.sin(t*.4),.01)
  if (van) {
    path(c,'M-74 -14 L-74 -73 L42 -73 Q54 -72 56 -64 L69 -46 L76 -42 L75 -14Z',color,ink,2)
    path(c,'M21 -66 L42 -66 L55 -46 L22 -46Z M-66 -67 L9 -65 L10 -42 L-65 -43Z','#789aa4',ink,1.6)
    line(c,[-42,-66,-43,-43,-16,-43,-16,-65],ink,1.8)
  } else {
    path(c,'M-74 -12 L-74 -34 L-52 -42 L-31 -64 L22 -64 L44 -40 L70 -34 L78 -29 L77 -11Z',color,ink,2.2)
    path(c,'M-42 -41 L-26 -59 L-9 -59 L-9 -41Z M-3 -59 L18 -59 L37 -42 L-3 -42Z','#7e929d',ink,1.45)
    path(c,'M1 -57 L15 -57 L9 -45 L3 -45Z','#b6cfd1',null)
    if (lane.style===0) {
      path(c,'M-16 -65 L-12 -73 L4 -74 L7 -65Z','#ffda61',ink,1.65)
      for(let i=0;i<7;i++) rect(c,-26+i*8,-36+i%2*5,8,5,'#443742')
    }
  }
  rect(c,61,-34,14,9,paper,ink,1.2)
  rect(c,-73,-34,12,9,'#c92d39',ink,1.25)
  line(c,[57,-14,79,-16],ink,5)
  c.restore()
  for (const x of [-46,45]) {
    at(c,x,-12,lane.x*.08)
    tyre(c,0,0,.73)
    c.restore()
  }
  c.restore()
}
