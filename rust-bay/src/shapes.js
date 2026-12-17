import {
  BoxGeometry, BufferGeometry, Color, CylinderGeometry, DodecahedronGeometry,
  DynamicDrawUsage, Euler, Float32BufferAttribute, InstancedMesh, Matrix3, Matrix4,
  Mesh, Quaternion, SphereGeometry, Vector3
} from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

const position = new Vector3(), size = new Vector3(), rotation = new Quaternion(), angles = new Euler()
const up = new Vector3(0, 1, 0)
const normalMatrix = new Matrix3(), point = new Vector3(), normal = new Vector3()
const rgba = new Color()
const cube = new BoxGeometry()
const rounded = new RoundedBoxGeometry(1, 1, 1, 1, 0.16)
const lump = new DodecahedronGeometry(0.5)
const sphere = new SphereGeometry(0.5, 10, 7)
const tubes = new Map()
const fabricColor = new Color()

function cylinder(top, n) {
  const key = top + ':' + n
  if (!tubes.has(key)) tubes.set(key, new CylinderGeometry(top, 1, 1, n))
  return tubes.get(key)
}


// Bake rigid parts into one indexed mesh, preserving surface normals and vertex colours.
export class Shapes {
  constructor() {
    this.xyz = []
    this.rgb = []
    this.normals = []
    this.indices = []
    this.frame = new Matrix4()
    this.local = new Matrix4()
  }

  at(x, y, z, yaw = 0, pitch = 0, roll = 0, scale = 1) {
    rotation.setFromEuler(angles.set(pitch, yaw, roll, 'YXZ'))
    this.frame.compose(position.set(x, y, z), rotation, size.setScalar(scale))
    return this
  }

  append(geometry, color) {
    const start = this.xyz.length / 3
    const transform = this.local.premultiply(this.frame)
    normalMatrix.getNormalMatrix(transform)
    rgba.set(color)
    const { position: p, normal: n, color: dye } = geometry.attributes
    for (let i = 0; i < p.count; i++) {
      point.fromBufferAttribute(p, i).applyMatrix4(transform)
      normal.fromBufferAttribute(n, i).applyNormalMatrix(normalMatrix)
      this.xyz.push(point.x, point.y, point.z)
      this.normals.push(normal.x, normal.y, normal.z)
      if (dye) this.rgb.push(dye.getX(i), dye.getY(i), dye.getZ(i))
      else {
        const light = 0.89 + 0.16 * (p.getY(i) + 0.5)
        this.rgb.push(rgba.r * light, rgba.g * light, rgba.b * light)
      }
    }
    const index = geometry.index
    if (index) {
      for (let i = 0; i < index.count; i++) this.indices.push(start + index.getX(i))
    } else {
      for (let i = 0; i < p.count; i++) this.indices.push(start + i)
    }
    return this
  }

  add(shape, color, x, y, z, w, h, d, rx = 0, ry = 0, rz = 0) {
    rotation.setFromEuler(angles.set(rx, ry, rz, 'YXZ'))
    this.local.compose(position.set(x, y, z), rotation, size.set(w, h, d))
    return this.append(shape, color)
  }

  box(...args) { return this.add(cube, ...args) }
  shell(...args) { return this.add(rounded, ...args) }
  rock(...args) { return this.add(lump, ...args) }
  ball(...args) { return this.add(sphere, ...args) }

  tube(color, x, y, z, r, h, top = 1, n = 10, rx = 0, ry = 0, rz = 0) {
    return this.add(cylinder(top, n), color, x, y, z, r, h, r, rx, ry, rz)
  }

  rod(color, x, y, z, xx, yy, zz, r, top = 1, n = 7) {
    const len = point.set(xx - x, yy - y, zz - z).length()
    rotation.setFromUnitVectors(up, point.normalize())
    position.set((x + xx) / 2, (y + yy) / 2, (z + zz) / 2)
    this.local.compose(position, rotation, size.set(r, len, r))
    return this.append(cylinder(top, n), color)
  }

