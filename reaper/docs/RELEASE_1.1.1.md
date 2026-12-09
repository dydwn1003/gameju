# 1.1.1 출시 할 일 (서버 SQL · 함수 · 인앱 상품)

## 현재 상태 (12/09)

- `release_1.1.1.sql` 실행 완료
- 낚시 켜짐(`fishEvOn`) 여부는 아래 ③으로 확인 필요
- 전설 출몰 알림 꺼 둠 (`push_cfg` 의 `fish_push = 'off'`) · send-push 아직 재배포 안 함
- 빌드: 안드로이드 238 · iOS 209 (낚시왕 월정액 8,900원)
- 순위 칸 정렬 수정(ui.js `.rk-visit-sp`)은 238/209 이후 커밋 → 다음 빌드에 포함

## 출시 후 할 일

1. **send-push 재배포**: Supabase → Edge Functions → send-push 에 `reaper/server/supabase/functions/send-push/index.ts` 붙여 넣고 Deploy (또는 `supabase functions deploy send-push`)
2. **출몰 알림 다시 켜기**
   ```sql
   insert into push_cfg (k, v) values ('fish_push', 'on') on conflict (k) do update set v = 'on';
   ```
3. **낚시 켜져 있는지 확인** (1 이 아니면 아래 두 번째 줄 실행)
   ```sql
   select data->'fishEvOn' from docs where path = 'config/balance';
   ```
   ```sql
   select set_balance('{"fishEvOn": 1}');
   ```
4. **예약 확인**
   ```sql
   select jobname, schedule, active from cron.job where jobname like 'fish%';
   ```
5. **첫날 22:31 뒤 정산 확인**
   ```sql
   select * from fish_settled order by day desc limit 3;
   ```
6. 카페 공지 · SNS 게시 (개발일지 24)
7. 매출 확인은 `dashboard.sql`

---

1.1.0 이후 바뀐 것 중 서버 · 스토어에서 손으로 해야 하는 것만 모았어요. 위에서부터 순서대로.

## ① 배포(심사 제출) 전

- [ ] **Supabase → Database → Extensions**: `pg_cron`, `pg_net` 켜져 있는지 확인 (낚시왕 22:31 자동 정산 · 21:59 출몰 알림)
- [ ] **SQL Editor**: `docs/release_1.1.1.sql` 전체 붙여 넣고 Run (여러 번 돌려도 안전). 마지막 결과가 `완료 · 자동 정산(22:31) · 출몰 알림(21:59) 예약됨` 이면 OK
  - 들어 있는 것: 입문 단계 기록(funnel) · 링크 클릭 기록(link_click) · 낚시 경쟁(fishing_event)
  - 돌아와요 우편 24시간(comeback_mail): 이미 적용됨 (통합 SQL에서 뺌)
  - 낚시 경쟁은 이 SQL로는 **꺼진 채**예요
- [ ] **Edge Functions → send-push** 다시 배포: `reaper/server/supabase/functions/send-push/index.ts` 내용으로 교체 → Deploy (전설 출몰 알림 4개 언어). `verify-purchase` 는 바뀐 것 없음
- [ ] **결제 확인 켜짐 확인** (금빛 미끼는 서버 결제 기록으로만 세요 — 꺼져 있으면 사도 미끼가 안 들어와요):
  `select data from docs where path = 'config/iap';` → `"verify": true` 이고 `"android": false` · `"ios": false` 가 없어야 함
- [ ] **구글 · 애플 인앱 상품 4개 등록** (아래 「구글」 「애플」 표 그대로)
- [ ] (선택) `starter_pack` 설명 고치기 — 1.1.1부터 2시간치 혼 + 2배 부적 30분이 더 들어가요

## ② 심사 제출 · 배포

- [ ] 구글 상품 4개 **활성** 상태 확인 → 그다음 낚시 켜기:
  `select set_balance('{"fishEvOn": 1}');`
  - 1.1.0 앱에는 낚시 경쟁 코드가 없어서 켜도 1.1.0 사용자에게는 아무것도 안 보여요. 1.1.1을 받은 사람(심사자 · 내부 테스트 포함)에게만 보여요
  - 애플 심사자가 상점에서 상품을 봐야 해서 **iOS 심사 제출 전에 켜 두는 게 맞아요**
