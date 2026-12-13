import { art, metal, fire, ramp, sides, half, tau } from './creature-rig.js'

const {sin,cos,abs,max}=Math
const iron=metal(0x384247),tin=metal(0x787b70),brass=metal(0x997440)
const coal=0x10181c,jade=fire(0x52ffd0),cream=0xefdca3,paper=0xbdb391
const icicle=fire(0x8bedff,.71),ink=metal(0x0f2026,.48)

// Nine splintered ribs. The canopy closes between the reflected warning and
// the forward sprint. Its lower seam is sewn to the same ribs as the tips.
function umbrella(r) {
  const coat=art(183,124,259,269,1.6,.44),pants=art(201,273,236,356,1.26)
  const body=r.joint((b,u)=>{
    const run=u.stage===2?u.action:0
    b.move(.044*u.step,1.131+u.bob*.075,0,.057+run*.54+.18*u.lunge-.64*u.dead,-.142*u.step,.055*sin(u.p*.86))
  })
  body.loft(coat,[[-.412,.343,.232],[-.112,.239,.176],[.213,.246,.185],[.588,.358,.235],[.732,.271,.188]])
  body.rod(ink,0,.024,0,0,.094,0,.269)
  body.box(brass,0,.066,.264,.138,.079,.043)
  body.oval(coal,0,.861,.026,.179,.218,.182)
  const umbrella=body.joint((b,u)=>b.move(0,1.341,.093,-.297+.214*sin(u.p*.51),u.p*.153,-.203*u.step+1.8*u.dead))
  const closed=u=>u.dead?ramp(u.dead*2):u.stage===0?0:u.stage===2?1:ramp(1-u.action/.7)
  const ribs=umbrella.joint((b,u)=>b.move(0,0,0,0,0,0,1-.673*closed(u),1+.451*closed(u),1-.673*closed(u)))
  const fabric=art(93,7,349,146,1.79,.36),count=9
  ribs.surface(fabric,r.fine?72:36,r.fine?5:3,(a,f,k)=>{
    const t=1-f,angle=tau*a,fold=abs(sin(count*angle/2))
    const radius=t*(1.026-.076*fold)
    const y=-.219*t-.45*t*t-f*t*fold*.21
    const tear=f===0?-.154*fold*abs(sin(k*8.43))-.196*(k%7===1):0
    return [radius*sin(angle),y+tear,radius*cos(angle),.5+.49*t*sin(angle),t*.94]
  })
  ribs.rod(tin,0,-.101,0,0,.157,0,.036,.013)
  for(let j=0;j<count;j++){
    const a=tau*j/count
    ribs.pipe(iron,[[0,0,0,.017],[.53*sin(a),-.213,.53*cos(a),.016],[1.03*sin(a),-.741,1.03*cos(a),.012]],4)
  }
  for(const i of sides) {
    const leg=body.joint((b,u)=>b.move(i*.116,-.126,0,-.17+.48*u.step*i,0,.034*i))
    leg.rod(pants,0,0,0,0,-.463,0,.139,.114)
    const boot=leg.joint((b,u)=>b.move(0,-.439,0,.15+max(0,-i*cos(u.p))*.68))
    boot.rod(pants,0,.013,0,0,-.5,0,.122,.089)
    boot.oval(ink,0,-.508,.056,.119,.126,.198,0,0,0,8)
    const tail=body.joint((b,u)=>b.move(0,-.096,0,-.08+u.step*.13*i,-.15*u.step))
    tail.surface(coat,8,3,(a,f,k)=>{
      const angle=(a-.11)*3.59,flare=1-f
      return [i*sin(angle)*(.243+flare*.182),-.796*flare+flare**3*.134*sin(47*k),cos(angle)*(.157+flare*.292)-flare*.189]
    },false)
    const arm=body.joint((b,u)=>b.move(i*.319,.578,.033,-i*u.step*.367-.264-u.lunge*.94,0,i*.174))
    arm.pipe(coat,[[0,.092,0,.107],[0,-.043,0,.144],[0,-.357,0,.098],[0,-.692,.115,.124]])
    arm.oval(ink,0,-.736,.137,.077,.127,.094,0,0,0,7)
    if(r.fine)for(let k=0;k<4;k++)arm.rod(ink,(k-1.5)*.038,-.762,.189,(k-1.5)*.042,-.917,.157,.018,.012,5)
  }
}

