import { at, line, oval, path, poly, rect, ink, paper } from './draw.js'
import { tyre } from './props.js'

const outfits = {
  cap:    ['#f3c6ae','#e95a37','#32324e','#754831'],
  specs:  ['#efbea4','#f3d444','#3f5066','#682e19'],
  plaits: ['#d59976','#8352ae','#443367','#362945'],
  roller: ['#f0bf98','#419bd7','#423a59','#ba4926'],
  brute:  ['#e9ad8e','#303036','#546478','#242022'],
  slinger:['#e7b79a','#729e55','#365041','#604835'],
  guard:  ['#b77c59','#da5942','#46476d','#1f1e24'],
  boot:   ['#f3c79b','#f4f3df','#3e57ab','#28212e'],
  wing:   ['#d59567','#27b498','#225156','#733d28'],
  keeper: ['#cb9377','#f0ae22','#534664','#43242d'],
  tyre:   ['#f3caaa','#b0404b','#302e40','#d2a348'],
  chief:  ['#f0baa4','#5d65a3','#403048','#35263e'],
  pilot:  ['#d7a17a','#aac4cf','#37384e','#3a2930'],
  marshal:['#d7a17a','#a15eaf','#37384e','#3a2930'],
  forward:['#d79463','#ba353b','#712c39','#4d3027'],
  center: ['#bd7554','#f4e9bc','#96342d','#2c1f28'],
  ram:    ['#ebc6a7','#dd5d2d','#4e365c','#962e2d'],
  pilotRed: ['#d38866','#c63831','#623346','#d84433'],
  pilotBlue:['#f4c18f','#3262be','#24405a','#4270bf'],
  builder:['#edb58e','#e79839','#58597b','#9e512a'],
  scout:  ['#deb88e','#d1b064','#6b7441','#695135'],
  ranger: ['#fad3b0','#8b9d54','#465b42','#724933'],
  archer: ['#c58761','#6d8e55','#534539','#5d4236'],
  kite:   ['#fbe6b4','#527d74','#383045','#419b7c'],
  moon:   ['#fbe6b4','#475bac','#2e2b5c','#6975d4'],
  sun:    ['#fbe6b4','#bf4b32','#702e44','#d65238'],
  drone:  ['#8cadba','#8cadba','#8cadba','#6f607b'],
}

const masked=id=>['sun','moon','kite'].includes(id)
const camping=id=>['scout','ranger','archer'].includes(id)
const shooter=id=>id==='ranger' || id==='archer' || id==='marshal'

