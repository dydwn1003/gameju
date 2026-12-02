# 밸런스 원격 조정 안내 (앱 1.0.8 빌드 216 이후)

서버의 `config/balance` 에 값을 넣으면, 앱이 켤 때 · 다시 열 때 · 10분마다 받아서 **게임 계산과 화면 숫자에 같이** 적용해요. 서버에 못 닿으면 마지막으로 받은 값을 그대로 써요.

## 쓰는 법 (Supabase SQL Editor)
```sql
-- 처음 한 번: balance_config.sql 전체 실행
select data from docs where path = 'config/balance';                 -- 지금 바꾼 값 보기
select set_balance('{"soulMul": 0.8}');                               -- 낱개 숫자
select set_balance('{"towerPow": 25, "towerRuns": 4}');              -- 여러 개 한 번에
select set_balance('{"ATTEND": [30, 40, 50, 60, 70, 100, 200]}');     -- 표 통째로 (배열)
select set_balance('{"petGrades": {"SSSS": {"rate": 0.0002}}}');  -- 표 일부 (등급 하나의 값 하나)
select set_balance('{"upgrades": {"pen": {"grow": 1.035}}}');     -- id 로 찾아서 (업그레이드 · 영물 · 퀘스트 등)
select set_balance('{"QUEST_POOL": {"soul": {"jade": 30}}}');     -- 일일 의뢰 '혼 거두기' 보상 옥
select reset_balance('soulMul');                                       -- 그 키만 기본값으로
select reset_balance();                                                -- 전부 기본값으로
```

### 규칙
- **숫자만** 바뀌어요. 이름 · 그림 · 문구는 바뀌지 않아요 (잘못된 값 · 음수는 무시).
- 표는 **넣은 칸만** 바뀌고 나머지는 기본값 그대로예요. 배열은 `{"2": 값}` 처럼 순서(0부터)로, 목록은 `{"id이름": {...}}` 처럼 id 로 고를 수 있어요.
- 뽑기 확률(`petGrades` · `charmGrades` 의 rate)을 바꾸면 **모든 등급의 합이 1** 이 되게 맞춰 주세요. 소환 화면의 확률 표시도 같은 값으로 바뀌어요 (확률 고지 일치).
- 결제 상품(옥 묶음 · 패키지)의 지급량은 스토어 설명과 결제 검사에 묶여 있어서 여기서 바꾸지 않아요.
- 옥 보상을 크게 올리면, 하루에 허용량보다 5,000개 넘게 옥이 늘어난 사람은 자동 정지 검사에 걸릴 수 있어요 (anticheat_relax.sql 기준).
- 저승탑 체력을 낮추면(`towerHpMul` · `towerHard` 1 미만) 서버의 탑 기록 검사 기준도 자동으로 같이 낮아져요.
- 주간 순위 보상(`weekReward`)은 앱의 보상표와 서버의 월요일 마감 우편이 같은 값을 써요.

## 낱개 숫자 (키 · 기본값 · 설명)