  // Cross sections run bottom to top. Each ring is [y, half-width, depth, z, colour, x].
  // Sharing vertices along the seams keeps the normal smooth over muscle and cloth.
  loft(color, rings, sides = 10, crease = 0) {
    const xyz = [], colors = [], index = []
    for (let i = 0; i < rings.length; i++) {
      const [y, w, d, z = 0, c = color, x = 0] = rings[i]
      fabricColor.set(c)
      for (let j = 0; j < sides; j++) {
        const a = j * Math.PI * 2 / sides
        const wrinkle = Math.sin(i * 4.73 + 3 * a) * Math.cos(a * 2 - i)
        const radius = 1 + crease * wrinkle
        const light = (0.84 + 0.16 * i / rings.length) * (1 + crease * 2.5 * wrinkle)
        xyz.push(x + w * radius * Math.sin(a), y + crease * 0.1 * wrinkle, z + d * radius * Math.cos(a))
        colors.push(fabricColor.r * light, fabricColor.g * light, fabricColor.b * light)
        if (!i) continue
        const start = (i - 1) * sides, l = start + j, r = start + (j + 1) % sides
        index.push(l, r, l + sides, l + sides, r, r + sides)
      }
    }
    const end = (rings.length - 1) * sides
    for (let i = 1; i < sides - 1; i++) index.push(0, i + 1, i, end, end + i, end + i + 1)
    const geo = new BufferGeometry()
    geo.setAttribute('position', new Float32BufferAttribute(xyz, 3))
    geo.setAttribute('color', new Float32BufferAttribute(colors, 3))
    geo.setIndex(index)
    geo.computeVertexNormals()
    this.local.identity()
    return this.append(geo, 0xffffff)
  }

  geometry() {
    const g = new BufferGeometry()
    g.setIndex(this.indices)
    // A continuous oblique projection keeps detail attached to the limb as it moves.
    const uv = new Float32Array(this.xyz.length/3*2)
    for (let i=0,j=0; i<this.xyz.length; i+=3) {
      const x = this.xyz[i], y = this.xyz[i+1], z = this.xyz[i+2]
      uv[j++] = x+0.624*z
      uv[j++] = y-0.617*z
    }
    g.setAttribute('uv',new Float32BufferAttribute(uv,2))
    g.setAttribute('position', new Float32BufferAttribute(this.xyz, 3))
    g.setAttribute('normal', new Float32BufferAttribute(this.normals, 3))
    g.setAttribute('color', new Float32BufferAttribute(this.rgb, 3))
    return g
  }

  mesh(parent, material, cast = true) {
    const obj = new Mesh(this.geometry(), material)
    obj.castShadow = cast
    obj.receiveShadow = true
    parent.add(obj)
    return obj
  }
}

export function pose(out, x, y, z, yaw = 0, pitch = 0, roll = 0, sx = 1, sy = sx, sz = sx) {
  out.makeRotationFromEuler(angles.set(pitch, yaw, roll, 'YXZ'))
  if (sx !== 1 || sy !== 1 || sz !== 1) out.scale(size.set(sx, sy, sz))
  return out.setPosition(x, y, z)
}

const matrix = new Matrix4()
const white = new Color(1, 1, 1)
export class Batch {
  constructor(parent, shape, material, capacity, shade = true) {
    const geo = shape instanceof Shapes ? shape.geometry() : shape
    const mesh = new InstancedMesh(geo, material, capacity)
    mesh.frustumCulled = false
    mesh.castShadow = mesh.receiveShadow = shade
    mesh.instanceMatrix.setUsage(DynamicDrawUsage)
    mesh.count = 0
    mesh.setColorAt(0, white)
    mesh.instanceColor.setUsage(DynamicDrawUsage)
    parent.add(mesh)
    this.mesh = mesh
    this.count = 0
  }

  put(parent, tint, x, y, z, yaw, pitch, roll, sx, sy, sz) {
    pose(matrix, x, y, z, yaw, pitch, roll, sx, sy, sz)
    if (parent) matrix.premultiply(parent)
    this.set(matrix, tint)
  }

  set(transform, tint = white) {
    // Several overlapping explosions can exhaust a frame's particle budget.
    if (this.count === this.mesh.instanceMatrix.count) return
    this.mesh.setMatrixAt(this.count, transform)
    this.mesh.setColorAt(this.count, tint)
    this.count++
  }

  flush() {
    const mesh = this.mesh
    mesh.visible = this.count > 0
    mesh.count = this.count
    if (this.count) {
      mesh.instanceMatrix.clearUpdateRanges()
      mesh.instanceMatrix.addUpdateRange(0, this.count * 16)
      mesh.instanceMatrix.needsUpdate = true
      mesh.instanceColor.clearUpdateRanges()
      mesh.instanceColor.addUpdateRange(0, this.count * 3)
      mesh.instanceColor.needsUpdate = true
    }
    this.count = 0
  }
}