function hair(c, id, color) {
  if (masked(id)) {
    path(c,'M-20 12 L-26 -6 L-24 -29 L-13 -21 Q0 -29 15 -24 L24 -28 L23 -7 L19 -5 L13 -11 L10 -5 L-9 -6 L-14 13Z',color,ink,2)
    path(c,'M-18 -6 L-15 -17 L-8 -12 L0 -16 L8 -10 L16 -18 L21 -14 L18 -6 L8 -3 L0 -4Z',paper,ink,1.15)
    if (id==='moon') path(c,'M-8 -25 Q-13 -15 0 -20 Q-5 -12 -12 -17 Q-15 -23 -8 -25Z','#f8da6b',null)
    else oval(c,-6,-21,3.3,3.3,'#ffd25d',ink,1)
    path(c,'M-13 0 L-7 4 L-12 6 M24 1 L20 5 L22 9',null,color,2)
    path(c,'M-15 11 L6 9 L22 8 L18 18 L-4 19Z',color,ink,1.2)
  } else if (camping(id) || id==='builder') {
    path(c,'M-20 1 L-22 -18 L17 -18 L21 -8 L15 -11 L12 -8 L5 -12 L-8 -8 L-16 2Z',color)
    const hat=id==='builder' ? '#f6c249' : id==='archer' ? '#485e41' : '#a88945'
    path(c,'M-18 -13 L-13 -26 Q-9 -30 1 -28 L15 -26 L18 -12 L29 -9 L22 -6 L-24 -9 L-30 -13Z',hat)
    path(c,'M-18 -17 L17 -16 L18 -12 L-19 -13Z','#935036',ink,1)
    if (id!=='builder') path(c,'M-7 -23 L3 -24 L1 -16 L-2 -15Z','#ffe66b',ink,1.15)
    if (id==='archer') path(c,'M-16 -19 L-31 -33 L-21 -30 L-17 -26Z','#eb6640')
  } else if (id==='pilotBlue' || id==='pilotRed' || id==='ram') {
    path(c,'M-20 12 Q-34 -28 -4 -29 Q20 -34 25 -7 L17 -4 L-10 -6 L-12 14Z',color,ink,2)
    path(c,'M-23 -10 L-11 -15 L-17 -16 L2 -24 L-5 -16 L1 -15 L-22 -6Z',paper,null)
    if (id==='ram') path(c,'M16 -17 L28 -20 L31 -15 L33 2 L24 5 L23 -7Z','#ede2b1',ink,1.6)
    else {
      path(c,'M-11 -9 L24 -10 L23 9 L6 9 L3 5 L-11 7Z','#9fced0',ink,1.6)
      line(c,[-8,-1,0,-7,4,-7,-4,0],paper,1.5)
    }
    oval(c,-18,4,4,5,'#847475',ink,1.1)
  } else if (id === 'cap' || id === 'slinger') {
    path(c,'M-19 -10 L-17 4 L-11 -1 L-10 -10 L1 -11 L10 -6 L12 -10 L20 -7 L19 -18Z',color)
    path(c,'M-21 -8 Q-23 -24 -7 -25 Q7 -29 17 -21 L21 -11Z',id === 'cap' ? '#c73225' : '#53713d')
    path(c,'M-24 -11 L18 -14 Q36 -12 30 -8 L-24 -7Z',id === 'cap' ? '#f6593b' : '#a1c961')
    oval(c,-4,-26,3,2,color,ink,1)
    path(c,'M2 -24 L3 -15 L13 -16 L11 -23Z',paper,ink,1.15)
  } else if (id === 'specs') {
    path(c,'M-19 -1 L-23 -16 L-17 -15 L-24 -23 L-12 -21 L-14 -29 L-4 -23 L0 -31 L4 -23 L15 -27 L13 -21 L24 -21 L17 -10 L12 -13 L11 -9 L4 -13 L-8 -11 L-14 -1Z',color)
  } else if (id === 'plaits') {
    path(c,'M-20 -11 Q-28 -21 -36 -17 L-31 -13 L-42 -6 L-26 -5 L-31 1 L-22 0Z M13 -12 Q21 -27 29 -15 L26 -15 L32 -7 L22 -10Z',color)
    path(c,'M-22 -1 Q-28 -28 -5 -24 Q16 -29 21 -10 L17 -6 L14 -11 L11 -6 L3 -8 L3 -12 L-4 -7 L-14 -8 L-13 4Z',color)
    line(c,[-22,-16,-24,-10], '#ef537d',4)
    line(c,[6,-17,13,-13], '#ffe45a',2.65)
  } else if (id === 'roller' || id === 'keeper') {
    path(c,'M-22 4 C-28 -21 -11 -25 0 -25 Q22 -27 23 -6 L-6 -4 L-8 5Z',id === 'roller' ? '#f2ca24' : '#db4e36')
    path(c,'M-20 -9 L22 -12 L23 -7 L-8 -5 L-8 4 L-22 5Z',paper,ink,1.1)
    line(c,[-9,-19,-9,-14,-5,-20],ink,2)
    line(c,[-2,-20,0,-15],ink,2)
    oval(c,-15,0,3,3,'#6b6465',ink,1)
    if (id === 'keeper') path(c,'M-11 2 L-6 16 L19 15 L22 3Z M-10 8 L21 7 M5 4 L6 15 M15 4 L15 14',null,ink,2.2)
  } else if (id === 'brute') {
    path(c,'M-20 2 L-22 -19 Q-20 -25 17 -24 L20 -14 L-8 -11 L-10 1Z',color)
    path(c,'M-18 -16 L-8 -16 M-17 -13 L-12 -13',null,'#826754',1)
  } else if (id === 'wing') {
    path(c,'M-20 2 L-24 -21 L-15 -17 L-15 -29 L-4 -21 L9 -27 L8 -20 L25 -21 L21 -10 L17 -5 L1 -12 L-10 -6 L-15 0Z',color)
    path(c,'M-22 -11 L21 -14 L22 -7 L-21 -4Z','#fbd445')
  } else if (id === 'guard' || id === 'boot' || id==='forward' || id==='center') {
    path(c,'M-21 -1 Q-23 -20 -16 -20 Q-7 -31 0 -24 Q16 -31 22 -15 Q27 -10 18 -7 L12 -11 L11 -8 Q3 -9 -5 -11 L-16 1Z',color)
    path(c,'M-22 -11 L21 -13 L22 -6 L-23 -5Z',id==='boot' ? '#4859b9' : id==='center' ? '#db4034' : '#f8ede1')
  } else if (id === 'tyre') {
    path(c,'M-21 1 L-23 -14 L-13 -22 L5 -31 L3 -24 L16 -27 L13 -19 L26 -16 L11 -8 L-8 -11 L-14 1Z',color)
    path(c,'M-24 -14 L-16 -10 L-7 -16 L21 -17 L22 -6 L8 -4 L3 -8 L-6 -5 L-15 -6 L-23 -10Z','#44344b')
    line(c,[-6,-12,2,-14,1,-11,13,-12],paper,1.1)
  } else {
    path(c,'M-19 1 L-23 -16 L-15 -17 L-24 -30 L-7 -24 L-5 -33 L3 -22 Q21 -26 24 -9 L15 -15 L12 -8 L-6 -14 L-15 5Z',color)
    path(c,'M-22 -8 Q-8 -2 22 -10 L23 -1 Q3 6 -20 1Z','#9864a0',ink,1.3)
  }
}

