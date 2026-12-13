import { metal, fire, sides, half, tau, sat, pulse, ramp } from './creature-rig.js'

const {sin,cos,min,max,abs,atan2,PI}=Math
const armor=metal(0x263748),blue=metal(0x187d9a),titanium=metal(0x98c3c6,.89)
const carbon=metal(0x1e2023),bronze=metal(0xb35a2d),safety=metal(0xffb041)
const arc=fire(0x1ae9ff),fuel=fire(0xff841a),cyan=0x13dbff,orange=0xff7c22

function sentinel(r){
  // Turboshaft with a vented heat sink behind a moving central carriage.
  r.loft(armor,[[-.41,.271,.36],[-.22,.457,.55],[.19,.511,.59],[.39,.338,.41],[.47,.197,.248]],8)
  r.loft(blue,[[.07,.522,.482],[.31,.497,.51],[.44,.326,.31]],8)
  r.rod(armor,0,0,.23,0,0,.58,.391,.33,10)
  r.ring(titanium,0,0,.57,.296,.296,.051,0,0,0,12)
  r.ring(fuel,0,0,.614,.211,.211,.029,0,0,0,12)
  const turbine=r.joint((b,u)=>b.move(0,0,.606,0,0,u.t*(u.quiet?1.5:5.1)+u.open*3).light(.73+u.recoil*.93))
  turbine.rod(fuel,0,0,0,0,0,.089,.136,.09,7)
  for(let i=0;i<7;i++){
    const a=i*tau/7
    turbine.box(bronze,.173*cos(a),.173*sin(a),.048,.061,.18,.057,0,0,a+.81)
  }
  turbine.halo(orange,0,0,.14,.73,.75)
  r.ring(armor,0,.464,0,.22,.22,.038,half,0,0,12)
  r.oval(arc,0,.47,.054,.176,.056,.18,0,0,0,10)
  const turret=r.joint((b,u)=>b.move(0,.04,u.recoil*.142))
  turret.box(armor,0,-.11,-.58,.46,.36,.39)
  turret.rod(titanium,0,-.09,-.61,0,-.09,-1.21,.188,.129,8)
  turret.rod(blue,0,-.09,-.873,0,-.09,-1.09,.188,.173,8)
  turret.rod(arc,0,-.09,-1.21,0,-.09,-1.25,.114,.12,8)
  for(const d of sides){
    r.box(titanium,.314*d,.29,-.11,.201,.216,.6,-.13,0,-.31*d)
    r.box(arc,.316*d,.35,.074,.098,.169,.44,-.23,0,-.31*d)
    for(let i=0;i<3;i++)r.box(armor,.23*d,.39,-.253+i*.095,.16,.061,.05,0,.06*d,-.29*d)
    const boom=r.joint((b,u)=>b.move(d*.34,.087,-.03,0,-d*.08,d*(.24+u.open*.24)))
    boom.rod(armor,0,0,0,.49*d,0,0,.169,.13,6)
    boom.rod(bronze,.153*d,0,0,.27*d,0,0,.195,.19,7)
    const nacelle=boom.joint((b,u)=>b.move(d*(.411+u.open*.091),0,0,-.09,0,-d*(.31+u.open*.52)))
    nacelle.loft(armor,[[-.646,.07,.106],[-.39,.179,.19],[-.08,.201,.279],[.293,.214,.321],[.398,.107,.15]],7)
    nacelle.rod(titanium,0,-.21,0,0,-.35,0,.209,.207,8)
    nacelle.rod(arc,0,-.35,0,0,-.428,0,.158,.113,8)
    nacelle.halo(cyan,0,-.422,.1,.59,.89)
    nacelle.box(blue,0,.048,.118,.384,.406,.281,.13,0,.073*d)
    nacelle.box(arc,0,.092,.269,.158,.217,.035,.13,0,.073*d)
    nacelle.box(safety,0,.274,.046,.254,.169,.29,.17)
    nacelle.box(armor,0,.341,-.146,.162,.224,.29,.17)
    nacelle.rod(carbon,0,.016,-.171,0,.016,-.76,.117,.083,6)
    nacelle.rod(fuel,0,.016,-.56,0,.016,-.617,.124,.106,6)
  }
}
function outriggers(r){
  for(const d of sides){
    const blade=r.joint((b,u)=>b.move(.53*d,.061,.14,-.21,.29*d,-d*(.17+.54*u.open)))
    blade.pipe(armor,[[0,-.13,.01,.093],[.23*d,.13,.062,.147],[.41*d,.65,.117,.133],[.28*d,.947,.18,.023]],6)
    blade.rod(titanium,.23*d,.123,.171,.39*d,.66,.206,.092,.079,6)
    blade.rod(arc,.293*d,.13,.24,.381*d,.717,.252,.031,.02,5)
    blade.box(safety,.373*d,.61,.13,.213,.146,.167,.17,0,-.081*d)
    blade.rod(armor,.411*d,.391,-.026,.55*d,.41,-.51,.143,.1,6)
    blade.rod(fuel,.55*d,.41,-.514,.56*d,.414,-.569,.118,.117,6)
  }
}
// A pair of transverse plasma rings leaves the muzzle with each heavy shot.
// The coil is perpendicular to the barrel, including on cross-lane shots.
function coils(w,x,y,s,aim,dt,fade,thin){
  const n=thin?12:21,dx=cos(aim),ds=sin(aim)
  for(let i=0;i<(thin?1:2);i++){
    const t=sat((dt+.121)/.294-i*.17)
    const p=1.01+1.12*t,r=(1-t*.28)*(.32+.407*sin(t*PI))
    w.start(i?0x338aff:0x18f7ff,2,fade*(.91-.31*i))
    for(let j=0;j<=n;j++){
      const a=tau*j/n,b=cos(a)*r,h=sin(a)*r
      w.pair(j/n,x-p*ds+b*dx,y+h-.13*t,s+p*dx+b*ds,b*.21*dx,h*.21,b*.21*ds)
    }
  }
}
function salvo(stage,u,l,x,y,s,aim,p,dt,strong){
  const tx=p.x,ty=1.36,ts=stage.contact(p)
  const fromX=x-.77*sin(aim),fromS=s+.77*cos(aim)
  const a=strong?sat(1+dt/.121):1
  const X=fromX+(tx-fromX)*a,Y=y+(ty-y)*a,S=fromS+(ts-fromS)*a
  const fade=u.power*sat(1-dt/.212),width=strong?.421:.133
  const c=strong?cyan:orange
  l.star(fromX,y,fromS,1.16,.56,c,.81*fade,aim)
  l.line(fromX,y,fromS,X,Y,S,width,c,fade*(strong?.94:.73))
  if(strong){
    coils(stage.silk,x,y,s,aim,dt,fade,u.thin)
    l.star(X,Y,S,1.34,.89,cyan,.72*fade,aim)
  }
  if(strong&&!u.thin){
    const w=stage.silk
    w.start(cyan,3,.71*fade)
    for(let i=0;i<=11;i++){
      const q=i/11,a=q*17-dt*19,d=.318*sin(q*PI)
      w.pair(q,fromX+(X-fromX)*q+d*cos(a),y+(Y-y)*q+d*sin(a),fromS+(S-fromS)*q,.151,.129,.061)
    }
  }
  if(dt<0)return
  l.star(tx,ty,ts,1.4,.8,c,.95*fade,dt*2)
  if(strong){
    const r=.321+dt*5.53
    l.wave(tx,p.s,r,c,fade*.68)
    if(!u.thin)for(let j=0;j<4;j++){
      const a=j*half+dt*2.18
      l.trail(tx,ty,ts,tx+r*cos(a),ty+r*sin(a),ts-.51,.12,cyan,fade)
    }
  }
}

