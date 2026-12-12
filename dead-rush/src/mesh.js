import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

// Merge the rigid parts once. Every copy of a given rig segment, across the
// whole crowd, is submitted in one draw call.
const shapes = {
  box:new T.BoxGeometry(),
  soft:new RoundedBoxGeometry(1,1,1,1,.16),
  ball:new T.SphereGeometry(.5,12,8),
  rock:new T.IcosahedronGeometry(.56,0),
  tube:new T.CylinderGeometry(.5,.5,1,12),
  spike:new T.ConeGeometry(.5,1,6),
  disc:new T.CylinderGeometry(.5,.5,1,24),
}
const vector=new T.Vector3(), normal=new T.Vector3(), rgb=new T.Color()
const temp=new T.Object3D(), rotation=new T.Matrix3()
export class Model {
  constructor() {
    this.pos=[]; this.col=[]; this.nor=[]; this.indices=[]
  }
  add(shape,color,x,y,z,w,h,d,rx=0,ry=0,rz=0) {
    const geo=shapes[shape]
    const verts=geo.attributes.position
    const normals=geo.attributes.normal
    temp.position.set(x,y,z)
    temp.scale.set(w,h,d)
    temp.rotation.set(rx,ry,rz)
    temp.updateMatrix()
    rotation.getNormalMatrix(temp.matrix)
    rgb.set(color).convertLinearToSRGB()
    const offset=this.pos.length/3
    for (let i=0; i<verts.count; i++) {
      vector.fromBufferAttribute(verts,i).applyMatrix4(temp.matrix)
      normal.fromBufferAttribute(normals,i).applyMatrix3(rotation).normalize()
      this.pos.push(vector.x,vector.y,vector.z)
      this.col.push(rgb.r,rgb.g,rgb.b)
      this.nor.push(normal.x,normal.y,normal.z)
      if (!geo.index) this.indices.push(offset+i)
    }
    if (geo.index) for (const index of geo.index.array) this.indices.push(offset+index)
    return this
  }
  build() {
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(this.pos,3))
    g.setAttribute('tint',new T.Float32BufferAttribute(this.col,3))
    g.setAttribute('normal',new T.Float32BufferAttribute(this.nor,3))
    g.setIndex(this.indices)
    return g
  }
}

const material = new T.ShaderMaterial({
  uniforms: { mist: {value: new T.Vector3(.58,.85,.94)} },
  vertexShader:`
    attribute vec3 tint;
    uniform vec3 mist;
    varying vec3 lit;
    void main(){
      mat4 world = modelMatrix;
      vec3 fx = vec3(0.);
      #ifdef USE_INSTANCING
        world = world*instanceMatrix;
        fx = instanceColor;
      #endif
      vec4 p=world*vec4(position,1.);
      vec3 N=normalize(mat3(world)*normal);
      vec3 light = normalize(vec3(-.55,.83,.32));
      float shade = max(dot(light,N),0.);
      vec3 key=vec3(.66,.72,.84)+vec3(.52,.45,.31)*shade+.075*N.y;
      float rim = max(0.,dot(normalize(vec3(.75,.6,-.6)),N));
      lit=tint*key+vec3(.18,.21,.24)*rim*rim*rim;
      lit=mix(lit,vec3(.27,.85,1.),fx.g);
      lit=mix(lit,vec3(1.,.30,.1),fx.b);
      lit=mix(lit,vec3(1.,1.,.88),fx.r);
      lit=mix(lit,mist,.88*smoothstep(19.,65.,-p.z));
      gl_Position=projectionMatrix*viewMatrix*p;
    }`,
  fragmentShader:`
    varying vec3 lit;
    void main(){gl_FragColor=vec4(lit,1.);}
  `
})

export function scenery(scene,model) {
  const mesh=new T.Mesh(model.build(),material)
  scene.add(mesh)
  return mesh
}
export class Batch {
  constructor(scene,model,limit) {
    this.scene=scene
    this.geometry=model.build()
    this.n=0
    this.allocate(limit)
  }
  allocate(limit) {
    const old=this.mesh
    const mesh=this.mesh=new T.InstancedMesh(this.geometry,material,limit)
    mesh.frustumCulled=false
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.setColorAt(0,rgb.setRGB(0,0,0))
    mesh.instanceColor.setUsage(T.DynamicDrawUsage)
    if (old) {
      mesh.instanceMatrix.array.set(old.instanceMatrix.array)
      mesh.instanceColor.array.set(old.instanceColor.array)
      this.scene.remove(old)
      old.dispose()
    }
    this.scene.add(mesh)
  }
  put(x,y,z,w=1,h=1,d=1,rx=0,ry=0,rz=0,flash=0,ice=0,rage=0) {
    if (this.n>=this.mesh.instanceMatrix.count) this.allocate(this.n*2)
    temp.position.set(x,y,z)
    temp.scale.set(w,h,d)
    temp.rotation.set(rx,ry,rz)
    temp.updateMatrix()
    this.mesh.setMatrixAt(this.n,temp.matrix)
    this.mesh.setColorAt(this.n,rgb.setRGB(flash,ice,rage))
    this.n++
  }
  finish() {
    const mesh=this.mesh
    mesh.count=this.n
    if (this.n) {
      mesh.instanceMatrix.needsUpdate=true
      mesh.instanceColor.needsUpdate=true
    }
    this.n=0
  }
}
