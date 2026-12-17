import { Matrix4 } from 'three'
import { Shapes, pose } from './shapes.js'
import { sides, TAU, clamp } from './harbor.js'

const tar=0x231e24, rust=0x874931, steel=0x635e58, slate=0x485361, gun=0x232b31, edge=0xbab5a5
const wound=0x7f2b27, meat=0x9e5442, tusk=0xe1c491, amber=0xff9934, red=0xeb4024
const spore=0xbace4e, acid=0xe5ff63, cold=0x82eaff, violet=0x9868e4, glowing=0x58f8ad
const frame=new Matrix4(),joint=new Matrix4()

export const livery={
  mule:0x996326,sapper:0x555847,phase:0x473667,carrion:0xa24035,glider:0x436577,
  runner:0xac582a,ram:0xb74222,heavy:0x745035,shield:0x41536b,demolition:0xc45626,spitter:0x839738,
  surgeon:0xe0e4d3,hive:0x744851,sniper:0x545939,leaper:0x482f31,howler:0xa35c21,warden:0x504685
}

function harness(m,coat) {
  m.loft(coat,[
    [0.108,0.163,0.131,0,tar],[0.163,0.187,0.149],[0.324,0.181,0.151],
    [0.434,0.218,0.169],[0.552,0.204,0.147],[0.581,0.109,0.104,0,gun]
  ],9,0.025)
  for(const s of sides){
    m.rod(gun,0.067*s,0.147,0.139,s*0.143,0.534,0.107,0.032,1.21,5)
    m.rod(gun,s*0.143,0.53,0.119,s*0.149,0.573,-0.113,0.042,1,5)
    m.box(steel,s*0.124,0.471,0.133,0.067,0.048,0.027,0,s*0.44,-0.178*s)
    m.box(tar,s*0.137,0.24,0.126,0.092,0.143,0.083,0,s*0.646)
    m.box(coat,s*0.14,0.284,0.14,0.089,0.049,0.07,0,s*0.646)
  }
}

function mask(m,coat,light) {
  m.loft(coat,[
    [-0.031,0.109,0.127,-0.017,gun],[0.032,0.117,0.144,-0.013],
    [0.112,0.105,0.125,-0.019],[0.147,0.065,0.084,-0.019],
    [0.156,0.044,0.054,-0.018,steel]
  ],10)
  m.box(tar,0,0.007,0.104,0.182,0.078,0.063,-0.153)
  m.box(light,0,0.001,0.139,0.144,0.028,0.012,-0.153)
  for(const s of sides) {
    m.tube(gun,s*0.099,-0.014,-0.016,0.063,0.049,1,10,0,0,Math.PI/2)
    m.rod(steel,s*0.039,-0.061,0.072,s*0.101,-0.079,0.131,0.043)
    m.rod(tar,s*0.094,-0.078,0.121,s*0.112,-0.085,0.142,0.033)
  }
}

function carapace(m,x,y,z,w,h,d,hue) {
  m.rock(hue,x,y,z,w,h,d)
  m.rod(tusk,x,y+h*0.158,z,x*1.23,y+h*0.623,z-0.089,w*0.195,0.084,5)
}

