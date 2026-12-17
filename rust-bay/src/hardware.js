import { Group } from 'three'
import { Shapes } from './shapes.js'

const ink = 0x191d24, gun = 0x41474e, steel = 0x78818a, edge = 0xb4bdc2, ivory = 0xe8e6d9
const blue = 0x205392, blueEdge = 0x4575ab
const sides = [-1,1], quarter = Math.PI/2

function barrel(m, x, y, z, length) {
  const end = z+length
  m.rod(ink,x,y,z,x,y,end,0.087,0.92,14)
  m.rod(steel,x,y,z,x,y,z+length*0.4,0.123,0.81,16)
  for (let i = 0; i < 4; i++) {
    const a = z+0.09*i
    m.rod(gun,x,y,a,x,y,a+0.042,0.135,1,12)
  }
  m.rod(steel,x,y,end-0.24,x,y,end-0.04,0.104,1,14)
  m.rod(gun,x,y,end-0.12,x,y,end,0.119,1,14)
  m.rod(ink,x,y,end,x,y,end+0.014,0.087,1,14)
}

// Each diagonal pair shares a stride. The turret and elevation cradle turn
// independently so the chassis can keep walking while the cannon tracks.
export function walker(material) {
  const root=new Group(),base=new Shapes(),legs=[]
  const armor=0x2f5171, trim=0xf4b94b, coolant=0x6ad6ff, dark=0x223346
  base.loft(armor,[
    [0.802,0.364,0.419,0,ink],[0.901,0.545,0.59],
    [1.062,0.632,0.764],[1.249,0.536,0.674],[1.297,0.459,0.531,0,steel]
  ],8)
  base.tube(ink,0,1.318,0,0.459,0.157,1,18)
  base.tube(steel,0,1.398,0,0.397,0.041,1,20)
  base.tube(trim,0,1.416,0,0.374,0.026,1,18)
  for(const s of sides){
    base.shell(dark,0,1.024,s*0.63,0.672,0.289,0.169)
    for(let j=-2;j<=2;j++)base.box(j?steel:coolant,j*0.112,1.059,s*0.721,0.072,0.181,0.023,0,0,0.235)
    for(const f of sides){
      const a=s*0.507
      base.rod(ink,a*0.67,1.047,0.266*f,a,1.036,0.437*f,0.187)
      base.shell(blue,a,1.117,f*0.263,0.254,0.382,0.58,0,0,-0.277*s)
      base.box(trim,0.483*s,1.319,0.386*f,0.239,0.039,0.087,0,0,-0.277*s)
      const leg=new Shapes(),shin=new Shapes(),boot=new Shapes()
      leg.rod(steel,0,0,0,s*0.308,-0.167,f*0.339,0.128,0.927,10)
      leg.rod(ink,s*0.017,-0.116,0,s*0.267,-0.318,f*0.224,0.074,0.726)
      leg.shell(armor,s*0.179,-0.024,f*0.196,0.288,0.223,0.449,f*0.293,s*f*0.728,s*0.124)
      leg.tube(gun,s*0.313,-0.172,f*0.332,0.168,0.273,1,12,0,0,quarter)
      leg.tube(steel,s*0.453,-0.172,f*0.332,0.129,0.064,1,12,0,0,quarter)
      leg.tube(trim,s*0.487,-0.172,f*0.332,0.071,0.042,1,8,0,0,quarter)
      shin.rod(ink,0,0,0,s*0.076,-0.751,-0.122*f,0.093,0.783,10)
      for(const side of sides){
        shin.rod(edge,0.063*side,-0.088,0.036*f,s*0.083+0.063*side,-0.608,-0.037*f,0.042,0.778,8)
        shin.rod(steel,0.085*side,-0.084,-0.072*f,s*0.061+0.083*side,-0.314,-0.156*f,0.057)
      }
      shin.shell(armor,0.053*s,-0.249,-0.011*f,0.246,0.362,0.207,f*0.188,0,0.099*s)
      shin.box(trim,0.061*s,-0.364,-0.032*f,0.247,0.045,0.212,f*0.188,0,0.099*s)
      shin.rod(gun,0.061*s,-0.527,-0.081*f,s*0.076,-0.772,-0.134*f,0.091,0.921)
      boot.tube(gun,0,0.036,0,0.104,0.24,1,8,0,0,quarter)
      boot.shell(ink,0,-0.039,0,0.295,0.132,0.409)
      for(const sign of sides)boot.box(steel,0.081*sign,0,0.139*f,0.093,0.083,0.242,f*0.409)
      const joint=leg.mesh(root,material),knee=shin.mesh(joint,material),foot=boot.mesh(knee,material)
      joint.position.set(a,1.036,0.437*f)
      knee.position.set(0.313*s,-0.172,0.332*f)
      foot.position.set(0.076*s,-0.751,-0.125*f)
      legs.push({joint,knee,foot,dir:s*f})
    }
  }
  base.mesh(root,material)
  const top=new Shapes(),barrelMount=new Shapes()
  top.loft(dark,[[-0.351,0.31,0.378],[-0.227,0.507,0.533],
    [0.084,0.494,0.594,-0.097,armor],[0.347,0.349,0.401,-0.086,blueEdge]],8)
  top.shell(gun,0,0.006,-0.579,0.683,0.386,0.248)
  for(let j=-2;j<=2;j++)top.box(steel,0.114*j,0.012,-0.712,0.053,0.272,0.036,0,0,0.209)
  top.tube(ink,0,0.358,-0.123,0.276,0.104,1,14)
  top.shell(steel,0,0.479,-0.132,0.406,0.21,0.334)
  top.box(ink,0,0.479,0.046,0.362,0.147,0.042)
  top.box(coolant,0,0.487,0.074,0.286,0.056,0.019)
  for(const s of sides){
    top.rod(ink,s*0.242,0.211,-0.431,s*0.367,0.871,-0.611,0.024,0.443)
    top.ball(s>0?coolant:trim,s*0.367,0.871,-0.611,0.037,0.063,0.037)
    top.tube(gun,s*0.436,0,0,0.251,0.142,1,18,0,0,quarter)
    top.tube(blueEdge,s*0.531,0,0,0.196,0.085,1,12,0,0,quarter)
    top.tube(coolant,s*0.576,0,0,0.119,0.025,1,8,0,0,quarter)
    top.box(trim,s*0.203,0.294,-0.154,0.073,0.127,0.401,0,0,-0.183*s)
    barrelMount.rod(gun,s*0.125,0.038,0.326,s*0.163,0.038,1.076,0.044)
    barrelMount.rod(steel,s*0.145,0.056,0.658,s*0.171,0.053,1.138,0.032)
  }
  barrel(barrelMount,0,0,0.413,0.81)
  for(let j=0;j<4;j++){
    const z=0.84+j*0.083
    barrelMount.rod(j%2?coolant:dark,0,0,z,0,0,z+0.041,0.138,1,12)
  }
  const swivel=top.mesh(root,material)
  swivel.position.y=1.76
  const cannon=barrelMount.mesh(swivel,material)
  return {root,swivel,legs,cannon}
}

