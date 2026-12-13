import { art, metal, fire, sides, ramp, pulse, half, tau } from './creature-rig.js'

const {sin,cos,abs,max}=Math
const gold=metal(0xae7a3d,.78),bronze=metal(0x6c4834),ink=0x110e17,black=metal(0x221d26,.48)
const nickel=metal(0x857c77),silver=metal(0xbfb2a0,.73),steel=metal(0x494048)
const ivory=0xe8d1ac,amber=fire(0xff9826,.86),aqua=fire(0x36ecff,.82)

function whale(r){
  const blubber=art(72,242,144,335,1.16,.37)
  const jaw=art(192,332,339,379,1.34,.62),gum=art(214,179,330,221,1.13,.34)
  const throat=art(246,261,329,328,1.11,.47,.54),ship=art(256,91,353,129,1.08,.33)
  const beast=r.joint((b,u)=>b.move(.144*u.step,1.731+.118*cos(1.46*u.p)-.68*u.open,
    -.433+.787*u.hit,-.157+.079*sin(u.p*.61),-.12*u.step,-.074*u.side*u.tell+.048*u.step))
  beast.oval(blubber,0,.26,-2.033,3.371,2.212,2.731,0,0,0,28)
  const maw=beast.joint((b,u)=>b.move(0,-.102,.618,0,0,0,1,.841+.174*u.tell-.593*u.dead,1).light(.87+.49*u.tell-.783*u.dead))
  // Concave gullet. The spiral retreats into the throat as the jaws widen.
  maw.surface(throat,40,18,(a,t)=>{
    const angle=a*tau+.973*(1-t),x=sin(angle),y=cos(angle)
    const radius=t*(1+.047*sin(angle*11+t*23))
    return [2.813*radius*x,1.573*radius*y-.199,.291+.927*t+.04*cos(37*t),
      .5+.467*t*x,.5-.467*t*y]
  })
  const whirl=maw.joint((b,u)=>b.move(0,-.231,.491,0,0,u.t*.831+u.tell*3.33,.76+.26*u.tell))
  whirl.oval(art(241,275,332,327,1.37,.21,.74),0,0,0,.824,.662,.196)
  maw.halo(0x05fffa,0,-.217,.662,2.036,1.24)
  for(let j=0;j<5;j++){
    const wave=maw.joint((b,u)=>{
      const f=(u.t*.871+j*.2)%1,v=1-f
      b.move(0,-.217+.088*cos(j+u.p),.666+.778*v,0,0,.131*u.step,.13+1.61*v).light(.677*v+.31)
    })
    wave.ring(aqua,0,0,0,1.267,.712,.014,0,0,0,35)
  }
  const upper=beast.joint((b,u)=>b.move(0,.492,-.011,
    -.047-.227*u.tell+.31*u.hit+.116*u.open+.44*u.dead,.073*cos(.66*u.p)))
  upper.oval(blubber,0,.994,-.458,3.294,1.36,2.072,0,0,0,25)
  const bottom=beast.joint((b,u)=>b.move(0,-.51,-.446,.204+.214*u.tell-.254*u.hit-.396*u.dead))
  bottom.oval(jaw,0,-.534,1.592,2.883,.783,1.743,0,0,0,23)
  const lip=[],crest=[],chine=[]
  for(let j=-16;j<=16;j++){
    const a=j*.097,X=sin(a),Z=cos(a)
    lip.push([2.871*X,-.519+1.251*Z,.711+1.664*Z,.375,.232])
    crest.push([3.016*X,-.638+1.859*Z,.214+1.566*Z,.641,.707])
    chine.push([2.483*X,-.07-.057*Z,1.723+1.566*Z,.236,.246])
    const height=Z*(.786+.393*abs(cos(j*46.877)))+.139
    upper.pipe(j%2?ivory:0xb7a185,[[2.817*X,-.532+1.246*Z,.657+1.694*Z,.127],
      [2.771*X,-.642+1.211*Z,.678+1.782*Z,.096],[2.643*X,-.586+1.219*Z-height,.663+1.813*Z,.006]],7)
    bottom.rod(j%2?0x776451:0xb09c7d,2.396*X,-.061,1.577+1.541*Z,2.36*X,.231-.092*cos(j*27.3),1.431+1.659*Z,.102,.007)
    if(j%2) {
      upper.oval(0xbdb599,2.824*X,-.329+1.344*Z,.79+1.861*Z,.046,.068,.043,0,0,0,7)
      upper.rod(0x8c806a,2.563*X,-.524+1.143*Z,.683+1.396*Z,
        2.428*X,-.554+1.146*Z-height*.715,.734+1.649*Z,.093,.005,7)
      const drip=upper.joint((b,u)=>{
        const f=(u.t*.67+j*.67+19)%1
        b.move(2.861*X,-.601+1.143*Z,.761+1.781*Z,.11,.079*u.step,0,1,.18+f*1.235,1)
      })
      drip.rod(0x56a9b9,0,0,0,0,-1.021,.29,.021,.004,4)
    }
  }
  upper.pipe(blubber,crest,13)
  upper.pipe(gum,lip,11)
  bottom.pipe(jaw,chine,12)
  for(let j=0;j<4;j++){
    const ridge=crest.map(([x,y,z])=>[x*(1.094-.029*j),y+.187+.129*j,z+.613-.093*j,.053+.011*j])
    upper.pipe(j%2?jaw:blubber,ridge,6)
  }
  const shipwreck=upper.joint((b,u)=>b.move(.29,2.052,-.591,.119,-.153,.149+.039*u.step+.826*u.dead,1,.759,.875))
  shipwreck.loft(ship,[[-.578,1.579,.518],[-.213,2.276,.724],[.276,2.61,.747]],12,.048)
  shipwreck.box(ship,-.602,.414,-.089,2.117,.687,1.192)
  shipwreck.box(black,-.668,.788,-.133,2.337,.107,1.341)
  for(let j=0;j<8;j++)shipwreck.box(ink,-1.514+j*.242,.552,.529,.139,.196,.043)
  for(const i of sides){
    const mast=shipwreck.joint((b,u)=>b.move(1.147*i,.221,0,.06,0,-i*.913*u.dead))
    mast.rod(steel,0,0,0,.227*i,1.54,0,.087,.047)
    mast.rod(steel,-i*.354,1.081,0,i*.846,1.261,0,.041)
    mast.rod(ink,i*1.002,-.086,.19,i*.224,1.519,0,.019)
    mast.rod(ink,i*.224,1.529,0,-i*1.311,.07,.299,.017)
    mast.rod(ink,0,.049,.091,i*.627,1.17,.084,.018)
    for(let k=0;k<5;k++)mast.rod(ink,i*(k-.3)*.092,.037,.122,i*(k-.6)*.137,1.11,.083,.011,.011,5)
    upper.oval(blubber,i*2.737,.236,.311,.774,1.101,1.315)
    upper.ring(gold,i*2.838,.496,1.557,.172,.158,.043,.06,i*.16)
    upper.oval(ink,i*2.842,.486,1.548,.166,.153,.092)
    upper.oval(aqua,i*2.832,.506,1.623,.048,.063,.026)
    const fin=beast.joint((b,u)=>b.move(i*2.494,-.27,-.05,-.154+.217*u.step,0,-i*(.493-.733*u.tell),.819))
    fin.pipe(blubber,[[0,0,0,.634,.619],[i*.813,.167,.01,.419,.879],[i*1.812,-.27,-.387,.168,.534],[2.28*i,-.776,-.467,.017,.028]],10)
    const foam=beast.joint((b,u)=>b.move(i*2.738,-1.714,.139,0,-i*.121*u.step,-i*.081,.764,.66+u.tell*.937,1))
    const ocean=art(41,54,152,130,1.41,.48,.15)
    for(let k=0;k<9;k++){
      const x=.146*k
      const swell=foam.joint((b,u)=>b.move(i*.043*k,0,k*.297-.517,.251,.113*i,
        i*.139*cos(u.p*2.393+k*.79),1,.86+.146*sin(u.p*2.11+k),1))
      swell.pipe(ocean,[[0,0,0,.492],[i*(.336+x*.24),.731,.089,.421],
        [i*(.461+.139*x),1.318,.254,.316],[i*.327,1.827,.291,.236],[-i*.143,2.096,.229,.102]],8)
      swell.oval(0x92dede,-i*.131,2.128,.226,.091,.159,.154,0,0,.413*i,7)
    }
    for(let k=0;k<9;k++){
      const spray=foam.joint((b,u)=>{
        const f=(k*.68+u.t*1.28)%1
        b.move(i*(.561+.852*f),f*4.7*(1-f)+1.614,.153+k*.179,.248,.18*i,-i*.271,1-f)
      })
      spray.oval(aqua,0,0,0,.042,.217,.043,0,0,0,6)
    }
  }
}

