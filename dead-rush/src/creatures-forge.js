import { art, metal, fire, ramp, pulse, sides, tau, half } from './creature-rig.js'

const {sin,cos,abs,max}=Math
const iron=metal(0x483431,.51),rim=metal(0x976653),bolts=metal(0x9a8575),brass=metal(0xc5742c)
const soot=0x1e181c,flame=fire(0xff4606),hot=fire(0xff8b23,.97),arc=fire(0x6abfff,1.3),hazard=0xc16c18

function rhino(r) {
  const plate=art(155,109,247,212,1.36,.57),head=art(73,155,158,279,1.37,.52)
  const hide=art(279,127,391,292,1.35,.47)
  const beast=r.joint((b,u)=>b.move(.056*u.step,.983+.098*abs(sin(1.24*u.p))-.326*u.dead,0,-.044+.085*sin(u.p*2.48),
    -.398+.051*sin(u.p*.6)+.26*u.action,.078*cos(u.p)+.64*u.dead))
  beast.oval(hide,0,.074,0,.696,.721,1.021)
  for(let j=0;j<3;j++){
    const z=.516-j*.53
    const band=beast.joint((b,u)=>b.move(0,.076,z,-.108,.051*sin(u.p+j)+j*u.dead*.926,0,u.m.armor?1:.781))
    band.rod(plate,0,0,-.296,0,0,.263,.721,.742,14)
    band.ring(iron,0,0,.223,.748,.756,.038,0,0,0,17)
    if(r.fine)for(let k=0;k<7;k++)band.oval(bolts,.713*sin(k*.52-half),.728*cos(k*.52-half),.172,.031,.03,.03,0,0,0,6)
    beast.rod(iron,0,.652,z,0,.988-.081*j,z,.128,.101)
    beast.rod(rim,0,.924-.081*j,z,0,.993-.081*j,z,.136)
    const smoke=beast.joint((b,u)=>{
      const f=(u.t*2+j*.4)%1
      b.move(.109*sin(5*f),.959-.08*j+.568*f,z-.379*f,0,0,f,
        (1-f)*(.122+.158*u.action)).light(u.m.armor?1:.24)
    })
    smoke.oval(flame,0,0,0,.766,1.376,.779,0,0,0,6)
    smoke.halo(0xff6012,0,0,0,.32)
  }
  const skull=beast.joint((b,u)=>b.move(0,.131,.765,.467+.183*u.action+.136*u.step-.74*u.lunge,-.082*u.step))
  skull.pipe(head,[[0,.037,-.121,.55,.589],[0,.03,.372,.517,.534],
    [0,-.024,.811,.326,.378],[0,-.075,.946,.267,.235]],13)
  skull.rod(iron,0,.011,.491,0,.026,.591,.46,.434,12)
  const horn=skull.joint((b,u)=>b.move(0,.181,.707,-.18).light(.52+.46*u.action))
  horn.pipe(flame,[[0,0,0,.213],[0,.28,.178,.134],[0,.541,.286,.079],[0,.936,.256,.005]],9)
  horn.pipe(hot,[[-.1,0,.076,.039],[-.067,.34,.274,.033],[0,.733,.315,.012]],5)
  horn.halo(0xff5110,0,.373,.246,.41,.79)
  for(const i of sides){
    skull.rod(rim,.346*i,.274,.091,.469*i,.647,.107,.113,.017)
    skull.oval(hot,.338*i,.016,.738,.047,.048,.092,-.46,0,.24*i,7)
    skull.halo(0xff3607,.36*i,.014,.745,.267)
    for(let k=0;k<4;k++){
      beast.box(iron,i*.722,.011,.017-.129*k,.068,.407,.139,0,0,i*.014)
      beast.box(hot,i*.759,.01,.013-.129*k,.044,.296,.061)
    }
    for(const k of sides){
      const upper=beast.joint((b,u)=>b.move(.414*i,-.129,.55*k,-.276*k+.667*i*k*sin(u.p*1.24),0,.131*i))
      upper.rod(plate,0,.237,0,0,-.469,0,.264,.191,9)
      const hoof=upper.joint((b,u)=>b.move(0,-.409,0,.291*k+.751*max(0,-i*k*cos(u.p*1.24))))
      hoof.rod(iron,0,0,0,0,-.356,0,.204,.143)
      hoof.oval(plate,0,-.36,.037,.231,.187,.259,0,0,0,8)
      if(r.fine)for(let k=-1;k<=1;k++)hoof.rod(rim,.112*k,-.283,.112,.143*k,-.467,.177,.083,.119,6)
    }
  }
}

