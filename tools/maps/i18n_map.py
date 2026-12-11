# 지나온 지역 다시 가기 창 번역을 i18n_data.js 에 넣는다 (이미 있으면 건너뜀). 사용: python3 i18n_map.py reaper/js/i18n_data.js
import json, sys
T = {
 '지나온 지역': ('通ってきた地域', '走过的地区', 'Past Regions'),
 '{0}환': ('{0}転', '{0}转', 'Rebirth {0}'),
 '내 자리': ('自分の持ち場', '我的岗位', 'My post'),
 '혼 거두기 {0}%': ('魂の回収 {0}%', '收魂 {0}%', 'Reaping {0}%'),
 '혼 거두기 그대로': ('魂の回収はそのまま', '收魂不变', 'Reaping unchanged'),
 '지금 여기': ('今ここ', '当前位置', 'You are here'),
 '돌아가기': ('戻る', '返回', 'Go back'),
 '이동': ('移動', '前往', 'Go'),
 '지나온 지역에 다시 가서 지역 도감과 지역 의뢰를 할 수 있어요. 낮은 지역에서는 혼을 그 지역 계급 · 환만큼만 거둬요. 오프라인 수입은 그대로예요.':
  ('通ってきた地域にもう一度行って、地域図鑑と地域の依頼ができます。低い地域では、その地域の階級・転生の分だけ魂を集めます。オフライン収入は変わりません。',
   '可以回到走过的地区，完成地区图鉴和地区委托。在较低的地区，只能收取该地区阶级 · 转生对应的魂。离线收入不变。',
   'Revisit past regions to fill their Regional Codex and take Local Requests. In lower regions you reap only as much as that region\'s rank and rebirth allow. Offline income stays the same.'),
 '지나온 지역의 물건은 구경만 할 수 있어요': ('通ってきた地域の物は見るだけです', '走过的地区的物品只能看看', 'Items in past regions are just for looking'),
 '튜토리얼 완료! 옥 +{0}': ('チュートリアル完了！玉 +{0}', '教程完成！玉 +{0}', 'Tutorial complete! Jade +{0}'),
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
