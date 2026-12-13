import { art, metal, fire, ramp, pulse, sides, half, tau } from './creature-rig.js'

const rust=metal(0x845337), iron=metal(0x493c39), steel=metal(0x95816c)
const belt=0x342323, band=0xf57522, chalk=0xffce8a, hemp=0x8e643c, pitch=0x140e13
const gold=metal(0xde8b32), lamp=fire(0xff9521), teeth=0xd5bc94
const {sin,cos,abs,max}=Math

function stevedore(r) {
  const coat=art(167,64,264,165),cloth=art(157,167,242,250),leather=art(180,305,245,388,1.07)
  const hips=r.joint((b,u)=>b.move(u.step*.074,1.104+u.bob*.034,-.18*u.lunge,
    .11+u.lunge*.22-.48*u.dead,-.137*u.step,.072*u.step+u.action*.51))
  const body=hips.joint((b,u)=>b.move(0,.08,.04,.177+.066*cos(2*u.p),.33*u.step,-u.step*.14))
  body.loft(coat,[[-.19,.25,.19],[.13,.32,.22],[.46,.417,.31],[.69,.51,.296],[.79,.4,.227],[.84,.21,.15]])
  body.oval(belt,0,.022,0,.345,.105,.254)
  body.box(gold,0,.01,.266,.185,.105,.044)
  const face=body.joint((b,u)=>b.move(.055,.75,.27,-.51-u.lunge*.23-.57*u.dead,-u.step*.14,-.13+.19*sin(u.p*.61)))
  face.loft(art(258,36,310,99,1.76),[[-.16,.109,.104,0,.034],[-.026,.17,.172],[.122,.19,.175],[.258,.14,.146]])
  face.oval(art(264,10,302,40,1.26),0,.234,-.018,.209,.149,.211)
  face.rod(0x40383a,0,.144,-.01,0,.215,-.01,.207,.217,12)
  for(const i of sides){
    face.oval(lamp,i*.075,.082,.159,.03,.018,.018,0,0,i*.19,6)
    face.halo(0xff8c2d,i*.075,.082,.181,.107,.47)
    body.pipe(art(218,29,240,114,1.54),[[i*.122,.024,.204,.047,.027],[i*.209,.349,.288,.06,.027],[i*.276,.694,.237,.058,.031],[i*.27,.805,.051,.06,.031],[i*.272,.681,-.204,.055,.024]],8)
    body.box(gold,i*.193,.284,.309,.116,.089,.027,.024,0,-i*.17)
    body.box(belt,i*.193,.284,.327,.074,.044,.018,.024,0,-i*.17)
    const arm=body.joint((b,u)=>b.move(i*.45,.634,.02,.15+i*u.step*.65-.89*u.lunge,-i*.084,i*(.31+u.dead)))
    arm.loft(art(138,62,183,114,1.2),[[-.55,.107,.111],[-.35,.155,.166],[-.1,.178,.182],[.063,.177,.157],[.166,.084,.103]],9)
    const wrist=arm.joint((b,u)=>b.move(0,-.509,0,-.45-.28*cos(u.p+i)-u.lunge*.26,.15*i,-i*.21))
    wrist.loft(art(318,184,340,244,1.07),[[-.59,.063,.094],[-.411,.094,.124],[-.21,.132,.141],[.047,.102,.109]],9)
    wrist.rod(iron,0,-.355,0,0,-.287,0,.124,.139)
    if(r.fine)for(let j=0;j<4;j++)wrist.pipe(0x98725c,[[.05*i,-.51,(j-2)*.055,.035],[.047*i,-.653,(j-2)*.068,.025],[-.028*i,-.721+j*.016,(j-2)*.064,.012]],5)
    const thigh=hips.joint((b,u)=>b.move(i*.179,0,0,-.23-i*u.step*.68,0,i*.088))
    thigh.loft(cloth,[[-.47,.146,.164],[-.28,.178,.195],[-.094,.194,.201],[.073,.158,.17]],9)
    const shin=thigh.joint((b,u)=>b.move(0,-.465,0,.27+max(0,i*cos(u.p))*.92+.74*u.dead))
    shin.loft(leather,[[-.531,.16,.149],[-.287,.133,.158],[-.11,.18,.191],[.071,.169,.18]],9)
    shin.rod(chalk,0,-.151,0,0,-.089,0,.185,.188)
    const boot=shin.joint((b,u)=>b.move(0,-.512,.05,-.19*max(0,cos(u.p)*i),i*.12))
    boot.oval(leather,0,-.025,.078,.198,.168,.334,0,0,0,9)
    boot.oval(iron,0,-.11,.081,.211,.072,.351,0,0,0,9)
    if(r.fine) {
      boot.oval(iron,0,-.03,.289,.179,.119,.125)
      for(let j=0;j<3;j++)shin.rod(j===1?gold:iron,0,-.22-j*.093,0,0,-.26-j*.093,0,.155,.163)
    }
  }
}

