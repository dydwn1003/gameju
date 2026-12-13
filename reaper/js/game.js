// 하루 기준: 한국 시간 자정(00:00 KST)에 출석 · 의뢰 · 광고 횟수 등이 초기화
const kstDay = (t = Date.now()) => new Date(t + 9 * 3600e3).toISOString().slice(0, 10);
// ===== 저승사자 키우기: 상태 · 경제 · 저장 · 오프라인 보상 =====
// lv: 승진할 수 있는 전체 레벨(업그레이드 레벨 합 + 1, 최대 99), hp: (예전 승진 시험용, 지금은 쓰지 않음)
// 기준: 버프를 다 쓰는 플레이어(2배 부적 · 탕약 · 영물 · 꾸미기 · 도감 · 결재 · 파견 · 심판, 하루 4번 접속)가
//       3분 · 20분 · 1시간 · 2일 · 4일 · 10일 · 17일 · 27일에 승진, 염라대왕 = 레벨 99 = 모든 업그레이드 최대 (만렙)
//       하루 6시간 넘게 몰아서 해도 3계급 이후는 거의 같은 일정 (sim_binge)
// mult: 계급별 수확 배수 (승진할 때마다 약 2.2배)
const RANKS = [
  { name: '수습 차사', mult: 1, lv: 0, hp: 0, region: 0 },
  { name: '말단 차사', mult: 2.5, lv: 20, hp: 1.85e04, region: 1 },
  { name: '차사', mult: 6, lv: 39, hp: 4.37e06, region: 2 },
  { name: '선임 차사', mult: 14, lv: 60, hp: 4.66e08, region: 3 },
  { name: '차사장', mult: 32, lv: 69, hp: 7.23e11, region: 4 },
  { name: '판관', mult: 72, lv: 83, hp: 1.29e13, region: 5 },
  { name: '명부 판관', mult: 160, lv: 89, hp: 2.27e14, region: 6 },
  { name: '시왕', mult: 360, lv: 96, hp: 2.58e15, region: 7 },
  { name: '염라대왕', mult: 800, lv: 99, hp: 2.80e16, region: 8 },
];
// 강화(구매)할 때마다 능력치가 오르고 경험치 1. 경험치가 차면 업그레이드 레벨 ↑ (lmax 까지).
// 업그레이드 레벨 합 + 1 = 전체 레벨 (만렙 99 = 모든 업그레이드 최대 = 염라대왕). sq: 비용 증가율이 강화할수록 조금씩 줄어듦
// xtop [k0, 끝]: k0 레벨 다음부터 최대 레벨까지 필요한 강화 수를 줄임 (전체 레벨 94→99 구간 = 명부 필력 25→30). 강화는 max 까지 계속 가능
var XTOP_PEN = 1650;
const UPGRADES = [
  { id: 'pen', name: '명부 필력', icon: 'pen', desc: '혼 1개당 수확량 (119번 강화마다 ×2)', base: 8, grow: 1.04, sq: -0.905e-5, pa: 0.7, pb: 22, pd: 119, max: 1699, lmax: 30, xtop: [25, XTOP_PEN] },
  { id: 'step', name: '축지법', icon: 'step', desc: '저승사자 걸음 속도', base: 30, grow: 1.149, cap: 60, grow2: 1.15, max: 200, lmax: 10 },
  { id: 'call', name: '혼불 부르기', icon: 'call', desc: '혼령이 나타나는 속도', base: 40, grow: 1.166, cap: 70, grow2: 1.15, max: 200, lmax: 10 },
  { id: 'hand', name: '거둠의 손길', icon: 'hand', desc: '거두는 시간 단축 · 주변 혼령 함께 거두기', base: 40, grow: 1.158, cap: 60, grow2: 1.15, max: 200, lmax: 10 },
  { id: 'luck', name: '귀한 인연', icon: 'luck', desc: '귀한 혼령 출현 확률', base: 750, grow: 1.245, cap: 50, grow2: 1.15, max: 200, lmax: 10 },
  { id: 'minion', name: '졸개 차사 고용', icon: 'minion', desc: '자동으로 혼을 거두는 부하', base: 360, grow: 2.1, cap: 20, grow2: 1.4, max: 40, xmax: 20, lmax: 4 },
  { id: 'drill', name: '졸개 훈련', icon: 'drill', desc: '졸개 걸음·수확 효율 (100%면 졸개 5명 = 저승사자 1명)', base: 900, grow: 1.08, max: 420, lmax: 18 },
  { id: 'ledger', name: '저승 장부', icon: 'ledger', desc: '자리 비운 동안 쌓이는 최대 시간', base: 1200, grow: 1.55, cap: 20, grow2: 1.34, max: 40, lmax: 6 },
];
const TIER_MULT = [1, 3, 10, 30];
var RANK_COST_RB = [1, 1, 1, 1, 1.5, 1.5, 1.5, 1.5, 1.5]; // 계급별 수련 비용 배수 (0 수습 … 8 염라대왕) · 2환부터만 (0~1환은 배수 없음)
var SOUL_MUL = 0.7; // 혼 1개의 기본 가치 배율 (전체 혼 양 조절) — 실제 값은 BAL.soulMul (서버로 조정)
const TIER_NAME = ['떠도는 혼', '맑은 혼', '황금 혼', '원한 서린 혼'];
const SHOP_IAP = [
  { id: 'jade100', name: '옥 100개', price: '₩1,200', jade: 100, icon: 'jade', desc: '옥 100개를 보석함에 바로 넣어 드려요 · 영물 소환 · 부적 · 소품에 써요' },
  { id: 'jade550', name: '옥 550개', price: '₩5,900', jade: 550, icon: 'jade', tag: '+10%', desc: '옥 550개를 바로 받아요 · 같은 돈으로 옥 100개를 살 때보다 10% 더 많아요' },
  { id: 'jade1200', name: '옥 1,200개', price: '₩12,000', jade: 1200, icon: 'jade', tag: '+20%', desc: '옥 1,200개를 바로 받아요 · 같은 돈으로 옥 100개를 살 때보다 20% 더 많아요' },
  { id: 'starter', name: '신입 차사 패키지', price: '₩1,200', once: true, jade: 200, minion: 2, hours: 2, boost: 30, icon: 'starter', desc: '옥 200 + 졸개 2명 즉시 고용 · 2시간치 혼 + 2배 부적 30분 · 막 시작한 차사에게 딱 맞는 첫 선물', tag: '1회 한정' },
  { id: 'promo', name: '승진 응원 패키지', price: '₩3,300', daily: 1, jade: 300, hours: 4, boost: 60, icon: 'promo', desc: '옥 300 + 4시간치 혼 + 2배 부적 60분', tag: '추천' },
  { id: 'monthly', name: '저승 월급 봉투', price: '₩5,900', month: 30, jade: 300, mJade: 100, icon: 'mpass', desc: '바로 옥 + 30일 동안 매일 옥을 받아요', tag: '30일' },   // jade · mJade 는 config/balance 의 MONTH 로 바꿀 수 있음 (서버도 같은 값)
  // 승진 기념 패키지: 이번 생(환)에서 그 계급에 오르면 열리고, 환마다 한 번씩 살 수 있음 (혼은 산 순간의 수확량 기준)
  { id: 'rank4', name: '차사장 승진 기념 패키지', price: '₩3,900', perLife: true, rankReq: 4, jade: 200, hours: 2, tickets: 10, icon: 'rp4', desc: '옥 200 + 2시간치 혼 + 소환권 10장', tag: '환마다 1회' },
  { id: 'rank5', name: '판관 승진 기념 패키지', price: '₩5,900', perLife: true, rankReq: 5, jade: 300, hours: 3, tickets: 20, icon: 'rp5', desc: '옥 300 + 3시간치 혼 + 소환권 20장', tag: '환마다 1회' },
  { id: 'rank6', name: '명부 판관 승진 기념 패키지', price: '₩7,900', perLife: true, rankReq: 6, jade: 400, hours: 4, tickets: 25, icon: 'rp6', desc: '옥 400 + 4시간치 혼 + 소환권 25장', tag: '환마다 1회' },
  { id: 'rank7', name: '시왕 승진 기념 패키지', price: '₩9,900', perLife: true, rankReq: 7, jade: 500, hours: 4, tickets: 30, icon: 'rp7', desc: '옥 500 + 4시간치 혼 + 소환권 30장', tag: '환마다 1회' },
  // 레벨업 한정 패키지: 이번 생에서 Lv.38 · 59 · 68 · 82 · 88 · 95 에 처음 오르면 30분 동안만 열림 (상점 목록엔 안 나옴 · 환생하면 다시)
  { id: 'lvp1', name: '레벨업 축하 패키지', price: '₩2,900', lvPack: 1, jade: 300, tickets: 10, hours: 1, boost: 30, icon: 'lvp', desc: '옥 300 + 소환권 10장 + 1시간치 혼 + 2배 부적 30분', tag: '30분 한정' },
  { id: 'lvp2', name: '레벨업 특별 패키지', price: '₩4,900', lvPack: 2, jade: 500, tickets: 20, hours: 3, icon: 'lvp', desc: '옥 500 + 소환권 20장 + 3시간치 혼', tag: '30분 한정' },
  { id: 'lvp3', name: '레벨업 황금 패키지', price: '₩7,900', lvPack: 3, jade: 800, tickets: 30, hours: 4, boost: 60, icon: 'lvp', desc: '옥 800 + 소환권 30장 + 4시간치 혼 + 2배 부적 60분', tag: '30분 한정' },
  // 새 세계 도착 패키지 (BAL.mapsOn): 환생으로 1~5환 세계에 처음 들어가면 24시간 동안만 열림 · 세계마다 계정당 한 번 (환생해도 다시 안 열림) · 세계 소품(품격 0) 포함
  { id: 'wp1', name: '삼도천 도착 패키지', price: '₩3,900', wPack: 1, jade: 400, tickets: 15, hours: 2, decor: 'wp_boat', icon: 'wpack', desc: '옥 400 + 소환권 15장 + 2시간치 혼 + 삼도천 등불 배 소품', tag: '24시간 한정' },
  { id: 'wp2', name: '황천 숲 도착 패키지', price: '₩4,900', wPack: 2, jade: 500, tickets: 20, hours: 3, decor: 'wp_foxlamp', icon: 'wpack', desc: '옥 500 + 소환권 20장 + 3시간치 혼 + 황천 숲 여우불 등롱 소품', tag: '24시간 한정' },
  { id: 'wp3', name: '염라전 도착 패키지', price: '₩5,900', wPack: 3, jade: 600, tickets: 25, hours: 4, decor: 'wp_mirror', icon: 'wpack', desc: '옥 600 + 소환권 25장 + 4시간치 혼 + 염라전 업경대 미니 소품', tag: '24시간 한정' },
  { id: 'wp4', name: '나락 도착 패키지', price: '₩7,900', wPack: 4, jade: 800, tickets: 30, hours: 6, decor: 'wp_brazier', icon: 'wpack', desc: '옥 800 + 소환권 30장 + 6시간치 혼 + 나락 화로 소품', tag: '24시간 한정' },
  { id: 'wp5', name: '윤회의 바다 도착 패키지', price: '₩9,900', wPack: 5, jade: 1000, tickets: 40, hours: 8, decor: 'wp_shell', icon: 'wpack', desc: '옥 1,000 + 소환권 40장 + 8시간치 혼 + 윤회의 바다 소라 등대 소품', tag: '24시간 한정' },
  { id: 'spass', name: '저승 시즌 패스', price: '₩14,900', pass: true, icon: 'spass', desc: '매월 새 시즌 · 유료 보상을 모두 열어요', tag: '이번 달' },
  { id: 'perm2', name: '염라의 인장', price: '₩9,900', seal: 7, icon: 'seal', desc: '7일 동안 모든 혼 수확 2배 (다시 사면 7일 연장)', tag: '7일' },
  // 낚시 경쟁(전설 출몰): 금빛 미끼는 서버가 결제 기록으로 세어 줌 (게임 저장에 넣지 않음 → 복원 · 재설치해도 두 번 지급 안 됨) · BAL.fishEvOn 일 때만 보임
  { id: 'fbait10', name: '금빛 미끼 한 줌', price: '₩1,200', fev: true, bait: 10, icon: 'ybait', desc: '금빛 미끼 10개 · 전설 출몰에서 이무기 확률 3배 · 좋은 물고기가 더 잘 잡혀요' },
  { id: 'fbait33', name: '금빛 미끼 꾸러미', price: '₩3,300', fev: true, bait: 33, icon: 'ybait', tag: '+20%', desc: '금빛 미끼 33개 · 같은 돈으로 한 줌을 살 때보다 20% 더 많아요' },
  { id: 'fbait75', name: '금빛 미끼 상자', price: '₩6,900', fev: true, bait: 75, icon: 'ybait', tag: '+30%', desc: '금빛 미끼 75개 · 같은 돈으로 한 줌을 살 때보다 30% 더 많아요' },
  { id: 'fpass', name: '낚시왕 월정액', price: '₩8,900', fev: true, fpass: 30, bait: 10, dBait: 5, icon: 'fpass', tag: '30일', desc: '바로 금빛 미끼 10개 + 30일 동안 매일 5개 · 현상금 옥 1.5배' },
  { id: 'noads', name: '광고 제거', price: '₩6,900', once: true, noAds: true, icon: 'noads', desc: '광고 없이 광고 보상을 바로 받아요 · 2배 부적 · 무료 옥 · 시간 단축 모두' },
];
// 저승 시즌 패스: 한 달(한국 시간 달력 기준) 한 시즌 · 30단계 · 단계마다 점수 800 (열심히 하면 약 10일)
// 점수: 출석 300 · 일일 의뢰 1개 200 · 의뢰 모두 끝내기 400 · 원귀 1마리 10(하루 30마리까지) · 저승탑 1층 10
//       백귀야행 1번 50 · 소환 1회 1 (소환권 · 옥 · 광고, 한도 없음) · 접속 선물 50
// 보상(옥 · 소환권)은 서버(pass_claim)가 같은 표로 확인하고 내줌 → docs/season_pass.sql 의 pass_rew 와 꼭 같게
const PASS = { LV: 30, XP: 800, SRC: { attend: 300, quest: 200, qbonus: 400, wraith: 10, tower: 10, parade: 50, tgift: 50, pull: 1 }, WRAITH_DAY: 30, END_LOCK: 3 };
const PASS_HOURS = { 1: 1, 5: 2, 10: 2, 15: 2, 18: 2, 20: 2, 23: 2, 25: 2, 28: 2, 30: 4 };   // 유료 혼(시간치)이 나오는 단계
// 보상표: PASS_T.f[단계] (무료) · PASS_T.p[단계] (유료) = { jade, tk, hours, boost } — 0번은 안 씀
// 서버 config/balance 의 PASS_T 로 바꿀 수 있음 (서버 pass_rew 도 같은 값을 읽어서 옥 · 소환권을 내줌)
const PASS_T = { f: [null], p: [null] };
for (let lv = 1; lv <= 30; lv++) {
  PASS_T.f.push({ jade: lv % 5 === 0 ? 50 : lv % 2 ? 10 : 0, tk: lv % 5 !== 0 && lv % 2 === 0 ? 1 : 0, hours: 0, boost: 0 });
  PASS_T.p.push({ jade: 100 + (lv === 30 ? 1000 : 0), tk: [5, 15, 25].includes(lv) ? 5 : [10, 20].includes(lv) ? 10 : lv === 30 ? 15 : 0, hours: PASS_HOURS[lv] || 0, boost: [10, 20].includes(lv) ? 60 : 0 });
}
const PASS_REW = (lv, tr) => (PASS_T[tr] || [])[lv] || {};
const passSum = () => PASS_T.p.slice(1).reduce((a, w) => ({ jade: a.jade + w.jade, tk: a.tk + w.tk, hours: a.hours + w.hours, boost: a.boost + w.boost }), { jade: 0, tk: 0, hours: 0, boost: 0 });
const LV_PACK = { 38: 1, 59: 2, 68: 2, 82: 3, 88: 3, 95: 3 }, LV_PACK_MIN = 30;   // 레벨 → 패키지 단계 · 열려 있는 시간(분)
const W_PACK_N = 5, W_PACK_H = 24;   // 새 세계 도착 패키지: 세계 1~5환 · 열려 있는 시간(시간)
const JADE_SHOP = [
  // 시간 두루마리는 하루 2번까지 (한 달 진행 밸런스 보호)
  { id: 'j_time2', name: '시간의 두루마리', cost: 120, prices: [120, 120], day: 2, hours: 1, desc: '1시간치 혼 즉시 획득' },
  { id: 'j_time8', name: '큰 시간의 두루마리', cost: 430, prices: [430, 430], day: 2, hours: 3, desc: '3시간치 혼 즉시 획득' },
  { id: 'j_boost', name: '2배 부적 30분', cost: 240, boost: 30, desc: '30분간 혼 수확 2배' },
  { id: 'j_minion', name: '특급 졸개', cost: 300, minion: 1, desc: '윤회해도 남는 졸개 1명' },
];
const ATTEND = [20, 30, 40, 50, 60, 80, 150];
const AD_LIMIT = { boost: 8, jade: 3, jfree: 2, skip: 12, wraith: 5 }; // skip: 광고로 시간 단축은 하루 12번 (광고 제거 사용자도 같은 횟수) // 하루 횟수 (jfree: 광고 없이 무료로 받는 옥)
// BAL.FREE_JADE: BAL.FREE_JADE (서버로 조정)

