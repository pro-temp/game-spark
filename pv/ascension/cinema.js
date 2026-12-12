import * as T from 'three'
import {Actor,hues,textures} from './actors.js'
import {Bridge} from '../../dead-rush/src/bridge.js'
import {Sprites} from '../../dead-rush/src/sprites.js'
import {Radiance} from '../../dead-rush/src/radiance.js'
import {Firebird} from '../../dead-rush/src/firebird.js'

const {sin,cos,PI,exp}=Math,tau=2*PI
const v=(...n)=>new T.Vector3(...n)
const sides=[-1,1]
const sat=t=>Math.max(0,Math.min(1,t))
const smooth=(t,a,b)=>{const u=sat((t-a)/(b-a));return u*u*(3-2*u)}
const rand=j=>{const n=sin(j*47.93+43)*45758.256;return n-Math.floor(n)}

function pose(id,t) {
  const h=smooth(t,.27,1.14), lift=smooth(t,1.57,2.55)
  const hit=smooth(t,2.14,2.53), follow=smooth(t,2.7,4.73)
  const pulse=Math.exp(-(((t-2.48)*3.6)**2))
  const p={x:0,z:0,lift:0,stance:.38,stride:.24,bend:.071,wind:lift+.49,charge:.26+h*.33+pulse*.64,
    lean:.08,twist:.1,roll:.022,nod:.245-h*.237,gaze:.19-h*.22,yaw:-.24+h*.29}
  const fists=[v(-.16,-.66,.31),v(.15,-.67,.33)]
  p.hands=fists
  if(id===0) {
    const load=smooth(t,1.09,1.97)
    p.stance=.38+.18*load
    p.stride=.25+.29*load
    p.z=-.46*load+hit*1.62+follow*.18
    p.x=.19*load-.44*hit
    p.lean=.081+.23*load+.28*hit-.25*follow
    p.bend=.06+.39*load-.25*hit+.12*follow
    p.yaw+=-.44*load+.72*hit-.16*follow
    p.roll=.14*load-.32*hit+.09*follow
    p.twist=-.13-.43*load+.81*hit-.2*follow
    p.gaze=.11*load-.16*hit
    p.wind+=.66*hit
    p.nod+=.11*load-.08*hit
    fists[0].lerp(v(-.14,-.31,.3),load).lerp(v(.19,.055,.85),hit).lerp(v(.04,-.143,.62),follow)
    fists[1].lerp(v(-.43,.01,.58),load).lerp(v(.35,-.25,-.31),hit).lerp(v(.23,-.56,.21),follow)
  } else if(id===1) {
    const crouch=smooth(t,1.12,1.79)-smooth(t,1.85,2.44)
    const open=smooth(t,1.98,2.54), throwSun=smooth(t,3.63,4.12)
    p.lift=.93*lift+.12*sin(t*5)*lift
    p.lean=.11+.27*crouch-.18*open+.39*throwSun
    p.bend=.09+.47*crouch+.13*open
    p.twist=.18-.41*smooth(t,1.13,1.93)+.39*lift-.29*throwSun
    p.yaw=-.24+.23*h+.29*lift-.53*throwSun
    p.roll=.12*crouch-.089*open+.18*throwSun
    p.nod+=.31*crouch-.11*open+.18*throwSun
    p.wind+=.3*open
    p.stance=.4-lift*.23
    p.stride=.26+lift*.18
    for(let j=0;j<2;j++) {
      const s=sides[j]
      fists[j].lerp(v(-.48*s,.03+s*.08,.38),smooth(t,.88,1.81))
        .lerp(v(s*.85,.16+s*.2,.077),open)
        .lerp(j===1?v(-.14,.21,.83):v(-.47,-.29,-.35),throwSun)
    }
  }else{
    const gather=smooth(t,1,1.92)
    const cast=smooth(t,3.66,4.4)
    p.lift=.14*lift+.052*sin(t*5)*lift
    p.lean=.055-.096*lift+.25*cast
    p.twist=-.16+.31*gather-.41*lift
    p.yaw=.11-.31*h+.33*lift
    p.wind=1.29+sin(t*5)*.19
    p.charge+=.54*lift
    fists[1].lerp(v(-.39,-.071,.56),gather).lerp(v(.48,.21,.62),lift).lerp(v(-.14,.17,.81),cast)
    fists[0].lerp(v(.32,.026,.41),gather).lerp(v(-.61,-.17,.39),lift).lerp(v(.16,.02,.65),cast)
  }
  return p
}