function hanger(r){
  const coat=art(172,97,251,209,1.6),pants=art(186,207,235,287),skin=art(151,59,190,104,1.39)
  const chest=r.joint((b,u)=>{
    const drop=u.stage===1?1:0,stun=u.m.halt>0?1:0
    b.move(.08*sin(u.p),1.44+drop*.19+.113*cos(u.p*2)-stun*.68,0,
      -.28*drop+.14-u.lunge*.11+stun*.85,.31*sin(u.p*.82),-.18-.18*sin(u.p*.62))
  })
  chest.loft(coat,[[-.344,.215,.161],[-.232,.247,.17],[.078,.192,.16],[.348,.3,.179],[.488,.251,.137]])
  chest.box(band,0,.119,.176,.052,.657,.034,0,0,.47)
  chest.oval(iron,0,-.124,0,.264,.061,.208)
  chest.oval(skin,-.089,.591,.067,.153,.204,.177,-.29,0,.36)
  chest.oval(0x37231f,-.12,.68,-.009,.177,.146,.135,-.32,0,.26,8)
  for(let k=0;k<(r.fine?8:3);k++){
    const j=k*.51
    chest.pipe(k%2?0x40302c:0x694235,[[-.116+.08*sin(j),.701,.027+.11*cos(j),.061],[-.34,.55+.092*sin(j),-.098+.14*cos(j),.061],[-.52-.19*cos(j),.38+.11*sin(j),-.3+.092*cos(j),.004]],5)
  }
  const cable=r.joint((b,u)=>{
    const length=u.stage===1?7.8:0
    b.move(.29+.08*sin(u.p),2.3,0,-.36,0,-.11,.127*length,length,.127*length)
  })
  cable.rod(hemp,0,0,0,0,1,0,.032)
  const tail=chest.joint((b,u)=>b.move(.314,.81,.081,-.11+.46*sin(u.p*.51),0,-.08+.26*sin(u.p*.73),u.stage===2?.53:1))
  tail.pipe(hemp,[[0,0,0,.03],[.054,-.61,-.046,.04],[.045,-1.48,.012,.03],[-.13,-2.28,-.15,.027]])
  for(const i of sides){
    const grip=chest.joint((b,u)=>b.move(i*.253,.387,0,.44,0,u.stage===2?Math.PI+.79*i*u.step-.74*u.lunge:i*(.11+1.68*u.dead)-.43))
    grip.rod(coat,0,0,0,0,.293,0,.102,.086)
    grip.rod(coat,0,.293,0,-i*.249,.684,-.147,.104,.083)
    grip.oval(0x886756,-i*.248,.663,-.143,.097,.124,.092,0,0,0,7)
    const thigh=chest.joint((b,u)=>b.move(i*.137,-.272,0,-.61-i*(u.stage===1?.535:.81)*sin(u.p+.75),i*.18,i*.226))
    thigh.rod(pants,0,0,0,0,-.5,0,.143,.126)
    thigh.rod(band,0,-.207,0,0,-.265,0,.15)
    const boot=thigh.joint((b,u)=>b.move(0,-.467,0,.59+.38*i*cos(u.p*.87),0,-i*.25))
    boot.rod(pants,0,.018,0,0,-.504,0,.125,.083)
    boot.oval(iron,0,-.504,.059,.122,.156,.2,0,.165*i,0,7)
    if(r.fine)chest.ring(hemp,i*.226,-.273,-.119,.086,.337,.024,0,.96*i,-i*.19,14)
  }
}

