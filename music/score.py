"""升空 / LIFTOFF — 2:00 two-channel score. All sounds procedurally synthesized."""
import numpy as np
import scipy.signal as ss
from scipy.io import wavfile
import subprocess as sp
from pathlib import Path
import os,time
os.chdir(Path(__file__).resolve().parent)
start=time.time()
R=48000
n=R*120
twopi=np.float32(2*np.pi)
np.random.seed(5890)
def rnd(): return np.random.random()
def sec(t): return int(round(t*R))
def tm(l): return np.arange(sec(l),dtype='f')/R
def e(x):return np.exp(-x)
def sn(x):return np.sin(twopi*x)
def env(t,a,h,d):return np.minimum(t/a,1)*np.clip(1-(t-h)/d,0,1)**2
def noise(t): return np.random.randn(len(t)).astype('f')
def filt(x,cut,kind='low',order=2):return ss.sosfilt(ss.butter(order,cut,kind,fs=R,output='sos').astype('f'),x,axis=0)
def hz(m):return 440.*2**((m-69)/12)
def push(dst,src,t,g=1):
    i=sec(t);k=max(0,-i); start=max(i,0); length=min(n-start,len(src)-k)
    if length>0:dst[start:start+length]+=src[k:k+length]*g
def duo(x):return np.column_stack((x,x))
def cs(x,w):
    # rolling low-pass harmonic series
    a=twopi*x
    return np.sin(a)/(1+w*w-2*w*np.cos(a))
drums,band,wet,bass=[np.zeros((n,2),'f') for _ in range(4)]
duck=np.ones(n,'f')
cache={}
def play(name,t,m,v,h=.2,p=0,s=.2,dl=0):
    h=round(h,3)
    key=name,m,h
    if key not in cache:
        f=hz(m); release={'pad':1.1,'rhodes':1.1,'pluck':.48,'lead':.12,'brass':.24,'bass':.045,'sub':.065,'chime':1.8,'str':.09,'arp':.16,'vox':.56,'bell':1.2}[name]
        x=tm(h+release)
        u=f*x
        if name=='rhodes':
            z=u+.014*sn(.8*x)+.095*sn(2.005*u)*e(x*4)
            y=.86*sn(z)+.33*sn(2.001*u)*e(1.4*x)+.14*sn(3.005*u)*e(3*x)+.085*sn(5.013*u)*e(4*x)+.12*sn(1.0019*u)
            y*=env(x,.004,h,release)*(.86*e(1.45*x)+.28*e(16*x))
        elif name in ('pad','str','brass','vox'):
            bright=name in ('brass','str')
            a={'pad':.28,'str':.022,'brass':.078,'vox':.18}[name]
            y=[]
            for side in (-1,1):
                z=u*(1+side*.0023)+.045*sn(4.7*x+side*.3)+.07*sn(.67*x+side*.28)
                if name=='vox':
                    k=max(1,round(800/f))
                    b1=max(1,round(1070/f))
                    out=.5*sn(z)+.34*sn(k*z)+.27*sn(b1*z)+.1*sn((k+2)*z)+.07*sn(2*z)
                else:
                    w=(.59+.19*e(8*x)) if bright else .42+.12*sn(.37*x)
                    out=.50*cs(z,w)+.34*cs(u*(1-side*.0047)+.45-.018*sn(4.3*x),w)+.33*cs(u+.15+side*.13,w)+.22*cs(.999*u+.2,.41)
                    if bright: out=filt(out,3900)
                y.append(out*env(x,a,h,release)*(.81+.17*sn(.62*x))*(.74+.52*e(14*x) if name=='str' else 1))
            y=np.stack(y,axis=1)
        elif name in ('pluck','arp'):
            y=cs(u+.076*sn(u*2)*e(22*x),.54*e(7*x))+.15*sn(2.002*u)*e(x*3)+.12*sn(1.0039*u)
            y*=env(x,.002,h,release)*e(x*(6 if name=='arp' else 3.9))
        elif name in ('bell','chime'):
            y=sn(u)+.3*sn(2.003*u)*e(2*x)+.22*sn(3.993*u)*e(4*x)+.09*sn(6.16*u)*e(11*x)+.07*sn(7.52*u)*e(23*x)
            y*=env(x,.003,h,release)*e(x*(3.7 if name=='bell' else 2.1))
        elif name=='lead':
            z=u-.018*sn(5.5*x)*np.minimum(x*2.4,1)-.00085*f*(1-e(x*44))
            w=.58+.13*e(6*x)
            l=cs(z,w)*.53+.21*cs(z*1.0034+.5,w)+.24*cs(z*.995+.22,w)+.15*cs(z*1.008+.16,w)+.15*sn(2*z)
            r=cs(z,w)*.53+.21*cs(z*.9966+.5,w)+.24*cs(z*1.005+.22,w)+.15*cs(z*.992+.16,w)+.15*sn(2*z)
            y=filt(np.stack([l,r],1),4800)*env(x,.009,h,release)[:,None]*(.74+.39*e(x*7))[:,None]
        elif name=='sub':
            y=(sn(u)+.21*sn(2*u)+.16*sn(3*u))*env(x,.021,h,release)
        elif name=='bass':
            y=.88*sn(u)+.48*cs(u*2,.6*e(x*6)+.14)+.14*cs(3.005*u,.5)+.06*sn(4.01*u)
            y=np.tanh(y*1.19)*env(x,.004,h,release)*(.81+.3*e(x*9))
        cache[key]=y.astype('f')
    y=cache[key]
    pan=np.sqrt(np.array([1-p,1+p],dtype='f'))
    stereo=(y if y.ndim==2 else y[:,None])*pan*v
    push(bass if name in ('sub','bass') else band,stereo,t)
    if s>0:push(wet,stereo,t,s)
    if dl:
        for k,amp in enumerate([.29,.13,.085]):
            d=stereo[:,::-1] if k%2==0 else stereo
            push(band,d,t+dl*(k+1),amp)
            push(wet,d,t+dl*(k+1),amp*.38)