function bolt(l,a,b,seed,r,c,strength,branches) {
  let prev=a
  const n=branches?15:7
  for(let i=1;i<=n;i++) {
    const k=i/n,w=sin(k*PI)*r*1.63
    const p=a.clone().lerp(b,k).add(v(w*sin(i*5.29+seed),w*cos(i*3+seed),w*sin(i*13-seed)))
    l.line(prev.x,prev.y,-prev.z,p.x,p.y,-p.z,r,c,strength)
    if(branches && i%4===1) {
      const q=prev.clone().add(v(cos(seed+i)*r*5,-r*5,sin(seed+i)*r*6))
      bolt(l,prev,q,seed+14,r*.4,c,strength*.78,false)
    }
    prev=p
  }
}

function sparks(l,p,seed,age,speed,color,count) {
  for(let j=0;j<count;j++){
    const a=j*2.4+seed
    const t=age-rand(seed+j)*.13
    if(t<0 || t>.91)continue
    const s=(.19+.81*rand(j*3+seed))*speed
    const x=p.x+cos(a)*s*t,y=p.y+(rand(j*71)-.4)*s*t-t*t*4,z=p.z+sin(a)*s*t*.7
    const len=.018+.033*rand(j-9)
    l.trail(x-cos(a)*s*len,y-((rand(j*71)-.4)*s-8*t)*len,-z+sin(a)*s*len*.7,
      x,y,-z,.013+.056*rand(j+4),j%4?color:0xffbe48,(1-t)*1.31)
  }
}

function sunDisc(l,b,o,t,r,fade) {
  b.add(15,o.x,o.y,-o.z,r*2,r*2,t*.7,0x9b00ff,fade)
  for(let ring=0;ring<3;ring++) {
    const tilt=.59*sin(t*1.79+ring*2.28),spin=ring*.94+t*1.33
    const radius=(.63+ring*.17)*r
    let px,py,pz
    for(let j=0;j<=48;j++) {
      const a=spin+tau*j/48
      const dx=radius*cos(a)
      const x=o.x+dx, y=o.y+radius*(sin(a)*.23+cos(a)*tilt),z=o.z+.61*radius*sin(a)
      if(j && (z>o.z || Math.abs(dx)>.46*r)) {
        const s=sin(j*PI/48)
        l.line(px,py,-pz,x,y,-z,(.014+s*.06)*r,ring===1?0xf024ff:0x862bff,s*fade)
      }
      px=x;py=y;pz=z
    }
  }
  for(let j=0;j<88;j++) {
    const f=(rand(j+52)+t*.37)%1
    const a=t*1.24+j*54+f*4.5,d=(.51+f*1.33)*r
    const x=o.x+cos(a)*d,y=o.y+sin(a)*d*.78,z=o.z+sin(a)*.14
    l.trail(x+sin(a)*r*.073,y-cos(a)*r*.073,-z,x,y,-z,.028*r,0xf561ff,(1-f)*fade)
  }
}