function wheel(r) {
  const hoop=r.joint((b,u)=>b.move(0,u.m.armor?.977:.48,.008,
    .047*cos(u.p)+.57*u.dead,u.turn*(u.stage===1?.63:.22),u.m.armor?-u.p*.76-1.93*u.dead:-1.7-.46*u.bob))
  const donut=hoop.joint((b,u)=>b.move(0,0,0,u.m.armor?0:1.19,0,0,u.m.armor?1:.68))
  donut.ring(art(44,25,387,376,1.54),0,0,0,.71,.71,.272,0,0,0,42)
  for(let j=0;j<4;j++){
    const a=tau*j/4+.49,x=.71*cos(a),y=.71*sin(a)
    donut.ring(art(87,78,126,117,1.22),x,y,0,.269,.269,.057,half,a,0,14)
    if(r.fine)donut.ring(hemp,.71*cos(a+.26),.71*sin(a+.26),0,.274,.274,.023,half,a+.26,0,16)
  }
  hoop.oval(art(164,184,246,253),0,-.084,0,.337,.423,.261,0,0,-.32)
  hoop.oval(art(248,125,282,191,1.68),.1,.182,.153,.182,.235,.166,-.27,0,-.24)
  hoop.rod(hemp,-.429,-.273,.213,.423,-.029,.271,.026)
  for(const i of sides){
    const arm=hoop.joint((b,u)=>b.move(i*.24,-.023,.041,0,-.22*i,i*(.14+.232*sin(u.p*1.1)+u.dead*.94)))
    arm.rod(art(45,142,95,199),0,0,0,i*.855,.047,.146,.141,.082)
    arm.oval(0x8f6a57,i*.905,.06,.16,.115,.124,.084,0,0,0,8)
    if(r.fine)for(let k=0;k<4;k++)arm.rod(0xad7961,i*.965,.11-k*.045,.167,i*(1.083+.064*sin(k)),.148-k*.08,.239,.029,.016,5)
  }
}

function crab(r) {
  const shell=art(98,157,266,266,1.56,.51),leg=art(134,241,176,302,1.53,.46)
  const trunk=r.joint((b,u)=>b.move(.093*sin(u.p*1.38),.764+.09*abs(cos(u.p*1.62)),0,-.059,.19*u.step,u.turn*.078))
  trunk.oval(shell,0,0,0,.708,.38,.659)
  for(const i of sides){
    trunk.rod(iron,i*.19,.03,.435,i*.384,.208,.599,.045)
    trunk.oval(lamp,i*.394,.217,.601,.059,.052,.049,0,0,0,7)
    for(let k=0;k<3;k++){
      const limb=trunk.joint((b,u)=>{
        const p=u.p*1.59+k*2.094+i
        b.move(i*.456,-.055,(1-k)*.358,.14*sin(p),i*(.51*(k-1)+.198*cos(p)),i*(.27+.356*max(0,sin(p))+u.dead*.92))
      })
      limb.pipe(leg,[[0,0,0,.114],[i*.341,.023,.025,.095],[i*.517,-.233,.051,.075],[i*.696,-1.02,.117,.018]],6)
      if(r.fine)limb.oval(rust,i*.365,.015,.029,.117,.09,.095,0,0,0,6)
    }
    if(r.fine)for(let j=0;j<3;j++)trunk.ring(iron,i*.137*j,.015,-.04,.378,.62,.031,half,half,.157*i*j,19)
  }
  const claw=trunk.joint((b,u)=>{
    const switchSide=u.action>0?1-2*ramp((u.action-.13)/.36):1
    b.move(.12*u.turn,.183,.193,-.112+.386*u.lunge,.05,-u.turn*switchSide*(.84+u.action*.43),u.m.armor?1:.59)
  })
  claw.rod(rust,0,0,0,0,.846,0,.178,.128)
  claw.rod(iron,.133,0,-.043,.16,.861,-.11,.06)
  const pinch=claw.joint((b,u)=>b.move(0,.842,0,.021,1.05*u.turn,u.turn*.63))
  pinch.oval(iron,0,.035,0,.227,.214,.237,0,0,0,8)
  for(const i of sides){
    const jaw=pinch.joint((b,u)=>b.move(0,.074,.099,-i*(.27+.166*cos(u.p*1.8)+u.action*.47)))
    jaw.pipe(i===1?art(319,33,416,91,1.7):rust,[[0,0,0,.175],[0,.073*i,.383,.137],[0,-.135*i,.669,.022]],7)
    if(r.fine)for(let k=0;k<3;k++)jaw.rod(steel,0,0,.171+k*.118,0,-.141*i,.189+k*.118,.047,.009,5)
  }
}