function gatekeeper(r) {
  const steel=art(96,102,201,278,1.3,.68),yellow=art(107,92,152,176,1.47,.49)
  const box=r.joint((b,u)=>b.move(0,1.336+.092*abs(sin(u.p*1.36)),0,-.061+.48*u.action*.25-.36*u.lunge,-.27+.161*u.step,.071*cos(u.p)+1.15*u.dead))
  box.box(steel,0,.056,0,.587,1.324,.821)
  box.box(yellow,0,.718,-.013,.664,.378,.869,-.105)
  box.box(ink,0,.716,.414,.52,.263,.068,-.13)
  box.rod(jade,0,.628,.479,0,.801,.479,.019)
  box.halo(0x23fbb4,0,.71,.487,.32)
  box.box(iron,0,-.561,0,.647,.211,.919)
  const rotor=box.joint((b,u)=>b.move(0,.181,.482,-.23,.358,u.p*1.3+u.action*5+4.96*u.dead))
  rotor.rod(tin,0,0,-.096,0,0,.124,.131)
  for(let j=0;j<3;j++){
    const a=tau*j/3
    rotor.rod(tin,0,0,.051,.71*cos(a),.71*sin(a),.28,.046)
  }
  for(const i of sides) {
    box.rod(jade,0,.801,.479,i*.062,.734,.48,.02)
    for(const k of sides){
      const leg=box.joint((b,u)=>b.move(i*.212,-.427,k*.296,.134*cos(u.p*1.36+i*k*half),i*k*.39,
        i*(.093+.38*max(0,sin(u.p*1.36+i*k*half))+u.dead*.95)))
      leg.pipe(iron,[[0,0,0,.086],[i*.388,-.261,0,.063],[i*.552,-.902,0,.041]],5)
      leg.rod(tin,i*.389,-.259,-.082,i*.389,-.259,.083,.087,.083,6)
      leg.box(iron,i*.561,-.891,0,.257,.12,.231)
    }
    const arm=box.joint((b,u)=>b.move(i*.263,.634,0,-.28,0,i*(.192+.47*i*u.step+.784*u.action*.5)))
    arm.rod(yellow,0,0,0,i*.641,.036,.069,.096)
    arm.rod(iron,i*.613,.025,.017,i*.613,.025,.165,.127)
    const hand=arm.joint((b,u)=>b.move(i*.637,.036,.061,.996-u.action*.36,0,i*(.136+sin(u.p*2)*.33)))
    hand.box(yellow,0,0,.271,.221,.237,.61)
    for(const k of sides)hand.joint((b,u)=>b.move(0,k*.098,.622,-k*(.167+.16*cos(u.t*14)))).box(tin,0,0,0,.164,.039,.201)
    if(r.fine)for(let j=0;j<3;j++){
      const slip=hand.joint((b,u)=>{
        const t=(j/3+u.t*1.23)%1
        b.move(i*.19*t,-.41*t,.698+t*.45,t*8,t*4,.613,u.action?.97:.36)
      })
      slip.box(paper,0,0,0,.123,.009,.19)
    }
  }
}