function conductor(r){
  const wool=art(254,255,315,399,1.42,.32),leather=art(177,157,228,301,1.43,.42)
  const hat=art(208,6,292,62,1.28,.48),lamp=art(409,308,476,402,1.41,.38,.93)
  const body=r.joint((b,u)=>b.move(.108*u.step,2.874+.086*cos(u.p),0,.066+.17*u.open+.624*u.dead,
    -.211*u.step+.217*u.side*u.tell,.061*cos(u.p)+u.dead*.217))
  body.loft(wool,[[-.638,.924,.611],[.077,.697,.477],[.719,.901,.617],[1.389,1.058,.661],[1.557,.831,.586]],17)
  body.rod(leather,0,.046,0,0,.32,0,.797)
  body.box(gold,0,.144,.794,.36,.221,.046)
  body.rod(black,0,1.136,0,0,1.869,0,.47,.836,14)
  body.rod(gold,0,1.811,0,0,1.851,0,.842,.831,14)
  const head=body.joint((b,u)=>b.move(0,2.01,.323,-.251-.31*u.tell+.35*u.hit+.414*u.dead,.135*u.aim*u.tell).light(1-u.dead))
  head.rod(black,0,-.321,0,0,.326,0,.414,.475,15)
  head.ring(gold,0,0,.366,.371,.371,.066)
  head.ring(bronze,0,0,.434,.311,.311,.047)
  head.oval(art(238,42,278,81,1.32,.48,.99),0,0,.371,.311,.311,.189)
  head.halo(0xffba39,0,0,.546,1.181,.86)
  head.rod(hat,0,.264,0,0,.594,-.116,.481,.726,19)
  head.rod(black,0,.554,-.116,0,.636,-.118,.746,.661,19)
  head.oval(ink,0,.286,.334,.547,.061,.488,-.177)
  head.ring(gold,0,.463,.585,.102,.104,.021)
  head.rod(gold,0,.283,0,0,.316,0,.499,.536,24)
  for(let j=0;j<12;j++)head.oval(silver,.369*sin(tau*j/12),.367*cos(tau*j/12),.418,.027,.027,.036,0,0,0,6)
  body.loft(black,[[-2.61,1.146,.997],[-2.177,1.086,.886],[-1.371,.761,.737],[-.252,.736,.529]],23,.101)
  body.pipe(leather,[[-.901,1.33,.336,.161],[-.273,.986,.671,.169],[.332,.611,.692,.139],[.784,.119,.461,.151]],7)
  body.box(gold,.244,.726,.802,.328,.253,.083,0,0,-.521)
  body.box(black,.244,.726,.856,.241,.153,.057,0,0,-.521)
  for(let j=0;j<13;j++){
    const a=j*tau/13
    const flap=body.joint((b,u)=>b.move(.503*sin(a),.063,.413*cos(a),.072+.129*cos(u.p+.798*j),a,.119*sin(j+u.p)))
    flap.surface(j%3?wool:leather,6,8,(a,t,k)=>[(a-.5)*(.436+t*.786),-t*(2.826+.266*sin(78*j))+.166*t**4*cos(5.3*k),
      .163+.998*t*t+.084*t*cos(a*9)],false)
    flap.pipe(bronze,[[.19,0,.187,.022],[.303,-1.544,.481,.026],[.518,-2.793,1.196,.013]],5)
  }
  for(const i of sides){
    body.rod(gold,i*.619,1.328,.488,-i*.382,.326,.631,.044,.018,6)
    body.oval(leather,i*1.052,1.301,0,.562,.258,.63,0,0,-i*.281)
    body.ring(gold,i*1.081,1.27,.03,.526,.623,.035,half,.276*i,0,22)
    for(let k=0;k<7;k++){
      const angle=k*.45
      const cord=body.joint((b,u)=>b.move(i*(1.094+.413*sin(angle)),1.169,.569*cos(angle),
        -.16+.151*cos(u.p*2+k*.731),0,.129*i))
      cord.rod(gold,0,0,0,0,-.348,.073,.023,.012,5)
    }
    for(let j=0;j<7;j++)body.oval(gold,i*(.312+.02*j),1.118-.431*j,.633+.061*max(0,j-2),.069,.069,.047,0,0,0,8)
    for(let k=0;k<4;k++){
      const cable=body.joint((b,u)=>b.move(i*1.079,1.294-k*.127,-.41,.137,.171*i*u.step,i*(.119*sin(u.p+1.25*k)+.184*u.tell)))
      cable.pipe(ink,[[0,0,0,.076],[i*.449,.401-.135*k,-.591,.073],[i*.914,.457-.176*k,-.969,.069],
        [i*1.314,.276-.247*k,-1.36,.063],[i*1.844,-.36-.364*k,-1.913,.054],[i*2.396,-.617-.497*k,-2.495,.043],
        [i*3.276,-.664-.651*k,-3.268,.018]],8)
    }
    const arm=body.joint((b,u)=>b.move(i*1.014,1.2,.028,-.32+i*.13*u.step-.47*u.hit,0,i*(.34+.58*u.tell)))
    arm.rod(leather,0,0,0,0,-1.239,0,.351,.263,11)
    const palm=arm.joint((b,u)=>b.move(0,-1.093,0,i===1?-.913-.49*u.tell:-1.888-.21*u.step,0,i===1?.031:.844))
    palm.rod(wool,0,.181,0,0,-.979,0,.274,.397,11)
    palm.rod(gold,0,-.881,0,0,-.946,0,.416)
    palm.oval(steel,0,-1.167,0,.298,.302,.164)
    for(let k=-2;k<=2;k++){
      const digit=palm.joint((b,u)=>b.move(.107*k,-1.229,0,(i===1?-.81:-.11)-.574*u.tell,0,.113*k))
      digit.pipe(nickel,[[0,0,0,.059],[0,-.319,.041,.064],[0,-.557,.157,.041],[0,-.643,.32,.013]],6)
    }
    if(i===1){
      const beacon=palm.joint((b,u)=>b.move(0,-1.441-.622*u.dead,.083,.84+.56*u.tell-.2*u.step,0,-.366-.579*u.tell+.122*u.step+u.dead).light(1-u.dead))
      beacon.ring(gold,0,-.261,0,.241,.376,.033)
      beacon.rod(black,0,-.478,0,0,-.747,0,.263,.427)
      beacon.rod(lamp,0,-.701,0,0,-1.419,0,.313,.371,15)
      beacon.rod(bronze,0,-1.428,0,0,-1.597,0,.439,.507,12)
      for(let k=0;k<7;k++){
        const a=tau*k/7
        beacon.rod(steel,.36*sin(a),-.682,.36*cos(a),.42*sin(a),-1.439,.42*cos(a),.023)
      }
      beacon.halo(0xffa415,0,-1.079,.39,1.24,1.22)
    }
    const signal=r.joint((b,u)=>b.move(i*3.18,3.621+.233*sin(u.p*.76+i),-1.618,0,-i*.147,i*.093))
    signal.box(steel,0,0,0,.511,1.477,.533)
    signal.rod(black,0,-.646,0,0,-4.007,0,.082)
    signal.box(steel,0,-3.621,0,.491,.689,.433)
    for(let k=0;k<5;k++)signal.rod(nickel,-.14,-.701-.498*k,0,.14,-1.201-.498*k,0,.022)
    for(const k of sides){
      const red=signal.joint((b,u)=>{
        const skip=u.stage>0&&u.m.round%2===0&&u.beat>1.32&&u.beat<3.11&&i!==u.side
        b.move(0,.354*k,.271,0,0,0,skip?.052:1).light(i===u.side?.53+u.tell:.097)
      })
      red.oval(amber,0,0,0,.226,.273,.118)
      signal.ring(gold,0,.354*k,.314,.218,.247,.028)
      red.halo(0xff940a,0,0,.111,.792)
    }
  }
}

