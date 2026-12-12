import * as T from 'three'
import { deck, fires, SPAN } from './bridge-deck.js'
import pavementUrl from '../assets/road.webp'
import harborUrl from '../assets/ruins.webp'

// A small tiling noise field, shared between rust, dust and smoke. Its rough
// and smooth octaves are precomputed once instead of evaluating noise per pixel.
function weather() {
  const size=256, pixels=new Uint8Array(size*size*4)
  const cells=Float32Array.from({length:size*size},()=>Math.random())
  function octave(x,y,n) {
    const u=x*n/size,v=y*n/size
    const x0=Math.floor(u), y0=Math.floor(v)
    const x1=(x0+1)%n, y1=(y0+1)%n
    const a=u-x0,b=v-y0
    const p=(1-a)*cells[y0*size+x0]+a*cells[y0*size+x1]
    const q=(1-a)*cells[y1*size+x0]+a*cells[y1*size+x1]
    return (1-b)*p+b*q
  }
  for (let i=0;i<cells.length;i++) {
    const x=i%size,y=Math.floor(i/size)
    const fine=.5*octave(x,y,64)+.25*octave(x,y,128)+.25*cells[i]
    const mid=.5*octave(x,y,16)+.25*octave(x,y,32)+.25*fine
    pixels[i*4]=255*fine
    pixels[i*4+1]=255*mid
    pixels[i*4+2]=255*(.47*octave(x,y,4)+.24*octave(x,y,8)+.29*mid)
    pixels[i*4+3]=255*cells[i]
  }
  const texture=new T.DataTexture(pixels,size,size)
  texture.wrapS=texture.wrapT=T.RepeatWrapping
  texture.generateMipmaps=true
  texture.magFilter=T.LinearFilter
  texture.minFilter=T.LinearMipmapLinearFilter
  texture.needsUpdate=true
  return texture
}

function harbor(uniforms) {
  const mesh=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms,depthWrite:false,
    vertexShader:`
      varying vec2 p;
      void main() {
        float aspect=projectionMatrix[1][1]/projectionMatrix[0][0];
        vec2 crop=min(vec2(1.),vec2(aspect/1.778,1.778/aspect));
        p=(uv-vec2(.5,.69))*crop+vec2(.5,.69);
        gl_Position=vec4(position.xy,.99999,1.);
      }
    `,
    fragmentShader:`
      uniform sampler2D ruins;
      varying vec2 p;
      void main() {
        vec3 rgb=texture2D(ruins,p).rgb;
        rgb*=vec3(.88,.925,.955);
        rgb+=vec3(.06,.024,.002)*max(rgb.r-rgb.g,0.);
        gl_FragColor=vec4(rgb,1.);
      }
    `
  }))
  mesh.frustumCulled=false
  // Only sample the full-size backdrop where the roadway leaves sky visible.
  mesh.renderOrder=30
  return mesh
}

const coloring=`
  uniform sampler2D weather;
  uniform float phase;
  uniform float flicker;
  varying vec3 p;
  float fireLight(vec2 xz) {
    vec2 v=xz-vec2(sign(xz.x)*8.72,xz.x<0.?8.:40.);
    return flicker*max(0.,1./(1.+dot(v,v)*.34)-.06);
  }
  vec3 air(vec3 rgb,float s) {
    return mix(rgb,vec3(.365,.42,.427),smoothstep(15.,62.,s));
  }
`

function roadway(uniforms) {
  const road=new T.Mesh(new T.PlaneGeometry(14.6,94),new T.ShaderMaterial({
    uniforms,
    vertexShader:`
      varying vec3 p;
      void main(){
        p=vec3(position.x,0.,38.+position.y);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }
    `,
    fragmentShader:coloring+`
      uniform sampler2D paving;
      void main(){
        float s=p.z+phase;
        vec2 lane=vec2(p.x/14.6+.5,s/16.);
        vec3 rgb=texture2D(paving,lane).rgb;
        vec3 patina=texture2D(weather,vec2(p.x,s)/16.).rgb;
        // Cool diffuse light, dust and streaks of oil. The barrier casts a
        // soft contact shadow and the steel towers throw longer angled shadows.
        float edge=smoothstep(5.7,7.2,abs(p.x));
        float track=mod(s+p.x*.53+13.,64.)-32.;
        float shadow=1.-smoothstep(1.1,2.4,abs(track));
        float pole=1.-smoothstep(.04,.11,abs(mod(s+p.x*.53,4.)-2.));
        float shade=1.-.55*edge-.25*shadow-.23*pole*edge;
        vec3 dust=vec3(.029,.028,.024)*(patina.b*3.-1.);
        rgb=(rgb*vec3(1.02,1.107,1.124)+dust)*shade;
        float joint=abs(fract(lane.y+.5)-.5)*16.;
        rgb*=.62+.38*smoothstep(.035,.082,joint);
        rgb+=.105*(1.-smoothstep(.009,.027,abs(joint-.052)));
        rgb+=vec3(.42,.153,.051)*fireLight(vec2(p.x,mod(s,64.)));
        gl_FragColor=vec4(air(rgb,p.z),1.);
      }
    `
  }))
  road.rotation.x=-Math.PI/2
  road.position.z=-38
  return road
}

