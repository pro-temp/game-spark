"""Original 150 BPM instrumental cue. The three reveals each occupy 20 beats."""
from pathlib import Path
import sys
root=Path(__file__).resolve().parent
sys.path.insert(0,str(root/'.render'/'libs'))
sys.path.insert(0,str(root.parent))
import numpy as np
from scipy import signal
from master import write_master
from scipy.ndimage import maximum_filter1d

R=48000
duration=30.4
N=round(R*duration)
rng=np.random.default_rng(3049)
twopi=np.pi*2
def clock(duration):
    return np.arange(round(R*duration))/R
def sin(cycles):
    return np.sin(cycles*twopi)
def noise(t):
    return rng.standard_normal(t.size)
def fade(x):
    return np.clip(x,0,1)
def norm(x):
    return x/max(.001,np.std(x))
def filt(x,hz,high=False,order=2):
    f=signal.butter(order,hz,btype='highpass' if high else 'lowpass',fs=R,output='sos')
    return signal.sosfilt(f,x,axis=0)
def band(x,a,b):
    return norm(filt(filt(x,a,True),b))
def freq(note):
    return 440*2**((note-69)/12)
def pitch(t,base,swing,drift):
    return t*base+swing*(1-np.exp(-t*drift))/drift

percussion,bass,synth,fx,reverb=[np.zeros((N,2)) for _ in range(5)]
def play(bus,start,x,level,pan=0,send=.13):
    i=round(start*R)
    a=max(0,-i)
    length=min(N-i,len(x))
    if length<=a:
        return
    q=np.arange(a,length)
    env=level*fade(q/42)*fade((length-q)/320)
    if np.ndim(pan):
        pan=pan[a:length]
    buff=x[a:length]*env
    stereo=np.column_stack((buff*np.sqrt(1-pan),buff*np.sqrt(1+pan)))
    bus[i+a:i+length]+=stereo
    reverb[i+a:i+length]+=stereo*send

def hit(at,amp=1,deep=False):
    t=clock(1.23 if deep else .46)
    base=42 if deep else 56
    low=sin(pitch(t,base,154,36))+.29*sin(pitch(t,base*2,110,37))
    mid=band(noise(t),86,579)*np.exp(-t*26)
    crack=band(noise(t),1450,7050)*np.exp(-t*92)
    play(percussion,at,np.tanh((low*1.35+mid*.57+crack*.33)*np.exp(-t*(3.8 if deep else 11))),amp*.76,send=.14 if deep else .035)
    if deep:
        play(fx,at,band(noise(t),41,217)*np.exp(-t*3.81),.31*amp,send=.38)

def drum(at,amp=1,low=False):
    t=clock(.73)
    body=sin(pitch(t,119 if low else 196,57,44))*np.exp(-t*19)
    impact=band(noise(t),143,1070)*np.exp(-t*16)
    snap=band(noise(t),1300,9000)*np.exp(-t*11)
    play(percussion,at,body+.56*impact+(.12 if low else .42)*snap,amp*.35,send=.5 if low else .27)

def hats(at,amp):
    t=clock(.151)
    play(percussion,at,band(noise(t),5230,14100)*np.exp(-t*42),amp*.064,rng.uniform(-.4,.4),send=.07)

def passby(at,amp=.5,d=.54,dir=1):
    t=clock(d)
    x=t/d
    f=np.exp(-((x-.74)/.21)**2)
    air=band(noise(t),220,1400)+.24*band(noise(t),2000,5200)
    whistle=sin(t*(303+899*x-710*x*x))
    play(fx,at-d*.74,(.51*air+.21*whistle)*f,amp*.32,dir*(x-.5),send=.47)

def thunder(at,level):
    t=clock(1.19)
    thunder=band(noise(t),67,390)*np.exp(-t*3.46)
    flash=band(noise(t),1700,8650)
    w=np.exp(-t*34)+.73*np.exp(-((t-.089)/.032)**2)+.55*np.exp(-((t-.23)/.061)**2)
    zap=sin(pitch(t,132,1607,19)+.45*sin(t*42))
    play(fx,at,.71*thunder+(.35*flash+.4*zap)*w,level*.51,send=.58)

def rush(at,d,level):
    t=clock(d)
    fire=band(noise(t),57,548)+.23*band(noise(t),617,3814)
    play(fx,at,fire*(.62+.27*sin(t*4)+.11*sin(t*7))*fade(t*11)*fade((d-t)*5),level,-.35*sin(t*1.23),.32)

def call(at):
    t=clock(.91)
    f=sin(t*.548)
    phase=687*t+np.cumsum(f*839)/R+1.2*sin(t*9)
    y=(sin(phase)+.43*sin(phase*1.991)+.41*band(noise(t),1310,3300))
    play(fx,at,y*(.59+.32*sin(t*4))*fade(t*8)*fade((.91-t)*3),.118,.43*sin(.97*t),.71)

