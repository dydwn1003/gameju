// ===== 낚시 경쟁: 전설 출몰 (매일 한국 시간 18:00~23:00 · BAL.fishEvStart 부터 fishEvLen 분) · 오늘의 낚시왕 · 현상수배 =====
// - 출몰 중에는 미끼 1개 = 1번 던지기 (하루 낚시 횟수와 따로) · 한 번 출몰에 최대 100번 (서버가 알려 준 cap 을 따름)
// - 무엇이 잡힐지(이무기 · 등급 · 크기)와 미끼 개수 · 순위 · 현상금 선착순은 모두 서버(docs/fishing_event.sql)가 정하고 확인
// - BAL.fishEvOn 이 0 이면 아무것도 보이지 않음 (서버 select set_balance('{"fishEvOn": 1}') 로 켬)
// - 시험 페이지는 window.FISH_MOCK(함수 이름, 인자) 로 서버를 흉내 냄 (앱에는 없음)
const FishEv = (() => {
  const KST = 9 * 3600e3;
  // 출몰 시간: 한국 시간 자정부터 몇 분째에 시작해 몇 분 동안 (서버 fish_live 와 같아야 함 · 자정을 넘기지 않게)
  const START = () => (BAL.fishEvStart != null ? +BAL.fishEvStart : 1080), LEN = () => (BAL.fishEvLen != null ? +BAL.fishEvLen : 300);
  const hm = m => String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(Math.floor(m) % 60).padStart(2, '0');
  const timeTxt = () => hm(START()) + '~' + hm(START() + LEN()), startTxt = () => hm(START()), endTxt = () => hm(START() + LEN()), settleTxt = () => hm(START() + LEN() + 1);
  const S = () => Game.S;
  const kmin = (t = Date.now()) => { const d = new Date(t + KST); return d.getUTCHours() * 60 + d.getUTCMinutes() + d.getUTCSeconds() / 60; };
  const day = (t = Date.now()) => new Date(t + KST).toISOString().slice(0, 10);
  const on = () => !!BAL.fishEvOn;
  const live = () => on() && kmin() >= START() && kmin() < START() + LEN();
  const secLeft = () => (live() ? Math.max(0, Math.round((START() + LEN() - kmin()) * 60)) : 0);
  const secToStart = () => { const m = kmin(); return Math.max(0, Math.round((m < START() ? START() - m : 1440 - m + START()) * 60)); };
  const rankDay = () => (kmin() >= START() ? day() : day(Date.now() - 864e5));   // 출몰 시작 전에는 어제 결과
  const week = () => Math.floor((Date.now() + KST + 3 * 864e5) / (7 * 864e5));
  const weekLeft = () => { const W = 7 * 864e5; return (W - ((Date.now() + KST + 3 * 864e5) % W)) / 1000; };
  // 확률표 (서버와 같음) — 화면 안내용
  const RATE = { h: { im: 1.5, C: 50, B: 28, A: 14, S: 6.5, SS: 1.5 }, y: { im: 4.5, C: 30, B: 26, A: 23, S: 15, SS: 6 }, tr: 7, cap: 100, free: 5, ad: 3, drop: 3, keep: 15, kingMul: 1.5 };
  const ready = () => on() && (!!window.FISH_MOCK || (typeof Cloud !== 'undefined' && Cloud.ready() && Cloud.signedIn()));
  const call = async (fn, args) => { try { if (window.FISH_MOCK) return await window.FISH_MOCK(fn, args || {}); if (!Cloud.ready() || !Cloud.signedIn()) return null; return await Cloud.rpcRows(fn, args || {}); } catch (e) { return null; } };
  const dev = () => (typeof Stats !== 'undefined' ? Stats.devId() : '');
  const myId = () => (window.FISH_MOCK ? 'me' : (typeof Cloud !== 'undefined' && Cloud.uid && Cloud.uid()) || '');
  let st = null, stAt = 0, feed = [], feedAt = 0, onNews = null, lastNews = 0, loading = null;
  function fev() { const s = S(); if (!s.fev) s.fev = {}; return s.fev; }
  // 서버 상태를 저장에도 조금 남김 (오프라인에서도 낚시왕 버프 · 월정액 표시)
  function keep(r) { const f = fev(); f.king = r.king || null; f.pass = +r.pass || 0; if (r.b) f.b = r.b; if (Array.isArray(r.passLog)) f.pLog = r.passLog.slice(-90); if (r.passGot) f.pGot = r.day || day(); f.at = Date.now(); }
  async function refresh(force) {
    if (!ready()) return st;
    if (!force && st && Date.now() - stAt < 20e3) return st;
    if (loading) return loading;
    loading = (async () => { const r = await call('fish_ev_state', { p_dev: dev() }); if (r && r.ok) { st = r; stAt = Date.now(); keep(r); Game.save(); } return st; })();
    try { return await loading; } finally { loading = null; }
  }
  const stNow = () => st;
  const cap = () => (st && +st.cap > 0 ? +st.cap : RATE.cap);   // 하루 최대 던지기: 서버가 알려 준 값 (없으면 기본)
  // 낚시왕 월정액: 혜택 메뉴에서 하루 한 번 직접 받기 (금빛 미끼 5개) · 하루 한 번 · 기간은 서버가 결제 기록으로 확인
  let passBusy = false;
  async function passClaim() {
    if (passBusy) return null; passBusy = true;
    try {
      const r = await call('fish_pass_claim', { p_dev: dev() }); if (!r) return null;
      const f = fev(); if (r.until > 0) f.pass = +r.until;
      if (r.ok || r.claimed) { f.pGot = day(); f.pLog = (f.pLog || []).filter(d => d !== day()).concat(day()).slice(-90); if (st) st.passGot = true; }
      if (r.ok && st && r.y != null) st.y = r.y;
      Game.save(); return r;
    } finally { passBusy = false; }
  }
  const passOn = () => (fev().pass || 0) > Date.now();
  const passDays = () => Math.ceil(Math.max(0, (fev().pass || 0) - Date.now()) / 864e5);
  const passGot = () => fev().pGot === day();
  const passCan = () => on() && passOn() && !passGot();
  // 30일 판 (월급 봉투와 같은 방식): 지금 30일 구간의 날짜와 받은 날
  function passBoard() {
    const DAY = 864e5, until = fev().pass || 0, left = until - Date.now(); if (left <= 0) return null;
    const start = until - Math.ceil(left / DAY / 30) * 30 * DAY, log = new Set(fev().pLog || []), td = day(), out = [];
    for (let i = 0; i < 30; i++) { const t = start + i * DAY + 60e3, k = day(t); out.push({ n: i + 1, k, got: log.has(k), today: k === td, past: k < td }); }
    return out;
  }
  // 오늘의 낚시왕 버프: 하루 낚시 · 출몰 모두 S · SS 확률 ×1.5 (이무기 확률 · 크기는 그대로)
  const kingMe = () => { const k = fev().king; return !!(k && k.me && k.until > Date.now()); };
  const kingLeft = () => (kingMe() ? (fev().king.until - Date.now()) / 1000 : 0);
  const kingMul = () => (on() && kingMe() ? RATE.kingMul : 1);
  const kingId = () => { const k = fev().king; return k && k.until > Date.now() ? String(k.id) : ''; };
  async function cast(bait) {
    if (!live()) return { ok: false, why: 'time' };
    const r = await call('fish_ev_cast', { p_dev: dev(), p_bait: bait });
    if (!r) return { ok: false, why: 'net' };
    if (r.ok && st) { st.h = r.h; st.y = r.y; st.used = r.used; if (!st.best || r.score > st.best.score) st.best = { kind: r.kind, fish: r.fish, g: r.g, cm: r.cm, score: r.score }; if (r.bounty && r.bounty.ok) stAt = 0; }
    return r;
  }
  async function adBait() { const r = await call('fish_ev_ad', { p_dev: dev() }); if (r && st) { if (r.h != null) st.h = r.h; st.adLeft = r.adLeft; } return r; }
  // 원귀 · 백귀야행 · 저승탑에서 가끔 혼불 줍기 (확률은 여기서 · 하루 3개는 서버가 셈)
  const DROP = { w: 0.02, p: 0.25, t: 0.2 };
  let dropBusy = false;
  async function drop(src) {
    if (!ready() || dropBusy || Math.random() >= (DROP[src] || 0)) return null;
    if (st && st.day === day() && st.dropLeft <= 0) return null;
    dropBusy = true;
    try { const r = await call('fish_ev_drop', { p_dev: dev(), p_src: src }); if (r && st) { st.dropLeft = r.dropLeft; if (r.h != null) st.h = r.h; } return r && r.ok ? r : null; } finally { dropBusy = false; }
  }
  // 순위 (rankRow 모양으로)
  async function top(d) {
    const r = await call('fish_top', { p_day: d || rankDay() }); if (!r) return null;
    const me = myId();
    return { day: r.day, my: r.my || 0, total: r.total || 0, rows: (r.rows || []).map(x => Object.assign({}, x, { id: String(x.id), name: x.nick || '이름 모를 차사', me: String(x.id) === me, dc: typeof x.dc === 'string' ? x.dc.replace(/[^as]/g, '').slice(0, 2) : '' })) };
  }
  // 알림판: 이무기를 낚은 사람 (출몰 중 30초마다)
  async function pollFeed(force) {
    if (!ready() || (!force && Date.now() - feedAt < 30e3)) return feed; feedAt = Date.now();
    const r = await call('fish_feed', {}); if (Array.isArray(r)) { feed = r; const n = r[0]; if (n && n.at > lastNews) { const first = !lastNews; lastNews = n.at; if (!first && onNews) onNews(n); } }
    return feed;
  }
  // 현상수배 (서버가 정한 이번 주 3종) · 일반 낚시로 잡았을 때 자리 받기
  const bounty = () => { const b = (st && st.b) || fev().b; return b && +b.wk === week() ? b : null; };
  const slotOf = id => { const b = bounty(); if (!b) return ''; return ['A', 'S', 'SS'].find(k => b[k] === id) || ''; };
  const myWin = k => { const b = bounty(); return !!(b && b.win && (b.win[k] || []).some(w => w.me)); };
  async function bountyCheck(r) {   // r: Fish.land 결과 (일반 낚시)
    if (!r || r.tr || r.ev || r.legend || !ready()) return null;
    const k = slotOf(r.fish.id); if (!k || r.cm < Fish.bigMin(r.fish.id) || myWin(k)) return null;
    const x = await call('fish_bounty_claim', { p_dev: dev(), p_fish: r.fish.id, p_cm: r.cm });
    if (x && x.b) { if (st) st.b = x.b; fev().b = x.b; }
    return x;
  }
  const recText = x => (!x ? '' : x.kind === 'im' || x.fk === 'im' ? `이무기 ${((x.cm != null ? x.cm : x.fcm) / 100).toFixed(1)}m` : (x.kind || x.fk) === 't' ? '보물' : `${(Fish.F(x.fish || x.ff) || {}).name || ''} ${x.cm != null ? x.cm : x.fcm}cm`);
  // 결제 직후: 서버가 결제 기록을 받은 뒤 미끼를 다시 셈
  async function paid() { stAt = 0; for (let i = 0; i < 3; i++) { const y0 = st ? st.y : -1; await refresh(true); if (st && st.y !== y0) return st; await new Promise(r => setTimeout(r, 1500)); } return st; }
  return { on, live, ready, timeTxt, startTxt, endTxt, settleTxt, cap, secLeft, secToStart, rankDay, day, week, weekLeft, RATE, refresh, st: stNow, cast, adBait, drop, top, pollFeed, feed: () => feed, setNews: f => (onNews = f), passClaim, passOn, passDays, passGot, passCan, passBoard,
    kingMe, kingLeft, kingMul, kingId, bounty, slotOf, myWin, bountyCheck, recText, paid, myId, fev };
})();
