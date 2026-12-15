import json,subprocess,os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
tm=json.load(open('timing.json'));seg=tm['seg'];keys=list(seg);T=sum(seg.values())
Wd=tm['words']
def w(k,x,n=0):
    a=[q[1] for q in Wd[k] if (q[0]==x if x in ('혼','옥','지옥') else x in q[0])];return a[min(n,len(a)-1)] if a else None
fx={k:[(0.02,'whoosh',0.3)] for k in keys if k.startswith('P')}
add=lambda k,x,f,v: fx.setdefault(k,[]).append((w(k,x),f,v)) if w(k,x) is not None else None
for a in [('H1','디테일도','ding',.35),
 ('P1','배경음악을','pop',.3),('P1','오십삼','ding',.35),
 ('P2','낚싯대','pop',.3),('P2','고래','pop',.3),('P2','지장보살까지','pop',.3),('P2','다듬었어요','ding',.3),
 ('P3','더','ding',.35),
 ('P4','연타하면','pop',.3),('P4','고쳤어요','ding',.35),
 ('P5','물고기가','pop',.3),('P5','완벽','ding',.35),
 ('P6','영어','pop',.25),('P6','일본어','pop',.25),('P6','중국어도','pop',.25),('P6','천오백','ding',.35),
 ('E1','꼼꼼하게','pop',.3)]: add(*a)
fx['E1'].append((tm['narr']['E1']+0.4,'boom',0.4))
ins=[];flt=[];idx=0;t=0
for k in keys:
    ins+=['-i',f'narr/{k}.wav'];d=int((t+0.06)*1000);flt.append(f'[{idx}:a]adelay={d}|{d},volume=1.7[n{idx}]');idx+=1
    for (s,f,v) in fx.get(k,[]):
        if s<seg[k]: ins+=['-i',f'sfx/{f}.wav'];d=int((t+s)*1000);flt.append(f'[{idx}:a]adelay={d}|{d},volume={v}[n{idx}]');idx+=1
    t+=seg[k]
ins+=['-stream_loop','-1','-i','bgm.wav'];flt.append(f'[{idx}:a]atrim=0:{T},volume=0.12,afade=t=in:d=1,afade=t=out:st={T-2}:d=2[n{idx}]');idx+=1
flt.append(''.join(f'[n{i}]' for i in range(idx))+f'amix=inputs={idx}:normalize=0:duration=longest,atrim=0:{T}[out]')
subprocess.run(['ffmpeg','-y','-loglevel','error',*ins,'-filter_complex',';'.join(flt),'-map','[out]','-ac','2','-ar','44100','mix.wav'],check=True)
subprocess.run(['ffmpeg','-y','-loglevel','error','-framerate','30','-i','frames/%05d.jpg','-i','mix.wav','-c:v','libx264','-pix_fmt','yuv420p','-crf','20','-preset','medium','-c:a','aac','-b:a','192k','-shortest','/home/user/video/ep26d/개발일지_26_디테일을챙겼어요.mp4'],check=True)
print('done',T)
