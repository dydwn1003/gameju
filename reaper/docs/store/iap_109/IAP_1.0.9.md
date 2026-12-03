# 1.0.9 새 인앱 상품 등록 정보

승진 기념 패키지는 구글과 애플의 상품 ID가 달라요 (구글 rank_pack_N · 애플 rankN_pack). 월급 봉투는 둘 다 monthly_pass. 가격은 원화로 넣고 다른 나라는 스토어 자동 환산을 쓰면 돼요 (게임은 스토어가 알려 주는 현지 가격을 그대로 보여 줘요).
심사 스크린샷: 같은 폴더의 review_<상품 ID>.png

| 상품 ID | 구글 플레이 | 앱스토어 | 가격 |
|---|---|---|---|
| monthly_pass | 인앱 상품 (게임이 지급 뒤 소비) | 소모성 (Consumable) | ₩5,900 |
| 구글 rank_pack_4 / 애플 rank4_pack | 인앱 상품 (게임이 지급 뒤 소비) | 소모성 (Consumable) | ₩3,900 |
| 구글 rank_pack_5 / 애플 rank5_pack | 인앱 상품 (게임이 지급 뒤 소비) | 소모성 (Consumable) | ₩5,900 |
| 구글 rank_pack_6 / 애플 rank6_pack | 인앱 상품 (게임이 지급 뒤 소비) | 소모성 (Consumable) | ₩7,900 |
| 구글 rank_pack_7 / 애플 rank7_pack | 인앱 상품 (게임이 지급 뒤 소비) | 소모성 (Consumable) | ₩9,900 |

참고 환산 (prices.js 와 같은 값): ₩3,900 = $2.99 · ¥480 · 22元 / ₩5,900 = $4.49 · ¥730 · 30元 / ₩7,900 = $5.99 · ¥980 · 40元 / ₩9,900 = $7.99 · ¥1,200 · 50元

---

## monthly_pass — 저승 월급 봉투

- 애플 참조 이름: Monthly Pass

| 언어 | 이름 (애플 30자 · 구글 55자) | 애플 설명 (45자) | 구글 설명 (200자) |
|---|---|---|---|
| 한국어 | 저승 월급 봉투 | 바로 옥 300 + 30일간 매일 옥 100 | 사는 즉시 옥 300개, 이후 30일 동안 매일 접속하면 옥 100개를 받아요 (총 3,300개). 접속하지 않은 날의 옥은 쌓이지 않아요. 남은 기간이 5일 이하일 때 다시 사면 30일이 이어서 붙어요. |
| 日本語 | 冥土の月給袋 | 今すぐ玉300+30日間毎日玉100 | 購入するとすぐに玉300個、その後30日間毎日ログインすると玉100個を受け取れます(合計3,300個)。ログインしなかった日の玉は貯まりません。残り5日以下で再購入すると30日が追加されます。 |
| 中文 | 冥府月薪袋 | 立即获得玉300,30天内每天玉100 | 购买后立即获得玉300个,之后30天内每天登录可领取玉100个(共3,300个)。未登录当天的玉不会累积。剩余5天以内再次购买会追加30天。 |
| English | Underworld Monthly Pay | 300 Jade now + 100 Jade daily for 30 days | Get 300 Jade right away, then 100 Jade each day you log in for 30 days (3,300 total). Missed days don't carry over. Buy again with 5 or fewer days left to add 30 more days. |

## 구글 rank_pack_4 · 애플 rank4_pack — 차사장 승진 기념 패키지

- 애플 참조 이름: Rank Pack 4

| 언어 | 이름 | 애플 설명 (45자) | 구글 설명 |
|---|---|---|---|
| 한국어 | 차사장 승진 기념 패키지 | 옥 200, 2시간치 혼, 소환권 10장 | 차사장에 승진하면 열리는 패키지예요. 환생할 때마다 한 번씩 살 수 있어요. 옥 200개, 2시간치 혼, 소환권 10장을 바로 받아요. |
| 日本語 | 次使長 昇進記念パッケージ | 玉200・魂2時間分・召喚券10枚 | 次使長に昇進すると開くパッケージ。輪廻ごとに1回購入できます。玉200個、2時間分の魂、召喚券10枚をすぐに受け取れます。 |
| 中文 | 差使长晋升纪念礼包 | 玉200、2小时的魂、召唤券10张 | 晋升为差使长后开放的礼包,每次轮回可购买1次。立即获得玉200个、2小时的魂、召唤券10张。 |
| English | Chief Reaper Promotion Pack | 200 Jade, 2h of souls, 10 Summon Tickets | A pack you can buy once per life (rebirth) when you become Chief Reaper. Get 200 Jade, 2 hours of souls and 10 Summon Tickets right away. |

