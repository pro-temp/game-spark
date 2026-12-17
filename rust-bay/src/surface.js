import {
  Color, DataTexture, LinearFilter, LinearMipmapLinearFilter, MeshPhongMaterial, RepeatWrapping
} from 'three'
import { clamp, randomStream } from './harbor.js'

const size = 512
const cache = new Map()
const settings = {
  steel:  {scale:1.15, contrast:0.78, rust:0.63, bump:0.006,  spec:0x424243, shine:37},
  wall:   {scale:0.62, contrast:1.21, rust:0.91, bump:0.012,  spec:0x25251e, shine:19},
  cloth:  {scale:2.73, contrast:0.76, rust:0.14, bump:0.0015, spec:0x282a31, shine:21},
  rotten: {scale:2.11, contrast:1.53, rust:0.74, bump:0.0027, spec:0x221f1a, shine:13},
  giant:  {scale:2.42, contrast:1.73, rust:0.81, bump:0.007,  spec:0x44392c, shine:23}
}

// Seamless, seeded grain in object space. A coarse stain and a fine broken edge
// use different frequencies so a close-up reveals small pits inside the patina.
function layer(rng,w,h) {
  const grid = Float32Array.from({length:w*h},() => rng()-0.5)
  return (x,y) => {
    const u=x*w/size, v=y*h/size
    const i=Math.floor(u), j=Math.floor(v)
    const a=u-i, b=v-j, next=(i+1)%w, row=j*w, below=((j+1)%h)*w
    return ((1-a)*grid[row+i]+a*grid[row+next])*(1-b) +
      ((1-a)*grid[below+i]+a*grid[below+next])*b
  }
}

function surface(type) {
  if (cache.has(type)) return cache.get(type)
  const {scale,contrast,rust} = settings[type]
  const rng = randomStream(87413)
  const metal = type === 'wall' || type === 'steel'
  const coarse = layer(rng,11,8), blotch = layer(rng,37,22)
  const grain = layer(rng,163,135), line = layer(rng,302,metal ? 9 : 126)
  const texels = new Uint8ClampedArray(size*size*4)
  for (let y=0; y<size; y++) {
    for (let x=0; x<size; x++) {
      const i = (y*size+x)*4
      const speck = rng()-0.5, cloud = coarse(x,y), fleck = grain(x,y)
      const wear = 0.47*cloud+0.52*blotch(x,y)+0.36*fleck+0.34*line(x,y)+0.29*speck
      const stain = clamp((-wear-0.16)*4.32,0,1)*rust
      const value = 199+contrast*(wear*170+speck*75+fleck*81)
      texels[i] = value*(1-0.19*stain)
      texels[i+1] = value*(1-0.72*stain)
      texels[i+2] = value*(1-0.84*stain)
      texels[i+3] = 255
    }
  }
  const map = new DataTexture(new Uint8Array(texels.buffer),size,size)
  map.wrapS = map.wrapT = RepeatWrapping
  map.magFilter = LinearFilter
  map.minFilter = LinearMipmapLinearFilter
  map.repeat.setScalar(scale)
  map.generateMipmaps = true
  map.needsUpdate = true
  cache.set(type,map)
  return map
}

export function paint(type = 'steel') {
  const map = surface(type)
  const {bump,spec,shine} = settings[type]
  return new MeshPhongMaterial({
    color:new Color(1.36,1.36,1.36), vertexColors:true, map,
    bumpMap:map, bumpScale:bump, specular:spec, shininess:shine
  })
}
