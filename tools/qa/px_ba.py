"""세계별 소품 전/후 시트 묶기: 위에 다시 그린 소품(전 → 후, 크게), 아래에 전체 소품 시트(왼쪽 전 · 오른쪽 후).
사용: python3 tools/qa/px_ba.py <px_props · px_pick 결과 폴더> <출력 폴더>   (world{N}_b3.png · world{N}_after.png · pk{N}_b.png · pk{N}_a.png)"""
import sys, os
from PIL import Image, ImageDraw, ImageFont
src, out = sys.argv[1], sys.argv[2]
f = ImageFont.truetype('/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc', 22)
BG = (74, 106, 90)
for n in range(2, 7):
    b, a = Image.open(f'{src}/world{n}_b3.png').convert('RGB'), Image.open(f'{src}/world{n}_after.png').convert('RGB')
    pk = [Image.open(f'{src}/pk{n}_{t}.png').convert('RGB') for t in 'ba'] if os.path.exists(f'{src}/pk{n}_a.png') else []
    top = 40 + (sum(p.height + 34 for p in pk) if pk else 34)
    W = b.width + a.width + 30; H = top + 34 + max(b.height, a.height)
    im = Image.new('RGB', (W, H), BG); d = ImageDraw.Draw(im)
    d.text((10, 6), f'{n}세계 지역 소품 — ' + ('다시 그린 소품' if pk else '다시 그린 소품 없음 (외곽선 · 팔레트 · 크기 모두 1.1.1 과 맞음)'), font=f, fill='white')
    y = 40
    for p, t in zip(pk, ['전', '후']):
        d.text((10, y + 4), t, font=f, fill=(255, 224, 138)); im.paste(p, (60, y + 30)); y += p.height + 34
    d.text((10, top), '전체 소품 — 전', font=f, fill='white'); d.text((b.width + 40, top), '전체 소품 — 후', font=f, fill='white')
    im.paste(b, (0, top + 34)); im.paste(a, (b.width + 30, top + 34))
    im.save(f'{out}/world{n}_before_after.png'); print(n, im.size)
