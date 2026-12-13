import { metal, fire, sides, half, tau, sat, pulse, ramp } from './creature-rig.js'

const {cos,sin,min,max,abs,PI}=Math
const bone=metal(0xffd6b1,.47),gilt=metal(0xffbd58),obsidian=metal(0x332031)
const ruby=fire(0xf8063b,.93), ichor=0xff0a38, amber=0xff6822, gold=0xffc245

function heart(r){
  r.ring(obsidian,0,0,0,.33,.46,.085,0,0,0,10)
  r.ring(gilt,0,0,.086,.29,.4,.036,0,0,0,8)
  const gem=r.joint((b,u)=>b.move(0,0,.12,-.09,.37*sin(u.t*1.77),0,1+u.beat*.17).light(.58+.57*u.charge+u.beat*.82))
  gem.loft(fire(0xce0734,.21),[[-.56,.013,.01],[-.14,.22,.16],[.13,.247,.17],[.37,.14,.1],[.42,.05,.04]],6)
  gem.halo(ichor,0,.09,.19,.62,.42)
  gem.pipe(fire(0xffb8aa),[[-.021,.32,.145,.012],[.106,.16,.187,.044],[.089,.01,.183,.031],[-.044,-.31,.114,.004]],5)
  for(const d of sides){
    const jaw=r.joint((b,u)=>b.move(.24*d,-.12,.02,0,.13*d,d*(.14-u.charge*.1-u.open*.27+.028*sin(3*u.t)),
      u.full?.88:1))
    jaw.pipe(obsidian,[[0,.013,0,.122],[.18*d,.43,.05,.168],[.59*d,.66,.086,.131],[.81*d,.87,.1,.073],[.93*d,1.23,-.027,.004]])
    jaw.pipe(ruby,[[0,-.03,.081,.046],[.16*d,.43,.193,.048],[.55*d,.68,.194,.037],[.93*d,1.226,-.032,.005]],5)
    for(let i=0;i<3;i++){
      const x=d*(.33+i*.221), y=.53+.21*i
      const tooth=jaw.joint((b,u)=>b.move(x,y,.057,0,0,-d*(.23+.17*i+u.beat*.11)))
      tooth.oval(i===0?gilt:metal(0x8a4256),0,0,0,.138,.157,.116,0,0,.3*d,8)
      tooth.pipe(bone,[[0,.03,0,.112],[d*.025,.221,.02,.087],[d*.027,.49+.081*i,.09,.053],[-d*.08,.73+.061*i,.15,.005]],7)
      tooth.pipe(i===1?ruby:bone,[[0,-.026,0,.102],[.129*d,-.221,.065,.079],[.19*d,-.55,.16,.031],[.137*d,-.68,.18,.003]],6)
    }
    jaw.pipe(gilt,[[d*.15,.37,.15,.067],[d*.19,-.38,.21,.114],[d*.11,-.63,.29,.074],[-d*.1,-.96,.32,.006]])
    jaw.pipe(ruby,[[d*.34,.43,.12,.049],[d*.49,-.04,.19,.095],[d*.47,-.31,.25,.048],[d*.38,-.51,.29,.006]])
  }
}

