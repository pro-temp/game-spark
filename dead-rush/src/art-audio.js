// Render each gesture into the same offline bank as the rest of the game.
// Repeated attacks share one cue instead of allocating a voice per hit.
const tau=Math.PI*2
const sin=t=>Math.sin(t*tau)
const fall=(t,r)=>Math.exp(-t*r)
function bell(t,hz){
  return (sin(t*hz)+.37*sin(t*hz*2.007)+.15*sin(t*hz*3.19))*fall(t,4.3)
}
function kick(t,hz){
  return sin(t*hz+3*(1-fall(t,37)))*fall(t,8)
}
const chime=[146.83,220,293.66,440,587.33,880],scale=[1,1.5,2,2.5,3]
function rise(t,bright){
  let result=0
  for(let j=0;j<(bright?6:4);j++){
    const u=t-j*.054
    if(u>=0)result+=bell(u,chime[j])*.35
  }
  return result+kick(t,bright?61:73)*.78
}
// First phrase and full-build accents, in seconds after the initial cue.
const themes={
  blood:['heart',73,[0,.13,.41,.54,.81,1.54],[1.54]],
  rage:['saw',54,[0,.12,.85,1.58],[1.58]],
  surge:['bell',294,[0,.4,.62,.84,1.06,1.28,1.5,1.72],[2.02]],
  sentry:['motor',112,[0,.24,.68,1.12,1.56,2,2.44],[2.44,2.51,2.59]],
  seeker:['jet',146,[0,.18,.37,.55,.73,.91,1.09],[1.39,1.51,1.63,1.81]],
  hangar:['jet',76,[0,.26,.52,1.08,1.47,2.08],[2.08,2.21,2.34,2.47,2.6]],
  ward:['bronze',103,[0,.27,.63,1.27],[1.72]],
  pulse:['earth',55,[0,.08,.54,1],[1.37]],
  ice:['glass',659,[0,.12,.24,.36,.48,.6,.72,1.78],[1.78]],
  fuse:['earth',74,[0,.52,.7,.88,1.06,1.24],[1.6,1.78,1.96]],
  well:['void',53,[0,.61,1.16,1.67,2.04],[2.04]],
  burn:['fire',66,[0,.32,.64,1.28,1.92,2.28],[2.28]],
  traps:['glass',370,[0,.63,.78,.93,1.08,1.23,1.38],[1.53,1.68,1.83]],
  rampart:['bronze',68,[0,.21,.47,1.2],[1.88]],
  fireline:['fire',110,[0,.23,.67,1.15],[1.15,1.77]],
  lotus:['bell',220,[0,.2,.4,.6,.8,1.15,1.4,2.14],[2.14]],
  elements:['spark',185,[0,.24,.82,1.4],[1.88]],
  hunt:['lock',147,[0,.16,.32,.64],[.88,1.12]],
  dash:['jet',278,[0,.16,.32,.48,.64,.8,.96],[1.21,1.39,1.56,1.74,1.91,2.17]],
  cut:['saw',247,[0,.13,.24,.35,.46,.57,1.46],[1.46]],
  charge:['lock',98,[0,.21,.46,.75,1.63],[1.63]],
  rail:['spark',82,[0,.27,1.08],[1.08]],
  volley:['motor',165,[0,.1,.42,.74,1.06],[1.06,1.38]],
  prism:['glass',440,[0,.19,.32,.45,.58,.71,.84,.97,1.1],[1.19,1.44,1.69,1.94]],
  circuit:['spark',123,[0,.28,.71,1.33,1.9],[1.33,2.23]],
  rhythm:['bell',392,[0,.42,1.08,1.74],[2.1]]
}
function gesture(kind,hz,beats){
  const last=beats.length-1
  return (t,lo,md,hi,air)=>{
    let j=last
    while(t<beats[j])j--
    const u=t-beats[j],p=u*hz,note=hz*scale[j%5]
    const end=j===last,k=kick(u,55),h=fall(u,31),body=fall(u,7)
    const base=kick(t,63)*.58+(end?k*.5:0)
    switch(kind){
      case 'heart':return base+kick(u,49)+body*(.45*lo+.2*md)+.16*sin(p*.51+1.9*sin(t*2.4))*fall(t,1.9)
      case 'saw':return base+body*(.47*hi+.36*md+.66*sin(p+.46*sin(2.51*p)))+.21*lo*h
      case 'bronze':return base+.77*k+.43*bell(u,hz*1.615)+.3*bell(u,hz*3.03)+h*(.62*md+.22*hi)
      case 'glass':return base+.57*bell(u,note)+.33*bell(u,hz*2.17)+h*(.44*air+.29*hi)
      case 'bell':return base+.72*bell(u,note)+.29*bell(u,note*.5)+.11*hi*h
      case 'motor':return base+.65*k+.5*h*(hi+md)+.57*sin(p+1.7*(1-h))*fall(u,18)
      case 'jet':return base+.44*body*(lo+hi)+.19*sin(p+21*u*u)*body+.27*md*h
      case 'earth':return base+k+.87*body*(lo+.42*md)+hi*h*.58
      case 'fire':return base+(lo+.4*md)*fall(u,5)+.43*hi*h+.23*sin(p+lo*.08)*body
      case 'void':return base+.53*sin(t*hz+17*t*t)*fall(t,1.2)+.58*k+.38*lo*body+.16*hi*h
      case 'spark':return base+.69*body*sin(p+.27*sin(p*1.91))+.51*hi*h+.44*md*fall(u,14)
      case 'lock':return base+(j<3?.35*bell(u,note*4)*fall(u,16)+.14*sin(t*hz+121*t*t):k+.7*(lo+md)*body+hi*h*.65)
    }
  }
}
// The closing phrase starts on the simulation step of the finishing blow.
// Interrupting the move before that step also cancels its closing phrase.
export function accentDue(c){
  const t=themes[c.id][3][0]
  return c.prev<t&&c.age>=t
}
function accent(kind,hz,beats){
  const notes=beats.map(t=>t-beats[0])
  const strike=gesture(kind,hz*.75,notes)
  const end=notes[notes.length-1]
  return (t,lo,md,hi,air)=>{
    const body=strike(t,lo,md,hi,air)
    if(t<end)return body
    const u=t-end
    const bass=sin(u*39+1.8*(1-fall(u,22)))*fall(u,4.7)
    const snap=(md+.47*hi)*fall(u,16)+.4*lo*fall(u,5.5)
    const tone=kind==='bell'||kind==='glass' ? .46*bell(u,2*hz)+.36*bell(u,hz*1.5) : 0
    return body+.93*bass+snap+tone
  }
}
export function artSounds(sample){
  sample('awaken',.92,.48,t=>rise(t,false),.24)
  sample('ascended',1.24,.59,(t,lo)=>rise(t,true)+lo*fall(t,6)*.18,.36)
  for(const [id,[kind,hz,beats,ending]] of Object.entries(themes)){
    sample('art-'+id,beats[beats.length-1]+.51,.43,gesture(kind,hz,beats),.26)
    sample('art-end-'+id,ending[ending.length-1]-ending[0]+.76,.5,accent(kind,hz,ending),.34)
  }
}
