// 5. 백귀야행: 0~5환 각각 시작 → 귀신 마구 누르기 → 중간에 UI 숨김 켜기·끄기, 앱 내렸다 올리기(visibilitychange),
// 지역(계급) 바꾸기 → 끝 창 · 화면 버튼 복구 · 오류 확인
// 사용: node tools/qa/parade.js <시험 html> <출력 폴더> [maps]
const { open, closeAll, shot } = require('./lib');
const [FILE, OUT, MAPS = '1'] = process.argv.slice(2);
const st = p => p.evaluate(() => ({ parading: document.body.classList.contains('parading'), bar: document.getElementById('parade-bar').classList.contains('on'), modal: (document.querySelector('#modal.on h2') || {}).textContent || '', uioff: document.body.classList.contains('ui-off'), tabsVis: getComputedStyle(document.getElementById('menu')).visibility, souls: Math.round(Game.S.souls), jade: Game.S.jade }));
(async () => {
  const { b, page: p, errs } = await open(FILE, { hash: '#maps', maps: +MAPS });
  await closeAll(p);
  for (let rb = 0; rb <= 5; rb++) {
    await p.evaluate(rb => { const S = Game.S; S.reborn = rb; S.rank = 4; Game.apply(); Game.save(); }, rb);
    await p.waitForTimeout(800); await closeAll(p);
    await p.evaluate(() => document.querySelector('#tp [data-r="mp_pa"]').onclick()); await p.waitForTimeout(1200);
    const s0 = await st(p);
    // 귀신 누르기: 화면 곳곳을 빠르게
    for (let i = 0; i < 60; i++) { await p.mouse.click(40 + (i * 53) % 310, 160 + (i * 97) % 480); await p.waitForTimeout(40); }
    await shot(p, OUT, `p${rb}_mid`);
    if (rb === 1) { await p.evaluate(() => document.body.classList.add('ui-off')); await p.waitForTimeout(400); await shot(p, OUT, 'p1_uioff'); }
    if (rb === 2) { // 앱 내렸다 올리기
      await p.evaluate(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
      await p.waitForTimeout(3000);
      await p.evaluate(() => { Object.defineProperty(document, 'hidden', { value: false, configurable: true }); Object.defineProperty(document, 'visibilityState', { value: 'visible', configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
    }
    if (rb === 3) { await p.evaluate(() => { Game.S.rank = 6; Game.apply(); }); await p.waitForTimeout(500); await shot(p, OUT, 'p3_regionchange'); }
    if (rb === 4) { await p.evaluate(() => document.querySelector('#tp [data-r="mp_wr"]').onclick()); await p.waitForTimeout(500); }
    // 끝날 때까지
    for (let i = 0; i < 40; i++) { const s = await st(p); if (!s.parading) break; await p.waitForTimeout(800); }
    await p.waitForTimeout(800);
    const s1 = await st(p); await shot(p, OUT, `p${rb}_end`);
    console.log(rb + '환', 'start', JSON.stringify(s0), '\n    end', JSON.stringify(s1));
    await closeAll(p);
    if (rb === 1) { await p.evaluate(() => document.body.classList.remove('ui-off')); }
    const s2 = await st(p); if (s2.parading || s2.bar || s2.tabsVis !== 'visible') console.log('  !! 끝난 뒤 복구 안 됨', JSON.stringify(s2));
  }
  console.log('ERRORS', errs.length, errs.slice(0, 8));
  await b.close();
})();