function pelican(r) {
  const breast=art(127,108,247,263,1.2),quill=art(34,46,92,152,1.27)
  const trunk=r.joint((b,u)=>b.move(0,.17,0,-.07+.18*u.step+.67*u.lunge,-.39+.22*cos(u.p*.58),.08*u.step))
  trunk.oval(breast,0,0,0,.323,.361,.69,-.19)
  for(const i of sides) {
    const wing=trunk.joint((b,u)=>b.move(.213*i,.176,-.011,0,i*.11,i*(.36+.79*sin(u.p*1.19)+u.dead*1.4)))
    wing.oval(breast,.359*i,0,0,.492,.107,.32,.26,-.13*i,0,10)
    const wrist=wing.joint((b,u)=>b.move(.683*i,.019,0,.13,.17*i,i*(-.54+.74*sin(u.p*1.19-.83))))
    const count=r.fine?9:5
    for(let j=0;j<count;j++){
      const f=j/(count-1)
      wrist.pipe(j%3?quill:breast,[[.03*i,0,.17-f*.31,.077,.159],
        [i*(.49-.361*f),-.098,.169-.72*f,.072,.146],[i*(1.15-f*.99),-.378,-.12-.67*f,.009,.031]],6)
    }
    trunk.pipe(rust,[[i*.116,-.17,-.22,.057],[i*.167,-.508,-.37,.028],[i*.21,-.569,-.598,.112,.032]],6)
    trunk.oval(quill,i*.091,-.22,-.627,.128,.092,.49,.4,i*.2)
  }
  const neck=trunk.joint((b,u)=>b.move(0,.112,.332,-.2+.19*cos(u.p*1.4)+u.lunge*.55,-.34,0))
  neck.pipe(breast,[[0,0,0,.229],[0,.345,.053,.153],[0,.738,.041,.147],[0,.808,.213,.178]],10)
  neck.oval(art(216,36,278,84),0,.827,.187,.194,.19,.253)
  for(const i of sides)neck.oval(lamp,i*.156,.875,.282,.035)
  neck.pipe(rust,[[0,.847,.249,.164,.119],[0,.705,.892,.121,.067],[0,.595,1.044,.024]])
  neck.rod(rust,0,.74,.322,0,.125,.74,.144,.067)
  for(let j=0;j<4;j++)neck.rod(iron,0,.709,.591+.119*j,0,.226+.064*j,.639+.056*j,.017)
  const light=neck.joint((b,u)=>b.move(0,.526,.737).light(u.action?.51+1.88*pulse(u.action% .8,.31,.26):.57))
  light.oval(fire(0xff3209),0,0,0,.162,.183,.155)
  light.halo(0xff2909,-.081,0,.105,.53,1.81)
}

