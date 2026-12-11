# 도감 개편(수집 화면 · 요약 카드 · 종류 탭 · 상세 정보 표) 번역을 i18n_data.js 에 넣는다 (이미 있으면 건너뜀)
# 사용: python3 tools/maps/i18n_dex.py reaper/js/i18n_data.js
import json, sys
T = {
 '수집률': ('収集率', '收集率', 'Collected'),
 '도감 수집': ('図鑑収集', '图鉴收集', 'Codex Progress'),
 '수집 효과': ('収集効果', '收集效果', 'Collection Bonus'),
 '지역 도감': ('地域図鑑', '地区图鉴', 'Regional Codex'),
 '받기': ('受け取る', '领取', 'Claim'),
 '나오는 곳': ('出現場所', '出没地点', 'Found in'),
 '거둔 수': ('集めた数', '收集数', 'Reaped'),
 '처음 거두면 혼 수확 +2% · 10마리 모으면 +1% 더': ('初めて集めると魂の収穫 +2% · 10体集めるとさらに +1%', '首次收集魂收获 +2% · 收集10只再 +1%', 'First catch: soul harvest +2% · 10 caught: +1% more'),
 '특별한 혼령은 아주 가끔 나타나요 (귀한 인연을 올리면 더 자주). 근무지마다 나오는 혼령이 달라요.': ('特別な霊はごくまれに現れます(貴き縁を上げるともっと頻繁に)。持ち場ごとに現れる霊が違います。', '特殊魂灵极少出现(提升珍贵缘分会更常出现)。每个岗位出现的魂灵都不同。', 'Special spirits appear only rarely (more often with higher Precious Bond). Each post has its own spirits.'),
 '지역마다 처음 거두면 혼 수확 +{0}%': ('地域ごとに初めて集めると魂の収穫 +{0}%', '每个地区首次收集魂收获 +{0}%', 'First catch in each region: soul harvest +{0}%'),
 '지역마다 그 지역에만 떠다니는 혼이 있어요. 지나온 지역에 다시 가서 모을 수 있어요.': ('地域ごとに、その地域だけを漂う魂がいます。通ってきた地域にもう一度行って集められます。', '每个地区都有只在当地飘荡的魂。可以回到走过的地区收集。', 'Each region has souls that drift only there. Revisit past regions to collect them.'),
 '한 지역을 다 모으면 옥 {0} · 혼 {1}치 (한 번)': ('1つの地域をすべて集めると玉 {0} · 魂{1}分(1回)', '集齐一个地区: 玉 {0} · {1}的魂(一次)', 'Complete a region: Jade {0} · {1} of souls (once)'),
 '받을 보상 {0}': ('受取可能 {0}', '可领取 {0}', 'Rewards {0}'),
 '{0}/{1}곳 완성 · {2}/{3}': ('{0}/{1}か所完成 · {2}/{3}', '已完成{0}/{1}处 · {2}/{3}', '{0}/{1} done · {2}/{3}'),
 '지역 사람에게 말을 걸고, 원귀를 퇴치하고, 큰 랜드마크를 누르면 지역 도감에 올라요. 지역 특산물을 처음 줍거나 구석에 숨은 상자를 찾아도 올라요.': ('地域の人に話しかけ、怨霊を退治し、大きなランドマークを押すと地域図鑑に載ります。地域の特産物を初めて拾ったり、隅に隠れた箱を見つけても載ります。', '与地区居民交谈、击退怨鬼、点击大型地标即可登记到地区图鉴。首次拾取地区特产或找到藏在角落的箱子也会登记。', 'Talk to locals, defeat wraiths and tap big landmarks to fill the Regional Codex. Picking up a local specialty for the first time or finding a hidden chest counts too.'),
 '10마리 모으면 혼 수확 +1% 더 ({0}/10)': ('10体集めると魂の収穫がさらに +1%({0}/10)', '收集10只魂收获再 +1%({0}/10)', 'Catch 10 for +1% more soul harvest ({0}/10)'),
 '겨울 이벤트 기간에 게임을 켜 두면 나타나요.': ('冬イベント期間中にゲームを開いていると現れます。', '冬季活动期间打开游戏就会出现。', 'Appears while the game is open during the Winter event.'),
 '{0}에서 아주 가끔 나타나요.': ('{0}でごくまれに現れます。', '在{0}极少出现。', 'Appears very rarely in {0}.'),
 '{0}에서 혼을 거두면 만날 수 있어요.': ('{0}で魂を集めると出会えます。', '在{0}收魂就能遇到。', 'Reap souls in {0} to meet it.'),
 '완성 보상을 받았어요': ('完成報酬を受け取りました', '已领取完成奖励', 'Completion reward claimed'),
 '다 모으면 옥 {0} · 혼 {1}치': ('すべて集めると玉 {0} · 魂{1}分', '集齐可得玉 {0} · {1}的魂', 'Complete for Jade {0} · {1} of souls'),
}
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
for li, lang in enumerate(['ja', 'zh', 'en']):
    head = '"%s":{' % lang; i = s.index(head) + len(head)
    nxt = min([s.index('"%s":{' % x) for x in ['ja', 'zh', 'en'] if s.index('"%s":{' % x) > i] or [len(s)])
    blk = s[i:nxt]
    add = ''.join(json.dumps(k, ensure_ascii=False) + ':' + json.dumps(v[li], ensure_ascii=False) + ',' for k, v in T.items() if (json.dumps(k, ensure_ascii=False) + ':') not in blk)
    s = s[:i] + add + s[i:]
open(p, 'w', encoding='utf-8').write(s)
print('ok', len(T))
