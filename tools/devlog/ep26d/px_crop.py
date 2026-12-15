# P2 도트 전/후: 실제 게임 그림 시트(tools/qa/px_*.js 결과)에서 잘라 media/px/*.png 로 (배경 투명 · 테두리 여백)
import sys
from PIL import Image
V='/home/user/video/'
def bbox(im,bg,tol=14):
    px=im.load();W,H=im.size;xs=[];ys=[]
    for y in range(H):
        for x in range(W):
            p=px[x,y]
            if max(abs(p[i]-bg[i]) for i in range(3))>tol: xs.append(x);ys.append(y)
    return min(xs),min(ys),max(xs)+1,max(ys)+1
def cut(src,box,out,bg=None,tight=True):
    im=Image.open(V+src).convert('RGB').crop(box)
    if bg is None: bg=im.getpixel((0,0))
    if tight: im=im.crop(bbox(im,bg))
    im=im.convert('RGBA');d=im.load()
    for y in range(im.height):
        for x in range(im.width):
            p=d[x,y]
            if max(abs(p[i]-bg[i]) for i in range(3))<=14: d[x,y]=(0,0,0,0)
    im.save('media/px/'+out+'.png');print(out,im.size)
cut('step23/pixel/rod_before_after.png',(95,0,195,130),'rod_b')
cut('step23/pixel/rod_before_after.png',(435,0,535,130),'rod_a')
cut('step22/pixel/fix_jizo_before_after.png',(100,100,400,560),'jizo_b')
cut('step22/pixel/fix_jizo_before_after.png',(530,100,840,560),'jizo_a')
cut('step22/pixel/world5_before_after.png',(350,578,640,730),'whale_b')
cut('step22/pixel/world5_before_after.png',(1190,668,1475,825),'whale_a')
cut('step24/pixel/world5_before_after.png',(60,70,200,318),'blade_b')
cut('step24/pixel/world5_before_after.png',(60,375,200,622),'blade_a')
cut('step24/pixel/world5_before_after.png',(200,200,330,318),'chain_b')
cut('step24/pixel/world5_before_after.png',(200,505,330,622),'chain_a')
