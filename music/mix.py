"""离线生成游戏音轨，输出到 music/mix。默认不改动 public 中的原版游戏。"""
from pathlib import Path
import os, subprocess as sp
os.chdir(Path(__file__).resolve().parent)
out=Path('mix')
out.mkdir(exist_ok=True)
Path('temp').mkdir(exist_ok=True)
cues={'ready': '坐稳，轻轻夹紧，再放松。正常呼吸，不舒服就停。', 'up': '夹紧', 'down': '放松', 'hold': '轻轻夹紧', 'breathe': '肩膀放松，别憋气。', 'city': '提肛达人，准备。', 'meeting': '临时开会？那正好，歇一会儿。', 'space': '提肛狂魔，听准节拍。', 'end': '好，彻底放松。今天这班，就上到这儿。'}
import numpy as np,json
from scipy.io import wavfile
from scipy import signal
sr=48000
s=lambda t:round(t*sr)
notes=[[8,10+2/3],[18+2/3,21+1/3],[29+1/3,32],[42,44],[52,54.5],[63,65],[81.6,83.2],[89.6,91.6],[96.8,98.4],[105.6,108]]
def read(path,n=2,fx='anull',data=None):
 r=sp.run(['ffmpeg','-loglevel','error','-i',str(path),'-f','f32le','-ar',str(sr),'-ac',str(n),'-af',fx,'-'],input=data,stdout=sp.PIPE,check=True)
 return np.frombuffer(r.stdout,dtype='<f4').reshape(-1,n).copy()
def record(path,x):
 wavfile.write(str(path),sr,(np.clip(x,-1,1)*32760).astype('int16'))
def gain(x):
 return 20*np.log10(np.mean(x*x)**.5+1e-8)
def voice(name,dur):
 a=read(f'v/{name}.mp3',1,'highpass=f=85,acompressor=threshold=0.08:ratio=2.4:attack=6:release=110')[:,0]
 z=np.where(abs(a)>.004)[0]
 if not len(z): raise ValueError(f'口令 {name} 是静音，请换一个文件或移除这条录音。')
 a=a[max(z[0]-800,0):z[-1]+1300]
 if len(a)>s(dur):
  record('temp/input.wav',a)
  r=len(a)/s(dur)
  if r>1.18:print('Rate',name,r)
  a=read('temp/input.wav',1,f'atempo={r+.012}')[:,0][:s(dur)]
 a=a*(10**((-16.2-gain(a))/20))
 n=min(300,len(a))
 a[-n:]*=np.linspace(1,0,n)
 return np.tanh(a*1.10)
def add(x,t,a):
 if a.ndim==1:a=a[:,None]
 x[s(t):s(t)+len(a)]+=a[:len(x)-s(t)]
def sound(freq,f2,dur,vol=.17,attack=.007,dec=3):
 t=np.arange(s(dur))/sr;return (np.sin(2*np.pi*t*(freq+(f2-freq)*t/(2*dur)))*np.exp(-t*dec/dur)*np.minimum(1,t/attack)*vol).astype('f')
def whoosh(d):
 t=np.arange(s(d))/sr
 env=np.sin(t/d*np.pi)**2
 return signal.sosfilt(signal.butter(2,[430,2600],fs=sr,btype='bandpass',output='sos'),np.random.default_rng(7).normal(0,.23,len(t)))*env+sound(170,37,d,.13,.15)
def render(name,x):
 record('temp/pre.wav',x)
 sp.run(['ffmpeg','-loglevel','error','-y','-i','temp/pre.wav','-af','loudnorm=I=-15:TP=-1.8:LRA=8,aresample=48000,apad','-t',str(len(x)/sr),name],check=True)
def sub(t):
 m=round(t*1000);return f'00:{m//60000:02d}:{m//1000%60:02d},{m%1000:03d}'
def save(name,lines):
 (out/name).write_text('\n\n'.join(f'{i+1}\n{sub(t)} --> {sub(t2)}\n{a}' for i,(t,t2,a) in enumerate(lines))+'\n',encoding='utf-8-sig')
g=read('game.wav')
fx=np.zeros_like(g);vox=fx.copy(); duck=np.ones(len(g),dtype='f')
cue=[(.18,'ready',6.65),(13.05,'breathe',3.6),(37.3,'city',2.52),(73.64,'meeting',3.46),(77.36,'space',3.23),(113.21,'end',5.6)]
for i,(t,u) in enumerate(notes):
 cue.extend([(t-.075,'hold' if i in (1,4) else 'up',1.16),(u-.055,'down',1.28)])
 for j,f in enumerate([587.33,880,1174.66]):add(fx,t+.057*j,sound(f,f,.43,.13-j*.014))
 for j,f in enumerate([740,587.33]):add(fx,u+.085*j,sound(f,f,.6,.11))
 add(fx,t-.42,whoosh(.45)*.45)
subs=[]
for t,k,d in sorted(cue):
 if not Path(f'v/{k}.mp3').is_file():
  subs.append((t,t+d,cues[k]))
  continue
 a=voice(k,d);e=t+len(a)/sr
 add(vox,t,a);subs.append((t,e,cues[k]))
 x=np.arange(max(0,s(t-.24)),min(len(g),s(e+.38)))
 duck[x]=np.minimum(duck[x],np.interp(x,[s(t-.24),s(t),s(e),s(e+.38)],[1,.39,.39,1]))
save('跟练口令.srt',subs)
render('mix/game.wav',g*duck[:,None]*.83+fx+vox)
sp.run(['ffmpeg','-loglevel','error','-y','-i','mix/game.wav','-b:a','224k','mix/game.mp3'],check=True)