export function sentry(stage,u,g,l){
  const c=u.cast,n=u.full?4:2
  const shots=g.flow.awake.sentries
  for(let i=0;i<n;i++){
    const rear=i>=2,d=i%2?1:-1
    const x=u.x*(rear?.19:.52)+d*((rear?3.95:2.12)+u.open*(rear?.78:.59))
    // Climb over the operator when the formation crosses the firing lane.
    const lift=1-ramp((abs(x-u.x)-.21)/1.34)
    const y=(rear?1.66:2.75)+u.open*(rear?.48:.73)+.108*sin(u.t*3.272+i*.831)+lift*(rear?1.43:1.01)
    const s=(rear?-.3:.72)+u.open*(rear?.17:.63)+lift*(rear?1.19:.77)
    let turn=null,dt=0
    for(const p of shots)if(p.i===i){turn=p;dt=p.age}
    if(c)for(let j=i;j<c.marks.length;j+=n){
      const p=c.marks[j],q=c.age-p.at
      if(q>-.169&&q<.23){turn=p;dt=q}
    }
    const rest=.119*d+.19*sin(u.t*1.19+i)
    const lock=ramp((dt+.169)/.058)*ramp((.22-dt)/.086)
    const aim=turn?rest+(atan2(x-turn.x,max(1,turn.s-s))-rest)*lock:rest
    u.recoil=turn?pulse(dt,.014,.14):0
    const tilt=d*(.046*sin(u.t*3.1+i)-u.open*.093)-u.bank*.09
    const pitch=-.041-.137*u.recoil
    const scale=(rear?1.07:1)*(1-.27*u.arrive-.13*lift)
    stage.rig(sentinel).put(u,x,y,-s,pitch,aim,tilt,scale)
    if(u.full)stage.rig(outriggers).put(u,x,y,-s,pitch,aim,tilt,scale)
    for(const k of sides){
      const dx=k*.72*cos(aim),ds=k*.72*sin(aim)
      l.trail(x+dx,y-1.21,s+ds-.14,x+dx,y-.27,s+ds,.27,cyan,u.power*.77)
    }
    l.light(x,s,1.37,1.06,cyan,.33*u.power)
    for(const p of shots)if(p.i===i)salvo(stage,u,l,x,y,s,aim,p,p.age,false)
    if(c)for(let j=i;j<c.marks.length;j+=n){
      const p=c.marks[j],q=c.age-p.at
      if(q>=-.121&&q<=.212)salvo(stage,u,l,x,y,s,aim,p,q,true)
    }
  }
}


