"""맵 디테일(11단계) 전후 비교 한 장씩: python3 step11_sheets.py <전 폴더(b0~b5)> <후 폴더(a0~a5)> <출력 폴더>
폴더 안 b0 … b5 / a0 … a5 는 fullmap.js 결과(map_r1~9.png). 세계마다 왼쪽 전 · 오른쪽 후 (지역 9곳 3×3)."""
import sys, os
from PIL import Image, ImageDraw, ImageFont
B, A, OUT = sys.argv[1:4]; os.makedirs(OUT, exist_ok=True)
NAME = ['0 hwan', '1 hwan', '2 hwan', '3 hwan', '4 hwan', '5 hwan']
try: F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 34)
except Exception: F = ImageFont.load_default()
def grid(d, sc=0.3):
    ims = [Image.open(f'{d}/map_r{i}.png') for i in range(1, 10)]; w, h = int(ims[0].width * sc), int(ims[0].height * sc)
    S = Image.new('RGB', (w * 3 + 8, h * 3 + 8), '#111')
    for i, im in enumerate(ims): S.paste(im.resize((w, h), Image.LANCZOS), ((i % 3) * (w + 4), (i // 3) * (h + 4)))
    return S
for n in range(6):
    b, a = grid(f'{B}/b{n}'), grid(f'{A}/a{n}'); top = 56
    S = Image.new('RGB', (b.width * 2 + 24, b.height + top), '#0b0a12'); S.paste(b, (0, top)); S.paste(a, (b.width + 24, top))
    d = ImageDraw.Draw(S); d.text((10, 10), f'{NAME[n]}  BEFORE', fill='#c8c0d8', font=F); d.text((b.width + 34, 10), f'{NAME[n]}  AFTER', fill='#ffe08a', font=F)
    S.save(f'{OUT}/world{n}_before_after.png'); print('world', n)
