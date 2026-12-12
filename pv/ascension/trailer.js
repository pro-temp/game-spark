import * as T from 'three'
import {Cinema} from './cinema.js'
import {Battle} from './battle.js'
import {View} from '../../dead-rush/src/view.js'
import {heroes} from '../../dead-rush/src/heroes.js'
import {people} from './actors.js'
import logo from '../../dead-rush/assets/logo.webp'

let seed=98099
Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const w=innerWidth,h=innerHeight
const canvas=document.createElement('canvas')
const gl=canvas.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:true})
const view=new View(canvas,document.createElement('canvas'),gl)
const renderer=view.renderer
renderer.setSize(w,h,false)
const cinema=new Cinema(), battle=new Battle(view)
const picture=document.createElement('canvas')
picture.width=w;picture.height=h
document.body.appendChild(picture)
const c=picture.getContext('2d',{alpha:false})
const screen=new T.Scene(),eye=new T.OrthographicCamera(-1,1,1,-1,0,1)
const target=new T.WebGLRenderTarget(w,h,{depthTexture:new T.DepthTexture(w,h),samples:2})
const uniforms={
  src:{value:target.texture},depth:{value:target.depthTexture},focal:{value:3},planes:{value:new T.Vector2()},
  time:{value:0},iris:{value:1}
}
screen.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  uniforms,depthWrite:false,depthTest:false,
  vertexShader:`varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader:`
    varying vec2 q;
    uniform sampler2D src,depth;
    uniform vec2 planes;
    uniform float time,iris,focal;
    float dist(vec2 uv) {
      float n=planes.x,f=planes.y;
      return n*f/(f-(f-n)*texture2D(depth,uv).r);
    }
    void main() {
      vec2 p=(q-.5)*vec2(1.778,1.);
      float z=dist(q);
      float blur=iris*smoothstep(.15,.97,abs(z-focal)/focal);
      vec3 raw=texture2D(src,q).rgb;
      blur*=1.-.83*smoothstep(.54,.95,max(raw.r,max(raw.g,raw.b)));
      vec3 col=raw;
      vec3 bloom=vec3(0.);
      for(int j=0;j<12;j++){
        float a=float(j)*2.39996;
        vec2 delta=vec2(.56*cos(a),sin(a))*sqrt((float(j)+.7)/12.);
        col+=texture2D(src,q+delta*(.0007+blur*.009)).rgb;
        vec3 hot=texture2D(src,q+delta*.023).rgb;
        bloom+=max(hot-.66,vec3(0.));
      }
      col/=13.;
      col+=bloom*.041;
      float l=dot(col,vec3(.22,.68,.10));
      col=mix(vec3(l),col,1.19);
      col=1.105*(col-.19)+.19;
      col*=1.0-min(.56,dot(p,p)*.55);
      col+=vec3(.013,.022,.031)*(1.-smoothstep(.02,.56,l));
      col+=.021*(fract(52.982*fract(dot(gl_FragCoord.xy+time,vec2(.06711,.00584))))-.5);
      gl_FragColor=vec4(col,1.);
    }`
})))
const mark=new Image()
mark.src=logo
window.ready=Promise.all([mark.decode(),cinema.ready,view.bridge.ready,view.cast.ready,
  ...[1,2,3,6].map(j=>view.cast.chiefs.prepare(j).ready)]).then(()=>true)

function renderScene({scene,camera,focus},time,iris) {
  uniforms.focal.value=focus
  uniforms.planes.value.set(camera.near,camera.far)
  uniforms.iris.value=iris
  uniforms.time.value=time*30
  renderer.setRenderTarget(target)
  renderer.render(scene,camera)
  renderer.setRenderTarget(null)
  renderer.render(screen,eye)
  c.drawImage(canvas,0,0,w,h)
}
const sat=t=>Math.max(0,Math.min(1,t))
const smooth=(t,a,b)=>{const u=sat((t-a)/(b-a));return u*u*(3-2*u)}
const strip=(size)=>{
  c.fillStyle='#030406'
  c.fillRect(0,0,w,size*h);c.fillRect(0,h-size*h,w,size*h)
}
const debug=gl.getExtension('WEBGL_debug_renderer_info')
console.log(gl.getParameter(debug.UNMASKED_RENDERER_WEBGL))

function letters(value,x,y,px,color,tracking=0,align='left'){
  c.font='1000 '+px+'px "Microsoft YaHei","Noto Sans CJK SC",sans-serif'
  c.textAlign=align
  c.textBaseline='middle'
  c.letterSpacing=tracking+'px'
  c.fillStyle=color
  c.fillText(value,x,y)
  c.letterSpacing='0px'
}
const accent=['#cfff36','#ffad48','#e195ff']
function signature(id,t){
  const a=smooth(t,2.61,2.92),b=smooth(t,3.79,4.07)
  const hero=heroes[people[id]], color=accent[id]
  if(a<=0 || b>=1)return
  c.save()
  c.scale(w/1920,h/1080)
  c.globalAlpha=a*(1-b)
  const black=c.createLinearGradient(0,0,1070,0)
  black.addColorStop(0,'#020610f2');black.addColorStop(.62,'#060810bb');black.addColorStop(1,'#06091300')
  c.fillStyle=black;c.fillRect(0,0,1070,1080)
  c.translate(188-(1-a)*284-73*b+(t-3)*11,531)
  c.transform(1,-.026,-.132,1,0,0)
  c.fillStyle=color
  c.fillRect(0,-187,59,9)
  letters('通关第 0'+hero.unlock+' 波解锁',78,-184,34,color,4)
  c.shadowColor='#000';c.shadowBlur=16
  c.lineJoin='round'
  const white=c.createLinearGradient(0,-122,0,76)
  white.addColorStop(0,'#fff');white.addColorStop(.73,'#f2efe7');white.addColorStop(1,color)
  letters(hero.name,-11,-22,208,white,2)
  c.shadowBlur=0
  c.lineWidth=4;c.strokeStyle='#fff8'
  c.letterSpacing='2px';c.strokeText(hero.name,-11,-22);c.letterSpacing='0px'
  c.shadowBlur=0
  c.fillStyle=color;c.fillRect(0,117,458,4)
  letters(hero.skill,0,179,55,color,14)
  for(let j=0;j<3;j++){
    c.fillStyle=color
    c.beginPath();c.moveTo(357+j*36,150);c.lineTo(373+j*36,150)
    c.lineTo(350+j*36,203);c.lineTo(334+j*36,203);c.fill()
  }
  c.restore()
}
function badge(id,t){
  const a=smooth(t,0,.21)*(1-smooth(t,2.87,3.17))
  c.save();c.scale(w/1920,h/1080);c.globalAlpha=a
  c.fillStyle='#03080dcc';c.fillRect(79,872,394,70)
  c.fillStyle=accent[id];c.fillRect(79,872,9,70)
  letters(heroes[people[id]].skill,116,906,34,accent[id],5)
  letters('实机战斗',319,907,25,'#fcf6e5',3)
  c.restore()
}
function endTitle(t){
  const k=1-smooth(t,1.99,2.4)
  const size=.526+.23*Math.exp(-t*16)-.015*t
  const width=w*size,height=width*mark.naturalHeight/mark.naturalWidth
  c.save()
  c.globalAlpha=k
  c.drawImage(mark,(w-width)/2,h*.444-height/2,width,height)
  c.translate(w*.5,h*.754)
  c.scale(w/1920,h/1080)
  c.globalAlpha=k*smooth(t,.16,.47)
  letters('高 阶 主 角 觉 醒',0,-43,53,'#ffe1a1',7,'center')
  c.fillStyle='#f6aa52';c.fillRect(-437,-44,133,3);c.fillRect(304,-44,133,3)
  letters('进入武器试射场，按 4 / 5 / 6 体验',0,41,32,'#f8f2e5',3,'center')
  c.restore()
}
function flare(t,color){
  if(t<0 || t>.34)return
  const k=(1-t/.34)**4
  c.save()
  c.globalCompositeOperation='screen'
  c.globalAlpha=.48*k
  const line=c.createLinearGradient(0,0,w,0)
  line.addColorStop(0,color);line.addColorStop(.49,'#ffffe6');line.addColorStop(1,color)
  c.fillStyle=line;c.fillRect(0,0,w,h)
  c.globalAlpha=.8*k
  c.fillRect(0,h*.5,w,5)
  c.restore()
}
function frame(f) {
  const time=f/60
  if(f<144){
    if(f<72)renderScene(battle.draw(-2,f),time,.56)
    else renderScene(battle.draw(-1,f-72),time,.54)
    flare((f-72)/60,'#ff6316')
    c.fillStyle='rgba(0,0,0,'+Math.max(1-sat(time*6),smooth(f,126,143))+')'
    c.fillRect(0,0,w,h)
    strip(.092)
  }else if(f<1584){
    const id=Math.floor((f-144)/480),j=(f-144)%480,t=j/60
    if(j<288){
      renderScene(cinema.draw(id,t),time,j<72?.93:.64)
      signature(id,t)
      flare(t,accent[id])
      flare(t-2.417,accent[id])
      strip(.092)
    }else{
      renderScene(battle.draw(id,j-288),time,.13)
      flare(t-4.8,accent[id])
      strip(.052+.04*Math.exp(-(t-4.8)*11))
      badge(id,t-4.8)
    }
  }else if(f<1680){
    renderScene(cinema.draw(3,(f-1584)/60),time,.65)
    flare((f-1584)/60,'#ff9818')
    strip(.092)
  }else{
    const t=(f-1680)/60
    c.fillStyle='#04080c';c.fillRect(0,0,w,h)
    const ambient=c.createRadialGradient(w*.51,h*.48,1,w*.51,h*.48,w*.58)
    ambient.addColorStop(0,'#421b0f')
    ambient.addColorStop(1,'#05090e')
    c.fillStyle=ambient;c.fillRect(0,0,w,h)
    for(let j=0;j<140;j++){
      const x=w*((j*.3617+t*.04)%1),y=h*(1-(j*.7623+t*(.07+j%6*.013))%1)
      c.fillStyle=j%2?'#ff8612ad':'#ffda85a1';c.fillRect(x,y,w*.0011,w*.0018)
    }
    endTitle(t)
    flare(t,'#ff9b16')
    strip(.092)
  }
}
window.capture=f=>{
  frame(f)
  return picture.toDataURL('image/jpeg',.967).split(',')[1]
}