function diver(r){
  const cloth=art(94,145,181,265,1.22),bronze=art(108,28,177,94,1.22,.74)
  const body=r.joint((b,u)=>b.move(-.09*u.step,1.16+.056*cos(2*u.p),0,.16-.26*u.action,-.12*u.step,.13*cos(u.p)))
  body.loft(cloth,[[-.284,.256,.197],[.13,.36,.224],[.59,.414,.282],[.785,.376,.218],[.819,.231,.239]],12,.11)
  body.rod(rust,0,.659,0,0,.834,0,.446,.314,12)
  const helmet=body.joint((b,u)=>b.move(-.086,.966+.183*u.dead,.195-.169*u.dead,-.41,-.26*sin(u.p*.49)+u.dead))
  helmet.oval(bronze,0,0,0,.378,.379,.352)
  helmet.rod(gold,0,.306,0,0,.393,0,.175,.154,11)
  helmet.oval(pitch,0,0,.302,.238,.246,.058)
  helmet.ring(gold,0,0,.31,.229,.226,.034)
  helmet.ring(steel,0,0,.327,.186,.183,.015)
  helmet.oval(0x916037,-.097,.109,.361,.057,.028,.02)
  for(const i of sides){
    helmet.rod(iron,.303*i,0,0,.415*i,0,0,.146)
    body.rod(hemp,i*.314,.686,.218,-i*.263,-.041,.24,.049)
    const leg=body.joint((b,u)=>b.move(.196*i,-.113,0,-.292+.626*u.step*i,0,.16*i))
    leg.rod(cloth,0,.047,0,0,-.52,0,.207,.153)
    const boot=leg.joint((b,u)=>b.move(0,-.52,0,.265+.66*max(0,-cos(u.p)*i)))
    boot.rod(cloth,0,.08,0,0,-.396,0,.193,.131)
    boot.oval(iron,0,-.407,.056,.172,.163,.264,0,.15*i)
    const arm=body.joint((b,u)=>b.move(i*.412,.581,0,i===1?.23-.767*u.action:-.8-.61*u.step-u.lunge,0,i*.22))
    arm.oval(bronze,0,0,0,.204,.244,.197)
    arm.pipe(cloth,[[0,0,0,.177],[0,-.437,0,.136],[0,-.72,.14,.167],[0,-.883,.216,.101]])
    arm.oval(rust,0,-.94,.252,.137,.162,.166)
    if(r.fine)for(let k=0;k<4;k++){
      const j=k-1.5
      arm.rod(iron,0,-1,.26+j*.057,-.075*i,-1.187+.043*abs(j),.295+j*.061,.029,.008,5)
      body.pipe(0x50512a,[[i*.284,.433,j*.113,.046],[i*.372,-.269,j*.127,.061],[i*(.33+.066*j),-.761+.086*k,j*.158,.007]],5)
    }
  }
  // Chain and anchor share an endpoint. The throw follows the marked outer lane.
  function reach(u){
    return u.action?ramp((1.3-u.action)*4.6)*ramp(u.action*3.2):0
  }
  const chain=r.joint((b,u)=>{
    const f=reach(u)
    b.span(.617,.82,.01,f?.97+f*(u.m.target-u.m.x-1):.97,.135,-.493+f*4.1)
  })
  chain.rod(iron,0,0,0,0,1,0,.035)
  if(r.fine)for(let j=0;j<9;j++)chain.ring(steel,0,j*.114,0,.053,.076,.016,0,j*half,0,10)
  const anchor=r.joint((b,u)=>{
    const f=reach(u)
    b.move(f?.97+f*(u.m.target-u.m.x-1):.97,.181,-.49+f*4.1,-.91-1.54*f,.19,0)
  })
  anchor.rod(iron,0,0,0,0,.81,0,.084,.055)
  anchor.ring(iron,0,.844,0,.117,.117,.036)
  for(const i of sides)anchor.pipe(steel,[[0,0,0,.081],[i*.256,.074,0,.071],[i*.38,.223,0,.118],[i*.347,.426,0,.008]])
}

