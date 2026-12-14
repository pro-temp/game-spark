import * as T from 'three'
import { ClockCourt } from './clock-court.js'
import { FoxSpirit } from './fox-spirit.js'

const sat=x=>Math.max(0,Math.min(1,x))

// Both skies sit behind the transparent enemy telegraphs. Grade the sides
// more strongly than the centre so bullets and targets keep their contrast.
const sky=`
  varying vec2 st;
  uniform sampler2D noiseMap;
  uniform float age,energy,fox,aspect,pulse,burst,warning;
  void main(){
    vec2 p=(st-vec2(.5,.725))*vec2(aspect,1.);
    float r=length(p),a=atan(p.y,p.x);
    vec2 drift=vec2(age*.022,-age*.036);
    vec2 n=texture2D(noiseMap,p*.52+drift).rg;
    vec2 billow=texture2D(noiseMap,p*1.18+drift*2.+n*.21).rg;
    float haze=dot(n,vec2(.18,.22))+dot(billow,vec2(.32,.28));
    vec2 ray=texture2D(noiseMap,vec2(a*.477465+age*.04,r*.42-age*.09)).rg;
    float shafts=pow(ray.x*.65+ray.y*.35,3.)*(1.-smoothstep(.15,1.,r));
    vec3 tint=mix(vec3(.14,.43,1.),vec3(.93,.026,.24),fox);
    vec3 glow=mix(vec3(1.,.67,.23),vec3(1.,.29,.53),fox);
    vec3 bg=mix(vec3(.009,.017,.11),vec3(.086,.002,.115),fox);
    bg+=tint*(.091+.46*smoothstep(.37,.89,haze));
    bg+=glow*(shafts*(1.35+pulse+burst)+.52*exp(-r*5.));
    float arc=abs(r-.21-burst*.3);
    bg+=glow*exp(-arc*58.)*(.32+.52*burst);
    vec2 uv=(p+drift)*44.;
    vec2 seed=fract(floor(uv)*vec2(.513,.721));
    seed=fract((dot(seed,seed.yx)+seed)*43.12);
    float spark=1.-smoothstep(.005,.097,length(fract(uv)-.13-.74*seed));
    bg+=vec3(1.,.82,.61)*spark*smoothstep(.42,.99,seed.x);
    float alpha=.16+.54*smoothstep(.25,.81,st.y)+.24*smoothstep(.12,.5,abs(st.x-.5));
    gl_FragColor=vec4(bg,energy*alpha*(1.-.52*warning));
  }
`

// A rotating escapement for Chrono, a nine-petalled seal for the fox.
// Keep the surface at road height, below the warning strips.
const paving=`
  varying vec2 p;
  uniform sampler2D noiseMap;
  uniform float age,energy,fox,pulse,burst,warning;
  float stroke(float d,float w){
    return 1.-smoothstep(w,w+max(.009,.81*fwidth(d)),abs(d));
  }
  void main(){
    vec2 q=p*vec2(1.,.69);
    float r=length(q),a=atan(q.y,q.x);
    vec2 n=texture2D(noiseMap,q*.094+vec2(age*.017,-age*.15)).rg;
    float mist=texture2D(noiseMap,q*.34+.32*n).g;
    float fog=dot(n,vec2(.37,.27))+.36*mist;
    vec3 base=mix(vec3(.012,.04,.16),vec3(.16,.005,.122),fox);
    vec3 bloom=mix(vec3(.09,.41,1.),vec3(1.,.05,.29),fox);
    vec3 gold=vec3(1.,.72,.29);
    float edge=abs(r-6.84);
    float orbit=stroke(edge,.029)+.72*stroke(edge-.24,.008);
    float b=a+age*.21;
    float design,centre;
    if(fox<.5){
      float tick=cos(b*60.);
      float major=smoothstep(.92,.99,cos(b*12.));
      orbit+=smoothstep(.87,.99,tick)*step(edge,.15+major*.33);
      float spoke=r*abs(sin(b*6.));
      float truss=cos(6.*b);
      design=.74*stroke(spoke,.016)+stroke(r-4.4-truss*.86,.023);
      centre=stroke(r-3.8+truss*.86,.014)+stroke(r-2.35,.03);
      float sweep=mod(b-age*1.73,3.14159);
      base+=bloom*.52*exp(-3.*sweep)*step(r,6.5);
    }else{
      float petal=pow(abs(cos(b*4.5)),2.);
      float inner=abs(sin(4.5*(a-age*.27)));
      design=stroke(r-2.17-petal*3.87,.036)+.7*stroke(r-1.86-petal*3.62,.013);
      centre=stroke(r-1.12-inner*3.2,.027)+.55*stroke(r-1.25-inner*3.54,.012);
      orbit+=stroke(r-6.36-.13*sin(36.*b),.015);
    }
    float wave=abs(r-8.7*fract(age*(1.+fox)));
    vec3 rgb=base+bloom*(.38*fog+.46*smoothstep(.57,.82,fog)+.23*centre+.34*exp(-wave*1.81));
    rgb+=gold*(orbit+.58*design*step(r,6.7))*(.81+.19*pulse);
    rgb+=bloom*exp(-edge*2.69)*.54+vec3(.92,.47,.19)*burst*exp(-abs(r-4.)*.52);
    float cover=(1.-smoothstep(7.,10.7,abs(p.x)))*(1.-smoothstep(8.,12.35,abs(p.y)));
    gl_FragColor=vec4(rgb,energy*cover*(.68+.28*clamp(orbit+design,0.,1.))*(1.-.51*warning));
  }
`