// Each finger and its flesh share a quadratic curve. The soft edge between
// neighbouring claws is pulled back under tension, then billows on the flap.
const fingers=[
  [1.16,.62,-.18,2.19,.36,-.03],
  [1.48,.28,.18,2.09,-.82,.35],
  [1.32,-.39,.48,1.58,-1.7,.68],
  [.78,-.92,.72,.77,-2.16,.92],
  [.05,-1.02,.58,-.19,-2.16,.65],
  [-.69,-.3,.17,-1.31,-1.18,.01]
]
function wing(r){
  r.pipe(obsidian,[[0,0,0,.15],[.24,.16,.114,.124],[.71,.27,.04,.145],[1.03,.95,-.08,.123],[1.33,1.18,.02,.173]])
  r.pipe(bone,[[.12,.03,.13,.057],[.65,.26,.147,.083],[.94,.94,.027,.057],[1.32,1.21,.17,.071]])
  r.pipe(ruby,[[.19,.02,.114,.046],[.71,.21,.179,.038],[1.06,.89,.101,.05],[1.34,1.11,.17,.044]],5)
  r.pipe(gilt,[[.55,.24,.047,.137],[.61,.57,.075,.078],[.49,.81,.06,.004]])
  const hand=r.joint((b,u)=>{
    u.hand=b
    b.move(1.33,1.18,.02,-.12+.13*u.flap,.24*u.flap,.16*u.flap+.14*u.open)
  })
  hand.oval(obsidian,0,0,0,.273,.182,.196)
  hand.oval(ruby,.036,.002,.191,.132,.089,.065)
  hand.halo(ichor,.04,.019,.23,.56,.59)
  hand.pipe(bone,[[-.103,.041,0,.136],[.038,.37,-.06,.12],[-.028,.54,.02,.064],[-.157,.67,.055,.004]])
  hand.pipe(gilt,[[.121,.032,0,.132],[.277,.36,-.041,.08],[.191,.56,-.012,.005]])
  for(let i=0;i<fingers.length-1;i++){
    const f=fingers[i],path=[],light=[]
    for(let j=0;j<=8;j++){
      const t=j/8,p=t*t,q=2*t*(1-t)
      const x=f[0]*q+f[3]*p,y=f[1]*q+f[4]*p,z=f[2]*q+f[5]*p
      const width=(i===0?.111:.074)*(1-t)+.012
      path.push([x,y,z,width])
      light.push([x,y+.016,z+width*.93,.03*(1-t)+.009])
    }
    hand.pipe(obsidian,path,7)
    hand.pipe(i===0?bone:ruby,light,5)
    const [x,y,z]=path[7]
    hand.pipe(bone,[[x,y,z,.055],[f[3],f[4],f[5],.043],[f[3]+.08,f[4]-.22,f[5]+.06,.001]],6)
  }
}
function membrane(w,u){
  const m=u.hand.world.elements,N=u.thin?5:9,V=u.thin?3:6
  for(let i=0;i<fingers.length-1;i++){
    const a=fingers[i],b=fingers[i+1]
    for(let j=0;j<V;j++){
      w.start(i%2?0xba062c:0xd20a32,1,.82+.14*u.charge)
      for(let k=0;k<=N;k++){
        const t=k/N
        let X,Y,S
        for(let h=0;h<2;h++){
          const v=(j+h)/V,fold=sin(v*PI)
          const q=t-t*t*t*fold*(i===4?.31:.21)
          const p=q*q, f=2*q*(1-q)
          const x=f*(a[0]+(b[0]-a[0])*v)+p*(a[3]+(b[3]-a[3])*v)
          const y=f*(a[1]+(b[1]-a[1])*v)+p*(a[4]+(b[4]-a[4])*v)
          const z=f*(a[2]+(b[2]-a[2])*v)+p*(a[5]+(b[5]-a[5])*v)+fold*f*(.23+.11*u.flap)
          const xx=m[0]*x+m[4]*y+m[8]*z+m[12]
          const yy=m[1]*x+m[5]*y+m[9]*z+m[13]
          const ss=-m[2]*x-m[6]*y-m[10]*z-m[14]
          if(h)w.pair(t,(X+xx)/2,(Y+yy)/2,(S+ss)/2,(xx-X)/2,(yy-Y)/2,(ss-S)/2,1,2*j/V-1,2*(j+1)/V-1)
          else{X=xx;Y=yy;S=ss}
        }
      }
    }
  }
}
function siphon(w,u,l,p,i){
  const dt=u.cast.age-p.at
  if(dt<-.14||dt>.384)return
  const d=i%2?1:-1,n=u.thin?12:23
  const age=sat(dt/.319),start=ramp(age),end=dt>0?1:ramp((.14+dt)/.14)
  const reach=d*(1.48+.37*(i%5))
  const fade=sat((.38-dt)*7)*u.power
  w.start(0xe4042a,0,.94*fade)
  for(let j=0;j<=n;j++){
    const k=j/n
    const f=dt>0?start+(1-start)*k:1-k*end
    const bend=sin(PI*f),phase=f*tau*1.67-u.t*6+i
    const x=p.x+(u.x-p.x)*f+bend*(reach+sin(phase)*.47)
    const y=1.16+.97*f+bend*(1.15+.29*(i%4)+.49*cos(phase))
    const s=p.s*(1-f)-.38*f+bend*.24*sin(phase)
    const r=(dt>0?.204:.122)*(.41+.59*(dt>0?1-k:k))*(1.23+.29*sin(phase))
    w.pair(k,x,y,s,r,.74*r*cos(phase),.26*r,dt>0?1-k*.65:1)
    if((dt>=0&&j===0)||(dt<0&&j===n)){
      l.star(x,y,s,.84,.45,ichor,.81*fade,phase)
      if(dt>0)l.trail(x-.36*d,y-.27,s+.69,x,y,s,.16,0xff6280,fade)
    }
  }
}
function bloodBurst(w,u,l){
  const {x,s,age,full}=u.cast,f=age-1.54,R=full?6:4
  if(f<-.31)return
  const k=sat(f/.61),fade=(1-k*k)*u.power
  const r=f<0?-f*R*1.92:R*(1-(1-k)**5)
  l.light(x,s,r+1,r+1,0xff0033,fade*.73)
  l.star(x,1.31,s,4.71,2.05,ichor,pulse(f,.01,.26)*u.power,0)
  if(f<0){
    l.wave(x,s,r,ichor,.62*fade)
    l.trail(u.x,2.16,-.4,x,1.19,s,1.1,ichor,fade*ramp((f+.28)/.26))
    return
  }
  const n=u.thin?11:19,h=sin(k*PI)*2.6
  w.start(0xf60a33,2,.81*fade)
  for(let i=0;i<=n*4;i++){
    const a=i*tau/(n*4),dx=cos(a),ds=sin(a)
    const top=.31*h*(i%4===0?1.51:1-.56*abs(i%4-2))
    w.pair(i/n/4,x+dx*r*.88,.13+top,s+ds*r*.88,dx*r*.12,top,ds*r*.12)
  }
  for(let i=0;i<n;i++){
    const a=i*tau/n,dx=cos(a),ds=sin(a),m=h*(.78+.54*sin(i*5.7))
    const spread=r*(.79+.22*cos(i*7.17))
    w.start(0xc1042a,0,.95*fade)
    for(let j=0;j<=8;j++){
      const t=j/8,angle=a+.63*t-.53*k
      const width=(.085+.297*sin(PI*t))*(1-t)
      const q=spread*(.61+t*.48)
      w.pair(t,x+cos(angle)*q,.1+m*t*t,s+sin(angle)*q,width,-.36*width,width*ds)
    }
    l.trail(x+dx*r*.7,.17,s+ds*r*.7,x+dx*r*1.05,.56+m,s+ds*r*1.05,.21,ichor,fade*.89)
  }
}
export function blood(stage,u,g,l){
  const w=stage.silk,t=u.t,c=u.cast
  u.beat=pulse(t*1.16%1,.27,.21)+pulse(t*1.16%1,.59,.12)*.61
  u.flap=sin(2.47*t+.43*sin(t))*.88+(c?.41*sin(c.age*7):0)
  const y=2.21+.066*sin(t*3.1)
  stage.rig(heart).put(u,u.x,y,.39,-.27,.11*u.bank,-.07*u.bank,1)
  if(u.full){
    const wings=stage.rig(wing)
    for(const d of sides){
      const folded=max(d*u.fold,u.arrive),size=.91+u.charge*.09+u.open*.103
      const angle=.161+u.flap*.113
      wings.put(u,u.x+d*.181,y,.35-.49*folded,-.17,d*(angle+(.54-angle)*folded),
        d*(.024+u.flap*.133+.076*folded)-.12*u.bank,d*size*(1-.65*folded),false,size*(1-.27*folded),size*(1-.69*folded))
      membrane(w,u)
    }
  }
  for(const d of sides){
    const scale=u.full?1.82:1.23
    for(let i=0;i<(u.thin?3:8);i++){
      const q=(t*.64+.462*i)%1,j=sin(i*73+d)*.39
      const x=u.x+d*scale*(1+j-.76*q),y=.37+q*1.99
      l.trail(x+d*.14,y+.27,-.41,x,y,-.41,.11,ichor,.84*sin(PI*q)*u.power)
    }
  }
  if(!c)return
  for(let i=0;i<c.marks.length;i++)siphon(w,u,l,c.marks[i],i)
  bloodBurst(w,u,l)
}


