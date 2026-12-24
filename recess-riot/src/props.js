import { at, line, oval, path, poly, rect, ink, paper } from './draw.js'

export function ball(c, angle) {
  oval(c,0,0,16.6,16.4,'#fbf9ef',ink,1.85)
  at(c,0,0,angle)
  path(c,'M-4 -5 L3 -7 L8 -1 L4 6 L-3 5Z M-15 -7 L-8 -13 L-8 -9 L-14 -4Z M9 -13 L14 -8 L11 -6 L6 -10Z M10 10 L14 4 L16 5 L12 12 L7 14Z M-11 11 L-10 7 L-5 9 L-3 16Z', '#24232a',ink,1.15)
  path(c,'M-10 -10 L-3 -4 M2 -5 L9 -12 M6 -1 L15 6 M6 3 L11 11 M-2 4 L-10 10 M-14 -6 L-11 10',null,ink,1.05)
  c.restore()
}

export function cylinder(c, hot) {
  path(c,'M-14 -7 L-14 1 L14 0 L15 -6Z','#757884')
  path(c,'M-19 -13 Q-21 -9 -14 -5 L13 -5 Q20 -6 20 -15 L19 -42 Q19 -50 8 -53 L-9 -52 Q-20 -49 -20 -40Z',hot ? '#ff7858' : '#dbdbd2',ink,1.75)
  path(c,'M-18 -44 Q-16 -49 -6 -50 L4 -51 L3 -7 L-10 -6 Q-18 -7 -18 -11Z',hot ? '#ffb56c' : '#f8f7ed',null)
  path(c,'M-7 -51 L-7 -60 L7 -61 L8 -51Z','#757780')
  path(c,'M-2 -60 L-2 -65 L-8 -65 L-8 -68 L7 -68 L8 -65 L2 -65 L2 -60Z','#da3d34')
  path(c,'M-15 -53 L-16 -65 L-10 -66 L-10 -56 L9 -56 L10 -66 L16 -66 L15 -53Z','#c1c5c2')
  path(c,'M-20 -36 Q0 -39 19 -36 L20 -15 L-19 -15Z',hot ? '#941e26' : '#ce3933',ink,1.1)
  path(c,'M-2 -35 L9 -26 L0 -16 L-11 -25Z',paper,ink,1)
  path(c,'M-1 -21 Q-8 -22 -5 -28 L-3 -25 L-1 -31 Q6 -23 -1 -21Z','#da3e24',null)
  line(c,[14,-47,15,-41],paper,2)
}

function crate(c) {
  path(c,'M-25 -45 L23 -48 L25 -1 L-24 0Z','#b28052')
  path(c,'M-19 -39 L16 -42 L18 -7 L-18 -6Z','#98613e','#6c402b',1)
  path(c,'M-9 -39 L-8 -6 M4 -40 L5 -6',null,'#624432',1)
  path(c,'M-19 -38 L-11 -39 L17 -15 L17 -7 L10 -8 L-19 -31Z','#c99963','#593d2d',1.2)
  for (const x of [-21,20]) for (const y of [-42,-4]) oval(c,x,y,1.4,1.5,ink)
}

function bin(c) {
  path(c,'M-20 -51 L23 -52 L18 -2 L-16 -1Z','#658388')
  path(c,'M-17 -48 L-7 -47 L-4 -3 L-14 -4Z M2 -47 L11 -47 L10 -6 L4 -6Z','#90aaab',null)
  path(c,'M-23 -48 L-24 -55 L-6 -57 L-6 -62 L7 -62 L8 -58 L24 -56 L25 -49Z','#8ba3a3')
  path(c,'M-21 -31 L-15 -44 L0 -37 L-7 -24Z','#e7cd73','#534e49',1)
  path(c,'M-15 -34 L-13 -33 M-10 -32 L-9 -31 M-14 -30 L-11 -29',null,ink,1.6)
}

