// 4. UI 숨김 · 백귀야행 숨김: 상태마다 눈에 보이거나 눌리는 화면 요소를 모두 적는다.
// 숨김 상태에서 '안 보이는데 눌림'(투명·visibility 상속 누락) · '보이는데 숨겨야 할 것'을 찾는다.
// 사용: node tools/qa/hide.js <시험 html> <출력 폴더>
const { open, closeAll, shot } = require('./lib');
const [FILE, OUT] = process.argv.slice(2);
const scan = p => p.evaluate(() => {
  const res = [];
  document.querySelectorAll('#app button, #app [id^="btn-"], #hud .hb, #buffs > *, #story-bar, #me-card, #region, #rk-chip, #labels > *, #side > *, #cur-jade, #cur-jade i').forEach(e => {
    const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return;
    if (r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) return;
    let cs = getComputedStyle(e), vis = cs.visibility !== 'hidden', op = 1;
    for (let n = e; n && n !== document.body; n = n.parentElement) { const c = getComputedStyle(n); op *= +c.opacity; if (c.display === 'none') return; }
    const t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    const hit = !!t && (t === e || e.contains(t));
    const name = e.id || (e.className && String(e.className).slice(0, 30)) || e.tagName;
    res.push({ name, txt: (e.textContent || '').trim().slice(0, 14), seen: vis && op > 0.05, hit, pe: cs.pointerEvents });
  });
  return res;
});
(async () => {
  const { b, page: p, errs } = await open(FILE, { hash: '#maps' });
  await closeAll(p);
  // 버프 · 혜택 등이 보이게: 부스트 · 월정액 상태 흉내
  await p.evaluate(() => { const s = Game.S; s.rank = 5; s.jade = 9999; s.fishPass = { until: Date.now() + 864e5 * 20 }; s.boostUntil = Date.now() + 30 * 60e3; try { Game.addBoost && Game.addBoost(10); Game.apply(); } catch (e) {} });
  await p.waitForTimeout(1500); await closeAll(p);
  const states = {};
  states.normal = await scan(p); await shot(p, OUT, 'h0_normal');
  await p.evaluate(() => { document.body.classList.add('ui-off'); }); await p.waitForTimeout(600);
  states.uioff = await scan(p); await shot(p, OUT, 'h1_uioff');
  await p.evaluate(() => { document.body.classList.remove('ui-off'); });
  // 백귀야행 시작 (시험 패널 버튼 그대로)
  await p.evaluate(() => { const bt = document.querySelector('#tp [data-r="mp_pa"]'); bt.onclick(); }); await p.waitForTimeout(2500); await closeAll(p);
  states.parade = await scan(p); await shot(p, OUT, 'h2_parade');
  await p.evaluate(() => { document.body.classList.add('ui-off'); }); await p.waitForTimeout(600);
  states.parade_uioff = await scan(p); await shot(p, OUT, 'h3_parade_uioff');
  for (const [k, list] of Object.entries(states)) {
    const bad = list.filter(x => !x.seen && x.hit && x.pe !== 'none');
    console.log('== ' + k, 'seen:', list.filter(x => x.seen).map(x => x.name + (x.hit ? '' : '(가림)')).join(' | '));
    if (bad.length) console.log('  !! 안 보이는데 눌림:', bad.map(x => x.name).join(', '));
  }
  console.log('ERRORS', errs.length, errs.slice(0, 5));
  await b.close();
})();