| 키 | 기본값 | 설명 |
|---|---|---|
| `soulMul` | 0.7 | 혼 1개의 기본 가치 (전체 혼 수확량) |
| `rankCostFrom` | 2 | 이 환부터 계급 수련 비용 배수(rankCost) 적용 |
| `towerHpMul` | 1 | 저승탑 적 체력 전체 배율 |
| `towerTap` | 0.35 | 저승탑 터치 1번 = 자동 공격 몇 초치 |
| `towerPow` | 30 | 이번 층 피해 +30% (옥) |
| `towerRespec` | 50 | 스킬 다시 찍기 (옥) |
| `towerRevive` | 100 | 이어하기 (옥) |
| `towerRuns` | 3 | 하루 도전 횟수 |
| `towerAd` | 1 | 하루 광고 도전 횟수 |
| `towerJade` | 20 | 보스 처치 보상 옥 |
| `towerTk` | 1 | 보스 처치 보상 소환권 |
| `petPity` | 500 | 영물 SS 확정 횟수 |
| `charmPity` | 500 | 부적 SS 확정 횟수 |
| `MASTERY` | 1.01 | 숙련 1레벨당 혼 가치 배수 |
| `PERK_RESET_JADE` | 300 | 윤회 특성 초기화 (옥) |
| `STONE_EX_JADE` | 500 | 윤회석 교환 (옥) |
| `STONE_EX_N` | 2 | 윤회석 교환 한 번에 받는 개수 |
| `MINION_RATIO` | 0.2 | 졸개 1명 수확 비율 (저승사자 대비) |
| `ELITE` | 1.75 | 21명째부터 정예 졸개 배수 |
| `MAIN_PER_LV` | 0.18 | 수련 레벨 1당 저승사자 본인 수확 + |
| `OFFLINE_RATE` | 0.12 | 자리 비운 동안 받는 비율 |
| `XP_POW` | 1.3 | 업그레이드 경험치 곡선 (클수록 뒤 레벨이 느림) |
| `DOC_EVERY` | 7200000 | 결재 서류가 올라오는 간격 (밀리초) |
| `DOCS_JADE_DAY` | 5 | 결재로 받는 옥 하루 한도 |
| `JUDGE_MAX` | 5 | 하루 심판 수 |
| `EXPE_DAY` | 3 | 순찰지마다 하루 파견 횟수 |
| `PET_FUSE_N` | 3 | 영물 합성에 드는 여분 수 |
| `CHARM_FUSE_N` | 3 | 부적 합성에 드는 여분 수 |
| `PARADE_FREE` | 5 | 백귀야행 하루 무료 횟수 |
| `PARADE_BUY` | 3 | 백귀야행 옥으로 더 하는 횟수 |
| `PARADE_JADE` | 120 | 백귀야행 1번 더 (옥) |
| `FREE_JADE` | 20 | 상점 무료 옥 · 광고 옥 1번에 받는 양 |
| `QUEST_BONUS` | 35 | 일일 의뢰를 모두 끝내면 보너스 옥 |
| `OFFER_S_JADE` | 10 | 산신당 작은 공양 옥 |
| `OFFER_S_N` | 3 | 작은 공양 하루 횟수 |
| `OFFER_B_JADE` | 50 | 큰 공양 옥 |
| `OFFER_B_TK` | 1 | 큰 공양 소환권 |
| `OFFER_B_N` | 1 | 큰 공양 하루 횟수 |
| `JUDGE_BONUS` | 15 | 하루 심판 모두 명판결 보너스 옥 |
| `SKIP_JADE` | 20 | 시간 단축 10분당 옥 |
| `WRAITH_JADE_P` | 0.25 | 원귀 퇴치 때 옥이 나올 확률 |
| `WRAITH_JADE_MIN` | 2 | 그때 옥 최소 |
| `WRAITH_JADE_MAX` | 7 | 그때 옥 최대 |
| `VISIT_JADE` | 5 | 이웃 집무실 방문 보상 옥 |
| `VISIT_N` | 3 | 하루 방문 보상 곳 수 |
| `TUT_JADE` | 50 | 튜토리얼 완료 옥 |
| `OTUT_JADE` | 30 | 집무실 안내 완료 옥 |
| `OTUT_TK` | 1 | 집무실 안내 완료 소환권 |
| `AD_BOOST_MIN` | 10 | 광고 1번 = 2배 부적 몇 분 |
| `BOOST_CAP_MIN` | 180 | 2배 부적 최대로 쌓이는 분 |
| `OFF_BASE_H` | 2 | 자리 비움 최대 시간: 기본 (시간) |
| `OFF_ADD_H` | 6 | 자리 비움 최대 시간: 저승 장부로 더해지는 최대 (시간) |
| `STONE_BASE` | 2 | 윤회석: 이 값 + 지금 환 개수 |
| `PET_AD_DAY` | 2 | 영물 광고 무료 소환 하루 횟수 |
| `CHARM_AD_DAY` | 2 | 부적 광고 무료 소환 하루 횟수 |
| `weekReward` | (없음) | 주간 순위 보상 `{"top":[[옥,소환권],[..],[..]],"rest":[옥,소환권],"join":[옥,소환권]}` |

