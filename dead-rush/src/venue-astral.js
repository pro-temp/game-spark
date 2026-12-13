import * as T from 'three'
import { Venue,Structure,Atmosphere,sides,tau,lamp,gilt } from './theaters.js'

const black=0x171329,stone=0x595478,granite=0x8a8496,slate=0x41405f
const brass=0xb47b49,gold=0xe3b774,ice=0xe3ecff,mauve=0xb291ff,flame=0xffdb85
const light=`
  float side=spot(vec2(x-10.8,repeatGap(s-2.2,7.1)*.69));
  rgb+=vec3(.212,.131,.369)*(.23+.6*rim);
  rgb+=vec3(1.,.46,.128)*side*halo(y-1.96)*(.78+.41*diffuse.r);
  if(n.y>.65&&kind!=4.)rgb=mix(rgb,vec3(.72,.757,.93),.52*smoothstep(.23,.62,grime.b));
  if(kind==4.)rgb+=vec3(.25,.111,.067)*rim;
`

const summit=`
  vec3 polarSky(vec2 screen){
    float tall=1.-smoothstep(.51,1.44,aspect);
    vec2 q=vec2(.5+(screen.x-.5)*min(.996,aspect*.568),screen.y*(.756-.083*tall));
    vec3 rgb=texture2D(horizons,vec2(q.x,max(.006,.247-q.y))).rgb;
    float curtain=texture2D(weather,vec2(q.x*.59+t*.014,.37)).g;
    float ray=texture2D(weather,vec2(q.x*2.91-t*.044,.833)).r;
    float d=q.y-.038-.034*sin(q.x*16.+t*.34)-.054*(curtain-.41);
    float glow=(ray+.15)*halo(d*31.)*(1.-smoothstep(.09,.142,q.y));
    rgb+=mix(vec3(.256,.227,.775),vec3(.644,.199,.615),curtain)*glow*.72;
    // A stationary eclipse and orbiting corona sit above the snow line.
    vec2 moon=(screen-vec2(.344+.022*tall,.097+.057*tall))*vec2(aspect,1.);
    float r=length(moon)*(24.+5.*tall);
    float a=atan(moon.y,moon.x);
    float edge=abs(r-1.);
    float star=pow(max(0.,cos(a+2.67+t*.157)),94.);
    vec3 corona=vec3(.987,.716,.55)*(.61*halo(8.*edge)+star*halo(2.*edge));
    corona+=vec3(.718,.503,1.)*.387*halo(1.28*edge);
    rgb=mix(vec3(.039,.046,.129),rgb+corona,smoothstep(.916,1.036,r));
    rgb+=vec3(.998,.913,.8)*line(r-1.,.023);
    return mix(rgb,haze,.71*smoothstep(.242,.394,screen.y));
  }
`
const sky=summit+`
  void main(){gl_FragColor=vec4(polarSky(screen),1.);}
`

