import {ease,rand,ruin,tau,mix,cos,sin,max,exp,floor} from './divine-math.js'
export const sides=[-1,1]
const amber=0xffbd51
export function arc(l,x,y,s,r,ang,w,c,a,tilt=0,n=60,span=tau,stretch=1){
 let px,py,ps
 const ct=cos(tilt),st=sin(tilt)
 for(let j=0;j<=n;j++){
   const theta=ang+j*span/n
   const dx=r*cos(theta),dy=r*sin(theta)*stretch
   const X=x+dx,Y=y+dy*st,S=s+dy*ct
   if(j)l.line(px,py,ps,X,Y,S,w,c,a)
   px=X;py=Y;ps=S
 }
}
export function wheel(p,l,x,y,s,r,t,c,k,vertical,rich=true){
 if(k<=0||r<.1)return
 const angle=vertical?Math.PI/2:0
 arc(l,x,y,s,r,t,.038,c,.8*k,angle,72)
 arc(l,x,y,s,r*.936,-t,.073,c,.65*k,angle,72)
 if(rich)arc(l,x,y,s,r*.78,t,.033,c,.7*k,angle,54)
 const n=rich?72:36
 for(let j=0;j<n;j++){
    const a=j*tau/n+t
    const u=cos(a),v=sin(a),big=j%(n/12)===0
    const d=(big?.115:j%2?.032:.055)*k*r
    const m=r*.874
    const X=x+u*m,Y=y+(vertical?v*m:0),S=s+(vertical?0:v*m)
    p.tile.put(X,Y,S,d,.055,.058,big?0xffdb86:0xaa7b37,0,vertical?0:a,vertical?a:0)
    if(big) {
       l.star(X,Y,S,.21,.36,c,.61*k,a)
       p.star.put(X,Y,S,.075*k,.11*k,.09*k,0xffedab,t,a)
    }
 }
 if(rich)for(let j=0;j<12;j++) {
   const a=j*tau/12-t*.53
   arc(l,x,y,s,r*1.043,a,.086,c,k*.88,angle,5,.413)
 }
}
export function bolt(l,x,y,s,xx,yy,ss,width,c,seed,heat,branches=2,n=14){
 if(heat<=0)return
 if(l.quiet){l.line(x,y,s,xx,yy,ss,width*.83,c,heat*.58);return}
 let px=x,py=y,pz=s
 for(let j=1;j<=n;j++){
   const k=j/n, jolt=Math.sin(Math.PI*k)*width*2.65
   const X=mix(x,xx,k)+(rand(seed+j*23.1)-.5)*jolt
   const Y=mix(y,yy,k)+(rand(seed+j*7.82)-.5)*jolt
   const S=mix(s,ss,k)+(rand(seed+j*4.9)-.5)*jolt
   l.line(px,py,pz,X,Y,S,width*1.88,c,.52*heat)
   l.line(px,py,pz,X,Y,S,width*.54,c,heat*1.21)
   if(branches>0&&j%5===3){
     const d=(rand(seed+j*.44)-.5)*width*19
     bolt(l,X,Y,S,X+d,Y-(1+rand(seed+j))*width*4.44,S+1.24,width*.36,c,seed+84*j,heat*.77,branches-1,6)
   }
   px=X;py=Y;pz=S
 }
}
export function burst(p,l,b,x,s,t,color,r=3,hot=false,qty=28){
 if(t<0||t>1.08)return
 const k=1-ease(.28,1.08,t),d=1-exp(-6*t),h=exp(-4*t)
 l.wave(x,s,r*d*1.27,color,k)
 l.wave(x,s,r*d*.81,0xffe7a0,k*.75)
 l.light(x,s,r,r,color,k)
 l.star(x,.71,s,r*2.32,r*.43,color,h)
 l.star(x,1.44,s,r*.66,r*1.61,color,h*.88)
 if(hot){
   for(let i=0;i<9;i++){
     const a=tau*i/9,u=x+cos(a)*d*r*.56,v=s+sin(a)*d*r*.54
     b.add(8,u,1.02+t*3.3,v,3.33*d,3.86*d,i+t,0x341c19,k*.63)
     l.fire(u,.83+t*1.3,v,1.5*d,1.9*d,t+i,0xff3a09,k)
   }
 }
 for(let i=0;i<qty;i++){
    const a=i*2.4+sin(x),speed=r*(.5+rand(i)*1.7)
    const dx=cos(a)*speed,dz=sin(a)*speed,vy=1.56+rand(i*82)*7.4
    const y=.25+vy*t-10.6*t*t
    if(y<0)continue
    const u=x+dx*t,v=s+dz*t
    const size=.05+.12*rand(i*13.7)
    const cc=i%3===1?0xffeea2:color
    if(i%2===1)p.rock.put(u,y,v,size,.68*size,.77*size,hot?0x4e352b:0x414f61,t*11+i,t*16,i+t*5)
    else p.star.put(u,y,v,size*.56,size*1.67,size*.5,cc,i*3,t*7,t*6)
    l.trail(u-dx*.09,y-(vy-21.2*t)*.091,v-dz*.09,u,y,v,.13,cc,k)
 }
}
export function altar(p,b,l,t,m,i){
 const age=t-ruin,k=ease(-.18,.47,t)*(1-ease(.02,.65,age))
 if(age>1.13)return
 const r=4.33+.26*sin(t*2)+max(0,age)*3
 if(k>.005){
  wheel(p,l,0,5.8,12.55,r,t*.25,amber,k,true,true)
  wheel(p,l,0,.18,10.5,5.35,-t*.27,m.color,k,false,false)
  l.light(0,10.55,6.22,4.73,m.color,k*.91)
  for(let j=0;j<12;j++){
    const a=j*tau/12-t*.241,u=cos(a),v=sin(a)
    const rr=r*1.08
    p.star.put(u*rr,5.8+v*rr,12.38,.149*k,(j%3===0?1.14:.62)*k,.21*k,0xbd8236,0,t*.1,a-Math.PI*.5)
    l.trail(u*(r+1.38),5.8+v*(r+1.38),12.45,u*r,5.8+v*r,12.44,.37,m.color,k*.81)
  }
  for(const side of sides)for(let j=0;j<3;j++){
     const x=side*(3.92+j*.73),s=10.55+(j%2?1:0)
     const top=(3.1+1.37*j+sin(t*2.5+j*.54))*k
     l.trail(x,top*1.66,s,x,.1,s,.42-j*.05,m.color,k*.85)
     l.star(x,top,s,.49,.85,m.hot,k*.95)
     l.light(x,s,2.1,3.1,m.color,k*.86)
  }
  for(let j=0;j<126;j++){
    const u=(t*(.23+.19*rand(j))+j*.618)%1
    const a=t*(.87+rand(j))+.84*j
    const xx=cos(a)*(3.24+2.72*rand(j*15)),s=10.7+sin(a)*2.2
    const y=11.5*u
    const pow=k*sin(Math.PI*u)*(.55+.33*sin(t*9+j))
    l.trail(xx+sin(a)*.24,y-.33,s,xx,y,s,.078,j%2?m.hot:m.color,pow)
    if(j%4===0)l.star(xx,y,s,.145,.29,m.hot,pow)
  }
  if(i===0)for(const d of sides){
    bolt(l,d*1.83,10.2,11,d*5,.04,10.5,.22,m.color,Math.floor(t*8)+d*4,k*.79,1)
  }
 }
 if(age<0){
   const glow=ease(-.38,.0,age)
   l.star(0,5.1,8,1+glow*10,.32,m.hot,glow*.98)
   l.star(0,5.1,8,glow*3,glow*3,m.color,glow*.61,t)
   return
 }
 const power=exp(-age*3)
 l.star(0,5.35,9.2,10.4,.43,m.hot,power*1.84)
 l.star(0,5.1,9.3,1.58,8,m.color,power*1.6)
 l.star(0,5.1,9.3,5.84,5.84,m.hot,power*1.19,t)
 l.wave(0,10,14*(1-power),m.color,power*2)
 for(let j=0;j<115;j++){
   const a=j*2.4,dist=(5+rand(j)*10)*age
   const x=cos(a)*dist,y=5.1+sin(a)*dist-age*age*7.1,s=10.3+(rand(j+6)-.64)*dist
   if(y<0)continue
   const r=.034+.092*rand(j)
   l.trail(x*.61,mix(5.1,y,.61),mix(10.3,s,.61),x,y,s,r*1.5,j%3?m.color:m.hot,power*1.8)
   p.star.put(x,y,s,r*k,r*2*k,r*k,j%2?m.hot:m.color,t,j,29*t+j)
 }
 burst(p,l,b,0,10.3,age,m.color,7.6,false,36)
}