function smelter(r){
  const plate=art(207,144,304,191,1.24,.53),cast=art(166,287,226,393,1.23,.58)
  const furnace=art(208,206,283,275,1.27,.31,.844),glove=art(41,33,122,116,1.44,.62)
  const blaze=fire(0xff480b)
  const chest=r.joint((b,u)=>b.move(.193*sin(u.p),2.401+.123*cos(u.p*1.26)-.62*u.open,0,
    -.14*u.tell+.321*u.hit+.24*u.open,-.177*u.step-.139*u.side*u.tell,.066*cos(u.p)))
  chest.loft(plate,[[-.693,1.28,.811],[-.153,1.146,.963],[.547,1.206,1.09],[1.151,1.601,1.101],[1.689,1.867,1.017],
    [1.971,1.706,.91],[2.28,1.015,.731]],19,.061)
  chest.rod(black,0,.056,0,0,.407,0,1.223,1.18,16)
  chest.ring(bronze,0,.204,0,1.212,1.212,.127,half)
  for(let j=0;j<4;j++){
    const arch=[]
    for(let k=-8;k<=8;k++){
      const a=.142*k
      arch.push([(1.516+.067*j)*sin(a),1.041+.921*cos(a)-.187*j,.949*cos(a)+.107,.096])
    }
    chest.pipe(j%2?black:plate,arch,8)
  }
  const core=chest.joint((b,u)=>b.move(0,.981,1.084,-.163,0,0,1+.243*u.open+.371*u.dead).light(.94+.51*u.open+.96*u.dead))
  core.oval(furnace,0,0,0,.833,.782,.37)
  core.ring(black,0,0,.163,.826,.811,.132)
  core.ring(bronze,0,0,.199,.927,.938,.071)
  core.halo(0xff4f0a,0,.03,.46,1.74,.96)
  core.rod(steel,-.866,-.296,.344,.853,-.296,.344,.117)
  for(let j=-2;j<=2;j++){
    const grill=core.joint((b,u)=>b.move(.239*j,.041,.353+.106*u.open,0,0,.407*j*u.open))
    grill.rod(black,0,-.723,0,0,.717,0,.053)
    grill.oval(nickel,0,-.339,.036,.051,.051,.085)
  }
  const helm=chest.joint((b,u)=>b.move(0,2.454,.218,-.191+.171*u.hit,.173*u.step))
  helm.loft(art(244,99,271,129,1.31,.59),[[-.47,.393,.39],[.149,.421,.426],[.463,.236,.201],[.534,.057,.066]],12)
  helm.rod(black,0,.052,0,0,.149,0,.44,.449,13)
  helm.rod(bronze,-.586,.126,0,.594,.128,0,.081)
  helm.rod(steel,0,.101,.45,0,-.381,.371,.068,.018,5)
  for(const i of sides){
    helm.oval(amber,.201*i,.084,.378,.1,.043,.063,0,0,.123*i)
    helm.halo(0xff5407,.183*i,.087,.414,.393)
    chest.rod(black,.628*i,-.152,0,1.297*i,-2.223,.048,.582,.731,10)
    chest.pipe(plate,[[i*.816,1.69,-.133,.469],[i*1.232,1.793,-.346,.513],
      [i*1.569,1.417,-.401,.619],[i*1.438,.453,-.431,.51],[i*1.289,.19,-.419,.341]],12)
    chest.rod(black,i*1.021,-1.899,.166,i*1.321,-2.389,.266,.732,.803,10)
    chest.oval(cast,i*1.337,-2.132,.442,.821,.396,.914)
    chest.ring(blaze,i*1.319,-2.281,.461,.773,.854,.042,half)
    for(let k=0;k<4;k++){
      chest.rod(nickel,i*(.81+.347*k),1.939-.071*k,.274,i*(.787+.501*k),2.419-.082*k,.344,.14,.006,6)
      chest.oval(bronze,i*(.854+.241*k),1.581,.806-.051*k,.094)
    }
    for(const j of sides){
      const upper=j===1
      // The second piston follows through after the first fist has landed.
      function strike(u){
        const second=u.beat>1.923
        const inner=u.beat>3.31
        return u.stage===2&&second?(inner?upper:!upper):i===u.side&&upper!==second
      }
      const shoulder=chest.joint((b,u)=>{
        const hit=strike(u)?u.hit:0,power=strike(u)?u.tell:0
        b.move(1.371*i,upper?1.707:.717,-.106,-.167+i*.11*u.step-.27*power+hit*.628,
          -.126*i,i*(upper?.912:.462)+i*(.594*power-.763*hit-.697*u.open-u.dead*.987))
      })
      shoulder.rod(cast,0,.388,0,0,-1.386,0,.504,.447,13)
      shoulder.oval(plate,0,.018,.047,.622,.614,.64)
      shoulder.ring(black,0,.043,0,.654,.657,.062,half)
      shoulder.ring(blaze,0,-.161,0,.602,.611,.026,half)
      if(upper)for(let k=-1;k<=1;k++)shoulder.rod(plate,i*.439,.236,.214*k,
        i*.89,.384,.47*k,.132,.006,6)
      for(let k=0;k<4;k++){
        shoulder.rod(k===3?blaze:black,0,-.354*k,0,0,-.354*k-.081,0,.533-.021*k,.537-.021*k,11)
      }
      const forearm=shoulder.joint((b,u)=>{
        const power=strike(u)?u.tell:0
        const blow=strike(u)?u.hit:0
        b.move(0,-1.293,.034,(upper?-1.798:-.834)-.417*power+.746*u.open+.56*blow,
          i*(upper?.437:.101)-i*.37*blow,i*(upper?.257:0),1,1+.327*blow,1)
      })
      forearm.rod(glove,0,.267,0,0,-1.422,0,.411,.632,13)
      forearm.rod(black,-.621,.051,0,.621,.051,0,.393)
      forearm.rod(bronze,i*.582,.051,0,i*.681,.051,0,.292)
      forearm.rod(nickel,i*.654,.051,0,i*.713,.051,0,.153,.153,6)
      for(const side of sides){
        forearm.rod(steel,.436*i,-.269,.393*side,.588*i,-1.44,.413*side,.086)
        forearm.rod(bronze,.518*i,-.941,.403*side,.552*i,-1.251,.413*side,.132)
      }
      for(let k=0;k<4;k++){
        const w=.527+.046*k
        forearm.rod(black,0,-.146-.361*k,0,0,-.231-.36*k,0,w,w,13)
        forearm.rod(blaze,0,-.146-.36*k,0,0,-.184-.36*k,0,w+.011,w+.011,13)
      }
      const fist=forearm.joint((b,u)=>b.move(0,-1.36,0,-.331+.135*u.step,.329*i,-.059*i,1+(strike(u)?.131*u.hit:0)))
      fist.oval(glove,0,-.244,0,.706,.617,.651)
      fist.rod(black,0,.123,0,0,-.102,0,.654,.693,12)
      for(let k=0;k<4;k++){
        const digit=fist.joint((b,u)=>b.move((k-1.5)*.313,-.328,.269+.404*u.open,-.269-.321*u.open,0,(k-1.5)*.043))
        digit.box(glove,0,-.177,.061,.306,.678,.521)
        digit.rod(glove,-.144,-.342,.199,.143,-.342,.199,.158,.158,8)
        digit.box(black,0,-.364,.34,.244,.07,.033)
        digit.oval(glove,0,-.487,-.067,.178,.233,.214,.27,0,0,8)
        digit.box(steel,0,-.536,-.071,.233,.213,.281,.27)
        digit.box(amber,0,-.419,.126,.224,.049,.092,.04)
        digit.oval(bronze,0,-.131,.324,.069,.069,.041)
      }
      fist.box(glove,-.468*i,-.244,-.313,.37,.711,.447,-.294,.432*i,-i*.391)
      fist.halo(0xff4307,0,-.577,.161,.871,.644)
    }
  }
  for(let k=0;k<15;k++){
    const a=tau*k/15
    const skirt=chest.joint((b,u)=>b.move(1.024*sin(a),.086,1.024*cos(a),
      -.36-.104*sin(u.p*1.171+k)-.17*u.open,a,.091*cos(u.p+k)))
    for(let j=0;j<3;j++){
      const w=.668+.14*j
      skirt.box(cast,0,-.573-j*.607,.216*j,w,.831,.18,-.108)
      skirt.box(steel,0,-.891-j*.607,.047+.213*j,w+.028,.062,.21,-.107)
      for(const i of sides)skirt.oval(bronze,i*(w*.5-.089),-.826-j*.607,.146+.219*j,.046,.043,.055,0,0,0,6)
    }
    skirt.rod(blaze,.249,-.304,.07,.534,-2.127,.33,.041,.063,5)
  }
}