export function kidHead(c, id, mood, tick) {
  if (id==='drone') {
    path(c,'M-25 -10 L-14 -22 L12 -23 L23 -8 L19 8 L-18 11Z','#8f80ad')
    rect(c,-17,-13,32,16,'#3f3858',ink,1.3)
    oval(c,3,-4,7,7,'#e63e42',ink)
    oval(c,5,-7,2.4,2.4,'#ffff92')
    return
  }
  const [face,,,color] = outfits[id]
  path(c,'M-18 -14 Q-16 -22 12 -19 Q20 -19 20 -12 L21 13 Q14 19 -14 17 Q-21 13 -18 -14Z',face,ink,1.65)
  path(c,'M-16 4 Q-23 1 -22 7 Q-22 13 -15 12',face,ink,1.4)
  hair(c,id,color)
  if (id === 'specs') {
    line(c,[-15,2,16,4],ink,2)
    oval(c,-1,4,8.25,7.6,'#eaf6ee',ink,1.65)
    oval(c,16,3,7.8,7.1,'#eaf6ee',ink,1.65)
    line(c,[-6,4,-3,0],paper,1.65)
  } else if (id === 'chief') {
    path(c,'M-16 3 L-9 3 M-9 0 L5 -1 L5 8 Q-1 12 -8 8Z M5 2 L9 2 M9 -1 L22 -2 L22 7 Q17 11 10 8Z','#e6f3f1',ink,1.7)
    line(c,[-7,5,-3,1,0,1], '#fff',2)
  }
  if (mood === 'hurt' || mood === 'floor') {
    path(c,'M-5 0 L2 5 L-4 8 M20 1 L15 4 L20 7',null,ink,1.9)
    if (mood === 'hurt') {
      path(c,'M-4 8 L-6 19 L-1 17 L0 7 M17 7 L20 17 L18 18 L14 7','#7eddef',null)
      oval(c,-10,21,2,2.5,'#78d7f2')
    }
  } else if (tick % 119 < 4) {
    line(c,[-5,5,0,5],ink,1.4)
    line(c,[15,5,19,5],ink,1.4)
  } else {
    const alert = mood === 'shock' || mood === 'yell'
    if (alert) {
      oval(c,-2,4,4,5,paper,ink,1.15)
      oval(c,16,3,3.7,4.5,paper,ink,1.15)
    }
    oval(c,-1,4,1.12,1.52,ink)
    oval(c,17,4,1.08,1.42,ink)
    if (mood === 'mad' || mood === 'yell') {
      line(c,[-7,0,3,3],ink,1.9)
      line(c,[12,3,21,-1],ink,1.9)
    }
  }
  if (mood === 'hurt' || mood === 'yell' || mood === 'shock') {
    path(c,'M2 10 Q12 6 13 11 L12 18 L0 17Z',ink,ink,1.1)
    path(c,'M2 11 L8 9 L7 12 L2 13Z',paper,null)
    oval(c,7,16,4,1.6,'#e86963')
  } else if (masked(id)) {
    line(c,[3,13,10,12,13,13],paper,1.35)
  } else if (mood === 'smirk') {
    path(c,'M-2 10 Q7 14 15 9 Q13 19 3 17Z',paper,ink,1)
    if (id==='specs') line(c,[2,14,12,13],ink,.95)
    else line(c,[7,13,7,17],ink,1.1)
  } else {
    path(c,mood === 'floor' ? 'M1 12 Q9 10 14 14' : 'M4 13 L12 12',null,ink,1.13)
  }
  if (id==='cap') {
    oval(c,-9,8,.86,.8,'#945546')
    oval(c,-6,6,.9,.8,'#945546')
    oval(c,-5,9,.8,.8,'#945546')
  }
  if (id==='plaits' && mood==='smirk') {
    const r=4+(1+Math.sin(tick*.068))*5
    oval(c,10+r*.84,12,r,r,'#fa98b8','#843c5e',1.2)
    oval(c,10+r*.56,12-r*.5,r*.25,r*.18,paper)
  }
}

