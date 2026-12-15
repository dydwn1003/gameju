# 녹화(rec/<이름>) → 30fps 810×1440 (media/seq/<이름>/NNN.jpg) · meta.json 에 장 수 + 강조 좌표(R)
import json,os,glob,subprocess,shutil
os.chdir(os.path.dirname(os.path.abspath(__file__)))
R=json.load(open('rec/rects.json'));meta={}
for d in sorted(glob.glob('rec/*/info.json')):
    n=d.split('/')[1];i=json.load(open(d));o=f'media/seq/{n}';shutil.rmtree(o,ignore_errors=True);os.makedirs(o)
    subprocess.run(['ffmpeg','-loglevel','error','-y','-framerate',str(i['n']/i['s']),'-i',f'rec/{n}/%04d.jpg','-vf','fps=30,scale=810:1440','-start_number','0','-q:v','3',f'{o}/%03d.jpg'],check=True)
    meta[n]=len(os.listdir(o))
meta['R']=R
json.dump(meta,open('media/meta.json','w'),ensure_ascii=False)
print({k:v for k,v in meta.items() if k!='R'})
