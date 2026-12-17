import { Matrix4, Quaternion, Vector3 } from 'three'
import { pose } from './shapes.js'
import { clamp, TAU } from './harbor.js'

const hip = new Matrix4(), knee = new Matrix4()
const shoulder = new Vector3(), elbow = new Vector3(), hand = new Vector3()
const axis = new Vector3(), pole = new Vector3(), segment = new Vector3()
const down = new Vector3(0,-1,0), rotation = new Quaternion(), scale = new Vector3()
const arm = new Matrix4()
const sides = [-1,1]

// A two-bone solve from the shoulder to a point on the recoiling weapon.
// The pole keeps each elbow below and outside the chest during a turn.
function bone(batch, parent, from, to, length, tint) {
  segment.subVectors(to,from)
  scale.set(1,segment.length()/length,1)
  rotation.setFromUnitVectors(down,segment.normalize())
  arm.compose(from,rotation,scale).premultiply(parent)
  batch.set(arm,tint)
}

export function holdWeapon(rig, base, chest, weapon, long, tint) {
  for (const s of sides) {
    shoulder.set(0.208*s,0.511,0.018).applyMatrix4(chest)
    if (long) hand.set(s < 0 ? 0 : 0.017, s < 0 ? -0.099 : -0.05, s < 0 ? 0.342 : 0.586)
    else hand.set(s*0.023,-0.065,s<0 ? 0 : 0.046)
    hand.applyMatrix4(weapon)
    solve(s)
    bone(rig.sleeve,base,shoulder,elbow,0.318,tint)
    bone(rig.cuff,base,elbow,hand,0.313,tint)
    rig.glove.put(base,tint,hand.x,hand.y,hand.z,0,s>0 ? -0.23 : 0.09,s>0 ? 1.27 : 0)
  }
}

function solve(s) {
  axis.subVectors(hand,shoulder)
  const span = axis.length()
  axis.normalize()
  const reach = (span*span + 0.318**2 - 0.324**2) / (2*span)
  pole.set(s*(s < 0 ? 0.85 : 0.29),-1,-0.23)
  pole.addScaledVector(axis,-pole.dot(axis)).normalize()
  elbow.copy(shoulder).addScaledVector(axis,reach)
    .addScaledVector(pole,Math.sqrt(Math.max(0,0.318**2-reach**2)))
}

export function braceWeapon(rig,torso,shield,tint){
  for(const s of sides){
    shoulder.set(0.197*s,0.514,0)
    if(shield)hand.set(0.136*s,0.236,0.351)
    else hand.set(s<0?-0.094:-0.032,s<0?0.409:0.513,s<0?0.283:0.572)
    solve(s)
    bone(rig.upper,torso,shoulder,elbow,0.318,tint)
    bone(rig.lower,torso,elbow,hand,0.372,tint)
  }
}

// Strides are driven by actual travel, including a negative phase when backpedalling.
// The stance foot tracks the ground. The swinging toe clears it before heel strike.
export function legs(rig, parent, height, phase, power, stance, fall, dye, shoe) {
  for (const s of sides) {
    const t = ((phase / TAU + (s > 0 ? 0.5 : 0)) % 1 + 1) % 1
    const swing = Math.max(0,(t-0.44)/0.56)
    const lift = Math.sin(Math.PI*swing)
    const ground = t < 0.44 ? 1 - 2*t/0.44 : -Math.cos(swing*Math.PI)
    const z = s*stance*(1-power) + power*(0.369*ground - 0.115*lift) - fall*s*0.19
    const y = height - 0.092 - power*(0.129*lift + 0.13*lift*(1-swing)) - fall*0.068
    const pitch = Math.atan2(z,y)
    const bend = Math.acos(clamp(Math.hypot(y,z)/0.86,0,1))
    const lean = s*(0.125 - power*0.076 + fall*0.24)
    pose(hip,0.089*s,0,0,0,-pitch-bend,lean).premultiply(parent)
    rig.thigh.set(hip,dye)
    if (rig.pouch) rig.pouch.put(hip,dye,0,0,0,s < 0 ? Math.PI : 0)
    pose(knee,0,-0.43,0,0,bend*2).premultiply(hip)
    rig.shin.set(knee,dye)
    const roll = power*lift*(1.02-1.15*swing) + 0.13*fall
    rig.shoe.put(knee,shoe,0,-0.43,0,0.125*s,pitch-bend+roll,-lean)
  }
}
