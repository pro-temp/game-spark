import { Shapes } from './shapes.js'

const steel=0x818288, carbon=0x292a2f, oxide=0x8b4127, edge=0xb9afa2, iron=0x4e4947, bronze=0xc8823a
const purple=0x463553, bone=0xe2c08f, red=0xf64d20, sea=0x4b91aa, blue=0x77e5ff
const black=0x352c39, magma=0xff721d, ash=0x514351, pustule=0xbed84c, hide=0x883c49

function shards(m,x,y,z,s,lava,n) {
  const deep=lava?black:sea,mid=lava?ash:0x74b9cf,bright=lava?magma:0xe7fdff
  for(let i=0;i<n;i++){
    const size=1-i*0.12
    m.at(x+i*0.139*s,y-0.05*i,z+0.088*i,0.126*i,-0.33+0.234*i,-s*(0.09+0.237*i),size)
    m.loft(deep,[[-0.13,0.131,0.139],[0.058,0.154,0.173,0,mid],[0.136,0.13,0.137,0,deep],
      [0.289,0.094,0.119,0.014,mid],[0.45,0.069,0.096,0,deep],[0.627,0.008,0.012,0,bright]],5)
    m.rod(bright,s*0.012,0.076,0.164,s*0.04,0.327,0.069,0.026,0.28,5)
    m.rod(bright,s*0.04,0.327,0.069,0,0.523,0.061,0.014,0.25,5)
  }
  m.at(0,0,0)
}

function stack(m,s,arc) {
  m.at(0.311*s,0.461,-0.297,0,-0.211,-s*0.266)
  m.tube(carbon,0,0.341,0,0.131,0.863,0.786,12)
  for(let j=0;j<6;j++){
    const y=j*0.107+0.126
    m.tube(arc?bronze:iron,0,y,0,0.157,0.051,1,14)
    m.tube(arc?blue:red,0,y+0.037,0,0.129,0.019,1,14)
  }
  if(arc){
    m.ball(edge,0,0.816,0,0.339,0.236,0.339)
    m.ball(blue,0,0.843,0,0.291,0.236,0.291)
  }else{
    m.tube(oxide,0,0.832,0,0.144,0.139,1.24,12)
    m.tube(red,0,0.901,0,0.139,0.011,1,12)
    m.tube(carbon,0,0.909,0,0.106,0.012,1,12)
  }
  m.at(0,0,0)
}

function brace(m,s,c,light) {
  m.tube(carbon,0,-0.301,0,0.218,0.333,0.972,12)
  for(const y of [-0.439,-0.364,-0.235,-0.146]){
    m.tube(c,0,y,0,0.242,0.044,1,10)
  }
  m.tube(light,0,-0.303,0,0.223,0.062,1,12)
  m.shell(c,s*0.198,-0.32,0,0.136,0.392,0.299,0.165)
  for(let j=0;j<3;j++){
    m.box(light,s*0.27,-0.224-j*0.081,0,0.022,0.035,0.174,0.28)
  }
}

