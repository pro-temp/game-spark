import * as T from 'three'
import { sheets, plate } from './statue-art.js'
import { cores } from './cores.js'

// Relief geometry for the two bridge piers. Project their silhouettes along
// camera rays at resize, with the face and sternum raised off the masonry.
// This keeps the central lanes open on a phone and preserves scene depth.
// Adjacent triangles share a chunk centre and velocity. When the final
// hit lands, the original surface separates under gravity along these seams.
function masonry() {
  const g=new T.PlaneGeometry(1,1,40,60).toNonIndexed()
  const uv=g.attributes.uv
  const drift=new Float32Array(uv.count*3)
  const noise=k=>Math.sin(k*17.13+32.72)*.5+.5
  for (let i=0;i<uv.count;i+=3) {
    const x=(uv.getX(i)+uv.getX(i+1)+uv.getX(i+2))*3
    const y=(uv.getY(i)+uv.getY(i+1)+uv.getY(i+2))*4
    let best=Infinity,seed=0
    for(let a=Math.floor(x)-1;a<=Math.floor(x)+1;a++) {
      for(let b=Math.floor(y)-1;b<=Math.floor(y)+1;b++) {
        const k=a+21*b
        const distance=(a+noise(k)-x)**2+(b+noise(k*4)-y)**2
        if (distance<best) {best=distance;seed=k}
      }
    }
    for(let j=i;j<i+3;j++) {
      drift[j*3]=noise(seed*7)*7-3.5
      drift[j*3+1]=noise(seed*3)*5
      drift[j*3+2]=noise(seed*5)*6-3
    }
  }
  g.setAttribute('drift',new T.BufferAttribute(drift,3))
  return g
}

function sculpture(scene) {
  const mesh=new T.Mesh(masonry(),new T.ShaderMaterial({
    uniforms:{
      albedo:{value:null},tone:{value:new T.Color()},daylight:{value:new T.Vector3()},
      cell:{value:new T.Vector4()},aura:{value:0},time:{value:0},
      damage:{value:0},flash:{value:0},seed:{value:0},collapse:{value:0},lift:{value:0}
    },
    vertexShader:`
      varying vec2 st;
      attribute vec3 drift;
      uniform float collapse,lift;
      void main(){
        st=uv;
        float t=max(0.,collapse-.023*drift.y);
        vec3 p=position+drift*t;
        p.y-=17.*t*t;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
        gl_Position.y+=lift*gl_Position.w;
      }`,
    fragmentShader:`
      uniform sampler2D albedo;
      uniform vec4 cell;
      uniform float aura,time;
      uniform vec3 tone,daylight;
      uniform float damage,flash,seed,collapse;
      varying vec2 st;
      float fault(vec2 p) {
        float n=sin(14.*p.y+seed)*.015+sin(p.y*47.)*.008+sin(p.y*193.)*.003;
        return abs(p.x+.25*p.y+n);
      }
      void main(){
        // The forge sheet has square busts. Use a square region of the
        // relief rather than stretching them over the original 2:3 plates.
        float v=cell.w<.9?(st.y-.20)*1.5:st.y;
        if(v<.004||v>.996)discard;
        vec4 stone=texture2D(albedo,vec2(cell.x+st.x*cell.y,cell.z+v*cell.w));
        if(stone.a<.45)discard;
        vec2 p=st-vec2(.5,.45);
        vec3 rgb=stone.rgb*mix(vec3(1.),daylight,.64);
        rgb*=.57+.43*smoothstep(.0,.17,st.y);
        float d=fault(p);
        if(damage>.33) d=min(d,fault(vec2(p.y+.57*p.x-.08,-p.x-.14)));
        if(damage>.66) d=min(d,fault(vec2(p.x*.73-p.y*.62+.09,p.y+.5)));
        float open=smoothstep(.02,.35,damage);
        float crack=1.-smoothstep(.001,.004+.004*damage,d);
        float rim=1.-smoothstep(.004,.051,d);
        rgb*=1.-.74*open*(1.-smoothstep(.004,.014,d));
        rgb+=tone*(crack*.63+rim*.17)*(open+flash*.53);
        if (aura>.5) {
          float sweep=fract(st.y+st.x*.29-time*.26);
          float glint=pow(max(0.,1.-abs(sweep-.5)*9.),3.);
          float relief=smoothstep(.18,.85,max(rgb.r,max(rgb.b,rgb.g)));
          float pulse=.5+.5*sin(time*3.+st.y*6.);
          rgb+=tone*(glint*.71+pulse*.18)*relief;
          rgb+=tone*.53*smoothstep(.14,.5,max(rgb.r,max(rgb.g,rgb.b))-min(rgb.r,min(rgb.g,rgb.b)));
        }
        if(aura>1.5){
          float engraving=.5+.5*sin(st.x*61.-time*2.4+cos(st.y*17.)*3.3);
          vec3 bronze=vec3(.95,.62,.25)*dot(rgb,vec3(.26,.56,.18));
          rgb=mix(rgb,bronze,.47)+tone*.22*pow(engraving,5.);
        }
        if (collapse>0.) {
          float flare=sin(min(1.,collapse*2.1)*3.14159);
          rgb+=(tone+vec3(.18,.12,.03))*flare*(crack+.36*rim)*(.91+aura);
          rgb*=1.-smoothstep(.42,1.12,collapse)*.92;
        }
        rgb+=tone*flash*.13;
        gl_FragColor=vec4(rgb,1.);
      }`
  }))
  mesh.visible=false
  mesh.frustumCulled=false
  scene.add(mesh)
  return mesh
}