const basalt=metal(0x34151c),oxblood=metal(0xa42717),steel=metal(0x798393,.9)
const coals=fire(0xff4f09,.88),hot=fire(0xffc34b,1.13)
function talons(r){
  // Chain of vertebrae joining a floating, animal-shaped knuckle to the arm.
  r.pipe(basalt,[[-1.07,-.19,-.2,.033],[-.86,-.34,-.09,.102],[-.57,-.37,-.03,.14],[-.18,-.29,0,.172],[.17,.11,0,.241],[.59,.16,.07,.31]],9)
  r.rod(oxblood,-.89,-.347,-.081,-.653,-.357,-.051,.121,.123,7)
  r.rod(coals,-.806,-.35,-.072,-.769,-.35,-.065,.128,.128,7)
  for(let j=0;j<3;j++){
    const x=-.4+.185*j,y=-.241+.123*j
    r.rod(oxblood,x-.082,y-.08,0,x+.083,y+.076,.02,.209,.254,7)
    r.rod(hot,x+.05,y+.056,.011,x+.073,y+.082,.013,.24,.236,7)
  }
  const head=r.joint((b,u)=>b.move(.66,.17,.061,-.13+.14*u.snarl,.11,-.21*u.snarl))
  head.oval(basalt,0,.016,0,.54,.463,.419)
  head.loft(oxblood,[[-.1,.309,.17,0,.13],[.24,.55,.418,0,0],[.51,.339,.27,-.143,-.123],[.69,.05,.08,-.213,-.14]],8)
  head.pipe(basalt,[[.07,-.29,.434,.061],[.1,-.07,.311,.132],[.08,.45,.267,.223],[-.018,.69,-.05,.047]])
  head.pipe(coals,[[.03,-.17,.512,.011],[.073,.04,.486,.047],[.07,.32,.464,.032],[-.01,.575,.13,.008]],5)
  head.pipe(bone,[[-.33,.08,.256,.06],[-.51,.43,.152,.112],[-.47,.76,.031,.068],[-.22,.97,-.023,.007]])
  head.pipe(oxblood,[[.27,.073,.046,.193],[.71,.46,-.041,.241],[.82,.81,.113,.127],[.71,1.13,.236,.012]])
  head.pipe(bone,[[.5,.33,.161,.13],[.86,.66,.113,.122],[.94,.98,.163,.057],[.81,1.34,.302,.004]])
  for(const d of sides){
    head.pipe(bone,[[.07,.15,.489,.069],[.23*d+.08,.19,.433,.111],[.49*d+.07,.41,.289,.078],[.66*d+.07,.64,.079,.003]])
    head.oval(hot,.198*d+.078,.023,.427,.167,.045,.059,0,d*.26,.41*d,8)
    head.halo(amber,.198*d+.078,.05,.46,.51,.88)
  }
  const hand=head.joint((b,u)=>b.move(0,-.237-.113*u.snarl,.112,-.241+.29*u.snarl,0,-.12))
  for(let i=-1;i<=1;i++){
    const x=i*.32+.047
    const nail=hand.joint((b,u)=>b.move(x,.016,-abs(i)*.062,.147*i,0,i*(.18+u.snarl*.23)))
    nail.oval(oxblood,0,0,.096,.195,.21,.234,0,.13,.17,8)
    nail.pipe(basalt,[[.04,.019,.04,.193],[.16,-.31,.17,.149],[.17,-.6,.29,.123],[.067,-.836,.367,.05]])
    nail.pipe(bone,[[.011,-.219,.29,.117],[.056,-.54,.376,.104],[.017,-.78,.423,.065],[-.21,-1.06+abs(i)*.13,.525,.004]])
    nail.pipe(coals,[[.135,-.061,.288,.045],[.19,-.49,.359,.066],[.071,-.79,.444,.027],[-.21,-1.06+abs(i)*.13,.525,.002]],5)
  }
}
function mane(r){
  // Segmented hot plates rise from the shoulders as the beast wakes.
  for(let j=0;j<5;j++){
    const p=r.joint((b,u)=>b.move(.02+j*.19,.11-j*.16,-.29,0,-.13,-.21-j*.38-.22*u.snarl))
    const h=1.37-.062*j
    p.pipe(basalt,[[0,0,0,.073],[.28,.71,.02,.234],[.19,h,.03,.123],[-.03,h+.33,.03,.009]])
    p.pipe(oxblood,[[.13,.4,.18,.132],[.16,.78,.152,.157],[.14,h,.14,.083],[-.12,h+.46,.13,.003]])
    p.pipe(coals,[[.31,.48,.19,.047],[.31,.88,.213,.066],[.21,h,.127,.029],[-.12,h+.46,.13,.005]],5)
    p.pipe(bone,[[.14,.71,.077,.129],[.083,h+.04,.15,.084],[-.12,h+.46,.13,.004]],6)
  }
}
function compactSaw(r){buzzsaw(r,true)}
function buzzsaw(r,compact=false){
  const n=compact?12:24
  r.ring(basalt,0,0,0,.728,.728,.185,0,0,0,n)
  if(!compact)r.ring(oxblood,0,0,.051,.809,.809,.111,0,0,0,n)
  r.ring(coals,0,0,.157,.826,.826,.044,0,0,0,n)
  r.ring(hot,0,0,.184,.61,.61,.024,0,0,0,n)
  r.rod(basalt,0,0,-.22,0,0,.24,.42,.376,10)
  r.ring(steel,0,0,.223,.371,.371,.068,0,0,0,12)
  r.rod(oxblood,0,0,.19,0,0,.37,.34,.25,8)
  r.rod(hot,0,0,.37,0,0,.387,.218,.138,6)
  r.halo(amber,0,0,.43,1.17,.91)
  for(let j=0;j<13;j++){
    const a=j*tau/13
    const tooth=r.joint(b=>b.move(0,0,0,0,0,a))
    tooth.pipe(j%2===0?steel:bone,[[.712,-.048,0,.086,.224],[1.066,-.127,0,.095,.259],[1.307,.041,0,.049,.112],[1.414,.321,0,.005,.006]],5)
    if(!compact)tooth.pipe(oxblood,[[.78,-.048,.071,.049,.171],[1.017,-.141,.082,.068,.171],[1.253,-.014,.054,.027,.093],[1.414,.321,0,.002,.003]],5)
    tooth.pipe(coals,[[.773,-.04,.163,.036],[1.05,-.22,.141,.069],[1.295,.043,.073,.032],[1.414,.321,.032,.005]],5)
    if(!compact)tooth.rod(gilt,.754,0,.183,.754,0,.234,.052,.05,6)
    if(j%2)tooth.pipe(oxblood,[[.18,-.1,.015,.127],[.55,.14,.002,.121],[.721,.19,.018,.095]],6)
  }
}
function sawX(c,x,k){
  return k<.5?c.ox+(c.x-c.ox)*k*2:c.x+(x-c.x)*(2*k-1)
}
function saw(stage,u,l,d,outer){
  const c=u.cast,age=c.age,k=sat((age-.12)/1.46)
  const cx=sawX(c,u.x,k),s=1+46*min(k,1-k)
  const off=outer?3.8*sin(PI*k):1.36
  const x=cx+d*off,r=outer?1.56:1.46
  const spin=(outer?-d:d),size=ramp(age/.12)*ramp((1.807-age)/.227)
  if(size<.02)return
  const fade=size*u.power
  const y=(outer?.96:.66)+.07*sin(age*16+d)
  stage.rig(u.low?compactSaw:buzzsaw).put(u,x,y,-s,-1.27+.081*cos(21*age),spin*.083,
    spin*age*(u.quiet?7:16),size*r/1.46)
  l.light(x,s,r*1.34,r*1.34,amber,fade*.81)
  const n=u.thin?8:17,w=stage.silk
  for(const side of sides){
    w.start(side===1?0xff4718:0xe62208,3,.84*fade)
    for(let j=0;j<=n;j++){
      const q=j/n,at=sat((age-q*.307-.12)/1.46)
      const tx=sawX(c,u.x,at),ts=1+46*min(at,1-at)
      const shift=outer?3.8*sin(PI*at):1.36
      const radius=r*(.22+q*.21)
      const xx=tx+d*shift+side*r*(.61+.08*cos(q*9+age*11))
      w.pair(q,xx,.31+.15*sin(q*7+age*11),ts,radius,.07,0,(1-q)**2)
    }
  }
  for(let i=0;i<(u.thin?5:11);i++){
    const q=(age*4.1+i*.638)%1
    const a=d*age*9.43+i*2.417,radius=r*(1+q*.86)
    const X=x+radius*cos(a),S=s+radius*sin(a)
    l.trail(X-.43*spin*sin(a),.2+q,S+.43*spin*cos(a),X,.12+q*1.32,S,.087,amber,fade*(1-q))
  }
}

