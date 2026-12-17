import { Matrix4 } from 'three'
import { Shapes, pose } from './shapes.js'
import { sides } from './harbor.js'

// At a distance the jaw, fingers and clothing seams occupy less than one
// pixel each. Preserve the walking pose while baking the seams into the torso.
const ash=0x7f6054,flesh=0xc59e84,faded=0xb7aa9a,boot=0x372d2b
const jackets=[0xb7aa93,0x5a463f,0xbdbbb0,0x573a35,0x884439,0x4e5b65,
  0xaca18a,0x46393e,0xcabfae,0x615145,0x705449,0x898981]
const spine=new Matrix4(),knee=new Matrix4()

function upper(id) {
  const m=new Shapes(),c=jackets[id],t=id%3
  const hair=[0x594634,0x352323,0x412e24,0x50332a][id%4]
  const skin=id===6||id===9?0x8a644d:flesh
  m.loft(c,[
    [-0.016,0.176,0.138,0,0x504543],[0.092,0.16,0.111],[0.211,t===1?0.128:0.143,0.117],
    [0.396,0.179,0.138,0, c],[0.5,0.193,0.122,0,t===2?c:skin],
    [0.563,0.174,0.106,0.011,t===2?c:skin],[0.605,0.074,0.061,0.023,skin],
    [0.672,0.057,0.071,0.059,ash]
  ],7,0.06)
  m.loft(skin,[
    [0.574,0.042,0.062,0.151,ash],[0.622,0.069,0.083,0.132],
    [0.688,0.089,0.109,0.101],[0.754,0.096,0.112,0.094,id%4?hair:skin],
    [0.814,0.068,0.069,0.092,id%4?hair:skin],[0.829,0.028,0.026,0.091,id%4?hair:skin]
  ],7,0.046)
  m.box(0x472626,0,0.702,0.199,0.12,0.029,0.012)
  m.box(ash,0,0.633,0.209,0.059,0.027,0.016)
  if(t<2)for(const s of sides)m.rod(c,s*0.101,0.421,0.108,s*0.131,0.579,0.013,0.034,0.731,4)
  if(t===1)m.rod(hair,0,0.763,-0.003,0,0.471,-0.108,0.071,0.374,5)
  return m
}

export class Crowd {
  constructor(add,mat) {
    this.torso=jackets.map((_,id)=>add(upper(id),340,mat))
    const arm=new Shapes()
    arm.rod(flesh,0,0.036,0,0,-0.313,0.009,0.072,0.702,6)
    arm.rod(0xbc9180,0,-0.323,0.002,0,-0.568,0.179,0.055,0.677,5)
    arm.rod(ash,0,-0.56,0.174,0,-0.638,0.203,0.043,0.539,5)
    this.arm=add(arm,680,mat)
    this.thigh=add(new Shapes().loft(faded,[[-0.456,0.061,0.072],[-0.17,0.088,0.115],[0.054,0.095,0.107]],6),680,mat)
    const leg=new Shapes()
    leg.loft(faded,[[-0.405,0.05,0.062],[-0.146,0.076,0.089],[0.016,0.058,0.074]],6)
    leg.box(boot,0,-0.417,0.043,0.117,0.116,0.264)
    this.shin=add(leg,680,mat)
  }

  draw(u,time,base,tint,skin,jeans,height){
    const phase=u.phase,beat=Math.sin(phase),power=u.walk
    const sway=beat*0.124+Math.sin(time*3.42+u.id)*0.091
    const tilt=0.22+0.09*Math.sin(u.id*4.73)+0.165*power+sway*0.37
    pose(spine,0,0,0,beat*0.255,tilt,sway*0.73).premultiply(base)
    this.torso[u.skin].set(spine,tint)
    for(const s of sides){
      const swing=s*beat
      const pitch=-0.719-0.437*((u.id+s)%3===0)+swing*power*0.533
      this.arm.put(spine,skin,s*0.197,0.514,0,-s*0.085,pitch,s*(0.22+sway*0.41))
      const step=Math.max(0,-swing)*power
      const stride=s*Math.cos(phase)*0.39*power
      const angle=-stride-0.25*step-0.118
      pose(knee,0.089*s,0,0,0,angle,s*0.092).premultiply(base)
      this.thigh.set(knee,jeans)
      this.shin.put(knee,jeans,0,-0.431,0,0,0.232+0.713*step+0.524*(0.914-height),0)
    }
  }
}