- [ ] App Store Connect → 1.1.1 버전 → 빌드 선택 → **앱 내 구입 및 구독** 칸에서 새 상품 4개 선택 → 심사 메모(아래) → 제출
- [ ] Play Console → 내부 테스트의 1.1.1 → 프로덕션으로 승격

## ③ 배포 직후

- [ ] 자동 실행 확인: `select jobname, schedule, active from cron.job where jobname like 'fish%';` → `fish-settle` · `fish-push` 2줄, active = true
- [ ] 첫날 22:31 뒤 정산 확인: `select * from fish_king order by day desc limit 3;`
- [ ] 문제가 생기면 끄기: `select set_balance('{"fishEvOn": 0}');`
- 매출 SQL(`dashboard.sql` · `dashboard_run.sql`) 가격표에는 새 상품 4개를 이미 넣었어요

---

## 새 인앱 상품 (4개 · 모두 소모성 · 구글 · 애플 같은 ID)

| 상품 ID | 이름 | 가격 | 내용 |
|---|---|---|---|
| `fish_bait_10` | 금빛 미끼 한 줌 | ₩1,200 | 금빛 미끼 10개 |
| `fish_bait_33` | 금빛 미끼 꾸러미 | ₩3,300 | 금빛 미끼 33개 |
| `fish_bait_75` | 금빛 미끼 상자 | ₩6,900 | 금빛 미끼 75개 |
| `fish_king_pass` | 낚시왕 월정액 | ₩8,900 | 바로 10개 + 30일 동안 매일 5개(혜택 메뉴에서 받기) + 현상금 옥 1.5배 |

월정액도 앱에서는 **소모성**으로 처리해요 (30일 기간은 서버가 셈 · 다시 사면 기간이 이어짐). 구독 상품으로 만들면 안 돼요.

---

## 구글 Play Console

**수익 창출 → 제품 → 인앱 상품**(새 콘솔에서는 「일회성 제품」) **→ 제품 만들기**

상품마다 아래 순서로 입력하고 **저장 → 활성화**.

1. **제품 ID**: 표의 ID 그대로 (나중에 못 바꿔요)
2. **이름**(55자) · **설명**(200자): 한국어 입력 → **번역 추가**에서 영어 · 일본어 · 중국어(간체) 추가
3. **가격**: 기본 가격 원화로 입력 → 다른 국가는 **자동 환율 변환** 그대로
4. (새 콘솔) 구매 옵션: 「구매」 1개 · 소모성/여러 번 구매 가능 그대로

### fish_bait_10 · ₩1,200
| 언어 | 이름 | 설명 |
|---|---|---|
| 한국어 | 금빛 미끼 한 줌 | 전설 출몰(매일 22:00~22:30)에서 쓰는 금빛 미끼 10개예요. 이무기와 좋은 물고기가 더 잘 잡혀요. 계정에 저장되고 기한이 없어요. |
| English | Golden Bait Handful | 10 Golden Bait for Legend Rising (daily 22:00–22:30 KST). Better odds for the Imugi and rare fish. Saved to your account and never expires. |
| 日本語 | 金色の餌ひとつかみ | 伝説出現（毎日22:00〜22:30）で使う金色の餌10個です。イムギや良い魚が釣れやすくなります。アカウントに保存され、期限はありません。 |
| 中文(简体) | 金色鱼饵一把 | 传说现身（每天22:00～22:30）使用的金色鱼饵10个。更容易钓到螭龙和好鱼。保存在账号中，永不过期。 |

### fish_bait_33 · ₩3,300
| 언어 | 이름 | 설명 |
|---|---|---|
| 한국어 | 금빛 미끼 꾸러미 | 전설 출몰(매일 22:00~22:30)에서 쓰는 금빛 미끼 33개예요. 한 줌을 따로 살 때보다 20% 더 많아요. 계정에 저장되고 기한이 없어요. |
| English | Golden Bait Bundle | 33 Golden Bait for Legend Rising (daily 22:00–22:30 KST). 20% more than buying Handfuls. Saved to your account and never expires. |
| 日本語 | 金色の餌パック | 伝説出現（毎日22:00〜22:30）で使う金色の餌33個です。ひとつかみより20%お得。アカウントに保存され、期限はありません。 |
| 中文(简体) | 金色鱼饵包 | 传说现身（每天22:00～22:30）使用的金色鱼饵33个。比单买一把多20%。保存在账号中，永不过期。 |