function wrecker(r) {
  const tire=art(214,296,272,395,1.21),yellow=art(210,159,248,196,1.31,.39)
  const hood=art(61,122,182,157,1.19,.48),gum=art(56,173,182,209,1.09),glass=art(118,90,219,124,1.19,.68)
  const truck=r.joint((b,u)=>{
    const tow=u.towLeft||u.towRight ? .244*sin(7*u.beat)+.561 : 0
    b.move(u.side*(u.hit*1.1-u.open*.4),1.023+.048*sin(u.p*9)+.413*u.open,-.67+u.hit*2.22,
      -.06*u.tell+.091*u.hit,-.223-.21*tow+.49*u.side*u.tell,u.open*1.23+.052*sin(u.p*2)+u.dead*.94)
  })
  truck.box(iron,0,0,-.628,3.83,.52,5.02)
  truck.box(yellow,0,.426,-1.7,3.88,.661,3.05)
  truck.box(hood,0,1.214,-.036,3.57,2.12,2.12)
  truck.box(glass,0,2.76,.199,3.324,1.174,1.438,-.13)
  truck.box(yellow,0,3.363,.11,3.587,.167,1.89,-.041)
  truck.box(iron,0,2.767,.936,.085,1.18,.104,-.13)
  for(let k=-3;k<=3;k++)truck.rod(iron,.473*k,3.47,-.634,.473*k,3.47,.696,.023)
  truck.box(iron,0,3.471,-.087,3.393,.089,.126)
  truck.box(iron,0,3.411,.863,3.512,.078,.137)
  truck.oval(pitch,0,1.203,1.23,1.914,1.203,.632)
  const jaws=truck.joint((b,u)=>b.move(0,1.969,1.176,-.106-u.tell*.21+u.hit*.32))
  jaws.box(hood,0,.154,.367,3.816,.594,1.096)
  jaws.oval(gum,0,-.177,.679,1.758,.264,.449)
  const lower=truck.joint((b,u)=>b.move(0,.231,.819,.139-.19*u.step-.233*u.tell+.468*u.hit))
  lower.box(0xa16b23,0,0,.911,3.897,.419,.546)
  lower.oval(gum,0,.156,1.071,1.778,.168,.351)
  for(let k=-6;k<=6;k++){
    const x=k*.245,f=abs(k/6)
    jaws.pipe(k%2?teeth:0xb3977c,[[x,-.169-.153*f,.861,.16],[x*.97,-.397-.163*f,1.058,.124],
      [x*.91,-.891+.188*f+.114*sin(43*k),1.047,.011]],7)
    lower.rod(teeth,x,.144,1.239,x*.905,.694-.117*f+.047*sin(k*35),1.354,.139,.008,7)
    lower.box(iron,x*1.19,-.019,1.192,.116,.358,.019,0,0,.48)
    lower.oval(steel,x*1.19,.072,1.206,.033,.036,.023,0,0,0,7)
    jaws.rod(rust,x,.31,.889,x,.31,.941,.038,.039,6)
  }
  for(const i of sides){
    truck.box(yellow,i*1.639,2.746,.923,.094,1.17,.11,-.13)
    truck.rod(iron,i*.185,2.411,1.021,i*1.146,2.749,.96,.033)
    truck.rod(pitch,i*.781,2.682,.963,i*1.421,2.791,.968,.036)
    truck.pipe(iron,[[i*1.671,2.893,.311,.047],[i*2.02,2.941,.241,.046],[i*2.067,2.413,.357,.037]])
    truck.box(steel,i*2.058,2.577,.299,.214,.369,.138,0,.37*i)
    truck.rod(iron,1.838*i,1.219,-.761,1.813*i,3.466,-.74,.106)
    truck.rod(pitch,1.813*i,3.401,-.74,1.813*i,3.507,-.74,.127)
    jaws.rod(iron,i*1.735,.381,.981,i*1.089,.311,.996,.089)
    jaws.oval(iron,i*1.231,.197,.918,.221,.214,.135)
    jaws.oval(lamp,i*1.231,.196,1.034,.067,.061,.035)
    jaws.rod(iron,i*1.027,.091,.967,i*1.499,.311,.983,.078)
    for(let k=0;k<4;k++){
      const x=i*(1.826-.082*k)
      jaws.pipe(k%2?gum:iron,[[x,.039,.816,.035],[x-i*.02,-.516,.783,.063],[x-i*.061,-1.061+.113*k,.763,.014]],5)
    }
    truck.box(iron,i*1.533,.838,-1.98,.56,.675,2.192)
    for(let k=0;k<3;k++){
      const wheel=truck.joint((b,u)=>b.move(i*1.778,-.16,.773-k*1.672,u.p+4*u.hit))
      wheel.rod(0x221d22,-.35,0,0,.347,0,0,.838,.838,19)
      wheel.rod(iron,i*.292,0,0,i*.422,0,0,.474,.429,12)
      wheel.ring(gold,.423*i,0,0,.337,.337,.043,0,half,0,18)
      for(let j=0;j<14;j++){
        const a=j*tau/14
        wheel.box(tire,0,.801*cos(a),.801*sin(a),.694,.137,.271,a)
      }
    }
    jaws.oval(iron,i*1.705,.029,.944,.432,.391,.397)
    const headlights=jaws.joint((b,u)=>b.move(i*1.735,.069,1.154).light(.55+(u.side===i?1.41*u.tell:0)+.37*cos(u.p*5+i)))
    headlights.oval(art(201,153,222,175,1.43,.54,.78),0,0,0,.273,.251,.214)
    headlights.ring(steel,0,0,.112,.247,.247,.052)
    headlights.halo(0xff9128,0,0,.243,.864,1.41)
    for(let k=0;k<5;k++)truck.box(rust,i*1.95,.763,-1.185-k*.418,.17,.734,.233)
    const lampPost=truck.joint((b,u)=>b.move(i*1.161,3.526,.531).light(1+i*.84*sin(11*u.t)))
    lampPost.oval(lamp,0,0,0,.145,.212,.143)
    lampPost.halo(0xff890a,0,.082,.074,.77)
    const tow=truck.joint((b,u)=>b.move(i*1.54,1.44,-1.56,-.27+.35*u.tell,.21*i,-i*(.37+u.dead)))
    tow.rod(yellow,0,0,0,0,2.938,.51,.187,.141)
    tow.rod(iron,0,0,-.36,0,2.94,.522,.112)
    tow.rod(iron,-.261,2.891,.515,.261,2.891,.515,.261)
    const cable=tow.joint((b,u)=>b.move(.123*i,2.879,.533,-.16+.34*sin(u.p),0,i*.338+.244*cos(u.p)))
    cable.rod(iron,0,0,0,0,-1.72,0,.036)
    for(let j=0;j<5;j++)tow.rod(j%2?gold:iron,-.329+.124*j,2.88,.509,-.206+.124*j,2.88,.509,.276)
    cable.ring(steel,0,-1.873,0,.194,.238,.061,0,0,half,19,4.88)
    const rope=r.joint((b,u)=>{
      const n=i===1?u.towRight:u.towLeft
      if(n)b.span(1.47*i,1.47,.97,(n.x-u.m.x)/u.width,.817,(u.m.s-n.s)/u.depth)
      else b.move(0,0,0,0,0,0,0)
    })
    rope.rod(lamp,0,0,0,0,1,0,.039)
  }
}

