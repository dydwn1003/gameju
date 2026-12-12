// 퀘스트 목록 창(별 버튼 → 퀘스트 목록) 점검: 메뉴 줄 · 탭(메인/오늘/진행 중) · 가기 · 받기(한 번만) · 빨간 점 · 받았을 때 알림 · 대개편 꺼짐 · 4개 언어 글자 넘침
// node tools/qa/qlist.js <hooks 붙은 시험 페이지> [스크린샷 폴더]      (window.__TEST=1 · 서버 연결 없음)
const { open, closeAll } = require('./lib.js');
const fs = require('fs');
const file = process.argv[2], out = process.argv[3] || '';
const res = []; const ok = (n, c, x) => { res.push([c ? 'OK ' : 'NG ', n, c ? '' : (x || '')].join(' ')); };
const setup = p => p.evaluate(() => { const s = Game.S; s.reborn = 5; s.rank = 0; s.ret = {}; s.nq = {}; s.rx = {}; s.tut = 'done'; s.festUntil = 0; s.story.intro = true; Game.save(); });
const tab = async (p, t) => { await p.evaluate(t => UI._qlist(t), t); await p.waitForTimeout(350); };
const txt = p => p.evaluate(() => (document.querySelector('#modal.on') || { innerText: '' }).innerText);
const over = () => [...document.querySelectorAll('#modal.on *')].filter(e => e.clientWidth && e.offsetParent && e.scrollWidth > e.clientWidth + 2 && !/gl-body|mbox/.test(e.className) && !e.dataset.qlt /* 탭은 빨간 점이 살짝 밖으로 나오는 게 정상 → 아래 줄 수로 봄 */).map(e => e.className + ':' + e.textContent.slice(0, 24))
  .concat([...document.querySelectorAll('#modal.on .btn')].filter(b => b.offsetParent && b.getBoundingClientRect().height > 40).map(b => 'btn2줄:' + b.textContent.slice(0, 20)))
  .concat([...document.querySelectorAll('#modal.on [data-qlt]')].filter(b => b.getBoundingClientRect().height > 34).map(b => '탭2줄:' + b.textContent))
  .concat((() => { const m = document.querySelector('#modal.on .mbox'); if (!m) return []; const r = m.getBoundingClientRect(); return [...m.querySelectorAll('.qrow, .subtabs button, .btn')].filter(e => { const b = e.getBoundingClientRect(); return b.width && (b.right > r.right + 1 || b.left < r.left - 1); }).map(e => '밖으로:' + e.textContent.slice(0, 20)); })());