function launcher(c,x,y,id,raised) {
  at(c,x,y,raised ? -.45 : -.11)
  if (id==='marshal') {
    path(c,'M-6 4 L-3 -16 L23 -17 L29 -14 L28 -4 L8 -3 L5 8Z','#49b6b7',ink,1.7)
    path(c,'M19 -19 L28 -18 L30 -1 L21 -2Z','#f1ad37')
    oval(c,7,-17,7,6,'#9ce3e2',ink,1.3)
    oval(c,8,-20,3,1.5,paper)
    line(c,[3,-10,13,-11],ink,1.5)
  } else {
    path(c,'M18 -28 Q38 -7 18 13',null,'#563130',5)
    path(c,'M18 -28 Q36 -7 18 13',null,'#cc8544',2)
    line(c,[18,-28,-4,-6,18,13],ink,1.25)
    line(c,[-5,-6,38,-6],ink,3.5)
    line(c,[-5,-6,38,-6],'#efbb51',1.7)
    oval(c,38,-6,3,6,'#ea5635',ink,1.4)
  }
  c.restore()
}

function glove(c, id, x, y, big, face, open) {
  at(c,x,y,0,big ? 1.36 : 1)
  if (open) path(c,'M-4 -3 L1 -8 L2 -3 L8 -4 L4 1 L7 6 L0 5 L-4 8 L-4 3',face,ink,1.2)
  else path(c,'M-5 -3 Q-4 -9 1 -6 Q6 -8 7 -3 L7 3 Q7 7 -2 6 L-5 3Z',id === 'keeper' ? paper : face,ink,1.4)
  if (!open) line(c,[0,-3,3,-1,0,1],ink,1.1)
  c.restore()
}

function leg(c, x, y, a, h, face, pants, roller) {
  line(c,[h,-19,h+4,-10,x,y],ink,10)
  line(c,[h,-19,h+4,-10,x,y],face,7)
  at(c,x,y,a)
  path(c,'M-6 -4 Q2 -6 4 -3 L10 -2 L11 3 L-6 4Z',pants,ink,1.4)
  line(c,[-5,2,9,1],paper,1.2)
  if (roller) {
    oval(c,-3,5,2.5,2.7,'#e83941',ink,1)
    oval(c,7,5,2.5,2.7,'#e83941',ink,1)
  }
  c.restore()
}

