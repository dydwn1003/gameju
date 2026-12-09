# [새로 만듦 · 원본 복원 실패] 효과음 4종 합성: whoosh / pop / ding / boom → sfx/*.wav (44.1kHz 모노 16bit)
import numpy as np,wave,os
os.chdir(os.path.dirname(os.path.abspath(__file__)));os.makedirs('sfx',exist_ok=True);SR=44100
def save(n,x):
    x=x/max(1e-9,np.abs(x).max())*0.9;w=wave.open(f'sfx/{n}.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((x*32767).astype('<i2').tobytes());w.close()
t=lambda d:np.arange(int(d*SR))/SR
rng=np.random.default_rng(7)
# whoosh: 대역 이동 노이즈
d=0.35;tt=t(d);nz=rng.standard_normal(len(tt));env=np.sin(np.pi*tt/d)**2
k=np.cumsum(nz);k-=np.convolve(k,np.ones(40)/40,'same');save('whoosh',k*env*(0.4+tt/d))
# pop: 짧은 하강 사인
d=0.12;tt=t(d);f=900-600*tt/d;save('pop',np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-tt*35))
# ding: 종소리(배음 2개)
d=0.8;tt=t(d);save('ding',(np.sin(2*np.pi*1568*tt)+0.5*np.sin(2*np.pi*2352*tt)+0.25*np.sin(2*np.pi*3136*tt))*np.exp(-tt*5))
# boom: 저음 킥 + 노이즈
d=0.6;tt=t(d);f=120*np.exp(-tt*6)+40;save('boom',np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-tt*5)+0.3*rng.standard_normal(len(tt))*np.exp(-tt*25))
print('sfx ok')