const honey=fire(0xffc600,.71),yellow=metal(0xffcb1f,.47)
function honeycomb(r){
  // Rear caps run as a seven-cell magazine. Purge one cell at a time.
  r.rod(carbon,0,0,-.631,0,0,.296,.449,.684,6)
  r.rod(yellow,0,0,-.443,0,0,-.18,.527,.641,6)
  r.rod(carbon,0,0,-.236,0,0,.301,.663,.714,6)
  r.rod(yellow,0,0,.26,0,0,.395,.749,.73,6)
  r.rod(armor,0,0,.402,0,0,.426,.641,.644,6)
  for(let i=0;i<7;i++){
    const a=(i-1)*tau/6,x=i?.351*sin(a):0,y=i?.351*cos(a):0
    const tube=r.joint((b,u)=>{
      const j=u.hatch===i
      b.move(x,y,.423-(j?.142:0)).light(j?1.71:.22+.73*u.charge)
    })
    tube.rod(carbon,0,0,-.153,0,0,.15,.201,.191,6)
    tube.rod(yellow,0,0,.103,0,0,.176,.19,.181,6)
    tube.rod(carbon,0,0,.177,0,0,.187,.142,.142,6)
    tube.rod(honey,0,0,.188,0,0,.203,.084,.072,6)
    tube.halo(orange,0,0,.221,.31,.67)
  }
  for(const d of sides){
    r.box(armor,.53*d,0,.081,.23,.616,.61,-.12,0,-.079*d)
    for(let j=-1;j<2;j++)r.box(yellow,.589*d,.173*j,.138,.163,.091,.49,.42,0,0)
  }
  r.box(carbon,0,.619,.017,.416,.157,.589,.12)
  r.box(yellow,0,.698,.17,.321,.132,.319,-.23)
  r.box(fuel,0,.772,.301,.18,.068,.114,.13)
}
function shell(r){
  r.pipe(carbon,[[-1.53,-.24,-.14,.047],[-1.18,-.43,-.076,.107],[-.96,-.52,-.15,.133],[-.52,-.69,-.017,.151],[-.151,-.42,.08,.19],[.121,.13,.064,.19]])
  r.rod(titanium,-1.189,-.38,.036,-.69,-.59,.141,.041,.059,6)
  r.rod(bronze,-.919,-.49,.089,-.663,-.613,.171,.076,.089,6)
  r.rod(armor,-.641,-.589,.017,-.65,-.593,.244,.17,.133,8)
  r.rod(honey,-.65,-.593,.238,-.65,-.593,.263,.085,.072,6)
  const vane=r.joint((b,u)=>b.move(.32,.01,-.08,-.28,.11,-.19-.58*u.open))
  vane.pipe(carbon,[[0,-.71,.024,.13],[.43,-.38,0,.307],[.49,.48,-.08,.151],[.216,.93,.13,.067]],6)
  vane.pipe(yellow,[[.278,-.41,.07,.131],[.519,.073,.073,.22],[.41,.58,.039,.159],[.28,.94,.173,.051]],6)
  vane.box(carbon,.43,.303,.2,.261,.133,.217,.24,0,.18)
  vane.pipe(honey,[[.198,-.537,.179,.036],[.43,-.219,.289,.047],[.53,.139,.313,.027]],5)
  vane.rod(carbon,.27,.893,.153,.037,1.398,.188,.054,.023,6)
  vane.oval(honey,.037,1.387,.188,.064,.091,.071,0,0,0,8)
  vane.halo(orange,.037,1.457,.204,.381,.71)
  for(let i=0;i<3;i++){
    const x=i*.143
    r.box(i===1?carbon:yellow,.21+x,-.62,.113,.157,.314,.547,.29,.143,-.477)
  }
}
function rocket(r){
  // Local +Z points towards the nose. Roll stays independent of pitch.
  r.rod(carbon,0,0,-.442,0,0,.31,.107,.131,8)
  r.rod(yellow,0,0,-.264,0,0,.014,.116,.131,8)
  r.rod(titanium,0,0,.14,0,0,.198,.132,.139,8)
  r.rod(honey,0,0,.289,0,0,.672,.137,.004,8)
  for(const d of sides){
    r.pipe(yellow,[[.06*d,0,-.079,.04,.08],[.18*d,0,-.27,.045,.083],[.249*d,0,-.47,.014,.051]],4)
    r.box(carbon,0,d*.139,-.296,.056,.189,.31,-.29*d)
  }
  r.rod(fuel,0,0,-.411,0,0,-.53,.129,.082,6)
  r.halo(orange,0,0,-.58,.47,.97)
}