function eels(r) {
  const scales=art(132,205,268,289,1.64,.83)
  const wet=art(164,99,230,156,1.64,.89)
  const mass=r.joint((b,u)=>b.move(0,.197,0,.141*sin(u.p),.32*u.step,.088*cos(u.p)))
  for(let k=0;k<3;k++)mass.ring(scales,0,.116*k,0,.67-.061*k,.546-.043*k,.138,half+.208*sin(5*k),k*.5,0,18)
  for(let j=0;j<(r.fine?5:3);j++){
    const a=j*2.513, parts=r.fine?7:5
    const chain=[]
    for(let k=0;k<=parts;k++){
      const f=k/parts
      chain.push(mass.joint((b,u)=>{
        const t=f*4.6+a+u.p*.69
        const h=1.761-j*.178+u.action*.28
        b.move((.213+.684*f)*sin(a)+.246*sin(t),
          f*h*(1-u.dead)-.274*f**4+.104*sin(1.3*t),.174*cos(a)+.249*cos(t)+f*f*(.36+u.dead)+u.lunge*f**3*.588,
          .491*cos(f*4.1+a+u.p*.69),sin(t)*.629,-.46*cos(t))
      }))
    }
    mass.surface(j%2?scales:wet,r.fine?8:5,parts,(a,f,i,k)=>{
      const r=.135-.059*f
      return [r*sin(tau*a),0,r*cos(tau*a),.5+.5*sin(tau*a),1-f,chain[k]]
    })
    const head=chain[parts]
    head.oval(wet,0,0,.107,.11,.097,.279,.17,0,0,9)
    head.oval(fire(0x00ff9d),0,-.047,.354,.059,.031,.052,0,0,0,6)
    head.halo(0x00ff84,0,-.047,.357,.267,1.54)
    if(r.fine){
      head.rod(0x80ffc6,0,-.062,.355,0,-.217,.366,.011,.002,4)
      mass.surface(fire(0x04cfae,.48),1,parts,(a,f,i,k)=>[.119-.051*f,0,.044+a*.023,a,f,chain[k]],false)
    }
  }
}

function bat(r) {
  const wing=art(62,102,185,209,1.29,.37),hide=art(187,134,243,213,1.35,.24)
  const bat=r.joint((b,u)=>b.move(0,.522,0,.086+.82*u.action-.31*u.lunge,.25*u.step,.146*sin(u.p*.66)))
  bat.oval(hide,0,-.08,0,.226,.389,.311,.511)
  bat.oval(art(202,134,239,176,1.92),0,.043,.278,.179,.204,.197,-.24)
  bat.oval(0x31101e,0,-.046,.426,.089,.121,.064)
  for(const i of sides) {
    bat.oval(art(188,78,207,146),i*.146,.29,.219,.092,.326,.07,0,0,-i*.326,8)
    bat.oval(fire(0xf79757),i*.076,.092,.46,.027,.016,.016,0,0,0,6)
    bat.rod(cream,i*.06,.001,.482,i*.043,-.109,.491,.023,.002,5)
    bat.pipe(coal,[[i*.084,-.229,0,.071],[i*.216,-.386,-.084,.05],[i*.146,-.622,-.291,.019]],5)
    const elbow=bat.joint((b,u)=>b.move(i*.119,.018,0,-.19,0,
      i*(.062+.627*sin(u.p*1.73)-.396*u.action-.83*u.dead)))
    const wrist=elbow.joint((b,u)=>b.move(.772*i,.52,0,.184,i*(u.action*.74+.13),i*(-.552+.489*sin(u.p*1.73-.759))))
    elbow.rod(hide,0,0,0,.776*i,.524,0,.082,.064)
    wrist.pipe(hide,[[0,0,0,.063],[i*.489,-.134,-.061,.046],[i*.976,-.577,-.279,.009]],6)
    // Tensioned membrane with scallops between each radiating finger.
    elbow.surface(wing,6,4,(a,f)=>[i*.78*a,.52*a-(1-f)*(.329+.214*a),-(1-f)*(.069+.48*a)],false)
    wrist.surface(wing,r.fine?24:12,5,(a,f)=>{
      const y=-.58*a-(1-f)*(.53+.394*sin(a*Math.PI)-.533*a*a)
      return [i*.976*a,y+.103*(1-f)*abs(sin(12.566*a))-.102*sin(a*17)*f*(1-f),
        -.279*a-(1-f)*(.553-.169*a),1-a,1-f]
    },false)
    for(let j=0;j<4;j++){
      const a=j/4
      wrist.rod(iron,0,0,0,i*.976*a,-.58*a-.53-.394*sin(a*Math.PI)+.533*a*a,-.553-.11*a,.037,.012,5)
    }
  }
}

