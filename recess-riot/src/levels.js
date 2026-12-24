// Coordinates are measured from the left edge of a single locked encounter.
// Later rows enter after the preceding group is cleared.
const [yard,alley,pitch,garage,roof] = [
  [
    {
      props: [['gas',119,304],['box',551,317],['ball',300,351]],
      groups: [[['cap',441,343],['specs',490,272],['plaits',571,414]]],
    },
    {
      props: [['swing',184,270],['bin',325,265],['box',419,387],['wheel',551,280]],
      groups: [[['ram',552,360],['slinger',467,273],['cap',378,407]],
        [['plaits',43,292],['specs',605,419]]],
    },
    {
      props: [['gas',509,263],['bin',161,415],['bench',294,285]],
      groups: [[['brute',475,344],['cap',564,396],['specs',390,278]]],
    },
  ],
  [
    {
      props: [['gas',325,323],['gas',432,345],['box',85,268],['bin',562,395],['machine',405,239]],
      groups: [[['guard',413,316],['cap',510,377],['slinger',575,292]],
        [['roller',40,259],['roller',566,424]]],
    },
    {
      props: [['wheel',328,369],['bin',521,266],['box',569,409]],
      locals: [['plaits',225,278],['cap',522,405]],
      groups: [[['guard',417,383],['plaits',413,265],['specs',540,361]],
        [['cap',57,384],['slinger',601,265],['guard',580,414]]],
    },
    {
      props: [['bin',264,401],['gas',438,266],['box',489,279],['machine',212,239]],
      groups: [[['chief',504,342],['plaits',341,370],['guard',535,409]]],
    },
  ],
  [{ props: [['ball',320,332]], groups: [[['boot',451,277],['boot',411,398],['keeper',540,339]]] }],
  [
    {
      props: [['wheel',285,382],['gas',477,396],['bin',133,269]],
      groups: [[['roller',594,267],['guard',396,357],['roller',559,428]],
        [['boot',478,268],['slinger',582,341],['plaits',39,381]]],
    },
    {
      props: [['gas',294,288],['gas',390,297],['gas',494,303],['box',252,412]],
      groups: [[['boot',335,313],['slinger',401,256],['guard',523,317],['roller',590,409]],
        [['specs',59,259],['boot',45,414],['guard',582,337]]],
    },
    {
      props: [['bin',473,266],['box',353,379],['wheel',140,379]],
      groups: [[['tyre',481,359],['roller',537,270],['pilotBlue',585,401]]],
    },
  ],
  [
    {
      props: [['box',163,267],['gas',347,394],['wheel',523,284]],
      groups: [[['guard',360,326],['slinger',540,278],['specs',435,415],['boot',508,364]],
        [['roller',577,398],['plaits',55,421],['cap',60,261],['slinger',515,306]]],
    },
    {
      props: [['gas',540,274],['bin',377,386],['wheel',339,285]],
      groups: [[['brute',497,359],['guard',360,302]], [['roller',584,318],['slinger',55,425]]],
    },
    {
      props: [['gas',345,282],['gas',530,405],['box',115,413],['drink',279,338]],
      groups: [[['pilot',518,347]],[['marshal',484,330],['drone',571,262],['drone',575,417]]],
    },
  ],
]

const gym = [{
  props:[['basket',312,331]],
  groups:[[['forward',458,367],['center',534,309]]],
}]

const park = [
  {
    props:[['castle',287,350],['pony',477,293],['bench',102,410]],
    locals:[['builder',345,337],['plaits',477,293,'pony'],['cap',501,414]],
    groups:[[['ram',584,410],['roller',409,401]]],
  },
  {
    props:[['seat',296,304],['bin',442,402],['gas',532,320]],
    locals:[['specs',296,304,'seat'],['builder',477,270]],
    groups:[[['guard',489,370],['slinger',599,273],['ram',590,415]]],
  },
  {
    props:[['pony',220,402],['seat',435,284],['box',551,411]],
    locals:[['cap',220,402,'pony']],
    groups:[[['cap',570,301],['plaits',326,366],['roller',556,414]],
      [['ram',41,334],['guard',530,364]]],
  },
]

const theatre = [
  {
    props:[['gas',369,266],['wheel',229,373],['bin',521,411]],
    groups:[[['roller',467,380],['boot',382,298],['slinger',583,257]],
      [['kite',585,371],['cap',60,311]]],
  },
  {
    props:[['box',147,405],['bin',318,276],['gas',537,399]],
    groups:[[['moon',545,279],['sun',400,406]]],
  },
]

const track = [
  {
    props:[['box',236,267],['gas',434,404],['wheel',305,347]],
    groups:[[['pilotRed',550,361],['pilotBlue',450,281]]],
  },
  {
    props:[['kart',166,354],['gas',417,263],['bin',536,425]],
    groups:[[['ram',478,354],['roller',573,397],['guard',321,286]],
      [['pilotBlue',550,342],['pilotRed',57,426],['slinger',392,286]]],
  },
]