function welder(r) {
  const apron=art(179,115,252,307,1.49,.23),pants=art(122,238,163,353,1.17)
  const mask=art(197,87,232,131,1.27,.64)
  const body=r.joint((b,u)=>b.move(.092*u.step,1.114+.119*u.bob,0,.143+.214*u.lunge,-.194*u.step,.098*cos(u.p)))
  body.loft(apron,[[-.227,.279,.203],[.071,.298,.242],[.556,.394,.246],[.749,.287,.183]])
  body.rod(iron,0,.023,0,0,.143,0,.311)
  body.box(brass,0,.095,.3,.236,.12,.067)
  body.surface(apron,13,4,(a,f,k)=>[(a-.5)*(.917-.331*f),-(1-f)*(.638+.105*sin(26*k)),.269+.056*sin(9*a)+.058*sin(k*33)],false)
  const helmet=body.joint((b,u)=>b.move(0,.891,.141,-.36-.13*u.step-.717*u.dead,.231*sin(u.p*.61)+1.188*u.dead))
  helmet.box(mask,0,0,0,.482,.557,.419,.13)
  helmet.box(iron,0,.053,.213,.524,.21,.111)
  helmet.box(arc,0,.047,.273,.385,.059,.027)
  helmet.halo(0x3798ff,0,.054,.345,.397,1.43)
  for(const i of sides){
    body.rod(i===1?0xa53819:iron,.191*i,-.073,-.234,.191*i,1.132,-.301,.169)
    body.rod(brass,.191*i,1.121,-.331,.191*i,1.273,-.346,.064)
    body.pipe(soot,[[i*.218,.993,-.311,.052],[i*.617,.841,-.301,.048],[i*.651,.226,.068,.035],[i*.507,.083,.111,.038]],6)
    const arm=body.joint((b,u)=>b.move(.346*i,.576,0,-.27-i*.428*u.step-u.action*.651-u.lunge*.617,0,i*.314+.631*u.dead))
    arm.rod(apron,0,.119,0,0,-.427,0,.143,.121)
    const hand=arm.joint((b,u)=>b.move(0,-.402,0,-.305-u.action*.46,.18*i,-.283*i*u.action))
    hand.rod(mask,0,.057,0,0,-.487,0,.18,.123)
    for(let k=0;k<3;k++)hand.rod(iron,0,-.157*k,0,0,-.157*k-.049,0,.194-k*.013)
    const torch=hand.joint((b,u)=>b.move(0,-.497,0).light(.65+.24*sin(51*u.t)+u.action))
    torch.oval(arc,0,0,0,.089,.089,.091,0,0,0,6)
    torch.halo(0x3988ff,0,-.083,.108,.467,1.69)
    for(let k=0;k<(r.fine?7:2);k++){
      const spark=torch.joint((b,u)=>{
        const t=(u.t*3.16+k*.167)%1
        b.move(.33*t*sin(k*56),-.561*t*t,t*.34*cos(k*154),.37*cos(k),0,.53*sin(7*k),1-t)
      })
      spark.rod(k%2?hot:arc,0,0,0,0,-.192,0,.014,.003,4)
    }
    const thigh=body.joint((b,u)=>b.move(i*.173,-.071,0,-.306+.62*u.step*i,.171*i,.137*i+.35*i*u.dead))
    thigh.rod(pants,0,.065,0,0,-.443,0,.157,.134)
    const boot=thigh.joint((b,u)=>b.move(0,-.441,0,.338+.716*max(0,-i*cos(u.p))))
    boot.rod(pants,0,.083,0,0,-.442,0,.153,.119)
    boot.oval(iron,0,-.467,.047,.155,.137,.236,0,0,0,9)
  }
}

