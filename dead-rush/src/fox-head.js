import * as T from 'three'

// Sculpt the skull in horizontal rings. The muzzle protrudes only along
// the midline, leaving room for cheek ruffs on either side of the jaw.
function mask(){
  const v=[],idx=[],part=[]
  function loft(rows,kind,point,n=22){
    for(let i=0;i<rows.length;i++){
      const offset=v.length/3
      for(let j=0;j<n;j++){
        const a=Math.PI*2*j/n
        v.push(...point(rows[i],Math.sin(a),Math.cos(a)))
        part.push(kind)
        if(!i)continue
        const p=offset+j,q=offset+(j+1)%n
        idx.push(p-n,q-n,p,q-n,q,p)
      }
    }
  }
  const section=([y,x,z,w,d],c,s)=>[x+c*w,y,z+s*d]
  loft([
    [-1.77,.018,1.23,.03,.23],[-1.68,.29,1.15,.31,.39],
    [-1.57,.43,.92,.64,.56],[-1.43,.52,.65,.88,.74],
    [-1.34,.63,.29,1.04,.97],[-1.21,.84,.1,1.12,1.12],
    [-1.04,1.04,.02,1.13,1.03],[-.84,1.24,0,1.15,.86],
    [-.64,1.45,-.02,1.17,.73],[-.41,1.63,-.05,1.18,.53],
    [-.18,1.72,-.06,1.23,.36],[.11,1.73,-.04,1.29,.21],
    [.31,1.67,0,1.37,.154],[.53,1.6,.02,1.41,.13],
    [.78,1.52,.03,1.43,.09],[1.02,1.42,-.02,1.38,.042],
    [1.24,1.24,-.07,1.21,.021],[1.45,.99,-.13,.93,0],
    [1.61,.63,-.19,.63,0],[1.69,.32,-.21,.39,0],[1.73,.02,-.23,.04,0]
  ],0,([y,w,z,d,nose],c,s)=>[w*c,y,z+d*s+nose*Math.max(0,s)**6],68)
  loft([[-1.53,0,2.16,.04,.06],[-1.43,0,2.21,.17,.13],[-1.24,0,2.25,.31,.21],
    [-1.13,0,2.23,.275,.15],[-1.09,0,2.21,.053,.06]],1,section)
  for(const side of [-1,1]){
    const mirror=rows=>rows.map(([y,x,...rest])=>[y,x*side,...rest])
    loft(mirror([
      [.59,1.2,-.34,.71,.52],[1.18,1.35,-.36,.82,.56],[1.59,1.52,-.36,.74,.46],
      [2.06,1.74,-.26,.55,.34],[2.46,1.91,-.15,.38,.26],[2.85,2.12,-.06,.22,.16],
      [3.32,2.33,.034,.012,.023]
    ]),2,section)
    // Flame-shaped side locks. Independent layers keep a pointed silhouette
    // as the spirit turns to face the player.
    for(let j=0;j<4;j++){
      const x=1.27-.125*j,y=.49-.405*j,z=.49+.081*j
      loft(mirror([
        [y-.99,x+.02,z-.38,.028,.03],[y-.73,x+.26,z-.19,.48,.34],
        [y-.36,x+.35,z-.14,.58,.43],[y-.07,x+.39,z-.23,.66,.39],
        [y+.2,x+.66,z-.34,.47,.28],[y+.41,x+1.03,z-.41,.29,.21],
        [y+.57,x+1.49,z-.5,.04,.02],[y+.59,x+1.61,z-.54,.008,.004]
      ]),3,section,14)
    }
    // Slender golden rings and lacquered droplets suspended below the ears.
    for(let j=0;j<2;j++){
      const x=1.84+.23*j,y=-.53+.17*j
      loft(mirror([[y-.57,x,.64,.013,.013],[y-.28,x,.64,.12,.12],
        [y-.19,x,.64,.1,.1],[y-.09,x,.64,.021,.02],[y+.74,x,.64,.026,.026]]),4+j,section,10)
    }
  }
  const mesh=new T.BufferGeometry()
  mesh.setAttribute('position',new T.Float32BufferAttribute(v,3))
  mesh.setAttribute('part',new T.Float32BufferAttribute(part,1))
  mesh.setIndex(idx)
  mesh.computeVertexNormals()
  return mesh
}