### fish_bait_75 · ₩6,900
| 언어 | 이름 | 설명 |
|---|---|---|
| 한국어 | 금빛 미끼 상자 | 전설 출몰(매일 22:00~22:30)에서 쓰는 금빛 미끼 75개예요. 한 줌을 따로 살 때보다 30% 더 많아요. 계정에 저장되고 기한이 없어요. |
| English | Golden Bait Crate | 75 Golden Bait for Legend Rising (daily 22:00–22:30 KST). 30% more than buying Handfuls. Saved to your account and never expires. |
| 日本語 | 金色の餌ボックス | 伝説出現（毎日22:00〜22:30）で使う金色の餌75個です。ひとつかみより30%お得。アカウントに保存され、期限はありません。 |
| 中文(简体) | 金色鱼饵箱 | 传说现身（每天22:00～22:30）使用的金色鱼饵75个。比单买一把多30%。保存在账号中，永不过期。 |

### fish_king_pass · ₩8,900
| 언어 | 이름 | 설명 |
|---|---|---|
| 한국어 | 낚시왕 월정액 | 금빛 미끼 10개를 바로 받고, 30일 동안 혜택 메뉴에서 매일 금빛 미끼 5개를 받아요. 현상수배 현상금 옥도 1.5배가 돼요. 받지 않은 날은 쌓이지 않아요. |
| English | Fishing King Pass | Get 10 Golden Bait now, then claim 5 Golden Bait every day for 30 days from the Perks menu. Bounty Jade rewards x1.5. Unclaimed days do not carry over. |
| 日本語 | 釣り王マンスリー | 金色の餌10個をすぐ獲得し、30日間、特典メニューで毎日金色の餌5個を受け取れます。懸賞金の玉も1.5倍。受け取らなかった日は持ち越されません。 |
| 中文(简体) | 钓王月卡 | 立即获得金色鱼饵10个，30天内每天可在福利菜单领取金色鱼饵5个。悬赏玉奖励1.5倍。未领取的天数不会累积。 |

### (선택) starter_pack 설명만 수정 · ₩1,200 · 비소모성 그대로
| 언어 | 설명 |
|---|---|
| 한국어 | 옥 200 + 졸개 2명 즉시 고용 + 2시간치 혼 + 2배 부적 30분 (1회 한정) |
| English | 200 Jade + 2 minions + 2 hours of souls + 2x charm for 30 min (one-time) |
| 日本語 | 玉200＋子分2人を即雇用＋魂2時間分＋2倍お札30分（1回限定） |
| 中文(简体) | 玉200＋立即雇用2名小鬼差＋2小时的魂＋双倍符咒30分钟（限购1次） |

---

## 애플 App Store Connect

**앱 → 수익화 → 앱 내 구입 → ＋(생성)**

1. **유형**: 소모품 (4개 모두)
2. **참조 이름**: 한국어 이름 (예: `금빛 미끼 한 줌`) — 사용자에게 안 보여요
3. **제품 ID**: 표의 ID 그대로
4. 상품 화면에서
   - **사용 가능 여부**: 모든 국가 (기존 상품과 같게)
   - **가격 일정 → 가격 추가**: 기본 국가 **대한민국**, 가격 ₩1,200 / ₩3,300 / ₩6,900 / ₩8,900 선택 → 다른 국가는 자동
   - **App Store 현지화 → 추가**: 한국어 · 영어(미국) · 일본어 · 중국어(간체) · 중국어(번체) — 아래 표의 표시 이름(30자) · 설명(45자)
   - **심사 정보 → 스크린샷**: 아래 「스크린샷」
   - **심사 메모**: 아래 영어 문구 그대로
5. 상태가 **제출 준비 완료**가 되면 → 1.1.1 버전 화면의 **앱 내 구입 및 구독**에서 4개 선택 후 앱과 함께 제출