function missile(stage,u,l,p,i){
  const dt=u.cast.age-p.at
  if(dt<-.542||dt>.31)return
  const k=sat(1+dt/.542),d=i%2?1:-1
  const s=stage.contact(p),x=p.x
  if(dt>=0){
    const q=dt/.31,r=(u.full?2.4:1.7)*(1-(1-q)**4)
    const fade=(1-q)**2*u.power
    l.light(x,p.s,r,r,orange,fade*.71)
    l.wave(x,p.s,r,0xffd428,fade*.83)
    l.fire(x,1.39,s,1.43,1.73,dt*2.31,orange,fade*.91)
    l.star(x,1.21,s,1.02,1.23,0xffac1c,fade*.91,i)
    if(!u.thin)for(let j=0;j<5;j++){
      const a=j*tau/5+i*.31
      l.trail(x,1.26,s,x+r*cos(a)*.71,1.08+r*sin(a)*.67,s-.57,.12,orange,fade)
    }
    return
  }
  // The turn is tangent-continuous. Fan the exhaust out across the lanes,
  // then steepen the last segment to show a diving, nose-first impact.
  const outer=u.full&&i%4>1
  const folded=max(0,u.fold*d)
  const x0=u.x+d*(outer?2.38:1.37)*(1-.643*folded)
  const y0=outer?1.63:2.48,s0=.17+folded*(outer?1.93:.95)
  const x1=x0+d*(2.91+1.29*cos(i*2.23))*(1-.91*folded)
  const x2=x+d*(3.69+1.21*cos(i*1.61))*(1-.7*folded*sat(x*d/4))
  const y1=y0+1.84+1.41*sin(i*1.493),y2=5.93+1.72*cos(2.318*i)
  const n=u.thin?8:17
  stage.silk.start(i%3===0?0xff7010:0xffb609,3,u.power*.94)
  for(let j=0;j<=n;j++){
    const q=j/n,t=max(0,k-(1-q)*.47),b=1-t
    const X=b*b*b*x0+3*b*t*(b*x1+t*x2)+t*t*t*x
    const Y=b*b*b*y0+3*b*t*(b*y1+t*y2)+t*t*t*1.18
    const S=b*b*b*s0+3*b*t*(b*(s0+1.07)+t*s*.61)+t*t*t*s
    const dx=b*b*(x1-x0)+2*b*t*(x2-x1)+t*t*(x-x2)
    const dy=b*b*(y1-y0)+2*b*t*(y2-y1)+t*t*(1.18-y2)
    const ds=b*b*1.07+2*b*t*(s*.61-s0-1.07)+t*t*s*.39
    const a=atan2(dx,.71*dy+.76*ds)
    const width=.09+.12*q
    stage.silk.pair(q,X,Y,S,width*cos(a),-.68*width*sin(a),-.76*width*sin(a),q)
    if(j===n){
      const pitch=atan2(-dy,-ds),yaw=atan2(dx,Math.hypot(dy,ds))
      stage.rig(rocket).put(u,X,Y,-S,pitch,yaw,i+u.t*3.67,1.11)
      l.star(X,Y,S,.421,.32,orange,.52*u.power,i)
    }
  }
}
export function seeker(stage,u,g,l){
  const c=u.cast,n=u.full?4:2
  for(let i=0;i<n;i++){
    const d=i%2?1:-1,outer=i>=2
    const folded=max(u.fold*d,u.arrive*.74)
    const x=u.x+d*(outer?2.16+.32*u.open:1.31+.13*u.open)*(1-.643*folded)
    const y=(outer?1.58:2.56)+.091*sin(2.91*u.t+d+i)
    const z=-.16-folded*(outer?1.93:.95)
    const pitch=-.263-.121*cos(u.t*2.27+i)
    const roll=d*(.51+u.open*.19)-.1*u.bank
    const size=(outer?.83:1)*(1-.179*folded)
    u.hatch=-1
    if(c)for(let j=i;j<c.marks.length;j+=n){
      const q=c.age-c.marks[j].at+.542
      if(q>=0&&q<.144)u.hatch=Math.floor(j/n)%7
    }
    const yaw=d*(.42-1.02*folded)
    stage.rig(honeycomb).put(u,x,y,z,pitch,yaw,roll,size)
    if(u.full&&!outer)stage.rig(shell).put(u,x,y,z-.1,pitch,yaw,.19*d,d*size,false,size,size)
    if(u.hatch>=0)l.star(x,y,-z-.85,.694,.36,orange,u.power*.67,roll)
  }
  if(c)for(let i=0;i<c.marks.length;i++)missile(stage,u,l,c.marks[i],i)
}