# Percussion synthesis.
def make_drum(name):
    t=tm({'kick':.54,'snare':.35,'clap':.45,'rim':.23,'tom':.58,'hat':.14,'open':.58,'ride':.83,'crash':2.5,'boom':2.4,'snap':.35,'tick':.11}[name])
    w=noise(t)
    if name=='kick':
        c=48*t+95*.043*(1-e(t/.043))+200*.006*(1-e(t/.006))
        y=np.tanh(1.48*sn(c))*(.87+.13*sn(5*t))*e(7.4*t)+.21*filt(w,3400,'high')*e(t*325)
    elif name=='boom':
        c=37*t+40*.11*(1-e(9*t))
        y=sn(c)*e(t*2.3)+.65*filt(w,620)*e(t*4)
    elif name=='tom':
        y=(sn(112*t+2*(1-e(t*28)))+.35*sn(176*t))*e(t*9)+.33*filt(w,1900)*e(t*39)
    elif name=='snare':
        y=.81*sn(184*t+.77*(1-e(66*t)))*e(t*21)+.45*sn(324*t)*e(t*32)+.73*filt(w,[800,10500],'band')*e(t*14)
    elif name in ('clap','snap'):
        y=0*t
        for i in [.002,.014,.022,.034]:
            y+=np.where(t>=i,e((t-i)*(16 if i==.034 else 158)),0)
        y*=filt(w,[1100,8100 if name=='clap' else 4600],'band')*.9
    elif name in ('rim','tick'):
        y=(sn(t*840)*.58+sn(t*1664)*.35+sn(t*1012)*.2+w*.2)*e(48*t)
    else:
        y=filt(w,[6500,16400],'band',2)
        for f in [3600,5444,7391,9544,12387]:
            y+=.052*sn(t*f)
        if name=='crash': y+=filt(w,[2400,8600],'band')*.97
        if name=='ride':y+=sn(t*3654)*.22
        y*=e({'hat':49,'open':10,'ride':7.1,'crash':1.82}[name]*t)
    return y*env(t,.00065,t[-1]-.016,.016)
kit={name:make_drum(name) for name in ['kick','snare','clap','rim','tom','hat','open','ride','crash','boom','snap','tick']}
def hit(name,t,v,p=0):
    src=kit[name][:,None]*np.sqrt(np.array([1-p,1+p],dtype='f'))*v
    push(drums,src,t)
    if name not in ('kick','boom','hat','open'):push(wet,src,t,.36 if name not in ('rim','tick') else .65)
    if name=='kick':
        x=tm(.31);d=1-np.minimum(1,x*117)*np.minimum(1,v*1.4)*e(10*x)*.8
        duck[sec(t):sec(t)+len(x)]*=d
def sweep(t,l,v,up=True):
    x=tm(l)
    y=[]
    for i in range(2):
        z=filt(noise(x),[540,11900],'band')*.32+filt(noise(x),[240,2700],'band')*.7
        z+=.09*sn(220*x*2**(x/l-.3))
        z*=env(x,.07,l-.06,.06)*(x/l)**2.2
        y.append(z if up else z[::-1])
    y=np.stack(y,1)*v
    push(band,y,t)
    push(wet,y,t,.45)

