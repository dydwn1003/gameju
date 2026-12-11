# 맵 대개편 예고 카페 이미지: python3 compose.py OUT_DIR
# 입력: /home/user/video/ 의 맵 스크린샷(tools/maps 로 찍은 것). 글꼴 Galmuri11(-Bold).ttf 경로는 FONT_DIR 환경변수(기본: 이 폴더).
import sys, os
from PIL import Image, ImageDraw, ImageFont
OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
V = os.environ.get('SHOTS', '/home/user/video')
FD = os.environ.get('FONT_DIR', os.path.dirname(os.path.abspath(__file__)))
ICON = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../reaper/app/assets/icon-only.png')
W = 860; BG = (23, 19, 43); FR = (74, 60, 130); Y = (255, 211, 74); WH = (240, 236, 255); MU = (170, 160, 210)
F = lambda s, b=True: ImageFont.truetype(os.path.join(FD, 'Galmuri11-Bold.ttf' if b else 'Galmuri11.ttf'), s)
def img(p, box=None):
    im = Image.open(os.path.join(V, p)).convert('RGB')
    return im.crop(box) if box else im
def frame(im, w):
    h = round(im.height * w / im.width); im = im.resize((w, h), Image.LANCZOS)
    m = Image.new('L', (w, h), 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, w-1, h-1), 14, fill=255)
    o = Image.new('RGBA', (w + 8, h + 8), (0, 0, 0, 0)); d = ImageDraw.Draw(o)
    d.rounded_rectangle((0, 0, w + 7, h + 7), 18, fill=FR); o.paste(im, (4, 4), m); return o
def rich(d, x, y, text, font, color=WH):
    parts = text.replace('}', '{').split('{')
    for i, p in enumerate(parts):
        d.text((x, y), p, font=font, fill=Y if i % 2 else color); x += d.textlength(p, font=font)