## 표 (키 · 설명 · 지금 기본값)

### `rankCost` — [9] 2환부터 계급별 수련 비용 배수
```json
[1,1,1,1,1.5,1.5,1.5,1.5,1.5]
```

### `towerHard` — [30] 층마다 체력 배율
```json
[5.08,5,4.5,4.18,4.08,3.67,3.4,3.36,3.32,6.54,6.84,6.26,5.96,5.93,5.62,5.43,4.98,4.73,4.87,2.34,3.76,3.61,3.3,3.12,3.07,2.93,2.91,2.93,2.73,1.85]
```

### `towerBossHp` — {10,20,30} 보스 체력 배율
```json
{"10":2.5,"20":5,"30":3.8}
```

### `champBonus` — {1,2,3} 주간 1~3위 혼 수확량
```json
{"1":0.03,"2":0.02,"3":0.01}
```

### `ranks` — [{mult, lv}] 계급 수확량 배수 · 필요 레벨
```json
[{"name":"수습 차사","mult":1,"lv":0,"hp":0,"region":0},{"name":"말단 차사","mult":2.5,"lv":20,"hp":18500,"region":1},{"name":"차사","mult":6,"lv":39,"hp":4370000,"region":2},{"name":"선임 차사","mult":14,"lv":60,"hp":466000000,"region":3},{"name":"차사장","mult":32,"lv":69,"hp":723000000000,"region":4},{"name":"판관","mult":72,"lv":83,"hp":12900000000000,"region":5},{"name":"명부 판관","mult":160,"lv":89,"hp":227000000000000,"region":6},{"name":"시왕","mult":360,"lv":96,"hp":2580000000000000,"region":7},{"name":"염라대왕","mult":800,"lv":99,"hp":28000000000000000,"region":8}]
```

### `upgrades` — [{base, grow, cap, grow2, max}]
```json
[{"id":"pen","name":"명부 필력","base":8,"grow":1.04,"sq":-9.05e-06,"pa":0.7,"pb":22,"pd":119,"max":1699,"lmax":30,"xtop":[25,1650]},{"id":"step","name":"축지법","base":30,"grow":1.149,"cap":60,"grow2":1.15,"max":200,"lmax":10},{"id":"call","name":"혼불 부르기","base":40,"grow":1.166,"cap":70,"grow2":1.15,"max":200,"lmax":10},{"id":"hand","name":"거둠의 손길","base":40,"grow":1.158,"cap":60,"grow2":1.15,"max":200,"lmax":10},{"id":"luck","name":"귀한 인연","base":750,"grow":1.245,"cap":50,"grow2":1.15,"max":200,"lmax":10},{"id":"minion","name":"졸개 차사 고용","base":360,"grow":2.1,"cap":20,"grow2":1.4,"max":40,"xmax":20,"lmax":4},{"id":"drill","name":"졸개 훈련","base":900,"grow":1.08,"max":420,"lmax":18},{"id":"ledger","name":"저승 장부","base":1200,"grow":1.55,"cap":20,"grow2":1.34,"max":40,"lmax":6}]
```

### `petGrades` — {C..SSSS: {rate, total}}
```json
{"C":{"rate":0.58,"total":0.05,"dup":3},"B":{"rate":0.28,"total":0.1,"dup":5},"A":{"rate":0.1,"total":0.18,"dup":10},"S":{"rate":0.03,"total":0.32,"dup":30},"SS":{"rate":0.008,"total":0.55,"dup":60},"SSS":{"rate":0.002,"total":0.95,"dup":120},"SSSS":{"rate":0.0001,"total":1.3,"dup":240}}
```

### `charmGrades` — {C..SSSS: {rate, tw, sp}}
```json
{"C":{"rate":0.58,"tw":0.01,"sp":0.005},"B":{"rate":0.28,"tw":0.02,"sp":0.01},"A":{"rate":0.1,"tw":0.035,"sp":0.0175},"S":{"rate":0.03,"tw":0.06,"sp":0.03},"SS":{"rate":0.008,"tw":0.1,"sp":0.05},"SSS":{"rate":0.002,"tw":0.17,"sp":0.085},"SSSS":{"rate":0.0001,"tw":0.28,"sp":0.14}}
```