### fish_bait_10
| 언어 | 표시 이름 | 설명 |
|---|---|---|
| 한국어 | 금빛 미끼 한 줌 | 전설 출몰에서 쓰는 금빛 미끼 10개 |
| English (U.S.) | Golden Bait Handful | 10 Golden Bait for Legend Rising |
| 日本語 | 金色の餌ひとつかみ | 伝説出現で使う金色の餌10個 |
| 简体中文 | 金色鱼饵一把 | 传说现身用的金色鱼饵10个 |
| 繁體中文 | 金色魚餌一把 | 傳說現身用的金色魚餌10個 |

### fish_bait_33
| 언어 | 표시 이름 | 설명 |
|---|---|---|
| 한국어 | 금빛 미끼 꾸러미 | 금빛 미끼 33개 · 한 줌보다 20% 더 |
| English (U.S.) | Golden Bait Bundle | 33 Golden Bait, 20% more than Handfuls |
| 日本語 | 金色の餌パック | 金色の餌33個・ひとつかみより20%お得 |
| 简体中文 | 金色鱼饵包 | 金色鱼饵33个，比一把多20% |
| 繁體中文 | 金色魚餌包 | 金色魚餌33個，比一把多20% |

### fish_bait_75
| 언어 | 표시 이름 | 설명 |
|---|---|---|
| 한국어 | 금빛 미끼 상자 | 금빛 미끼 75개 · 한 줌보다 30% 더 |
| English (U.S.) | Golden Bait Crate | 75 Golden Bait, 30% more than Handfuls |
| 日本語 | 金色の餌ボックス | 金色の餌75個・ひとつかみより30%お得 |
| 简体中文 | 金色鱼饵箱 | 金色鱼饵75个，比一把多30% |
| 繁體中文 | 金色魚餌箱 | 金色魚餌75個，比一把多30% |

### fish_king_pass
| 언어 | 표시 이름 | 설명 |
|---|---|---|
| 한국어 | 낚시왕 월정액 | 미끼 10개 + 30일간 매일 5개 · 현상금 1.5배 |
| English (U.S.) | Fishing King Pass | 10 bait now + 5 daily for 30 days |
| 日本語 | 釣り王マンスリー | 餌10個＋30日間毎日5個・懸賞金1.5倍 |
| 简体中文 | 钓王月卡 | 鱼饵10个＋30天每天5个·赏金1.5倍 |
| 繁體中文 | 釣王月卡 | 魚餌10個＋30天每天5個·賞金1.5倍 |

### (선택) starter_pack 설명만 수정 (승인된 상품이라 고치면 앱과 함께 다시 심사)
| 언어 | 설명 |
|---|---|
| 한국어 | 옥 200 · 졸개 2명 · 혼 2시간 · 2배 부적 30분 |
| English (U.S.) | 200 Jade, 2 minions, 2h souls, 2x charm |
| 日本語 | 玉200・子分2人・魂2時間分・2倍お札30分 |
| 简体中文 | 玉200·小鬼差2名·2小时魂·双倍符咒30分钟 |
| 繁體中文 | 玉200·小鬼差2名·2小時魂·雙倍符咒30分鐘 |

### 스크린샷 (상품마다 1장 · 1170×2532 등 아이폰 화면 크기)
- `fish_bait_10/33/75`: **상점 탭 → 패키지**에서 금빛 미끼 카드 3개가 보이는 화면 (3개 상품에 같은 사진을 써도 돼요)
- `fish_king_pass`: **왼쪽 위 혜택 → 낚시왕 월정액** 창 (구매 버튼이 보이는 화면)
- 두 화면 모두 `fishEvOn` 을 켠 뒤에 보여요. 테스트 기기(TestFlight 1.1.1)에서 찍으면 돼요

### 심사 메모 (Review Notes · 영어 그대로)
```
Start as a guest (no login needed). Golden Bait Handful / Bundle / Crate and Fishing King Pass are listed in the Shop tab > Packages and can be purchased at any time.
Golden Bait is used in the "Legend Rising" fishing event held every day 22:00-22:30 KST at the Sanzu River fisherman. Purchased bait is stored on our server and never expires.
Fishing King Pass: after purchase the player receives 10 Golden Bait immediately; then, from the Perks button (top-left) > Fishing King Pass, they can claim 5 Golden Bait once per day for 30 days. Bounty Jade rewards are increased by 1.5x while the pass is active.
```
