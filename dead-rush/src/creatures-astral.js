import { art, metal, fire, sides, pulse, ramp, tau, half } from './creature-rig.js'

const {sin,cos,abs,max}=Math
const gold=metal(0xc09357,.83),bronze=metal(0x8e6755),silver=metal(0xdbd7e7,.68)
const ink=metal(0x221d34,.32),night=0x131022,opal=metal(0xc5bde3,.36)
const violet=fire(0xa653ff,.83),moon=fire(0xe6eaff),lilac=fire(0xc69aff,.69)

function stag(r){
  const glass=art(187,179,252,233,1.56,.691),skin=art(124,229,196,292,1.34,.56)
  const horn=art(119,42,208,132,1.79,.47,.36)
  const deer=r.joint((b,u)=>b.move(.043*u.step,1.17+.105*u.bob,-.223,.137*cos(u.p)+.348*u.action,
    .38+.21*sin(u.p*.332),-.071*u.step+.819*u.dead))
  deer.pipe(skin,[[0,.081,-.821,.174],[0,.036,-.491,.369,.381],[0,.127,-.043,.296,.326],
    [0,.159,.401,.368,.451],[0,.281,.566,.218,.227]],11)
  deer.rod(glass,0,.125,-.648,0,.411,-1.067,.126,.008,6)
  const neck=deer.joint((b,u)=>b.move(0,.297,.34,.149*cos(1.36*u.p)+u.lunge*.696-.948*u.dead,-.207*u.step))
  neck.pipe(glass,[[0,0,0,.329],[0,.397,.209,.203],[0,.696,.282,.146]],10)
  for(let j=0;j<6;j++)neck.rod(j%2?glass:ink,0,.105*j,.039*j,0,.152*j+.161,-.473+.076*j,.124,.003,5)
  const skull=neck.joint((b,u)=>b.move(0,.67,.316,-.142-u.action*.62-.171*u.step,-.117*u.step))
  skull.pipe(glass,[[0,0,-.153,.16],[0,.041,.131,.194],[0,-.104,.42,.111],[0,-.118,.513,.069]],9)
  for(const i of sides){
    for(const k of sides){
      const thigh=deer.joint((b,u)=>b.move(i*.204,.031,.509*k,
        .133*k+.667*sin(u.p+.63*k+2.2*i)-k*u.action,.03,.061*i))
      thigh.pipe(skin,[[0,.13,0,.102],[0,-.136,.081*k,.163],[0,-.503,-.023*k,.068]],7)
      const hoof=thigh.joint((b,u)=>b.move(0,-.465,-.018*k,-.106*k+.78*max(0,-cos(u.p+.63*k+2.2*i))-.341*k*u.action))
      hoof.pipe(glass,[[0,.082,0,.071],[0,-.107,.076*k,.074],[0,-.523,0,.046],[0,-.716,.064,.053]],6)
      hoof.rod(ink,0,-.637,.03,0,-.768,.107,.063,.089,6)
    }
    skull.oval(moon,i*.141,.077,.224,.035,.018,.047,0,-i*.39,i*.18,6)
    skull.rod(glass,i*.131,.046,-.039,.349*i,.247,-.214,.073,.002,6)
    const branch=skull.joint((b,u)=>b.move(.13*i,.115,0,-.06,0,i*.086,.872+.061*u.m.altitude+.346*u.dead).light(.718+u.action))
    branch.pipe(horn,[[0,0,0,.066],[.357*i,.129,-.064,.079],[.773*i,.136,-.183,.051],[1.083*i,.328,-.161,.033],[1.193*i,.57,-.068,.002]],7)
    for(let j=0;j<4;j++){
      const x=.214+.263*j,y=j===3?.282:.129,z=-.066*j,h=.269+.331*sin(j*1.26)
      branch.pipe(horn,[[x*i,y,z,.046],[(x-.093)*i,y+h*.52,z-.123,.041],[(x+.052)*i,y+h,z-.143,.004]],6)
      branch.rod(violet,(x-.066)*i,y+h*.57,z-.111,(x-.241)*i,y+h*.93,z-.073,.029,.002,5)
      branch.oval(moon,(x+.052)*i,y+h,z-.143,.024,.027,.026,0,0,0,6)
      if(j<3)branch.rod(lilac,(x+.052)*i,y+h,z-.143,(x+.315)*i,(j===2?.282:.129)+.269+.331*sin((j+1)*1.26),z-.209,.006,.006,4)
      branch.halo(0xb965ff,(x+.052)*i,y+h,z-.134,.186,1.02)
    }
  }
}