function weaver(r) {
  const velvet=art(182,70,320,189,1.22,.43),chitin=art(86,126,178,205,1.31,.66)
  const shell=art(256,284,277,299,1.21,.36)
  const pink=fire(0xeb51bc,.87),silk=fire(0xfcaee9,.77)
  const abdomen=r.joint((b,u)=>b.move(.346*u.step,3.503+.197*sin(u.p*1.25)+.556*u.tell-.964*u.hit-1.674*u.open-2.74*u.dead,
    -.214+.837*u.hit,-.126+.18*u.step,.13*sin(u.p*.698),.156*u.step+.319*u.open))
  const cocoon=abdomen.joint((b,u)=>b.move(0,.63,-.617,.098*sin(u.p+.76),
    -.28*sin(u.p*.631),0,1+.088*u.tell,1-.077*u.tell,1+.16*u.tell))
  cocoon.oval(velvet,0,0,0,1.453,1.559,1.421,0,0,0,23)
  abdomen.oval(chitin,0,-.527,.281,1.09,1.027,.91)
  for(let j=0;j<11;j++){
    const a=tau*j/11,x=sin(a),z=cos(a)
    cocoon.pipe(j%3?gold:pink,[[0,1.561,0,.016],[x*.973,1.196,z*.941,.031],
      [x*1.476,.157,z*1.438,.036],[x*1.32,-.617,z*1.314,.039],[.742*x,-1.26,.72*z+.205,.012]],6)
    const filigree=cocoon.joint(b=>b.move(1.387*x,.013,1.357*z,0,a))
    filigree.ring(gold,0,.073,.099,.129,.293,.026,0,0,.26,13)
    filigree.oval(velvet,0,0,.086,.218,.441,.129,0,0,.223,10)
    filigree.oval(pink,0,0,.213,.041,.106,.037,0,0,.243,7)
    const thread=r.joint((b,u)=>{
      const x1=.346*u.step+x*.614,y1=5.029+.197*sin(u.p*1.25)+.556*u.tell-.964*u.hit-1.674*u.open-2.74*u.dead
      b.span(x1,y1,-.614+z*.68,x*3.55,7.566,z*1.788,.637+u.tell*.65)
    })
    thread.rod(j%3?pink:silk,0,0,0,0,1,0,.014,.006,5)
  }
  const mask=abdomen.joint((b,u)=>b.move(0,-1.121,1.096,-.247+.361*u.open,.245*u.step,-.223*cos(u.p)))
  mask.loft(shell,[[-.946,.245,.269],[-.661,.557,.421],[-.176,.672,.411],[.467,.546,.393],[.833,.182,.214]],17)
  mask.oval(ink,0,.361,.373,.186,.219,.053)
  mask.oval(0x721638,0,.357,.415,.121,.128,.023)
  mask.rod(silver,0,-.292,.413,0,.096,.572,.084,.124,6)
  mask.ring(gold,0,-.427,.381,.056,.056,.019,0,0,0,10)
  for(const i of sides){
    const fang=abdomen.joint((b,u)=>b.move(.664*i,-.481,.994,-.226+.214*u.step,0,
      i*(.157+.382*u.tell+.141*cos(u.p*1.64))))
    fang.pipe(chitin,[[0,0,0,.232],[.289*i,-.327,.234,.117],[.403*i,-.611,.297,.069],
      [.153*i,-.986,.343,.012]],8)
    fang.rod(gold,.189*i,-.213,.141,.293*i,-.381,.231,.163,.123,7)
    for(let k=0;k<6;k++){
      const curl=mask.joint((b,u)=>b.move(.287*i,.465-.224*k,.039,
        -.184+.096*sin(u.p*1.574+k),0,i*.129*cos(u.p+k)))
      curl.pipe(k%2?bronze:chitin,[[0,0,0,.098],[.254*i,.074,.019,.068],
        [.449*i,-.113,.129,.043],[.433*i,-.429,.253,.029],[.327*i,-.636,.317,.006]],6)
    }
    mask.oval(shell,.379*i,-.097,.324,.193,.151,.101,-.081,.357*i,0)
    mask.oval(ink,i*.287,-.304,.377,.183,.083,.086,0,0,-i*.17)
    mask.rod(ink,.204*i,-.237,.413,.358*i,.014,.419,.012,.002,5)
    mask.rod(gold,i*.48,-.449,.287,i*.121,-.488,.435,.023,.017)
    mask.pipe(gold,[[0,-.921,.279,.032],[i*.46,-.81,.34,.052],[i*.693,-.136,.211,.05],[i*.513,.571,.214,.017]])
    mask.halo(0xed2976,i*.281,-.287,.424,.243,.413)
    for(let k=0;k<4;k++){
      const x=.239+i*.074
      const jewel=mask.joint((b,u)=>b.move(i*(x+k*.089),-.773+.163*k,.261,0,0,.124*sin(u.p*2+k)))
      jewel.rod(gold,0,0,0,0,-.251-.111*k,0,.015)
      jewel.loft(gold,[[-.472-.116*k,.003,.003],[-.341-.116*k,.061,.062],[-.216-.116*k,.011,.011]],6)
    }
    for(let j=0;j<4;j++){
      const f=j/3,reach=2.304-.47*f
      const root=abdomen.joint((b,u)=>{
        const stroke=u.side===i?u.tell:0
        b.move(i*.683,-.213-.227*f,-.743+1.547*f,.079*cos(u.p*1.8-j*.517),i*(.596-f*1.01),
          i*(.301-.526*f+.18*stroke+.073*sin(2*u.p+j*.927+i)))
      })
      root.oval(chitin,.131*i,.064,.057,.311,.341,.282)
      root.pipe(chitin,[[0,0,0,.266],[i*.411,.143,0,.211],[i*reach,1.558-f*.571,0,.144]],9)
      root.rod(bronze,i*.441,.141,0,i*.511,.187,0,.241,.233,9)
      const knee=root.joint((b,u)=>b.move(i*reach,1.532-f*.559,0,-.084*sin(u.p*1.66+j),0,i*(.093*sin(1.78*u.p+j)-.332*u.open-.892*u.dead)))
      knee.oval(velvet,0,0,0,.228,.244,.213)
      knee.ring(gold,0,0,0,.22,.231,.031,0,half)
      knee.pipe(chitin,[[0,0,0,.153],[i*.565,-.651,.197,.174],[i*.85,-1.721,.411,.124]],8)
      knee.rod(gold,i*.492,-.451,.146,i*.631,-.731,.202,.19,.176,7)
      knee.pipe(chitin,[[i*.438,-.427,.126,.084],[i*.927,-.381,.226,.074],[i*1.103,-.459,.262,.004]])
      const shin=knee.joint((b,u)=>b.move(i*.84,-1.704,.439,.284*sin(u.p*1.687+j)-.217*u.tell*j,0,
        -i*(.14+.14*cos(u.p*1.31+j)-u.open*.476+.133*u.hit)))
      shin.pipe(chitin,[[0,0,0,.187],[i*.334,-1.057,.048,.108],[i*.41,-2.196,.231,.067],[i*.286,-3.416,.49,.008]],8)
      shin.rod(gold,0,.02,0,i*.11,-.346,.024,.221,.124)
      const web=knee.joint((b,u)=>b.move(0,-.014,0,0,0,.226*sin(u.p+j),1,1+.273*u.tell,1).light(.367+u.tell))
      web.pipe(pink,[[0,0,0,.018],[-i*.427,-.845,.321,.014],[-i*1.966,-1.33,.149,.013]])
    }
  }
}