### `petCost` — {1, 10} 옥
```json
{"1":50,"10":450}
```

### `charmCost` — {1, 10} 옥
```json
{"1":50,"10":450}
```

### `TIER_MULT` — 혼 등급별 가치 [떠도는 · 맑은 · 황금 · 원한]
```json
[1,3,10,30]
```

### `ATTEND` — 출석 7일 옥
```json
[20,30,40,50,60,80,150]
```

### `AD_LIMIT` — 광고 하루 횟수
```json
{"boost":8,"jade":3,"jfree":2,"skip":12,"wraith":5}
```

### `JADE_SHOP` — 옥 상점 (옥으로 사는 것)
```json
[{"id":"j_time2","name":"시간의 두루마리","cost":120,"prices":[120,120],"day":2,"hours":1},{"id":"j_time8","name":"큰 시간의 두루마리","cost":430,"prices":[430,430],"day":2,"hours":3},{"id":"j_boost","name":"2배 부적 30분","cost":240,"boost":30},{"id":"j_minion","name":"특급 졸개","cost":300,"minion":1}]
```

### `FLOWERS` — 꽃밭
```json
[{"id":"mang","name":"망각초","grow":600,"yield":[3,5],"soul":120},{"id":"lotus","name":"저승 연꽃","grow":3600,"yield":[2,4],"soul":600},{"id":"honbul","name":"혼불꽃","grow":14400,"yield":[2,3],"jade":30},{"id":"saengsa","name":"생사화","grow":43200,"yield":[1,2],"jade":80}]
```

### `RECIPES` — 탕약
```json
[{"id":"mangtang","name":"망각탕","need":{"mang":3},"min":30},{"id":"lotustea","name":"연꽃차","need":{"lotus":2,"mang":2},"min":30},{"id":"honju","name":"혼불주","need":{"honbul":2},"min":60},{"id":"saengdan","name":"생사단","need":{"saengsa":1,"lotus":2},"instant":{"hours":3,"jade":20}}]
```

### `EXPEDITIONS` — 파견
```json
[{"id":"e0","name":"이승 마을 순찰","rank":0,"hrs":3,"minion":1,"seed":{"mang":4},"hours":0.15,"jade":3},{"id":"e1","name":"서낭당 고갯길 수색","rank":2,"hrs":6,"minion":3,"seed":{"lotus":3,"mang":2},"hours":0.3,"jade":6},{"id":"e2","name":"삼도천 뱃길 순찰","rank":4,"hrs":9,"minion":6,"seed":{"honbul":2,"lotus":1},"hours":0.4,"jade":10},{"id":"e3","name":"저승문 경비","rank":6,"hrs":14,"minion":10,"seed":{"saengsa":1,"honbul":2},"hours":0.65,"jade":16},{"id":"e4","name":"명부전 심부름","rank":7,"hrs":24,"minion":15,"seed":{"saengsa":2,"honbul":1},"hours":1.05,"jade":30,"dex":1}]
```

### `SPECIALS` — 특별 혼령
```json
[{"i":0,"name":"아이 혼","region":0},{"i":1,"name":"할아버지 혼","region":0},{"i":2,"name":"선비 혼","region":1},{"i":3,"name":"신부 혼","region":1},{"i":4,"name":"군졸 혼","region":2},{"i":5,"name":"어부 혼","region":4},{"i":6,"name":"상인 혼","region":1},{"i":7,"name":"스님 혼","region":2},{"i":8,"name":"무희 혼","region":3},{"i":9,"name":"주정뱅이 혼","region":1},{"i":10,"name":"고양이 혼","region":0},{"i":11,"name":"강아지 혼","region":3},{"i":12,"name":"약초꾼 혼","region":5},{"i":13,"name":"장군 혼","region":6},{"i":14,"name":"기생 혼","region":5},{"i":15,"name":"도깨비 혼","region":7},{"i":16,"name":"용의 혼","region":8},{"i":17,"name":"태고의 혼","region":8},{"i":18,"name":"팥 영혼","region":0},{"i":19,"name":"복주머니 영혼","region":0}]
```

