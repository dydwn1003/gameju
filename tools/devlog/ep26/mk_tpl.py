# page_tpl.html = ../page_base.html (+ 진행 줄 밑줄 없앰, 24·25편과 같음) 의 __SCENES__ 자리에 scenes.js
import os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
b=open('../page_base.html').read()
L=b.split('\n');i=next(j for j,x in enumerate(L) if x.startswith('#tabs div.on{'))
L.insert(i+1,'#tabs>div{border-bottom:0!important}   /* 진행 줄·제목 줄 밑에 화면 전체로 그어지던 선 없앰 */');b='\n'.join(L)
open('page_tpl.html','w').write(b.replace('__SCENES__',open('scenes.js').read()))
