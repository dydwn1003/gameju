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
 '저승의 지역들이 새 모습으로 바뀌었어요!': ('冥界の地域が新しい姿に生まれ変わりました!', '冥界的各个地区焕然一新!', 'The regions of the underworld have a whole new look!'),
 '지역마다 새 사람 · 원귀 · 의뢰 · 도감이 있어요': ('地域ごとに新しい住人・怨霊・依頼・図鑑があります', '每个地区都有新的居民 · 怨鬼 · 委托 · 图鉴', 'Each region has new locals, wraiths, requests and a codex'),
 '머리 위에 ! 가 뜬 사람에게 말을 걸어 보세요': ('頭の上に ! が出ている人に話しかけてみましょう', '试着和头顶有 ! 的人说话吧', 'Talk to anyone with a ! above their head'),
 '지역 이름표를 누르면 지나온 지역에 다시 갈 수 있어요': ('地域名をタップすると、通ってきた地域に戻れます', '点击地区名称即可重返走过的地区', 'Tap the region name to revisit past regions'),
 '오른쪽 목표 버튼에서 오늘 할 일을 볼 수 있어요': ('右の目標ボタンで今日やることを確認できます', '点击右侧的目标按钮可查看今天要做的事', "Check today's tasks with the Goals button on the right"),
 '새로운 저승 지도': ('新しい冥界の地図', '全新的冥界地图', 'A New Underworld Map'),
 '돌아온 걸 환영해요!': ('おかえりなさい!', '欢迎回来!', 'Welcome back!'),
 # 3차 점검
 '저승꽃 씨앗 주머니': (None, None, 'spider lily seed pouch'),
 '{0} 별 {1}/{2} · 모두 모으면 칭호 「{3}」': ('{0} 星 {1}/{2} · すべて集めると称号「{3}」', '{0} 星星 {1}/{2} · 全部集齐可获得称号「{3}」', '{0} stars {1}/{2} · Collect them all for the title "{3}"'),   # 0환은 8곳이라 9곳 숫자를 뺌
 # 4차 (목표 창 정리 · 새 기능 안내 · 문구 고침)
 '연속 출석 {0}일 · 다음 보상까지 {1}일': ('連続出席 {0}日 · 次の報酬まで {1}日', '连续签到 {0}天 · 距下次奖励 {1}天', 'Streak {0} days · {1} days to next reward'),
 '연속 출석 {0}일': ('連続出席 {0}日', '连续签到 {0}天', 'Streak {0} days'),
 '다음 목표 · ': ('次の目標 · ', '下一个目标 · ', 'Next goal · '),
 '{0} 지역 별 {1}/{2}': ('{0} 地域の星 {1}/{2}', '{0} 地区星星 {1}/{2}', '{0} region stars {1}/{2}'),
 '{0} 별 {1}/{2}': ('{0} 星 {1}/{2}', '{0} 星星 {1}/{2}', '{0} stars {1}/{2}'),
 '다음 승진 {0} · Lv.{1}/{2}': ('次の昇進 {0} · Lv.{1}/{2}', '下次晋升 {0} · Lv.{1}/{2}', 'Next promotion {0} · Lv.{1}/{2}'),
 '이번 주 테마 · {0} 지역 보상 {1}배': ('今週のテーマ · {0} 地域報酬 {1}倍', '本周主题 · {0} 地区奖励 {1}倍', "This week's theme · {0} region rewards ×{1}"),
 '이번 주 테마 · {0} 지역 보상 {1}배 ({2}환부터)': ('今週のテーマ · {0} 地域報酬 {1}倍 ({2}転生から)', '本周主题 · {0} 地区奖励 {1}倍 (转生{2}次起)', "This week's theme · {0} region rewards ×{1} (from rebirth {2})"),
 '수집': ('コレクション', '收集', 'Collection'),
 '세계의 별을 모두 모으면 · 능력치 없음': ('その世界の星をすべて集めると · 能力値なし', '集齐该世界的所有星星 · 无属性加成', 'Collect every star in a world · No stat bonus'),
 '지역 사람과 도감': ('地域の住人と図鑑', '地区居民与图鉴', 'Locals & Codex'),
 '지나온 지역 다시 가기': ('通ってきた地域に戻る', '重返走过的地区', 'Revisit Past Regions'),
 '지역마다 모습 · 길 · 배경음악이 달라졌어요': ('地域ごとに景色 · 道 · BGMが変わりました', '每个地区的样貌 · 道路 · 背景音乐都不一样了', 'Every region now has its own look, paths and music'),
 '벽과 물은 돌아서 걸어가요': ('壁や水は回り道して歩きます', '遇到墙和水要绕路走', 'Walk around walls and water'),
 '부탁을 들어주고 지역 도감을 채우면 보상을 받아요': ('頼みを聞いて地域図鑑を埋めると報酬がもらえます', '帮忙并填满地区图鉴即可获得奖励', 'Help them out and fill the Regional Codex for rewards'),
 '오른쪽 목표 버튼에서 오늘 할 일 3가지를 봐요': ('右の目標ボタンで今日やること3つを確認できます', '点击右侧目标按钮查看今天的3件事', "See today's 3 tasks with the Goals button on the right"),
 '다 하면 보너스 상자 · 빨간 점은 받을 보상이 있다는 뜻이에요': ('全部終わるとボーナス箱 · 赤い点は受け取れる報酬がある印です', '全部完成可开奖励箱 · 红点表示有可领取的奖励', 'Finish them for a bonus chest · A red dot means a reward is waiting'),
 '남은 도감 · 의뢰를 마저 해 보세요': ('残りの図鑑 · 依頼も済ませましょう', '把剩下的图鉴 · 委托也完成吧', 'Finish the remaining codex and requests'),
 '새 기능 안내': ('新機能ガイド', '新功能介绍', "What's New"),
 '다시 보기': ('もう一度見る', '再看一次', 'View again'),
 '하루 빠져도 이어져요 · 이틀 이상 빠지면 절반으로 줄어요': ('1日休んでも続きます · 2日以上休むと半分になります', '断签1天也能延续 · 断签2天以上减半', 'Missing a day keeps your streak · Missing 2+ days halves it'),
 '머리 위에 느낌표가 뜬 지역 사람은 부탁이 있어요. 사람마다 이야기 부탁은 한 번, 그 뒤로는 일일 부탁을 하루 {0}번까지 들어줄 수 있어요.': ('頭の上にびっくりマークが出ている人はお願いがあります。一人につき物語のお願いは一度、その後は日々のお願いを一日{0}回まで聞けます。', '头上有感叹号的地区居民有请求。每人的故事请求只有一次，之后每天最多能完成{0}次日常请求。', 'Locals with a ! over their head have a request. Each has one story request, then you can do up to {0} daily requests a day.'),
 '이틀 이상 빠지면 절반으로 줄어요': ('2日以上休むと半分になります', '断签2天以上减半', 'Missing 2+ days halves it'),
 '다음': ('次へ', '下一步', 'Next'),
 '이전': ('前へ', '上一步', 'Back'),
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