const Game = (() => {
  const KEY = 'jeoseung_v1';
  let S = null;
  const fresh = () => ({
    v: 1, kind: null, name: '', souls: 0, jade: 30, total: 0, rank: 0, reborn: 0, upg: {},
    boostUntil: 0, monthUntil: 0, monthGot: '', ads: { day: '', boost: 0, jade: 0 }, perm2: false, noAds: false, bought: {},
    last: Date.now(), created: Date.now(), sound: true, bgm: true, attend: { day: '', streak: 0 }, lastBuy: Date.now(), stuckShown: 0,
    stats: { wraith: 0, tap: 0 },
  });
  const lv = id => S.upg[id] || 0;
  // 숙련: 원래 최대(cap)를 넘긴 레벨은 효과 대신 혼 가치 +1%씩 (걸음 · 부르기 · 손길 · 인연)
  const MASTER = ['step', 'call', 'hand', 'luck'];
  // 숙련 1레벨당 혼 가치 배수: BAL.MASTERY
  const capOf = id => { const U = UPGRADES.find(u => u.id === id); return U.cap || U.max; };
  const lc = id => Math.min(lv(id), capOf(id));
  // 걸음 · 부르기 · 손길 · 인연: 처음 강화는 크게 오르고 갈수록 오르는 폭이 좁아짐 (최대 강화에서 cap/2 효과)
  const FRONT = 4, curve = x => (1 - Math.exp(-FRONT * x)) / (1 - Math.exp(-FRONT));
  const leOf = (id, L) => { const c = capOf(id); return (c / 2) * curve(Math.min(L, c) / c); };
  const le = id => leOf(id, lv(id));
  const over = (id, L = lv(id)) => Math.max(0, L - capOf(id));
  const masteryMul = () => MASTER.reduce((m, id) => m * Math.pow(BAL.MASTERY, over(id)), 1);
  const today = () => kstDay();

  // ---------- 수치 ----------
  const rebornMult = () => 1 + S.reborn * BAL.rbMulStep;
  // ===== 윤회 =====
  // 후반 어려움: 각 수련의 뒤쪽(35%→85% 구간에서 서서히)부터 비용이 (윤회 배수 × LATE[환]) 배가 됨
  // → 초반은 윤회 배수만큼 빠르고, 후반은 첫 생보다 LATE 배 오래 걸림 (1환 1.0 · 2환 1.15 · 3환 1.3 · 4환 1.45 · 5환 이상 1.6)
  const LATE = [1, 1, 1.15, 1.3, 1.45, 1.6];
  const lateOf = rb => LATE[Math.min(rb, LATE.length - 1)];
  const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  function hardMul(id, k) {
    if (!S.reborn) return 1;
    const prog = k / Math.max(1, UPGRADES.find(u => u.id === id).max);
    const late = Math.pow(rebornMult() * lateOf(S.reborn), smooth(BAL.lateFrom, Math.max(BAL.lateFrom + 0.01, BAL.lateTo), prog));
    const fast = S.rank < 2 ? 1 - 0.15 * perkLv('fast') : 1; // 특성: 윤회 직후 첫 두 계급 수련 비용 할인
    return late * fast;
  }
  // 윤회석 · 영구 특성 (윤회할 때마다 윤회석을 받아 영구 능력을 찍음)
  const PERKS = [
    { id: 'value', name: '혼불의 축복', desc: '모든 혼 수확 +10%', max: 5 },
    { id: 'minion', name: '졸개의 충성', desc: '윤회할 때 졸개 2명과 함께 시작', max: 3 },
    { id: 'ledger', name: '두꺼운 장부', desc: '자리 비운 동안 쌓이는 최대 시간 +30분', max: 4 },
    { id: 'fast', name: '빠른 승진길', desc: '윤회 직후 첫 두 계급 동안 수련 비용 -15%', max: 2 },
    { id: 'abyss', name: '무간의 각오', desc: '무간지옥(31층~)에서 주는 피해 +8%', max: 5, rb: 5 },   // 5환 전용
    { id: 'tfire', name: '업화의 손길', desc: '저승탑 · 토벌에서 터치 피해 +4%', max: 3, rb: 5 },
  ];
  const perkLv = id => (S.rbPerk && S.rbPerk[id]) || 0;
  const perkCost = id => 2 * (perkLv(id) + 1); // 1레벨 2개 · 2레벨 4개 · 3레벨 6개 …
  const stoneGain = () => BAL.STONE_BASE + S.reborn; // 이번 윤회로 받는 윤회석 (1환 3개 · 2환 4개 …)
  // 윤회 특성 초기화 (옥 300): 찍은 특성에 쓴 윤회석을 모두 돌려받음 (Lv.L 까지 쓴 돌 = 2+4+…+2L = L(L+1))
  // 특성 초기화 옥: BAL.PERK_RESET_JADE
  const perkSpent = () => PERKS.reduce((a, P) => { const L = perkLv(P.id); return a + L * (L + 1); }, 0);
  function resetPerks() { const back = perkSpent(); if (!back || S.jade < BAL.PERK_RESET_JADE) return 0; S.jade -= BAL.PERK_RESET_JADE; S.rbStone = (S.rbStone || 0) + back; S.rbPerk = {}; apply(); save(); return back; }
  // 윤회석 교환 (옥 500 → 윤회석 2개): 한국 시간 월요일마다 1번, 한 번이라도 윤회한 사람만
  // 윤회석 교환: BAL.STONE_EX_JADE · BAL.STONE_EX_N
  const kstWeek = () => Math.floor((Date.now() + 9 * 3600e3 + 3 * 864e5) / (7 * 864e5));
  // 주간 기록 (한국 시간 월요일 0시에 새로): 백귀야행 최고 콤보 · 직접 터치해서 잡은 원귀 수
  const WEEK_COMBO_MAX = 150, WEEK_WRAITH_MAX = 3000;   // 한 판 귀신 수 · 한 주 원귀 수보다 넉넉한 상한 (서버도 같은 값으로 자름)
  function weekRec() { const w = kstWeek(); if (!S.wk || S.wk.id !== w) S.wk = { id: w, combo: 0, wraith: 0 }; return S.wk; }
  function weekCombo(n) { const r = weekRec(); n = Math.min(WEEK_COMBO_MAX, Math.floor(n) || 0); if (n <= r.combo) return false; r.combo = n; save(); return true; }
  function weekWraith() { const r = weekRec(); r.wraith = Math.min(WEEK_WRAITH_MAX, r.wraith + 1); }
  // ===== 저승탑: 주마다 1층부터 · 최대 30층 · 10층마다 보스 (보스를 처음 잡으면 옥 20 · 소환권 1) =====
  // 층 체력은 '내 원귀 공격력'에 맞춰 커져서 계급 차이보다 연타 실력이 중요 · 하루 3판 + 광고 1판
  const TOWER_MAX = 30, MUG_MAX = 60;   // 31~60층 무간지옥: 5환 이상 · 이번 주 30층을 깬 뒤에만 (주간 순위는 30층까지만 셈)   // 하루 판 수 · 광고 판 · 보스 보상은 BAL (서버 config/balance 로 조정)
  function towerRec() { const w = kstWeek(), d = today(); if (!S.tw || S.tw.wk !== w) S.tw = { wk: w, f: 0, t: 0, mf: 30, runs: { d, n: 0, ad: 0 } }; if (!S.tw.mf) S.tw.mf = 30; if (!S.tw.runs || S.tw.runs.d !== d) S.tw.runs = { d, n: 0, ad: 0 }; return S.tw; }
  const towerBoss = f => f % 10 === 0;
  const towerLimit = f => (towerBoss(f) ? BAL.TOWER_SEC.boss : BAL.TOWER_SEC.fight);
  const TOWER_BOSS_HP = { 10: 2.5, 20: 5, 30: 3.8 };   // 20층부터 보스는 제대로 키워야 깸
  // 층마다 체력 배율 (좋은 스킬 조합 · 1초 8번 기준): 10층은 SS★1 · 20층은 SS★2~3 · 30층은 SSS★1 부적이 있어야 간신히
  const TOWER_HARD = [5.08, 5.0, 4.5, 4.18, 4.08, 3.67, 3.4, 3.36, 3.32, 6.54, 6.84, 6.26, 5.96, 5.93, 5.62, 5.43, 4.98, 4.73, 4.87, 2.34, 3.76, 3.61, 3.3, 3.12, 3.07, 2.93, 2.91, 2.93, 2.73, 1.85];
  const towerHp = f => f > TOWER_MAX ? mugHp(f) : BAL.towerHpMul * wraithDps() * 7 * Math.pow(1.11, f - 1) * (towerBoss(f) ? TOWER_BOSS_HP[f] || 2.5 : 1) * (TOWER_HARD[f - 1] || 1);
  // 무간지옥 층 체력: 30층 바탕에서 층마다 ×1.06 · 보스(40 · 50 · 60) ×2.5~3 → 60층 보스는 30층 보스의 약 5배
  const mugHp = f => BAL.towerHpMul * BAL.mugHpMul * wraithDps() * 7 * Math.pow(1.11, 29) * 2.4 * Math.pow(1.06, f - TOWER_MAX) * (towerBoss(f) ? (f === MUG_MAX ? 3 : 2.5) : 1);
  const mugOpen = () => (S.reborn || 0) >= 5 && towerRec().f >= TOWER_MAX;
  const towerNext = () => { const r = towerRec(); return r.f < TOWER_MAX ? r.f + 1 : mugOpen() && r.mf < MUG_MAX ? r.mf + 1 : 0; };   // 다음 도전 층 (0: 이번 주 끝)
  const MUG_GIFT = { 40: 'mg40_chain', 50: 'mg50_lamp', 60: 'mg60_throne' };   // 처음(평생 한 번) 깬 보스 층의 소품   // 정예 층(9)은 둘 합쳐 1.2배 (화면 쪽)   // 자동 공격 7초치에서 시작해 층마다 11%씩 · 보스는 2.5배 (탑 스킬을 키워야 30층까지 감)
  const towerTap = () => wraithDps() * BAL.towerTap;   // 탑에서 터치 한 번 = 자동 공격 0.35초치 (계급과 상관없이 같은 비율)
  const towerRunsLeft = () => { const r = towerRec().runs; return Math.max(0, BAL.towerRuns - r.n); };
  const towerAdLeft = () => { const r = towerRec().runs; return Math.max(0, BAL.towerAd - r.ad); };
  function towerStart(ad) { const r = towerRec(); if (!towerNext()) return false; if (ad) { if (towerAdLeft() <= 0) return false; r.runs.ad++; } else { if (towerRunsLeft() <= 0) return false; r.runs.n++; } save(); return true; }
  // ===== 탑 스킬 (한 주 동안 이어짐 · 월요일에 처음부터) =====
  // 기본 스킬 3개로 시작 · 일반 층을 깰 때마다 강화 1번(3개 중 고르기) · 보스를 잡을 때마다 새 스킬 1개
  // a: 액티브(누르는 스킬) 최대 5레벨 · p: 패시브(늘 켜짐)
  // 설명(d) · 강화(up) 글은 숫자(BAL.TWX · cd · dur)에서 만들어요 → 서버로 숫자를 바꾸면 설명도 같이 바뀜
  const pc = v => Math.round(v * 1000) / 10, X = () => BAL.TWX;
  const upT = id => `시간 +${X().durLv[id]}초 · 쿨타임 -${X().cdLv}초`;
  const TW_SK = {
    sweep: { a: 1, base: 1, ic: '🌙', n: '낫 휘두르기', get d() { return `전체 터치 ${X().sweepX}배 · 쫄따구 · 근처 탄 제거`; }, get up() { return `피해 +${pc(X().lvDmg)}% · 쿨타임 -${X().sweepCdLv}초`; }, cd: 10 },
    shield: { a: 1, base: 1, ic: '🛡️', n: '결계', get d() { return `${this.dur}초 무적 · 결계 안 터치 피해 +${pc(X().shieldTap)}%`; }, get up() { return upT('shield'); }, cd: 14, dur: 3 },
    freeze: { a: 1, base: 1, ic: '⏳', n: '시간 멈춤', get d() { return `${this.dur}초 적 · 탄 · 시간 정지 · 피해 +${pc(X().freezeDmg)}%`; }, get up() { return upT('freeze'); }, cd: 18, dur: 2.5 },
    rapid: { a: 1, ic: '⚡', n: '연속 베기', get d() { return `${this.dur}초 동안 터치 1번에 ${X().rapidHits}번 베기`; }, get up() { return upT('rapid'); }, cd: 15, dur: 4 },
    spirit: { a: 1, ic: '🔥', n: '혼불 소환', get d() { return `${this.dur}초 동안 자동 공격 ${X().spiritX}배`; }, get up() { return `자동 공격 배율 +${X().spiritLv} · 쿨타임 -${X().cdLv}초`; }, cd: 20, dur: 8 },
    chain: { a: 1, ic: '⛓️', n: '저승 사슬', get d() { return `${this.dur}초 보스 패턴 봉인 · 받는 피해 +${pc(X().chainDmg)}%`; }, get up() { return upT('chain'); }, cd: 18, dur: 3 },
    eye: { a: 1, ic: '👁️', n: '약점 간파', get d() { return `${this.dur}초 약점 부적 연속 · 약점 피해 +${X().eyeX}배`; }, get up() { return upT('eye'); }, cd: 16, dur: 3 },
    bomb: { a: 1, ic: '💥', n: '혼 폭탄', get d() { return `최강 적 터치 ${X().bombX}배 · 쫄따구 · 탄 · 경고 제거`; }, get up() { return `피해 +${pc(X().lvDmg)}% · 쿨타임 -${X().cdLv}초`; }, cd: 14 },
    p_tap: { ic: '🗡️', n: '날 선 낫', get d() { return `터치 피해 +${pc(X().pTap)}%`; }, max: 5 },
    p_auto: { ic: '🔵', n: '혼의 기운', get d() { return `자동 공격 +${pc(X().pAuto)}%`; }, max: 5 },
    p_boss: { ic: '👑', n: '보스 사냥꾼', get d() { return `보스에게 주는 피해 +${pc(X().pBoss)}%`; }, max: 5 },
    p_time: { ic: '⌛', n: '여유', get d() { return `제한 시간 +${X().pTime}초 (피하기 층 제외)`; }, max: 4 },
    p_tough: { ic: '🧱', n: '단단함', get d() { return `맞았을 때 깎이는 시간 -${X().pTough}초`; }, max: 3 },
    p_imp: { ic: '👻', n: '흡혼', get d() { return `쫄따구를 잡을 때마다 +${X().pImp}초`; }, max: 3 },
    p_weak: { ic: '✨', n: '약점 연구', get d() { return `약점 부적 피해 +${X().pWeak}배`; }, max: 4 },
    p_cd: { ic: '🌀', n: '명상', get d() { return `모든 스킬 쿨타임 -${pc(X().pCd)}%`; }, max: 4 },
  };
  const TW_A_MAX = 5;   // 피해 +30% · 다시 찍기 · 이어하기 옥 값은 BAL
  const twSkBase = () => ({ a: { sweep: 1, shield: 1, freeze: 1 }, p: {}, su: 0, sn: 0 });
  function towerSk() { const r = towerRec(); if (!r.sk || !r.sk.a) r.sk = twSkBase(); return r.sk; }
  // 얻은 고르기 횟수는 이번 주에 깬 층으로 계산 (일반 층 = 강화 · 10·20층 보스 = 새 스킬)
  function towerPicks() { const r = towerRec(), k = towerSk(), nw = Math.min(2, Math.floor(Math.min(r.f, 29) / 10)), up = r.f - Math.floor(r.f / 10); return { up: Math.max(0, up - k.su), nw: Math.max(0, nw - k.sn) }; }
  function towerCanUp(id) { const k = towerSk(), D = TW_SK[id]; if (!D) return false; if (D.a) return !!k.a[id] && k.a[id] < TW_A_MAX; return (k.p[id] || 0) < D.max; }
  function towerPick(kind, id) {
    const k = towerSk(), P = towerPicks(), D = TW_SK[id]; if (!D) return false;
    if (kind === 'nw') { if (P.nw <= 0 || !D.a || k.a[id]) return false; k.a[id] = 1; k.sn++; }
    else { if (P.up <= 0 || !towerCanUp(id)) return false; if (D.a) k.a[id]++; else k.p[id] = (k.p[id] || 0) + 1; k.su++; }
    save(); return true;
  }
  // 스킬 다시 찍기 (옥 · 한 판에 한 번): 기본 스킬 3개로 돌아가고 고르기 횟수를 모두 돌려받음
  function towerRespec() { if ((S.jade || 0) < BAL.towerRespec) return false; S.jade -= BAL.towerRespec; towerRec().sk = twSkBase(); save(); return true; }
  function towerPow() { if ((S.jade || 0) < BAL.towerPow) return false; S.jade -= BAL.towerPow; save(); return true; }   // 이번 층만 피해 +30%
  // 쓰러졌을 때 옥 100개로 그 층 다시 도전 (보상은 층마다 한 번뿐이라 늘어나지 않음)
  function towerRevive() { if ((S.jade || 0) < BAL.towerRevive) return false; S.jade -= BAL.towerRevive; save(); return true; }
  function towerClear(f, sec) { const r = towerRec(); if (f > TOWER_MAX) return mugClear(f); if (f !== r.f + 1 || f > TOWER_MAX) return null; r.f = f; r.t = Math.round((r.t + Math.max(0, sec)) * 10) / 10; let rw = {}; if (towerBoss(f)) { S.jade += BAL.towerJade; S.tickets = (S.tickets || 0) + BAL.towerTk; rw = { jade: BAL.towerJade, tickets: BAL.towerTk }; } save(); return rw; }
  function mugClear(f) { const r = towerRec(); if (!mugOpen() || f !== r.mf + 1 || f > MUG_MAX) return null; r.mf = f; let rw = {};
    if (towerBoss(f)) { S.jade += BAL.towerJade; S.tickets = (S.tickets || 0) + BAL.towerTk; rw = { jade: BAL.towerJade, tickets: BAL.towerTk }; if (f > (S.mgBest || 0) && MUG_GIFT[f] && typeof Decor !== 'undefined' && Decor.grantId(MUG_GIFT[f])) rw.decor = MUG_GIFT[f]; }
    if (f > (S.mgBest || 0)) S.mgBest = f; save(); return rw; }   // mgBest: 평생 최고 무간 층 (60 = 칭호 「무간을 넘은 자」)
  const towerScore = () => { const r = towerRec(); return r.f > 0 ? r.f * 100000 - Math.min(99999, Math.round(r.t)) : 0; };   // 주간 순위: 층이 높을수록, 같은 층이면 빨리 오른 사람이 위
  const stoneExLeft = () => (S.reborn > 0 && S.rbEx !== kstWeek() ? 1 : 0);
  function buyStones() { if (!stoneExLeft() || S.jade < BAL.STONE_EX_JADE) return false; S.jade -= BAL.STONE_EX_JADE; S.rbStone = (S.rbStone || 0) + BAL.STONE_EX_N; S.rbEx = kstWeek(); save(); return true; }
  function buyPerk(id) { const P = PERKS.find(x => x.id === id); if (!P || perkLv(id) >= P.max || (S.reborn || 0) < (P.rb || 0)) return false; const c = perkCost(id); if ((S.rbStone || 0) < c) return false; S.rbStone -= c; S.rbPerk = S.rbPerk || {}; S.rbPerk[id] = perkLv(id) + 1; apply(); save(); return true; }
  const PEN = UPGRADES[0];
  const penMul = L => (1 + L * PEN.pa + PEN.pb * Math.sqrt(L)) * Math.pow(2, Math.floor(L / PEN.pd)); // 처음엔 강화마다 크게(+pa), 갈수록 비율이 줄어듦 · pd번마다 ×2
  const valueBase = () => (1 + champBonus() + (typeof Raid !== 'undefined' ? Raid.valBonus() : 0)) * BAL.soulMul * penMul(lv('pen')) * (1 + Life.dexBonus()) * (typeof Fish !== 'undefined' ? Fish.dexMul() : 1) * Pets.mul('value') * (typeof Decor !== 'undefined' ? Decor.mul() : 1) * masteryMul() * RANKS[S.rank].mult * rebornMult() * (typeof Ret !== 'undefined' ? Ret.titleMul() : 1) * (1 + 0.1 * perkLv('value')) * (S.perm2 || (S.sealUntil || 0) > Date.now() ? 2 : 1);
  const boosting = () => Date.now() < S.boostUntil;
  // 지난주 주간 순위(콤보 · 원귀 · 탑) 1위 +3% · 2위 +2% · 3위 +1% 혼 수확량 — 다음 주 마감(월요일)까지, 여러 순위면 더해짐
  const CHAMP_BONUS = { 1: 0.03, 2: 0.02, 3: 0.01 };
  const champBonus = () => { try { return typeof Board === 'undefined' ? 0 : Board.champOf(Board.myId()).reduce((a, k) => a + (CHAMP_BONUS[k.slice(-1)] || 0), 0); } catch (e) { return 0; } };
  const value = () => valueBase() * (typeof Winter !== 'undefined' ? Winter.giftMul() * NewYear.giftMul() : 1) * (boosting() ? 2 : 1) * (Life.buffLeft('value') > 0 ? 1.5 : 1) * Life.fortuneMul() * (typeof Rooms !== 'undefined' ? Rooms.valueMul() : 1) * (festLeft() > 0 ? BAL.festMul : 1);
  const walk = () => (30 + le('step') * 3) * Life.mul('spawn') * Pets.mul('walk');
  const spawn = () => Math.max(0.1, 0.7 * Math.pow(0.93, le('call'))) / Life.mul('spawn') / (typeof Charms !== 'undefined' ? Charms.spawnMul() : 1);   // 부적: 혼 출현량
  const reap = () => Math.max(0.12, 0.9 * Math.pow(0.93, le('hand')) / Pets.mul('reap'));
  const minions = () => lv('minion');
  // 졸개 정원: 처음 20명, 옥으로 5명씩 늘려 최대 40명
  const MINION_CAP_JADE = [120, 240, 360, 480];
  function minionCap() {
    if (S.mcap == null && lv('minion') > 20) S.mcap = Math.min(MINION_CAP_JADE.length, Math.ceil((lv('minion') - 20) / 5)); // 예전에 20명 넘게 고용한 사람은 그만큼 정원 인정
    return Math.min(40, 20 + 5 * (S.mcap || 0));
  }
  const minionCapCost = () => MINION_CAP_JADE[S.mcap || 0] || 0; // 0이면 최대
  function buyMinionCap() { const c = minionCapCost(); if (!c || S.jade < c) return false; S.jade -= c; S.mcap = (S.mcap || 0) + 1; save(); return true; }
  const umax = id => id === 'minion' ? minionCap() : UPGRADES.find(u => u.id === id).max; // 지금 강화할 수 있는 최대 횟수
  const mWalk = () => Math.min(56, 18 * (1 + 0.4 * Math.pow(lv('drill'), 0.6)));
  const mReap = () => Math.max(0.35, 1.5 * Math.pow(0.975, 4 * Math.sqrt(lv('drill'))));
  // 졸개 1명 = 같은 업그레이드의 저승사자 1/5 × 훈련 효율 → 훈련을 다 하면 졸개 5명 = 저승사자 1명
  // 졸개 비율: BAL.MINION_RATIO
  // 정예 졸개: 21번째부터(옥으로 정원을 늘려야 고용 가능) 1명이 일반 졸개 ELITE명 몫
  // 정예 졸개 배수: BAL.ELITE
  const minionUnits = (n = minions()) => Math.min(20, n) + BAL.ELITE * Math.max(0, n - 20);
  // 저승사자 위세: 수련(필력·축지법·혼불·손길·인연) 업그레이드 레벨 1당 본인 수확 +BAL.MAIN_PER_LV (졸개에는 안 붙음)
  const MAIN_UPS = ['pen', 'step', 'call', 'hand', 'luck'];   // 레벨당 배수: BAL.MAIN_PER_LV
  const mainBoost = () => 1 + BAL.MAIN_PER_LV * MAIN_UPS.reduce((a, id) => a + ulv(id), 0);
  const drillMulOf = L => 0.5 + 0.5 * (1 - Math.exp(-L / 80)); // 졸개 훈련 효율: 50% → 100% (처음 강화가 크게)
  const drillMul = () => drillMulOf(lv('drill'));
  // BAL.OFFLINE_RATE: 자리 비운 동안 받는 비율 (켜 둔 실제 수입 대비 기본 20%, 복귀 2배 광고로 40%)
  const offHoursOf = L => BAL.OFF_BASE_H + BAL.OFF_ADD_H * (1 - Math.exp(-L / 12)) / (1 - Math.exp(-40 / 12)); // 처음 강화가 크게, 최대 12시간
  const offHours = () => Math.min(BAL.OFF_BASE_H + BAL.OFF_ADD_H, offHoursOf(lv('ledger'))) + 0.5 * perkLv('ledger'); // 특성으로 12시간 넘게
  function tierProbs() {
    const L = le('luck');
    const p3 = 0.004 * (1 + 0.15 * L), p2 = 0.015 * (1 + 0.12 * L), p1 = 0.06 * (1 + 0.1 * L);
    return [1 - p1 - p2 - p3, p1, p2, p3];
  }
  function rollTier() {
    const p = tierProbs(); let r = Math.random();
    for (let i = 3; i >= 1; i--) { if (r < p[i]) return i; r -= p[i]; }
    return 0;
  }
  const avgTier = () => tierProbs().reduce((a, p, i) => a + p * TIER_MULT[i], 0);
  // 거두는 속도 (혼령 수/초): 저승사자 본인 · 화면에 보이는 졸개 · 졸개 전체 몫
  function rates() {
    const dist = 40;
    const group = 1.25 + 1.5 * (1 - Math.exp(-le('hand') / 8)); // 주변 혼령 함께 거두기 (한 번에 여러 개)
    const main = group / (dist / walk() + reap() + 0.15);
    const vis = Math.min(5, minions()), mr = vis ? vis / (dist / mWalk() + mReap() + 0.15) : 0;
    // 거두는 속도는 혼령이 나타나는 속도(1/spawn)를 넘을 수 없음 — 함께 거두기도 이 한도 안에서
    const cap = 1 / spawn(), tot = main + mr, coll = Math.min(cap, tot);
    const shareM = tot ? mr / tot : 0;
    const mainColl = coll * (1 - shareM), visColl = coll * shareM;
    const minionRate = BAL.MINION_RATIO * drillMul() * minionUnits() * Math.min(main, cap); // 졸개 전체 몫 (저승사자 기준 × 1/5 × 훈련 효율 × 인원)
    return { mainColl: mainColl * mainBoost(), visColl, minionRate };
  }
  // 초당 수익 추정 (화면 표시 · 오프라인 계산)
  function incomePerSec(noBoost) {
    const r = rates();
    const v = Math.max(1, (noBoost ? valueBase() : value()) * avgTier()); // 혼 1개 최소 1
    return v * (r.mainColl + r.minionRate);
  }
  // 화면의 졸개가 혼 1개를 거둘 때 곱하는 값 (보이지 않는 졸개 몫까지 합쳐 위 수익과 맞춤)
  const minionPick = () => { const r = rates(); return r.visColl > 0 ? r.minionRate / r.visColl : 0; };
  const tapValue = () => value() * 1.5;
  const wraithDps = () => (incomePerSec() + value() * 2) * Life.mul('fight');
  const tapDmg = () => (value() * 3 + incomePerSec() * 0.15) * Life.mul('fight');

  // 업그레이드 효과 표기 (레벨 L 기준)
  function eff(id, L) {
    if (MASTER.includes(id) && L > capOf(id)) return '숙련 ×' + Math.pow(BAL.MASTERY, L - capOf(id)).toFixed(2); // 혼 가치 배수
    return effBase(id, L);
  }
  function effBase(id, L) {
    switch (id) {
      case 'pen': { const m = penMul(L); return '×' + (m >= 100 ? fmt(m) : m.toFixed(2)); }
      case 'step': return Math.round(18 + leOf('step', L) * 2.2) + '보';
      case 'call': return Math.max(0.3, 2.4 * Math.pow(0.93, leOf('call', L))).toFixed(2) + '초';
      case 'hand': return Math.max(0.18, 0.9 * Math.pow(0.93, leOf('hand', L))).toFixed(2) + '초';
      case 'luck': { const l = leOf('luck', L), p = 0.004 * (1 + 0.15 * l) + 0.015 * (1 + 0.12 * l) + 0.06 * (1 + 0.1 * l); return (p * 100).toFixed(1) + '%'; }
      case 'minion': return L > 20 ? L + '명 (정예 ' + (L - 20) + ')' : L + '명';
      case 'drill': return '효율 ' + Math.round(drillMulOf(L) * 100) + '%';
      case 'ledger': { const m = Math.round(Math.min(BAL.OFF_BASE_H + BAL.OFF_ADD_H, offHoursOf(L)) * 60), H = Math.floor(m / 60), M = m % 60; return H + '시간' + (M ? ' ' + M + '분' : ''); }
    }
  }
  // ---------- 비용 ----------
  // 후반 계급 벽: 2환부터 차사장 이상 수련 비용 1.5배 (0~1환은 1.0.7 이전 비용 그대로)
  // 계급 수련 비용 배수: 서버 rbRankCost {환: [9계급]} 에 그 환이 있으면 그 값, 적은 가장 높은 환보다 위면 그 가장 높은 환의 값, 아니면 기본 규칙
  const rankCost = () => {
    const R = BAL.rbRankCost; if (R) { const top = Math.max(...Object.keys(R).map(Number)), k = R[S.reborn] ? S.reborn : S.reborn > top ? top : -1; if (k >= 0) return R[k][Math.min(S.rank, 8)] || 1; }
    return (S.reborn >= BAL.rankCostFrom ? RANK_COST_RB[Math.min(S.rank, 8)] : 1) || 1;
  };
  function cost(id, n = 1) {
    const U = UPGRADES.find(u => u.id === id); let c = 0, L = lv(id);
    for (let i = 0; i < n && L + i < umax(id); i++) { if (id === 'minion' && !S.reborn && !L && !i && !S.firstHire) continue;
      const k = L + i, cp = U.cap || U.max; c += Math.ceil((k < cp ? U.base * Math.pow(U.grow, k) : U.base * Math.pow(U.grow, cp) * Math.pow(U.grow2 || 1.22, k - cp + 1)) * (U.sq ? Math.exp(U.sq * k * k) : 1) * hardMul(id, k) * rankCost()); }
    return c;
  }
  function maxBuy(id) {
    const U = UPGRADES.find(u => u.id === id); let n = 0, c = 0;
    while (lv(id) + n < umax(id)) { const nc = cost(id, n + 1); if (nc > S.souls) break; c = nc; n++; if (n > 500) break; }
    return { n, c };
  }
  function buy(id, n) {
    const U = UPGRADES.find(u => u.id === id);
    if (n === 'max') n = Math.max(1, maxBuy(id).n);
    n = Math.min(n, umax(id) - lv(id));
    if (n <= 0) return false;
    const c = cost(id, n);
    if (c > S.souls) return false;
    if (id === 'minion') S.firstHire = true;
    S.souls -= c; S.upg[id] = lv(id) + n; S.lastBuy = Date.now();
    apply(); save();
    return true;
  }

  // ---------- 승진 ----------
  // 첫 생애만 처음 두 계급 승진 레벨을 낮춤 (첫 세션 안에 승진 두 번)
  const rankLv = i => { const R = RANKS[i]; if (!R) return 0; const e = (BAL.easyLv || [])[i]; return !S.reborn && e && e < R.lv ? e : R.lv; };
  const nextRank = () => { const R = RANKS[S.rank + 1]; if (!R) return R; const l = rankLv(S.rank + 1); return l === R.lv ? R : Object.assign({}, R, { lv: l }); };
  // 입문 축제: 첫 생애 처음 10분(화면 켜 둔 시간) 혼 수확 ×5 · 계정당 한 번
  const festLeft = () => (!S.fest || S.reborn || S.fest.done) ? 0 : Math.max(0, BAL.festSec - ((S.playSec || 0) - S.fest.s));
  function festStart() { if (S.fest || S.reborn) return false; S.fest = { s: S.playSec || 0 }; S.souls = (S.souls || 0) + BAL.festSouls; const d = new Date(Date.now() + 9 * 3600e3 + 864e5).toISOString().slice(0, 10); S.d2 = { day: d }; save(); return true; }
  // 다음 날 선물: 시작한 다음 날(한국 시간) 이후 처음 접속할 때 한 번
  const d2Ready = () => !!(S.d2 && !S.d2.got && kstDay() >= S.d2.day);
  function d2Claim() { if (!d2Ready()) return null; S.d2.got = 1; S.jade += BAL.d2Jade; S.tickets = (S.tickets || 0) + BAL.d2Tk; save(); return { jade: BAL.d2Jade, tickets: BAL.d2Tk }; }
  // 입문 단계 기록 (어디서 그만두는지 보려고 · 비트)
  const FUN = { tap: 1, buy: 2, pull: 4, tut: 8, wraith: 16, rank1: 32, rank2: 64, festEnd: 128, d2: 256 };
  function fun(k) { const b = FUN[k]; if (!b || ((S.fun || 0) & b)) return false; S.fun = (S.fun || 0) | b; return true; }
  // 업그레이드 레벨: 강화 경험치(구매 횟수)가 쌓여서 오름. 뒤로 갈수록 다음 레벨까지 경험치가 더 필요 (BAL.XP_POW)
  const MAX_LEVEL = 99;   // 경험치 곡선: BAL.XP_POW
  const U_ = id => UPGRADES.find(u => u.id === id);
  const xpRaw = (U, k) => { const X = U.xmax || U.max; return k <= 0 ? 0 : k >= U.lmax ? X : Math.ceil(X * Math.pow(k / U.lmax, BAL.XP_POW)); };
  const xpNeed = (id, k) => { const U = U_(id); if (!U.xtop || k <= U.xtop[0]) return xpRaw(U, k); const a = xpRaw(U, U.xtop[0]), X = U.xmax || U.max, T = U.xtop[1]; return Math.ceil(a + (xpRaw(U, Math.min(k, U.lmax)) - a) * (T - a) / (X - a)); }; // k레벨까지 누적 경험치
  function ulv(id, P = lv(id)) { const U = U_(id), X = U.xmax || U.max; if (P >= X || P >= xpNeed(id, U.lmax)) return U.lmax; let k = Math.floor(U.lmax * Math.pow(P / X, 1 / BAL.XP_POW)); while (k < U.lmax && xpNeed(id, k + 1) <= P) k++; while (k > 0 && xpNeed(id, k) > P) k--; return k; }
  // 현재 레벨 안에서의 경험치 진행 { lv, cur, need } (need 0 = 최대)
  const uxp = id => { const P = lv(id), k = ulv(id, P), U = U_(id); if (k >= U.lmax) return { lv: k, cur: 0, need: 0 }; const a = xpNeed(id, k), b = xpNeed(id, k + 1); return { lv: k, cur: P - a, need: b - a }; };
  const level = () => Math.min(MAX_LEVEL, 1 + UPGRADES.reduce((a, U) => a + ulv(U.id), 0));
  const canTest = () => !!nextRank() && level() >= nextRank().lv;
  const testHp = () => nextRank() ? nextRank().hp * rebornMult() : 0;
  function promote() {
    const N = nextRank(); if (!N || !canTest()) return false;
    S.rank++; S.lastBuy = Date.now(); S.mapAt = null;   // 승진하면 새 근무지로 돌아옴
    apply(); save();
    return true;
  }
  const canReborn = () => S.rank === RANKS.length - 1;
  // 뒷산 · 지옥 열림 기준: 윤회한 적이 있으면(= 최고 계급까지 가 봤으면) 계급이 내려가도 모두 열림
  const roomRank = () => (S.reborn || 0) > 0 ? RANKS.length - 1 : S.rank;
  function reborn() {
    if (!canReborn()) return false;
    S.rbStone = (S.rbStone || 0) + stoneGain(); // 윤회석은 윤회하기 전 환 기준으로 받음
    S.reborn++; S.rank = 0; S.souls = 0; S.upg = {}; S.mapAt = null;
    const keep = 2 * perkLv('minion') + (S.jMinion || 0);   // 윤회 특성 졸개 + 옥으로 산 특급 졸개는 윤회해도 남음
    if (keep) S.upg.minion = Math.min(minionCap(), keep);
    S.rbAt = Date.now();
    const gifts = Decor.grantRb(Math.min(5, S.reborn)); // 환 기념 소품 (처음 이룬 환만)
    let pet = null; if (S.reborn >= 5 && !(S.pets && S.pets.yunhoe)) { S.pets = S.pets || {}; S.pets.yunhoe = 1; pet = 'yunhoe'; } // 5환: 윤회의 봉황
    S.lastRb = { gifts: gifts.map(d => d.id), pet, stones: S.rbStone };
    apply(); save(); return true;
  }

  // ---------- 지나온 지역 다시 가기 · 지역마다 혼 수확 상한 (BAL.mapsOn) ----------
  // 지난 환의 세계는 맨 끝 지역(염라대왕)까지 전부, 지금 환 세계는 지금 계급까지 지나온 지역만. 전투력 · 수입 계산은 내 것 그대로,
  // 다만 혼 거두기(본인 · 졸개 · 터치)는 그 지역 계급 · 환의 수확량까지만 (높은 사람이 낮은 지역에 가면 그 지역 최대치).
  const mapsOnNow = () => !!BAL.mapsOn && typeof WORLDS !== 'undefined' && typeof worldOf === 'function';
  const mapCur = () => ({ w: typeof worldOf === 'function' ? worldOf(S.reborn) : 0, i: RANKS[S.rank].region });
  function mapCan(w, i) {
    if (!mapsOnNow() || w !== (w | 0) || i !== (i | 0) || w < 0 || w >= WORLDS.length || i < 0 || i >= REGIONS.length) return false;
    const rb = S.reborn || 0, c = mapCur();
    if (w < c.w) return true;
    if (w === c.w) return rb > w || i <= c.i;   // 6환 이상이 5환 세계(마지막 세계)를 다시 보면 전부 지나온 곳
    return false;
  }
  function mapPos() {
    const c = mapCur(), m = S.mapAt;
    if (mapsOnNow() && m && mapCan(m.w, m.i) && !(m.w === c.w && m.i === c.i)) return { w: m.w, i: m.i, visit: true };
    return { w: c.w, i: c.i, visit: false };
  }
  function mapGo(w, i) { if (!mapCan(w, i)) return false; const c = mapCur(); S.mapAt = w === c.w && i === c.i ? null : { w, i }; apply(); save(); return true; }
  const mapRankMult = i => RANKS.reduce((a, r) => r.region === i ? Math.max(a, r.mult) : a, 0) || RANKS[0].mult;   // 그 지역 맨 위 계급 배수
  function mapCapAt(w, i) {   // 그 지역에서 혼 거두기 배율 (1 = 내 수확량 그대로)
    const c = mapCur(); if (!BAL.mapCap || (w === c.w && i === c.i)) return 1;
    const ww = w === WORLDS.length - 1 ? Math.max(w, S.reborn || 0) : w;   // 마지막 세계는 6환 이상도 같은 세계
    const lim = mapRankMult(i) * (1 + ww * BAL.rbMulStep), mine = RANKS[S.rank].mult * rebornMult();
    return Math.min(1, lim / mine);
  }
  function mapCap() { const p = mapPos(); return p.visit ? mapCapAt(p.w, p.i) : 1; }
  // 지역 길 보정: 걷기 어려운 지역 배수 · 지나온 지역에선 (그 지역 보정 × 상한) 이 내 자리 수확(내 자리 보정)을 넘지 않게
  const regM = (w, i) => { const m = mapsOnNow() && BAL.regMulOn && BAL.regMul ? +BAL.regMul[w + '-' + Math.min(i, 8)] : 0; return m > 0 && isFinite(m) ? Math.min(2, m) : 1; };
  function walkMul() { const p = mapPos(), c = mapCur(); return p.visit ? Math.min(regM(p.w, p.i) * mapCapAt(p.w, p.i), regM(c.w, c.i)) : regM(c.w, c.i); }
  function walkMulAt(w, i) { const c = mapCur(); return w === c.w && i === c.i ? 1 : Math.min(1, regM(w, i) * mapCapAt(w, i) / regM(c.w, c.i)); }   // 목록 표시용: 내 자리 수확 대비 (100% 이하)
  // ---------- 획득 ----------
  function gain(n) { if (n > 0 && n < 1) n = 1; S.souls += n; S.total += n; } // 0.몇 보상은 최소 1
  function roll() { const sp = Life.rollSpecial(RANKS[S.rank].region, le('luck')); return sp >= 0 ? { tier: 2, sp } : { tier: rollTier(), sp: -1 }; }
  function collect(tier, who, sp) {
    let v = value() * TIER_MULT[tier];
    if (who === 'minion') v *= minionPick(); else v *= mainBoost(); // 저승사자 본인 (터치 포함)
    if (who === 'tap') { v = tapValue() * TIER_MULT[tier]; S.stats.tap++; }
    v *= who === 'tap' ? mapCap() : walkMul();   // 지나온 지역에 가 있으면 그 지역 계급 · 환의 수확량까지만 · 걸어서 거두는 혼은 지역 길 보정
    v = Math.max(1, v); // 처음에도 혼 1개는 최소 1 (가치가 1보다 작을 때 '+0' 으로 보이지 않게)
    gain(v); return v;
  }
  // 2배 부적: 광고 · 옥 구매 · 패키지 모두 일일 의뢰 '2배 부적 쓰기'에 셈
  function addBoost(min) { S.boostUntil = Math.max(Date.now(), S.boostUntil) + min * 60000; S.boostUntil = Math.min(S.boostUntil, Date.now() + BAL.BOOST_CAP_MIN * 60000); if (typeof Life !== 'undefined') Life.qEvent('ad'); apply(); save(); }

  function apply() {
    Scene.config({ spawn: spawn(), walk: walk(), reap: reap(), minions: minions(), mWalk: mWalk(), mReap: mReap(), roll, maxSouls: 18 + Math.min(18, Math.floor(le('call') / 2)), reapR: Math.min(26, 14 + le('hand') * 0.4), reapMax: 3 + Math.floor(le('hand') / 6), speed: boosting() ? 1.3 : 1 });
    { const mp = mapPos(); Scene.setMapRb && Scene.setMapRb(mp.visit ? mp.w : null); Scene.setRegion(mp.i); }
    if (S.kind) Scene.setKind(S.kind);
    Scene.setRank(S.rank); Scene.setRoomRank && Scene.setRoomRank(roomRank()); Scene.setReborn && Scene.setReborn(S.reborn || 0);
    Scene.setPet(S.petEq && S.pets && S.pets[S.petEq] ? Object.assign({}, Pets.P(S.petEq), { star: S.pets[S.petEq] }) : null);
  }

  // ---------- 광고 ----------
  function adsToday() { if (S.ads.day !== today()) S.ads = { day: today(), boost: 0, jade: 0 }; return S.ads; }
  const adLeft = k => AD_LIMIT[k] - (adsToday()[k] || 0);
  function useAd(k) { const a = adsToday(); a[k] = (a[k] || 0) + 1; save(); }

  // ---------- 출석 ----------
  function attendState() {
    const a = S.attend, t = today();
    if (a.day === t) return { can: false, streak: a.streak };
    const streak = Math.max(0, Math.floor(a.streak || 0)) % 7;
    return { can: true, streak, reward: ATTEND[streak] };
  }
  function attend() {
    const st = attendState(); if (!st.can) return 0;
    S.attend = { day: today(), streak: st.streak + 1 }; S.jade += st.reward; passXp('attend'); save(); return st.reward;
  }

  // ---------- 상점 ----------
  // 하루 구매 제한(daily)이 있는 상품: 오늘 몇 번 더 살 수 있는지
  function iapDay() { const d = kstDay(); if (!S.iapDay || S.iapDay.day !== d) S.iapDay = { day: d, n: {} }; return S.iapDay; }
  // 염라의 인장: 한 번에 최대 4개(28일)까지만 쌓임 — 4개가 활성화돼 있으면 더 못 삼
  const SEAL_MAX = 4;
  const sealCount = () => Math.ceil(Math.max(0, (S.sealUntil || 0) - Date.now()) / (7 * 86400e3));
  function iapLeft(id) { const P = SHOP_IAP.find(p => p.id === id); if (P.pass) return passPaid() || passDaysLeft() <= PASS.END_LOCK ? 0 : 1; if (P.rankReq && (!rankPackOpen(P) || rankPackBought(P))) return 0; if (P.lvPack) return lvpOffer(P.lvPack) ? 1 : 0; if (P.wPack) return wpOffer(P.wPack) ? 1 : 0; if (P.once) return S.bought[id] ? 0 : 1; if (P.seal) return sealCount() >= SEAL_MAX ? 0 : SEAL_MAX - sealCount(); if (P.month) return monthDays() <= MONTH_RE ? 1 : 0; if (P.fpass) return typeof FishEv === 'undefined' || FishEv.passDays() <= MONTH_RE ? 1 : 0; return P.daily ? P.daily - (iapDay().n[id] || 0) : Infinity; }
  // 저승 월급 봉투: 남은 기간이 MONTH_RE 일 이하일 때만 다시 살 수 있음 (다시 사면 30일 이어 붙임) · 하루 옥 100 은 서버(month_claim)가 확인하고 내줌
  const MONTH_RE = 5;
  // 승진 기념 패키지: 이번 생에서 그 계급 이상이면 살 수 있음 · 환마다 한 번
  const rankPackOpen = P => (S.rank || 0) >= P.rankReq;   // 이번 생에서 그 계급 이상
  const rankPackBought = P => !!(S.rpLife && S.rpLife[P.id] === (S.reborn || 0));   // 이번 환에 이미 샀는지
  // 월급 봉투 30일 판: 지금 30일 구간의 첫날과 오늘이 몇째 날인지
  function monthBoard() {
    const DAY = 86400e3, left = (S.monthUntil || 0) - Date.now(); if (left <= 0) return null;
    const start = (S.monthUntil || 0) - Math.ceil(left / DAY / 30) * 30 * DAY;   // 이어 산 경우에도 지금 구간의 30일만
    const kd = t => kstDay(t), log = new Set(S.monthLog || []), todayK = today(), days = [];
    for (let i = 0; i < 30; i++) { const t = start + i * DAY + 60e3, k = kd(t); days.push({ n: i + 1, k, got: log.has(k), today: k === todayK, past: k < todayK, end: t > S.monthUntil }); }
    return days;
  }
  const monthDays = () => Math.ceil(Math.max(0, (S.monthUntil || 0) - Date.now()) / 86400e3);
  const monthOn = () => (S.monthUntil || 0) > Date.now();
  function monthGrant(r) {   // r: 서버 month_claim 결과 { ok, jade, until, claimed }
    if (!r) return 0;
    if (r.until > 0) S.monthUntil = r.until;   // 남은 기간은 서버 결제 기록 기준
    if (r.claimed || r.ok) { S.monthGot = today(); S.monthLog = (S.monthLog || []).filter(d => d !== today()).concat(today()).slice(-90); }   // 받은 날 (30일 판에 ✔ 표시)
    const j = r.ok ? Math.max(0, Math.min(1000, +r.jade || 0)) : 0; if (j) S.jade += j;
    save(); return j;
  }
  const sealLeft = () => Math.max(0, ((S.sealUntil || 0) - Date.now()) / 1000);
  // paid: 실제로 결제된 지급 → 하루 한도로 막지 않음 (한 번만 사는 상품을 이미 가졌을 때만 막음)
  function iap(id, paid) {
    const P = SHOP_IAP.find(p => p.id === id);
    const owned = paid && P.once && S.ownedOnly && S.ownedOnly[id];   // 스토어 '보유' 표시만 있고 아직 지급 안 됨 → 검증된 결제면 지급
    if (paid ? (P.once && S.bought[id] && !owned) : iapLeft(id) <= 0) return false;
    if (owned) { delete S.ownedOnly[id]; S.bought[id] = 0; }
    if (P.daily) { const d = iapDay(); d.n[id] = (d.n[id] || 0) + 1; }
    if (P.seal) S.sealUntil = Math.max(Date.now(), S.sealUntil || 0) + P.seal * 86400e3;
    if (P.perLife) { S.rpLife = S.rpLife || {}; S.rpLife[id] = S.reborn || 0; }
    if (P.lvPack) { const t = lvpOffer(P.lvPack) || Object.keys(LV_PACK).find(k => LV_PACK[k] === P.lvPack && lvpSt().at[k] && !lvpSt().got[k]); if (t) lvpSt().got[t] = 1; }
    if (P.wPack) wpSt().got[P.wPack] = 1;   // 결제가 확인되면 그 세계 패키지는 다시 안 열림
    if (P.pass) { passSt().paid = true; }
    if (P.month) S.monthUntil = Math.max(Date.now(), S.monthUntil || 0) + P.month * 86400e3;
    S.bought[id] = (S.bought[id] || 0) + 1;
    if (P.jade) S.jade += P.jade;
    if (P.tickets) S.tickets = (S.tickets || 0) + P.tickets;
    if (P.minion) S.upg.minion = Math.min(minionCap(), lv('minion') + P.minion);
    if (P.hours) gain(incomePerSec(true) * 3600 * P.hours);
    if (P.boost) addBoost(P.boost);
    if (P.perm2) S.perm2 = true;
    if (P.noAds) S.noAds = true;
    if (P.decor && typeof Decor !== 'undefined') Decor.grantId(P.decor);   // 세계 소품 (계정당 한 번 · 이미 있으면 그대로)
    if (id === 'starter' && BAL.starterOn && typeof Decor !== 'undefined' && !Decor.owned('st_lamp')) Decor.grantId('st_lamp');   // 신입 차사 패키지 전용 소품 (BAL.starterOn · 품격 0)
    apply(); save(); return true;
  }
  function jbuyDay() { const d = kstDay(); if (!S.jbuy || S.jbuy.day !== d) S.jbuy = { day: d, n: {} }; return S.jbuy; }
  // 오늘 남은 구매 횟수 (제한 없으면 Infinity) · 지금 가격 (다 샀으면 null)
  // 특급 졸개: 졸개가 최대(고용 한도)면 더 살 수 없음
  const jadeMaxed = id => { const J = JADE_SHOP.find(j => j.id === id); return !!(J && J.minion && lv('minion') >= minionCap()); };
  function jadeLeft(id) { const J = JADE_SHOP.find(j => j.id === id); return J.day ? J.day - (jbuyDay().n[id] || 0) : Infinity; }
  function jadeCost(id) { const J = JADE_SHOP.find(j => j.id === id); if (!J.prices) return J.cost; const k = jbuyDay().n[id] || 0; return k < J.prices.length ? J.prices[k] : null; }
  function jadeBuy(id) {
    const J = JADE_SHOP.find(j => j.id === id), cost = jadeCost(id);
    if (cost == null || jadeLeft(id) <= 0 || S.jade < cost) return false;
    if (J.minion && lv('minion') >= minionCap()) return false;
    S.jade -= cost; if (J.day) { const b = jbuyDay(); b.n[id] = (b.n[id] || 0) + 1; }
    let got = 0;
    if (J.hours) { got = incomePerSec(true) * 3600 * J.hours; gain(got); }
    if (J.boost) addBoost(J.boost);
    if (J.minion) { S.upg.minion = lv('minion') + 1; S.jMinion = (S.jMinion || 0) + 1; }   // 옥으로 산 졸개 수 (윤회 때 남김)
    apply(); save(); return got || true;
  }

  // ---------- 저장 ----------
  // 기록의 '진행 모습' 지문: 같은 게임의 두 저장이 실제로 다른지(진행이 달라졌는지) 비교할 때 씀. 시간(last)은 넣지 않음
  let loadedFp = '', loadedTotal = 0;
  function fingerprint(d) {
    if (!d) return '';
    const k = JSON.stringify([Math.floor(d.total || 0), d.jade || 0, d.tickets || 0, d.rank || 0, d.reborn || 0, d.upg || {}, d.pets || {}, d.petInv || {}, d.bought || {}, d.name || '']);
    let h = 0; for (let i = 0; i < k.length; i++) h = (h * 31 + k.charCodeAt(i)) | 0; return (h >>> 0).toString(36) + ':' + k.length;
  }
  // 다른 저장(클라우드)으로 통째로 바꾸기
  function replace(obj) { S = Object.assign(fresh(), obj || {}); awayFrom = S.last || 0; Life.ensure(); Pets.ensure(); Story.ensure(); if (typeof Decor !== 'undefined') Decor.ensure(); migrate(); save(); apply(); }
  function save() { if (!S) return; S.last = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  function load() {
    try { const raw = localStorage.getItem(KEY); if (raw) S = Object.assign(fresh(), JSON.parse(raw)); } catch (e) {}
    if (!S) S = fresh();
    loadedFp = fingerprint(S); loadedTotal = S.total || 0; // 켜자마자(자동 수확 · 오프라인 보상 전) 이 기기 기록의 모습 → 서버 기록과 비교할 때 씀
    awayFrom = S.last || 0; // 켜자마자 다른 곳에서 저장해도 자리 비운 시간이 사라지지 않게 미리 기억
    Life.ensure(); Pets.ensure(); Story.ensure(); if (typeof Decor !== 'undefined') Decor.ensure();
    migrate();
  }
  function migrate() {
    // 1.1.1 저장의 소환·완료 단계는 새로 들어간 졸개 안내 2단계를 건너뛴다.
    if (S.tutVersion !== 2) {
      if (typeof S.tut === 'number' && S.tut >= 2 && S.tut <= 4) S.tut += 2;
      S.tutVersion = 2;
    }
    if (S.kind && S.name && !S.nickSet) S.nickSet = true; // 예전에 만든 캐릭터: 처음 정한 이름을 닉네임으로
    if (S.reborn > 0 && !S.rbMig && typeof Decor !== 'undefined') { // 윤회 업데이트 전에 윤회한 사람: 그동안 받았어야 할 윤회석 · 기념 소품 · 5환 봉황을 한 번에 지급
      S.rbMig = 1; let st = 0; for (let k = 0; k < S.reborn; k++) st += 2 + k;
      S.rbStone = (S.rbStone || 0) + st; const gifts = Decor.grantRb(Math.min(5, S.reborn)).map(d => d.id);
      let pet = null; if (S.reborn >= 5 && !(S.pets && S.pets.yunhoe)) { S.pets = S.pets || {}; S.pets.yunhoe = 1; pet = 'yunhoe'; }
      S.rbCatch = { stones: st, gifts, pet };
    } else if (!S.rbMig) S.rbMig = 1;
    if (S.perm2) { S.perm2 = false; S.sealUntil = Math.max(S.sealUntil || 0, Date.now() + 7 * 86400e3); } // 영구 인장 → 7일 인장으로 바뀜
  }
  // 자리 비운 시간 보상 (졸개들이 대신 거둠, 효율은 BAL 설정)
  let awayFrom = 0;
  // 자리 비운 시각: 앱이 뒤로 가거나 멈춘 순간을 따로 적어 둠 (켜 둔 동안 5초마다 하는 저장이 S.last 를 바꿔도 사라지지 않게)
  // 아이폰: 앱이 돌아올 때 타이머가 '다시 보임' 신호보다 먼저 돌면 S.last 가 지금으로 바뀌어 보상이 0이 되던 문제를 막음
  function markAway(t = Date.now()) { if (!S) return; S.awayAt = S.awayAt ? Math.min(S.awayAt, t) : t; }
  function offline() {
    // offPaid: 이미 보상을 계산해 준 시각. 그 전 시간은 다시 쳐 주지 않음 (보상 받은 뒤 멈춤 감지·재접속으로 같은 시간을 또 받던 문제)
    const marks = [awayFrom, S.awayAt].filter(Boolean), from = Math.max(marks.length ? Math.min(...marks) : S.last, S.offPaid || 0); awayFrom = 0; S.awayAt = 0;
    const away = Math.max(0, (Date.now() - from) / 1000);
    const pend = S.offPend; // 계산은 했지만 아직 안 받은 보상 (창을 띄운 채 앱을 껐거나 광고가 실패함)
    if (!S.kind || (away < 60 && !pend)) return null;
    let secs = 0, amt = 0;
    if (away >= 60) { S.offPaid = Date.now(); secs = Math.min(away, offHours() * 3600); amt = incomePerSec(true) * secs * BAL.OFFLINE_RATE; }
    const o = { away: away >= 60 ? away : 0, secs, amt, capped: away > secs && away >= 60 };
    if (pend) { o.secs += pend.secs || 0; o.amt += pend.amt || 0; o.away += pend.away || 0; o.capped = o.capped || !!pend.capped; }
    S.offPend = { secs: o.secs, amt: o.amt, away: o.away, capped: o.capped }; save();
    return o;
  }
  function reset() { try { localStorage.removeItem(KEY); } catch (e) {} S = fresh(); Life.ensure(); Pets.ensure(); Story.ensure(); apply(); }

  // ---------- 저승 시즌 패스 ----------
  const pNow = () => Date.now() + ((typeof Native !== 'undefined' && Native.isApp && Native.isApp()) ? 0 : (window.__evShift || 0));   // 미리보기(웹)에서만 날짜 옮겨 시험
  const passSeason = (t = pNow()) => kstDay(t).slice(0, 7);
  // 레벨업 한정 패키지: 이번 환에서 처음 오른 레벨만 · 업데이트 전에 이미 지난 레벨은 열지 않음
  function lvpSt() {
    const r = S.reborn || 0;
    if (!S.lvPack || S.lvPack.r !== r) { const L = level(); S.lvPack = { r, seen: {}, at: {}, got: {} }; Object.keys(LV_PACK).forEach(t => { if (L >= +t) S.lvPack.seen[t] = 1; }); }
    return S.lvPack;
  }
  function lvpCheck() {   // 새로 오른 기준 레벨이 있으면 (가장 높은 것 하나만) 30분 판매를 열고 그 레벨을 돌려줌
    const st = lvpSt(), L = level(), hit = Object.keys(LV_PACK).filter(t => L >= +t && !st.seen[t]); if (!hit.length) return 0;
    hit.forEach(t => (st.seen[t] = 1)); const t = hit[hit.length - 1]; st.at[t] = Date.now() + LV_PACK_MIN * 60e3; save(); return +t;
  }
  const lvpActive = () => { const st = lvpSt(), now = Date.now(); return Object.keys(st.at).filter(t => st.at[t] > now && !st.got[t]).map(Number); };
  const lvpOffer = tier => lvpActive().find(t => LV_PACK[t] === tier) || 0;
  const lvpLeft = t => Math.max(0, ((lvpSt().at[t] || 0) - Date.now()) / 1000);
  // 새 세계 도착 패키지 (BAL.mapsOn): S.wPack = { seen: {세계: 1}, at: {세계: 끝나는 시각}, got: {세계: 1} } · 환생해도 지우지 않음 (계정당 한 번)
  // 처음 확인할 때 이미 와 있는 세계는 열지 않음 (업데이트 · mapsOn 켜기 전에 지난 세계)
  const wpOn = () => !!(typeof BAL !== 'undefined' && BAL.mapsOn && BAL.worldPackOn);
  function wpSt() {
    const ob = v => v && typeof v === 'object' && !Array.isArray(v);
    if (!ob(S.wPack)) { S.wPack = { seen: {}, at: {}, got: {} }; for (let w = 1; w <= Math.min(W_PACK_N, S.reborn || 0); w++) S.wPack.seen[w] = 1; }
    ['seen', 'at', 'got'].forEach(k => { if (!ob(S.wPack[k])) S.wPack[k] = {}; });   // 깨진 저장(형식이 다른 칸)은 새로 만듦
    return S.wPack;
  }
  function wpCheck() {   // 환생으로 새 세계에 들어왔으면 24시간 판매를 열고 그 세계를 돌려줌
    if (!wpOn()) return 0; const st = wpSt(), w = Math.min(W_PACK_N, S.reborn || 0); if (w < 1 || st.seen[w]) return 0;
    st.seen[w] = 1; // 이미 열린 상품은 약속한 만료 시각까지 유지
    if (st.got[w]) { save(); return 0; } st.at[w] = Date.now() + W_PACK_H * 3600e3; save(); return w;
  }
  const wpActive = () => { if (!wpOn()) return []; const st = wpSt(), now = Date.now(); return Object.keys(st.at).filter(w => st.at[w] > now && !st.got[w]).map(Number); };
  const wpOffer = w => wpActive().includes(w) ? w : 0;
  const wpLeft = w => Math.max(0, ((wpSt().at[w] || 0) - Date.now()) / 1000);
  function passSt() { const se = passSeason(); if (!S.pass || S.pass.s !== se) S.pass = { s: se, xp: 0, paid: false, f: [], p: [] }; return S.pass; }
  const passPaid = () => !!passSt().paid;
  const passLv = () => Math.min(PASS.LV, Math.floor(passSt().xp / PASS.XP));
  function passDaysLeft() { const k = new Date(pNow() + 9 * 3600e3), y = k.getUTCFullYear(), m = k.getUTCMonth(), last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate(); return last - k.getUTCDate() + 1; }   // 오늘 포함
  // ===== 신입 차사 7일 수련: 계정을 만든 날(한국 시간)부터 하루에 5개씩 열림 · 14일째까지 받을 수 있음 =====
  // 할 일 k: 행동 횟수(s.cnt · s.nbc 누적) 또는 상태(rank · minion · decor · fishkind) · 할 일마다 옥 + 혼(날마다 늘어남) · 하루치를 다 받으면 소환권, 7일째는 소품까지
  const NB_DAYS = [
    [['tap', 30, '혼령을 직접 터치해서 거두기'], ['buy', 10, '수련 올리기'], ['wraith', 1, '원귀 퇴치하기'], ['fish', 1, '연못가 낚시꾼에게서 물고기 낚기'], ['fortune', 1, '무당에게 오늘의 운세 보기']],
    [['rank', 1, '말단 차사로 승진하기'], ['minion', 3, '졸개 모으기'], ['tgift', 1, '접속 선물 받기'], ['soul', 300, '혼 거두기'], ['fish', 3, '물고기 낚기']],
    [['pull', 10, '영물 · 부적 소환하기'], ['quest', 4, '일일 의뢰 끝내기'], ['harvest', 1, '꽃밭에서 꽃 수확하기'], ['judge', 2, '집무실에서 망자 심판하기'], ['docs', 1, '집무실 결재 서류 처리하기']],
    [['parade', 1, '백귀야행 마치기'], ['attend', 3, '출석하기'], ['buy', 100, '수련 올리기'], ['offer', 1, '산신령에게 공양 올리기'], ['fish', 8, '물고기 낚기']],
    [['rank', 2, '차사로 승진하기'], ['send', 2, '졸개 파견 보내기'], ['tower', 1, '저승탑 층 돌파하기'], ['qbonus', 1, '일일 의뢰 보너스 받기'], ['fishkind', 5, '물고기 도감 5종 모으기']],
    [['pull', 30, '영물 · 부적 소환하기'], ['wraith', 20, '원귀 퇴치하기'], ['brew', 1, '주막에서 탕약 달이기'], ['tower', 5, '저승탑 층 돌파하기'], ['fish', 15, '물고기 낚기']],
    [['decor', 1, '집무실에 소품 놓기'], ['attend', 5, '출석하기'], ['buy', 300, '수련 올리기'], ['harvest', 5, '꽃밭에서 꽃 수확하기'], ['fishkind', 10, '물고기 도감 10종 모으기']],
  ];
  const kNum = t => Math.floor((t + 9 * 3600e3) / 864e5);   // 한국 시간 날짜 번호
  const nbDay = () => kNum(Date.now()) - kNum(S.created || Date.now()) + 1;   // 오늘이 신입 며칠째인지
  function nbHave(k) { const c = S.cnt || {}, b = S.nbc || {};
    if (k === 'rank') return S.reborn ? 9 : S.rank; if (k === 'minion') return minions(); if (k === 'decor') return typeof Decor !== 'undefined' ? Decor.ensure().placed.length : 0;
    if (k === 'fishkind') return typeof Fish !== 'undefined' ? Fish.got() : 0;
    if (['tap', 'buy', 'wraith', 'harvest', 'send', 'brew', 'fish', 'fortune', 'offer', 'soul', 'judge', 'docs'].includes(k)) return c[k] || 0; return b[k] || 0; }
  const nbSt = () => (S.nb = S.nb || { got: {} });
  const nbTotal = () => NB_DAYS.reduce((a, D) => a + D.length, 0);
  const nbDone = () => NB_DAYS.every((D, d) => D.every((_, i) => nbSt().got[d + '-' + i]));
  const nbOn = () => !!S.kind && S.created > 0 && nbDay() <= BAL.nbWindow && !nbDone();
  const nbCan = (d, i) => { const T = NB_DAYS[d] && NB_DAYS[d][i]; return !!T && nbOn() && d < nbDay() && !nbSt().got[d + '-' + i] && nbHave(T[0]) >= T[1]; };
  const nbDayDone = d => NB_DAYS[d].every((_, i) => nbSt().got[d + '-' + i]);
  const nbMin = d => BAL.nbMin + BAL.nbMinStep * d;   // 할 일 하나에 혼 몇 분치
  function nbClaim(d, i) { if (!nbCan(d, i)) return null; const st = nbSt(); st.got[d + '-' + i] = 1; S.jade += BAL.nbJade; const sv = incomePerSec(true) * 60 * nbMin(d); gain(sv); const rw = { jade: BAL.nbJade, souls: sv };
    if (nbDayDone(d)) { const tk = d === NB_DAYS.length - 1 ? BAL.nbTk7 : BAL.nbTk; S.tickets = (S.tickets || 0) + tk; rw.tickets = tk; if (d === NB_DAYS.length - 1 && typeof Decor !== 'undefined' && Decor.grantId('nb_sprout')) rw.decor = 'nb_sprout'; }
    save(); return rw; }
  const nbAny = () => nbOn() && NB_DAYS.some((D, d) => D.some((_, i) => nbCan(d, i)));   // 받을 게 있으면 빨간 점
  function passXp(src, k = 1) { if (S) { S.nbc = S.nbc || {}; S.nbc[src] = (S.nbc[src] || 0) + k; }   // 신입 수련용 누적 횟수 (소환 · 출석 · 의뢰 · 백귀야행 · 탑 · 접속 선물 · 원귀)
    const n = (PASS.SRC[src] || 0) * k; if (!n || !S) return 0; const p = passSt(), lv0 = passLv();
    if (src === 'wraith') { const d = today(); if (!p.wd || p.wd.d !== d) p.wd = { d, n: 0 }; if (p.wd.n >= PASS.WRAITH_DAY) return 0; p.wd.n++; }
    p.xp = Math.min(PASS.LV * PASS.XP, p.xp + n); return passLv() > lv0 ? passLv() : 0; }
  function passTk(n) { if (n > 0) passXp('pull', n); }   // 소환 1회마다 (소환권 · 옥 · 광고 모두)
  const passCan = () => { const p = passSt(), lv = passLv(); for (let i = 1; i <= lv; i++) { if (!p.f.includes(i) || (p.paid && !p.p.includes(i))) return true; } return false; };
  // r: 서버 pass_claim 결과 { ok, paid, jade, tk, nf, np, f, p } → 옥 · 소환권은 서버 숫자대로, 혼 · 부적은 새로 받은 단계의 표대로
  function passGrant(r) {
    if (!r || !r.ok || r.season !== passSeason()) return null; const p = passSt(); let hours = 0, boost = 0;
    if (r.paid) p.paid = true;
    (r.np || []).forEach(lv => { const w = PASS_REW(lv, 'p'); hours += w.hours || 0; boost += w.boost || 0; });
    (r.nf || []).forEach(lv => { const w = PASS_REW(lv, 'f'); hours += w.hours || 0; boost += w.boost || 0; });
    p.f = (r.f || []).slice(); p.p = (r.p || []).slice();
    const jade = +r.jade || 0, tk = +r.tk || 0;
    S.jade += jade; S.tickets = (S.tickets || 0) + tk;
    if (hours) gain(incomePerSec(true) * 3600 * hours);
    if (boost) addBoost(boost);
    apply(); save(); return { jade, tk, hours, boost, n: (r.nf || []).length + (r.np || []).length };
  }
  // 서버 없이 시험할 때(테스트 페이지): 서버와 같은 규칙으로 바로 지급
  function passLocal(upto, one, tr) { const p = passSt(), nf = [], np = []; let jade = 0, tk = 0; const cap = Math.min(upto, passLv());
    for (let lv = one || 1; lv <= (one || cap) && lv <= cap; lv++) { if (tr === 'p') { if (p.paid && !p.p.includes(lv)) { np.push(lv); const w = PASS_REW(lv, 'p'); jade += w.jade || 0; tk += w.tk || 0; } continue; } if (!p.f.includes(lv)) { nf.push(lv); const w = PASS_REW(lv, 'f'); jade += w.jade || 0; tk += w.tk || 0; } if (tr !== 'f' && p.paid && !p.p.includes(lv)) { np.push(lv); const w = PASS_REW(lv, 'p'); jade += w.jade || 0; tk += w.tk || 0; } }
    return { ok: true, season: passSeason(), paid: p.paid, jade, tk, nf, np, f: p.f.concat(nf), p: p.p.concat(np) }; }

  return {
    mapCan, mapPos, mapGo, mapCap, mapCapAt, mapCur, walkMul, walkMulAt,
    rankLv, festLeft, festStart, d2Ready, d2Claim, fun, FUN,
    get S() { return S; }, lv, load, save, apply, reset, replace,
    value, valueBase, incomePerSec, walk, spawn, reap, minions, mWalk, mReap, avgTier, offHours, tierProbs, tapDmg, wraithDps, drillMul, boosting,
    eff, cost, maxBuy, buy, nextRank, level, ulv, uxp, xpNeed, MAX_LEVEL, canTest, testHp, promote, canReborn, roomRank, reborn, rebornMult, PERKS, perkLv, perkCost, buyPerk, get PERK_RESET_JADE() { return BAL.PERK_RESET_JADE; }, perkSpent, resetPerks, get STONE_EX_JADE() { return BAL.STONE_EX_JADE; }, get STONE_EX_N() { return BAL.STONE_EX_N; }, stoneExLeft, buyStones, stoneGain, lateOf,
    PASS, PASS_REW, PASS_T, passSum, passSt, passPaid, passLv, passDaysLeft, passXp, passTk, passCan, passGrant, passLocal, passSeason,
    lvpCheck, lvpActive, lvpLeft, LV_PACK, wpCheck, wpActive, wpLeft, wpSt, W_PACK_H, monthDays, monthOn, monthGrant, MONTH_RE, monthBoard, rankPackOpen, rankPackBought, BALREF: { PASS, PASS_T, MONTH: SHOP_IAP.find(p => p.id === 'monthly'), towerHard: TOWER_HARD, towerBossHp: TOWER_BOSS_HP, champBonus: CHAMP_BONUS, LATE, PERKS, MINION_CAP_JADE, TW_SK }, champBonus, CHAMP_BONUS, weekRec, weekCombo, weekWraith, kstWeek, towerRec, MUG_MAX, mugOpen, towerNext, NB_DAYS, nbDay, nbHave, nbOn, nbCan, nbClaim, nbDayDone, nbAny, nbSt, nbMin, nbTotal, towerBoss, towerLimit, towerHp, towerTap, towerRunsLeft, towerAdLeft, towerStart, towerClear, towerRevive, get TOWER_REVIVE() { return BAL.towerRevive; }, TW_SK, TW_A_MAX, get TOWER_POW() { return BAL.towerPow; }, get TOWER_RESPEC() { return BAL.towerRespec; }, towerSk, towerPicks, towerCanUp, towerPick, towerRespec, towerPow, towerScore, TOWER_MAX, get TOWER_RUNS() { return BAL.towerRuns; }, get TOWER_AD() { return BAL.towerAd; }, get TOWER_JADE() { return BAL.towerJade; }, get TOWER_TK() { return BAL.towerTk; }, sealCount, SEAL_MAX, collect, gain, mainBoost, minionUnits, get ELITE() { return BAL.ELITE; }, umax, minionCap, minionCapCost, buyMinionCap, MINION_CAP_JADE, addBoost, markAway, claimOffline: (pending, twice) => {
      if (!pending || pending !== S.offPend) return false;
      S.offPend = null;
      gain(pending.amt * (twice ? 2 : 1));
      save(); return true;
    }, get OFFLINE_RATE() { return BAL.OFFLINE_RATE; }, fingerprint, loadedFp: () => loadedFp, loadedTotal: () => loadedTotal, adLeft, useAd, attendState, attend, iap, jadeBuy, jadeCost, jadeLeft, jadeMaxed, iapLeft, sealLeft, offline, get OFFLINE_RATE() { return BAL.OFFLINE_RATE; },
  };
})();

// 숫자 표기: 만 · 억 · 조 · 경 · 해
function fmt(n) {
  if (n > 0 && n < 1) n = 1; // 0.몇은 1로 표시 (획득도 최소 1)
  if (n < 10) { const t = Math.floor(n * 10) / 10; return t % 1 ? t.toFixed(1) : String(t); } // 한 자리 수는 소수점 한 자리 (1.2 · 6.6 · 9.3)
  n = Math.floor(n);
  if (n < 1e4) return n.toLocaleString('ko-KR');
  const units = [['극', 1e48], ['재', 1e44], ['정', 1e40], ['간', 1e36], ['구', 1e32], ['양', 1e28], ['자', 1e24], ['해', 1e20], ['경', 1e16], ['조', 1e12], ['억', 1e8], ['만', 1e4]];
  for (const [u, v] of units) if (n >= v) { const x = n / v; const t = x >= 100 ? String(Math.floor(x)) : (x >= 10 ? x.toFixed(1) : x.toFixed(2)).replace(/\.?0+$/, ''); return t + u; }
  return String(n);
}
function fmtTime(sec) {
  sec = Math.floor(sec);
  const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
  return h ? (m ? `${h}시간 ${m}분` : `${h}시간`) : m ? (s ? `${m}분 ${s}초` : `${m}분`) : `${s}초`;
}