function luggage(r) {
  const trunk=art(141,251,346,315,1.47,.44),leather=art(141,111,296,155,1.38),dark=art(151,43,293,78)
  const cart=r.joint((b,u)=>b.move(0,.306+.035*sin(u.p*5),0,-.063+.166*u.action,-.27+.226*sin(u.p*.78),.062*u.step+.44*u.dead))
  cart.box(iron,0,0,0,1.43,.146,1.069)
  cart.box(trunk,0,.217,0,1.35,.352,.914,0,.084)
  cart.box(leather,0,.581,0,1.434,.413,1.042)
  cart.box(coal,0,.771,0,1.352,.092,.946)
  const lid=cart.joint((b,u)=>b.move(0,.807,-.493,u.stage?-.765-.16*sin(u.p*2.54)-u.lunge*.34+u.dead*.83:-.033-.021*u.bob))
  lid.box(leather,0,.164,.53,1.445,.326,1.084)
  lid.box(dark,-.043,.474,.472,1.307,.271,.84,0,-.16)
  lid.box(trunk,.051,.693,.469,1.212,.222,.829,0,.131,.019)
  for(const i of sides){
    cart.rod(tin,i*.565,0,-.487,i*.565,1.715,-.597,.049)
    cart.rod(brass,i*.565,1.714,-.597,0,1.714,-.597,.052)
    for(const k of sides){
      const wheel=cart.joint((b,u)=>b.move(i*.479,-.163,k*.362,u.p*3.83))
      wheel.rod(ink,-.086,0,0,.086,0,0,.156)
      wheel.rod(brass,-.097,0,0,.097,0,0,.061)
    }
    for(const [p,y,z,h] of [[lid,.171,1.086,.316],[lid,.64,.913,.321],[cart,.225,.467,.32],[cart,.58,.535,.38]]){
      p.box(0x452925,i*.472,y,z,.116,h,.037)
      p.box(brass,i*.472,y,h>.375?z+.043:z+.025,.125,.081,.041)
    }
    for(let j=0;j<4;j++)lid.box(brass,i*.651,.027+j*.158,.763,.067,.049,.281)
  }
  for(let k=-6;k<=6;k++){
    const x=k*.101,h=.12+.073*sin(k*32.3)**2
    const tooth=cart.joint((b,u)=>b.move(x,.782,.461,0,0,0,1,u.stage?1:.14,1))
    tooth.rod(cream,0,0,0,0,h*.87,-.049,.052,.004,6)
    lid.rod(cream,x,0,1.029,x*.924,-h,1.069,.051,.004,6)
  }
}

function reflection(r) {
  const silk=art(159,45,254,219,1.29,.56),lining=art(224,198,301,294,1.23,.46)
  const suit=r.joint((b,u)=>b.move(.047*u.step,1.237+.062*cos(u.p*1.746),0,.024-.129*u.lunge,-.29*sin(u.p*.51),.048*u.step-u.dead*.37,1-.524*u.dead,1+.436*u.dead,1-.36*u.dead))
  suit.loft(silk,[[-.233,.246,.16],[.115,.219,.173],[.466,.333,.181],[.659,.34,.148],[.771,.111,.125]])
  suit.rod(ink,0,.639,.029,0,.934,.103,.089)
  suit.oval(art(150,8,179,55,1.42,.91),0,.914,.093,.169,.251,.178,-.27)
  suit.oval(ink,0,.914,.134,.147,.224,.151,-.236)
  suit.halo(0x55e7ff,0,1.074,.081,.407,.49)
  for(const i of sides) {
    suit.oval(icicle,.075*i,.948,.264,.013,.053,.015,0,0,0,6)
    suit.rod(icicle,i*.306,.624,.069,i*.088,.081,.159,.017,.004,4)
    const lapel=suit.joint((b,u)=>b.move(0,.074,0,.213+.113*u.step,i*(.26+u.lunge*.65)))
    lapel.surface(lining,10,4,(a,f,k)=>{
      const b=.311+a*2.984,t=1-f
      return [i*(.215+.3*t)*sin(b),-t*(.849+.169*sin(k*17.7)),(.181+.1*t)*cos(b)-t*t*(.37+.169*a)]
    },false)
    lapel.pipe(icicle,[[i*.081,0,.161,.014],[i*.159,-.681,-.069,.011],[i*.279,-.997,-.18,.004]],4)
    const hand=suit.joint((b,u)=>b.move(i*.321,.602,0,-.211-.47*u.step*i-u.lunge,0,i*.194))
    hand.pipe(silk,[[0,.084,0,.097],[0,-.128,0,.129],[0,-.44,0,.094],[0,-.747,.146,.086]])
    hand.rod(icicle,i*.111,0,0,i*.106,-.502,.02,.012,.003,4)
    hand.oval(0x72b6c3,0,-.826,.182,.065,.123,.093,0,0,0,7)
    const thigh=suit.joint((b,u)=>b.move(i*.122,-.113,0,-.23+.49*i*u.step,0,i*.042))
    thigh.rod(lining,0,0,0,0,-.521,0,.119,.094)
    const shin=thigh.joint((b,u)=>b.move(0,-.505,0,.19+max(0,-i*cos(u.p))*.724))
    shin.rod(lining,0,0,0,0,-.489,0,.101,.071)
    shin.oval(ink,0,-.52,.088,.109,.127,.203,0,0,0,7)
    if(r.fine)for(let k=0;k<3;k++){
      const air=suit.joint((b,u)=>b.move(i*(.289+k*.028),.413-k*.16,-.112,0,.227*sin(k+u.t*2),.22*cos(k+u.p)))
      air.pipe(icicle,[[0,0,0,.016],[.27*i,-.231,-.63,.022],[i*.446,-.52,-1.34+.16*k,.002]],4)
    }
  }
}