### `PLOT_COST` — 밭 여는 옥
```json
[0,0,0,100,200,400]
```

### `QUEST_POOL` — 일일 의뢰
```json
[{"id":"soul","name":"혼 거두기","need":[200,300],"jade":25},{"id":"tap","name":"혼령을 직접 터치해서 거두기","need":[15,25],"jade":25},{"id":"wraith","name":"원귀 퇴치하기","need":[1,2],"jade":30},{"id":"harvest","name":"꽃밭에서 꽃 수확하기","need":[1,2],"jade":30},{"id":"brew","name":"주막에서 탕약 달이기","need":[1],"jade":30},{"id":"send","name":"졸개 파견 보내기","need":[1],"jade":30},{"id":"buy","name":"수련 올리기","need":[5],"jade":25},{"id":"ad","name":"2배 부적 쓰기","need":[1],"jade":35},{"id":"judge","name":"집무실에서 망자 심판하기","need":[2],"jade":30,"office":1},{"id":"docs","name":"집무실 결재 서류 처리하기","need":[1],"jade":30,"office":1}]
```

### `MERCHANT_POOL` — 도깨비 상인
```json
[{"id":"m_honbul","name":"혼불꽃 씨앗 ×2","jade":35,"seed":{"honbul":2}},{"id":"m_saengsa","name":"생사화 씨앗 ×1","jade":50,"seed":{"saengsa":1}},{"id":"m_mang","name":"망각초 씨앗 ×5","soul":200,"seed":{"mang":5}},{"id":"m_lotus","name":"저승 연꽃 씨앗 ×3","soul":900,"seed":{"lotus":3}},{"id":"m_time","name":"2시간치 혼 보따리","jade":60,"hours":2},{"id":"m_jade","name":"옥 15개","soul":1500,"jadeGet":15},{"id":"m_honju","name":"혼불주 한 병 (60분 화력 ×3)","jade":40,"buff":[null,60]},{"id":"m_mangtang","name":"망각탕 한 사발 (30분 수확 +50%)","soul":600,"buff":[null,30]}]
```

### `FORTUNES` — 오늘의 운세 (p 확률 · mul 배수 · min 분 · jade) — 운세 글도 같이 바뀜
```json
[{"name":"대길","p":0.06,"mul":2,"min":60},{"name":"길","p":0.24,"mul":1.5,"min":60},{"name":"소길","p":0.4,"mul":1.25,"min":60},{"name":"평","p":0.25,"mul":1.2,"min":30},{"name":"흉","p":0.05,"mul":1,"min":0,"jade":30}]
```

### `DECOR` — 꾸미기 소품 (가격 등)
```json
[{"id":"orchid","name":"난초 화분","fw":1,"fh":1,"pt":5,"free":1},{"id":"incense","name":"향로","fw":1,"fh":1,"pt":5,"free":1,"smoke":1},{"id":"cushion","name":"비단 방석","fw":1,"fh":1,"pt":5,"free":1,"seat":1},{"id":"sansu","name":"산수화 족자","wall":1,"fw":1,"fh":2,"pt":5,"free":1},{"id":"chorong","name":"청사초롱","wall":1,"fw":1,"fh":2,"pt":8,"price":120},{"id":"fan","name":"태극선","wall":1,"fw":1,"fh":1,"pt":6,"price":140},{"id":"candle","name":"놋쇠 촛대","fw":1,"fh":1,"pt":6,"price":150},{"id":"mask","name":"하회탈","wall":1,"fw":1,"fh":1,"pt":7,"price":180},{"id":"celadon","name":"청자 매병","fw":1,"fh":1,"pt":9,"price":200},{"id":"bookstand","name":"서안과 문방사우","fw":2,"fh":1,"pt":10,"price":250},{"id":"bowrack","name":"각궁 거치대","fw":1,"fh":1,"pt":10,"price":260},{"id":"moonjar","name":"백자 달항아리","fw":1,"fh":1,"pt":12,"price":300},{"id":"tiger","name":"까치호랑이 민화","wall":1,"fw":2,"fh":2,"pt":12,"price":320},{"id":"crane","name":"학 조각","fw":1,"fh":1,"pt":12,"price":340},{"id":"turtle","name":"거북 석상","fw":2,"fh":1,"pt":13,"price":350},{"id":"drum","name":"법고","fw":1,"fh":1,"pt":13,"price":380},{"id":"fishbowl","name":"저승 금붕어 어항","fw":1,"fh":1,"pt":13,"price":380},{"id":"haetae","name":"해태 석상","fw":1,"fh":1,"pt":14,"price":400},{"id":"lotus","name":"연꽃 수반","fw":2,"fh":1,"pt":14,"price":420},{"id":"screen10","name":"십장생 병풍","fw":3,"fh":1,"pt":16,"price":450},{"id":"nameplate","name":"현판 「冥府殿」","wall":1,"fw":3,"fh":1,"pt":16,"price":500},{"id":"irwol","price":900,"premium":1,"name":"일월오봉도","wall":1,"fw":4,"f …(길어서 생략 · 바꿀 칸만 넣으면 돼요)
```

