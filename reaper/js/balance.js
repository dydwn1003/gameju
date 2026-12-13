// ===== 밸런스 원격 조정 =====
// 서버의 config/balance 문서(SQL: select set_balance('{...}'))에 적은 값으로 아래 기본값을 덮어써요.
// 앱을 켤 때 · 다시 열 때 · 10분마다 받아 오고, 받은 값은 기기에 기억해서 서버에 못 닿아도 그대로 써요.
// 문서에서 키를 지우면(reset_balance) 원래 기본값으로 돌아와요.
var BAL = {
  soulMul: 0.7,        // 혼 1개의 기본 가치 (전체 혼 수확량)
  rankCostFrom: 2,     // 이 환부터 계급 수련 비용 배수(rankCost) 적용
  towerHpMul: 1,       // 저승탑 적 체력 전체 배율
  fishN: 5,           // 낚시: 하루에 던질 수 있는 횟수
  fishAd: 2,          // 낚시: 광고 보고 더 던지기 (하루)
  fishNew: 5,         // 낚시: 처음 잡은 물고기 옥
  fishTr: 0.07,
  fishBtn: 1,         // 옆 버튼에 낚시 버튼 (누르면 낚시꾼 창 · 오늘 던질 횟수가 남았거나 전설 출몰 중이면 빨간 점): 1 켬 · 0 끔
  fishEvStart: 1080,  // 전설 출몰 시작: 한국 시간 자정부터 몇 분째 (1080 = 18:00) — 서버 docs/fishing_event.sql 의 fish_live 와 같아야 함
  fishEvLen: 300,     // 전설 출몰 길이(분): 300 = 5시간 (18:00~23:00 · 23:01 정산)
  fishEvOn: 0,        // 낚시 경쟁(전설 출몰 18:00~23:00 · 오늘의 낚시왕 · 현상수배 · 금빛 미끼): 1 켬 · 0 끔 — 서버 docs/fishing_event.sql 을 먼저 실행한 뒤 select set_balance('{"fishEvOn": 1}')
  worldPackOn: 0,    // 새 세계 상품은 맵과 별도로 승인 후 활성화
  mapsOn: 0,          // 지역 대개편: 계급 지역(2번째부터)의 지형 · 건물 · NPC 자리 · 원귀 · 백귀야행이 새 디자인 (보이는 것만, 능력치 그대로): 1 켬 · 0 끔
  regMulOn: 1,        // 지역 길 보정(mapsOn): 걷기 어려운 지역은 저승사자 · 졸개가 거두는 혼 1개당 양을 더 줌 (0 끄기 · 터치 · 오프라인은 그대로)
  regMul: {"0-1":1.2,"0-2":1.2,"0-3":1.05,"0-4":1.1,"0-5":1.05,"0-7":1.1,"0-8":1.05,"1-0":1.2,"1-1":1.1,"1-3":1.15,"1-5":1.05,"1-6":1.05,"1-7":1.05,"1-8":1.1,"2-0":1.15,"2-1":1.15,"2-2":1.05,"2-4":1.05,"2-5":1.1,"2-6":1.1,"2-7":1.1,"3-1":1.05,"3-2":1.05,"3-3":1.3,"3-4":1.05,"3-5":1.05,"3-6":1.05,"3-7":1.15,"4-0":1.15,"4-1":1.05,"4-2":1.25,"4-3":1.1,"4-4":1.25,"4-5":1.1,"4-6":1.05,"4-7":1.1,"4-8":1.25,"5-2":1.2,"5-4":1.05,"5-5":1.25,"5-6":1.1,"5-7":1.1,"5-8":1.15},   // 키 '세계-지역' · 없는 지역은 1 (지역마다 걸어서 거둔 양을 재서 맞춘 값)
  mapCap: 1,          // 지나온 지역 다시 가기(mapsOn): 낮은 지역에선 혼 거두기를 그 지역 계급 · 환의 수확량까지만 (1 켬 · 0 끄면 내 수확량 그대로)
  rqJade: 20,         // 지역 의뢰(대개편이 켜졌을 때 · 하루 1번): 옥
  rqHrs: 0.5,         // 지역 의뢰: 혼 몇 시간치
  rdexJade: 20,       // 지역 도감: 한 지역(원귀 · 지역 사람 · 랜드마크)을 다 모으면 옥 (지역마다 계정당 1번)
  rdexHrs: 1,         // 지역 도감 완성: 혼 몇 시간치
  starterOn: 0,      // 신입 차사 패키지 강화 노출: 상점 추천 맨 위 · 처음 상점 열 때 한 번 소개 · 전용 소품(신입 차사 갓등) 포함 · 이미 산 계정은 소품만 자동 지급: 1 켬 · 0 끔
  shopTabs: 0,       // 상점 탭(추천 · 한정 · 패키지 · 옥 · 월정액) + 상품마다 '가치 ○배': 1 켬 · 0 끔(예전 한 줄 목록)
  mapTipsOn: 0,      // 맵 안내 6종(지역 이벤트·특산물·! 사람·지역 도감·지역 이름표·숨은 장소) 첫 만남 안내: 0 끔(머리 위 표시로 충분) · 1 켬
  rsdB: 0.005,        // 지역 혼령(혼령 도감 · mapsOn): 지역 혼 1종을 처음 거둘 때마다 혼 수확 +0.5% (영구 · 지역 53종 다 모으면 +26.5%)
  nqJade: 15,         // 지역 사람 이야기 부탁 (대개편이 켜졌을 때 · 사람마다 계정당 1번): 옥
  nqTk: 1,            // 지역 사람 이야기 부탁: 소환권
  nqDay: 3,           // 지역 사람 하루 부탁: 모든 사람 합쳐 하루 몇 번
  nqDayHrs: 0.25,     // 지역 사람 하루 부탁: 혼 몇 시간치
  rhJade: 10,         // 숨은 장소(대개편 · 지역마다 계정당 1번): 옥
  rhTk: 0,            // 숨은 장소: 소환권
  rhHrs: 1,           // 숨은 장소: 혼 몇 시간치
  revDay: 3,          // 지역 이벤트: 모든 지역 합쳐 하루 몇 번
  revJade: 3,         // 지역 이벤트: 옥
  revHrs: 0.25,       // 지역 이벤트: 혼 몇 시간치
  rspDay: 12,         // 지역 특산물: 하루에 주울 수 있는 개수 (모든 지역 합쳐)
  rspCap: 5,          // 지역 특산물: 지역마다 가방에 둘 수 있는 개수 (다 차면 그 지역엔 안 떨어짐)
  chNeed: 3,          // 이어지는 부탁: 한 단계에 내는 특산물 개수
  chStepJade: 10,     // 이어지는 부탁: 한 단계 옥 (세계 · 단계마다 계정당 1번)
  chJade: 100,        // 이어지는 부탁: 세계 완주 옥 (세계마다 계정당 1번)
  chTk: 3,            // 이어지는 부탁: 세계 완주 소환권
  tgJade: 15,         // 오늘의 목표(대개편): 출석 · 일일 의뢰 · 지역 의뢰 · 지역 사람 부탁 · 원귀 3마리를 다 하면 보너스 상자 (하루 1번) 옥
  tgTk: 1,            // 오늘의 목표 상자: 소환권
  tgHrs: 0.5,         // 오늘의 목표 상자: 혼 몇 시간치
  at7Jade: 50, at7Tk: 3,                // 연속 출석(대개편) 7일째 (28일마다 한 바퀴 · 출석 횟수마다 한 번)
  at14Jade: 100, at14Tk: 5,             // 연속 출석 14일째
  at28Jade: 200, at28Tk: 10, at28Hrs: 2, // 연속 출석 28일째
  raJade: 10,         // 지역 업적: 한 지역 할 일을 다 하면 별 + 옥 (지역마다 계정당 1번) · 세계 별 다 모으면 칭호(혼 수입 +titleBuff)
  raNeed: 3,          // 지역 별 조건: 지역 할 일(도감 · 지역 혼 · 숨은 장소 · 지역 의뢰 · 우두머리) 가운데 몇 개만 하면 별 (할 일이 더 적으면 전부)
  titleOn: 1,         // 세계 칭호 능력치(대개편): 1 켬 · 0 끄면 능력치 없음
  titleBuff: 0.02,    // 가진 칭호 1개마다 혼 수입 +2% (영구 · 오프라인 수입도 같이)
  titleMax: 0.12,     // 칭호 효과 최대 (6개 다 모으면 +12%)
  wkMul: 1.5,         // 이번 주 테마 세계: 그 세계의 지역 의뢰 · 지역 이벤트 보상 배수
  nwP: 0.15,          // 우두머리 원귀: 지역 원귀가 나올 때 우두머리일 확률 (하루 보상 남았을 때만)
  nwDay: 3,           // 우두머리 원귀: 하루 몇 마리까지 (보상 · 출현)
  nwJade: 3,          // 우두머리 원귀: 옥
  nwHrs: 0.1,         // 우두머리 원귀: 혼 몇 시간치
  nwHp: 3,            // 우두머리 원귀: 체력 배수
  cbDays: 3,          // 복귀 선물: 며칠 넘게 안 들어오면
  cbCool: 14,         // 복귀 선물: 며칠에 한 번까지
  cbJade: 50, cbTk: 5, cbHrs: 2,       // 복귀 선물: 옥 · 소환권 · 혼 몇 시간치
  fishDexMul: 0.1,    // 낚시: 물고기 20종을 모두 모으면 혼 수확량 +10% (영구)       // 낚시: 물고기 대신 보물(혼 주머니 · 옥 상자)이 걸릴 확률
  mugHpMul: 1,         // 무간지옥(31~60층, 5환) 적 체력 배율
  nbJade: 15,         // 신입 수련: 할 일 하나마다 옥
  nbMin: 30,          // 신입 수련: 할 일 하나마다 혼 몇 분치 (1일째) · 하루마다 +nbMinStep
  nbMinStep: 10,
  nbTk: 3,             // 하루치를 다 받으면 소환권 (1~6일째)
  nbTk7: 10,
  festSec: 600,       // 입문 축제: 첫 생애 처음 10분(켜 둔 시간) 동안 혼 수확 배수
  festMul: 5,
  festSouls: 300,     // 입문 축제: 시작하자마자 주는 혼 (첫 강화 바로 사기)
  easyLv: [0, 5, 16], // 첫 생애에만: 말단 · 차사 승진 레벨 (원래 20 · 39)
  fwJade: 100,        // 첫 원귀 퇴치 옥
  d2Jade: 300,        // 다음 날 접속 선물 (계정당 1번)
  d2Tk: 10,           // 7일째를 다 받으면 소환권 (+ 소품 「새싹 화분」)
  nbWindow: 14,        // 계정을 만들고 며칠째까지 받을 수 있는지
  twBuffCap: 1.2,     // 산신의 향과 금주의 기운이 같은 피해에 겹칠 때 합친 배수 상한 (둘 중 높은 쪽보다 낮아지지는 않음)
  towerTap: 0.35,      // 저승탑 터치 1번 = 자동 공격 몇 초치
  towerPow: 30,        // 이번 층 피해 +30% (옥)
  towerRespec: 50,     // 스킬 다시 찍기 (옥)
  towerRevive: 100,    // 이어하기 (옥)
  towerRuns: 3,        // 하루 도전 횟수
  towerAd: 1,          // 하루 광고 도전 횟수
  towerJade: 20,       // 보스 처치 보상 옥
  towerTk: 1,          // 보스 처치 보상 소환권
  petPity: 500,        // 영물 SS 확정 횟수
  charmPity: 500,      // 부적 SS 확정 횟수
  MASTERY: 1.01,       // 숙련 1레벨당 혼 가치 배수
  PERK_RESET_JADE: 300, // 윤회 특성 초기화 (옥)
  STONE_EX_JADE: 500,  // 윤회석 교환 (옥)
  STONE_EX_N: 2,       // 윤회석 교환 한 번에 받는 개수
  MINION_RATIO: 0.2,   // 졸개 1명 수확 비율 (저승사자 대비)
  ELITE: 1.75,         // 21명째부터 정예 졸개 배수
  MAIN_PER_LV: 0.18,   // 수련 레벨 1당 저승사자 본인 수확 +
  OFFLINE_RATE: 0.20,  // 자리 비운 동안 받는 비율
  XP_POW: 1.3,         // 업그레이드 경험치 곡선 (클수록 뒤 레벨이 느림)
  DOC_EVERY: 7200000,  // 결재 서류가 올라오는 간격 (밀리초)
  DOCS_JADE_DAY: 5,    // 결재로 받는 옥 하루 한도
  JUDGE_MAX: 5,        // 하루 심판 수
  EXPE_DAY: 3,         // 순찰지마다 하루 파견 횟수
  PET_FUSE_N: 3,       // 영물 합성에 드는 여분 수
  CHARM_FUSE_N: 3,     // 부적 합성에 드는 여분 수
  PARADE_FREE: 5,      // 백귀야행 하루 무료 횟수
  PARADE_BUY: 3,       // 백귀야행 옥으로 더 하는 횟수
  PARADE_JADE: 120,    // 백귀야행 1번 더 (옥)
  FREE_JADE: 20,       // 상점 무료 옥 · 광고 옥 1번에 받는 양
  QUEST_BONUS: 35,     // 일일 의뢰를 모두 끝내면 보너스 옥
  OFFER_S_JADE: 10,    // 산신당 작은 공양 옥
  OFFER_S_N: 3,        // 작은 공양 하루 횟수
  OFFER_B_JADE: 50,    // 큰 공양 옥
  OFFER_B_TK: 1,       // 큰 공양 소환권
  OFFER_B_N: 1,        // 큰 공양 하루 횟수
  JUDGE_BONUS: 15,     // 하루 심판 모두 명판결 보너스 옥
  SKIP_JADE: 20,       // 시간 단축 10분당 옥
  WRAITH_JADE_P: 0.25, // 원귀 퇴치 때 옥이 나올 확률
  WRAITH_JADE_MIN: 2,  // 그때 옥 최소
  WRAITH_JADE_MAX: 7,  // 그때 옥 최대
  VISIT_JADE: 5,       // 이웃 집무실 방문 보상 옥
  VISIT_N: 3,          // 하루 방문 보상 곳 수
  TUT_JADE: 50,        // 튜토리얼 완료 옥
  OTUT_JADE: 30,       // 집무실 안내 완료 옥
  OTUT_TK: 1,          // 집무실 안내 완료 소환권
  AD_BOOST_MIN: 10,    // 광고 1번 = 2배 부적 몇 분
  BOOST_CAP_MIN: 180,  // 2배 부적 최대로 쌓이는 분
  OFF_BASE_H: 4,       // 자리 비움 최대 시간: 기본 (시간)
  OFF_ADD_H: 8,        // 자리 비움 최대 시간: 저승 장부로 더해지는 최대 (시간)
  DECOR_PER: 0.001,    // 집무실 품격 1당 수확량 + (0.001 = 0.1% · 품격 10당 1%)
  DECOR_MAX: 0.3,      // 집무실 품격 수확량 보너스 최대 (0.3 = +30% · 품격 300에서 최대)
  STONE_BASE: 2,       // 윤회석: 이 값 + 지금 환 개수
  // ---------- 팔열지옥 토벌 (raid.js) ----------
  raidOn: 0,           // 토벌 켜기 (0 = 끔)
  raidN: 1,            // 일일 토벌 하루 횟수
  raidAd: 1,           // 광고 보고 추가 토벌 하루 횟수
  raidSec: 45,         // 토벌 전투 시간 (초)
  raidHearts: 3,       // 토벌 목숨 (탄 · 장판에 맞으면 1개씩)
  raidTps: 4,          // 대장 체력: 1초에 이만큼 터치 + 자동 공격으로 raidSec 초 내내 걸리는 양
  raidHpMul: 1.2,      // 대장 체력 배율 (약점 5배 · 칭호 · 화견을 감안해 조금 높게)
  raidTokMin: 2,       // 토벌패 (점수 1점일 때)
  raidTokMax: 6,       // 토벌패 (처치 100점일 때)
  raidSoulMin: 15,     // 혼 몇 분치 (1점)
  raidSoulMax: 30,     // 혼 몇 분치 (100점)
  raidT1: 150, raidT2: 400, raidT3: 900,          // 칭호 가격 (토벌패)
  raidV1: 0.05, raidV2: 0.10, raidV3: 0.15,       // 칭호 혼 수확 +
  raidD2: 0.10, raidD3: 0.20,                     // 칭호 토벌 피해 +
  raidHs3: 0.10,       // 3단계 칭호 업화석 획득 +
  raidPet: 1800,       // 화견 (SSS) 가격
  raidPetDmg: 0.15,    // 화견을 데리고 있으면 토벌 피해 +
  raidTkC: 15, raidTkW: 3,        // 교환: 소환권 1장 가격 · 주간 횟수
  raidBoostC: 20, raidBoostW: 2,  // 교환: 2배 부적 30분
  raidHsC: 10, raidHsN: 3, raidHsW: 3,   // 교환: 업화석 N개
  raidSoulC: 10, raidSoulW: 2,    // 교환: 혼 1시간치
  rbMulStep: 1.5,      // 윤회 1환마다 혼 수확 배수 + (1환 2.5배 · 2환 4배 …)
  lateFrom: 0.35,      // 윤회 후반 비용(LATE)이 붙기 시작하는 강화 진행도
  lateTo: 0.85,        // 윤회 후반 비용(LATE)이 다 붙는 강화 진행도
  PET_AD_DAY: 2,       // 영물 광고 무료 소환 하루 횟수
  CHARM_AD_DAY: 2,     // 부적 광고 무료 소환 하루 횟수
  // ---------- 저승 뒷산 · 팔열지옥 골짜기 (하루 = 한국 시간 0시에 다시 채워짐) ----------
  SPRING_N: 1,         // 약수 하루 횟수
  SPRING_MIN: 30,      // 약수 버프 시간 (분)
  SPRING_PCT: 0.2,     // 약수 버프: 혼 수확 + (0.2 = +20%)
  HERB_N: 3,           // 약초 하루 개수
  HERB_GET: 2,         // 약초 1포기 = 망각초 몇 개 (가끔 연꽃 1개)
  HIDE_N: 5,           // 대숲 숨은 혼 하루 마리 수
  HIDE_MIN: 10,        // 숨은 혼 1마리 = 혼 몇 분치
  HIDE_JADE: 5,        // 숨은 혼을 모두 찾으면 옥
  MED_SEC: 60,         // 폭포 명상에 머무는 시간 (초)
  MED_JADE: 50,        // 명상 보상 옥 (하루 1번)
  RIDDLE_JADE: 8,      // (안 씀 · 예전 정답 옥)
  RIDDLE_OK_MIN: 30,   // 정자 수수께끼 맞히면 혼 몇 분치 (하루 1번)
  RIDDLE_MIN: 10,      // 틀려도 혼 몇 분치
  POT_N: 3,            // 가마솥 젓기 하루 횟수
  POT_CD: 60,          // 가마솥 젓기 한 번 하고 다시 저을 수 있을 때까지 (분)
  POT_SEC: 10,         // 가마솥 젓기 시간 (초)
  POT_TURN: 20,        // 가마솥 한 바퀴 = 혼 몇 초치
  POT_MAX: 30,         // 한 번에 인정하는 바퀴 최대
  POT_TPS: 4,          // 1초에 인정하는 바퀴 최대 (너무 빨리 돌리기 막기)
  CAIRN_N: 1,          // 소원 돌탑 하루 횟수
  CAIRN_MIN: 2,        // 돌 1층 = 혼 몇 분치
  CAIRN_TOP: 12,       // 돌탑 최대 층
  CAIRN_JADE_AT: 7,    // 이 층 이상 쌓으면 옥
  CAIRN_JADE: 3,       // 그때 옥
  MIRROR_N: 1,         // 업경대 하루 횟수
  MIRROR_MIN: 15,      // 업경대 '혼' 결과 = 혼 몇 분치
  MIRROR_STONE: 2,     // 업경대 '업화석' 결과
  MIRROR_BUFF: 15,     // 업경대 '버프' 결과 = 혼령 출현 버프 몇 분
  KARMA_N: 3,          // 업보 원귀 하루 마리 수
  KARMA_HP: 20,        // 업보 원귀 체력 = 원귀 퇴치 화력 몇 초치
  KARMA_STONE: 2,      // 업보 원귀 1마리 = 업화석
  KARMA_MIN: 10,       // 업보 원귀 1마리 = 혼 몇 분치
  FREE_N: 2,           // 갇힌 영혼 구출 하루 명 수
  FREE_STONE: 1,       // 구출 1명 = 업화석
  EX_TK: 3,            // 지옥 상인: 소환권 1장 = 업화석
  EX_TK_DAY: 1,        // 소환권 교환 하루 횟수
  EX_SOUL: 3,          // 지옥 상인: 혼 (EX_SOUL_MIN 분치) = 업화석
  EX_SOUL_MIN: 60,     // 혼 교환 1번 = 혼 몇 분치
  EX_SOUL_DAY: 1,      // 혼 교환 하루 횟수
  EX_JADE: 3,          // 지옥 상인: 옥 EX_JADE_N 개 = 업화석
  EX_JADE_N: 50,       // 옥 교환 1번 = 옥 몇 개
  EX_JADE_DAY: 1,      // 옥 교환 하루 횟수
  EX_POT: 12,          // 소품 '작은 지옥 가마솥' = 업화석
  EX_SKULL: 8,         // 소품 '해골 촛대' = 업화석
};
BAL.TOWER_SEC = { fight: 20, elite: 25, boss: 30, dodge: 12, loot: 15 };
// 저승탑 스킬 숫자 (스킬 설명 · 탑 안내 문구도 이 값으로 만들어져요)
BAL.TWX = {
  sweepX: 6, bombX: 10, lvDmg: 0.3,        // 낫 휘두르기 · 혼 폭탄 터치 배수, 레벨당 피해 +
  shieldTap: 0.5, freezeDmg: 0.5, chainDmg: 0.3,   // 결계 안 터치 + · 멈춘 적 피해 + · 사슬 받는 피해 +
  rapidHits: 2, spiritX: 3, spiritLv: 0.5, // 연속 베기 타수 · 혼불 자동 공격 배수 · 레벨당 +
  eyeX: 2, weakX: 5,                       // 약점 간파 추가 배수 · 약점 부적 기본 배수
  pTap: 0.12, pAuto: 0.15, pBoss: 0.15, pTime: 1.5, pTough: 0.3, pImp: 0.4, pWeak: 1, pCd: 0.06,   // 강화(패시브) 1단계당
  hitPen: 1.5, pow: 0.3, reviveBoss: 0.2,  // 탄 맞으면 깎이는 초 · 옥 피해 증가 · 보스 층 이어하기 시간 비율
  cdLv: 1, sweepCdLv: 0.8,                 // 레벨당 쿨타임 감소 (낫 휘두르기는 따로)
  durLv: { shield: 0.5, freeze: 0.4, rapid: 0.6, chain: 0.5, eye: 1 },   // 레벨당 시간 +
};   // 저승탑 층 종류별 제한 시간(초)
const Remote = (() => {
  const KEY = 'reaper_bal';
  const BASE = Object.assign({}, BAL); delete BASE.TOWER_SEC; delete BASE.TWX; const extra = { TOWER_SEC: BAL.TOWER_SEC, TWX: BAL.TWX };   // 표는 extra/refs 로
  let orig = null, sig = '';
  const num = v => typeof v === 'number' && isFinite(v) && v >= 0;
  // 표 · 목록 (각 파일에 있는 객체를 그 자리에서 바꿔요)
  const refs = () => {
    const G = typeof Game !== 'undefined' && Game.BALREF ? Game.BALREF : {}, L = typeof Life !== 'undefined' && Life.BALREF ? Life.BALREF : {};
    return {
      rankCost: typeof RANK_COST_RB !== 'undefined' ? RANK_COST_RB : null,                 // [9] 2환부터 계급별 수련 비용 배수
      towerHard: G.towerHard || null,                                                         // [30] 층마다 체력 배율
      towerBossHp: G.towerBossHp || null,                                                     // {10,20,30} 보스 체력 배율
      champBonus: G.champBonus || null,                                                       // {1,2,3} 주간 1~3위 혼 수확량
      ranks: typeof RANKS !== 'undefined' ? RANKS : null,                                    // [{mult, lv}] 계급 수확량 배수 · 필요 레벨
      upgrades: typeof UPGRADES !== 'undefined' ? UPGRADES : null,                            // [{base, grow, cap, grow2, max}]
      petGrades: typeof PET_GRADES !== 'undefined' ? PET_GRADES : null,                       // {C..SSSS: {rate, total}}
      charmGrades: typeof CHARM_GRADES !== 'undefined' ? CHARM_GRADES : null,                 // {C..SSSS: {rate, tw, sp}}
      petCost: typeof PULL_COST !== 'undefined' ? PULL_COST : null,                           // {1, 10} 옥
      charmCost: typeof CHARM_COST !== 'undefined' ? CHARM_COST : null,                       // {1, 10} 옥
      // ── 이름 그대로 쓰는 표 (게임 파일의 표 이름) ──
      TIER_MULT: typeof TIER_MULT !== 'undefined' ? TIER_MULT : null,                         // 혼 등급별 가치 [떠도는 · 맑은 · 황금 · 원한]
      ATTEND: typeof ATTEND !== 'undefined' ? ATTEND : null,                                  // 출석 7일 옥
      AD_LIMIT: typeof AD_LIMIT !== 'undefined' ? AD_LIMIT : null,                            // 광고 하루 횟수
      JADE_SHOP: typeof JADE_SHOP !== 'undefined' ? JADE_SHOP : null,                         // 옥 상점 (옥으로 사는 것)
      FLOWERS: typeof FLOWERS !== 'undefined' ? FLOWERS : null,                               // 꽃밭
      RECIPES: typeof RECIPES !== 'undefined' ? RECIPES : null,                               // 탕약
      EXPEDITIONS: typeof EXPEDITIONS !== 'undefined' ? EXPEDITIONS : null,                   // 파견
      SPECIALS: typeof SPECIALS !== 'undefined' ? SPECIALS : null,                            // 특별 혼령
      PLOT_COST: typeof PLOT_COST !== 'undefined' ? PLOT_COST : null,                         // 밭 여는 옥
      QUEST_POOL: typeof QUEST_POOL !== 'undefined' ? QUEST_POOL : null,                      // 일일 의뢰
      MERCHANT_POOL: typeof MERCHANT_POOL !== 'undefined' ? MERCHANT_POOL : null,             // 도깨비 상인
      FORTUNES: typeof FORTUNES !== 'undefined' ? FORTUNES : null,                            // 오늘의 운세 (p 확률 · mul 배수 · min 분 · jade)
      DECOR: typeof DECOR !== 'undefined' ? DECOR : null,                                     // 꾸미기 소품 (가격 등)
      DECOR_PACKS: typeof DECOR_PACKS !== 'undefined' ? DECOR_PACKS : null,                   // 꾸미기 묶음
      PETS: typeof PETS !== 'undefined' ? PETS : null,                                        // 영물 하나하나
      CHARMS: typeof CHARMS !== 'undefined' ? CHARMS : null,                                  // 부적 하나하나
      WINTER: typeof WINTER !== 'undefined' ? WINTER : null,                                  // 겨울 이벤트
      NEWYEAR: typeof NEWYEAR !== 'undefined' ? NEWYEAR : null,                               // 설날 이벤트
      PASS: G.PASS || null, PASS_T: G.PASS_T || null, MONTH: G.MONTH || null,          // 시즌 패스 점수 · 보상표 · 월급 봉투 (서버 SQL 도 같은 값을 읽음)
      LATE: G.LATE || null, PERKS: G.PERKS || null, MINION_CAP_JADE: G.MINION_CAP_JADE || null, TW_SK: G.TW_SK || null,
      DOC_SEC: L.DOC_SEC || null, JUDGE_SEC: L.JUDGE_SEC || null, SLOT_JADE: L.SLOT_JADE || null, PROP: L.PROP || null,
      TOWER_SEC: extra.TOWER_SEC, TWX: extra.TWX, TG: extra.TG || null,
      PET_FUSE_UP: typeof Pets !== 'undefined' ? Pets.FUSE_UP : null, CHARM_FUSE_UP: typeof Charms !== 'undefined' ? Charms.FUSE_UP : null,
    };
  };
  const clone = o => JSON.parse(JSON.stringify(o));   // (getter 글자는 값으로 복사돼도 되돌릴 땐 숫자만 씀)
  // 숫자만 덮어쓰기 (모양이 다른 값은 무시)
  function overlay(dst, src, path) {
    if (!dst || src == null || typeof src !== 'object') return;
    if (path === 'upgrades') { for (const k in src) { const t = dst.find(u => u.id === k); if (t) overlay(t, src[k], null); } return; }
    if (Array.isArray(dst)) {
      if (Array.isArray(src)) { src.forEach((v, i) => { if (i < dst.length && num(v) && typeof dst[i] === 'number') dst[i] = v; }); return; }
      for (const k in src) { let i = +k; if (!(Number.isInteger(i) && i >= 0 && i < dst.length)) i = dst.findIndex(x => x && typeof x === 'object' && x.id === k); if (i >= 0 && i < dst.length) { if (dst[i] && typeof dst[i] === 'object') overlay(dst[i], src[k]); else if (num(src[k])) dst[i] = src[k]; } }
      return;
    }
    for (const k in src) {
      if (!(k in dst)) continue;
      const cur = dst[k];
      if (cur && typeof cur === 'object') overlay(cur, src[k], null);
      else if (num(src[k]) && typeof cur === 'number') dst[k] = src[k];
    }
  }
  function back(dst, o) { if (!dst || o == null) return; for (const k in o) { const v = o[k]; if (v && typeof v === 'object') back(dst[k], v); else if (typeof v === 'number') { try { dst[k] = v; } catch (e) {} } } }
  function restore(R) { for (const k in orig) back(R[k], orig[k]); }
  function apply(cfg) {
    const R = refs();
    if (!orig) { orig = {}; for (const k in R) if (R[k]) orig[k] = clone(R[k]); }
    restore(R); Object.assign(BAL, BASE);
    if (cfg && typeof cfg === 'object') {
      for (const k in BASE) if (num(cfg[k])) BAL[k] = cfg[k];
      for (const k in R) if (cfg[k] != null && R[k]) overlay(R[k], cfg[k], k);
    }
    // 주간 순위 보상 {top:[[옥,소환권]×3], rest:[옥,소환권], join:[옥,소환권]} — 서버 weekly_close 도 같은 값을 읽어요
    const W = cfg && cfg.weekReward, ok2 = a => Array.isArray(a) && a.length === 2 && a.every(num);
    BAL.weekReward = W && Array.isArray(W.top) && W.top.length === 3 && W.top.every(ok2) && ok2(W.rest) && ok2(W.join) ? W : null;
    // 환별 계급 수련 비용 배수 {"4":[9계급], "5":[…]} — 적은 환에만 적용 (적은 가장 높은 환보다 위인 환은 그 값), 나머지 환은 rankCost 기본 규칙
    const RC = cfg && cfg.rbRankCost; BAL.rbRankCost = null;
    if (RC && typeof RC === 'object' && !Array.isArray(RC)) { const o = {}; for (const k in RC) { const i = +k, a = RC[k]; if (Number.isInteger(i) && i >= 0 && Array.isArray(a) && a.length === 9 && a.every(v => num(v) && v > 0)) o[i] = a; } if (Object.keys(o).length) BAL.rbRankCost = o; }
    if (typeof SOUL_MUL !== 'undefined') SOUL_MUL = BAL.soulMul;
  }
  let cur = null;
  function boot() { try { cur = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { cur = null; } apply(cur); sig = JSON.stringify(cur); }
  // 서버에서 받아 오기 → 바뀌었으면 true
  async function load() {
    if (typeof Cloud === 'undefined' || !Cloud.ready()) return false;
    let d = null; try { const doc = await Cloud.db.doc('config/balance').get(); d = doc.exists ? (doc.data() || {}) : {}; } catch (e) { return false; }
    const s = JSON.stringify(d); if (s === sig) return false;
    sig = s; cur = d; try { localStorage.setItem(KEY, s); } catch (e) {}
    apply(d); return true;
  }
  // 지금 기본값 전부 (숫자만 · SQL 안내서용)
  function defaults() { const R = refs(), o = Object.assign({}, BASE); const strip = v => Array.isArray(v) ? v.map(strip) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, (k === 'id' || k === 'name') && typeof x === 'string' ? x : strip(x)]).filter(([, x]) => x !== undefined && !(x && typeof x === 'object' && !Object.keys(x).length))) : typeof v === 'number' ? v : (v === undefined ? undefined : undefined); for (const k in R) if (R[k]) o[k] = strip(orig && orig[k] ? orig[k] : R[k]); return o; }
  // 다른 파일 안쪽 표 등록 (예: 접속 선물)
  const addRef = (name, obj) => { extra[name] = obj; };
  return { boot, load, apply, defaults, addRef, current: () => cur };
})();