function jelly(r){
  const cap=art(108,8,337,155,1.26,.44,.33),tissue=art(194,126,256,279,1.36,.59,.26)
  const body=r.joint((b,u)=>b.move(0,.761,0,-.293+.113*sin(u.p*.41),u.p*.126,.141*cos(u.p*.58)))
  const canopy=body.joint((b,u)=>{
    const swell=1+.194*cos(u.p*1.069)+.38*u.action-.623*u.dead
    b.move(0,0,0,0,0,0,swell,1.89-swell,swell).light(1+u.action*.25)
  })
  canopy.loft(cap,[[-.042,.647,.647],[0,1.014,1.014],[.076,1.051,1.051],[.258,.684,.684],[.541,.341,.341],[.926,.023,.023]],18,.034)
  canopy.ring(lilac,0,.051,0,1.053,1.053,.016,half)
  body.oval(tissue,0,-.141,0,.392,.381,.38)
  body.halo(0xa44bff,0,-.17,.211,.857)
  const count=r.fine?11:6
  for(let j=0;j<count;j++){
    const a=tau*j/count,L=1.296+.421*sin(j*2.21)
    canopy.pipe(lilac,[[0,.931,0,.009],[.359*sin(a),.54,.353*cos(a),.012],[.692*sin(a),.263,.699*cos(a),.011],[1.053*sin(a),.073,1.053*cos(a),.009]],4)
    const strand=[]
    for(let k=0;k<5;k++){
      const f=k/4
      strand.push(body.joint((b,u)=>{
        const theta=a+1.69*f+.394*sin(4*f-u.p*.812),spread=.271+f*(.523+.161*cos(u.p+j*.386))
        b.move(sin(theta)*spread,-.073-L*(1-.57*u.dead)*f-.123*sin(u.p*.824+j),cos(theta)*spread+.103*sin(3*f+u.p),0,theta)
      }))
    }
    body.surface(j%2?tissue:violet,5,4,(a,t,i,k)=>{
      const w=(j%2?.103:.027)*(1-.876*t)
      return [w*sin(a*tau),0,.32*w*cos(a*tau),.5+.467*sin(tau*a),t,strand[k]]
    })
    if(j%2===0)strand[4].loft(lilac,[[-.171,.003,.003],[-.043,.054,.064],[.109,.006,.005]],5)
  }
}

function hourglass(r) {
  const sand=art(174,54,254,199,1.49,.76,.26)
  const plated=art(201,27,294,67,1.39,.74)
  const foot=r.joint((b,u)=>b.move(.075*u.step,.96+.065*cos(u.p*1.623),0,.079*sin(u.p),-.26+.096*u.step,.17*u.step))
  const timer=foot.joint((b,u)=>{
    const reverse=u.stage===2?ramp(1-u.action*2):0
    b.move(0,.729,0,.127,0,.139+Math.PI*reverse+u.dead*2)
  })
  timer.loft(sand,[[-.59,.216,.216],[-.463,.288,.288],[-.299,.224,.224],[-.06,.05,.05],
    [.051,.048,.048],[.31,.228,.228],[.47,.287,.287],[.591,.216,.216]],14)
  timer.rod(lilac,0,-.43,.07,0,.32,.07,.021)
  timer.halo(0x5c8cff,0,.133,.137,.511,.83)
  for(const i of sides){
    timer.rod(plated,0,i*.514,0,0,i*.648,0,.401,.468,14)
    timer.ring(gold,0,i*.641,0,.486,.486,.028,half,0,0,21)
    timer.rod(bronze,0,i*.63,0,0,i*.83,0,.1,.008)
    for(const j of sides){
      timer.rod(gold,.312*i,-.714,.241*j,.312*i,.723,.241*j,.021)
      timer.oval(bronze,.314*i,.012,.247*j,.056,.091,.053,0,0,0,6)
      const thigh=foot.joint((b,u)=>b.move(i*.202,.099,j*.161,.46*j*u.step,-i*j*.676,
        i*(.264+.381*max(0,cos(u.p*1.574+i*j*half)))))
      thigh.pipe(bronze,[[0,0,0,.077],[.289*i,.132,0,.043],[.611*i,-.451,.031,.055],[.7*i,-1.265,.017,.009]],6)
      for(const [x,y] of [[.29,.131],[.611,-.451]])thigh.rod(gold,x*i,y,-.066,x*i,y,.074,.081,.067,7)
      if(r.fine)thigh.rod(ink,.293*i,.074,-.053,.562*i,-.397,-.051,.037,.037,5)
    }
  }
}