export class LegendStage{
  constructor(view){
    this.view=view
    const {scene,glow:{turbulence}}=view
    const uniforms=this.uniforms={noiseMap:{value:turbulence},age:{value:0},energy:{value:0},fade:{value:0},
      fox:{value:0},aspect:{value:1},pulse:{value:0},warning:{value:0},burst:{value:0},power:{value:0}}
    this.sky=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
      uniforms,transparent:true,depthTest:false,depthWrite:false,fragmentShader:sky,
      vertexShader:'varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}'
    }))
    this.sky.renderOrder=-2
    this.sky.frustumCulled=false
    this.floor=new T.Mesh(new T.PlaneGeometry(22,25),new T.ShaderMaterial({
      uniforms,transparent:true,depthWrite:false,fragmentShader:paving,
      vertexShader:'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}'
    }))
    this.floor.renderOrder=-1
    this.floor.position.set(0,.034,-12)
    this.floor.rotation.x=-Math.PI*.5
    scene.add(this.sky,this.floor)
  }
  draw(g,fx){
    const {scene,glow:l,camera,renderer}=this.view
    this.sky.visible=this.floor.visible=false
    if(this.chrono)this.chrono.group.visible=false
    if(this.fox)this.fox.group.visible=false
    if((!g.chrono&&!g.fox)||g.divine.intro>0)return
    const id=g.operator
    if(!this[id]){
      this[id]=g.fox?new FoxSpirit(scene,this.uniforms):new ClockCourt(scene,this.uniforms)
      this[id].group.visible=false
      if(g.chrono)renderer.initTexture(this.chrono.dial.material.map)
      renderer.compileAsync(scene,camera)
    }
    const show=this[id],low=fx.low||l.quiet
    show.passive(g,l,low)
    const impact=g.time-(g.fox?g.fox.moon:g.chrono.rewind)
    const burst=sat(1-impact/.92)
    if(!g.activeSkill&&!burst)return
    const t=g.skillDuration-g.skillLeft
    const fade=g.fox?sat(g.skillLeft*2.7):g.activeSkill?1:0
    const heat=sat(t*3.1)*Math.max(fade,burst)
    const warning=g.danger.length?1:g.boss?.61:0
    const u=this.uniforms
    u.age.value=g.activeSkill?t:t+impact
    u.fox.value=g.fox?1:0
    u.aspect.value=camera.aspect
    u.pulse.value=(1-(t*(g.fox?2:1))%1)**3
    u.burst.value=burst
    u.power.value=g.fox?g.fox.spent/9:sat(t/g.skillDuration)
    u.warning.value=warning
    u.energy.value=heat*(l.quiet?.56:1)
    // A guardian fills the middle of the road. Move the apparition to
    // the left on wide screens, or behind the guardian in portrait.
    const room=sat((camera.aspect-1)/.57)
    const retreat=g.boss?sat(g.boss.age*1.69):fx.finale?sat(fx.finale.t*1.9):0
    u.fade.value=heat*(1-warning*(.52-retreat*room*.24))*(l.quiet?.78:1)
    const root=show.group
    root.position.set(-9.26*room*retreat,retreat*(.74+.66*room),-retreat*(9.4-15.95*room))
    root.scale.setScalar(1-retreat*(.27+.28*room))
    this.sky.visible=this.floor.visible=show.group.visible=true
    show.animate(g,l,low,u,camera.aspect)
  }
}
