import theaters from '../assets/theaters.webp'
import well from '../assets/well.webp'
import harbor from '../assets/harbor-enemies.webp'
import metro from '../assets/metro-enemies.webp'
import forge from '../assets/forge-enemies.webp'
import astral from '../assets/astral-enemies.webp'
import final from '../assets/final-enemies.webp'
import thunder from '../assets/god-thunder.webp'
import cinders from '../assets/god-cinders.webp'
import time from '../assets/god-time.webp'
import mirror from '../assets/god-mirror.webp'
import aegis from '../assets/god-aegis.webp'
import blades from '../assets/god-blades.webp'
import { sheets, plates } from './statue-art.js'
import { cores } from './cores.js'
import { schools } from './schools.js'

// The offline art URLs are large. Each sheet gets a single CSS rule on
// first use. The codex and the draft then only change the crop coordinates.
const enemies=[harbor,metro,forge,astral,final]
const figures=[thunder,cinders,time,mirror,aegis,blades]
const installed=new Set()
let style
function plate(key,url,index=0,cols=1,rows=1,aspect=1) {
  if(!installed.has(key)){
    if(!style)style=document.head.appendChild(document.createElement('style'))
    style.sheet.insertRule('.art-'+key+'{background-image:url("'+url+'")}')
    installed.add(key)
  }
  const col=index%cols,row=Math.floor(index/cols)
  const x=100*col/Math.max(1,cols-1), y=100*row/Math.max(1,rows-1)
  return '<span class="artPlate art-'+key+(aspect===1?' squareArt':'')+'" aria-hidden="true" style="--ar:'+aspect+';background-size:'+(cols*100)+'% '+(rows*100)+'%;background-position:'+x+'% '+y+'%"></span>'
}

export function sceneArt(arena){
  return arena===4?plate('well',well,0,1,1,16/9):plate('stage',theaters,arena,2,2,16/9)
}
export function enemyArt(arena,index){
  return plate('field'+arena,enemies[arena],index,arena===4?3:4,2)
}
export function deityArt(index){
  return plate('god'+index,figures[index],0,1,1,2/3)
}
export function flowArt(id){
  const key=schools[id].relic
  // Atlas UVs run from the bottom up, CSS backgrounds from the top down.
  const [page,from,width,y=0,height=1]=plates[cores[key].art||key]
  const cols=1/width,rows=1/height
  const cell=(rows-1-y*rows)*cols+from/width
  return plate('stone'+page,sheets[page],cell,cols,rows,rows===1?2/3:1)
}

const ink={
  blood:'#c1f669',elements:'#88d9ff',surge:'#ee96ff',sentry:'#ff9ebd',
  rail:'#ffc456',volley:'#69eeff',ice:'#a6f4ff',fuse:'#ffb36f',hunt:'#ff8464',
  dash:'#80ffdc',rage:'#ff987c',well:'#d9a2ff',ward:'#97ffc1',pulse:'#ffcc80',
  charge:'#ffdd89',seeker:'#ffd279',burn:'#ff9956',cut:'#ffa9a1',traps:'#ffaed7',prism:'#87f2f8'
}
export const flowInk=id=>ink[id]||'#e1b2ff'
export const pad=n=>String(n).padStart(2,'0')