function binary(r) {
  const stone=art(112,62,310,215,1.22,.47)
  const pair=r.joint((b,u)=>b.move(0,.917,0,.123*sin(u.p*.71),0,.314*cos(u.p*.324)))
  for(const i of sides) {
    const orb=pair.joint((b,u)=>{
      const a=u.p*.58
      b.move((.773+.714*u.dead)*i*sin(a),.441*i*cos(a)-u.dead*i*.631,.48*i*cos(a),.31*u.step,u.p*i*.37,0,i===1?.663:.389)
    })
    orb.oval(stone,0,0,0,1,1,1,0,0,0,13)
    orb.ring(gold,0,0,0,1.232,1.211,.041,half+.33*i,0,.14,18)
    orb.oval(violet,0,-.181,.81,.113,.113,.214,0,0,0,6)
    orb.halo(0xb950ff,0,-.187,1,.341)
  }
  const orbit=pair.joint((b,u)=>b.move(0,0,0,0,u.p*.58))
  orbit.rod(gold,0,-1.341,0,0,1.249,0,.013)
  const path=[]
  for(let j=0;j<=32;j++){
    const a=tau*j/16,h=2.22*j/32-1.104,w=1.02-.53*h*h
    path.push([w*sin(a),h,w*cos(a),.026])
  }
  orbit.pipe(gold,path,5)
  orbit.rod(bronze,0,-1.084,0,0,-1.418,0,.071,.003)
}

function monolith(r) {
  const crystal=art(141,56,295,172,1.24,.51)
  const face=art(145,172,266,266,1.43,.38)
  for(let j=0;j<3;j++){
    const w=.316+.161*j
    const section=r.joint((b,u)=>{
      const active=u.stage===j+1
      const smash=active?pulse(u.action,.067,.34):0
      b.move(.061*cos(u.p*.61+j)+.52*u.dead*sin(j*6.99),
        .277+j*.844+.122*sin(u.p*.56+j)-smash*(.17+.241*j)+.396*u.dead*j,
        0,.111,u.p*(j%2?.242:-.181),-.166+u.dead*j*.51).light(.678+u.action)
    })
    section.loft(crystal,[[0,j?w*.721:.012,j?w*.721:.012],[.471,w*.887,w*.888],[.63,w,w]],7,.136)
    section.rod(face,0,.603,0,0,.66,0,w,.803*w,7)
    section.rod(violet,0,.644,0,0,.692,0,.49*w,.113*w,7)
    section.halo(0x9c44ff,0,.691,.161,.634,.81)
    for(let k=0;k<7;k++){
      const a=k*tau/7,x=sin(a),z=cos(a)
      section.rod(k%2?face:crystal,(j?.732:.283)*w*x,.153,(j?.732:.283)*w*z,.949*w*x,.691+.078*sin(k*7),.949*w*z,.131,.014,4)
      if(r.fine) section.rod(crystal,.314*w*x,.27,.315*w*z,.719*w*x,.673,.719*w*z,.109,.012,5)
    }
    for(let j=0;j<3;j++){
      const a=j*tau/3
      section.rod(ink,(.237+w)*sin(a),.207,(.153+w)*cos(a),(.287+w)*sin(a),.385,(.176+w)*cos(a),.068,.018,4)
    }
  }
}

