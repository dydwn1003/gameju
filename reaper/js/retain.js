// ===== 오래 즐기는 장치 (맵 대개편 · BAL.mapsOn 일 때만) =====
// 일일 퀘스트(다 하면 보너스 상자 하루 1번) · 연속 출석 7/14/28일 보상 · 지역 업적(지역마다 별 · 계정당 1번 · 할 일 중 BAL.raNeed 개만 하면 됨) · 세계 칭호(칭호마다 혼 수입 +BAL.titleBuff, 영구)
// · 이번 주 테마 세계(지역 의뢰 · 지역 이벤트 보상 ×BAL.wkMul) · 우두머리 원귀(하루 BAL.nwDay 마리) · 복귀 선물 · 지역 첫 방문 기록
// 기록: Game.S.ret = { tg: 상자 받은 날, at: {n 연속, d 마지막 출석일, g: {n: 1}}, seen: {지역키: 1}, nk: {지역키: 우두머리 퇴치 수}, nw: {d, n}, dw: {d, n},
//        ach: {지역키: 1 별 보상}, tt: {세계: 1 칭호}, title: 고른 세계(-1 없음), cb: 마지막 복귀 선물 시각, rqd: {지역키: 1 지역 의뢰 끝낸 적}, wf: {세계: 1 완주 연출} }
// 보상은 모두 기록 키(날짜 · 지역 · 세계 · 출석 횟수)로 한 번만 → 지역 왕복 · 새로 켜기 · 윤회로 다시 받지 못함
const RET_TITLE = ['입문 길잡이', '삼도천 뱃사공', '황천 숲지기', '염라전 판관', '나락 순례자', '윤회의 바다 항해사'];
const Ret = (() => {
  const on = () => typeof BAL !== 'undefined' && !!BAL.mapsOn && typeof WORLDS !== 'undefined' && typeof Game !== 'undefined' && !!Game.S;
  // 기기 시계 되돌리기 막기: 지금까지 본 가장 늦은 시각(r.tm)을 기준 날로 씀 → 시계를 앞으로 돌려 받은 뒤 되돌려도 같은 날로 남음
  // 단, 저장된 시각이 지금보다 이틀 넘게 앞서면(시계를 실수로 크게 앞당겼던 경우 · 깨진 값) 지금으로 되돌려 일일 보상이 오래 막히지 않게
  function hw() { const s = Game.S; if (!s.ret || typeof s.ret !== 'object' || Array.isArray(s.ret)) s.ret = {}; const n = Date.now(), t = +s.ret.tm; if (!(t >= n) || !isFinite(t) || t - n > 48 * 3600e3) s.ret.tm = n; return s.ret.tm; }
  const day = () => kstDay(hw());
  const dayOr = () => (on() ? day() : kstDay());   // 지역 의뢰 · 지역 콘텐츠 하루 기준 (대개편 꺼짐이면 예전 그대로)
  const dayN = d => Math.floor(Date.parse(d + 'T00:00:00Z') / 864e5);
  function st() {
    hw(); const r = Game.S.ret, ob = v => v && typeof v === 'object' && !Array.isArray(v);   // 깨진 저장(형식이 다른 칸)은 새로 만듦
    if (!ob(r.at)) r.at = { n: 0, d: '', g: {} }; if (!ob(r.at.g)) r.at.g = {}; r.at.n = +r.at.n || 0; if (typeof r.at.d !== 'string') r.at.d = '';
    ['seen', 'nk', 'ach', 'tt', 'rqd', 'wf'].forEach(k => { if (!ob(r[k])) r[k] = {}; });
    const d = day(); if (!ob(r.nw) || r.nw.d !== d) r.nw = { d, n: 0 }; if (!ob(r.dw) || r.dw.d !== d) r.dw = { d, n: 0 };
    if (typeof r.title !== 'number') r.title = -1;
    return r;
  }
  const hrsSouls = h => (h > 0 ? Game.incomePerSec(true) * 3600 * h : 0);
  function pay(jade, tk, hrs) { const s = Game.S, souls = hrsSouls(hrs); if (jade) s.jade += jade; if (tk) s.tickets = (s.tickets || 0) + tk; if (souls > 0) Game.gain(souls); Game.save(); return { jade: jade || 0, tk: tk || 0, souls }; }

  // ---------- 일일 퀘스트 ----------
  // [아이디, 이름, 지금, 목표] · 핵심 3가지만: 출석 · 일일 의뢰 · (지역 의뢰 → 없으면 지역 사람 부탁 → 없으면 원귀 3마리)
  function goals() {
    if (!on()) return [];
    const s = Game.S, r = st(), out = [];
    out.push(['att', '출석하기', Game.attendState().can ? 0 : 1, 1]);
    const ql = (s.quest && s.quest.day === kstDay() && Array.isArray(s.quest.list) && s.quest.list) || []; out.push(['quest', '일일 의뢰 끝내기', ql.filter(q => q.claimed).length, Math.max(1, ql.length || 4)]);   // 일일 의뢰는 1.1.1 기준(실제 날짜)과 같게
    const nt = Life.nqToday();
    if (typeof regionNow === 'function' && regionNow()) { const q = s.rq && s.rq.day === day() ? s.rq : null; out.push(['rq', '지역 의뢰 끝내기', q && q.claimed ? 1 : 0, 1]); }
    else if (nt[1]) out.push(['nq', '지역 사람 부탁 들어주기', Math.min(1, nt[0]), 1]);
    else out.push(['wr', '원귀 물리치기', Math.min(3, r.dw.n), 3]);
    return out;
  }
  const goalsDone = () => { const g = goals(); return g.length > 0 && g.every(x => x[2] >= x[3]); };
  const tgGot = () => on() && st().tg === day();
  const tgReady = () => on() && !tgGot() && goalsDone();
  function tgClaim() { if (!tgReady()) return null; st().tg = day(); return pay(BAL.tgJade || 0, BAL.tgTk || 0, BAL.tgHrs || 0); }
  function wraithKill() { if (!on()) return; st().dw.n++; }

  // ---------- 연속 출석 (출석부와 따로 셈 · 하루 빠져도 이어짐, 이틀 이상 빠지면 절반) ----------
  const AT_MS = [7, 14, 28];
  const atRw = m => (m === 28 ? [BAL.at28Jade, BAL.at28Tk, BAL.at28Hrs] : m === 14 ? [BAL.at14Jade, BAL.at14Tk, 0] : [BAL.at7Jade, BAL.at7Tk, 0]).map(v => v || 0);
  // 28일마다 한 바퀴: 7 · 14 · 28 → 35 · 42 · 56 …
  const atMile = n => { const c = n % 28; return c === 7 ? 7 : c === 14 ? 14 : c === 0 && n > 0 ? 28 : 0; };
  function atNext(n) { for (let k = n + 1; k <= n + 28; k++) if (atMile(k)) return { at: k, m: atMile(k) }; return null; }
  // 오늘 출석한 뒤 부름: 연속 일수를 올리고, 기념일이면 보상 (출석 횟수 n 으로 한 번만)
  function attended() {
    if (!on()) return null; const r = st(), a = r.at, d = day(); if (a.d === d) return null;
    const gap = a.d ? dayN(d) - dayN(a.d) : 1;
    a.n = gap <= 2 ? a.n + 1 : Math.floor(a.n / 2) + 1; a.d = d;
    const m = atMile(a.n); if (!m || a.g[a.n]) { Game.save(); return null; }
    a.g[a.n] = 1; const [j, t, h] = atRw(m); const out = pay(j, t, h); out.m = m; out.n = a.n; return out;
  }
  // 화면용: 지금 연속 일수(오늘 아직 안 했으면 하면 몇 일째가 되는지 포함), 끊김 여부
  function atInfo() {
    if (!on()) return null; const a = st().at, d = day(), gap = a.d ? dayN(d) - dayN(a.d) : 0;
    const broken = gap > 2, n = a.d === d ? a.n : broken ? Math.floor(a.n / 2) : a.n;
    return { n, today: a.d === d, broken, next: atNext(n), grace: gap === 2 };
  }

  // ---------- 지역 업적 (지역마다 별 하나 · 다 하면 옥 한 번) ----------
  function achList(w, i) {
    const L = WORLDS[w] && WORLDS[w][i]; if (!L) return [];
    const r = st(), out = [];
    out.push(['dex', '지역 도감 완성', Life.rdexFull(L)]);
    if (L.soul) out.push(['soul', '지역 혼 거두기', Life.rsdHas(L.key)]);
    if (typeof RX_SP !== 'undefined' && RX_SP[L.key]) out.push(['hide', '숨은 장소 찾기', Rx.hideHas(L.key)]);
    if (L.rq) out.push(['rq', '지역 의뢰 끝내기', !!r.rqd[L.key]]);
    if (L.wv != null) out.push(['boss', '우두머리 원귀 물리치기', (r.nk[L.key] || 0) > 0]);
    return out;
  }
  // 별 조건: 지역 할 일 가운데 BAL.raNeed 개(기본 3)만 하면 됨 (할 일이 그보다 적은 지역은 전부)
  const achNeed = a => Math.max(1, Math.min(a.length, BAL.raNeed > 0 ? Math.floor(BAL.raNeed) : a.length));
  const achFull = (w, i) => { const a = achList(w, i); return a.length > 0 && a.filter(x => x[2]).length >= achNeed(a); };
  const achGot = key => !!(on() && st().ach[key]);
  function achClaim(w, i) {
    if (!on()) return null; const L = WORLDS[w] && WORLDS[w][i]; if (!L || !achFull(w, i)) return null; const r = st(); if (r.ach[L.key]) return null;
    r.ach[L.key] = 1; const out = pay(BAL.raJade || 0, 0, 0); out.title = titleCheck(w); return out;
  }
  // 수집 한 번에 받기: 받을 수 있는 별을 모두 받고 옥을 한 번에 지급 (기록을 먼저 남기고 저장 한 번 · 두 번 눌러도 이미 받은 별은 건너뜀)
  function achClaimAll() {
    if (!on()) return null; const L = achReady(); if (!L.length) return null; const r = st(), tl = [];
    L.forEach(x => { r.ach[x.L.key] = 1; });
    const ws = [...new Set(L.map(x => x.w))]; ws.forEach(w => { const t = titleCheck(w); if (t) tl.push(t); });
    const out = pay((BAL.raJade || 0) * L.length, 0, 0); out.n = L.length; out.titles = tl; return out;
  }
  // 받을 수 있는 별 (갈 수 있는 지역만)
  function achReady() {
    if (!on()) return []; const out = [];
    WORLDS.forEach((W, w) => W.forEach((L, i) => { if (L && Game.mapCan(w, i) && !st().ach[L.key] && achFull(w, i)) out.push({ w, i, L }); }));
    return out;
  }
  const regs = w => WORLDS[w].map((L, i) => (L ? i : -1)).filter(i => i >= 0);
  const stars = w => regs(w).filter(i => st().ach[WORLDS[w][i].key]).length;
  // 세계 칭호: 그 세계 지역 별을 모두 받으면 · 가진 칭호마다 혼 수입 +BAL.titleBuff (영구 · 최대 BAL.titleMax · 오프라인 수입도 같이)
  function titleCheck(w) { const r = st(); if (r.tt[w] || stars(w) < regs(w).length) return null; r.tt[w] = 1; if (r.title < 0) r.title = w; Game.save(); return { w, name: RET_TITLE[w] }; }
  const titles = () => (on() ? Object.keys(st().tt).map(Number).sort() : []);
  function titleSet(w) { if (!on()) return false; const r = st(); if (w >= 0 && !r.tt[w]) return false; r.title = w; Game.save(); return true; }
  // 칭호 효과 (혼 1개 가치에 곱함 · 대개편 꺼짐이면 1 → 1.1.1 그대로)
  function titleN() { const r = Game.S && Game.S.ret, t = r && r.tt; if (!t || typeof t !== 'object') return 0; let n = 0; for (const k in t) if (t[k] && +k >= 0 && +k < RET_TITLE.length) n++; return n; }
  const titlePct = () => (on() && BAL.titleOn ? Math.min(BAL.titleMax || 0, titleN() * (BAL.titleBuff || 0)) : 0);
  const titleMul = () => 1 + titlePct();
  const titleNow = () => { if (!on()) return ''; const t = st().title; return t >= 0 && st().tt[t] ? RET_TITLE[t] : ''; };

  // ---------- 이번 주 테마 세계 (모두 같은 세계 · 매주 월요일 다음 세계로) ----------
  function wkWorld() { if (!on()) return -1; return Game.kstWeek() % WORLDS.length; }
  const wkOpen = () => wkWorld() >= 0 && wkWorld() <= (Game.S.reborn || 0);
  const wkMul = w => (on() && w === wkWorld() ? Math.max(1, BAL.wkMul || 1) : 1);

  // ---------- 우두머리 원귀 (지역마다 가끔 · 하루 BAL.nwDay 마리까지 보상) ----------
  const nwLeft = () => (on() ? Math.max(0, (BAL.nwDay || 0) - st().nw.n) : 0);
  const nwRoll = () => nwLeft() > 0 && typeof regionNow === 'function' && !!regionNow() && Math.random() < (BAL.nwP || 0);
  function nwKill(key) { if (!on() || !nwLeft()) return null; const r = st(); r.nw.n++; r.nk[key] = (r.nk[key] || 0) + 1; return pay(BAL.nwJade || 0, 0, BAL.nwHrs || 0); }

  // ---------- 지역 의뢰 기록 (업적용) ----------
  function rqDone(key) { if (on() && key) { st().rqd[key] = 1; Game.save(); } }

  // ---------- 지역 첫 방문 ----------
  function visit(key) { if (!on() || !key) return 0; const r = st(); if (r.seen[key]) return 1; r.seen[key] = 1; Game.save(); return 2; }   // 2 처음 · 1 다시

  // ---------- 복귀 선물 (BAL.cbDays 일 넘게 자리를 비웠다 돌아오면 · BAL.cbCool 일에 한 번) ----------
  function cbCheck(awaySec) {
    if (!on() || !Game.S.kind || Game.S.tut !== 'done') return null; const r = st();
    if (awaySec < (BAL.cbDays || 3) * 86400) return null;
    if (r.cb && hw() - r.cb < (BAL.cbCool || 14) * 864e5) return null;
    r.cb = hw(); const out = pay(BAL.cbJade || 0, BAL.cbTk || 0, BAL.cbHrs || 0); out.days = Math.floor(awaySec / 86400); return out;
  }

  // ---------- 진행 목표 (하나 끝나면 다음) ----------
  function nextGoals() {
    if (!on()) return []; const out = [], rn = regionNow && regionNow();
    if (rn) { const a = achList(rn.w, rn.i), d = a.filter(x => x[2]).length; out.push({ k: 'reg', name: rn.L.name, have: d, need: a.length, done: st().ach[rn.key] }); }
    const w = rn ? rn.w : Math.min(WORLDS.length - 1, Game.S.reborn || 0); out.push({ k: 'world', name: WORLD_NAME[w], have: stars(w), need: regs(w).length, title: RET_TITLE[w], done: !!st().tt[w] });
    let a = 0, b = 0; WORLDS.forEach((W, ww) => W.forEach((L, i) => { if (L && Game.mapCan(ww, i)) { const c = Life.rdexCount(L); a += c[0]; b += c[1]; } })); out.push({ k: 'dex', have: a, need: b });
    const nr = Game.nextRank(); if (nr) out.push({ k: 'rank', name: nr.name, have: Game.level(), need: nr.lv });
    return out;
  }
  // 지금 할 만한 다음 일 한 줄 (보상 팝업 아래 안내)
  function hint() {
    if (!on()) return null;
    if (tgReady()) return 'box';
    const g = goals().find(x => x[2] < x[3]); if (g) return g[0];
    return null;
  }
  // 받을 것이 있는지 (버튼 빨간 점)
  // 받을 것이 있는지 (목표 버튼 · 탭 빨간 점): 상자 · 지역 별 · 받을 수 있는 지역 의뢰 · 지역 사람 부탁 · 오늘 출석
  const dotDay = () => on() && (tgReady() || Game.attendState().can || Life.rqReady() || Life.nqReady());
  const dotStar = () => on() && achReady().length > 0;
  const dot = () => dotDay() || dotStar();
  return { on, day: dayOr, st, goals, goalsDone, tgGot, tgReady, tgClaim, wraithKill, attended, atInfo, atNext, atRw, achList, achNeed, achFull, achGot, achClaim, achClaimAll, achReady, titleN, titlePct, titleMul, stars, regs, titles, titleSet, titleNow, wkWorld, wkOpen, wkMul, nwLeft, nwRoll, nwKill, rqDone, visit, cbCheck, nextGoals, hint, dot, dotDay, dotStar };
})();
