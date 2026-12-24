import { at, line, oval, path, poly, ink, paper } from './draw.js'

const skin = '#46d6af'
const shade = '#23a18d'
const shirt = '#dd3937'

export function alienHead(c, mood, tick, rush) {
  const scowl = mood === 'punch' || rush
  const squint = mood === 'hurt' || mood === 'floor'
  const wave = Math.sin(tick * .16) * 2
  // A single rubber feeler follows the head by a few frames.
  line(c, [-8,-17, -12,-29, -19+wave,-34], ink, 5)
  line(c, [-8,-17, -12,-29, -19+wave,-34], shade, 2)
  oval(c, -20+wave,-34, 5.1,5.4, rush ? '#ed4b2c' : '#f5d14a',ink,1.85)
  path(c,'M-20 -8 L-34 -13 Q-32 -3 -24 2 L-30 5 Q-28 10 -17 10 L-13 1Z',skin)
  path(c,'M-22 1 Q-25 -15 -16 -21 Q-4 -28 12 -23 Q22 -21 24 -8 Q27 5 22 15 Q17 22 3 21 Q-11 23 -17 15 Q-22 11 -22 1Z',skin,ink,2)
  path(c,'M-21 -6 Q-18 13 -4 16 Q12 20 21 14 Q17 22 -1 20 Q-20 22 -21 -6Z',shade,null)
  oval(c,-15,-12,2.7,2.3,shade)
  oval(c,-11,-17,1.6,1.3,shade)
  if (squint) {
    path(c,'M-7 -10 L6 -4 L-5 1 M19 -10 L11 -4 L20 1',null,ink,2.2)
  } else if (tick % 133 < 5 && !scowl) {
    path(c,'M-6 -2 Q10 0 21 -4',null,ink,2)
  } else {
    path(c,'M-8 -5 C-7 -22 20 -22 22 -7 Q24 6 7 6 Q-8 6 -8 -5Z',rush ? '#fbe67a' : paper,ink,1.65)
    oval(c, mood === 'shock' ? 9 : 13, -3, mood === 'shock' ? 1.4 : 2.6, mood === 'shock' ? 1.8 : 3.35,ink)
    if (scowl) path(c,'M-10 -13 Q-4 -21 9 -19 Q22 -18 23 -10 L15 -5 L-11 -13Z',skin,null)
    if (scowl) line(c,[-10,-13, 15,-5, 23,-10],ink,2.5)
  }
  if (mood === 'shock' || mood === 'hurt') {
    path(c,'M-4 13 Q3 5 15 9 L13 17 Q3 19 -4 13Z',ink)
    path(c,'M-1 13 Q5 11 9 17 Q2 17 -1 13Z','#e97074',null)
  } else if (mood === 'floor') {
    path(c,'M-9 11 Q-3 8 5 11 Q11 14 15 10',null,ink,1.7)
    path(c,'M5 12 Q7 25 14 19 L12 12Z','#ec7582')
  } else {
    path(c,'M-9 6 Q-3 12 18 8 Q16 17 6 17 Q-5 17 -9 6Z',paper,ink,1.25)
    path(c,'M-2 10 L-1 14 M6 11 L7 16 M13 10 L13 14',null,ink,.95)
  }
}

function fist(c, x, y, a, size, far, open) {
  at(c,x,y,a,size)
  if (open) {
    path(c,'M-13 5 Q-13 -12 -4 -18 Q2 -22 2 -10 Q13 -21 18 -14 Q21 -10 11 -5 Q23 -9 22 -2 Q23 2 12 4 Q22 7 18 12 Q14 16 2 12 Q-7 15 -13 5Z',skin,ink,1.7)
    path(c,'M-5 -7 Q5 -7 4 1 L-2 7',null,shade,2)
  } else {
    path(c,'M-12 6 Q-17 -2 -10 -11 Q-7 -17 0 -14 Q5 -18 11 -13 Q20 -12 17 -5 Q21 -1 17 3 Q20 9 12 11 L2 12 Q-9 15 -12 6Z',far ? '#36b599' : skin,ink,1.85)
    path(c,'M-12 -2 Q-9 9 4 8 L17 6 Q16 11 7 11 L-2 12 Q-12 13 -12 -2Z',shade,null)
    path(c,'M16 -5 L11 -4 M17 3 L12 3 M-12 2 Q-6 -4 1 -3 Q9 3 1 6 L-5 6',null,ink,1.3)
  }
  c.restore()
}