function ticker(r) {
  const casework=art(87,99,195,199,1.54,.58),dial=art(173,14,299,145,1.13)
  const slip=art(137,83,151,115,1.23),shell=art(58,204,138,300,1.47,.57)
  const body=r.joint((b,u)=>b.move(.09*u.step,2.693+.139*u.bob,-.4,-.19+.34*u.hit+.34*u.open,.137*u.step,.078*cos(u.p)))
  body.loft(casework,[[-1.24,1.013,.758],[-.412,1.686,1.042],[.23,2.173,1.22],[1.173,1.861,1.126],[1.717,1.034,.89]],14,.057)
  function clock(parent,x,y,z,s,k) {
    const plate=parent.joint((b,u)=>b.move(x*(1+u.dead*.47),y-u.dead*u.dead*abs(k),z+.343*u.tell-.165*u.open,-.06-k*.062,-.104*x,.106*sin(u.p+k)+u.dead*k,s))
    plate.rod(iron,0,0,-.48,0,0,.073,1.11,1.11,32)
    plate.oval(dial,0,0,.06,1,1,.065,0,0,0,28)
    plate.oval(art(198,78,226,101,1.19),0,0,.083,.67,.67,.08)
    plate.ring(brass,0,0,.119,.688,.688,.011)
    plate.ring(brass,0,0,.095,1,1,.079)
    plate.ring(iron,0,0,.137,.926,.926,.027)
    const hand=plate.joint((b,u)=>b.move(0,0,.149,0,0,k+u.t*.84+u.tell*5.5+u.hit*1.4-u.dead*8))
    hand.rod(coal,0,-.168,0,0,.881,0,.062,.018)
    hand.rod(ink,0,0,0,.625,.21,0,.065,.024)
    plate.oval(brass,0,0,.158,.097)
    if(!k)for(let j=0;j<12;j++){
      const a=tau*j/12
      plate.box(ink,.847*cos(a),.847*sin(a),.124,.123,.037,.031,0,0,a)
    }
  }
  clock(body,0,.697,1.077,1.223,0)
  const tray=body.joint((b,u)=>b.move(0,-.88,.913-.27*u.open,.18+u.open*.58))
  tray.box(iron,0,0,0,1.64,.64,.487)
  tray.box(jade,0,.067,.266,1.287,.139,.031)
  tray.halo(0x55f7ce,0,.103,.383,.904)
  for(const i of sides){
    clock(body,i*1.48,.731,.823,.532,i)
    clock(body,i*1.251,-.104,1.067,.373,i*2)
    clock(body,i*2.064,.426,.117,.287,i*3)
    body.pipe(casework,[[i*.872,-.423,.015,.421],[i*.926,-1.877,-.782,.367],[i*1.31,-2.54,-.194,.457]])
    body.box(shell,i*1.214,-2.193,-.649,.891,.696,.942,.04,0,i*.23)
    body.rod(brass,i*1.162,-2.488,-.443,i*1.207,-2.696,-.443,.408,.431)
    const arm=body.joint((b,u)=>{
      const k=(u.beat<=1.728?1:-1)*u.side
      b.move(i*1.848,.224,.083,-.14-.87*(k===i?u.tell:0)+u.hit*.56,0,.253*i)
    })
    arm.pipe(casework,[[0,.269,0,.536],[0,-.719,0,.631],[0,-1.315,.126,.429]],10)
    const forearm=arm.joint((b,u)=>b.move(0,-1.131,0,-.368-u.hit*.32,0,-i*.483))
    forearm.box(shell,0,-.54,0,.999,1.31,.946)
    forearm.box(iron,0,-.44,.449,.714,.777,.176)
    forearm.box(jade,0,-.314,.541,.498,.243,.043)
    forearm.box(ink,0,-.704,.541,.543,.12,.043)
    forearm.halo(0x4bffd2,0,-.346,.614,.566)
    for(let j=-2;j<=2;j++){
      const finger=forearm.joint((b,u)=>b.move(j*.153,-1.123,.058,-.441-.44*cos(u.p+2*j)-u.hit,0,.31*j))
      finger.pipe(paper,[[0,0,0,.104],[0,-.391,.133,.109],[0,-.77,-.106,.063],[0,-.846,-.364,.047]],6)
    }
    for(let j=0;j<4;j++){
      const ribbon=body.joint((b,u)=>b.move(i*(1.239+j*.337),1.591-.294*j,.011,
        -.093-.88*u.tell+.189*cos(u.p*1.87+j),.291*i,i*.231*sin(u.p+.758*j)))
      ribbon.surface(slip,1,24,(a,f)=>[(a-.5)*.197+.18*cos(f*17),-3.69*f,.413+f*.423+.26*sin(28*f+j)],false)
      for(let k=0;k<21;k++){
        const t=k/21
        ribbon.box(ink,.054+.18*cos(t*17),-3.69*t,.427+t*.423+.26*sin(28*t+j),.037,.033,.019)
      }
    }
  }
}

