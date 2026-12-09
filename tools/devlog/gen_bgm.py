# 가벼운 도트 게임풍 배경음 (124BPM): 네모파 아르페지오 + 베이스 + 살짝 북
# [새로 만듦 · 원본은 머리 4줄만 복원됨] 길이는 timing.json 합계에 맞춤 → bgm.wav
import json,numpy as np,wave,os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
T=sum(json.load(open('timing.json'))['seg'].values());SR=44100;n=int(T*SR);out=np.zeros(n);bt=60/124
def sq(f,d,v=0.5,duty=0.25):
    tt=np.arange(int(d*SR))/SR;w=np.where((tt*f)%1<duty,1.0,-1.0);return w*v*np.exp(-tt*3)*np.minimum(1,tt*200)
def put(x,s):
    i=int(s*SR);j=min(n,i+len(x))
    if i<n: out[i:j]+=x[:j-i]
mid=lambda m:440*2**((m-69)/12)
CH=[[57,60,64],[53,57,60],[48,52,55],[55,59,62]]  # Am F C G
rng=np.random.default_rng(3);s=0;bar=0
while s<T:
    c=CH[bar%4]
    for i in range(8):
        put(sq(mid(c[i%3]+12+(12 if i in(3,7) else 0)),bt/2*0.9,0.16),s+i*bt/2)
    put(sq(mid(c[0]-12),bt*1.8,0.22,0.5),s);put(sq(mid(c[0]-12),bt*1.8,0.22,0.5),s+bt*2)
    for b in range(4):
        tt=np.arange(int(0.15*SR))/SR
        if b%2==0: put(np.sin(2*np.pi*np.cumsum(90*np.exp(-tt*20)+45)/SR)*np.exp(-tt*18)*0.5,s+b*bt)
        else: put(rng.standard_normal(len(tt))*np.exp(-tt*30)*0.18,s+b*bt)
        put(rng.standard_normal(int(0.04*SR))*np.exp(-np.arange(int(0.04*SR))/SR*80)*0.06,s+b*bt+bt/2)
    s+=bt*4;bar+=1
out=out/np.abs(out).max()*0.8;st=np.stack([out,out],1)
w=wave.open('bgm.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((st*32767).astype('<i2').tobytes());w.close();print('bgm',round(T,1))
