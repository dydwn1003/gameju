"""게임 코드 안의 한글 문자열 전부 뽑기 (주석 제외) — 번역 전수 점검용.
사용: python3 tools/maps/i18n_lit.py <출력 json> [js 파일들 ...]   (기본: reaper/js 의 맵 대개편 관련 파일)
템플릿 문자열의 ${...} 는 {0} {1} … 로 바꿔 사전 키 모양으로 남긴다.
"""
import sys, json, re, pathlib
R = pathlib.Path(__file__).resolve().parents[2] / 'reaper' / 'js'
FILES = sys.argv[2:] or [str(R / f) for f in ['scene.js', 'npcq.js', 'regionx.js', 'retain.js', 'ui.js', 'life.js', 'game.js', 'decor.js', 'sprites.js', 'tiny.js']]
H = re.compile('[가-힣]')

def lits(src):
    i, n, out = 0, len(src), []
    while i < n:
        c = src[i]
        if c == '/' and i + 1 < n and src[i + 1] == '/':
            j = src.find('\n', i); i = n if j < 0 else j; continue
        if c == '/' and i + 1 < n and src[i + 1] == '*':
            j = src.find('*/', i + 2); i = n if j < 0 else j + 2; continue
        if c in '\'"':
            j, buf = i + 1, []
            while j < n and src[j] != c:
                if src[j] == '\\': buf.append(src[j:j + 2]); j += 2; continue
                if src[j] == '\n': break
                buf.append(src[j]); j += 1
            out.append(''.join(buf)); i = j + 1; continue
        if c == '`':
            j, buf, k, depth = i + 1, [], 0, 0
            while j < n and src[j] != '`':
                if src[j] == '\\': buf.append(src[j:j + 2]); j += 2; continue
                if src[j:j + 2] == '${':
                    # 안의 식은 건너뛰고 {k} 로 (안에 든 문자열도 따로 뽑음)
                    d, m = 1, j + 2
                    while m < n and d:
                        if src[m] == '{': d += 1
                        elif src[m] == '}': d -= 1
                        elif src[m] in '\'"`':
                            q = src[m]; m += 1
                            while m < n and src[m] != q:
                                if src[m] == '\\': m += 1
                                m += 1
                        m += 1
                    out.extend(lits(src[j + 2:m - 1]))
                    buf.append('{%d}' % k); k += 1; j = m; continue
                buf.append(src[j]); j += 1
            out.append(''.join(buf)); i = j + 1; continue
        i += 1
    return out

res = {}
for f in FILES:
    s = pathlib.Path(f).read_text()
    for t in lits(s):
        if not H.search(t): continue
        # HTML 태그 사이 조각으로 (번역은 글자 조각 단위로 일어남)
        for part in re.split(r'<[^>]+>', t):
            part = part.strip()
            if H.search(part): res.setdefault(part, set()).add(pathlib.Path(f).name)
json.dump({k: sorted(v) for k, v in res.items()}, open(sys.argv[1], 'w'), ensure_ascii=False, indent=0)
print(len(res))