function newt(r){
  const skin=art(48,202,101,286,1.22,.67),belly=art(196,155,295,193,1.12,.33)
  const dark=art(198,43,288,106,1.13,.61),rose=art(108,75,181,144,1.84,.49)
  const gill=fire(0xff2879,.88),nail=metal(0x6c6c68,.37)
  const dive=u=>u.m.dive>0?ramp((1.54-u.m.dive)*3)*ramp(u.m.dive*3):0
  const body=r.joint((b,u)=>{
    const sink=dive(u)
    b.move(.253*u.step,2.33+.106*cos(u.p)-1.91*sink-.967*u.dead-.449*u.open-.245*u.hit,
      -.457+u.hit*1.72,.096-.27*u.tell+.384*u.hit-.21*u.open,-.16*u.step+.162*u.side*u.hit,.068*cos(u.p))
  })
  body.oval(skin,0,-.438,-.516,1.89,1.417,2.691,.314,0,0,22)
  const tail=body.joint((b,u)=>b.move(0,-.83,-1.928,0,-.291+.721*sin(.94*u.p)))
  tail.pipe(skin,[[0,0,0,1.327],[.197,0,-1.29,1.112],[.27,-.131,-2.567,.612],[0,.25,-3.858,.253],[-1.123,.46,-4.717,.013]],12)
  const head=body.joint((b,u)=>b.move(.116*sin(u.p),.476,.871,-.174-.16*u.tell,.119*sin(.64*u.p),-.091*u.step))
  head.loft(dark,[[-.441,1.523,1.16],[-.133,1.891,1.463],[.357,1.87,1.371],[.941,1.318,1.021],[1.31,.688,.671]],24,.054)
  head.oval(0x240a17,0,-.224,.261,1.612,.614,1.318)
  const jaw=head.joint((b,u)=>b.move(0,-.18,-.141,.11+.649*u.tell-.163*u.hit+.34*u.dead))
  jaw.oval(belly,0,-.491,.487,1.58,.663,1.303,-.053,0,0,20)
  for(let k=-11;k<=11;k++){
    const a=k*.116,X=sin(a),Z=cos(a)
    head.rod(0x9b877c,1.55*X,-.141,.276+Z*1.319,1.55*X,-.325-.083*cos(k*3),.24+Z*1.311,.067,.005,6)
    if(k%2===0)jaw.rod(0x85716a,1.491*X,-.241,.48+Z*1.19,1.46*X,.077,.443+Z*1.161,.073,.008,6)
  }
  head.pipe(0x50313c,[[-1.639,-.503,.328,.099],[-1.251,-.183,1.235,.116],[-.566,-.056,1.524,.103],
    [0,-.024,1.566,.113],[.566,-.056,1.524,.103],[1.251,-.183,1.235,.116],[1.639,-.503,.328,.099]],10)
  for(const i of sides) {
    head.pipe(skin,[[i*.39,.83,1.005,.053],[i*1.231,.683,.859,.192],[i*1.689,.478,.434,.197],[i*1.781,.26,-.292,.064]],11)
    head.oval(coal,.273*i,.242,1.434,.068,.027,.042,0,0,.192*i)
    for(let k=0;k<5;k++){
      const f=k/4
      head.oval(skin,i*(.59+.213*k),.979-.482*f,.711+.063*cos(k*4.7),.162,.112,.14,.093,.157,i*.261,8)
      head.oval(skin,i*(.832+.164*k),.866-.472*f,.918-.146*f,.077,.062,.062,.119,.137,i*.259,7)
    }
    jaw.pipe(0xb69e8a,[[i*1.098,-.331,1.431,.049],[i*1.328,-1.027,1.557,.029],[i*1.14,-1.674,1.545,.006]],5)
    for(let k=0;k<6;k++){
      const plume=head.joint((b,u)=>b.move(1.304*i,.303,-.119,.107+.166*sin(u.p+k),
        i*(.257-.118*k),-i*(.13+k*.376+.13*sin(u.p*1.7+.68*k)+.329*u.tell+.929*u.dead),1+.24*u.tell-.357*u.open-.49*u.dead)
        .light(.416+.678*u.tell+u.open))
      plume.pipe(rose,[[0,0,0,.184],[i*.181,.72,.058,.147],[i*.073,1.46,.152,.088],[i*.259,2.149,.217,.018]],9)
      plume.pipe(gill,[[i*.017,.056,.162,.035],[i*.205,.757,.191,.03],[i*.103,1.468,.229,.024],[i*.249,2.167,.22,.008]],5)
      plume.halo(0xff1461,i*.164,1.203,.238,.688,.93)
      for(let j=0;j<12;j++){
        const f=j/12, y=.681+f*1.346, x=i*(.133-.086*sin(6*f))
        for(const s of sides)plume.rod(j%3?rose:gill,x,y,.14,x+s*(.321-.23*f),y+.237,.158,.026,.005,4)
      }
    }
    const arm=body.joint((b,u)=>b.move(i*1.41,-.069,.21,-.083+i*.174*u.step-.36*u.tell,0,.124*i))
    arm.pipe(skin,[[0,.32,0,.711],[i*.417,-.309,-.164,.801],[i*.772,-.82,-.079,.587],
      [i*.815,-1.191,.473,.533],[i*.667,-1.677,1.051,.443]],14)
    const paw=arm.joint((b,u)=>b.move(i*.671,-1.713,.99,.261+.219*u.step*i))
    paw.oval(skin,0,-.134,.071,.726,.466,.772)
    for(let j=-2;j<=2;j++){
      const toe=paw.joint((b,u)=>b.move(j*.192,-.134,.43,-.332*u.hit+.209*sin(u.p*2+j),j*.57,0))
      toe.pipe(skin,[[0,.053,0,.182],[0,.021,.39,.143],[0,-.113,.648,.101]],7)
      toe.rod(nail,0,-.103,.578,0,-.423,.87,.118,.008)
    }
    body.pipe(skin,[[.875*i,-.396,-1.492,.816],[1.982*i,-.951,-1.271,.74],[1.749*i,-1.396,-2.286,.532],[2.14*i,-2.124,-2.163,.247]],11)
  }
}

export const station=[umbrella,gatekeeper,eels,bat,luggage,reflection,ticker,newt]