export function tyre(c, x, y, s = 1) {
  at(c,x,y,0,s)
  oval(c,0,0,22,22,'#45444b',ink,1.8)
  oval(c,-1,-1,16,16,'#282731',ink,1)
  oval(c,0,0,11,11,'#9ba1a1',ink,1.3)
  for (let i=0;i<6;i++) {
    c.rotate(Math.PI/3)
    oval(c,7,0,2,2,ink)
    line(c,[17,-5,21,-2,17,3],'#26252a',1.3)
  }
  oval(c,0,0,3,3.5,'#5e5c5c',ink,1.2)
  c.restore()
}

export function saucer(c) {
  path(c,'M-53 -12 L-69 7 L-55 8 L-36 -8 M40 -12 L53 7 L65 7 L55 -16','#65647b')
  path(c,'M-68 -19 Q-61 -1 1 -1 Q50 -1 68 -19Z','#666279',ink,1.9)
  path(c,'M-89 -24 Q-85 -40 1 -43 Q80 -41 90 -25 Q82 -12 3 -12 Q-84 -12 -89 -24Z','#b8b5bd',ink,2)
  path(c,'M-86 -26 Q-48 -15 3 -18 Q61 -18 89 -25',null,'#5c566d',2)
  for (let i=-2;i<=2;i++) oval(c,i*32,-23-i*i,5.3,3.2,'#ffe950',ink,1)
  path(c,'M-43 -36 Q-43 -78 -3 -81 Q33 -84 42 -37 Q28 -26 -14 -30 Q-33 -30 -43 -36Z','#71b5ba',ink,1.9)
  path(c,'M-39 -39 Q-16 -30 39 -40 Q29 -58 15 -46 Q4 -63 -8 -45 Q-30 -62 -39 -39Z','#4f737c',null)
  path(c,'M-31 -55 Q-23 -73 -4 -73 L-12 -68 Q-25 -64 -31 -55Z','#d9f1e8',null)
}

export function key(c, x, y, s) {
  at(c,x,y,.52,s)
  path(c,'M-4 -6 L-4 12 L5 12 L5 8 L1 8 L1 5 L6 5 L6 1 L1 0 L1 -7Z','#f8ca3f',ink,1.7)
  oval(c,-1,-9,8,8,'#fbd645',ink,2)
  oval(c,-1,-10,3,3,ink)
  c.restore()
}

export function prop(c, o, tick) {
  switch (o.type) {
    case 'gas': cylinder(c,o.fuse > 0 && tick % 8 < 4); break
    case 'box': crate(c); break
    case 'bin': bin(c); break
    case 'wheel': tyre(c,0,-22); break
    case 'ball': at(c,0,-17); ball(c,o.spin); c.restore(); break
    case 'drink':
      path(c,'M-10 -26 L10 -27 L8 -2 L-9 0Z','#fff9e7')
      path(c,'M-10 -21 L10 -22 L8 -7 L-9 -6Z','#de3d39',null)
      path(c,'M-2 -19 L2 -19 L2 -16 L6 -16 L6 -13 L2 -13 L2 -10 L-2 -10 L-2 -13 L-6 -13 L-6 -16 L-2 -16Z',paper,null)
      path(c,'M-12 -26 L-12 -30 L10 -30 L12 -26Z','#6db7cc')
      line(c,[1,-30,0,-36,6,-39],ink,2)
      break
    case 'nut':
      poly(c,[-8,-9,-4,-16,5,-16,9,-8,5,0,-4,0],'#abb6c3')
      oval(c,0,-8,4,4.4,'#47506d',ink,1)
      break
    case 'chalk':
      path(c,'M-8 -4 L-6 -10 L7 -12 L11 -3 L2 0Z','#f8f3d9',ink,1)
      path(c,'M-6 -8 L4 -4 L3 -1',null,'#aea995',1)
      break
    case 'key': key(c,0,-14,1.4); break
  }
}
