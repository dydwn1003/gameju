-- ===== SQL 로 바꾸는 값 모음: 시즌 패스 · 월급 봉투 · 뒷산 · 지옥 · 새해 이벤트 =====
-- 먼저 한 번: balance_config.sql(set_balance) 과 season_pass.sql 을 실행해 두세요.
-- 아래는 필요한 줄만 골라서 한 줄씩 실행. 앱은 켤 때 · 다시 열 때 · 10분마다 새 값을 받아요.
-- 주의: set_balance 는 맨 위 키(PASS_T, MONTH, NEWYEAR …)를 통째로 바꿔요.
--       같은 키를 두 번 넣으면 앞에 넣은 것은 사라지니, 한 키의 변경은 한 줄에 모아서 넣으세요.
-- 지금 들어 있는 값 보기:
select data from docs where path = 'config/balance';

-- ───────── 1. 시즌 패스 ─────────
-- 점수: 단계당 점수 XP · 행동별 점수 SRC · 원귀 하루 인정 마리 WRAITH_DAY · 말일 며칠 전부터 구매 막기 END_LOCK
-- (LV 30 은 바꾸지 마세요: 서버 보상표 · 기록이 30단계 기준)
select set_balance('{"PASS": {"XP": 800, "SRC": {"attend": 300, "quest": 200, "qbonus": 400, "wraith": 10, "tower": 10, "parade": 50, "tgift": 50, "pull": 1}, "WRAITH_DAY": 30, "END_LOCK": 3}}');
-- 보상표: PASS_T.f = 무료 · PASS_T.p = 유료, 키는 단계 번호(1~30)
--   jade 옥 · tk 소환권 (서버가 이 값으로 내줌) · hours 혼 몇 시간치 · boost 2배 부적 분 (게임이 줌)
--   예) 유료 30단계 옥 2,000 · 소환권 20, 유료 15단계에 2배 부적 30분, 무료 3단계 옥 30
select set_balance('{"PASS_T": {"p": {"30": {"jade": 2000, "tk": 20}, "15": {"boost": 30}}, "f": {"3": {"jade": 30}}}}');
-- 상점 · 패스 창의 '옥 4,000 + 소환권 50 …' 합계 문구는 표에서 자동으로 다시 계산돼요.

-- ───────── 2. 월급 봉투 ─────────
-- jade 바로 받는 옥 · mJade 30일 동안 매일 받는 옥 (서버 month_claim · 저장 검사도 같은 값을 읽음 · 기간 30일은 고정)
select set_balance('{"MONTH": {"jade": 300, "mJade": 100}}');

-- ───────── 3. 저승 뒷산 (하루 = 한국 시간 0시에 다시 채워짐) ─────────
-- SPRING_N 약수 횟수 · SPRING_MIN 약수 버프 분 · SPRING_PCT 약수 혼 + (0.2 = +20%)
-- HERB_N 약초 개수 · HERB_GET 약초 1포기 = 망각초 · HIDE_N 숨은 혼 마리 · HIDE_MIN 숨은 혼 1마리 = 혼 몇 분치 · HIDE_JADE 다 찾으면 옥
-- MED_SEC 폭포 명상 초 · MED_JADE 명상 옥 · RIDDLE_JADE 수수께끼 옥 · RIDDLE_MIN 틀려도 혼 몇 분치
-- CAIRN_N 돌탑 횟수 · CAIRN_MIN 돌 1층 = 혼 몇 분치 · CAIRN_TOP 최대 층 · CAIRN_JADE_AT 이 층 이상이면 · CAIRN_JADE 옥
select set_balance('{"SPRING_N": 1, "SPRING_MIN": 30, "SPRING_PCT": 0.2, "HERB_N": 3, "HERB_GET": 2, "HIDE_N": 5, "HIDE_MIN": 10, "HIDE_JADE": 5, "MED_SEC": 60, "MED_JADE": 50, "RIDDLE_JADE": 8, "RIDDLE_MIN": 5, "CAIRN_N": 1, "CAIRN_MIN": 2, "CAIRN_TOP": 12, "CAIRN_JADE_AT": 7, "CAIRN_JADE": 3}');

-- ───────── 4. 팔열지옥 골짜기 ─────────
-- POT_N 가마솥 횟수 · POT_CD 다시 젓기까지 분 · POT_SEC 젓는 초 · POT_TURN 한 바퀴 = 혼 몇 초치 · POT_MAX 한 번 최대 바퀴 · POT_TPS 1초 최대 바퀴
-- MIRROR_N 업경대 횟수 · MIRROR_MIN 혼 결과 분 · MIRROR_STONE 업화석 결과 · MIRROR_BUFF 버프 결과 분
-- KARMA_N 업보 원귀 마리 · KARMA_HP 체력(화력 몇 초치) · KARMA_STONE 업화석 · KARMA_MIN 혼 몇 분치
-- FREE_N 구출 명 수 · FREE_STONE 구출 1명 업화석
-- 지옥 상인: EX_TK 소환권 1장 = 업화석 · EX_SOUL 혼 EX_SOUL_MIN 분치 = 업화석 · EX_JADE 옥 EX_JADE_N 개 = 업화석 · *_DAY 하루 횟수
--            EX_POT 작은 지옥 가마솥 소품 = 업화석 · EX_SKULL 해골 촛대 = 업화석
select set_balance('{"POT_N": 3, "POT_CD": 60, "POT_SEC": 10, "POT_TURN": 20, "POT_MAX": 30, "POT_TPS": 4, "MIRROR_N": 1, "MIRROR_MIN": 15, "MIRROR_STONE": 2, "MIRROR_BUFF": 15, "KARMA_N": 3, "KARMA_HP": 20, "KARMA_STONE": 2, "KARMA_MIN": 10, "FREE_N": 2, "FREE_STONE": 1}');
select set_balance('{"EX_TK": 3, "EX_TK_DAY": 1, "EX_SOUL": 3, "EX_SOUL_MIN": 60, "EX_SOUL_DAY": 1, "EX_JADE": 3, "EX_JADE_N": 50, "EX_JADE_DAY": 1, "EX_POT": 12, "EX_SKULL": 8}');

-- ───────── 5. 새해 이벤트 '정미년 복주머니' (NEWYEAR) ─────────
-- per 복주머니 영혼 1개에 필요한 켜 둔 시간(초) · max 최대 개수 · goals 목표 개수(0번 소품 · 1번 영물)
-- shop 이벤트 상점 {jade 가격, day 하루 횟수} · attGoals 출석 며칠째 보상(0번 · 1번)
-- gift 떡국상 {mul 혼 배수, dur 지속 밀리초, cd 다시 받기까지 밀리초}
select set_balance('{"NEWYEAR": {"per": 1800, "max": 40, "goals": {"0": {"n": 20}, "1": {"n": 40}}, "shop": {"jade": 80, "day": 2}, "attGoals": {"0": {"n": 14}, "1": {"n": 28}}, "gift": {"mul": 1.1, "dur": 1800000, "cd": 3600000}}}');
-- 끝나는 시각은 지금처럼 config/event 의 nyEnd 로 바꾸세요 (안내 문구 '1월 31일까지'는 그대로라서 날짜는 이쪽이 안전).
-- 겨울 이벤트도 같은 모양으로 "WINTER" 키를 쓰면 돼요.

-- ───────── 되돌리기 ─────────
-- select reset_balance('PASS_T');   -- 키 하나만 기본값으로
-- select reset_balance('MONTH');