// Inlaid brass, blue-black stone, a compass rose and two independent dials.
// All distances are measured in metres so the inlays follow the perspective
// of the actual floor and the camera can move without the stars sliding.
const dial=summit+`
  const float tau=6.2831853;
  float spokes(float a,float r,float n){
    return repeatGap(a,tau/n)*r;
  }
  void main(){
    float x=abs(p.x),s=p.y;
    vec2 q=p-vec2(0.,9.72);
    float r=length(q);
    if(r>17.46&&x>7.245+.104*max(0.,s-24.))discard;
    float a=atan(q.y,q.x);
    vec3 n=floorDetail(p);
    vec3 dust=texture2D(weather,p*.381).rgb;
    float rough=.16+.928*n.r+.402*n.g;
    vec3 brass=vec3(.694,.48,.253)*(.59+dust.r*.7);
    vec3 stone=mix(vec3(.121,.147,.259),vec3(.254,.267,.378),n.b)*rough;
    float wet=smoothstep(.325,.771,n.b*.46+.24*n.g+.36*dust.g);
    float shine=halo((p.x+3.05+.12*s+(dust.g-.5)*1.62)*1.06);
    float torch=halo((x-6.93+(dust.b-.5)*1.15)*1.78);
    vec3 reflection=vec3(.468,.336,.616)*shine+vec3(.61,.304,.188)*torch;
    stone+=reflection*wet*.72;
    float cut=squareGrid((p+vec2(.71,.0))*.81);
    if(r<11.9){
      float rays=spokes(a,r,r>6.3?32.:16.);
      cut=min(repeatGap(r-1.43,1.556),rays);
    }
    vec3 rgb=stone*(1.-.69*line(cut,.022));
    rgb+=vec3(.097,.091,.137)*line(cut-.036,.011);
    float boundary=min(abs(r-11.76),min(abs(r-8.81),abs(r-6.158)));
    float ring=min(boundary,min(abs(r-3.24),abs(r-1.13)));
    rgb*=1.-.61*line(ring,.123);
    rgb=mix(rgb,brass,line(ring,.052));
    rgb+=brass*.54*line(ring-.149,.019);
    if(r<11.78&&r>8.86) {
      // Two scales with a long mark and a four-pointed star every hour.
      float dial=a+t*.037;
      float hours=spokes(dial,r,12.);
      float minutes=spokes(dial,r,60.);
      float ticks=spokes(dial,r,180.);
      float hatch=line(minutes,.03)*line(r-11.22,.237)+line(ticks,.015)*line(r-11.32,.13);
      float diamond=abs(r-9.901)+hours*1.27;
      float star=sqrt(abs(r-9.901))+sqrt(hours*1.09);
      float mark=max(line(diamond-.813,.027),line(star,.784));
      rgb+=brass*(hatch*.79+mark*.9+.61*line(r-10.83,.018));
      rgb+=vec3(.547,.434,.995)*halo(diamond*3.2)*(.64+.32*sin(t*2.25+r));
    }
    if(r<6.14) {
      float north=spokes(a,r,4.);
      float longPoint=(north/max(.12,r))<.3927?5.94:4.29;
      float dist=spokes(a,r,8.);
      float shape=dist-.842*(1.-r/longPoint);
      float face=step(0.,sin(a*8.));
      rgb=mix(rgb,brass*(.43+.363*face),.63*(1.-smoothstep(-.016,.016,shape)));
      rgb+=brass*.73*line(shape,.025)*smoothstep(.93,1.35,r);
      rgb+=vec3(.342,.272,.685)*halo(r*1.41);
      rgb+=vec3(.29,.247,.419)*line(r-.59,.032);
    }
    float orbit=a+t*.234;
    float star=spokes(orbit,r,3.);
    float glint=length(vec2(star,r-7.568));
    float band=line(r-7.568,.025)+line(r-5.137,.016);
    rgb+=vec3(.67,.563,.95)*(.47*band+.82*halo(glint*6.7));
    if(r>11.94) {
      float drift=clamp((r-11.9)*.31,0.,1.);
      float snow=smoothstep(.39,.609,n.g*.67+dust.g*.24+n.b*.15+drift*.12);
      snow*=smoothstep(6.09,8.7,x)*smoothstep(11.96,12.75,r);
      rgb=mix(rgb,vec3(.632,.682,.824)*(.55+.685*n.r),snow);
    }
    if(s>22.) {
      float cloud=smoothstep(24.,45.,s);
      float ice=smoothstep(.38,.773,n.g*.73+n.b*.38)*cloud;
      rgb=mix(rgb,vec3(.52,.578,.822)*rough,ice);
    }
    float lane=abs(x-2.05);
    float studs=line(repeatGap(s,2.69)+lane,.137);
    rgb*=1.-.49*line(lane,.092);
    rgb+=brass*.62*line(lane-.054,.021);
    rgb+=vec3(.526,.648,1.)*(.79*studs+.14*line(lane,.061));
    rgb+=vec3(.115,.134,.29)*relief();
    vec4 color=floorColor(rgb);
    if(s>26.) {
      vec2 screen=clip.xy/clip.z*vec2(.5,-.5)+.5;
      color.rgb=mix(color.rgb,polarSky(screen),smoothstep(26.,46.,s));
    }
    gl_FragColor=color;
  }
`