function kitOf(type) {
  const coat=livery[type],body=new Shapes(),head=new Shapes(),hands=new Shapes()
  if(type==='runner'){
    body.rod(0xc3ae7b,0.117,0.192,0.099,-0.126,0.548,0.118,0.042,0.874,5)
    for (const s of sides) head.rod(wound,s*0.082,0.034,0.074,s*0.041,0.117,-0.192,0.021,0.472)
    return {body,head,hands}
  }
  if(type!=='hive' && type!=='leaper' && type!=='spitter')harness(body,coat)
  switch(type){
    case 'shield': case 'heavy': case 'ram':{
      const ram=type==='ram'
      mask(head,coat,ram?amber:red)
      for(const s of sides){
        body.rock(gun,s*0.239,0.533,0,0.278,0.244,0.371)
        body.rock(coat,s*0.25,0.593,0,0.282,0.169,0.354)
        body.box(amber,s*0.253,0.611,0.143,0.132,0.039,0.033,0,0,-s*0.259)
        if(ram){
          head.rod(steel,0.094*s,0.083,-0.036,s*0.218,0.143,0.018,0.071,0.72)
          head.rod(tusk,s*0.218,0.143,0.018,s*0.244,0.174,0.231,0.053,0.071)
          for(let i=0;i<3;i++)body.rod(tusk,s*(0.178+i*0.076),0.636,0,s*(0.208+i*0.09),0.761,0.158,0.041,0.08,5)
        }
      }
      for(let j=0;j<4;j++)body.box(j===0?steel:gun,0,0.461-j*0.068,0.17,0.246-j*0.03,0.061,0.042,0.224)
      if(type==='shield'){
        // The shield is a separate piece, shed at the exact armour break.
        hands.shell(0x263644,0,-0.024,0,0.729,1.282,0.088)
        hands.box(steel,0,0.443,0.04,0.611,0.162,0.025)
        hands.box(gun,0,0.447,0.061,0.559,0.119,0.026)
        hands.box(0x61baba,0,0.466,0.078,0.445,0.023,0.014)
        hands.box(steel,0,-0.539,0.048,0.677,0.147,0.036)
        for(const s of sides){
          hands.box(slate,s*0.362,-0.06,-0.054,0.162,1.137,0.099,0,s*0.591)
          hands.box(edge,s*0.406,-0.066,-0.032,0.032,1.083,0.041,0,s*0.591)
          for(let j=0;j<4;j++)hands.box(j?steel:amber,s*0.167,0.136-j*0.123,0.054,0.296,0.061,0.025,0,0,s*0.381)
        }
        for(let i=-2;i<=2;i++)hands.box(amber,i*0.114,-0.542,0.068,0.053,0.138,0.017,0,0,-0.56)
      }
      break
    }
    case 'surgeon': case 'demolition':{
      const med=type==='surgeon', liquid=med?glowing:0xd63e21
      mask(head,med?0xdad5c7:gun,med?glowing:amber)
      body.box(steel,0,0.431,-0.18,0.364,0.531,0.16)
      for(const s of sides){
        body.at(0.164*s,0.426,-0.231,0,-0.127,-0.12*s)
        body.tube(liquid,0,0,0,0.133,0.497,1,10)
        for(const y of [-0.24,0.246]){
          body.rock(steel,0,y,0,0.268,0.137,0.267)
          body.tube(gun,0,y*0.715,0,0.142,0.052,1,10)
        }
        body.tube(edge,0,0.316,0,0.065,0.077)
        body.tube(liquid,0,0.366,0,0.083,0.058)
        body.rod(gun,0,0.339,0,0.089*s,0.299,0.264,0.024)
        body.rod(gun,0.089*s,0.299,0.264,-s*0.043,0.079,0.383,0.026)
      }
      body.at(0,0,0)
      if(med){
        body.box(gun,0,0.399,0.158,0.183,0.188,0.052)
        body.box(glowing,0,0.397,0.194,0.052,0.157,0.023)
        body.box(glowing,0,0.397,0.194,0.15,0.052,0.023)
        body.rod(edge,0.153,0.523,-0.262,0.184,1.029,-0.242,0.012)
        body.rod(edge,0.184,1.027,-0.242,0.31,1.027,-0.242,0.012)
        body.shell(glowing,0.288,0.917,-0.244,0.092,0.156,0.066)
      } else {
        for(let j=-2;j<=2;j++)body.tube(j%2?red:amber,j*0.057,0.344,0.16,0.033,0.291,1,7)
        for(const y of [0.267,0.413]) body.box(gun,0,y,0.183,0.311,0.034,0.046)
        body.box(red,0,0.361,0.203,0.106,0.054,0.027)
      }
      break
    }
    case 'mule':{
      mask(head,0xf3c566,amber)
      body.shell(gun,0,0.443,-0.237,0.59,0.701,0.386)
      body.shell(0xba6e29,0,0.494,-0.298,0.566,0.613,0.338)
      for(const s of sides){
        body.rod(steel,0.236*s,0.102,-0.353,0.236*s,0.832,-0.353,0.037)
        body.rod(amber,s*0.137,0.183,0.122,s*0.16,0.566,0.117,0.048)
        body.rock(0xedac45,s*0.214,0.55,0,0.226,0.216,0.323)
        for(let j=0;j<4;j++){
          body.box(j%2?0xe18e22:0xffc14c,0.137*s,0.274+j*0.137,-0.476,0.226,0.106,0.176)
          body.box(0xffd540,0.222*s,0.844,-0.247+j*0.032,0.146,0.048,0.103,0,0,s*0.137)
        }
      }
      body.tube(0xf1af31,0,0.388,0.189,0.131,0.047,1,12,Math.PI/2)
      body.tube(0xffd462,0,0.388,0.227,0.098,0.036,1,12,Math.PI/2)
      body.box(rust,0,0.389,0.249,0.083,0.082,0.016,0,0,Math.PI/4)
      break
    }
    case 'sapper':{
      mask(head,0x514b36,red)
      for(const s of sides){
        body.shell(steel,s*0.132,0.459,-0.154,0.226,0.436,0.201)
        for(let j=0;j<3;j++){
          const x=s*0.236,y=0.256+j*0.168
          body.tube(gun,x,y,-0.147,0.156,0.091,1,12,0,0,Math.PI/2)
          body.tube(0x79814b,x+s*0.052,y,-0.147,0.126,0.037,1,12,0,0,Math.PI/2)
          body.tube(red,x+s*0.076,y,-0.147,0.053,0.012,1,10,0,0,Math.PI/2)
        }
        head.rod(tar,s*0.094,0.016,0.016,s*0.129,0.211,-0.046,0.021,0.683)
        head.ball(red,s*0.128,0.22,-0.047,0.052,0.051,0.054)
      }
      body.tube(tar,0,0.365,0.161,0.137,0.071,1,12,Math.PI/2)
      for(let j=0;j<4;j++){
        const a=TAU*j/4
        body.rock(red,0.078*Math.cos(a),0.366+0.078*Math.sin(a),0.208,0.068,0.068,0.036)
      }
      break
    }
    case 'phase':{
      head.loft(0x3d3259,[[-0.143,0.127,0.118,-0.059],[-0.053,0.124,0.126,-0.039],
        [0.079,0.113,0.154,-0.006],[0.139,0.08,0.144,-0.066],[0.23,0.019,0.059,-0.139]],8)
      head.box(violet,0,0.009,0.111,0.146,0.061,0.031)
      head.box(cold,0,0.009,0.131,0.093,0.014,0.017)
      for(const s of sides){
        for(let j=0;j<3;j++){
          const x=s*(0.154+0.037*j)
          body.rod(violet,s*0.147,0.542,-0.069,x,0.621-j*0.092,-0.392,0.059,0.697,5)
          body.rod(cold,x,0.621-j*0.092,-0.392,s*(0.172+0.082*j),0.614-j*0.138,-0.603,0.039,0.047,5)
        }
        body.rod(0xb69aff,0,0.366,0.186,s*0.169,0.232,0.119,0.026)
        body.rod(0x7751c1,0,0.338,0.185,s*0.128,0.189,0.127,0.029)
        body.rod(coat,s*0.103,0.173,-0.107,s*0.192,-0.261,-0.368,0.084,0.011,4)
      }
      break
    }
    case 'carrion':{
      head.rock(meat,0,-0.078,0.077,0.253,0.189,0.171)
      head.rock(tar,0,-0.08,0.139,0.168,0.127,0.111)
      for(let j=-2;j<=2;j++){
        head.rod(tusk,j*0.029,-0.039,0.188,j*0.034,-0.077,0.198,0.013,0.031,4)
        head.rod(tusk,j*0.026,-0.133,0.186,j*0.027,-0.089,0.194,0.012,0.026,4)
      }
      body.rock(wound,0,0.34,0.061,0.524,0.598,0.454)
      for(const s of sides){
        carapace(body,s*0.223,0.547,-0.032,0.366,0.298,0.497,meat)
        head.rod(wound,s*0.114,0.041,-0.069,s*0.201,0.323,-0.084,0.044,0.063)
        for(let j=0;j<4;j++){
          const a=j*0.08
          body.rod(tusk,s*0.227,0.218+a,0.112,s*0.024,0.206+a,0.273,0.024,0.674)
          body.rock(0xa93f27,s*0.081,0.218+a,0.22,0.086,0.071,0.071)
          body.rod(wound,s*(0.167+a),0.551,-0.033,s*(0.21+a),0.754,-0.231,0.057,0.11)
        }
      }
      break
    }
    case 'glider':{
      mask(head,gun,cold)
      body.shell(slate,0,0.476,-0.139,0.321,0.379,0.264)
      for(const s of sides){
        body.rod(gun,s*0.06,0.466,-0.158,s*0.748,0.711,-0.286,0.091,0.292,5)
        for(let j=0;j<5;j++){
          const x=s*(0.13+0.091*j)
          body.rod(j%2?gun:coat,x,0.501+j*0.027,-0.191,x+s*0.29,0.166+j*0.091,-0.561,0.107,0.236,4)
          body.rod(amber,x+s*0.261,0.212+j*0.09,-0.517,x+s*0.295,0.156+j*0.09,-0.564,0.036,0.482,4)
        }
        body.tube(gun,s*0.107,0.311,-0.216,0.089,0.291,1.177,10)
        body.tube(cold,s*0.107,0.156,-0.216,0.079,0.034)
      }
      break
    }
    case 'sniper':{
      head.loft(0x4e5236,[[-0.178,0.174,0.124,-0.062],[-0.092,0.121,0.124,-0.053],
        [0.074,0.126,0.174,-0.005],[0.14,0.117,0.152,-0.036],[0.166,0.068,0.077,-0.063]],9,0.096)
      head.box(gun,0,0.028,0.116,0.194,0.098,0.064)
      for(const s of sides)head.rod(red,s*0.04,0.025,0.085,s*0.04,0.025,0.159,0.025)
      body.loft(0x676546,[[-0.297,0.271,0.039,-0.294],[-0.114,0.231,0.069,-0.225],
        [0.458,0.271,0.104,-0.142],[0.589,0.236,0.156,0]],9,0.134)
      hands.box(gun,0,0,0.292,0.109,0.114,0.583)
      hands.box(0x61472f,0,-0.025,0.526,0.103,0.063,0.35)
      hands.rod(gun,0,0,0.551,0,0,1.155,0.033)
      hands.rod(tar,0,0,0.964,0,0,1.159,0.048)
      hands.rod(steel,0,0.077,0.168,0,0.077,0.439,0.05)
      hands.rod(red,0,0.077,0.433,0,0.077,0.457,0.041)
      break
    }
    case 'warden': case 'howler':{
      const active=type==='warden'?cold:amber
      mask(head,coat,active)
      for(const s of sides){
        body.rock(steel,s*0.217,0.49,-0.107,0.263,0.305,0.302)
        body.rod(gun,s*0.143,0.499,-0.16,s*0.244,0.891,-0.154,0.053)
        if(type==='howler'){
          body.rod(rust,0.221*s,0.825,-0.226,0.284*s,0.855,0.087,0.067,2.253,12)
          body.rod(tar,0.283*s,0.852,0.078,0.288*s,0.856,0.098,0.129,1,12)
          body.rod(amber,0.283*s,0.852,0.096,0.288*s,0.856,0.118,0.05)
        }else{
          for(let j=0;j<4;j++){
            const a=j*0.124
            body.rod(j%2?cold:violet,s*(0.198+0.21*a),0.631+a,-0.137,s*(0.269+0.22*a),0.819+a,-0.214,0.094,0.084,5)
          }
        }
        body.rod(active,0,0.279,0.189,0.139*s,0.468,0.133,0.029)
      }
      break
    }
    case 'hive': case 'spitter': case 'leaper':{
      const hive=type==='hive',leaper=type==='leaper'
      for(const s of sides){
        for(let j=0;j<4;j++){
          const y=0.167+0.123*j
          body.rod(j%2?meat:tusk,s*0.03,y,0.128,s*(0.187+0.012*j),y+0.082,-0.044,0.021,1.24,5)
          if(leaper)body.rod(wound,s*0.111,y,-0.091,s*(0.241+0.029*j),y+0.176,-0.294,0.071,0.034,6)
        }
        if(leaper){
          carapace(body,0.21*s,0.439,-0.057,0.222,0.433,0.236,meat)
          head.rod(wound,s*0.057,0.038,0,s*0.158,0.177,-0.166,0.066,0.04)
          if(s===1)for(let j=-1;j<=1;j++){
            hands.rod(meat,j*0.039,-0.301,0,j*0.084,-0.534,0.023,0.039,0.68,5)
            hands.rod(tusk,j*0.084,-0.534,0.023,j*0.078,-0.677,0.097,0.027,0.069,5)
          }
        }else{
          head.rock(spore,s*0.081,-0.074,0.06,0.134,0.168,0.163)
          head.rock(acid,s*0.064,-0.078,0.132,0.046,0.061,0.036)
          body.rock(meat,s*0.113,0.462,-0.225,0.398,0.702,0.406)
          for(let j=0;j<5;j++){
            const a=TAU*j/5
            const w=0.158+(hive?0.094:0)+0.042*Math.sin(a)
            carapace(body,s*(0.193+0.067*Math.cos(a)),0.506+0.271*Math.sin(a),-0.27+0.166*Math.cos(a),w,w*1.17,w,hive?0xca7a61:spore)
          }
        }
      }
      if(hive){
        body.rock(wound,0,0.467,-0.316,0.741,0.886,0.551)
        for(let j=0;j<7;j++){
          const a=TAU*j/7
          body.rock(spore,Math.sin(a)*0.244,0.519+Math.cos(a)*0.342,-0.487,0.186,0.224,0.236)
        }
      }else if(!leaper){
        head.rod(meat,0,-0.062,0.061,0,-0.067,0.251,0.072,1.13)
        head.rod(tar,0,-0.067,0.246,0,-0.068,0.26,0.064)
        head.rock(acid,0,-0.087,0.262,0.076,0.039,0.032)
      }
      break
    }
  }
  return {body,head,hands}
}