# Voicings and repeating, varied melody. D major / B minor.
ch={
'D': (38, [54,57,62,64,69]),'C':(37,[52,57,61,64,69]),'B':(35,[54,57,59,62,66]),
'G':(31,[50,55,59,62,69]),'A':(33,[52,57,61,64,69]),'F':(30,[50,54,57,62,69]),
'E':(40,[52,55,59,62,66]),'S':(33,[52,57,62,64,69]),
}
def pad(t,l,c,v=.1,k='pad',octave=0):
    for j,m in enumerate(ch[c][1]):play(k,t+.009*j,m+octave,v*[1,.83,.95,.91,.73][j],l,[-.45,.32,.05,.48,-.34][j],.32)
def mel(t,b,notes,v,k='rhodes',o=0,dl=.75):
    for j,(p,m,d) in enumerate(notes):
        play(k,t+p*b,m+o,v*[1,.82,.9,1,.93,.85][j%6],d*b*.91,.035,.32,dl*b)
def run(t,b,c,v,pat,typ='arp',octave=0):
    ns=ch[c][1]+[x+12 for x in ch[c][1][2:]]
    for j,i in enumerate(pat):
        if i<0: continue
        play(typ,t+j*b*4/len(pat)+.002*rnd(),ns[i]+octave,v*(1-.18*(j%2)),b*3.3/len(pat),.54*sn(j*.18),.3)
mot=[
[(0,69,.75),(.75,74,1.25),(2,76,.5),(2.5,78,1),(3.5,76,.5)],
[(0,73,1.5),(1.5,69,.5),(2,71,1),(3,69,.5),(3.5,66,.5)],
[(0,69,.75),(.75,74,1.25),(2,76,.5),(2.5,78,.75),(3.25,81,.75)],
[(0,79,1.5),(1.5,78,.5),(2,74,1.5)],
[(0,71,.75),(.75,74,.75),(1.5,76,.5),(2,78,1.5),(3.5,74,.5)],
[(0,76,1),(1,74,.5),(1.5,73,1),(2.5,69,1.25)],
[(0,71,.5),(.5,74,.5),(1,71,.5),(1.5,69,1),(2.5,66,.5),(3,69,1)],
[(0,71,1.5),(1.5,69,.5),(2,74,1.5)],
]
# Introduction
sweep(-.5,1.85,.12,False)
for i,c in enumerate('DCGS'):
    t=2*i
    pad(t,2,c,.118)
    play('sub',t,ch[c][0],.115,1.83,0,0)
    run(t,.5,c,.117,[0,1,2,3,4,3,2,1],'rhodes')
    if i==0:mel(t,.5,mot[0],.19,'chime')
    if i==1:mel(t,.5,[(0,73,1),(1,69,2)],.158,'chime')
    if i>=2:hit('kick',t,.29)
for i,m in enumerate([69,74,76]):play('bell',5+i,m,.245,.41,0,.58)
sweep(5.5,2.54,.19)
# Dawn
b=2/3
for i,c in enumerate('DCBGDCBGBGDA'):
    t=8+4*b*i
    root,keys=ch[c]
    pad(t,4*b,c,.116)
    play('sub',t,root,.216,3.65*b,0,0)
    if i in (0,4,8):hit('crash',t,.084)
    for j in range(4):
        hit('hat',t+b*(j+.5),.047 if i<4 else .085,-.3)
        if j%2==0:hit('kick',t+b*j,.31 if i<4 else .44)
        else:hit('snap',t+b*j+.01,.19 if i<4 else .34,.16)
    if i<8:
        run(t,b,c,.125,[0,1,2,4,3,2,3,1],'pluck')
        mel(t,b,mot[i],.233,'rhodes')
        mel(t,b,mot[i],.066,'bell',12)
        if i>=4:run(t,b,c,.086,[-1,4,5,-1,3,4,2,3],'rhodes',12)
    else:
        run(t,b,c,.132,[0,1,2,4,3,2,1,2],'rhodes')
        phrase=[mot[0],mot[3],mot[2],[(0,76,.75),(.75,73,1),(2,69,.5),(2.5,73,.5),(3,76,.5),(3.5,81,.5)]][i-8]
        mel(t,b,phrase,.185,'pluck')
        mel(t,b,phrase,.118,'chime')
        for j in (0,1,2,3):hit('hat',t+j*b,.062,.4)