def gravity(at,up=False):
    t=clock(1.44)
    s=pitch(t,32,103,5.29)
    y=(sin(s)+.53*sin(s*1.504)+.27*sin(s*4.021)+.19*band(noise(t),71,485))*np.exp(-t*2.03)
    if up:
        play(fx,at-1.44,y[::-1],.41,send=.49)
    else:
        play(fx,at,y,.5,send=.45)

def growl(at,pitch0,amp):
    t=clock(1.58)
    f=sin(t*.59)
    p=pitch0*t+.079*sin(25*t)+np.cumsum(19*f)/R
    grit=band(noise(t),163,1680)
    y=sin(p)+.48*sin(p*2)+.63*sin(p*3)+.56*sin(p*4.08)+.37*sin(p*8.01)+grit*(.71+.27*sin(p))
    play(fx,at,np.tanh(y*.96)*fade(t*7)*fade((1.51-t)*1.48),amp,send=.48)

def pulse(at,accent):
    t=clock(.16)
    y=sin(pitch(t,72,215,74))+.92*band(noise(t),276,951)+.54*band(noise(t),1420,8230)
    play(fx,at,np.tanh(y)*np.exp(-t*36),accent,.12*sin(at),.15)

def brass(at,key,d,amp):
    t=clock(d)
    f=freq(key)
    env=fade(t*17)*(1-.47*fade(t/.63))*fade((d-t)*4.4)
    slide=-.081*(1-np.exp(-t*11))
    for detune in [-.004,.004]:
        p=t*f*(1+detune)+slide
        brass=sum(sin(i*p)/i**.84 for i in range(1,14))
        y=np.tanh(brass*.84+.54*sin(p*1.5)+.085*noise(t))
        play(synth,at,filt(y,1140)*env,amp*.4,detune*150,.53)
    play(bass,at,sin(pitch(t,f*.5,.27*f,46))*env,.28*amp,send=.02)

def pad(at,notes,d,amp):
    t=clock(d)
    for i,note in enumerate(notes):
        f=freq(note)
        env=fade(t*2.8)*fade((d-t)*1.52)*(.82+.18*sin(t*1.1+i*.17))
        for side in [-1,1]:
            p=f*t*(1+side*.0021)+.004*sin(t*4.2+side)
            y=sum(sin(k*p)/k**1.13 for k in range(1,9))
            play(synth,at,y*env,amp*.19,side*.56,.63)

def ost(at,note,amp):
    t=clock(.231)
    f=freq(note)
    p=t*f+.015*sin(t*7)
    y=.61*sin(p)+.35*sin(p*2)+.32*sin(p*3.005)+.19*sin(p*4)+.13*sin(p*5.04)
    play(synth,at,y*fade(t*68)*np.exp(-t*16),amp*.23,.44*sin(at*.625),.42)

def low(at,note,level):
    t=clock(.46);f=freq(note)
    p=pitch(t,f,32,49)
    y=sin(p)+.34*sin(2*p)+.16*sin(3*p)+.11*sin(5*p)
    play(bass,at,np.tanh(1.61*y)*fade(t*21)*fade((.41-t)*13),level*.38,send=.023)

def motif(at,note,vol,d=1.27):
    t=clock(d);f=freq(note)
    y=sum(sin(t*f*ratio)*gain*np.exp(-t*loss) for ratio,gain,loss in [(1,1,4.8),(2.004,.41,6.7),(2.98,.19,8.3),(4.67,.22,13)])
    play(synth,at,y,vol*.23,.36*sin(at*.33),.84)

# Three sampled bow sections play separate lines in a common key.
def strings(at,note,d,level):
    t=clock(d)
    f=freq(note)
    env=fade(t*12)*fade((d-t)*6)*(.88+.12*sin(t*3.9))
    for side in [-1,1]:
        phase=f*t*(1+side*.002)+.021*sin(t*5.9+.27*side)
        v=sum(sin(phase*i+.071*i**1.23)*(.49+.38*np.sin(i*1.4)**2)/i**1.05 for i in range(1,14))
        v+=.32*sin(phase*.5)+.036*band(noise(t),1100,4290)
        play(synth,at,v*env,level,.48*side,.5)

# Night on the bridge. The enormous boss arrives on the fourth beat.
hit(.02,1.12,True);rush(0,2.14,.12);growl(.02,71,.18);growl(.31,95,.11)
for i in range(5):
    drum(.12+i*.19,.5,True)
passby(1.2,.97,.79)
hit(1.2,1.27,True);growl(1.18,39,.52);brass(1.19,37,.96,.67)
gravity(2.37,True)

