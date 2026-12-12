// 전설 출몰 시간(18:00~23:00) · 최대 횟수 · 낚시 버튼 점검: node fishev_time.js <시험 페이지> [캡처 폴더]
// 시험 페이지의 가짜 서버(FISH_MOCK)만 씀 — 실제 서버에는 아무것도 쓰지 않음 (window.__TEST=1)
const { open, closeAll, hitTop } = require('./lib.js');
const fs = require('fs');
const [file, out] = process.argv.slice(2);
(async () => {
  if (out) fs.mkdirSync(out, { recursive: true });
  let bad = 0; const ok = (n, c, x) => { console.log((c ? 'OK   ' : 'FAIL ') + n + (x && !c ? ' → ' + x : '')); if (!c) bad++; };
  const { b, page: p, errs } = await open(file, { hash: '#vet', maps: 1, w: 360, h: 640 }); await closeAll(p);
  const shot = async n => { if (out) await p.screenshot({ path: `${out}/${n}.png` }); };
  // 한국 시간 h:m:s (add = 며칠 뒤) 로 시계 맞추기
  const setK = (h, m, s, add) => p.evaluate(([h, m, s, add]) => { const KST = 9 * 3600e3, t = Date.now(), d = new Date(t + KST); const base = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + (add || 0), h, m, s) - KST; window.__tShift = (window.__tShift || 0) + (base - t); localStorage.setItem('fevshift', String(window.__tShift)); }, [h, m, s, add || 0]);
  const kday = () => p.evaluate(() => new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10));
  const st = () => p.evaluate(() => ({ live: FishEv.live(), left: FishEv.secLeft(), to: FishEv.secToStart(), rd: FishEv.rankDay(), txt: [FishEv.timeTxt(), FishEv.startTxt(), FishEv.endTxt(), FishEv.settleTxt()].join(' ') }));
  await p.evaluate(() => { BAL.fishEvOn = 1; });
  // 1) 시간 경계
  await setK(17, 59, 30); let a = await st(), d0 = await kday();
  ok('문구 18:00~23:00 · 정산 23:01', a.txt === '18:00~23:00 18:00 23:00 23:01', a.txt);
  ok('17:59 출몰 아님 · 시작까지 30초쯤', !a.live && a.to > 20 && a.to <= 31, JSON.stringify(a));
  ok('17:59 순위는 어제 것', a.rd < d0, JSON.stringify(a) + d0);
  let sv = await p.evaluate(async () => { await FishEv.refresh(true); const r = await FishEv.cast('h'); return { why: r && r.why, live: FishEv.st().live }; });
  ok('17:59 서버도 던지기 거절(time)', sv.why === 'time' && !sv.live, JSON.stringify(sv));
  await setK(18, 0, 2); a = await st();
  ok('18:00 출몰 시작 · 남은 시간 5시간', a.live && a.left > 17990 && a.left <= 18000, JSON.stringify(a));
  ok('18:00 순위는 오늘 것', a.rd === d0, JSON.stringify(a));
  sv = await p.evaluate(async () => { await FishEv.refresh(true); const s0 = FishEv.st(); const r = await FishEv.cast('h'); return { ok: r && r.ok, live: s0.live, cap: s0.cap, h: s0.h }; });
  ok('18:00 서버도 던지기 허용 · 최대 100번', sv.ok && sv.live && sv.cap === 100, JSON.stringify(sv));
  await p.waitForTimeout(600); await p.evaluate(() => { const m = document.getElementById('modal'); m.classList.remove('on'); m.innerHTML = ''; }); await closeAll(p);
  await p.evaluate(() => UI._ev()); await p.waitForTimeout(900);
  let ui = await p.evaluate(() => ({ t: document.querySelector('#modal.on').innerText, clk: document.querySelector('#fev-clk').textContent }));
  ok('출몰 창: 남은 시간 시:분:초 · 오늘 n/100번', /^4:5\d:\d\d$/.test(ui.clk) && /\/100번/.test(ui.t), ui.clk + ' ' + ui.t.slice(0, 120)); await shot('01_live_1800'); await closeAll(p);
  await p.waitForTimeout(1200);
  const chip = await p.evaluate(() => { const c = document.querySelector('#buffs .bf-fev'); if (!c) return null; const r = c.getBoundingClientRect(); return { t: c.textContent, w: r.width, right: r.right, sw: c.scrollWidth, cw: c.clientWidth }; });
  ok('왼쪽 위 칩: 전설 출몰 중 · 잘림 없음', chip && /4:5\d:\d\d/.test(chip.t) && chip.sw <= chip.cw + 1, JSON.stringify(chip));
  await setK(22, 59, 30); a = await st();
  ok('22:59 출몰 중 · 30초쯤 남음', a.live && a.left > 20 && a.left <= 31, JSON.stringify(a));
  sv = await p.evaluate(async () => { const r = await FishEv.cast('h'); return { ok: r && r.ok, why: r && r.why }; });
  ok('22:59 서버도 던지기 허용', sv.ok, JSON.stringify(sv)); await p.waitForTimeout(600); await p.evaluate(() => { const m = document.getElementById('modal'); m.classList.remove('on'); m.innerHTML = ''; });
  await setK(23, 0, 1); a = await st();
  ok('23:00 출몰 끝 · 다음 출몰까지 19시간', !a.live && a.left <= 0 && Math.abs(a.to - 19 * 3600) < 5, JSON.stringify(a));
  ok('23:00 순위는 오늘 것', a.rd === d0, JSON.stringify(a));
  sv = await p.evaluate(async () => { const r = await FishEv.cast('h'); return { why: r && r.why }; });
  ok('23:00 서버도 던지기 거절(time)', sv.why === 'time', JSON.stringify(sv));
  await setK(23, 1, 5); a = await st();
  ok('23:01 출몰 아님 · 순위는 오늘 것', !a.live && a.rd === d0, JSON.stringify(a));
  await p.waitForTimeout(1500); await closeAll(p); await p.evaluate(() => UI._ev()); await p.waitForTimeout(900);
  ui = await p.evaluate(() => document.querySelector('#modal.on').innerText);
  ok('출몰 끝난 창: 다음 출몰까지 · 던지기 잠김', /다음 출몰까지/.test(ui) && await p.evaluate(() => [...document.querySelectorAll('#modal.on .fev-cast')].every(b => b.disabled)), ui.slice(0, 160)); await shot('02_after_2301'); await closeAll(p);
  // 2) 자정 앞뒤
  await setK(23, 59, 50); a = await st(); ok('23:59 순위는 오늘 것', !a.live && a.rd === d0, JSON.stringify(a));
  await setK(0, 0, 10, 1); a = await st(); const d1 = await kday();
  ok('다음 날 00:00 순위는 어제(방금 끝난 출몰) 것', !a.live && a.rd === d0 && d1 > d0 && Math.abs(a.to - (18 * 3600 - 10)) < 5, JSON.stringify(a) + d1);
  await setK(17, 59, 58); a = await st(); ok('다음 날 17:59 까지 어제 순위', a.rd === d0 && !a.live, JSON.stringify(a));
  await setK(18, 0, 1); a = await st(); ok('다음 날 18:00 부터 그날 순위', a.rd === d1 && a.live, JSON.stringify(a));
  // 3) 최대 횟수: 가짜 서버에 오늘 99번 기록 → 100번째는 되고 101번째는 거절
  const cap = await p.evaluate(async () => {
    const M = JSON.parse(localStorage.getItem('fevmock')); const d = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
    M.catches = M.catches.filter(c => !(c.uid === 'me' && c.day === d)); const one = { uid: 'me', day: d, bait: 'h', kind: 'f', fish: 'bungeo', g: 'C', cm: 10, score: 10, at: Date.now() };
    for (let i = 0; i < 99; i++) M.catches.push(Object.assign({}, one)); M.bait.h = 20; localStorage.setItem('fevmock', JSON.stringify(M));
    return true;
  });
  await p.reload(); await p.waitForTimeout(2500); await closeAll(p); await p.evaluate(() => { BAL.fishEvOn = 1; });
  const c2 = await p.evaluate(async () => { await FishEv.refresh(true); const u0 = FishEv.st().used; const r1 = await FishEv.cast('h'); await FishEv.refresh(true); const u1 = FishEv.st().used; const r2 = await FishEv.cast('h'); return { u0, u1, r1: r1 && r1.ok, r2: r2 && r2.ok, why: r2 && r2.why, live: FishEv.live(), cap: FishEv.cap() }; });
  ok('100번째는 되고 101번째는 거절(cap)', c2.u0 === 99 && c2.r1 && c2.u1 === 100 && !c2.r2 && c2.why === 'cap' && c2.cap === 100, JSON.stringify(c2));
  await p.waitForTimeout(600); await p.evaluate(() => { const m = document.getElementById('modal'); m.classList.remove('on'); m.innerHTML = ''; });
  await p.evaluate(() => UI._ev()); await p.waitForTimeout(900);
  const c3 = await p.evaluate(() => ({ t: document.querySelector('#modal.on').innerText, dis: [...document.querySelectorAll('#modal.on .fev-cast')].every(b => b.disabled) }));
  ok('출몰 창: 오늘 100/100번 · 던지기 잠김', /100\/100번/.test(c3.t) && c3.dis, c3.t.slice(0, 200)); await shot('03_cap_100'); await closeAll(p);
  ok('콘솔 오류 0', errs.length === 0, errs.slice(0, 3).join(' / '));
  await b.close();
  console.log(bad ? `FAIL ${bad}` : 'ALL OK'); process.exit(bad ? 1 : 0);
})();