for i in range(8):hit('snare',38+i*.25,.048+i*.03,-.32+.09*i)
sweep(36,4,.25)
print('intro+dawn',time.time()-start,flush=True)
# Neon city
b=.5
for i,c in enumerate('BGDABGDABGDAEFGS'):
    t=40+4*b*i
    root,keys=ch[c]
    pad(t,4*b,c,.087)
    if i%4==0:hit('crash',t,.114)
    if i==8:hit('boom',t,.26)
    for j in range(4):
        if i%8!=7 or j<3:hit('kick',t+b*j,.6)
        hit('hat',t+b*j,.066,.2)
        hit('open',t+b*(j+.5),.115,-.32)
        hit('hat',t+b*(j+.75),.064,.27)
        if j%2:
            hit('clap',t+b*j+.009,.3,-.13)
            hit('snare',t+b*j,.215,.08)
    for j,d,o in [(0,.64,0),(.75,.63,0),(1.5,.38,12),(2,.62,0),(2.75,.35,0),(3.25,.36,12),(3.75,.19,0)]:
        play('bass',t+b*j,root+o,.303 if not o else .2,b*d,0,0)
    for j in [.5,1.5,2.5,3.25]:
        for k,m in enumerate(keys[1:]):
            play('str',t+b*j,m,.085,b*.25,(k-1.5)*.36,.26)
    run(t,b,c,.106,[0,-1,2,3,4,3,2,3,1,-1,4,3,5,4,3,2],'arp',12 if i>7 else 0)
    phrase=[mot[0],mot[3],mot[2],mot[1],mot[4],mot[7],mot[6],mot[5]][i%8]
    if i%8==7:phrase=[(0,76,.5),(.5,78,.5),(1,76,.5),(1.5,73,.5),(2,69,.5),(2.5,73,.5),(3,76,.5),(3.5,73,.5)]
    if i==15:phrase=[(0,76,1),(1,73,.75),(2,69,1.25)]
    mel(t,b,phrase,.228,'pluck')
    mel(t,b,phrase,.112 if i<8 else .169,'lead')
    if i>7:mel(t,b,phrase,.055,'bell',12)
    if i%4==3:
        for k in range(4):hit('tom' if k in (1,3) else 'snare',t+1.5+k*.125,.14+k*.042,-.6+k*.31)
sweep(53,3,.18)
# Office interruption — brake, double notifications and anxious build
x=tm(.64)
z=duo(.15*env(x,.03,.26,.38)*(cs(220*x-155*x*x,.62)+.64*sn(440*x-310*x*x)))
push(band,z,71.66)
for t in [72.22,73.45]:
    for j,m in enumerate([85,81]):play('bell',t+.17*j,m,.228,.33,0,.22)
for i,c in enumerate('BGES'):
    t=72+i*2
    pad(t,2,c,.082)
    if i>0:hit('kick',t,.45)
    if i>=2:
        run(t,.5,c,.151,[0,1,2,3,4,5,4,5],'pluck',12)
        play('sub',t,ch[c][0],.221,1.66,0,0)
        for k in range(8 if i==2 else 16):
            hit('snare',t+k*(.25 if i==2 else .125),(.075+k*.008)*(1 if i==2 else 1.5),.25*sn(.17*k))
