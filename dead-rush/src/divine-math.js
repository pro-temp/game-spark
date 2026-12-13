export const ruin=1.73
export const sat=x=>Math.max(0,Math.min(1,x)), mix=(a,b,x)=>a+(b-a)*x, smooth=x=>(x=sat(x),x*x*(3-2*x)), ease=(a,b,x)=>smooth((x-a)/(b-a))
export const tau=Math.PI*2
export const frac=x=>x-Math.floor(x), rand=i=>frac(Math.sin(i*193.71+81.03)*8931.622)
export const {sin,cos,sqrt,pow,abs,floor,exp,max,min}=Math
export const bump=(x,w)=>Math.exp(-x*x/(w*w))
export const env=(t,attack,hold,release)=>sat(t/attack)*(1-smooth((t-hold)/release))
