import json,numpy as np,subprocess as sp
SR=48000
def load(f,sr,ch): return np.frombuffer(sp.run(['ffmpeg','-v','error','-i',f,'-ar',str(sr),'-ac',str(ch),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,ch).copy()
c=json.load(open('cues.json'));S,V,D=c['S'],c['V'],c['DUR'];n=int(D*SR);rms0=lambda x:np.sqrt((x[np.abs(x)>.01]**2).mean())
vo=load('../assets/narasi.mp3',SR,1)[:,0]
se=[0,7.361,12.756,15.703,20.487,28.377,36.574,45.035,53.902,61.89,69.839,74.109,88.337,95.046,99.241,102.759]
ss=[6.348,11.701,15.054,19.852,27.829,35.991,44.612,53.381,61.435,69.47,73.656,87.907,94.613,98.879,102.316,105.4]
v=np.zeros(n,np.float32)
for i in range(15):
    a=max(0,se[i]-.12); b=ss[i]+.28
    if i<15:b=min(b,se[i+1]-.13)
    x=vo[int(a*SR):int(b*SR)].copy();f=int(.04*SR);x[:f]*=np.linspace(0,1,f);g=int(.12*SR);x[-g:]*=np.linspace(1,0,g)
    p=int((V[i]+a-S[i][0])*SR);v[p:p+len(x)]+=x
v2=load('../assets/narasi-penutup.mp3',SR,1)[:,0];g15=rms0(vo[int(103.7*SR):int(105.3*SR)])/rms0(v2[int(5.55*SR):int(9.6*SR)])
print('tail',np.abs(v2[-2400:]).max(),'gain',g15)
x=v2[int((4.375-.1)*SR):].copy()*np.clip(g15,.8,1.25);x[:1900]*=np.linspace(0,1,1900);x[-1200:]*=np.linspace(1,0,1200)
p=int((V[15]-.1)*SR);v[p:p+len(x)]+=x
m=load('../assets/muzik.mp3',SR,2)
e=np.abs(m).mean(1);h=480;env=e[:len(e)//h*h].reshape(-1,h).mean(1);on=np.maximum(0,np.diff(env));r=100
A=64.0;best=(.96,85.72)
X=int(best[1]*SR);a=int(A*SR);w=int(1.5*SR)
t=np.linspace(0,1,w)[:,None]
mm=np.concatenate([m[:a],m[a:a+w]*np.cos(t*np.pi/2)+m[a+X:a+X+w]*np.sin(t*np.pi/2),m[a+X+w:]])
mm=np.pad(mm,((0,max(0,n-len(mm))),(0,0)))[:n];mm[-int(3*SR):]*=np.linspace(1,0,int(3*SR))[:,None]
# duck: smooth voice activity envelope
act=np.zeros(n//h+1)
for i in range(16):
    act[int((V[i]-.25)*r):int((V[i]+(5.27 if i==15 else ss[i]-S[i][0])+.35)*r)]=1
act=np.convolve(act,np.hanning(60)/np.hanning(60).sum(),'same');d=np.interp(np.arange(n)/h,np.arange(len(act)),act)
rms=lambda x:np.sqrt((x**2).mean())
vv=v[np.abs(v)>.01];mm*=(rms(vv)*.55/rms(mm));gain=1-.68*d
clip=load('../assets/e-JARR-Intro-1080p.mp4',SR,2)
REV=V[2]+14.6-S[2][0]-2.9
fx=np.zeros((n,2),np.float32);p=int(REV*SR);k=min(len(clip),n-p);fx[p:p+k]=clip[:k]
fx*=rms(vv)*.6/rms(clip[np.abs(clip).max(1)>.02]);fx*=(1-.6*d)[:,None]
near=np.interp(np.arange(n)/SR,[REV-.6,REV,REV+3.5,REV+6],[1,.4,.4,1])[:,None]
o=v[:,None]+mm*gain[:,None]*near+fx
o*=.8/max(.8,np.abs(o).max())
sp.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','mix.wav'],input=o.astype(np.float32).tobytes(),check=True)
print('dur',n/SR,'voice/music dB',20*np.log10(rms(vv)/rms((mm*gain[:,None])[d>.9])))
