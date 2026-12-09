import json,os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
tm=json.load(open('timing.json'));sub={};tm['parts']['E1_end']=round(tm['narr']['E1']+0.4,2)
for line in open('narr/lines.tsv',encoding='utf8'):
    k,t=line.rstrip('\n').split('\t');sub[k]=t.split('|')
h=open('page_tpl.html').read().replace('__CSS__',open('base.css').read()).replace('__PARTS__',json.dumps(tm['parts'])).replace('__SUB__',json.dumps(sub,ensure_ascii=False)).replace('__META__',open('media/meta.json').read()).replace('__WORDS__',json.dumps(tm.get('words',{}),ensure_ascii=False))
open('page.html','w').write(h);print('total',round(sum(tm['seg'].values()),1))