function choir(r) {
  const bark=art(119,271,223,412,1.38,.31),moss=art(297,215,381,376,1.3,.42)
  const ivoryMask=art(219,37,292,185,1.27,.32),porcelain=art(220,42,280,94,1.22,.35)
  const copper=art(182,8,215,99,1.27,.68),fungus=art(213,221,270,268,1.37,.24)
  const green=fire(0xa6ec3d,.76),glow=fire(0xcaf393,1.21)
  const trunk=r.joint((b,u)=>b.move(.079*u.step,.064,-.128,.059+.082*u.open,.134*u.step,.04*cos(u.p)+.147*u.dead))
  trunk.loft(bark,[[0,2.471,1.571],[.711,2.134,1.424],[1.361,1.579,1.378],
    [2.576,1.778,1.189],[3.721,1.563,.95],[4.576,.77,.619]],17,.141)
  // Roots, fungus shelves and rank upon rank of staggered organ pipes.
  for(let j=0;j<23;j++){
    const a=tau*j/23,x=sin(a),z=cos(a),L=2.886+.642*cos(43*j)
    const root=trunk.joint((b,u)=>b.move(0,-.08,0,.047*sin(u.p+j*.596),a,.038*cos(2.16*u.p+j)))
    root.pipe(j%2?bark:moss,[[0,2.785,1.053,.289],[.093,1.926,1.37,.277],[-.239,1.183,1.763,.279],
      [.086,.654,2.159,.192],[0,.243,L,.133],[.09,.071,L+.748,.019]],7)
    root.pipe(0x72933a,[[.059,1.196,1.946,.061],[.188,.671,2.314,.042],[.143,.23,L+.086,.012]],5)
    if(j%3===0){
      const y=1.48+.511*sin(7.97*j)
      root.rod(0xc5ae88,0,y,1.642,0,y+.263,1.851,.052,.318)
      root.oval(fungus,0,y+.227,1.865,.438,.116,.376,0,0,.17)
      root.oval(fungus,.237,y+.338,1.718,.231,.086,.197)
    }
    const X=3.036*(j/11-1)
    const h=5.817-1.833*abs(X/3.036)+.287*cos(2.55*j)
    const pipe=trunk.joint((b,u)=>{
      const swell=.179*pulse(u.beat%1.49,.31+.63*abs(X/3),.49)
      b.move(X,0,-1.494+.883*abs(X/3)+.473*cos(j*.93),.04*cos(j*37.6),0,-.026*X,
        1,1+swell*.52-u.open*.26-u.dead*.478,1).light(.457+u.tell)
    })
    pipe.rod(copper,0,0,0,0,h,0,.163,.159,11)
    pipe.rod(bronze,0,h-.097,0,0,h,0,.218,.217,11)
    pipe.rod(ink,0,h,0,0,h+.011,0,.134,.134,11)
    pipe.rod(green,0,h-.174,0,0,h-.133,0,.175)
    pipe.rod(nickel,0,h-.827,0,0,h-.741,0,.189)
    pipe.box(ink,0,h-.462,.152,.107,.271,.047)
    pipe.box(bronze,0,h-.346,.168,.142,.083,.079,-.381)
    pipe.halo(0x9cee2f,0,h,.021,.366,.43)
    if(j%2===0)trunk.rod(0x394622,1.214*x,.226,1.313*z,1.108*x,3.538,1.096*z,.209,.113,7)
  }
  const faces=[[0,4.401,1.356,1.194],[-1.825,3.547,.786,.889],[1.78,3.332,.852,.947],
    [-2.623,2.381,.509,.682],[2.613,2.136,.42,.719],[.987,2.371,1.361,.624],[-.957,2.106,1.386,.568]]
  for(const [x,y,z,size] of faces){
    const delay=.081*abs(x)
    const voice=u=>u.tell*(x*u.side>0||x===0?.97:.28)+u.hit*pulse(u.beat,1.61+delay,.196)*.497
    const skull=trunk.joint((b,u)=>b.move(x,y+.132*sin(2.43*u.p+x)-u.open*.247,z+.351*voice(u),
      -.184-.28*voice(u)+.19*u.open,.196*x+.077*u.step,.11*sin(u.p+x),size))
    skull.oval(moss,0,.111,-.184,.751,1.146,.617)
    skull.loft(ivoryMask,[[-1.013,.18,.231],[-.648,.421,.34],[-.196,.494,.431],[.247,.577,.469],
      [.699,.429,.351],[.832,.161,.172]],13,.047)
    skull.rod(porcelain,0,.36,.452,0,.122,.591,.063,.136)
    for(const i of sides){
      skull.oval(ink,i*.187,.266,.423,.107,.033,.058,0,0,i*.111)
      skull.oval(porcelain,i*.191,.316,.431,.141,.077,.046,0,0,i*.142)
      skull.pipe(porcelain,[[i*.414,.184,.29,.108],[i*.321,-.219,.391,.123],
        [i*.219,-.867,.312,.101],[i*.113,-1.33,.153,.019]])
      for(let j=0;j<3;j++)skull.pipe(moss,[[i*(.333+.085*j),.556,.043,.144],
        [i*(.446+.108*j),-.218,.019,.108],[i*(.21+.17*j),-1.663+.258*j,.249,.016]],6)
      const crown=skull.joint((b,u)=>b.move(.431*i,.671,-.174,0,.237*i,i*(.319+.123*sin(2*u.p+x))))
      crown.rod(moss,0,-.137,0,.136*i,.181,.026,.129,.293,7)
      crown.oval(fungus,.174*i,.231,.064,.436,.122,.387,.026,.131,-.011,9)
      for(let k=0;k<4;k++){
        const t=k/4
        crown.pipe(k%2?0x677236:moss,[[i*(.229-.398*t),.183,.362,.062],
          [i*(.419-.463*t),-.227,.316,.041],[i*(.334-.333*t),-1.116+.681*t,.56,.008]],5)
      }
    }
    skull.rod(moss,-.047,.687,0,0,.933,.024,.124,.304)
    skull.oval(fungus,0,.912,.074,.559,.114,.479,.119,0,.134)
    const mouth=skull.joint((b,u)=>b.move(0,-.312,.461,0,0,0,1,.671+.447*voice(u),1).light(.427+.733*voice(u)))
    mouth.oval(0x101610,0,0,0,.251,.579,.164)
    mouth.oval(green,0,-.037,.142,.097,.113,.038)
    for(let k=-2;k<=2;k++){
      const y=.419-.026*abs(k)
      mouth.rod(ivory,.076*k,y+.027,.11,.061*k,y-.098,.116,.036,.021,5)
      mouth.rod(ivory,.076*k,-y,.117,.071*k,-y+.083,.125,.031,.017,5)
    }
    mouth.halo(0x9fff47,0,-.043,.226,.736,.917)
    for(let j=0;j<3;j++){
      const note=mouth.joint((b,u)=>{
        const f=(u.t*1.327+j/3)%1
        b.move(0,0,.137+1.913*f,0,0,0,.167+(.313+voice(u)*.43)*f)
          .light(max(.012,1-f))
      })
      note.ring(j===0?glow:green,0,0,0,.791,.981,.022,0,0,0,15)
    }
  }
}