export function rage(stage,u,g,l){
  const c=u.cast,feral=sat((95-g.hero.hp)/55)
  u.snarl=.14*sin(4*u.t)+.52*feral+.24*u.charge+.53*u.open
  const f=u.full?1.046:.89
  for(const d of sides){
    const folded=max(d*u.fold,u.arrive)
    const x=u.x+d*(1.039+u.open*.24)*(1-.742*folded),y=2.11+.133*cos(u.t*3.31+d)+.17*folded
    const yaw=d*(.19+.079*sin(u.t*3.42)+folded*.72),roll=d*(.08+.22*u.snarl)+u.bank*.16
    const depth=f*(1-.43*folded),z=.027-.89*folded
    stage.rig(talons).put(u,x,y,z,-.2,yaw,roll,d*depth,false,f,depth)
    if(u.full)stage.rig(mane).put(u,x+d*.24,y+.1,z,-.31,yaw,roll,d*depth,false,f,depth)
    if(!u.thin){
      for(let j=0;j<7;j++){
        const q=(u.t*1.17+j*.618)%1
        const tx=x+d*(.31+cos(j*14.31)*.49+.76*q)
        l.trail(tx-d*.11,y+q*1.91-.69,.03,tx,y+q*2.12-.41,.03,.082,amber,sin(PI*q)*(.41+.59*feral))
      }
    }
  }
  if(!c)return
  for(const d of sides){
    saw(stage,u,l,d,false)
    if(c.full)saw(stage,u,l,d,true)
  }
  if(c.age>.82&&c.age<1.18)l.wave(c.x,24,(c.age-.82)*13,amber,u.power*(1.18-c.age)*3.3)
  if(c.age>1.49){
    const k=(c.age-1.49)/.36
    const f=u.power*(1-k)
    l.star(u.x,.91,.38,3.12,1.16,amber,f,0)
    for(const d of sides)l.line(u.x-d*1.43,.13,.14,u.x+d*2.29,3.41,.41,.41,amber,f)
    l.wave(u.x,1,c.full?1.6+5.6*ramp(k*1.48):1.81+k*2.6,amber,f)
  }
}


