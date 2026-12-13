import * as T from 'three'
import {ease,exp} from './divine-math.js'
export class Composite{
 constructor(w,h){
   this.rt=new T.WebGLRenderTarget(w,h,{samples:0,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,generateMipmaps:true,depthBuffer:true})
   this.rt.texture.generateMipmaps=true
   this.rt.texture.colorSpace=T.NoColorSpace
   this.scene=new T.Scene()
   this.camera=new T.OrthographicCamera(-1,1,1,-1,0,1)
   const u=this.u={art:{value:this.rt.texture},accent:{value:new T.Color()},clock:{value:0},intro:{value:1},impulse:{value:0},fade:{value:0},frozen:{value:0},breaking:{value:0},aspect:{value:w/h}}
   const quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms:u,depthWrite:false,depthTest:false,
    vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`
    varying vec2 v;
    uniform sampler2D art;
    uniform vec3 accent;
    uniform float clock,fade,impulse,breaking,intro,aspect,frozen;
    float grain(vec2 p){return fract(sin(dot(p,vec2(13.251,99.71)))*8321.031);}
    vec3 br(vec2 p,float level){return max(textureLod(art,p,level).rgb-vec3(.54),vec3(0.));}
    void main(){
      vec2 d=v-.5;
      vec2 ratio=vec2(aspect,1.);
      float r=length(d*ratio);
      float shock=exp(-225.*pow(abs(r-.22-.61*(1.-breaking)),2.))*breaking;
      vec2 p=v+d*(-.046*shock+.004*sin(r*60.-clock*18.)*frozen);
      vec2 shift=d*(.0011+impulse*.005+.011*shock);
      vec3 scene=vec3(texture2D(art,p-shift).r,texture2D(art,p).g,texture2D(art,p+shift).b);
      vec3 glow=br(p,2.)*.5+br(p,3.5)*.72+br(p,5.)*1.58+br(p,6.3)*1.28;
      vec3 streak=vec3(0.);
      for(int i=-4;i<=4;i++){
        float u=float(i);
        streak+=br(p+vec2(.028*u*(1.+.13*abs(u)),0.),3.75)*.09*(1.-abs(u)/5.);
      }
      float lum=dot(scene,vec3(.299,.587,.114));
      scene=mix(vec3(lum),scene,1.14);
      scene=scene*1.04-.048+vec3(.007,.013,.025);
      scene=mix(scene,vec3(lum)*vec3(.71,.93,.98),.36*frozen);
      vec3 rgb=scene+.56*glow+.49*streak;
      float vig=1.-smoothstep(.17,1.09,r)*(.47+intro*.32);
      rgb=rgb*mix(1.,vig,fade)+.071*accent*impulse+.082*shock*accent+.117*breaking;
      rgb+=vec3(grain(gl_FragCoord.xy+clock)-.5)*.015;
      gl_FragColor=vec4(mix(texture2D(art,v).rgb,rgb,fade),1.);
    }`
   }))
   quad.frustumCulled=false
   this.scene.add(quad)
 }
 render(r,scene,cam,d,impact){
    const u=this.u,w=r.domElement.width,h=r.domElement.height
    if(w!==this.rt.width||h!==this.rt.height)this.rt.setSize(w,h)
    const t=d.prayer?d.prayer.age:0
    u.aspect.value=w/h
    u.accent.value.set(d.god.color).convertLinearToSRGB()
    u.clock.value=t;u.impulse.value=Math.min(1.12,impact)*.7
    u.intro.value=d.intro>0?1:0
    u.breaking.value=d.fracture>=0?exp(-d.fracture*5.54):0
    u.fade.value=d.intro>0?.9:d.fracture>=0?.64:.6
    u.frozen.value=d.id===2?ease(.44,.74,t)*(1-ease(2.67,2.91,t)):0
    r.setRenderTarget(this.rt)
    r.render(scene,cam)
    r.setRenderTarget(null)
    r.render(this.scene,this.camera)
 }
}