function arm(c, ax, ay, bx, by, hand, far, open) {
  const [x,y,a,s] = hand
  const bend = by < ay ? -1 : 1
  const color = far ? '#36b599' : skin
  // Twice round the outline keeps elbows and hands joined during a swing.
  line(c,[ax,ay,bx,by,x,y],ink,20)
  line(c,[ax,ay,bx,by,x,y],color,16.3)
  line(c,[ax-1,ay+4*bend,bx-1,by+5*bend,x,y+5*bend],shade,4.4)
  oval(c,ax,ay,8,8,color)
  fist(c,x,y,a,s,far,open)
}

function foot(c, hip, x, y, rot, far) {
  const color = far ? '#249988' : skin
  const mid = (x+hip)/2 + 4
  line(c,[hip,-21,mid,-13+(y+5)*.4,x,y-3],ink,15)
  line(c,[hip,-21,mid,-13+(y+5)*.4,x,y-3],color,11.6)
  at(c,x,y,rot)
  path(c,'M-8 -7 L3 -7 L6 -4 Q17 -4 17 4 L-9 5Z',far ? '#393446' : '#504660')
  path(c,'M-9 1 L16 0 L18 5 L-9 6Z',paper,ink,1.15)
  line(c,[3,-5,0,-2,6,-4],paper,1.3)
  c.restore()
}

// Each key pose defines torso lean, crouch, the two knuckles and the leading boot.
// Positions are measured from the feet in the same units used by the hit boxes.
const ready = [0,0, [-11,-46,-.68,1], [35,-58,-.72,.91]]
const pull = [-.22,6, [-36,-44,-.14,1.08],[24,-56,-.61,.92]]
const forward = [.25,5, [22,-38,-.12,.99],[70,-56,.05,1.13]]
const cross = [.29,5, [74,-53,.11,1.2],[25,-60,-1,.94]]
const overhead = [-.12,1, [1,-103,-1.5,1.16],[29,-98,-1.29,1.06]]
const slam = [.67,15, [55,-13,.48,1.25],[61,-19,.42,1.1]]
const high = [.03,-4, [36,-111,-1.3,1.28],[33,-50,-.2,.97]]
const spread = [.12,4, [-47,-52,2.9,1],[65,-52,.25,1.1]]
const lift = [0,-1, [-25,-100,-1.25,1],[30,-103,-1.7,1]]
const swing = {
  nova: [[.16,14,[9,-55,-.28,1.15],[27,-55,-1,1]],[-.12,-6,[-66,-60,3.33,1.38],[69,-63,-.19,1.34]]],
  jab: [ready,forward], cross: [pull,cross], hook: [pull,[.41,9,[62,-62,-.51,1.29],[14,-39,-1,.94]]],
  head: [pull,[.88,11,[-25,-40,.25,1],[15,-37,-.8,.88]]],
  kick: [ready,[-.36,-1,[-22,-47,-.7,1],[17,-62,-.7,.92],[67,-46,-1.03]]],
  boot: [pull,[-.47,5,[-31,-37,-.38,1],[12,-58,-1,.98],[71,-62,-1.23]]],
  crush: [overhead,slam], stomp: [[-.12,0,[-17,-59,-1,1],[33,-63,-1,1],[28,-35,-.5]], [.47,9,[-22,-38,-.33,1],[45,-50,.13,.93],[32,-5,0]]],
  upper: [[.45,16,[21,-19,.2,1.17],[29,-58,-.75,.88]],high],
  slide: [pull,[-.45,20,[-37,-19,-.4,1],[15,-45,-1,1],[69,-10,-.55]]],
  dash: [pull,[.7,10,[77,-47,-.07,1.22],[53,-42,.1,.93],[-4,-12,.52]]],
  spin: [pull,spread], air: [ready,forward], dive: [pull,[-.15,2,[-29,-59,-1,1],[25,-65,-1,.92],[59,0,-.45]]],
  toss: [lift,[.63,6,[59,-50,.23,1],[57,-56,.16,1]]], dunk: [lift,slam],
  shot: [[-.17,6,[4,-75,-1,1],[29,-83,-1,.9]],[.18,-3,[31,-103,-.9,1],[45,-99,-1,.9]]],
  hold: [lift,lift], grab: [ready,[.29,7,[34,-52,0,1],[36,-55,0,.9]]],
  hurt: [[-.47,4,[-42,-31,1.3,1],[19,-40,.8,.94]],ready],
  floor: [[-.11,3,[-30,-36,1.4,1],[26,-36,1,.92]],ready],
  leap: [[.25,0,[-17,-48,-.3,1],[38,-68,-.9,.9],[16,-19,-.9]],ready],
  win: [ready,[-.15,-4,[-23,-94,-1.72,1.13],[30,-42,-1,.92]]],
}