function spinner(r) {
  const shell=art(156,96,191,146,1.33,.57),plate=art(74,194,271,252,1.17,.77)
  const body=r.joint((b,u)=>b.move(0,.297,0,-.081+.23*u.step,.15*cos(u.p),.23*cos(u.p)+u.dead*1.45))
  body.loft(shell,[[-.831,.026,.026],[-.421,.281,.281],[-.143,.639,.639],[.176,.618,.618],[.437,.41,.41],[.741,.287,.287],[.783,.038,.038]],15)
  body.rod(rim,0,.721,0,0,1.006,0,.131,.014)
  body.oval(hot,0,.447,.325,.171,.195,.112)
  body.ring(iron,0,.446,.408,.188,.201,.041,0,0,0,16)
  body.oval(soot,0,.444,.442,.034,.146,.031,0,0,0,7)
  body.halo(0xff5a0b,0,.441,.503,.45,1.18)
  const disc=body.joint((b,u)=>b.move(0,0,0,0,u.turn*u.p*2.7,0,1+.099*u.action,1,1+.099*u.action))
  disc.rod(plate,0,-.094,0,0,.061,0,1.089,1.061,24)
  disc.ring(flame,0,.067,0,1.02,1.02,.022,half,0,0,28,5.04)
  for(let j=0;j<12;j++){
    const a=j*tau/12,x=.906*sin(a),z=.906*cos(a)
    const color=j===0?fire(0xffffcd):bolts
    disc.rod(iron,x,-.196,z,x,.278,z,.061,.047,6)
    disc.rod(color,x,.219,z,x,.269,z,.091,.098,6)
    if(r.fine)disc.rod(rim,x,-.174,z,x,-.231,z,.083,.087,6)
  }
  for(let j=0;j<4;j++)disc.ring(iron,0,-.317-.108*j,0,.342-.074*j,.342-.074*j,.049,half,0,.083,15)
}

function mold(r) {
  const plate=art(96,46,185,276,1.23,.61),steel=art(102,268,169,337,1.31,.72)
  for(const i of sides){
    const halfShell=r.joint((b,u)=>{
      const split=u.stage?ramp(1-u.action/.66):0
      b.move(i*(.046+.669*split+.317*u.dead),1.119+.075*u.bob,0,.094,
        -.163*u.step+i*.39*split,i*(.051+.101*split+.997*u.dead))
    })
    // Each metal half has its own cut face and inside wall. The seam is
    // visible while both halves still overlap the same collision volume.
    halfShell.surface(plate,r.fine?10:5,9,(a,t,k,j)=>{
      const w=.446-.103*sin(4.7*t),th=tau*a
      return [i*(.016+.044*(j%2)+w*(.5+.51*sin(th))),-.477+1.668*t,.289*cos(th),a,1-t]
    },true,true)
    halfShell.box(flame,i*.082,.391,0,.092,1.429,.422)
    for(let k=0;k<5;k++){
      halfShell.box(k%2?rim:iron,i*(k%2?.14:.079),-.269+k*.303,.217,.158,.148,.137,0,0,i*.083)
      if(r.fine)halfShell.oval(bolts,.099*i,-.27+k*.303,.287,.028,.029,.034,0,0,0,6)
    }
    halfShell.halo(0xff610e,0,.553,.25,.514,.68)
    const leg=halfShell.joint((b,u)=>b.move(i*.209,-.067,0,-.271+i*.459*u.step,0,.149*i))
    leg.rod(steel,0,.069,0,0,-.549,0,.19,.149)
    leg.rod(iron,0,-.465,0,0,-.899,-.128,.194,.146)
    leg.oval(steel,0,-.911,0,.171,.174,.251,0,0,0,9)
    const arm=halfShell.joint((b,u)=>b.move(i*.446,.787,0,-.157-.43*u.step*i-.917*u.lunge,0,i*.214))
    arm.pipe(plate,[[0,.193,0,.161],[0,-.312,0,.143],[0,-.574,.05,.101],[0,-.963,.219,.137]],8)
    for(let k=0;k<3;k++)arm.rod(rim,0,-.223-.206*k,.032*k,0,-.278-.206*k,.036*k,.154)
    for(let k=0;k<4;k++)arm.pipe(iron,[[i*.027,-.96,.142+k*.051,.043],[i*.041,-1.121,.124+k*.068,.036],[-i*.076,-1.185,.135+k*.057,.019]],5)
  }
}

