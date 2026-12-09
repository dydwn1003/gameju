# 조각(|)마다 따로 읽기 → 이어 붙이기. 조각 시작 시각이 정확함
import asyncio,subprocess,os,json,sys,re,time,edge_tts,wave
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..'))
from pron import say as say0
X=[('1,000명','천 명'),('밤 10시','밤 열 시'),('30분','삼십 분'),('10위','십 위'),('1위','일 위'),('3종','세 종'),('10분께','열 분께'),('10회','십 회'),('S 등급','에쓰 등급'),('7일','칠 일'),('5환','오 환'),('6환','육 환'),('31층부터 60층','삼십일 층부터 육십 층'),('1.1.1','일 점 일 점 일'),('혼불로 또','혼불로 또,')]
def say(t):
    for a,b in X: t=t.replace(a,b)
    return say0(t)
os.chdir(os.path.dirname(os.path.abspath(__file__)))
async def tts(txt,mp):
    c=edge_tts.Communicate(txt,'ko-KR-HyunsuMultilingualNeural',rate='+28%',proxy=os.environ['HTTPS_PROXY'],boundary='WordBoundary')
    W=[];buf=b''
    async for ch in c.stream():
        if ch['type']=='audio': buf+=ch['data']
        elif ch['type']=='WordBoundary': W.append([ch['text'],ch['offset']/1e7])
    open(mp,'wb').write(buf);return W
def lead(mp):  # 앞 무음 길이
    r=subprocess.run(['ffmpeg','-i',mp,'-af','silencedetect=noise=-45dB:d=0.02','-f','null','-'],capture_output=True,text=True).stderr
    m=re.search(r'silence_start: (-?[\d.]+)\n.*?silence_end: ([\d.]+)',r)
    return float(m.group(2)) if m and float(m.group(1))<=0.01 else 0.0
dur={};parts={};words={}
os.makedirs('ph',exist_ok=True)
for line in open('lines.tsv',encoding='utf8'):
    k,t=line.rstrip('\n').split('\t');ps=[re.sub(r'[{}]','',p).strip() for p in t.split('|')]
    seg=[];st=[];wds=[];cur=0.0
    for j,p in enumerate(ps):
        txt=say(p+('.' if re.search(r'(요|죠|니다)$',p) else ''));mp=f'ph/{k}_{j}.mp3';wj=mp+'.json'
        if not(os.path.exists(wj) and json.load(open(wj))['t']==txt):
            for i in range(20):
                try:
                    W=asyncio.run(tts(txt,mp))
                    if os.path.getsize(mp)>500 and W:break
                except Exception as e:print(e)
                time.sleep(3+i)
            json.dump({'t':txt,'W':W},open(wj,'w'),ensure_ascii=False)
        W=json.load(open(wj))['W'];ld=lead(mp);wv=f'ph/{k}_{j}.wav'
        subprocess.run(['ffmpeg','-y','-loglevel','error','-i',mp,'-af','silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse','-ar','44100','-ac','1',wv],check=True)
        d=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',wv],capture_output=True,text=True).stdout)
        st.append(round(cur+0.06,3))
        for w,x in W: wds.append([w,round(max(cur,cur+x-ld)+0.06,3)])
        seg.append((wv,cur));cur+=d+(0.28 if j<len(ps)-1 and re.search(r'(요|죠|니다)$',p) else 0.12 if j<len(ps)-1 else 0)
    # 이어 붙이기
    ins=[];fl=[]
    for i,(wv,o) in enumerate(seg):ins+=['-i',wv];fl.append(f'[{i}:a]adelay={int(o*1000)}|{int(o*1000)}[a{i}]')
    fl.append(''.join(f'[a{i}]' for i in range(len(seg)))+f'amix=inputs={len(seg)}:normalize=0[o]')
    subprocess.run(['ffmpeg','-y','-loglevel','error',*ins,'-filter_complex',';'.join(fl),'-map','[o]','-ar','44100','-ac','1',f'{k}.wav'],check=True)
    d=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f'{k}.wav'],capture_output=True,text=True).stdout)
    dur[k]=d;st[0]=0.08;parts[k]=st;words[k]=wds
seg={k:round(dur[k]+(2.8 if k=='E1' else 0.75),2) for k in dur}
json.dump({'narr':dur,'seg':seg,'parts':parts,'words':words},open('../timing.json','w'),ensure_ascii=False)
print(seg,round(sum(seg.values()),1))