// One encounter, one health bar. Both bodies live in the same skeleton and
// cross the same centre point at different heights during the eclipse.
function wolves(r) {
  for(const i of sides){
    const moon=i===1
    const hide=moon?art(311,196,406,309,1.16,.43):art(79,166,168,284,1.36,.39)
    const skull=moon?art(341,100,418,190,1.16,.38):art(113,98,181,187,1.46,.39)
    const glass=moon?art(431,105,471,159,1.25,.69,.31):art(90,67,137,151,1.37,.59,.41)
    const shine=moon?fire(0x8ccbff):fire(0xff2808), glow=moon?0x3997ff:0xff2607
    const snout=moon?0xcbd9f7:0x463a46
    const strike=u=>u.stage===2&&u.beat>=3.059||(moon?u.beat>1.736&&u.stage>0:u.beat<=1.736)
    const spring=u=>strike(u)?u.hit:0
    const wolf=r.joint((b,u)=>{
      const cross=u.stage===2?ramp((u.beat-3.736)/.721)*ramp((5.137-u.beat)/.613):0
      const lean=strike(u)?u.tell:0,leap=spring(u)
      b.move(i*(1.907-3.779*cross-1.458*u.dead)+.217*sin(u.p+i),1.967+.082*sin(u.p*2+i)-.461*lean+.387*leap-
        .73*u.open+.471*cross*i,-.613+leap*2.136+i*(.199+.937*cross),
        .031+.158*lean-.177*leap,-i*(.13+.143*cos(u.p*.41))+.054*u.aim*leap+i*.673*u.dead,i*(.037*u.step+.631*u.dead))
    })
    wolf.oval(hide,0,.159,-.667,.964,1.158,1.827,.197,0,0,19)
    wolf.oval(hide,0,.509,.27,1.094,1.357,1.183,-.311,0,0,16)
    const neck=wolf.joint((b,u)=>b.move(0,.964,.726+.229*spring(u),-.193-.321*spring(u)-.211*u.open,
      .169*sin(u.p+i)-.111*i,-.114*i*cos(u.p)))
    neck.oval(hide,0,.187,0,1.013,1.263,.927,0,0,0,18)
    const muzzle=neck.joint((b,u)=>b.move(0,.434,.473,.123-(strike(u)?.247*u.tell:0),-.129*i*u.step))
    muzzle.loft(skull,[[-.527,.31,.423],[-.211,.69,.584],[.269,.746,.623],[.647,.547,.383],[.783,.241,.29]],17,.049)
    muzzle.pipe(skull,[[0,.021,.199,.466,.379],[0,-.043,.736,.326,.256],
      [0,-.146,1.132,.272,.198],[0,-.193,1.274,.166,.113]],10)
    muzzle.oval(ink,0,-.179,1.241,.194,.128,.133,.156)
    muzzle.oval(0x210713,0,-.439,.728,.311,.368,.417)
    const jaw=muzzle.joint((b,u)=>b.move(0,-.436,.126,.193+(strike(u)?u.tell*.526:.16*u.bob)))
    jaw.oval(hide,0,-.136,.531,.296,.152,.603,-.143)
    jaw.oval(0x6b2434,0,-.041,.786,.151,.076,.314,-.156)
    for(const k of sides){
      muzzle.pipe(hide,[[k*.467,.364,0,.293,.233],[k*.627,.802,-.116,.219,.164],[k*.721,1.319,-.19,.018,.016]],9)
      muzzle.rod(0x412835,k*.563,.634,.11,k*.721,1.193,-.081,.162,.012,5)
      muzzle.rod(hide,k*.137,.531,.431,k*.417,.987,.096,.226,.016,5)
      muzzle.oval(ink,k*.344,.104,.573,.158,.087,.05,0,-.337*k,k*.329,7)
      muzzle.oval(shine,k*.344,.104,.584,.119,.049,.067,0,-.337*k,k*.329,7)
      muzzle.halo(glow,k*.353,.118,.635,.421,.898)
      muzzle.rod(hide,k*.101,.119,.706,k*.617,.401,.381,.068,.17,6)
      muzzle.oval(snout,k*.141,-.249,1.106,.153,.121,.174,0,0,0,8)
      for(let j=0;j<4;j++){
        muzzle.rod(hide,k*(.311+j*.047),-.113+j*.161,.373,k*(.784+j*.092),-.612+j*.28,.396-j*.137,.193,.008,6)
        muzzle.rod(ink,k*.204,-.213,1.123,k*.462,-.344+j*.059,1.226,.012,.003,4)
      }
      muzzle.rod(ivory,k*.217,-.329,1.103,k*.172,-.567,1.061,.058,.003,6)
      jaw.rod(ivory,k*.204,-.089,1.073,k*.176,.117,1.096,.041,.003,6)
      for(let j=0;j<3;j++)muzzle.rod(ivory,k*.267,-.274,.486+.121*j,k*.247,-.446,.528+.107*j,.041,.003,5)
      const front=wolf.joint((b,u)=>b.move(k*.643,.173,.466,
        -.196+.304*sin(u.p*1.77+k*half+i)-1.017*spring(u),.131*k,k*(.069+.276*u.open)))
      front.pipe(hide,[[0,.066,0,.401],[0,-.56,-.164,.349],[0,-.936,-.123,.263]],10)
      const paw=front.joint((b,u)=>b.move(0,-.819,-.129,-.112+.477*max(0,cos(u.p*1.77+k*half+i))))
      paw.pipe(hide,[[0,.117,0,.278],[0,-.696,.155,.214],[0,-1.171,.187,.176]],9)
      paw.oval(hide,0,-1.138,.298,.362,.276,.477)
      for(let j=0;j<5;j++)front.rod(j%2?hide:glass,.183*k,.307-.207*j,.037,
        (.619-.058*j)*k,.251-.274*j,-.214,.164-.017*j,.006,5)
      for(let j=-1;j<=1;j++){
        paw.oval(hide,.174*j,-1.171,.571,.172,.194,.227,0,0,0,8)
        paw.rod(black,.177*j,-1.166,.692,.201*j,-1.379,.947,.081,.003)
      }
      const rear=wolf.joint((b,u)=>b.move(k*.711,-.082,-1.66,.168-.44*sin(u.p*1.77+k*half+i),0,k*.157))
      rear.pipe(hide,[[0,.361,0,.441],[.105*k,-.569,.311,.362],[0,-1.142,-.196,.243],[0,-1.803,.116,.171]],10)
      rear.oval(hide,0,-1.779,.301,.291,.242,.471)
    }
    // Guard hairs hang below the throat, long crystal points trail from
    // the shoulder blades. The ruff ripples outwards when the wolf leaps.
    for(let j=0;j<42;j++){
      const a=2.396*j,x=sin(a),z=cos(a),y=j/42
      const spike=neck.joint((b,u)=>b.move(.759*x,.392-y*1.254,.766*z+.132,0,a,
        .141*sin(1.783*u.p+j)+.266*spring(u)))
      spike.pipe(hide,[[0,0,0,.155],[.039,-.26,.253,.146],[.062,-.619-.38*y,.196,.012]],5)
    }
    for(let j=0;j<29;j++){
      const a=j*2.396,y=j/28,X=sin(a),Z=cos(a)
      const quill=neck.joint((b,u)=>b.move(.753*X,.931-1.82*y,.718*Z-.084,0,a,.048*sin(2*u.p+j)))
      const length=.553+.227*sin(j*31.54)
      quill.rod(j%4?hide:glass,0,0,0,.132,length*(.823-y*2.357),.187+length*.537,.241,.008,5)
      if(j%4===0)quill.rod(shine,0,.037,.163,.126,length*(.79-y*2.311),.184+length*.544,.025,.004,4)
    }
    for(let j=0;j<14;j++){
      const f=j/14,k=j%2===0?1:-1
      wolf.pipe(glass,[[.524*k,.618,.47-2.29*f,.249],[k*1.127,.938,.446-2.385*f,.229],[k*(1.468+.173*sin(j*21)),1.341,-.193-2.284*f,.012]],5)
    }
    const tail=wolf.joint((b,u)=>b.move(0,.036,-1.989,0,-i*(.831+.429*sin(.717*u.p)),0))
    tail.pipe(hide,[[0,0,0,.313],[0,.226,-.796,.424],[0,1.09,-1.496,.354],[0,1.896,-1.811,.037]],8)
    const halo=wolf.joint((b,u)=>b.move(-i*(.226+.489*u.dead),2.143+.116*u.step,-.641,-.427,0,i*.224,
      .893+(strike(u)?.093*u.tell:0)).light(.63+(strike(u)?u.tell:.079)))
    if(!moon) {
      halo.oval(art(104,32,214,104,1.09,.29),0,0,0,1.159,1.159,.144)
      halo.ring(shine,0,0,0,1.162,1.162,.047)
      for(let j=0;j<23;j++){
        const a=tau*j/23,x=sin(a),y=cos(a)
        halo.rod(shine,1.11*x,1.11*y,0,1.27*x,1.451*y,0,.038,.003,5)
      }
    }else{
      halo.ring(shine,0,0,0,1.184,1.184,.039)
      halo.surface(glass,1,32,(a,t)=>{
        const angle=1.044+4.21*t,radius=1.245-.369*a*sin(t*Math.PI)
        return [radius*cos(angle),radius*sin(angle),.035]
      },false)
      for(let j=0;j<12;j++){
        const a=j*tau/12
        halo.oval(shine,1.35*cos(a),1.37*sin(a),0,.023,.068,.023,0,0,a,6)
      }
    }
    halo.halo(glow,0,.413,-.106,2.196,.534)
  }
}

export const abyss=[whale,conductor,smelter,weaver,choir,wolves]