export function parachute(){
  const m=new Shapes()
  const orange=0xe15f23,linen=0xe3d1aa
  for(let i=0;i<12;i++){
    const angle=i*Math.PI/6
    m.at(0,0,0,angle)
    m.rod(ink,0,0.994,0.963,0,3.261,1.447,0.014,0.794,5)
    m.rod(linen,0,3.235,1.442,0,3.846,1.108,0.031)
    m.rod(linen,0,3.846,1.103,0,4.11,0.299,0.033)
    m.at(0,0,0,angle+Math.PI/12)
    const color=i%3===0?linen:orange
    m.loft(color,[[3.167,0.393,0.057,1.421],[3.243,0.414,0.119,1.442],
      [3.577,0.382,0.137,1.353],[3.868,0.294,0.149,1.105],
      [4.078,0.167,0.109,0.616],[4.15,0.048,0.042,0.126]],8)
  }
  m.at(0,0,0)
  m.tube(ink,0,4.099,0,0.216,0.081,1,12)
  return m
}

export function container() {
  const m = new Shapes()
  m.box(ivory,0,0.504,0,2.29,0.96,1.812)
  m.box(steel,0,0.091,0,2.32,0.071,1.827)
  m.box(gun,0,0.786,0,2.343,0.079,1.846)
  m.box(0xd6d9d7,0,0.901,0,2.34,0.162,1.842)
  for (const s of sides) {
    m.box(0xa0a6ad,s*1.151,0.447,0,0.028,0.24,0.567)
    m.box(gun,s*1.163,0.471,0,0.045,0.101,0.448)
    m.box(steel,0,0.644,s*0.921,0.361,0.145,0.052)
    m.box(gun,0,0.676,s*0.948,0.24,0.052,0.032)
    m.box(0xf4f4ef,s*0.766,0.481,0,0.096,0.846,1.838)
    m.box(0xe3e4e2,s*0.761,0.992,0,0.085,0.037,1.821)
    for (const q of sides) {
      m.box(steel,s*0.754,0.764,q*0.939,0.166,0.233,0.079)
      m.box(blue,s*0.754,0.779,q*0.989,0.094,0.142,0.046)
      m.box(edge,s*1.061,0.137,q*0.83,0.216,0.213,0.191)
      m.box(0xd4d8da,s*1.119,0.588,q*0.799,0.095,0.599,0.076)
      for (let j = 0; j < 4; j++) m.box(0x666b69,s*1.159,0.594+j*0.039,q*0.583,0.027,0.017,0.234)
    }
  }
  return m
}