### `DECOR_PACKS` — 꾸미기 묶음
```json
[{"id":"p_seonbi","name":"선비의 서재 세트","items":[null,null,null,null,null],"full":1080,"price":760},{"id":"p_garden","name":"고즈넉한 정원 세트","items":[null,null,null,null],"full":1200,"price":840},{"id":"p_pungryu","name":"풍류 한마당 세트","items":[null,null,null,null],"full":1360,"price":950},{"id":"p_salim","name":"정겨운 살림 세트","items":[null,null,null,null,null],"full":1040,"price":730},{"id":"p_jeoseung","name":"저승 관아 세트","items":[null,null,null,null,null],"full":1360,"price":950},{"id":"p_royal","name":"왕실 집무실 세트","items":[null,null,null],"full":2700,"price":1890},{"id":"p_yeomra","name":"염라의 업경대 세트","items":[null,null,null],"full":2900,"price":2030}]
```

### `PETS` — 영물 하나하나
```json
[{"id":"kkachi","name":"아기 까치"},{"id":"daram","name":"다람쥐"},{"id":"bandi","name":"반딧불이"},{"id":"dukk","name":"새끼 두꺼비"},{"id":"tokki","name":"달토끼"},{"id":"byeong","name":"병아리"},{"id":"neoguri","name":"너구리"},{"id":"sapsal","name":"삽살개"},{"id":"heukmyo","name":"검은 고양이"},{"id":"buheong","name":"부엉이"},{"id":"geobuk","name":"아기 거북"},{"id":"haechi","name":"아기 해치"},{"id":"yeowoo","name":"여우"},{"id":"hak","name":"학"},{"id":"baekho","name":"아기 백호"},{"id":"samjok","name":"삼족오"},{"id":"bulyeo","name":"불여우"},{"id":"cheongryong","name":"아기 청룡"},{"id":"girin","name":"기린"},{"id":"bonghwang","name":"봉황"},{"id":"hwangryong","name":"아기 황룡"},{"id":"chamsae","name":"참새"},{"id":"saengjwi","name":"생쥐"},{"id":"cheonggae","name":"청개구리"},{"id":"ori","name":"아기 오리"},{"id":"bungeo","name":"붕어"},{"id":"bakjwi","name":"박쥐"},{"id":"dwaeji","name":"꼬마 돼지"},{"id":"gosum","name":"고슴도치"},{"id":"nabi","name":"호랑나비"},{"id":"yeomso","name":"아기 염소"},{"id":"sudal","name":"수달"},{"id":"kkamagwi","name":"까마귀"},{"id":"kkotsasum","name":"꽃사슴"},{"id":"baekgu","name":"백구"},{"id":"geumbung","name":"금붕어"},{"id":"haneul","name":"하늘다람쥐"},{"id":"chijeu","name":"치즈 고양이"},{"id":"bandal","name":"아기 반달곰"},{"id":"baeksa","name":"백사"},{"id":"eunyeowoo","name":"은여우"},{"id":"horangi","name":"아기 호랑이"},{"id":"geumdukk","name":"금두꺼비"},{"id":"bulgasari","name":"불가사리"},{"id":"hyeonmu","name":"아기 현무"},{"id":"jujak","name":"아기 주작"},{"id":"cheonma","name":"천마"},{"id":"imugi","name":"이무기"},{"id":"gumiho","name":"구미호"},{"id":"baektaek","name":" …(길어서 생략 · 바꿀 칸만 넣으면 돼요)
```

