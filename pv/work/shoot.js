import {Game, STEP} from '../../dead-rush/src/game.js'
import {View} from '../../dead-rush/src/view.js'
import {Effects} from '../../dead-rush/src/effects.js'
const clamp=x=>Math.min(1,Math.max(0,x))
const ease=x=>1-(1-clamp(x))**3
const mix=(a,b,u)=>a+(b-a)*u
const canvas=document.createElement('canvas')
const v=new View(canvas,document.createElement('canvas'))
const gl=v.renderer.getContext()
const db=gl.getExtension('WEBGL_debug_renderer_info')
console.log(gl.getParameter(db.UNMASKED_RENDERER_WEBGL))
window.ready=Promise.all([v.bridge.ready,v.cast.ready,...[2,6].map(n=>v.cast.chiefs.prepare(n).ready)]).then(()=>true)
let g,fx,scene=-1,sim,roll,seed,events=[],frameN=0
function init(n) {
 scene=n;sim=0
 seed=42+n*77;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 fx=new Effects({play:evt=>{if(['reflect','whiteout','breakIce','clear','star','prism','solar'].includes(evt))events.push([frameN,evt])}})
 g=new Game(fx)
 g.reset('range',[0,1,2,5].includes(n)?'frost':'guard')
 g.picks=[];g.pods=[];g.armory.wave=g.gates.wave=g.wave;g.gates.times=[]
 g.charge=100;g.scale=4.8;g.distance=6
 let h=g.hero,L=g.level
 const crowd=(start,rows,step=1.75,width=12.8)=>{
  for(let j=0;j<rows;j++)g.pack(start+j*step,j%2?10:11,0,width,j%4===1?['walker','walker','tank','walker','walker','walker']: 'walker')
 }
 const boss=(id,z)=>{g.spawnBoss(id);g.boss.s=z;g.boss.age=1.6;g.boss.track=-.43;g.boss.attack=7;fx.trauma=0}
 if(n===0){
  g.gunTime=6;crowd(7.8,14,1.66);g.pack(7.2,4,0,9,['walker','tank','walker','runner'])
  g.targets[g.targets.length-1].speed=5.1
 }else if(n===1){
  g.gunTime=6;boss(6,12.6);g.boss.track=-.21;g.boss.windup=.43;g.boss.enraged=true
 }else if(n===2){
  h.x=-2.6;g.distance=0;crowd(6.1,16,1.65)
  Object.assign(L,{split:2,pierce:1,rapid:1})
  g.scale=5.3
 }else if(n===3){
  h.x=2.12;crowd(5,16);g.distance=3
  Object.assign(L,{split:3,power:1,rapid:2})
  g.pack(17,8,0,12,'runner')
 }else if(n===4){
  g.distance=28;h.x=-.5;boss(2,9.6);g.boss.track=-.04;g.boss.round=0;g.boss.attack=.05;g.boss.enraged=true
  g.pack(14,10,0,12);crowd(18,7)
  Object.assign(L,{split:4,power:2,rapid:2})
  g.skillLeft=3.8;g.shields=0
 }else if(n===5){
  g.distance=4;crowd(5,15,1.86);h.x=-2.9;g.mount='prism'
  Object.assign(L,{split:4,power:4,rapid:3,pierce:2})
  g.skillLeft=3;g.armory.cool=.05
 }else{
  g.distance=8;boss(6,8.45);g.boss.track=-.74;g.boss.enraged=true
  g.pack(6,3,-4.9,2);g.pack(6,3,4.9,2);crowd(13,9)
  Object.assign(L,{split:3,power:2,rapid:1})
  g.boss.hp=450
  g.mount='star';g.armory.cool=.085
 }
}
function step(){
 let u=sim/60
 if(scene===2){
  g.input.target=u<.77 ? -2.6+u*3.93:.42+1.1*Math.sin((u-.77)*2.5)
  if(sim===45)g.unleash()
 }
 if(scene===3){
  g.input.target=2.12-2.6*Math.sin(Math.min(u*2.29,2.6))
  if(sim===30)g.unleash()
 }
 if(scene===4)g.input.target=-.5+1.75*Math.max(0,u-1.04)
 if(scene===5)g.input.target=-2.9+5.5*ease(u*.75)
 if(scene===6){g.input.target=-1.1+u*2.25;if(sim===32)g.unleash()}
 g.step(STEP);fx.step(STEP);sim++
}
function cam(x,y,z,tx,ty,s,fov,r=0){
 let t=fx.trauma*.16
 v.camera.position.set(x+t*Math.sin(9.234*frameN),y+t*Math.cos(11.13*frameN),z)
 v.camera.lookAt(tx,ty,-s);v.camera.rotateZ(r)
 v.camera.fov=fov;v.camera.updateProjectionMatrix()
}
function render(f){
 frameN=f
 let n=f<60?0:f<90?1:f<450?2:f<705?3:f<810?4:f<870?5:6
 let j=f-[0,60,240,600,705,810,870][n],t=j/60
 if(scene!==n||j===0)init(n)
 let target=j
 if(n===2){
  if(j>=105 && j<150)target=155+(j-105)
  if(j>=150)target=j+172
 }
 if(n===4)target=j+10
 while(sim<target)step()
 const x=g.hero.x
 if(n===0){
  let a=ease(t*.91)
  cam(-2.35+3.1*t,6.6-4.05*a,1.5-.68*t,0,1.17,9-2.5*t,44+1.6*t,-.055+.086*t)
 }else if(n===1){
  cam(.34-1*t,3+1.18*t, -1.5-t*3,0,3.48+.82*t,g.boss.s,43-7*t,.05-.14*t)
 }else if(n===2){
  if(j<105){
   let q=ease(t/1.72)
   cam(x*.61+2.3-3.2*q,4.9+3.55*q,5.87+1.86*q,x*.35,.65,4.08-.28*q,46.5+.85*q,-.055+.069*q)
  }else if(j<150){
   let q=(j-105)/45
   cam(-4.8+2.1*q,2.85-.78*q,.3+1*q,-1.5+1.6*q,1.27,6.65,40,.063-.08*q)
  }else{
   const u=t-2.5,q=ease(u)
   cam(2.53-2.41*q,9.1+q*1.61,6.82+1.66*q,0,.56,5.2,46.5+.45*q,.026*(1-u))
  }
 }else if(n===3){
  let q=ease(t*.63)
  cam(x*.52-2.1+3*q,5.82+2.33*q,6.39+1.56*q,x*.59,.73,3.67,47.5, .064-.078*q)
 }else if(n===4){
  let q=t/1.75
  cam(1.56-q*3.8,6.52-q*1.61,8.45-1.03*q,-.1,1.46,4.15,46,.024-q*.062)
 }else if(n===5){
  let q=t
  cam(x*.76-2.4+q*4.15,10-q*3.9,7.76-q*1.93,x*.77,.83,4.96,47,-.086+.132*q)
 }else{
  cam(-.61+1.97*t,4.41+t*2.1,7.22+1.55*t,.03,1.56,4.51,46.3,.036-.062*t)
 }
 v.bridge.draw(g);v.cast.draw(g);const front=n===0||n===1||f>=345&&f<390;if(front){v.cast.players[g.operator].mesh.count=0;v.cast.guns.base.mesh.count=0};fx.draw(g,v.sprites);v.renderer.render(v.scene,v.camera)
 return {n,t:sim,x:x.toFixed(2),skill:g.skillLeft.toFixed(2),enemies:g.targets.length,boss:g.boss&&Math.round(g.boss.hp),events:events.splice(0)}
}
window.capture=f=>{let info=render(f);return [info,canvas.toDataURL("image/jpeg",.975).split(',')[1]]}