const camp = [
  {
    props:[['mower',273,378],['bench',511,279],['gas',464,396]],
    locals:[['scout',330,266],['scout',554,328]],
    groups:[[['ranger',587,391],['ram',395,327],['guard',467,263]]],
  },
  {
    props:[['bin',545,291],['gas',328,422],['box',247,274],['mower',463,350]],
    locals:[['scout',278,400],['builder',577,391]],
    groups:[[['ranger',580,362],['ranger',461,270],['roller',402,412]],
      [['archer',505,331],['ram',90,283]]],
  },
]

const crossing = [
  {
    props:[['signal',272,250],['signal',504,436],['bin',103,252]],
    locals:[['scout',407,437],['scout',581,254]],
    groups:[[['ram',437,343],['plaits',499,253]]],
  },
  {
    props:[['signal',429,248],['signal',233,436],['bench',520,338],['gas',550,430]],
    groups:[[['ranger',507,256],['roller',566,437],['guard',344,346]]],
  },
]

const block = [
  {
    props:[['bench',278,270],['box',426,407],['bin',562,301]],
    locals:[['cap',329,374],['builder',576,406]],
    groups:[[['cap',322,318],['plaits',405,419],['specs',575,300],['ram',490,377]],
      [['guard',52,270],['roller',567,339],['boot',51,403],['slinger',499,291]]],
  },
  {
    props:[['gas',337,330],['gas',447,296],['mower',222,411],['machine',533,238]],
    locals:[['scout',271,269],['plaits',496,402]],
    groups:[[['pilotRed',575,347],['kite',467,274],['guard',537,425]],
      [['ranger',525,275],['ram',54,390],['slinger',389,407],['cap',591,362]]],
  },
  {
    props:[['bin',236,390],['gas',438,270],['wheel',393,405],['drink',558,273]],
    groups:[[['kite',591,286],['plaits',380,365],['guard',464,412]],
      [['brute',486,328],['roller',38,407],['ranger',596,259]]],
  },
]

// A route entry joins the simulation to its backdrop and score.
// The stable place ID also identifies previously unlocked locations.
export const route = [
  {id:'yard', stops:yard, music:0},
  {id:'gym', stops:gym, music:2},
  {id:'alley', stops:alley, music:1},
  {id:'park', stops:park, music:0},
  {id:'theatre', stops:theatre, music:4},
  {id:'pitch', stops:pitch, music:2},
  {id:'track', stops:track, music:3},
  {id:'garage', stops:garage, music:3},
  {id:'camp', stops:camp, music:1},
  {id:'crossing', stops:crossing, music:3},
  {id:'block', stops:block, music:1},
  {id:'roof', stops:roof, music:4},
]
export const placeIndex=id=>route.findIndex(place=>place.id===id)
export const stages=route.map(place=>place.stops)

export const roster = {
  // hp, approach speed, wind-up ticks, recovery ticks, damage, reach, scale
  cap:     [42,1.7,23,62,6,58,1],
  specs:   [34,1.4,34,79,5,246,1],
  plaits:  [38,2.15,17,50,5,56,.96],
  roller:  [49,2.55,24,67,8,158,1.04],
  guard:   [58,1.46,26,67,8,62,1.11],
  slinger: [37,1.54,32,94,7,273,1.05],
  boot:    [46,2.21,18,58,7,108,1.07],
  keeper:  [65,2.35,19,49,6,64,1.23],
  brute:   [175,1.56,34,56,12,163,1.46],
  chief:   [193,1.95,32,62,10,255,1.33],
  tyre:    [224,2.1,30,57,12,210,1.37],
  pilot:   [220,1.66,39,62,13,193,1.16],
  ram:     [46,1.88,28,69,8,181,1.08],
  forward: [58,2.27,21,58,5,100,1.09],
  center:  [72,1.94,21,65,5,80,1.23],
  pilotRed: [47,1.76,22,63,8,61,1.07],
  pilotBlue:[44,2.02,25,56,7,56,1.03],
  ranger:  [46,1.62,33,80,6,338,1.04],
  archer:  [167,1.87,32,71,8,361,1.23],
  kite:    [59,2.14,25,51,8,202,1.03],
  moon:    [133,2.51,29,61,9,252,1.15],
  sun:     [134,2.43,27,61,9,252,1.15],
  marshal: [189,2.13,28,52,8,400,1.34],
  drone:   [28,1.97,33,78,4,202,.89],
}
export const spacing = 520
export const floorTop = 248
export const floorBottom = 441
export const midfield = 332
export const matchLength = 45*60
export const maxHp = 120
