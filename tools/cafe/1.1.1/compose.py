# 카페 공지 1.1.1 이미지 합성: python3 compose.py OUT_DIR  (shots/*.png 810×1440, *.json = 모달 위치 405 기준)
import json, sys, os
from PIL import Image, ImageDraw, ImageFont, ImageFilter
OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
W = 860; BG = (23, 19, 43); FR = (74, 60, 130); Y = (255, 211, 74); WH = (240, 236, 255); MU = (170, 160, 210)
F = lambda s, b=True: ImageFont.truetype('Galmuri11-Bold.ttf' if b else 'Galmuri11.ttf', s)
def shot(n): return Image.open(f'shots/{n}.png').convert('RGB')
def crop_modal(n, pad=6):
    r = json.load(open(f'shots/{n}.json')); im = shot(n); s = 2
    return im.crop((int(r[0]*s)-pad, int(r[1]*s)-pad, int((r[0]+r[2])*s)+pad, int((r[1]+r[3])*s)+pad))
def frame(im, w):
    h = round(im.height * w / im.width); im = im.resize((w, h), Image.LANCZOS)
    m = Image.new('L', (w, h), 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, w-1, h-1), 16, fill=255)
    o = Image.new('RGBA', (w + 8, h + 8), (0, 0, 0, 0)); d = ImageDraw.Draw(o)
    d.rounded_rectangle((0, 0, w + 7, h + 7), 20, fill=FR); o.paste(im, (4, 4), m); return o
def rich(d, x, y, text, font, color=WH):
    # {강조} 노란색
    parts = text.replace('}', '{').split('{')
    for i, p in enumerate(parts):
        d.text((x, y), p, font=font, fill=Y if i % 2 else color); x += d.textlength(p, font=font)
