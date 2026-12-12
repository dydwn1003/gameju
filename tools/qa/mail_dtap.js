// 까치 우편 받기 연타 점검: 편지 3통이 쌓인 상태(로컬 저장만 고침)에서 한 번 / 실제 더블탭 / 같은 순간 5번 눌러
// 보상(옥 · 소환권 · 씨앗 · 혼)이 한 번만 들어오는지, 선물 목록 창이 다른 창으로 덮이지 않는지 본다.
// 보상 종류를 고정하려고 Math.random 을 정해 둠 (0.2 = 옥, 0.05 = 소환권, 0.5 = 씨앗, 0.9 = 혼 30분치).
// node tools/qa/mail_dtap.js <hooks 붙은 시험 페이지>      (window.__TEST=1 · 서버 연결 없음)
const L = require('./lib'); const [,, P] = process.argv; let bad = 0;
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) bad++; };
const snap = p => p.evaluate(() => { const s = Game.S; return { jade: s.jade || 0, tk: s.tickets || 0, seeds: Object.values(s.seeds || {}).reduce((a, b) => a + (+b || 0), 0), souls: s.souls || 0, mail: Life.mailCount() }; });
async function run(rnd, mode) {
  const { b, page: p, errs } = await L.open(P, { hash: '#maps', maps: 1 });
  try {
    await L.closeAll(p); await p.evaluate(() => { Game.S.mail = Game.S.mail || { last: 0 }; Game.S.mail.last = Date.now() - 13 * 3600e3; Game.save(); }); await p.waitForTimeout(300);
    const inc = await p.evaluate(() => Game.incomePerSec(true) * 1800), s0 = await snap(p);
    await p.evaluate(() => document.getElementById('btn-mail').click()); await p.waitForTimeout(700);
    const pos = await p.evaluate(() => { const b = document.querySelector('#modal.on #mh-kk'); if (!b) return null; const r = b.getBoundingClientRect(); b.setAttribute('data-dt', '1'); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
    if (!pos) return { err: '까치 우편 버튼 없음' };
    await p.evaluate(v => { Math.random = () => v; }, rnd);
    if (mode === 'one') await p.mouse.click(pos.x, pos.y);
    else if (mode === 'dbl') { await p.mouse.click(pos.x, pos.y); await p.waitForTimeout(40); await p.mouse.click(pos.x, pos.y); await p.waitForTimeout(60); await p.mouse.click(pos.x, pos.y); }
    else await p.evaluate(() => { const b = document.querySelector('[data-dt]'); for (let i = 0; i < 5; i++) b.click(); });
    await p.waitForTimeout(800);
    const title = await p.evaluate(() => { const h = document.querySelector('#modal.on h2'); return h ? h.textContent.trim() : ''; }), rows = await p.evaluate(() => document.querySelectorAll('#modal.on .offer').length);
    // 선물 창의 받기도 연타
    await p.evaluate(n => { const b = [...document.querySelectorAll('#modal.on button')].find(b => /받기/.test(b.textContent)); if (b) for (let i = 0; i < n; i++) b.click(); }, mode === 'one' ? 1 : 3);   // 버튼 자체를 연타 (창이 닫힌 뒤 화면을 누르지 않게)
    await p.waitForTimeout(700); const open = await p.evaluate(() => { const h = document.querySelector('#modal.on h2'); return h ? h.textContent.trim() : ''; });
    await L.closeAll(p); const s1 = await snap(p);
    return { d: { jade: s1.jade - s0.jade, tk: s1.tk - s0.tk, seeds: s1.seeds - s0.seeds }, souls: s1.souls - s0.souls, inc, mail0: s0.mail, mail1: s1.mail, title, rows, open, errs: errs.slice(0, 2) };
  } catch (e) { return { err: String(e).slice(0, 160) }; } finally { await b.close(); }
}
(async () => {
  for (const [name, rnd, want] of [['옥', 0.2, { jade: 36, tk: 0, seeds: 0 }], ['소환권', 0.05, { jade: 0, tk: 3, seeds: 0 }], ['씨앗', 0.5, { jade: 0, tk: 0, seeds: 9 }], ['혼 30분치', 0.9, { jade: 0, tk: 0, seeds: 0 }]]) {
    const [a, d, m] = await Promise.all([run(rnd, 'one'), run(rnd, 'dbl'), run(rnd, 'multi')]);
    for (const [mode, x] of [['한 번', a], ['더블탭', d], ['5연타', m]]) {
      if (x.err) { ok(false, `${name} ${mode}: ${x.err}`); continue; }
      ok(x.mail0 === 3 && x.mail1 === 0, `${name} ${mode}: 편지 3통 → 0통 (${x.mail0} → ${x.mail1})`);
      ok(JSON.stringify(x.d) === JSON.stringify(want), `${name} ${mode}: 보상 한 번만 ${JSON.stringify(x.d)} (기대 ${JSON.stringify(want)})`);
      if (rnd === 0.9) ok(x.souls > x.inc * 3 * 0.9 && x.souls < x.inc * 3 * 1.5, `${name} ${mode}: 혼 90분치 한 번만 (받은 양 ÷ 30분치 = ${(x.souls / x.inc).toFixed(2)}, 기대 3 남짓)`);
      ok(/3통/.test(x.title) && x.rows === 3, `${name} ${mode}: 선물 목록 창이 그대로 보임 ("${x.title}" · ${x.rows}줄)`);
      ok(!x.open, `${name} ${mode}: 받기 누른 뒤 남은 창 없음 ${x.open ? '("' + x.open + '")' : ''}`);
      ok(!(x.errs || []).length, `${name} ${mode}: 콘솔 오류 0 ${(x.errs || []).join('|')}`);
    }
  }
  console.log(bad ? `FAIL ${bad}` : 'ALL OK'); process.exit(bad ? 1 : 0);
})();
