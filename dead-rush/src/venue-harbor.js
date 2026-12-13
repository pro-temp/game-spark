import * as T from 'three'

// The horizon stays fixed while wave crests and the sun's reflection shift.
export const sunset=`
  vec3 sky(vec2 uv) {
    return texture2D(horizons,vec2(uv.x,1.-clamp(uv.y,.004,.244))).rgb;
  }
  vec3 harborDusk(vec2 p) {
    float wide=smoothstep(.48,1.57,aspect);
    float span=min(.998,.356+.36*aspect);
    float horizon=min(.176+.026*wide,.164*aspect/span);
    float x=(p.x-.5)*span+.5-.152*(1.-wide);
    float y=(p.y-horizon)*min(1.21,span/aspect)+.171;
    vec3 high=sky(vec2(x,y));
    float d=p.y-horizon;
    float r=length(vec2((p.x-.5)*(.77+.57*wide),p.y-.184));
    float fog=.64*(1.-smoothstep(.006,.205,r));
    high=high*vec3(1.,.95,.89)+vec3(.069,.081,.078);
    if(d<=0.)return mix(high,haze,fog);
    vec2 wave=vec2(x*.89,log(1.+d*6.)*2.6);
    vec3 n=texture2D(weather,wave+vec2(t*.017,-t*.24)).rgb;
    vec3 n2=texture2D(weather,wave*vec2(.86,1.62)-vec2(t*.019,t*.15)).rgb;
    vec2 bend=(n.gr+n2.bg-1.)*vec2(.047,.034);
    vec2 q=vec2(x,.172+.095*d/(.32+d))+bend*.23;
    vec3 water=sky(q);
    vec3 reflection=sky(vec2(x,.169-.16*d)+bend);
    float sun=1./(1.+pow(abs(x-.217+bend.x)*12.,2.));
    vec3 color=mix(water*vec3(.96,1.07,1.24),reflection,.14+.24*sun);
    color+=texture2D(ruins,vec2(.22+x*.55,.315-.36*d)+bend*.46).rgb*.41;
    float breaking=smoothstep(1.16,1.57,n.r+n2.r);
    color+=breaking*(vec3(.315,.245,.201)+sun*vec3(.86,.35,.067));
    color+=vec3(.54,.173,.038)*sun*(.26+.63*n.g);
    return mix(mix(high,color,smoothstep(0.,.012,d)),haze,fog);
  }
`

// Each strip of cloth has a pinned head and a free, frayed tail.
export function pennants(uniforms) {
  const pos=[],uv=[],index=[]
  for(const side of [-1,1]) {
    for(let j=0;j<5;j++){
      const x=side*7.37, z=-1.5-j*10-(side<0?5:0)
      const i=pos.length/3
      for(const dx of [-.025,.025])for(const y of [.89,2.24]){
        pos.push(x+dx,y,z)
        uv.push(-1,y)
      }
      index.push(i,i+1,i+2,i+2,i+3,i+1)
      for(let k=0;k<=14;k++) {
        const u=k/14
        for(const v of [0,1]){
          pos.push(x+side*u*1.09,2.17-u*.36-v*(.42-.18*u),z+u*.81)
          uv.push(u,v)
        }
        const a=i+4+k*2
        if(k<14)index.push(a,a+1,a+2,a+2,a+1,a+3)
      }
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(index)
  return new T.Mesh(g,new T.ShaderMaterial({
    uniforms,side:T.DoubleSide,
    vertexShader:`
      uniform float t;
      varying vec2 q;
      varying float light;
      void main(){
        vec3 p=position;
        q=uv;
        float u=max(0.,uv.x);
        float a=u*7.-t*7.1+p.z;
        p.y+=u*(.15*sin(a)+.044*sin(2.*a+uv.y));
        p.z+=u*.28*cos(a);
        light=.78+.24*cos(a);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`
      uniform sampler2D weather;
      varying vec2 q;
      varying float light;
      void main(){
        vec3 p=texture2D(weather,q*.34).rgb;
        if(q.x+p.g*.19>1.048) discard;
        vec3 rgb=q.x<0.?vec3(.192,.168,.145):
          mix(vec3(1.,.263,.027),vec3(1.,.832,.57),step(.58,fract(q.x*2.8+.19*q.y)));
        gl_FragColor=vec4(rgb*light*(.55+p.r*.81),1.);
      }`
  }))
}
