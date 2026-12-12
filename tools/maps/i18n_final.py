# 최종 점검(온보딩 · 전체 점검)에서 새로 생기거나 고친 문구 번역 — i18n_data.js 맨 끝 @@FINAL 구역에 넣고, 앞에 같은 문구가 있어도 덮어씀
# 다시 돌려도 같은 구역을 바꿔 쓰므로 여러 번 돌려도 됨
# 사용: python3 tools/maps/i18n_final.py reaper/js/i18n_data.js
import json, sys
T = {
 '지역 도감 등록': ('地域図鑑に登録', '登记地区图鉴', 'Added to the Regional Codex'),
 # 용어 맞춤: 지역 도감 = Regional Codex (Local Codex 와 섞여 있던 것) · None 은 그 언어를 그대로 둠
 '지역 특산물을 처음 줍거나 구석에 숨은 상자를 찾아도 지역 도감에 올라요.': (None, None, 'Picking up a local specialty for the first time or finding the hidden chest also fills the Regional Codex.'),
 '지나온 지역에 다시 가서 지역 도감과 지역 의뢰를 할 수 있어요. 낮은 지역에서는 혼을 그 지역 계급 · 환만큼만 거둬요. 오프라인 수입은 그대로예요.': (None, None, "Revisit past regions to fill their Regional Codex and take Local Requests. In lower regions you reap only as much as that region's rank and rebirth allow. Offline income stays the same."),
 '지역 도감 등록! {0}': (None, None, 'Added to Regional Codex! {0}'),
 '지역 도감 · {0}': (None, None, 'Regional Codex · {0}'),
 '지역 사람에게 말을 걸고, 원귀를 퇴치하고, 큰 랜드마크를 누르면 지역 도감에 올라요. 한 지역을 다 모으면 한 번 보상을 받아요 (옥 {0} · 혼 {1}치).': (None, None, 'Talk to locals, defeat wraiths and tap big landmarks to fill the Regional Codex. Complete a region for a one-time reward (Jade {0} · {1} of souls).'),
 '지역 이름표를 누르면 지나온 지역으로 다시 갈 수 있어요. 남은 지역 도감과 부탁도 마저 해 보세요!': (None, None, 'Tap the region name to revisit past regions. Finish their Regional Codex and requests, too!'),
 '지역 도감에 처음 올랐어요! 아래 생활 탭의 도감에서 지역마다 모은 것을 볼 수 있고, 다 모으면 보상도 받아요.': (None, None, "Your first Regional Codex entry! See each region's finds under Life → Codex below. Complete a region for a reward."),
 '지역 도감 수집률': (None, None, 'Regional Codex completion'),
 '오늘 출석하면 연속 출석이 시작돼요': ('今日出席すると連続出席が始まります', '今天签到即可开始连续签到', 'Check in today to start a streak'),
}
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
A = {lang: {k: v[li] for k, v in T.items() if v[li] is not None} for li, lang in enumerate(['ja', 'zh', 'en'])}
blk = '// @@FINAL 최종 점검 번역 (앞의 같은 문구를 덮어씀 · tools/maps/i18n_final.py 가 만듦)\n;(function(){var A=' + json.dumps(A, ensure_ascii=False) + ';for(var l in A)if(I18N_DATA[l])for(var k in A[l])I18N_DATA[l][k]=A[l][k];})();\n// @@FINAL_END\n'
if '// @@FINAL ' in s:
    a = s.index('// @@FINAL '); b = s.index('// @@FINAL_END\n') + len('// @@FINAL_END\n'); s = s[:a] + blk + s[b:]
else:
    s = s.rstrip('\n') + '\n' + blk
open(p, 'w', encoding='utf-8').write(s)
print('ok', len(T))