// Additions are rigid children of the actual skeleton. Even the heavy parts
// stay on their sockets through the jump, the two-handed slam and the fall.
export function regalia(giant,area,material) {
  if (!area) return []
  const pieces=[],chest=new Shapes(),head=new Shapes()
  function attach(parent,part){
    if(part.indices.length)pieces.push(part.mesh(parent,material))
  }
  for (const {s,shoulder,elbow,hand} of giant.sides) {
    const upper=new Shapes(),arm=new Shapes(),glove=new Shapes()
    switch(area){
      case 1: case 2:{
        const arc=area===2,coat=arc?0x334969:oxide,light=arc?blue:red
        stack(chest,s,arc)
        chest.rod(carbon,s*0.214,0.617,-0.27,s*0.298,0.789,0.063,0.063)
        chest.rod(iron,s*0.299,0.779,0.058,s*0.166,0.447,0.247,0.064)
        chest.rod(coat,s*0.166,0.439,0.246,0,0.366,0.244,0.076)
        upper.rock(coat,s*0.057,0.048,0,0.521,0.398,0.556)
        for(let j=0;j<3;j++) upper.box(light,0.05*s,0.112-j*0.047,0.241,0.223,0.021,0.046,0,0,-0.231*s)
        head.rod(iron,s*0.139,0.027,0.006,s*0.167,0.05,0.001,0.081)
        head.box(light,s*0.061,0.001,0.178,0.092,0.032,0.026,0,s*0.311,0.189*s)
        brace(arm,s,coat,light)
        if(arc){
          head.rod(edge,s*0.143,0.077,-0.011,s*0.218,0.286,0.016,0.061,0.01)
          glove.ball(blue,0,-0.087,0.151,0.197,0.153,0.071)
        }else for(let i=-1;i<=1;i++)glove.rod(bronze,i*0.096,-0.089,0.129,i*0.096,-0.146,0.236,0.056,0.167)
        break
      }
      case 3: case 6:{
        const lava=area===6
        shards(chest,0.217*s,0.661,-0.255,s,lava,4)
        shards(upper,0.054*s,0.096,0,s,lava,3)
        shards(arm,0.137*s,-0.309,0,s,lava,2)
        head.rod(lava?black:sea,s*0.084,0.063,-0.038,s*0.172,0.266,-0.053,0.094,0.62)
        head.rod(lava?magma:blue,s*0.172,0.262,-0.052,s*0.154,0.39,0.138,0.054,0.033)
        for(let j=0;j<4;j++){
          const x=s*(0.106+j*0.039),y=0.277+j*0.085
          chest.rod(lava?magma:blue,x,y,0.219,s*0.027,y+0.064,0.241,0.018,0.54)
        }
        for(let j=-1;j<=1;j++)glove.rod(lava?ash:blue,j*0.087,-0.124,0.086,j*0.124,-0.31,0.171,0.067,0.084,5)
        break
      }
      case 4:{
        if(s>0)head.loft(0x846745,[[-0.018,0.164,0.178,0,iron],[0.039,0.182,0.193],[0.158,0.134,0.169,-0.026],[0.193,0.072,0.076,-0.021]],10)
        head.rod(carbon,s*0.082,-0.073,0.139,s*0.159,-0.094,0.18,0.076)
        head.box(red,s*0.066,0,0.191,0.093,0.014,0.011,0,s*0.223)
        chest.rod(0x6d3f2d,s*0.35,0.699,0.146,s*0.074,0.251,0.213,0.073)
        for(let j=0;j<7;j++){
          const x=s*(0.113+j*0.042),y=0.33+0.053*j
          chest.rod(bronze,x-0.045*s,y,0.249,x+0.039*s,y-0.067,0.24,0.024)
          chest.rod(edge,x+0.034*s,y-0.066,0.24,x+0.068*s,y-0.089,0.236,0.025,0.14)
        }
        upper.rock(iron,0,0.096,0,0.564,0.376,0.518)
        for(let j=0;j<4;j++)upper.rod(bone,s*j*0.061,0.207,0,s*j*0.119,0.422-0.027*j,0.117,0.052,0.036)
        brace(arm,s,0x9d7542,bronze)
        break
      }
      case 5:{
        chest.rock(hide,s*0.201,0.613,-0.29,0.546,0.714,0.567)
        for(let j=0;j<7;j++){
          const a=j*0.898,x=(0.257+0.159*Math.sin(a))*s,y=0.676+0.251*Math.cos(a)
          chest.rock(j%2?pustule:0x93b948,x,y,-0.424,0.218,0.311,0.302)
          chest.rod(bone,x,y+0.058,-0.422,x*1.37,y+0.226,-0.551,0.061,0.049,5)
        }
        for(let j=0;j<3;j++){
          const x=s*(0.068+j*0.108)
          upper.rock(j===1?pustule:hide,x,0.123-j*0.037,0.067,0.222,0.233,0.271)
          arm.rock(pustule,s*0.151,-0.146-j*0.124,0.087,0.193,0.172,0.167)
        }
        head.rod(hide,s*0.084,-0.044,0.115,s*0.17,-0.026,0.236,0.038)
        head.rod(bone,s*0.17,-0.026,0.236,s*0.087,0.081,0.282,0.034,0.01)
        break
      }
      case 8:{
        // Riveted boiler plate, twin exhausts and hydraulic pile drivers.
        const ochre=0xbe7139
        head.rock(iron,0.061*s,0.083,0,0.217,0.229,0.361)
        head.box(bronze,s*0.081,0.047,0.164,0.164,0.06,0.058,0,0.183*s)
        head.box(red,s*0.073,0.006,0.188,0.103,0.029,0.018,0,0.183*s)
        head.box(carbon,0.103*s,-0.077,0.166,0.103,0.153,0.073,0,s*0.381)
        chest.rod(iron,0.228*s,0.319,-0.262,0.358*s,1.093,-0.297,0.101,0.929,12)
        chest.rod(oxide,0.352*s,1.035,-0.297,0.37*s,1.146,-0.311,0.121,0.981,12)
        chest.rod(carbon,0.371*s,1.143,-0.311,0.38*s,1.186,-0.314,0.08)
        for(let i=0;i<4;i++){
          const x=0.094+i*0.045
          chest.box(i%2?bronze:ochre,s*x,0.264+0.099*i,0.227,2*x,0.117,0.097,0,s*0.194,s*0.142)
          chest.rod(steel,s*x,0.262+i*0.099,0.241,s*x,0.264+i*0.099,0.297,0.022)
        }
        upper.rock(oxide,s*0.04,0.058,0,0.563,0.477,0.554)
        for(let j=0;j<4;j++){
          upper.box(j%2?carbon:bronze,s*(j*0.069-0.049),0.183,0.193,0.057,0.074,0.19,-0.519,0,-0.258*s)
          upper.tube(edge,s*(j*0.089-0.084),0.036,0.259,0.024,0.043,1,8,Math.PI/2)
        }
        brace(arm,s,ochre,bronze)
        glove.tube(iron,0,-0.185,0,0.261,0.261,1,10)
        glove.tube(bronze,0,-0.287,0,0.273,0.064,1,10)
        glove.tube(carbon,0,-0.367,0,0.291,0.114,1,10)
        for(let j=-1;j<=1;j++)glove.rod(steel,j*0.161,-0.389,0,j*0.161,-0.502,0,0.089,0.669,6)
        break
      }
      case 9:{
        if(s<0){
          head.ball(0xb57c38,0,0.058,0,0.462,0.498,0.513)
          head.rod(bronze,0,0.041,0.143,0,0.041,0.289,0.167,1.071,20)
          head.rod(0x083744,0,0.041,0.291,0,0.041,0.304,0.145,1,20)
          head.ball(0x35e9f9,0,0.041,0.291,0.228,0.228,0.097)
          for(let j=-2;j<=2;j++){
            head.box(iron,j*0.049,0.041,0.342,0.011,0.229,0.023)
            head.box(iron,0,0.041+j*0.049,0.343,0.231,0.011,0.019)
          }
        }
        head.rod(iron,s*0.163,0.037,0,s*0.249,0.062,0,0.105)
        chest.tube(0x24767b,s*0.223,0.657,-0.28,0.147,0.818,1,14)
        for(const y of [0.369,0.838,1.066])chest.tube(bronze,s*0.223,y,-0.28,0.163,0.068,1,14)
        chest.rod(carbon,s*0.241,1.076,-0.254,s*0.34,0.801,0.101,0.047)
        chest.rod(carbon,s*0.339,0.799,0.113,s*0.073,0.417,0.229,0.054)
        upper.rock(0x287e80,s*0.044,0.091,0,0.582,0.456,0.571)
        for(let j=0;j<4;j++)upper.rock(blue,(j-1.5)*0.093,0.146,0.236,0.063,0.063,0.06)
        brace(arm,s,0x327478,blue)
        glove.rod(iron,0,-0.016,-0.262,0,-0.264,0.41,0.081)
        for(const d of [-1,1]){
          glove.rod(iron,0,-0.201,0.286,d*0.261,-0.208,0.258,0.056)
          glove.rod(edge,d*0.261,-0.211,0.261,d*0.297,-0.102,0.086,0.073,0.053)
        }
        break
      }
      case 10:{
        if(s<0){
          for(let i=0;i<16;i++){
            const a=i*Math.PI/8
            const x=Math.sin(a),y=Math.cos(a)
            const length=i%2?0.784:0.938
            chest.rod(0xe3a339,0.433*x,0.723+0.433*y,-0.431,0.646*x,0.723+0.646*y,-0.448,0.13,0.731,5)
            chest.rod(0xffec7b,0.611*x,0.723+0.611*y,-0.458,length*x,0.723+length*y,-0.459,0.081,0.08,5)
          }
          chest.rod(iron,0,0.724,-0.393,0,0.724,-0.52,0.496,1,24)
          chest.rod(0xfdd945,0,0.724,-0.395,0,0.724,-0.489,0.526,1,24)
          chest.rod(bronze,0,0.51,0.236,0,0.51,0.292,0.191,1,18)
          chest.ball(0xffea87,0,0.509,0.317,0.298,0.296,0.093)
        }
        head.rod(bronze,s*0.046,0.071,0.154,s*0.161,0.247,0.091,0.076,0.043,6)
        head.box(magma,s*0.066,0,0.182,0.121,0.037,0.023,0,s*0.159,s*0.252)
        for(let j=0;j<4;j++){
          upper.rod(j%2?bronze:0xe79c2a,0,0.113-j*0.076,-0.147,s*(0.288+0.043*j),0.181-j*0.069,-0.21,0.157,0.043,5)
          arm.rod(bronze,0.152*s,-0.154-j*0.064,0.012,0.363*s,-0.011-j*0.093,0.047,0.063,0.118,6)
        }
        glove.rod(0xffc246,s*0.119,0.033,0.131,s*0.156,-0.497,0.234,0.131,0.211,4)
        glove.rod(0xffee9e,s*0.157,-0.49,0.236,s*0.038,-0.583,0.327,0.032,0.037,4)
        break
      }
      case 11:{
        head.rock(0x342d45,s*0.054,0.042,0.022,0.27,0.303,0.349)
        head.box(0xff8aff,0.079*s,0.014,0.194,0.174,0.032,0.031,-0.294,s*0.324,s*0.189)
        head.rod(0x7deaff,s*0.097,0.122,0.082,s*0.24,0.319,-0.111,0.043,0.044,4)
        for(let j=0;j<5;j++){
          const x=0.816+j*0.083,y=1.423-j*0.214
          chest.rod(purple,s*0.187,0.546-j*0.032,-0.253,x*s,y,-0.471,0.102,0.443,4)
          chest.rod(j%2?blue:0xe09aff,s*x,y,-0.471,s*(x+0.156),y+0.119,-0.481,0.052,0.008,4)
          chest.rod(j%2?blue:0xc270f6,s*0.058,0.319+0.061*j,0.222,s*(0.16+0.036*j),0.379+0.061*j,0.214,0.017,0.452,5)
        }
        upper.rock(purple,s*0.031,0.077,0,0.573,0.41,0.568)
        upper.box(0xe878ff,s*0.041,0.143,0.223,0.269,0.049,0.074,0,0,s*0.256)
        brace(arm,s,carbon,blue)
        for(const d of [-1,1]){
          glove.rod(0x963ece,d*0.124,0.067,0.136,d*0.179,-0.393,0.292,0.082,0.486,5)
          glove.rod(blue,d*0.179,-0.394,0.292,d*0.142,-0.628,0.389,0.049,0.057,4)
        }
        break
      }
      case 7:{
        chest.rod(carbon,s*0.242,0.621,-0.223,s*0.447,1.066,-0.409,0.097)
        for(let j=0;j<4;j++){
          const x=s*(0.315+j*0.079),y=0.536+j*0.084
          chest.rod(purple,x,y,-0.18,x*1.354,y+0.28,-0.41,0.103,0.25,4)
          chest.rod(0xc181ff,x*1.301,y+0.223,-0.359,x*1.382,y+0.334,-0.462,0.038,0.41,4)
        }
        chest.rod(iron,s*0.33,0.607,0.166,0,0.397,0.244,0.079)
        chest.rod(0xc586ff,s*0.286,0.612,0.239,0,0.433,0.31,0.021)
        head.rock(carbon,s*0.061,0.066,0.013,0.273,0.282,0.357)
        head.box(0xda94ff,s*0.073,0,0.194,0.146,0.027,0.021,0,s*0.151,0.171*s)
        upper.shell(0x5b586e,s*0.049,0.07,0,0.431,0.367,0.542,0,0,-s*0.246)
        brace(arm,s,purple,0xba72ff)
        glove.shell(iron,0,-0.08,0.061,0.381,0.337,0.313,0.31)
        glove.box(0xbba3ff,0,-0.021,0.229,0.283,0.048,0.031,0.31)
        break
      }
    }
    attach(shoulder,upper)
    attach(elbow,arm)
    attach(hand,glove)
  }
  attach(giant.head,head)
  attach(giant.body,chest)
  return pieces
}