sweep(75.9,4.1,.285)
print('city',time.time()-start,flush=True)
# Lift-off: symphonic drum and bass in four 8-bar arcs with coda
b=.4
for i,c in enumerate('BGDABGDADCBGBGDAEFGS'):
    t=80+4*b*i
    root,keys=ch[c]
    pad(t,4*b,c,.09)
    if i%4==0:
        hit('crash',t,.188)
        hit('boom',t,.23)
    for j in range(4):
        if j in (0,2) or 8<=i<16:hit('kick',t+b*j,.675)
        elif j==3:hit('kick',t+b*(j+.5),.47)
        hit('ride' if i>=8 else 'hat',t+b*j,.08,.34)
        hit('open',t+b*(j+.5),.136,-.31)
        for a in (.25,.75):hit('hat',t+b*(j+a),.06,.4)
        if j%2:
            hit('clap',t+b*j+.006,.322,-.21)
            hit('snare',t+b*j,.36,.07)
        if j==1:hit('kick',t+b*1.5,.54)
    for j in range(8):
        play('bass',t+j*b*.5,root+(12 if j in (2,7) else 0),.288 if j not in (2,7) else .213,b*.38,0,0)
        for k,m in enumerate(keys[:3]):
            play('str',t+j*b*.5,m-12,.144 if j%2==0 else .099,b*.33,(k-1)*.45,.19)
    if i<8 or i>=16:
        pad(t,b*2,c,.098,'brass')
        run(t,b,c,.11,[0,1,2,3,4,3,2,1,2,3,4,3,4,5,6,4],'arp',12)
    else:
        pad(t,b*4,c,.092,'vox')
        run(t,b,c,.115,[2,3,4,3,4,5,6,4],'pluck',12)
    phrase=[mot[0],mot[3],mot[2],mot[1],mot[4],mot[7],mot[6],mot[5]][i%8]
    if 8<=i<12:phrase=mot[i-8]
    if i>=12: phrase=[
      [(0,78,1), (1,81,.5),(1.5,83,1),(2.5,81,.5),(3,78,1)],
      [(0,79,1.5),(1.5,78,.5),(2,74,1),(3,76,1)],
      [(0,78,.75),(.75,81,.75),(1.5,78,.5),(2,76,.5),(2.5,74,1),(3.5,69,.5)],
      [(0,73,1),(1,76,.5),(1.5,81,1.25),(3,78,.5),(3.5,76,.5)],
      [(0,71,1),(1,74,.5),(1.5,76,.5),(2,79,.75),(2.75,78,.75),(3.5,76,.5)],
      [(0,74,.75),(.75,78,.75),(1.5,81,1),(2.5,78,.5),(3,76,.5),(3.5,74,.5)],
      [(0,71,.75),(.75,74,.75),(1.5,79,.5),(2,83,1.5),(3.5,81,.5)],
      [(0,76,1),(1,78,.5),(1.5,76,.5),(2,73,.5),(2.5,69,.5),(3,73,.5)]
      ][i-12]
    mel(t,b,phrase,.228,'lead')
    mel(t,b,phrase,.117,'rhodes',-12)
    mel(t,b,phrase,.077,'bell',0 if i>11 else 12)
    if i%4==3:
        for k in range(8 if i in (7,19) else 4):
            hit('tom' if k%2==0 else 'snare',t+1.2+k*(.05 if i in (7,19) else .1),.156+k*.025,-.41+.11*k)
sweep(90.4,2.4,.245)
sweep(109.5,2.5,.23)
# Victory
hit('kick',112,.63)
hit('boom',112,.35)
hit('crash',112,.144)
for i,c in enumerate('DGAD'):
    t=[112,113.6,114.4,115.2][i]; l=[1.6,.8,.8,3.15][i]
    pad(t,l,c,.124)
    pad(t,l*.8,c,.103,'brass')
    play('sub',t,ch[c][0],.234,l,0,0)
    for j,m in enumerate(ch[c][1]):
        play('rhodes',t+.024*j,m,.152,l*.79,(j-2)*.27,.45)
mel(112,.4,mot[0],.222,'lead')
mel(113.6,.4,[(0,79,1.5),(1.5,78,.5),(2,76,1.5),(3.5,73,.5)],.19,'lead')
mel(115.2,.4,[(0,74,2),(1,78,1),(2,81,1),(3,86,2)],.185,'chime')
hit('crash',115.2,.088)
sweep(115.2,3,.102,False)
print('climax',time.time()-start,flush=True)
cache.clear()
# Natural, stereo synthetic hall and mastering chain
x=tm(2.05)
for j in range(2):
    ir=filt(noise(x),[255,6000],'band')*e(3.5*x)*env(x,.035,1.6,.44)
    ir[:sec(.022)]=0
    ir/=np.sqrt((ir*ir).sum())
    for at,amp in [(.031,.31),(.049,.24),(.077,.18),(.092,.13),(.132,.115),(.201,.081)]:
        ir[sec(at*(1+j*.071))]+=amp
    band[:,j]+=ss.oaconvolve(wet[:,j],ir)[:n]*.61
del wet
band*=duck[:,None]
band+=bass*duck[:,None]
del bass,duck
band+=drums
del drums
band=filt(band,29,'high')
for j in range(0,120,8):print(j,float(np.std(band[sec(j):sec(j+8)])),flush=True)
gain=np.interp(np.arange(1200)*.1,[0,7.99,8,34,39.99,40,70,72,73,79,80,111.99,112,116,119.8,120],[1.26,1.26,1.14,1.14,1.02,.84,.84,.84,1.04,.85,.71,.71,.94,1,0,0]).astype('f')
band*=np.repeat(gain,R//10)[:,None]
band[sec(116):]*=np.linspace(1,0,sec(4),dtype='f')[:,None]
out=np.tanh(band*.73)*.842
print('total',time.time()-start,float(np.std(out)),float(np.max(abs(out))),flush=True)
wavfile.write('game.wav',R,np.round(out*32767).astype('i2'))
sp.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i','game.wav','-codec:a','libmp3lame','-b:a','192k','-metadata','title=升空','game.mp3'],check=True)