function pylon(r) {
  const rock=art(79,195,163,326,1.32),granite=art(63,227,147,365,1.06)
  const girder=art(170,74,209,227,1.08,.55),concrete=art(153,151,237,229,1.33)
  const chest=r.joint((b,u)=>b.move(u.side*u.tell*.44,2.69+.136*u.step-.71*u.open-u.hit*.49,.05,
    .041+.19*u.open+.56*u.hit+.344*u.dead,-.193*u.step,-u.side*(.152*u.tell+.194*u.open)))
  chest.loft(concrete,[[-1.169,.828,.855,0,-.72],[-.644,1.42,1.241,0,-.483],[.413,1.889,1.278],[1.184,2.155,1.14],[1.647,1.651,.962]],19,.13)
  const core=chest.joint((b,u)=>b.move(0,-.033,1.067,-.29,0,.115,.46+u.open*.83,1,1).light(.29+u.open))
  core.pipe(lamp,[[.18,-.677,0,.068],[-.137,-.191,.122,.211],[.134,.16,.185,.107],[-.28,.59,.023,.039]])
  core.halo(0xff7721,0,.042,.133,1.05,.86)
  const skull=chest.joint((b,u)=>b.move(.05,1.036,1.116,-.3-.261*u.tell+.2*u.hit,.09*u.step,.083))
  skull.oval(art(250,91,342,191,1.29),0,.234,-.137,.877,.817,.867)
  skull.loft(art(244,102,319,159,1.25),[[-.098,.561,.552,0,.34],[.275,.77,.624,0,.22],[.59,.634,.537,0,.056],[.833,.42,.47]],16,.071)
  const jaw=skull.joint((b,u)=>b.move(0,-.144,.135,.312-.132*u.step+.284*u.tell))
  jaw.oval(granite,0,-.241,.429,.614,.276,.454)
  skull.oval(pitch,0,-.15,.687,.511,.428,.23)
  skull.oval(granite,0,.241,.791,.217,.102,.161,-.17)
  skull.rod(rock,0,.481,.74,0,.146,.859,.079,.163,7)
  for(let k=-3;k<=3;k++){
    const x=k*.117
    skull.rod(teeth,x,.023,.885,x*.9,-.145+.043*cos(k),.943,.062,.008)
    jaw.rod(teeth,x,-.177,.829,x*.92,-.048,.946,.047,.011)
  }
  for(const i of sides){
    skull.oval(pitch,i*.103,.197,.932,.043,.031,.021,0,0,i*.361)
    skull.oval(pitch,i*.352,.339,.748,.163,.071,.062,0,0,i*.289)
    skull.oval(lamp,i*.35,.329,.812,.077,.036,.026,0,0,.24*i)
    skull.pipe(granite,[[.039*i,.329,.823,.087],[.473*i,.509,.651,.16],[.727*i,.523,.327,.121]],7)
    skull.pipe(rock,[[i*.669,.296,.411,.182],[i*.538,-.069,.629,.13],[i*.43,-.548,.613,.093]],9)
    skull.rod(teeth,.397*i,-.04,.797,.317*i,-.286,.946,.068,.008,5)
    for(let k=0;k<4;k++){
      const x=i*(.441-.126*k)
      jaw.rod(k%2?iron:granite,x,-.298,.746,x*1.09,-.77+.092*cos(64*k),.662,.091,.007,6)
    }
    skull.halo(0xff9021,i*.35,.33,.82,.339)
    chest.rod(granite,i*.867,-.646,-.71,i*1.35,-2.468,-1.073,.654,.513)
    chest.oval(rock,i*1.41,-2.371,-.826,.701,.54,.73)
    const tower=chest.joint((b,u)=>b.move(i*1.211,1.16,.095,-.112,0,i*(.046+u.dead)))
    for(const z of [-.636,.53]){
      tower.box(girder,0,0,z,.261,4.267,.343)
      for(let k=0;k<3;k++)tower.box(rust,0,.012+k*.981,z,.306,.126,.374)
    }
    tower.box(rust,0,1.797,0,.283,.216,1.314)
    tower.box(girder,-i*.599,1.798,.547,1.247,.327,.288)
    tower.box(girder,1.367*i,.012,-.169,2.971,.247,1.018,0,0,-.213*i)
    for(let k=0;k<5;k++){
      const x=(1.04+.411*k)*i
      tower.rod(iron,0,1.927,.436,x,.103-.099*k,.136,.037)
      tower.box(rust,x,.133-.102*k,.079,.079,.441,.097,0,0,-.211*i)
      tower.box(chalk,x,.193-.105*k,-.183,.227,.035,.101,0,0,-.213*i)
    }
    for(let k=0;k<3;k++)tower.box(iron,0,-.412+k*.696,-.021,.093,.093,1.241,k%2?.591:-.591)
    tower.rod(rust,0,2.084,.532,0,2.61,.532,.047)
    const flag=tower.joint((b,u)=>b.move(0,2.536,.532,0,i*.41*u.step,-.17*i,.68+(i===u.side?.65*u.tell:0)))
    flag.surface(band,4,1,(a,f)=>[i*a*.896,(f-1)*(.348-.254*a),.074*sin(a*8)],false)
    const drum=chest.joint((b,u)=>b.move(1.946*i,.996,.434,u.p+u.tell*(u.side===i?12:1),0,0).light(.267+(u.side===i?u.tell:0)))
    drum.rod(iron,-.588,0,0,.574,0,0,.765,.765,20)
    for(let j=-2;j<=2;j++){
      drum.ring(j%2?gold:rust,.253*j,0,0,.807,.807,.083,0,half,0,22)
      if(j!==2)drum.ring(lamp,.253*j+.125,0,0,.778,.778,.058,0,half,0,22)
    }
    drum.box(steel,0,.802,.143,1.287,.17,.138)
    for(let k=0;k<8;k++)drum.rod(rust,.615*i,0,0,.621*i,.731*cos(k*tau/8),.731*sin(k*tau/8),.071)
    drum.halo(0xff7d1a,0,0,.875,1.53)
    const arm=chest.joint((b,u)=>{
      const active=u.side===i||u.stage===2&&u.beat>2.89
      b.move(i*1.96,.311,.067,-.32+i*u.step*.247-(active?1.275*u.tell-.63*u.hit:0),.12*i,i*(.381+.17*u.open))
    })
    arm.pipe(rock,[[0,.318,0,.51],[0,-.129,0,.74],[0,-1.124,.198,.536],[0,-1.433,.327,.572]],13)
    const wrist=arm.joint((b,u)=>b.move(0,-1.309,.321,-.284-u.hit*.31,0,-i*.346))
    wrist.pipe(rock,[[0,.237,0,.566],[0,-.365,0,.716],[0,-1.23,.044,.544],[0,-1.45,.15,.687]],12)
    for(let j=0;j<12;j++){
      const k=j%4,a=k*1.65+(j>>2)*.37
      wrist.oval(j%2?granite:rock,.517*sin(a),-.38*(j>>2)-.27,.567*cos(a),.286,.472,.271,.16,a,.243*sin(j),7)
    }
    for(let j=-1;j<3;j++)wrist.pipe(granite,[[(j-.5)*.29,-1.23,.16,.194],[(j-.5)*.369,-1.509,.488,.223],[(j-.5)*.37,-1.83,.431,.173],[(j-.5)*.306,-1.91,.225,.118]],8)
  }
}

export const dock=[stevedore,hanger,wheel,crab,pelican,diver,wrecker,pylon]