const jade=metal(0x14724d),fog=metal(0x8bceb2,.96),night=metal(0x102e2b)
const spectral=0x0bff7e,glacier=fire(0x17ff6d,.78)
function plate(r,paint,outline,thickness){
  r.surface(paint,outline.length,1,(v,q,i)=>{
    const [x,y,z]=outline[i]
    return [x,y+q*thickness,z]
  },true,true)
}

function interceptor(r){
  r.pipe(night,[[0,0,-1.368,.011,.011],[0,.04,-.57,.192,.123],[0,.07,.016,.286,.142],[0,.011,.63,.349,.171],[0,.04,.89,.219,.103]],7)
  r.pipe(fog,[[0,.082,-1.083,.041,.021],[0,.145,-.316,.137,.054],[0,.154,.073,.26,.084],[0,.133,.71,.149,.069]],6)
  r.oval(jade,0,.19,-.308,.137,.121,.376,.11,0,0,8)
  r.pipe(glacier,[[0,.194,-.636,.019],[0,.31,-.22,.039],[0,.27,-.077,.026]],5)
  for(const d of sides){
    const foil=r.joint((b,u)=>b.move(d*.117,.013,0,0,-d*u.sweep*.22,d*(.07+u.sweep*.18)))
    plate(foil,night,[[0,0,-.717],[1.147*d,.077,.524],[1.19*d,.161,.914],[.633*d,.019,.673],[.036*d,0,.57]],.071)
    plate(foil,jade,[[.028*d,.076,-.59],[.978*d,.146,.457],[.777*d,.144,.49],[.114*d,.093,.119]],.026)
    plate(foil,glacier,[[.079*d,.124,-.604],[1.11*d,.172,.531],[1.083*d,.19,.69],[.11*d,.144,-.456]],.019)
    foil.rod(fog,.301*d,.06,.271,1.041*d,.176,.792,.049,.017,5)
    foil.pipe(glacier,[[1.12*d,.066,.473,.039],[1.179*d,.181,.87,.056],[1.237*d,.31,1.123,.004]],5)
    r.rod(armor,.31*d,.019,-.213,.31*d,.039,.741,.091,.142,7)
    r.rod(titanium,.31*d,.037,.586,.31*d,.047,.829,.163,.132,7)
    r.rod(glacier,.31*d,.042,.787,.31*d,.044,.939,.126,.081,7)
    r.halo(spectral,.31*d,.069,.944,.503,.96)
    r.pipe(jade,[[.286*d,.16,.124,.049,.176],[.459*d,.467,.61,.076,.199],[.561*d,.586,.84,.011,.093]],5)
    r.rod(glacier,.431*d,.416,.6,.563*d,.581,.871,.039,.018,5)
  }
}

