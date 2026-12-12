from pathlib import Path
import sys
root=Path(__file__).resolve().parent
sys.path.insert(0,str(root/'libs'))
sys.path.insert(0,str(root.parent))
import numpy as np, scipy.signal as sig, scipy.ndimage as nd
from master import write_master
S=48000; D=18.5; N=int(S*D); pi=np.pi; tw=pi*2
rng=np.random.default_rng(686)
rnd=rng.uniform
kickbus,bass,music,drums,fx,wash=[np.zeros((N,2)) for i in range(6)]
def sec(d):
    return np.arange(round(d*S))/S
def sat(x):
    return np.clip(x,0,1)
def norm(x):
    return x/(np.std(x)+1e-8)
def ns(t):
    return rng.standard_normal(len(t))
def hz(n):
    return 440*2**((n-69)/12)
def lp(x,h,order=2):
    return sig.sosfilt(sig.butter(order,h,fs=S,output='sos'),x,axis=0)
def hp(x,h,order=2):
    return sig.sosfilt(sig.butter(order,h,'highpass',fs=S,output='sos'),x,axis=0)
def bp(x,l,h):
    return hp(lp(x,h),l)
def hiss(t,l,h):
    return norm(bp(ns(t),l,h))
def cyc(hz,t):
    return np.sin(tw*hz*t)
def osc(freq):
    return np.sin(tw*np.cumsum(freq)/S)
def amp(t,a,d,r):
    return sat(t/a)*np.exp(-d*t)*sat((t[-1]-t)/r)
def mix(bus,at,sound,vol=1,pan=0):
    start=round(S*at)
    n=min(N-start,len(sound)); skip=max(0,-start)
    if n<=skip:return
    buf=sound[skip:n]*vol
    gains=np.sqrt([1-pan,1+pan])
    bus[start+skip:start+n]+=buf[:,None]*gains
def kick(at,v=1):
    t=sec(.42)
    fundamental=osc(49+114*np.exp(-t*34)+570*np.exp(-t*249))
    body=np.tanh(1.86*fundamental)*amp(t,.0009,8,.09)
    click=hiss(t,1080,8450)*np.exp(-t*360)*.29
    mix(kickbus,at,body+click,v*.75)
def crack(at,v=1):
    t=sec(.46)
    x=osc(185+206*np.exp(-t*58))*.6*np.exp(-t*26)
    for i in range(3):
        air=hiss(t,1280+i*580,8800)
        sh=np.exp(-t*(19+i*9))*.44
        p=sig.iirpeak(1940+i*1060,2.4,fs=S)
        body=np.exp(-t*24)*.19*norm(sig.lfilter(*p,air))
        mix(drums,at+i*.006,np.tanh(air*sh+body+x)*amp(t,.00065,1,.08),v*.31,[-.21,.29,0][i])
def hat(at,v=1,op=False):
    t=sec(.28 if op else .09)
    x=hiss(t,7000,14600)
    m=np.prod([np.sign(cyc(f,t)) for f in [508,880,1166,1793,2156,3138]],axis=0)
    mix(drums,at,(x+hp(m,8200)*.41)*amp(t,.001,14 if op else 53,.023),.066*v,rnd(-.48,.48))
def tom(at,n=43,vol=.65):
    t=sec(.67)
    for p in [-1,1]:
        f=hz(n)*rnd(.971,1.025)
        s=osc(f+1.45*f*np.exp(-t*28))
        s=.73*s+.38*osc(1.46*f+.7*f*np.exp(-t*17))*np.exp(-t*8)+.42*hiss(t,320,2400)*np.exp(-t*43)
        mix(drums,at+rnd(0,.005),np.tanh(s*1.4)*amp(t,.002,7,.15),.31*vol,p*.39)
def cym(at,vol=.7):
    t=sec(1.56)
    for p in [-1,1]:
        metal=np.sum([cyc(rnd(3000,12000),t) for j in range(15)],axis=0)
        s=(hiss(t,5700,15200)+.13*metal)*amp(t,.001,3.86,.25)
        mix(drums,at,s,.062*vol,p*.72)
def low(at,n,d,v=1):
    t=sec(d+.036);f=hz(n)
    angle=tw*(f*t+.052*(1-np.exp(-105*t)))
    core=np.sin(angle)
    x=core*1.4+.41*np.sin(2*angle)+.24*np.sin(3*angle)+.115*np.sin(5*angle)+.16*np.sin(2.009*angle)
    s=.58*core+.42*np.tanh(x*2.1)
    buzz=lp(np.tanh((x+np.sin(angle*3.986)*.62)*2.7),1010)
    mix(bass,at,(s*.67+buzz*.33)*amp(t,.003,.74,.044),.458*v)