export class Monuments {
  constructor(scene) {
    this.meshes=[sculpture(scene),sculpture(scene)]
    this.origin=new T.Vector3()
    this.stretch=scene.scale
    this.bounds=[]
    const loader=new T.TextureLoader()
    this.textures=[]
    this.ready=Promise.all(sheets.map(async(url,i)=>{
      const tex=await loader.loadAsync(url)
      tex.anisotropy=4
      this.textures[i]=tex
    }))
    for (const mesh of this.meshes)mesh.userData.key=''
  }
  resize(v) {
    const aspect=v.w/v.h
    const portrait=Math.max(0,Math.min(1,(1.4-aspect)/.75))
    // At tablet widths the near outside enemies pass closest to a plinth.
    const tablet=Math.max(0,1-Math.abs(aspect-.94)/.411)
    const width=Math.min(v.h*(.351-.165*portrait-.036*tablet),v.w*(.194+.109*portrait))
    const height=width*1.5
    const bottom=height+v.h*(.119+.004*portrait-.018*tablet)
    const offset=v.w*(.484+.039*portrait)-width*.5
    this.camera=v.camera
    this.screenHeight=v.h
    // Leave space for the boss's shoulders below the plaques on tall phones.
    this.clearance=Math.max(0,Math.min(.058*v.h,bottom-height-62))*Math.min(1,Math.max(0,(.86-aspect)*5))
    this.origin.set(0,v.y,v.z)
    for (let i=0;i<2;i++) {
      const x=v.w/2+(i?1:-1)*offset
      this.bounds[i]={x,width,height,bottom,base:bottom}
      const {position,uv}=this.meshes[i].geometry.attributes
      const depth=v.focal/v.scale(9.25,0)
      for (let j=0;j<uv.count;j++) {
        const a=uv.getX(j), b=uv.getY(j)
        const face=Math.max(0,1-((a-.5)*3.5)**2-((b-.76)*4.2)**2)
        const bulge=1.38*face+1.1*Math.sin(a*Math.PI)
        const z=depth+1.6-bulge-b*height/v.focal*depth*v.sin
        const up=(v.h/2-bottom+b*height)*z/v.focal
        position.setXYZ(j,(x-v.w/2+(a-.5)*width)*z/v.focal/v.xScale,
          v.y+up*v.cos-z*v.sin,(v.z-up*v.sin-z*v.cos)/v.zScale)
      }
      position.needsUpdate=true
    }
  }
  // The bell rings as the crown splits. Draw its rays behind the aim labels
  // and warnings, using the same projected centre as the ruined relief.
  coronas(v,g) {
    if(g.cores.slotsHidden)return
    const c=v.ctx
    for(let i=0;i<2;i++) {
      const debris=g.cores.falling[i]
      if(!debris || !cores[debris.type].high)continue
      const box=this.bounds[i], t=debris.elapsed, tone=cores[debris.type].color
      const width=box.width, radius=width*(.18+.58*(1-Math.exp(-4*t)))
      const fade=Math.min(1,t*14)*Math.max(0,1-t)**1.65
      c.save()
      c.globalCompositeOperation='lighter'
      c.translate(box.x,box.bottom-box.height*.63)
      const glow=c.createRadialGradient(0,0,0,0,0,radius)
      glow.addColorStop(0,'#fff6cd')
      glow.addColorStop(.28,tone)
      glow.addColorStop(1,tone+'00')
      c.globalAlpha=fade*.81
      c.fillStyle=glow
      c.fillRect(-radius,-radius,2*radius,2*radius)
      c.rotate(t*.81)
      for(let j=0;j<32;j++) {
        c.rotate(Math.PI/16)
        const a=width*(.075+t*(.33+.11*Math.sin(j*47)))
        const b=a+(j%4===0?.42:.22)*width*(1-t)
        c.fillStyle=j%2?tone:'#ffdf87'
        c.globalAlpha=fade*(j%4===0?1:.61)
        c.beginPath()
        c.moveTo(a,0)
        c.lineTo(a+.15*(b-a),width*.014)
        c.lineTo(b,0)
        c.lineTo(a+.15*(b-a),-width*.014)
        c.fill()
      }
      c.restore()
    }
  }
  draw(g,rise=0) {
    const lift=rise*this.clearance
    for (let i=0;i<2;i++) {
      const box=this.bounds[i]
      box.bottom=box.base-lift
      const m=g.cores.slots[i], fall=g.cores.falling[i], mesh=this.meshes[i]
      mesh.visible=!g.cores.slotsHidden&&!!(m || fall)
      if (!mesh.visible) continue
      // Move the entire relief along the viewing rays, including shatter
      // motion. Nearby roof beams and machinery must stay behind its face.
      // Follow the camera lift so the drawn body and tap bounds agree.
      mesh.scale.setScalar(.39)
      mesh.position.copy(this.camera.position).addScaledVector(this.origin,-.39).divide(this.stretch)
      const u=mesh.material.uniforms
      u.lift.value=2*lift/this.screenHeight
      u.collapse.value=fall?fall.elapsed:0
      u.damage.value=m?1-m.hp/m.max:1
      u.flash.value=m?m.flash:Math.max(0,1-fall.elapsed*6)
      const key=m?m.type:fall.type
      const variant=g.flow&&g.flow.plan&&g.flow.plan.hidden&&g.flow.plan.relic===key
      const skin=variant?g.flow.id:key
      if(mesh.userData.key!==skin) {
        const meta=cores[key]
        const [sheet,start,width,y,h]=plate(meta.art||key,i)
        // The range can open immediately while the atlas is still loading.
        if(!this.textures[sheet]) {mesh.visible=false;continue}
        u.cell.value.set(start,width,y,h)
        u.albedo.value=this.textures[sheet]
        u.seed.value=i*18
        u.tone.value.set(meta.color).convertLinearToSRGB()
        u.aura.value=variant?2:meta.high?1:0
        mesh.userData.key=skin
      }
      u.time.value=g.time
      u.daylight.value.fromArray(g.route.sector.light)
    }
  }
}