function flightDeck(r){
  // An armoured split flight deck. The launch rails open like jaws;
  // the island, mast and navigation lamps stay on the outboard side.
  r.pipe(night,[[0,.07,-1.83,.107,.137],[0,.11,-1.303,.414,.197],[0,0,-.173,.654,.389],[0,.074,1.091,.56,.307],[0,.074,1.38,.381,.211]],7)
  r.pipe(jade,[[0,.049,-1.86,.113,.139],[0,.133,-1.25,.479,.163],[0,.147,.321,.653,.163],[0,.098,1.182,.582,.139]],6)
  r.box(night,0,.283,-.13,.81,.147,2.96)
  for(const d of sides){
    const rail=r.joint((b,u)=>b.move((.291+.142*u.open)*d,.342,-.15,-.019,0,d*(.017+.231*u.open)))
    rail.box(armor,0,0,0,.257,.197,3.19)
    rail.box(fog,d*.081,.097,.044,.099,.038,3.06)
    rail.box(glacier,-d*.052,.101,.018,.064,.049,3.117)
    rail.box(jade,0,.07,-1.453,.266,.143,.284,.17)
    rail.box(glacier,0,.126,-1.49,.113,.064,.189,.17)
    for(let j=0;j<4;j++)rail.box(carbon,.103*d,.127,j*.451-.29,.102,.037,.177,0,-d*.42)
    r.rod(armor,.278*d,.027,1.017,.278*d,.069,1.511,.232,.172,8)
    r.rod(glacier,.278*d,.064,1.476,.278*d,.064,1.589,.147,.091,8)
    r.halo(spectral,.278*d,.073,1.611,.694,.83)
    r.rod(titanium,d*.501,.127,.91,d*.52,.217,.076,.097,.082,6)
    r.pipe(night,[[d*.41,-.04,.233,.168],[d*.811,.022,.591,.169],[d*.98,.206,1.174,.073],[d*.937,.24,1.428,.019]],6)
    r.rod(glacier,d*.819,.211,.661,d*.93,.311,1.18,.039,.024,5)
  }
  r.loft(armor,[[.2,.212,.443,.509,-.392],[.578,.181,.349,.611,-.24],[.787,.13,.217,.673,-.161]],6)
  r.box(fog,.674,.809,-.109,.386,.166,.516)
  r.box(glacier,.663,.922,-.068,.356,.109,.46)
  r.box(night,.684,.997,-.051,.32,.093,.43)
  r.rod(titanium,.671,1,-.073,.67,1.392,.004,.054,.017,6)
  const antenna=r.joint((b,u)=>b.move(.679,1.34,0,.13,u.t*1.91))
  antenna.box(jade,0,0,0,.443,.16,.083)
  antenna.box(glacier,0,.016,.047,.38,.063,.012)
  r.halo(spectral,.697,.932,.116,.43,.61)
}

