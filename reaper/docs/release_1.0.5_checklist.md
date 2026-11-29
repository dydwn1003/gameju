# 1.0.5 출시 후 할 일 (사용자가 "1.0.5 출시됐어"라고 하면 이 순서로 안내)

빌드: 점검·필수 업데이트 화면이 들어간 새 빌드 번호로 (203/173 이후 다시 빌드 필요)

## 0. (처음 한 번) Supabase SQL Editor에서 server/schema.sql 의 force_update 함수 만들기

## 1. 이벤트 설정 확인 (결과 `{}`이면 정상)
```sql
select data from docs where path = 'config/event'
```
`{}`가 아니면:
```sql
update docs set data = data - 'now' - 'winterStart' - 'nyStart' - 'test' where path = 'config/event'
```

## 2. 공지 (게임 안 공지사항 → 운영자 글쓰기) — 새해 이벤트는 넣지 않음
```
제목: 1.0.5 업데이트 안내

차사님들, 1.0.5 업데이트가 나왔어요!

[겨울 이벤트 '동짓날 팥죽'] 12월 3일 ~ 12월 31일
- 게임을 켜 두면 나타나는 팥 영혼을 모아 겨울 소품과 SS 영물 '눈꽃 백록'을 받아 가세요.
- 겨울 출석 28일 보상으로 사슴뿔 머리띠와 저승사자 목도리를 받을 수 있어요.
- 맵의 산타를 찾아가면 선물을 받을 수 있어요.

[새 기능]
- 접속 선물: 매일 아침 8시, 낮 12시, 저녁 6시에 접속하면 옥 30개, 혼 30분치, 소환권 1장! 왼쪽 위 선물 버튼을 눌러 받아 가세요.
- 윤회 칭호가 닉네임 아래에 칭호 색으로 보이고, 닉네임도 환에 따라 색이 바뀌어요.
- 명예의 전당은 윤회 횟수가 먼저, 그다음 레벨 순이에요. 전체 인원수도 보여요.
- 영물 뽑기 500회마다 SS 이상 확정! SSS 확률은 언제나 0.2%예요.

[편의 기능]
- 시간 단축: 옥을 20개 단위로 원하는 만큼만 쓸 수 있어요.
- 광고 시간 단축 횟수 제한이 없어졌어요.
- 옥으로 산 특급 졸개는 윤회해도 남아요.
- 우편을 받으면 받은 선물이 무엇인지 보여 줘요.
- 우편이 오면 휴대폰 알림으로 알려 드려요. (알림 허용 시)
- 첫 승진 안내가 생기고, 튜토리얼이 짧아졌어요.

[업데이트 선물]
우편함에서 옥 50개, 소환권 3장, 혼 1시간치를 받아 가세요! (7일 동안 보관돼요)

스토어에서 업데이트하고 이어서 즐겨 주세요!

(EN) Version 1.0.5 is out: Winter event, login gifts at 8am/12pm/6pm (KST), rebirth titles and name colors, and more. Check your mailbox for an update gift!
```

## 3. 업데이트 선물 우편 (기존 유저만 · 7일 보관)
```sql
select send_mail('1.0.5 업데이트 선물 🎁', 'old', p_jade => 50, p_tickets => 3, p_hours => 1, p_days => 7, p_body => '업데이트해 주셔서 고마워요! 겨울 이벤트도 곧 시작해요')
```

## 4. 업데이트 안내 (출시된 스토어만, 0 = 닫을 수 있는 안내)
```sql
select set_app_version('android', 203, 0, '새 버전이 나왔어요! 접속 선물과 겨울 이벤트를 만나 보세요')
```
```sql
select set_app_version('ios', 173, 0, '새 버전이 나왔어요! 접속 선물과 겨울 이벤트를 만나 보세요')
```

## 5. 아이폰 결제 켜기 (새 앱 내 구입 키 3개 넣고 TestFlight 결제 통과한 뒤에만)
```sql
select set_iap_platform('ios', true)
```
안 들어오면 바로 `select set_iap_platform('ios', false)`.

## 5-1. 필수 업데이트 켜기 (두 스토어 모두 출시된 다음)
```sql
select force_update(<안드로이드 빌드>, <아이폰 빌드>, '새 버전이 나왔어요! 게임을 완전히 끈 다음 스토어에서 업데이트해 주세요')
```
끄기: `select set_maintenance(false)`

## 6. 확인
- 1.0.4 폰에서 업데이트 안내 창이 뜨는지
- 우편 푸시 결과 (발송 10초 뒤): `select status_code, left(content::text, 300) from net._http_response order by created desc limit 1`
- 하루 뒤 대시보드 SQL로 접속자 · 재접속자 확인
