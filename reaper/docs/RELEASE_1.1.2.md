# 1.1.2 출시 할 일

빌드: 안드로이드 242 · iOS 212 (커밋 42dbda4). 240 · 241 · 210 · 211 은 배포하면 안 돼요.
1.1.1 앱은 아래 스위치(`mapsOn` · `worldPackOn` · `starterOn` · `shopTabs` · `mapTipsOn`)를 읽지 않아서, 켜도 지금 사용자 화면은 그대로예요.
자세한 내용은 `RELEASE_MAPS.md`(대개편 · 낚시) · `IAP_WORLD_PACK.md`(도착 패키지)예요.

## 출시 후 할 일

1. 스토어에 1.1.2 가 풀린 날 **18:00 전**에 `fishing_event_18to23.sql` 전체 실행
2. `send-push` 다시 배포 (알림 문구 '23:00까지')
3. 구글 금빛 미끼 3종(`fish_bait_10/33/75`) 상품 설명의 '매일 22:00~22:30' → '매일 18:00~23:00'
4. 켜짐 · 자동 실행 확인:
   ```sql
   select data->'mapsOn' as maps_on, data->'worldPackOn' as world_pack_on, data->'starterOn' as starter_on, data->'shopTabs' as shop_tabs, data->'fishEvOn' as fish_on from docs where path = 'config/balance';
   ```
   ```sql
   select jobname, schedule, active from cron.job where jobname like 'fish%';
   ```
5. 첫날 23:01 뒤 정산 확인: `select * from fish_settled order by day desc limit 3;`
6. 도착 패키지 결제 확인: `select product, count(*) from iap_receipts where product like 'world_pack_%' group by product order by product;`
7. 카페 공지 · SNS 게시

문제가 생기면 (되돌리기):
- 전부 끄기: `select set_balance('{"mapsOn": 0, "worldPackOn": 0, "starterOn": 0, "shopTabs": 0}');`
- 도착 패키지만 끄기: `select set_balance('{"worldPackOn": 0}');`
- 낚시 시간을 예전 22:00~22:30 으로: `select set_balance('{"fishEvStart": 1320, "fishEvLen": 30}');`
- 낚시 시간을 다시 18:00~23:00 으로: `select set_balance('{"fishEvStart": 1080, "fishEvLen": 300}');`

## 심사 제출 전

- [ ] 구글 · 애플에 `world_pack_1~5` 등록 · 활성화 (소모성 · `IAP_WORLD_PACK.md`)
- [ ] `world_pack.sql` 전체 실행 (도착 패키지 옥 · 소환권을 저장 검사에서 결제로 인정)
- [ ] 대개편 켜기 (심사자 · TestFlight 에서 보이게):
  ```sql
  select set_balance('{"mapsOn": 1, "starterOn": 1, "shopTabs": 1, "mapTipsOn": 0}');
  ```
- [ ] 도착 패키지 켜기 (상품 등록 · `world_pack.sql` 뒤 · 애플 심사자가 상품을 봐야 해서 iOS 제출 전):
  ```sql
  select set_balance('{"worldPackOn": 1}');
  ```
- [ ] App Store Connect 1.1.2 → 빌드 212 선택 → 앱 내 구입 5개 선택 → 새로운 기능 · 심사 메모 → 제출
- [ ] Play Console 내부 테스트 1.1.2 (242) → 프로덕션 승격, 업데이트 내용 4개 언어

## 서버 SQL

- 새로 만든 SQL 은 없어요. 1.1.2 의 자리 비움 보상 · 수족관 · 약방 · 금주의 기운 · 출근부 · 첫 졸개 무료는 서버 함수 · 표를 바꾸지 않아요.
- 돌릴 것은 `world_pack.sql`(심사 전) · `fishing_event_18to23.sql`(출시일 18:00 전) 두 개예요.
- 주간 순위 마감 바꾸기(앱 버전과 상관없음, 일요일 밤 11시 전까지 아무 때나): `weekly_close_0000.sql` 전체 실행 → 마감이 월요일 00:05 에서 00:00 으로, 월요일 0시가 지나 새 주로 저장돼도 지난주 기록이 순위 문서에 남아 마감에 들어가요, 보상 우편은 순위 계정에만.

## 문제가 생기면

```sql
select set_balance('{"mapsOn": 0, "worldPackOn": 0, "starterOn": 0, "shopTabs": 0}');
```

- 끄면 1.1.1 화면으로 돌아가요. 모은 기록은 지우지 않아서 다시 켜면 이어져요.
- 낚시 되돌리기 · 낚시 버튼 숨기기는 `RELEASE_MAPS.md` ⑦.