function astronomer(r) {
  const dress=art(169,133,287,326,1.28,.38),tapestry=art(213,43,273,152,1.28,.47)
  const cloth=art(98,109,176,253,1.43,.31)
  const priest=r.joint((b,u)=>b.move(.076*u.step,1.134+.051*cos(u.p),0,.127+.116*u.lunge,-.16*u.step,.082*cos(u.p*.43)-.69*u.dead))
  priest.loft(dress,[[-.631,.419,.237],[-.213,.347,.209],[.059,.284,.194],[.518,.39,.249],[.657,.306,.215]],12,.077)
  priest.rod(bronze,0,0,0,0,.073,0,.326)
  priest.surface(tapestry,5,4,(a,f)=>[(a-.5)*.269,-.844*f,.269+.098*f+.023*cos(10*a)],false)
  const veil=priest.joint((b,u)=>b.move(.069,.824,.191,-.247+.174*u.step,-.417*sin(u.p*.57),-.161))
  veil.rod(ink,0,-.263,0,0,.207,0,.168,.243)
  veil.rod(tapestry,0,.207,0,0,.263,0,.419,.383)
  veil.rod(gold,0,.224,0,0,.236,0,.422)
  veil.surface(tapestry,8,4,(a,f)=>[(a-.5)*.429,.207-.63*f,.224+.039*sin(6*a)+.086*f],false)
  for(let j=-2;j<=2;j++)veil.rod(gold,j*.093,-.384,.317,j*.096,-.553+.064*cos(j*3),.331,.009,.005,4)
  for(const i of sides) {
    const cape=priest.joint((b,u)=>b.move(0,.457,0,.186+.094*u.step,i*.18))
    cape.surface(cloth,12,6,(a,f,j)=>[i*(.341+.273*f)*sin(Math.PI*a),-1.424*f+.16*f*f*sin(13*j),
      (.199+.264*f)*cos(Math.PI*a)-.254*f*f+.06*sin(23*a)],false)
    const arm=priest.joint((b,u)=>b.move(.344*i,.511,0,-.961-.235*i*u.step-.44*u.lunge,0,.389*i))
    arm.rod(cloth,0,.116,0,0,-.713,0,.154,.266)
    arm.rod(gold,0,-.649,0,0,-.679,0,.256)
    arm.oval(opal,0,-.762,.057,.093,.148,.093)
    for(let j=0;j<4;j++)arm.pipe(0x8e8095,[[(j-1.5)*.047,-.807,.072,.023],
      [(j-1.5)*.064,-.941,.058,.021],[(j-1.5)*.074,-1.027,-.064,.012]],5)
    const leg=priest.joint((b,u)=>b.move(.164*i,-.227,0,.52*u.step*i,0,i*.121))
    leg.rod(ink,0,0,0,0,-.757,0,.139,.097)
    leg.oval(ink,0,-.765,.071,.132,.146,.218,0,0,0,7)
    for(let k=0;k<4;k++){
      const meteor=priest.joint((b,u)=>{
        const a=u.p*.87+k*half
        b.move(i*(.847+.263*cos(a)+u.dead*.721),.092+.279*sin(a),.554+.199*cos(a),a,a*1.45,0,.071+.023*k)
      })
      meteor.loft(dress,[[-1.23,.137,.182],[-.486,.736,.916],[.368,1,1],[.732,.335,.576]],5,.19)
      meteor.rod(violet,.66,-.257,-.719,.749,.301,.411,.064,.027,4)
    }
  }
}

