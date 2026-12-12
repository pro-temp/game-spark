import * as T from 'three'

// Each feather is a bent, tapered ribbon with a glowing central shaft.
// The wrist leads the wing tips. The three tail plumes follow with a delay.
// Both the game and the cinematic flight use this same animated mesh.
const vertexShader=`
  attribute vec2 feather;
  varying vec2 plume;
  void main(){
    plume=feather;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }`
const fragmentShader=`
  varying vec2 plume;
  uniform float fade,clock;
  void main(){
    float v=plume.y;
    float shaft=1.-smoothstep(.02,.17,abs(plume.x));
    float veins=sin(59.*v-abs(plume.x)*5.-clock*14.);
    float heat=1.-.45*abs(plume.x)-.45*v+.048*veins;
    vec3 ember=mix(vec3(.94,.038,.025),vec3(1.,.65,.045),smoothstep(.17,.73,heat));
    ember+=vec3(.22,.45,.56)*(shaft*.71+smoothstep(.71,.96,heat));
    float edge=smoothstep(.55,1.,abs(plume.x));
    gl_FragColor=vec4(ember,fade*(.91-edge*.42)*(1.-.52*v*v));
  }`
const steps=6, capacity=90
export class Firebird {
  constructor(scene) {
    const shape=new T.BufferGeometry()
    const count=capacity*(steps+1)*3
    const coords=new Float32Array(count*2), indices=[]
    let k=0
    for(let i=0;i<capacity;i++) {
      for(let j=0;j<=steps;j++) {
        for(let edge=-1;edge<=1;edge++) {
          coords[k*2]=edge
          coords[k*2+1]=j/steps
          if(j && edge<1)indices.push(k-3,k-2,k,k,k-2,k+1)
          k++
        }
      }
    }
    this.xyz=new T.BufferAttribute(new Float32Array(count*3),3).setUsage(T.DynamicDrawUsage)
    shape.setAttribute('position',this.xyz)
    shape.setAttribute('feather',new T.BufferAttribute(coords,2))
    shape.setIndex(indices)
    this.uniforms={fade:{value:1},clock:{value:0}}
    this.mesh=new T.Mesh(shape,new T.ShaderMaterial({
      uniforms:this.uniforms,vertexShader,fragmentShader,
      side:T.DoubleSide,transparent:true,depthWrite:false,forceSinglePass:true
    }))
    this.mesh.visible=false
    this.mesh.frustumCulled=false
    scene.add(this.mesh)
  }
  plume(x,y,z,tx,ty,tz,r,bow,bend) {
    const dx=tx-x, dz=tz-z, factor=r/Math.hypot(dx,dz)
    for(let i=0;i<=steps;i++){
      const k=i/steps, arc=4*k*(1-k)
      const w=factor*(.025+arc*(1.42-k))
      const cx=x+dx*k+bow*arc,cy=y+(ty-y)*k+bend*arc,cz=z+dz*k
      this.xyz.setXYZ(this.n++,cx+dz*w,cy,cz-dx*w)
      this.xyz.setXYZ(this.n++,cx,cy+r*.44*arc,cz)
      this.xyz.setXYZ(this.n++,cx-dz*w,cy,cz+dx*w)
    }
  }
  pose(t,span,fade) {
    this.n=0
    this.mesh.visible=fade>0
    this.uniforms.clock.value=t
    this.uniforms.fade.value=fade
    for(const d of [-1,1]) {
      const wing=t*7.45
      const beat=Math.sin(wing), elbow=Math.sin(wing+.82)
      const high=.11+span*(.105+.16*elbow)
      const outer=span*(.09+.19*beat)
      // The arched elbow and the staggered inner and outer flight feathers.
      for(let j=18;j>=0;j--) {
        const u=j/18
        const base=span*(.046+.59*u)
        const tip=span*(.12+.88*u)
        const lift=high*Math.sin(u*2.27)+outer*u*u
        const tail=1.44+.86*Math.sin(u*3.86)-u*.79
        this.plume(d*base,high*u,-.29-u*.38,d*tip,lift-.28,tail,.082+.058*span,d*.19,.115)
        if(j%2===0) {
          this.plume(d*(base*.79),high*u*.82,.02-u*.64,d*tip*.98,lift+.06,
            .56-u*.82,.062+span*.063,d*.125,.15)
        }
      }
      this.plume(0,.04,-.06,d*span*.66,high,-.77,.26,-d*.17,.22)
      this.plume(.13*d,.04,.21,.44*d,.47,-1.49,.088,-d*.1,.26)
      for(let j=0;j<5;j++) {
        const x=d*(.22+j*.38), a=wing*.69-j*.53
        this.plume(0,0,.02,x+Math.cos(a)*.29,Math.sin(a)*.28,4.19-j*.46,
          .178-j*.014,d*(.29+j*.066),-.31+.15*Math.cos(a))
      }
    }
    this.plume(0,0,.63,0,.36,-1.04,.385,0,.19)
    this.plume(0,.27,-.34,0,.5,-1.27,.224,0,.16)
    this.plume(0,.53,-.89,0,.38,-1.59,.134,0,.115)
    this.xyz.clearUpdateRanges()
    this.xyz.addUpdateRange(0,this.n*3)
    this.xyz.needsUpdate=true
    this.mesh.geometry.setDrawRange(0,this.n/((steps+1)*3)*steps*12)
  }
  draw(g) {
    const flight=g.flight
    if(!flight){this.mesh.visible=false;return}
    const age=g.skillDuration-g.skillLeft-flight.start
    this.mesh.position.set(flight.x,1.59+.26*Math.sin(age*5),-flight.s)
    this.pose(age,flight.w*.96,Math.min(1,age*12,(.91-age)*6))
  }
}