function terraces(m,k) {
  const a=k===1?0:Math.PI
  for(let j=0;j<3;j++){
    const r=12.56+j*.83,s=9.72
    const span=Math.acos(7.18/r)
    m.arc(slate,0,-.08+j*.251,s,r,r,.891,.452,17,a-span,a+span,0,true)
    m.arc(ice,0,.161+j*.251,s,r,r,.796,.066,17,a-span,a+span,0,true)
    m.arc(granite,0,.131+j*.251,s,r-.398,r-.398,.084,.14,17,a-span,a+span,0,true)
  }
  for(let j=0;j<72;j++){
    const theta=a+(j/71-.5)*1.711
    const r=12.41+Math.sin(j*12.37)*1.521
    const d=.23+.44*(1.+Math.sin(j*8.853))
    const h=r>13?.519:r>12?.154:0.
    m.part('rock',j%3?ice:stone,r*Math.cos(theta),h+.05,9.72+r*Math.sin(theta),d,d*.493,d*.731,.13,j*.46)
  }
}

function column(m,x,s,h) {
  m.box(slate,x,.536,s,2.301,1.14,2.29)
  m.box(granite,x,1.21,s,2.106,.25,2.117)
  m.box(brass,x,1.412,s,1.82,.124,1.837,gilt)
  m.box(stone,x,h*.5+.674,s,1.492,h-1.26,1.475)
  for(const k of sides) {
    m.box(granite,x+k*.613,h*.5+.692,s-.732,.217,h-1.37,.189)
    m.box(granite,x-.741*Math.sign(x),h*.5+.692,s+k*.524,.204,h-1.37,.211)
  }
  m.box(black,x,h-.147,s,1.784,.273,1.838)
  m.box(brass,x,h-.021,s,1.847,.134,1.871,gilt)
  m.box(stone,x,h+.247,s,2.113,.466,2.112)
  m.box(ice,x,h+.509,s,2.176,.118,2.163)
}

function arcade(m,air,k) {
  const edge=[[10.87,2.21],[14.28,8.81],[12.56,15.36],[9.94,21.067]]
  for(let j=0;j<edge.length;j++){
    const x=edge[j][0]*k,s=edge[j][1]
    const h=j===3?(k===1?1.98:4.21):6.37+j*.129
    if(j===3&&k===1)continue
    column(m,x,s,h)
    const tx=x-k*.96
    m.part('tube',brass,tx,1.36,s,.41,1.21,.41)
    m.part('tube',black,tx,1.997,s,.671,.206,.671)
    m.part('tube',flame,tx,2.459,s,.362,.781,.362,0,0,0,lamp)
    m.part('spike',brass,tx,3.017,s,.729,.642,.729)
    for(const v of sides)m.box(black,tx+.17*v,2.441,s-.168,.038,.991,.047)
    air.glow(tx,2.536,s-.16,3.512,0xff9f42,.83)
    air.add(0,tx,2.621,s-.21,2.19,.299,0xffdf8b,.74)
    if(j===3)continue
    const a=[x,h+.61,s]
    const b=[(Math.abs(x)-.974)*k,h+3.54,s+.97]
    const c=[(Math.abs(x)-2.659)*k,h+4.879,s+1.585]
    m.beam(black,a,b,.489,.528)
    m.beam(brass,[a[0]-.27*k,a[1],a[2]], [b[0]-.27*k,b[1],b[2]],.074,.623,gilt)
    m.beam(slate,b,c,.466,.597)
    if(j<2) {
      const nx=edge[j+1][0]*k,ns=edge[j+1][1]
      const point=u=>[x+(nx-x)*u,4.45+2.039*Math.sin(u*Math.PI),s+(ns-s)*u]
      for(let n=0;n<10;n++)m.beam(stone,point(n/10),point((n+1)/10),1.09,.58)
      m.beam(slate,a,[nx,h+.639,ns],1.19,.599)
      m.beam(ice,[x,h+.997,s],[nx,h+1.057,ns],1.21,.13)
    }
  }
}