function mixPose(a, b, t) {
  const lerp = (x,y) => x + (y-x)*t
  const part = (x,y) => x.map((v,i) => lerp(v,y[i]))
  const boot = [15,-5,0]
  return [lerp(a[0],b[0]),lerp(a[1],b[1]),part(a[2],b[2]),part(a[3],b[3]),part(a[4] || boot,b[4] || boot)]
}

function poseOf(f, tick) {
  const bob = Math.sin(tick*.14)*1.7
  const a = f.action
  if (f.down || f.flying) return swing.floor[0]
  if (f.stun) return swing.hurt[0]
  if (f.win) return swing.win[1]
  if (f.ride) {
    if (f.ride.type==='seat') return [-.17,3,[-23,-60,-1,1],[27,-57,-1,.93],[38,-22,-1]]
    return [.29,6,[20,-40,-.55,.91],[38,-44,-.4,.85],[20,-9,-.2]]
  }
  if (a) {
    const [a0, a1] = swing[a.id]
    if (a.id === 'spin') {
      const w = (a.time - a.hit) * .65
      return [.09, 3+Math.sin(w*2)*3, [8-Math.cos(w)*51,-54+Math.sin(w)*9,w,1.1],[9+Math.cos(w)*55,-50-Math.sin(w)*9,-w,1.13]]
    }
    if (a.time < a.hit-1) return a0
    if (a.time === a.hit-1) return mixPose(a0, a1, .38)
    const recovery = a.time - a.hit - 4
    return recovery <= 0 ? a1 : mixPose(a1, ready, Math.min(1,recovery / Math.max(1,a.duration-a.hit-4)))
  }
  if (f.carry) return [0,bob,lift[2],lift[3]]
  if (f.grab) return swing.grab[1]
  if (f.h > 0) return swing.leap[0]
  if (!f.walk) return [.03,bob,[-10,-46+bob,-.75,1],[34,-57-bob,-.95,.94]]
  const k = Math.sin(f.stride)
  return [f.run ? .47 : .16, Math.abs(k)*(f.run ? 6 : 3),
    [2-k*(f.run ? 37 : 22),-39+k*10,-.45+k*.65,1],
    [14+k*(f.run ? 35 : 21),-45-k*10,-.8-k*.76,.94]]
}

export function alien(c, f, tick) {
  const [lean,dy,near,far,boot] = poseOf(f,tick)
  const moving = f.walk && !f.action && !f.stun && !f.down
  const k = moving ? Math.sin(f.stride) : 0
  const lift = moving ? Math.cos(f.stride) : 0
  const reach = f.run ? 29 : 19
  const back = f.ride ? [-12,-5,0] : f.h > 0 ? [-26,-24,1.36] : [moving ? -k*reach : -15, -5-Math.max(0,lift)*13, Math.max(0,lift)*1.1]
  const front = boot || (moving ? [k*reach, -5+Math.min(0,lift)*15, Math.min(0,lift)*-.82] : [15,-5,0])
  foot(c,8,...front,true)
  foot(c,-8,...back,false)
  const dx = lean*25
  const ax = dx+13
  const open = f.carry || f.grab || f.action && ['toss','grab','dunk'].includes(f.action.id)
  arm(c,ax,dy-50,(ax+far[0])/2+6,(dy-47+far[1])/2+9,far,true,open)
  at(c,0,-21+dy*.45,lean,1,1-dy*.012)
  path(c,'M-17 -12 L14 -13 L19 2 L5 6 L0 1 L-5 7 L-19 4Z','#403750',ink,1.9)
  path(c,'M-22 -41 Q-12 -46 2 -42 L17 -41 Q24 -34 18 -20 L16 -7 L-16 -6 Q-24 -23 -22 -41Z',shirt,ink,1.9)
  path(c,'M-17 -13 Q-8 -8 16 -12 L16 -7 L-16 -7Z','#a92c37',null)
  path(c,'M-7 -40 Q-2 -32 13 -40',null,paper,3)
  oval(c,7,-22,6.8,6.8,'#ffdd5a',ink,1.3)
  path(c,'M0 -25 Q-9 -17 8 -22 Q24 -28 14 -27',null,paper,1.8)
  c.restore()
  const mood = f.down ? 'floor' : f.stun ? 'hurt' : f.action ? 'punch' : 'idle'
  at(c,dx*1.85+5,-76+dy+lean*lean*23,lean*.54)
  alienHead(c,mood,tick,f.rush > 0)
  c.restore()
  const nx = dx-13
  arm(c,nx,dy-51,(nx+near[0])/2-8,(dy-43+near[1])/2+(near[1] < -78 ? -3 : 10),near,false,open)
}