### `CHARMS` — 부적 하나하나
```json
[{"id":"old","name":"낡은 부적"},{"id":"paper","name":"종이 부적"},{"id":"ssuk","name":"쑥 부적"},{"id":"salt","name":"소금 부적"},{"id":"jipsin","name":"짚신 부적"},{"id":"peach","name":"복숭아 부적"},{"id":"cinnabar","name":"경면주사 부적"},{"id":"jujube","name":"대추나무 부적"},{"id":"pat","name":"팥 부적"},{"id":"eom","name":"엄나무 부적"},{"id":"cheoyong","name":"처용 부적"},{"id":"haetae","name":"해태 부적"},{"id":"horangi","name":"호랑이 부적"},{"id":"dak","name":"새벽닭 부적"},{"id":"bangsang","name":"방상씨 부적"},{"id":"samjae","name":"삼재 부적"},{"id":"byeoksa","name":"벽사 부적"},{"id":"yongwang","name":"용왕 부적"},{"id":"sansin","name":"산신 부적"},{"id":"sain","name":"사인검 부적"},{"id":"chilseong","name":"칠성 부적"},{"id":"sipjang","name":"십장생 부적"},{"id":"yeomra","name":"염라 친필 부적"},{"id":"myeongbu","name":"명부 조각"},{"id":"cheonha","name":"천하대장군 부적"},{"id":"jiha","name":"지하여장군 부적"}]
```

### `WINTER` — 겨울 이벤트
```json
{"id":"w26","start":1796223600000,"end":1798729200000,"per":1800,"max":40,"goals":[{"n":20,"id":"ev_patjuk"},{"n":40,"id":"seollok"}],"shop":{"jade":80,"day":2},"items":{"antler":{"name":"사슴뿔 머리띠"},"rscarf":{"name":"저승사자 목도리"}},"attGoals":[{"n":14,"id":"antler"},{"n":28,"id":"rscarf"}],"gift":{"mul":1.1,"dur":1800000,"cd":3600000},"T":{"name":"동짓날 팥죽"}}
```

### `NEWYEAR` — 설날 이벤트
```json
{"id":"n27","start":1798729200000,"end":1801407600000,"per":1800,"max":40,"goals":[{"n":20,"id":"ev_bokgeori"},{"n":40,"id":"jeongmi"}],"shop":{"jade":80,"day":2},"items":{"bokbag":{"name":"복주머니"},"bujeok":{"name":"부적 날리기","trail":1}},"attGoals":[{"n":14,"id":"bokbag"},{"n":28,"id":"bujeok"}],"gift":{"mul":1.1,"dur":1800000,"cd":3600000},"T":{"name":"정미년 복주머니"}}
```

### `LATE` — 후반 계급 추가 배수
```json
[1,1,1.15,1.3,1.45,1.6]
```

### `PERKS` — 윤회 특성 (max: 최대 레벨)
```json
[{"id":"value","name":"혼불의 축복","max":5},{"id":"minion","name":"졸개의 충성","max":3},{"id":"ledger","name":"두꺼운 장부","max":4},{"id":"fast","name":"빠른 승진길","max":2}]
```

### `MINION_CAP_JADE` — 졸개 한도를 옥으로 늘리는 값
```json
[120,240,360,480]
```