function bucket(r) {
  const ore=art(147,102,293,247,1.33,.54),joint=art(99,186,143,268,1.33,.59)
  const cradle=r.joint((b,u)=>b.move(.073*u.step,1.352+.12*cos(1.91*u.p),0,
    -.133+.214*sin(u.p*.61)+u.lunge*.546,-.26*u.step,-.21+.167*sin(u.p)+1.477*u.dead))
  cradle.loft(ore,[[-.572,.326,.315],[-.372,.469,.427],[.134,.583,.535],[.614,.681,.633]],12)
  const hotMetal=cradle.joint((b,u)=>b.move(0,.566,0,-.078*u.step).light(u.m.cold?.098:1))
  hotMetal.oval(art(175,74,304,123,1.49,.17,.97),0,0,0,.617,.124,.577)
  hotMetal.ring(flame,0,.051,0,.557,.534,.026,half)
  hotMetal.halo(0xff5909,0,.193,.16,.921,1.24)
  for(let j=0;j<(r.fine?8:3);j++){
    const spark=hotMetal.joint((b,u)=>{
      const t=(u.p*.484+.375*j)%1
      b.move(.597*sin(j*2.4)*t,1.91*t*(1-t),.503*cos(j*2.4)*t,.49,0,t*4,(1-t)*.71)
    })
    spark.oval(flame,0,0,0,.057,.14,.046,0,0,0,6)
  }
  for(let j=0;j<3;j++){
    const w=.432+.119*j
    cradle.ring(iron,0,-.419+j*.506,0,w,w*.932,.053,half,0,0,16)
  }
  for(let j=-2;j<=2;j++)cradle.box(flame,.079*j,-.079,.51,.033,.203,.065,.219)
  for(const i of sides){
    cradle.oval(hot,.229*i,.221,.517,.11,.044,.056,0,0,i*.49,7)
    for(const k of sides){
      const leg=cradle.joint((b,u)=>b.move(.433*i,-.267,.241*k,
        .29*k+.19*sin(u.p*i*k),i*k*.41,i*(.067+.361*max(0,sin(u.p+half*i*k))+.71*u.dead)))
      leg.pipe(joint,[[0,0,0,.079],[i*.258,-.145,0,.091],[i*.426,-.61,0,.057],[i*.47,-1.197,.139,.038]],6)
      leg.rod(rim,i*.426,-.607,-.076,i*.426,-.607,.079,.082,.085,6)
      leg.rod(iron,i*.469,-1.237,.143,i*.467,-1.036,.103,.113,.059,6)
    }
  }
}

function magnet(r) {
  const oxide=art(175,65,239,134,1.47,.57),shard=art(81,169,129,207,1.43,.67)
  const body=r.joint((b,u)=>b.move(0,.527+.157*u.step,0,-.19,.427*cos(u.p*.4),.171*u.step+u.dead*2))
  body.surface(oxide,8,r.fine?24:12,(a,t,i)=>{
    const f=Math.PI*t,w=.521+(i===0||i>=5?.216:-.212)
    return [w*cos(f),w*sin(f),i<3||i>6?.211:-.211,.5+.61*w*cos(f),1-w*sin(f)]
  },true,true)
  for(const i of sides) {
    body.box(oxide,.521*i,-.197,0,.431,.449,.421)
    body.box(bolts,.521*i,-.523,0,.439,.331,.433)
    body.box(hot,.521*i,-.693,0,.396,.029,.377)
    body.halo(0xff7624,.521*i,-.73,0,.44,.97)
    if(r.fine)for(let j=0;j<3;j++)body.oval(iron,i*.53,-.329+j*.276,.217,.029)
  }
  const ring=body.joint((b,u)=>b.move(0,0,0,.517+.17*u.step,.34,u.p*.77+1.3*u.action,1-.21*u.action))
  for(let j=0;j<(r.fine?22:12);j++){
    const a=j*(r.fine?.268:.476),x=cos(a),y=sin(a)
    const loose=ring.joint((b,u)=>{
      const distance=1.08+.147*sin(u.p+j)+(u.m.armor?0:.38)+u.dead*.849
      b.move(x*distance,y*distance,.261*cos(37*j),.481*sin(u.p*1.52+j),j+4*u.dead,a+.177+u.dead*4.41,u.m.armor?1:.34)
    })
    loose.box(j%2?shard:iron,0,0,0,.281,.213,.083)
    if(r.fine)loose.box(rim,-.104,-.076,0,.1,.117,.099)
  }
}