const pearl=metal(0xfff7db,.98), sun=fire(0xffc353,.82), altar=metal(0x743d20)
function diadem(r){
  r.ring(altar,0,0,0,.544,.544,.063)
  r.ring(sun,0,0,.06,.548,.548,.022)
  r.ring(gilt,0,0,.047,.426,.426,.033)
  const sunwheel=r.joint((b,u)=>b.move(0,0,.05,0,u.t*.52,0).light(.74+.54*u.charge))
  sunwheel.ring(gilt,0,0,0,.391,.391,.027,0,0,0,20)
  sunwheel.ring(pearl,0,0,0,.37,.37,.024,.31,half,0,20)
  sunwheel.oval(sun,0,0,0,.147,.243,.147,0,0,0,8)
  sunwheel.halo(gold,0,0,.17,.93,.84)
  for(let i=0;i<12;i++){
    const a=i*tau/12,h=i%3===0?.31:.107
    const p=r.joint((b,u)=>b.move(0,0,0,0,0,a+u.t*.36+u.open*.61))
    p.pipe(gilt,[[0,.52,.027,.063],[0,.592,.026,.086],[0,.59+h,.012,.002]],5)
    p.rod(sun,0,.56,.077,0,.59+h,.023,.029,.001,5)
  }
}
function plume(r){
  // Thin scooped blade with a spine, slotted edge and a gilt ferrule.
  r.loft(pearl,[[-.67,.009,.007],[-.31,.048,.042],[.03,.088,.092],[.25,.14,.097],[.51,.132,.052,.063],[1.19,.056,.038,.007],[1.64,.004,.001,-.091]],5)
  r.pipe(altar,[[-.047,-.32,.027,.029],[-.084,.18,.081,.066],[-.033,.607,.09,.047],[-.092,1.59,.034,.002]],5)
  r.pipe(gilt,[[.041,-.45,.018,.031],[.084,.034,.064,.087],[.176,.32,.061,.096],[.121,1.04,.04,.047],[-.091,1.64,.01,.003]],5)
  r.rod(altar,0,-.27,0,0,.09,0,.093,.135,6)
  r.rod(sun,0,-.142,0,0,-.077,0,.139,.147,6)
  r.ring(gilt,0,0,.054,.122,.169,.046,0,0,0,8)
  r.oval(sun,0,.016,.131,.082,.117,.058,0,0,0,7)
  r.halo(gold,0,0,.19,.37,.57)
  for(let i=0;i<3;i++){
    const y=.19+i*.211
    r.pipe(i===0?gilt:pearl,[[.007,y,0,.091],[-.133,y+.15,.04,.052],[-.176,y+.39,.081,.002]],5)
  }
}
function lance(r){
  r.loft(gilt,[[0,.005,.003],[1.81,.268,.086],[2.13,.24,.096],[2.29,.14,.13],[2.62,.16,.12],[2.71,.023,.022]],5)
  r.pipe(sun,[[0,0,.014,.006],[0,1.92,.092,.092],[0,2.47,.123,.039]],5)
  r.rod(altar,0,2.56,0,0,5.71,0,.132,.071,8)
  r.rod(sun,0,2.78,.097,0,5.71,.019,.037,.039,5)
  r.rod(gilt,0,5.57,0,0,6.72,0,.154,.003,6)
  r.ring(gilt,0,2.49,0,.386,.386,.095,0,0,0,8)
  r.oval(sun,0,2.52,.142,.197,.249,.136,0,0,0,8)
  r.halo(gold,0,2.63,.27,.91,1)
  for(const d of sides){
    const fan=r.joint((b,u)=>b.move(0,2.57,0,0,0,d*(.51-.59*u.unfold)))
    fan.pipe(gilt,[[0,0,0,.147],[.39*d,.03,.016,.131],[.77*d,.18,.009,.081],[1.18*d,.71,.041,.007]],6)
    for(let j=0;j<3;j++){
      const x=(.31+j*.163)*d
      fan.pipe(j===1?gilt:pearl,[[x,.08,.03,.13],[x*1.25,.36,.01,.126],[x*1.31,.91-j*.125,0,.011]],5)
    }
  }
}