export class Cinema {
  constructor(){
    this.scene=new T.Scene()
    this.camera=new T.PerspectiveCamera(34,16/9,.045,127)
    this.bridge=new Bridge(this.scene)
    this.light=new Radiance(this.scene)
    this.b=new Sprites(this.scene)
    this.bird=new Firebird(this.scene)
    // A swept beak and crest are only visible in the bird's fly-by.
    const breast=[],uv=[],idx=[]
    const rings=[[.22,.27,.19,.14],[.42,.31,.15,.16],[.67,.43,.125,.135],
      [.86,.51,.135,.154],[1.02,.543,.147,.159],[1.15,.532,.123,.131],
      [1.26,.523,.079,.069],[1.36,.492,.053,.049],[1.415,.444,.034,.034],[1.429,.388,.002,.003]]
    for(let j=0;j<rings.length;j++) {
      const [s,y,w,h]=rings[j]
      for(let k=0;k<=32;k++){
        const a=k*tau/32
        breast.push(w*sin(a),y+h*cos(a),-s)
        uv.push(k/32,j/9)
        const n=uv.length/2-1
        if(k && j)idx.push(n-34,n-33,n,n-34,n,n-1)
      }
    }
    const head=new T.BufferGeometry()
    head.setAttribute('position',new T.Float32BufferAttribute(breast,3))
    head.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    head.setIndex(idx)
    const material=new T.ShaderMaterial({side:T.DoubleSide,
      uniforms:{phase:{value:0}},
      vertexShader:`varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:`
        varying vec2 p;uniform float phase;
        void main(){
          vec2 q=vec2(min(p.x,1.-p.x),p.y);
          float ridges=cos(q.x*107.+q.y*12.+sin(q.y*23.+phase*9.))*.07;
          float sun=.5+.5*cos(q.x*6.283);
          vec3 rgb=mix(vec3(.92,.06,.006),vec3(1.,.89,.28),max(0.,sun+ridges));
          float bill=step(.61,q.y-.058*cos(q.x*7.));
          rgb=mix(rgb,vec3(1.,.54,.08)+sun*.41,bill);
          vec2 e=q-vec2(.204,.513);
          float d=length(vec2(e.x-e.y*.49,e.y*1.07));
          rgb*=1.-.81*(1.-smoothstep(.02,.054,d));
          rgb+=vec3(1.,.86,.21)*(1.-smoothstep(.012,.024,d));
          gl_FragColor=vec4(rgb,1.);
        }`})
    this.plumage=new T.Mesh(head,material)
    this.bird.mesh.add(this.plumage)
    this.ready=Promise.all([textures(),this.bridge.ready]).then(([maps])=>{
      this.cast=peopleFromMaps(this.scene,maps)
      this.twins=sides.map(()=>new Actor(this.scene,2,maps[2],true))
    })
    this.scene.add(new T.HemisphereLight(0xc9d9ff,0xb9300a,1.37))
    const key=new T.DirectionalLight(0xffdaa1,2.35)
    key.position.set(-2,5,3)
    this.scene.add(key)
    this.spell=new T.PointLight(0xffffff,14,6)
    this.scene.add(this.spell)
    this.debris=new T.InstancedMesh(new T.DodecahedronGeometry(1),new T.MeshStandardMaterial({
      color:0x433b35,roughness:.91
    }),122)
    this.debris.frustumCulled=false
    this.scene.add(this.debris)
  }
  stone(t,burst) {
    const m=new T.Object3D()
    for(let i=0;i<122;i++) {
      const a=i*2.42
      const r=.95+rand(i+2)*3.67
      const k=burst*(1+rand(i)*1.3)
      const size=.025+.096*rand(i+508)
      m.position.set(cos(a)*(r+k),size*.31+k*(.73+rand(i+7)),sin(a)*(r+k)-.55)
      m.rotation.set(i+t*k*2,i*6+k*4,i+k*2)
      m.scale.set(size*1.23,size*.57,size)
      m.updateMatrix()
      this.debris.setMatrixAt(i,m.matrix)
    }
    this.debris.instanceMatrix.needsUpdate=true
  }
  atmosphere(t,id) {
    const l=this.light
    for(let i=0;i<288;i++) {
      const a=i*65
      const x=((rand(i)*5+.2*t)%5-2.5)*2,z=rand(i+47)*8.8-7
      const y=(rand(i+326)*7+t*(.52+rand(i+28)))%7-.61
      const r=.007+rand(i+119)*.044
      const s=.034+.044*rand(i-44)
      l.trail(x-.067,y-s,-z,x,y,-z,r,i%3?0xff6c1c:hues[id],.88+.36*cos(a+t*8))
    }
    for(let j=0;j<26;j++) {
      const s=j*2.37
      const z=-3-rand(j)*23
      const x=sin(s)*7
      if(Math.abs(x)>2.55)l.fire(x,.57+.27*cos(t*7+j),-z,.52,.85+rand(j),t*.77+j*.21,0xff3d08,.52)
      this.b.add(8,x,1.47+t*.078,-z,2.86,3.55,s+.19*t,0x0d101a,.61)
    }
  }
  storm(a,t,p) {
    const l=this.light,c=hues[0],f=a.fists[0],e=a.eye
    const seed=Math.floor(t*17)
    const wind=smooth(t,.96,1.9)
    l.star(e.x,e.y,-e.z-.038,.43,.016,c,.51+.3*p.charge,-p.roll)
    for(let j=0;j<6;j++) {
      const theta=t*5+tau*j/6
      const start=f.clone().add(v(.39*cos(theta),.49*sin(theta),.14*cos(theta*2)))
      bolt(l,start,f,seed+j,.032,c,wind*.94,false)
    }
    for(let j=0;j<3;j++) {
      const end=v(p.x+(-1+j)*2,.14,p.z-.67)
      const strength=(.17+.47*rand(seed+j))*(.22+wind*.73)
      bolt(l,v(end.x+sin(j*16+seed*.5)*1.51,8,-1.5),end,seed*3+j,.142,c,strength,true)
    }
    for(let i=0;i<4;i++) {
      const angle=i*1.57+t*6.4
      const to=f.clone().add(v(Math.cos(angle)*4,Math.sin(angle)*3,-.3))
      bolt(l,f,to,seed+i,.08,c,smooth(t,2.32,2.46)*(.75-.42*smooth(t,2.78,3.42)),true)
    }
    l.star(f.x,f.y,-f.z-.12,.55,.51,c,wind*.75)
    l.star(f.x,f.y,-f.z-.12,1.04,.062,c,wind*.58)
    sparks(l,f,418,t-2.4,8,c,156)
    l.light(p.x,-p.z,2.8,3.14,c,.47)
  }
  fire(a,t,p) {
    const l=this.light
    const fade=smooth(t,1.76,2.39)
    const fly=smooth(t,3.49,4.83)
    const py=p.lift+1.94
    this.plumage.visible=t>=4.04
    this.plumage.material.uniforms.phase.value=t
    this.bird.pose(t-1.97,1.53+fade*1.17+fly*1.64,fade)
    if(t>=4.04){
      for(const side of sides)for(let j=0;j<6;j++){
        this.bird.plume(side*.085,.52,-1.13,side*(.21+j*.063),.66+j*.078,-.41+j*.21,.069,side*.061,.14+.078*sin(t*15+j))
      }
      const geo=this.bird.mesh.geometry
      this.bird.xyz.clearUpdateRanges()
      this.bird.xyz.addUpdateRange(0,this.bird.n*3)
      geo.setDrawRange(0,this.bird.n/21*72)
    }
    this.bird.mesh.position.set(p.x-fly*2.19,py+.19+fly*1.53,-.91+fly*4.41)
    this.bird.mesh.rotation.y=PI
    this.bird.mesh.rotation.x=.21-fly*.18
    for(const d of sides) {
      const f=a.fists[d===1?1:0]
      l.star(f.x,f.y,-f.z-.062,.48,.41,0xff740a,.68)
      l.fire(f.x,f.y,-f.z-.035,.34,.57,t*.64,0xff4100,.86)
      for(let j=0;j<20;j++) {
        const u=j/20
        const x=d*(.21+2.48*u),y=py+.31+sin(u*2.47)*(.77+.59*sin(t*7.45-1.31))
        const z=.67+sin(u*3)*.68
        l.fire(x,y,z,.29,.58,j*.17+t*.61,0xf03000,.17*fade)
        l.trail(x-.31*d,y-.94,z+.47,x,y,z,.068,0xffaa13,.42*fade)
      }
      sparks(l,f,17,t-1.94,5.7,0xff3e06,96)
    }
    for(let j=0;j<26;j++) {
      const angle=j*tau/26+t*1.66, x=cos(angle)*1.62,z=sin(angle)*1.62
      l.fire(x,.22,-z,.56,.88,t+j*1.63,0xff3300,fade*.81)
    }
    l.light(p.x,-p.z,3.94,3.66,0xff3d00,.74)
  }
  dark(a,t,p) {
    const k=smooth(t,1.16,2.55),launch=smooth(t,3.86,4.8),l=this.light,b=this.b
    for(const side of sides){
      const eye=a.head.localToWorld(v(side*.054,.22,.146))
      l.star(eye.x,eye.y,-eye.z-.025,.056,.042,0xe538ff,.84)
      l.star(eye.x,eye.y,-eye.z-.025,.17,.009,0xa213ff,.68)
      const twin=this.twins[side===-1?0:1]
      twin.root.visible=t>1.36
      if(twin.root.visible) {
        const q=pose(2,t-.26)
        q.x=side*k*1.62;q.z=-1.15;q.yaw=side*.47
        q.lift+=.081*sin(t*7+side)
        q.hands[1].set(.26,-.46,.48)
        twin.pose(t,q)
      }
      l.wave(side*k*1.62,1.15,1.08,0xbd2bff,k)
    }
    const center=a.fists[1].clone().add(v(-.09,.21,.25+launch*.78))
    sunDisc(l,b,center,t,.17+.53*k+launch*1.54,k)
    sunDisc(l,b,v(-.45,3.54,-2.19),t*.4,2.79+.45*k,.91*(1-smooth(t,3.9,4.6)))
    l.light(0,0,3.76,3.21,0x8e00ef,.72)
    sparks(l,center,35,t-3.95,7.72,0xb545ff,133)
  }
  aim(position,target,fov,roll) {
    const cam=this.camera
    cam.position.copy(position)
    cam.fov=fov
    cam.lookAt(target)
    cam.rotateZ(roll)
    cam.updateProjectionMatrix()
    this.focus=position.distanceTo(target)
  }
  draw(id,t) {
    const squad=id===3
    const lead=squad?1:id
    const a=this.cast[lead]
    const p=pose(lead,t)
    const drive=smooth(t,3.94,4.5)
    if(!squad && id===0){
      p.z+=drive*.6
      p.twist+=.44*drive
      p.lean+=.69*drive
      p.nod-=.35*drive
      p.bend+=.544*drive
      p.stance+=drive*.23
      p.hands[0].lerp(v(.19,-.41,.84),drive)
      p.hands[1].lerp(v(.27,-.31,-.61),drive)
      p.charge+=.83*drive
    }
    this.bridge.draw({distance:27.5,time:t+lead*4})
    this.bird.mesh.visible=false
    for(const actor of this.twins)actor.root.visible=false
    for(let j=0;j<3;j++)this.cast[j].root.visible=squad||j===id
    this.atmosphere(t,lead)
    const flash=exp(-(((t-2.49)*4)**2))
    this.stone(t,squad?0:flash*.58+(id===0?drive*.76:0)+(lead===2?.61*smooth(t,1.41,2.98):0))
    if(squad){
      for(let j=0;j<3;j++) {
        const actor=this.cast[j],q=pose(j,1.1+t*.071)
        const side=j-1
        q.x=side*1.31;q.z=1.35*t-Math.abs(side)*.54
        q.yaw=-side*.26
        q.charge=.43
        q.bend=.077+.04*Math.cos(t*11)
        q.walk=1.25*t+j*.18+.125
        q.stance=.257
        q.hands[0].z+=cos(q.walk*tau)*.24
        q.hands[1].z-=cos(q.walk*tau)*.24
        q.twist=.12*cos(q.walk*tau)
        actor.pose(t,q)
        this.b.add(0,q.x,.039,-q.z,1.43,1.38,0,0x000307,.94)
        this.light.star(q.x,2,-q.z+.48,1.66,2.96,hues[j],.58)
        this.light.light(q.x,-q.z,1.61,2.65,hues[j],.61)
      }
      this.aim(v(.34-t*.33,1.41+.49*t,7.7-.36*t),v(0,1.91,t),33,-.021+t*.023)
    }else{
      a.pose(t,p)
      const hand=a.fists[id===0?0:1]
      if(id===0)this.storm(a,t,p)
      if(id===1)this.fire(a,t,p)
      if(id===2)this.dark(a,t,p)
      const eye=a.eye
      if(t<1.2) {
        const u=t/1.2
        const aim=eye.clone().add(v(.027-.058*u,-.034,.04))
        this.aim(eye.clone().add(v(-.14+.33*u,-.094+.128*u,1.17+.51*u)),aim,18.75+2.83*u,-.042+.077*u)
      }else if(t<2.4){
        const u=(t-1.2)/1.2
        this.aim(v(-1.54+2.47*u,1.02+u*.94,3.57+.44*u),eye.clone().lerp(hand,.43).add(v(0,-.22,0)),
          33+.64*u,.083-.157*u)
      }else if(t>=4.04 && id===0) {
        const u=smooth(t,4.04,4.72)
        const hand=a.fists[0]
        this.aim(v(-2.55+u*.86,.77+.33*u,3.97+.17*u),hand.clone().lerp(a.eye,.28),39-u*8,.21-u*.31)
        const power=smooth(t,4.18,4.37)
        if(hand.y>.41)bolt(this.light,hand,v(hand.x,.09,hand.z+.25),Math.floor(t*31),.13,0xc9ff18,power,true)
        this.light.light(hand.x,-hand.z,2.11,2.51,0xadff04,power*.79)
        this.light.wave(hand.x,-hand.z,(t-4.04)*5.62,0x94ff00,power)
        sparks(this.light,v(hand.x,.05,hand.z+.24),37,t-4.26,8,0xb7ff19,88)
      }else if(t>=4.04 && id===1) {
        const u=smooth(t,4.04,4.8)
        const pos=this.bird.mesh.position
        const aim=pos.clone().add(v(0,.33,.76))
        this.aim(pos.clone().add(v(-3.55+u*1.57,.49+u*.33,3.76-u*2.04)),aim,39+12*u,-.21+u*.37)
      }else if(t>=4.04 && id===2) {
        const u=smooth(t,4.04,4.8)
        const hand=a.fists[1]
        this.aim(v(1.82-u*.87,1.38+u*.94,4.91+u*.45),hand,39,.16-u*.35)
      }else{
        const k=smooth(t,2.4,3.2),z=id===0?5.6:5.76
        const motion=sin(t*83)*flash*.064
        const target=v(p.x-1.04*k,p.lift+1.94+.39*(1-k),p.z)
        this.aim(v(1.03-.73*(t-2.4)+motion,1.56+.32*k+motion+p.lift*.87,z-1.35*(1-k)+p.z),
          target,32.4+5.1*k,.046-.061*k+motion*.39)
      }
      this.b.add(0,p.x,.033,-p.z,2.51,1.69,0,0x030713,.82)
      if(t>2.4)this.light.wave(p.x,-p.z,(t-2.4)*7.52,hues[id],sat(3.38-t))
    }
    this.spell.color.set(hues[lead])
    this.spell.position.copy(a.fists[1])
    this.light.commit()
    this.b.commit()
    return {camera:this.camera,scene:this.scene,focus:this.focus}
  }
}
function peopleFromMaps(scene,maps) {return maps.map((pair,i)=>new Actor(scene,i,pair))}