function gantry(r) {
  const ironwork=art(167,47,278,94,1.16,.48),rust=art(44,102,103,268,1.19,.48)
  const car=art(279,21,388,73,1.28,.47),bucket=art(154,239,247,309,1.36,.55)
  const gunmetal=metal(0x1d2530,.43),chrome=metal(0xa3b5b8,.88),edge=metal(0xd99947)
  const amber=fire(0xffbb57,.74),cool=fire(0x81d5ff,.85)
  // The suspended load leans the entire girder. A broken pulley dumps its
  // weight into that support and leaves the carriage swinging on the brake.
  const offset=u=>1.623*sin(u.p*.55)*(1-u.tell)+u.aim*.363*u.tell
  const lean=u=>-.043*offset(u)+.085*u.hit-.07*u.open
  const frame=r.joint((b,u)=>b.move(.19*u.step,4.562+.061*abs(u.step)-.292*u.open-.214*u.hit-1.412*u.dead,.014,
    .151*u.hit,-.142+.079*u.step,lean(u)+.44*u.dead))
  frame.box(gunmetal,0,.023,0,6.917,1.047,1.258)
  frame.box(ironwork,0,0,.603,6.766,.664,.136)
  for(const i of sides){
    frame.box(gunmetal,0,.433*i,.048,7.023,.211,1.481)
    frame.box(chrome,0,.435*i,.789,6.964,.038,.06)
  }
  frame.box(car,2.387,.934,-.149,1.238,.863,1.219)
  frame.box(gunmetal,2.387,1.377,-.148,1.459,.161,1.332)
  for(let j=0;j<4;j++)frame.box(hot,1.969+j*.268,1.059,.488,.193,.371,.063)
  frame.halo(0xff8417,2.331,1.004,.542,.912)
  frame.rod(chrome,-3.417,.964,.461,1.736,.964,.461,.029)
  for(let j=-6;j<=6;j++){
    frame.box(gunmetal,.513*j,.021,.682,.081,.694,.104)
    frame.rod(bolts,.516*j,-.263,.703,.516*j,-.263,.767,.041)
    if(j<4)frame.rod(iron,.531*j,.387,.451,.531*j,.996,.451,.037)
  }
  // The crown is a driven ring gear. The incandescent aperture inside it
  // pivots separately, following the moving hoist even as the gear reverses.
  const axle=frame.joint((b,u)=>b.move(0,.512,.672,-.119,0,0))
  axle.rod(gunmetal,0,0,-1.22,0,0,.194,1.134,1.083,18)
  axle.rod(ironwork,0,0,.122,0,0,.324,1.041,.981,18)
  const flywheel=axle.joint((b,u)=>b.move(0,0,.299,0,0,-offset(u)*.52+u.tell*1.75+u.dead*3.61))
  flywheel.ring(gunmetal,0,0,0,.942,.942,.159)
  flywheel.ring(chrome,0,0,.096,1.017,1.017,.041)
  for(let j=0;j<16;j++){
    const a=tau*j/16,x=cos(a),y=sin(a)
    flywheel.box(j%2?gunmetal:rust,1.096*x,1.096*y,-.052,.246,.255,.372,0,0,a)
    flywheel.rod(j%2?edge:chrome,.958*x,.958*y,.098,.958*x,.958*y,.203,.064,.057,6)
  }
  axle.ring(iron,0,0,.448,.802,.802,.107)
  axle.ring(flame,0,0,.492,.721,.721,.043)
  const eye=axle.joint((b,u)=>b.move(.041*offset(u),0,.443,-.187-.206*u.tell,.17*offset(u),0)
    .light(.867+.093*sin(u.t*8)+.431*u.tell+.21*u.open))
  eye.oval(art(163,212,262,243,1.12,.56,.67),0,0,0,.696,.672,.402)
  eye.oval(amber,0,0,.251,.467,.529,.266,0,0,0,20)
  for(let k=0;k<19;k++){
    const a=tau*k/19,x=sin(a),y=cos(a)
    eye.rod(k%3?flame:hot,.456*x,.51*y,.311,.254*x,.336*y,.461,.029,.006,5)
  }
  eye.oval(0x250f0a,0,0,.467,.137,.473,.118)
  eye.oval(hot,0,.031,.576,.024,.183,.021)
  eye.oval(0xfffed9,-.093,.157,.563,.042,.093,.031,0,0,-.324,7)
  eye.halo(0xff4d06,0,-.04,.533,1.227,.671)
  for(const i of sides){
    const shutter=axle.joint((b,u)=>b.move(0,i*(.596+.151*u.tell-.219*u.hit+.108*u.open),.816,i*.21,0,
      .136*i*offset(u)))
    shutter.box(gunmetal,0,0,0,1.256,.222,.179)
    shutter.box(edge,0,-.093*i,.09,1.132,.054,.041)
    for(let k=0;k<5;k++)shutter.box(chrome,.216*(k-2),.032*i,.109,.082,.129,.042,0,0,-.47)
  }
  for(let k=0;k<2;k++){
    const x=-2.655+.516*k,h=1.487-.277*k
    frame.rod(gunmetal,x,.381,-.21,x,h,-.21,.207,.171,10)
    frame.rod(chrome,x,h-.196,-.21,x,h-.129,-.21,.196,.198,10)
    frame.rod(flame,x,h-.092,-.21,x,h-.017,-.21,.18)
    frame.rod(iron,x,h,-.21,x,h+.131,-.21,.227,.213,10)
  }
  for(const i of sides){
    frame.box(gunmetal,3.178*i,.015,0,.611,1.291,1.464)
    for(let k=0;k<3;k++)frame.box(edge,3.18*i,.317-k*.328,.752,.487,.133,.09,0,0,.481*i)
    frame.pipe(gunmetal,[[.552*i,1.003,.114,.141],[1.406*i,.784,.213,.179],[2.591*i,.175,.511,.213]])
    frame.rod(chrome,1.009*i,.628,.642,2.373*i,.083,.719,.092)
    // Telescoping supports counter the load shift to keep the shoes planted.
    const leg=frame.joint((b,u)=>b.move(i*2.346,-.279,0,.173*i*u.step-.09*u.hit,0,
      i*(.152+.067*cos(u.p)+.119*u.open)+.039*offset(u),1,
      1.018+.537*i*lean(u)-.046*u.open-.044*u.hit,1))
    for(const k of sides){
      leg.box(rust,k*.407,-1.908,0,.327,3.838,1.047)
      leg.box(gunmetal,k*.439,-1.936,.501,.219,3.82,.168)
      leg.box(gunmetal,k*.407,-1.817,-.498,.197,3.63,.136)
      leg.rod(chrome,k*.396,-.667,.617,k*.329,-3.531,.619,.071)
      leg.rod(gunmetal,k*.338,-2.966,.621,k*.369,-1.516,.613,.122,.13,10)
      leg.rod(edge,k*.363,-1.583,.616,k*.364,-1.728,.616,.141)
    }
    for(let j=0;j<3;j++){
      const y=-.627-j*1.174
      leg.box(ironwork,0,y-.544,0,1.201,.474,1.136)
      for(const k of sides)leg.box(rust,0,y,.337*k,.142,1.501,.156,0,0,.657*k)
    }
    const hub=leg.joint((b,u)=>b.move(0,-.124,.763,0,0,i*.529*offset(u)+u.tell*1.41))
    hub.rod(gunmetal,0,0,-.312,0,0,.201,.741,.713,16)
    hub.ring(brass,0,0,.197,.623,.623,.064,0,0,0,20)
    hub.ring(cool,0,0,.229,.458,.458,.048,0,0,0,20)
    for(let k=0;k<6;k++)hub.box(gunmetal,0,0,.251,1.109,.091,.081,0,0,k*tau/12)
    hub.rod(chrome,0,0,.217,0,0,.328,.241,.184,6)
    leg.box(gunmetal,0,-2.276,0,1.189,.619,1.276)
    for(let k=0;k<4;k++)leg.box(hot,(k-1.5)*.206,-2.279,.657,.081,.323,.06,0,0,-.268*i)
    leg.box(rust,0,-3.858,.015,1.321,.872,1.45)
    leg.box(iron,0,-4.201,.051,1.511,.283,1.591)
    for(let j=-2;j<=2;j++)leg.box(hazard,.223*j,-3.681,.75,.124,.398,.054,0,0,-.57)
  }
  const trolley=frame.joint((b,u)=>b.move(offset(u),-.697,.619))
  trolley.box(gunmetal,0,0,0,1.628,.469,.926)
  for(const i of sides) {
    const wheel=trolley.joint((b,u)=>b.move(.467*i,0,.461,0,0,-offset(u)*2.73).light(.51+.79*u.tell))
    wheel.rod(gunmetal,0,0,-.23,0,0,.093,.351)
    wheel.ring(hot,0,0,.12,.288,.288,.061)
    wheel.box(iron,0,0,.153,.093,.677,.063)
    wheel.rod(chrome,0,0,.128,0,0,.226,.113,.103,6)
    wheel.halo(0xff6210,0,.088,.22,.622,.75)
  }
  const chains=trolley.joint((b,u)=>b.move(0,-.066,0,-.093+.134*sin(u.p),0,
    -.127*cos(u.p*.55-.41)+.22*u.hit+.51*u.dead,1,.874-.211*u.tell+.168*u.hit+.86*u.dead,1))
  for(const i of sides)for(const j of sides){
    chains.rod(gunmetal,.446*i,0,.134*j,.816*i,-1.941,.413*j,.062)
    for(let k=0;k<11;k++)chains.ring(k%3?iron:chrome,i*(.456+k*.036),-k*.17,j*(.139+k*.028),.103,.124,.042,.073*j,k*half,.214*i,10)
  }
  const pot=chains.joint((b,u)=>b.move(0,-1.913,0,1.197*u.tell-.191*u.open+.149*sin(u.p),0,.113*u.step,1.096,1.209,1.045))
  pot.loft(bucket,[[-.921,.561,.526],[-.72,.873,.745],[.098,1.012,.954]],16)
  pot.ring(gunmetal,0,.117,0,1.03,.971,.107,half)
  pot.ring(flame,0,-.107,0,.994,.914,.042,half)
  for(let j=0;j<12;j++){
    const a=j*tau/12,x=sin(a),z=cos(a)
    pot.rod(gunmetal,.992*x,.136,.972*z,.851*x,-.729,.749*z,.068)
    pot.oval(chrome,x,.041,.981*z,.073,.063,.071,0,0,0,6)
  }
  pot.ring(brass,0,-.631,0,.882,.794,.073,half)
  pot.oval(art(168,212,261,241,1.18,.23,.79),0,.125,0,.971,.116,.918)
  pot.halo(0xff6325,0,.316,.32,1.367,.96)
  for(let j=-3;j<=3;j++){
    const drip=pot.joint((b,u)=>b.move(.182*j,.166,.516+.076*sin(j),1.31,0,.076*j,.116+.89*u.tell,(1.76+.46*sin(j*72.7+u.t*15.1))*u.tell+.42*u.hit,1))
    drip.pipe(j%2?art(168,212,261,241,1.31,.25,.74):flame,[[0,0,0,.142],[0,.373,.358,.131],[0,.986,.439,.039]],6)
  }
}