def pill(d, cx, y, text, f):
    tw = d.textlength(text, font=f); x0 = cx - tw/2 - 26
    d.rounded_rectangle((x0, y, cx + tw/2 + 26, y + f.size + 22), (f.size + 22)//2, fill=Y)
    d.text((x0 + 26, y + 10), text, font=f, fill=(40, 26, 10))
    return y + f.size + 22
def page(name, title, imgs, lines, sub=None, top=None, top_w=480):
    f_t = F(30); f_l = F(21, False); f_s = F(20, False)
    # 레이아웃 높이 계산
    gap = 20; n = len(imgs); iw = (W - 60 - gap*(n-1)) // n
    fr = [frame(i, iw) for i in imgs]; ih = max(f.height for f in fr)
    tf = frame(top, top_w) if top is not None else None
    H = 40 + 52 + (40 if sub else 0) + 30 + (tf.height + 24 if tf else 0) + ih + 30 + len(lines)*40 + 40
    c = Image.new('RGB', (W, H), BG); d = ImageDraw.Draw(c)
    d.rectangle((0, 0, W, 8), fill=(255, 140, 60))
    y = pill(d, W//2, 40, title, f_t)
    if sub: y += 14; tw = d.textlength(sub, font=f_s); d.text(((W-tw)/2, y), sub, font=f_s, fill=MU); y += 26
    y += 30
    if tf: c.paste(tf, ((W - tf.width)//2, y), tf); y += tf.height + 24
    x = 30
    for f in fr:
        c.paste(f, (x + (iw + 8 - f.width)//2, y + (ih - f.height)//2), f); x += iw + gap
    y += ih + 30
    for l in lines:
        d.text((40, y), '·', font=f_l, fill=Y); rich(d, 62, y, l, f_l); y += 40
    c.save(f'{OUT}/{name}', quality=90, optimize=True); print(name, c.size, os.path.getsize(f'{OUT}/{name}')//1024, 'KB')
# 00 헤더
def header():
    H = 900; c = Image.new('RGB', (W, H), BG); d = ImageDraw.Draw(c)
    d.rectangle((0, 0, W, 8), fill=(255, 140, 60))
    ic = Image.open('icon.png').convert('RGBA').resize((150, 150), Image.LANCZOS)
    m = Image.new('L', (150, 150), 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, 149, 149), 32, fill=255)
    c.paste(ic, (60, 50), m)
    d.text((240, 62), '저승사자 키우기', font=F(52), fill=WH)
    f = F(26); tw = d.textlength('1.1.1 업데이트 안내', font=f)
    d.rounded_rectangle((240, 138, 240 + tw + 44, 138 + 48), 24, fill=Y); d.text((262, 148), '1.1.1 업데이트 안내', font=f, fill=(40, 26, 10))
    a = frame(crop_modal('legend'), 380); b = frame(crop_modal('imugi'), 380)
    top = 240; c.paste(a, (36, top), a); c.paste(b, (W - 36 - b.width, top), b)
    y = top + max(a.height, b.height) + 34
    s = '매일 밤 10시, 삼도천에 {전설}이 나타나요'; fl = F(28); rich(d, (W - d.textlength(s.replace('{', '').replace('}', ''), font=fl))/2, y, s, fl)
    y += 50; s2 = '전설 출몰 · 오늘의 낚시왕 · 현상수배 · 신입 차사 혜택 · 무간지옥'; f2 = F(20, False)
    d.text(((W - d.textlength(s2, font=f2))/2, y), s2, font=f2, fill=MU)
    c = c.crop((0, 0, W, y + 60)); c.save(f'{OUT}/공지_00_헤더.jpg', quality=90, optimize=True); print('header', c.size, os.path.getsize(f'{OUT}/공지_00_헤더.jpg')//1024, 'KB')
header()
page('공지_01_전설출몰.jpg', '삼도천 전설 출몰 · 매일 22:00~22:30', [crop_modal('legend'), crop_modal('imugi')], [
  '매일 {밤 10시}부터 30분 동안 삼도천에 전설 출몰이 열려요',
  '{혼불 미끼}: 매일 무료 5개 + 광고 3개 + 출몰 중 줍기',
  '운이 좋으면 전설의 {이무기}가 걸려요 (확정 아님)',
  '한 번 출몰에 최대 {50번}까지 던질 수 있어요'])
page('공지_02_낚시왕_현상수배.jpg', '오늘의 낚시왕 · 이번 주 현상수배', [crop_modal('rank'), crop_modal('bounty')], [
  '그날 출몰에서 낚은 {가장 큰 한 마리}로 순위를 겨뤄요',
  '22:31 정산 · 10위까지 우편으로 보상',
  '1위: 옥 200 · 소환권 20 · 혼 2시간 + {하루 동안 S·SS ×1.5}',
  '2~3위 옥 150·소환권 5 / 4~10위 옥 50·소환권 3 / 참여 소환권 1',
  '현상수배: 매주 3종, 기준 크기를 {먼저 넘긴 10명}에게 옥 200 + 소환권 5'])
fc = shot('festchip').crop((0, 0, 810, 300))
pull = shot('pull10').crop((0, 330, 810, 1300))
page('공지_03_신입차사.jpg', '신입 차사 혜택', [pull, crop_modal('nb')], [
  '튜토리얼 첫 소환은 {무료 10회}, {S 등급 1장 확정}',
  '처음 시작하면 {입문 축제}: 혼 수확 ×5 버프',
  '{신입 차사 7일 수련}: 매일 할 일이 열리고 할 때마다 옥을 받아요'], sub='처음 오신 차사님이 바로 성장하도록', top=shot('festchip').crop((14, 92, 306, 240)), top_w=440)
r = json.load(open('shots/prof.json')); pr = shot('prof').crop((0, int((r[1]-30)*2), 810, int((r[1]+r[3]+30)*2)))
pr = pr.crop((0, 0, 620, pr.height))
page('공지_04_5환이후.jpg', '5환 이후 · 6환 ★ · 무간지옥', [crop_modal('towerwin'), shot('tower31').crop((0, 80, 810, 1440))], [
  '{6환}부터는 이름 옆에 {★}가 붙어요 (순위 · 프로필 · 집무실)',
  '5환부터 저승탑 {31~60층 무간지옥}이 열려요',
  '무간지옥에서는 새 재화 {업화석}을 모을 수 있어요'], sub='곧 5환이 되는 차사님들을 위해', top=shot('prof').crop((14, 100, 326, 212)), top_w=470)
page('공지_05_상점.jpg', '금빛 미끼 · 낚시왕 월정액', [crop_modal('baitshop'), crop_modal('fpass')], [
  '{금빛 미끼}: 전설 출몰에서 이무기 확률 3배 · 좋은 물고기가 더 잘 잡혀요',
  '계정에 저장되고 기한이 없어요',
  '{낚시왕 월정액 ₩8,900}: 바로 10개 + 30일 동안 매일 5개',
  '매일 미끼는 {혜택 메뉴}에서 받아요 · 현상수배 옥 ×1.5'])