### `TW_SK` — 저승탑 스킬별 cd 쿨타임 · dur 지속 · durs 레벨별 지속 (약점 간파 [1레벨,2레벨,…]) · max — 스킬 설명 글도 같이 바뀜
```json
{"sweep":{"a":1,"base":1,"cd":10},"shield":{"a":1,"base":1,"cd":14,"dur":3},"freeze":{"a":1,"base":1,"cd":18,"dur":2.5},"rapid":{"a":1,"cd":15,"dur":4},"spirit":{"a":1,"cd":20,"dur":8},"chain":{"a":1,"cd":18,"dur":3},"eye":{"a":1,"cd":16,"dur":1,"durs":[1,1,2,2,2]},"bomb":{"a":1,"cd":14},"p_tap":{"max":5},"p_auto":{"max":5},"p_boss":{"max":5},"p_time":{"max":4},"p_tough":{"max":3},"p_imp":{"max":3},"p_weak":{"max":4},"p_cd":{"max":4}}
```

### `DOC_SEC` — 결재 1건 = 계급별 몇 초치 혼
```json
[21,35,53,77,105,133,168,210,252]
```

### `JUDGE_SEC` — 심판 1건 = 계급별 몇 초치 혼
```json
[10,18,28,42,56,74,95,116,140]
```

### `SLOT_JADE` — 파견 칸 늘리는 옥
```json
[200,400]
```

### `PROP` — 맵 소품 보상
```json
{"tree":{"cd":900,"name":"나무"},"jars":{"cd":1800,"name":"항아리"},"jangseung":{"cd":14400,"name":"장승"},"cairn":{"cd":21600,"name":"돌탑"},"statue":{"cd":7200,"name":"망각의 석상"},"lamp":{"cd":3600,"name":"석등"},"cauldron":{"cd":3600,"name":"가마솥"},"boat":{"cd":3600,"name":"빈 나룻배"}}
```

### `TOWER_SEC` — 저승탑 층 종류별 제한 시간(초) — 탑 안내 문구도 같이 바뀜
```json
{"fight":20,"elite":25,"boss":30,"dodge":12,"loot":15}
```

### `TWX` — 저승탑 스킬 숫자 (sweepX 낫 배수 · bombX 폭탄 배수 · lvDmg 레벨당 피해 · shieldTap/freezeDmg/chainDmg 추가 피해 · rapidHits 연속 베기 타수 · spiritX/spiritLv 혼불 · eyeX 약점 간파 추가 배수 · eyeLv 약점 간파 레벨당 추가 배수 · weakX 약점 기본 배수 · p* 강화 1단계당 · hitPen 피격 감소 초 · pow 옥 피해 증가 · reviveBoss 보스 층 이어하기 시간 비율 · cdLv/sweepCdLv 레벨당 쿨타임 감소 · durLv 레벨당 시간) — 스킬 설명 · 탑 안내 글도 같이 바뀜
```json
{"sweepX":6,"bombX":10,"lvDmg":0.3,"shieldTap":0.5,"freezeDmg":0.5,"chainDmg":0.3,"rapidHits":2,"spiritX":3,"spiritLv":0.5,"eyeX":0.1,"eyeLv":0.1,"weakX":2,"pTap":0.12,"pAuto":0.15,"pBoss":0.15,"pTime":1.5,"pTough":0.3,"pImp":0.4,"pWeak":1,"pCd":0.06,"hitPen":1.5,"pow":0.3,"reviveBoss":0.2,"cdLv":1,"sweepCdLv":0.8,"durLv":{"shield":0.5,"freeze":0.4,"rapid":0.6,"chain":0.5,"eye":0}}
```

### `TG` — 접속 선물 (jade 옥 · tickets 소환권 · mins 혼 몇 분치)
```json
{"jade":30,"mins":30,"tickets":1}
```

### `PET_FUSE_UP` — 영물 합성 시 윗등급 확률
```json
{"C":0.12,"B":0.08,"A":0.04,"S":0.02,"SS":0.005}
```

### `CHARM_FUSE_UP` — 부적 합성 시 윗등급 확률
```json
{"C":0.12,"B":0.08,"A":0.04,"S":0.02,"SS":0.005}
```
