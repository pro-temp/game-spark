import * as T from 'three'
import { Firebird } from './firebird.js'
import { skillReach } from './combat-range.js'

// The ice lies just above the road, below the red attack telegraphs.
// The barrier is a transparent shell around the soldier, with a travelling
// highlight for each blocked hit. Only the active skill submits a mesh.
const vertexShader=`
  varying vec2 tex;
  varying vec3 n,eye;
  void main(){
    tex=uv;
    n=normalMatrix*normal;
    vec4 point=modelViewMatrix*vec4(position,1.);
    eye=-point.xyz;
    gl_Position=projectionMatrix*point;
  }
`
const ice=`
  varying vec2 tex;
  uniform float t,fade;
  void main(){
    vec2 p=tex*vec2(14.,${skillReach.toFixed(2)});
    vec2 q=p+sin(p.yx*2.7)*.036;
    float crack=abs(sin(q.x*2.+q.y*.6)+cos(q.y*1.8)+.23*sin(q.y*4.2-q.x*2.9));
    float shine=(1.-smoothstep(.0,.054,crack))+.37*(1.-smoothstep(.02,.32,crack));
    float sweep=pow(max(0.,cos(p.y*1.2-t*3.4)),14.);
    float rim=smoothstep(.953,1.,tex.y);
    float crystal=.5+.5*cos(q.x*3.-q.y*2.+sin(q.x*7.));
    float alpha=.26+shine*.31+sweep*.12+rim*.47;
    vec3 ice=mix(vec3(.025,.28,.59),vec3(.06,.76,1.),crystal*.43+sweep*.56);
    gl_FragColor=vec4(ice+shine*.73+sweep*.22+rim*vec3(.54,1.,1.),
      alpha*fade*smoothstep(.0,.1,tex.y));
  }
`
const shield=`
  varying vec3 n,eye;
  varying vec2 tex;
  uniform float t,fade,pulse;
  void main(){
    vec2 tile=tex*vec2(18.,8.66);
    vec2 h=vec2(1.,1.732);
    vec2 a=mod(tile,h)-h*.5;
    vec2 b=mod(tile+h*.5,h)-h*.5;
    vec2 p=abs(dot(a,a)<dot(b,b)?a:b);
    float side=max(p.x,dot(p,vec2(.5,.866)));
    float border=smoothstep(.445,.493,side);
    float bevel=smoothstep(.27,.5,side);
    float rim=pow(1.-max(0.,dot(normalize(n),normalize(eye))),2.);
    float band=pow(max(0.,cos(tex.y*12.-t*4.)),14.);
    vec3 heat=mix(vec3(1.,.17,.01),vec3(1.,.78,.14),border*.68+rim+band*.29);
    float opacity=.036+.98*rim+border*(.32+.49*rim)+pulse*.13+.09*band+bevel*.11;
    heat+=vec3(1.,.68,.49)*border*(band*.73+pulse+.15)+rim*rim;
    gl_FragColor=vec4(heat,opacity*fade);
  }
`
export class SkillVisuals {
  constructor(scene) {
    this.firebird=new Firebird(scene)
    this.uniforms={t:{value:0},fade:{value:0},pulse:{value:0}}
    const layer=(geometry,fragmentShader)=>{
      const surface=new T.Mesh(geometry,new T.ShaderMaterial({
        uniforms:this.uniforms,transparent:true,depthWrite:false,vertexShader,fragmentShader
      }))
      scene.add(surface)
      return surface
    }
    this.ice=layer(new T.PlaneGeometry(13.84,skillReach),ice)
    this.ice.rotation.x=-Math.PI/2
    this.ice.position.set(0,.032,-skillReach*.5)
    this.ice.renderOrder=-1
    this.shield=layer(new T.SphereGeometry(1.87,36,22),shield)
    this.shield.renderOrder=2
  }
  draw(g) {
    this.firebird.draw(g)
    this.ice.visible=g.activeSkill==='frost'
    this.shield.visible=g.activeSkill==='guard'
    if(!this.ice.visible && !this.shield.visible) return
    const pulse=g.pulseLock/.4
    this.uniforms.t.value=g.time
    this.uniforms.fade.value=Math.min(1,g.skillLeft*5)
    this.uniforms.pulse.value=pulse
    if (this.shield.visible) {
      this.shield.position.set(g.hero.x,1.39,-.19)
      this.shield.rotation.y=g.time*.385
      this.shield.scale.setScalar(1+.044*pulse)
    }
  }
}