function sortie(stage,u,l,p,i){
  const c=u.cast,q=c.age-p.at
  if(q<-.98||q>1.18)return
  const d=i%2?1:-1
  if(q>1){
    const f=sat(1-(q-1)/.18)*u.power
    l.wave(u.x,1,2.24-f,spectral,.77*f)
    l.star(u.x,1.29,1,2.016,.76,spectral,.79*f)
    return
  }
  const back=q>=0,t=sat(back?q:1+q/.98),x=back?p.x+(u.x-p.x)*t:c.ox+(p.x-c.ox)*t
  const s=back?24-23*t:1+23*t
  const turn=ramp((q+.124)/.248),rise=pulse(q,0,.237)
  const y=1.41+.277*sin(t*PI)+2.17*rise
  const heading=atan2(c.ox-p.x,23)
  const yaw=heading+(d*PI+atan2(u.x-p.x,23)-heading)*turn
  const pitch=.17*cos(t*PI)-d*.41*sin(PI*turn)
  const tilt=.17*sin(t*4+i)+d*1.26*sin(PI*turn)
  const size=ramp((q+.98)/.104)*ramp((1.03-q)/.142)
  const fade=u.power*size
  u.sweep=.41+.53*rise
  stage.rig(interceptor).put(u,x,y,-s,pitch,yaw,tilt,size*(c.full?1.09:.98))
  l.light(x,s,1.4,2.74,spectral,.62*fade)
  const n=u.thin?8:16,w=stage.silk
  for(const side of sides){
    w.start(side<0?0x09ff8c:0x2efad9,3,.81*fade)
    for(let j=0;j<=n;j++){
      const k=j/n,f=max(-.98,q-(1-k)*.38)
      const a=sat(f>=0?f:1+f/.98)
      const X=f>=0?p.x+(u.x-p.x)*a:c.ox+(p.x-c.ox)*a
      const S=f>=0?24-23*a:1+23*a
      const H=1.41+.277*sin(a*PI)+2.17*pulse(f,0,.237)
      const spread=(.32+.397*(1-k))*side
      w.pair(k,X+spread,H,S,.131+.171*(1-k),.103,.041,k)
    }
  }
  if(!u.thin)for(let j=0;j<4;j++){
    const k=(q*3.41+j*.25+3.57)%1
    const X=x+d*(.33+k*.84),S=s+(back?1:-1)*k*3.91
    l.trail(X,y,S,X-d*.13,y+.21,S+(back?-1:1)*.89,.071,spectral,fade*(1-k))
  }
  if(rise>0)l.star(x,y,s,2.32,.79,spectral,fade*rise,tilt)
}

export function hangar(stage,u,g,l){
  const c=u.cast
  u.sweep=.28+u.open*.69
  for(const d of sides){
    const folded=max(u.fold*d,u.arrive*.71)
    if(u.full){
      const x=u.x+d*(2.32+u.open*.61)*(1-.731*folded)
      const y=1.39+.082*sin(u.t*2.77+d),s=.19+u.open*.09+folded*1.67
      const roll=d*(.017+.04*cos(u.t*2.61)+.47*folded)-.081*u.bank
      stage.rig(flightDeck).put(u,x,y,-s,.13,.112*d,roll,d*(1-.29*folded),false,1,1)
      l.light(x,s,1.63,2.12,spectral,.41*u.power)
      for(let j=0;j<4;j++){
        const k=(u.t*.81+j*.25)%1,S=s+2.68*k-1.24
        const X=x-.11*d*(S-s),Y=y+.446+.13*(S-s)
        for(const m of sides)l.line(X+m*.16,Y,S,X,Y+.027,S+.181,.053,spectral,u.power*sin(k*PI)*.77)
      }
    }
    for(let i=0;i<(u.full?2:1);i++){
      const side=i?3.77:1.52
      const x=u.x+d*(side+u.open*.41+.143*sin(u.t*2.12+d))*(1-(i?.773:.64)*folded)
      const y=(i?1.94:2.79)+.14*sin(u.t*3.07+d+i)
      const s=i?-.21+3.65*folded:.81+.13*sin(u.t*2.49+d)+1.07*folded
      const yaw=.163*d+.061*cos(u.t*2.08)
      const roll=d*(.14+.161*cos(u.t*1.61+i)+.51*folded)-.19*u.bank
      const size=(i?.529:u.full?.716:.91)*(1-.23*folded)
      stage.rig(interceptor).put(u,x,y,-s,.098,yaw,roll,size)
      for(const m of sides){
        const X=x+size*(yaw+m*.31)
        l.trail(X+yaw*.83,y-.31,s-1.81*size,X,y,s-.71*size,.17,spectral,.83*u.power)
      }
    }
  }
  if(c)for(let i=0;i<c.marks.length;i++)sortie(stage,u,l,c.marks[i],i)
}