export function kid(c, f, tick) {
  const id = f.kind
  const [face,shirt,pants] = outfits[id]
  const big = f.boss || id === 'brute'
  const roller = id === 'roller'
  const wind = f.mode === 'wind'
  const hit = f.mode === 'swing'
  const plant = wind && (f.move==='charge' || f.move==='slide')
  const rush = hit && f.move==='charge'
  const slam = (wind || hit) && f.move==='quake'
  const wheel = wind && f.move==='wheel'
  const stride = f.walk ? f.stride : rush ? f.age*.6 : 0
  const dist = Math.sin(stride)
  const knee = stride ? Math.cos(stride) : 0
  const thrower = id === 'slinger' || id === 'specs' || id === 'chief'
  const out = f.stun || f.flying || f.down
  const vaulted = hit && (f.move==='vault' || f.move==='dashkick')
  const slide = hit && f.move==='slide'
  const shoot = hit && (f.move==='shoot' || vaulted)
  const laugh = f.mode==='laugh'
  const crouch = plant || rush || (slam && hit)
  const lean = out ? -.28 : crouch ? .74 : slide ? -.6 : hit ? .53 : wind ? -.26 : f.walk ? .18 : .01
  const reach = f.walk || rush ? 14*dist : crouch ? 14 : 8
  const bob = Math.sin(tick*.13) + Math.abs(dist)*2 + (laugh ? Math.sin(tick*.44)*1.8 : 0)
  const squish = crouch ? 10 : slam ? -3 : wind ? 6 : hit ? 3 : bob
  const mood = f.down ? 'floor' : f.flying || f.stun || f.mode==='cry' ? 'hurt' :
    f.held || f.mode==='flee' ? 'shock' : wind || hit ? 'yell' :
      laugh || f.local && f.mode!=='hide' ? 'smirk' : f.local ? 'idle' : 'mad'
  if (masked(id)) {
    at(c,-12,-41,.17*Math.sin(tick*.19))
    path(c,'M2 -8 Q-27 7 -55 -13 L-44 0 L-51 4 Q-22 11 2 -3 L-19 14 L1 8Z',outfits[id][3],ink,1.4)
    c.restore()
  }
  if (vaulted) c.rotate(-.3)
  if (roller) c.translate(0,-3)
  if (slide) c.translate(0,8)
  leg(c, slide || shoot ? 39 : reach,shoot ? -21 : -4+Math.min(0,knee)*9,slide || shoot ? -.94 : Math.max(0,-knee)*.7,7,face,pants,roller)
  leg(c,-reach,-4-Math.max(0,knee)*10,knee*.55,-7,face,pants,roller)
  const flail = out || f.held
  const point = laugh && id==='cap'
  let far = [22+dist*13,-27-6*dist]
  if (flail) far=[26,-50+9*Math.sin(tick*.5)]
  else if (f.mode==='cheer' || f.seat) far=[29,-53]
  else if (point) far=[44,-36+Math.sin(tick*.15)*4]
  else if (slam) far=wind ? [17,-80] : [39,-8]
  else if (plant) far=[36,-9]
  else if (hit) far=[44,-33]
  line(c,[10,-36,far[0],far[1]],ink,8)
  line(c,[10,-36,far[0],far[1]],face,5.25)
  glove(c,id,...far,big,face,flail)
  if (id==='marshal' && !out) launcher(c,...far,id,wind)
  if (point) {
    line(c,[46,far[1]-2,57,far[1]-4],ink,5)
    line(c,[45,far[1]-2,57,far[1]-4],face,2.5)
  }
  at(c,0,-15+squish*.4,lean, big ? 1.26 : 1, 1-squish*.016)
  path(c,'M-15 -7 L12 -8 L15 3 L5 6 L0 1 L-5 7 L-15 6Z',pants)
  path(c,'M-15 -29 L9 -29 L17 -25 L19 -14 L14 -13 L15 -1 L-16 0 L-14 -14 L-20 -16 L-20 -26Z',shirt,ink,1.7)
  if (id === 'brute') {
    path(c,'M-4 -21 L11 -22 L10 -9 L4 -5 L-3 -8Z',paper,ink,1.2)
    path(c,'M0 -13 L0 -18 L7 -14 L4 -10Z',ink,null)
  } else if (masked(id)) {
    path(c,'M-13 -26 L13 -10 L12 -4 L-15 -20Z M10 -24 L-6 -6 L-12 -7 L4 -24Z',paper,null)
    path(c,'M-14 -10 L16 -11 L16 -5 L-16 -4Z','#f6bc4f',ink,1.2)
  } else if (camping(id)) {
    path(c,'M-13 -25 L5 -14 L13 -25 L7 -11 L11 -5 L2 -11 L-5 -7 L-1 -14Z','#bc4a39',ink,1.1)
    rect(c,-13,-13,6,7,'#dcc665',ink,1)
  } else if (id==='marshal') {
    path(c,'M-15 -25 L14 -6 M12 -24 L-14 -7',null,'#654354',4)
    oval(c,0,-13,5,5,'#f6bc4f',ink,1)
  } else if (id==='wing') {
    path(c,'M-15 -28 L-1 -18 L13 -27 L15 -22 L-1 -11 L-16 -21Z M-16 -6 L15 -7 L15 -4 L-16 -2Z',paper,null)
    oval(c,7,-11,2.6,2.6,'#fbd445',ink,.85)
  } else if (['guard','boot','keeper','forward','center'].includes(id)) {
    path(c,'M-14 -25 L-12 -19 L-9 -23 M-9 -27 L-7 -3 M10 -27 L11 -4',null,id === 'boot' ? pants : paper,3)
    path(c,'M-4 -21 L8 -21 L7 -16 L3 -11 L0 -12 L4 -18 L-4 -18Z',pants,null)
  } else if (id === 'roller' || id === 'tyre') {
    path(c,'M-10 -23 L5 -24 L0 -17 L12 -16 L-3 -6 L-1 -13 L-11 -14Z','#fff07a',ink,1.15)
  } else if (id === 'chief' || id === 'slinger') {
    path(c,'M-12 -25 L15 -10 L13 -5 L-15 -20Z','#826146',ink,1.1)
    path(c,'M5 -15 L11 -13 L10 -7 L3 -9Z','#f8c756',ink,1.1)
  } else if (id==='specs') {
    path(c,'M-14 -26 L-28 -23 L-26 -1 L-13 -3Z','#bc5738',ink,1.5)
    path(c,'M-9 -26 L-7 -9 L-15 -9 L-16 1 L15 -1 L13 -10 L11 -10 L12 -25 L8 -25 L7 -12 L-2 -11 L-4 -26Z','#456291',ink,1.2)
    oval(c,2,-8,2,2,'#e6c470')
  } else if (id==='plaits') {
    path(c,'M-9 -24 Q2 -13 12 -23 L3 -15 L-4 -16Z M-13 -5 L12 -7 L12 -4 L-13 -2Z',paper,null)
    path(c,'M1 -11 L3 -15 L5 -11 L10 -12 L6 -8 L7 -4 L2 -7 L-2 -4 L-2 -9 L-6 -11Z','#ffc542',null)
  } else {
    path(c,'M-16 -12 L15 -14 L15 -9 L-16 -7Z',paper,null)
    oval(c,5,-16,4.5,5,pants,ink,.85)
  }
  at(c,3,-41,lean*-.6 + (wind ? -.18 : laugh ? Math.sin(tick*.15)*.105 : 0), big ? .88 : 1,1)
  kidHead(c,id,mood,tick)
  c.restore()
  c.restore()
  const idle = id==='cap' ? [-11,-26] : id==='plaits' ? [-15,-24] : [-4,-41]
  let hand = laugh ? idle : [-14-11*dist,-20+6*dist]
  let elbow = [-21,-23]
  if (flail) hand=[-25,-46-10*Math.sin(tick*.5)]
  else if (f.mode==='cheer' || f.seat) hand=[-24,-54]
  else if (f.mode==='cry' || f.mode==='hide') hand=[-1,-51]
  else if (shooter(id) && !vaulted) {
    hand=hit ? [31,-38] : wind ? [11,-36] : [3,-18]
    elbow=[-7,-21]
  }
  else if (slam) {
    hand=wind ? [-25,-84] : [30,-5]
    elbow=wind ? [-39,-60] : [4,-8]
  } else if (plant || rush) {
    hand=[-31,-27+(plant ? Math.sin(tick*.73)*2 : 9*dist)]
    elbow=[-14,-17]
  } else if (wind) {
    hand=[-30,thrower || wheel ? -62 : -39]
    elbow=[-23,-37]
  } else if (hit) {
    hand=[49,-39]
    elbow=[16,-23]
  }
  if (wheel) tyre(c,-36,-75,.76)
  const arm = [-11+lean*17,-33+squish,...elbow,...hand]
  line(c,arm,ink,big ? 12 : 8.2)
  line(c,arm,face,big ? 9 : 5.4)
  glove(c,id,...hand,big,face,flail)
  if (shooter(id) && !out && !f.held && !vaulted) launcher(c,...hand,id,!hit && !wind)
  if (thrower && wind && !slam) {
    at(c,hand[0],hand[1]-10,.3)
    path(c,'M-8 -1 L-4 -8 L6 -7 L9 3 L2 7 L-7 5Z',paper,ink,1.3)
    line(c,[-5,-3,2,2,4,-4],'#968780',1)
    c.restore()
  }
  if (id === 'guard' && !hit && !out && !f.held) {
    at(c,22,-31,wind ? -.24 : .1)
    path(c,'M-15 -24 L14 -22 L17 18 L-12 24Z','#a4b3ba',ink,2)
    path(c,'M-11 -16 L11 -17 L10 -5 L-12 -4Z','#454758')
    path(c,'M-10 6 L14 2 L15 9 L-10 14Z','#d6bb47',null)
    line(c,[-4,6,1,12,5,4,8,10],ink,2)
    c.restore()
  }
}
