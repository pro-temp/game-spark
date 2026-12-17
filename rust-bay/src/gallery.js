import { Group, Scene, Mesh, HemisphereLight, DirectionalLight, OrthographicCamera, WebGLRenderer } from 'three'
import { menu, codex, giants, page, escapeHTML } from './copy.js'
import { armIds, turretIds, arms, emplacements } from './arsenal.js'
import { elites, sectorAt, firstEncounter } from './harbor.js'
import { profile } from './tide.js'
import { paint } from './surface.js'
import { Giant } from './giant.js'
import { Figures } from './figures.js'
import { weaponGeometry } from './weapons.js'
import { buildTurret, animateTurret } from './turrets.js'

const groups=[armIds,turretIds,['worker','runner','heavy','ram',...elites,'brood'],giants.map((_,i)=>i)]
const $=id=>document.getElementById(id)
const small=(label,value)=>'<span>'+escapeHTML(label)+'<b>'+escapeHTML(String(value))+'</b></span>'

// Project the exact triangles onto the belt for a consistent silhouette at any DPI.
const icons=new Map()
export function silhouette(id) {
  if(!icons.has(id)){
    const canvas=document.createElement('canvas')
    canvas.width=192
    canvas.height=72
    const c=canvas.getContext('2d'),geo=weaponGeometry(id)
    geo.computeBoundingBox()
    const {min,max}=geo.boundingBox,points=geo.attributes.position,indices=geo.index.array
    const scale=Math.min(184/(max.z-min.z),65/(max.y-min.y))
    c.translate(96,36)
    c.scale(scale,-scale)
    c.translate(-(max.z+min.z)/2,-(max.y+min.y)/2)
    c.fillStyle='#e2f5ff'
    c.strokeStyle=c.fillStyle
    c.lineWidth=0.006
    c.beginPath()
    for(let i=0;i<indices.length;i+=3){
      const a=indices[i],b=indices[i+1],d=indices[i+2]
      const x=points.getZ(a),y=points.getY(a),xx=points.getZ(b),yy=points.getY(b),z=points.getZ(d),w=points.getY(d)
      if((xx-x)*(w-y)<=(yy-y)*(z-x))continue
      c.moveTo(x,y)
      c.lineTo(xx,yy)
      c.lineTo(z,w)
      c.closePath()
    }
    c.fill()
    c.stroke()
    icons.set(id,canvas.toDataURL())
  }
  return icons.get(id)
}

function specialStat(gun){
  if(gun.chain)return small(menu.cluster,menu.count(gun.chain))
  if(gun.pull)return small(menu.pull,menu.distance(gun.pull))
  if(gun.blast||gun.lob)return small(menu.range,menu.distance(gun.blast||gun.lob))
  if(gun.bounces)return small(menu.rebound,menu.nTimes(gun.bounces))
  if(gun.fragments)return small(menu.forks,gun.fragments)
  if(gun.freeze)return small(menu.freeze,menu.seconds(gun.freeze))
  if(gun.corrode)return small(menu.erosion,menu.seconds(gun.corrode))
  return small(menu.through,menu.count(gun.pierce+1))
}

export class Gallery {
  constructor() {
    const r=new WebGLRenderer({alpha:true,antialias:true})
    this.renderer=r
    const canvas=r.domElement
    canvas.setAttribute('aria-label',page.zoom)
    const stage=this.stage=new Scene()
    this.camera=new OrthographicCamera(-1,1,1,-1,0.01,64)
    this.metal=paint()
    stage.add(new HemisphereLight(0xfff6ee,0x95b3dc,2.17))
    for(const [c,k,x,y,z] of [[0xffe4c7,2.23,4,6,3],[0x77cfff,3.7,-6,3,-4],[0xffad6b,2.5,2,2,-5]]){
      const light=new DirectionalLight(c,k)
      light.position.set(x,y,z)
      stage.add(light)
    }
    const model=this.model=new Group()
    stage.add(model)
    this.pivot=new Group()
    model.add(this.pivot)
    this.parts=new Map()
    this.monsters=new Group()
    this.figures=new Figures(this.monsters,paint('cloth'),paint('rotten'))
    this.pivot.add(this.monsters)
    this.giant=new Giant(this.pivot)
    this.arm=new Mesh(weaponGeometry('carbine'),this.metal)
    this.pivot.add(this.arm)
    this.t=0
    canvas.addEventListener('pointerdown',e=>{
      if(e.button!==0)return
      this.drag={x:e.clientX,y:e.clientY,yaw:this.yaw,pitch:this.pitch}
      canvas.setPointerCapture(e.pointerId)
    })
    canvas.addEventListener('pointermove',e=>{
      if(!this.drag)return
      this.yaw=this.drag.yaw+(e.clientX-this.drag.x)*0.016
      this.pitch=Math.max(-0.88,Math.min(0.93,this.drag.pitch+(e.clientY-this.drag.y)*0.009))
    })
    canvas.addEventListener('lostpointercapture',()=>{this.drag=null})
  }

  mount(game) {
    $('inspection').append(this.renderer.domElement)
    this.sector=game.sector
    this.at=[armIds.indexOf(this.sector.guns[0]),turretIds.indexOf(this.sector.towers[0]),groups[2].indexOf(this.sector.threats[0]),this.sector.area]
    this.turn('0')
  }

