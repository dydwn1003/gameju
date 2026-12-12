// 별 버튼 → 고르는 창(일일 퀘스트 / 수집 / 퀘스트 목록) · 수집 쉽게(지역 할 일 BAL.raNeed 개) · 가기 · 모두 받기(한 번만) · 칭호 능력치(혼 수입) 점검
// node tools/qa/collect.js <시험 페이지> [스크린샷 폴더] [언어]
const { open, closeAll, reload } = require('./lib.js');
const file = process.argv[2], out = process.argv[3] || '', lang = process.argv[4] || '';
const res = []; const ok = (n, c, x) => { res.push([c ? 'OK ' : 'NG ', n, x || ''].join(' ')); };
(async () => {
  const { b, page, errs } = await open(file, { hash: '#vet', lang, w: +process.env.W || 390, h: +process.env.H || 780 }); await closeAll(page);
  const ev = (f, a) => page.evaluate(f, a); const shot = async n => { if (out) await page.screenshot({ path: `${out}/${n}${lang ? '_' + lang : ''}.png` }); };
  // 5환 · 모든 세계 열림, 새 기록
  await ev(() => { const s = Game.S; s.reborn = 5; s.rank = 0; s.ret = {}; s.tut = 'done'; s.festUntil = 0; Game.save(); });
  await page.waitForTimeout(400); await closeAll(page);
  // 1) 별 버튼 → 고르는 창
  await ev(() => document.getElementById('btn-goal').click()); await page.waitForTimeout(500);
  const m = await ev(() => ({ h: document.querySelector('#modal.on h2') && document.querySelector('#modal.on h2').textContent, picks: document.querySelectorAll('#modal.on [data-gt]').length, tabs: document.querySelectorAll('#modal.on .gl-tabs').length }));
  ok('별 버튼 → 고르는 창 (세 줄 · 탭 없음)', m.picks === 3 && m.tabs === 0, JSON.stringify(m)); await shot('01_menu');
  await ev(() => document.querySelector('#modal.on [data-gt="day"]').click()); await page.waitForTimeout(500);
  const d = await ev(() => ({ h: document.querySelector('#modal.on h2').textContent, rows: document.querySelectorAll('#modal.on .gl-row').length, box: !!document.querySelector('#modal.on #gl-open') }));
  ok('일일 퀘스트 창만 뜸', d.rows >= 3 && d.box && !/수집/.test(d.h), JSON.stringify(d)); await shot('02_daily');
  await ev(() => document.getElementById('gl-back').click()); await page.waitForTimeout(500);
  await ev(() => document.querySelector('#modal.on [data-gt="star"]').click()); await page.waitForTimeout(500);
  const c = await ev(() => ({ h: document.querySelector('#modal.on h2').textContent, regs: document.querySelectorAll('#modal.on .gl-reg').length, go: document.querySelectorAll('#modal.on [data-cgo]').length, all: !!document.querySelector('#gl-all') }));
  ok('수집 창만 뜸 · 가기 버튼', c.regs > 0 && c.go > 0 && !c.all, JSON.stringify(c)); await shot('03_collect');
  await closeAll(page);
  // 2) 쉬워진 조건: 할 일 3개면 별
  const n3 = await ev(() => { const L = WORLDS[0][1], A = Ret.achList(0, 1); return { len: A.length, need: Ret.achNeed(A), raNeed: BAL.raNeed }; });
  ok('별 조건 = 할 일 중 BAL.raNeed 개', n3.need === Math.min(n3.len, n3.raNeed), JSON.stringify(n3));
  // 가기: 다른 지역 → 이동
  const g = await ev(() => { const rn = regionNow(); let tgt = null; WORLDS.forEach((W, w) => W.forEach((L, i) => { if (!tgt && L && Game.mapCan(w, i) && !(rn && rn.w === w && rn.i === i)) tgt = [w, i]; })); return tgt; });
  await ev(() => document.getElementById('btn-goal').click()); await page.waitForTimeout(400); await ev(() => document.querySelector('#modal.on [data-gt="star"]').click()); await page.waitForTimeout(400);
  const gw = await ev(g => { const b = document.querySelector(`#modal.on [data-gw="${g[0]}"]`); if (b && !document.querySelector(`#modal.on [data-cgo="${g[0]}|${g[1]}"]`)) b.click(); return 1; }, g); await page.waitForTimeout(300);
  await ev(g => { const b = document.querySelector(`#modal.on [data-cgo="${g[0]}|${g[1]}"]`); b && b.click(); }, g); await page.waitForTimeout(600);
  const at = await ev(() => { const rn = regionNow(); return rn ? [rn.w, rn.i] : null; });
  ok('가기 → 그 지역으로 이동', at && at[0] === g[0] && at[1] === g[1], JSON.stringify({ g, at })); await closeAll(page);
  // 3) 모두 받기: 0환 전 지역 · 1환 일부를 조건 채우기 (도감 완성 흉내: rqd · nk · 지역 혼)
  const before = await ev(() => { const s = Game.S, r = Ret.st(); let cnt = 0;
    [0, 1].forEach(w => WORLDS[w].forEach((L, i) => { if (!L || (w === 1 && i > 3)) return; r.rqd[L.key] = 1; r.nk[L.key] = 1; if (L.soul) { s.rsd = s.rsd || {}; s.rsd[L.key] = 1; } cnt++; }));
    Game.save(); return { jade: s.jade, ready: Ret.achReady().length, cnt, mul: Ret.titleMul(), v: Game.incomePerSec(true) }; });
  ok('받을 별 여러 개 준비', before.ready >= 5, JSON.stringify(before));
  await ev(() => document.getElementById('btn-goal').click()); await page.waitForTimeout(400);
  const dots = await ev(() => ({ btn: document.querySelector('#btn-goal .dot.on') != null, star: !!document.querySelector('#modal.on [data-gt="star"] .dot.on') }));
  ok("빨간 점: 별 버튼 · 수집 줄", dots.btn && dots.star, JSON.stringify(dots)); await shot("04_menu_dot"); if (!dots.star) { console.log(await ev(() => JSON.stringify({ cls: document.getElementById("modal").className, promo: document.getElementById("promo").className, n: document.querySelectorAll("[data-gt]").length, ds: Ret.dotStar(), ar: Ret.achReady().length, txt: document.getElementById("modal").innerText.slice(0,200) }))); }
  await ev(() => document.querySelector('#modal.on [data-gt="star"]').click()); await page.waitForTimeout(500); await shot('05_collect_all');
  // 빠르게 두 번 누르기
  await ev(() => { const b = document.getElementById('gl-all'); b.click(); b.click(); }); await page.waitForTimeout(900); await shot('06_all_popup');
  const after = await ev(() => ({ jade: Game.S.jade, ready: Ret.achReady().length, again: Ret.achClaimAll(), tt: Ret.titles(), mul: Ret.titleMul(), v: Game.incomePerSec(true), pop: document.querySelector('#promo.on, #modal.on') ? document.querySelector('#promo.on, #modal.on').innerText.slice(0, 120) : '' }));
  const exp = before.ready * BAL_raJade(); function BAL_raJade() { return 10; }
  ok('모두 받기: 옥 합계 한 번만', after.jade - before.jade === before.ready * 10 && after.ready === 0 && after.again === null, JSON.stringify({ d: after.jade - before.jade, exp, ready: after.ready, again: after.again }));
  ok('0환 칭호 획득 · 능력치 +2%', after.tt.includes(0) && Math.abs(after.mul - 1.02) < 1e-9 && Math.abs(after.v / before.v - 1.02) < 0.001, JSON.stringify({ tt: after.tt, mul: after.mul, ratio: after.v / before.v }));
  await closeAll(page, 12);
  // 새로고침 뒤에도 다시 못 받음 · 칭호 유지
  await ev(() => Game.save()); await page.waitForTimeout(800); await reload(page); await closeAll(page, 12);
  const rl = await ev(() => ({ ready: Ret.achReady().length, tt: Ret.titles(), mul: Ret.titleMul() }));
  ok('새로고침 뒤 다시 못 받음 · 칭호 유지', rl.ready === 0 && rl.tt.includes(0) && rl.mul > 1, JSON.stringify(rl));
  // 칭호 6개 상한 · 대개편 끄면 1
  const cap = await ev(() => { const r = Ret.st(); for (let w = 0; w < 6; w++) r.tt[w] = 1; const a = Ret.titleMul(); BAL.mapsOn = 0; const b2 = Ret.titleMul(); BAL.mapsOn = 1; for (let w = 1; w < 6; w++) delete r.tt[w]; return { a, b2 }; });
  ok('칭호 최대 +12% · 대개편 끄면 효과 없음', Math.abs(cap.a - 1.12) < 1e-9 && cap.b2 === 1, JSON.stringify(cap));
  // 내 정보 칭호 효과 줄 · 수집 창 칭호 줄
  await ev(() => document.getElementById('btn-goal').click()); await page.waitForTimeout(400); await ev(() => document.querySelector('#modal.on [data-gt="star"]').click()); await page.waitForTimeout(400);
  await ev(() => { const e = document.querySelector('#modal.on .gl-tt'); e && e.scrollIntoView(); }); await page.waitForTimeout(200); await shot('07_titles');
  const over = await ev(() => [...document.querySelectorAll('#modal.on *')].filter(e => e.clientWidth && e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).overflow !== 'auto' && getComputedStyle(e).overflowY !== 'auto').map(e => e.className + ':' + e.textContent.slice(0, 20)).slice(0, 5));
  ok('수집 창 글자 넘침 없음', !over.length, over.join(' / '));
  await closeAll(page);
  ok('콘솔 오류 없음', !errs.length, errs.slice(0, 3).join(' / '));
  await b.close(); console.log(res.join('\n')); if (res.some(r => r.startsWith('NG'))) process.exitCode = 1;
})();
