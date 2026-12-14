import * as T from 'three'

// The lower pairs curve towards the player, the upper pairs rise behind
// the ears. Sweep a tapered, elliptical coat along each independent spine.
const paths=[
  [[0,-2,-1],[-1,-.2,-2],[.67,2.18,-2.35],[.26,3.39,-2.68],[-1.06,4.28,-3.19]],
  [[0,-2,-1],[2,.5,-1.8],[3.43,2.38,-2.3],[4.9,3.28,-1.2],[5.64,4.39,.48]],
  [[.4,-2,-1],[3.96,-.09,-1.6],[5.78,1.57,-.36],[8.17,1.71,.48],[9.88,3.41,.38]],
  [[.4,-2,-1],[3.57,-1.78,-.45],[6.88,-.24,1.1],[9.51,-.48,2.46],[11.3,.61,3.81]],
  [[.7,-2,-.6],[4.12,-2.57,.29],[7.1,-2.91,2.22],[8.63,-1.87,5.5],[8.38,-.33,7.87]]
]
function coat(){
  const points=[],uv=[],ids=[],indices=[]
  const n=24,steps=52
  const A=new T.Vector3(),B=new T.Vector3(),p=new T.Vector3(),axis=new T.Vector3()
  for(let id=-4;id<=4;id++){
    const path=new T.CatmullRomCurve3(paths[Math.abs(id)].map(([x,y,z])=>new T.Vector3(id<0?-x:x,y,z)))
    for(let i=0;i<=steps;i++){
      const t=i/steps
      path.getPoint(t,p)
      path.getTangent(t,axis)
      A.set(-axis.y,axis.x,0).normalize()
      B.crossVectors(axis,A)
      const size=(Math.abs(id)===0?.93:1.34)*(.006+Math.sin(Math.PI*t)**.78)*(.76+.53*t)
      const offset=points.length/3
      for(let j=0;j<n;j++){
        const a=2*Math.PI*j/n
        const x=Math.cos(a)*size,y=Math.sin(a)*size*.82
        points.push(p.x+A.x*x+B.x*y,p.y+A.y*x+B.y*y,p.z+A.z*x+B.z*y)
        uv.push(t,a)
        ids.push(id)
        if(!i)continue
        const b=offset+j,c=offset+(j+1)%n
        indices.push(b-n,c-n,b,c-n,c,b)
      }
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setAttribute('strand',new T.Float32BufferAttribute(ids,1))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return geo
}
const vertexShader=`
  attribute float strand;
  varying vec3 n,eye;
  varying vec2 coat;
  varying float lit;
  uniform float age,pulse,burst,power;
  void main(){
    coat=uv;
    float t=uv.x;
    float id=abs(strand);
    float pitch=age*3.93-t*6.18+strand*1.56;
    float reach=smoothstep(.17,1.,t);
    float wake=sin(age*5.4+strand*.72-t*10.6);
    lit=step(max(.5,id*2.-step(0.,-strand)+.5),power*9.);
    vec3 p=position;
    p.y+=reach*(.61*sin(pitch)+.29*wake+pulse*.17);
    p.z+=reach*(.89*cos(pitch*.73)+.24*wake+burst*1.37)*min(1.,id);
    p.x+=reach*(.53*cos(pitch)+.57*burst*sign(strand));
    p*=.73+.27*smoothstep(.0,.91,age);
    n=normalMatrix*normal;
    vec4 loc=modelViewMatrix*vec4(p,1.);
    eye=-loc.xyz;
    gl_Position=projectionMatrix*loc;
  }
`
const fragmentShader=`
  varying vec3 n,eye;
  varying vec2 coat;
  varying float lit;
  uniform float age,fade,burst,pulse;
  uniform sampler2D noiseMap;
  void main(){
    vec3 N=normalize(n),E=normalize(eye);
    float light=.5+.5*N.y,edge=1.-abs(dot(N,E));
    float t=coat.x,theta=coat.y;
    float a=theta+t*1.82+.16*sin(t*5.8+theta*2.-age*3.);
    vec2 uv=vec2(t*.69-age*.32,a*.477465);
    vec2 silk=texture2D(noiseMap,uv).rg;
    vec2 hairs=texture2D(noiseMap,uv*vec2(3.,3.)+silk.r*.13).rg;
    float grain=.41*silk.r+.21*silk.g+.18*hairs.r+.2*hairs.g;
    float tip=t+.17*(grain-.5)+.049*sin(6.*a+t*19.);
    float white=smoothstep(.68-.16*lit,.84-.14*lit,tip);
    float shine=pow(.5+.5*cos(a*3.+t*17.-age*4.),26.);
    vec3 co=mix(vec3(.128,.001,.071),vec3(.92,.006,.134),.29*light+.51*grain+.17*t);
    co+=vec3(.78,.14,.28)*(light*.21+smoothstep(.51,.78,grain)+.24*lit);
    co=mix(co,vec3(1.,.38,.44)+vec3(.0,.46,.36)*(grain+.35*light),white);
    co+=vec3(1.,.58,.14)*shine*(.28+.76*lit);
    float seam=abs(cos(5.*theta+t*13.)+.9*cos(t*7.));
    co+=vec3(1.,.61,.14)*(1.-smoothstep(.017,.09,seam))*smoothstep(.32,.49,t)*(1.-smoothstep(.58,.72,t));
    co+=vec3(1.,.47,.43)*edge*edge+vec3(.32,.11,.07)*(pulse+burst);
    gl_FragColor=vec4(co,fade);
  }
`

export function foxTails(uniforms){
  return new T.Mesh(coat(),new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,transparent:true}))
}