function judgement(stage,u,p,i,l){
  const dt=u.cast.age-p.at
  if(dt<-.365||dt>.406)return
  const {x}=p,s=stage.contact(p),k=sat(dt/.38),fall=sat(-dt/.297)
  const fade=(1-k*k)*u.power
  const y=.014+fall**1.58*10.09-k*.84
  const side=i%2?1:-1
  const X=x+side*.17*y
  l.wave(x,p.s,dt<0?1.39-.63*fall:.83+2.62*k,gold,.68*fade)
  l.light(x,p.s,2.27,2.27,gold,(1-fall)*fade)
  if(fall<1&&k<1){
    u.unfold=ramp((dt+.12)/.18)
    const width=(1-ramp((k-.33)/.67))*(u.full?1.12:.94)
    stage.rig(lance).put(u,X,y,-s,-.081,.29*sin(9*dt+i),-side*.173,width,false,.96,width)
    l.trail(X+side*2.91,18+y,s+.76,X,y,s,1.49,gold,.74*fade)
    l.star(X,y+.24,s-.23,2.58,1.76,gold,.91*fade)
  }
  if(dt<0)return
  for(const d of sides){
    const n=u.thin?9:20
    stage.silk.start(0xffd066,3,.81*fade)
    for(let j=0;j<=n;j++){
      const t=j/n,a=t*8+u.t*3.51+i
      const r=d*(1.32+k)*(.51+.49*sin(PI*t))
      stage.silk.pair(t,x+r*cos(a),.14+(1+6*k)*t,s+r*sin(a),.147,.17,.09,sin(t*PI))
    }
  }
  const n=u.thin?5:11
  for(let j=0;j<n;j++){
    const a=j*2.4+i,h=(1.31+cos(5.218*j))*sin(PI*k)
    const dx=cos(a)*k*2.29,ds=sin(a)*k*2.29
    l.trail(x+dx*.72,.14+h*.72,s+ds*.72,x+dx,.17+h,s+ds,.109,gold,fade)
  }
}
function cross(stage,u,l){
  const {x,age}=u.cast,s=stage.contact(u.cast),k=sat((age-2.02)/.48)
  if(age<1.72)return
  const y=2.61,fade=(1-k*k)*u.power
  const R=k?1-(1-k)**6:(2.02-age)*1.42
  const core=pulse(age,2.04,.246)
  l.star(x,y,s,5.16,7.21,gold,core*u.power*.91,0)
  l.light(x,u.cast.s,5.39,5.39,gold,fade*.83)
  l.wave(x,u.cast.s,6.78*R,gold,.91*fade)
  const w=stage.silk
  for(let i=0;i<8;i++){
    const a=i*PI*.25,dx=cos(a),dy=sin(a)
    const length=R*(i%2===1?2.77:i===6?2.84:i===2?8.86:5.81)
    const width=i%2===1?.143:.49
    w.start(0xffbc21,3,fade*1.09)
    for(let j=0;j<=7;j++){
      const t=j/7,h=width*(1-t)**1.37
      w.pair(t,x+dx*t*length,y+dy*t*length,s,-dy*h,dx*h,.093*h)
    }
    l.trail(x+dx*length,y+dy*length,s,x,y,s,width*1.9,gold,fade)
  }
  if(k===0)return
  for(const d of sides){
    w.start(0xffdeda,2,.77*fade)
    const n=u.thin?26:54
    for(let j=0;j<=n;j++){
      const a=tau*j/n,r=R*(2.49+d*.32)
      const dx=r*cos(a),dy=r*sin(a),ds=dy*d*.28
      w.pair(j/n,x+dx,y+dy,s+ds,.081*dx,.081*dy,.081*ds)
    }
  }
}
export function surge(stage,u,g,l){
  const c=u.cast,halo=u.full?.86:.69
  stage.rig(diadem).put(u,u.x,4.1+.082*sin(u.t*2.49),-.25,-.49,.19*sin(u.t),-.14*u.bank,halo)
  const n=u.full?6:3
  for(const d of sides)for(let i=0;i<n;i++){
    const f=i/(n-1),a=1.13*f-.12,phase=u.t*2.26+i*.78
    const folded=max(d*u.fold,u.arrive*.57)
    const size=(u.full?1:.82)*(1.21-.41*f+.071*cos(phase+.83))*(1-.17*folded)
    const width=1.16+sin(a)*.92+u.open*(.21+f*.37)
    const x=u.x+d*(width+(1.06-width)*folded)
    const y=2.82+.176*sin(phase)-f*1.46
    const s=.236+.38*sin(phase*.37)-f*.86+folded*(1.09+f*.14)
    const tilt=(a-.34*u.open+.086*sin(phase*.81))*(1-.93*folded)+.117*folded
    stage.rig(plume).put(u,x,y,-s,-.23,d*(.081+.24*folded),-d*tilt,d*size,false,size,size)
    if(i){
      const dx=sin(tilt)*size*d,h=cos(tilt)*size
      l.trail(x-dx*.37,y-h*.37,s,x-dx*.69,y-h*.69,s,.091,gold,.76*u.power)
    }
    if(u.thin)continue
    for(let j=0;j<2;j++){
      const q=(u.t*.63+j*.573+i*.881)%1
      l.star(x+d*(.29+q*.41),y+q*1.06,s-.16,.17,.28,gold,.86*sin(q*PI),.47)
    }
  }
  if(!c)return
  for(let i=0;i<c.marks.length;i++)judgement(stage,u,c.marks[i],i,l)
  if(c.full)cross(stage,u,l)
}