function lens(r){
  const optic=art(180,139,296,253,1.25,.58,.35),shell=art(167,97,302,141,1.26,.77)
  const black=art(55,41,132,96,1.37,.67)
  const eye=r.joint((b,u)=>b.move(0,3.114+.241*sin(.72*u.p)-.976*u.open,0,-.241+.081*u.step+.44*u.open,
    .133*sin(u.p)+.078*u.aim*u.tell,.126*sin(.731*u.p)+.46*u.dead))
  const focus=eye.joint((b,u)=>b.move(0,.063,.473+u.tell*.817,.023,0,-u.p*.266).light(.968+.546*u.tell))
  focus.rod(black,0,0,-1.537,0,0,.437,1.624,1.66,32)
  focus.oval(optic,0,0,.433,1.448,1.448,.376,0,0,0,32)
  focus.ring(gold,0,0,.536,1.567,1.567,.08)
  focus.ring(lilac,0,0,.573,1.42,1.42,.023)
  focus.ring(bronze,0,0,.277,1.669,1.669,.095)
  focus.halo(0x933bff,0,-.23,.836,1.738,.657)
  for(let j=0;j<32;j++){
    const a=tau*j/32
    focus.rod(gold,1.627*cos(a),1.627*sin(a),.19,1.639*cos(a),1.639*sin(a),.463,.05)
  }
  const halo=eye.joint((b,u)=>b.move(0,0,-.977,0,.216*cos(u.p),u.p*.173))
  halo.ring(gold,0,0,0,2.784,2.784,.034,0,0,0,64)
  halo.ring(gold,0,0,0,2.349,2.349,.025,0,0,0,64)
  for(let j=0;j<48;j++){
    const a=tau*j/48,x=cos(a),y=sin(a)
    halo.rod(gold,x*2.771,y*2.771,0,x*(j%4?2.634:2.293),y*(j%4?2.634:2.293),0,.018,.019,5)
    if(j%6===0)halo.ring(bronze,2.78*x,2.78*y,0,.183,.183,.031,0,0,0,12)
  }
  for(const i of sides)for(let j=0;j<4;j++) {
    const angle=.869-j*.491,x=i*cos(angle),y=sin(angle),radius=3.322+.357*sin(j*2.72)
    const barrel=eye.joint((b,u)=>{
      const open=1+.114*u.tell-.294*u.open+u.dead*.357
      b.move(x*radius*open,y*radius*open,-.142+.311*u.tell,
        -.74*y+.34*u.hit,.728*x-.447*i*u.tell,0,j%2?.71:1)
    })
    eye.rod(bronze,1.146*x,1.146*y,-.931,radius*x,radius*y,-.379,.187,.162)
    barrel.rod(black,0,0,-1.035,0,0,.846,.323,.439,18)
    for(let k=0;k<4;k++)barrel.ring(k===3?gold:bronze,0,0,.833-k*.497,.419-.029*k,.419-.029*k,.049,0,0,0,18)
    const lens=barrel.joint((b,u)=>b.move(0,0,.847+u.tell*.311).light(.644+u.tell))
    lens.rod(shell,0,0,-.41,0,0,.073,.382,.397,17)
    lens.oval(optic,0,0,.074,.369,.369,.167)
    lens.ring(gold,0,0,.107,.398,.398,.031,0,0,0,19)
    lens.halo(0x9d53ff,0,0,.246,.604)
  }
  eye.rod(gold,0,-1.31,0,0,-2.78,0,.061,.012)
  eye.ring(bronze,0,-1.991,0,.23,.23,.03)
  eye.rod(bronze,0,-2.21,0,0,-2.849,0,.179,.019)
}

