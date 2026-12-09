import subprocess,sys,os
R='/home/user/gameju/'
src=sys.argv[1]; dst=sys.argv[2]
h=open(src,encoding='utf-8').read()
files=['reaper/js/'+f for f in os.listdir(R+'reaper/js') if f.endswith('.js')]+['reaper/css/style.css']
for f in files:
    cur=open(R+f,encoding='utf-8').read()
    curE=cur.replace('</script','<\\/script')
    if curE in h or cur in h: print('ok ',f); continue
    revs=subprocess.run(['git','-C',R,'log','--format=%h','-n','60','--',f],capture_output=True,text=True).stdout.split()
    done=False
    for r in revs:
        old=subprocess.run(['git','-C',R,'show',f'{r}:{f}'],capture_output=True,text=True).stdout
        for o,n in ((old.replace('</script','<\\/script'),curE),(old,cur)):
            if o and o in h:
                if f.endswith('.css'):
                    print('css found at',r,'(skip; fonts inlined?)')
                h=h.replace(o,n); print('upd',f,'from',r); done=True; break
        if done: break
    if not done: print('MISS',f)
open(dst,'w',encoding='utf-8').write(h)