function centipede(r){
  const plate=art(121,240,213,327,1.52,.61),carapace=art(233,284,338,348,1.43,.59)
  const head=art(63,57,166,129,1.36,.49),fang=art(49,108,89,204,1.67,.51,.65)
  const count=17
  // Articulated coil. The bright section travels from the tail to the throat.
  const trunk=r.joint((b,u)=>b.move(0,.177,-.428,.082,-.237+.134*sin(u.p*.6),-.089*u.step))
  const pieces=[]
  for(let j=0;j<count;j++){
    const f=j/(count-1),size=1-.461*f
    const seg=trunk.joint((b,u)=>{
      const a=5.733*f+.063*sin(u.p-j*.42),wave=sin(u.p*1.18-j*.465),rise=u.stage===1?1.041:1.317
      const x=sin(a)*3.189+.197*wave
      const y=2.434+rise*cos(a+.372)-1.782*f+.184*wave+.38*u.tell*(1-f)-u.open*.527
      const z=2.267*cos(a)+1.044*u.hit*(1-f)
      const flow=pulse(f,1-u.tell,.237)
      b.move(x,Math.max(1.28*size,y)-u.dead*(2.14-1.36*f),z,.142*wave,half+a,.176*wave+u.dead*(1+j*.109),size*(1-.47*u.dead)).light(.281+.956*flow+.283*u.stage)
    })
    seg.rod(j%3?plate:carapace,0,0,-.647,0,0,.473,.869,.762,11)
    seg.ring(iron,0,0,-.507,.897,.917,.089,0,0,0,14)
    seg.ring(flame,0,0,.318,.826,.814,.052,0,0,0,15)
    seg.rod(plate,0,.584,-.166,0,1.24,-.539,.251,.015,6)
    seg.halo(0xff510a,.03,.683,.362,.831,.59)
    for(const i of sides) {
      seg.oval(plate,i*.759,.174,-.073,.23,.437,.449,.18,0,-i*.279,9)
      for(let k=-1;k<=1;k++)seg.box(hot,i*.952,.216,.146*k,.064,.349,.059,.37,0,-i*.29)
      const leg=seg.joint((b,u)=>b.move(.621*i,-.303,0,.557*sin(u.p*2.19-j*.79+i),0,i*(.216+.391*cos(u.p*2.19-j*.79+i))))
      leg.pipe(plate,[[0,0,0,.166],[.491*i,-.212,.073,.134],[.731*i,-.579,.296,.082],[.67*i,-1.071,.481,.009]],6)
      leg.rod(flame,i*.489,-.219,.073,i*.713,-.545,.267,.043,.036,5)
    }
    pieces.push(seg)
  }
  const skull=pieces[0].joint((b,u)=>b.move(-.489,.247,.353,-.094+.276*u.hit,-1.902+.276*u.side*u.tell,.117*u.step))
  skull.oval(head,0,0,.247,1.076,.879,1.177)
  skull.rod(iron,0,.266,1.283,0,.791,.211,.247,.348,6)
  skull.rod(rim,0,.217,1.411,0,.96,.144,.073,.016,6)
  skull.oval(soot,0,-.241,.973,.757,.641,.418)
  skull.oval(art(72,83,156,146,1.48,.32,.81),0,-.413,1.281,.421,.362,.132)
  skull.halo(0xff3d07,0,-.36,1.447,1.16,1.31)
  for(const i of sides){
    skull.rod(plate,i*.466,.271,.587,i*.911,1.036,-.649,.287,.021)
    for(let k=0;k<4;k++)skull.rod(k%2?iron:plate,i*(.756+.03*k),.157+.073*k,.973-.276*k,i*(1.24+.083*k),.285+.129*k,.231-.361*k,.129,.012,6)
    skull.pipe(head,[[i*.023,.061,1.581,.052],[i*.45,.417,1.071,.223],[i*.91,.442,.651,.163],[i*1.101,.621,.166,.066]])
    skull.oval(hot,i*.596,.146,1.162,.207,.057,.059,0,0,i*.466)
    skull.halo(0xff4d02,i*.596,.146,1.172,.463)
    const jaw=skull.joint((b,u)=>b.move(i*.694,-.226,.921,-.19+.211*u.hit,.137*i,i*(.042+.364*u.tell+.111*u.step)))
    jaw.pipe(fang,[[0,0,0,.199],[.174*i,-.393,.35,.211],[.133*i,-.849,.569,.117],[-.31*i,-1.323,.439,.012]],9)
    for(let k=0;k<5;k++)skull.rod(brass,i*(.206+k*.101),.023,.996+.267*cos(k*.24),i*(.159+.11*k),-.297,1.421,.086,.003,6)
  }
  for(let j=0;j<4;j++)skull.rod(plate,0,.641,.721-j*.296,0,1.207,.186-j*.297,.241,.007)
}

export const foundry=[rhino,welder,spinner,mold,bucket,magnet,gantry,centipede]