  jump(index){
    this.at[this.group]=index
    this.turn(String(this.group))
  }

  turn(action) {
    if(action==='prev'||action==='next'){
      const size=groups[this.group].length
      this.at[this.group]=(this.at[this.group]+(action==='prev'?-1:1)+size)%size
    }else this.group=Number(action)
    const kind=this.group,index=this.at[kind],id=groups[kind][index]
    const [name,description]=kind===3?giants[id]:codex[id]
    $('bookTabs').querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===kind)))
    $('bookCount').textContent=menu.index(menu.sections[kind],index+1,groups[kind].length)
    const pick=$('pickModel')
    if(pick.dataset.group!==String(kind)){
      pick.dataset.group=kind
      pick.replaceChildren(...groups[kind].map((key,i)=>new Option((kind===3?giants[key]:codex[key])[0],String(i))))
    }
    pick.value=String(index)
    pick.title=name
    $('objectHelp').textContent=description
    const inZone=[this.sector.guns,this.sector.towers,this.sector.threats,[this.sector.area]][kind].includes(id)
    $('objectStatus').textContent=inZone ? kind<2?menu.roster:menu.opposition:''
    this.model.rotation.set(0,0,0)
    this.pivot.position.set(0,0,0)
    this.arm.visible=kind===0
    this.monsters.visible=kind===2
    this.giant.root.visible=kind===3
    for(const p of this.parts.values())p.root.visible=false
    this.yaw=kind===0 ? -1.85 : kind===1 ? -0.841 : -0.363
    this.pitch=[0.169,0.484,0.131,0.178][kind]
    this.drag=null
    this.t=0
    const stats=$('objectStats')
    if(kind<2){
      const tower=kind===1
      const mount=tower?emplacements[id]:null,gun=arms[tower?mount.gun:id]
      stats.innerHTML=small(menu.hit,menu.statFire(gun.power*(tower?mount.power:1n),gun.count))+
        small(menu.rate,menu.value(+(60/(tower?mount.cadence:gun.cadence)).toFixed(1)))+
        specialStat(gun)
      if(tower){
        if(!this.parts.has(id))this.parts.set(id,buildTurret(this.pivot,this.metal,id))
        this.tower=this.parts.get(id)
        this.tower.root.visible=true
        this.turret={type:id,side:-1,yaw:0,spin:0,recoil:0}
        this.pivot.position.y=-1.441
        this.height=3.913
        this.width=4.91
      }else{
        this.arm.geometry=weaponGeometry(id)
        this.arm.geometry.computeBoundingBox()
        const {min,max}=this.arm.geometry.boundingBox
        this.arm.position.set(0,-(max.y+min.y)/2,-(max.z+min.z)/2)
        this.width=(max.z-min.z)*1.32
        this.height=Math.max(this.width*0.342,(max.y-min.y)*1.397)
      }
    }else if(kind===2){
      const [hp,speed,,scale]=profile[id]
      const beast=id==='brood'||id==='hound'
      this.unit={type:id,x:0,z:0,id:index+1,skin:(index*7)%12,scale:1,phase:0.15,yaw:0,walk:0.31,flash:0,air:0,armor:1n}
      this.pivot.position.y=beast?id==='brood'?-0.414:-0.561:-0.981
      this.height=beast?1.731:2.384
      this.width=2.216
      stats.innerHTML=small(menu.hp,hp)+small(menu.speed,menu.speedValue(speed))+small(menu.size,menu.scale(scale))
    }else{
      const sector=sectorAt(firstEncounter(id)-1)
      this.giant.select(id,sector.hue)
      this.boss={x:0,y:0,z:0,phase:'hunt',stride:0,clock:0,period:1,yaw:0,flash:0}
      this.pivot.position.y=-3.061
      this.height=7.663
      this.width=7.036
      stats.innerHTML=small(menu.tier,menu.region(sector.number))+small(menu.regionName,sector.name)
    }
    this.draw(0,false)
  }

  draw(dt,motion) {
    const r=this.renderer,c=this.camera,canvas=r.domElement
    const w=canvas.clientWidth,h=canvas.clientHeight
    if(!w || !h) return
    const ratio=Math.min(2,devicePixelRatio),width=Math.round(w*ratio),height=Math.round(h*ratio)
    if(canvas.width!==width||canvas.height!==height)r.setSize(width,height,false)
    const aspect=w/h
    c.top=Math.max(this.height,this.width/aspect)/2
    c.bottom=-c.top
    c.left=-c.top*aspect
    c.right=-c.left
    c.position.z=15
    c.updateProjectionMatrix()
    if(!this.drag && motion)this.t+=dt
    const t=this.t
    this.model.rotation.set(this.pitch,this.yaw+0.24*Math.sin(t*0.674),0,'XYZ')
    if(this.group===1){
      this.turret.spin=t*2.47
      animateTurret(this.tower,this.turret,1,t)
    }else if(this.group===2){
      this.unit.phase=0.16+0.36*Math.sin(3.83*t)
      this.figures.enemy(this.unit,t)
      for(const b of this.figures.batches)b.flush()
    }else if(this.group===3){
      this.boss.stride=0.31*Math.sin(2.37*t)
      this.giant.draw({boss:this.boss,outcome:''},t,()=>{},0)
    }
    r.render(this.stage,c)
  }
}