def plain(t): return t.replace('{', '').replace('}', '')
def pill(d, cx, y, text, f):
    tw = d.textlength(text, font=f); x0 = cx - tw/2 - 26
    d.rounded_rectangle((x0, y, cx + tw/2 + 26, y + f.size + 22), (f.size + 22)//2, fill=Y)
    d.text((x0 + 26, y + 10), text, font=f, fill=(40, 26, 10))
    return y + f.size + 22
def grid(items, cols, cw, gap=16, cap_font=None):
    # items: [(Image, caption or None)] → RGBA 판
    fr = [(frame(i, cw), c) for i, c in items]
    capH = (cap_font.size + 14) if cap_font else 0
    rows = [fr[i:i+cols] for i in range(0, len(fr), cols)]
    rh = [max(f.height for f, _ in r) + capH for r in rows]
    tw = cols * (cw + 8) + (cols - 1) * gap; th = sum(rh) + gap * (len(rows) - 1)
    o = Image.new('RGBA', (tw, th), (0, 0, 0, 0)); d = ImageDraw.Draw(o); y = 0
    for r, h in zip(rows, rh):
        x = (tw - (len(r) * (cw + 8) + (len(r) - 1) * gap)) // 2
        for f, c in r:
            o.paste(f, (x, y), f)
            if c: cw2 = d.textlength(c, font=cap_font); d.text((x + (cw + 8 - cw2) / 2, y + f.height + 6), c, font=cap_font, fill=WH)
            x += cw + 8 + gap
        y += h + gap
    return o
def page(name, title, body, lines, sub=None):
    f_t = F(30); f_l = F(21, False); f_s = F(20, False)
    H = 40 + 52 + (40 if sub else 0) + 30 + body.height + 30 + len(lines) * 40 + 40
    c = Image.new('RGB', (W, H), BG); d = ImageDraw.Draw(c)
    d.rectangle((0, 0, W, 8), fill=(255, 140, 60))
    y = pill(d, W//2, 40, title, f_t)
    if sub: y += 14; tw = d.textlength(sub, font=f_s); d.text(((W-tw)/2, y), sub, font=f_s, fill=MU); y += 26
    y += 30; c.paste(body, ((W - body.width)//2, y), body); y += body.height + 30
    for l in lines:
        d.text((40, y), '·', font=f_l, fill=Y); rich(d, 62, y, l, f_l); y += 40
    c.save(f'{OUT}/{name}', quality=90, optimize=True); print(name, c.size, os.path.getsize(f'{OUT}/{name}')//1024, 'KB')

WORLDS = [('0환', '저승 입문 길', 'rank0_v2/map_r5.png'), ('1환', '삼도천', 'world1/map_r4.png'), ('2환', '황천 숲', 'world2/map_r2.png'),
          ('3환', '염라전', 'world3/map_r9.png'), ('4환', '나락', 'world4/map_r2.png'), ('5환~', '윤회의 바다', 'world5/map_r6.png')]
# 00 헤더
def header():
    c = Image.new('RGB', (W, 1400), BG); d = ImageDraw.Draw(c)
    d.rectangle((0, 0, W, 8), fill=(255, 140, 60))
    ic = Image.open(ICON).convert('RGBA').resize((150, 150), Image.LANCZOS)
    m = Image.new('L', (150, 150), 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, 149, 149), 32, fill=255)
    c.paste(ic, (60, 50), m)
    d.text((240, 62), '저승사자 키우기', font=F(52), fill=WH)
    f = F(26); t = '맵 대개편 예고'; tw = d.textlength(t, font=f)
    d.rounded_rectangle((240, 138, 240 + tw + 44, 186), 24, fill=Y); d.text((262, 148), t, font=f, fill=(40, 26, 10))
    g = grid([(img(p), f'{a} {n}') for a, n, p in WORLDS], 3, 250, gap=14, cap_font=F(20))
    top = 240; c.paste(g, ((W - g.width)//2, top), g); y = top + g.height + 20
    s = '환마다 {완전히 다른 세계}, 계급마다 {새로운 지역}'; fl = F(28); rich(d, (W - d.textlength(plain(s), font=fl))/2, y, s, fl)
    y += 50; s2 = '세계 6개 · 지역 54곳 · 지역 사람 · 새 원귀 · 백귀야행 · 의뢰 · 도감'; f2 = F(20, False)
    d.text(((W - d.textlength(s2, font=f2))/2, y), s2, font=f2, fill=MU)
    c = c.crop((0, 0, W, y + 60)); n = '예고_00_맵대개편.jpg'; c.save(f'{OUT}/{n}', quality=90, optimize=True); print(n, c.size)
header()
page('예고_01_환별세계.jpg', '환마다 다른 저승 세계 6개',
     grid([(img(p), f'{a} {n}') for a, n, p in WORLDS], 2, 380, gap=20, cap_font=F(22)), [
     '윤회할 때마다 {완전히 다른 세계}로 넘어가요',
     '0환 저승 입문 길 → 1환 {삼도천} → 2환 {황천 숲} → 3환 {염라전}',
     '4환 {나락} → 5환부터 {윤회의 바다}'], sub='환을 올릴수록 저승 깊숙이')
page('예고_02_계급별지역.jpg', '계급이 오를 때마다 새 지역',
     grid([(img('world1/maps_all.png', (0, 90, 1912, 2290)), None)], 1, 780), [
     '세계마다 {지역 9곳}, 계급이 오르면 다음 지역으로 넘어가요',
     '지역마다 {길 · 건물 · 날씨 · 랜드마크}가 전부 달라요',
     '벽 · 물 · 건물은 막혀 있어서 {길을 따라} 걸어 다녀요'], sub='예: 1환 삼도천의 지역 9곳')
TALK = (48, 565, 765, 875)
page('예고_03_지역사람.jpg', '지역마다 새로운 사람들',
     grid([(img('rank0_v2/npc_r5_talk.png', TALK), None), (img('rank0_v2/npc_r9_talk.png', TALK), None), (img('rank0_v2/npc_r3_talk.png', TALK), None)], 1, 700, gap=14), [
     '지역마다 그곳에 사는 {사람들}이 있어요',
     '말을 걸면 이야기를 들려주고 {부탁}을 하기도 해요',
     '뱃사공 · 선녀 · 견우와 직녀 · 삼신할매 등 {세계마다 다른 얼굴}'])
def stack(*gs, gap=16):
    w = max(g.width for g in gs); h = sum(g.height for g in gs) + gap * (len(gs) - 1)
    o = Image.new('RGBA', (w, h), (0, 0, 0, 0)); y = 0
    for g in gs: o.paste(g, ((w - g.width)//2, y), g); y += g.height + gap
    return o
page('예고_04_새원귀.jpg', '세계마다 다른 원귀',
     stack(grid([(img('rank0_v2/wraiths.png'), None), (img('world1/wraiths.png'), None), (img('world2/wraiths.png'), None),
                 (img('world3/wraiths.png'), None), (img('world4/wraiths.png'), None), (img('world5/wraiths.png', (0, 0, 490, 740)), None)], 2, 380, gap=16)), [
     '{처녀귀신 · 달걀귀신 · 몽달귀신 · 도깨비}부터',
     '{구미호 · 장산범 · 야차 · 아귀}, 5환 {해귀 · 인어 망령 · 윤회귀}까지',
     '세계마다 새 원귀가 나와요 · 그림은 출시 전까지 더 다듬고 있어요'])
PAR = (0, 372, 810, 1300)
page('예고_05_백귀야행.jpg', '세계마다 다른 백귀야행',
     grid([(img('world1/parade2.png', PAR), '삼도천 · 등불 배 행렬'), (img('world3/parade2.png', PAR), '염라전 · 저승사자 출두'), (img('world4/parade1.png', PAR), '나락 · 우두마두 화차'), (img('world5/parade1.png', PAR), '윤회의 바다 · 용궁 행차')], 2, 380, gap=16, cap_font=F(20)), [
     '백귀야행도 세계마다 {행렬이 바뀌어요}',
     '등불 배 · 여우 혼례 가마 · 저승사자 출두 · 화차 행진 · 용궁 행차'])
page('예고_06_의뢰도감.jpg', '지역 의뢰 · 도감',
     stack(grid([(img('quest_dex/quest_r2_board.png', (48, 905, 765, 1095)), None)], 1, 600),
           grid([(img('step9/cafe_dex_sp.png', (20, 780, 790, 1210)), None), (img('step9/cafe_dex_reg.png', (46, 226, 772, 1200)), None)], 2, 380, gap=16)), [
     '지역 사람이 주는 {지역 의뢰}를 매일 할 수 있어요',
     '도감이 {혼령 도감 · 지역 혼령 · 지역 도감}으로 정리돼요',
     '원귀 · 사람 · 랜드마크를 만나면 {지역 도감}에 등록돼요',
     '지역 도감을 다 채우면 {완성 보상}을 받아요',
     '보상 내용은 출시 전에 바뀔 수 있어요'])
def travel():
    im = Image.open(os.path.join(V, 'step1/travel_ko.png')).convert('RGB')
    d = ImageDraw.Draw(im); d.rectangle((17, 356, 37, 394), fill=im.getpixel((22, 300)))  # 테스트 도구 버튼 가림
    return im.crop((17, 40, 373, 700))
page('예고_07_지나온지역.jpg', '지나온 지역 다시 가기',
     grid([(travel(), None)], 1, 460), [
     '지역 이름을 누르면 {지나온 지역}으로 다시 갈 수 있어요',
     '5환이어도 0~4환 세계를 {끝 지역까지} 다시 둘러볼 수 있어요',
     '지나온 곳에서 {도감}을 마저 채워 보세요'], sub='이미 지나온 세계도 언제든')