function banners(stage) {
  const cloth=new T.ShaderMaterial({
    uniforms:stage.uniforms,side:T.DoubleSide,
    vertexShader:`
      uniform float t;
      varying vec2 q;
      varying float wave;
      void main(){
        vec3 p=position;
        wave=sin(uv.y*11.+uv.x*3.7+t*3.);
        p.x+=(1.-uv.y)*(.26+.105*wave);
        p.z+=.115*wave;
        p.y+=abs(p.x)*.53;
        q=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`
      varying vec2 q;
      varying float wave;
      uniform sampler2D weather;
      void main(){
        vec2 p=(q-vec2(.5,.39))*vec2(1.,2.467);
        float d=length(p);
        float a=atan(p.y,p.x);
        float star=abs(d-.223-.084*pow(.5+.5*cos(a*12.),6.));
        float edge=min(min(q.x,1.-q.x),q.y);
        float ink=1.-smoothstep(.006,.023,min(min(star,abs(d-.123)),abs(edge-.068)));
        vec3 color=mix(vec3(.353,.057,.099),vec3(.931,.631,.311),ink);
        float light=.53+.51*texture2D(weather,q*.643).g+wave*.109;
        gl_FragColor=vec4(color*light,1.);
      }`
  })
  const fabric=new T.PlaneGeometry(1.437,3.703,4,17)
  for(const k of sides){
    const banner=stage.mesh(fabric,cloth,10.87*k,4.08,1.198)
    banner.rotation.y=-k*.281
  }
}

function armillary(stage,m,air) {
  const x=8.641,s=22.89,y=4.916
  for(let j=0;j<4;j++) {
    const w=6.47-j*.94
    m.part('disc',j%2?stone:slate,x,j*.36,s,w,.45,w)
    m.part('disc',brass,x,j*.36+.205,s,w+.064,.099,w+.064,0,0,0,gilt)
  }
  m.part('tube',granite,x,1.568,s,1.346,.93,1.346)
  m.part('ball',black,x,y,s,1.523,1.523,1.523)
  m.arc(gold,x,y,s,.781,.781,.082,.153,36,0,tau,gilt)
  air.glow(x,y,s-.881,3.32,mauve,.83)
  air.glow(x,y,s-1.04,1.06,ice,.91)
  const rings=[]
  for(let j=0;j<3;j++){
    const part=new Structure()
    const r=2.086+j*.498
    part.arc(j===1?brass:gold,0,0,0,r,r,.159,.221,56,0,tau,gilt)
    part.arc(black,0,0,0,r-.12,r-.12,.046,.192,56)
    for(let i=0;i<24;i++){
      const a=tau*i/24
      const u=Math.cos(a)*r,v=Math.sin(a)*r
      part.part('box',i%6?slate:ice,u,v,-.116,.137,.057,.041,0,0,a,i%6?0:lamp)
      if(i%6===0) {
        part.part('ball',brass,u,v,0,.371,.371,.388,0,0,0,gilt)
        part.part('ball',mauve,u,v,-.112,.229,.228,.275,0,0,0,lamp)
      }
    }
    rings.push(stage.solid(part,x,y,s))
  }
  return rings
}

export function astral(uniforms) {
  const stage=new Venue(uniforms,light)
  stage.horizon(sky)
  stage.ground(38,49,dial)
  const m=new Structure(),air=new Atmosphere()
  for(const k of sides) {
    terraces(m,k)
    arcade(m,air,k)
    for(let j=0;j<4;j++) {
      const x=k*(7.36+j*.142),s=24.64+j*4.17
      m.box(slate,x,.073,s,.618,.258,4.15)
      m.box(ice,x,.199,s,.699,.058,4.15)
      m.box(granite,x,.437,s,.491,.966,.508)
      m.part('spike',mauve,x,1.186,s,.43,.73,.43,0,0,0,lamp)
      air.glow(x,1.098,s-.079,2.41,mauve,.71)
      air.add(1,k*(j+1)*2.01,.19,31.13+j*1.586,11.68,5.6,0xbfb4ff,.263)
    }
  }
  const rings=armillary(stage,m,air)
  stage.solid(m)
  banners(stage)
  for(let j=0;j<331;j++) {
    const w=.037+.066*((j*.673)%1.)
    air.add(3,(j*14.791)%37-19.4,-.25,(j*7.929)%31-3,w,w*1.2,ice,.81)
  }
  air.build(stage)
  stage.draw=g=>{
    const t=g.time
    rings[0].rotation.set(.32+t*.23,.221,.42)
    rings[1].rotation.set(.514,t*.29,-.46)
    rings[2].rotation.set(1.369,.415*Math.sin(t*.182),-.89+t*.147)
  }
  return stage
}
