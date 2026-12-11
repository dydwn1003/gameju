"""맵 확인용 테스트 페이지 만들기.
기본 묶음(테스트 서버 흉내가 들어 있는 한 파일 게임, 개발일지 녹화용 game.html)에
지금 저장소의 scene.js · tiny.js · balance.js · ui.js · i18n_data.js · life.js · sprites.js 를 바꿔 넣고
확인용 함수(Scene._t · Scene.shotMap · Scene.wrSheet)를 붙인다. (앱에는 들어가지 않음)
사용: python3 mk.py <기본 game.html> <출력 game.html> [js 폴더: 예전 커밋과 비교할 때]
"""
import sys, pathlib
src = pathlib.Path(sys.argv[1]).read_text()
out = pathlib.Path(sys.argv[2])
R = pathlib.Path(sys.argv[3]) if len(sys.argv) > 3 else pathlib.Path(__file__).resolve().parents[2] / 'reaper' / 'js'
FILES = [('// ===== 수확 화면', 'scene.js'), ('// ===== 탑다운 맵용 작은 도트', 'tiny.js'), ('// ===== 밸런스 원격 조정', 'balance.js'),
         ('// ===== 화면 UI: HUD', 'ui.js'), ('// 자동 생성: 번역 사전', 'i18n_data.js'),
         ('// ===== 생활 콘텐츠', 'life.js'), ('// ===== 저승사자 · 혼령 · 원귀 · 소품 도트', 'sprites.js')]
HOOK = (pathlib.Path(__file__).parent / 'hooks.js').read_text()
s = src
for head, f in FILES:
    t = (R / f).read_text()
    if f == 'scene.js':
        if 'function rnImg' not in t: HOOK = '\n'.join(l for l in HOOK.split('\n') if '_wr:' not in l)   # 예전 코드에는 없는 확인 함수 빼기
        t = t.replace('    config(c) {', HOOK + '\n    config(c) {', 1)
    i = s.index('<script>' + head); j = s.index('</script>', i); s = s[:i + 8] + t + s[j:]
out.write_text(s)
print('built', out)
