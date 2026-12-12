# 상점 탭(BAL.shopTabs) · 신입 차사 패키지 강화(BAL.starterOn) 번역을 i18n_data.js 에 넣는다 (이미 있으면 건너뜀)
# 사용: python3 tools/maps/i18n_shop.py reaper/js/i18n_data.js
import json, sys
T = {
 '추천': ('おすすめ', '推荐', 'Featured'),
 '한정': ('限定', '限定', 'Limited'),
 '패키지': ('パッケージ', '礼包', 'Packs'),
 '옥': ('玉', '玉', 'Jade'),
 '월정액': ('月額', '月卡', 'Monthly'),
 '첫 구매 추천': ('初回購入のおすすめ', '首购推荐', 'Best First Buy'),
 '지금 살 수 있어요': ('今買えます', '现在可购买', 'Available Now'),
 '한정 패키지': ('限定パッケージ', '限定礼包', 'Limited Packs'),
 '옥 충전': ('玉のチャージ', '玉充值', 'Get Jade'),
 '지금 열린 한정 패키지가 없어요. 승진하거나 새 세계에 도착하면 열려요.': ('今開いている限定パッケージはありません。昇進したり新しい世界に着くと開きます。', '目前没有开放的限定礼包。晋升或抵达新世界时会开放。', 'No limited packs right now. They open when you get promoted or reach a new world.'),
 '가치 {0}배': ('価値 {0}倍', '价值 {0}倍', 'Value ×{0}'),
 '전용 소품 · 이 패키지로만 얻어요': ('専用小物 · このパックだけで手に入ります', '专属摆件 · 仅可通过此礼包获得', 'Exclusive decor · Only from this pack'),
 '{0} 소품': ('{0} 小物', '{0} 摆件', '{0} Decor'),
 '신입 차사 갓등': ('新人使者の笠灯籠', '新人差使笠灯', 'Rookie Envoy Hat Lamp'),
 '첫 근무 날 받은 검은 갓 모양의 작은 등불': ('初出勤の日にもらった黒い笠の形の小さな灯り', '第一天上班时收到的黑笠形小灯', 'A little lamp shaped like a black gat hat, given on your first day'),
 '신입 차사 패키지': ('新人使者パッケージ', '新人差使礼包', 'Rookie Reaper Pack'),
 '신입 차사 패키지에 전용 소품이 더해졌어요.': ('新人使者パックに専用小物が加わりました。', '新人差使礼包新增了专属摆件。', 'The Rookie Envoy Pack now includes exclusive decor.'),
 '이미 사 주신 분께도 똑같이 드려요!': ('すでにご購入の方にも同じくお贈りします!', '已购买的玩家也同样赠送!', "If you already bought it, it's yours too!"),
 '집무실 꾸미기에서 놓을 수 있어요 · 품격 0': ('執務室の飾り付けで置けます · 品格 0', '可在办公室装饰中摆放 · 格调 0', 'Place it in Office Decor · Prestige 0'),
 '{0} 소품 도착!': ('{0} 小物到着!', '{0} 摆件已送达!', '{0} Decor arrived!'),
}
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
for li, lang in enumerate(['ja', 'zh', 'en']):
    head = '"%s":{' % lang; i = s.index(head) + len(head); seg = s[i:].split('"' + ['zh', 'en', '~'][li] + '":{')[0]
    add = ''.join(json.dumps(k, ensure_ascii=False) + ':' + json.dumps(v[li], ensure_ascii=False) + ',' for k, v in T.items() if (json.dumps(k, ensure_ascii=False) + ':') not in seg)
    s = s[:i] + add + s[i:]
open(p, 'w', encoding='utf-8').write(s)
print('ok', len(T))