function queen(r){
  const ivory=art(186,166,228,324,1.13,.45),lining=art(274,168,343,362,1.18,.29)
  const mask=art(355,94,387,141,1.07,.36),gown=art(163,111,267,259,1.13,.43)
  const wing=art(21,45,123,279,1.69,.47,.22)
  const empress=r.joint((b,u)=>b.move(.076*u.step,3.118+.187*cos(.794*u.p)+.261*u.tell-1.106*u.open,0,
    .03-.17*u.tell+.41*u.open,-.117*u.step,.063*sin(.77*u.p)+.233*u.dead))
  empress.loft(gown,[[-.743,.536,.364],[-.041,.479,.338],[.29,.362,.279],[.789,.604,.406],
    [1.221,.665,.326],[1.369,.413,.214],[1.432,.192,.187]],18)
  empress.rod(silver,0,1.14,0,0,1.745,.088,.168)
  const head=empress.joint((b,u)=>b.move(0,1.729,.132,-.337-.267*u.tell+.31*u.hit,.123*cos(u.p)))
  head.loft(art(205,31,236,87,1.16,.49),[[-.347,.072,.134,0,.071],[-.133,.208,.243],[.197,.251,.278],[.34,.116,.168]],15)
  head.ring(gold,0,.159,-.263,.814,.845,.027,0,0,0,42)
  head.halo(0xe4c8ff,0,.079,-.193,.674,.43)
  for(let j=0;j<14;j++){
    const a=tau*j/14
    head.rod(gold,.239*cos(a),.156+.243*sin(a),-.177,.986*cos(a),.159+.988*sin(a),-.261,.031,.006,5)
  }
  for(let j=0;j<14;j++){
    const a=tau*j/14
    const train=empress.joint((b,u)=>b.move(.276*sin(a),.141,.245*cos(a),.137+.113*sin(u.p*.89+j),a,.13*cos(u.p+j)))
    train.surface(j%3===0?lining:ivory,6,7,(a,f,k)=>{
      const width=(a-.5)*(.473+f*.566),tip=f*f*f
      return [width*(1-.914*tip),-f*(2.46+.432*sin(j*1.784))-.16*tip*sin(k*4.31),
        .069+.834*f+.113*sin(j)*tip+.084*sin(6.28*a)*f]
    },false)
    if(j%3===0)train.pipe(gold,[[-.198,0,.086,.023],[-.303,-.876,.433,.022],[-.329,-1.719,.729,.016],[0,-2.374,.98,.004]],5)
  }
  for(const i of sides){
    empress.rod(gold,.249*i,.124,.297,.508*i,1.106,.297,.036,.016,6)
    empress.rod(gold,.317*i,.239,.223,0,-.196,.442,.041,.019,6)
    empress.oval(ivory,.636*i,1.126,0,.357,.196,.313,0,0,-.347*i)
    const arm=empress.joint((b,u)=>b.move(.665*i,1.079,.087,-.246,0,i*(.616+.67*u.tell-.447*u.hit+.187*sin(u.p*.58))))
    arm.rod(silver,0,.118,0,0,-.846,0,.171,.117)
    const hand=arm.joint((b,u)=>b.move(0,-.812,0,-.651-.114*u.step,.149*i,i*(.684+.194*u.tell)))
    hand.rod(ivory,0,.056,0,0,-.734,0,.146,.079)
    hand.rod(gold,0,-.603,0,0,-.691,0,.124)
    hand.oval(opal,0,-.843,.024,.136,.208,.073)
    for(let j=-2;j<=2;j++)hand.pipe(opal,[[.045*j,-.938,0,.036],[.077*j,-1.123,.057,.027],[.114*j,-1.264+.11*abs(j),.052,.012]],6)
    arm.surface(ivory,8,7,(a,f,k)=>[i*((a-.5)*.47-.664*f),-a*.867-1.33*f-.233*f*sin(12*k),-.094-.413*f],false)
    const wingRoot=empress.joint((b,u)=>b.move(.56*i,.986,-.563,0,i*(.361+.263*cos(u.p*.64)),i*(-.076+.119*u.step+.139*u.tell-.61*u.open-1.13*u.dead)))
    for(let j=0;j<11;j++){
      const f=j/10
      const feather=wingRoot.joint((b,u)=>b.move(.267*i,-f*.14,0,0,i*.08*cos(j+u.p*1.623),
        i*(.543-f*1.416+.056*cos(u.p*1.453+j*.76)),1+.17*u.tell+.099*sin(j*.84)))
      feather.surface(wing,5,7,(a,t,k)=>{
        const w=(a-.5)*(.473+.61*t)*(1-t**3)
        return [i*t*(3.33+.253*sin(j*21)),w+.396*sin(3.1416*t)-t*t*f*.379,-.184*t+.26*cos(j*.54)*t,a,t]
      },false)
      feather.pipe(violet,[[0,0,.03,.02],[i*1.31,.382,.054,.014],[i*3.043,.149,-.128,.002]],4)
      if(j%3===0)feather.halo(0x8139ff,i*1.997,.116,.031,.732)
    }
  }
  const armillary=empress.joint((b,u)=>b.move(0,1.311,0,-.078+.178*u.step,0,.142*cos(u.p)))
  for(const i of sides){
    const dial=armillary.joint((b,u)=>b.move(0,.147*i,0,.077*i,u.p*.416*i+u.stage*.152,0))
    dial.ring(gold,0,0,0,2.944,2.944,.027,half,0,0,64,5.563)
    for(let j=0;j<16;j++){
      const t=j*.353,x=cos(t),z=sin(t)
      dial.rod(gold,2.814*x,0,2.814*z,3.071*x,0,3.071*z,.017)
    }
  }
  for(let j=0;j<4;j++){
    const face=armillary.joint((b,u)=>{
      const a=u.p*.412+j*half+.567
      b.move(3.132*cos(a),-.293+.473*sin(2*a)-1.126*sin(a)-u.open*.882-u.hit*.283-u.dead*(2.839+.267*j),1.787*sin(a)+1.084*u.dead,
        .127,-.373*cos(a),.133*cos(a+u.p),(.86+.136*u.tell)*(1-.179*sin(a))).light(.184+u.tell)
    })
    face.loft(mask,[[-.496,.091,.134,0,.116],[-.267,.281,.166,0,.081],[.14,.347,.225],[.423,.247,.177],[.496,.123,.137]],13)
    for(const i of sides)face.oval(night,i*.148,.023,.218,.098,.037,.027,0,0,.181*i,8)
    face.rod(gold,0,.441,0,0,.644,0,.044,.002)
    face.halo(0xc393ff,0,.033,.172,.719,.63)
  }
}

export const dome=[stag,jelly,hourglass,binary,monolith,astronomer,lens,queen]