const vertexShader=`
  attribute float part;
  varying float kind;
  varying vec3 pos,n,eye;
  uniform float age,pulse;
  void main(){
    kind=part;
    pos=position;
    vec3 p=pos;
    if(part==2.)p.x+=sign(p.x)*max(0.,p.y-1.17)*(.085*sin(age*3.9+p.x)-pulse*.09);
    if(part==3.)p.y+=smoothstep(1.3,2.7,abs(p.x))*.13*sin(age*5.3+p.x);
    if(part>3.)p.x+=max(0.,.13-p.y)*.12*sin(age*5.6+p.x*.68);
    n=normalMatrix*normal;
    vec4 loc=modelViewMatrix*vec4(p,1.);
    eye=-loc.xyz;
    gl_Position=projectionMatrix*loc;
  }
`
const fragmentShader=`
  varying vec3 pos,n,eye;
  varying float kind;
  uniform sampler2D noiseMap;
  uniform float age,pulse,fade,burst,power;
  float spot(float d,float w){return 1.-smoothstep(w-.014,w+.014,abs(d));}
  vec3 ruby=vec3(.77,.015,.118),ink=vec3(.102,.009,.075),gold=vec3(1.,.64,.16);
  void main(){
    float x=abs(pos.x),y=pos.y;
    vec3 N=normalize(n),E=normalize(eye);
    float fres=1.-abs(dot(N,E));
    float key=max(0.,dot(N,normalize(vec3(-.29,.86,.52))));
    float l=pow(max(0.,dot(reflect(-E,N),vec3(-.21,.51,.83))),18.);
    vec2 grain=vec2(x-.42*y-.19*y*y,y);
    vec2 fur=texture2D(noiseMap,grain*vec2(1.78,.18)).rg;
    vec3 snow=mix(vec3(.49,.17,.34),vec3(1.,.93,.87),.44+.54*key+.14*fur.r);
    snow+=vec3(.1,.058,.044)*(fur.g-.5);
    vec3 color=snow;
    if(kind<.5){
      // A painted vermilion mask, several tapered eye-liner strokes and
      // an inset diamond crest. Keep eye slits readable at phone sizes.
      float u=clamp((x-.29)/1.19,0.,1.);
      float bulge=sin(3.14159*u);
      float eyeLine=y-(.055+.31*(x-.5)+.22*pow(x,3.));
      float eyeGlow=y-(.09+.39*(x-.5)+.066*x*x);
      float stripe=spot(eyeLine,(.07+.14*bulge)*smoothstep(.19,.61,x));
      stripe*=step(.22,x)*step(x,1.56);
      float v=clamp((x-.36)/.94,0.,1.);
      float eyeW=sin(v*3.14159);
      float opening=spot(eyeGlow,(.102+.028*pulse)*eyeW)*step(.36,x)*step(x,1.3);
      float socket=spot(eyeGlow,.177*eyeW)*step(.36,x)*step(x,1.3);
      float wing=x-.33;
      float tendril=spot(y+.22-.018*wing-.52*wing*wing,.082*bulge)
          +spot(y+.47+.18*wing-.47*wing*wing,.044*bulge)
          +spot(eyeLine-.34,.049*bulge);
      stripe+=min(tendril,1.)*step(.29,x)*step(x,1.48);
      color=mix(color,ruby,clamp(stripe,0.,1.));
      color=mix(color,ink,socket);
      color+=vec3(1.,.08,.005)*exp(-abs(eyeGlow)*7.)*.64*eyeW;
      color=mix(color,vec3(1.,.94,.65),opening);
      float jewel=x+abs(y-.94)*.49;
      color=mix(color,ink,spot(jewel,.289));
      color=mix(color,gold,spot(jewel,.247));
      color=mix(color,ruby+vec3(.61,.14,.22)*step(0.,pos.x),spot(jewel,.175));
      color+=vec3(1.,.75,.34)*spot(jewel,.073);
      float curl=spot(x-.054-.41*pow(abs(y-.52),1.3),.042)*smoothstep(.34,.97,y);
      color=mix(color,gold,curl);
      float lip=spot(y+1.55-.52*x*x,.023)*step(x,.53);
      color=mix(color,ink,lip);
    }else if(kind<1.5){
      color=ink*.48+vec3(.19,.128,.169)*key+vec3(.65)*l;
    }else if(kind<2.5){
      float line=x-1.06-(y-.72)*.476;
      float r=abs(line)*1.32+max(0.,y-1.41)*.37;
      color=mix(color,ink,spot(r,.628));
      color=mix(color,ruby*(.57+.56*fur.r),spot(r,.49));
      color=mix(color,vec3(1.,.46,.37),spot(r,.27)*.62);
      color=mix(color,gold,spot(r-.62,.021));
    }else if(kind<3.5){
      color*=.86+.14*fur.r;
      float streak=sin(y*15.-x*8.-x*x*1.1);
      color=mix(color,ruby,smoothstep(.56,.97,streak)*smoothstep(1.55,2.54,x));
    }else color=(kind>4.5?ruby:gold)*(.6+key)+vec3(.84)*l;
    color+=vec3(1.,.22,.23)*fres*fres*(.92+power*.33)+vec3(.4,.17,.089)*burst;
    gl_FragColor=vec4(color,fade);
  }
`

export function foxHead(uniforms){
  return new T.Mesh(mask(),new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,transparent:true}))
}
