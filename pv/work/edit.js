const W=1920,H=1080,half=Math.PI,TAU=2*half
const plane=(w=W,h=H)=>Object.assign(document.createElement('canvas'),{width:w,height:h})
const main=plane(),c=main.getContext('2d',{alpha:false})
const load=async src=>{let img=new Image();img.src=src;await img.decode();return img}
const clip=x=>Math.max(0,Math.min(1,x))
const out=x=>1-(1-clip(x))**4
const smooth=x=>clip(x)**2*(3-2*clip(x))
const mod=(x,v)=>(x%v+v)%v
const rgen=s=>()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)
const cold='#51E9FF',warm='#FF6721'
const theme=[
 {col:cold,ink:'#01152B',light:'#C9F9FF',shadow:'#0075BD',mid:'#22C5FF',name:'霜翎',role:'冰控兵',power:'极寒封锁',icon:'M12 2v20M9 4l3 3 3-3m-6 16 3-3 3 3M3 7l18 10M3 17 21 7M3 11l4-2-1-4m12 14-1-4 4-2M3 13l4 2-1 4m12-14-1 4 4 2'},
 {col:warm,ink:'#200605',light:'#FFEEBE',shadow:'#BA1E01',mid:'#FF971B',name:'磐石',role:'重装兵',power:'反震壁垒',icon:'M12 2 3 6l2 9 7 7 7-7 2-9ZM8 12l3 3 5-6'}
]
let faces,logo
function poly(ctx,fill,xy){
 ctx.fillStyle=fill;ctx.beginPath();ctx.moveTo(xy[0],xy[1])
 for(let i=2;i<xy.length;i+=2)ctx.lineTo(xy[i],xy[i+1])
 ctx.closePath();ctx.fill()
}
function rect(color,a=1,x=0,y=0,w=W,h=H,q=c){
 q.save();q.globalAlpha*=clip(a);q.fillStyle=color;q.fillRect(x,y,w,h);q.restore()
}
function line(q,x,y,x1,y1,...colors){
 let g=q.createLinearGradient(x,y,x1,y1);colors.forEach((a,i)=>g.addColorStop(i/(colors.length-1),a));return g
}
function halo(q,x,y,w,h,col,a){
 if(a<=0)return
 q.save();q.globalAlpha*=clip(a);q.translate(x,y);q.scale(w,h)
 let g=q.createRadialGradient(0,0,0,0,0,1)
 g.addColorStop(0,col);g.addColorStop(.17,col+'A8');g.addColorStop(.47,col+'4A');g.addColorStop(1,col+'00')
 q.fillStyle=g;q.fillRect(-1,-1,2,2);q.restore()
}
function flare(x,y,col,intensity,b=1){
 c.save();c.globalCompositeOperation='lighter'
 halo(c,x,y,360*b,280*b,col,intensity*.48)
 halo(c,x,y,730*b,8*b,col,intensity*.92)
 halo(c,x,y,150*b,61*b,col,intensity*.84)
 halo(c,x,y,74*b,26*b,'#FFFFFF',intensity)
 c.restore()
}
function wear(q,seed,n,w,h){
 let r=rgen(seed)
 q.save();q.globalCompositeOperation='destination-out'
 for(let i=0;i<n;i++){
   let x=r()*w,y=r()*h,sz=.35+Math.pow(r(),8)*2.34
   q.globalAlpha=.25+r()*.7
   poly(q,'#000',[x-sz*1.64,y,x+sz,y-sz*.93,x+sz*.7,y+sz])
   if(i%11===0){
     for(let j=0;j<9;j++){
       let d=(r()-.5)*29
       q.fillRect(x+d,y-d*.44+r()*10,3.1*r(),2.7*r())
     }
   }
   if(i%96===0){
     let len=19+r()*128
     poly(q,'#000',[x,y,x+len,y-len*.47,x+len*.41,y-len*.165])
   }
 }
 q.restore()
}
function icon(q,m,x,y,w,color) {
 q.save();q.translate(x,y);q.scale(w/24,w/24);q.strokeStyle=color;q.lineJoin='round';q.lineCap='round';q.lineWidth=2.25;q.stroke(new Path2D(m.icon));q.restore()
}
function type(q,text,x,y,size,space,fill,thick=0){
 q.font='bold '+size+'px "Microsoft YaHei"';q.textBaseline='middle';q.fillStyle=fill
 for (let i=0;i<text.length;i++) {
   let px=x+i*(size+space)
   if(thick){q.strokeStyle=fill;q.lineWidth=thick;q.strokeText(text[i],px,y)}
   q.fillText(text[i],px,y)
 }
}
function paint(q,x,y,w,h,col,s){
 let r=rgen(s)
 q.save();q.translate(x,y);q.scale(w/600,h/108)
 poly(q,col,[0,9,204,3,183,7,560,0,511,6,600,5,565,22,591,20,542,51,567,50,532,70,562,68,496,98,509,101,72,98,0,106,30,91,-26,96,9,68,-20,63,24,41,-11,38,4,22,-18,19])
 for(let i=0;i<108;i++){
   let y0=5+r()*90,w0=r()*90,x0=i%2?-42+r()*67:455+r()*55
   q.globalAlpha=.32+r()*.68
   poly(q,col,[x0,y0,x0+w0+15,y0-r()*4,x0+4,y0+1.1+r()*3.1])
 }
 q.restore()
}
function nameplate(m,i){
 const a=plane(990,488),q=a.getContext('2d')
 let text=m.name
 q.lineJoin='round'
 q.save()
 q.translate(111,245);q.transform(1.14,0,-.165,1,0,0)
 const txt=(x,y,col,lineWidth)=>type(q,text,x,y,320,4,col,lineWidth)
 txt(5,19,'#020B16',36)
 txt(3,14,m.shadow,22)
 txt(1,9,'#03050F',22)
 txt(0,0,'#060812',21)
 let ink=line(q,0,-141,0,163,'#FFFFFF','#FFFFFF',m.light,i?'#FFAF66':'#72E3FF')
 txt(0,0,ink,8)
 q.restore()
 wear(q,99+i,1550,a.width,a.height)
 return a
}
function subplate(m){
 const a=plane(750,152),q=a.getContext('2d')
 q.save();q.translate(75,16);q.transform(1,0,-.14,1,0,0)
 paint(q,0,0,582,118,line(q,0,0,604,0,m.mid,m.col,m.mid),135)
 icon(q,m,43,18,73,'#020D1B')
 type(q,m.power,135,55,68,16,'#020D1B',2.5)
 q.restore()
 wear(q,74,260,a.width,a.height)
 return a
}
function stock(m,i){
 let a=plane(1140,620),q=a.getContext('2d'),r=rgen(462+i)
 q.translate(557,268)
 q.rotate(-.18)
 for(let j=0;j<53;j++){
   let x=r()*790-490,y=r()*271-80,w=80+r()*(540-x)
   q.globalAlpha=.12+r()*.73
   poly(q,j%2===0?m.shadow:m.mid,[x,y,x+w,y-56,x+Math.min(w*.62,260),y+r()*13])
 }
 q.globalAlpha=.97;paint(q,-411,-111,971,291,m.shadow,896)
 for(let i=0;i<440;i++){
   let x=r()*990-517,y=r()*330-164,s=r()**4*7+.35
   q.globalAlpha=.72*r()
   poly(q,m.col,[x-s,y,x+s*1.7,y-s,x+s,y+s])
 }
 return a
}
function badge(m,text){
 let a=plane(748,187),q=a.getContext('2d')
 q.save();q.translate(73,46);q.transform(1,0,-.14,1,0,0)
 paint(q,0,0,606,117,'#040911ed',37)
 poly(q,m.col,[14,3,112,-2,105,101,7,108])
 icon(q,m,24,13,73,'#06111B')
 type(q,text,135,52,67,8,'#FFFFFF',1.55)
 poly(q,m.col,[128,101,463,101,333,109,125,109])
 q.restore()
 return a
}
window.ready=(async()=>{
 const dir='../../dead-rush/assets/'
 let [f,g,h,l]=await Promise.all(['poster-frost','poster-guard','heroes','logo'].map(n=>load(dir+n+'.webp')))
 faces=h;logo=l
 theme.forEach((m,i)=>{
   m.art=i?g:f;m.plate=nameplate(m,i);m.sub=subplate(m);m.back=stock(m,i)
   m.a=badge(m,i?'免疫伤害':'冰封十米')
   m.b=badge(m,i?'受击反震':'碎冰清场')
 })
 return true
})()
const rad=plane(),rctx=rad.getContext('2d')
let vg=rctx.createRadialGradient(960,540,310,960,540,1114)
vg.addColorStop(0,'#00050B00');vg.addColorStop(.55,'#01050E25');vg.addColorStop(1,'#00040B95')
rect(vg,1,0,0,W,H,rctx)
function drift(t,i,strength,dir=i?1:-1){
 let r=rgen(478+i+dir)
 c.save();c.globalCompositeOperation='lighter'
 for(let j=0;j<199;j++){
  let z=.14+.91*r()**1.62
  let x=mod(2430*r()+dir*t*(155+465*z),2400)-240
  let y=mod(1290*r()+(i?-1:1)*t*(37+194*z),1280)-85
  let op=r()**1.26*strength*(.61+.36*Math.sin(6*t+j*3))
  let a=(2+13*r())*z
  let col=i?(j%3?'#FF6E16':'#FFC14A'):(j%3?'#5AC9FF':'#D0FCFF')
  c.globalAlpha=clip(op)
  if(j%4===0)halo(c,x,y,a*2.4,a*1.7,col,.48)
  poly(c,col,[x-a,y+a*.48,x+a,y-a*.41,x+a*.18,y+1+z*2.4])
 }
 c.restore()
}
function speed(t,m,strength){
 let r=rgen(578)
 c.save();c.globalCompositeOperation='lighter'
 for(let i=0;i<71;i++){
   let x=mod(r()*3020+t*3060,3020)-840,y=r()*1330-130,l=36+r()**3*910
   c.globalAlpha=clip(strength)*r()*.6
   poly(c,i%3===0?'#FFFFFF':m.mid,[x,y,x+l,y-l*.179,x+l*.18,y-l*.03+2*r()])
 }
 c.restore()
}
function center(img,x,y,scale=1,opacity=1,q=c){
 q.save();q.globalAlpha*=clip(opacity)
 q.drawImage(img,x-img.width*scale/2,y-img.height*scale/2,img.width*scale,img.height*scale);q.restore()
}
function portrait(i,t){
 let m=theme[i],k=out(t/.28)
 let scale=1.58+.26*(1-k)-.09*t
 let shake=Math.exp(-t*13)*24
 let x1=1948+Math.sin(173*t)*shake,y1=393-(i?418:472)*scale+t*21+Math.sin(111*t)*shake
 c.drawImage(m.art,x1-W*scale,y1,W*scale,H*scale)
 rect(line(c,0,0,1210,0,'#02050Cef',i?'#100603d2':'#01111add','#02081200'))
 rect(line(c,0,772,0,H,'#01071300','#01071392'))
 c.save();c.globalCompositeOperation='lighter'
 halo(c,140,730,1250,780,m.shadow,.29)
 halo(c,1915,874,525,545,m.col,.25)
 c.restore()
 c.drawImage(rad,0,0)
 c.save()
 c.translate(517+(1-k)*-170+11*t+shake*Math.cos(t*159),526+shake*Math.sin(t*198))
 c.rotate(-.074)
 let burst=out((t-.04)/.31)
 c.save();c.scale(.55+burst*.45,.8+burst*.2)
 center(m.back,-8,18,1,burst)
 c.restore()
 c.save();c.transform(1,0,-.17,1,0,0)
 c.globalAlpha=out((t-.096)/.26)
 let x=-347-240*(1-c.globalAlpha)
 for(let j=0;j<3;j++){
  let a=x+j*21
  poly(c,j?m.col:m.light,[a,-244,a+13,-244,a+4,-205,a-9,-205])
 }
 type(c,'全新英雄',x+83,-226,41,7,'#ffffff',.8)
 rect(m.mid,1,x+291,-241,3,36,c)
 type(c,m.role,x+319,-226,41,7,m.col,1)
 poly(c,m.mid,[x+488,-226,x+657,-226,x+489,-222])
 c.restore()
 let s=1+.5*(1-out(t/.22))+.012*t
 center(m.plate,0,-14,s,k)
 let sub=out((t-.21)/.24)
 center(m.sub,-52-492*(1-sub),225,.99,sub)
 c.restore()
 drift(t,i,1.08)
 speed(t,m,.2+.72*(1-k)+.84*smooth((t-1.74)/.26))
 if(t<.69)flare(84+1630*out((t-.1)/.53),697-t*80,m.col,Math.sin(half*clip((t-.094)/.54)),.88)
 let bright=.46+.16*Math.sin(t*15)+.57*Math.exp(-mod(t+.03,.25)*33)
 flare(1880,392+(i?337:308)*scale+t*21,m.col,bright,1.47)
}
function eyes(i,t){
 let m=theme[i],a=out(t/.15)
 let s=4.15+.31*t+.54*(1-a),x=i?427:397,y=i?237:294
 let u=960+70*(.5-t*2)*(i?1:-1)
 rect('#02040A')
 c.save()
 c.translate(960,540);c.rotate(-.065)
 let h=30+202*a+t*122+88*smooth((t-.42)/.08)
 c.fillStyle=m.mid;c.fillRect(-1050,-h-4,2100,h*2+8)
 c.beginPath();c.rect(-1050,-h,2100,h*2);c.clip()
 c.rotate(.065);c.translate(-960,-540)
 c.drawImage(faces,724*(1+i),0,724,724,u-x*s,540-y*s,724*s,724*s)
 rect(line(c,0,0,W,0,m.ink+'F7',m.shadow+'42','#08090900',m.shadow+'4F',m.ink+'ec'))
 c.restore()
 c.drawImage(rad,0,0)
 speed(t,m,.33+.65*(1-a));drift(t,i,1.05)
 flare(268+1300*t,582-h-t*94,m.col,.8,.75)
 flare(1800-740*t,493+h+t*44,m.col,.58,.94)
}
function end(t){
 let a=out(t/.32)
 rect('#05090F')
 for(let i=0;i<2;i++){
   let m=theme[i],dir=2*i-1
   let x=i?423:394, y=i?237:294
   let xc=960+dir*(485+90*(1-a)+8*t)
   let scale=(i?1.78:2.015)+.295*(1-a)+.035*t
   c.save();c.beginPath()
   c.moveTo(i?W:0,0);c.lineTo(1104,0);c.lineTo(800,H);c.lineTo(i?W:0,H);c.closePath();c.clip()
   c.drawImage(faces,(i+1)*724,0,724,724,xc-x*scale,359-y*scale,724*scale,724*scale)
   rect(line(c,i?1555:365,0,i?789:1127,0,m.ink+'00',m.ink+'23',m.ink+'d5'))
   c.globalCompositeOperation='lighter'
   halo(c,i?1018:940,357,562,850,m.shadow,.71)
   c.restore()
 }
 rect(line(c,0,366,0,1080,'#00040c00','#00081779','#02050bf5'))
 c.drawImage(rad,0,0)
 c.save();c.globalCompositeOperation='lighter'
 poly(c,'#77edff',[1104,0,1097,0,821,956])
 poly(c,'#FF800E',[1106,0,1112,0,821,956])
 halo(c,960,522,270,680,'#FFAB50',.28)
 c.restore()
 drift(t,0,.79);drift(t,1,1.02)
 let p=out((t-.39)/.18),sc=.585+.245*(1-p)+.011*(t-.5)
 let bounce=19*Math.exp(-Math.max(0,t-.48)*13)
 let cx=960+bounce*Math.cos(t*190),cy=665+bounce*Math.sin(t*227)
 if(t>.39){
    c.save();c.shadowBlur=40;c.shadowColor='#000000';c.shadowOffsetY=16
    center(logo,cx,cy,sc,p)
    c.restore()
 }
 let roll=out((t-.6)/.28)
 if(roll>0){
  c.save();c.translate(960,989);c.transform(1,0,-.17,1,0,0)
  c.globalAlpha=roll
  let ds=13+21*(1-roll)+t*1.6
  type(c,'全新英雄登场',-(6*43+ds*5)/2,-24,43,ds,'#FFEFD0',.75)
  poly(c,cold,[-205,-25,-435-18*t,-22,-210,-20])
  poly(c,'#FF632D',[205,-25,435+18*t,-27,210,-19])
  c.restore()
 }
 let amp=Math.exp(-Math.pow((t-.47)*5.8,2))
 flare(960,460,'#FFD680',amp,2.3)
 flare(427+970*smooth((t-.41)/1.2),925-140*smooth((t-.41)/1.2),'#FF9620',.95*Math.sin(clip((t-.45)/1.3)*half),.85)
}
function ice(t){
 if(t<0||t>.66)return
 let r=rgen(300),spread=1-Math.exp(-t*5)
 c.save()
 for(let j=0;j<420;j++){
  let z=.25+r()*.75,vz=r()*1.36
  let x=r()*1190-595,y=r()*324-162
  let dx=(x+(r()-.5)*1450)*.75,dy=-r()*480+65
  let perspective=1/Math.max(.12,1-vz*t*1.28)
  x=960+(x+dx*spread)*perspective
  y=404+(y+dy*spread+827*t*t)*perspective
  let f=r()**3, w=(2+18*f)*z*perspective, h=w*(1.35+r()*3.1)
  let spin=r()*TAU+7*t,shine=Math.sin(spin*2)*.42+.55
  c.save();c.globalAlpha=.82*(1-smooth((t-.21)/.4))
  c.translate(x,y);c.rotate(spin)
  let s=w*(.28+.71*shine)
  poly(c,j%2?'#7FEAFF':'#E9FEFF',[0,-h,-s,0,0,h*.4,s*.67,h*.21])
  poly(c,shine>.5?'#DAFCFF':'#1389BD',[0,-h,s*.67,h*.21,0,h*.4])
  c.restore()
 }
 c.restore()
}
function pop(f,from,to,key,id){
 if(f<from||f>=to)return
 let a=out((f-from)/10),b=smooth((f-to+8)/8)
 c.save();c.translate(384-569*(1-a)+92*b,908+32*b)
 c.rotate(-.069);center(theme[id][key],0,0,.94+.18*(1-a),a*(1-b));c.restore()
}
function fight(img,f){
 let t=f/60,i=f>=600&&f<810||f>=870?1:0
 let a=f<90?1:i
 let pulse=0
 const beats=[0,60,240,286,345,390,414,600,631,705,756,810,870,903,911]
 for(let beat of beats)if(f>=beat)pulse+=Math.exp((beat-f)/4.6)
 c.save()
 let mag=1+.048*pulse
 if(f<60)mag+=.07*clip(f/60)
 if(f>=345&&f<390)mag+=.07*(f-345)/45
 c.translate(960+Math.sin(f*2.05)*8*pulse,540+Math.cos(f*1.76)*9*pulse)
 c.scale(mag,mag);c.drawImage(img,-960,-540)
 c.restore()
 c.drawImage(rad,0,0)
 rect(line(c,0,833,0,H,'#00071100','#00041059'))
 c.save()
 c.globalCompositeOperation='lighter'
 let energy=(f<90?.28:.21)+pulse*.15
 halo(c,a?0:W,420,650,900,theme[a].shadow,energy)
 if(f>=286&&f<450)halo(c,960,446,1280,730,'#0A8FDB',.11)
 if(f>=630&&f<810)halo(c,968,870,562,590,'#F05818',.116)
 c.restore()
 drift(t,a,f<90?1.15:.69)
 if(f<90)speed(t,theme[1],.074)
 if(f>=286&&f<450)ice((f-414)/60)
 pop(f,290,387,'a',0);pop(f,391,449,'b',0)
 pop(f,636,703,'a',1);pop(f,739,810,'b',1)
}
function wipe(f,cut,i,len=7){
 let q=(f-cut)/len
 if(Math.abs(q)>=1)return
 let m=theme[i],k=1-Math.abs(q)
 c.save()
 let x=960+q*1720
 c.translate(x,540);c.transform(1,0,-.38,1,0,0)
 poly(c,m.shadow+'bf',[-290,-600,333,-600,177,595,-289,595])
 poly(c,m.col,[-240,-600,238,-600,294,565,-96,650])
 poly(c,'#F7FFFF',[-42,-570,204,-570,174,585,-148,585])
 for(let j=1;j<6;j++){
  let x=262+51*j
  poly(c,j%2?m.mid:m.shadow,[x+30*j,-620,x+30*j+11,-620,x-64,620])
  poly(c,m.col,[-x-193,-680,-x-70,-610,-x-125,520])
 }
 c.restore()
 flare(x,540,m.mid,k,2)
}
window.capture=async f=>{
 let t=f/60
 c.setTransform(1,0,0,1,0,0);rect('#030913')
 if(f>=90&&f<240||f>=450&&f<600){
  let i=f>=450?1:0
  let j=f-90-i*360
  if(j<30)eyes(i,j/60);else portrait(i,(j-30)/60)
 }else if(f>=930)end((f-930)/60)
 else fight(await load('shoot/'+String(f).padStart(4,'0')+'.jpg'),f)
 for(const [frame,col,opacity,decay] of [[0,'#F58235',.082,4],[60,'#FFBE62',.29,3],[90,'#91DAFE',.7,2.5],[120,'#B2F9FF',.69,3],[286,'#BFFEFF',.27,4],[345,'#69ECFF',.26,3],[390,'#CAF6FF',.3,2.1],[414,'#D8FFFF',.78,3.4],[450,'#FF611B',.63,2.3],[480,'#FFDE91',.68,3.5],[631,'#FF9334',.23,5],[705,'#FFB952',.31,2],[756,'#FFB343',.21,4],[810,'#7ADFFF',.42,2],[870,'#FFB464',.41,2.1],[911,'#FEE4A4',.51,4],[930,'#FFDAB7',.66,3.1],[960,'#FFF4B6',.59,3.7]]){
   if(f>=frame&&f<frame+decay*5)rect(col,opacity*Math.exp((frame-f)/decay))
 }
 wipe(f,240,0);wipe(f,600,1)
 rect('#020406',smooth((f-1085)/24))
 return [null,main.toDataURL('image/jpeg',.969).split(',')[1]]
}
