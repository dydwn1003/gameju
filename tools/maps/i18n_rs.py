# 혼령 도감 지역 혼령 · 지역 안내 조건 정리(맵 대개편 7차) 번역을 i18n_data.js 에 넣는다 (이미 있는 키는 건너뜀). i18n_dlg.py 보다 먼저.
# 사용: python3 tools/maps/i18n_rs.py reaper/js/i18n_data.js
import json, sys
p = sys.argv[1] if len(sys.argv) > 1 else 'reaper/js/i18n_data.js'
T = {
 '지역 혼령': ('地域の霊', '地区魂灵', 'Regional Spirits'),
 '지역마다 그 지역에만 떠다니는 혼이 있어요. 그 지역에서 처음 거두면 지역 혼령에 올라요 (1종마다 혼 수확 +{0}%).': ('地域ごとに、その地域だけを漂う魂がいます。その地域で初めて集めると地域の霊に載ります(1種ごとに魂の収穫 +{0}%)。', '每个地区都有只在当地飘荡的魂。在该地区第一次收集就会登记到地区魂灵(每种魂收获 +{0}%)。', 'Each region has souls that drift only there. Reap one there for the first time to add it to Regional Spirits (+{0}% souls each).'),
 '{0}에만 떠다니는 혼이에요.': ('{0}だけを漂う魂です。', '只在{0}飘荡的魂。', 'A soul that drifts only in {0}.'),
 '혼령 도감 등록! {0} (혼 수확 +{1}%)': ('霊図鑑に登録!{0}(魂の収穫 +{1}%)', '登记到魂灵图鉴!{0}(魂收获 +{1}%)', 'Added to Spirit Codex! {0} (+{1}% souls)'),
 '도감 보너스 혼 수확 +{0}%': ('図鑑ボーナス 魂の収穫 +{0}%', '图鉴加成 魂收获 +{0}%', 'Codex bonus: souls +{0}%'),
 '{0}에서 혼을 거두면 만날 수 있어요. 처음 거두면 혼 수확 +{1}%': ('{0}で魂を集めると出会えます。初めて集めると魂の収穫 +{1}%', '在{0}收集魂就能遇到。第一次收集魂收获 +{1}%', 'Reap souls in {0} to meet it. First reap: +{1}% souls'),
 '거둔 수 {0}개': ('集めた数 {0}個', '已收集 {0}个', 'Reaped: {0}'),
 '📍 {0}': ('📍 {0}', '📍 {0}', '📍 {0}'),
}
s = open(p, encoding='utf-8').read()
for li, lang in enumerate(['ja', 'zh', 'en']):
    head = '"%s":{' % lang; i = s.index(head) + len(head)
    seg = s[i:].split('"' + ['zh', 'en', '~'][li] + '":{')[0]
    add = ''.join(json.dumps(k, ensure_ascii=False) + ':' + json.dumps(v[li], ensure_ascii=False) + ',' for k, v in T.items() if (json.dumps(k, ensure_ascii=False) + ':') not in seg)
    s = s[:i] + add + s[i:]
open(p, 'w', encoding='utf-8').write(s)
print('ok', len(T))