function quadruped(brood) {
  const body=new Shapes(),head=new Shapes(),thigh=new Shapes(),paw=new Shapes()
  const hull=brood?0x615038:0x724035
  if(brood){
    body.rock(0x973d36,0,0,-0.023,0.432,0.428,0.679)
    for(let j=0;j<5;j++){
      const z=j*0.107-0.213
      body.rock(j%2?spore:0x886f42,0,0.077,z,0.541-0.069*Math.abs(j-2),0.417,0.216)
      body.rod(tusk,0,0.195,z,0,0.391,z-0.151,0.062,0.063,5)
    }
    head.rock(hull,0,0,0.037,0.418,0.359,0.331)
    for(const s of sides){
      head.rod(meat,s*0.119,0.019,0.116,s*0.187,-0.063,0.283,0.069)
      head.rod(tusk,s*0.187,-0.063,0.283,s*0.026,-0.082,0.393,0.056,0.091)
      for(let j=0;j<3;j++)head.rock(acid,s*(0.051+j*0.045),0.107-j*0.039,0.17,0.052,0.052,0.062)
    }
    thigh.rod(hull,0,0,0,0.223,0.149,0.061,0.077,0.531,5)
    paw.rod(meat,0,0,0,0.126,-0.332,0.036,0.057,0.676,5)
    paw.rod(tusk,0.126,-0.33,0.036,0.05,-0.511,0.119,0.039,0.079,5)
  }else{
    // Back, tucked waist, sternum and shoulder taper along the spine.
    body.at(0,0,0,0,Math.PI/2)
    body.loft(hull,[[-0.52,0.071,0.104,0,tar],[-0.373,0.169,0.198,-0.018],
      [-0.192,0.125,0.138,-0.042],[-0.065,0.132,0.152,-0.011],[0.194,0.186,0.231],
      [0.311,0.185,0.239,-0.018,meat],[0.432,0.121,0.174,-0.073]],10,0.067)
    body.at(0,0,0)
    body.rod(hull,0,0.023,-0.429,0,0.176,-0.729,0.081,0.482)
    body.rod(tar,0,0.176,-0.729,0,0.089,-0.947,0.042,0.184)
    body.rod(meat,0,0.09,0.316,0,0.234,0.52,0.188,0.671)
    body.rod(tar,0,0.146,0.379,0,0.197,0.451,0.194,0.876,12)
    for(let j=0;j<5;j++)body.rod(tar,0,0.128,0.341-j*0.105,0,0.355-0.031*j,0.249-j*0.123,0.069,0.05)
    head.rock(hull,0,0.021,0.017,0.314,0.318,0.356)
    head.rock(tar,0,-0.061,0.149,0.22,0.114,0.265)
    head.rock(meat,0,-0.131,0.174,0.162,0.063,0.246,0.159)
    head.rock(hull,0,-0.006,0.175,0.206,0.127,0.279)
    head.rock(tar,0,0.023,0.302,0.131,0.082,0.081)
    for(const s of sides){
      head.rod(tar,s*0.091,0.097,0.016,s*0.163,0.303,-0.059,0.079,0.078,4)
      head.rock(red,s*0.086,0.062,0.136,0.068,0.035,0.049,0,0,s*0.31)
      head.rod(tusk,s*0.106,-0.029,0.179,s*0.147,-0.18,0.214,0.032,0.01)
      for(let j=0;j<4;j++){
        const z=j*0.046+0.122
        head.rod(tusk,s*0.081,-0.042,z,s*0.081,-0.108,z,0.018,0.013,5)
        body.rod(tusk,s*0.163,0.117,0.195-j*0.08,s*0.141,-0.111,0.116-j*0.066,0.019,0.39)
      }
    }
    thigh.loft(hull,[[-0.32,0.048,0.056,0,meat],[-0.206,0.076,0.086],[-0.059,0.088,0.144],
      [0.054,0.096,0.135],[0.148,0.044,0.072,0,tar]],8,0.08)
    paw.rod(hull,0,0,0,0,-0.198,-0.084,0.053,0.729)
    paw.rod(meat,0,-0.186,-0.081,0,-0.304,-0.022,0.038,0.77)
    paw.rock(tar,0,-0.309,0.016,0.126,0.104,0.189)
    for(let j=-1;j<=1;j++)paw.rod(tusk,j*0.034,-0.31,0.081,j*0.039,-0.354,0.151,0.015,0.061,4)
  }
  return {body,head,thigh,paw}
}