function structure(uniforms) {
  const material=new T.ShaderMaterial({
    uniforms,
    vertexShader:`
      uniform float phase;
      attribute vec3 tint;
      attribute float anchor;
      varying vec3 p;
      varying vec3 paint;
      varying vec2 uvw;
      flat varying float glass;
      varying float distanceToHero;
      void main(){
        vec4 v=vec4(position,1.);
        v.z+=anchor-mod(anchor-phase+6.,64.)+6.;
        distanceToHero=-v.z;
        p=position;
        vec3 n=normal;
        if(abs(n.y)>.67) uvw=p.xz;
        else if(abs(n.z)>.67) uvw=p.xy;
        else uvw=p.zy;
        uvw+=vec2(n.z*.13,n.y*.19);
        vec3 light=vec3(.6,.7,.733)+vec3(.598,.55,.446)*max(0.,dot(n,vec3(.423,.849,-.316)));
        float backLight=max(dot(n,vec3(-.6,.33,-.7)),0.);
        paint=tint*light+vec3(.071,.084,.089)*backLight;
        glass=tint.g<tint.b && tint.g<.2 ? 1. : 0.;
        paint+=glass*vec3(.064,.084,.102)*max(0.,n.y);
        if(tint.r>.8) paint+=vec3(.137,.067,.011);
        gl_Position=projectionMatrix*modelViewMatrix*v;
      }
    `,
    fragmentShader:coloring+`
      uniform sampler2D paving;
      varying vec2 uvw;
      flat varying float glass;
      varying vec3 paint;
      varying float distanceToHero;
      void main() {
        vec4 grit=texture2D(weather,uvw*.31);
        float oxidation=smoothstep(.49,.74,grit.b*.57+grit.g*.27+grit.r*.16);
        vec3 rgb=mix(paint,vec3(.319,.181,.107),oxidation*.81);
        rgb*=.52+.64*grit.r+.31*grit.a;
        rgb+=.115*smoothstep(.71,.76,grit.r);
        if (glass>.5) {
          float fractures=abs(grit.g+grit.r*.18-.57);
          rgb*=vec3(.63,.74,.82);
          rgb+=vec3(.106,.143,.177)*smoothstep(.34,.66,grit.b);
          rgb+=.14*(1.-smoothstep(.003,.014,fractures));
        }
        if (p.y<0. && abs(p.x)<10.29) {
          // Grit along the shoulder and a dark pool of oil under each wreck.
          float s=-p.z;
          float car=p.x<0. ? min(abs(s-6.56),abs(s-33.66)) :
            min(min(abs(s-18.36),abs(s-38.55)),abs(s-52.1));
          float shade=.34+.56*smoothstep(2.14,3.21,car);
          float u=.045+(abs(p.x)-7.)*.077;
          rgb=texture2D(paving,vec2(u,s/12.)).rgb*vec3(.77,.72,.68)*shade;
        }
        rgb*=.71+.29*smoothstep(0.,.68,p.y);
        rgb+=vec3(.731,.26,.052)*fireLight(vec2(p.x,-p.z));
        gl_FragColor=vec4(air(rgb,distanceToHero),1.);
      }
    `
  })
  const mesh=new T.Mesh(deck(),material)
  mesh.frustumCulled=false
  return mesh
}

