# 맵 대개편 출시 순서 (`BAL.mapsOn`)

맵 대개편(1~5환 새 세계 · 지역 사람 · 지역 의뢰 · 지역 도감 · 지역 혼령 · 숨은 장소 · 지역 이벤트 · 특산물 · 이어지는 부탁 · 지나온 지역 다시 가기)과
새 세계 도착 패키지(`world_pack_1~5`)는 **`mapsOn` 하나로 같이 켜지고 꺼져요.** 기본값은 0(꺼짐)이라 빌드만 배포하면 1.1.1 과 똑같이 보여요.
맵 안내 6종은 `mapTipsOn` 0 으로 꺼 둔 채 나가요 (머리 위 ! · ? 표시로 충분).

## 최종 출시 순서 (요약)

1. **빌드** → 스토어 심사 제출 (아래 ①)
2. **상품 등록**: 구글 · 애플에 `world_pack_1~5` 등록 · 활성화 (②). 신입 차사 패키지는 이미 있는 상품이라 등록할 것 없음
3. **서버 SQL**: `docs/world_pack.sql` 전체 실행 (③)
4. **새 빌드가 스토어에 풀린 뒤 켜기** — 아래 SQL 하나로 대개편 · 상점 탭 · 신입 패키지 강화를 같이 켬 (맵 안내는 꺼 둔 채)

```sql
select set_balance('{"mapsOn": 1, "starterOn": 1, "shopTabs": 1, "mapTipsOn": 0}');
```

전부 끄기 (문제가 생기면):

```sql
select set_balance('{"mapsOn": 0, "starterOn": 0, "shopTabs": 0}');
```

- 대개편의 하루 보상(지역 의뢰 · 지역 이벤트 · 특산물 · 지역 사람 하루 부탁 · 오늘의 목표 상자 · 연속 출석 · 우두머리 원귀 · 복귀 선물)은 기기 시계를 앞으로 돌려 받은 뒤 되돌려도 다시 받지 못해요 (지금까지 본 가장 늦은 날 기준). 1.1.1 부터 있던 출석부 · 일일 의뢰는 예전 그대로예요.

## ① 빌드 · 배포

1. `cd reaper/app && node build-www.js && npx cap copy` → 커밋 · 푸시
2. GitHub Actions 안드로이드(`reaper-android.yml`) · iOS(`reaper-ios.yml`) 빌드 → 스토어 심사 제출
3. 버전 번호는 `js/config.js` 의 `version` 그대로 (정한 번호만 씀)

## ② 스토어 인앱 상품 등록 (심사 제출 전)

- `docs/IAP_WORLD_PACK.md` 표대로 구글 · 애플에 `world_pack_1~5` (소모성 · ₩3,900 / 4,900 / 5,900 / 7,900 / 9,900) 등록 → 활성화
- 애플은 상품 심사용 스크린샷이 필요해요 (IAP_WORLD_PACK.md 아래쪽)
- 서버 함수 `verify-purchase` 는 고칠 것 없어요 (상품 ID 목록이 없어요)

## ③ 서버 SQL (켜기 전에 한 번)

Supabase SQL Editor 에 `docs/world_pack.sql` **전체** 붙여 넣고 Run (여러 번 돌려도 안전).
안 하면 패키지를 산 사람이 저장 검사에 걸릴 수 있어요.

## ④ 켜기 (새 빌드가 스토어에 풀린 뒤)

```sql
select set_balance('{"mapsOn": 1}');
```

예전 빌드(1.1.1)는 이 값을 몰라서 그대로예요. 새 빌드는 다음 접속(또는 설정 새로 받을 때)부터 켜져요.

### ④-2 상점 탭 · 신입 차사 패키지 강화 켜기 (대개편과 따로)

새 상품 등록 · 서버 SQL 은 **필요 없어요.** 신입 차사 패키지(`starter_pack`, ₩1,200, 이미 스토어에 있는 상품)를 그대로 쓰고, 가격 · 옥 지급량도 그대로예요.

```sql
select set_balance('{"starterOn": 1, "shopTabs": 1}');
```

- `starterOn`: 상점 '추천' 맨 위(도착 패키지 다음)에 신입 차사 패키지 · 처음 상점을 열면 한 번 소개(승진 때 이미 본 사람은 안 띄움) · 전용 소품 '신입 차사 갓등'(품격 0) 포함 · 예전에 산 계정도 소품만 한 번 받아요.
- `shopTabs`: 상점을 추천 · 한정 · 패키지 · 옥 · 월정액 탭으로 나누고 상품마다 '가치 ○배' 표시(옥 100개 = 1,200원 기준 · 소환권 45옥 · 혼 1시간 120옥 · 2배 부적 1분 8옥 · 졸개 300옥 · 1.5배 미만과 옥으로 값을 못 매기는 상품은 표시 안 함).
- 끄기: `select set_balance('{"starterOn": 0, "shopTabs": 0}');` (끄면 예전 한 줄 상점 그대로 · 받은 소품은 남아요)

## ⑤ 확인 SQL

켜졌는지:
```sql
select data->'mapsOn' as maps_on, data->'mapTipsOn' as tips_on from docs where path = 'config/balance';
```

도착 패키지 결제 (상품별 건수):
```sql
select product, count(*) from iap_receipts where product like 'world_pack_%' group by product order by product;
```

매출은 `dashboard.sql` · `dashboard_run.sql` (가격표에 이미 들어 있어요).

## ⑥ 문제가 생기면 끄기

```sql
select set_balance('{"mapsOn": 0}');
```

- 끄면 1.1.1 화면으로 돌아가요: 새 세계 그림 · 지역 사람 · 의뢰 · 지역 혼령 보너스 · 도착 패키지가 안 보여요.
- 저장(`S.rx` · `S.rq` · `S.rdex` · `S.rsd` · `S.wPack`)은 지우지 않아서, 다시 켜면 모은 것 그대로 이어져요.
- 이미 받은 옥 · 소환권 · 소품은 그대로 남아요. 산 도착 패키지도 다시 열리지 않아요(계정당 한 번).
- 지역 안내만 다시 켜고 싶으면 `select set_balance('{"mapTipsOn": 1}');`
