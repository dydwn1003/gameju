"""시험 페이지(한 파일 HTML) 만들기 — 기존 '낚시 경쟁 업데이트 테스트' 페이지 위에 '맵 대개편 테스트' 탭을 얹은 것.
지금 저장소의 reaper/index.html · css · js · fonts 를 한 파일로 묶고, 아래 세 조각을 붙인다.
  prelude.js   : <head> 맨 앞. window.__TEST=1(통계 제외) · 시간 옮기기 · BAL(fishEvOn · mapsOn) · 저장 초기화 해시(#reset · #vet · #maps)
  fish_mock.js : 낚시 경쟁 가짜 서버 (서버에 아무것도 쓰지 않음)
  panel.html   : 🛠 시험 패널 (기존 테스트 · 낚시 경쟁 · 맵 대개편 탭)
Supabase SDK 는 넣지 않으므로 서버 연결 · 저장이 전혀 없다 (오프라인 동작).
사용: python3 tools/testpage/build.py <출력 html> [제목]
"""
import re, sys, base64, pathlib
here = pathlib.Path(__file__).resolve().parent
root = here.parents[1] / 'reaper'
out = pathlib.Path(sys.argv[1])
title = sys.argv[2] if len(sys.argv) > 2 else '맵 대개편 테스트'

html = (root / 'index.html').read_text()
css = (root / 'css' / 'style.css').read_text()
for f in ['Galmuri11-Bold.woff2', 'Galmuri11.woff2']:
    b64 = base64.b64encode((root / 'fonts' / f).read_bytes()).decode()
    css = css.replace(f"url('../fonts/{f}')", f'url(data:font/woff2;base64,{b64})')
assert '../fonts/' not in css

def clean(name, t):
    # 시험 페이지: 서버 주소 · 키 · SDK 주소 · 문의 이메일 · 스토어 ID 를 비움 (서버 연결 없음, 개인정보 없음)
    if name == 'js/config.js':
        t = re.sub(r"(\b(?:url|anonKey|sdk|supportEmail|android|iosId)\s*:\s*)'[^']*'", r"\1''", t)
    return t

def js(m):
    t = clean(m.group(1), (root / m.group(1)).read_text()).replace('</script', '<\\/script')
    return '<script>' + t + '\n</script>'

html = re.sub(r'<script src="(js/[^"]+)"></script>', js, html)
html = html.replace('<link rel="stylesheet" href="css/style.css">', '<style>' + css + '</style>', 1)
html = html.replace('<meta charset="UTF-8">', '<meta charset="UTF-8">\n<script>' + (here / 'prelude.js').read_text() + '</script>', 1)
html = re.sub(r'<title>.*?</title>', f'<title>{title}</title>', html, count=1)
init = '<script>UI.init();</script>'
assert html.count(init) == 1
html = html.replace(init, '<script>' + (here / 'fish_mock.js').read_text() + '</script>\n' + init + (here / 'panel.html').read_text(), 1)
for bad in ['supabase.co', 'sb_publishable', '@gmail', 'dydwn1003/gameju', 'gameju']:
    assert bad not in html, bad
out.parent.mkdir(parents=True, exist_ok=True)
out.write_text(html)
print(out, len(html.encode()))
