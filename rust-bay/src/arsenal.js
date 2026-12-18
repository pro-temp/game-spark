// One gun per fire team. Counts are rounds per pull, not hidden damage modifiers.
// Muzzle length is shared by the simulation, HUD turntable and hand-held model.
export const arms = {
  pistol:   {cadence:15, power:1n, pierce:0, length:0.845, tint:0xffd88b},
  carbine:  {cadence:8,  power:1n, pierce:1, length:1.05, tint:0xffbc5b},
  rotary:   {cadence:4,  power:1n, pierce:2, length:1.31, tint:0xff9045},
  scatter:  {cadence:22, power:1n, pierce:1, length:1.01, tint:0xffcc69, count:7, spread:0.115},
  rail:     {cadence:30, power:9n, pierce:9, length:1.46, tint:0x7bdaff, speed:63},
  rockets:  {cadence:33, power:8n, pierce:0, length:1.16, tint:0xff6028, speed:23, blast:1.85},
  voltaic:  {cadence:16, power:3n, pierce:0, length:1.12, tint:0x81c7ff, chain:6},
  frost:    {cadence:9,  power:2n, pierce:3, length:1.18, tint:0x59f8ff, freeze:1.17},
  napalm:   {cadence:13, power:3n, pierce:0, length:1.05, tint:0xff591a, blast:1.36, burn:true},
  saw:      {cadence:18, power:4n, pierce:5, length:1.08, tint:0xffcc31, speed:26, returning:true},
  cluster:  {cadence:33, power:4n, pierce:0, length:1.12, tint:0xef7b47, speed:26, count:3, spread:0.21, blast:1.36},
  marksman:   {cadence:38, power:14n,pierce:3, length:1.51, tint:0xf7ecbc, speed:66, execution:true},
  plasma:   {cadence:14, power:3n, pierce:2, length:1.16, tint:0xc693ff, speed:30, blast:0.85},
  repeater: {cadence:6,  power:1n, pierce:2, length:0.97, tint:0xff9550, count:2, spread:0.054},
  gravity:  {cadence:25, power:8n, pierce:0, length:1.22, tint:0xc087ff, blast:0.82, pull:2.55, speed:28},
  shard:    {cadence:21, power:5n, pierce:0, length:1.11, tint:0x48fff7, fragments:5},
  rebound:  {cadence:17, power:3n, pierce:0, length:1.02, tint:0xffe547, bounces:5, speed:43},
  mortar:   {cadence:36, power:18n,pierce:0, length:1.08, tint:0xffb260, lob:2.44},
  lancer:   {cadence:25, power:4n, pierce:5, length:1.41, tint:0xfeb296, speed:54, distance:true},
  etcher:   {cadence:10, power:2n, pierce:3, length:1.09, tint:0xaffe39, corrode:2.12}
}

export const emplacements = {
  bastion: {gun:'rotary', cadence:5, power:3n, height:1.91, reach:2.02, spread:0},
  viper:   {gun:'rockets',cadence:21,power:14n,height:2.01,reach:1.11, spread:0.363},
  storm:   {gun:'voltaic',cadence:12,power:6n, height:2.02,reach:1.37,spread:0},
  lance:   {gun:'rail',   cadence:18,power:12n,height:1.93,reach:2.35,spread:0},
  hammer:  {gun:'napalm', cadence:11,power:6n, height:1.96,reach:1.68,spread:0.242},
  polar:   {gun:'frost',  cadence:8, power:4n, height:2.07,reach:1.53,spread:0.205},
  eclipse: {gun:'gravity',cadence:22,power:11n,height:2.09,reach:1.4,spread:0},
  howitzer:{gun:'mortar',cadence:28,power:15n,height:1.97,lift:0.614,reach:1.74,spread:0}
}

export const armIds = Object.keys(arms)
export const turretIds = Object.keys(emplacements)