def horn(at,n,d,v=.9,flame=False):
    t=sec(d+.067)
    for i in range(6):
        f=hz(n)*rnd(.992,1.008)
        # double reeds and brass with a short pitch dive
        ph=tw*f*(t+.002*(1-np.exp(-43*t)))+rnd(-.55,.59)
        x=np.zeros(len(t))
        for k in range(1,17):
            x+=np.sin(k*ph+.096*np.sin(t*31+i)+.059*k)*k**(-.96 if flame else -1.15)
        attack=sat(t/.02)
        mod=.41+.59*np.exp(-t*6.4)
        s=lp(x,580)+hp(x,590)*mod
        mix(music,at+.003*i,np.tanh(s*1.53)*amp(t,.008,.9,.105)*attack,.064*v,(2*(i%2)-1)*(.25+.28*(i//2)))
def stacc(at,n,d=.182,v=1,pan=-.2):
    t=sec(d+.1);f=hz(n)
    x=np.zeros(len(t))
    for i in range(3):
        p=tw*f*rnd(.993,1.008)*t
        x+=np.sin(p+.18)+np.sin(p*2)*.68+np.sin(p*3)*.43+np.sin(p*4)*.21+np.sin(p*5)*.23+np.sin(p*7)*.13
    mix(music,at,x/3*amp(t,.014,7.64,.085),.132*v,pan)
def pad(at,notes,d,v):
    t=sec(d+.22)
    for n in notes:
        for i in (-1,1):
            f=hz(n)*(1+.0027*i)
            ph=tw*f*t+rnd(-pi,pi)+.21*cyc(4,t)
            signal=np.sin(ph)+.44*np.sin(2*ph)+.2*np.sin(4*ph)
            mix(wash,at,signal*amp(t,.27,.12,.42),v*.04,i*.74)
def chime(at,n,vol=.75,pan=0):
    t=sec(1.52);f=hz(n)
    s=cyc(f,t)+.37*cyc(f*2.016,t)*np.exp(-t*3)+.26*cyc(f*3.99,t)*np.exp(-t*9)+.13*cyc(f*6.01,t)*np.exp(-t*23)
    for i,v in enumerate([1,.31,.17,.08]):
        mix(wash,at+.375*i,s*amp(t,.003,3.9,.21),.127*vol*v,pan if i%2==0 else -.7*pan)
def slam(at,vol=1,pitch=1):
    t=sec(1.87)
    sub=osc((39+104*np.exp(-t*16)+19*np.exp(-t*2.85))*pitch)
    mix(fx,at,np.tanh(1.64*sub)*amp(t,.002,2.94,.45),vol*.48)
    for p in [-1,1]:
        noise=.57*hiss(t,45,193)+.24*hiss(t,220,1320)*np.exp(-t*6)+.21*hiss(t,850,10400)*np.exp(-t*17)
        effort=np.tanh(noise*1.65)*amp(t,.003,4.4,.36)
        mix(fx,at+rnd(0,.014),effort,.35*vol,.72*p)
def rush(at,len1=.45,len2=.25,vol=1,ice=0):
    t=sec(len1+len2)
    for p in [-1,1]:
        env=(1-abs(t-len1)/np.where(t<len1,len1,len2)).clip(0,1)
        air=hiss(t,410+ice*1160,6300)
        wo=hiss(t,60,390)+.42*hiss(t,460,1170)+.26*air*env
        wind=wo*.7+ice*(air*.24+.14*osc(514+1486*env))
        mix(fx,at-len1+p*.008,wind*env**2.44,.154*vol,p*.87)
def impact(at,vol=.5,tone=0):
    t=sec(.17)
    s=osc((91+tone*22)+185*np.exp(-t*42)+313*np.exp(-t*110))*amp(t,.0007,25,.078)
    grain=(.21*hiss(t,220,2880)+.11*hiss(t,2100,9800))*np.exp(-t*46)
    mix(fx,at,np.tanh(1.68*(s*.59+grain))*amp(t,.00033,2,.045),vol,rnd(-.18,.18))
def ice(at,vol=.92):
    t=sec(1.05)
    for i in [-1,1]:
        s=.67*hiss(t,2300,11000)*amp(t,.001,9,.1)+.55*hiss(t,330,2200)*amp(t,.002,12,.12)
        mix(fx,at+rnd(0,.014),s,.19*vol,i*.66)
    for i in range(84):
        f=rnd(1300,4800)
        delay=rnd(0,1)**2*.74
        t=sec(rnd(.11,.38))
        p=rnd(-1,1)
        s=cyc(f,t)+.34*cyc(f*1.477,t)+.42*cyc(f*1.126,t)
        mix(fx,at+delay,s*amp(t,.001,rnd(18,48),.084),.032*vol*(1.15-delay),p)
def clang(at,v):
    t=sec(.84)
    for p in [-1,1]:
        x=hiss(t,720,5300)*np.exp(-t*17)*.37
        for f in [184,293,438,819,1168,2140,3260]:
            x+=.23*cyc(f*rnd(.98,1.02),t)*np.exp(-t*(.005*f+3))
        mix(fx,at,np.tanh(x*1.83)*amp(t,.002,2,.18),v*.23,.59*p)
def beast(at,d,v):
    t=sec(d)
    for i in range(4):
        f=rnd(38,66)
        n=lp(ns(t),80)*.58
        ph=tw*np.cumsum(f*(1.18+.17*cyc(1/d,t)-.32*t/d+.11*cyc(24+i,t)+n))/S
        x=np.tanh(np.sin(ph)*3.4+np.sin(ph*2)*1.2+np.sin(ph*7)+ns(t)*.45)
        x=norm(bp(x,180,870))+.34*norm(bp(x,1030,1460))
        mix(fx,at+rnd(0,.052),x*amp(t,.11,1.1,d*.51),.096*v,rnd(-.96,.96))
# Opening pressure, then a beat of silence before the reveal
slam(0,.91,.89);beast(.03,1.43,.79)
horn(0,38,.91,.67,True);horn(0,45,1,.63)
for x in [.26,.5,.74,.86]:
    tom(x,38,.63)
rush(.96,.61,.27,1.42)
slam(1,1,1.31);clang(1,.58);beast(.89,.77,.85)
for bar in [2,8]:
    fire=bar==8
    rush(bar-.49,.22,.19,.79,1-fire)
    if fire: clang(7.53,.95)
    else: ice(1.51,.41)
    chime(bar-.5,81 if not fire else 69,.82,.45)
    rush(bar,.365,.28,1.42,.6 if not fire else 0)
    slam(bar,1.1,1 if not fire else .89)
    cym(bar,1.22);clang(bar+.2,.48)
    pad(bar,([62,65,69,76] if not fire else [58,62,65,69]),2,.84)
    pad(bar+1.86,[60,64,67,72],1.76,.8)
    pad(bar+3.63,[62,65,69,76],1.76,.8)
    for k in range(21):
        # 120 bpm with offbeat accents
        when=bar+k*.25
        if k in [0,3,6,8,10,11,14,16,19]:kick(when,1 if k%4 in (0,2) else .81)
        if k in [2,6,10,14,18]:crack(when,1.06)
        if k>4 or fire:hat(when,.82 if k%2 else .5,k%4==3)
        if k in [7,12,15,17,19] or (fire and k in [1,3,5,9]):hat(when+.125,.51)
    if not fire:
        stabs=[(0,38,.47),(.75,38,.39),(1.5,41,.375),(2,36,.53),(2.75,36,.32),(3.5,40,.47),(4,34,.63),(4.75,36,.54)]
    else:
        stabs=[(0,38,.58),(.75,38,.4),(1.5,41,.36),(2,43,.58),(2.75,41,.39),(3.5,36,.44),(4,34,.58),(4.625,36,.45)]
    for off,n,d in stabs:
        horn(bar+off,n+12,d,.81,fire)
        horn(bar+off,n+19,d,.58,fire)
        horn(bar+off,n+24,d,.49,fire)
        low(bar+off,n-12 if n>=41 else n,d,.84)
        if off in [0,.75,2,4]: tom(bar+off,n,.79)
    for j in range(20):
        off=j*.25
        n=([62,69,65,69,62,69,72,69,60,67,64,67,60,67,72,76,58,65,62,65])[j]
        if j>=7 or fire:stacc(bar+off,n,.145,.85,-.33 if j%2 else .41)
        if j>=8:
            stacc(bar+off+.126,n-12,.139,.63,.34 if j%2 else -.5)
    if not fire:
        for j,n in enumerate([74,77,81,76,72,69]):chime(bar+j*.375,n,1.05-.085*j,-.5+.17*j)
    else:
        for j,n in enumerate([62,62,65,67,69,72]):horn(bar+j*.375,n,.17,.45,True)
    rush(bar+2,.42,.29,1.4,.45 if not fire else 0)
    tom(bar+1.74,42,.84);tom(bar+1.872,39,.81)
    for off in [2.06,2.17,2.282,2.47,2.566,2.67,3.11,3.21,3.31,3.44,4.51,4.61,4.72,4.81]:
        impact(bar+off,.225 if not fire else .29,1-fire)
# freezing sweep and suspended glass
rush(4.76,.38,.45,1.08,.93)
slam(4.77,.92,1.25);ice(4.78,.48)
for k,n in enumerate([86,81,89,86,93]):
    chime(4.79+k*.158,n,.48,rnd(-.97,.97))
rush(5.757,.168,.211,.74,1)
rush(6.5,.24,.16,.79,.7)
rush(6.9,.44,.22,.94,1);ice(6.9,1.21);slam(6.906,1.04,1.11)
# wall and counter
for t,v in [(10.517,1.1),(12.60,1.23),(15.05,.92)]:
    rush(t,.27,.26,.95);clang(t,v);slam(t,.95*v,.92)
    for j in range(3):tom(t+.08*j,43-j*2,v*.63)
beast(11.76,.71,.65);rush(11.75,.21,.22,.92)
# finishing run
pad(13.2,[60,65,69,72,74],2.08,.74)
for j in range(9):
    t=13.25+j*.25
    if j%2: kick(t,.92)
    if j in [0,2,5,7]:crack(t,.95)
    tom(t,47-j,.86)
    stacc(t,[77,76,74,72,69,67,65,64,62][j],.22,1.05)
    hat(t+.125,.81)
    if j%2==0:horn(t,[60,62,64,65,69][j//2],.35,.86,True)
    low(t,38 if j%3 else 36,.145,.68)
rush(13.5,.22,.35,1.45,1);ice(13.56,.45)
for j in range(7):impact(13.58+j*.12,.24,.62)
cym(13.5,.71)
rush(14.5,.35,.18,.98)
beast(14.48,.59,.88)
impact(14.6,.57);slam(14.64,.58,.97);slam(911/60,1.1,.86)
# dual reveal and logo tail
chime(15.5,81,.62,-.54);clang(15.51,.51)
rush(16,.47,.36,1.88)
slam(16,1.55,.96);cym(16,1.24);clang(16,.86);kick(16,.83)
pad(15.91,[50,57,62,65,69,76],2.23,1.48)
low(16,38,1.2,1)
for n,level in zip([38,45,50,57,62], [1,.81,.9,.76,.52]):
    horn(16,n,1.24,level,True)
chime(16.04,74,1.03,.46);chime(16.38,81,.68,-.43)
# ambience and bus processing
def tail(bus,seconds,low,high,width):
    t=sec(seconds)
    z=np.zeros_like(bus)
    for ch in (0,1):
        imp=bp(ns(t),low,high)*np.exp(-6.34*t/seconds)*sat((t-.013)/.061)
        imp/=np.sqrt(np.sum(imp**2))
        z[:,ch]=sig.fftconvolve(bus[:,ch]*.8+bus[:,1-ch]*.2,imp)[:N]
    return z*width
pump=1-np.maximum.reduce([abs(kickbus[:,0]),abs(kickbus[:,1])])
pump=1-.63*nd.maximum_filter1d(1-pump,size=2800,origin=1100)
theater=tail(music+drums*.86+wash,1.57,300,5200,.295)+tail(fx,1.4,360,5950,.235)
score=(bass*.87+music+wash+theater)*pump[:,None]+kickbus*.91+drums*.98
mixdown=hp(score+fx*.88,31)
# stereo-linked peak control
def peakfilter(x,size):
    return nd.maximum_filter1d(np.amax(np.abs(x),axis=1),size=size)
peak=peakfilter(mixdown,4750)
gain=1/np.maximum(1,peak/.81)**.67
gain=nd.uniform_filter1d(gain,size=2180)
master=np.tanh(mixdown*gain[:,None]*1.23)
master*=.895/max(np.amax(abs(master)),.01)
t=sec(D)
master*= (sat(t/.003)*sat((D-t)/.56)**1.4)[:,None]
write_master(root,S,32767*master)
print('peak',np.max(abs(master)),'rms',np.std(master),'per sec',np.round(np.std(master[:18*S].reshape(18,-1),axis=1),2))