for i,start in enumerate([2.4,10.4,18.4]):
    # Hero motif over a five-bar phrase, voiced differently for each entrance.
    key=[38,41,34][i]
    hit(start,1.24,True);brass(start,key,1.41,.84)
    pad(start,[key+12,key+19,key+(15 if i==0 else 16),key+26],2.54,.28)
    for j,n in enumerate([[74,81,86],[77,81,84],[70,69,62]][i]):motif(start+.4*j,n,.81)
    for j in range(6):
        low(start+.4*j,key-12,.44+.061*j)
        if j>1:hats(start+.4*j,.87)
    passby(start+1.19,.98,.61,-1)
    hit(start+1.2,.87)
    for j in range(8):
        drum(start+1.59+j*.09,.32+.066*j,True)
    passby(start+2.4,1.21,1.04)
    hit(start+2.42,1.51,True)
    brass(start+2.41,key,2.03,1.09);brass(start+2.44,key+7,1.59,.64)
    pad(start+2.3,[key+12,key+15,key+19,key+24],2.52,.53)
    passby(start+4.03,1.08,.67,-1)
    for j in range(12):
        ost(start+2.4+j*.2,key+12+[0,7,12,7,0,7,15,12][j%8],.72+.29*(j%4==0))
    for j in range(6):
        s=start+2.4+j*.4
        low(s,key-12,.92)
        if j==2 or j==4:drum(s,.94,True)
        if j!=0 and j%3==0:hit(s,.83)
    # A second downbeat launches each hero's real gameplay section.
    combat=start+4.8
    passby(combat,1.39,.48);hit(combat,1.22,True)
    for j in range(8):
        rootnote=[38,38,38,38,34,34,36,36][j]
        s=combat+.4*j
        low(s,rootnote-12,1.08)
        if j in [0,3,4,5,7]:hit(s,.81)
        if j in [2,6]:drum(s,1.2)
        if j==3:drum(s+.21,.76,True)
        for m in [0,1]:hats(s+.2*m,.61+m*.32)
        if j in [0,4,6]:
            brass(s,rootnote,.67,.73);motif(s,rootnote+31,.58)
        for m in range(2):
            ost(s+.2*m,rootnote+12+[0,7,12,7][(m+j*2)%4],1.24)
    for j in range(41):pulse(combat+.062+j*.074,.13 if j%4 else .19)
    passby(combat+1.72,.91,.61)
    if i==0:
        thunder(start+.14,.61);thunder(start+2.43,1.01);thunder(start+4.34,1.28)
        hit(start+4.37,.94)
        for j in range(8):thunder(combat+.15+j*.4,.46)
    if i==1:
        rush(start+1.82,3.03,.14);call(start+1.95)
        call(start+3.97);passby(start+4.62,1.21,.74)
        for j in range(3):
            rush(combat+j+.17,.93,.15);passby(combat+j+.61,.85,.45)
            hit(combat+.58+j,.69)
    if i==2:
        gravity(start+.08);gravity(start+2.31,True);gravity(start+2.45)
        gravity(start+4.71,True);gravity(combat+.02)
        gravity(combat+2.58,True);hit(combat+2.6,1.33,True);gravity(combat+2.61)

    lead=[[62,65,64,62,69,65,64,62],[65,69,72,77,76,72,69,67],[58,60,62,69,70,69,65,64]][i]
    for j,note in enumerate(lead):
        strings(start+.4+j*.58,note,.75,.148+.037*(j%3==0))
    for j,n in enumerate([62,65,67,69,70,72,69,67]):
        strings(combat+j*.4,n,.49,.147)
        strings(combat+j*.4,n-12,.5,.121)
    strings(combat,50,1.25,.23)

# The team and the final logo.
hit(26.4,1.36,True);brass(26.4,38,1.41,1.19)
pad(26.4,[50,53,57,62],2.56,.48)
for j in range(8):
    ost(26.4+.2*j,50+[0,7,12,15][j%4],1.15)
    if j%2==0:drum(26.4+.2*j,.73,True)
passby(27.98,1.36,.67);gravity(27.99,True)
hit(28,1.72,True);brass(28,38,1.94,1.34)
motif(28,74,.91);motif(28.21,81,.95);motif(28.42,86,.86)
gravity(28.01)
# Soft-knee dynamics and an asymmetric stereo space. Leave room for AAC.
tail=clock(1.91)
for channel in range(2):
    impulse=filt(noise(tail),4900)*np.exp(-tail*3.14)*fade((tail-.016)*70)
    impulse/=np.linalg.norm(impulse)
    reverb[:,channel]=signal.oaconvolve(reverb[:,channel],impulse)[:N]
mix=filt(.83*percussion+.88*bass+synth+.77*fx+reverb*.36,30,True)
peak=maximum_filter1d(np.abs(mix).max(axis=1),round(.015*R))
gain=np.minimum(1,(2.14/np.maximum(.001,peak))**.48)
gain=filt(gain,31,order=1)
mix=np.tanh(mix*gain[:,None]*.366)
mix*=fade((duration-clock(duration))/.57)[:,None]
mix*=.83/np.abs(mix).max()
write_master(root,R,mix*32767)
print('Duration',N/R,'s, stereo, RMS',20*np.log10(np.sqrt(np.mean(mix**2))))