// Billboards share one small mesh. The smoke rises away from the playable
// lanes. Flame, floating embers and dark smoke use the same packed noise.
function blazes(uniforms) {
  const pos=[], params=[], indices=[]
  function card(x,y,s,width,height,kind) {
    const k=pos.length/3
    for (const v of [0,1]) for (const u of [-1,1]) {
      pos.push(x,y,s)
      params.push(u,v,width,height,kind)
    }
    indices.push(k,k+1,k+2,k+1,k+3,k+2)
  }
  for (const [x,s] of fires) {
    card(x,.86,s,4.12,7.41,0)
    card(x,.29,s,4.41,3.72,1)
    for(let k=0;k<6;k++) {
      card(x+(k%3-1)*.394,.71+(k%2)*.116,s-.612+k*.235,
        1.44+(k%2)*.331,2.15+k%3*.47,k+2)
    }
    for(let k=0;k<32;k++) card(x,1.073,s-.51,.033,.114,k+8)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  const data=new T.InterleavedBuffer(new Float32Array(params),5)
  g.setAttribute('size',new T.InterleavedBufferAttribute(data,4,0))
  g.setAttribute('mode',new T.InterleavedBufferAttribute(data,1,4))
  g.setIndex(indices)
  const mesh=new T.Mesh(g,new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms,
    vertexShader:`
      uniform float phase;
      uniform float t;
      attribute vec4 size;
      attribute float mode;
      varying vec2 q;
      flat varying float seed;
      varying float fade;
      void main(){
        float s=mod(position.z-phase+7.,64.)-7.;
        vec4 v=modelViewMatrix*vec4(position.x,position.y,-s,1.);
        q=size.xy;
        seed=mode;
        fade=1.-smoothstep(16.,46.,s);
        float direction=sign(position.x);
        v.xy+=q*size.zw*vec2(.5,1.);
        if(mode==0.) v.x+=q.y*direction*1.26;
        else if(mode>=8.) {
          float a=fract(mode*.7812+t*(.65+fract(mode*.3791)*.73));
          v.x+=sin(mode*45.)+sin(a*3.+mode)*.39+direction*a;
          v.y+=a*4.66;
          fade*=1.-a;
        }
        gl_Position=projectionMatrix*v;
      }
    `,
    fragmentShader:`
      uniform sampler2D weather;
      uniform float t;
      uniform float flicker;
      varying vec2 q;
      flat varying float seed;
      varying float fade;
      void main() {
        vec4 f=vec4(1.,.568,.157,1.);
        if(seed==0.) {
          vec2 uv=vec2(q.x*.43,q.y-t*.159);
          vec3 cloud=texture2D(weather,uv).rgb;
          float n=cloud.b*.57+cloud.g*.43;
          float alpha=smoothstep(.07,.65,n+.165-abs(q.x)*.379-q.y*.226);
          vec3 smoke=mix(vec3(.035,.05,.063),vec3(.31,.329,.321),n);
          f=vec4(smoke,alpha*(1.-q.y)*smoothstep(.0,.08,q.y));
        } else if (seed==1.) {
          float glow=max(0.,1.-length(vec2(q.x,(q.y-.38)*1.63)));
          f=vec4(1.,.282,.026,glow*.39*flicker);
        } else if (seed<8.) {
          vec2 uv=vec2(q.x*.26+seed*.563,q.y*.47-t*.67);
          vec3 n=texture2D(weather,uv).rgb;
          float flame=.789-q.y-abs(q.x+(n.g-.5)*.872)*.734+
            (n.b-.5)*1.04+(n.r-.5)*.54;
          vec3 rgb=mix(vec3(1.,.193,.005),vec3(1.,.953,.48),smoothstep(.08,.78,flame));
          f=vec4(rgb,smoothstep(.03,.32,flame)*(1.-q.y*q.y)*smoothstep(.0,.23,q.y));
        }
        gl_FragColor=vec4(f.rgb,f.a*fade*(1.-smoothstep(.72,1.,abs(q.x))));
      }
    `
  }))
  mesh.frustumCulled=false
  return mesh
}

export class Bridge {
  constructor(scene) {
    scene.background=new T.Color(0x253337)
    const u=this.uniforms={
      paving:{value:null},ruins:{value:null},weather:{value:weather()},
      t:{value:0},phase:{value:0},flicker:{value:1}
    }
    const loader=new T.TextureLoader()
    this.ready=Promise.all([loader.loadAsync(pavementUrl),loader.loadAsync(harborUrl)]).then(([paving,ruins])=>{
      paving.wrapT=T.RepeatWrapping
      paving.anisotropy=4
      u.paving.value=paving
      u.ruins.value=ruins
    })
    scene.add(harbor(u),roadway(u),structure(u),blazes(u))
  }
  draw(g) {
    const phase=g.distance%SPAN
    this.uniforms.phase.value=phase
    this.uniforms.t.value=g.time
    this.uniforms.flicker.value=1+.11*Math.sin(g.time*17)+.061*Math.sin(g.time*29)
  }
}