export class Mutants {
  constructor(add,material) {
    this.items=new Map()
    this.add=add
    this.material=material
  }

  load(type) {
    if(!this.items.has(type)){
      const beast=type==='hound' || type==='brood'
      const parts=beast?quadruped(type==='brood'):kitOf(type)
      const item={}
      for(const [key,shape] of Object.entries(parts)){
        const count=key==='paw'||key==='thigh'?6:key==='hands'?2:1
        if (shape.indices.length) item[key]=this.add(shape,416*count,this.material)
      }
      this.items.set(type,item)
    }
    return this.items.get(type)
  }

  dress(u,base,torso,skull,tint) {
    if(!livery[u.type])return
    const kit=this.load(u.type)
    kit.body.set(torso,tint)
    kit.head.set(skull,tint)
    if(u.type==='shield' && u.armor>0n)kit.hands.put(base,tint,0,0.053,0.499,0,-0.054,0)
    if(u.type==='sniper')kit.hands.put(torso,tint,-0.061,0.513,0.042,0,-0.137,0)
  }

  beast(u,time,fall,tint) {
    const brood=u.type==='brood',kit=this.load(u.type)
    const age=fall?fall.age:0,dead=clamp(age*3.91,0,1)
    const phase=u.phase*(brood?1.71:1.14),run=(1-dead)*u.walk
    const bounce=Math.sin(phase*2+0.4)*0.043*run
    const y=(brood?0.337:0.626)+bounce+Math.sin(dead*Math.PI)*0.46-dead*(brood?0.211:0.412)
    pose(frame,fall?fall.x:u.x,y*u.scale-age*0.273,fall?fall.z:u.z,
      fall?fall.yaw:u.yaw,0.069*Math.cos(phase)*run,dead*1.861,u.scale)
    kit.body.set(frame,tint)
    kit.head.put(frame,tint,0,brood?0:0.217,brood?0.264:0.535,Math.cos(time*3+u.id)*0.111,0.15+0.154*run*Math.cos(phase),0)
    for(const s of sides){
      for(const end of brood?[-1,0,1]:sides){
        const beat=phase+(s>0?Math.PI:0)+(end===1?0:Math.PI)
        const pitch=Math.sin(beat)*run
        if(brood){
          pose(joint,s*0.154,0,end*0.139,-s*(end*0.588+pitch*0.18),0,s*Math.cos(beat)*run*0.114,s,1,s)
          joint.premultiply(frame)
          kit.thigh.set(joint,tint)
          kit.paw.put(joint,tint,0.223,0.149,0.061,0,0,-0.19*run*Math.cos(beat))
        }else{
          const swing=0.571*pitch+end*0.154
          pose(joint,s*0.134,0.006,end*0.322,0,swing,s*0.044)
          joint.premultiply(frame)
          kit.thigh.set(joint,tint)
          kit.paw.put(joint,tint,0,-0.289,0,0,-swing*0.613+0.713*run*Math.max(0,Math.cos(beat)),0)
        }
      }
    }
  }
}