## 구글 rank_pack_5 · 애플 rank5_pack — 판관 승진 기념 패키지

- 애플 참조 이름: Rank Pack 5

| 언어 | 이름 | 애플 설명 (45자) | 구글 설명 |
|---|---|---|---|
| 한국어 | 판관 승진 기념 패키지 | 옥 300, 3시간치 혼, 소환권 20장 | 판관에 승진하면 열리는 패키지예요. 환생할 때마다 한 번씩 살 수 있어요. 옥 300개, 3시간치 혼, 소환권 20장을 바로 받아요. |
| 日本語 | 判官 昇進記念パッケージ | 玉300・魂3時間分・召喚券20枚 | 判官に昇進すると開くパッケージ。輪廻ごとに1回購入できます。玉300個、3時間分の魂、召喚券20枚をすぐに受け取れます。 |
| 中文 | 判官晋升纪念礼包 | 玉300、3小时的魂、召唤券20张 | 晋升为判官后开放的礼包,每次轮回可购买1次。立即获得玉300个、3小时的魂、召唤券20张。 |
| English | Judge Promotion Pack | 300 Jade, 3h of souls, 20 Summon Tickets | A pack you can buy once per life (rebirth) when you become Judge. Get 300 Jade, 3 hours of souls and 20 Summon Tickets right away. |

## 구글 rank_pack_6 · 애플 rank6_pack — 명부 판관 승진 기념 패키지

- 애플 참조 이름: Rank Pack 6

| 언어 | 이름 | 애플 설명 (45자) | 구글 설명 |
|---|---|---|---|
| 한국어 | 명부 판관 승진 기념 패키지 | 옥 400, 4시간치 혼, 소환권 25장 | 명부 판관에 승진하면 열리는 패키지예요. 환생할 때마다 한 번씩 살 수 있어요. 옥 400개, 4시간치 혼, 소환권 25장을 바로 받아요. |
| 日本語 | 冥府判官 昇進記念パッケージ | 玉400・魂4時間分・召喚券25枚 | 冥府判官に昇進すると開くパッケージ。輪廻ごとに1回購入できます。玉400個、4時間分の魂、召喚券25枚をすぐに受け取れます。 |
| 中文 | 冥府判官晋升纪念礼包 | 玉400、4小时的魂、召唤券25张 | 晋升为冥府判官后开放的礼包,每次轮回可购买1次。立即获得玉400个、4小时的魂、召唤券25张。 |
| English | Underworld Judge Promotion Pack | 400 Jade, 4h of souls, 25 Summon Tickets | A pack you can buy once per life (rebirth) when you become Underworld Judge. Get 400 Jade, 4 hours of souls and 25 Summon Tickets right away. |

## 구글 rank_pack_7 · 애플 rank7_pack — 시왕 승진 기념 패키지

- 애플 참조 이름: Rank Pack 7

| 언어 | 이름 | 애플 설명 (45자) | 구글 설명 |
|---|---|---|---|
| 한국어 | 시왕 승진 기념 패키지 | 옥 500, 4시간치 혼, 소환권 30장 | 시왕에 승진하면 열리는 패키지예요. 환생할 때마다 한 번씩 살 수 있어요. 옥 500개, 4시간치 혼, 소환권 30장을 바로 받아요. |
| 日本語 | 十王 昇進記念パッケージ | 玉500・魂4時間分・召喚券30枚 | 十王に昇進すると開くパッケージ。輪廻ごとに1回購入できます。玉500個、4時間分の魂、召喚券30枚をすぐに受け取れます。 |
| 中文 | 十王晋升纪念礼包 | 玉500、4小时的魂、召唤券30张 | 晋升为十王后开放的礼包,每次轮回可购买1次。立即获得玉500个、4小时的魂、召唤券30张。 |
| English | Ten Kings Promotion Pack | 500 Jade, 4h of souls, 30 Summon Tickets | A pack you can buy once per life (rebirth) when you become one of the Ten Kings. Get 500 Jade, 4 hours of souls and 30 Summon Tickets right away. |

---

## 애플 심사 메모 (각 상품의 Review Notes 에 붙여 넣기)

monthly_pass:
```
Tap the 💰 Monthly Pay button at the top left of the home screen (or Shop tab). After purchase the player gets 300 Jade immediately, and 100 Jade each day they open the game for 30 days. The daily reward is verified by our server against the purchase receipt.
```

rank4_pack / rank5_pack / rank6_pack / rank7_pack:
```
This pack appears as a popup right after the player is promoted to the rank (Chief Reaper / Judge / Underworld Judge / Ten Kings) and is also sold in the Shop tab to players at or above that rank. It can be bought once per life: after the player is reborn (prestige reset) and reaches the rank again, the pack becomes available again. It is a consumable. A screenshot of the purchase screen is attached.
```
