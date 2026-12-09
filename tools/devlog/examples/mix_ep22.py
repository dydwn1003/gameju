import json,subprocess,os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
tm=json.load(open('timing.json'));seg=tm['seg'];keys=list(seg);T=sum(seg.values())
Wd=tm['words']
def w(k,x,n=0):
    a=[q[1] for q in Wd[k] if (q[0]==x if x in ('혼','옥','지옥') else x in q[0])];return a[min(n,len(a)-1)] if a else None
fx={k:[(0.02,'whoosh',0.3)] for k in keys if k.startswith('P')}
add=lambda k,x,f,v: fx.setdefault(k,[]).append((w(k,x),f,v)) if w(k,x) is not None else None
for a in [('H1','지치','pop',.25),('H1','연못가에','whoosh',.3),('H1','낚시꾼','ding',.35),
 ('P1','누르면','pop',.3),('P1','저승사자가','pop',.3),('P1','낚싯대를','ding',.3),
 ('P2','휙','whoosh',.35),('P2','쑥','boom',.35),('P2','당겨야','pop',.3),
 ('P3','줄다리기','pop',.3),('P3','멈출','ding',.3),('P3','펄쩍','pop',.35),
 ('P4','놓치면','pop',.3),('P4','툭','boom',.35),('P4','등급일수록','pop',.25),('P4','여러','pop',.25),
 ('P5','스무','ding',.3),('P5','낮에만','pop',.25),('P5','밤에만','pop',.25),('P5','월척도','boom',.35),
 ('P6','혼과','pop',.3),('P6','스무','pop',.3),('P6','혼령','ding',.4),
 ('E1','다섯','pop',.3),('E1','삼도천','ding',.35)]: add(*a)
fx['E1'].append((tm['narr']['E1']+0.4,'boom',0.4))
ins=[];flt=[];idx=0;t=0
for k in keys:
    ins+=['-i',f'narr/{k}.wav'];d=int((t+0.06)*1000);flt.append(f'[{idx}:a]adelay={d}|{d},volume=1.7[n{idx}]');idx+=1
    for (s,f,v) in fx.get(k,[]):
        if s<seg[k]: ins+=['-i',f'sfx/{f}.wav'];d=int((t+s)*1000);flt.append(f'[{idx}:a]adelay={d}|{d},volume={v}[n{idx}]');idx+=1
    t+=seg[k]
ins+=['-stream_loop','-1','-i','../../short4/bgm.wav'];flt.append(f'[{idx}:a]atrim=0:{T},volume=0.12,afade=t=in:d=1,afade=t=out:st={T-2}:d=2[n{idx}]');idx+=1
flt.append(''.join(f'[n{i}]' for i in range(idx))+f'amix=inputs={idx}:normalize=0:duration=longest,atrim=0:{T}[out]')
subprocess.run(['ffmpeg','-y','-loglevel','error',*ins,'-filter_complex',';'.join(flt),'-map','[out]','-ac','2','-ar','44100','mix.wav'],check=True)
subprocess.run(['ffmpeg','-y','-loglevel','error','-framerate','30','-i','frames/%05d.jpg','-i','mix.wav','-c:v','libx264','-pix_fmt','yuv420p','-crf','20','-preset','medium','-c:a','aac','-b:a','192k','-shortest','/tmp/claude-0/-home-user/a9e510cc-9039-5350-9a0b-cbc48e014662/scratchpad/promo/개발일지_22_삼도천낚시.mp4'],check=True)
print('done',T)