const left = () => { const r = [], w = document.createTreeWalker(document.querySelector('#modal.on') || document.body, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { const t = n.textContent.trim(); if (/[가-힣]/.test(t) && n.parentElement.offsetParent) r.push(t.slice(0, 50)); } return r; };
(async () => {
  let { b, page: p, errs } = await open(file, { hash: '#vet' }); await closeAll(p); await setup(p); await p.waitForTimeout(400); await closeAll(p);
  const ev = (f, a) => p.evaluate(f, a); const shot = async n => { if (out) { fs.mkdirSync(out, { recursive: true }); await p.screenshot({ path: `${out}/${n}.png` }); } };
  // 1) 메뉴
  await ev(() => document.getElementById('btn-goal').click()); await p.waitForTimeout(450);
  const m = await ev(() => ({ picks: [...document.querySelectorAll('#modal.on [data-gt]')].map(e => e.dataset.gt).join(), star: document.querySelector('#modal.on [data-gt="star"] small').textContent }));
  ok('별 메뉴 세 줄 (일일 퀘스트 / 수집 / 퀘스트 목록)', m.picks === 'day,star,ql', JSON.stringify(m));
  ok('칭호 0개면 +0% 숨김', !/%/.test(m.star), m.star); await shot('01_menu');
  await ev(() => document.querySelector('#modal.on [data-gt="ql"]').click()); await p.waitForTimeout(450);
  const w0 = await ev(() => ({ h: document.querySelector('#modal.on h2').textContent, tabs: [...document.querySelectorAll('#modal.on [data-qlt]')].map(e => e.textContent).join('|'), on: document.querySelector('#modal.on [data-qlt].on').dataset.qlt }));
  ok('퀘스트 목록 창 · 탭 3개', w0.h === '퀘스트 목록' && w0.tabs === '메인|오늘|진행 중', JSON.stringify(w0));
  // 2) 메인
  await tab(p, 'main');
  const m1 = await ev(() => { const c = Story.cur(); return { t: c.Q.t, in: document.querySelector('#modal.on').innerText.includes(c.Q.t), go: !!document.querySelector('#modal.on [data-qlm="go"]'), next: document.querySelectorAll('#modal.on .ql-next').length, rest: c.C.quests.length - c.q - 1 }; });
  ok('메인: 지금 퀘스트 + 다음 단계', m1.in && m1.next === m1.rest, JSON.stringify(m1)); await shot('02_main');
  if (m1.go) { await ev(() => document.querySelector('#modal.on [data-qlm="go"]').click()); await p.waitForTimeout(700); ok('메인 바로 가기 → 창 닫힘', !(await ev(() => !!document.querySelector('#modal.on .ql-body')))); await ev(() => { const g = document.getElementById('guide'); if (g) g.remove(); }); await closeAll(p); }
  const mc = await ev(async () => { const c = Story.cur(), n0 = c.Q.n; c.Q.n = 0; const i0 = UI._qlInfo().main; UI._qlist('main'); const b = document.querySelector('#modal.on [data-qlm="claim"]'), dot = !!document.querySelector('#modal.on [data-qlt="main"] .dot.on'); const st0 = JSON.stringify(Game.S.story), j0 = Game.S.jade, t0 = Game.S.tickets; if (b) { b.click(); b.click(); } c.Q.n = n0; return { btn: !!b, dot, i0, moved: JSON.stringify(Game.S.story) !== st0, q: Game.S.story.q, was: JSON.parse(st0).q, ch: Game.S.story.ch, wasCh: JSON.parse(st0).ch }; });
  ok('메인: 끝낸 퀘스트 보상 받기 버튼 · 탭 빨간 점', mc.btn && mc.dot && mc.i0 === 1, JSON.stringify(mc));
  ok('메인: 두 번 눌러도 한 단계만 넘어감', mc.moved && (mc.ch === mc.wasCh ? mc.q === mc.was + 1 : mc.ch === mc.wasCh + 1 && mc.q === 0), JSON.stringify(mc));
  await p.waitForTimeout(2500); await closeAll(p); await p.waitForTimeout(2500); await closeAll(p); await ev(() => { document.querySelectorAll('#toasts .toast').forEach(t => t.remove()); }); await ev(() => { Game.S.story.intro = true; });
  // 3) 오늘
  await tab(p, 'day');
  const d0 = await ev(() => ({ board: document.querySelectorAll('#modal.on [data-q]').length, bonus: !!document.querySelector('#modal.on [data-qb]'), rq: !!document.querySelector('#modal.on [data-rq]'), secs: [...document.querySelectorAll('#modal.on .gl-sec')].map(e => e.firstChild.textContent.trim()).join('|'), time: document.querySelector('#modal.on .gl-at b').textContent }));
  ok('오늘: 일일 의뢰 · 지역 의뢰 · 하루 부탁 · 지역 이벤트 · 남은 시간', d0.board === Number(await ev(() => Game.S.quest.list.length)) && d0.bonus && d0.rq && /일일 의뢰\|지역 의뢰\|이웃의 하루 부탁\|지역 이벤트/.test(d0.secs) && /분|시간/.test(d0.time), JSON.stringify(d0)); await shot('03_day');
  const dq = await ev(async () => { const q = Game.S.quest; q.list[0].have = q.list[0].need; q.list[0].claimed = false; const P = QUEST_POOL.find(x => x.id === q.list[0].id); UI._qlist('day'); const dot = !!document.querySelector('#modal.on [data-qlt="day"] .dot.on'), j0 = Game.S.jade, b = document.querySelector('#modal.on [data-q="0"]'); b.click(); b.click(); return { dot, add: Game.S.jade - j0, want: P.jade, claimed: q.list[0].claimed }; });
  ok('오늘: 일일 의뢰 받기 한 번만 · 빨간 점', dq.dot && dq.add === dq.want && dq.claimed, JSON.stringify(dq)); await p.waitForTimeout(400);
  ok('보상은 기존 보상 팝업', await ev(() => !!document.querySelector('#modal.on, #promo.on') && !document.querySelector('#modal.on .ql-body'))); await ev(() => { const g = document.querySelector('#modal.on .got'); [...g.parentElement.querySelectorAll('button')].pop().click(); }); await p.waitForTimeout(700);
  { const r = await ev(() => ({ ql: !!document.querySelector('#modal.on .ql-body'), dis: (document.querySelector('#modal.on [data-q="0"]') || {}).disabled, m: document.querySelector('#modal').className, pr: document.querySelector('#promo').className, t: (document.querySelector('#modal.on') || { innerText: '' }).innerText.slice(0, 80) })); ok('보상 팝업 닫으면 퀘스트 목록으로', r.ql && r.dis, JSON.stringify(r)); }
  const dr = await ev(() => { const q = Life.rqNow(), d = Life.rqDef(q); q.have = d.need; q.claimed = false; UI._qlist('day'); const j0 = Game.S.jade, b = document.querySelector('#modal.on [data-rq]'); const dis = b.disabled; b.click(); b.click(); return { dis, add: Game.S.jade - j0, claimed: q.claimed }; });
  ok('오늘: 지역 의뢰 받기 한 번만', !dr.dis && dr.add > 0 && dr.claimed, JSON.stringify(dr)); await p.waitForTimeout(300); await closeAll(p);
  const dr2 = await ev(() => { const j0 = Game.S.jade; UI._qlist('day'); const b = document.querySelector('#modal.on [data-rq]'); b.click(); return { dis: b.disabled, add: Game.S.jade - j0, r: Life.rqClaim() }; });
  ok('오늘: 이미 받은 지역 의뢰는 다시 못 받음', dr2.dis && dr2.add === 0 && !dr2.r, JSON.stringify(dr2));
  // 하루 부탁: 다른 지역 사람 것 → 가기, 끝내면 받기
  const dn = await ev(() => { const rn = regionNow(); let L = null, w = 0, i = 0; for (const j of Ret.regs(4)) { if (WORLDS[4][j].key !== rn.key && Game.mapCan(4, j) && WORLDS[4][j].npcs.some(n => n[6])) { L = WORLDS[4][j]; w = 4; i = j; break; } } const k = L.npcs.findIndex(n => n[6]), id = L.key + ':' + k; Life.nqState(L.key, k); Game.S.nq.s[id] = 2; const a = Life.nqAccept(L.key, k); UI._qlist('day'); const go = document.querySelector('#modal.on [data-qgo]'); window.__dn = { key: L.key, k, id, w, i }; return { a, go: go && go.dataset.qgo, want: w + '|' + i + '|nqr', here: rn.key, mode: Life.nqState(L.key, k).mode }; });
  ok('오늘: 받은 하루 부탁이 보이고 가기 버튼', dn.a && dn.mode === 'day' && dn.go === dn.want, JSON.stringify(dn)); await shot('04_day_favor');
  await ev(() => document.querySelector('#modal.on [data-qgo]').click()); await p.waitForTimeout(600);
  const dg = await ev(() => ({ key: regionNow().key, want: window.__dn.key, modal: !!document.querySelector('#modal.on .ql-body') }));
  ok('가기 → 그 지역으로 이동 · 창 닫힘', dg.key === dg.want && !dg.modal, JSON.stringify(dg)); await p.waitForTimeout(3200); await closeAll(p);
  const dc = await ev(() => { const d = window.__dn, st = Life.nqState(d.key, d.k); Game.S.nq.d.k[d.id] = st.n; UI._qlist('day'); const b = document.querySelector(`#modal.on [data-nqc="${d.key}|${d.k}"]`), s0 = Game.S.souls, t0 = Game.S.totalSouls; if (b) { b.click(); b.click(); } return { btn: !!b, v: Game.S.nq.d.k[d.id], add: Game.S.souls - s0, st: Life.nqState(d.key, d.k).st, again: Life.nqClaim(d.key, d.k) }; });
  ok('오늘: 하루 부탁 받기 한 번만', dc.btn && dc.v === 'c' && dc.st === 'done' && !dc.again, JSON.stringify(dc)); await p.waitForTimeout(300); await closeAll(p);
  // 4) 진행 중
  await ev(() => { const rn = regionNow(); for (let w = 4; w >= 0; w--) for (const i of Ret.regs(w)) { const L = WORLDS[w][i]; if (L.key !== rn.key && Game.mapCan(w, i) && L.npcs.some((n, k) => n[6] && Life.nqState(L.key, k).st === 'new')) { Game.mapGo(w, i); return; } } }); await p.waitForTimeout(3400); await closeAll(p);
  await tab(p, 'run');
  const r0 = await ev(() => ({ worlds: [...document.querySelectorAll('#modal.on [data-gw]')].map(e => e.dataset.gw + (e.classList.contains('open') ? '*' : '')).join(), cw: regionNow().w, rows: document.querySelectorAll('#modal.on .ql-row').length, hide: /숨은 장소 찾기/.test(document.querySelector('#modal.on').innerText), nw: /아직 안 받은 이야기 부탁/.test(document.querySelector('#modal.on').innerText), ch: /이어지는 부탁/.test(document.querySelector('#modal.on').innerText) }));
  ok('진행 중: 지금 세계 먼저 · 펼침, 나머지 접힘', r0.worlds.startsWith(r0.cw + '*') && (r0.worlds.match(/\*/g) || []).length === 1 && r0.worlds.split(',').length >= 5, JSON.stringify(r0));
  ok('진행 중: 이어지는 부탁 · 이야기 부탁 · 숨은 장소', r0.rows > 3 && r0.hide && r0.nw && r0.ch, JSON.stringify(r0)); await shot('05_run');
  const rf = await ev(() => { const h = document.querySelector('#modal.on [data-gw]:not(.open)'); const w = h.dataset.gw, n0 = document.querySelectorAll('#modal.on .ql-row').length; h.click(); return { w, n0, n1: document.querySelectorAll('#modal.on .ql-row').length, open: document.querySelector(`#modal.on [data-gw="${w}"]`).classList.contains('open') }; });
  ok('진행 중: 접힌 세계 누르면 펼쳐짐', rf.open && rf.n1 > rf.n0, JSON.stringify(rf)); await shot('06_run_open');
  // 이야기 부탁: 받으면 줄로 · 끝내면 받기 한 번
  const rs = await ev(() => { const rn = regionNow(), L = rn.L, k = L.npcs.findIndex((n, k) => n[6] && Life.nqState(L.key, k).st === 'new'), id = L.key + ':' + k; const a = Life.nqAccept(L.key, k); UI._qlist('run'); const row = [...document.querySelectorAll('#modal.on .ql-row')].some(e => e.innerText.includes(L.npcs[k][4])); const st = Life.nqState(L.key, k); Game.S.nq.p[id] = st.n; const i1 = UI._qlInfo().run; UI._qlist('run'); const dot = !!document.querySelector('#modal.on [data-qlt="run"] .dot.on'), wdot = !!document.querySelector('#modal.on [data-gw].open .dot.on'); const b = document.querySelector(`#modal.on [data-nqc="${L.key}|${k}"]`), j0 = Game.S.jade, t0 = Game.S.tickets || 0; if (b) { b.click(); b.click(); } return { a, row, i1, dot, wdot, btn: !!b, jade: Game.S.jade - j0, tk: (Game.S.tickets || 0) - t0, want: [BAL.nqJade, BAL.nqTk || 0], st: Life.nqState(L.key, k).mode, again: Life.nqClaim(L.key, k) }; });
  ok('진행 중: 받은 이야기 부탁 줄 · 빨간 점(탭 · 세계)', rs.a && rs.row && rs.i1 === 1 && rs.dot && rs.wdot, JSON.stringify(rs));
  ok('진행 중: 이야기 부탁 받기 한 번만', rs.btn && rs.jade === rs.want[0] && rs.tk === rs.want[1] && !rs.again, JSON.stringify(rs)); await p.waitForTimeout(300); await closeAll(p);
  // 다른 곳(지역 사람 창)에서 받으면 여기도 반영 = 같은 상태를 읽음
  const rc = await ev(() => { const w = regionNow().w, c = Rx.chState(w); Game.S.rx.sp[c.key] = c.need; UI._qlist('run'); const b = document.querySelector(`#modal.on [data-chg="${w}"]`), j0 = Game.S.jade, s0 = c.s; if (b) { b.click(); b.click(); } return { btn: !!b, jade: Game.S.jade - j0, want: BAL.chStepJade || 0, s: Rx.chState(w).s, s0, again: Rx.chGive(w) }; });
  ok('진행 중: 이어지는 부탁 받기 한 번만', rc.btn && rc.jade === rc.want && rc.s === rc.s0 + 1 && !rc.again, JSON.stringify(rc)); await p.waitForTimeout(300); await closeAll(p);
  const rh = await ev(() => { const rn = regionNow(); UI._qlist('run'); const b = document.querySelector(`#modal.on [data-qgo="${rn.w}|${rn.i}|hide"]`); if (b) b.click(); return { btn: !!b, modal: !!document.querySelector('#modal.on .ql-body'), toast: (document.querySelector('#toasts .toast') || { textContent: '' }).textContent }; });
  ok('가기(지금 지역) → 창 닫고 할 일 안내', rh.btn && !rh.modal && /반짝이는 곳/.test(rh.toast), JSON.stringify(rh));
  const rh2 = await ev(() => { const rn = regionNow(); Rx.hideFind(rn.key); UI._qlist('run'); return !document.querySelector(`#modal.on [data-qgo="${rn.w}|${rn.i}|hide"]`); });
  ok('숨은 장소를 찾으면 목록에서 빠짐', rh2); await closeAll(p); await ev(() => document.querySelectorAll('#toasts .toast').forEach(t => t.remove()));
  // 5) 부탁을 받으면 알림 + 누르면 퀘스트 목록
  await ev(() => { const rn = regionNow(); for (let w = 4; w >= 0; w--) for (const i of Ret.regs(w)) { const L = WORLDS[w][i]; if (L.key !== rn.key && Game.mapCan(w, i) && L.npcs.some((n, k) => n[6] && Life.nqState(L.key, k).st === 'new')) { Game.mapGo(w, i); return; } } }); await p.waitForTimeout(3400); await closeAll(p);
  const nt = await ev(async () => { const rn = regionNow(), L = rn.L, k = L.npcs.findIndex((n, k) => n[6] && Life.nqState(L.key, k).st === 'new'); if (k < 0) return { k }; const m = L.npcs[k]; Scene._t().hooks.poi('rnpc', { name: m[4], line: m[5], img: Scene._rn(m[0], 0), k, key: L.key }); await new Promise(r => setTimeout(r, 300)); const b = document.querySelector('#modal.on [data-nqa]'); if (!b) return { k, b: 0 }; b.click(); const t = document.querySelector('#toasts .toast'); return { k, n: document.querySelectorAll('#toasts .toast').length, txt: t ? t.textContent : '', btn: t ? !!t.querySelector('button') : false }; });
  ok('부탁을 받으면 알림 1개 (퀘스트 목록에 추가 + 버튼)', nt.n === 1 && /퀘스트 목록에 추가/.test(nt.txt) && nt.btn, JSON.stringify(nt)); await shot('07_notice');
  await ev(() => document.querySelector('#toasts .toast button').click()); await p.waitForTimeout(400);
  const nt2 = await ev(() => ({ ql: !!document.querySelector('#modal.on .ql-body'), on: (document.querySelector('#modal.on [data-qlt].on') || { dataset: {} }).dataset.qlt }));
  ok('알림 버튼 → 퀘스트 목록(진행 중 탭)', nt2.ql && nt2.on === 'run', JSON.stringify(nt2)); await shot('08_notice_open'); await closeAll(p);
  // 6) 메뉴 줄 빨간 점 · 받을 보상 수
  const md = await ev(async () => { const q = Game.S.quest; q.list[1].have = q.list[1].need; q.list[1].claimed = false; const n = UI._qlInfo().n; document.getElementById('btn-goal').click(); await new Promise(r => setTimeout(r, 300)); const r = document.querySelector('#modal.on [data-gt="ql"]'); return { n, dot: !!r.querySelector('.dot.on'), sub: r.querySelector('small').textContent }; });
  ok('메뉴 줄: 받을 보상 수 · 빨간 점', md.n >= 1 && md.dot && md.sub === `받을 보상 ${md.n}개`, JSON.stringify(md)); await shot('09_menu_dot'); await closeAll(p);
  ok('콘솔 오류 0 (대개편 켬)', errs.length === 0, errs.slice(0, 3).join(' / ')); await b.close();
  // 7) 대개편 꺼짐: 버튼 · 창 없음
  ({ b, page: p, errs } = await open(file, { hash: '#vet', maps: 0 })); await closeAll(p);
  const f0 = await p.evaluate(() => { UI._qlist('main'); const g = document.getElementById('btn-goal'); return { ql: !!document.querySelector('#modal.on .ql-body'), goal: !g || getComputedStyle(g).display === 'none', info: UI._qlInfo().n }; });
  ok('대개편 꺼짐: 퀘스트 목록 없음', !f0.ql && f0.goal && f0.info === 0, JSON.stringify(f0)); ok('콘솔 오류 0 (대개편 끔)', errs.length === 0, errs.slice(0, 3).join(' / ')); await b.close();
  // 8) 4개 언어 × 360 · 390: 글자 넘침 · 번역 빠짐
  const ov = [], miss = new Set();
  for (const lang of ['ko', 'en', 'ja', 'zh']) for (const [w, h] of [[360, 640], [390, 780]]) {
    const o = await open(file, { hash: '#vet', lang, w, h }); const q = o.page; await closeAll(q); await setup(q);
    await q.evaluate(() => { const s = Game.S, rn = regionNow(), L = rn.L; s.quest.list[0].have = s.quest.list[0].need; const k = L.npcs.findIndex(n => n[6]); Life.nqAccept(L.key, k); const L2 = WORLDS[rn.w][Ret.regs(rn.w).find(i => i !== rn.i)] || WORLDS[0][1], k2 = L2.npcs.findIndex(n => n[6]); Life.nqState(L2.key, k2); s.nq.s[L2.key + ':' + k2] = 2; Life.nqAccept(L2.key, k2); const c = Rx.chState(rn.w); s.rx.sp[c.key] = c.need; });
    await q.waitForTimeout(300); await closeAll(q);
    const snap = async n => { await q.waitForTimeout(350); (await q.evaluate(over)).forEach(x => ov.push(`${lang} ${w} ${n} ${x}`)); if (lang !== 'ko') (await q.evaluate(left)).forEach(x => miss.add(`${lang} ${n}: ${x}`)); if (out) { fs.mkdirSync(out + '/lang', { recursive: true }); await q.screenshot({ path: `${out}/lang/${n}_${lang}_${w}.png` }); } };
    await q.evaluate(() => document.getElementById('btn-goal').click()); await snap('menu'); await closeAll(q);
    for (const t of ['main', 'day', 'run']) { await q.evaluate(t => UI._qlist(t), t); await snap(t); }
    await q.evaluate(() => { const h = document.querySelector('#modal.on [data-gw]:not(.open)'); if (h) h.click(); const g = document.querySelector('#modal.on .gl-body'); if (g) g.scrollTop = 400; }); await snap('run2'); await closeAll(q);
    await q.evaluate(() => UI.toast('부탁을 받았어요 · 퀘스트 목록에 추가', 3200, [{ label: '퀘스트 목록', cls: '', fn: () => {} }])); await q.waitForTimeout(400);
    const tw = await q.evaluate(() => { const t = document.querySelector('#toasts .toast'), r = t.getBoundingClientRect(); return { l: r.left, r: r.right, w: innerWidth, h: r.height, txt: t.textContent }; });
    if (tw.l < 0 || tw.r > tw.w) ov.push(`${lang} ${w} toast 밖으로 ${JSON.stringify(tw)}`); if (lang !== 'ko' && /[가-힣]/.test(tw.txt)) miss.add(`${lang} toast: ${tw.txt}`);
    if (out) await q.screenshot({ path: `${out}/lang/notice_${lang}_${w}.png` });
    if (o.errs.length) ov.push(`${lang} ${w} 콘솔 ${o.errs[0]}`); await o.b.close();
  }
  ok('4개 언어 · 360/390 글자 넘침 없음', ov.length === 0, ov.slice(0, 12).join(' | '));
  ok('번역 빠진 글 없음', miss.size === 0, [...miss].slice(0, 20).join(' | '));
  console.log(res.join('\n')); const ng = res.filter(r => r.startsWith('NG')).length; console.log(ng ? `NG ${ng}` : 'ALL OK'); process.exit(ng ? 1 : 0);
})().catch(e => { console.log(res.join('\n')); console.error('ERR', e.message.split('\n')[0]); process.exit(2); });
